import { useEffect, useState } from 'react';
import type { PieceTheme } from '../../types/games';
import {
  getCheckerOwner,
  getCheckersValidMoves,
  isCheckerKing,
  type CheckersMove,
  type CheckersState,
} from '../checkers';
import { Board25DFrame } from '../../components/art/Board25DFrame';
import { DamaDiscArt } from '../../components/art/GamePieces25D';

interface CheckersBoardProps {
  state: CheckersState;
  theme: PieceTheme;
  isTilted?: boolean;
  disabled: boolean;
  hint: CheckersMove | null;
  flipped?: boolean;
  onMove: (move: CheckersMove) => void;
}

export function CheckersBoard({
  state,
  theme,
  isTilted = true,
  disabled,
  hint,
  flipped = false,
  onMove,
}: CheckersBoardProps) {
  const [selected, setSelected] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (state.chainFrom) {
      setSelected(state.chainFrom);
    } else {
      setSelected(null);
    }
  }, [state.turn, state.chainFrom]);

  const validMoves = getCheckersValidMoves(state);
  const selectedMoves = selected
    ? validMoves.filter((m) => m.from[0] === selected[0] && m.from[1] === selected[1])
    : [];

  const handleCellClick = (r: number, c: number) => {
    if (disabled || state.winner) return;

    const move = selectedMoves.find((m) => m.to[0] === r && m.to[1] === c);
    if (move) {
      onMove(move);
      if (!state.chainFrom) setSelected(null);
      return;
    }

    if (state.chainFrom) {
      setSelected(state.chainFrom);
      return;
    }

    const canSelect = validMoves.some((m) => m.from[0] === r && m.from[1] === c);
    if (canSelect) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const rows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="flex w-full max-w-[min(94vw,var(--game-board-max-height),510px)] flex-col items-center">
      <Board25DFrame theme={theme} isTilted={isTilted} innerClassName="p-2.5 sm:p-3">
        <div
          dir="ltr"
          className={`grid w-full aspect-square grid-cols-8 grid-rows-8 ${
            isTilted ? 'piece-plane-3d' : ''
          }`}
          style={{ backgroundColor: theme.boardFrame }}
        >
          {rows.map((r) =>
            cols.map((c) => {
              const isLight = (r + c) % 2 === 0;
              const cell = state.board[r][c];
              const owner = getCheckerOwner(cell);
              const king = isCheckerKing(cell);
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              const isTarget = selectedMoves.some((m) => m.to[0] === r && m.to[1] === c);
              const isHintFrom = hint?.from[0] === r && hint?.from[1] === c;
              const isHintTo = hint?.to[0] === r && hint?.to[1] === c;
              const isLast =
                (state.lastMove?.from[0] === r && state.lastMove?.from[1] === c) ||
                (state.lastMove?.to[0] === r && state.lastMove?.to[1] === c);
              const isMovable =
                !disabled &&
                !state.winner &&
                validMoves.some((m) => m.from[0] === r && m.from[1] === c);

              const bg =
                isHintFrom || isHintTo
                  ? 'radial-gradient(circle, rgba(110, 231, 183, 0.65) 0%, rgba(16, 185, 129, 0.48) 100%)'
                  : isSelected
                    ? 'radial-gradient(circle, rgba(212, 175, 55, 0.5) 0%, rgba(128, 94, 18, 0.36) 100%)'
                    : isLight
                      ? `linear-gradient(155deg, color-mix(in srgb, ${theme.squareLight} 88%, #fff 12%) 0%, ${theme.squareLight} 65%, color-mix(in srgb, ${theme.squareLight} 80%, #000 20%) 100%)`
                      : `linear-gradient(155deg, color-mix(in srgb, ${theme.squareDark} 86%, #fff 14%) 0%, ${theme.squareDark} 60%, color-mix(in srgb, ${theme.squareDark} 72%, #000 28%) 100%)`;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  className={`relative flex items-center justify-center focus-visible:outline-none ${
                    isTilted ? 'piece-plane-3d' : ''
                  }`}
                  style={{
                    background: bg,
                    boxShadow: isLast
                      ? 'inset 0 0 0 3px #FFE68C, 0 0 12px rgba(246, 211, 101, 0.72)'
                      : isHintFrom || isHintTo
                        ? 'inset 0 0 0 3px #6EE7B7, 0 0 12px rgba(110, 231, 183, 0.7)'
                        : 'inset 0 1px 0 rgba(255,248,220,0.12), inset 0 -1px 0 rgba(0,0,0,0.2)',
                  }}
                >
                  {owner !== 0 && isTilted && (
                    <span
                      className="piece-cast-shadow bottom-[10%] left-[12%] h-[62%] w-[78%]"
                      aria-hidden="true"
                    />
                  )}

                  {owner !== 0 && (
                    <div
                      className={`relative z-10 flex h-[92%] w-[92%] items-center justify-center ${
                        isTilted
                          ? isSelected
                            ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                            : 'piece-stand-low-3d'
                          : ''
                      }`}
                    >
                      <DamaDiscArt
                        isP1={owner === 1}
                        isKing={king}
                        theme={theme}
                        selected={isSelected}
                        className={`h-full w-full ${isMovable && !isSelected ? 'hover:scale-105' : ''}`}
                      />
                    </div>
                  )}

                  {isTarget && (
                    <span
                      className="h-[34%] w-[34%] rounded-full border-2 border-[#FFF3BF] shadow-[0_0_10px_rgba(246,211,101,0.75)]"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #FFF7CE 0%, #D4AF37 72%, #805D0D 100%)',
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
