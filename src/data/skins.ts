import type { GameId, PieceTheme } from '../types/games';

export type SkinFinish = 'classic' | 'crystal' | 'metallic' | 'wood' | 'gem';

export type LudoShape =
  | 'pawn'
  | 'cube'
  | 'cylinder'
  | 'pyramid'
  | 'star8'
  | 'crown'
  | 'shield5'
  | 'hexagon'
  | 'tower'
  | 'orb';

export type CardBackMotif =
  | 'gold_arabesque'
  | 'sudanese_weave'
  | 'royal_blue'
  | 'crimson_velvet'
  | 'emerald_ornate'
  | 'ebony_ivory'
  | 'imperial_crown'
  | 'turquoise_heritage'
  | 'hammered_copper'
  | 'royal_pearl';

export interface GameSkin {
  id: string;
  gameId: GameId;
  index: number; // 1..100
  name: string;
  subtitle: string;
  free: boolean;
  isDefaultSprites?: boolean;
  finish: SkinFinish;
  ludoShape?: LudoShape;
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
  /** Optional CSS filter for Chess sprite pieces (undefined on Skin #1 to preserve exact defaults) */
  chessSpriteWhiteFilter?: string;
  chessSpriteBlackFilter?: string;
  /** Optional card-back / engraved medallion motif for Connect4 & Safarjat */
  motif?: CardBackMotif;
  /** Optional Ludo custom palette accents */
  ludoCenterTint?: string;
  /** Optional sand/sand-bed hue override for Seega */
  seegaSandLight?: string;
  seegaSandMid?: string;
  seegaSandDark?: string;
}

export interface StoreGameTab {
  gameId: GameId;
  label: string;
  sectionHint: string;
}

export const STORE_GAME_TABS: StoreGameTab[] = [
  { gameId: 'chess', label: 'الشطرنج', sectionHint: '١٠٠ تشكيلة رخام وخشب وذهب' },
  { gameId: 'ludo', label: 'الليدو', sectionHint: '١٠٠ تشكيلة لقطع النرد الملكية' },
  { gameId: 'seega', label: 'السيجة', sectionHint: '١٠٠ تشكيلة للأحجار والرمال' },
  { gameId: 'kalb_tafar', label: 'كلب طفر', sectionHint: '١٠٠ تشكيلة عاج وأحجار كريمة' },
  { gameId: 'dama', label: 'الضامة', sectionHint: '١٠٠ تشكيلة ملكية للأقراص والرقعة' },
  { gameId: 'connect4', label: 'أربعة في صف', sectionHint: '١٠٠ تصميم نقوش وزخارف فاخرة' },
  { gameId: 'safarjat', label: 'صفرجت', sectionHint: '١٠٠ تصميم تراثي ونقوش سودانية' },
  { gameId: 'backgammon', label: 'الطاولة', sectionHint: '١٠٠ تشكيلة للأحجار والنرد' },
  { gameId: 'hareeg', label: 'البصرة', sectionHint: '١٠٠ نقش لأوراق الكوتشينة' },
];

export const STORE_GAME_TABS_MAP: Record<GameId, StoreGameTab> = STORE_GAME_TABS.reduce(
  (acc, item) => {
    acc[item.gameId] = item;
    return acc;
  },
  {} as Record<GameId, StoreGameTab>,
);

/** Convert any GameSkin into a PieceTheme compatible with Board25DFrame and 2.5D SVG piece renderers */
export function skinToPieceTheme(skin: GameSkin, fallbackTheme: PieceTheme): PieceTheme {
  return {
    id: fallbackTheme.id,
    name: skin.name,
    boardFrame: skin.boardFrame,
    boardBorder: skin.boardBorder,
    squareLight: skin.squareLight,
    squareDark: skin.squareDark,
    boardFelt: skin.boardFelt,
    p1Fill: skin.p1Fill,
    p1Border: skin.p1Border,
    p1Text: skin.p1Text,
    p1Accent: skin.p1Accent,
    p2Fill: skin.p2Fill,
    p2Border: skin.p2Border,
    p2Text: skin.p2Text,
    p2Accent: skin.p2Accent,
    highlight: skin.highlight,
  };
}

const CHESS_SKINS: GameSkin[] = [
  {
    id: 'chess_01',
    gameId: 'chess',
    index: 1,
    name: 'الكلاسيكي الفاخر',
    subtitle: 'القطع الأصلية · رخام فحمي وعاجي',
    free: true,
    isDefaultSprites: true,
    finish: 'classic',
    boardFrame: '#4A220C',
    boardBorder: '#B58833',
    squareLight: '#F3ECE1',
    squareDark: '#141414',
    boardFelt: '#134A34',
    p1Fill: '#F7F1E3',
    p1Border: '#8B7B60',
    p1Text: '#231F1A',
    p1Accent: '#FFFFFF',
    p2Fill: '#1C1917',
    p2Border: '#8F826E',
    p2Text: '#F3ECE0',
    p2Accent: '#57534E',
    highlight: '#E6C15A',
  },
  {
    id: 'chess_02',
    gameId: 'chess',
    index: 2,
    name: 'رخام ملكي',
    subtitle: 'رخام لؤلؤي وإردواز رمادي مصقول',
    free: true,
    finish: 'crystal',
    boardFrame: '#2A2D34',
    boardBorder: '#D4AF37',
    squareLight: '#F7F7F5',
    squareDark: '#36414C',
    boardFelt: '#1E2832',
    p1Fill: '#FFFDF8',
    p1Border: '#A3A8B0',
    p1Text: '#1F242D',
    p1Accent: '#FFFFFF',
    p2Fill: '#242B35',
    p2Border: '#94A3B8',
    p2Text: '#F8FAFC',
    p2Accent: '#64748B',
    highlight: '#F6D365',
    chessSpriteWhiteFilter: 'contrast(1.12) brightness(1.14) saturate(0.7)',
    chessSpriteBlackFilter: 'contrast(1.15) brightness(1.15) hue-rotate(195deg) saturate(1.1)',
  },
  {
    id: 'chess_03',
    gameId: 'chess',
    index: 3,
    name: 'أبانوس وذهب',
    subtitle: 'خشب الأبانوس المعرّق بإطار ذهبي',
    free: true,
    finish: 'metallic',
    boardFrame: '#1D140E',
    boardBorder: '#E2BC4F',
    squareLight: '#EFE0BA',
    squareDark: '#261A13',
    boardFelt: '#140E0A',
    p1Fill: '#F7DF94',
    p1Border: '#A47B1B',
    p1Text: '#2A1D04',
    p1Accent: '#FFF8D6',
    p2Fill: '#1B1410',
    p2Border: '#D4AF37',
    p2Text: '#F6E2A4',
    p2Accent: '#6E5023',
    highlight: '#FFE68C',
    chessSpriteWhiteFilter: 'sepia(0.32) saturate(1.45) brightness(1.06)',
    chessSpriteBlackFilter: 'sepia(0.28) contrast(1.22) brightness(0.96)',
  },
  {
    id: 'chess_04',
    gameId: 'chess',
    index: 4,
    name: 'زمرد ملكي',
    subtitle: 'مربعات زمردية وعاج مذهب',
    free: false,
    finish: 'gem',
    boardFrame: '#0D3828',
    boardBorder: '#E2BC4F',
    squareLight: '#F2EBD5',
    squareDark: '#165B40',
    boardFelt: '#0A2C1F',
    p1Fill: '#F6EFE0',
    p1Border: '#9A844A',
    p1Text: '#143326',
    p1Accent: '#FFFFFF',
    p2Fill: '#0D3B2A',
    p2Border: '#D4AF37',
    p2Text: '#E2F5EB',
    p2Accent: '#34D399',
    highlight: '#34D399',
    chessSpriteWhiteFilter: 'contrast(1.1) brightness(1.1) saturate(0.95)',
    chessSpriteBlackFilter: 'hue-rotate(135deg) saturate(1.35) brightness(1.05)',
  },
  {
    id: 'chess_05',
    gameId: 'chess',
    index: 5,
    name: 'ياقوت أحمر',
    subtitle: 'ياقوت قاني ورخام عاجي دافئ',
    free: false,
    finish: 'gem',
    boardFrame: '#451216',
    boardBorder: '#E6B85C',
    squareLight: '#F7ECE6',
    squareDark: '#69191E',
    boardFelt: '#330D10',
    p1Fill: '#FDF4EF',
    p1Border: '#B98C78',
    p1Text: '#3A1114',
    p1Accent: '#FFFFFF',
    p2Fill: '#4A1015',
    p2Border: '#F3C677',
    p2Text: '#FFE4E6',
    p2Accent: '#E11D48',
    highlight: '#FB7185',
    chessSpriteWhiteFilter: 'sepia(0.18) brightness(1.1) saturate(1.15)',
    chessSpriteBlackFilter: 'sepia(0.6) hue-rotate(-38deg) saturate(2.1) brightness(0.98)',
  },
  {
    id: 'chess_06',
    gameId: 'chess',
    index: 6,
    name: 'كريستال جليدي',
    subtitle: 'رقعة ياقوتية جليدية وتوهج أزرق',
    free: false,
    finish: 'crystal',
    boardFrame: '#122C47',
    boardBorder: '#93C5FD',
    squareLight: '#EFF7FF',
    squareDark: '#1E4C78',
    boardFelt: '#0F253B',
    p1Fill: '#F0F9FF',
    p1Border: '#7DD3FC',
    p1Text: '#0C2D48',
    p1Accent: '#FFFFFF',
    p2Fill: '#123154',
    p2Border: '#BAE6FD',
    p2Text: '#E0F2FE',
    p2Accent: '#38BDF8',
    highlight: '#7DD3FC',
    chessSpriteWhiteFilter: 'hue-rotate(180deg) saturate(0.65) brightness(1.16)',
    chessSpriteBlackFilter: 'hue-rotate(195deg) saturate(1.7) brightness(1.12)',
  },
  {
    id: 'chess_07',
    gameId: 'chess',
    index: 7,
    name: 'فضة عتيقة',
    subtitle: 'فضة مصقولة ورمادي بركاني',
    free: false,
    finish: 'metallic',
    boardFrame: '#292D32',
    boardBorder: '#CBD5E1',
    squareLight: '#E5E7EB',
    squareDark: '#374151',
    boardFelt: '#1F242B',
    p1Fill: '#F1F5F9',
    p1Border: '#94A3B8',
    p1Text: '#1E293B',
    p1Accent: '#FFFFFF',
    p2Fill: '#1F2937',
    p2Border: '#CBD5E1',
    p2Text: '#E2E8F0',
    p2Accent: '#94A3B8',
    highlight: '#E2E8F0',
    chessSpriteWhiteFilter: 'grayscale(0.85) brightness(1.15) contrast(1.14)',
    chessSpriteBlackFilter: 'grayscale(0.9) contrast(1.22) brightness(1.12)',
  },
  {
    id: 'chess_08',
    gameId: 'chess',
    index: 8,
    name: 'برونز مصقول',
    subtitle: 'برونز أثري ودافئ بحواف ذهبية',
    free: false,
    finish: 'metallic',
    boardFrame: '#4C2D14',
    boardBorder: '#DDA15E',
    squareLight: '#F3DFC1',
    squareDark: '#6B4226',
    boardFelt: '#36200F',
    p1Fill: '#F6DFB8',
    p1Border: '#A36A33',
    p1Text: '#3A1F09',
    p1Accent: '#FFF4DC',
    p2Fill: '#452711',
    p2Border: '#DDA15E',
    p2Text: '#FDE8C8',
    p2Accent: '#B57B45',
    highlight: '#F6C27A',
    chessSpriteWhiteFilter: 'sepia(0.45) saturate(1.35) brightness(1.04)',
    chessSpriteBlackFilter: 'sepia(0.55) hue-rotate(-8deg) saturate(1.55) brightness(1.05)',
  },
  {
    id: 'chess_09',
    gameId: 'chess',
    index: 9,
    name: 'عاج كلاسيكي',
    subtitle: 'خشب الجوز الفاخر بلمعة البطولات',
    free: false,
    finish: 'wood',
    boardFrame: '#5B3418',
    boardBorder: '#D4AF37',
    squareLight: '#F3E3C3',
    squareDark: '#875029',
    boardFelt: '#3B210E',
    p1Fill: '#FFF5DD',
    p1Border: '#A88753',
    p1Text: '#3B220E',
    p1Accent: '#FFFFFF',
    p2Fill: '#3F2312',
    p2Border: '#C79B5B',
    p2Text: '#F7E7C6',
    p2Accent: '#7C4B2B',
    highlight: '#F5DC84',
    chessSpriteWhiteFilter: 'sepia(0.22) brightness(1.1) contrast(1.08)',
    chessSpriteBlackFilter: 'sepia(0.42) contrast(1.15) brightness(1.02)',
  },
  {
    id: 'chess_10',
    gameId: 'chess',
    index: 10,
    name: 'لازورد ليلي',
    subtitle: 'حجر اللازورد الملكي وذهب السماء',
    free: false,
    finish: 'gem',
    boardFrame: '#161C42',
    boardBorder: '#F5DC84',
    squareLight: '#EEF0FB',
    squareDark: '#1E2A63',
    boardFelt: '#101536',
    p1Fill: '#F7F5FF',
    p1Border: '#C4B5FD',
    p1Text: '#171C45',
    p1Accent: '#FFFFFF',
    p2Fill: '#1B2252',
    p2Border: '#F5DC84',
    p2Text: '#E0E7FF',
    p2Accent: '#6366F1',
    highlight: '#F6D365',
    chessSpriteWhiteFilter: 'contrast(1.1) brightness(1.14)',
    chessSpriteBlackFilter: 'hue-rotate(218deg) saturate(1.85) brightness(1.12)',
  },
];

const LUDO_SKINS: GameSkin[] = [
  {
    id: 'ludo_01',
    gameId: 'ludo',
    index: 1,
    name: 'البيدق الكلاسيكي',
    subtitle: 'تصميم البيدق اللامع ثلاثي الأبعاد',
    free: true,
    finish: 'classic',
    ludoShape: 'pawn',
    boardFrame: '#0D3526',
    boardBorder: '#D4AF37',
    squareLight: '#FFFBF0',
    squareDark: '#EFE2C2',
    boardFelt: '#134A34',
    p1Fill: '#FACC15',
    p1Border: '#B47908',
    p1Text: '#2A1D03',
    p1Accent: '#FFF8B8',
    p2Fill: '#EF4444',
    p2Border: '#7F1D1D',
    p2Text: '#FFF0F0',
    p2Accent: '#FFD0D0',
    highlight: '#FFE89C',
  },
  {
    id: 'ludo_02',
    gameId: 'ludo',
    index: 2,
    name: 'المكعب الذهبي الماسي',
    subtitle: 'مكعب متساوي القياس بحواف ماسية لامعة',
    free: true,
    finish: 'metallic',
    ludoShape: 'cube',
    boardFrame: '#162840',
    boardBorder: '#F5DC84',
    squareLight: '#F8FAFC',
    squareDark: '#DCE8F5',
    boardFelt: '#1B3454',
    p1Fill: '#FDE047',
    p1Border: '#CA8A04',
    p1Text: '#1E293B',
    p1Accent: '#FFFFFF',
    p2Fill: '#F43F5E',
    p2Border: '#9F1239',
    p2Text: '#FFFFFF',
    p2Accent: '#FFE4E6',
    highlight: '#FFF0A6',
  },
  {
    id: 'ludo_03',
    gameId: 'ludo',
    index: 3,
    name: 'الاسطوانة الملكية المدورة',
    subtitle: 'قرص أسطواني ملكي بحلقات ذهبية بارزة',
    free: true,
    finish: 'metallic',
    ludoShape: 'cylinder',
    boardFrame: '#2D2009',
    boardBorder: '#FFE082',
    squareLight: '#FFF7DF',
    squareDark: '#EBD7A0',
    boardFelt: '#3D2B0D',
    p1Fill: '#F5B82E',
    p1Border: '#7C5308',
    p1Text: '#261802',
    p1Accent: '#FFF6C2',
    p2Fill: '#DC2626',
    p2Border: '#7F1D1D',
    p2Text: '#FFF4E6',
    p2Accent: '#FCA5A5',
    highlight: '#FFF0A6',
  },
  {
    id: 'ludo_04',
    gameId: 'ludo',
    index: 4,
    name: 'الهرم الفرعوني',
    subtitle: 'هرم ثلاثي الأبعاد بقمة ذهبية مصقولة',
    free: false,
    finish: 'wood',
    ludoShape: 'pyramid',
    boardFrame: '#4A2511',
    boardBorder: '#DDA15E',
    squareLight: '#F6E6CA',
    squareDark: '#DFC398',
    boardFelt: '#5D3117',
    p1Fill: '#EAB308',
    p1Border: '#854D0E',
    p1Text: '#2A1806',
    p1Accent: '#FEF08A',
    p2Fill: '#C2410C',
    p2Border: '#7C2D12',
    p2Text: '#FFF7ED',
    p2Accent: '#FED7AA',
    highlight: '#F6C27A',
  },
  {
    id: 'ludo_05',
    gameId: 'ludo',
    index: 5,
    name: 'النجمة الثمانية',
    subtitle: 'نجمة إسلامية ثمانية هندسية بارزة',
    free: false,
    finish: 'gem',
    ludoShape: 'star8',
    boardFrame: '#3D0F1E',
    boardBorder: '#F4C95D',
    squareLight: '#FFF5F7',
    squareDark: '#F2DCE3',
    boardFelt: '#4E1428',
    p1Fill: '#FBBF24',
    p1Border: '#92400E',
    p1Text: '#3A111C',
    p1Accent: '#FEF3C7',
    p2Fill: '#E11D48',
    p2Border: '#881337',
    p2Text: '#FFF1F2',
    p2Accent: '#FECDD3',
    highlight: '#FDA4AF',
  },
  {
    id: 'ludo_06',
    gameId: 'ludo',
    index: 6,
    name: 'التاج الملكي',
    subtitle: 'مجسم التاج السلطاني المرصع بالجواهر',
    free: false,
    finish: 'metallic',
    ludoShape: 'crown',
    boardFrame: '#062C22',
    boardBorder: '#F5DC84',
    squareLight: '#ECFDF5',
    squareDark: '#C6F2DF',
    boardFelt: '#073B2D',
    p1Fill: '#FACC15',
    p1Border: '#A16207',
    p1Text: '#04231A',
    p1Accent: '#FEF9C3',
    p2Fill: '#EF4444',
    p2Border: '#991B1B',
    p2Text: '#FFFFFF',
    p2Accent: '#FECACA',
    highlight: '#6EE7B7',
  },
  {
    id: 'ludo_07',
    gameId: 'ludo',
    index: 7,
    name: 'الدرع الخماسي',
    subtitle: 'درع فرسان خماسي بحواف معدنية',
    free: false,
    finish: 'classic',
    ludoShape: 'shield5',
    boardFrame: '#232026',
    boardBorder: '#EAD3A8',
    squareLight: '#FFFFFF',
    squareDark: '#ECE6DC',
    boardFelt: '#302B34',
    p1Fill: '#F59E0B',
    p1Border: '#92400E',
    p1Text: '#1F1A22',
    p1Accent: '#FEF3C7',
    p2Fill: '#E11D48',
    p2Border: '#881337',
    p2Text: '#FFFFFF',
    p2Accent: '#FFE4E6',
    highlight: '#FDE68A',
  },
  {
    id: 'ludo_08',
    gameId: 'ludo',
    index: 8,
    name: 'الجوهرة السداسية',
    subtitle: 'حجر كريم سداسي الأوجه بقطع مصقول',
    free: false,
    finish: 'gem',
    ludoShape: 'hexagon',
    boardFrame: '#452613',
    boardBorder: '#F2B863',
    squareLight: '#F8ECD7',
    squareDark: '#E3CAA3',
    boardFelt: '#59331B',
    p1Fill: '#F59E0B',
    p1Border: '#78350F',
    p1Text: '#2A1608',
    p1Accent: '#FDE68A',
    p2Fill: '#DC2626',
    p2Border: '#7F1D1D',
    p2Text: '#FFF4E6',
    p2Accent: '#FCA5A5',
    highlight: '#FCD34D',
  },
  {
    id: 'ludo_09',
    gameId: 'ludo',
    index: 9,
    name: 'البرج المدرع',
    subtitle: 'قلعة وبرج حربي محصّن بتفاصيل بارزة',
    free: false,
    finish: 'metallic',
    ludoShape: 'tower',
    boardFrame: '#132048',
    boardBorder: '#F5DC84',
    squareLight: '#F4F7FF',
    squareDark: '#D8E2FA',
    boardFelt: '#192B5E',
    p1Fill: '#FACC15',
    p1Border: '#A16207',
    p1Text: '#0F1B3D',
    p1Accent: '#FEF9C3',
    p2Fill: '#EF4444',
    p2Border: '#991B1B',
    p2Text: '#FFFFFF',
    p2Accent: '#FECACA',
    highlight: '#93C5FD',
  },
  {
    id: 'ludo_10',
    gameId: 'ludo',
    index: 10,
    name: 'الكرة الكريستالية',
    subtitle: 'لؤلؤة كريستالية متوهجة فوق قاعدة ذهبية',
    free: false,
    finish: 'crystal',
    ludoShape: 'orb',
    boardFrame: '#1F1614',
    boardBorder: '#E5A952',
    squareLight: '#F7EFE7',
    squareDark: '#E1CFC0',
    boardFelt: '#2E201D',
    p1Fill: '#FBBF24',
    p1Border: '#92400E',
    p1Text: '#221512',
    p1Accent: '#FEF3C7',
    p2Fill: '#DC2626',
    p2Border: '#7F1D1D',
    p2Text: '#FFFFFF',
    p2Accent: '#FCA5A5',
    highlight: '#F5DC84',
  },
];

function makeStoneSkins(
  gameId: 'seega' | 'kalb_tafar' | 'dama',
): GameSkin[] {
  const basePresets: Omit<GameSkin, 'id' | 'gameId' | 'index' | 'free'>[] = [
    {
      name: gameId === 'seega' ? 'رمل الصحراء والودع' : 'ملكي ذهبي كلاسيكي',
      subtitle: gameId === 'seega' ? 'رمل طبيعي · ودع لامع ونواة بلح' : 'رقعة زمردية وأحجار ذهبية مصقولة',
      finish: 'classic',
      boardFrame: gameId === 'seega' ? '#683817' : '#0D3526',
      boardBorder: gameId === 'seega' ? '#E8BE54' : '#D4AF37',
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
      seegaSandLight: '#F7E2B2',
      seegaSandMid: '#D4A562',
      seegaSandDark: '#875624',
    },
    {
      name: 'عقيق وخشب',
      subtitle: 'خشب الجوز الدافئ مع عقيق أحمر وذهبي',
      finish: 'gem',
      boardFrame: '#4C2714',
      boardBorder: '#E5B85B',
      squareLight: '#F2DEC0',
      squareDark: '#7C4927',
      boardFelt: '#3E2110',
      p1Fill: '#F5D487',
      p1Border: '#9A6B19',
      p1Text: '#2A1806',
      p1Accent: '#FFF4CE',
      p2Fill: '#8B1E24',
      p2Border: '#E8A87C',
      p2Text: '#FDE8E8',
      p2Accent: '#C94B53',
      highlight: '#FFE68C',
      seegaSandLight: '#E8C696',
      seegaSandMid: '#BA8751',
      seegaSandDark: '#7D4E26',
    },
    {
      name: 'خشب محفور',
      subtitle: 'حفر خشبي تراثي مع أحجار عاجية وداكنة',
      finish: 'wood',
      boardFrame: '#3B2214',
      boardBorder: '#C99A58',
      squareLight: '#EBD3AE',
      squareDark: '#6E4224',
      boardFelt: '#2C1A0E',
      p1Fill: '#F5E4C3',
      p1Border: '#8D6234',
      p1Text: '#3A2312',
      p1Accent: '#FFF7E6',
      p2Fill: '#2E1A0E',
      p2Border: '#C2955A',
      p2Text: '#F5E4C3',
      p2Accent: '#7C4B2B',
      highlight: '#F2C14E',
      seegaSandLight: '#DFBE8C',
      seegaSandMid: '#AF7E46',
      seegaSandDark: '#6E461F',
    },
    {
      name: 'ذهب وفضة',
      subtitle: 'أقراص ومسابح من الذهب والفضة الخالصة',
      finish: 'metallic',
      boardFrame: '#1C2229',
      boardBorder: '#F5DC84',
      squareLight: '#E7E9ED',
      squareDark: '#2D3744',
      boardFelt: '#161C24',
      p1Fill: '#F6CF58',
      p1Border: '#8E670E',
      p1Text: '#221703',
      p1Accent: '#FFF8D6',
      p2Fill: '#CBD5E1',
      p2Border: '#64748B',
      p2Text: '#1E293B',
      p2Accent: '#FFFFFF',
      highlight: '#FFE68C',
      seegaSandLight: '#E3D4B3',
      seegaSandMid: '#B8A27A',
      seegaSandDark: '#7C6949',
    },
    {
      name: 'أحجار كريمة',
      subtitle: 'زمرد أخضر وياقوت أزرق متلألئ',
      finish: 'gem',
      boardFrame: '#0D2B24',
      boardBorder: '#F5DC84',
      squareLight: '#E7F3EE',
      squareDark: '#164E40',
      boardFelt: '#0D362C',
      p1Fill: '#34D399',
      p1Border: '#065F46',
      p1Text: '#03291E',
      p1Accent: '#D1FAE5',
      p2Fill: '#3B82F6',
      p2Border: '#1E3A8A',
      p2Text: '#EFF6FF',
      p2Accent: '#BFDBFE',
      highlight: '#6EE7B7',
      seegaSandLight: '#CFE8D8',
      seegaSandMid: '#8AB89E',
      seegaSandDark: '#47765E',
    },
    {
      name: 'رخام مصقول',
      subtitle: 'رخام أبيض عاجي مع حجر بازلت أسود',
      finish: 'crystal',
      boardFrame: '#22201E',
      boardBorder: '#D4B886',
      squareLight: '#F7F3EA',
      squareDark: '#4B4742',
      boardFelt: '#292623',
      p1Fill: '#FAF6EE',
      p1Border: '#9A8C76',
      p1Text: '#1F1D1A',
      p1Accent: '#FFFFFF',
      p2Fill: '#1C1917',
      p2Border: '#8B8070',
      p2Text: '#F5EFE6',
      p2Accent: '#635D55',
      highlight: '#F6D365',
      seegaSandLight: '#F1EAE0',
      seegaSandMid: '#C7BCB0',
      seegaSandDark: '#877D71',
    },
    {
      name: 'رمال النيل',
      subtitle: 'رمال ذهبية ناعمة وحصى نهري لامع',
      finish: 'wood',
      boardFrame: '#543519',
      boardBorder: '#E8C568',
      squareLight: '#F7E7C2',
      squareDark: '#8C6233',
      boardFelt: '#482F16',
      p1Fill: '#F4CE6A',
      p1Border: '#9E731A',
      p1Text: '#2A1B04',
      p1Accent: '#FFF4C8',
      p2Fill: '#294036',
      p2Border: '#8CB09E',
      p2Text: '#E8F3EE',
      p2Accent: '#5B8472',
      highlight: '#F5DC84',
      seegaSandLight: '#F7DBA1',
      seegaSandMid: '#D8A65D',
      seegaSandDark: '#9A692C',
    },
    {
      name: 'فيروز وتراث',
      subtitle: 'فيروز أزرق مزخرف وإطار نحاسي',
      finish: 'gem',
      boardFrame: '#0E313B',
      boardBorder: '#D4A857',
      squareLight: '#E8F2F3',
      squareDark: '#175766',
      boardFelt: '#0E3D47',
      p1Fill: '#F4C95D',
      p1Border: '#8D6318',
      p1Text: '#241604',
      p1Accent: '#FFF0BA',
      p2Fill: '#14B8A6',
      p2Border: '#115E59',
      p2Text: '#ECFEFF',
      p2Accent: '#99F6E4',
      highlight: '#5EEAD4',
      seegaSandLight: '#D8ECEC',
      seegaSandMid: '#8AB8BA',
      seegaSandDark: '#47767A',
    },
    {
      name: 'لازورد ومرجان',
      subtitle: 'مرجان أحمر دافئ مع لازورد أزرق عميق',
      finish: 'gem',
      boardFrame: '#161F45',
      boardBorder: '#F2C14E',
      squareLight: '#EEF1FB',
      squareDark: '#23326E',
      boardFelt: '#131C3E',
      p1Fill: '#FB7185',
      p1Border: '#9F1239',
      p1Text: '#FFF1F2',
      p1Accent: '#FFE4E6',
      p2Fill: '#1E3A8A',
      p2Border: '#93C5FD',
      p2Text: '#EFF6FF',
      p2Accent: '#60A5FA',
      highlight: '#FDE047',
      seegaSandLight: '#E0E4F5',
      seegaSandMid: '#9CA7D2',
      seegaSandDark: '#5A6799',
    },
    {
      name: 'برونز عتيق',
      subtitle: 'نحاس وبرونز أثري بنقش يدوي',
      finish: 'metallic',
      boardFrame: '#362112',
      boardBorder: '#E5A94C',
      squareLight: '#EDD8B8',
      squareDark: '#694122',
      boardFelt: '#2E1C0E',
      p1Fill: '#DDA15E',
      p1Border: '#7A4C1E',
      p1Text: '#281506',
      p1Accent: '#FCE5C4',
      p2Fill: '#241811',
      p2Border: '#C68B49',
      p2Text: '#F5DFC4',
      p2Accent: '#7C5332',
      highlight: '#F6C27A',
      seegaSandLight: '#E5C69A',
      seegaSandMid: '#B5844E',
      seegaSandDark: '#734A22',
    },
  ];

  return basePresets.map((preset, idx) => ({
    ...preset,
    id: `${gameId}_${String(idx + 1).padStart(2, '0')}`,
    gameId,
    index: idx + 1,
    free: idx < 3,
  }));
}

function makeOrnateBackSkins(
  gameId: 'connect4' | 'safarjat' | 'backgammon' | 'hareeg',
): GameSkin[] {
  const presets: (Omit<GameSkin, 'id' | 'gameId' | 'index' | 'free'> & {
    motif: CardBackMotif;
  })[] = [
    {
      name: 'زخارف ذهبية',
      subtitle: 'نقوش عربية مذهبة مع إطار زمردي',
      finish: 'metallic',
      motif: 'gold_arabesque',
      boardFrame: '#0D3526',
      boardBorder: '#E2BC4F',
      squareLight: '#EFE6CC',
      squareDark: '#1E5B42',
      boardFelt: '#134A34',
      p1Fill: '#E6C65C',
      p1Border: '#8E6D18',
      p1Text: '#1F1704',
      p1Accent: '#FFF3BF',
      p2Fill: '#EAE0C9',
      p2Border: '#8D7C5F',
      p2Text: '#1F1A12',
      p2Accent: '#FFFFFF',
      highlight: '#F6D365',
    },
    {
      name: 'نقوش سودانية',
      subtitle: 'زخارف هندسية سودانية على خشب ورمال',
      finish: 'wood',
      motif: 'sudanese_weave',
      boardFrame: '#4A2611',
      boardBorder: '#DFB053',
      squareLight: '#F3E1C0',
      squareDark: '#7A4622',
      boardFelt: '#2B170A',
      p1Fill: '#F2C14E',
      p1Border: '#8E6212',
      p1Text: '#2A1905',
      p1Accent: '#FFF4C2',
      p2Fill: '#2E1E14',
      p2Border: '#C79654',
      p2Text: '#F5E4C8',
      p2Accent: '#7C4D2D',
      highlight: '#FFE68C',
    },
    {
      name: 'ملكي أزرق',
      subtitle: 'ياقوت أزرق ملكي بإطار فضي وذهبي',
      finish: 'gem',
      motif: 'royal_blue',
      boardFrame: '#12274A',
      boardBorder: '#F5DC84',
      squareLight: '#E8F0FE',
      squareDark: '#1B3B6F',
      boardFelt: '#0F2242',
      p1Fill: '#F6CF58',
      p1Border: '#8C650D',
      p1Text: '#171C2E',
      p1Accent: '#FFF6C8',
      p2Fill: '#3B82F6',
      p2Border: '#1D4ED8',
      p2Text: '#FFFFFF',
      p2Accent: '#DBEAFE',
      highlight: '#93C5FD',
    },
    {
      name: 'أحمر مخملي',
      subtitle: 'مخمل قرمزي ملكي مع ترصيع ذهبي',
      finish: 'gem',
      motif: 'crimson_velvet',
      boardFrame: '#4B1117',
      boardBorder: '#F2C14E',
      squareLight: '#FCECEE',
      squareDark: '#7C1A24',
      boardFelt: '#3D0C12',
      p1Fill: '#F4CE6A',
      p1Border: '#8F640F',
      p1Text: '#2E0A0E',
      p1Accent: '#FFF4C6',
      p2Fill: '#DC2626',
      p2Border: '#7F1D1D',
      p2Text: '#FFF1F2',
      p2Accent: '#FECACA',
      highlight: '#FDA4AF',
    },
    {
      name: 'زمرد مزخرف',
      subtitle: 'زخرفة ورقية خضراء ولمعة زمردية',
      finish: 'crystal',
      motif: 'emerald_ornate',
      boardFrame: '#093826',
      boardBorder: '#6EE7B7',
      squareLight: '#ECFDF5',
      squareDark: '#105A3E',
      boardFelt: '#082E20',
      p1Fill: '#F5DC84',
      p1Border: '#9C7316',
      p1Text: '#082A1D',
      p1Accent: '#FFF9D6',
      p2Fill: '#10B981',
      p2Border: '#065F46',
      p2Text: '#ECFDF5',
      p2Accent: '#A7F3D0',
      highlight: '#6EE7B7',
    },
    {
      name: 'أبانوس وعاج',
      subtitle: 'تباين أبانوس داكن مع عاج لؤلؤي',
      finish: 'classic',
      motif: 'ebony_ivory',
      boardFrame: '#1C1B19',
      boardBorder: '#C7B083',
      squareLight: '#F4EDE0',
      squareDark: '#3E3A33',
      boardFelt: '#22201C',
      p1Fill: '#F5EFE3',
      p1Border: '#8F7F64',
      p1Text: '#1F1B16',
      p1Accent: '#FFFFFF',
      p2Fill: '#24201C',
      p2Border: '#B39B70',
      p2Text: '#F5EFE3',
      p2Accent: '#5C544B',
      highlight: '#E5B94B',
    },
    {
      name: 'تاج ذهبي',
      subtitle: 'نقش التاج الملكي والذهب اللامع',
      finish: 'metallic',
      motif: 'imperial_crown',
      boardFrame: '#2A1D08',
      boardBorder: '#FFE27A',
      squareLight: '#FFF6D8',
      squareDark: '#593F12',
      boardFelt: '#221706',
      p1Fill: '#FACC15',
      p1Border: '#92640A',
      p1Text: '#2A1B03',
      p1Accent: '#FFFBEB',
      p2Fill: '#1E293B',
      p2Border: '#FACC15',
      p2Text: '#FEF3C7',
      p2Accent: '#64748B',
      highlight: '#FFF0A6',
    },
    {
      name: 'فيروز تراثي',
      subtitle: 'نقوش تراثية فيروزية بحواف برونزية',
      finish: 'gem',
      motif: 'turquoise_heritage',
      boardFrame: '#0D363F',
      boardBorder: '#E5B85B',
      squareLight: '#ECFAFA',
      squareDark: '#145866',
      boardFelt: '#0A2C34',
      p1Fill: '#F4C95D',
      p1Border: '#8E6414',
      p1Text: '#0E2D36',
      p1Accent: '#FFF3BF',
      p2Fill: '#14B8A6',
      p2Border: '#0F766E',
      p2Text: '#F0FDFA',
      p2Accent: '#99F6E4',
      highlight: '#5EEAD4',
    },
    {
      name: 'نحاس مطروق',
      subtitle: 'نحاس مطروق يدوياً بنقوش دقيقة',
      finish: 'metallic',
      motif: 'hammered_copper',
      boardFrame: '#452314',
      boardBorder: '#E59A54',
      squareLight: '#F7E3D2',
      squareDark: '#753D22',
      boardFelt: '#361A0E',
      p1Fill: '#F0AD67',
      p1Border: '#8C4D18',
      p1Text: '#2E1508',
      p1Accent: '#FFE9D1',
      p2Fill: '#2B1D17',
      p2Border: '#DDA15E',
      p2Text: '#FCE7D4',
      p2Accent: '#8C5E45',
      highlight: '#FDBA74',
    },
    {
      name: 'لؤلؤ ملكي',
      subtitle: 'لؤلؤ أبيض مصقول وإطار ذهبي خالص',
      finish: 'crystal',
      motif: 'royal_pearl',
      boardFrame: '#2B2930',
      boardBorder: '#F5DC84',
      squareLight: '#FFFFFF',
      squareDark: '#4D4959',
      boardFelt: '#211F26',
      p1Fill: '#F6CF58',
      p1Border: '#9A7210',
      p1Text: '#25222C',
      p1Accent: '#FFFBE6',
      p2Fill: '#F8FAFC',
      p2Border: '#94A3B8',
      p2Text: '#1E293B',
      p2Accent: '#FFFFFF',
      highlight: '#FFF3BF',
    },
  ];

  return presets.map((preset, idx) => ({
    ...preset,
    id: `${gameId}_${String(idx + 1).padStart(2, '0')}`,
    gameId,
    index: idx + 1,
    free: idx < 3,
  }));
}

function shiftHue(color: string, degrees: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(color);
  if (!match) return color;

  const value = Number.parseInt(match[1], 16);
  const red = ((value >> 16) & 255) / 255;
  const green = ((value >> 8) & 255) / 255;
  const blue = (value & 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return color;

  let hue = 0;
  if (max === red) hue = ((green - blue) / delta) % 6;
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  hue = ((hue * 60 + degrees) % 360 + 360) % 360;
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const segment = hue / 60;
  const secondary = chroma * (1 - Math.abs((segment % 2) - 1));
  const offset = lightness - chroma / 2;
  const rgb =
    segment < 1 ? [chroma, secondary, 0] :
    segment < 2 ? [secondary, chroma, 0] :
    segment < 3 ? [0, chroma, secondary] :
    segment < 4 ? [0, secondary, chroma] :
    segment < 5 ? [secondary, 0, chroma] :
    [chroma, 0, secondary];

  return `#${rgb.map((channel) =>
    Math.round((channel + offset) * 255).toString(16).padStart(2, '0'),
  ).join('')}`;
}

function getColorFamily(color: string, hueShift: number): string {
  const match = /^#([0-9a-f]{6})$/i.exec(color);
  if (!match) return 'ملكي';
  const value = Number.parseInt(match[1], 16);
  const red = ((value >> 16) & 255) / 255;
  const green = ((value >> 8) & 255) / 255;
  const blue = (value & 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  if (delta === 0) return 'ملكي';

  let hue = max === red
    ? ((green - blue) / delta) % 6
    : max === green
      ? (blue - red) / delta + 2
      : (red - green) / delta + 4;
  hue = ((hue * 60 + hueShift) % 360 + 360) % 360;
  if (hue < 15 || hue >= 345) return 'أحمر';
  if (hue < 45) return 'برتقالي';
  if (hue < 70) return 'ذهبي';
  if (hue < 160) return 'أخضر';
  if (hue < 200) return 'فيروزي';
  if (hue < 255) return 'أزرق';
  if (hue < 300) return 'بنفسجي';
  return 'وردي';
}

function makeHundredSkins(gameId: GameId, presets: GameSkin[]): GameSkin[] {
  return Array.from({ length: 100 }, (_, index) => {
    const source = presets[index % presets.length];
    if (index < presets.length) return source;

    const hue = (index * 47) % 360;
    const recolor = (color: string | undefined) =>
      color ? shiftHue(color, hue) : undefined;
    const number = index + 1;
    const colorName = getColorFamily(source.p1Fill, hue);
    return {
      ...source,
      id: `${gameId}_${String(number).padStart(2, '0')}`,
      gameId,
      index: number,
      name: `${source.name} · ${colorName} ${number}`,
      subtitle: `توليفة ${colorName} ثلاثية الأبعاد · ${number}`,
      free: index < 3,
      boardFrame: recolor(source.boardFrame)!,
      boardBorder: recolor(source.boardBorder)!,
      squareLight: recolor(source.squareLight)!,
      squareDark: recolor(source.squareDark)!,
      boardFelt: recolor(source.boardFelt)!,
      p1Fill: recolor(source.p1Fill)!,
      p1Border: recolor(source.p1Border)!,
      p1Text: recolor(source.p1Text)!,
      p1Accent: recolor(source.p1Accent)!,
      p2Fill: recolor(source.p2Fill)!,
      p2Border: recolor(source.p2Border)!,
      p2Text: recolor(source.p2Text)!,
      p2Accent: recolor(source.p2Accent)!,
      highlight: recolor(source.highlight)!,
      ludoCenterTint: recolor(source.ludoCenterTint),
      seegaSandLight: recolor(source.seegaSandLight),
      seegaSandMid: recolor(source.seegaSandMid),
      seegaSandDark: recolor(source.seegaSandDark),
    };
  });
}

export const ALL_GAME_SKINS: Record<GameId, GameSkin[]> = {
  chess: makeHundredSkins('chess', CHESS_SKINS),
  ludo: makeHundredSkins('ludo', LUDO_SKINS),
  seega: makeHundredSkins('seega', makeStoneSkins('seega')),
  kalb_tafar: makeHundredSkins('kalb_tafar', makeStoneSkins('kalb_tafar')),
  dama: makeHundredSkins('dama', makeStoneSkins('dama')),
  connect4: makeHundredSkins('connect4', makeOrnateBackSkins('connect4')),
  safarjat: makeHundredSkins('safarjat', makeOrnateBackSkins('safarjat')),
  backgammon: makeHundredSkins('backgammon', makeOrnateBackSkins('backgammon')),
  hareeg: makeHundredSkins('hareeg', makeOrnateBackSkins('hareeg')),
};

export function getSkinsForGame(gameId: GameId): GameSkin[] {
  return ALL_GAME_SKINS[gameId] ?? [];
}

export function getGameSkinPrice(skin: GameSkin): number {
  if (skin.free) return 0;
  return Math.round(500 + ((skin.index - 4) * 9_500) / 96);
}

export function getDefaultUnlockedSkinIdsForGame(gameId: GameId): string[] {
  return getSkinsForGame(gameId)
    .filter((s) => s.free)
    .map((s) => s.id);
}

export function getDefaultEquippedSkinIdForGame(gameId: GameId): string {
  return getSkinsForGame(gameId)[0]?.id ?? `${gameId}_01`;
}

export function findGameSkin(gameId: GameId, skinId: string | undefined): GameSkin {
  const list = getSkinsForGame(gameId);
  return list.find((s) => s.id === skinId) ?? list[0];
}
