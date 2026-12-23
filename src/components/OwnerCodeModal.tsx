import { useState } from 'react';
import { AlertCircle, KeyRound, Loader2, X } from 'lucide-react';
import type { SavedCodeShortcut } from '../types';
import { getSavedCodeShortcuts } from '../services/kingdomService';

interface OwnerCodeModalProps {
  onClose: () => void;
  onSubmitCode: (code: string) => Promise<void>;
}

export function OwnerCodeModal({ onClose, onSubmitCode }: OwnerCodeModalProps) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const shortcuts: SavedCodeShortcut[] = getSavedCodeShortcuts();

  const handleSubmit = async (rawCode: string) => {
    setError('');
    setLoading(true);
    try {
      await onSubmitCode(rawCode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo acceder con ese código.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-enter"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[#E8C164]/35 bg-[#0D1126] p-6 sm:p-8 shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-lg p-2 text-[#B6BAD6] hover:bg-white/10 hover:text-[#F8F4EA] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1.5 pr-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8C164]/15 text-[#F7E1A0] mb-1">
            <KeyRound className="h-5 w-5" />
          </div>
          <h2 className="font-display text-3xl font-semibold text-[#F7E1A0]">
            Entrar con mi código
          </h2>
          <p className="text-xs text-[#B6BAD6] leading-relaxed">
            Introduce tu código privado de propietario para administrar tus Reyes Magos y abrir tus regalos. Sin correo ni contraseña.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit(code);
          }}
          className="space-y-3"
        >
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="REY-ABCD-1234"
            className="w-full rounded-xl border border-[#E8C164]/30 bg-[#070A18] px-4 py-3 text-center font-mono text-lg tracking-widest text-[#FFF8E6] placeholder:text-[#666B8E] focus:border-[#E8C164]"
          />

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8C164] py-3 text-sm font-semibold text-[#070A18] hover:bg-[#F7E1A0] disabled:opacity-60 cursor-pointer"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Acceder a mis Reyes
          </button>
        </form>

        {shortcuts.length > 0 && (
          <div className="pt-4 border-t border-white/10 space-y-2">
            <p className="text-[11px] font-medium text-[#9EA3C4]">
              Accesos guardados en este dispositivo:
            </p>
            <div className="space-y-1.5">
              {shortcuts.slice(0, 4).map((s) => (
                <button
                  key={s.shareId}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleSubmit(s.ownerCode)}
                  className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#070A18]/65 px-3.5 py-2.5 text-left hover:border-[#E8C164]/50 cursor-pointer"
                >
                  <span className="text-xs font-medium text-[#F8F4EA] truncate pr-2">
                    {s.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#F7E1A0] shrink-0">
                    {s.ownerCode}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
