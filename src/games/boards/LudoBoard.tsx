import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import type { PieceTheme } from '../../types/games';
import type { GameSkin } from '../../data/skins';
import {
  getLudoActivePlayers,
  getLudoTokens,
  getLudoValidTokens,
  getTokenCoord,
  LUDO_HOME_PATH,
  LUDO_PLAYER_META,
  LUDO_SAFE_TRACK_INDICES,
  LUDO_TRACK,
  type LudoPlayerNum,
  type LudoState,
} from '../ludo';
import { Board25DFrame } from '../../components/art/Board25DFrame';
import { LudoPawnArt } from '../../components/art/GamePieces25D';
import { DiceCube } from '../../components/art/DiceCube';

interface LudoBoardProps {
  state: LudoState;
  theme: PieceTheme;
  skin?: GameSkin;
  isTilted?: boolean;
  disabled: boolean;
  isAiMode?: boolean;
  hintTokenIdx: number | null;
  onRoll: () => void;
  onMove: (tokenIdx: number) => void;
  onRestart?: () => void;
}

function CornerPlayerDiceBox({
  player,
  finishedCount,
  isActiveTurn,
  isReadyToRoll,
  isRolledThisTurn,
  isAiControlled,
  dieValue,
  rollTrigger,
  alignSide,
  onRoll,
}: {
  player: LudoPlayerNum;
  finishedCount: number;
  isActiveTurn: boolean;
  isReadyToRoll: boolean;
  isRolledThisTurn: boolean;
  isAiControlled: boolean;
  dieValue: number;
  rollTrigger: number;
  alignSide: 'left' | 'right';
  onRoll: () => void;
}) {
  const meta = LUDO_PLAYER_META[player];
  const [shownFace, setShownFace] = useState<number>(dieValue);
  const [rolling, setRolling] = useState(false);
  const lastTriggerRef = useRef(rollTrigger);
  const intervalRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (rollTrigger === lastTriggerRef.current) {
      setShownFace(dieValue);
      return;
    }
    lastTriggerRef.current = rollTrigger;

    if (intervalRef.current) window.clearInterval(intervalRef.current);
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);

    setRolling(true);
    let step = 0;
    const flickerSequence = [2, 5, 3, 6, 4, 1];
    intervalRef.current = window.setInterval(() => {
      const next = flickerSequence[step % flickerSequence.length];
      step++;
      setShownFace(next === dieValue ? ((next % 6) + 1) : next);
    }, 62);

    settleTimerRef.current = window.setTimeout(() => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setShownFace(dieValue);
      setRolling(false);
    }, 450);
  }, [rollTrigger, dieValue]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  const canClick = isReadyToRoll && !isAiControlled;

  return (
    <div
      dir="rtl"
      className={`flex items-center gap-1.5 rounded-2xl border px-1.5 py-1 transition-all duration-200 sm:gap-2.5 sm:px-2.5 sm:py-1.5 ${
        alignSide === 'right' ? 'flex-row-reverse' : 'flex-row'
      } ${
        isReadyToRoll
          ? 'ludo-die-ready-glow opacity-100 border-[#FFF0A6]'
          : isActiveTurn && isRolledThisTurn
            ? 'opacity-100 border-[#E8CA68] shadow-[0_0_16px_rgba(232,202,104,0.45)]'
            : 'opacity-45 border-[#D4AF37]/20 grayscale-[0.18]'
      }`}
      style={{
        background: isActiveTurn
          ? 'linear-gradient(160deg, rgba(16, 68, 49, 0.96) 0%, rgba(7, 34, 24, 0.98) 100%)'
          : 'linear-gradient(160deg, rgba(10, 42, 30, 0.85) 0%, rgba(6, 26, 18, 0.9) 100%)',
      }}
    >
      {/* Crisp Upright Glossy Ivory Cube Die */}
      <button
        type="button"
        onClick={() => {
          if (canClick) onRoll();
        }}
        disabled={!canClick}
        aria-label={canClick ? `ارمِ نرد ${meta.name}` : `نرد ${meta.name}: ${dieValue}`}
        title={canClick ? 'المس النرد للرمي' : `${meta.name}: ${dieValue}`}
        className={`relative flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[11px] p-[3.5px] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF3B0] sm:h-[50px] sm:w-[50px] sm:rounded-[12px] ${
          canClick ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default'
        }`}
        style={{
          transform: rolling ? undefined : 'rotate(0deg)',
          background: 'linear-gradient(155deg, #FFFFFF 0%, #FAF4E4 56%, #E5D6B2 100%)',
          border: isActiveTurn ? '2px solid #D4AF37' : '1.5px solid #B5A06E',
          boxShadow: isActiveTurn
            ? '0 4px 0 #B39452, 0 7px 14px rgba(0, 0, 0, 0.54), inset 0 2px 3px rgba(255, 255, 255, 0.96), inset 0 -3px 5px rgba(162, 134, 72, 0.25)'
            : '0 3px 0 #8F7C51, 0 4px 8px rgba(0, 0, 0, 0.42), inset 0 1px 2px rgba(255, 255, 255, 0.85)',
        }}
      >
        <DiceCube value={shownFace} rolling={rolling} pipColor={meta.dotColor} />
      </button>
      <span
        aria-label={`نتيجة النرد: ${shownFace}`}
        aria-live={rolling ? 'off' : 'polite'}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FFE89C] bg-[#F5DC84] text-xl font-black leading-none tabular-nums text-[#1A1002] shadow-[0_2px_0_#A67E1C,0_3px_8px_rgba(0,0,0,0.5)] sm:h-9 sm:w-9 sm:text-2xl"
      >
        {shownFace}
      </span>

      {/* Player Meta Label beside the Die */}
      <div className="flex min-w-[46px] flex-col gap-0.5 text-right sm:min-w-[58px]">
        <div className="flex items-center gap-1">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/40"
            style={{ backgroundColor: meta.dotColor }}
          />
          <span
            className="text-[11px] sm:text-xs font-extrabold leading-tight whitespace-nowrap"
            style={{ color: meta.textColor }}
          >
            {meta.name}
          </span>
        </div>
        <span className="text-[10.5px] sm:text-[11px] font-bold leading-tight text-[#D2E0D8] tabular-nums whitespace-nowrap">
          {finishedCount}/4 {isAiControlled ? '· جهاز' : ''}
        </span>
        {isReadyToRoll && !isAiControlled && (
          <span className="text-[9.5px] sm:text-[10px] font-extrabold leading-tight text-[#FFE993] whitespace-nowrap">
            المس للرمي
          </span>
        )}
        {isActiveTurn && isRolledThisTurn && (
          <span className="text-[9.5px] sm:text-[10px] font-extrabold leading-tight text-[#F6DF87] whitespace-nowrap">
            اختر حجراً
          </span>
        )}
      </div>
    </div>
  );
}

interface HomeBaseConfig {
  outerGradient: string;
  rimColor: string;
  pedestalGradient: string;
  pedestalRing: string;
  player: LudoPlayerNum;
}

const HOME_BASES_BY_PLAYER: Record<LudoPlayerNum, HomeBaseConfig> = {
  3: {
    // Emerald Green (Player 3)
    outerGradient: 'linear-gradient(145deg, #1F7552 0%, #0E422D 100%)',
    rimColor: '#D4AF37',
    pedestalGradient: 'radial-gradient(circle at 38% 32%, #1D6E4C 0%, #0A2E1F 100%)',
    pedestalRing: '#88CFAF',
    player: 3,
  },
  2: {
    // Ruby Red (Player 2)
    outerGradient: 'linear-gradient(145deg, #A92D2D 0%, #611212 100%)',
    rimColor: '#F2C14E',
    pedestalGradient: 'radial-gradient(circle at 38% 32%, #9B2626 0%, #3E0B0B 100%)',
    pedestalRing: '#F4A2A2',
    player: 2,
  },
  1: {
    // Imperial Gold (Player 1)
    outerGradient: 'linear-gradient(145deg, #C79B2C 0%, #7B5811 100%)',
    rimColor: '#FFF0AC',
    pedestalGradient: 'radial-gradient(circle at 38% 32%, #A67E1C 0%, #483207 100%)',
    pedestalRing: '#FFE68C',
    player: 1,
  },
  4: {
    // Royal Sapphire (Player 4)
    outerGradient: 'linear-gradient(145deg, #275A93 0%, #112A49 100%)',
    rimColor: '#D4AF37',
    pedestalGradient: 'radial-gradient(circle at 38% 32%, #24568D 0%, #0C2038 100%)',
    pedestalRing: '#9CC4F0',
    player: 4,
  },
};

const CORNER_SLOTS_BY_HUMAN: Record<
  LudoPlayerNum,
  { tl: LudoPlayerNum; tr: LudoPlayerNum; bl: LudoPlayerNum; br: LudoPlayerNum; centerDeg: number }
> = {
  1: { tl: 3, tr: 2, bl: 1, br: 4, centerDeg: 0 },
  3: { tl: 2, tr: 4, bl: 3, br: 1, centerDeg: -90 },
  2: { tl: 4, tr: 1, bl: 2, br: 3, centerDeg: 180 },
  4: { tl: 1, tr: 3, bl: 4, br: 2, centerDeg: 90 },
};

function fromVisualCoord(
  vr: number,
  vc: number,
  humanPlayer: LudoPlayerNum,
): [number, number] {
  if (humanPlayer === 3) return [vc, 14 - vr];
  if (humanPlayer === 2) return [14 - vr, 14 - vc];
  if (humanPlayer === 4) return [14 - vc, vr];
  return [vr, vc];
}

export function LudoBoard({
  state,
  theme,
  skin,
  isTilted = true,
  disabled,
  isAiMode = false,
  hintTokenIdx,
  onRoll,
  onMove,
  onRestart,
}: LudoBoardProps) {
  const playerCount = state.playerCount ?? 2;
  const humanPlayer: LudoPlayerNum = state.humanPlayer ?? 1;
  const activePlayers = getLudoActivePlayers(state);
  const activeSet = new Set<LudoPlayerNum>(activePlayers);
  const validTokens = disabled || state.winner ? [] : getLudoValidTokens(state);
  const canAnyRoll = !state.rolled && !state.winner && !disabled;

  const finishedOf = (p: LudoPlayerNum) =>
    getLudoTokens(state.tokens, p).filter((v) => v === 56).length;

  const getPlayerDie = (p: LudoPlayerNum) => {
    const entry = state.playerDice?.[p];
    if (entry) return entry;
    if (state.turn === p && state.die !== null) {
      return { value: state.die, rollCount: state.rollCount ?? 0 };
    }
    return { value: 6, rollCount: 0 };
  };

  // Register ONLY on-board tokens (prog >= 0 && prog < 56); base tokens render directly in the 2×2 corner pedestals
  const cellTokens = new Map<
    string,
    { player: LudoPlayerNum; idx: number; selectable: boolean; hinted: boolean; isLast: boolean }[]
  >();
  for (const player of activePlayers) {
    const arr = getLudoTokens(state.tokens, player);
    arr.forEach((prog, idx) => {
      if (prog < 0 || prog === 56) return;
      const [r, c] = getTokenCoord(player, idx, prog);
      const key = `${r}-${c}`;
      const list = cellTokens.get(key) ?? [];
      list.push({
        player,
        idx,
        selectable: player === state.turn && validTokens.includes(idx),
        hinted: player === state.turn && hintTokenIdx === idx,
        isLast:
          state.lastMove?.player === player && state.lastMove?.tokenIdx === idx,
      });
      cellTokens.set(key, list);
    });
  }

  const trackIndexMap = new Map<string, number>();
  LUDO_TRACK.forEach(([r, c], i) => trackIndexMap.set(`${r}-${c}`, i));

  const home1Set = new Set(LUDO_HOME_PATH[1].slice(0, 5).map(([r, c]) => `${r}-${c}`));
  const home2Set = new Set(LUDO_HOME_PATH[2].slice(0, 5).map(([r, c]) => `${r}-${c}`));
  const home3Set = new Set(LUDO_HOME_PATH[3].slice(0, 5).map(([r, c]) => `${r}-${c}`));
  const home4Set = new Set(LUDO_HOME_PATH[4].slice(0, 5).map(([r, c]) => `${r}-${c}`));
  const finishPositions: Record<LudoPlayerNum, string> = {
    1: 'bottom-[7%] left-1/2 -translate-x-1/2',
    2: 'top-[7%] left-1/2 -translate-x-1/2',
    3: 'left-[5%] top-1/2 -translate-y-1/2',
    4: 'right-[5%] top-1/2 -translate-y-1/2',
  };

  const activeMeta = LUDO_PLAYER_META[state.turn];
  const centerBannerText = state.winner
    ? `فاز ${LUDO_PLAYER_META[state.winner].name}!`
    : state.rolled
      ? `دور ${activeMeta.name} · ${state.die}`
      : isAiMode && state.turn !== humanPlayer
        ? `دور ${activeMeta.name} (جهاز)`
        : `دور ${activeMeta.name} · المس النرد للرمي`;

  const renderCornerBox = (player: LudoPlayerNum, alignSide: 'left' | 'right') => {
    const isPlayerActive = activeSet.has(player);
    if (!isPlayerActive) return null;
    const dieInfo = getPlayerDie(player);
    const isTurn = !state.winner && state.turn === player;
    const isAiPlayer = isAiMode && player !== humanPlayer;
    return (
      <CornerPlayerDiceBox
        player={player}
        finishedCount={finishedOf(player)}
        isActiveTurn={isTurn}
        isReadyToRoll={isTurn && canAnyRoll}
        isRolledThisTurn={isTurn && state.rolled}
        isAiControlled={isAiPlayer}
        dieValue={dieInfo.value}
        rollTrigger={dieInfo.rollCount}
        alignSide={alignSide}
        onRoll={onRoll}
      />
    );
  };

  const cornerSlots = CORNER_SLOTS_BY_HUMAN[humanPlayer] ?? CORNER_SLOTS_BY_HUMAN[1];
  const rotatedHomeBases: { positionClass: string; base: HomeBaseConfig }[] = [
    { positionClass: 'top-0 left-0', base: HOME_BASES_BY_PLAYER[cornerSlots.tl] },
    { positionClass: 'top-0 right-0', base: HOME_BASES_BY_PLAYER[cornerSlots.tr] },
    { positionClass: 'bottom-0 left-0', base: HOME_BASES_BY_PLAYER[cornerSlots.bl] },
    { positionClass: 'bottom-0 right-0', base: HOME_BASES_BY_PLAYER[cornerSlots.br] },
  ];

  const hasTopLeft = activeSet.has(cornerSlots.tl);
  const hasTopRight = activeSet.has(cornerSlots.tr);
  const hasBotLeft = activeSet.has(cornerSlots.bl);
  const hasBotRight = activeSet.has(cornerSlots.br);

  const trackLight = skin?.squareLight ?? '#FFFBF0';
  const trackDark = skin?.squareDark ?? '#EFE2C2';
  const pawnFinish = skin?.finish ?? 'classic';

  return (
    <div className="flex w-full max-w-[min(96vw,var(--game-board-max-height),540px)] flex-col items-center justify-center gap-1.5 pb-1 sm:gap-2">
      {/* Top Corners Row (Clockwise opposite corners anchored cleanly above board) */}
      <div dir="ltr" className="flex w-full items-center justify-between gap-2 px-0.5">
        {hasTopLeft ? renderCornerBox(cornerSlots.tl, 'left') : <div className="shrink-0" />}

        {(!hasTopLeft || !hasTopRight || playerCount >= 3) && (
          <div
            dir="rtl"
            className={`${
              hasTopLeft && hasTopRight ? 'hidden sm:flex' : 'flex'
            } min-w-0 flex-1 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#0A2F21]/90 px-2.5 py-1.5 text-center shadow-md`}
          >
            <span className="truncate text-[11px] font-extrabold leading-snug text-[#F6DF87]">
              {centerBannerText}
            </span>
          </div>
        )}

        {hasTopRight ? renderCornerBox(cornerSlots.tr, 'right') : <div className="shrink-0" />}
      </div>

      {/* Maximized 96% Screen-Width 15x15 Ludo Table Board */}
      <div className="w-full">
        <Board25DFrame
          theme={theme}
          isTilted={isTilted}
          goldTrimOverride={skin?.boardBorder}
          innerClassName="p-1.5 sm:p-2"
        >
        <div
          dir="ltr"
          className={`relative grid w-full aspect-square grid-cols-15 grid-rows-15 rounded-[6px] ${
            isTilted ? 'piece-plane-3d' : ''
          }`}
          style={{ backgroundColor: theme.boardFrame }}
        >
          {/* Base 15x15 Track & Home Lanes rotated cleanly so chosen humanPlayer sits at Bottom-Left */}
          {Array.from({ length: 15 }, (_, vr) =>
            Array.from({ length: 15 }, (_, vc) => {
              const [r, c] = fromVisualCoord(vr, vc, humanPlayer);
              const key = `${r}-${c}`;
              const inBase =
                (r < 6 && c < 6) ||
                (r < 6 && c > 8) ||
                (r > 8 && c < 6) ||
                (r > 8 && c > 8);
              const inCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;

              if (inBase || inCenter) {
                return <div key={`${vr}-${vc}`} className="pointer-events-none" />;
              }

              const tIdx = trackIndexMap.get(key);
              const isSafe = tIdx !== undefined && LUDO_SAFE_TRACK_INDICES.has(tIdx);
              const isHome1 = activeSet.has(1) && home1Set.has(key);
              const isHome2 = activeSet.has(2) && home2Set.has(key);
              const isHome3 = activeSet.has(3) && home3Set.has(key);
              const isHome4 = activeSet.has(4) && home4Set.has(key);
              const isStart1 = activeSet.has(1) && tIdx === 39;
              const isStart2 = activeSet.has(2) && tIdx === 13;
              const isStart3 = activeSet.has(3) && tIdx === 0;
              const isStart4 = activeSet.has(4) && tIdx === 26;

              let bg = `linear-gradient(145deg, ${trackLight} 0%, ${trackDark} 100%)`;
              if (isHome1 || isStart1)
                bg = 'linear-gradient(145deg, #F7DE7E 0%, #C99C24 100%)';
              else if (isHome2 || isStart2)
                bg = 'linear-gradient(145deg, #E25454 0%, #A32424 100%)';
              else if (isHome3 || isStart3)
                bg = 'linear-gradient(145deg, #3BB983 0%, #166B47 100%)';
              else if (isHome4 || isStart4)
                bg = 'linear-gradient(145deg, #4D91D8 0%, #1A467A 100%)';
              else if (isSafe)
                bg = 'linear-gradient(145deg, #FFF5CC 0%, #EAD18A 100%)';

              const tokensHere = cellTokens.get(key) ?? [];
              const activeToken = tokensHere.find((t) => t.selectable);
              const hasLastToken = tokensHere.some((t) => t.isLast);
              const isDarkStart = isStart2 || isStart3 || isStart4;

              return (
                <div
                  key={key}
                  onClick={() => {
                    if (activeToken) onMove(activeToken.idx);
                  }}
                  className={`relative flex items-center justify-center ${
                    activeToken ? 'cursor-pointer z-20' : ''
                  } ${isTilted ? 'piece-plane-3d' : ''}`}
                  style={{
                    background: bg,
                    boxShadow: hasLastToken
                      ? 'inset 0 0 0 2px #FFE68C, 0 0 12px rgba(246, 211, 101, 0.85)'
                      : isSafe
                        ? 'inset 0 0 0 1px rgba(154,112,18,0.65), inset 0 1px 0 rgba(255,255,235,0.75)'
                        : 'inset 0 0 0 0.7px rgba(15,40,28,0.34), inset 0 1px 0 rgba(255,255,255,0.55)',
                  }}
                >
                  {/* Highlighted Safe Star Medallion */}
                  {isSafe && tokensHere.length === 0 && (
                    <span
                      aria-label="خانة أمان"
                      className="pointer-events-none flex h-[78%] w-[78%] items-center justify-center rounded-full"
                      style={{
                        background: isStart1
                          ? 'radial-gradient(circle, rgba(255,250,210,0.45) 0%, rgba(168,122,12,0.28) 100%)'
                          : isDarkStart
                            ? 'radial-gradient(circle, rgba(255,245,220,0.36) 0%, rgba(20,20,20,0.22) 100%)'
                            : 'radial-gradient(circle, rgba(255,244,184,0.85) 0%, rgba(212,175,55,0.25) 100%)',
                        border: isDarkStart
                          ? '1px solid rgba(255,240,200,0.78)'
                          : '1px solid rgba(176,128,20,0.72)',
                        boxShadow: '0 0 6px rgba(235,194,72,0.55)',
                      }}
                    >
                      <Star
                        className="h-[78%] w-[78%] drop-shadow-[0_1px_1.5px_rgba(48,30,4,0.6)]"
                        color={isDarkStart ? '#FFF3C4' : '#734E08'}
                        fill={isDarkStart ? '#FFE37A' : '#F2C138'}
                        strokeWidth={1.8}
                      />
                    </span>
                  )}

                  {/* Upright Glossy 3D Ludo Pawns on Track / Home Lane */}
                  {tokensHere.map((tk, i) => {
                    const offset = tokensHere.length > 1 ? (i - (tokensHere.length - 1) / 2) * 7 : 0;
                    return (
                      <div
                        key={`${tk.player}-${tk.idx}`}
                        className={`pointer-events-none absolute -top-[52%] left-1/2 flex h-[176%] w-[152%] items-end justify-center ${
                          tk.selectable ? 'z-30' : 'z-20'
                        } ${isTilted ? 'piece-plane-3d' : ''}`}
                        style={{
                          transform: `translate(calc(-50% + ${offset}px), 0)`,
                        }}
                      >
                        {tk.selectable && (
                          <span
                            aria-hidden="true"
                            className="ludo-pawn-pulse absolute bottom-[8%] h-[42%] w-[76%] rounded-full border-2 border-[#FFF3B0] bg-[#FFE066]/35"
                          />
                        )}
                        {isTilted && (
                          <span
                            className="piece-cast-shadow-tall bottom-[8%] left-[12%] h-[62%] w-[78%]"
                            aria-hidden="true"
                          />
                        )}
                        <div
                          className={`relative z-10 h-full w-full ${
                            isTilted
                              ? tk.selectable
                                ? 'piece-stand-3d piece-stand-3d-selected'
                                : 'piece-stand-3d'
                              : ''
                          }`}
                        >
                          <div className={`h-full w-full ${tk.isLast ? 'ludo-pawn-hop' : ''}`}>
                            <LudoPawnArt
                              isP1={tk.player === 1}
                              playerNum={tk.player}
                              theme={theme}
                              shape={skin?.ludoShape}
                              finish={pawnFinish}
                              highlight={tk.selectable || tk.isLast}
                              hinted={tk.hinted}
                              className="h-full w-full"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            }),
          )}

          {/* 4 Home Bases rotated cleanly so chosen player's home base sits at Bottom-Left */}
          {rotatedHomeBases.map(({ positionClass, base }) => {
            const isActiveBase = activeSet.has(base.player);
            const pTokens = isActiveBase ? getLudoTokens(state.tokens, base.player) : null;
            const isBaseTurn = isActiveBase && !state.winner && state.turn === base.player;

            return (
              <div
                key={base.player}
                className={`absolute ${positionClass} h-[40%] w-[40%] p-[3.2%] ${
                  isTilted ? 'piece-plane-3d' : ''
                }`}
                style={{
                  background: base.outerGradient,
                  boxShadow: isBaseTurn
                    ? 'inset 0 0 0 2.5px #FFF0A6, inset 0 2px 6px rgba(255,255,255,0.28), 0 0 14px rgba(255,230,130,0.48)'
                    : 'inset 0 2px 6px rgba(255,255,255,0.22), inset 0 -3px 8px rgba(0,0,0,0.42), inset 0 0 0 1.2px rgba(10,30,20,0.45)',
                }}
              >
                {/* Cream Inner Courtyard Framing the 4 Pedestals */}
                <div
                  className={`grid h-full w-full grid-cols-2 grid-rows-2 gap-[14%] rounded-[14%] p-[14%] ${
                    isTilted ? 'piece-plane-3d' : ''
                  }`}
                  style={{
                    background: 'linear-gradient(145deg, #FFFDF5 0%, #F0E4C6 100%)',
                    border: `2px solid ${base.rimColor}`,
                    boxShadow:
                      'inset 0 3px 8px rgba(56, 36, 10, 0.28), 0 3px 8px rgba(0, 0, 0, 0.32)',
                  }}
                >
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const hasPawnInBase = pTokens !== null && pTokens[slotIdx] === -1;
                    const isSelectable =
                      hasPawnInBase &&
                      base.player === state.turn &&
                      validTokens.includes(slotIdx);
                    const isHinted =
                      hasPawnInBase &&
                      base.player === state.turn &&
                      hintTokenIdx === slotIdx;

                    return (
                      <div
                        key={slotIdx}
                        onClick={() => {
                          if (isSelectable) onMove(slotIdx);
                        }}
                        className={`relative flex items-center justify-center rounded-full ${
                          isSelectable ? 'cursor-pointer z-20' : ''
                        } ${isTilted ? 'piece-plane-3d' : ''}`}
                        style={{
                          background: base.pedestalGradient,
                          border: `2px solid ${base.pedestalRing}`,
                          boxShadow:
                            'inset 0 3px 6px rgba(0,0,0,0.58), 0 2px 4px rgba(0,0,0,0.28)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[12%] rounded-full border border-white/25"
                        />

                        {isSelectable && (
                          <span
                            aria-hidden="true"
                            className="ludo-pawn-pulse pointer-events-none absolute -inset-[10%] rounded-full border-2 border-[#FFF3B0] bg-[#FFE066]/30"
                          />
                        )}

                        {hasPawnInBase && (
                          <div
                            className={`pointer-events-none relative z-10 h-[118%] w-[106%] -translate-y-[22%] ${
                              isTilted
                                ? isSelectable
                                  ? 'piece-stand-3d piece-stand-3d-selected'
                                  : 'piece-stand-3d'
                                : ''
                            }`}
                          >
                            <LudoPawnArt
                              isP1={base.player === 1}
                              playerNum={base.player}
                              theme={theme}
                              shape={skin?.ludoShape}
                              finish={pawnFinish}
                              highlight={isSelectable}
                              hinted={isHinted}
                              className="h-full w-full"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* 3×3 Center Goal Divided into 4 Sharp Colored Triangles (rotated to match board orientation) */}
          <div
            className="pointer-events-none absolute top-[40%] left-[40%] h-[20%] w-[20%] overflow-hidden"
            style={{
              boxShadow:
                'inset 0 0 0 2px #D4AF37, 0 0 12px rgba(0, 0, 0, 0.45)',
            }}
          >
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full"
              style={{ transform: `rotate(${cornerSlots.centerDeg}deg)` }}
              aria-label="منطقة النهاية"
            >
              <defs>
                <linearGradient id="lg-tri-top" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#E45656" />
                  <stop offset="100%" stopColor="#8F1D1D" />
                </linearGradient>
                <linearGradient id="lg-tri-bot" x1="50%" y1="100%" x2="50%" y2="0%">
                  <stop offset="0%" stopColor="#F9E082" />
                  <stop offset="100%" stopColor="#B88618" />
                </linearGradient>
                <linearGradient id="lg-tri-left" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#2DA876" />
                  <stop offset="100%" stopColor="#125B3D" />
                </linearGradient>
                <linearGradient id="lg-tri-right" x1="100%" y1="50%" x2="0%" y2="50%">
                  <stop offset="0%" stopColor="#4181C8" />
                  <stop offset="100%" stopColor="#173E6B" />
                </linearGradient>
              </defs>

              <polygon points="0,0 100,0 50,50" fill="url(#lg-tri-top)" />
              <polygon points="0,100 100,100 50,50" fill="url(#lg-tri-bot)" />
              <polygon points="0,0 0,100 50,50" fill="url(#lg-tri-left)" />
              <polygon points="100,0 100,100 50,50" fill="url(#lg-tri-right)" />

              <line x1="0" y1="0" x2="100" y2="100" stroke="#F8E29A" strokeWidth="2.4" />
              <line x1="100" y1="0" x2="0" y2="100" stroke="#F8E29A" strokeWidth="2.4" />

              <circle
                cx="50"
                cy="50"
                r="14"
                fill="#FFF4C2"
                stroke="#8E620F"
                strokeWidth="2.4"
              />
              <polygon
                points="50,39.5 53,46.2 60.2,46.8 54.6,51.6 56.3,58.8 50,54.8 43.7,58.8 45.4,51.6 39.8,46.8 47,46.2"
                fill="#D4AF37"
                stroke="#6E490A"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{ transform: `rotate(${cornerSlots.centerDeg}deg)` }}
              aria-label="القطع التي وصلت إلى مثلث النهاية"
            >
              {activePlayers.map((player) => (
                <div
                  key={player}
                  className={`absolute flex max-w-[42%] flex-wrap items-center justify-center gap-[2px] ${finishPositions[player]}`}
                  aria-label={`${LUDO_PLAYER_META[player].name}: ${finishedOf(player)} قطع وصلت`}
                >
                  {getLudoTokens(state.tokens, player).map((progress, index) =>
                    progress === 56 ? (
                      <span
                        key={index}
                        className="h-[7px] w-[7px] rounded-full border border-white/80 shadow-sm"
                        style={{ backgroundColor: LUDO_PLAYER_META[player].dotColor }}
                      />
                    ) : null,
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Board25DFrame>
      </div>

      {/* Bottom Corners Row (Chosen Player Bottom-Left | Sleek Restart Button | Opposite/Next Player Bottom-Right) */}
      <div dir="ltr" className="flex w-full items-center justify-between gap-1.5 px-0.5">
        {hasBotLeft ? renderCornerBox(cornerSlots.bl, 'left') : <div className="shrink-0" />}

        {onRestart && (
          <button
            type="button"
            dir="rtl"
            onClick={onRestart}
            aria-label="البدء من جديد"
            title="البدء من جديد"
            className="flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/60 px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-[#FFE89C] shadow-[0_6px_14px_rgba(0,0,0,0.55)] transition-transform hover:scale-105 hover:border-[#FFF2B2] active:scale-95 whitespace-nowrap"
            style={{
              background:
                'linear-gradient(180deg, #5C2E0E 0%, #381A06 60%, #240F02 100%)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#F5D66B]" />
            <span>البدء من جديد</span>
          </button>
        )}

        {hasBotRight ? renderCornerBox(cornerSlots.br, 'right') : <div className="shrink-0" />}
      </div>
    </div>
  );
}
