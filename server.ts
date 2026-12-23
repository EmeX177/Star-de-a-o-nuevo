import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.join(DATA_DIR, 'kingdoms_store.json');

interface StoredSecret {
  senderName: string;
  message: string;
  createdAt: number;
}

interface StoredGift {
  id: string;
  shareId: string;
  boxShape: 'square' | 'tall' | 'chest' | 'bag' | 'cylinder';
  paperColor: string;
  wrapPattern: 'solid' | 'stars' | 'stripes' | 'dots' | 'diamonds';
  ribbonColor: string;
  ribbonStyle: 'classic' | 'double' | 'criss_cross' | 'star_knot';
  size: 'sm' | 'md' | 'lg';
  opened: boolean;
  createdAt: number;
  secret: StoredSecret;
}

interface StoredKingdom {
  shareId: string;
  ownerCodeHash: string;
  title: string;
  ownerName: string;
  backdrop: 'desert' | 'sky' | 'aurora';
  melchor: Record<string, string>;
  gaspar: Record<string, string>;
  baltasar: Record<string, string>;
  elements: Array<{
    id: string;
    type: string;
    x: number;
    y: number;
    scale: number;
    rotation: number;
  }>;
  openDate: number;
  createdAt: number;
  updatedAt: number;
  gifts: StoredGift[];
}

interface StoreShape {
  kingdoms: Record<string, StoredKingdom>;
  codeIndex: Record<string, string>; // ownerCodeHash -> shareId
}

function ensureStore(): StoreShape {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      const initial: StoreShape = { kingdoms: {}, codeIndex: {} };
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      kingdoms: parsed.kingdoms && typeof parsed.kingdoms === 'object' ? parsed.kingdoms : {},
      codeIndex: parsed.codeIndex && typeof parsed.codeIndex === 'object' ? parsed.codeIndex : {},
    };
  } catch (err) {
    console.error('Error reading store file:', err);
    return { kingdoms: {}, codeIndex: {} };
  }
}

function saveStore(store: StoreShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmp = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, STORE_FILE);
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

function generateOwnerCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () =>
    Array.from(crypto.randomBytes(4), (b) => alphabet[b % alphabet.length]).join('');
  return `REY-${part()}-${part()}`;
}

function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function normalizeCode(code: string): string {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

function toPublicKingdom(k: StoredKingdom) {
  return {
    shareId: k.shareId,
    title: k.title,
    ownerName: k.ownerName,
    backdrop: k.backdrop,
    melchor: k.melchor,
    gaspar: k.gaspar,
    baltasar: k.baltasar,
    elements: k.elements,
    openDate: k.openDate,
    giftsCount: k.gifts.length,
    createdAt: k.createdAt,
    updatedAt: k.updatedAt,
  };
}

function toPublicGift(g: StoredGift) {
  return {
    id: g.id,
    shareId: g.shareId,
    boxShape: g.boxShape,
    paperColor: g.paperColor,
    wrapPattern: g.wrapPattern,
    ribbonColor: g.ribbonColor,
    ribbonStyle: g.ribbonStyle,
    size: g.size,
    opened: g.opened,
    createdAt: g.createdAt,
  };
}

// Lightweight anti-spam rate limiter per IP for gift submissions
const giftRateMap = new Map<string, number[]>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxPerMin = 15;
  const recent = (giftRateMap.get(ip) || []).filter((t) => now - t < windowMs);
  if (recent.length >= maxPerMin) return true;
  recent.push(now);
  giftRateMap.set(ip, recent);
  return false;
}

// Server-Sent Events subscribers keyed by shareId
const sseClients = new Map<string, Set<Response>>();
function broadcastUpdate(shareId: string, payload: Record<string, unknown>) {
  const clients = sseClients.get(shareId);
  if (!clients || clients.size === 0) return;
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of clients) {
    try {
      res.write(data);
    } catch {
      clients.delete(res);
    }
  }
}

function sanitizeKingConfig(raw: unknown): Record<string, string> {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const safeStr = (val: unknown, fallback: string, max = 40) =>
    typeof val === 'string' ? val.trim().slice(0, max) : fallback;
  return {
    hairStyle: safeStr(obj.hairStyle, 'full_wizard'),
    crownStyle: safeStr(obj.crownStyle, 'imperial_gold'),
    robeStyle: safeStr(obj.robeStyle, 'royal_cape'),
    primaryColor: safeStr(obj.primaryColor, '#8C1D35', 24),
    accentColor: safeStr(obj.accentColor, '#E8C164', 24),
    accessory: safeStr(obj.accessory, 'gold_chest'),
    expression: safeStr(obj.expression, 'serene'),
  };
}

function sanitizeElements(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 24).map((item, idx) => {
    const el = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      id: typeof el.id === 'string' ? el.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) : `el_${idx}`,
      type: typeof el.type === 'string' ? el.type.slice(0, 32) : 'star',
      x: Math.min(94, Math.max(6, Number(el.x) || 50)),
      y: Math.min(88, Math.max(8, Number(el.y) || 20)),
      scale: Math.min(1.8, Math.max(0.6, Number(el.scale) || 1)),
      rotation: Math.min(25, Math.max(-25, Number(el.rotation) || 0)),
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  const store = ensureStore();

  // --- API: Create new Three Kings kingdom -> returns unique shareId + private ownerCode ---
  app.post('/api/kingdoms', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const title = String(body.title || '').trim().slice(0, 80) || 'Mis Reyes Magos';
    const ownerName = String(body.ownerName || '').trim().slice(0, 60);
    const backdropRaw = String(body.backdrop || 'desert');
    const backdrop =
      backdropRaw === 'sky' || backdropRaw === 'aurora' ? backdropRaw : 'desert';
    const openDateNum = Number(body.openDate);
    const openDate = Number.isFinite(openDateNum) && openDateNum > 0
      ? openDateNum
      : new Date(new Date().getFullYear() + 1, 0, 6, 0, 0, 0).getTime();

    let shareId = generateId('rey');
    while (store.kingdoms[shareId]) shareId = generateId('rey');

    let ownerCode = generateOwnerCode();
    let ownerCodeHash = sha256(ownerCode);
    while (store.codeIndex[ownerCodeHash]) {
      ownerCode = generateOwnerCode();
      ownerCodeHash = sha256(ownerCode);
    }

    const now = Date.now();
    const kingdom: StoredKingdom = {
      shareId,
      ownerCodeHash,
      title,
      ownerName,
      backdrop,
      melchor: sanitizeKingConfig(body.melchor),
      gaspar: sanitizeKingConfig(body.gaspar),
      baltasar: sanitizeKingConfig(body.baltasar),
      elements: sanitizeElements(body.elements),
      openDate,
      createdAt: now,
      updatedAt: now,
      gifts: [],
    };

    store.kingdoms[shareId] = kingdom;
    store.codeIndex[ownerCodeHash] = shareId;
    saveStore(store);

    res.status(201).json({
      kingdom: toPublicKingdom(kingdom),
      ownerCode,
      gifts: [],
    });
  });

  // --- API: Owner login by ONLY private unique code ---
  app.post('/api/kingdoms/access', (req: Request, res: Response) => {
    const rawCode = normalizeCode(String(req.body?.ownerCode || ''));
    if (!rawCode || rawCode.length < 6) {
      res.status(400).json({ error: 'Introduce un código de propietario válido.' });
      return;
    }
    const hash = sha256(rawCode);
    const shareId = store.codeIndex[hash];
    const kingdom = shareId ? store.kingdoms[shareId] : undefined;
    if (!kingdom || !safeEqualHex(kingdom.ownerCodeHash, hash)) {
      res.status(404).json({ error: 'No encontramos ningún Rey Mago con ese código.' });
      return;
    }

    const unlocked = Date.now() >= kingdom.openDate;
    const revealedSecrets = unlocked
      ? kingdom.gifts
          .filter((g) => g.opened)
          .map((g) => ({
            giftId: g.id,
            senderName: g.secret.senderName,
            message: g.secret.message,
            createdAt: g.createdAt,
          }))
      : [];

    res.json({
      kingdom: toPublicKingdom(kingdom),
      gifts: kingdom.gifts.map(toPublicGift),
      revealedSecrets,
      serverTime: Date.now(),
    });
  });

  // --- API: Public view by shareId (ZERO secret messages ever exposed here) ---
  app.get('/api/kingdoms/:shareId', (req: Request, res: Response) => {
    const shareId = String(req.params.shareId || '').trim();
    const kingdom = store.kingdoms[shareId];
    if (!kingdom) {
      res.status(404).json({ error: 'No encontramos estos Reyes Magos.' });
      return;
    }
    res.json({
      kingdom: toPublicKingdom(kingdom),
      gifts: kingdom.gifts.map(toPublicGift),
      serverTime: Date.now(),
    });
  });

  // --- API: Real-time SSE stream for instant gift arrival updates ---
  app.get('/api/kingdoms/:shareId/stream', (req: Request, res: Response) => {
    const shareId = String(req.params.shareId || '').trim();
    if (!store.kingdoms[shareId]) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`data: ${JSON.stringify({ type: 'connected', serverTime: Date.now() })}\n\n`);

    if (!sseClients.has(shareId)) {
      sseClients.set(shareId, new Set());
    }
    const set = sseClients.get(shareId)!;
    set.add(res);

    req.on('close', () => {
      set.delete(res);
    });
  });

  // --- API: Owner update kingdom customization / openDate (verified by ownerCode) ---
  app.put('/api/kingdoms/:shareId', (req: Request, res: Response) => {
    const shareId = String(req.params.shareId || '').trim();
    const kingdom = store.kingdoms[shareId];
    if (!kingdom) {
      res.status(404).json({ error: 'Reyes no encontrados.' });
      return;
    }
    const codeHash = sha256(normalizeCode(String(req.body?.ownerCode || '')));
    if (!safeEqualHex(kingdom.ownerCodeHash, codeHash)) {
      res.status(403).json({ error: 'Código de propietario incorrecto.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.title === 'string' && body.title.trim()) {
      kingdom.title = body.title.trim().slice(0, 80);
    }
    if (typeof body.ownerName === 'string') {
      kingdom.ownerName = body.ownerName.trim().slice(0, 60);
    }
    if (body.backdrop === 'desert' || body.backdrop === 'sky' || body.backdrop === 'aurora') {
      kingdom.backdrop = body.backdrop;
    }
    if (body.melchor) kingdom.melchor = sanitizeKingConfig(body.melchor);
    if (body.gaspar) kingdom.gaspar = sanitizeKingConfig(body.gaspar);
    if (body.baltasar) kingdom.baltasar = sanitizeKingConfig(body.baltasar);
    if (body.elements) kingdom.elements = sanitizeElements(body.elements);
    if (Number.isFinite(Number(body.openDate)) && Number(body.openDate) > 0) {
      kingdom.openDate = Number(body.openDate);
    }
    kingdom.updatedAt = Date.now();
    saveStore(store);

    const publicKingdom = toPublicKingdom(kingdom);
    broadcastUpdate(shareId, { type: 'kingdom_updated', kingdom: publicKingdom });
    res.json({ kingdom: publicKingdom, serverTime: Date.now() });
  });

  // --- API: Guest sends a CLOSED secret gift (NO registration, NO email) ---
  app.post('/api/kingdoms/:shareId/gifts', (req: Request, res: Response) => {
    const shareId = String(req.params.shareId || '').trim();
    const kingdom = store.kingdoms[shareId];
    if (!kingdom) {
      res.status(404).json({ error: 'Reyes no encontrados.' });
      return;
    }
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Has enviado varios regalos seguidos. Espera un momento.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    // Honeypot anti-bot field
    if (typeof body.websiteTrap === 'string' && body.websiteTrap.trim().length > 0) {
      res.status(400).json({ error: 'Solicitud inválida.' });
      return;
    }
    const message = String(body.message || '').trim().slice(0, 500);
    if (message.length < 2) {
      res.status(400).json({ error: 'Escribe una dedicatoria para esconder dentro del regalo.' });
      return;
    }
    const senderName = String(body.senderName || '').trim().slice(0, 60);

    const validShapes = ['square', 'tall', 'chest', 'bag', 'cylinder'];
    const validPatterns = ['solid', 'stars', 'stripes', 'dots', 'diamonds'];
    const validRibbons = ['classic', 'double', 'criss_cross', 'star_knot'];
    const validSizes = ['sm', 'md', 'lg'];

    const boxShape = validShapes.includes(String(body.boxShape))
      ? (String(body.boxShape) as StoredGift['boxShape'])
      : 'square';
    const wrapPattern = validPatterns.includes(String(body.wrapPattern))
      ? (String(body.wrapPattern) as StoredGift['wrapPattern'])
      : 'stars';
    const ribbonStyle = validRibbons.includes(String(body.ribbonStyle))
      ? (String(body.ribbonStyle) as StoredGift['ribbonStyle'])
      : 'classic';
    const size = validSizes.includes(String(body.size))
      ? (String(body.size) as StoredGift['size'])
      : (['sm', 'md', 'lg'][kingdom.gifts.length % 3] as StoredGift['size']);

    const newGift: StoredGift = {
      id: generateId('gift'),
      shareId,
      boxShape,
      paperColor: String(body.paperColor || '#9E213A').slice(0, 24),
      wrapPattern,
      ribbonColor: String(body.ribbonColor || '#F0CA6E').slice(0, 24),
      ribbonStyle,
      size,
      opened: false,
      createdAt: Date.now(),
      secret: {
        senderName,
        message,
        createdAt: Date.now(),
      },
    };

    if (kingdom.gifts.length >= 100) {
      res.status(400).json({ error: 'Estos Reyes ya tienen el máximo de 100 regalos.' });
      return;
    }

    kingdom.gifts.push(newGift);
    kingdom.updatedAt = Date.now();
    saveStore(store);

    const publicGift = toPublicGift(newGift);
    broadcastUpdate(shareId, {
      type: 'gift_added',
      gift: publicGift,
      giftsCount: kingdom.gifts.length,
    });

    res.status(201).json({ gift: publicGift });
  });

  // --- API: Owner opens a single gift ONLY if server clock >= openDate ---
  app.post('/api/kingdoms/:shareId/gifts/:giftId/open', (req: Request, res: Response) => {
    const shareId = String(req.params.shareId || '').trim();
    const giftId = String(req.params.giftId || '').trim();
    const kingdom = store.kingdoms[shareId];
    if (!kingdom) {
      res.status(404).json({ error: 'Reyes no encontrados.' });
      return;
    }
    const codeHash = sha256(normalizeCode(String(req.body?.ownerCode || '')));
    if (!safeEqualHex(kingdom.ownerCodeHash, codeHash)) {
      res.status(403).json({ error: 'Necesitas tu código privado de propietario para abrir este regalo.' });
      return;
    }
    if (Date.now() < kingdom.openDate) {
      res.status(403).json({
        error: 'Este regalo todavía permanece cerrado hasta la fecha de apertura.',
        openDate: kingdom.openDate,
        serverTime: Date.now(),
      });
      return;
    }
    const gift = kingdom.gifts.find((g) => g.id === giftId);
    if (!gift) {
      res.status(404).json({ error: 'Regalo no encontrado.' });
      return;
    }
    if (!gift.opened) {
      gift.opened = true;
      kingdom.updatedAt = Date.now();
      saveStore(store);
      broadcastUpdate(shareId, { type: 'gift_opened', giftId: gift.id });
    }

    res.json({
      gift: toPublicGift(gift),
      secret: {
        giftId: gift.id,
        senderName: gift.secret.senderName,
        message: gift.secret.message,
        createdAt: gift.createdAt,
      },
    });
  });

  // --- Mount Vite in dev, or serve dist in prod ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STAR DE AÑO NUEVO running on http://localhost:${PORT}`);
  });
}

void startServer();
