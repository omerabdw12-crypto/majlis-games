import { useEffect, useState } from 'react';
import type { PieceTheme } from '../../types/games';
import type { GameSkin } from '../../data/skins';
import {
  getSafarjatValidMoves,
  type SafarjatMove,
  type SafarjatState,
} from '../safarjat';
import { Board25DFrame } from '../../components/art/Board25DFrame';
import { CowrieShellArt, RiverPebbleArt } from '../../components/art/GamePieces25D';

interface SafarjatBoardProps {
  state: SafarjatState;
  theme: PieceTheme;
  skin?: GameSkin;
  isTilted?: boolean;
  disabled: boolean;
  hint: SafarjatMove | null;
  onMove: (move: SafarjatMove) => void;
}

const COORDS: [number, number][] = [
  [72, 72], [200, 72], [328, 72],
  [72, 200], [200, 200], [328, 200],
  [72, 328], [200, 328], [328, 328],
];

const LINES: [number, number][] = [
  [0, 2], [3, 5], [6, 8],
  [0, 6], [1, 7], [2, 8],
  [0, 8], [2, 6],
];

export function SafarjatBoard({
  state,
  theme,
  skin,
  isTilted = true,
  disabled,
  hint,
  onMove,
}: SafarjatBoardProps) {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [state.turn]);

  const validMoves = disabled || state.winner ? [] : getSafarjatValidMoves(state);
  const targets =
    selected !== null
      ? validMoves.filter((m) => m.from === selected).map((m) => m.to)
      : [];

  const handleClick = (idx: number) => {
    if (disabled || state.winner) return;

    if (selected !== null && targets.includes(idx)) {
      onMove({ from: selected, to: idx });
      setSelected(null);
      return;
    }

    if (state.board[idx] === state.turn) {
      setSelected(idx);
    } else {
      setSelected(null);
    }
  };

  return (
    <div className="flex w-full max-w-[min(92vw,var(--game-board-max-height),460px)] flex-col items-center gap-2.5">
      <span className="text-xs font-bold text-[#E8CA68]">
        صفّ 3 أحجار في خط مستقيم خارج صف البداية
      </span>

      <Board25DFrame
        theme={theme}
        isTilted={isTilted}
        goldTrimOverride={skin?.boardBorder}
        innerClassName="p-2 sm:p-3"
      >
        <div
          className={`relative w-full aspect-square ${isTilted ? 'piece-plane-3d' : ''}`}
          style={{
            background: `radial-gradient(circle at 48% 36%, color-mix(in srgb, ${theme.boardFelt} 82%, #fff 18%) 0%, ${theme.boardFelt} 55%, ${theme.boardFrame} 100%)`,
          }}
        >
          {/* SVG carved brass rails & golden node sockets */}
          <svg viewBox="0 0 400 400" className="h-full w-full select-none">
            <defs>
              <linearGradient id="sf-rail" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF0B8" />
                <stop offset="50%" stopColor={theme.boardBorder} />
                <stop offset="100%" stopColor="#6F4F0D" />
              </linearGradient>
              <radialGradient id="sf-cup" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#071911" />
                <stop offset="72%" stopColor="#123828" />
                <stop offset="100%" stopColor={theme.boardBorder} />
              </radialGradient>
            </defs>

            {/* Decorative inlaid octagon medallion */}
            <rect
              x="36"
              y="36"
              width="328"
              height="328"
              rx="28"
              fill={theme.boardFrame}
              fillOpacity="0.34"
              stroke="url(#sf-rail)"
              strokeOpacity="0.45"
              strokeWidth="2.5"
            />
            <rect
              x="46"
              y="46"
              width="308"
              height="308"
              rx="22"
              fill="none"
              stroke="url(#sf-rail)"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />

            {/* Carved recessed shadows under brass rails */}
            {LINES.map(([a, b], i) => (
              <g key={i}>
                <line
                  x1={COORDS[a][0]}
                  y1={COORDS[a][1] + 4}
                  x2={COORDS[b][0]}
                  y2={COORDS[b][1] + 4}
                  stroke="#000000"
                  strokeOpacity="0.45"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <line
                  x1={COORDS[a][0]}
                  y1={COORDS[a][1]}
                  x2={COORDS[b][0]}
                  y2={COORDS[b][1]}
                  stroke="url(#sf-rail)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <line
                  x1={COORDS[a][0]}
                  y1={COORDS[a][1] - 1.5}
                  x2={COORDS[b][0]}
                  y2={COORDS[b][1] - 1.5}
                  stroke="#FFF7D6"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Glowing winning alignment beam */}
            {state.winningLine.length === 3 && (
              <line
                x1={COORDS[state.winningLine[0]][0]}
                y1={COORDS[state.winningLine[0]][1]}
                x2={COORDS[state.winningLine[2]][0]}
                y2={COORDS[state.winningLine[2]][1]}
                stroke="#FFF5B8"
                strokeWidth="16"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
            )}

            {/* Golden socket cups */}
            {COORDS.map(([cx, cy], idx) => {
              const isHintFrom = hint?.from === idx;
              const isHintTo = hint?.to === idx;
              const isLast = state.lastMove?.from === idx || state.lastMove?.to === idx;
              const isTarget = targets.includes(idx);
              const isWin = state.winningLine.includes(idx);
              return (
                <g key={idx}>
                  <circle cx={cx} cy={cy + 3} r="28" fill="rgba(0,0,0,0.48)" />
                  {isLast && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="33"
                      fill="none"
                      stroke="#F6D365"
                      strokeWidth="3.5"
                      strokeOpacity="0.88"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r="26"
                    fill="url(#sf-cup)"
                    stroke={
                      isHintTo || isHintFrom
                        ? '#6EE7B7'
                        : isTarget || isWin || isLast
                          ? '#FFF3BF'
                          : 'url(#sf-rail)'
                    }
                    strokeWidth={isTarget || isHintTo || isHintFrom || isWin || isLast ? 4.8 : 3.2}
                  />
                  {isTarget && state.board[idx] === 0 && (
                    <circle cx={cx} cy={cy} r="10.5" fill="#F6D365" />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive overlay buttons with glossy Cowrie & Ivory Pebble art */}
          {COORDS.map(([cx, cy], idx) => {
            const val = state.board[idx];
            const isSelected = selected === idx;
            const isWin = state.winningLine.includes(idx);

            return (
              <button
                key={idx}
                type="button"
                disabled={disabled || Boolean(state.winner)}
                onClick={() => handleClick(idx)}
                aria-label={`موقع ${idx + 1}`}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none ${
                  isTilted ? 'piece-plane-3d' : ''
                }`}
                style={{
                  left: `${(cx / 400) * 100}%`,
                  top: `${(cy / 400) * 100}%`,
                  width: '24%',
                  height: '24%',
                }}
              >
                {val !== 0 && isTilted && (
                  <span
                    className="piece-cast-shadow bottom-[10%] left-[12%] h-[62%] w-[78%]"
                    aria-hidden="true"
                  />
                )}
                {val === 1 && (
                  <div
                    className={`relative z-10 flex h-full w-full items-center justify-center ${
                      isTilted
                        ? isSelected || isWin
                          ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                          : 'piece-stand-low-3d'
                        : ''
                    }`}
                  >
                    <CowrieShellArt
                      theme={theme}
                      selected={isSelected || isWin}
                      className="h-full w-full"
                    />
                  </div>
                )}
                {val === 2 && (
                  <div
                    className={`relative z-10 flex h-full w-full items-center justify-center ${
                      isTilted
                        ? isSelected || isWin
                          ? 'piece-stand-low-3d piece-stand-low-3d-selected'
                          : 'piece-stand-low-3d'
                        : ''
                    }`}
                  >
                    <RiverPebbleArt
                      theme={theme}
                      isIvory={!skin || skin.id === 'safarjat_01' || skin.id === 'safarjat_06'}
                      selected={isSelected || isWin}
                      className="h-full w-full"
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </Board25DFrame>
    </div>
  );
}
