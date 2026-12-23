import { useId } from 'react';
import type { GiftAppearance } from '../types';

interface WrappedGiftSvgProps {
  appearance: GiftAppearance;
  opened?: boolean;
  className?: string;
}

function darken(hex: string, factor = 0.72): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return '#221828';
  const r = Math.max(0, Math.round(parseInt(c.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(c.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(c.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function WrappedGiftSvg({
  appearance,
  opened = false,
  className = 'w-20 h-20',
}: WrappedGiftSvgProps) {
  const rawId = useId().replace(/:/g, '');
  const patId = `pat_${rawId}`;
  const clipId = `clip_${rawId}`;
  const glowId = `glow_${rawId}`;
  const darkPaper = darken(appearance.paperColor, 0.74);

  const renderPattern = () => {
    switch (appearance.wrapPattern) {
      case 'stars':
        return (
          <pattern id={patId} width="18" height="18" patternUnits="userSpaceOnUse">
            <path
              d="M9 2 L10.6 7 L15.6 8.6 L10.6 10.2 L9 15.2 L7.4 10.2 L2.4 8.6 L7.4 7 Z"
              fill={appearance.ribbonColor}
              fillOpacity="0.34"
            />
          </pattern>
        );
      case 'stripes':
        return (
          <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="4" height="12" fill="#FFFFFF" fillOpacity="0.16" />
          </pattern>
        );
      case 'dots':
        return (
          <pattern id={patId} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2" fill={appearance.ribbonColor} fillOpacity="0.42" />
            <circle cx="11" cy="11" r="1.5" fill="#FFFFFF" fillOpacity="0.24" />
          </pattern>
        );
      case 'diamonds':
        return (
          <pattern id={patId} width="16" height="16" patternUnits="userSpaceOnUse">
            <path
              d="M8 1 L15 8 L8 15 L1 8 Z"
              fill="none"
              stroke={appearance.ribbonColor}
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          </pattern>
        );
      default:
        return null;
    }
  };

  const renderBow = (cx: number, cy: number) => {
    const rc = appearance.ribbonColor;
    switch (appearance.ribbonStyle) {
      case 'double':
        return (
          <g transform={`translate(${cx}, ${cy})`}>
            <path d="M0 0 C-18 -18 -30 -4 -10 2 Z" fill={rc} opacity="0.92" />
            <path d="M0 0 C18 -18 30 -4 10 2 Z" fill={rc} opacity="0.92" />
            <path d="M0 0 C-10 -20 -20 -16 -4 2 Z" fill={rc} />
            <path d="M0 0 C10 -20 20 -16 4 2 Z" fill={rc} />
            <circle cx="0" cy="0" r="4.5" fill="#FFF7DA" />
          </g>
        );
      case 'star_knot':
        return (
          <g transform={`translate(${cx}, ${cy})`}>
            <path
              d="M0 -13 L3.5 -3.5 L13 0 L3.5 3.5 L0 13 L-3.5 3.5 L-13 0 L-3.5 -3.5 Z"
              fill={rc}
              stroke="#FFF7DA"
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="3" fill="#FFF7DA" />
          </g>
        );
      case 'criss_cross':
        return (
          <g transform={`translate(${cx}, ${cy})`}>
            <path d="M0 0 C-16 -14 -24 2 -4 4 Z" fill={rc} />
            <path d="M0 0 C16 -14 24 2 4 4 Z" fill={rc} />
            <path d="M-2 2 L-10 14 M2 2 L10 14" stroke={rc} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="0" cy="1" r="4" fill={darken(rc, 0.85)} />
          </g>
        );
      default:
        return (
          <g transform={`translate(${cx}, ${cy})`}>
            <path d="M0 0 C-18 -16 -26 2 -6 2 Z" fill={rc} />
            <path d="M0 0 C18 -16 26 2 6 2 Z" fill={rc} />
            <circle cx="0" cy="1" r="4" fill="#FFF6D6" />
          </g>
        );
    }
  };

  // Shape dimensions
  const body = (() => {
    switch (appearance.boxShape) {
      case 'tall':
        return { x: 24, y: 30, w: 52, h: 60, lidX: 20, lidY: 20, lidW: 60, lidH: 13 };
      case 'chest':
        return { x: 14, y: 44, w: 72, h: 44, lidX: 14, lidY: 22, lidW: 72, lidH: 22 };
      case 'bag':
        return { x: 20, y: 36, w: 60, h: 52, lidX: 22, lidY: 20, lidW: 56, lidH: 16 };
      case 'cylinder':
        return { x: 18, y: 38, w: 64, h: 50, lidX: 14, lidY: 26, lidW: 72, lidH: 14 };
      default:
        return { x: 16, y: 38, w: 68, h: 50, lidX: 11, lidY: 26, lidW: 78, lidH: 14 };
    }
  })();

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        {renderPattern()}
        <radialGradient id={glowId} cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FFF6CC" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#E8C164" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#E8C164" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          {appearance.boxShape === 'cylinder' ? (
            <ellipse cx="50" cy="63" rx="32" ry="26" />
          ) : (
            <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={appearance.boxShape === 'bag' ? 12 : 5} />
          )}
        </clipPath>
      </defs>

      {/* Subtle golden ground shadow */}
      <ellipse cx="50" cy="91" rx="38" ry="6" fill="rgba(4,6,16,0.52)" />

      {/* Warm inner light beam when opened */}
      {opened && (
        <g>
          <circle cx="50" cy="36" r="34" fill={`url(#${glowId})`} />
          <path d="M30 40 L20 4 L80 4 L70 40 Z" fill="#FFF2B8" opacity="0.28" />
        </g>
      )}

      {/* Box Body */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="100" height="100" fill={appearance.paperColor} />
        {appearance.wrapPattern !== 'solid' && (
          <rect x="0" y="0" width="100" height="100" fill={`url(#${patId})`} />
        )}
        {/* Right subtle shading for 3D depth */}
        <rect x={body.x + body.w * 0.68} y={body.y} width={body.w * 0.35} height={body.h} fill={darkPaper} opacity="0.28" />

        {/* Vertical Ribbon */}
        {appearance.ribbonStyle === 'criss_cross' ? (
          <>
            <line x1={body.x + 8} y1={body.y} x2={body.x + body.w - 8} y2={body.y + body.h} stroke={appearance.ribbonColor} strokeWidth="7" />
            <line x1={body.x + body.w - 8} y1={body.y} x2={body.x + 8} y2={body.y + body.h} stroke={appearance.ribbonColor} strokeWidth="7" />
          </>
        ) : (
          <rect
            x={44}
            y={body.y}
            width="12"
            height={body.h}
            fill={appearance.ribbonColor}
          />
        )}
        {appearance.ribbonStyle === 'double' && (
          <rect x={28} y={body.y} width="5" height={body.h} fill={appearance.ribbonColor} opacity="0.85" />
        )}
      </g>

      {/* Body outline */}
      {appearance.boxShape === 'cylinder' ? (
        <ellipse cx="50" cy="63" rx="32" ry="26" fill="none" stroke={darkPaper} strokeWidth="1.8" />
      ) : (
        <rect
          x={body.x}
          y={body.y}
          width={body.w}
          height={body.h}
          rx={appearance.boxShape === 'bag' ? 12 : 5}
          fill="none"
          stroke={darkPaper}
          strokeWidth="1.8"
        />
      )}

      {/* Lid (pops off when opened!) */}
      <g
        style={{
          transform: opened ? 'translate(-12px, -22px) rotate(-18deg)' : 'translate(0, 0)',
          transformOrigin: '50px 30px',
          transition: 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {appearance.boxShape === 'chest' ? (
          <>
            <path
              d={`M${body.lidX} ${body.y} Q50 10 ${body.lidX + body.lidW} ${body.y} Z`}
              fill={appearance.paperColor}
              stroke={appearance.ribbonColor}
              strokeWidth="2.2"
            />
            <rect x="44" y="21" width="12" height="24" fill={appearance.ribbonColor} />
            <rect x="43" y="38" width="14" height="10" rx="2" fill="#FFF3C4" />
          </>
        ) : appearance.boxShape === 'bag' ? (
          <>
            <path
              d="M36 36 C36 16 64 16 64 36"
              fill="none"
              stroke={appearance.ribbonColor}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect x={body.x} y={body.y - 4} width={body.w} height="7" rx="3" fill={appearance.ribbonColor} opacity="0.9" />
          </>
        ) : (
          <>
            <rect
              x={body.lidX}
              y={body.lidY}
              width={body.lidW}
              height={body.lidH}
              rx={appearance.boxShape === 'cylinder' ? 7 : 4}
              fill={appearance.paperColor}
              stroke={darkPaper}
              strokeWidth="1.8"
            />
            <rect x="44" y={body.lidY} width="12" height={body.lidH} fill={appearance.ribbonColor} />
          </>
        )}

        {renderBow(50, appearance.boxShape === 'bag' ? 35 : body.lidY + 1)}
      </g>

      {/* Closed seal indicator */}
      {!opened && (
        <circle cx="50" cy="54" r="3.5" fill="#FFF6D6" opacity="0.55" />
      )}
    </svg>
  );
}
