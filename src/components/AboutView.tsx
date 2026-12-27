import { useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, Mail, Share2, Sparkles } from 'lucide-react';
import type { GameId } from '../types/games';
import { PLAYER_AVATARS, type PlayerAvatar } from '../utils/storage';
import { sfx } from '../utils/sound';
import { BrandLogo, GameEmblem } from './icons/GameEmblems';

interface HeritageEntry {
  id: GameId;
  title: string;
  history: string;
  places: string;
  customs: string;
}

const HERITAGE_ENTRIES: HeritageEntry[] = [
  {
    id: 'seega',
    title: 'السيجة',
    history: 'السيجة من الألعاب اللوحية المتوارثة في السودان، وتُنسب في الذاكرة الشعبية إلى مجالس أهل السودان. لا يتوفر توثيق موثوق يحدد تاريخاً واحداً لنشأتها أو مخترعاً بعينه؛ وتختلف تفاصيلها وأسماؤها باختلاف المناطق.',
    places: 'تُمارَس في بعض البيئات الريفية والبدوية، كما تُلعب في الأحياء والمجالس بالمدن. ينتقل شكل الرقعة وقواعد اللعب غالباً بالتعلّم والمشاهدة بين الأجيال.',
    customs: 'يرسم اللاعبون الرقعة على الرمل أو التراب، وقد يستعملون الحصى أو نوى التمر أو الودع قطعاً للعب. وترافقها جلسة ودّية وتحدٍّ لفظي خفيف بين المتنافسين.',
  },
  {
    id: 'safarjat',
    title: 'صفرجت',
    history: 'صفرجت لعبة شعبية تُعرف في السودان وتُمارَس على رقعة مرسومة بخطوط. لا تتوفر مراجع كافية لتأريخ ظهورها أو حصر أصلها في مدينة أو قبيلة محددة، لذلك تُعرض هنا بوصفها جزءاً من الموروث الشفهي المحلي.',
    places: 'تُروى ممارستها في التجمعات العائلية والأحياء، في القرى والمدن، كما تناسب رسم الرقعة على الأرض في الرحلات والجلسات المفتوحة.',
    customs: 'تُرسم خطوط الرقعة على التراب أو لوح بسيط، وتُستخدم قطع صغيرة متاحة مثل الحصى. يتعلم الصغار اللعب من الكبار، وتدور الجولة عادةً وسط التشجيع والمزاح.',
  },
  {
    id: 'kalb_tafar',
    title: 'كلب طفر',
    history: 'كلب طفر اسم متداول للعبة قفز وأسر شعبية في السودان. تعتمد معرفة تفاصيل تاريخها على الرواية الشفهية؛ ولا توجد معلومات موثقة كافية لتحديد زمن نشأتها أو مكان واحد بوصفه أصلها.',
    places: 'تُمارَس في جلسات الأحياء والتجمعات الريفية والبدوية، وتناسب المساحات التي يمكن رسم شبكة مربعات فيها على الأرض.',
    customs: 'يُخطّ اللاعبون مربعات الرقعة على التراب ويختارون أحجاراً صغيرة للعب. ويُضفي التشجيع والتعليق المرح على القفزات والأسر جزءاً من متعة الجلسة.',
  },
];

interface AboutViewProps {
  playerName: string;
  playerAvatar: PlayerAvatar;
  onPlayerNameChange: (name: string) => void;
  onPlayerAvatarChange: (avatar: PlayerAvatar) => void;
  onSelectGame: (gameId: GameId) => void;
}

export function AboutView({
  playerName,
  playerAvatar,
  onPlayerNameChange,
  onPlayerAvatarChange,
  onSelectGame,
}: AboutViewProps) {
  const [selectedEntry, setSelectedEntry] = useState<HeritageEntry | null>(null);

  if (selectedEntry) {
    return (
      <div className="min-h-full heritage-surface-pattern pb-24">
        <div className="mx-auto max-w-3xl px-4 pt-safe sm:px-6">
          <button
            type="button"
            onClick={() => setSelectedEntry(null)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#0D3627] px-3 py-2 text-sm font-bold text-[#F5DC84]"
          >
            <ArrowRight className="h-4 w-4" /> تراثنا
          </button>
          <article className="mt-4 overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#124532] to-[#0A2B1F] p-5 shadow-xl sm:p-7">
            <div className="flex items-center gap-4">
              <GameEmblem gameId={selectedEntry.id} size={84} />
              <div>
                <p className="text-xs font-bold text-[#D4AF37]">من الألعاب الشعبية السودانية</p>
                <h1 className="mt-1 text-2xl font-black text-[#FFF0B3]">{selectedEntry.title}</h1>
              </div>
            </div>
            <div className="mt-6 space-y-4 text-sm leading-7 text-[#DCE8E1]">
              <section>
                <h2 className="mb-1 font-extrabold text-[#E8CA68]">التاريخ والأصل في السودان</h2>
                <p>{selectedEntry.history}</p>
              </section>
              <section>
                <h2 className="mb-1 font-extrabold text-[#E8CA68]">أماكن انتشارها</h2>
                <p>{selectedEntry.places}</p>
              </section>
              <section>
                <h2 className="mb-1 font-extrabold text-[#E8CA68]">طقوسها الثقافية</h2>
                <p>{selectedEntry.customs}</p>
              </section>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onSelectGame(selectedEntry.id);
              }}
              className="mt-7 w-full rounded-xl bg-gradient-to-b from-[#F5DC84] to-[#C8941C] py-3 text-base font-black text-[#0A2E20] shadow-lg"
            >
              العب الآن
            </button>
          </article>
        </div>
      </div>
    );
  }

  const shareApp = () => {
    const text = `انضم إلى مجلس الألعاب السودانية والعالمية! ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-full heritage-surface-pattern pb-24">
      <div className="mx-auto max-w-4xl px-4 pt-safe sm:px-6">
        <header className="flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size={38} />
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold text-[#F5EFE0]">تراثنا والإعدادات</h1>
              <p className="text-[11px] font-semibold text-[#C9D6CE]">أصالة الألعاب السودانية بروح عصرية</p>
            </div>
          </div>
          <BookOpen className="h-6 w-6 shrink-0 text-[#E8CA68]" aria-hidden="true" />
        </header>

        <section aria-label="إعدادات اللاعب" className="mb-6 rounded-3xl border border-[#D4AF37]/40 bg-[#0D3627]/95 p-5">
          <h2 className="mb-4 text-lg font-extrabold text-[#FFF0B3]">إعدادات اللاعب</h2>
          <label className="block text-sm font-bold text-[#E5D8B5]" htmlFor="profile-player-name">اسم اللاعب</label>
          <input
            id="profile-player-name"
            value={playerName}
            onChange={(event) => onPlayerNameChange(event.target.value.slice(0, 20))}
            maxLength={20}
            className="mt-2 w-full rounded-xl border border-[#D4AF37]/30 bg-[#071F16] px-3 py-2.5 text-[#F5EFE0] outline-none focus:border-[#F5DC84]"
          />
          <p className="mb-2 mt-4 text-sm font-bold text-[#E5D8B5]">الأفاتار</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {PLAYER_AVATARS.map((avatar) => (
              <button
                key={avatar}
                type="button"
                onClick={() => {
                  sfx.tap();
                  onPlayerAvatarChange(avatar);
                }}
                aria-label={`اختيار الأفاتار ${avatar}`}
                aria-pressed={playerAvatar === avatar}
                className={`rounded-xl border py-2 text-2xl ${playerAvatar === avatar ? 'border-[#FFE89C] bg-[#D4AF37]/25' : 'border-[#D4AF37]/20 bg-[#082419]'}`}
              >
                {avatar}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={shareApp} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] px-4 py-3 text-sm font-extrabold text-white">
              <Share2 className="h-4 w-4" /> مشاركة التطبيق عبر واتساب
            </button>
            <a href="/privacy.html" onClick={() => sfx.tap()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#082419] px-4 py-3 text-sm font-extrabold text-[#F5DC84]">
              <ExternalLink className="h-4 w-4" /> سياسة الخصوصية
            </a>
          </div>
        </section>

        <section aria-label="تراثنا وتاريخ الألعاب">
          <div className="mb-3.5 flex items-center gap-2 text-xs font-extrabold text-[#E8CA68]">
            <span>تراثنا</span>
            <span className="h-px flex-1 bg-[#D4AF37]/25" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {HERITAGE_ENTRIES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sfx.tap();
                  setSelectedEntry(item);
                }}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#0D3627]/95 p-4 text-center shadow-lg transition hover:border-[#F5DC84]"
              >
                <GameEmblem gameId={item.id} size={96} />
                <span className="text-base font-extrabold text-[#FFF0B3]">{item.title}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-label="عن المطور" className="mt-6 rounded-3xl border border-[#D4AF37]/30 bg-[#0D3627]/80 p-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#E8CA68]">
            <Sparkles className="h-4 w-4" /> عن مجلس الألعاب
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#D2E0D8]">
            مساحة تجمع ألعاباً سودانية شعبية وألعاباً كلاسيكية، وتتيح اللعب محلياً أو عبر الإنترنت.
          </p>
          <a href="mailto:omerabdw457@gmail.com" onClick={() => sfx.tap()} className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#F5DC84]">
            <Mail className="h-4 w-4" /> تواصل مع المطور
          </a>
        </section>
      </div>
    </div>
  );
}
