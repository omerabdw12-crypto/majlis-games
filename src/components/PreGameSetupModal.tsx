import { useEffect, useState } from 'react';
import { ArrowRight, Check, Coins, Cpu, Globe,Lock, Play, Users, X } from 'lucide-react';
import {
  GAME_LEVELS_12,
  GAMES_MAP,
  PIECE_THEMES,
  type AiDifficulty,
  type GameId,
  type PieceThemeId,
} from '../types/games';
import { getLudoActivePlayers, type LudoPlayerNum } from '../games/ludo';
import { sfx } from '../utils/sound';
import { GameEmblem } from './icons/GameEmblems';
import { loadCompletedLevels } from '../utils/storage';

interface PreGameSetupModalProps {
  gameId: GameId | null;
  coins: number;
  initialStake: number;
  initialDifficulty: AiDifficulty;
  initialSelectedLevel: number;
  initialLudoPlayerCount: 2 | 3 | 4;
  initialLudoPlayerColor: LudoPlayerNum;
  initialPlayerName: string;
  initialPieceThemeId: PieceThemeId;
  onClose: () => void;
  onOpenOnline: (gameId: GameId) => void;
  onStartGame: (opts: {
    gameId: GameId;
    mode: 'ai' | 'local';
    difficulty: AiDifficulty;
    ludoPlayerCount: 2 | 3 | 4;
    ludoPlayerColor: LudoPlayerNum;
    playerNames: string[];
    pieceThemeId: PieceThemeId;
    selectedLevel: number;
    stake: number;
    aiTimerEnabled: boolean;
  }) => void;
}

type SetupStep = 'mode' | 'ai' | 'ai-settings' | 'players';

const LUDO_COLOR_CHOICES: {
  id: LudoPlayerNum;
  label: string;
  swatch: string;
  rim: string;
}[] = [
  { id: 1, label: 'الأصفر الذهبي', swatch: '#FACC15', rim: '#CA8A04' },
  { id: 2, label: 'الأحمر', swatch: '#EF4444', rim: '#991B1B' },
  { id: 3, label: 'الأخضر', swatch: '#22C55E', rim: '#166534' },
  { id: 4, label: 'الأزرق', swatch: '#3B82F6', rim: '#1E40AF' },
];

const COLOR_HEX_BY_PLAYER: Record<LudoPlayerNum, string> = {
  1: '#FACC15',
  2: '#EF4444',
  3: '#22C55E',
  4: '#3B82F6',
};

export function PreGameSetupModal({
  gameId,
  coins,
  initialStake,
  initialDifficulty,
  initialSelectedLevel,
  initialLudoPlayerCount,
  initialLudoPlayerColor,
  initialPlayerName,
  initialPieceThemeId,
  onClose,
  onOpenOnline,
  onStartGame,
}: PreGameSetupModalProps) {
  const [step, setStep] = useState<SetupStep>('mode');
  const [selectedLevel, setSelectedLevel] = useState(initialSelectedLevel);
  const [selectedStake, setSelectedStake] = useState(initialStake);
  const [aiTimerEnabled, setAiTimerEnabled] = useState(false);
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(initialLudoPlayerCount);
  const [playerColor, setPlayerColor] = useState<LudoPlayerNum>(initialLudoPlayerColor);
  const [playerNames, setPlayerNames] = useState<string[]>([
    initialPlayerName,
    'اللاعب الثاني',
    'اللاعب الثالث',
    'اللاعب الرابع',
  ]);
  const [pieceThemeId, setPieceThemeId] = useState<PieceThemeId>(initialPieceThemeId);

  useEffect(() => {
    if (gameId) {
      setStep('mode');
      setSelectedLevel(initialSelectedLevel);
      setSelectedStake(initialStake);
      setAiTimerEnabled(false);
      setPlayerCount(initialLudoPlayerCount);
      setPlayerColor(initialLudoPlayerColor);
      setPlayerNames([initialPlayerName, 'اللاعب الثاني', 'اللاعب الثالث', 'اللاعب الرابع']);
      setPieceThemeId(initialPieceThemeId);
    }
  }, [gameId, initialDifficulty, initialSelectedLevel, initialStake, initialLudoPlayerCount, initialLudoPlayerColor, initialPlayerName, initialPieceThemeId]);

  if (!gameId) return null;

  const meta = GAMES_MAP[gameId];
  const isLudo = gameId === 'ludo';
  const handleSelectAiMode = () => {
    sfx.tap();
    setStep('ai');
  };

  const handleSelectFriendMode = () => {
    sfx.tap();
    setStep('players');
  };

  const handleSelectOnlineMode = () => {
    sfx.tap();
    onOpenOnline(gameId);
  };

  const handleLaunchAi = () => {
    if (coins < selectedStake) return;
    sfx.tap();
    onStartGame({
      gameId,
      mode: 'ai',
      difficulty: initialDifficulty,
      ludoPlayerCount: isLudo ? playerCount : 2,
      ludoPlayerColor: isLudo ? playerColor : 1,
      playerNames: [playerNames[0] || initialPlayerName, 'الكمبيوتر'],
      pieceThemeId,
      selectedLevel,
      stake: selectedStake,
      aiTimerEnabled,
    });
  };

  const handleLaunchLocalPlayers = () => {
    if (coins < selectedStake) return;
    sfx.tap();
    onStartGame({
      gameId,
      mode: 'local',
      difficulty: initialDifficulty,
      ludoPlayerCount: isLudo ? playerCount : 2,
      ludoPlayerColor: isLudo ? playerColor : 1,
      playerNames: playerNames.slice(0, isLudo ? playerCount : 2),
      pieceThemeId,
      selectedLevel,
      stake: selectedStake,
      aiTimerEnabled: false,
    });
  };

  const renderMatchSettings = (count: number) => (
    <div className="space-y-3 rounded-2xl border border-[#D4AF37]/25 bg-[#082419]/70 p-3">
      <span className="block text-xs font-extrabold text-[#E8CA68]">أسماء اللاعبين</span>
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: count }, (_, index) => (
          <label key={index} className="space-y-1 text-[11px] font-bold text-[#C8D7CE]">
            اللاعب {index + 1}
            <input
              value={playerNames[index] ?? ''}
              onChange={(event) => setPlayerNames((prev) => prev.map((name, i) => i === index ? event.target.value.slice(0, 20) : name))}
              maxLength={20}
              className="w-full rounded-lg border border-[#D4AF37]/25 bg-[#071F16] px-2.5 py-2 text-sm text-[#F5EFE0] outline-none focus:border-[#D4AF37]"
            />
          </label>
        ))}
      </div>
      <span className="block pt-1 text-xs font-extrabold text-[#E8CA68]">ألوان القطع والرقعة</span>
      <div className="grid grid-cols-2 gap-2">
        {PIECE_THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => {
              sfx.tap();
              setPieceThemeId(theme.id);
            }}
            aria-pressed={pieceThemeId === theme.id}
            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-right text-xs font-bold transition-colors ${pieceThemeId === theme.id ? 'border-[#FFE89C] bg-[#164733] text-[#FFF0BD]' : 'border-[#D4AF37]/20 bg-[#0A2C1F] text-[#C8D7CE]'}`}
          >
            <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
              <i className="h-4 w-4 rounded-full border border-white/50" style={{ background: theme.p1Fill }} />
              <i className="h-4 w-4 rounded-full border border-white/50" style={{ background: theme.p2Fill }} />
            </span>
            {theme.name}
          </button>
        ))}
      </div>
    </div>
  );

  const renderColorPicker = (title: string) => (
    <div className="flex flex-col gap-2 rounded-2xl border border-[#D4AF37]/30 bg-[#082419]/80 p-3">
      <span className="px-0.5 text-xs font-extrabold text-[#FFE89C]">{title}</span>
      <div className="grid grid-cols-4 gap-2">
        {LUDO_COLOR_CHOICES.map((c) => {
          const active = playerColor === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                sfx.tap();
                setPlayerColor(c.id);
              }}
              aria-label={`اختيار اللون ${c.label}`}
              aria-pressed={active}
              className={`flex flex-col items-center gap-1.5 rounded-xl border py-2 px-1 transition-all ${
                active
                  ? 'border-[#FFF0A6] bg-[#16523B] shadow-[0_0_12px_rgba(212,175,55,0.35)] scale-[1.03]'
                  : 'border-[#D4AF37]/20 bg-[#0C3123] hover:border-[#D4AF37]/50'
              }`}
            >
              <span
                className="relative flex h-7 w-7 items-center justify-center rounded-full shadow-md"
                style={{
                  background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${c.swatch} 48%, ${c.rim} 100%)`,
                  border: active ? '2.5px solid #FFF7CC' : '1.5px solid rgba(255,255,255,0.45)',
                }}
              >
                {active && (
                  <Check
                    className={`h-4 w-4 stroke-[3] ${
                      c.id === 1 ? 'text-[#2B1B04]' : 'text-white'
                    }`}
                  />
                )}
              </span>
              <span
                className={`text-[10px] font-extrabold leading-tight text-center ${
                  active ? 'text-[#FFF2C4]' : 'text-[#C2D4CA]'
                }`}
              >
                {c.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderStakePicker = () => (
    <section className="rounded-2xl border border-[#D4AF37]/35 bg-[#082419]/80 p-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-extrabold text-[#FFE89C]">
        <span>طاولة الرهان</span>
        <span className="inline-flex items-center gap-1 text-[#F5DC84]">
          <Coins className="h-3.5 w-3.5" />
          {coins}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {[50, 200, 1_000, 5_000].map((stake) => {
          const active = selectedStake === stake;
          const affordable = coins >= stake;
          return (
            <button
              key={stake}
              type="button"
              disabled={!affordable}
              onClick={() => {
                sfx.tap();
                setSelectedStake(stake);
              }}
              className={`rounded-xl border px-1 py-2 text-xs font-extrabold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                active
                  ? 'border-[#FFF0A6] bg-[#D4AF37] text-[#0A2E20]'
                  : 'border-[#D4AF37]/25 bg-[#0A2C1F] text-[#D8E4DE] hover:border-[#D4AF37]/60'
              }`}
            >
              {stake.toLocaleString('en-US')}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] font-semibold text-[#B6C5BC]">
        تُخصم عند بدء المباراة، ويحصل الفائز على ضعف الرهان.
      </p>
    </section>
  );

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pregame-setup-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-sm max-h-[92dvh] flex-col overflow-hidden rounded-[26px] border-2 border-[#D4AF37]/70 shadow-[0_24px_60px_rgba(0,0,0,0.8)] animate-pop-in"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, #19553E 0%, #0D3526 52%, #072017 100%)',
        }}
      >
        {/* Luxury Walnut & Gold Top Bar */}
        <div
          className="relative flex shrink-0 items-center justify-between px-4 py-3 border-b-2 border-[#D4AF37]/50"
          style={{
            background:
              'linear-gradient(180deg, #5C2E0E 0%, #3E1D07 100%)',
          }}
        >
          {step !== 'mode' ? (
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                setStep(step === 'ai-settings' ? 'ai' : 'mode');
              }}
              aria-label="رجوع للخطوة السابقة"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#2A1304]/75 text-[#F6DF87] hover:bg-[#3F1F09] transition-colors"
            >
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          ) : (
            <span className="w-9" aria-hidden="true" />
          )}

          <div className="flex items-center gap-2 text-center">
            <span className="text-sm font-extrabold text-[#FFE89C] tracking-wide">
              {step === 'mode'
                ? 'اختر نمط اللعب'
                : step === 'ai'
                  ? 'اختر مستوى الكمبيوتر'
                  : step === 'ai-settings'
                    ? 'الثيم وإعدادات المباراة'
                  : isLudo
                    ? 'إعدادات الليدو مع صديق'
                    : 'تحديد عدد اللاعبين'}
            </span>
          </div>

          {!(isLudo && step === 'players') ? (
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onClose();
              }}
              aria-label="إغلاق"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#2A1304]/75 text-[#EBD9B2] hover:text-white hover:bg-[#3F1F09] transition-colors"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          ) : (
            <span className="w-9" aria-hidden="true" />
          )}
        </div>

        <div className="overflow-y-auto">
          {/* Game Emblem + Title Header */}
          {step !== 'mode' && (
            <div className="flex flex-col items-center gap-2 px-5 pt-4 pb-2 text-center">
              <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#082419]/80 p-2 shadow-inner">
                <GameEmblem gameId={gameId} size={62} />
              </div>
              <div>
                <h2
                  id="pregame-setup-title"
                  className="text-xl font-black text-[#FFF2C4] leading-tight"
                >
                  {meta.name}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-[#C2D4CA]">
                  {meta.shortTag}
                </p>
              </div>
            </div>
          )}

          {/* STEP 1: Choose Mode (AI / Friend / Online) */}
          {step === 'mode' && (
            <div className="flex flex-col gap-4 px-5 pb-6 pt-5">
              <button
                type="button"
                onClick={handleSelectAiMode}
                className="group flex min-h-24 w-full items-center gap-4 rounded-2xl border-2 border-[#D4AF37]/70 px-5 py-5 text-right shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:scale-[1.01] hover:border-[#FFF0A6] active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(145deg, #E2BD4E 0%, #B38318 100%)',
                }}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2B1B04]/85 text-[#FFE89C] shadow-inner">
                  <Cpu className="h-5.5 w-5.5" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-black text-[#1A1002]">
                    ضد الكمبيوتر
                  </span>
                  <span className="text-xs font-bold text-[#3D2806]">
                    اختر مستوى الكمبيوتر وابدأ التحدي
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={handleSelectFriendMode}
                className="group flex min-h-24 w-full items-center gap-4 rounded-2xl border-2 border-[#D4AF37]/45 bg-[#114330] px-5 py-5 text-right shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-all hover:scale-[1.01] hover:border-[#F5DC84] hover:bg-[#15523B] active:scale-[0.98]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#072419] border border-[#D4AF37]/40 text-[#F6DF87]">
                  <Users className="h-5.5 w-5.5" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-black text-[#F5EFE0]">
                    مع صديق (نفس الجهاز)
                  </span>
                  <span className="text-[11px] font-bold text-[#B9CCC1]">
                    {isLudo
                      ? 'اختر لونك وعدد اللاعبين (2 إلى 4) بالتناوب'
                      : 'أسماء اللاعبين وألوان القطع قبل بدء المباراة'}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={handleSelectOnlineMode}
                className="group flex min-h-24 w-full items-center gap-4 rounded-2xl border-2 border-[#D4AF37]/30 bg-[#0A2C1F]/90 px-5 py-5 text-right transition-all hover:border-[#D4AF37]/60 active:scale-[0.98]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#071F16] border border-[#D4AF37]/25 text-[#C9B06B]">
                  <Globe className="h-5 w-5" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-sm font-extrabold text-[#E5DFCF]">
                    لعب أونلاين
                  </span>
                  <span className="text-[11px] font-semibold text-[#9DB3A7]">
                    تحدّي الأصدقاء عبر الإنترنت
                  </span>
                </span>
                <span className="rounded-lg bg-[#0A5039]/80 border border-emerald-300/25 px-2 py-0.5 text-[10px] font-extrabold text-emerald-100">
                  مباشر
                </span>
              </button>
            </div>
          )}

          {/* Choose one of the twelve AI levels. Selecting a level advances to match setup. */}
                    {step === 'ai' && (() => {
            const completedSet = new Set(loadCompletedLevels(gameId));
            return (
              <div className="flex flex-col gap-3 px-5 pb-6 pt-2">
                <p className="text-center text-xs font-bold text-[#C2D4CA]">
                  أكمل كل مستوى لفتح المستوى الذي يليه (1 - 12)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {GAME_LEVELS_12.map((lv) => {
                    const done = completedSet.has(lv.level);
                    const unlocked = lv.level === 1 || done || completedSet.has(lv.level - 1);
                    return (
                      <button
                        key={lv.level}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) return;
                          sfx.tap();
                          setSelectedLevel(lv.level);
                          setStep('ai-settings');
                        }}
                        aria-label={`اختيار المستوى ${lv.level}: ${lv.title}`}
                        className={`relative flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition-all ${
                          !unlocked
                            ? 'border-white/10 bg-[#071E15] text-[#6E7E75] cursor-not-allowed opacity-75'
                            : selectedLevel === lv.level
                              ? 'border-[#FFF0A6] bg-[#D4AF37] text-[#0A2E20] active:scale-95'
                              : 'border-[#D4AF37]/30 bg-[#0E3627] text-[#F5EFE0] hover:border-[#D4AF37]/75 active:scale-95'
                        }`}
                      >
                        <span className="text-xs font-black tabular-nums">المستوى {lv.level}</span>
                        {!unlocked && <Lock className="h-3.5 w-3.5 text-[#8A9A91]" />}
                        <span
                          className={`text-[10px] font-bold ${
                            !unlocked
                              ? 'text-[#7A8A81]'
                              : selectedLevel === lv.level
                                ? 'text-[#0A2E20]'
                                : 'text-[#F5DC84]'
                          }`}
                        >
                          {lv.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}
          

          {/* Set color/theme, then launch directly into the selected level. */}
          {step === 'ai-settings' && (
            <div className="flex flex-col gap-3.5 px-5 pb-6 pt-2">
              {isLudo && renderColorPicker('اختر لونك المفضل')}
              {renderMatchSettings(1)}
              {renderStakePicker()}
              <label className="flex items-center justify-between rounded-2xl border border-[#D4AF37]/25 bg-[#082419]/70 px-3 py-2.5 text-xs font-bold text-[#DCE9E2]">
                <span>تفعيل مؤقت 50 ثانية ضد الكمبيوتر</span>
                <input
                  type="checkbox"
                  checked={aiTimerEnabled}
                  onChange={(event) => setAiTimerEnabled(event.target.checked)}
                  className="accent-[#D4AF37]"
                />
              </label>

              {isLudo && (
                <div className="flex flex-col gap-1.5 rounded-2xl border border-[#D4AF37]/25 bg-[#082419]/70 p-2.5">
                  <span className="px-1 text-[11px] font-extrabold text-[#E8CA68]">
                    عدد اللاعبين
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([2, 3, 4] as const).map((cnt) => {
                      const active = playerCount === cnt;
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            sfx.tap();
                            setPlayerCount(cnt);
                          }}
                          className={`rounded-xl py-2 text-xs font-extrabold transition-colors ${
                            active
                              ? 'bg-[#D4AF37] text-[#0A2E20]'
                              : 'bg-[#0E3627] text-[#C8D7CE] hover:text-white'
                          }`}
                        >
                          {cnt} لاعبين
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={coins < selectedStake}
                onClick={handleLaunchAi}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#FFF0A6] py-3.5 text-base font-black text-[#1A1002] shadow-[0_10px_24px_rgba(212,175,55,0.38)] transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  background: 'linear-gradient(180deg, #FFEFA8 0%, #D4AF37 68%, #A67B14 100%)',
                }}
              >
                <Play className="h-5 w-5 fill-current" />
                <span>ابدأ اللعب</span>
              </button>
            </div>
          )}

          {/* STEP 2B: Multi-Player Color & Count Selection for Same-Device Pass & Play */}
          {step === 'players' && (
            <div className="flex flex-col gap-3.5 px-5 pb-6 pt-2">
              {isLudo && renderColorPicker('اختر لونك (لاعب البداية)')}
              {renderStakePicker()}

              {isLudo && (
                <div className="flex flex-col gap-2">
                  {([2, 3, 4] as const).map((cnt) => {
                    const active = playerCount === cnt;
                    const activeColors = getLudoActivePlayers(cnt, playerColor);
                    return (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => {
                          sfx.tap();
                          setPlayerCount(cnt);
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-right transition-all ${
                          active
                            ? 'border-[#FFF0A6] bg-[#17583F] shadow-[0_0_14px_rgba(212,175,55,0.3)]'
                            : 'border-[#D4AF37]/25 bg-[#0A2C1F] hover:border-[#D4AF37]/55'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            {activeColors.map((pId) => (
                              <span
                                key={pId}
                                className="h-3 w-3 rounded-full ring-1 ring-white/45"
                                style={{ backgroundColor: COLOR_HEX_BY_PLAYER[pId] }}
                              />
                            ))}
                          </div>
                          <span
                            className={`text-sm font-black ${
                              active ? 'text-[#FFE999]' : 'text-[#E8EFEA]'
                            }`}
                          >
                            {cnt} لاعبين
                          </span>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            active
                              ? 'border-[#FFF0A6] bg-[#D4AF37]'
                              : 'border-[#9EB3A7]/60 bg-transparent'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {renderMatchSettings(isLudo ? playerCount : 2)}

              <button
                type="button"
                disabled={coins < selectedStake}
                onClick={handleLaunchLocalPlayers}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#FFF0A6] py-3.5 text-base font-black text-[#1A1002] shadow-[0_10px_24px_rgba(212,175,55,0.38)] transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  background: 'linear-gradient(180deg, #FFEFA8 0%, #D4AF37 68%, #A67B14 100%)',
                }}
              >
                <Play className="h-5 w-5 fill-current" />
                <span>ابدأ اللعب</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
