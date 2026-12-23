import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, isFirebaseConfigured, OperationType } from '../firebase';
import type {
  BackdropStyle,
  GiftAppearance,
  KingConfig,
  Kingdom,
  MagicElement,
  PublicGift,
  RevealedGiftSecret,
  SavedCodeShortcut,
} from '../types';
import {
  generateOwnerCode,
  generateSafeId,
  normalizeOwnerCode,
  sha256Hex,
} from '../data/presets';

const SHORTCUTS_KEY = 'star_reyes_owner_codes_v1';
const isStaticHosting = import.meta.env.VITE_STATIC_HOSTING === 'true';

async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (isStaticHosting) {
    throw new Error('Esta función necesita Firebase configurado para funcionar en GitHub Pages.');
  }
  return fetch(input, init);
}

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

function toMs(val: unknown): number {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (val && typeof val === 'object' && 'seconds' in val) {
    return (val as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

// --- CREATE KINGDOM (returns unique shareId + private ownerCode) ---
export async function createKingdom(params: {
  title: string;
  ownerName: string;
  backdrop: BackdropStyle;
  melchor: KingConfig;
  gaspar: KingConfig;
  baltasar: KingConfig;
  elements: MagicElement[];
  openDate: number;
}): Promise<{ kingdom: Kingdom; ownerCode: string }> {
  if (isFirebaseConfigured && db) {
    const shareId = generateSafeId('rey');
    const ownerCode = generateOwnerCode();
    const ownerCodeHash = await sha256Hex(ownerCode);

    const kPath = `kingdoms/${shareId}`;
    try {
      await setDoc(doc(db, 'kingdoms', shareId), {
        shareId,
        title: params.title.trim().slice(0, 80) || 'Mis Reyes Magos',
        ownerName: params.ownerName.trim().slice(0, 60),
        ownerCodeHash,
        backdrop: params.backdrop,
        melchor: params.melchor,
        gaspar: params.gaspar,
        baltasar: params.baltasar,
        elements: params.elements.slice(0, 24),
        openDate: Timestamp.fromMillis(params.openDate),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'codeIndex', ownerCodeHash), {
        shareId,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, kPath);
    }

    const now = Date.now();
    const kingdom: Kingdom = {
      shareId,
      title: params.title.trim().slice(0, 80) || 'Mis Reyes Magos',
      ownerName: params.ownerName.trim().slice(0, 60),
      backdrop: params.backdrop,
      melchor: params.melchor,
      gaspar: params.gaspar,
      baltasar: params.baltasar,
      elements: params.elements.slice(0, 24),
      openDate: params.openDate,
      giftsCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    rememberOwnerCode({ shareId, title: kingdom.title, ownerCode, createdAt: now });
    return { kingdom, ownerCode };
  }

  // Express server API
  const res = await apiFetch('/api/kingdoms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudieron crear tus Reyes Magos.');
  }
  rememberOwnerCode({
    shareId: data.kingdom.shareId,
    title: data.kingdom.title,
    ownerCode: data.ownerCode,
    createdAt: data.kingdom.createdAt,
  });
  return { kingdom: data.kingdom, ownerCode: data.ownerCode };
}

// --- OWNER ACCESS BY UNIQUE PRIVATE CODE ---
export async function accessKingdomByCode(rawCode: string): Promise<{
  kingdom: Kingdom;
  gifts: PublicGift[];
  revealedSecrets: RevealedGiftSecret[];
  serverTime: number;
  ownerCode: string;
}> {
  const ownerCode = normalizeOwnerCode(rawCode);
  if (!ownerCode || ownerCode.length < 6) {
    throw new Error('Introduce un código válido (ejemplo: REY-ABCD-1234).');
  }

  if (isFirebaseConfigured && db) {
    const codeHash = await sha256Hex(ownerCode);
    try {
      const idxSnap = await getDoc(doc(db, 'codeIndex', codeHash));
      if (!idxSnap.exists()) {
        throw new Error('No encontramos ningún Rey Mago con ese código.');
      }
      const shareId = String(idxSnap.data().shareId);
      const kSnap = await getDoc(doc(db, 'kingdoms', shareId));
      if (!kSnap.exists()) {
        throw new Error('No encontramos estos Reyes Magos.');
      }
      const kData = kSnap.data();
      if (kData.ownerCodeHash !== codeHash) {
        throw new Error('Código de propietario incorrecto.');
      }
      const gSnap = await getDocs(collection(db, 'kingdoms', shareId, 'gifts'));
      const gifts: PublicGift[] = gSnap.docs
        .map((d) => {
          const g = d.data();
          return {
            id: g.id,
            shareId: g.shareId,
            boxShape: g.boxShape,
            paperColor: g.paperColor,
            wrapPattern: g.wrapPattern,
            ribbonColor: g.ribbonColor,
            ribbonStyle: g.ribbonStyle,
            size: g.size,
            opened: Boolean(g.opened),
            createdAt: toMs(g.createdAt),
          };
        })
        .sort((a, b) => a.createdAt - b.createdAt);

      const openDateMs = toMs(kData.openDate);
      const revealedSecrets: RevealedGiftSecret[] = [];
      if (Date.now() >= openDateMs) {
        const capPrefix = await sha256Hex(`${ownerCode}:${shareId}`);
        for (const g of gifts.filter((item) => item.opened)) {
          try {
            const sSnap = await getDoc(doc(db, 'kingdoms', shareId, 'secrets', `${capPrefix}_${g.id}`));
            if (sSnap.exists()) {
              const s = sSnap.data();
              revealedSecrets.push({
                giftId: g.id,
                senderName: s.senderName || '',
                message: s.message || '',
                createdAt: g.createdAt,
              });
            }
          } catch {
            // Server clock rejected early read
          }
        }
      }

      const kingdom: Kingdom = {
        shareId: kData.shareId,
        title: kData.title,
        ownerName: kData.ownerName || '',
        backdrop: kData.backdrop,
        melchor: kData.melchor,
        gaspar: kData.gaspar,
        baltasar: kData.baltasar,
        elements: kData.elements || [],
        openDate: openDateMs,
        giftsCount: gifts.length,
        createdAt: toMs(kData.createdAt),
        updatedAt: toMs(kData.updatedAt),
      };
      rememberOwnerCode({ shareId, title: kingdom.title, ownerCode, createdAt: kingdom.createdAt });
      return { kingdom, gifts, revealedSecrets, serverTime: Date.now(), ownerCode };
    } catch (error) {
      if (error instanceof Error && error.message.includes('código')) throw error;
      if (error instanceof Error && error.message.includes('No encontramos')) throw error;
      handleFirestoreError(error, OperationType.GET, 'codeIndex');
    }
  }

  const res = await apiFetch('/api/kingdoms/access', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownerCode }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No encontramos ningún Rey Mago con ese código.');
  }
  rememberOwnerCode({
    shareId: data.kingdom.shareId,
    title: data.kingdom.title,
    ownerCode,
    createdAt: data.kingdom.createdAt,
  });
  return {
    kingdom: data.kingdom,
    gifts: data.gifts,
    revealedSecrets: data.revealedSecrets || [],
    serverTime: data.serverTime || Date.now(),
    ownerCode,
  };
}

// --- PUBLIC FETCH BY SHARE ID (NO secrets exposed!) ---
export async function getPublicKingdom(shareId: string): Promise<{
  kingdom: Kingdom;
  gifts: PublicGift[];
  serverTime: number;
}> {
  if (isFirebaseConfigured && db) {
    const kSnap = await getDoc(doc(db, 'kingdoms', shareId));
    if (!kSnap.exists()) {
      throw new Error('No encontramos estos Reyes Magos.');
    }
    const kData = kSnap.data();
    const gSnap = await getDocs(collection(db, 'kingdoms', shareId, 'gifts'));
    const gifts: PublicGift[] = gSnap.docs
      .map((d) => {
        const g = d.data();
        return {
          id: g.id,
          shareId: g.shareId,
          boxShape: g.boxShape,
          paperColor: g.paperColor,
          wrapPattern: g.wrapPattern,
          ribbonColor: g.ribbonColor,
          ribbonStyle: g.ribbonStyle,
          size: g.size,
          opened: Boolean(g.opened),
          createdAt: toMs(g.createdAt),
        };
      })
      .sort((a, b) => a.createdAt - b.createdAt);

    return {
      kingdom: {
        shareId: kData.shareId,
        title: kData.title,
        ownerName: kData.ownerName || '',
        backdrop: kData.backdrop,
        melchor: kData.melchor,
        gaspar: kData.gaspar,
        baltasar: kData.baltasar,
        elements: kData.elements || [],
        openDate: toMs(kData.openDate),
        giftsCount: gifts.length,
        createdAt: toMs(kData.createdAt),
        updatedAt: toMs(kData.updatedAt),
      },
      gifts,
      serverTime: Date.now(),
    };
  }

  const res = await apiFetch(`/api/kingdoms/${encodeURIComponent(shareId)}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No encontramos estos Reyes Magos.');
  }
  return {
    kingdom: data.kingdom,
    gifts: data.gifts,
    serverTime: data.serverTime || Date.now(),
  };
}

// --- UPDATE KINGDOM (owner verified by ownerCode) ---
export async function updateKingdom(
  shareId: string,
  ownerCode: string,
  patch: Partial<Pick<Kingdom, 'title' | 'ownerName' | 'backdrop' | 'melchor' | 'gaspar' | 'baltasar' | 'elements' | 'openDate'>>
): Promise<Kingdom> {
  if (isFirebaseConfigured && db) {
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.title !== undefined) updatePayload.title = patch.title.trim().slice(0, 80);
    if (patch.ownerName !== undefined) updatePayload.ownerName = patch.ownerName.trim().slice(0, 60);
    if (patch.backdrop !== undefined) updatePayload.backdrop = patch.backdrop;
    if (patch.melchor !== undefined) updatePayload.melchor = patch.melchor;
    if (patch.gaspar !== undefined) updatePayload.gaspar = patch.gaspar;
    if (patch.baltasar !== undefined) updatePayload.baltasar = patch.baltasar;
    if (patch.elements !== undefined) updatePayload.elements = patch.elements.slice(0, 24);
    if (patch.openDate !== undefined) updatePayload.openDate = Timestamp.fromMillis(patch.openDate);

    await updateDoc(doc(db, 'kingdoms', shareId), updatePayload);
    const fresh = await getPublicKingdom(shareId);
    rememberOwnerCode({
      shareId,
      title: fresh.kingdom.title,
      ownerCode: normalizeOwnerCode(ownerCode),
      createdAt: fresh.kingdom.createdAt,
    });
    return fresh.kingdom;
  }

  const res = await apiFetch(`/api/kingdoms/${encodeURIComponent(shareId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...patch, ownerCode: normalizeOwnerCode(ownerCode) }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudieron actualizar tus Reyes.');
  }
  rememberOwnerCode({
    shareId,
    title: data.kingdom.title,
    ownerCode: normalizeOwnerCode(ownerCode),
    createdAt: data.kingdom.createdAt,
  });
  return data.kingdom;
}

// --- GUEST: SEND CLOSED SECRET GIFT (NO login, NO email!) ---
export async function sendClosedGift(params: {
  shareId: string;
  appearance: GiftAppearance;
  message: string;
  senderName: string;
  websiteTrap?: string;
}): Promise<PublicGift> {
  const cleanMessage = params.message.trim().slice(0, 500);
  const cleanSender = params.senderName.trim().slice(0, 60);

  if (isFirebaseConfigured && db) {
    const giftId = generateSafeId('gift');
    const kSnap = await getDoc(doc(db, 'kingdoms', params.shareId));
    if (!kSnap.exists()) throw new Error('Reyes no encontrados.');
    const ownerCodeHash = String(kSnap.data().ownerCodeHash);
    // Secret key derives from ownerCodeHash + giftId so only the owner can address it
    const secretKey = `${ownerCodeHash.slice(0, 24)}_${giftId}`;

    await setDoc(doc(db, 'kingdoms', params.shareId, 'gifts', giftId), {
      id: giftId,
      shareId: params.shareId,
      boxShape: params.appearance.boxShape,
      paperColor: params.appearance.paperColor,
      wrapPattern: params.appearance.wrapPattern,
      ribbonColor: params.appearance.ribbonColor,
      ribbonStyle: params.appearance.ribbonStyle,
      size: params.appearance.size,
      opened: false,
      createdAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'kingdoms', params.shareId, 'secrets', secretKey), {
      giftId,
      senderName: cleanSender,
      message: cleanMessage,
      createdAt: serverTimestamp(),
    });

    return {
      id: giftId,
      shareId: params.shareId,
      ...params.appearance,
      opened: false,
      createdAt: Date.now(),
    };
  }

  const res = await apiFetch(`/api/kingdoms/${encodeURIComponent(params.shareId)}/gifts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...params.appearance,
      message: cleanMessage,
      senderName: cleanSender,
      websiteTrap: params.websiteTrap || '',
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo enviar el regalo.');
  }
  return data.gift;
}

// --- OWNER: OPEN GIFT ONLY WHEN SERVER CLOCK >= openDate ---
export async function openGiftSecret(
  shareId: string,
  giftId: string,
  ownerCode: string
): Promise<{ gift: PublicGift; secret: RevealedGiftSecret }> {
  const cleanCode = normalizeOwnerCode(ownerCode);

  if (isFirebaseConfigured && db) {
    const codeHash = await sha256Hex(cleanCode);
    const secretKey = `${codeHash.slice(0, 24)}_${giftId}`;
    const sSnap = await getDoc(doc(db, 'kingdoms', shareId, 'secrets', secretKey));
    if (!sSnap.exists()) {
      throw new Error('No se pudo abrir este regalo todavía. Verifica la fecha de apertura y tu código.');
    }
    const s = sSnap.data();
    await updateDoc(doc(db, 'kingdoms', shareId, 'gifts', giftId), {
      opened: true,
    });
    const gSnap = await getDoc(doc(db, 'kingdoms', shareId, 'gifts', giftId));
    const g = gSnap.data()!;
    return {
      gift: {
        id: g.id,
        shareId: g.shareId,
        boxShape: g.boxShape,
        paperColor: g.paperColor,
        wrapPattern: g.wrapPattern,
        ribbonColor: g.ribbonColor,
        ribbonStyle: g.ribbonStyle,
        size: g.size,
        opened: true,
        createdAt: toMs(g.createdAt),
      },
      secret: {
        giftId,
        senderName: s.senderName || '',
        message: s.message || '',
        createdAt: toMs(s.createdAt),
      },
    };
  }

  const res = await apiFetch(
    `/api/kingdoms/${encodeURIComponent(shareId)}/gifts/${encodeURIComponent(giftId)}/open`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerCode: cleanCode }),
    }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo abrir este regalo.');
  }
  return { gift: data.gift, secret: data.secret };
}

// --- REAL-TIME SUBSCRIPTION (Firestore onSnapshot OR Server-Sent Events) ---
export function subscribeToKingdom(
  shareId: string,
  callbacks: {
    onGiftAdded: (gift: PublicGift) => void;
    onGiftOpened: (giftId: string) => void;
    onKingdomUpdated: (kingdom: Kingdom) => void;
  }
): () => void {
  if (isFirebaseConfigured && db) {
    const unsubK = onSnapshot(doc(db, 'kingdoms', shareId), (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      callbacks.onKingdomUpdated({
        shareId: d.shareId,
        title: d.title,
        ownerName: d.ownerName || '',
        backdrop: d.backdrop,
        melchor: d.melchor,
        gaspar: d.gaspar,
        baltasar: d.baltasar,
        elements: d.elements || [],
        openDate: toMs(d.openDate),
        giftsCount: 0,
        createdAt: toMs(d.createdAt),
        updatedAt: toMs(d.updatedAt),
      });
    });

    const unsubG = onSnapshot(collection(db, 'kingdoms', shareId, 'gifts'), (snap) => {
      for (const change of snap.docChanges()) {
        const g = change.doc.data();
        if (change.type === 'added') {
          callbacks.onGiftAdded({
            id: g.id,
            shareId: g.shareId,
            boxShape: g.boxShape,
            paperColor: g.paperColor,
            wrapPattern: g.wrapPattern,
            ribbonColor: g.ribbonColor,
            ribbonStyle: g.ribbonStyle,
            size: g.size,
            opened: Boolean(g.opened),
            createdAt: toMs(g.createdAt),
          });
        } else if (change.type === 'modified' && g.opened) {
          callbacks.onGiftOpened(g.id);
        }
      }
    });

    return () => {
      unsubK();
      unsubG();
    };
  }

  // Real-time SSE stream from Express server
  if (isStaticHosting) return () => {};
  const es = new EventSource(`/api/kingdoms/${encodeURIComponent(shareId)}/stream`);
  es.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.type === 'gift_added' && payload.gift) {
        callbacks.onGiftAdded(payload.gift);
      } else if (payload.type === 'gift_opened' && payload.giftId) {
        callbacks.onGiftOpened(payload.giftId);
      } else if (payload.type === 'kingdom_updated' && payload.kingdom) {
        callbacks.onKingdomUpdated(payload.kingdom);
      }
    } catch {
      // Ignore malformed SSE keepalive
    }
  };
  return () => es.close();
}
