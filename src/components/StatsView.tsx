import { Trash2, Trophy } from 'lucide-react';
import { GAMES_LIST, type MatchRecord } from '../types/games';
import { computeStatsByGame } from '../utils/storage';
import { GameEmblem } from './icons/GameEmblems';
import { sfx } from '../utils/sound';

interface StatsViewProps {
  history: MatchRecord[];
  onClear: () => void;
}

export function StatsView({ history, onClear }: StatsViewProps) {
  const byGame = computeStatsByGame(history);
  const totalPlayed = history.length;
  const totalWins = history.filter((r) => r.result === 'win' || r.result === 'p1').length;
  const totalDraws = history.filter((r) => r.result === 'draw').length;
  const rank = totalWins >= 50
    ? 'سلطان المجلس'
    : totalWins >= 20
      ? 'شيخ السيجة'
      : totalWins >= 5
        ? 'حريف الحلة'
        : 'مبتدئ المجلس';

  return (
    <div className="min-h-full heritage-surface-pattern pb-24">
      <div className="mx-auto max-w-3xl px-4 pt-safe sm:px-6">
        <header className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-6 w-6 text-[#D4AF37]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#F5EFE0]">
              السجل المحلي
            </h1>
          </div>
          {totalPlayed > 0 && (
            <button
              type="button"
              onClick={() => {
                sfx.undo();
                onClear();
              }}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-[#E5B4A8] hover:bg-[#164231] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>مسح السجل</span>
            </button>
          )}
        </header>

        <section aria-label="لقبك في المجلس" className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-l from-[#164733] to-[#0D3627] px-4 py-3">
          <div>
            <p className="text-xs font-bold text-[#B6C5BC]">لقبك التراثي</p>
            <p className="mt-1 text-base font-black text-[#FFF0B3]">{rank}</p>
          </div>
          <Trophy className="h-7 w-7 text-[#D4AF37]" aria-hidden="true" />
        </section>

        {/* Compact summary row */}
        <section className="mb-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#0D3627] border border-[#D4AF37]/20 p-4 text-center">
            <div className="text-2xl font-extrabold text-[#F5EFE0] tabular-nums">{totalPlayed}</div>
            <div className="mt-0.5 text-xs font-semibold text-[#B6C5BC]">مباراة</div>
          </div>
          <div className="rounded-2xl bg-[#0D3627] border border-[#D4AF37]/20 p-4 text-center">
            <div className="text-2xl font-extrabold text-[#E8CA68] tabular-nums">{totalWins}</div>
            <div className="mt-0.5 text-xs font-semibold text-[#B6C5BC]">فوز</div>
          </div>
          <div className="rounded-2xl bg-[#0D3627] border border-[#D4AF37]/20 p-4 text-center">
            <div className="text-2xl font-extrabold text-[#F5EFE0] tabular-nums">{totalDraws}</div>
            <div className="mt-0.5 text-xs font-semibold text-[#B6C5BC]">تعادل</div>
          </div>
        </section>

        {/* Per-game breakdown */}
        <section className="divide-y divide-[#D4AF37]/12 rounded-2xl bg-[#0D3627] border border-[#D4AF37]/20 overflow-hidden">
          {GAMES_LIST.map((game) => {
            const st = byGame[game.id];
            return (
              <div
                key={game.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GameEmblem gameId={game.id} size={40} />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#F5EFE0] truncate">
                      {game.name}
                    </div>
                    <div className="text-xs text-[#9DB2A6] tabular-nums">
                      {st.played} مباراة
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-bold tabular-nums shrink-0">
                  <span className="text-[#E8CA68]">{st.wins} فوز</span>
                  <span className="text-[#D4AF37]/30">·</span>
                  <span className="text-[#C5D3CB]">{st.draws} تعادل</span>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
