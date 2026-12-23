export type KingId = 'melchor' | 'gaspar' | 'baltasar';

export type HairStyle =
  | 'long_flowing'
  | 'royal_curls'
  | 'trimmed_regal'
  | 'full_wizard'
  | 'braided_noble'
  | 'short_classic';

export type CrownStyle =
  | 'imperial_gold'
  | 'turban_jeweled'
  | 'starlight_diadem'
  | 'persian_spire'
  | 'velvet_coronet'
  | 'feather_turban';

export type RobeStyle =
  | 'royal_cape'
  | 'embroidered_tunic'
  | 'layered_velvet'
  | 'star_mantle';

export type AccessoryStyle =
  | 'gold_chest'
  | 'incense_censer'
  | 'myrrh_amphora'
  | 'royal_staff'
  | 'golden_lantern'
  | 'magic_scroll';

export type ExpressionStyle =
  | 'serene'
  | 'joyful'
  | 'wise'
  | 'amazed'
  | 'blessing';

export type BackdropStyle = 'desert' | 'sky' | 'aurora';

export type MagicElementType =
  | 'star'
  | 'gift'
  | 'gold_sack'
  | 'camel'
  | 'chest'
  | 'jewel'
  | 'crown'
  | 'shooting_star'
  | 'magic_lights'
  | 'christmas_decor';

export interface KingConfig {
  hairStyle: HairStyle;
  crownStyle: CrownStyle;
  robeStyle: RobeStyle;
  primaryColor: string;
  accentColor: string;
  accessory: AccessoryStyle;
  expression: ExpressionStyle;
}

export interface MagicElement {
  id: string;
  type: MagicElementType;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

// --- Secret Gift Wrapper Types (Abeto-style) ---

export type BoxShape = 'square' | 'tall' | 'chest' | 'bag' | 'cylinder';
export type WrapPattern = 'solid' | 'stars' | 'stripes' | 'dots' | 'diamonds';
export type RibbonStyle = 'classic' | 'double' | 'criss_cross' | 'star_knot';

export interface GiftAppearance {
  boxShape: BoxShape;
  paperColor: string;
  wrapPattern: WrapPattern;
  ribbonColor: string;
  ribbonStyle: RibbonStyle;
  size: 'sm' | 'md' | 'lg';
}

/** Public visual gift record — contains NO secret dedication or sender name */
export interface PublicGift {
  id: string;
  shareId: string;
  boxShape: BoxShape;
  paperColor: string;
  wrapPattern: WrapPattern;
  ribbonColor: string;
  ribbonStyle: RibbonStyle;
  size: 'sm' | 'md' | 'lg';
  opened: boolean;
  createdAt: number; // Unix ms
}

/** Secret note revealed ONLY to owner after openDate */
export interface RevealedGiftSecret {
  giftId: string;
  senderName: string;
  message: string;
  createdAt: number;
}

/** Public kingdom record (never stores plaintext ownerCode) */
export interface Kingdom {
  shareId: string;
  title: string;
  ownerName: string;
  backdrop: BackdropStyle;
  melchor: KingConfig;
  gaspar: KingConfig;
  baltasar: KingConfig;
  elements: MagicElement[];
  openDate: number; // Unix ms timestamp when gifts unlock
  giftsCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface SavedCodeShortcut {
  shareId: string;
  title: string;
  ownerCode: string;
  createdAt: number;
}

export type AppView = 'stage' | 'create' | 'opened_gallery';

export const BLUEPRINT_LIMITS = {
  TITLE_MAX: 80,
  OWNER_NAME_MAX: 60,
  SENDER_NAME_MAX: 60,
  MESSAGE_MIN: 2,
  MESSAGE_MAX: 500,
  ELEMENTS_MAX: 24,
  GIFTS_MAX: 100,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;
