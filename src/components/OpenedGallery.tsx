import { ArrowLeft, Gift } from 'lucide-react';
import type { PublicGift, RevealedGiftSecret } from '../types';
import { WrappedGiftSvg } from './WrappedGiftSvg';
import { formatSpanishDate } from '../services/kingdomService';

interface OpenedGalleryProps {
  title: string;
  gifts: PublicGift[];
  secrets: RevealedGiftSecret[];
  onBack: () => void;
}

export function OpenedGallery({ title, gifts, secrets, onBack }: OpenedGalleryProps) {
  const openedItems = secrets
    .map((sec) => ({
      secret: sec,
      gift: gifts.find((g) => g.id === sec.giftId),
    }))
    .filter((x) => Boolean(x.gift));

  return (
    <main className="relative z-10 mx-auto max-w-5xl px-5 py-8 sm:py-12 space-y-8 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8C164]/15 pb-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8C164] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a mis Reyes
          </button>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F8F4EA]">
            Regalos abiertos
          </h1>
          <p className="text-sm text-[#B6BAD6] mt-1">
            {title} · {openedItems.length}{' '}
            {openedItems.length === 1 ? 'dedicatoria abierta' : 'dedicatorias abiertas'}
          </p>
        </div>
      </div>

      {openedItems.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0D1126]/70 p-12 text-center space-y-3">
          <Gift className="h-9 w-9 mx-auto text-[#E8C164]/60" />
          <h2 className="font-display text-2xl font-semibold text-[#F8F4EA]">
            Aún no has abierto ningún regalo
          </h2>
          <p className="text-sm text-[#B6BAD6] max-w-md mx-auto">
            Cuando llegue la fecha de apertura, pulsa cada regalo a los pies de tus Reyes Magos para revelar su dedicatoria y guardarla aquí.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {openedItems.map(({ secret, gift }) => (
            <article
              key={secret.giftId}
              className="flex gap-4 rounded-2xl border border-[#E8C164]/25 bg-gradient-to-br from-[#131833]/92 to-[#0C1024]/92 p-5"
            >
              <div className="shrink-0">
                <WrappedGiftSvg appearance={gift!} opened className="w-20 h-20" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
                <p className="font-display text-2xl italic text-[#FFF8E6] leading-snug">
                  “{secret.message}”
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                  <span className="font-semibold text-[#F7E1A0]">
                    — {secret.senderName.trim() || 'Alguien especial'}
                  </span>
                  <span className="text-[#9EA3C4] tabular-nums">
                    {formatSpanishDate(secret.createdAt)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
