import { useState } from 'react';
import { AlertCircle, Gift, Loader2, Lock, X } from 'lucide-react';
import type { GiftAppearance, PublicGift } from '../types';
import { BLUEPRINT_LIMITS } from '../types';
import {
  BOX_SHAPES,
  PAPER_COLORS,
  RIBBON_COLORS,
  RIBBON_STYLES,
  WRAP_PATTERNS,
} from '../data/presets';
import { WrappedGiftSvg } from './WrappedGiftSvg';
import { sendClosedGift } from '../services/kingdomService';

interface GiftWrapperModalProps {
  shareId: string;
  kingdomTitle: string;
  onClose: () => void;
  onGiftSent: (gift: PublicGift) => void;
}

export function GiftWrapperModal({
  shareId,
  kingdomTitle,
  onClose,
  onGiftSent,
}: GiftWrapperModalProps) {
  const [step, setStep] = useState<'wrap' | 'note'>('wrap');
  const [appearance, setAppearance] = useState<GiftAppearance>({
    boxShape: 'square',
    paperColor: '#9E213A',
    wrapPattern: 'stars',
    ribbonColor: '#F0CA6E',
    ribbonStyle: 'classic',
    size: 'md',
  });
  const [message, setMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanMsg = message.trim();
    if (cleanMsg.length < BLUEPRINT_LIMITS.MESSAGE_MIN) {
      setError('Escribe una dedicatoria secreta para guardar dentro de la caja.');
      return;
    }
    setSending(true);
    try {
      const gift = await sendClosedGift({
        shareId,
        appearance,
        message: cleanMsg,
        senderName,
        websiteTrap,
      });
      onGiftSent(gift);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar tu regalo.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-wrap-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-enter"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E8C164]/35 bg-[#0D1126] p-6 sm:p-7 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-lg p-2 text-[#B6BAD6] hover:bg-white/10 hover:text-[#F8F4EA] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1 pr-8">
          <h2 id="gift-wrap-title" className="font-display text-3xl font-semibold text-[#F7E1A0]">
            Dejar un regalo secreto
          </h2>
          <p className="text-xs text-[#B6BAD6]">
            Para <strong className="text-[#F8F4EA]">{kingdomTitle}</strong> · Tu regalo llegará cerrado y su dedicatoria permanecerá oculta hasta la fecha de apertura.
          </p>
        </div>

        {/* Live wrapped gift preview */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8C164]/20 bg-gradient-to-b from-[#151A38] to-[#080B1C] py-5">
          <div className="animate-float-gentle">
            <WrappedGiftSvg appearance={appearance} className="w-32 h-32 sm:w-36 sm:h-36 drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]" />
          </div>
          <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#F7E1A0]/85">
            <Lock className="h-3 w-3" />
            Regalo cerrado hasta la apertura
          </span>
        </div>

        {/* Two-step tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#070A18] border border-white/10">
          <button
            type="button"
            onClick={() => setStep('wrap')}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              step === 'wrap' ? 'bg-[#E8C164] text-[#070A18]' : 'text-[#B6BAD6] hover:text-[#F8F4EA]'
            }`}
          >
            1. Envolver regalo
          </button>
          <button
            type="button"
            onClick={() => setStep('note')}
            className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              step === 'note' ? 'bg-[#E8C164] text-[#070A18]' : 'text-[#B6BAD6] hover:text-[#F8F4EA]'
            }`}
          >
            2. Dedicatoria secreta
          </button>
        </div>

        {step === 'wrap' ? (
          <div className="space-y-4">
            {/* Box shape */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#F7E1A0]">Tipo de caja</span>
              <div className="grid grid-cols-5 gap-1.5">
                {BOX_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAppearance((p) => ({ ...p, boxShape: s.id }))}
                    className={`rounded-lg border py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                      appearance.boxShape === s.id
                        ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                        : 'border-white/10 bg-[#070A18]/60 text-[#B6BAD6] hover:text-[#F8F4EA]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Paper color */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#F7E1A0]">Color del papel</span>
              <div className="flex flex-wrap gap-2">
                {PAPER_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() => setAppearance((p) => ({ ...p, paperColor: c.hex }))}
                    className={`h-8 w-8 rounded-full border-2 transition-transform cursor-pointer ${
                      appearance.paperColor === c.hex
                        ? 'border-[#FFF4C8] scale-110'
                        : 'border-white/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    aria-label={c.label}
                  />
                ))}
              </div>
            </div>

            {/* Pattern */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#F7E1A0]">Diseño del envoltorio</span>
              <div className="grid grid-cols-5 gap-1.5">
                {WRAP_PATTERNS.map((pat) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => setAppearance((p) => ({ ...p, wrapPattern: pat.id }))}
                    className={`rounded-lg border py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                      appearance.wrapPattern === pat.id
                        ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                        : 'border-white/10 bg-[#070A18]/60 text-[#B6BAD6] hover:text-[#F8F4EA]'
                    }`}
                  >
                    {pat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ribbon color & style */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#F7E1A0]">Color del lazo</span>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => setAppearance((p) => ({ ...p, ribbonColor: c.hex }))}
                      className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                        appearance.ribbonColor === c.hex
                          ? 'border-[#FFF4C8] scale-110'
                          : 'border-white/15'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      aria-label={c.label}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#F7E1A0]">Tamaño</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['sm', 'Pequeño'],
                      ['md', 'Mediano'],
                      ['lg', 'Grande'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAppearance((p) => ({ ...p, size: val }))}
                      className={`rounded-lg border py-1.5 text-[11px] font-medium cursor-pointer ${
                        appearance.size === val
                          ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                          : 'border-white/10 bg-[#070A18]/60 text-[#B6BAD6]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#F7E1A0]">Diseño del lazo</span>
              <div className="grid grid-cols-4 gap-1.5">
                {RIBBON_STYLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setAppearance((p) => ({ ...p, ribbonStyle: r.id }))}
                    className={`rounded-lg border py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                      appearance.ribbonStyle === r.id
                        ? 'border-[#E8C164] bg-[#E8C164]/15 text-[#F8F4EA]'
                        : 'border-white/10 bg-[#070A18]/60 text-[#B6BAD6] hover:text-[#F8F4EA]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep('note')}
              className="w-full rounded-xl bg-[#E8C164] py-3 text-sm font-semibold text-[#070A18] hover:bg-[#F7E1A0] transition-colors cursor-pointer"
            >
              Continuar a la dedicatoria secreta
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wrap-message" className="flex justify-between text-xs font-medium text-[#D8DCF0]">
                <span>Dedicatoria secreta *</span>
                <span className="text-[#9EA3C4] tabular-nums">
                  {message.length}/{BLUEPRINT_LIMITS.MESSAGE_MAX}
                </span>
              </label>
              <textarea
                id="wrap-message"
                required
                rows={4}
                maxLength={BLUEPRINT_LIMITS.MESSAGE_MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Solo podrá leer este mensaje cuando llegue la fecha de apertura..."
                className="w-full rounded-xl border border-white/15 bg-[#070A18]/85 px-4 py-3 text-sm text-[#F8F4EA] placeholder:text-[#7F84A8] focus:border-[#E8C164] resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wrap-sender" className="block text-xs font-medium text-[#D8DCF0]">
                Tu nombre <span className="text-[#9EA3C4] font-normal">(opcional)</span>
              </label>
              <input
                id="wrap-sender"
                type="text"
                maxLength={BLUEPRINT_LIMITS.SENDER_NAME_MAX}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Si lo dejas en blanco aparecerá «Alguien especial»"
                className="w-full rounded-xl border border-white/15 bg-[#070A18]/85 px-4 py-2.5 text-sm text-[#F8F4EA] placeholder:text-[#7F84A8] focus:border-[#E8C164]"
              />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setStep('wrap')}
                className="rounded-xl border border-white/15 py-3 text-xs font-semibold text-[#D8DCF0] hover:bg-white/5 cursor-pointer"
              >
                Atrás
              </button>
              <button
                type="submit"
                disabled={sending}
                className="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8C164] py-3 text-sm font-semibold text-[#070A18] hover:bg-[#F7E1A0] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
                ENVIAR REGALO
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
