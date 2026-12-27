export type GameId =
  | 'seega'
  | 'safarjat'
  | 'kalb_tafar'
  | 'chess'
  | 'dama'
  | 'ludo'
  | 'connect4'
  | 'backgammon'
  | 'hareeg';

export type PlayMode = 'ai' | 'local' | 'online';

export type AiDifficulty = 'easy' | 'medium' | 'hard';

export type NavTab = 'games' | 'online' | 'shop' | 'stats' | 'about';

export const WIN_COIN_REWARD = 50;
export const AD_COIN_REWARD = 150;
export const DAILY_REWARD_STREAK_COINS = [50, 75, 100, 125, 150, 200, 300] as const;
export const DAILY_REWARD_INTERVAL_MS = 24 * 60 * 60 * 1000;
export const TURN_TIMER_SECONDS = 50;

export const AI_DIFFICULTIES: { id: AiDifficulty; label: string }[] = [
  { id: 'easy', label: 'سهل' },
  { id: 'medium', label: 'متوسط' },
  { id: 'hard', label: 'صعب' },
];

export interface LevelInfo {
  level: number;
  title: string;
  rewardCoins: number;
}

export const GAME_LEVELS_12: LevelInfo[] = [
  { level: 1, title: 'مبتدئ', rewardCoins: 50 },
  { level: 2, title: 'هاوٍ', rewardCoins: 70 },
  { level: 3, title: 'متعلم', rewardCoins: 90 },
  { level: 4, title: 'طامح', rewardCoins: 110 },
  { level: 5, title: 'منافس', rewardCoins: 135 },
  { level: 6, title: 'متقدم', rewardCoins: 160 },
  { level: 7, title: 'بارع', rewardCoins: 185 },
  { level: 8, title: 'محنك', rewardCoins: 210 },
  { level: 9, title: 'خبير', rewardCoins: 235 },
  { level: 10, title: 'أستاذ', rewardCoins: 255 },
  { level: 11, title: 'أستاذ دولي', rewardCoins: 280 },
  { level: 12, title: 'المعلم الكبير', rewardCoins: 300 },
];

export const LEVEL_BASED_GAMES = new Set<GameId>([
  'seega',
  'safarjat',
  'kalb_tafar',
  'chess',
  'dama',
  'ludo',
  'connect4',
  'backgammon',
  'hareeg',
]);

export const AUTO_TAUNT_BY_SECONDS: Record<number, string> = {
  40: 'يا زول ما تلعب!',
  30: 'ما في زمن تفكر!',
  20: 'نِمْتَ ولا شنو؟!',
  10: 'الوقت خلاص، حرك!',
};

export const MANUAL_TAUNTS: string[] = [
  'العب يا حريف!',
  'اتقيف ساي!',
  'مبروك عليك يا معلم',
  'العب يا زول ما تنوم!',
  'دي حركة دي ولا شنو؟',
  'جهّز نفسك للخسارة!',
  'شوف اللعب النظيف دا',
  'مالك اتجمدت كدا؟',
  'أكلناك أكل!',
  'الجاي أصعب!',
  'يا ساتر من الحركة الجاية',
  'عاين واتعلم',
  'الليلة يومك!',
];

export type PieceThemeId =
  | 'royal_gold'
  | 'ivory_ebony'
  | 'walnut_classic'
  | 'desert_brass';

export type PlayerNum = 1 | 2;

export interface GameMeta {
  id: GameId;
  name: string;
  shortTag: string;
  player1Label: string;
  player2Label: string;
}

export interface PieceTheme {
  id: PieceThemeId;
  name: string;
  boardFrame: string;
  boardBorder: string;
  squareLight: string;
  squareDark: string;
  boardFelt: string;
  p1Fill: string;
  p1Border: string;
  p1Text: string;
  p1Accent: string;
  p2Fill: string;
  p2Border: string;
  p2Text: string;
  p2Accent: string;
  highlight: string;
}

export interface MatchRecord {
  id: string;
  gameId: GameId;
  mode: PlayMode;
  result: 'win' | 'loss' | 'draw' | 'p1' | 'p2';
  timestamp: number;
}

export interface GameStats {
  played: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface OnlineRoomSummary {
  code: string;
  gameId: GameId;
  hostName: string;
  playersCount: number;
  isPublic: boolean;
  createdAt: number;
}

export interface ActiveOnlineRoom {
  code: string;
  gameId: GameId;
  myPlayer: PlayerNum;
  hostName: string;
  guestName: string | null;
  connectedPlayers: number[];
  isPublic: boolean;
  status: 'waiting' | 'playing' | 'finished';
  state: unknown;
  seq: number;
}

export const GAMES_LIST: GameMeta[] = [
  {
    id: 'seega',
    name: 'السيجة',
    shortTag: 'شعبية تراثية',
    player1Label: 'الذهبي',
    player2Label: 'الأبنوس',
  },
  {
    id: 'safarjat',
    name: 'صفرجت',
    shortTag: 'تراثية ذكية',
    player1Label: 'الذهبي',
    player2Label: 'العاج',
  },
  {
    id: 'kalb_tafar',
    name: 'كلب طفر',
    shortTag: 'قفز وأسر',
    player1Label: 'الذهبي',
    player2Label: 'الأبنوس',
  },
  {
    id: 'chess',
    name: 'الشطرنج',
    shortTag: 'لوحية ملكية',
    player1Label: 'الأبيض',
    player2Label: 'الأسود',
  },
  {
    id: 'dama',
    name: 'الضامة',
    shortTag: 'استراتيجية شعبية',
    player1Label: 'الذهبي',
    player2Label: 'الأبنوس',
  },
  {
    id: 'ludo',
    name: 'الليدو',
    shortTag: 'سباق بالنرد',
    player1Label: 'الذهبي',
    player2Label: 'الياقوتي',
  },
  {
    id: 'connect4',
    name: 'أربعة في صف',
    shortTag: 'تحدي سريع',
    player1Label: 'الذهبي',
    player2Label: 'العاج',
  },
  {
    id: 'backgammon',
    name: 'الطاولة',
    shortTag: 'لعبة النرد والحركة',
    player1Label: 'العاج',
    player2Label: 'الأبنوس',
  },
  {
    id: 'hareeg',
    name: 'كوتشينة البصرة',
    shortTag: 'بصرة · 52 ورقة',
    player1Label: 'الذهبي',
    player2Label: 'الأبنوس',
  },
];

export const GAMES_MAP: Record<GameId, GameMeta> = GAMES_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<GameId, GameMeta>,
);

export const PIECE_THEMES: PieceTheme[] = [
  {
    id: 'royal_gold',
    name: 'ملكي ذهبي',
    boardFrame: '#0D3526',
    boardBorder: '#C8A24A',
    squareLight: '#EFE6CC',
    squareDark: '#1E5B42',
    boardFelt: '#134A34',
    p1Fill: '#E6C65C',
    p1Border: '#8E6D18',
    p1Text: '#1F1704',
    p1Accent: '#FFF3BF',
    p2Fill: '#1B2D26',
    p2Border: '#C8A24A',
    p2Text: '#F4E8C1',
    p2Accent: '#486B5B',
    highlight: '#F6D365',
  },
  {
    id: 'ivory_ebony',
    name: 'عاج وأبنوس',
    boardFrame: '#1C1B19',
    boardBorder: '#A99262',
    squareLight: '#F3ECE0',
    squareDark: '#4D463D',
    boardFelt: '#263832',
    p1Fill: '#F7F1E3',
    p1Border: '#8B7B60',
    p1Text: '#231F1A',
    p1Accent: '#FFFFFF',
    p2Fill: '#1C1917',
    p2Border: '#8F826E',
    p2Text: '#F3ECE0',
    p2Accent: '#57534E',
    highlight: '#E5B94B',
  },
  {
    id: 'walnut_classic',
    name: 'خشب كلاسيكي',
    boardFrame: '#3E2718',
    boardBorder: '#B78A52',
    squareLight: '#EBD3AE',
    squareDark: '#8A5631',
    boardFelt: '#1C4A33',
    p1Fill: '#F5E4C3',
    p1Border: '#8D6234',
    p1Text: '#3A2312',
    p1Accent: '#FFF7E6',
    p2Fill: '#3B2214',
    p2Border: '#C2955A',
    p2Text: '#F5E4C3',
    p2Accent: '#7C4B2B',
    highlight: '#F2C14E',
  },
  {
    id: 'desert_brass',
    name: 'نحاس الصحراء',
    boardFrame: '#10313A',
    boardBorder: '#C99A4E',
    squareLight: '#E8DFC8',
    squareDark: '#1F5663',
    boardFelt: '#13424D',
    p1Fill: '#DFB160',
    p1Border: '#7D581F',
    p1Text: '#221506',
    p1Accent: '#F8E3AE',
    p2Fill: '#132A32',
    p2Border: '#D8B36D',
    p2Text: '#EFE4C8',
    p2Accent: '#366574',
    highlight: '#F4C95D',
  },
];

export const PIECE_THEMES_MAP: Record<PieceThemeId, PieceTheme> = PIECE_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PieceThemeId, PieceTheme>,
);
