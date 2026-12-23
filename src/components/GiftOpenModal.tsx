import { useState } from 'react';
import { Calendar, Gift, Loader2, Lock, X } from 'lucide-react';
import type { PublicGift, RevealedGiftSecret } from '../types';
import { WrappedGiftSvg } from './WrappedGiftSvg';
import { formatSpanishDate, openGiftSecret } from '../services/kingdomService';

interface GiftOpenModalProps {
  shareId: string;
  gift: PublicGift;
  isOwner: boolean;
  ownerCode: string;
  openDate: number;
  serverTime: number;
  existingSecret: RevealedGiftSecret | null;
  onClose: () => void;
  onOpened: (gift: PublicGift, secret: RevealedGiftSecret) => void;
}

export function GiftOpenModal({
  shareId,
  gift,
  isOwner,
  ownerCode,
  openDate,
  serverTime,
  existingSecret,
  onClose,
  onOpened,
}: GiftOpenModalProps) {
  const [opening, setOpening] = useState(false);
  const [secret, setSecret] = useState<RevealedGiftSecret | null>(existingSecret);
  const [isUnwrapped, setIsUnwrapped] = useState(Boolean(existingSecret));
  const [error, setError] = useState('');

  const isUnlocked = serverTime >= openDate || Date.now() >= openDate;
  const msLeft = Math.max(0, openDate - Math.max(serverTime, Date.now()));
  const daysLeft = Math.floor(msLeft / 86_400_000);
  const hoursLeft = Math.floor((msLeft % 86_400_000) / 3_600_000);

  const handleOpen = async () => {
    setOpening(true);
    setError('');
    try {
      const res = await openGiftSecret(shareId, gift.id, ownerCode);
      setIsUnwrapped(true);
      setSecret(res.secret);
      onOpened(res.gift, res.secret);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir este regalo.');
    } finally {
      setOpening(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-enter"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[#E8C164]/35 bg-[#0D1126] p-6 sm:p-8 text-center shadow-2xl space-y-5 overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-lg p-2 text-[#B6BAD6] hover:bg-white/10 hover:text-[#F8F4EA] cursor-pointer z-20"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Golden burst when opened */}
        {isUnwrapped && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(247,225,160,0.28),transparent_70%)]"
          />
        )}

        <div className="relative z-10 flex flex-col items-center pt-2">
          <div className={opening ? 'animate-bounce' : isUnwrapped ? '' : 'animate-float-gentle'}>
            <WrappedGiftSvg
              appearance={gift}
              opened={isUnwrapped}
              className="w-32 h-32 drop-shadow-[0_14px_26px_rgba(232,193,100,0.22)]"
            />
          </div>
          <p className="mt-2 text-xs text-[#9EA3C4] tabular-nums">
            Recibido el {formatSpanishDate(gift.createdAt)}
          </p>
        </div>

        {/* CASE 1: Guest */}
        {!isOwner && (
          <div className="relative z-10 space-y-3">
            <h2 className="font-display text-3xl font-semibold text-[#F7E1A0]">
              Un regalo secreto
            </h2>
            <p className="text-sm text-[#B6BAD6] leading-relaxed">
              Esta caja contiene una dedicatoria secreta. Solo el propietario de estos Reyes Magos podrá abrirla a partir del{' '}
              <strong className="text-[#F8F4EA]">{formatSpanishDate(openDate)}</strong>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 rounded-xl border border-[#E8C164]/35 px-6 py-2.5 text-xs font-semibold text-[#F7E1A0] hover:bg-[#E8C164]/10 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        )}

        {/* CASE 2: Owner, but still locked before openDate */}
        {isOwner && !isUnlocked && !secret && (
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8C164]">
              <Lock className="h-3.5 w-3.5" />
              Regalo cerrado hasta la fecha de apertura
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#F8F4EA]">
              {daysLeft > 0
                ? `Faltan ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'} y ${hoursLeft}h`
                : `Faltan ${hoursLeft} horas`}
            </h2>
            <p className="text-sm text-[#B6BAD6] leading-relaxed">
              La dedicatoria interior permanece protegida hasta el{' '}
              <strong className="text-[#F7E1A0]">{formatSpanishDate(openDate)}</strong>. ¡La espera hace que la magia sea aún mayor!
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-[#9EA3C4] pt-1">
              <Calendar className="h-3.5 w-3.5" />
              Apertura programada: {formatSpanishDate(openDate)}
            </div>
          </div>
        )}

        {/* CASE 3: Owner, unlocked and ready to open */}
        {isOwner && isUnlocked && !secret && (
          <div className="relative z-10 space-y-4">
            <h2 className="font-display text-3xl font-semibold text-[#F7E1A0]">
              ¡Ya puedes abrir este regalo!
            </h2>
            <p className="text-sm text-[#B6BAD6]">
              Ha llegado el momento mágico. Pulsa el botón para descubrir la dedicatoria secreta.
            </p>
            {error && <p className="text-xs text-red-300">{error}</p>}
            <button
              type="button"
              onClick={handleOpen}
              disabled={opening}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8C164] py-3.5 text-sm font-semibold text-[#070A18] hover:bg-[#F7E1A0] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {opening ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
              Abrir mi regalo
            </button>
          </div>
        )}

        {/* CASE 4: Opened — Magical Dedication Card Reveal */}
        {isOwner && secret && (
          <div className="relative z-10 space-y-4 animate-enter">
            <div className="rounded-xl border border-[#E8C164]/45 bg-gradient-to-br from-[#191D3D] to-[#111329] p-6 space-y-3 shadow-inner">
              <p className="font-display text-2xl sm:text-3xl italic text-[#FFF8E6] leading-snug">
                “{secret.message}”
              </p>
              <div className="pt-2 border-t border-[#E8C164]/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F7E1A0]">
                  — {secret.senderName.trim() || 'Alguien especial'}
                </span>
                <span className="text-[#9EA3C4] tabular-nums">
                  {formatSpanishDate(secret.createdAt)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#E8C164] px-7 py-2.5 text-xs font-semibold text-[#070A18] hover:bg-[#F7E1A0] cursor-pointer"
            >
              Volver a mis Reyes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
