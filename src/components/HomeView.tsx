import { useState } from 'react';
import { Coins, Gift, Share2, WifiOff } from 'lucide-react';
import { GAMES_LIST, type GameId } from '../types/games';
import type { InviteRedemptionResult, SavedOfflineMatch } from '../utils/storage';
import { sfx } from '../utils/sound';
import { BrandLogo, GameEmblem } from './icons/GameEmblems';

interface HomeViewProps {
  coins: number;
  inviteCode: string;
  onOpenShop: () => void;
  onSelectGame: (gameId: GameId) => void;
  onRedeemInvite: (code: string) => InviteRedemptionResult;
  savedMatch: SavedOfflineMatch | null;
  onResumeSavedMatch: () => void;
}

const SUDANESE_IDS = new Set<GameId>(['seega', 'safarjat', 'kalb_tafar']);

export function HomeView({
  coins,
  inviteCode,
  onOpenShop,
  onSelectGame,
  onRedeemInvite,
  savedMatch,
  onResumeSavedMatch,
}: HomeViewProps) {
  const [shareMessage, setShareMessage] = useState('');
  const [friendCode, setFriendCode] = useState('');
  const sudaneseGames = GAMES_LIST.filter((g) => SUDANESE_IDS.has(g.id));
  const classicGames = GAMES_LIST.filter((g) => !SUDANESE_IDS.has(g.id));

  const shareInvite = () => {
    const text = `انضم إليّ في مجلس الألعاب! استخدم كود الدعوة ${inviteCode} لتحصل على 500 كوينز.\n${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const redeemInvite = () => {
    const result = onRedeemInvite(friendCode);
    const messages: Record<InviteRedemptionResult, string> = {
      success: 'تم قبول الدعوة وإضافة 500 كوينز إلى رصيدك!',
      invalid: 'تحقق من كود الدعوة وحاول مرة أخرى.',
      self: 'لا يمكنك استخدام كود دعوتك الخاص.',
      'already-redeemed': 'سبق أن استخدمت كود دعوة على هذا الجهاز.',
    };
    setShareMessage(messages[result]);
    if (result === 'success') setFriendCode('');
  };

  const shareApp = async () => {
    const shareData = {
      title: 'مجلس الألعاب',
      text: 'ألعاب سودانية وعالمية تجمعنا في مجلس واحد!',
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.error('Unable to share the app', error);
        setShareMessage('تعذرت مشاركة التطبيق. حاول مرة أخرى.');
      }
      return;
    }

    if (!navigator.clipboard) {
      setShareMessage('المشاركة غير متاحة على هذا الجهاز.');
      return;
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareMessage('تم نسخ رابط التطبيق لمشاركته.');
    } catch (error) {
      console.error('Unable to copy the app link', error);
      setShareMessage('تعذر نسخ رابط التطبيق. حاول مرة أخرى.');
    }
  };

  return (
    <div className="min-h-full heritage-surface-pattern pb-24">
      <div className="mx-auto max-w-5xl px-4 pt-safe sm:px-6">
        {/* Clean compact header with live Coin Balance */}
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <BrandLogo size={40} />
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#F5EFE0] whitespace-nowrap">
              مجلس الألعاب
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                void shareApp();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#0D3627] px-2.5 py-1.5 text-xs font-extrabold text-[#F5DC84] transition-colors hover:border-[#F5DC84]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>شارك التطبيق</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onOpenShop();
              }}
              aria-label="الرصيد وفتح المتجر"
              className="flex items-center gap-1.5 rounded-xl bg-[#0D3627] border border-[#D4AF37]/35 px-3 py-1.5 text-sm font-extrabold text-[#F5DC84] tabular-nums hover:border-[#F5DC84] transition-colors"
            >
              <Coins className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{coins}</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#C9D6CE] whitespace-nowrap">
              <WifiOff className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>أوفلاين</span>
            </div>
          </div>
        </header>
        {shareMessage && (
          <p role="status" className="mb-3 text-center text-xs font-semibold text-[#F5DC84]">
            {shareMessage}
          </p>
        )}

        <section
          aria-label="دعوة الأصدقاء"
          className="mb-5 grid gap-3 rounded-2xl border border-[#D4AF37]/35 bg-[#0D3627]/90 p-4 sm:grid-cols-2"
        >
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#FFE89C]">ادعُ أصدقاءك واكسبوا معاً</p>
            <p className="mt-1 text-xs font-semibold text-[#C9D6CE]">
              كودك: <bdi className="font-black tracking-widest text-[#FFF0B3]">{inviteCode}</bdi>
            </p>
            <button
              type="button"
              onClick={shareInvite}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#25A25A]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              ادعُ صديقاً عبر واتساب
            </button>
          </div>
          <form
            className="flex flex-col justify-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              redeemInvite();
            }}
          >
            <label htmlFor="friend-invite-code" className="text-xs font-bold text-[#E8D9AC]">
              أدخل كود صديق لتحصل على 500 كوينز
            </label>
            <div className="flex gap-2">
              <input
                id="friend-invite-code"
                value={friendCode}
                onChange={(event) => setFriendCode(event.target.value.toUpperCase())}
                maxLength={8}
                autoComplete="off"
                dir="ltr"
                className="min-w-0 flex-1 rounded-xl border border-[#D4AF37]/40 bg-[#071F16] px-3 py-2 text-center font-bold tracking-widest text-[#FFF0B3] outline-none focus:border-[#FFE89C]"
                placeholder="كود الدعوة"
              />
              <button
                type="submit"
                disabled={!friendCode.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#D4AF37] px-3 py-2 text-xs font-extrabold text-[#0A2E20] disabled:opacity-50"
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                استبدال
              </button>
            </div>
          </form>
        </section>

        <section
          aria-label="مرحباً بك في مجلس الألعاب"
          className="relative mb-6 overflow-hidden rounded-[26px] border border-[#D4AF37]/55 px-5 py-4 shadow-[0_16px_34px_rgba(0,0,0,0.38)]"
          style={{
            background:
              'radial-gradient(ellipse at 82% 18%, rgba(212,175,55,0.22), transparent 38%), linear-gradient(115deg, #0B2B20 0%, #154832 58%, #3B2414 100%)',
          }}
        >
          <div className="pointer-events-none absolute inset-2 rounded-[19px] border border-[#E8CA68]/15" aria-hidden="true" />
          <div className="relative flex items-center justify-between gap-3">
            <div className="max-w-[72%]">
              <p className="mb-1 text-[10px] font-extrabold tracking-[0.18em] text-[#E8CA68]">
                أَهْلًا بِكَ فِي مَجْلِسِنَا
              </p>
              <h2 className="text-lg font-black leading-tight text-[#FFF0BD] sm:text-xl">
                ألعاب تجمعنا
              </h2>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-[#C4D5CB]">
                تراث سوداني وألعاب عالمية، في مجلس واحد.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-[#D4AF37]/35 bg-[#071F16]/45 p-1.5 shadow-inner">
              <GameEmblem gameId="chess" size={70} />
            </div>
          </div>
          <div className="relative mt-3 flex flex-wrap gap-2 text-[10px] font-bold text-[#E8D9AC]">
            <span className="rounded-full border border-[#D4AF37]/25 bg-black/15 px-2.5 py-1">٩ ألعاب</span>
            <span className="rounded-full border border-[#D4AF37]/25 bg-black/15 px-2.5 py-1">ضد الكمبيوتر أو الأصدقاء</span>
          </div>
        </section>

        {savedMatch && (
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onResumeSavedMatch();
            }}
            className="mb-6 flex w-full items-center justify-between gap-3 rounded-2xl border border-[#F5DC84]/55 bg-[#0D3627] px-4 py-3 text-right shadow-lg"
          >
            <span>
              <span className="block text-sm font-extrabold text-[#FFF0B3]">أكمل مباراتك المحفوظة</span>
              <span className="mt-1 block text-xs font-semibold text-[#C9D6CE]">
                {GAMES_LIST.find((game) => game.id === savedMatch.gameId)?.name ?? 'لعبتك'} · حُفظت تلقائياً
              </span>
            </span>
            <span className="rounded-xl bg-[#D4AF37] px-4 py-2 text-sm font-black text-[#0A2E20]">استكمال</span>
          </button>
        )}

        {/* Featured Sudanese Heritage Games — tapping any game opens the Pre-Game Setup flow */}
        <section aria-label="الألعاب السودانية الشعبية" className="mb-6 pt-1">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#E8CA68]">
            <span>ألعاب سودانية شعبية</span>
            <span className="h-px flex-1 bg-[#D4AF37]/20" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {sudaneseGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => {
                  sfx.tap();
                  onSelectGame(game.id);
                }}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-[#134A35] to-[#0B2F21] px-2.5 py-4 sm:p-5 text-center border border-[#D4AF37]/40 shadow-[0_10px_24px_rgba(0,0,0,0.34)] transition-all duration-150 hover:border-[#F5DC84] hover:from-[#17583F] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
              >
                <div className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105">
                  <GameEmblem gameId={game.id} size={96} />
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-sm sm:text-lg font-extrabold text-[#F5EFE0] leading-tight">
                    {game.name}
                  </h2>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Classic World Board Games */}
        <section aria-label="الألعاب الكلاسيكية">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#B8C8BE]">
            <span>ألعاب كلاسيكية</span>
            <span className="h-px flex-1 bg-[#D4AF37]/15" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {classicGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => {
                  sfx.tap();
                  onSelectGame(game.id);
                }}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl bg-[#0D3627] p-4 text-center border border-[#D4AF37]/20 shadow-[0_8px_18px_rgba(0,0,0,0.28)] transition-all duration-150 hover:border-[#D4AF37]/65 hover:bg-[#114230] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
              >
                <div className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105">
                  <GameEmblem gameId={game.id} size={86} />
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-base font-extrabold text-[#F5EFE0] leading-tight">
                    {game.name}
                  </h2>
                  <p className="text-xs font-medium text-[#B8C8BE]">
                    {game.shortTag}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
        <footer className="pt-6 text-center">
          <a href="/privacy.html" className="text-xs font-semibold text-[#B8C8BE] underline decoration-[#D4AF37]/40 underline-offset-4 hover:text-[#F5DC84]">
            سياسة الخصوصية
          </a>
        </footer>
      </div>
    </div>
  );
}
