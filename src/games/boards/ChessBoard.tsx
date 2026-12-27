import { useEffect, useState } from 'react';
import type { PieceTheme, PlayerNum } from '../../types/games';
import type { GameSkin } from '../../data/skins';
import {
  getChessMovesFrom,
  type ChessMove,
  type ChessState,
  type PieceType,
} from '../chess';
import { ChessPieceArt } from '../../components/art/GamePieces25D';
import { preloadChessSprites } from '../../utils/chessSprites';

interface ChessBoardProps {
  state: ChessState;
  theme: PieceTheme;
  skin?: GameSkin;
  isTilted?: boolean;
  disabled: boolean;
  hint: ChessMove | null;
  flipped?: boolean;
  onMove: (move: ChessMove) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const ARABIC_RANKS = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨'];
const DARK_SQUARE = '#769656';
const LIGHT_SQUARE = '#eeeed2';

export function ChessBoard({
  state,
  theme,
  skin,
  disabled,
  hint,
  flipped = false,
  onMove,
}: ChessBoardProps) {
  const isDefaultChessSkin = !skin || skin.id === 'chess_01' || Boolean(skin.isDefaultSprites);
  const frameBgStyle = isDefaultChessSkin
    ? {
        backgroundColor: '#262421',
        border: '1px solid #3d3b38',
      }
    : {
        background: `linear-gradient(145deg, color-mix(in srgb, ${skin.boardFrame} 82%, #fff 18%) 0%, ${skin.boardFrame} 55%, #070503 100%)`,
        border: `1.5px solid ${skin.boardBorder}`,
      };
  const lightBase = isDefaultChessSkin ? LIGHT_SQUARE : skin.squareLight;
  const darkBase = isDefaultChessSkin ? DARK_SQUARE : skin.squareDark;
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [pendingPromo, setPendingPromo] = useState<ChessMove | null>(null);

  useEffect(() => {
    preloadChessSprites();
  }, []);

  useEffect(() => {
    setSelected(null);
    setPendingPromo(null);
  }, [state.turn, state.winner, state.lastMove]);

  const turnColor = state.turn === 1 ? 'w' : 'b';
  const legalFromSelected = selected ? getChessMovesFrom(state, selected[0], selected[1]) : [];

  const handleSquareClick = (r: number, c: number) => {
    if (disabled || state.winner || pendingPromo) return;

    const matchingMove = legalFromSelected.find((m) => m.to[0] === r && m.to[1] === c);
    if (matchingMove) {
      if (matchingMove.promotion) {
        setPendingPromo(matchingMove);
        return;
      }
      setSelected(null);
      onMove(matchingMove);
      return;
    }

    const piece = state.board[r][c];
    if (piece && piece.color === turnColor) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const rows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="relative flex w-full max-w-[min(95vw,var(--game-board-max-height),500px)] flex-col items-center">
      <div
        className="w-full rounded-md p-1.5 sm:p-2"
        style={{
          ...frameBgStyle,
          boxShadow: '0 12px 30px rgba(0,0,0,0.42)',
        }}
      >
        <div
          dir="ltr"
          className="relative isolate grid w-full aspect-square grid-cols-8 grid-rows-8 overflow-visible rounded-sm"
          style={{
            backgroundColor: darkBase,
            boxShadow: `0 0 0 1px ${isDefaultChessSkin ? '#3d3b38' : skin.boardBorder}`,
            transform: 'translateZ(0)',
          }}
        >
          {rows.map((r, visualRowIdx) =>
            cols.map((c, visualColIdx) => {
              const isLight = (r + c) % 2 === 0;
              const piece = state.board[r][c];
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              const targetMove = legalFromSelected.find((m) => m.to[0] === r && m.to[1] === c);
              const isCaptureTarget = Boolean(targetMove && piece);
              const isEmptyTarget = Boolean(targetMove && !piece);
              const isLast =
                (state.lastMove?.from[0] === r && state.lastMove?.from[1] === c) ||
                (state.lastMove?.to[0] === r && state.lastMove?.to[1] === c);
              const isHintFrom = hint?.from[0] === r && hint?.from[1] === c;
              const isHintTo = hint?.to[0] === r && hint?.to[1] === c;
              const isCheckedKing =
                state.check && piece?.type === 'k' && piece.color === turnColor;

              const squareStyle = isCheckedKing
                ? { backgroundColor: '#c3443f' }
                : isLight
                  ? { backgroundColor: lightBase }
                  : { backgroundColor: darkBase };

              const coordColor = isLight ? 'text-[#2B2017]/90' : 'text-[#F3ECE1]/90';
              const showRank = visualColIdx === 0;
              const showFile = visualRowIdx === 7;
              const rankLabel = ARABIC_RANKS[7 - r]; // ١..٨
              const fileLabel = FILES[c];            // a..h

              const cornerRadiusClass =
                visualRowIdx === 0 && visualColIdx === 0
                  ? 'rounded-tl-[2px]'
                  : visualRowIdx === 0 && visualColIdx === 7
                    ? 'rounded-tr-[2px]'
                    : visualRowIdx === 7 && visualColIdx === 0
                      ? 'rounded-bl-[2px]'
                      : visualRowIdx === 7 && visualColIdx === 7
                        ? 'rounded-br-[2px]'
                        : '';

              // Painter's order: front rows render above back rows; selected always on top
              const zIndex = isSelected ? 50 : isCheckedKing ? 32 : 10 + visualRowIdx;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleSquareClick(r, c)}
                  aria-label={`مربع ${fileLabel}${8 - r}`}
                  className={`relative flex items-center justify-center overflow-visible focus-visible:outline-none ${cornerRadiusClass} ${
                    isCheckedKing ? 'animate-check-pulse' : ''
                  }`}
                  style={{
                    ...squareStyle,
                    zIndex,
                    boxShadow: isCheckedKing
                      ? undefined
                      : isSelected
                        ? 'inset 0 0 0 3px #10B981, inset 0 0 14px rgba(16, 185, 129, 0.55)'
                        : isCaptureTarget
                          ? 'inset 0 0 0 3px #EF4444, inset 0 0 12px rgba(239, 68, 68, 0.45)'
                          : isLast
                            ? 'inset 0 0 0 2.5px #E6C15A'
                            : isHintFrom || isHintTo
                              ? 'inset 0 0 0 2.5px #34D399'
                              : undefined,
                  }}
                >
                  {/* Arabic rank numbers (١-٨) on left edge & Latin file letters (a-h) on bottom edge */}
                  {showRank && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-[2px] left-[3px] z-[2] text-[10px] sm:text-[11px] font-extrabold leading-none ${coordColor}`}
                    >
                      {rankLabel}
                    </span>
                  )}
                  {showFile && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-[2px] right-[3px] z-[2] text-[9px] sm:text-[10px] font-extrabold leading-none ${coordColor}`}
                    >
                      {fileLabel}
                    </span>
                  )}

                  {/* Selected emerald glow outer border overlay */}
                  {isSelected && (
                    <span
                      className="pointer-events-none absolute inset-0 z-[5] border-[2.5px] border-[#6EE7B7]/90"
                      aria-hidden="true"
                    />
                  )}

                  {/* Capture target red frame crisp accent */}
                  {isCaptureTarget && (
                    <span
                      className="pointer-events-none absolute inset-[1px] z-[6] rounded-[2px] border-[2.5px] border-[#FF6B6B]"
                      aria-hidden="true"
                    />
                  )}

                  {isHintTo && !targetMove && (
                    <span
                      className="pointer-events-none absolute inset-1 z-[6] rounded-sm border-2 border-[#34D399]"
                      aria-hidden="true"
                    />
                  )}

                  {/* Matte 3D chess piece with exact Chess Club proportions, base inside square & upward overflow */}
                  {piece && (
                    <div
                      className={`pointer-events-none absolute inset-0 z-[10] overflow-visible transition-transform duration-150 ${
                        isSelected
                          ? visualRowIdx === 7
                            ? '-translate-y-[12%] scale-[1.05]'
                            : '-translate-y-[4%] scale-[1.05]'
                          : visualRowIdx === 7
                            ? '-translate-y-[8%]'
                            : ''
                      }`}
                    >
                      <ChessPieceArt
                        type={piece.type}
                        isWhite={piece.color === 'w'}
                        selected={isSelected}
                        customFilter={
                          isDefaultChessSkin
                            ? undefined
                            : piece.color === 'w'
                              ? skin.chessSpriteWhiteFilter
                              : skin.chessSpriteBlackFilter
                        }
                        allowOverflow
                      />
                    </div>
                  )}

                  {/* Valid empty square indicator: translucent emerald green diamond (معين أخضر شفاف) */}
                  {isEmptyTarget && (
                    <span
                      className="pointer-events-none relative z-[15] h-[28%] w-[28%] rounded-full border-2 border-[#6EE7B7] shadow-[0_0_10px_rgba(16,185,129,0.75)]"
                      style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.58)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>

      {/* Promotion chooser */}
      {pendingPromo && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/65 p-4">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#24160C] border border-[#E2BC4F]/60 p-5 shadow-2xl animate-pop-in">
            <span className="text-base font-bold text-[#F5EFE0]">ترقية البيدق</span>
            <div className="flex items-center gap-3">
              {(['q', 'r', 'b', 'n'] as PieceType[]).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => {
                    const m: ChessMove = { ...pendingPromo, promotion: pt };
                    setPendingPromo(null);
                    setSelected(null);
                    onMove(m);
                  }}
                  className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#3B2414] border border-[#E2BC4F]/45 p-1 hover:bg-[#4F311B] transition-colors"
                >
                  <ChessPieceArt
                    type={pt}
                    isWhite={turnColor === 'w'}
                    theme={theme}
                    className="h-full w-full"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function getChessSummary(state: ChessState): {
  turnPlayer: PlayerNum;
  p1Score: number;
  p2Score: number;
  badge: string | null;
} {
  return {
    turnPlayer: state.turn,
    p1Score: state.capturedByP1.length,
    p2Score: state.capturedByP2.length,
    badge: state.statusText,
  };
}
