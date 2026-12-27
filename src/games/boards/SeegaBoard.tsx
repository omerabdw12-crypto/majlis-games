import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { PieceTheme } from '../../types/games';
import type { GameSkin } from '../../data/skins';
import { sfx } from '../../utils/sound';
import {
  getSeegaValidMoves,
  type SeegaMove,
  type SeegaState,
} from '../seega';
import { Board25DFrame } from '../../components/art/Board25DFrame';
import {
  CowrieShellArt,
  DatePitArt,
  RiverPebbleArt,
} from '../../components/art/GamePieces25D';

interface SeegaBoardProps {
  state: SeegaState;
  theme: PieceTheme;
  skin?: GameSkin;
  isTilted?: boolean;
  disabled: boolean;
  hint: SeegaMove | null;
  onMove: (move: SeegaMove) => void;
}

/** Deterministic tiny natural sand grains & micro pebbles scattered in the sand bed */
const SAND_PEBBLES: { left: string; top: string; size: number; color: string; rot: number }[] = [
  { left: '4.5%', top: '18%', size: 5, color: '#7F5A31', rot: 22 },
  { left: '20.5%', top: '3.5%', size: 4, color: '#9D7544', rot: -15 },
  { left: '41%', top: '20.5%', size: 3.5, color: '#694825', rot: 40 },
  { left: '61%', top: '3.2%', size: 4.5, color: '#C69E67', rot: 12 },
  { left: '79.5%', top: '19.5%', size: 3.8, color: '#5A3B1E', rot: -28 },
  { left: '95.2%', top: '41%', size: 4.2, color: '#8F6A3B', rot: 18 },
  { left: '3.8%', top: '59.5%', size: 4, color: '#B88D56', rot: -35 },
  { left: '20.2%', top: '79.8%', size: 4.6, color: '#634424', rot: 30 },
  { left: '59.8%', top: '96%', size: 3.8, color: '#7D5830', rot: -10 },
  { left: '79.8%', top: '60%', size: 4.2, color: '#A9804B', rot: 45 },
  { left: '95.4%', top: '79%', size: 4.5, color: '#6D4A28', rot: -20 },
  { left: '39.5%', top: '95.8%', size: 3.6, color: '#D7B57E', rot: 8 },
  { left: '40.5%', top: '59.8%', size: 3.2, color: '#78542D', rot: 55 },
  { left: '59.5%', top: '39.5%', size: 3.4, color: '#B58A52', rot: -42 },
];

const SAND_GRAIN_BG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.22'/%3E%3C/svg%3E")`;

export function SeegaBoard({
  state,
  theme,
  skin,
  isTilted = true,
  disabled,
  hint,
  onMove,
}: SeegaBoardProps) {
  const [selected, setSelected] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (state.chainFrom) setSelected(state.chainFrom);
    else setSelected(null);
  }, [state.turn, state.chainFrom, state.phase]);

  const validMoves = useMemo(
    () => (disabled || state.winner ? [] : getSeegaValidMoves(state)),
    [disabled, state],
  );

  const selectedTargets = useMemo(() => {
    if (state.phase !== 'move' || !selected) return [];
    return validMoves.filter(
      (m) => m.type === 'move' && m.from?.[0] === selected[0] && m.from?.[1] === selected[1],
    );
  }, [state.phase, selected, validMoves]);

  // Precompute whether a player piece has at least one adjacent move
  const movablePieceSet = useMemo(() => {
    const s = new Set<string>();
    if (state.phase !== 'move') return s;
    for (const m of validMoves) {
      if (m.type === 'move' && m.from) s.add(`${m.from[0]}-${m.from[1]}`);
    }
    return s;
  }, [state.phase, validMoves]);

  const handlePitClick = (r: number, c: number) => {
    if (disabled || state.winner) return;

    if (state.phase === 'place') {
      const ok = validMoves.some((m) => m.type === 'place' && m.to[0] === r && m.to[1] === c);
      if (ok) onMove({ type: 'place', to: [r, c] });
      return;
    }

    // 1. If tapping one of the glowing adjacent target pits (including center pit 2,2), execute move immediately!
    const targetMove = selectedTargets.find((m) => m.to[0] === r && m.to[1] === c);
    if (targetMove) {
      onMove(targetMove);
      if (!state.chainFrom) setSelected(null);
      return;
    }

    // 2. Older chained states keep focus on the capturing piece
    if (state.chainFrom) {
      setSelected(state.chainFrom);
      return;
    }

    // 3. Tapping the already-selected piece deselects it
    if (selected && selected[0] === r && selected[1] === c) {
      setSelected(null);
      return;
    }

    // 4. Tapping any player piece selects it and lights up all empty adjacent pits (up/down/left/right)
    if (state.board[r][c] === state.turn) {
      sfx.tap();
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const isDefaultSeega = !skin || skin.id === 'seega_01';
  const useDatePitForP2 = isDefaultSeega;
  const sandLight = skin?.seegaSandLight ?? '#F7E2B2';
  const sandMid = skin?.seegaSandMid ?? '#D4A562';
  const sandDark = skin?.seegaSandDark ?? '#875624';

  return (
    <div className="flex w-full max-w-[min(94vw,var(--game-board-max-height),460px)] flex-col items-center gap-3">
      {/* Phase mini label */}
      <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#F3D88B]">
        {state.phase === 'place' ? (
          <span>
            مرحلة التوزيع · المتبقي: {state.turn === 1 ? state.p1ToPlace : state.p2ToPlace}
          </span>
        ) : state.chainFrom ? (
          <span className="text-[#FFE899]">أكل متتالي! حرّك نفس القطعة للأكل</span>
        ) : (
          <span>مرحلة التحريك · احصر حجراً بين حجرين لتأكله</span>
        )}
      </div>

      {/* Warm Wooden Frame enclosing a Realistic Desert Sand Seega Board */}
      <Board25DFrame
        theme={theme}
        isTilted={isTilted}
        frameColorOverride={isDefaultSeega ? '#683817' : skin.boardFrame}
        goldTrimOverride={isDefaultSeega ? '#E8BE54' : skin.boardBorder}
        innerClassName="p-2.5 sm:p-3.5"
      >
        <div
          dir="ltr"
          className="relative w-full aspect-square rounded-[11px] sm:rounded-[13px]"
          style={{
            transformStyle: isTilted ? 'preserve-3d' : 'flat',
            background: `
              radial-gradient(ellipse at 28% 22%, ${sandLight} 0%, ${sandMid} 62%, ${sandDark} 100%)
            `,
            boxShadow:
              'inset 0 8px 20px rgba(68, 38, 12, 0.56), inset 0 -4px 12px rgba(255, 236, 186, 0.35), inset 0 0 0 2px rgba(102, 59, 28, 0.55)',
          }}
        >
          {/* Subtle wind-swept sand dune ripples */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[11px] sm:rounded-[13px] opacity-35"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-16deg, transparent 0px, transparent 18px, rgba(255, 240, 200, 0.28) 21px, rgba(112, 72, 28, 0.16) 24px, transparent 28px)',
            }}
          />

          {/* Tactile fine desert sand grain noise */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[11px] sm:rounded-[13px] mix-blend-multiply opacity-75"
            style={{ backgroundImage: SAND_GRAIN_BG }}
          />

          {/* Tiny ambient sand pebbles nestled naturally between pits */}
          {SAND_PEBBLES.map((p, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full opacity-75"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 0.78)}px`,
                background: `radial-gradient(circle at 35% 30%, #FFF4D4 0%, ${p.color} 55%, #2D1B0B 100%)`,
                transform: `rotate(${p.rot}deg)`,
                boxShadow: '0 1px 1.5px rgba(52, 28, 8, 0.55)',
              }}
            />
          ))}

          {/* 5x5 Grid of Deeply Carved Circular Sandy Pits */}
          <div
            className={`relative grid h-full w-full grid-cols-5 grid-rows-5 gap-1.5 p-2 sm:gap-2 sm:p-2.5 ${
              isTilted ? 'piece-plane-3d' : ''
            }`}
          >
            {Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 5 }, (_, c) => {
                const val = state.board[r][c];
                const isCenter = r === 2 && c === 2;
                const isSelected = selected?.[0] === r && selected?.[1] === c;
                const isTarget = selectedTargets.some((m) => m.to[0] === r && m.to[1] === c);
                const isHintFrom = hint?.from?.[0] === r && hint?.from?.[1] === c;
                const isHintTo = hint?.to?.[0] === r && hint?.to?.[1] === c;
                const isLastFrom =
                  state.lastMove?.from?.[0] === r && state.lastMove?.from?.[1] === c;
                const isLastTo =
                  state.lastMove?.to?.[0] === r && state.lastMove?.to?.[1] === c;
                const isMovableFriendly =
                  state.phase === 'move' &&
                  val === state.turn &&
                  !state.chainFrom &&
                  movablePieceSet.has(`${r}-${c}`);
                const canPlace =
                  state.phase === 'place' &&
                  validMoves.some((m) => m.type === 'place' && m.to[0] === r && m.to[1] === c);

                // Realistic sunken pit interior radial shading (crisp warm sand & dark carved recess)
                const pitGradient = isTarget
                  ? 'radial-gradient(circle at 50% 48%, #FFF4C2 0%, #F5CE5C 48%, #BE8A24 85%, #845912 100%)'
                  : isHintTo || isHintFrom
                    ? 'radial-gradient(circle at 50% 48%, #FFEFA8 0%, #DFB445 55%, #9B6E18 100%)'
                    : isSelected
                      ? 'radial-gradient(circle at 50% 46%, #F6DC8C 0%, #CCA044 58%, #855E17 100%)'
                      : 'radial-gradient(circle at 60% 66%, #E5C182 0%, #B88647 40%, #835522 76%, #502F0E 100%)';

                const pitShadow = isTarget
                  ? undefined // Handled by animated .seega-pit-glow
                  : isSelected || isHintTo || isHintFrom
                    ? 'inset 0 6px 12px rgba(72, 42, 8, 0.56), inset 0 0 0 3px #FFF0AE, 0 0 14px rgba(246, 206, 86, 0.68)'
                    : isLastTo
                      ? 'inset 0 7px 13px rgba(56, 31, 8, 0.64), 0 0 0 3px #F6D365, 0 0 16px rgba(246, 211, 101, 0.72)'
                      : isLastFrom
                        ? 'inset 0 7px 13px rgba(56, 31, 8, 0.64), 0 0 0 2px rgba(246, 211, 101, 0.65), 0 0 10px rgba(246, 211, 101, 0.4)'
                        : 'inset 0 8px 14px rgba(46, 24, 5, 0.78), inset 0 2px 4px rgba(34, 16, 2, 0.62), inset 0 -4px 9px rgba(255, 232, 178, 0.44), 0 -1px 1.5px rgba(84, 48, 16, 0.48), 0 1.5px 2.5px rgba(255, 242, 206, 0.52)';

                const isInteractive =
                  !disabled &&
                  !state.winner &&
                  (canPlace || isTarget || isSelected || isMovableFriendly || (state.chainFrom && state.chainFrom[0] === r && state.chainFrom[1] === c));

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    disabled={disabled || Boolean(state.winner)}
                    onClick={() => handlePitClick(r, c)}
                    aria-label={
                      isTarget
                        ? `تحريك إلى الحفرة ${r + 1}-${c + 1}`
                        : isCenter
                          ? 'الحفرة الوسطى'
                          : `حفرة ${r + 1}-${c + 1}`
                    }
                    className={`group relative flex h-full w-full items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF3B0] ${
                      isInteractive ? 'cursor-pointer' : 'cursor-default'
                    } ${isTarget ? 'z-30' : isSelected ? 'z-20' : 'z-10'}`}
                  >
                    {/* Recessed Circular Sandy Pit Well */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-[2%] rounded-full transition-all duration-150 ${
                        isTarget
                          ? 'seega-pit-glow scale-[1.03]'
                          : isInteractive && !val
                            ? 'group-hover:brightness-105 group-active:scale-[0.96]'
                            : ''
                      }`}
                      style={{
                        background: pitGradient,
                        boxShadow: pitShadow,
                      }}
                    />

                    {/* Subtle carved concentric ring inside empty pit for hand-hollowed sand realism */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[14%] rounded-full"
                      style={{
                        border: '1px solid rgba(72, 42, 12, 0.24)',
                        boxShadow: 'inset 0 1.5px 3px rgba(60, 32, 8, 0.22)',
                      }}
                    />

                    {isCenter && val === 0 && state.phase === 'place' && (
                      <div className="pointer-events-none relative z-10 flex flex-col items-center justify-center">
                        <X
                          className="h-4 w-4 text-[#FFF4C2] drop-shadow-[0_1px_2px_rgba(40,20,0,0.9)] sm:h-5 sm:w-5"
                          strokeWidth={2.8}
                        />
                        <span className="mt-0.5 text-[7px] font-black leading-none text-[#FFF0A8] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] sm:text-[8px]">
                          الوسط غير متاح
                        </span>
                      </div>
                    )}

                    {/* Placement hint highlight or target movement pit glowing core */}
                    {(isTarget || (isHintTo && canPlace)) && val === 0 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none relative z-20 h-[36%] w-[36%] rounded-full border-2 border-white shadow-[0_0_14px_rgba(255,235,130,0.95)]"
                        style={{
                          background:
                            'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #FFE178 48%, #C48A18 100%)',
                        }}
                      />
                    )}

                    {/* Realistic Recessed Ground Shadow Beneath Seated Piece */}
                    {val !== 0 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-[12%] left-[14%] h-[56%] w-[72%] rounded-full blur-[2px]"
                        style={{
                          background:
                            'radial-gradient(ellipse at center, rgba(38, 19, 4, 0.62) 0%, rgba(38, 19, 4, 0.28) 54%, rgba(38, 19, 4, 0) 80%)',
                          transform: isTilted
                            ? 'translate(7%, -8%) skewX(-18deg) scaleY(0.84)'
                            : 'translate(2%, 4%) scale(0.95)',
                        }}
                      />
                    )}

                    {/* Player 1: Glossy Sculpted Cowrie Shell (ودع لامع) seated inside sand pit */}
                    {val === 1 && (
                      <div
                        className={`pointer-events-none relative z-10 flex h-[80%] w-[80%] items-center justify-center transition-transform duration-150 ${
                          isTilted
                            ? isSelected
                              ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                              : 'piece-stand-low-3d'
                            : isSelected
                              ? '-translate-y-1 scale-105'
                              : ''
                        }`}
                      >
                        <CowrieShellArt
                          theme={theme}
                          isLightVariant={isDefaultSeega}
                          selected={isSelected}
                          className="h-full w-full"
                        />
                      </div>
                    )}

                    {/* Player 2: Roasted Date Pit (نواة بلح) or dark River Pebble (حصى) seated inside sand pit */}
                    {val === 2 && (
                      <div
                        className={`pointer-events-none relative z-10 flex h-[80%] w-[80%] items-center justify-center transition-transform duration-150 ${
                          isTilted
                            ? isSelected
                              ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                              : 'piece-stand-low-3d'
                            : isSelected
                              ? '-translate-y-1 scale-105'
                              : ''
                        }`}
                      >
                        {useDatePitForP2 ? (
                          <DatePitArt selected={isSelected} className="h-full w-full" />
                        ) : (
                          <RiverPebbleArt
                            theme={theme}
                            selected={isSelected}
                            className="h-full w-full"
                          />
                        )}
                      </div>
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>
      </Board25DFrame>
    </div>
  );
}
