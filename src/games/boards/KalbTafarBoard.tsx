import { useEffect, useState } from 'react';
import type { PieceTheme } from '../../types/games';
import {
  getKalbValidMoves,
  type KalbMove,
  type KalbTafarState,
} from '../kalbTafar';
import { Board25DFrame } from '../../components/art/Board25DFrame';
import { CowrieShellArt, RiverPebbleArt } from '../../components/art/GamePieces25D';

interface KalbTafarBoardProps {
  state: KalbTafarState;
  theme: PieceTheme;
  isTilted?: boolean;
  disabled: boolean;
  hint: KalbMove | null;
  onMove: (move: KalbMove) => void;
}

export function KalbTafarBoard({
  state,
  theme,
  isTilted = true,
  disabled,
  hint,
  onMove,
}: KalbTafarBoardProps) {
  const [selected, setSelected] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (state.chainFrom) setSelected(state.chainFrom);
    else setSelected(null);
  }, [state.turn, state.chainFrom]);

  const validMoves = disabled || state.winner ? [] : getKalbValidMoves(state);
  const selectedTargets = selected
    ? validMoves.filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1])
    : [];

  const handleClick = (r: number, c: number) => {
    if (disabled || state.winner) return;

    const mv = selectedTargets.find((m) => m.to[0] === r && m.to[1] === c);
    if (mv) {
      onMove(mv);
      if (!state.chainFrom) setSelected(null);
      return;
    }

    if (state.chainFrom) {
      setSelected(state.chainFrom);
      return;
    }

    if (validMoves.some((m) => m.from[0] === r && m.from[1] === c)) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  return (
    <div className="flex w-full max-w-[min(94vw,var(--game-board-max-height),460px)] flex-col items-center gap-2.5">
      <span className="text-xs font-bold text-[#E8CA68]">
        {state.chainFrom
          ? 'قفزة إضافية متاحة! واصل القفز بنفس الحجر'
          : 'اقفز فوق حجر الخصم لإخراجه من الرقعة'}
      </span>

      <Board25DFrame theme={theme} isTilted={isTilted} innerClassName="p-2 sm:p-3">
        <div
          dir="ltr"
          className={`grid w-full aspect-square grid-cols-5 grid-rows-5 gap-1.5 p-2 sm:gap-2 sm:p-2.5 ${
            isTilted ? 'piece-plane-3d' : ''
          }`}
          style={{
            background: `radial-gradient(ellipse at 30% 20%, ${theme.squareLight} 0%, ${theme.boardFrame} 62%, #091d14 100%)`,
            boxShadow: 'inset 0 8px 18px rgba(37,20,7,0.64), inset 0 0 0 2px rgba(232,190,84,0.42)',
          }}
        >
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 5 }, (_, c) => {
              const val = state.board[r][c];
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              const targetMove = selectedTargets.find((m) => m.to[0] === r && m.to[1] === c);
              const isHintFrom = hint?.from[0] === r && hint?.from[1] === c;
              const isHintTo = hint?.to[0] === r && hint?.to[1] === c;
              const isLast =
                (state.lastMove?.from[0] === r && state.lastMove?.from[1] === c) ||
                (state.lastMove?.to[0] === r && state.lastMove?.to[1] === c);
              const isJumpable =
                !disabled &&
                !state.winner &&
                validMoves.some((m) => m.from[0] === r && m.from[1] === c);

              const isLight = (r + c) % 2 === 0;
              const tileBg =
                isHintFrom || isHintTo
                  ? 'radial-gradient(circle at 34% 28%, #B8F4D6 0%, #2C9B6E 58%, #145038 100%)'
                  : isSelected
                    ? 'radial-gradient(circle at 34% 28%, #FFF0B3 0%, #B98521 58%, #684713 100%)'
                    : isLight
                      ? `radial-gradient(circle at 35% 28%, color-mix(in srgb, ${theme.squareLight} 88%, #fff 12%) 0%, ${theme.squareLight} 52%, color-mix(in srgb, ${theme.squareLight} 55%, #3b2414 45%) 100%)`
                      : `radial-gradient(circle at 35% 28%, color-mix(in srgb, ${theme.squareDark} 84%, #fff 16%) 0%, ${theme.squareDark} 52%, color-mix(in srgb, ${theme.squareDark} 54%, #050907 46%) 100%)`;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={disabled || Boolean(state.winner)}
                  onClick={() => handleClick(r, c)}
                  className={`relative flex items-center justify-center rounded-full transition-transform duration-150 focus-visible:outline-none active:scale-[0.97] ${
                    isTilted ? 'piece-plane-3d' : ''
                  }`}
                  style={{
                    background: tileBg,
                    boxShadow:
                      isSelected
                        ? 'inset 0 0 0 2.5px #FFE68C, inset 0 2px 6px rgba(0,0,0,0.4)'
                        : isLast
                          ? 'inset 0 0 0 3px #FFE68C, 0 0 12px rgba(246, 211, 101, 0.72)'
                          : isHintTo || isHintFrom
                            ? 'inset 0 0 0 3px #6EE7B7, 0 0 12px rgba(110, 231, 183, 0.7)'
                            : 'inset 0 5px 9px rgba(42,24,9,0.62), inset 0 1px 0 rgba(255,244,200,0.44), 0 1px 0 rgba(255,235,185,0.2)',
                  }}
                >
                  {val !== 0 && isTilted && (
                    <span
                      className="piece-cast-shadow bottom-[10%] left-[12%] h-[60%] w-[78%]"
                      aria-hidden="true"
                    />
                  )}

                  {val === 1 && (
                    <div
                      className={`relative z-10 flex h-[88%] w-[88%] items-center justify-center ${
                        isTilted
                          ? isSelected
                            ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                            : 'piece-stand-low-3d'
                          : ''
                      }`}
                    >
                      <CowrieShellArt
                        theme={theme}
                        selected={isSelected}
                        className={`h-full w-full ${isJumpable && !isSelected ? 'hover:scale-105' : ''}`}
                      />
                    </div>
                  )}
                  {val === 2 && (
                    <div
                      className={`relative z-10 flex h-[88%] w-[88%] items-center justify-center ${
                        isTilted
                          ? isSelected
                            ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                            : 'piece-stand-low-3d'
                          : ''
                      }`}
                    >
                      <RiverPebbleArt
                        theme={theme}
                        selected={isSelected}
                        className={`h-full w-full ${isJumpable && !isSelected ? 'hover:scale-105' : ''}`}
                      />
                    </div>
                  )}

                  {targetMove && (
                    <span
                      className="h-[36%] w-[36%] rounded-full border-2 border-[#FFF3BF] shadow-[0_0_12px_rgba(246,211,101,0.75)]"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #FFF7CC 0%, #D4AF37 72%, #8A6510 100%)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            }),
          )}
        </div>
      </Board25DFrame>
    </div>
  );
}
