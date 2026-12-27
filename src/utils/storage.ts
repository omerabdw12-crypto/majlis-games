import type { AiDifficulty, GameId, GameStats, MatchRecord, PieceThemeId } from '../types/games';
import {
  getDefaultEquippedSkinIdForGame,
  getDefaultUnlockedSkinIdsForGame,
} from '../data/skins';

const ALL_GAME_IDS: GameId[] = [
  'seega',
  'safarjat',
  'kalb_tafar',
  'chess',
  'dama',
  'ludo',
  'connect4',
  'backgammon',
  'hareeg',
];

const KEYS = {
  theme: 'majlis_piece_theme_v2',
  view3d: 'majlis_view_3d_v2',
  muted: 'majlis_sound_muted_v1',
  haptics: 'majlis_haptics_enabled_v1',
  tauntMuted: 'majlis_taunt_muted_v1',
  playerName: 'majlis_player_name_v1',
  playerAvatar: 'majlis_player_avatar_v1',
  savedMatch: 'majlis_saved_offline_match_v1',
  history: 'majlis_match_history_v2',
  lastMode: 'majlis_last_mode_v1',
  difficulty: 'majlis_ai_difficulty_v1',
  coins: 'majlis_coins_v1',
  hints: 'majlis_hints_v1',
  levelSelected: 'majlis_level_selected_v1',
  levelCompleted: 'majlis_level_completed_v1',
  dailyReward: 'majlis_last_daily_reward_v1',
  dailyRewardStreak: 'majlis_daily_reward_streak_v1',
  roundsCompleted: 'majlis_rounds_completed_v1',
  lastInterstitialAt: 'majlis_last_interstitial_at_v1',
  inviteCode: 'majlis_invite_code_v1',
  redeemedInvite: 'majlis_redeemed_invite_v1',
  matchStake: 'majlis_match_stake_v1',
  unlockedSkins: 'majlis_unlocked_skins_v1',
  equippedSkins: 'majlis_equipped_skins_v1',
};

export const PLAYER_AVATARS = ['🙂', '😎', '🤠', '🧔🏽', '👳🏽', '🦁', '🐪', '🎩'] as const;
export type PlayerAvatar = (typeof PLAYER_AVATARS)[number];

export interface SavedOfflineMatch {
  gameId: GameId;
  mode: 'ai' | 'local';
  state: unknown;
  history: unknown[];
  playerNames: string[];
  ludoPlayerCount: 2 | 3 | 4;
  ludoPlayerColor: 1 | 2 | 3 | 4;
  difficulty: AiDifficulty;
  aiTimerEnabled: boolean;
  selectedLevel: number;
  stake: number;
  updatedAt: number;
}

export function loadPlayerAvatar(): PlayerAvatar {
  try {
    const saved = localStorage.getItem(KEYS.playerAvatar);
    if (PLAYER_AVATARS.includes(saved as PlayerAvatar)) return saved as PlayerAvatar;
  } catch {
    // ignore storage errors
  }
  return PLAYER_AVATARS[0];
}

export function savePlayerAvatar(avatar: PlayerAvatar): void {
  if (!PLAYER_AVATARS.includes(avatar)) return;
  try {
    localStorage.setItem(KEYS.playerAvatar, avatar);
  } catch {
    // ignore storage errors
  }
}

export function loadSavedOfflineMatch(): SavedOfflineMatch | null {
  try {
    const raw = localStorage.getItem(KEYS.savedMatch);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<SavedOfflineMatch>;
    if (
      typeof saved.gameId !== 'string' ||
      !ALL_GAME_IDS.includes(saved.gameId as GameId) ||
      (saved.mode !== 'ai' && saved.mode !== 'local') ||
      saved.state === null ||
      saved.state === undefined ||
      !Array.isArray(saved.history) ||
      !Array.isArray(saved.playerNames)
    ) return null;
    return {
      gameId: saved.gameId as GameId,
      mode: saved.mode,
      state: saved.state,
      history: saved.history,
      playerNames: saved.playerNames.filter((name): name is string => typeof name === 'string').slice(0, 4),
      ludoPlayerCount: saved.ludoPlayerCount === 3 || saved.ludoPlayerCount === 4 ? saved.ludoPlayerCount : 2,
      ludoPlayerColor: saved.ludoPlayerColor === 2 || saved.ludoPlayerColor === 3 || saved.ludoPlayerColor === 4 ? saved.ludoPlayerColor : 1,
      difficulty: saved.difficulty === 'easy' || saved.difficulty === 'hard' ? saved.difficulty : 'medium',
      aiTimerEnabled: saved.aiTimerEnabled === true,
      selectedLevel: Number.isInteger(saved.selectedLevel) && saved.selectedLevel! >= 1 && saved.selectedLevel! <= 12 ? saved.selectedLevel! : 1,
      stake: Number.isFinite(saved.stake) && saved.stake! >= 0 ? Math.floor(saved.stake!) : 0,
      updatedAt: Number.isFinite(saved.updatedAt) ? saved.updatedAt! : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveOfflineMatch(match: Omit<SavedOfflineMatch, 'updatedAt'>): void {
  try {
    localStorage.setItem(KEYS.savedMatch, JSON.stringify({ ...match, updatedAt: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

export function clearSavedOfflineMatch(): void {
  try {
    localStorage.removeItem(KEYS.savedMatch);
  } catch {
    // ignore storage errors
  }
}

export function loadPieceTheme(): PieceThemeId {
  try {
    const val = localStorage.getItem(KEYS.theme);
    if (
      val === 'royal_gold' ||
      val === 'ivory_ebony' ||
      val === 'walnut_classic' ||
      val === 'desert_brass'
    ) {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'royal_gold';
}

export function savePieceTheme(theme: PieceThemeId): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore
  }
}

export function loadIs3DView(): boolean {
  try {
    const val = localStorage.getItem(KEYS.view3d);
    if (val === '0') return false;
    if (val === '1') return true;
  } catch {
    // ignore
  }
  return true; // Default to rich 3D presentation
}

export function saveIs3DView(value: boolean): void {
  try {
    localStorage.setItem(KEYS.view3d, value ? '1' : '0');
  } catch {
    // ignore
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(KEYS.muted) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(value: boolean): void {
  try {
    localStorage.setItem(KEYS.muted, value ? '1' : '0');
  } catch {
    // ignore
  }
}

export function loadHapticsEnabled(): boolean {
  try {
    return localStorage.getItem(KEYS.haptics) !== '0';
  } catch {
    return true;
  }
}

export function saveHapticsEnabled(value: boolean): void {
  try {
    localStorage.setItem(KEYS.haptics, value ? '1' : '0');
  } catch {
    // ignore
  }
}

export function loadTauntMuted(): boolean {
  try {
    return localStorage.getItem(KEYS.tauntMuted) === '1';
  } catch {
    return false;
  }
}

export function saveTauntMuted(value: boolean): void {
  try {
    localStorage.setItem(KEYS.tauntMuted, value ? '1' : '0');
  } catch {
    // ignore
  }
}

export function loadLastOfflineMode(): 'ai' | 'local' {
  try {
    return localStorage.getItem(KEYS.lastMode) === 'local' ? 'local' : 'ai';
  } catch {
    return 'ai';
  }
}

export function saveLastOfflineMode(mode: 'ai' | 'local'): void {
  try {
    localStorage.setItem(KEYS.lastMode, mode);
  } catch {
    // ignore
  }
}

export function loadAiDifficulty(): AiDifficulty {
  try {
    const val = localStorage.getItem(KEYS.difficulty);
    if (val === 'easy' || val === 'medium' || val === 'hard') return val;
  } catch {
    // ignore
  }
  return 'medium';
}

export function saveAiDifficulty(diff: AiDifficulty): void {
  try {
    localStorage.setItem(KEYS.difficulty, diff);
  } catch {
    // ignore
  }
}

export function loadCoins(): number {
  try {
    const raw = localStorage.getItem(KEYS.coins);
    if (raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) return Math.floor(n);
    }
  } catch {
    // ignore
  }
  return 500; // Welcome starter coins
}

export function saveCoins(value: number): void {
  try {
    localStorage.setItem(KEYS.coins, String(Math.max(0, Math.floor(value))));
  } catch {
    // ignore
  }
}

const MATCH_STAKES = [50, 200, 1_000, 5_000];

export function loadMatchStake(): number {
  try {
    const raw = Number(localStorage.getItem(KEYS.matchStake));
    if (MATCH_STAKES.includes(raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return MATCH_STAKES[0];
}

export function saveMatchStake(value: number): void {
  if (!MATCH_STAKES.includes(value)) return;
  try {
    localStorage.setItem(KEYS.matchStake, String(value));
  } catch {
    // ignore storage errors
  }
}

export function loadHints(): number {
  try {
    const raw = localStorage.getItem(KEYS.hints);
    if (raw !== null) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) return Math.floor(n);
    }
  } catch {
    // ignore
  }
  return 5; // Starter free hints
}

export function saveHints(value: number): void {
  try {
    localStorage.setItem(KEYS.hints, String(Math.max(0, Math.floor(value))));
  } catch {
    // ignore
  }
}

export function loadSelectedLevel(gameId: GameId): number {
  try {
    const raw = localStorage.getItem(KEYS.levelSelected);
    if (raw) {
      const map = JSON.parse(raw) as Record<string, number>;
      const val = Number(map?.[gameId]);
      if (Number.isInteger(val) && val >= 1 && val <= 12) return val;
    }
  } catch {
    // ignore
  }
  return 1;
}

export function saveSelectedLevel(gameId: GameId, level: number): void {
  try {
    const raw = localStorage.getItem(KEYS.levelSelected);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[gameId] = Math.max(1, Math.min(12, Math.floor(level)));
    localStorage.setItem(KEYS.levelSelected, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadCompletedLevels(gameId: GameId): number[] {
  try {
    const raw = localStorage.getItem(KEYS.levelCompleted);
    if (raw) {
      const map = JSON.parse(raw) as Record<string, number[]>;
      const list = map?.[gameId];
      if (Array.isArray(list)) {
        return Array.from(
          new Set(list.filter((n) => Number.isInteger(n) && n >= 1 && n <= 12)),
        ).sort((a, b) => a - b);
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function markLevelCompleted(gameId: GameId, level: number): number[] {
  const current = loadCompletedLevels(gameId);
  const clamped = Math.max(1, Math.min(12, Math.floor(level)));
  const next = Array.from(new Set([...current, clamped])).sort((a, b) => a - b);
  try {
    const raw = localStorage.getItem(KEYS.levelCompleted);
    const map = raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
    map[gameId] = next;
    localStorage.setItem(KEYS.levelCompleted, JSON.stringify(map));
  } catch {
    // ignore
  }
  return next;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function canClaimDailyReward(): boolean {
  try {
    const raw = localStorage.getItem(KEYS.dailyReward);
    if (!raw) return true;
    const last = Number(raw);
    if (!Number.isFinite(last) || last <= 0) return true;
    return Date.now() - last >= DAY_MS;
  } catch {
    return false;
  }
}

export function getNextDailyRewardDay(): number {
  try {
    const last = Number(localStorage.getItem(KEYS.dailyReward));
    if (!Number.isFinite(last) || last <= 0) return 1;
    const elapsed = Date.now() - last;
    if (elapsed < DAY_MS) return 1;
    if (elapsed >= DAY_MS * 2) return 1;
    const currentDay = Number(localStorage.getItem(KEYS.dailyRewardStreak));
    const validDay = Number.isInteger(currentDay) && currentDay >= 1 && currentDay <= 7
      ? currentDay
      : 1;
    return validDay === 7 ? 1 : validDay + 1;
  } catch {
    return 1;
  }
}

export function markDailyRewardClaimed(): number {
  const claimedDay = getNextDailyRewardDay();
  try {
    localStorage.setItem(KEYS.dailyReward, String(Date.now()));
    localStorage.setItem(KEYS.dailyRewardStreak, String(claimedDay));
  } catch {
    // ignore
  }
  return claimedDay;
}

export function incrementRoundsCompleted(): number {
  let next = 1;
  try {
    const raw = localStorage.getItem(KEYS.roundsCompleted);
    const curr = raw ? Number(raw) : 0;
    next = Number.isFinite(curr) && curr >= 0 ? Math.floor(curr) + 1 : 1;
    localStorage.setItem(KEYS.roundsCompleted, String(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadLastInterstitialAt(): number {
  try {
    const value = Number(localStorage.getItem(KEYS.lastInterstitialAt));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveLastInterstitialAt(value: number): void {
  if (!Number.isFinite(value) || value <= 0) return;
  try {
    localStorage.setItem(KEYS.lastInterstitialAt, String(Math.floor(value)));
  } catch {
    // ignore storage errors
  }
}

const INVITE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function createInviteCode(): string {
  const values = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(values);
  } else {
    for (let i = 0; i < values.length; i++) values[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(values, (value) => INVITE_ALPHABET[value % INVITE_ALPHABET.length]).join('');
}

export function getOrCreateInviteCode(): string {
  try {
    const existing = localStorage.getItem(KEYS.inviteCode);
    if (existing && /^[23456789A-HJ-NP-Z]{8}$/.test(existing)) return existing;
    const code = createInviteCode();
    localStorage.setItem(KEYS.inviteCode, code);
    return code;
  } catch {
    return createInviteCode();
  }
}

export type InviteRedemptionResult = 'success' | 'invalid' | 'self' | 'already-redeemed';

export function redeemInviteCode(input: string): InviteRedemptionResult {
  const code = input.trim().toUpperCase();
  if (!/^[23456789A-HJ-NP-Z]{8}$/.test(code)) return 'invalid';
  try {
    if (code === localStorage.getItem(KEYS.inviteCode)) return 'self';
    if (localStorage.getItem(KEYS.redeemedInvite)) return 'already-redeemed';
    localStorage.setItem(KEYS.redeemedInvite, code);
    return 'success';
  } catch {
    return 'invalid';
  }
}

export function loadPlayerName(): string {
  try {
    const val = localStorage.getItem(KEYS.playerName);
    if (val && val.trim().length > 0) return val.trim().slice(0, 20);
  } catch {
    // ignore
  }
  return 'لاعب';
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(KEYS.playerName, name.trim().slice(0, 20));
  } catch {
    // ignore
  }
}

export function loadMatchHistory(): MatchRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 120) : [];
  } catch {
    return [];
  }
}

export function appendMatchRecord(record: Omit<MatchRecord, 'id' | 'timestamp'>): MatchRecord[] {
  const list = loadMatchHistory();
  const next: MatchRecord[] = [
    {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    },
    ...list,
  ].slice(0, 120);
  try {
    localStorage.setItem(KEYS.history, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearMatchHistory(): void {
  try {
    localStorage.removeItem(KEYS.history);
  } catch {
    // ignore
  }
}

export function computeStatsByGame(history: MatchRecord[]): Record<GameId, GameStats> {
  const base: Record<GameId, GameStats> = {
    seega: { played: 0, wins: 0, losses: 0, draws: 0 },
    safarjat: { played: 0, wins: 0, losses: 0, draws: 0 },
    kalb_tafar: { played: 0, wins: 0, losses: 0, draws: 0 },
    chess: { played: 0, wins: 0, losses: 0, draws: 0 },
    dama: { played: 0, wins: 0, losses: 0, draws: 0 },
    ludo: { played: 0, wins: 0, losses: 0, draws: 0 },
    connect4: { played: 0, wins: 0, losses: 0, draws: 0 },
    backgammon: { played: 0, wins: 0, losses: 0, draws: 0 },
    hareeg: { played: 0, wins: 0, losses: 0, draws: 0 },
  };
  for (const r of history) {
    if (!base[r.gameId]) continue;
    base[r.gameId].played += 1;
    if (r.result === 'win' || r.result === 'p1') base[r.gameId].wins += 1;
    else if (r.result === 'loss' || r.result === 'p2') base[r.gameId].losses += 1;
    else base[r.gameId].draws += 1;
  }
  return base;
}

export function loadUnlockedSkins(): Record<GameId, string[]> {
  const result = {} as Record<GameId, string[]>;
  for (const gId of ALL_GAME_IDS) {
    result[gId] = getDefaultUnlockedSkinIdsForGame(gId);
  }
  try {
    const raw = localStorage.getItem(KEYS.unlockedSkins);
    if (!raw) return result;
    const parsed = JSON.parse(raw) as Partial<Record<GameId, string[]>>;
    for (const gId of ALL_GAME_IDS) {
      const defaults = getDefaultUnlockedSkinIdsForGame(gId);
      const saved = Array.isArray(parsed?.[gId])
        ? parsed[gId]!.filter((x): x is string => typeof x === 'string')
        : [];
      result[gId] = Array.from(new Set([...defaults, ...saved]));
    }
  } catch {
    // ignore storage errors
  }
  return result;
}

export function unlockGameSkin(gameId: GameId, skinId: string): Record<GameId, string[]> {
  const curr = loadUnlockedSkins();
  const nextForGame = Array.from(new Set([...(curr[gameId] ?? []), skinId]));
  const next = { ...curr, [gameId]: nextForGame };
  try {
    localStorage.setItem(KEYS.unlockedSkins, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function loadEquippedSkins(): Record<GameId, string> {
  const result = {} as Record<GameId, string>;
  for (const gId of ALL_GAME_IDS) {
    result[gId] = getDefaultEquippedSkinIdForGame(gId);
  }
  try {
    const raw = localStorage.getItem(KEYS.equippedSkins);
    if (!raw) return result;
    const parsed = JSON.parse(raw) as Partial<Record<GameId, string>>;
    for (const gId of ALL_GAME_IDS) {
      if (typeof parsed?.[gId] === 'string' && parsed[gId]!.length > 0) {
        result[gId] = parsed[gId]!;
      }
    }
  } catch {
    // ignore storage errors
  }
  return result;
}

export function equipGameSkin(gameId: GameId, skinId: string): Record<GameId, string> {
  const curr = loadEquippedSkins();
  const next = { ...curr, [gameId]: skinId };
  try {
    localStorage.setItem(KEYS.equippedSkins, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

