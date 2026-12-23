import type { BackdropStyle, GiftAppearance, KingConfig, Kingdom, MagicElement, PublicGift, RevealedGiftSecret, SavedCodeShortcut } from '../types';
import { normalizeOwnerCode } from '../data/presets';
const SHORTCUTS_KEY = 'star_reyes_owner_codes_v1';


export function getSavedCodeShortcuts(): SavedCodeShortcut[] {
  try {
    const raw = localStorage.getItem(SHORTCUTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function rememberOwnerCode(shortcut: SavedCodeShortcut): void {
  try {
    const existing = getSavedCodeShortcuts().filter((s) => s.shareId !== shortcut.shareId);
    const next = [shortcut, ...existing].slice(0, 12);
    localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
}

export function buildKingdomShareUrl(shareId: string): string {
  if (typeof window === 'undefined') return `/?r=${shareId}`;
  const url = new URL(window.location.href);
  url.search = `?r=${encodeURIComponent(shareId)}`;
  url.hash = '';
  return url.toString();
}

export function formatSpanishDate(ms: number): string {
  if (!ms) return 'Reciente';
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(ms));
}

export function formatShortDate(ms: number): string {
  if (!ms) return 'Reciente';
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(ms));
}


const endpoint = (import.meta.env.VITE_SUPABASE_URL || 'https://gaqzrtrycfwiacwxaede.supabase.co').replace(/\/$/, '');
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_ZUpxTlYp7mX2w35dXlNbEA_X6rErDiI';
async function call<T>(action: string, payload: object): Promise<T> {
  if (!endpoint || !key) throw new Error('Supabase todavía no está configurado.');
  const response = await fetch(endpoint + '/functions/v1/kingdom-api', {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: key },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudo completar la operación.');
  return data as T;
}
export async function createKingdom(params: {
  title: string; ownerName: string; backdrop: BackdropStyle;
  melchor: KingConfig; gaspar: KingConfig; baltasar: KingConfig;
  elements: MagicElement[]; openDate: number;
}): Promise<{ kingdom: Kingdom; ownerCode: string }> {
  const result = await call<{ kingdom: Kingdom; ownerCode: string }>('create', { params });
  rememberOwnerCode({ shareId: result.kingdom.shareId, title: result.kingdom.title, ownerCode: result.ownerCode, createdAt: result.kingdom.createdAt });
  return result;
}
export async function accessKingdomByCode(rawCode: string): Promise<{
  kingdom: Kingdom; gifts: PublicGift[]; revealedSecrets: RevealedGiftSecret[]; serverTime: number; ownerCode: string;
}> {
  const ownerCode = normalizeOwnerCode(rawCode);
  const result = await call<{ kingdom: Kingdom; gifts: PublicGift[]; revealedSecrets: RevealedGiftSecret[]; serverTime: number }>('access', { ownerCode });
  rememberOwnerCode({ shareId: result.kingdom.shareId, title: result.kingdom.title, ownerCode, createdAt: result.kingdom.createdAt });
  return { ...result, ownerCode };
}
export function getPublicKingdom(shareId: string): Promise<{ kingdom: Kingdom; gifts: PublicGift[]; serverTime: number }> {
  return call('public', { shareId });
}
export async function updateKingdom(shareId: string, ownerCode: string, patch: Partial<Pick<Kingdom, 'title' | 'ownerName' | 'backdrop' | 'melchor' | 'gaspar' | 'baltasar' | 'elements' | 'openDate'>>): Promise<Kingdom> {
  return (await call<{ kingdom: Kingdom }>('update', { shareId, ownerCode: normalizeOwnerCode(ownerCode), patch })).kingdom;
}
export async function sendClosedGift(params: { shareId: string; appearance: GiftAppearance; message: string; senderName: string; websiteTrap?: string }): Promise<PublicGift> {
  return (await call<{ gift: PublicGift }>('gift', params)).gift;
}
export function openGiftSecret(shareId: string, giftId: string, ownerCode: string): Promise<{ gift: PublicGift; secret: RevealedGiftSecret }> {
  return call('open', { shareId, giftId, ownerCode: normalizeOwnerCode(ownerCode) });
}
export async function getGiftSender(shareId: string, giftId: string, ownerCode: string): Promise<string> {
  const result = await call<{ senderName: string }>('sender', { shareId, giftId, ownerCode: normalizeOwnerCode(ownerCode) });
  return result.senderName;
}
export function subscribeToKingdom(shareId: string, callbacks: {
  onGiftAdded: (gift: PublicGift) => void; onGiftOpened: (id: string) => void; onKingdomUpdated: (kingdom: Kingdom) => void;
}): () => void {
  let stopped = false, busy = false, version = 0;
  const seen = new Map<string, boolean>();
  async function poll() {
    if (busy || stopped || document.hidden) return;
    busy = true;
    try {
      const result = await getPublicKingdom(shareId);
      if (stopped) return;
      if (result.kingdom.updatedAt !== version) {
        version = result.kingdom.updatedAt;
        callbacks.onKingdomUpdated(result.kingdom);
      }
      for (const gift of result.gifts) {
        if (!seen.has(gift.id)) callbacks.onGiftAdded(gift);
        else if (!seen.get(gift.id) && gift.opened) callbacks.onGiftOpened(gift.id);
        seen.set(gift.id, gift.opened);
      }
    } catch { /* Retry on the next poll. */ }
    finally { busy = false; }
  }
  void poll();
  const timer = window.setInterval(() => void poll(), 20000);
  return () => { stopped = true; window.clearInterval(timer); };
}

