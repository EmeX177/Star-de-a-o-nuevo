import type {
  AccessoryStyle,
  BackdropStyle,
  BoxShape,
  CrownStyle,
  ExpressionStyle,
  HairStyle,
  KingConfig,
  KingId,
  MagicElement,
  MagicElementType,
  RibbonStyle,
  RobeStyle,
  WrapPattern,
} from '../types';
import heroThreeKings from '../assets/images/hero_three_kings_1797874389930.jpg';
import stageDesert from '../assets/images/stage_night_desert_1797874392449.jpg';
import stageSky from '../assets/images/share_magic_sky_1797874390543.jpg';

export const ASSETS = {
  heroThreeKings,
  stageDesert,
  stageSky,
} as const;

export const KING_META: Record<
  KingId,
  { name: string; title: string; gift: string; skinTone: string; skinShadow: string; defaultHairColor: string }
> = {
  melchor: {
    name: 'Melchor',
    title: 'Rey del Oro',
    gift: 'Oro',
    skinTone: '#F0CEB2',
    skinShadow: '#D7AE8D',
    defaultHairColor: '#E5E7F0',
  },
  gaspar: {
    name: 'Gaspar',
    title: 'Rey del Incienso',
    gift: 'Incienso',
    skinTone: '#E8BD98',
    skinShadow: '#CB9972',
    defaultHairColor: '#8B4A27',
  },
  baltasar: {
    name: 'Baltasar',
    title: 'Rey de la Mirra',
    gift: 'Mirra',
    skinTone: '#6B4229',
    skinShadow: '#4E2E1B',
    defaultHairColor: '#1B1722',
  },
};

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'full_wizard', label: 'Barba majestuosa' },
  { id: 'long_flowing', label: 'Larga y fluida' },
  { id: 'royal_curls', label: 'Rizos reales' },
  { id: 'trimmed_regal', label: 'Recortada elegante' },
  { id: 'braided_noble', label: 'Trenzada noble' },
  { id: 'short_classic', label: 'Clásica corta' },
];

export const CROWN_STYLES: { id: CrownStyle; label: string }[] = [
  { id: 'imperial_gold', label: 'Corona imperial' },
  { id: 'turban_jeweled', label: 'Turbante con joya' },
  { id: 'starlight_diadem', label: 'Diadema de estrella' },
  { id: 'persian_spire', label: 'Corona oriental' },
  { id: 'velvet_coronet', label: 'Coronet terciopelo' },
  { id: 'feather_turban', label: 'Turbante con pluma' },
];

export const ROBE_STYLES: { id: RobeStyle; label: string }[] = [
  { id: 'royal_cape', label: 'Capa real' },
  { id: 'embroidered_tunic', label: 'Túnica bordada' },
  { id: 'layered_velvet', label: 'Terciopelo noble' },
  { id: 'star_mantle', label: 'Manto estelar' },
];

export const ACCESSORY_STYLES: { id: AccessoryStyle; label: string }[] = [
  { id: 'gold_chest', label: 'Cofre de oro' },
  { id: 'incense_censer', label: 'Incensario' },
  { id: 'myrrh_amphora', label: 'Ánfora mirra' },
  { id: 'royal_staff', label: 'Báculo estelar' },
  { id: 'golden_lantern', label: 'Farol mágico' },
  { id: 'magic_scroll', label: 'Pergamino' },
];

export const EXPRESSION_STYLES: { id: ExpressionStyle; label: string }[] = [
  { id: 'serene', label: 'Sereno' },
  { id: 'joyful', label: 'Alegre' },
  { id: 'wise', label: 'Sabio' },
  { id: 'amazed', label: 'Maravillado' },
  { id: 'blessing', label: 'Acogedor' },
];

export const ROYAL_COLOR_PALETTES: {
  id: string;
  label: string;
  primary: string;
  accent: string;
}[] = [
  { id: 'crimson', label: 'Carmesí', primary: '#8C1D35', accent: '#E8C164' },
  { id: 'emerald', label: 'Esmeralda', primary: '#175B4B', accent: '#E5BF64' },
  { id: 'sapphire', label: 'Zafiro', primary: '#1D3E78', accent: '#F1CF78' },
  { id: 'amethyst', label: 'Amatista', primary: '#4D276E', accent: '#E9C46A' },
  { id: 'amber', label: 'Ámbar', primary: '#9A5B1F', accent: '#F7DF9A' },
  { id: 'ivory', label: 'Marfil', primary: '#C9B896', accent: '#7D4E1D' },
  { id: 'burgundy', label: 'Borgoña', primary: '#5A1B38', accent: '#E8C164' },
  { id: 'teal', label: 'Turquesa', primary: '#135364', accent: '#F2CF73' },
];

export const BACKDROP_OPTIONS: {
  id: BackdropStyle;
  label: string;
  description: string;
  image: string;
}[] = [
  {
    id: 'desert',
    label: 'Dunas de Oriente',
    description: 'Palacio lejano, dunas y cielo dorado',
    image: ASSETS.stageDesert,
  },
  {
    id: 'sky',
    label: 'Estrella de Oriente',
    description: 'Noche azul índigo con estrella radiante',
    image: ASSETS.stageSky,
  },
  {
    id: 'aurora',
    label: 'Aurora Real',
    description: 'Noche profunda con constelaciones púrpuras',
    image: '',
  },
];

export const MAGIC_ELEMENT_CATALOG: {
  type: MagicElementType;
  label: string;
  defaultScale: number;
}[] = [
  { type: 'star', label: 'Estrella', defaultScale: 1 },
  { type: 'shooting_star', label: 'Estrella fugaz', defaultScale: 1.05 },
  { type: 'magic_lights', label: 'Luces mágicas', defaultScale: 1.15 },
  { type: 'camel', label: 'Camello', defaultScale: 1.2 },
  { type: 'chest', label: 'Cofre', defaultScale: 0.9 },
  { type: 'gold_sack', label: 'Saco de oro', defaultScale: 0.9 },
  { type: 'jewel', label: 'Joya', defaultScale: 0.85 },
  { type: 'crown', label: 'Corona', defaultScale: 0.85 },
  { type: 'christmas_decor', label: 'Adorno', defaultScale: 0.95 },
];

// --- Gift Wrapping Catalog (for guests leaving closed gifts) ---

export const BOX_SHAPES: { id: BoxShape; label: string }[] = [
  { id: 'square', label: 'Clásica' },
  { id: 'tall', label: 'Alargada' },
  { id: 'chest', label: 'Cofre' },
  { id: 'bag', label: 'Bolsa real' },
  { id: 'cylinder', label: 'Redonda' },
];

export const WRAP_PATTERNS: { id: WrapPattern; label: string }[] = [
  { id: 'solid', label: 'Liso' },
  { id: 'stars', label: 'Estrellas' },
  { id: 'stripes', label: 'Rayas' },
  { id: 'dots', label: 'Lunares' },
  { id: 'diamonds', label: 'Rombos' },
];

export const RIBBON_STYLES: { id: RibbonStyle; label: string }[] = [
  { id: 'classic', label: 'Clásico' },
  { id: 'double', label: 'Doble real' },
  { id: 'criss_cross', label: 'Cruzado' },
  { id: 'star_knot', label: 'Estrella' },
];

export const PAPER_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'crimson', label: 'Rojo real', hex: '#9E213A' },
  { id: 'emerald', label: 'Verde pino', hex: '#1B614D' },
  { id: 'sapphire', label: 'Azul noche', hex: '#1F4485' },
  { id: 'amethyst', label: 'Morado rey', hex: '#582B7E' },
  { id: 'gold', label: 'Oro viejo', hex: '#B98727' },
  { id: 'plum', label: 'Ciruela', hex: '#7A2754' },
  { id: 'teal', label: 'Turquesa', hex: '#166073' },
  { id: 'ivory', label: 'Crema real', hex: '#D8C8A8' },
];

export const RIBBON_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'gold', label: 'Dorado', hex: '#F0CA6E' },
  { id: 'ivory', label: 'Marfil', hex: '#F8F2E4' },
  { id: 'crimson', label: 'Carmesí', hex: '#C42B47' },
  { id: 'emerald', label: 'Esmeralda', hex: '#2B8A6E' },
  { id: 'silver', label: 'Plata', hex: '#C7CFE0' },
  { id: 'purple', label: 'Amatista', hex: '#9E6CE0' },
];

export function createDefaultKings(): {
  melchor: KingConfig;
  gaspar: KingConfig;
  baltasar: KingConfig;
} {
  return {
    melchor: {
      hairStyle: 'full_wizard',
      crownStyle: 'imperial_gold',
      robeStyle: 'royal_cape',
      primaryColor: '#8C1D35',
      accentColor: '#E8C164',
      accessory: 'gold_chest',
      expression: 'serene',
    },
    gaspar: {
      hairStyle: 'long_flowing',
      crownStyle: 'starlight_diadem',
      robeStyle: 'embroidered_tunic',
      primaryColor: '#175B4B',
      accentColor: '#E8C164',
      accessory: 'incense_censer',
      expression: 'joyful',
    },
    baltasar: {
      hairStyle: 'trimmed_regal',
      crownStyle: 'feather_turban',
      robeStyle: 'star_mantle',
      primaryColor: '#4D276E',
      accentColor: '#F1CF78',
      accessory: 'myrrh_amphora',
      expression: 'wise',
    },
  };
}

export function createDefaultElements(): MagicElement[] {
  return [
    { id: 'el_star_1', type: 'star', x: 50, y: 12, scale: 1.35, rotation: 0 },
    { id: 'el_shoot_1', type: 'shooting_star', x: 18, y: 18, scale: 1, rotation: -6 },
    { id: 'el_camel_1', type: 'camel', x: 10, y: 58, scale: 1.05, rotation: 0 },
    { id: 'el_lights_1', type: 'magic_lights', x: 82, y: 16, scale: 1.05, rotation: 0 },
  ];
}

export function getDefaultOpenDateIso(): string {
  // Default to the next January 6 (Día de Reyes) at 00:00 local time
  const now = new Date();
  let year = now.getFullYear();
  const jan6ThisYear = new Date(year, 0, 6, 0, 0, 0);
  if (now > jan6ThisYear) {
    year += 1;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-01-06T00:00`;
}

export function generateSafeId(prefix = 'id'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${randomPart}`;
}

export function generateOwnerCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (len: number) => {
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => alphabet[b % alphabet.length]).join('');
  };
  return `REY-${pick(4)}-${pick(4)}`;
}

export async function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function normalizeOwnerCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}
