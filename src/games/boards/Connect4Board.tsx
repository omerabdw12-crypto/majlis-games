import { C4_COLS, C4_ROWS, type Connect4State } from '../connect4';
import type { PieceTheme } from '../../types/games';
import type { GameSkin } from '../../data/skins';
import { Connect4DiscArt } from '../../components/art/GamePieces25D';

interface Connect4BoardProps {
  state: Connect4State;
  theme: PieceTheme;
  skin?: GameSkin;
  isTilted?: boolean;
  disabled: boolean;
  hintCol: number | null;
  onMove: (col: number) => void;
}

export function Connect4Board({
  state,
  theme,
  skin,
  isTilted = true,
  disabled,
  hintCol,
  onMove,
}: Connect4BoardProps) {
  const isWinning = (r: number, c: number) =>
    state.winningCells.some(([wr, wc]) => wr === r && wc === c);

  const goldTrim = skin?.boardBorder ?? '#E2BC4F';

  return (
    <div className="flex w-full max-w-[min(95vw,var(--game-board-max-height),510px)] flex-col items-center gap-1.5">
      {/* Column drop indicators */}
      <div dir="ltr" className="grid w-full grid-cols-7 gap-1.5 px-3 sm:gap-2 sm:px-4">
        {Array.from({ length: C4_COLS }, (_, c) => {
          const full = state.board[0][c] !== 0;
          const isHint = hintCol === c;
          return (
            <button
              key={c}
              type="button"
              disabled={disabled || full || Boolean(state.winner)}
              onClick={() => onMove(c)}
              aria-label={`إسقاط في العمود ${c + 1}`}
              className="flex h-8 items-center justify-center rounded-lg transition-colors"
            >
              <span
                className={`h-3.5 w-3.5 rounded-full transition-all duration-150 ${
                  isHint
                    ? 'scale-125 shadow-[0_0_14px_#F6D365]'
                    : full || disabled || state.winner
                      ? 'opacity-0'
                      : 'opacity-70 hover:opacity-100 hover:scale-110'
                }`}
                style={{
                  background: isHint
                    ? 'radial-gradient(circle at 35% 30%, #FFF7CC 0%, #F6D365 70%, #9E7313 100%)'
                    : 'radial-gradient(circle at 35% 30%, #F5DC84 0%, #A98120 100%)',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Isometric Table Pedestal + Vertical Carved Wooden Connect-4 Rack */}
      <div
        className="relative flex w-full flex-col items-center pb-10"
        style={{ perspective: '900px', perspectiveOrigin: '50% 44%' }}
      >
        {/* Main upright rack sitting on top of the tilted table slab */}
        <div
          dir="ltr"
          className="relative z-10 grid w-full grid-cols-7 gap-1.5 rounded-[22px] p-2.5 sm:gap-2 sm:p-3.5 transition-transform duration-300"
          style={{
            transform: isTilted ? 'rotateX(12deg) translateZ(16px)' : undefined,
            transformOrigin: 'center bottom',
            background: `linear-gradient(155deg, color-mix(in srgb, ${theme.boardFrame} 76%, #ffe6b8 24%) 0%, ${theme.boardFrame} 42%, color-mix(in srgb, ${theme.boardFrame} 62%, #000 38%) 100%)`,
            boxShadow: `
              0 0 0 3px ${goldTrim},
              0 0 0 5.5px #211309,
              inset 0 2px 2px rgba(255,248,214,0.4),
              inset 0 -4px 8px rgba(0,0,0,0.6),
              0 22px 34px rgba(0,0,0,0.62)
            `,
          }}
        >
          {Array.from({ length: C4_ROWS }, (_, r) =>
            Array.from({ length: C4_COLS }, (_, c) => {
              const val = state.board[r][c];
              const win = isWinning(r, c);
              const last = state.lastMove?.[0] === r && state.lastMove?.[1] === c;
              const full = state.board[0][c] !== 0;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={disabled || full || Boolean(state.winner)}
                  onClick={() => onMove(c)}
                  className="relative flex aspect-square items-center justify-center rounded-full focus-visible:outline-none"
                  style={{
                    background:
                      hintCol === c && val === 0
                        ? 'radial-gradient(circle at 50% 60%, rgba(110, 231, 183, 0.36) 0%, #05160F 78%)'
                        : 'radial-gradient(circle at 50% 62%, #071d14 0%, #030d09 78%)',
                    boxShadow: last
                      ? `inset 0 4px 10px rgba(0,0,0,0.7), 0 0 0 3px #FFE68C, 0 0 16px rgba(246, 211, 101, 0.82)`
                      : hintCol === c && val === 0
                        ? `inset 0 5px 12px rgba(0,0,0,0.8), 0 0 0 2.5px #6EE7B7`
                        : `inset 0 5px 12px rgba(0,0,0,0.85), 0 0 0 1.8px ${goldTrim}99, 0 2px 0 rgba(255,240,190,0.25)`,
                  }}
                >
                  {val !== 0 && (
                    <div
                      className={`h-[92%] w-[92%] drop-shadow-[0_3px_5px_rgba(0,0,0,0.55)] ${
                        last ? 'animate-piece-drop' : ''
                      } ${win ? 'scale-105 drop-shadow-[0_0_12px_rgba(255,240,160,0.88)]' : ''}`}
                    >
                      <Connect4DiscArt
                        isP1={val === 1}
                        theme={theme}
                        motif={skin?.motif}
                        win={win}
                        className="h-full w-full"
                      />
                    </div>
                  )}
                </button>
              );
            }),
          )}
        </div>

        {/* Thick extruded isometric wooden table slab underneath the rack (perspective: 900px; rotateX(38deg)) */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mt-5 w-[108%] transition-transform duration-300"
          style={{
            transform: isTilted ? 'rotateX(38deg)' : 'rotateX(0deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Top tabletop slab surface */}
          <div
            className="h-14 rounded-[18px]"
            style={{
              background: `linear-gradient(180deg, color-mix(in srgb, ${theme.boardFrame} 82%, #ffe2a8 18%) 0%, ${theme.boardFrame} 65%, #160c05 100%)`,
              boxShadow: `0 0 0 2.5px ${goldTrim}, 0 0 0 5px #1a1007, 0 26px 40px rgba(0,0,0,0.8)`,
            }}
          >
            {/* Long soft shadow cast backward behind the standing rack onto the tabletop */}
            <div className="mx-auto mt-1 h-7 w-[92%] rounded-full bg-black/70 blur-md" />
          </div>

          {/* Thick front extruded wooden apron */}
          {isTilted && (
            <div
              className="h-8 origin-top rounded-b-[14px]"
              style={{
                transform: 'rotateX(-90deg)',
                background: `linear-gradient(180deg, #4b2d15 0%, ${theme.boardFrame} 45%, #140a04 100%)`,
                borderTop: `2px solid ${goldTrim}`,
                borderBottom: `2px solid #7A5810`,
                boxShadow: 'inset 0 3px 8px rgba(255,235,175,0.2)',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
