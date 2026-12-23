import type { KingConfig, KingId } from '../types';
import { KING_META } from '../data/presets';

interface KingIllustrationProps {
  kingId: KingId;
  config: KingConfig;
  className?: string;
}

function darkenHex(hex: string, factor = 0.72): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#1a1525';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function lightenHex(hex: string, factor = 1.2): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#e8c164';
  const r = Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function KingIllustration({ kingId, config, className = '' }: KingIllustrationProps) {
  const meta = KING_META[kingId];
  const uid = `king_${kingId}`;
  const robeDark = darkenHex(config.primaryColor, 0.65);
  const robeLight = lightenHex(config.primaryColor, 1.22);
  const accentDark = darkenHex(config.accentColor, 0.72);
  const hairColor = meta.defaultHairColor;
  const hairShadow = darkenHex(hairColor, 0.78);

  return (
    <svg
      viewBox="0 0 220 340"
      className={className}
      role="img"
      aria-label={`${meta.name}, ${meta.title}`}
    >
      <defs>
        <linearGradient id={`${uid}_robe`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={robeLight} />
          <stop offset="50%" stopColor={config.primaryColor} />
          <stop offset="100%" stopColor={robeDark} />
        </linearGradient>
        <linearGradient id={`${uid}_gold`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF0BA" />
          <stop offset="48%" stopColor={config.accentColor} />
          <stop offset="100%" stopColor={accentDark} />
        </linearGradient>
        <linearGradient id={`${uid}_skin`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={meta.skinTone} />
          <stop offset="100%" stopColor={meta.skinShadow} />
        </linearGradient>
        <radialGradient id={`${uid}_aura`} cx="50%" cy="32%" r="55%">
          <stop offset="0%" stopColor={config.accentColor} stopOpacity="0.32" />
          <stop offset="100%" stopColor={config.accentColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}_hair`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={lightenHex(hairColor, 1.1)} />
          <stop offset="100%" stopColor={hairShadow} />
        </linearGradient>
      </defs>

      {/* Soft royal aura behind King */}
      <ellipse cx="110" cy="112" rx="88" ry="88" fill={`url(#${uid}_aura)`} />

      {/* Ground shadow */}
      <ellipse cx="110" cy="316" rx="68" ry="12" fill="rgba(4, 6, 16, 0.58)" />

      {/* Inner flowing cloak / back mantle */}
      {config.robeStyle === 'royal_cape' && (
        <path
          d="M52 138 C28 188 18 258 24 312 L196 312 C202 258 192 188 168 138 Z"
          fill={robeDark}
        />
      )}
      {config.robeStyle === 'star_mantle' && (
        <g>
          <path
            d="M44 136 C24 196 14 260 20 312 L200 312 C206 260 196 196 176 136 Z"
            fill={robeDark}
          />
          <circle cx="48" cy="212" r="2.2" fill="#FFF0BA" opacity="0.85" />
          <circle cx="174" cy="222" r="2.4" fill="#FFF0BA" opacity="0.85" />
          <circle cx="38" cy="268" r="2" fill="#FFF0BA" opacity="0.7" />
          <circle cx="182" cy="274" r="2.2" fill="#FFF0BA" opacity="0.8" />
        </g>
      )}

      {/* Main Tunic / Robe */}
      <path
        d="M66 136 L154 136 C168 188 178 248 182 310 L38 310 C42 248 52 188 66 136 Z"
        fill={`url(#${uid}_robe)`}
        stroke={`url(#${uid}_gold)`}
        strokeWidth="2.2"
      />

      {/* Inner ivory/cream tunic panel */}
      <path
        d="M90 138 L130 138 L138 308 L82 308 Z"
        fill="#241F39"
        opacity="0.34"
      />
      <path
        d="M96 138 L124 138 L128 308 L92 308 Z"
        fill={config.accentColor}
        opacity="0.16"
      />

      {/* Robe-specific details */}
      {config.robeStyle === 'embroidered_tunic' && (
        <g stroke={`url(#${uid}_gold)`} strokeWidth="2" fill="none" opacity="0.9">
          <path d="M110 140 L110 308" />
          <path d="M62 296 L158 296" strokeWidth="4" strokeDasharray="6 4" />
          <path d="M98 184 L110 172 L122 184 L110 196 Z" fill={config.accentColor} fillOpacity="0.3" />
          <path d="M96 232 L110 218 L124 232 L110 246 Z" fill={config.accentColor} fillOpacity="0.3" />
        </g>
      )}

      {config.robeStyle === 'layered_velvet' && (
        <g>
          <path
            d="M66 136 Q110 174 154 136 L160 178 Q110 202 60 178 Z"
            fill={robeLight}
            stroke={`url(#${uid}_gold)`}
            strokeWidth="2"
          />
          <circle cx="110" cy="166" r="6" fill={`url(#${uid}_gold)`} />
          <circle cx="110" cy="166" r="3" fill={robeDark} />
        </g>
      )}

      {config.robeStyle === 'royal_cape' && (
        <g>
          <path
            d="M64 138 C76 156 96 164 110 164 C124 164 144 156 156 138"
            fill="none"
            stroke={`url(#${uid}_gold)`}
            strokeWidth="4"
          />
          <circle cx="110" cy="164" r="6.5" fill={`url(#${uid}_gold)`} />
          <circle cx="110" cy="164" r="3" fill="#B52B49" />
          <path d="M56 294 L164 294" stroke={`url(#${uid}_gold)`} strokeWidth="5" />
        </g>
      )}

      {config.robeStyle === 'star_mantle' && (
        <g>
          <path
            d="M72 138 Q110 158 148 138"
            fill="none"
            stroke={`url(#${uid}_gold)`}
            strokeWidth="3.5"
          />
          {[
            [74, 212],
            [146, 206],
            [68, 258],
            [152, 262],
            [110, 224],
            [110, 276],
          ].map(([cx, cy], idx) => (
            <path
              key={idx}
              d={`M${cx} ${cy - 7} L${cx + 2} ${cy - 2} L${cx + 7} ${cy} L${cx + 2} ${cy + 2} L${cx} ${cy + 7} L${cx - 2} ${cy + 2} L${cx - 7} ${cy} L${cx - 2} ${cy - 2} Z`}
              fill={`url(#${uid}_gold)`}
              opacity="0.9"
            />
          ))}
        </g>
      )}

      {/* Royal Waist Sash */}
      <rect
        x="72"
        y="202"
        width="76"
        height="14"
        rx="4"
        fill={`url(#${uid}_gold)`}
      />
      <path d="M100 216 L96 254 L106 248 L112 256 L118 216 Z" fill={config.accentColor} />

      {/* Royal Slippers / Boots */}
      <path d="M84 308 Q80 318 96 318 L104 318 L102 308 Z" fill={accentDark} />
      <path d="M118 308 L116 318 L124 318 Q140 318 136 308 Z" fill={accentDark} />

      {/* Shoulders & Fur/Gold Collar */}
      <path
        d="M64 138 Q110 120 156 138 L148 158 Q110 144 72 158 Z"
        fill={config.robeStyle === 'layered_velvet' ? '#F3ECE0' : `url(#${uid}_gold)`}
      />

      {/* Sleeves */}
      <path
        d="M68 144 C46 164 42 198 56 226 L78 216 C70 198 72 178 82 162 Z"
        fill={`url(#${uid}_robe)`}
        stroke={`url(#${uid}_gold)`}
        strokeWidth="1.8"
      />
      <path
        d="M152 144 C174 164 178 198 164 226 L142 216 C150 198 148 178 138 162 Z"
        fill={`url(#${uid}_robe)`}
        stroke={`url(#${uid}_gold)`}
        strokeWidth="1.8"
      />

      {/* Neck */}
      <rect x="97" y="114" width="26" height="26" rx="10" fill={meta.skinShadow} />

      {/* Back Hair behind head */}
      {(config.hairStyle === 'long_flowing' || config.hairStyle === 'full_wizard') && (
        <path
          d="M74 72 C62 96 60 132 68 156 L152 156 C160 132 158 96 146 72 Z"
          fill={`url(#${uid}_hair)`}
        />
      )}
      {config.hairStyle === 'royal_curls' && (
        <g fill={`url(#${uid}_hair)`}>
          <circle cx="72" cy="96" r="14" />
          <circle cx="68" cy="116" r="12" />
          <circle cx="148" cy="96" r="14" />
          <circle cx="152" cy="116" r="12" />
        </g>
      )}
      {config.hairStyle === 'braided_noble' && (
        <g fill={`url(#${uid}_hair)`}>
          <rect x="68" y="96" width="12" height="54" rx="6" />
          <rect x="140" y="96" width="12" height="54" rx="6" />
          <rect x="67" y="138" width="14" height="5" rx="2" fill={`url(#${uid}_gold)`} />
          <rect x="139" y="138" width="14" height="5" rx="2" fill={`url(#${uid}_gold)`} />
        </g>
      )}

      {/* Ears */}
      <circle cx="75" cy="96" r="8" fill={meta.skinShadow} />
      <circle cx="145" cy="96" r="8" fill={meta.skinShadow} />

      {/* Head */}
      <ellipse cx="110" cy="96" rx="34" ry="38" fill={`url(#${uid}_skin)`} />

      {/* Subtle warm cheeks */}
      <ellipse cx="91" cy="103" rx="6" ry="3.5" fill="#D97B7B" opacity="0.22" />
      <ellipse cx="129" cy="103" rx="6" ry="3.5" fill="#D97B7B" opacity="0.22" />

      {/* Hair top framing */}
      <path
        d="M75 84 Q110 56 145 84 L144 74 Q110 52 76 74 Z"
        fill={`url(#${uid}_hair)`}
      />

      {/* Beard / Facial Hair */}
      {config.hairStyle === 'full_wizard' && (
        <g>
          <path
            d="M78 106 C76 146 92 178 110 184 C128 178 144 146 142 106 Q128 122 110 120 Q92 122 78 106 Z"
            fill={`url(#${uid}_hair)`}
          />
          <path
            d="M90 112 Q110 105 130 112 Q118 121 110 116 Q102 121 90 112 Z"
            fill={lightenHex(hairColor, 1.08)}
          />
        </g>
      )}
      {config.hairStyle === 'long_flowing' && (
        <g>
          <path
            d="M80 108 C80 138 94 158 110 164 C126 158 140 138 140 108 Q126 120 110 119 Q94 120 80 108 Z"
            fill={`url(#${uid}_hair)`}
          />
          <path
            d="M92 112 Q110 106 128 112 Q118 119 110 115 Q102 119 92 112 Z"
            fill={lightenHex(hairColor, 1.06)}
          />
        </g>
      )}
      {(config.hairStyle === 'royal_curls' || config.hairStyle === 'braided_noble') && (
        <g>
          <path
            d="M82 110 C84 134 96 148 110 152 C124 148 136 134 138 110 Q124 122 110 120 Q96 122 82 110 Z"
            fill={`url(#${uid}_hair)`}
          />
          <path
            d="M93 111 Q110 106 127 111 Q118 118 110 115 Q102 118 93 111 Z"
            fill={lightenHex(hairColor, 1.05)}
          />
        </g>
      )}
      {config.hairStyle === 'trimmed_regal' && (
        <g>
          <path
            d="M81 106 C82 128 96 139 110 140 C124 139 138 128 139 106 Q130 120 110 121 Q90 120 81 106 Z"
            fill={`url(#${uid}_hair)`}
          />
          <path
            d="M94 111 Q110 107 126 111 Q117 117 110 114 Q103 117 94 111 Z"
            fill={hairShadow}
          />
        </g>
      )}
      {config.hairStyle === 'short_classic' && (
        <path
          d="M96 112 Q110 107 124 112 Q116 118 110 115 Q104 118 96 112 Z"
          fill={`url(#${uid}_hair)`}
        />
      )}

      {/* Expressions: Eyes, Brows, Nose, Mouth */}
      <g>
        {/* Eyebrows */}
        {config.expression === 'amazed' ? (
          <>
            <path d="M88 81 Q96 75 104 80" stroke={hairShadow} strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M116 80 Q124 75 132 81" stroke={hairShadow} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <path d="M88 85 Q96 81 104 84" stroke={hairShadow} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M116 84 Q124 81 132 85" stroke={hairShadow} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* Eyes */}
        {config.expression === 'joyful' ? (
          <>
            <path d="M90 95 Q96 89 102 95" stroke="#1E1824" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M118 95 Q124 89 130 95" stroke="#1E1824" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        ) : config.expression === 'blessing' ? (
          <>
            <path d="M90 94 Q96 99 102 94" stroke="#1E1824" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M118 94 Q124 99 130 94" stroke="#1E1824" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="96" cy="94" r={config.expression === 'amazed' ? 4.4 : 3.6} fill="#1A1520" />
            <circle cx="124" cy="94" r={config.expression === 'amazed' ? 4.4 : 3.6} fill="#1A1520" />
            <circle cx="97.3" cy="92.7" r="1.3" fill="#FFFDF8" />
            <circle cx="125.3" cy="92.7" r="1.3" fill="#FFFDF8" />
          </>
        )}

        {/* Nose */}
        <path
          d="M110 92 Q107 102 110 105 Q113 105 114 103"
          stroke={darkenHex(meta.skinShadow, 0.8)}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Mouth */}
        {config.expression === 'joyful' && (
          <path d="M100 116 Q110 127 120 116 Z" fill="#FFFFFF" stroke="#6E2E2E" strokeWidth="1.4" />
        )}
        {config.expression === 'serene' && (
          <path d="M101 117 Q110 123 119 117" stroke="#5A2828" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        )}
        {config.expression === 'wise' && (
          <path d="M103 118 Q110 121 117 117" stroke="#5A2828" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        )}
        {config.expression === 'amazed' && (
          <ellipse cx="110" cy="119" rx="5" ry="6" fill="#682834" />
        )}
        {config.expression === 'blessing' && (
          <path d="M100 116 Q110 124 120 116" stroke="#5A2828" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        )}
      </g>

      {/* Crowns & Turbans */}
      {config.crownStyle === 'imperial_gold' && (
        <g>
          <path
            d="M72 72 L68 38 L88 54 L110 26 L132 54 L152 38 L148 72 Z"
            fill={`url(#${uid}_gold)`}
            stroke={accentDark}
            strokeWidth="1.6"
          />
          <rect x="70" y="66" width="80" height="10" rx="3" fill={`url(#${uid}_gold)`} stroke={accentDark} strokeWidth="1.2" />
          <circle cx="110" cy="24" r="4.5" fill="#FFF4C8" />
          <circle cx="110" cy="71" r="3.5" fill="#B6244F" />
          <circle cx="90" cy="71" r="3" fill="#1E7B64" />
          <circle cx="130" cy="71" r="3" fill="#2A5EA8" />
        </g>
      )}
      {config.crownStyle === 'turban_jeweled' && (
        <g>
          <path
            d="M66 76 C62 36 86 24 110 24 C134 24 158 36 154 76 Z"
            fill={`url(#${uid}_robe)`}
            stroke={`url(#${uid}_gold)`}
            strokeWidth="2"
          />
          <path d="M68 62 Q110 42 152 62" stroke={robeLight} strokeWidth="5" fill="none" opacity="0.6" />
          <path d="M72 48 Q110 34 148 48" stroke={accentDark} strokeWidth="3" fill="none" opacity="0.5" />
          <ellipse cx="110" cy="54" rx="8" ry="10" fill={`url(#${uid}_gold)`} />
          <ellipse cx="110" cy="54" rx="4.5" ry="6" fill="#C92E54" />
        </g>
      )}
      {config.crownStyle === 'feather_turban' && (
        <g>
          <path
            d="M110 34 C122 8 136 6 142 18 C128 24 120 32 114 40 Z"
            fill="#FFF2C2"
          />
          <path
            d="M64 76 C62 34 86 26 110 26 C134 26 158 34 156 76 Z"
            fill={`url(#${uid}_robe)`}
            stroke={`url(#${uid}_gold)`}
            strokeWidth="2.2"
          />
          <path d="M68 64 Q110 48 152 64" stroke={`url(#${uid}_gold)`} strokeWidth="4" fill="none" />
          <circle cx="110" cy="48" r="8" fill={`url(#${uid}_gold)`} />
          <circle cx="110" cy="48" r="4" fill="#2A80C9" />
        </g>
      )}
      {config.crownStyle === 'starlight_diadem' && (
        <g>
          <path d="M72 68 Q110 54 148 68 L146 76 Q110 64 74 76 Z" fill={`url(#${uid}_gold)`} />
          <path
            d="M110 18 L115 44 L138 50 L115 56 L110 70 L105 56 L82 50 L105 44 Z"
            fill={`url(#${uid}_gold)`}
            stroke={accentDark}
            strokeWidth="1.2"
          />
          <circle cx="110" cy="50" r="4.5" fill="#FFFDF0" />
        </g>
      )}
      {config.crownStyle === 'persian_spire' && (
        <g>
          <path d="M72 72 L76 48 Q110 14 144 48 L148 72 Z" fill={robeDark} stroke={`url(#${uid}_gold)`} strokeWidth="2.5" />
          <path d="M70 68 L150 68 L148 76 L72 76 Z" fill={`url(#${uid}_gold)`} />
          <path d="M110 10 L114 26 L106 26 Z" fill={`url(#${uid}_gold)`} />
          <circle cx="110" cy="48" r="5" fill="#E8C164" />
        </g>
      )}
      {config.crownStyle === 'velvet_coronet' && (
        <g>
          <path d="M74 66 Q110 32 146 66 Z" fill={config.primaryColor} stroke={`url(#${uid}_gold)`} strokeWidth="2" />
          <path d="M72 72 L74 52 L92 60 L110 46 L128 60 L146 52 L148 72 Z" fill={`url(#${uid}_gold)`} />
          <circle cx="92" cy="65" r="2.5" fill="#FFF4C8" />
          <circle cx="110" cy="62" r="3" fill="#FFF4C8" />
          <circle cx="128" cy="65" r="2.5" fill="#FFF4C8" />
        </g>
      )}

      {/* Hands */}
      <circle cx="72" cy="222" r="10" fill={meta.skinTone} />
      <circle cx="148" cy="222" r="10" fill={meta.skinTone} />

      {/* Accessories */}
      {config.accessory === 'gold_chest' && (
        <g transform="translate(82, 208)">
          <rect x="0" y="10" width="56" height="32" rx="4" fill="#9E6A1C" stroke="#F7E1A0" strokeWidth="2" />
          <path d="M0 14 Q28 -6 56 14 Z" fill="#C98E2B" stroke="#F7E1A0" strokeWidth="2" />
          <rect x="22" y="16" width="12" height="10" rx="2" fill="#FFF0BA" />
          <circle cx="12" cy="12" r="2.5" fill="#FFF4C2" />
          <circle cx="44" cy="12" r="2.5" fill="#FFF4C2" />
        </g>
      )}

      {config.accessory === 'incense_censer' && (
        <g transform="translate(148, 222)">
          <line x1="0" y1="0" x2="-12" y2="30" stroke="#F7E1A0" strokeWidth="1.8" />
          <line x1="0" y1="0" x2="12" y2="30" stroke="#F7E1A0" strokeWidth="1.8" />
          <line x1="0" y1="0" x2="0" y2="32" stroke="#F7E1A0" strokeWidth="1.8" />
          <path d="M-16 34 Q0 56 16 34 Z" fill={`url(#${uid}_gold)`} stroke={accentDark} strokeWidth="1.5" />
          <path d="M-14 34 Q0 18 14 34 Z" fill={`url(#${uid}_gold)`} stroke={accentDark} strokeWidth="1.5" />
          <path d="M-4 18 Q-10 4 2 -4" stroke="#E9E4FF" strokeWidth="2" fill="none" opacity="0.5" strokeLinecap="round" />
        </g>
      )}

      {config.accessory === 'myrrh_amphora' && (
        <g transform="translate(92, 206)">
          <path
            d="M12 0 L24 0 L22 10 C34 16 34 38 18 46 C2 38 2 16 14 10 Z"
            fill={`url(#${uid}_gold)`}
            stroke={accentDark}
            strokeWidth="1.6"
          />
          <ellipse cx="18" cy="0" rx="7" ry="2.6" fill="#FFF0BA" />
          <path d="M7 22 Q18 28 29 22" stroke="#5A256E" strokeWidth="3" fill="none" />
          <circle cx="18" cy="24" r="3.2" fill="#9A4EC4" />
        </g>
      )}

      {config.accessory === 'royal_staff' && (
        <g transform="translate(160, 88)">
          <line x1="0" y1="22" x2="0" y2="226" stroke={`url(#${uid}_gold)`} strokeWidth="5.5" strokeLinecap="round" />
          <path
            d="M0 -8 L5 8 L20 12 L5 16 L0 32 L-5 16 L-20 12 L-5 8 Z"
            fill="#FFF2C2"
            stroke="#D1A444"
            strokeWidth="1.4"
          />
          <circle cx="0" cy="12" r="4" fill="#FFFFFF" />
        </g>
      )}

      {config.accessory === 'golden_lantern' && (
        <g transform="translate(152, 224)">
          <rect x="-12" y="10" width="24" height="30" rx="4" fill="#FFF0AE" opacity="0.92" stroke="#A87F2B" strokeWidth="2.5" />
          <path d="M-15 10 Q0 -4 15 10 Z" fill={`url(#${uid}_gold)`} />
          <rect x="-15" y="40" width="30" height="5" rx="2" fill={`url(#${uid}_gold)`} />
          <circle cx="0" cy="25" r="18" fill="#F7E1A0" opacity="0.22" />
        </g>
      )}

      {config.accessory === 'magic_scroll' && (
        <g transform="translate(74, 212) rotate(-10)">
          <rect x="0" y="0" width="66" height="22" rx="4" fill="#F5E8C8" stroke="#C49A45" strokeWidth="1.8" />
          <rect x="-4" y="-3" width="10" height="28" rx="4" fill="#A87F2B" />
          <rect x="60" y="-3" width="10" height="28" rx="4" fill="#A87F2B" />
          <circle cx="33" cy="11" r="5" fill="#9E213A" />
        </g>
      )}
    </svg>
  );
}
