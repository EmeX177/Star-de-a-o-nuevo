import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Gift,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  Share2,
} from 'lucide-react';
import type {
  AppView,
  Kingdom,
  PublicGift,
  RevealedGiftSecret,
} from './types';
import {
  createDefaultElements,
  createDefaultKings,
  getDefaultOpenDateIso,
} from './data/presets';
import {
  accessKingdomByCode,
  buildKingdomShareUrl,
  createKingdom,
  formatSpanishDate,
  getPublicKingdom,
  getSavedCodeShortcuts,
  subscribeToKingdom,
  updateKingdom,
} from './services/kingdomService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StarfieldBackground } from './components/StarfieldBackground';
import { AbetoKingsStage } from './components/AbetoKingsStage';
import { KingdomEditor, type KingdomDraft } from './components/KingdomEditor';
import { GiftWrapperModal } from './components/GiftWrapperModal';
import { GiftOpenModal } from './components/GiftOpenModal';
import { AbetoShareModal } from './components/AbetoShareModal';
import { OwnerCodeModal } from './components/OwnerCodeModal';
import { OpenedGallery } from './components/OpenedGallery';

function readShareParam(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return (params.get('r') || params.get('share') || '').trim();
}

function toDatetimeLocalIso(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildInitialDraft(): KingdomDraft {
  const kings = createDefaultKings();
  return {
    title: 'Mis Reyes Magos',
    ownerName: '',
    backdrop: 'desert',
    melchor: kings.melchor,
    gaspar: kings.gaspar,
    baltasar: kings.baltasar,
    elements: createDefaultElements(),
    openDateIso: getDefaultOpenDateIso(),
  };
}

function AppContent() {
  const initialShareId = useMemo(() => readShareParam(), []);
  const previewKings = useMemo(() => createDefaultKings(), []);
  const previewElements = useMemo(() => createDefaultElements(), []);

  const [view, setView] = useState<AppView>('stage');
  const [kingdom, setKingdom] = useState<Kingdom | null>(null);
  const [gifts, setGifts] = useState<PublicGift[]>([]);
  const [revealedSecrets, setRevealedSecrets] = useState<RevealedGiftSecret[]>([]);
  const [ownerCode, setOwnerCode] = useState<string>('');
  const [serverTime, setServerTime] = useState<number>(() => Date.now());
  const [loadingKingdom, setLoadingKingdom] = useState(Boolean(initialShareId));
  const [loadError, setLoadError] = useState('');

  // Editor state
  const [draft, setDraft] = useState<KingdomDraft>(() => buildInitialDraft());
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [editorError, setEditorError] = useState('');

  // Modals
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showWrapModal, setShowWrapModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [activeGiftModal, setActiveGiftModal] = useState<PublicGift | null>(null);
  const [wigglingGiftId, setWigglingGiftId] = useState<string | null>(null);
  const [justCreatedModal, setJustCreatedModal] = useState<{
    shareId: string;
    ownerCode: string;
    title: string;
  } | null>(null);
  const [copiedNewCode, setCopiedNewCode] = useState(false);
  const [copiedNewLink, setCopiedNewLink] = useState(false);
  const [notice, setNotice] = useState('');

  const noticeTimer = useRef<number | null>(null);
  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3600);
  }, []);

  const isOwner = Boolean(kingdom && ownerCode);
  const isUnlocked = kingdom ? Math.max(serverTime, Date.now()) >= kingdom.openDate : false;
  const savedShortcuts = getSavedCodeShortcuts();

  // Load shared kingdom immediately when opening `?r=<shareId>`
  useEffect(() => {
    if (!initialShareId) return;
    let active = true;
    async function loadPublic() {
      setLoadingKingdom(true);
      setLoadError('');
      try {
        // If user previously saved the ownerCode for this exact shareId on this device, auto-verify it
        const matchingShortcut = getSavedCodeShortcuts().find(
          (s) => s.shareId === initialShareId
        );
        if (matchingShortcut) {
          try {
            const ownerRes = await accessKingdomByCode(matchingShortcut.ownerCode);
            if (!active) return;
            setKingdom(ownerRes.kingdom);
            setGifts(ownerRes.gifts);
            setRevealedSecrets(ownerRes.revealedSecrets);
            setOwnerCode(ownerRes.ownerCode);
            setServerTime(ownerRes.serverTime);
            return;
          } catch {
            // Fall through to guest view
          }
        }
        const pub = await getPublicKingdom(initialShareId);
        if (!active) return;
        setKingdom(pub.kingdom);
        setGifts(pub.gifts);
        setServerTime(pub.serverTime);
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'No encontramos estos Reyes Magos.'
        );
      } finally {
        if (active) setLoadingKingdom(false);
      }
    }
    void loadPublic();
    return () => {
      active = false;
    };
  }, [initialShareId]);

  // Real-time subscription for live gift arrivals & reveals
  useEffect(() => {
    if (!kingdom?.shareId) return;
    return subscribeToKingdom(kingdom.shareId, {
      onGiftAdded: (gift) => {
        setGifts((prev) => {
          if (prev.some((g) => g.id === gift.id)) return prev;
          return [...prev, gift];
        });
      },
      onGiftOpened: (giftId) => {
        setGifts((prev) =>
          prev.map((g) => (g.id === giftId ? { ...g, opened: true } : g))
        );
      },
      onKingdomUpdated: (updated) => {
        setKingdom((prev) => (prev ? { ...prev, ...updated, giftsCount: prev.giftsCount } : updated));
      },
    });
  }, [kingdom?.shareId]);

  const setUrlShareId = (sid: string | null) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (sid) {
      url.search = `?r=${encodeURIComponent(sid)}`;
    } else {
      url.search = '';
    }
    window.history.replaceState({}, '', url.toString());
  };

  const handleStartCreate = () => {
    setDraft(buildInitialDraft());
    setIsEditingExisting(false);
    setEditorError('');
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartEdit = () => {
    if (!kingdom || !ownerCode) return;
    setDraft({
      title: kingdom.title,
      ownerName: kingdom.ownerName,
      backdrop: kingdom.backdrop,
      melchor: { ...kingdom.melchor },
      gaspar: { ...kingdom.gaspar },
      baltasar: { ...kingdom.baltasar },
      elements: kingdom.elements.map((e) => ({ ...e })),
      openDateIso: toDatetimeLocalIso(kingdom.openDate),
    });
    setIsEditingExisting(true);
    setEditorError('');
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitDraft = async () => {
    const cleanTitle = draft.title.trim() || 'Mis Reyes Magos';
    const parsedOpenDate = Date.parse(draft.openDateIso);
    const openDate = Number.isFinite(parsedOpenDate)
      ? parsedOpenDate
      : Date.parse(getDefaultOpenDateIso());

    setSavingDraft(true);
    setEditorError('');
    try {
      if (isEditingExisting && kingdom && ownerCode) {
        const updated = await updateKingdom(kingdom.shareId, ownerCode, {
          title: cleanTitle,
          ownerName: draft.ownerName.trim(),
          backdrop: draft.backdrop,
          melchor: draft.melchor,
          gaspar: draft.gaspar,
          baltasar: draft.baltasar,
          elements: draft.elements,
          openDate,
        });
        setKingdom(updated);
        setView('stage');
        showNotice('Tus Reyes Magos se han actualizado.');
      } else {
        const created = await createKingdom({
          title: cleanTitle,
          ownerName: draft.ownerName.trim(),
          backdrop: draft.backdrop,
          melchor: draft.melchor,
          gaspar: draft.gaspar,
          baltasar: draft.baltasar,
          elements: draft.elements,
          openDate,
        });
        setKingdom(created.kingdom);
        setGifts([]);
        setRevealedSecrets([]);
        setOwnerCode(created.ownerCode);
        setServerTime(Date.now());
        setUrlShareId(created.kingdom.shareId);
        setView('stage');
        setJustCreatedModal({
          shareId: created.kingdom.shareId,
          ownerCode: created.ownerCode,
          title: created.kingdom.title,
        });
      }
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'No se pudieron guardar tus Reyes Magos.'
      );
    } finally {
      setSavingDraft(false);
    }
  };

  const handleAccessByCode = async (rawCode: string) => {
    const res = await accessKingdomByCode(rawCode);
    setKingdom(res.kingdom);
    setGifts(res.gifts);
    setRevealedSecrets(res.revealedSecrets);
    setOwnerCode(res.ownerCode);
    setServerTime(res.serverTime);
    setLoadError('');
    setUrlShareId(res.kingdom.shareId);
    setView('stage');
    showNotice(`Bienvenido a «${res.kingdom.title}».`);
  };

  const handleClickGift = (gift: PublicGift) => {
    setWigglingGiftId(gift.id);
    window.setTimeout(() => setWigglingGiftId(null), 500);
    setActiveGiftModal(gift);
  };

  const handleGiftSent = (newGift: PublicGift) => {
    setShowWrapModal(false);
    setGifts((prev) => (prev.some((g) => g.id === newGift.id) ? prev : [...prev, newGift]));
    showNotice('¡Tu regalo cerrado ya está a los pies de los Reyes Magos!');
  };

  const handleGiftOpened = (updatedGift: PublicGift, secret: RevealedGiftSecret) => {
    setGifts((prev) => prev.map((g) => (g.id === updatedGift.id ? updatedGift : g)));
    setRevealedSecrets((prev) => {
      if (prev.some((s) => s.giftId === secret.giftId)) return prev;
      return [secret, ...prev];
    });
  };

  const handleGoHome = () => {
    setKingdom(null);
    setGifts([]);
    setRevealedSecrets([]);
    setOwnerCode('');
    setLoadError('');
    setUrlShareId(null);
    setView('stage');
  };

  const copyValue = async (val: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(val);
      setter(true);
      window.setTimeout(() => setter(false), 2400);
    } catch {
      // ignore
    }
  };

  // Countdown label helper
  const countdownText = useMemo(() => {
    if (!kingdom) return '';
    const diff = kingdom.openDate - Math.max(serverTime, Date.now());
    if (diff <= 0) return '¡Ya puedes abrir tus regalos!';
    const days = Math.floor(diff / 86_400_000);
    const hours = Math.floor((diff % 86_400_000) / 3_600_000);
    if (days > 0) return `Apertura en ${days} ${days === 1 ? 'día' : 'días'} · ${formatSpanishDate(kingdom.openDate)}`;
    return `Apertura en ${Math.max(1, hours)}h · ${formatSpanishDate(kingdom.openDate)}`;
  }, [kingdom, serverTime]);

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#F8F4EA]">
      <StarfieldBackground />

      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-40 border-b border-[#E8C164]/15 bg-[#070A18]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <button
            type="button"
            onClick={handleGoHome}
            className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-[#F7E1A0] hover:text-[#FFF4C8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            MIS REYES MAGOS
          </button>

          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#B6BAD6]">
            <button
              type="button"
              onClick={handleGoHome}
              className="hover:text-[#F8F4EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={handleStartCreate}
              className="hover:text-[#F8F4EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Crear mis Reyes
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => setView('opened_gallery')}
                className="hover:text-[#F8F4EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Regalos abiertos
              </button>
            )}
          </nav>

          <button
            type="button"
            onClick={() => (isOwner ? setShowShareModal(true) : setShowCodeModal(true))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8C164]/45 bg-[#E8C164]/12 px-3.5 py-2 text-xs font-semibold text-[#F7E1A0] hover:bg-[#E8C164]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isOwner ? <Share2 className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
            {isOwner ? 'Compartir' : 'Tengo un código'}
          </button>
        </div>
      </header>

      {/* Toast notification */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#E8C164]/50 bg-[#0D1126]/95 px-5 py-2.5 text-xs font-medium text-[#F7E1A0] shadow-2xl backdrop-blur-md animate-enter whitespace-nowrap"
        >
          {notice}
        </div>
      )}

      {/* VIEW: Loading shared kingdom */}
      {loadingKingdom && (
        <main className="relative z-10 min-h-[75vh] flex flex-col items-center justify-center gap-3 text-sm text-[#B6BAD6]">
          <Loader2 className="h-6 w-6 animate-spin text-[#E8C164]" />
          <span>Cargando los Reyes Magos...</span>
        </main>
      )}

      {/* VIEW: Error loading share link */}
      {!loadingKingdom && loadError && (
        <main className="relative z-10 mx-auto max-w-md px-5 py-24 text-center space-y-5">
          <h1 className="font-display text-4xl font-semibold text-[#F7E1A0]">
            No encontramos estos Reyes
          </h1>
          <p className="text-sm text-[#B6BAD6]">{loadError}</p>
          <button
            type="button"
            onClick={handleGoHome}
            className="rounded-xl bg-[#E8C164] px-6 py-3 text-sm font-semibold text-[#070A18] hover:bg-[#F7E1A0] cursor-pointer"
          >
            Crear mis propios Reyes
          </button>
        </main>
      )}

      {/* VIEW: Editor */}
      {!loadingKingdom && !loadError && view === 'create' && (
        <KingdomEditor
          draft={draft}
          isEditingExisting={isEditingExisting}
          submitting={savingDraft}
          error={editorError}
          onChange={setDraft}
          onSubmit={handleSubmitDraft}
          onCancel={() => setView('stage')}
        />
      )}

      {/* VIEW: Opened Gifts Gallery */}
      {!loadingKingdom && !loadError && view === 'opened_gallery' && kingdom && isOwner && (
        <OpenedGallery
          title={kingdom.title}
          gifts={gifts}
          secrets={revealedSecrets}
          onBack={() => setView('stage')}
        />
      )}

      {/* VIEW: Main Interactive Stage (HOME — no kingdom loaded yet) */}
      {!loadingKingdom && !loadError && view === 'stage' && !kingdom && (
        <main className="relative z-10 mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-8 sm:pt-8 space-y-7 animate-enter">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F8F4EA] leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Crea tus Reyes Magos y recibe regalos secretos
            </h1>
            <p className="text-sm sm:text-base text-[#B6BAD6]">
              Sin correo ni registro. Personaliza a Melchor, Gaspar y Baltasar, comparte tu enlace y abre las dedicatorias el día mágico.
            </p>
          </div>

          {/* Centerpiece Joint Three Kings Stage */}
          <AbetoKingsStage
            backdrop="desert"
            melchor={previewKings.melchor}
            gaspar={previewKings.gaspar}
            baltasar={previewKings.baltasar}
            elements={previewElements}
            gifts={[]}
          />

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleStartCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E8C164] px-8 py-4 text-sm font-bold text-[#070A18] hover:bg-[#F7E1A0] transition-colors shadow-[0_0_32px_rgba(232,193,100,0.3)] cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              CREAR MIS REYES
            </button>
            <button
              type="button"
              onClick={() => setShowCodeModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8C164]/45 bg-[#131833]/80 px-6 py-4 text-sm font-semibold text-[#F8F4EA] hover:border-[#E8C164] hover:text-[#F7E1A0] transition-colors cursor-pointer whitespace-nowrap"
            >
              <KeyRound className="h-4 w-4" />
              TENGO UN CÓDIGO
            </button>
          </div>

          {/* Quick shortcut if user created Reyes earlier on this device */}
          {savedShortcuts.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-[#B6BAD6]">
              <span>Tus accesos recientes:</span>
              {savedShortcuts.slice(0, 3).map((s) => (
                <button
                  key={s.shareId}
                  type="button"
                  onClick={() => void handleAccessByCode(s.ownerCode)}
                  className="text-[#F7E1A0] underline underline-offset-4 hover:text-[#FFF4C8] cursor-pointer"
                >
                  {s.title}
                </button>
              ))}
            </div>
          )}

          <footer className="pt-8 text-center text-xs text-[#8D92B6]">
            STAR DE AÑO NUEVO · Melchor, Gaspar y Baltasar
          </footer>
        </main>
      )}

      {/* VIEW: Active Kingdom Stage (OWNER or GUEST) */}
      {!loadingKingdom && !loadError && view === 'stage' && kingdom && (
        <main className="relative z-10 mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-8 space-y-6 animate-enter">
          {/* Header summary above stage */}
          <div className="text-center space-y-1.5">
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F4EA]">
              {kingdom.title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm text-[#B6BAD6] tabular-nums">
              <span className="font-medium text-[#F7E1A0]">
                {gifts.length} {gifts.length === 1 ? 'regalo recibido' : 'regalos recibidos'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                {!isUnlocked && <Lock className="h-3.5 w-3.5 text-[#E8C164]" />}
                {countdownText}
              </span>
            </div>
          </div>

          {/* Centerpiece Joint Three Kings + Accumulated Closed Gifts */}
          <AbetoKingsStage
            backdrop={kingdom.backdrop}
            melchor={kingdom.melchor}
            gaspar={kingdom.gaspar}
            baltasar={kingdom.baltasar}
            elements={kingdom.elements}
            gifts={gifts}
            wigglingGiftId={wigglingGiftId}
            onClickGift={handleClickGift}
          />

          {/* Role-specific primary action bar */}
          {isOwner ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowShareModal(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E8C164] px-8 py-4 text-sm font-bold text-[#070A18] hover:bg-[#F7E1A0] transition-colors shadow-[0_0_30px_rgba(232,193,100,0.3)] cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="h-4 w-4" />
                  COMPARTIR MIS REYES
                </button>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E8C164]/40 bg-[#131833]/80 px-5 py-3.5 text-sm font-semibold text-[#F8F4EA] hover:border-[#E8C164] cursor-pointer whitespace-nowrap"
                >
                  <Edit3 className="h-4 w-4" />
                  Editar mis Reyes
                </button>
                <button
                  type="button"
                  onClick={() => setView('opened_gallery')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#131833]/80 px-5 py-3.5 text-sm font-semibold text-[#F8F4EA] hover:border-[#E8C164]/50 cursor-pointer whitespace-nowrap"
                >
                  <Gift className="h-4 w-4" />
                  Regalos abiertos ({revealedSecrets.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#9EA3C4]">
                <span>
                  Código privado:{' '}
                  <strong className="font-mono text-[#F7E1A0] tracking-wider">{ownerCode}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setShowWrapModal(true)}
                  className="text-[#D8DCF0] hover:text-[#F7E1A0] underline underline-offset-4 cursor-pointer"
                >
                  Probar «Dejar un regalo»
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <button
                type="button"
                onClick={() => setShowWrapModal(true)}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#E8C164] px-9 py-4 text-sm font-bold text-[#070A18] hover:bg-[#F7E1A0] transition-colors shadow-[0_0_32px_rgba(232,193,100,0.34)] cursor-pointer whitespace-nowrap"
              >
                <Gift className="h-5 w-5" />
                DEJAR UN REGALO
              </button>
              <p className="text-xs text-[#B6BAD6] max-w-md mx-auto">
                Envuelve una caja con tu dedicatoria secreta sin registrarte. Nadie podrá leer tu mensaje hasta la fecha de apertura.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-[#9EA3C4]">
                <button
                  type="button"
                  onClick={() => setShowCodeModal(true)}
                  className="hover:text-[#F7E1A0] underline underline-offset-4 cursor-pointer"
                >
                  ¿Eres el propietario? Introduce tu código
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleStartCreate}
                  className="hover:text-[#F7E1A0] underline underline-offset-4 cursor-pointer"
                >
                  Crear mis propios Reyes
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* Celebratory Modal immediately after creating Kings */}
      {justCreatedModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-enter"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E8C164]/45 bg-[#0D1126] p-6 sm:p-8 text-center shadow-2xl space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7E1A0]">
              ¡Tus Reyes están listos!
            </h2>
            <p className="text-xs sm:text-sm text-[#B6BAD6] leading-relaxed">
              Guarda tu <strong className="text-[#F8F4EA]">código privado de propietario</strong> para volver a entrar cuando quieras y abrir tus regalos.
            </p>

            <div className="rounded-xl border border-[#E8C164]/40 bg-[#070A18] p-4 space-y-2">
              <p className="text-[11px] text-[#B6BAD6]">Código privado (solo para ti)</p>
              <p className="font-mono text-2xl font-bold tracking-widest text-[#FFF8E6]">
                {justCreatedModal.ownerCode}
              </p>
              <button
                type="button"
                onClick={() => void copyValue(justCreatedModal.ownerCode, setCopiedNewCode)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8C164] hover:underline cursor-pointer"
              >
                {copiedNewCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedNewCode ? 'Código copiado' : 'Copiar código'}
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  void copyValue(buildKingdomShareUrl(justCreatedModal.shareId), setCopiedNewLink)
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8C164]/40 bg-[#131833] py-3 text-xs font-semibold text-[#F7E1A0] hover:border-[#E8C164] cursor-pointer"
              >
                {copiedNewLink ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {copiedNewLink ? 'Enlace copiado para compartir' : 'Copiar enlace público para invitados'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setJustCreatedModal(null);
                  setShowShareModal(true);
                }}
                className="w-full rounded-xl bg-[#E8C164] py-3 text-sm font-bold text-[#070A18] hover:bg-[#F7E1A0] cursor-pointer"
              >
                Entrar y compartir mis Reyes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Owner Code Modal */}
      {showCodeModal && (
        <OwnerCodeModal
          onClose={() => setShowCodeModal(false)}
          onSubmitCode={handleAccessByCode}
        />
      )}

      {/* Gift Wrapper Modal (Guests & Owner test) */}
      {showWrapModal && kingdom && (
        <GiftWrapperModal
          shareId={kingdom.shareId}
          kingdomTitle={kingdom.title}
          onClose={() => setShowWrapModal(false)}
          onGiftSent={handleGiftSent}
        />
      )}

      {/* Gift Open / Locked Modal */}
      {activeGiftModal && kingdom && (
        <GiftOpenModal
          shareId={kingdom.shareId}
          gift={activeGiftModal}
          isOwner={isOwner}
          ownerCode={ownerCode}
          openDate={kingdom.openDate}
          serverTime={serverTime}
          existingSecret={
            revealedSecrets.find((s) => s.giftId === activeGiftModal.id) || null
          }
          onClose={() => setActiveGiftModal(null)}
          onOpened={handleGiftOpened}
        />
      )}

      {/* Share Modal */}
      {showShareModal && kingdom && (
        <AbetoShareModal
          shareId={kingdom.shareId}
          title={kingdom.title}
          ownerCode={ownerCode}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
