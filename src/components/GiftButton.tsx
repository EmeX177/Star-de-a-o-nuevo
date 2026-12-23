import { useEffect, useRef, useState } from 'react';
import type { PublicGift } from '../types';
import { WrappedGiftSvg } from './WrappedGiftSvg';

interface GiftButtonProps {
  gift: PublicGift;
  style: React.CSSProperties;
  wiggling: boolean;
  onClick?: () => void;
  onPreviewSender?: () => Promise<string>;
}

export function GiftButton({ gift, style, wiggling, onClick, onPreviewSender }: GiftButtonProps) {
  const [tooltip, setTooltip] = useState('');
  const holdTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const held = useRef(false);
  const pressed = useRef(false);
  const request = useRef(0);

  const clearHold = () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };
  const clearHide = () => {
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    hideTimer.current = null;
  };
  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    request.current++;
  }, []);

  const preview = async () => {
    if (!onPreviewSender) return;
    held.current = true;
    const current = ++request.current;
    setTooltip('Consultando remitente…');
    try {
      const sender = await onPreviewSender();
      if (request.current === current) setTooltip(sender || 'Anónimo');
    } catch {
      if (request.current === current) setTooltip('No se pudo consultar el remitente');
    }
  };
  const start = () => {
    if (!onPreviewSender || pressed.current) return;
    clearHold();
    clearHide();
    request.current++;
    setTooltip('');
    held.current = false;
    pressed.current = true;
    holdTimer.current = window.setTimeout(() => void preview(), 500);
  };
  const finish = () => {
    clearHold();
    pressed.current = false;
    if (held.current) {
      clearHide();
      hideTimer.current = window.setTimeout(() => {
        request.current++;
        setTooltip('');
      }, 1800);
    }
  };
  return (
    <button
      type="button"
      style={style}
      disabled={!onClick}
      aria-label={gift.opened ? 'Regalo abierto' : 'Regalo cerrado'}
      title={onPreviewSender ? 'Mantén pulsado para ver el remitente' : undefined}
      onPointerDown={(e) => {
        if (e.button !== 0 || !onPreviewSender) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onContextMenu={(e) => { if (onPreviewSender) e.preventDefault(); }}
      onKeyDown={(e) => {
        if (e.key === ' ' && onPreviewSender) {
          e.preventDefault();
          if (!e.repeat) start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' && onPreviewSender) {
          e.preventDefault();
          finish();
          if (!held.current) onClick?.();
        }
      }}
      onBlur={finish}
      onClick={() => {
        if (held.current) { held.current = false; return; }
        onClick?.();
      }}
      className={'pointer-events-auto absolute origin-bottom transition-transform duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E8C164] touch-manipulation ' +
        (onClick ? 'hover:-translate-y-2 hover:scale-110 cursor-pointer ' : 'pointer-events-none ') +
        (wiggling ? 'animate-gift-wiggle' : 'animate-gift-drop')}
    >
      {tooltip && (
        <span role="status" className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-48 -translate-x-1/2 rounded-lg border border-[#E8C164] bg-[#0D1126] px-3 py-2 text-center text-xs font-semibold text-[#F7E1A0] shadow-lg">
          De: {tooltip}
        </span>
      )}
      <WrappedGiftSvg appearance={gift} opened={gift.opened}
        className="w-16 h-16 sm:w-20 sm:h-20 lg:w-[88px] lg:h-[88px] drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)]" />
    </button>
  );
}

