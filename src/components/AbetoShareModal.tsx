import { useState } from 'react';
import { Check, Copy, Instagram, MessageCircle, Share2, X } from 'lucide-react';
import { buildKingdomShareUrl } from '../services/kingdomService';

interface AbetoShareModalProps {
  shareId: string;
  title: string;
  ownerCode?: string;
  onClose: () => void;
}

export function AbetoShareModal({
  shareId,
  title,
  ownerCode,
  onClose,
}: AbetoShareModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedIg, setCopiedIg] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const shareUrl = buildKingdomShareUrl(shareId);
  const message = `¡Mis Reyes Magos ya están listos! Entra en este enlace y déjame un regalo cerrado con una dedicatoria secreta:\n${shareUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: '¡Déjame un regalo secreto a los pies de mis Reyes Magos!',
          url: shareUrl,
        });
      } catch {
        // cancelled
      }
    } else {
      await copyText(shareUrl, setCopiedLink);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-enter"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-[#E8C164]/35 bg-[#0D1126] p-6 sm:p-8 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-lg p-2 text-[#B6BAD6] hover:bg-white/10 hover:text-[#F8F4EA] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1.5 pr-8">
          <h2 className="font-display text-3xl font-semibold text-[#F7E1A0]">
            COMPARTIR MIS REYES
          </h2>
          <p className="text-sm text-[#B6BAD6] leading-relaxed">
            Envía este enlace a tu familia y amigos. Cualquier persona podrá dejar un regalo cerrado con una dedicatoria secreta, <strong className="text-[#F8F4EA]">sin registrarse</strong>.
          </p>
        </div>

        {/* Share URL */}
        <div className="flex items-center gap-2 rounded-xl border border-[#E8C164]/25 bg-[#070A18] p-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Enlace público"
            className="flex-1 bg-transparent px-2 text-xs text-[#F8F4EA] select-all"
          />
          <button
            type="button"
            onClick={() => copyText(shareUrl, setCopiedLink)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8C164] px-3.5 py-2 text-xs font-semibold text-[#070A18] hover:bg-[#F7E1A0] cursor-pointer whitespace-nowrap"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedLink ? 'Copiado' : 'Copiar'}
          </button>
        </div>

        {/* Social share buttons */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 py-3 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <button
            type="button"
            onClick={() => copyText(message, setCopiedIg)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-400/35 bg-pink-500/15 py-3 text-xs font-semibold text-pink-200 hover:bg-pink-500/25 transition-colors cursor-pointer"
          >
            {copiedIg ? <Check className="h-4 w-4" /> : <Instagram className="h-4 w-4" />}
            {copiedIg ? 'Texto copiado' : 'Instagram'}
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-semibold text-[#F8F4EA] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            Otras apps
          </button>
        </div>

        {/* Private Owner Code reminder */}
        {ownerCode && (
          <div className="rounded-xl border border-[#E8C164]/25 bg-[#151A36]/75 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F7E1A0]">
                Tu código privado de propietario
              </span>
              <button
                type="button"
                onClick={() => copyText(ownerCode, setCopiedCode)}
                className="text-[11px] font-medium text-[#E8C164] hover:underline cursor-pointer"
              >
                {copiedCode ? 'Código copiado' : 'Copiar código'}
              </button>
            </div>
            <p className="font-mono text-lg font-bold tracking-widest text-[#FFF8E6] tabular-nums">
              {ownerCode}
            </p>
            <p className="text-[11px] text-[#B6BAD6]">
              No compartas este código con los invitados. Lo necesitarás para editar tus Reyes y abrir los regalos.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
