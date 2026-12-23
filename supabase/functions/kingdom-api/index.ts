import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const headers = { "Access-Control-Allow-Origin": "https://emex177.github.io", "Access-Control-Allow-Headers": "apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });
const id = () => crypto.randomUUID().replaceAll("-", "");
const hash = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map(x => x.toString(16).padStart(2,"0")).join("");
const clean = (x: unknown, n: number) => typeof x === "string" ? x.trim().slice(0,n) : "";
function config(p: any) {
  if (!p || !["desert","sky","aurora"].includes(p.backdrop) || !Number.isFinite(p.openDate) || !Array.isArray(p.elements)) throw Error("Datos inválidos.");
  for (const k of ["melchor","gaspar","baltasar"]) if (!p[k] || typeof p[k] !== "object" || JSON.stringify(p[k]).length > 1500) throw Error("Datos inválidos.");
  const elements = p.elements.slice(0,24);
  if (JSON.stringify(elements).length > 10000) throw Error("Datos inválidos.");
  return { title: clean(p.title,80) || "Mis Reyes Magos", ownerName: clean(p.ownerName,60), backdrop:p.backdrop, melchor:p.melchor, gaspar:p.gaspar, baltasar:p.baltasar, elements, openDate:p.openDate };
}
function gift(r: any) { return { ...r.appearance, id:r.id, shareId:r.kingdom_id, opened:r.opened, createdAt:r.created_at }; }
async function check<T>(q: PromiseLike<{data:T;error:any}>) { const r = await q; if(r.error) throw Error("Error de base de datos."); return r.data; }
async function kingdom(id: string) {
  const r: any = await check(db.from("star_kingdoms").select("*").eq("id",id).maybeSingle());
  if (!r) throw Error("No encontramos estos Reyes Magos.");
  return r;
}
async function owner(r: any, code: unknown) {
  if (await hash(clean(code,100).toUpperCase()) !== r.owner_hash) throw Error("Código de propietario incorrecto.");
}
async function gifts(id: string): Promise<any[]> {
  return (await check(db.from("star_gifts").select("*").eq("kingdom_id",id).order("created_at").limit(100)) as any[]) || [];
}
function view(r: any, gs: any[]) { return { ...r.data, giftsCount:gs.length }; }
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (req.method !== "POST") return reply({error:"Método inválido."},405);
  try {
    const raw = await req.text();
    if (raw.length > 30000) return reply({error:"Solicitud demasiado grande."},413);
    const b = JSON.parse(raw);
    const now = Date.now();
    if (b.action === "create") {
      const shareId = "rey_" + id(), ownerCode = "REY-" + id().toUpperCase();
      const data = { ...config(b.params), shareId, createdAt:now, updatedAt:now };
      await check(db.from("star_kingdoms").insert({id:shareId, owner_hash:await hash(ownerCode), data}));
      return reply({kingdom:{...data,giftsCount:0},ownerCode});
    }
    if (b.action === "access") {
      const h = await hash(clean(b.ownerCode,100).toUpperCase());
      const r: any = await check(db.from("star_kingdoms").select("*").eq("owner_hash",h).maybeSingle());
      if (!r) throw Error("Código de propietario incorrecto.");
      const gs = await gifts(r.id);
      return reply({kingdom:view(r,gs),gifts:gs.map(gift),revealedSecrets:gs.filter(g=>g.opened && now >= r.data.openDate).map(g=>({giftId:g.id,senderName:g.sender,message:g.message,createdAt:g.created_at})),serverTime:now});
    }
    const r = await kingdom(clean(b.shareId,100));
    if (b.action === "public") {
      const gs = await gifts(r.id);
      return reply({kingdom:view(r,gs),gifts:gs.map(gift),serverTime:now});
    }
    if (b.action === "update") {
      await owner(r,b.ownerCode);
      const data = {...r.data,...config({...r.data,...b.patch}),updatedAt:now};
      await check(db.from("star_kingdoms").update({data}).eq("id",r.id));
      return reply({kingdom:view({...r,data},await gifts(r.id))});
    }
    if (b.action === "gift") {
      if (b.websiteTrap) throw Error("Solicitud inválida.");
      const a = b.appearance || {};
      if (!["square","tall","chest","bag","cylinder"].includes(a.boxShape) || !["solid","stars","stripes","dots","diamonds"].includes(a.wrapPattern) || !["classic","double","criss_cross","star_knot"].includes(a.ribbonStyle) || !["sm","md","lg"].includes(a.size) || !/^#[0-9a-f]{6}$/i.test(a.paperColor) || !/^#[0-9a-f]{6}$/i.test(a.ribbonColor)) throw Error("Envoltura inválida.");
      const message = clean(b.message,500), sender = clean(b.senderName,60);
      if (message.length < 2) throw Error("Escribe un mensaje.");
      if ((await gifts(r.id)).length >= 100) throw Error("Límite de regalos alcanzado.");
      const appearance = {boxShape:a.boxShape,paperColor:a.paperColor,wrapPattern:a.wrapPattern,ribbonColor:a.ribbonColor,ribbonStyle:a.ribbonStyle,size:a.size};
      const g = {id:id(),kingdom_id:r.id,appearance,sender,message,opened:false,created_at:now};
      await check(db.from("star_gifts").insert(g));
      return reply({gift:gift(g)});
    }
    if (b.action === "sender") {
      await owner(r,b.ownerCode);
      const g: any = await check(db.from("star_gifts").select("sender").eq("id",clean(b.giftId,100)).eq("kingdom_id",r.id).maybeSingle());
      if (!g) throw Error("Regalo no encontrado.");
      return reply({senderName:g.sender || ""});
    }
    if (b.action === "open") {
      await owner(r,b.ownerCode);
      if (now < r.data.openDate) throw Error("Todavía no ha llegado la fecha de apertura.");
      const g: any = await check(db.from("star_gifts").select("*").eq("id",clean(b.giftId,100)).eq("kingdom_id",r.id).maybeSingle());
      if (!g) throw Error("Regalo no encontrado.");
      await check(db.from("star_gifts").update({opened:true}).eq("id",g.id));
      return reply({gift:gift({...g,opened:true}),secret:{giftId:g.id,senderName:g.sender,message:g.message,createdAt:g.created_at}});
    }
    return reply({error:"Operación inválida."},400);
  } catch(e) { return reply({error:e instanceof Error ? e.message : "Solicitud inválida."},400); }
});
