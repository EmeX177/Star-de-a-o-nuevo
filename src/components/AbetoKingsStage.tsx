import { useRef, useState } from 'react';
import type {
  BackdropStyle,
  KingConfig,
  KingId,
  MagicElement,
  PublicGift,
} from '../types';
import { BACKDROP_OPTIONS, KING_META } from '../data/presets';
import { KingIllustration } from './KingIllustration';
import { MagicElementIcon } from './MagicElementsSvg';
import { WrappedGiftSvg } from './WrappedGiftSvg';

interface AbetoKingsStageProps {
  backdrop: BackdropStyle;
  melchor: KingConfig;
  gaspar: KingConfig;
  baltasar: KingConfig;
  elements: MagicElement[];
  gifts?: PublicGift[];
  interactiveEditor?: boolean;
  selectedKing?: KingId | null;
  selectedElementId?: string | null;
  wigglingGiftId?: string | null;
  onSelectKing?: (king: KingId) => void;
  onSelectElement?: (id: string) => void;
  onMoveElement?: (id: string, x: number, y: number) => void;
  onClickGift?: (gift: PublicGift) => void;
  stageRef?: React.RefObject<HTMLDivElement | null>;
}

// Compute organic staggered positions at the feet of the Three Kings
function getGiftSlotStyle(index: number, total: number, size: PublicGift['size']) {
  const rowCap = 9;
  const row = Math.floor(index / rowCap);
  const idxInRow = index % rowCap;
  const countInRow = Math.min(rowCap, total - row * rowCap);

  // Spread evenly across 10%..90% width
  const spread = countInRow === 1 ? 50 : 12 + (idxInRow / (countInRow - 1)) * 76;
  const jitterX = (Math.sin(index * 19.3) * 2.2);
  const left = Math.min(92, Math.max(8, spread + jitterX));
  const bottom = row === 0 ? 3 : Math.min(18, 3 + row * 7);
  const scaleSize = size === 'lg' ? 1.12 : size === 'sm' ? 0.84 : 0.98;
  const rotate = Math.sin(index * 11.7) * 4;

  return {
    left: `${left.toFixed(1)}%`,
    bottom: `${bottom}%`,
    transform: `translateX(-50%) scale(${scaleSize}) rotate(${rotate.toFixed(1)}deg)`,
    zIndex: 35 - row,
  };
}

export function AbetoKingsStage({
  backdrop,
  melchor,
  gaspar,
  baltasar,
  elements,
  gifts = [],
  interactiveEditor = false,
  selectedKing = null,
  selectedElementId = null,
  wigglingGiftId = null,
  onSelectKing,
  onSelectElement,
  onMoveElement,
  onClickGift,
  stageRef,
}: AbetoKingsStageProps) {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const containerRef = stageRef ?? internalRef;
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const bgOption = BACKDROP_OPTIONS.find((b) => b.id === backdrop) || BACKDROP_OPTIONS[0];

  const handlePointerDown = (e: React.PointerEvent, el: MagicElement) => {
    if (!interactiveEditor || !onMoveElement) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDraggingId(el.id);
    onSelectElement?.(el.id);
  };

  const handlePointerMove = (e: React.PointerEvent, el: MagicElement) => {
    if (draggingId !== el.id || !onMoveElement || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.min(94, Math.max(6, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(82, Math.max(8, ((e.clientY - rect.top) / rect.height) * 100));
    onMoveElement(el.id, Number(x.toFixed(1)), Number(y.toFixed(1)));
  };

  const handlePointerUp = () => setDraggingId(null);

  const kings: { id: KingId; config: KingConfig }[] = [
    { id: 'melchor', config: melchor },
    { id: 'gaspar', config: gaspar },
    { id: 'baltasar', config: baltasar },
  ];

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-2xl border border-[#E8C164]/25 bg-[#080B1C] shadow-[0_24px_70px_rgba(0,0,0,0.6)] select-none"
      style={{
        height: interactiveEditor ? 'clamp(360px, 56vh, 540px)' : 'clamp(420px, 64vh, 620px)',
      }}
    >
      {/* Backdrop */}
      {bgOption.image && !imgFailed[bgOption.id] ? (
        <img
          src={bgOption.image}
          alt={bgOption.label}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed((prev) => ({ ...prev, [bgOption.id]: true }))}
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% 10%, rgba(247,225,160,0.22), transparent 58%), radial-gradient(ellipse 70% 60% at 20% 42%, rgba(92,48,158,0.45), transparent 65%), radial-gradient(ellipse 70% 55% at 82% 35%, rgba(30,68,145,0.4), transparent 65%), linear-gradient(180deg, #070A18 0%, #141234 55%, #23183C 100%)',
          }}
        />
      )}

      {/* Atmospheric depth scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#060916]/95 via-[#070A18]/20 to-[#070A18]/35"
      />

      {/* Giant Star of the East halo at top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[4%] -translate-x-1/2 h-48 w-48 sm:h-64 sm:w-64 rounded-full bg-[#F7E1A0]/18 blur-3xl animate-soft-glow"
      />

      {/* Magical golden light pool beneath the Kings' feet for the gift mound */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-[radial-gradient(ellipse_75%_85%_at_50%_100%,rgba(232,193,100,0.18),transparent_72%)]"
      />

      {/* Decorative Draggable Elements */}
      {elements.map((el) => {
        const isSelected = interactiveEditor && selectedElementId === el.id;
        return (
          <div
            key={el.id}
            onPointerDown={(e) => handlePointerDown(e, el)}
            onPointerMove={(e) => handlePointerMove(e, el)}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              interactiveEditor ? 'cursor-grab active:cursor-grabbing touch-none' : 'pointer-events-none'
            } ${isSelected ? 'ring-2 ring-[#E8C164] rounded-xl' : ''}`}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
              zIndex: el.y > 60 ? 15 : 10,
            }}
          >
            <MagicElementIcon
              type={el.type}
              className={
                el.type === 'camel'
                  ? 'w-20 h-16 sm:w-28 sm:h-24 drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]'
                  : el.type === 'shooting_star' || el.type === 'magic_lights'
                  ? 'w-24 h-12 sm:w-36 sm:h-16'
                  : 'w-11 h-11 sm:w-16 sm:h-16 drop-shadow-[0_4px_16px_rgba(232,193,100,0.32)]'
              }
            />
          </div>
        );
      })}

      {/* THE THREE WISE MEN — JOINT HERO COMPOSITION */}
      <div
        className={`absolute inset-x-0 z-20 flex items-end justify-center gap-0 sm:gap-2 px-3 sm:px-8 ${
          gifts.length > 0 ? 'bottom-[15%] sm:bottom-[17%]' : 'bottom-[10%] sm:bottom-[12%]'
        } transition-all duration-300`}
      >
        {kings.map(({ id, config }, idx) => {
          const isCenter = idx === 1;
          const isSelected = interactiveEditor && selectedKing === id;
          return (
            <button
              key={id}
              type="button"
              disabled={!interactiveEditor}
              onClick={() => onSelectKing?.(id)}
              aria-label={`Personalizar a ${KING_META[id].name}`}
              className={`group relative flex flex-col items-center transition-transform duration-200 ${
                interactiveEditor ? 'cursor-pointer' : 'cursor-default'
              } ${
                isCenter
                  ? 'w-[35%] max-w-[238px] z-30 -mx-3 sm:-mx-2'
                  : 'w-[32%] max-w-[215px] z-20'
              } ${isSelected ? '-translate-y-2 scale-[1.03]' : ''}`}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-2xl border border-[#E8C164]/80 bg-[#E8C164]/10 shadow-[0_0_28px_rgba(232,193,100,0.28)]"
                />
              )}
              <KingIllustration
                kingId={id}
                config={config}
                className="w-full h-auto drop-shadow-[0_18px_30px_rgba(0,0,0,0.72)]"
              />
            </button>
          );
        })}
      </div>

      {/* ACCUMULATED CLOSED GIFTS AT THE FEET OF THE THREE KINGS */}
      {gifts.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%]">
          {gifts.slice(0, 36).map((gift, idx) => {
            const style = getGiftSlotStyle(idx, Math.min(gifts.length, 36), gift.size);
            const isWiggling = wigglingGiftId === gift.id;
            return (
              <button
                key={gift.id}
                type="button"
                onClick={() => onClickGift?.(gift)}
                style={style}
                aria-label={gift.opened ? 'Regalo abierto' : 'Regalo cerrado'}
                className={`pointer-events-auto absolute origin-bottom transition-transform duration-200 hover:-translate-y-2 hover:scale-110 cursor-pointer focus-visible:outline-none ${
                  isWiggling ? 'animate-gift-wiggle' : 'animate-gift-drop'
                }`}
              >
                <WrappedGiftSvg
                  appearance={gift}
                  opened={gift.opened}
                  className="w-16 h-16 sm:w-20 sm:h-20 lg:w-[88px] lg:h-[88px] drop-shadow-[0_10px_18px_rgba(0,0,0,0.72)]"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Subtle hint when no gifts yet on public stage */}
      {!interactiveEditor && gifts.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 text-center">
          <span className="text-xs sm:text-sm font-medium text-[#F7E1A0]/85 tracking-wide">
            Todavía no hay regalos a sus pies · Sé el primero en dejar uno
          </span>
        </div>
      )}
    </div>
  );
}
