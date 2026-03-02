// ============================================================
// A Vida Portuguesa — UI Theme Constants
// ============================================================

export const GAME_WIDTH = 1920;
export const GAME_HEIGHT = 1080;

// Board layout
export const TILE_SIZE = 100;
export const TILE_GAP = 16;
export const BOARD_OFFSET_X = 60;
export const BOARD_OFFSET_Y = 50;
export const HUD_HEIGHT = 200;

// Font sizes
export const FONTS = {
  heroTitle: '64px',
  sectionTitle: '28px',
  cardTitle: '24px',
  hudPlayerName: '22px',
  hudMessage: '17px',
  hudStats: '14px',
  body: '18px',
  bodySmall: '14px',
  button: '18px',
  buttonSmall: '14px',
  tileIcon: '28px',
  tileName: '11px',
  tileNumber: '11px',
  tokenNumber: '16px',
  actLabel: '14px',
  tooltip: '14px',
  dice: '48px',
  subtitle: '20px',
  miniLabel: '11px',
  challengePrompt: '22px',
  challengeOption: '18px',
  challengeFeedback: '20px',
  marketItemName: '16px',
  marketItemDesc: '13px',
  dashboardName: '18px',
  dashboardStats: '14px',
} as const;

// Font families
export const FONT_TITLE = "'Playfair Display', Georgia, serif";
export const FONT_BODY = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";

// Overlay card dimensions
export const CARD = {
  width: 900,
  height: 650,
  cornerRadius: 16,
  marketWidth: 960,
  marketHeight: 860,
  shadowOffset: 6,
  shadowAlpha: 0.4,
  azulejoStripHeight: 8,
} as const;

// Minimap
export const MINIMAP = {
  width: 200,
  height: 140,
  dotRadius: 3,
  playerDotRadius: 5,
} as const;

// Token
export const TOKEN = {
  radius: 18,
  strokeWidth: 3,
  offset: 20,
} as const;

// UI colors (extends the base COLORS palette)
export const UI_COLORS = {
  azulejoBlue: 0x1A5276,
  azulejoWhite: 0xD5DBDB,
  cardBg: 0x2A1A00,
  cardShadow: 0x000000,
  cardStroke: 0xC4A35A,
  terracotta: 0xC84C09,
  terracottaHover: 0xDA5A15,
  buttonPrimary: 0x003366,
  buttonPrimaryHover: 0x004488,
  buttonSuccess: 0x2D8659,
  buttonSuccessHover: 0x38A169,
  buttonDanger: 0xC53030,
  overlayBg: 0x000000,
  overlayAlpha: 0.75,
  goldAccent: 0xC4A35A,
  loadingBarBg: 0x1A0A00,
  loadingBarFill: 0xC4A35A,
  confettiColors: [0xE53E3E, 0x3182CE, 0x38A169, 0xD69E2E, 0x9F7AEA, 0xED8936],
} as const;

// Tile emoji icons
export const TILE_EMOJIS: Record<string, string> = {
  desafio: '\u{1F4DA}',    // 📚
  vida: '\u{2B50}',        // ⭐
  mercado: '\u{1F6D2}',    // 🛒
  armadilha: '\u{26A0}',   // ⚠️
  encontro: '\u{2694}',    // ⚔️
  descanso: '\u{2615}',    // ☕
  atalho: '\u{26A1}',      // ⚡
  branch: '\u{1F6A9}',     // 🚩
  start: '\u{2708}',       // ✈️
  checkpoint: '\u{1F3C1}', // 🏁
  cidadania: '\u{1F1F5}\u{1F1F9}', // 🇵🇹
};

// Branch region emojis
export const REGION_EMOJIS: Record<string, string> = {
  lisboa: '\u{1F3D9}',    // 🏙️
  porto: '\u{1F377}',     // 🍷
  algarve: '\u{1F3D6}',   // 🏖️
  alentejo: '\u{1F33E}',  // 🌾
};
