import type { MagicElementType } from '../types';

export function MagicElementIcon({
  type,
  className = 'w-14 h-14',
}: {
  type: MagicElementType;
  className?: string;
}) {
  switch (type) {
    case 'star':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-label="Estrella">
          <defs>
            <radialGradient id="el_star_glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#E8C164" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E8C164" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="40" r="36" fill="url(#el_star_glow)" />
          <path
            d="M40 4 L46 31 L74 40 L46 49 L40 76 L34 49 L6 40 L34 31 Z"
            fill="#FFF2BE"
            stroke="#E8C164"
            strokeWidth="1.5"
          />
          <circle cx="40" cy="40" r="5" fill="#FFFFFF" />
        </svg>
      );

    case 'shooting_star':
      return (
        <svg viewBox="0 0 110 60" className={className} aria-label="Estrella fugaz">
          <defs>
            <linearGradient id="shoot_tail" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#FFF4C2" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#E8C164" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E8C164" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M22 28 L106 16 L106 24 L22 36 Z" fill="url(#shoot_tail)" />
          <path d="M22 10 L27 26 L44 31 L27 36 L22 52 L17 36 L0 31 L17 26 Z" fill="#FFF7D4" />
        </svg>
      );

    case 'magic_lights':
      return (
        <svg viewBox="0 0 120 48" className={className} aria-label="Luces mágicas">
          <path d="M4 12 Q60 36 116 12" stroke="#D1A444" strokeWidth="1.6" fill="none" />
          {[
            [18, 22, '#F7E1A0'],
            [38, 28, '#FFF6DA'],
            [60, 31, '#E8C164'],
            [82, 28, '#FFF6DA'],
            [102, 22, '#F7E1A0'],
          ].map(([cx, cy, color], idx) => (
            <g key={idx}>
              <circle cx={cx as number} cy={cy as number} r="10" fill={color as string} opacity="0.22" />
              <circle cx={cx as number} cy={cy as number} r="4.2" fill={color as string} />
            </g>
          ))}
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-label="Regalo">
          <rect x="12" y="28" width="48" height="36" rx="4" fill="#8C1D35" stroke="#E8C164" strokeWidth="2" />
          <rect x="8" y="20" width="56" height="10" rx="3" fill="#A62642" stroke="#E8C164" strokeWidth="1.8" />
          <rect x="32" y="20" width="8" height="44" fill="#E8C164" />
          <path d="M36 20 C20 6 12 18 28 20 Z" fill="#F5D684" />
          <path d="M36 20 C52 6 60 18 44 20 Z" fill="#F5D684" />
        </svg>
      );

    case 'gold_sack':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-label="Saco de oro">
          <path d="M24 24 C10 38 10 62 36 64 C62 62 62 38 48 24 Z" fill="#C48F2E" stroke="#F7E1A0" strokeWidth="2" />
          <path d="M26 24 L20 12 L52 12 L46 24 Z" fill="#A8741E" stroke="#F7E1A0" strokeWidth="1.5" />
          <rect x="24" y="21" width="24" height="5" rx="2.5" fill="#8C1D35" />
          <circle cx="30" cy="12" r="4" fill="#FFF0AE" />
          <circle cx="38" cy="10" r="4.5" fill="#F7E1A0" />
          <circle cx="44" cy="13" r="3.5" fill="#FFF0AE" />
        </svg>
      );

    case 'chest':
      return (
        <svg viewBox="0 0 80 72" className={className} aria-label="Cofre">
          <path d="M10 30 Q40 8 70 30 Z" fill="#8C531E" stroke="#F7E1A0" strokeWidth="2.2" />
          <rect x="10" y="30" width="60" height="32" rx="4" fill="#6E3E14" stroke="#F7E1A0" strokeWidth="2.2" />
          <rect x="22" y="30" width="6" height="32" fill="#E8C164" />
          <rect x="52" y="30" width="6" height="32" fill="#E8C164" />
          <rect x="34" y="32" width="12" height="12" rx="2" fill="#FFF0AE" />
          <circle cx="40" cy="38" r="2" fill="#4A2A0B" />
        </svg>
      );

    case 'jewel':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Joya">
          <path d="M20 14 L44 14 L56 28 L32 54 L8 28 Z" fill="#3B82C4" stroke="#C9E8FF" strokeWidth="1.8" />
          <path d="M20 14 L32 28 L44 14" fill="none" stroke="#EAF6FF" strokeWidth="1.4" />
          <path d="M8 28 L56 28" stroke="#EAF6FF" strokeWidth="1.4" />
          <path d="M32 28 L32 54" stroke="#EAF6FF" strokeWidth="1.4" />
          <path d="M20 14 L24 28 L32 54 L40 28 L44 14 Z" fill="#63B3ED" opacity="0.45" />
        </svg>
      );

    case 'crown':
      return (
        <svg viewBox="0 0 80 60" className={className} aria-label="Corona">
          <path d="M10 46 L6 16 L24 30 L40 8 L56 30 L74 16 L70 46 Z" fill="#E8C164" stroke="#A87F2B" strokeWidth="2" />
          <rect x="10" y="42" width="60" height="8" rx="3" fill="#F7E1A0" />
          <circle cx="40" cy="46" r="3" fill="#B6244F" />
          <circle cx="24" cy="46" r="2.5" fill="#175B4B" />
          <circle cx="56" cy="46" r="2.5" fill="#1D3E78" />
        </svg>
      );

    case 'camel':
      return (
        <svg viewBox="0 0 110 88" className={className} aria-label="Camello">
          <path
            d="M18 82 L18 58 L26 52 C28 38 38 30 48 34 C54 36 58 26 68 30 C76 34 78 44 82 40 L90 22 C93 16 102 18 104 24 L106 28 L98 30 L94 46 C92 56 84 62 76 62 L76 82 L68 82 L68 62 L58 62 L58 82 L50 82 L50 62 L32 62 L32 82 Z"
            fill="#9E6E3B"
            stroke="#5E3D1C"
            strokeWidth="1.4"
          />
          {/* Embroidered saddle blanket */}
          <path d="M36 42 Q50 32 64 42 L68 58 L32 58 Z" fill="#4D276E" stroke="#E8C164" strokeWidth="1.8" />
          <path d="M36 52 L64 52" stroke="#E8C164" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="96" cy="24" r="1.6" fill="#1E140B" />
        </svg>
      );

    case 'christmas_decor':
      return (
        <svg viewBox="0 0 72 72" className={className} aria-label="Decoración navideña">
          <line x1="36" y1="2" x2="36" y2="16" stroke="#E8C164" strokeWidth="2" />
          <rect x="30" y="14" width="12" height="7" rx="2" fill="#E8C164" />
          <circle cx="36" cy="42" r="22" fill="#8C1D35" stroke="#E8C164" strokeWidth="2" />
          <path d="M16 42 Q36 52 56 42" stroke="#F7E1A0" strokeWidth="2.5" fill="none" />
          <circle cx="28" cy="34" r="5" fill="#FFFFFF" opacity="0.22" />
          <path d="M36 30 L38 35 L43 36 L38 38 L36 43 L34 38 L29 36 L34 35 Z" fill="#FFF0BA" />
        </svg>
      );
  }
}
