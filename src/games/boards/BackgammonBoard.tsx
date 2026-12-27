import { useEffect, useState } from 'react';
import { Dices } from 'lucide-react';
import type { PieceTheme } from '../../types/games';
import {
  getBackgammonValidMoves,
  type BackgammonMove,
  type BackgammonState,
} from '../backgammon';
import { DiceCube } from '../../components/art/DiceCube';

interface BackgammonBoardProps {
  state: BackgammonState;
  theme: PieceTheme;
  disabled: boolean;
  hint: BackgammonMove | null;
  onRoll: () => void;
  onMove: (move: BackgammonMove) => void;
}

function DieFace({ value }: { value: number }) {
  const [rolling, setRolling] = useState(true);

  useEffect(() => {
    setRolling(true);
    const timeout = window.setTimeout(() => setRolling(false), 460);
    return () => window.clearTimeout(timeout);
  }, [value]);

  return (
    <span role="img" className="flex h-10 w-10 items-center justify-center" aria-label={`نرد ${value}`}>
      <DiceCube value={value} rolling={rolling} />
    </span>
  );
}

export function BackgammonBoard({
  state,
  theme,
  disabled,
  hint,
  onRoll,
  onMove,
}: BackgammonBoardProps) {
  const [selectedFrom, setSelectedFrom] = useState<number | 'bar' | null>(null);

  useEffect(() => {
    const barCount = state.turn === 1 ? state.bar.p1 : state.bar.p2;
    if (barCount > 0 && state.rolledThisTurn && !disabled) {
      setSelectedFrom('bar');
    } else {
      setSelectedFrom(null);
    }
  }, [state.turn, state.bar.p1, state.bar.p2, state.rolledThisTurn, state.movesLeft.length, disabled]);

  const validMoves = disabled || state.winner ? [] : getBackgammonValidMoves(state);
  const targetsForSelected =
    selectedFrom !== null
      ? validMoves.filter((m) => m.from === selectedFrom)
      : [];

  const handlePointClick = (idx: number) => {
    if (disabled || state.winner || !state.rolledThisTurn) return;

    const targetMove = targetsForSelected.find((m) => m.to === idx);
    if (targetMove) {
      onMove(targetMove);
      setSelectedFrom(null);
      return;
    }

    const canSelect = validMoves.some((m) => m.from === idx);
    if (canSelect) {
      setSelectedFrom(idx === selectedFrom ? null : idx);
    } else {
      setSelectedFrom(null);
    }
  };

  const canBearOff = targetsForSelected.some((m) => m.to === 'off');

  const handleBearOff = () => {
    if (!canBearOff) return;
    const mv = targetsForSelected.find((m) => m.to === 'off');
    if (mv) {
      onMove(mv);
      setSelectedFrom(null);
    }
  };

  // Top row left-to-right: 12..17 | BAR | 18..23
  // Bottom row left-to-right: 11..6 | BAR | 5..0
  const topLeft = [12, 13, 14, 15, 16, 17];
  const topRight = [18, 19, 20, 21, 22, 23];
  const botLeft = [11, 10, 9, 8, 7, 6];
  const botRight = [5, 4, 3, 2, 1, 0];

  const renderPoint = (idx: number, isTop: boolean) => {
    const val = state.points[idx];
    const owner = val > 0 ? 1 : val < 0 ? 2 : 0;
    const count = Math.abs(val);
    const showMax = Math.min(count, 5);
    const isSelected = selectedFrom === idx;
    const isTarget = targetsForSelected.some((m) => m.to === idx);
    const isHintFrom = hint?.from === idx;
    const isHintTo = hint?.to === idx;
    const triColor = idx % 2 === 0 ? theme.squareDark : theme.squareLight;

    return (
      <button
        key={idx}
        type="button"
        onClick={() => handlePointClick(idx)}
        className={`relative flex h-full w-full flex-col items-center ${
          isTop ? 'justify-start pt-0.5' : 'justify-end pb-0.5'
        } focus-visible:outline-none`}
      >
        {/* Triangle background */}
        <svg
          viewBox="0 0 40 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <polygon
            points={isTop ? '2,0 38,0 20,108' : '2,120 38,120 20,12'}
            fill={isHintTo || isHintFrom ? '#E8CA68' : triColor}
            fillOpacity={isHintTo || isHintFrom ? 0.65 : idx % 2 === 0 ? 0.92 : 0.78}
            stroke={isTarget ? '#F6D365' : 'none'}
            strokeWidth="2.5"
          />
        </svg>

        {/* Target highlight dot */}
        {isTarget && (
          <span
            className={`absolute ${
              isTop ? 'bottom-1.5' : 'top-1.5'
            } z-20 h-3 w-3 rounded-full bg-[#F6D365] ring-2 ring-[#0A2E20]`}
          />
        )}

        {/* Stacked checkers */}
        <div
          className={`relative z-10 flex w-full flex-col items-center ${
            isTop ? 'flex-col' : 'flex-col-reverse'
          } gap-[1px]`}
        >
          {Array.from({ length: showMax }, (_, i) => {
            const isTopPiece = i === showMax - 1;
            return (
              <span
                key={i}
                className={`flex aspect-square w-[82%] max-w-[34px] items-center justify-center rounded-full border-2 text-[10px] font-extrabold shadow-md ${
                  isSelected && isTopPiece ? 'scale-110 ring-2 ring-[#FFF3BF]' : ''
                }`}
                style={{
                  backgroundColor: owner === 1 ? theme.p1Fill : theme.p2Fill,
                  borderColor: owner === 1 ? theme.p1Border : theme.p2Border,
                  color: owner === 1 ? theme.p1Text : theme.p2Text,
                }}
              >
                {count > 5 && isTopPiece ? count : ''}
              </span>
            );
          })}
        </div>
      </button>
    );
  };

  return (
    <div className="flex w-full max-w-[min(97vw,760px)] flex-col items-center gap-3">
      {/* Dice & Roll / Off strip */}
      <div className="flex w-full items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 text-xs font-bold text-[#C9D6CE] tabular-nums">
          <span>خارج العاج: {state.off.p1}/15</span>
          <span className="text-[#D4AF37]/40">·</span>
          <span>الأبنوس: {state.off.p2}/15</span>
        </div>

        <div className="flex items-center gap-2">
          {!state.rolledThisTurn && !state.winner && !disabled ? (
            <button
              type="button"
              onClick={onRoll}
              className="flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-sm font-bold text-[#0A2E20] shadow-md transition-transform active:scale-95"
            >
              <Dices className="h-4 w-4" />
              <span>ارمِ النرد</span>
            </button>
          ) : state.dice ? (
            <div className="flex items-center gap-2">
              <div className={state.movesLeft.includes(state.dice[0]) ? 'opacity-100' : 'opacity-35'}>
                <DieFace value={state.dice[0]} />
              </div>
              <div className={state.movesLeft.includes(state.dice[1]) ? 'opacity-100' : 'opacity-35'}>
                <DieFace value={state.dice[1]} />
              </div>
            </div>
          ) : (
            <span className="text-xs font-semibold text-[#C5D3CB]">انتظار النرد...</span>
          )}
        </div>
      </div>

      {/* Heritage Backgammon Board */}
      <div
        dir="ltr"
        className="relative grid w-full aspect-[1.45/1] max-h-[var(--game-board-max-height)] grid-cols-[6fr_0.9fr_6fr] overflow-hidden rounded-2xl border-[3px] shadow-[0_14px_38px_rgba(0,0,0,0.48)]"
        style={{
          backgroundColor: theme.boardFelt,
          borderColor: theme.boardBorder,
        }}
      >
        {/* Left half */}
        <div className="grid grid-rows-2 gap-4 p-1.5 sm:p-2">
          <div className="grid grid-cols-6 gap-0.5">{topLeft.map((i) => renderPoint(i, true))}</div>
          <div className="grid grid-cols-6 gap-0.5">{botLeft.map((i) => renderPoint(i, false))}</div>
        </div>

        {/* Center Bar */}
        <button
          type="button"
          onClick={() => {
            const myBar = state.turn === 1 ? state.bar.p1 : state.bar.p2;
            if (!disabled && myBar > 0 && state.rolledThisTurn) setSelectedFrom('bar');
          }}
          className="flex flex-col items-center justify-center gap-2 border-x-2"
          style={{
            backgroundColor: theme.boardFrame,
            borderColor: theme.boardBorder,
          }}
          aria-label="العارضة الوسطى"
        >
          {state.bar.p2 > 0 && (
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold"
              style={{
                backgroundColor: theme.p2Fill,
                borderColor: theme.p2Border,
                color: theme.p2Text,
              }}
            >
              {state.bar.p2}
            </span>
          )}
          {state.bar.p1 > 0 && (
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 text-[11px] font-bold"
              style={{
                backgroundColor: theme.p1Fill,
                borderColor: theme.p1Border,
                color: theme.p1Text,
              }}
            >
              {state.bar.p1}
            </span>
          )}
        </button>

        {/* Right half */}
        <div className="grid grid-rows-2 gap-4 p-1.5 sm:p-2">
          <div className="grid grid-cols-6 gap-0.5">{topRight.map((i) => renderPoint(i, true))}</div>
          <div className="grid grid-cols-6 gap-0.5">{botRight.map((i) => renderPoint(i, false))}</div>
        </div>
      </div>

      {/* Bear-off button appears whenever a selected checker can exit */}
      {canBearOff && (
        <button
          type="button"
          onClick={handleBearOff}
          className="rounded-xl bg-[#D4AF37] px-5 py-2 text-sm font-bold text-[#0A2E20] shadow-md transition-transform active:scale-95 animate-pop-in"
        >
          إخراج الحجر
        </button>
      )}
    </div>
  );
}
