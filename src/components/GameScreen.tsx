import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  ChevronDown,
  Clock,
  Coins,
  Cpu,
  Gift,
  HelpCircle,
  Lightbulb,
  Maximize2,
  MessageCircle,
  Mic,
  MicOff,
  Minimize2,
  Palette,
  RotateCcw,
  Settings,
  Share2,
  Trophy,
  Undo2,
  Users,
  Vibrate,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AD_COIN_REWARD,
  AI_DIFFICULTIES,
  AUTO_TAUNT_BY_SECONDS,
  GAME_LEVELS_12,
  GAMES_MAP,
  LEVEL_BASED_GAMES,
  MANUAL_TAUNTS,
  PIECE_THEMES_MAP,
  TURN_TIMER_SECONDS,
  WIN_COIN_REWARD,
  type ActiveOnlineRoom,
  type AiDifficulty,
  type GameId,
  type PieceThemeId,
  type PlayMode,
  type PlayerNum,
} from '../types/games';
import type { OnlineTauntEvent, OnlineVoiceEvent } from '../hooks/useOnlineSocket';
import { sfx } from '../utils/sound';
import {
  findGameSkin,
  skinToPieceTheme,
  type GameSkin,
} from '../data/skins';
import { LevelPickerModal } from './LevelPickerModal';
import { PiecesSheet } from './PiecesSheet';
import { RulesModal } from './RulesModal';
import { IsolatedIframeBanner } from './IsolatedIframeBanner';
import {
  clearSavedOfflineMatch,
  loadSavedOfflineMatch,
  saveOfflineMatch,
  type PlayerAvatar,
} from '../utils/storage';
import { createInitialGameState } from '../games/registry';
import { applySeegaMove, getSeegaBestMove, type SeegaMove, type SeegaState } from '../games/seega';
import {
  applySafarjatMove,
  getSafarjatBestMove,
  type SafarjatMove,
  type SafarjatState,
} from '../games/safarjat';
import {
  applyKalbMove,
  getKalbBestMove,
  type KalbMove,
  type KalbTafarState,
} from '../games/kalbTafar';
import { applyChessMove, getChessBestMove, type ChessMove, type ChessState } from '../games/chess';
import {
  applyCheckersMove,
  getCheckersBestMove,
  type CheckersMove,
  type CheckersState,
} from '../games/checkers';
import {
  applyLudoMove,
  getLudoActivePlayers,
  getLudoBestToken,
  getLudoTokens,
  getLudoValidTokens,
  LUDO_PLAYER_META,
  passLudoTurn,
  rollLudoDie,
  type LudoPlayerNum,
  type LudoState,
} from '../games/ludo';
import {
  applyConnect4Move,
  getConnect4BestCol,
  type Connect4State,
} from '../games/connect4';
import {
  applyBackgammonMove,
  getBackgammonBestMove,
  getBackgammonValidMoves,
  passBackgammonTurn,
  rollBackgammonDice,
  type BackgammonMove,
  type BackgammonState,
} from '../games/backgammon';
import {
  applyHareegMove,
  getHareegBestMove,
  getHareegScore,
  getValidHareegCards,
  type HareegCard,
  type HareegState,
} from '../games/hareeg';
import {
  pickCheckersAiMove,
  pickCheckersLevelMove,
  pickChessAiMove,
  pickChessLevelMove,
  pickConnect4AiCol,
  pickConnect4LevelCol,
  pickKalbAiMove,
  pickKalbLevelMove,
  pickLudoAiToken,
  pickLudoLevelToken,
  pickSafarjatAiMove,
  pickSafarjatLevelMove,
  pickSeegaAiMove,
  pickSeegaLevelMove,
} from '../games/aiDifficulty';
import { SeegaBoard } from '../games/boards/SeegaBoard';
import { SafarjatBoard } from '../games/boards/SafarjatBoard';
import { KalbTafarBoard } from '../games/boards/KalbTafarBoard';
import { ChessBoard } from '../games/boards/ChessBoard';
import { CheckersBoard } from '../games/boards/CheckersBoard';
import { LudoBoard } from '../games/boards/LudoBoard';
import { Connect4Board } from '../games/boards/Connect4Board';
import { BackgammonBoard } from '../games/boards/BackgammonBoard';
import { HareegBoard } from '../games/boards/HareegBoard';

interface GameScreenProps {
  gameId: GameId;
  mode: PlayMode;
  aiDifficulty: AiDifficulty;
  playerNames?: string[];
  ludoPlayerCount?: 2 | 3 | 4;
  ludoPlayerColor?: LudoPlayerNum;
  selectedLevel: number;
  completedLevels: number[];
  coins: number;
  hints: number;
  pieceThemeId: PieceThemeId;
  unlockedSkinIds: string[];
  equippedSkinId: string;
  is3DView: boolean;
  muted: boolean;
  hapticsEnabled: boolean;
  tauntMuted?: boolean;
  playerAvatar: PlayerAvatar;
  matchStake?: number;
  aiTimerEnabled?: boolean;
  onlineRoom?: ActiveOnlineRoom | null;
  incomingTaunt?: OnlineTauntEvent | null;
  incomingVoice?: OnlineVoiceEvent | null;
  onModeChange?: (mode: 'ai' | 'local') => void;
  onDifficultyChange?: (diff: AiDifficulty) => void;
  onSelectLevel?: (gameId: GameId, level: number) => void;
  onCompleteLevel?: (gameId: GameId, level: number) => void;
  onThemeChange: (themeId: PieceThemeId) => void;
  onEquipSkin: (skinId: string) => void;
  onRequestSkinUnlockAd: (skin: GameSkin) => void;
  onToggle3D: (value: boolean) => void;
  onToggleMute: () => void;
  onToggleHaptics: () => void;
  onToggleTauntMute?: () => void;
  onBack: () => void;
  onAwardCoins: (amount: number) => void;
  onRequestRewardedAd: (onGranted: (coinsAdded: number) => void, rewardAmount?: number) => void;
  onRequestPrivacyChoices?: () => void;
  onRoundCompleted?: () => void;
  onConsumeHint: () => boolean;
  onBuyHints: (amount: number, cost: number) => boolean;
  onMatchEnd?: (gameId: GameId, mode: PlayMode, result: 'win' | 'loss' | 'draw' | 'p1' | 'p2') => void;
  onOnlineStatePush?: (nextState: unknown, nextTurn: PlayerNum, winner: PlayerNum | 'draw' | null) => void;
  onOnlineTaunt?: (text: string) => void;
  onOnlineVoice?: (audioDataUrl: string) => boolean;
  onClearOnlineTaunt?: () => void;
  onClearOnlineVoice?: () => void;
  onOnlineRestart?: () => void;
  onlineVoice?: {
    isNetworkOnline: boolean;
    micEnabled: boolean;
    isSpeaking: boolean;
    isRemoteSpeaking: boolean;
    offlineAlert: string | null;
    onToggleMic: () => void;
    onClearOfflineAlert: () => void;
  };
}

interface AnyGameSnapshot {
  turn: LudoPlayerNum;
  winner: LudoPlayerNum | 'draw' | null;
}

function getSnapshot(state: unknown): AnyGameSnapshot {
  const s = state as AnyGameSnapshot;
  const turn: LudoPlayerNum =
    s?.turn === 2 || s?.turn === 3 || s?.turn === 4 ? s.turn : 1;
  return {
    turn,
    winner: s?.winner ?? null,
  };
}

const CONFETTI_ITEMS = [
  { left: '12%', delay: '0s', color: '#F5DC84' },
  { left: '26%', delay: '0.35s', color: '#34D399' },
  { left: '42%', delay: '0.18s', color: '#FFF5CC' },
  { left: '58%', delay: '0.52s', color: '#D4AF37' },
  { left: '74%', delay: '0.25s', color: '#6EE7B7' },
  { left: '88%', delay: '0.45s', color: '#F5DC84' },
];

// 100% offline embedded horizontal walnut wood-grain texture matching the luxury header & medallions
const WOOD_HEADER_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120' viewBox='0 0 320 120'%3E%3Crect width='320' height='120' fill='%23592B0C'/%3E%3Cpath d='M0 14 Q80 4 160 18 T320 12 M0 34 Q90 48 180 28 T320 38 M0 56 Q70 44 150 62 T320 52 M0 78 Q100 66 200 84 T320 74 M0 100 Q80 114 170 96 T320 104' stroke='%232D1203' stroke-opacity='0.58' stroke-width='2.6' fill='none'/%3E%3Cpath d='M0 24 Q110 14 210 26 T320 22 M0 68 Q95 58 190 72 T320 66 M0 90 Q105 82 205 94 T320 88' stroke='%238A471A' stroke-opacity='0.36' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`;

const WOOD_MEDALLION_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%234A260D'/%3E%3Cpath d='M0 18 Q40 10 80 22 T120 16 M0 42 Q45 50 85 38 T120 46 M0 68 Q35 60 75 72 T120 64 M0 96 Q45 88 85 100 T120 92' stroke='%23200D02' stroke-opacity='0.55' stroke-width='2.2' fill='none'/%3E%3Cpath d='M0 30 Q40 24 80 32 T120 28 M0 82 Q42 74 82 84 T120 80' stroke='%237F461B' stroke-opacity='0.34' stroke-width='1.2' fill='none'/%3E%3C/svg%3E")`;

export function GameScreen({
  gameId,
  mode,
  aiDifficulty,
  playerNames = [],
  ludoPlayerCount = 2,
  ludoPlayerColor = 1,
  selectedLevel,
  completedLevels,
  coins,
  hints,
  pieceThemeId,
  unlockedSkinIds,
  equippedSkinId,
  is3DView,
  muted,
  hapticsEnabled,
  tauntMuted = false,
  playerAvatar,
  matchStake = 0,
  aiTimerEnabled = false,
  onlineRoom,
  incomingTaunt,
  incomingVoice,
  onModeChange,
  onDifficultyChange,
  onSelectLevel,
  onCompleteLevel,
  onEquipSkin,
  onRequestSkinUnlockAd,
  onToggle3D,
  onToggleMute,
  onToggleHaptics,
  onToggleTauntMute,
  onBack,
  onAwardCoins,
  onRequestRewardedAd,
  onRequestPrivacyChoices,
  onRoundCompleted,
  onConsumeHint,
  onBuyHints,
  onMatchEnd,
  onOnlineStatePush,
  onOnlineTaunt,
  onOnlineVoice,
  onClearOnlineTaunt,
  onClearOnlineVoice,
  onOnlineRestart,
  onlineVoice,
}: GameScreenProps) {
  const meta = GAMES_MAP[gameId];
  const isOnline = mode === 'online' && Boolean(onlineRoom);
  const getPlayerName = (player: number) => {
    if (isOnline && onlineRoom) {
      return player === 1 ? onlineRoom.hostName : onlineRoom.guestName ?? meta.player2Label;
    }
    if (playerNames[player - 1]?.trim()) return playerNames[player - 1].trim();
    return gameId === 'ludo'
      ? LUDO_PLAYER_META[player as LudoPlayerNum]?.name ?? `اللاعب ${player}`
      : player === 1 ? meta.player1Label : meta.player2Label;
  };
  const activeSkin = findGameSkin(gameId, equippedSkinId);
  const theme = skinToPieceTheme(activeSkin, PIECE_THEMES_MAP[pieceThemeId]);
  const isFriendMode =
    mode === 'local' || isOnline || (mode === 'ai' && aiTimerEnabled);
  const usesLevelSystem = LEVEL_BASED_GAMES.has(gameId) && !isOnline && mode === 'ai';
  const currentLevelInfo =
    GAME_LEVELS_12[Math.max(0, Math.min(11, selectedLevel - 1))] ?? GAME_LEVELS_12[0];
  const winRewardAmount = usesLevelSystem ? currentLevelInfo.rewardCoins : WIN_COIN_REWARD;

  const [restoredMatch] = useState(() => loadSavedOfflineMatch());
  const canRestoreMatch = restoredMatch?.gameId === gameId &&
    restoredMatch.mode === mode &&
    restoredMatch.ludoPlayerCount === ludoPlayerCount &&
    restoredMatch.ludoPlayerColor === ludoPlayerColor;
  const [localState, setLocalState] = useState<unknown>(() =>
    canRestoreMatch ? restoredMatch.state : createInitialGameState(gameId, ludoPlayerCount, ludoPlayerColor),
  );
  const [history, setHistory] = useState<unknown[]>(() =>
    canRestoreMatch ? restoredMatch.history : [],
  );
  const [hint, setHint] = useState<unknown>(null);
  const [piecesOpen, setPiecesOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gameChromeVisible, setGameChromeVisible] = useState(true);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [tauntMenuOpen, setTauntMenuOpen] = useState(false);
  const [outOfHintsOpen, setOutOfHintsOpen] = useState(false);
  const [earnedReward, setEarnedReward] = useState<number>(0);
  const [earnedStakeReward, setEarnedStakeReward] = useState<number>(0);
  const [doubledThisRound, setDoubledThisRound] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [tauntBubble, setTauntBubble] = useState<{ text: string; sender?: string; id: number } | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [ludoHopState, setLudoHopState] = useState<LudoState | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(TURN_TIMER_SECONDS);
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [voicePlayingFrom, setVoicePlayingFrom] = useState<string | null>(null);

  const recordedRef = useRef(false);
  const gameConfigRef = useRef(`${gameId}:${mode}:${ludoPlayerCount}:${ludoPlayerColor}`);
  const hintTimerRef = useRef<number | null>(null);
  const tauntTimerRef = useRef<number | null>(null);
  const ludoHopTimerRef = useRef<number | null>(null);
  const lastAutoTauntRef = useRef<number | null>(null);
  const lastCheckAlertKeyRef = useRef<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const micAutoStopRef = useRef<number | null>(null);

  const state = isOnline ? onlineRoom!.state : localState;
  const snap = getSnapshot(state);
  const myPlayer: PlayerNum = isOnline ? onlineRoom!.myPlayer : 1;
  const humanLudoPlayer: LudoPlayerNum =
    gameId === 'ludo' ? ((state as LudoState)?.humanPlayer ?? ludoPlayerColor) : 1;
  const humanLudoPlayerLocal: LudoPlayerNum =
    gameId === 'ludo' ? ((localState as LudoState)?.humanPlayer ?? ludoPlayerColor) : 1;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  }, []);

  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let wakeLock: WakeLockSentinel | null = null;
    let disposed = false;

    const acquireWakeLock = async () => {
      if (disposed || document.visibilityState !== 'visible' || wakeLock) return;
      try {
        wakeLock = await navigator.wakeLock.request('screen');
      } catch (error) {
        console.warn('Screen wake lock could not be acquired', error);
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        wakeLock = null;
        void acquireWakeLock();
      }
    };

    void acquireWakeLock();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (wakeLock && !wakeLock.released) void wakeLock.release();
    };
  }, []);

  const triggerTauntBubble = useCallback((text: string, sender?: string, playSound = true) => {
    if (playSound) sfx.taunt(text);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setTauntBubble({ text, sender, id });
    if (tauntTimerRef.current) window.clearTimeout(tauntTimerRef.current);
    tauntTimerRef.current = window.setTimeout(() => {
      setTauntBubble((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const clearHint = useCallback(() => {
    if (hintTimerRef.current) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    setHint(null);
  }, []);

  const clearLudoHop = useCallback(() => {
    if (ludoHopTimerRef.current) {
      window.clearTimeout(ludoHopTimerRef.current);
      ludoHopTimerRef.current = null;
    }
    setLudoHopState(null);
  }, []);

  // Cleanup timers and microphone on unmount
  useEffect(() => {
    return () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (tauntTimerRef.current) window.clearTimeout(tauntTimerRef.current);
      if (ludoHopTimerRef.current) window.clearTimeout(ludoHopTimerRef.current);
      if (micAutoStopRef.current) window.clearTimeout(micAutoStopRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!isOnline) {
      const config = `${gameId}:${mode}:${ludoPlayerCount}:${ludoPlayerColor}`;
      if (gameConfigRef.current === config) return;
      gameConfigRef.current = config;
      clearLudoHop();
      setLocalState(createInitialGameState(gameId, ludoPlayerCount, ludoPlayerColor));
      setHistory([]);
      clearHint();
      setAiThinking(false);
      setEarnedReward(0);
      setEarnedStakeReward(0);
      setDoubledThisRound(false);
      setTauntMenuOpen(false);
      recordedRef.current = false;
      setTimeLeft(TURN_TIMER_SECONDS);
      lastAutoTauntRef.current = null;
    }
  }, [gameId, mode, isOnline, ludoPlayerCount, ludoPlayerColor, clearHint, clearLudoHop]);

  useEffect(() => {
    if (mode === 'online') return;
    if (snap.winner) {
      clearSavedOfflineMatch();
      return;
    }
    saveOfflineMatch({
      gameId,
      mode,
      state: localState,
      history,
      playerNames,
      ludoPlayerCount,
      ludoPlayerColor,
      difficulty: aiDifficulty,
      aiTimerEnabled,
      selectedLevel,
      stake: matchStake,
    });
  }, [
    gameId,
    mode,
    localState,
    history,
    playerNames,
    ludoPlayerCount,
    ludoPlayerColor,
    aiDifficulty,
    aiTimerEnabled,
    selectedLevel,
    matchStake,
    snap.winner,
  ]);

  useEffect(() => {
    if (isOnline && !snap.winner) {
      recordedRef.current = false;
      setEarnedReward(0);
      setEarnedStakeReward(0);
      setDoubledThisRound(false);
      clearHint();
    }
  }, [isOnline, snap.winner, clearHint]);

  // Play distinctive offline Web Audio alert whenever Chess enters Check (كش ملك)
  const chessCheckKey =
    gameId === 'chess' && (state as ChessState)?.check && !snap.winner
      ? `${(state as ChessState).turn}-${(state as ChessState).lastMove?.from.join('') ?? ''}-${(state as ChessState).lastMove?.to.join('') ?? ''}`
      : null;

  useEffect(() => {
    if (!chessCheckKey) {
      lastCheckAlertKeyRef.current = null;
      return;
    }
    if (lastCheckAlertKeyRef.current !== chessCheckKey) {
      lastCheckAlertKeyRef.current = chessCheckKey;
      const t = window.setTimeout(() => {
        sfx.check();
      }, 110);
      return () => window.clearTimeout(t);
    }
  }, [chessCheckKey]);

  // Receive online manual taunt from server
  useEffect(() => {
    if (!incomingTaunt || !isOnline) return;
    triggerTauntBubble(incomingTaunt.text, incomingTaunt.senderName, true);
    onClearOnlineTaunt?.();
  }, [incomingTaunt, isOnline, triggerTauntBubble, onClearOnlineTaunt]);

  // Receive online real voice message from opponent
  useEffect(() => {
    if (!incomingVoice || !isOnline) return;
    if (!muted) {
      try {
        const audio = new Audio(incomingVoice.audio);
        audio.play().catch(() => {});
      } catch {
        // Ignore playback errors on restricted devices
      }
    }
    setVoicePlayingFrom(incomingVoice.senderName);
    window.setTimeout(() => {
      setVoicePlayingFrom((curr) => (curr === incomingVoice.senderName ? null : curr));
    }, 3200);
    onClearOnlineVoice?.();
  }, [incomingVoice, isOnline, muted, onClearOnlineVoice]);

  // Reset 50-second timer whenever turn changes in friend modes (local or online)
  useEffect(() => {
    if (!isFriendMode) return;
    setTimeLeft(TURN_TIMER_SECONDS);
    lastAutoTauntRef.current = null;
  }, [snap.turn, gameId, mode, isFriendMode, onlineRoom?.status]);

  // 50-second countdown timer with automatic Sudanese taunt every 10 seconds (40, 30, 20, 10)
  useEffect(() => {
    if (!isFriendMode || snap.winner) return;
    if (isOnline && onlineRoom?.status !== 'playing') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) return 0;
        const next = prev - 1;
        if (AUTO_TAUNT_BY_SECONDS[next] && lastAutoTauntRef.current !== next) {
          lastAutoTauntRef.current = next;
          triggerTauntBubble(AUTO_TAUNT_BY_SECONDS[next], undefined, true);
        } else if (next > 0 && next <= 5) {
          sfx.tickUrgent();
        } else if (next === 0) {
          triggerTauntBubble('الوقت انتهى، العب يا زول!', undefined, true);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isFriendMode, isOnline, onlineRoom?.status, snap.winner, triggerTauntBubble]);

  // End-of-match sound, vibration, stats record, level completion & scaled Coin reward!
  useEffect(() => {
    if (!snap.winner || recordedRef.current) return;
    recordedRef.current = true;

    if (snap.winner === 'draw') {
      setEarnedStakeReward(mode === 'online' ? 0 : matchStake);
      window.setTimeout(() => sfx.draw(), 160);
      onMatchEnd?.(gameId, mode, 'draw');
    } else if (mode === 'local') {
      setEarnedStakeReward(snap.winner === 1 ? matchStake * 2 : 0);
      window.setTimeout(() => {
        if (gameId === 'chess' && (state as ChessState)?.check) sfx.checkmate();
        sfx.win();
      }, 160);
      onAwardCoins(WIN_COIN_REWARD);
      setEarnedReward(WIN_COIN_REWARD);
      onMatchEnd?.(gameId, mode, snap.winner === 1 ? 'p1' : 'p2');
    } else {
      const targetWinPlayer = gameId === 'ludo' && mode === 'ai' ? humanLudoPlayer : myPlayer;
      const won = snap.winner === targetWinPlayer;
      setEarnedStakeReward(won ? matchStake * 2 : 0);
      if (won) {
        window.setTimeout(() => {
          if (gameId === 'chess' && (state as ChessState)?.check) sfx.checkmate();
          sfx.win();
        }, 160);
        const reward = usesLevelSystem ? currentLevelInfo.rewardCoins : WIN_COIN_REWARD;
        onAwardCoins(reward);
        setEarnedReward(reward);
        if (usesLevelSystem) {
          onCompleteLevel?.(gameId, selectedLevel);
        }
      } else {
        window.setTimeout(() => sfx.lose(), 160);
        window.setTimeout(() => {
          sfx.taunt('ضحك طعرسة سودانية على الخسارة');
          triggerTauntBubble('ضحك طعرسة سودانية!', undefined, false);
        }, 850);
      }
      onMatchEnd?.(gameId, mode, won ? 'win' : 'loss');
    }

    onRoundCompleted?.();
  }, [
    snap.winner,
    matchStake,
    state,
    gameId,
    mode,
    myPlayer,
    humanLudoPlayer,
    usesLevelSystem,
    currentLevelInfo.rewardCoins,
    selectedLevel,
    onMatchEnd,
    onAwardCoins,
    onCompleteLevel,
    onRoundCompleted,
    triggerTauntBubble,
  ]);

  const commitState = useCallback(
    (next: unknown, soundType: 'move' | 'capture' | 'castle' | 'dice' | 'crown' = 'move') => {
      if (!next) return;
      if (soundType === 'capture') sfx.captureForGame(gameId);
      else if (soundType === 'castle') sfx.castle();
      else if (soundType === 'dice') sfx.dice();
      else if (soundType === 'crown') sfx.crown();
      else sfx.moveForGame(gameId);
      clearHint();

      if (isOnline) {
        const nextSnap = getSnapshot(next);
        onOnlineStatePush?.(
          next,
          nextSnap.turn === 2 ? 2 : 1,
          nextSnap.winner === 'draw' ? 'draw' : nextSnap.winner === 2 ? 2 : nextSnap.winner === 1 ? 1 : null,
        );
      } else {
        setHistory((prev) => [...prev, localState]);
        setLocalState(next);
      }
    },
    [gameId, isOnline, localState, onOnlineStatePush, clearHint],
  );

  const animateLudoTokenMove = useCallback(
    (baseState: LudoState, tokenIdx: number, pushHistory: boolean) => {
      const finalNext = applyLudoMove(baseState, tokenIdx);
      if (!finalNext) return;

      const player = baseState.turn;
      const curr = getLudoTokens(baseState.tokens, player)[tokenIdx];
      const die = baseState.die ?? 1;
      const steps: number[] =
        curr === -1 ? [0] : Array.from({ length: die }, (_, idx) => curr + idx + 1);

      if (ludoHopTimerRef.current) {
        window.clearTimeout(ludoHopTimerRef.current);
        ludoHopTimerRef.current = null;
      }

      clearHint();
      if (pushHistory && !isOnline) {
        setHistory((prev) => [...prev, baseState]);
      }

      const HOP_MS = 165;
      let stepIndex = 0;

      const runStep = () => {
        const targetProg = steps[stepIndex];
        const isFinalStep = stepIndex >= steps.length - 1;
        sfx.ludoHop(stepIndex / Math.max(steps.length - 1, 1));

        if (isFinalStep) {
          ludoHopTimerRef.current = null;
          if (finalNext.lastMove?.captured) sfx.capture();
          else if (getLudoTokens(finalNext.tokens, player)[tokenIdx] === 56) sfx.ludoHome();

          setLudoHopState(null);
          if (isOnline) {
            const nextSnap = getSnapshot(finalNext);
            onOnlineStatePush?.(
              finalNext,
              nextSnap.turn === 2 ? 2 : 1,
              nextSnap.winner === 'draw'
                ? 'draw'
                : nextSnap.winner === 2
                  ? 2
                  : nextSnap.winner === 1
                    ? 1
                    : null,
            );
          } else {
            setLocalState(finalNext);
          }
          return;
        }

        // Display each pawn hop after playing its short pop.
        const updatedPlayerTokens = [...getLudoTokens(baseState.tokens, player)];
        updatedPlayerTokens[tokenIdx] = targetProg;
        const nextTokens = {
          ...baseState.tokens,
          ...(player === 1
            ? { p1: updatedPlayerTokens }
            : player === 2
              ? { p2: updatedPlayerTokens }
              : player === 3
                ? { p3: updatedPlayerTokens }
                : { p4: updatedPlayerTokens }),
        };

        setLudoHopState({
          ...baseState,
          tokens: nextTokens,
          lastMove: { player, tokenIdx, captured: false },
        });

        stepIndex++;
        ludoHopTimerRef.current = window.setTimeout(runStep, HOP_MS);
      };

      runStep();
    },
    [clearHint, isOnline, onOnlineStatePush],
  );

  const boardDisabled = useMemo(() => {
    if (ludoHopState) return true;
    if (snap.winner) return true;
    if (isOnline) {
      if (onlineRoom!.status !== 'playing') return true;
      return snap.turn !== onlineRoom!.myPlayer;
    }
    if (mode === 'ai') {
      const humanTurnTarget = gameId === 'ludo' ? humanLudoPlayer : 1;
      return snap.turn !== humanTurnTarget || aiThinking;
    }
    return false;
  }, [ludoHopState, snap.winner, snap.turn, isOnline, onlineRoom, mode, gameId, humanLudoPlayer, aiThinking]);

  // AI turn runner for offline games with 1-second delay & 12-level Seega/Chess engine
  useEffect(() => {
    const humanTurnTarget = gameId === 'ludo' ? humanLudoPlayerLocal : 1;
    if (mode !== 'ai' || isOnline || snap.winner || snap.turn === humanTurnTarget || ludoHopState) {
      setAiThinking(false);
      return;
    }

    setAiThinking(true);
    const delay = 1000; // Deliberate 1-second AI thinking pause
    const timer = window.setTimeout(() => {
      let next: unknown = null;
      let isCapture = false;
      let isCastle = false;
      let isCrown = false;

      if (gameId === 'seega') {
        const st = localState as SeegaState;
        const m = pickSeegaLevelMove(st, selectedLevel);
        if (m) {
          const applied = applySeegaMove(st, m);
          if (applied) {
            isCapture = (applied.lastMove?.captured.length ?? 0) > 0;
            next = applied;
          }
        }
      } else if (gameId === 'safarjat') {
        const st = localState as SafarjatState;
        const m = pickSafarjatLevelMove(st, selectedLevel);
        if (m) next = applySafarjatMove(st, m);
      } else if (gameId === 'kalb_tafar') {
        const st = localState as KalbTafarState;
        const m = pickKalbLevelMove(st, selectedLevel);
        if (m) {
          isCapture = Boolean(m.captured);
          next = applyKalbMove(st, m);
        }
      } else if (gameId === 'chess') {
        const st = localState as ChessState;
        const m = pickChessLevelMove(st, selectedLevel);
        if (m) {
          isCapture = Boolean(m.capture);
          isCastle = Boolean(m.castle);
          next = applyChessMove(st, m);
        }
      } else if (gameId === 'dama') {
        const st = localState as CheckersState;
        const m = pickCheckersLevelMove(st, selectedLevel);
        if (m) {
          isCapture = Boolean(m.captured);
          const nextCheckers = applyCheckersMove(st, m);
          isCrown = Boolean(
            nextCheckers && st.board[m.from[0]][m.from[1]] < 3 &&
            (nextCheckers.board[m.to[0]][m.to[1]] === 3 || nextCheckers.board[m.to[0]][m.to[1]] === 4),
          );
          next = nextCheckers;
        }
      } else if (gameId === 'ludo') {
        const st = localState as LudoState;
        if (!st.rolled) {
          const rolled = rollLudoDie(st);
          sfx.dice();
          if (getLudoValidTokens(rolled).length === 0) {
            showToast(
              rolled.forfeitTurn
                ? `${LUDO_PLAYER_META[rolled.turn].name}: ثلاث ستات متتالية، يفوت الدور`
                : `${LUDO_PLAYER_META[rolled.turn].name}: النرد ${rolled.die} · لا توجد حركة`,
            );
            setLudoHopState(rolled);
            ludoHopTimerRef.current = window.setTimeout(() => {
              ludoHopTimerRef.current = null;
              setLudoHopState(null);
              setLocalState(passLudoTurn(rolled));
            }, 680);
          } else {
            setLocalState(rolled);
          }
          setAiThinking(false);
          return;
        } else {
          const tk = pickLudoLevelToken(st, selectedLevel);
          if (tk !== null) {
            animateLudoTokenMove(st, tk, false);
            setAiThinking(false);
            return;
          } else {
            next = passLudoTurn(st);
          }
        }
      } else if (gameId === 'connect4') {
        const st = localState as Connect4State;
        const c = pickConnect4LevelCol(st, selectedLevel);
        if (c !== null) next = applyConnect4Move(st, c);
      } else if (gameId === 'backgammon') {
        const st = localState as BackgammonState;
        if (!st.rolledThisTurn) {
          const rolled = rollBackgammonDice(st);
          if (getBackgammonValidMoves(rolled).length === 0) {
            next = passBackgammonTurn(rolled);
          } else {
            sfx.dice();
            setLocalState(rolled);
            setAiThinking(false);
            return;
          }
        } else {
          const moves = getBackgammonValidMoves(st);
          const randomChance = [0.82,0.68,0.55,0.43,0.34,0.27,0.20,0.14,0.09,0.05,0.02,0][Math.max(0, Math.min(11, selectedLevel - 1))];
          const move = Math.random() < randomChance
            ? moves[Math.floor(Math.random() * moves.length)] ?? null
            : getBackgammonBestMove(st);
          if (move) next = applyBackgammonMove(st, move);
        }
      } else if (gameId === 'hareeg') {
        const st = localState as HareegState;
        const lvChance = [0.82,0.68,0.55,0.43,0.34,0.27,0.20,0.14,0.09,0.05,0.02,0][Math.max(0, Math.min(11, selectedLevel - 1))];
        const validCards = getValidHareegCards(st);
        const randomCard = validCards.length
          ? validCards[Math.floor(Math.random() * validCards.length)]
          : null;
        const best = Math.random() < lvChance && randomCard
          ? { card: randomCard }
          : getHareegBestMove(st);
        if (best) {
          const hareegNext = applyHareegMove(st, best.card.id);
          next = hareegNext;
          isCapture = Boolean(hareegNext?.lastCapturedCount);
        }
      }

      if (next) {
        if (isCapture) {
          sfx.captureForGame(gameId);
          if (isCrown) sfx.crown();
        }
        else if (isCastle) sfx.castle();
        else if (isCrown) sfx.crown();
        else sfx.moveForGame(gameId);
        setLocalState(next);
      }
      setAiThinking(false);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    mode,
    aiDifficulty,
    selectedLevel,
    isOnline,
    gameId,
    localState,
    snap.winner,
    snap.turn,
    ludoHopState,
    humanLudoPlayerLocal,
    animateLudoTokenMove,
    showToast,
  ]);

  const findHint = (): unknown => {
    let computed: unknown = null;
    if (gameId === 'seega') computed = getSeegaBestMove(state as SeegaState, { noise: 0.05, lookahead: true });
    else if (gameId === 'safarjat') computed = getSafarjatBestMove(state as SafarjatState);
    else if (gameId === 'kalb_tafar') computed = getKalbBestMove(state as KalbTafarState);
    else if (gameId === 'chess') computed = getChessBestMove(state as ChessState, { depth: 1, noise: 0 });
    else if (gameId === 'dama') computed = getCheckersBestMove(state as CheckersState);
    else if (gameId === 'ludo') {
      const ld = state as LudoState;
      if (!ld.rolled) {
        showToast('ارمِ النرد أولاً');
        return;
      }
      computed = getLudoBestToken(ld);
    } else if (gameId === 'connect4') {
      computed = getConnect4BestCol(state as Connect4State);
    } else if (gameId === 'backgammon') {
      const bg = state as BackgammonState;
      if (!bg.rolledThisTurn) {
        showToast('ارمِ النرد أولاً');
        return;
      }
      computed = getBackgammonBestMove(bg);
    } else if (gameId === 'hareeg') {
      computed = getHareegBestMove(state as HareegState)?.card.id ?? null;
    }

    return computed;
  };

  const revealHint = (consumeHint: boolean) => {
    if (snap.winner || boardDisabled) return;
    const computed = findHint();
    if (computed === null || computed === undefined) return;
    if (consumeHint && !onConsumeHint()) {
      setOutOfHintsOpen(true);
      return;
    }
    sfx.hint();
    setHint(computed);
    showToast('أفضل حركة مظلّلة لثانيتين');
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHint(null);
      hintTimerRef.current = null;
    }, 2000);
  };

  // 2-second Hint highlighting the best available move
  const handleHint = () => {
    if (snap.winner || boardDisabled) return;
    if (hints <= 0) {
      sfx.tap();
      setOutOfHintsOpen(true);
      return;
    }
    revealHint(true);
  };

  const handleSendManualTaunt = (phrase: string) => {
    setTauntMenuOpen(false);
    if (isOnline) {
      onOnlineTaunt?.(phrase);
    } else {
      triggerTauntBubble(phrase, getPlayerName(snap.turn), true);
    }
  };

  const stopMicRecording = useCallback(() => {
    if (micAutoStopRef.current) {
      window.clearTimeout(micAutoStopRef.current);
      micAutoStopRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecordingMic(false);
  }, []);

  const handleToggleMic = async () => {
    if (!isOnline) return;
    if (isRecordingMic) {
      stopMicRecording();
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      showToast('المايكروفون غير مدعوم على هذا المتصفح');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        if (chunks.length === 0) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 240_000) {
          showToast('الرسالة الصوتية طويلة جداً');
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (dataUrl && onOnlineVoice?.(dataUrl)) {
            showToast('تم إرسال الصوت!');
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecordingMic(true);
      sfx.tap();
      showToast('جاري التسجيل... اضغط مرة أخرى للإرسال');
      micAutoStopRef.current = window.setTimeout(() => {
        stopMicRecording();
      }, 6000);
    } catch {
      showToast('يرجى السماح بصلاحية المايكروفون');
      setIsRecordingMic(false);
    }
  };

  const undoMove = () => {
    sfx.undo();
    clearHint();
    setAiThinking(false);
    setEarnedReward(0);
    setEarnedStakeReward(0);
    setDoubledThisRound(false);
    recordedRef.current = false;

    if (mode === 'ai') {
      const humanTurnTarget = gameId === 'ludo' ? humanLudoPlayerLocal : 1;
      let idx = history.length - 1;
      while (idx > 0 && getSnapshot(history[idx]).turn !== humanTurnTarget) {
        idx--;
      }
      setLocalState(history[idx]);
      setHistory(history.slice(0, idx));
    } else {
      const prev = history[history.length - 1];
      setLocalState(prev);
      setHistory(history.slice(0, -1));
    }
  };

  const handleUndo = () => {
    if (ludoHopState) return;
    if (isOnline) {
      showToast('التراجع غير متاح أونلاين');
      return;
    }
    if (history.length === 0) {
      showToast('لا توجد حركة للتراجع');
      return;
    }
    onRequestRewardedAd(() => undoMove(), 0);
  };

  const handleRestart = () => {
    sfx.tap();
    clearLudoHop();
    clearHint();
    setEarnedReward(0);
    setEarnedStakeReward(0);
    setDoubledThisRound(false);
    recordedRef.current = false;
    setTimeLeft(TURN_TIMER_SECONDS);
    lastAutoTauntRef.current = null;
    if (isOnline) {
      onOnlineRestart?.();
      showToast('تمت إعادة المباراة');
    } else {
      setLocalState(createInitialGameState(gameId, ludoPlayerCount, ludoPlayerColor));
      setHistory([]);
      setAiThinking(false);
    }
  };

  const handleJumpNextLevel = () => {
    const nextLv = Math.min(12, selectedLevel + 1);
    onSelectLevel?.(gameId, nextLv);
    sfx.tap();
    clearLudoHop();
    clearHint();
    setEarnedReward(0);
    setEarnedStakeReward(0);
    setDoubledThisRound(false);
    recordedRef.current = false;
    setLocalState(createInitialGameState(gameId));
    setHistory([]);
    setAiThinking(false);
  };

  const turnText = useMemo(() => {
    if (snap.winner === 'draw') return 'تعادل';
    if (snap.winner) {
      if (gameId === 'ludo') {
        const ludoWinner = snap.winner as LudoPlayerNum;
        if (isOnline) return ludoWinner === myPlayer ? 'فزت بالمباراة!' : 'فاز خصمك';
        if (mode === 'ai') {
          return ludoWinner === humanLudoPlayer
            ? 'فزت بالمباراة!'
            : `فاز ${LUDO_PLAYER_META[ludoWinner].name} (الكمبيوتر)`;
        }
        return `فاز ${getPlayerName(ludoWinner)}!`;
      }
      if (gameId === 'safarjat') {
        if (isOnline) return snap.winner === myPlayer ? 'صفرجت! فزت!' : 'فاز خصمك!';
        if (mode === 'ai') return snap.winner === 1 ? 'صفرجت! فزت!' : 'صفرجت! فاز الجهاز';
        return snap.winner === 1 ? `صفرجت! فاز ${getPlayerName(1)}` : `صفرجت! فاز ${getPlayerName(2)}`;
      }
      if (isOnline) return snap.winner === myPlayer ? 'فزت بالمباراة!' : 'فاز خصمك';
      if (mode === 'ai') return snap.winner === 1 ? 'فزت بالمباراة!' : 'فاز الجهاز';
      return snap.winner === 1 ? `فاز ${getPlayerName(1)}` : `فاز ${getPlayerName(2)}`;
    }
    if (isOnline) {
      if (onlineRoom?.status === 'waiting') return 'انتظار صديقك...';
      return snap.turn === myPlayer ? 'دورك الآن' : 'دور الخصم';
    }
    if (gameId === 'ludo') {
      const ludoTurn = snap.turn as LudoPlayerNum;
      if (mode === 'ai') {
        return ludoTurn === humanLudoPlayer
          ? 'دورك'
          : `دور ${LUDO_PLAYER_META[ludoTurn].name} (كمبيوتر)`;
      }
      return `دور ${getPlayerName(ludoTurn)}`;
    }
    if (mode === 'ai') return snap.turn === 1 ? 'دورك' : 'تفكير الجهاز...';
    return `دور ${getPlayerName(snap.turn)}`;
  }, [snap.winner, snap.turn, isOnline, onlineRoom, myPlayer, humanLudoPlayer, mode, meta, gameId, playerNames]);

  const scoreText = useMemo(() => {
    if (gameId === 'seega') {
      const s = state as SeegaState;
      return `${s.counts.p1} - ${s.counts.p2}`;
    }
    if (gameId === 'kalb_tafar') {
      const s = state as KalbTafarState;
      return `${s.counts.p1} - ${s.counts.p2}`;
    }
    if (gameId === 'dama') {
      const s = state as CheckersState;
      return `${s.counts.p1} - ${s.counts.p2}`;
    }
    if (gameId === 'chess') {
      const s = state as ChessState;
      return s.check && !s.winner ? 'كش ملك!' : `${s.capturedByP1.length} - ${s.capturedByP2.length}`;
    }
    if (gameId === 'ludo') {
      const s = state as LudoState;
      const active = getLudoActivePlayers(s);
      if (active.length === 2) {
        const [a, b] = active;
        return `${getLudoTokens(s.tokens, a).filter((v) => v === 56).length} - ${getLudoTokens(s.tokens, b).filter((v) => v === 56).length}`;
      }
      return active
        .map(
          (pId) =>
            `${LUDO_PLAYER_META[pId].name} ${getLudoTokens(s.tokens, pId).filter((v) => v === 56).length}`,
        )
        .join(' · ');
    }
    if (gameId === 'backgammon') {
      const s = state as BackgammonState;
      return `${s.off.p1} - ${s.off.p2}`;
    }
    if (gameId === 'hareeg') {
      const s = state as HareegState;
      return `${getHareegScore(s, 1)} - ${getHareegScore(s, 2)}`;
    }
    return null;
  }, [gameId, state]);

  const diffLabel = usesLevelSystem
    ? `م${currentLevelInfo.level}: ${currentLevelInfo.title}`
    : AI_DIFFICULTIES.find((d) => d.id === aiDifficulty)?.label ?? 'متوسط';

  const handleLudoRoll = () => {
    if (boardDisabled) return;
    const ld = state as LudoState;
    if (ld.rolled) return;
    sfx.dice();
    const rolled = rollLudoDie(ld);
    if (getLudoValidTokens(rolled).length === 0) {
      showToast(
        rolled.forfeitTurn
          ? 'ثلاث ستات متتالية؛ يفوت دورك'
          : `النرد ${rolled.die} · لا توجد حركة متاحة، ينتقل الدور`,
      );
      setLudoHopState(rolled);
      ludoHopTimerRef.current = window.setTimeout(() => {
        ludoHopTimerRef.current = null;
        setLudoHopState(null);
        const passed = passLudoTurn(rolled);
        if (isOnline) onOnlineStatePush?.(passed, passed.turn === 2 ? 2 : 1, null);
        else setLocalState(passed);
      }, 680);
      return;
    }
    if (isOnline) onOnlineStatePush?.(rolled, rolled.turn === 2 ? 2 : 1, null);
    else setLocalState(rolled);
  };

  const handleBackgammonRoll = () => {
    if (boardDisabled) return;
    const current = state as BackgammonState;
    if (current.rolledThisTurn) return;
    const rolled = rollBackgammonDice(current);
    if (getBackgammonValidMoves(rolled).length === 0) {
      showToast('لا توجد حركة ممكنة، ينتقل الدور');
      commitState(passBackgammonTurn(rolled), 'dice');
    } else {
      commitState(rolled, 'dice');
    }
  };

  const timerUrgent = timeLeft <= 10;
  const timerWarn = timeLeft > 10 && timeLeft <= 20;
  const winnerPlayerName =
    isOnline && onlineRoom
      ? myPlayer === 1
        ? onlineRoom.hostName
        : onlineRoom.guestName ?? meta.player2Label
      : mode === 'local' && snap.winner === 2
        ? playerNames[1]?.trim() || meta.player2Label
        : playerNames[0]?.trim() || meta.player1Label;
  const totalMatchCoins = earnedReward + earnedStakeReward;

  const shareVictoryCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const context = canvas.getContext('2d');
    if (!context) {
      showToast('تعذر إنشاء بطاقة الفوز على هذا الجهاز.');
      return;
    }

    const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, '#0B2B20');
    background.addColorStop(0.55, '#15563B');
    background.addColorStop(1, '#071F16');
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#D4AF37';
    context.lineWidth = 8;
    context.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);
    context.strokeStyle = 'rgba(255, 232, 156, 0.35)';
    context.lineWidth = 2;
    context.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);
    context.textAlign = 'center';
    context.direction = 'rtl';
    context.fillStyle = '#FFE89C';
    context.font = 'bold 46px Cairo, sans-serif';
    context.fillText('مجلس الألعاب', canvas.width / 2, 200);
    context.fillStyle = '#F5EFE0';
    context.font = 'bold 100px Cairo, sans-serif';
    context.fillText('انتصار جديد!', canvas.width / 2, 500, 930);
    context.fillStyle = '#FFE89C';
    context.font = 'bold 66px Cairo, sans-serif';
    context.fillText(winnerPlayerName || 'لاعب', canvas.width / 2, 670, 900);
    context.fillStyle = '#F5EFE0';
    context.font = 'bold 48px Cairo, sans-serif';
    context.fillText(GAMES_MAP[gameId].name, canvas.width / 2, 820, 900);
    context.fillStyle = '#D1FAE5';
    context.font = 'bold 42px Cairo, sans-serif';
    context.fillText(`النتيجة: ${scoreText ?? 'فوز'}`, canvas.width / 2, 920, 920);
    context.fillStyle = '#D9E7DF';
    context.font = '32px Cairo, sans-serif';
    context.fillText(window.location.href, canvas.width / 2, 1130, 900);
    context.fillStyle = '#D4AF37';
    context.font = 'bold 34px Cairo, sans-serif';
    context.fillText('تحدّاني في مجلس الألعاب', canvas.width / 2, 1210, 900);

    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error('The victory image could not be encoded.'));
        }, 'image/png');
      });
      const file = new File([blob], 'majlis-victory.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({
          files: [file],
          title: 'انتصاري في مجلس الألعاب',
          text: `فزت في ${GAMES_MAP[gameId].name}! ${window.location.href}`,
        });
        return;
      }

      const imageUrl = URL.createObjectURL(blob);
      const download = document.createElement('a');
      download.href = imageUrl;
      download.download = file.name;
      download.click();
      window.setTimeout(() => URL.revokeObjectURL(imageUrl), 60_000);
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`فزت في ${GAMES_MAP[gameId].name}! شاركني اللعب: ${window.location.href}`)}`,
        '_blank',
        'noopener,noreferrer',
      );
      showToast('حُفظت بطاقة الفوز؛ أرفقها بحالة واتساب لمشاركتها.');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.error('Unable to share victory card', error);
      showToast('تعذرت مشاركة بطاقة الفوز. حاول مرة أخرى.');
    }
  };

  return (
    <div
      className={`game-screen-root fixed inset-0 z-50 flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden select-none ${
        gameChromeVisible ? '' : 'game-screen-immersive'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 88% 58% at 50% 48%, #074C3E 0%, #032B24 44%, #021716 78%, #010D0E 100%)',
      }}
    >
      {gameChromeVisible && (
        <>
      <IsolatedIframeBanner />
      {/* Top Luxury Wooden Header Plank with Gleaming Gold Bottom Trim */}
      <header
        className="relative z-40 flex shrink-0 items-center justify-between gap-2 px-2 pb-1 sm:px-4"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(22, 8, 2, 0.72) 0%, rgba(120, 58, 16, 0.14) 45%, rgba(28, 10, 2, 0.62) 100%), ${WOOD_HEADER_SVG}`,
          backgroundSize: 'cover, 300px 120px',
          boxShadow: '0 8px 22px rgba(0, 0, 0, 0.72)',
        }}
      >
        {/* Gleaming thick metallic gold bottom trim bar */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px]"
          style={{
            background:
              'linear-gradient(90deg, #7A520D 0%, #D4AF37 16%, #FFF1A8 50%, #D4AF37 84%, #6E490B 100%)',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.65)',
          }}
        />

        {/* Right side (RTL start): Gold-framed Player Profile Avatar with animated speaking waves in Online mode */}
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            setSettingsOpen(true);
          }}
          aria-label="ملف اللاعب والإعدادات"
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full p-[3px] shadow-[0_6px_14px_rgba(0,0,0,0.68)] transition-transform active:scale-95 sm:h-11 sm:w-11"
          style={{
            background:
              isOnline && onlineVoice?.micEnabled && onlineVoice.isSpeaking
                ? 'linear-gradient(145deg, #A7F3D0 0%, #10B981 50%, #F5DC84 100%)'
                : 'linear-gradient(145deg, #FFF3B0 0%, #E0B23A 35%, #8E620F 72%, #FCE282 100%)',
          }}
        >
          {isOnline && onlineVoice?.micEnabled && onlineVoice.isSpeaking && (
            <>
              <span
                aria-hidden="true"
                className="voice-wave-ring pointer-events-none absolute -inset-1 rounded-full border-2 border-[#34D399]"
              />
              <span
                aria-hidden="true"
                className="voice-wave-ring-delayed pointer-events-none absolute -inset-1 rounded-full border-2 border-[#F5DC84]"
              />
            </>
          )}
          <span className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#1C2A6E] ring-1 ring-[#3F2408]">
            <PlayerProfileAvatar avatar={playerAvatar} />
          </span>
          {isOnline && onlineVoice && (
            <span
              aria-hidden="true"
              className={`absolute -bottom-0.5 -left-0.5 z-20 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#2B1505] shadow ${
                onlineVoice.micEnabled
                  ? 'bg-[#10B981] text-[#052E1C]'
                  : 'bg-[#7F1D1D] text-[#FEE2E2]'
              }`}
            >
              {onlineVoice.micEnabled ? (
                <Mic className="h-2.5 w-2.5" />
              ) : (
                <MicOff className="h-2.5 w-2.5" />
              )}
            </span>
          )}
        </button>

        {/* Expressive Sudanese Ta'rasa Speech Bubble anchored directly to Player Profile Avatar */}
        {tauntBubble && (
          <div
            key={tauntBubble.id}
            role="status"
            className="pointer-events-none absolute top-2 right-17 z-[70] flex items-center animate-pop-in sm:right-20"
          >
            <span
              className="h-0 w-0 border-y-[7px] border-l-[9px] border-y-transparent border-l-[#FFF3C4]"
              aria-hidden="true"
            />
            <div className="max-w-[min(62vw,260px)] rounded-2xl bg-gradient-to-b from-[#FFF8DC] to-[#F3CF62] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#1E1403] border-2 border-[#7C5910] shadow-[0_10px_28px_rgba(0,0,0,0.62)]">
              {tauntBubble.sender && (
                <span className="ml-1.5 text-[10.5px] font-bold text-[#6E4D08]">
                  {tauntBubble.sender}:
                </span>
              )}
              <span>{tauntBubble.text}</span>
            </div>
          </div>
        )}

        {/* Center: Level Title & Rank / Turn Status */}
        <button
          type="button"
          onClick={() => {
            if (usesLevelSystem) {
              sfx.tap();
              setLevelPickerOpen(true);
            }
          }}
          className={`flex min-w-0 flex-1 flex-col items-center justify-center text-center focus-visible:outline-none ${
            usesLevelSystem ? 'cursor-pointer active:opacity-80' : 'cursor-default'
          }`}
        >
          <h1
            className="truncate text-sm font-extrabold leading-tight sm:text-base"
            style={{
              color: '#F6D66E',
              textShadow: '0 2px 3px rgba(0, 0, 0, 0.85)',
            }}
          >
            {usesLevelSystem ? `المستوى ${currentLevelInfo.level}` : meta.name}
          </h1>
          <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1 text-[11px] font-bold text-[#F5EFE0] leading-tight">
            <span style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)' }}>
              {usesLevelSystem ? currentLevelInfo.title : turnText}
            </span>
            {scoreText && (
              <>
                <span className="text-[#F5DC84]/60">·</span>
                <span className="text-[#F5DC84] tabular-nums">{scoreText}</span>
              </>
            )}
          </div>
          {usesLevelSystem && !snap.winner && (
            <span className="mt-0.5 text-[9px] font-semibold text-[#D6C3A5]">
              {turnText}
            </span>
          )}
        </button>

        {/* Left side (RTL end): Red heraldic ribbon holding 3D golden Settings Gear */}
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            setSettingsOpen(true);
          }}
          aria-label="الإعدادات"
          title="الإعدادات"
          className="relative flex h-10 w-10 shrink-0 items-center justify-center transition-transform active:scale-95 sm:h-11 sm:w-11"
        >
          {/* Red shield/ribbon hanging from header top */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 inset-x-0 bottom-0"
            style={{
              background: 'linear-gradient(180deg, #6E0A0A 0%, #B91C1C 45%, #7F1D1D 100%)',
              clipPath: 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)',
              boxShadow: '0 6px 12px rgba(0, 0, 0, 0.55)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 inset-x-[2px] bottom-[3px]"
            style={{
              borderLeft: '1px solid rgba(252, 165, 165, 0.35)',
              borderRight: '1px solid rgba(252, 165, 165, 0.35)',
              clipPath: 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)',
            }}
          />
          <Settings
            className="relative z-10 h-5.5 w-5.5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]"
            style={{ color: '#FFB834' }}
            strokeWidth={2.4}
          />
        </button>
      </header>

      {/* Slim online room/voice/timer bar ONLY during live online rooms; offline boards stay 100% clean */}
      {isFriendMode && !isOnline && (
        <div className="relative z-30 flex shrink-0 justify-center border-b border-[#D4AF37]/20 bg-[#04231D]/95 py-1">
          <div
            aria-label={`الوقت المتبقي ${timeLeft} ثانية`}
            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-extrabold tabular-nums ${
              timerUrgent
                ? 'bg-[#6B1414] border-[#FCA5A5] text-[#FEE2E2] animate-pulse'
                : timerWarn
                  ? 'bg-[#5E410C] border-[#F5DC84] text-[#FFF0B3]'
                  : 'bg-[#0E3B2A] border-[#D4AF37]/40 text-[#F5DC84]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>دورك خلال {String(timeLeft).padStart(2, '0')} ثانية</span>
          </div>
        </div>
      )}
      {isOnline && onlineRoom && (
        <div className="relative z-30 flex shrink-0 flex-col bg-[#04231D]/95 border-b border-[#D4AF37]/20">
          <div className="flex items-center justify-between gap-2 px-3 py-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C9D6CE] min-w-0 truncate">
              <span className="text-[#E8CA68] tracking-wider shrink-0" dir="ltr">
                {onlineRoom.code}
              </span>
              <span className="text-[#D4AF37]/40 shrink-0">·</span>
              <span className="truncate">
                {onlineRoom.hostName} ضد {onlineRoom.guestName ?? '...'}
              </span>
              {onlineVoice?.isRemoteSpeaking && (
                <span
                  aria-label="الخصم يتحدث"
                  className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[#34D399] animate-ping"
                />
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onlineVoice && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onlineVoice.onToggleMic();
                  }}
                  aria-pressed={onlineVoice.micEnabled}
                  aria-label={onlineVoice.micEnabled ? 'كتم المايك' : 'تشغيل المايك'}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-extrabold transition-colors ${
                    onlineVoice.micEnabled
                      ? onlineVoice.isSpeaking
                        ? 'bg-[#10B981]/30 border-[#6EE7B7] text-[#D1FAE5]'
                        : 'bg-[#0E4833] border-[#34D399]/60 text-[#A7F3D0]'
                      : 'bg-[#3F1313] border-[#FCA5A5]/40 text-[#FEE2E2]'
                  }`}
                >
                  {onlineVoice.micEnabled ? (
                    <Mic className="h-3 w-3" />
                  ) : (
                    <MicOff className="h-3 w-3" />
                  )}
                  <span>{onlineVoice.micEnabled ? 'المايك مفتوح' : 'المايك مكتوم'}</span>
                </button>
              )}

              <div
                aria-label={`الوقت المتبقي ${timeLeft} ثانية`}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-extrabold tabular-nums transition-colors ${
                  timerUrgent
                    ? 'bg-[#6B1414] border-[#FCA5A5] text-[#FEE2E2] animate-pulse'
                    : timerWarn
                      ? 'bg-[#5E410C] border-[#F5DC84] text-[#FFF0B3]'
                      : 'bg-[#0E3B2A] border-[#D4AF37]/40 text-[#F5DC84]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{String(timeLeft).padStart(2, '0')}ث</span>
              </div>
            </div>
          </div>

          {(!onlineVoice?.isNetworkOnline || onlineVoice?.offlineAlert) && (
            <div className="flex items-center justify-between gap-2 border-t border-[#F59E0B]/30 bg-[#3B2107] px-3 py-1 text-[11px] font-bold text-[#FDE68A]">
              <span>
                {onlineVoice?.offlineAlert ||
                  'لا يوجد اتصال بالإنترنت حالياً — يرجى الاتصال بالشبكة للمحادثة الصوتية.'}
              </span>
              {onlineVoice?.offlineAlert && (
                <button
                  type="button"
                  onClick={onlineVoice.onClearOfflineAlert}
                  aria-label="إغلاق"
                  className="shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
        </>
      )}

      {/* Main game stage with clean clearance above bottom action toolbar and around back arrow */}
      <main
        className={`relative z-10 flex flex-1 min-h-0 w-full items-center justify-center ${
          gameChromeVisible
            ? gameId === 'chess'
              ? 'overflow-visible px-2 pt-7 pb-3 sm:px-6 sm:pt-9 sm:pb-4'
              : gameId === 'ludo'
                ? 'overflow-hidden px-[2vw] pt-11 pb-2 sm:px-4 sm:pt-12'
                : 'overflow-hidden px-2 py-2 sm:px-6 sm:py-3'
            : 'overflow-hidden px-1 py-1'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            setGameChromeVisible((visible) => !visible);
          }}
          aria-label={gameChromeVisible ? 'إخفاء الأشرطة' : 'إظهار الأشرطة'}
          aria-pressed={!gameChromeVisible}
          title={gameChromeVisible ? 'ملء الشاشة' : 'إظهار الأشرطة'}
          className="absolute top-2 left-2 z-40 flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/60 bg-[#071F16]/85 text-[#F5DC84] shadow-[0_3px_10px_rgba(0,0,0,0.6)] transition-transform active:scale-95"
        >
          {gameChromeVisible ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.tap();
            setRulesOpen(true);
          }}
          aria-label="قوانين اللعبة"
          title="قوانين اللعبة"
          className={`absolute top-2.5 z-40 flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/60 bg-[#071F16]/90 text-[#F5DC84] shadow-[0_3px_10px_rgba(0,0,0,0.6)] ${gameId === 'ludo' ? 'left-24' : 'left-12'}`}
        >
          <HelpCircle className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onBack();
          }}
          aria-label="العودة"
          title="العودة"
          className="absolute top-2.5 right-3 z-30 flex h-10 w-10 items-center justify-center transition-transform hover:scale-105 active:scale-95 sm:right-5 sm:h-11 sm:w-11"
        >
          <svg
            viewBox="0 0 40 40"
            className="h-full w-full drop-shadow-[0_4px_7px_rgba(0,0,0,0.75)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="backGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF0A6" />
                <stop offset="38%" stopColor="#E69E24" />
                <stop offset="72%" stopColor="#B86B10" />
                <stop offset="100%" stopColor="#7C4007" />
              </linearGradient>
            </defs>
            <path
              d="M 10 5 L 20 5 L 33 20 L 20 35 L 10 35 L 23 20 Z"
              fill="url(#backGoldGrad)"
              stroke="#5A2C05"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M 13 7.5 L 19 7.5 L 29.5 20 L 26.2 20 L 17.5 10 Z"
              fill="#FFF8CC"
              fillOpacity="0.65"
            />
          </svg>
        </button>

        {/* Compact Ta'rasa button for Ludo (all other 6 games show it in the bottom toolbar) */}
        {gameChromeVisible && gameId === 'ludo' && (
          <button
            type="button"
            onClick={() => {
              if (!tauntMenuOpen) sfx.taunt();
              else sfx.tap();
              setTauntMenuOpen((o) => !o);
            }}
            aria-label="إرسال طعرسة"
            className={`absolute top-2.5 left-12 z-30 flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold shadow-[0_4px_12px_rgba(0,0,0,0.65)] transition-transform active:scale-95 sm:left-14 ${
              tauntMenuOpen
                ? 'border-[#FFF0A6] bg-[#D4AF37] text-[#1A1002]'
                : 'border-[#D4AF37]/60 bg-[#3B1E08]/95 text-[#FFE89C] hover:border-[#FFF0A6]'
            }`}
          >
            <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.3} />
            <span>طعرسة</span>
          </button>
        )}

        <div className="flex h-full w-full items-center justify-center">
          {gameId === 'seega' && (
            <SeegaBoard
              state={state as SeegaState}
              theme={theme}
              skin={activeSkin}
              isTilted={is3DView}
              disabled={boardDisabled}
              hint={hint as SeegaMove | null}
              onMove={(m) => {
                const next = applySeegaMove(state as SeegaState, m);
                if (next) {
                  commitState(next, (next.lastMove?.captured.length ?? 0) > 0 ? 'capture' : 'move');
                }
              }}
            />
          )}

          {gameId === 'safarjat' && (
            <SafarjatBoard
              state={state as SafarjatState}
              theme={theme}
              skin={activeSkin}
              isTilted={is3DView}
              disabled={boardDisabled}
              hint={hint as SafarjatMove | null}
              onMove={(m) => {
                const next = applySafarjatMove(state as SafarjatState, m);
                commitState(next, 'move');
              }}
            />
          )}

          {gameId === 'kalb_tafar' && (
            <KalbTafarBoard
              state={state as KalbTafarState}
              theme={theme}
              isTilted={is3DView}
              disabled={boardDisabled}
              hint={hint as KalbMove | null}
              onMove={(m) => {
                const next = applyKalbMove(state as KalbTafarState, m);
                commitState(next, m.captured ? 'capture' : 'move');
              }}
            />
          )}

          {gameId === 'chess' && (
            <ChessBoard
              state={state as ChessState}
              theme={theme}
              skin={activeSkin}
              isTilted={is3DView}
              disabled={boardDisabled}
              hint={hint as ChessMove | null}
              flipped={isOnline && onlineRoom?.myPlayer === 2}
              onMove={(m) => {
                const next = applyChessMove(state as ChessState, m);
                commitState(next, m.capture ? 'capture' : m.castle ? 'castle' : 'move');
              }}
            />
          )}

          {gameId === 'dama' && (
            <CheckersBoard
              state={state as CheckersState}
              theme={theme}
              isTilted={is3DView}
              disabled={boardDisabled}
              hint={hint as CheckersMove | null}
              flipped={isOnline && onlineRoom?.myPlayer === 2}
              onMove={(m) => {
                const current = state as CheckersState;
                const next = applyCheckersMove(current, m);
                const promoted = Boolean(
                  next && current.board[m.from[0]][m.from[1]] < 3 &&
                  (next.board[m.to[0]][m.to[1]] === 3 || next.board[m.to[0]][m.to[1]] === 4),
                );
                if (promoted && m.captured) sfx.capture();
                commitState(next, promoted ? 'crown' : m.captured ? 'capture' : 'move');
              }}
            />
          )}

          {gameId === 'ludo' && (
            <LudoBoard
              state={(ludoHopState ?? state) as LudoState}
              theme={theme}
              skin={activeSkin}
              isTilted={is3DView}
              disabled={boardDisabled}
              isAiMode={mode === 'ai' && !isOnline}
              hintTokenIdx={hint as number | null}
              onRoll={handleLudoRoll}
              onMove={(tk) => {
                animateLudoTokenMove(state as LudoState, tk, true);
              }}
              onRestart={handleRestart}
            />
          )}

          {gameId === 'connect4' && (
            <Connect4Board
              state={state as Connect4State}
              theme={theme}
              skin={activeSkin}
              isTilted={is3DView}
              disabled={boardDisabled}
              hintCol={hint as number | null}
              onMove={(col) => {
                const next = applyConnect4Move(state as Connect4State, col);
                commitState(next, 'move');
              }}
            />
          )}

          {gameId === 'backgammon' && (
            <BackgammonBoard
              state={state as BackgammonState}
              theme={theme}
              disabled={boardDisabled}
              hint={hint as BackgammonMove | null}
              onRoll={handleBackgammonRoll}
              onMove={(move) => {
                const next = applyBackgammonMove(state as BackgammonState, move);
                commitState(next, 'move');
              }}
            />
          )}

          {gameId === 'hareeg' && (
            <HareegBoard
              state={state as HareegState}
              disabled={boardDisabled}
              handPlayer={isOnline ? myPlayer : mode === 'ai' ? 1 : snap.turn === 2 ? 2 : 1}
              skin={activeSkin}
              onPlay={(card: HareegCard) => {
                const next = applyHareegMove(state as HareegState, card.id);
                commitState(next, next?.lastCapturedCount ? 'capture' : 'move');
              }}
              hintCardId={hint as number | null}
            />
          )}
        </div>

        {/* Incoming live voice playback indicator */}
        {voicePlayingFrom && !tauntBubble && (
          <div className="pointer-events-none absolute top-2 left-1/2 z-[60] -translate-x-1/2 flex items-center gap-2 rounded-xl bg-[#0F4934] border border-[#34D399] px-3.5 py-1.5 text-xs font-extrabold text-[#D1FAE5] shadow-lg animate-pop-in">
            <Mic className="h-4 w-4 animate-pulse text-[#6EE7B7]" />
            <span>{voicePlayingFrom} يتحدث...</span>
          </div>
        )}

        {/* General subtle toast */}
        {toast && !tauntBubble && !voicePlayingFrom && (
          <div className="pointer-events-none absolute top-2 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-[#0A2E20]/95 border border-[#D4AF37]/45 px-4 py-1.5 text-xs font-bold text-[#F5EFE0] shadow-lg animate-pop-in whitespace-nowrap">
            {toast}
          </div>
        )}

        {/* Manual Sudanese Taunt Picker Popover (10 Ordered Ta'rasat + Mute Toggle) */}
        {tauntMenuOpen && (
          <div
            className="absolute bottom-3 left-1/2 z-[60] -translate-x-1/2 w-[min(94vw,380px)] rounded-2xl bg-[#0D3828]/98 border-2 border-[#D4AF37]/55 p-3 shadow-2xl animate-pop-in"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-extrabold text-[#F5DC84]">
                اختر طعرسة سودانية
              </span>

              <div className="flex items-center gap-1.5">
                {onToggleTauntMute && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      onToggleTauntMute();
                    }}
                    aria-pressed={tauntMuted}
                    aria-label={tauntMuted ? 'فتح صوت الطعرسة' : 'قفل صوت الطعرسة'}
                    title={tauntMuted ? 'فتح صوت الطعرسة' : 'قفل صوت الطعرسة'}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-extrabold transition-colors ${
                      tauntMuted
                        ? 'bg-[#4A1C1C] border-[#F87171]/45 text-[#FEE2E2]'
                        : 'bg-[#124B36] border-[#6EE7B7]/45 text-[#D1FAE5]'
                    }`}
                  >
                    {tauntMuted ? (
                      <VolumeX className="h-3.5 w-3.5 text-[#FCA5A5]" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#6EE7B7]" />
                    )}
                    <span>{tauntMuted ? 'الصوت مكتوم' : 'الصوت شغال'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setTauntMenuOpen(false)}
                  aria-label="إغلاق"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#C5D3CB] hover:bg-[#16523B] hover:text-[#F5EFE0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid max-h-[44dvh] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
              {MANUAL_TAUNTS.map((phrase, idx) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => handleSendManualTaunt(phrase)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#08261B] border border-[#D4AF37]/28 px-2.5 py-2 text-right text-[11.5px] font-bold text-[#F5EFE0] hover:border-[#F5DC84] hover:bg-[#144B36] active:scale-[0.98] transition-all"
                >
                  <span className="shrink-0 text-[10px] font-extrabold text-[#D4AF37] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="leading-snug">{phrase}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Chunky 3D Glossy Wooden & Metallic Gold/Bronze Bottom Action Buttons (hidden on Ludo to maximize board) */}
      {gameChromeVisible && gameId !== 'ludo' && (
      <footer className="relative z-40 flex shrink-0 items-center justify-center px-3 pb-safe pt-1 pb-1.5">
        <div
          role="toolbar"
          aria-label="أدوات اللعبة"
          className="flex w-full max-w-[440px] items-start justify-around gap-1 sm:gap-2"
        >
          <ActionMedallionButton
            label="البدء من جديد"
            variant="gold"
            onClick={handleRestart}
            compact
          >
            <RestartGoldIcon />
          </ActionMedallionButton>

          <ActionMedallionButton
            label="الأشكال"
            variant="bronze"
            onClick={() => {
              sfx.tap();
              setPiecesOpen(true);
            }}
            compact
          >
            <BronzeRookIcon />
          </ActionMedallionButton>

          {!isOnline && (
            <ActionMedallionButton
              label="تراجع"
              variant={history.length > 0 ? 'gold' : 'bronze'}
              disabled={history.length === 0}
              onClick={handleUndo}
              compact
            >
              <UndoGoldIcon active={history.length > 0} />
            </ActionMedallionButton>
          )}

          <ActionMedallionButton
            label="طعرسة"
            variant={tauntMenuOpen ? 'gold' : 'bronze'}
            onClick={() => {
              if (!tauntMenuOpen) sfx.taunt();
              else sfx.tap();
              setTauntMenuOpen((o) => !o);
            }}
            compact
          >
            <MessageCircle
              className="h-7 w-7 drop-shadow-[0_2px_3px_rgba(0,0,0,0.8)]"
              style={{ color: tauntMenuOpen ? '#FFE27A' : '#B98732' }}
              strokeWidth={2.3}
            />
          </ActionMedallionButton>

          {isOnline && (
            <ActionMedallionButton
              label={
                onlineVoice
                  ? onlineVoice.micEnabled
                    ? 'كتم المايك'
                    : 'تشغيل المايك'
                  : isRecordingMic
                    ? 'إرسال'
                    : 'مايك'
              }
              variant={
                onlineVoice
                  ? onlineVoice.micEnabled
                    ? 'gold'
                    : 'bronze'
                  : isRecordingMic
                    ? 'urgent'
                    : 'bronze'
              }
              onClick={() => {
                if (onlineVoice) {
                  sfx.tap();
                  onlineVoice.onToggleMic();
                } else {
                  handleToggleMic();
                }
              }}
              compact
            >
              {(onlineVoice ? !onlineVoice.micEnabled : isRecordingMic) ? (
                <MicOff
                  className={`h-7 w-7 drop-shadow ${
                    onlineVoice ? 'text-[#FCA5A5]' : 'text-white'
                  }`}
                  strokeWidth={2.3}
                />
              ) : (
                <Mic
                  className={`h-7 w-7 drop-shadow ${
                    onlineVoice?.isSpeaking
                      ? 'text-[#6EE7B7] animate-pulse'
                      : 'text-[#D9A742]'
                  }`}
                  strokeWidth={2.3}
                />
              )}
            </ActionMedallionButton>
          )}

          <ActionMedallionButton
            label="تلميح"
            variant="gold"
            badge={hints}
            disabled={Boolean(snap.winner) || boardDisabled}
            onClick={handleHint}
            compact
          >
            <GlowingBulbIcon />
          </ActionMedallionButton>
        </div>
      </footer>
      )}

      <PiecesSheet
        open={piecesOpen}
        gameId={gameId}
        unlockedIds={unlockedSkinIds}
        equippedSkinId={activeSkin.id}
        is3DView={is3DView}
        onSelectSkin={onEquipSkin}
        onRequestSkinUnlockAd={onRequestSkinUnlockAd}
        onToggle3D={onToggle3D}
        onClose={() => setPiecesOpen(false)}
      />

      <RulesModal open={rulesOpen} gameId={gameId} onClose={() => setRulesOpen(false)} />

      {/* Quick Settings Dialog triggered by the top-left gold gear ribbon */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/68 backdrop-blur-[2px] p-4"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="الإعدادات"
            className="relative flex w-full max-w-xs flex-col gap-3 rounded-3xl border-2 border-[#D4AF37]/60 bg-gradient-to-b from-[#134232] to-[#082419] p-5 shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              aria-label="إغلاق"
              className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full text-[#C5D3CB] hover:bg-[#1A5640]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-1 flex flex-col items-center text-center">
              <h2 className="text-lg font-extrabold text-[#F6D66E]">الإعدادات</h2>
              <p className="text-xs font-semibold text-[#C9D6CE]">
                {meta.name} · {coins} كوينز
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onToggleMute();
                if (muted) sfx.tap();
              }}
              aria-pressed={!muted}
              className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
            >
              <span>الأصوات</span>
              {muted ? (
                <VolumeX className="h-5 w-5 text-[#FCA5A5]" />
              ) : (
                <Volume2 className="h-5 w-5 text-[#6EE7B7]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onToggleHaptics();
              }}
              aria-pressed={hapticsEnabled}
              className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
            >
              <span>الاهتزاز</span>
              <Vibrate className={`h-5 w-5 ${hapticsEnabled ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}`} />
            </button>

            {onToggleTauntMute && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onToggleTauntMute();
                }}
                aria-pressed={tauntMuted}
                className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
              >
                <span>أصوات الطعرسة</span>
                {tauntMuted ? (
                  <VolumeX className="h-5 w-5 text-[#FCA5A5]" />
                ) : (
                  <Volume2 className="h-5 w-5 text-[#6EE7B7]" />
                )}
              </button>
            )}

            {onRequestPrivacyChoices && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onRequestPrivacyChoices();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
              >
                <span>خيارات الخصوصية والإعلانات</span>
                <Settings className="h-5 w-5 text-[#F5DC84]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setSettingsOpen(false);
                setRulesOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
            >
              <span>دليل القوانين</span>
              <HelpCircle className="h-5 w-5 text-[#F5DC84]" />
            </button>

            {usesLevelSystem && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setSettingsOpen(false);
                  setLevelPickerOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
              >
                <span>المستوى ({currentLevelInfo.level}: {currentLevelInfo.title})</span>
                <Trophy className="h-5 w-5 text-[#F5DC84]" />
              </button>
            )}

            {!isOnline && onModeChange && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onModeChange(mode === 'ai' ? 'local' : 'ai');
                  setSettingsOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
              >
                <span>{mode === 'ai' ? 'التبديل إلى لاعبين' : 'التبديل ضد الجهاز'}</span>
                {mode === 'ai' ? (
                  <Users className="h-5 w-5 text-[#F5DC84]" />
                ) : (
                  <Cpu className="h-5 w-5 text-[#F5DC84]" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setSettingsOpen(false);
                setPiecesOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
            >
              <span>الأشكال والمظهر</span>
              <Palette className="h-5 w-5 text-[#F5DC84]" />
            </button>

            {gameId !== 'chess' && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onToggle3D(!is3DView);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B3123] px-4 py-3 text-sm font-bold text-[#F5EFE0] hover:border-[#F5DC84]/60"
              >
                <span>{is3DView ? 'العرض العمودي 2D' : 'العرض المائل 2.5D'}</span>
                <Box className="h-5 w-5 text-[#F5DC84]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setSettingsOpen(false);
                onBack();
              }}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F5DC84] to-[#C8941C] py-2.5 text-sm font-extrabold text-[#0A2E20]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة للرئيسية</span>
            </button>
          </div>
        </div>
      )}

      <LevelPickerModal
        open={levelPickerOpen}
        gameId={gameId}
        selectedLevel={selectedLevel}
        completedLevels={completedLevels}
        onSelect={(lv) => {
          onSelectLevel?.(gameId, lv);
          clearHint();
          setEarnedReward(0);
          setDoubledThisRound(false);
          recordedRef.current = false;
          setLocalState(createInitialGameState(gameId));
          setHistory([]);
          setAiThinking(false);
          showToast(`تم اختيار المستوى ${lv}`);
        }}
        onClose={() => setLevelPickerOpen(false)}
      />

      {/* Out of Hints modal with HilltopAds Rewarded Ad (+50 coins) & Coin Purchase */}
      {outOfHintsOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
          onClick={() => setOutOfHintsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="relative flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl bg-[#0D3627] border border-[#D4AF37]/45 p-6 text-center shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOutOfHintsOpen(false)}
              aria-label="إغلاق"
              className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full text-[#C5D3CB] hover:bg-[#164D38]"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[#F5DC84] border border-[#D4AF37]/35">
              <Lightbulb className="h-7 w-7" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#F5EFE0]">نفدت التلميحات!</h2>
              <p className="mt-1 text-xs font-medium text-[#C9D6CE] tabular-nums">
                رصيدك الحالي: {coins} كوينز
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (onBuyHints(3, 30)) {
                    sfx.coin();
                    setOutOfHintsOpen(false);
                    showToast('تم شراء 3 تلميحات!');
                  } else {
                    sfx.tap();
                    showToast('رصيدك أقل من 30 كوينز');
                  }
                }}
                className="w-full rounded-xl bg-[#16523B] py-2.5 text-sm font-extrabold text-[#F5DC84] border border-[#D4AF37]/40 hover:bg-[#1C6449] transition-colors"
              >
                شراء 3 تلميحات (30 كوينز)
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onRequestRewardedAd((amt) => {
                    onAwardCoins(amt);
                    showToast(`تمت إضافة +${amt} كوينز لرصيدك!`);
                  });
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F5DC84] via-[#D4AF37] to-[#B0861C] px-4 py-3 text-sm font-extrabold text-[#0A2E20] shadow-[0_8px_20px_rgba(212,175,55,0.28)] active:scale-[0.98] transition-transform"
              >
                <Gift className="h-4.5 w-4.5 shrink-0" />
                <span>شاهد إعلاناً (+{AD_COIN_REWARD} كوينز)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onRequestRewardedAd(() => {
                    setOutOfHintsOpen(false);
                    revealHint(false);
                  }, 0);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#6EE7B7]/40 bg-[#0D3828] px-4 py-3 text-sm font-extrabold text-[#D1FAE5] hover:bg-[#14523B]"
              >
                <Lightbulb className="h-4 w-4 shrink-0" />
                <span>شاهد إعلاناً للحصول على تلميح</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebratory Win / End-of-Match Screen with scaled Coins reward */}
      {snap.winner && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/62 backdrop-blur-[2px] p-4">
          <div className="relative overflow-hidden flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl bg-gradient-to-b from-[#134A35] to-[#0B2D20] border border-[#F5DC84]/60 p-6 text-center shadow-2xl animate-pop-in">
            {totalMatchCoins > 0 && (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden" aria-hidden="true">
                {CONFETTI_ITEMS.map((c, idx) => (
                  <span
                    key={idx}
                    className="absolute top-0 h-2.5 w-2 rounded-sm animate-confetti"
                    style={{ left: c.left, animationDelay: c.delay, backgroundColor: c.color }}
                  />
                ))}
              </div>
            )}

            <div className="relative z-10 flex h-18 w-18 items-center justify-center rounded-full bg-[#D4AF37]/25 text-[#FFF0B3] border-2 border-[#F5DC84]/60 shadow-[0_0_24px_rgba(212,175,55,0.35)]">
              <Trophy className="h-9 w-9" />
            </div>

            <div className="relative z-10">
              <h2 className="text-2xl font-extrabold text-[#F5EFE0]">{turnText}</h2>
              {scoreText && (
                <p className="mt-1 text-sm font-bold text-[#E8CA68] tabular-nums">
                  النتيجة: {scoreText}
                </p>
              )}
              {usesLevelSystem && (
                <p className="mt-0.5 text-xs font-bold text-[#B6C5BC]">
                  المستوى {currentLevelInfo.level}: {currentLevelInfo.title}
                </p>
              )}
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF37]/20 border border-[#F5DC84]/45 px-4 py-1.5 text-sm font-extrabold text-[#FFF0B3] tabular-nums">
                <Coins className="h-4.5 w-4.5 text-[#F5DC84]" />
                <span>الكوينز المكتسبة: +{totalMatchCoins}</span>
              </div>
            </div>

            <div className="relative z-10 flex w-full flex-col gap-2.5 pt-1">
              {earnedReward > 0 && !doubledThisRound && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onRequestRewardedAd((bonusCoins) => {
                      onAwardCoins(bonusCoins);
                      setDoubledThisRound(true);
                      setEarnedReward((prev) => prev + bonusCoins);
                      showToast(`تمت مضاعفة المكافأة (+${bonusCoins} كوينز)!`);
                    }, earnedReward);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#FFF0B3] via-[#D4AF37] to-[#B0861C] px-4 py-3 text-sm font-extrabold text-[#0A2E20] shadow-[0_8px_20px_rgba(212,175,55,0.35)] active:scale-[0.98] transition-transform"
                >
                  <Gift className="h-4.5 w-4.5 shrink-0" />
                  <span>مضاعفة العملات (+{earnedReward} كوينز)</span>
                </button>
              )}
              {((mode === 'local' && snap.winner !== 'draw') ||
                (mode !== 'local' && snap.winner === myPlayer)) && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    void shareVictoryCard();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] py-3 text-sm font-extrabold text-white border border-[#6EE7B7]/45 shadow-md hover:bg-[#25A25A] active:scale-[0.98] transition-all"
                >
                  <Share2 className="h-4 w-4 shrink-0" />
                  <span>شارك انتصارك</span>
                </button>
              )}
              {usesLevelSystem && snap.winner === 1 && selectedLevel < 12 && (
                <button
                  type="button"
                  onClick={handleJumpNextLevel}
                  className="w-full rounded-xl bg-gradient-to-b from-[#FFF0B3] to-[#D4AF37] py-3 text-sm font-extrabold text-[#0A2E20] hover:brightness-105 transition-all"
                >
                  المستوى التالي ({selectedLevel + 1}: {GAME_LEVELS_12[selectedLevel]?.title})
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className="w-full rounded-xl bg-[#D4AF37] py-3 text-sm font-extrabold text-[#0A2E20] hover:bg-[#E8CA68] transition-colors"
              >
                العب مرة أخرى
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  onBack();
                }}
                className="w-full rounded-xl bg-[#082419] py-3 text-sm font-bold text-[#F5EFE0] border border-[#D4AF37]/25 hover:border-[#D4AF37]/50 transition-colors"
              >
                العودة للرئيسية
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function ActionMedallionButton({
  label,
  variant,
  badge,
  disabled = false,
  compact = false,
  onClick,
  children,
}: {
  label: string;
  variant: 'gold' | 'bronze' | 'urgent';
  badge?: number;
  disabled?: boolean;
  compact?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const outerRingStyle =
    variant === 'gold'
      ? {
          background:
            'linear-gradient(150deg, #FFF5C0 0%, #E7B83C 28%, #8B5A0E 65%, #FCE38A 100%)',
          boxShadow:
            '0 10px 22px rgba(0, 0, 0, 0.72), 0 0 14px rgba(244, 198, 72, 0.28), inset 0 2px 2px rgba(255, 255, 255, 0.55)',
        }
      : variant === 'urgent'
        ? {
            background: 'linear-gradient(150deg, #FCA5A5 0%, #DC2626 55%, #7F1D1D 100%)',
            boxShadow: '0 10px 22px rgba(220, 38, 38, 0.5)',
          }
        : {
            background:
              'linear-gradient(150deg, #9C7D46 0%, #5B4320 45%, #2B1F0F 80%, #7F6331 100%)',
            boxShadow:
              '0 10px 22px rgba(0, 0, 0, 0.68), inset 0 1.5px 1.5px rgba(255, 232, 172, 0.25)',
          };

  const innerDiscStyle =
    variant === 'gold'
      ? {
          backgroundImage: `radial-gradient(circle at 38% 28%, rgba(255, 196, 68, 0.34) 0%, rgba(120, 56, 12, 0.45) 52%, rgba(30, 12, 3, 0.85) 100%), ${WOOD_MEDALLION_SVG}`,
          backgroundSize: 'cover, 120px 120px',
          boxShadow:
            'inset 0 4px 10px rgba(0, 0, 0, 0.7), inset 0 -2px 4px rgba(255, 214, 118, 0.25)',
        }
      : variant === 'urgent'
        ? {
            background: 'radial-gradient(circle at 35% 30%, #EF4444 0%, #991B1B 100%)',
          }
        : {
            backgroundImage: `radial-gradient(circle at 35% 28%, rgba(110, 82, 40, 0.28) 0%, rgba(36, 22, 10, 0.66) 60%, rgba(12, 7, 3, 0.88) 100%), ${WOOD_MEDALLION_SVG}`,
            backgroundSize: 'cover, 120px 120px',
            boxShadow: 'inset 0 4px 10px rgba(0, 0, 0, 0.78)',
          };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`group flex flex-col items-center ${
        compact ? 'gap-0.5' : 'gap-1.5'
      } focus-visible:outline-none transition-transform active:scale-95 ${
        disabled ? 'opacity-65 cursor-not-allowed active:scale-100' : ''
      }`}
    >
      <span
        className={`relative flex items-center justify-center rounded-full p-[3.5px] ${
          compact ? 'h-11 w-11 sm:h-[50px] sm:w-[50px]' : 'h-[62px] w-[62px] sm:h-[68px] sm:w-[68px]'
        }`}
        style={outerRingStyle}
      >
        <span
          className="flex h-full w-full items-center justify-center rounded-full"
          style={innerDiscStyle}
        >
          {children}
        </span>

        {typeof badge === 'number' && (
          <span
            className="absolute -top-0.5 -left-0.5 flex h-6 min-w-6 items-center justify-center rounded-full border-[1.5px] border-[#FFD1D1] bg-gradient-to-b from-[#EF4444] to-[#B91C1C] px-1 text-[11px] font-extrabold text-white shadow-[0_3px_6px_rgba(0,0,0,0.65)] tabular-nums"
          >
            {badge}
          </span>
        )}
      </span>
      <span
        className={`font-bold leading-none whitespace-nowrap ${
          compact ? 'text-[9px] sm:text-[10px]' : 'text-[11px] sm:text-[12px]'
        }`}
        style={{
          color: variant === 'gold' ? '#F5EFE0' : '#C9C0AD',
          textShadow: '0 2px 3px rgba(0, 0, 0, 0.85)',
        }}
      >
        {label}
      </span>
    </button>
  );
}

/** 100% offline 3D embedded SVG avatar emblem inside top-right gold frame */
function PlayerProfileAvatar({ avatar }: { avatar: PlayerAvatar }) {
  return <span className="text-[22px] leading-none" aria-hidden="true">{avatar}</span>;
}

/** Chunky 3D glowing golden lightbulb for Hint medallion */
function GlowingBulbIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 drop-shadow-[0_0_8px_rgba(255,220,90,0.85)]" aria-hidden="true">
      <defs>
        <radialGradient id="bulbGlow" cx="45%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="42%" stopColor="#FFF08A" />
          <stop offset="82%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#C46A0B" />
        </radialGradient>
      </defs>
      {/* Subtle rays */}
      <g stroke="#FFE578" strokeWidth="2.4" strokeLinecap="round">
        <line x1="24" y1="3.5" x2="24" y2="7.5" />
        <line x1="10" y1="9" x2="12.8" y2="11.8" />
        <line x1="38" y1="9" x2="35.2" y2="11.8" />
        <line x1="5" y1="21" x2="9" y2="21" />
        <line x1="43" y1="21" x2="39" y2="21" />
      </g>
      <path
        d="M 24 10 C 16.5 10, 11.5 15.2, 11.5 22 C 11.5 26.8, 14.5 29.8, 16.8 32.8 C 17.6 34, 18 35.5, 18 36.8 L 30 36.8 C 30 35.5, 30.4 34, 31.2 32.8 C 33.5 29.8, 36.5 26.8, 36.5 22 C 36.5 15.2, 31.5 10, 24 10 Z"
        fill="url(#bulbGlow)"
        stroke="#6B3A06"
        strokeWidth="1.6"
      />
      <ellipse cx="19.5" cy="18" rx="3.2" ry="5" transform="rotate(-22 19.5 18)" fill="#FFFFFF" fillOpacity="0.82" />
      <rect x="18.2" y="37" width="11.6" height="3.2" rx="1.4" fill="#D4AF37" stroke="#5A3306" strokeWidth="1" />
      <rect x="19.8" y="40.5" width="8.4" height="3.2" rx="1.4" fill="#A47119" stroke="#4D2A04" strokeWidth="1" />
    </svg>
  );
}

/** 3D golden circular restart arrow */
function RestartGoldIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-8.5 w-8.5 drop-shadow-[0_3px_4px_rgba(0,0,0,0.75)]" aria-hidden="true">
      <defs>
        <linearGradient id="rstGold" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#FFF6B8" />
          <stop offset="42%" stopColor="#E6B232" />
          <stop offset="100%" stopColor="#945C0A" />
        </linearGradient>
      </defs>
      <path
        d="M 24 10 A 14 14 0 1 1 11.4 18.2"
        fill="none"
        stroke="#4A2704"
        strokeWidth="6.4"
        strokeLinecap="round"
      />
      <path
        d="M 24 10 A 14 14 0 1 1 11.4 18.2"
        fill="none"
        stroke="url(#rstGold)"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M 10 9 L 11 22 L 23.5 19.5 Z"
        fill="url(#rstGold)"
        stroke="#4A2704"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 3D carved bronze Rook silhouette for Pieces medallion */
function BronzeRookIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-8.5 w-8.5 drop-shadow-[0_3px_4px_rgba(0,0,0,0.75)]" aria-hidden="true">
      <defs>
        <linearGradient id="brkGrad" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#DFB154" />
          <stop offset="45%" stopColor="#A57226" />
          <stop offset="100%" stopColor="#5C3B10" />
        </linearGradient>
      </defs>
      <path
        d="M 13 10 L 18 10 L 18 15 L 21.5 15 L 21.5 10 L 26.5 10 L 26.5 15 L 30 15 L 30 10 L 35 10 L 35 19 L 30.5 22 L 32 34 L 36.5 37.5 L 36.5 41 L 11.5 41 L 11.5 37.5 L 16 34 L 17.5 22 L 13 19 Z"
        fill="url(#brkGrad)"
        stroke="#362107"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="14" y="38.2" width="20" height="1.4" rx="0.7" fill="#F2D282" fillOpacity="0.45" />
    </svg>
  );
}

/** 3D beveled curved Undo arrow */
function UndoGoldIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className="h-8.5 w-8.5 drop-shadow-[0_3px_4px_rgba(0,0,0,0.75)]" aria-hidden="true">
      <defs>
        <linearGradient id={active ? 'undoActive' : 'undoMuted'} x1="0%" y1="0%" x2="100%" y2="100%">
          {active ? (
            <>
              <stop offset="0%" stopColor="#FFF2AE" />
              <stop offset="45%" stopColor="#DFA52A" />
              <stop offset="100%" stopColor="#8E590C" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#B8914B" />
              <stop offset="55%" stopColor="#7C5B25" />
              <stop offset="100%" stopColor="#463110" />
            </>
          )}
        </linearGradient>
      </defs>
      <path
        d="M 10 21 L 23 11.5 L 23 17.5 C 33 17.5, 38.5 23.5, 38 35.5 C 33.5 28.5, 29 25.8, 23 25.8 L 23 31.5 Z"
        fill={`url(#${active ? 'undoActive' : 'undoMuted'})`}
        stroke="#342006"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
