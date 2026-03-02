// ============================================================
// A Vida Portuguesa — Core Type Definitions
// ============================================================

// --- Challenge Types ---

export type ChallengeType =
  | 'translation'
  | 'conjugation'
  | 'fill_gap'
  | 'sentence_builder'
  | 'false_friend'
  | 'reading'
  | 'situation'
  | 'idiom_match'
  | 'spot_error'
  | 'word_association';

export type LanguageLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type SkillCategory = 'vocabulario' | 'gramatica' | 'leitura' | 'cultura';

export type Region = 'all' | 'lisboa' | 'porto' | 'algarve' | 'alentejo';

export interface Challenge {
  id: string;
  type: ChallengeType;
  level: LanguageLevel;
  category: SkillCategory;
  region: Region;
  prompt_text: string;
  correct_answer: string | string[];
  wrong_options?: string[];
  hint?: string;
  explanation: string;
  timer_seconds: number;
  points_value: number;
  euros_value: number;
  tags: string[];
}

export interface ReadingPassage {
  id: string;
  level: LanguageLevel;
  region: Region;
  title: string;
  passage: string;
  questions: ReadingQuestion[];
  tags: string[];
}

export interface ReadingQuestion {
  question: string;
  correct_answer: string;
  wrong_options: string[];
  explanation: string;
}

// --- Board Types ---

export type TileType =
  | 'desafio'    // Challenge (blue)
  | 'vida'       // Life Event (gold)
  | 'mercado'    // Market (green)
  | 'armadilha'  // Trap (red)
  | 'encontro'   // Encounter/PvP (purple)
  | 'descanso'   // Rest (white)
  | 'atalho'     // Shortcut (orange)
  | 'branch'     // Branch choice point
  | 'start'      // Starting tile
  | 'checkpoint'  // Checkpoint tile
  | 'cidadania'; // Final citizenship tile

export type ActNumber = 1 | 2 | 3 | 4 | 5;

export interface Tile {
  id: number;
  type: TileType;
  act: ActNumber;
  name: string;
  description: string;
  region: Region;
  level: LanguageLevel;
  nextTiles: number[];      // IDs of possible next tiles (for branching)
  branchOptions?: Region[]; // Available at branch tiles
  x: number;               // Board position
  y: number;
}

export interface BoardData {
  tiles: Tile[];
}

// --- Player Types ---

export type HousingLevel = 'hostel' | 'quarto' | 't1' | 'moradia';

export interface Job {
  name: string;
  income: number; // per round
}

export interface PlayerState {
  id: number;
  name: string;
  color: number;           // hex color for token
  position: number;        // current tile ID
  euros: number;
  housing: HousingLevel;
  job: Job | null;
  skills: Record<SkillCategory, number>;
  items: ItemType[];
  sabotageCards: SabotageCardType[];
  milestones: MilestoneId[];
  streak: number;
  friendCards: number;
  readingPassagesCorrect: number;
  hasPartner: boolean;
  turnsToSkip: number;
  currentAct: ActNumber;
  chosenRegion: Region;
  challengeHistory: string[]; // IDs of answered challenges
  passeUsesRemaining: number;  // Passe de Transporte uses left (0 = inactive, set to 3 on purchase)
  cursoRemaining: number;      // Curso Intensivo challenges left (0 = inactive, set to 5 on purchase)
}

// --- Economy Types ---

export const HOUSING_DATA: Record<HousingLevel, { cost: number; bonusSP: number; name: string }> = {
  hostel:  { cost: 100, bonusSP: 0, name: 'Hostel' },
  quarto:  { cost: 200, bonusSP: 1, name: 'Quarto (Shared Room)' },
  t1:      { cost: 400, bonusSP: 2, name: 'T1 Apartamento' },
  moradia: { cost: 700, bonusSP: 3, name: 'Moradia (House)' },
};

export type ItemType =
  | 'dicionario'
  | 'passe'
  | 'curso_intensivo'
  | 'seguro'
  | 'vinho'
  | 'pastel_de_nata'
  | 'guitarra'
  | 'livro_gramatica';

export interface ItemData {
  type: ItemType;
  name: string;
  cost: number;
  description: string;
}

export const ITEMS: Record<ItemType, ItemData> = {
  dicionario:      { type: 'dicionario',      name: 'Dicionário',          cost: 500, description: 'One-time hint: reveals first 2 letters' },
  passe:           { type: 'passe',           name: 'Passe de Transporte', cost: 300, description: 'Roll 2 dice, pick the better for 3 turns' },
  curso_intensivo: { type: 'curso_intensivo', name: 'Curso Intensivo',     cost: 800, description: 'Double SP for next 5 challenges' },
  seguro:          { type: 'seguro',          name: 'Seguro (Insurance)',   cost: 400, description: 'Block one trap or sabotage' },
  vinho:           { type: 'vinho',           name: 'Vinho do Porto',      cost: 200, description: 'Give to opponent — they skip next turn' },
  pastel_de_nata:  { type: 'pastel_de_nata', name: 'Pastel de Nata Box',  cost: 150, description: 'Take a Market action on any tile' },
  guitarra:        { type: 'guitarra',        name: 'Guitarra Portuguesa', cost: 600, description: '+5 Cultura SP immediately' },
  livro_gramatica: { type: 'livro_gramatica', name: 'Livro de Gramática',  cost: 600, description: '+5 Gramática SP immediately' },
};

// --- Sabotage Cards ---

export type SabotageCardType =
  | 'falso_amigo'
  | 'greve'
  | 'turista'
  | 'saudade'
  | 'fiscal'
  | 'chuva_lisboa'
  | 'obras';

export interface SabotageCardData {
  type: SabotageCardType;
  name: string;
  description: string;
}

export const SABOTAGE_CARDS: Record<SabotageCardType, SabotageCardData> = {
  falso_amigo:   { type: 'falso_amigo',   name: 'Falso Amigo',     description: "Opponent's next challenge uses false friends" },
  greve:         { type: 'greve',         name: 'Greve (Strike)',   description: 'Target player skips next turn' },
  turista:       { type: 'turista',       name: 'Turista',          description: "Target's next challenge downgraded to A1" },
  saudade:       { type: 'saudade',       name: 'Saudade',          description: 'Target must answer cultura challenge or lose turn' },
  fiscal:        { type: 'fiscal',        name: 'Fiscal',           description: 'Target pays 20% of savings to bank' },
  chuva_lisboa:  { type: 'chuva_lisboa',  name: 'Chuva em Lisboa',  description: 'All players on Lisboa path lose 1 turn' },
  obras:         { type: 'obras',         name: 'Obras (Roadworks)',description: 'Place on tile — next player there loses 1 turn' },
};

// --- Milestones ---

export type MilestoneId =
  | 'primeiro_emprego'
  | 'casa_propria'
  | 'circulo_amigos'
  | 'viajante'
  | 'leitor_avido'
  | 'mestre_gramatica'
  | 'alma_portuguesa';

export interface MilestoneData {
  id: MilestoneId;
  name: string;
  description: string;
  checkCondition: (player: PlayerState) => boolean;
}

// --- Life Events ---

export interface LifeEvent {
  id: string;
  name: string;
  description: string;
  challenges: Challenge[];
  reward: LifeEventOutcome;
  penalty: LifeEventOutcome;
}

export interface LifeEventOutcome {
  description: string;
  euros?: number;
  skillPoints?: Partial<Record<SkillCategory, number>>;
  housingUpgrade?: boolean;
  jobGain?: Job;
  friendCard?: boolean;
  partnerCard?: boolean;
  advanceTiles?: number;
  skipTurns?: number;
  milestoneProgress?: MilestoneId;
}

// --- Duel Types ---

export type DuelStakeType = 'aposta' | 'roubo_pontos' | 'empurrao';

export interface DuelStake {
  type: DuelStakeType;
  amount?: number;        // For aposta
  category?: SkillCategory; // For roubo_pontos
}

// --- Difficulty Settings ---

export const DIFFICULTY_SETTINGS: Record<LanguageLevel, {
  timerRange: [number, number];
  hintAvailable: boolean;
  multipleChoice: boolean;
  pointsValue: number;
  eurosValue: number;
}> = {
  A1: { timerRange: [15, 20], hintAvailable: true,  multipleChoice: true,  pointsValue: 1, eurosValue: 100 },
  A2: { timerRange: [12, 15], hintAvailable: true,  multipleChoice: true,  pointsValue: 2, eurosValue: 200 },
  B1: { timerRange: [10, 12], hintAvailable: false, multipleChoice: false, pointsValue: 3, eurosValue: 400 },
  B2: { timerRange: [8, 10],  hintAvailable: false, multipleChoice: false, pointsValue: 5, eurosValue: 600 },
};

// --- Streak Settings ---

export const STREAK_MULTIPLIERS: Record<number, number> = {
  3: 1.5,
  5: 2.0,
  8: 3.0,
};

// --- Game Config ---

export interface GameConfig {
  playerCount: number;
  playerNames: string[];
  playerColors: number[];
}

// --- Color Palette ---

export const COLORS = {
  terracotta:  0xC84C09,
  deepBlue:    0x003366,
  white:       0xFFFBF0,
  gold:        0xC4A35A,
  warmBg:      0x1A0A00,
  tileBlue:    0x2B6CB0,
  tileGold:    0xD4A843,
  tileGreen:   0x2D8659,
  tileRed:     0xC53030,
  tilePurple:  0x6B46C1,
  tileWhite:   0xF7F3EB,
  tileOrange:  0xDD6B20,
  textDark:    0x2A1A00,
  textLight:   0xFFF8EE,
  success:     0x38A169,
  failure:     0xE53E3E,
};

export const TILE_COLORS: Record<TileType, number> = {
  desafio:    COLORS.tileBlue,
  vida:       COLORS.tileGold,
  mercado:    COLORS.tileGreen,
  armadilha:  COLORS.tileRed,
  encontro:   COLORS.tilePurple,
  descanso:   COLORS.tileWhite,
  atalho:     COLORS.tileOrange,
  branch:     COLORS.gold,
  start:      COLORS.deepBlue,
  checkpoint: COLORS.deepBlue,
  cidadania:  COLORS.gold,
};

// --- Player Colors ---

export const PLAYER_COLORS = [
  0xE53E3E, // Red
  0x3182CE, // Blue
  0x38A169, // Green
  0xD69E2E, // Yellow
  0x9F7AEA, // Purple
  0xED8936, // Orange
];

// --- Act Themes ---

export const ACT_NAMES: Record<ActNumber, { pt: string; en: string; level: LanguageLevel }> = {
  1: { pt: 'Chegada',     en: 'Arrival',      level: 'A1' },
  2: { pt: 'Instalação',  en: 'Settling In',  level: 'A2' },
  3: { pt: 'Integração',  en: 'Integration',  level: 'B1' },
  4: { pt: 'Vida Plena',  en: 'Full Life',    level: 'B1' },
  5: { pt: 'Cidadania',   en: 'Citizenship',  level: 'B2' },
};
