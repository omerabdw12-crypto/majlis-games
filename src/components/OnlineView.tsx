import { useEffect, useState } from 'react';
import { ArrowRight, Copy, DoorOpen, Globe, Plus, Radio, RotateCcw, Share2, Users } from 'lucide-react';
import type {
  ActiveOnlineRoom,
  GameId,
  OnlineRoomSummary,
} from '../types/games';
import { GAMES_LIST, GAMES_MAP } from '../types/games';
import type { ConnectionState } from '../hooks/useOnlineSocket';
import { sfx } from '../utils/sound';
import { GameEmblem } from './icons/GameEmblems';

interface OnlineViewProps {
  onBackToGames: () => void;
  compact?: boolean;
  initialGameId?: GameId | null;
  playerName: string;
  connState: ConnectionState;
  onRetryConnection: () => void;
  publicRooms: OnlineRoomSummary[];
  activeRoom: ActiveOnlineRoom | null;
  errorMsg: string | null;
  onCreateRoom: (gameId: GameId, name: string, isPublic: boolean) => void;
  onJoinRoom: (code: string, name: string) => void;
  onLeaveRoom: () => void;
  onSelectGame?: (gameId: GameId) => void;
}

export function OnlineView({
  onBackToGames,
  compact = false,
  initialGameId = null,
  playerName,
  connState,
  onRetryConnection,
  publicRooms,
  activeRoom,
  errorMsg,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onSelectGame,
}: OnlineViewProps) {
  const [selectedGame, setSelectedGame] = useState<GameId>(initialGameId ?? 'chess');
  const [name, setName] = useState(playerName);
  const [code, setCode] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedGame(initialGameId ?? 'chess');
  }, [initialGameId]);

  useEffect(() => setName(playerName), [playerName]);

  const handleJoin = (roomCode: string) => {
    sfx.tap();
    onJoinRoom(roomCode, name);
  };

  return (
    <div className={`min-h-full heritage-surface-pattern ${compact ? '' : 'pb-24'} flex items-center justify-center px-4 pt-safe`}>
      <section className={`relative w-full overflow-hidden rounded-[28px] border border-[#D4AF37]/55 bg-gradient-to-b from-[#153F30] via-[#0D3023] to-[#081F18] shadow-[0_24px_60px_rgba(0,0,0,0.65)] ${compact ? 'max-w-md' : 'max-w-2xl'} animate-pop-in`}>
        <header className="flex items-center justify-between gap-3 border-b border-[#D4AF37]/25 bg-[#2B160B]/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/50 bg-[#0A2A1E] text-[#F5DC84]">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-black text-[#FFF0BD]">اللعب أونلاين</h1>
              <p className="text-xs font-semibold text-[#BCCFC4]">أنشئ غرفة وشارك رمزها مع صديقك</p>
            </div>
          </div>
          <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${connState === 'connected' ? 'border-emerald-400/40 bg-emerald-950/60 text-emerald-200' : 'border-amber-300/40 bg-amber-950/40 text-amber-100'}`}>
            <span className={`h-2 w-2 rounded-full ${connState === 'connected' ? 'bg-emerald-400' : 'bg-amber-300 animate-pulse'}`} />
            {connState === 'connected' ? 'متصل' : connState === 'connecting' ? 'جارٍ الاتصال' : 'غير متصل'}
          </span>
        </header>

        <div className="space-y-5 p-5">
          {connState === 'connecting' && (
            <p role="status" className="rounded-xl border border-[#D4AF37]/25 bg-[#071F16]/70 px-3 py-2 text-center text-sm font-semibold leading-relaxed text-[#F5DC84]">
              جاري الاتصال بخادم اللعب... قد يستغرق الاتصال الأول 50 ثانية
            </p>
          )}
          {connState === 'disconnected' && (
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onRetryConnection();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#0A2A1E] px-3 py-2 text-sm font-bold text-[#F5DC84] hover:border-[#F5DC84]"
            >
              <RotateCcw className="h-4 w-4" />
              إعادة المحاولة
            </button>
          )}
          {activeRoom ? (
            <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#071F16]/75 p-5 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#F5DC84]">
                <Radio className="h-7 w-7" />
              </div>
              <h2 className="text-lg font-black text-[#FFF0BD]">
                {activeRoom.status === 'playing' ? 'الغرفة جاهزة!' : 'بانتظار انضمام صديقك'}
              </h2>
              <p className="mt-1 text-sm text-[#B8C9BF]">
                {GAMES_MAP[activeRoom.gameId].name} · أرسل رمز الغرفة للانضمام
              </p>
              <div className="my-5 flex items-center justify-center gap-2">
                <span dir="ltr" className="rounded-xl border border-[#D4AF37]/45 bg-[#0A2A1E] px-5 py-2.5 font-mono text-2xl font-black tracking-[0.28em] text-[#FFE89C]">
                  {activeRoom.code}
                </span>
                <button
                  type="button"
                  aria-label="نسخ رمز الغرفة"
                  onClick={() => {
                    sfx.tap();
                    if (navigator.clipboard) {
                      void navigator.clipboard.writeText(activeRoom.code).then(
                        () => setCopied(true),
                        () => setCopied(false),
                      );
                    }
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#123B2A] text-[#F5DC84] hover:bg-[#185039]"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p role="status" className="min-h-5 text-xs font-bold text-emerald-200">
                {copied ? 'تم نسخ الرمز' : activeRoom.status === 'playing' ? `${activeRoom.hostName} ضد ${activeRoom.guestName ?? 'صديقك'}` : 'شارك الرمز ليتمكن صديقك من الانضمام'}
              </p>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`أتحداك في ${GAMES_MAP[activeRoom.gameId].name} عبر مجلس الألعاب! انضم إلى الغرفة برمز: ${activeRoom.code}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sfx.tap()}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#6EE7B7]/45 bg-[#1F8A4C] px-4 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#25A25A]"
              >
                <Share2 className="h-4 w-4" /> تحدي صديق عبر واتساب
              </a>
              <button type="button" onClick={onLeaveRoom} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-300/25 bg-red-950/35 px-4 py-2 text-sm font-bold text-red-100 hover:bg-red-900/45">
                <DoorOpen className="h-4 w-4" /> مغادرة الغرفة
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-bold text-[#E5D8B5]">
                  اسمك
                  <input value={name} onChange={(event) => setName(event.target.value.slice(0, 20))} maxLength={20} className="w-full rounded-xl border border-[#D4AF37]/25 bg-[#071F16]/80 px-3 py-2.5 text-[#F5EFE0] outline-none focus:border-[#D4AF37]" placeholder="اسم اللاعب" />
                </label>
                <label className="space-y-1.5 text-sm font-bold text-[#E5D8B5]">
                  اللعبة
                  <select value={selectedGame} onChange={(event) => {
                    const gameId = event.target.value as GameId;
                    setSelectedGame(gameId);
                    onSelectGame?.(gameId);
                  }} className="w-full rounded-xl border border-[#D4AF37]/25 bg-[#071F16]/80 px-3 py-2.5 text-[#F5EFE0] outline-none focus:border-[#D4AF37]">
                    {GAMES_LIST.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
                  </select>
                </label>
              </div>

              <button type="button" disabled={connState !== 'connected' || !name.trim()} onClick={() => {
                sfx.tap();
                onCreateRoom(selectedGame, name, isPublic);
              }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#FFE89C] bg-gradient-to-b from-[#F4D778] to-[#B88925] px-4 py-3 font-black text-[#1A1002] shadow-lg transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50">
                <Plus className="h-5 w-5" /> إنشاء غرفة بكود
              </button>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#C2D2C8]">
                <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} className="accent-[#D4AF37]" />
                إظهار الغرفة في قائمة الغرف العامة
              </label>

              <div className="flex items-center gap-3 text-[11px] font-bold text-[#AFC2B7]">
                <span className="h-px flex-1 bg-[#D4AF37]/20" /> أو انضم لغرفة صديق <span className="h-px flex-1 bg-[#D4AF37]/20" />
              </div>
              <form className="flex gap-2" onSubmit={(event) => {
                event.preventDefault();
                if (code.trim() && name.trim() && connState === 'connected') handleJoin(code);
              }}>
                <input aria-label="رمز الغرفة" dir="ltr" value={code} onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} maxLength={6} placeholder="ROOM CODE" className="min-w-0 flex-1 rounded-xl border border-[#D4AF37]/25 bg-[#071F16]/80 px-3 py-2.5 text-center font-mono font-bold tracking-[0.2em] text-[#FFE89C] outline-none focus:border-[#D4AF37]" />
                <button type="submit" disabled={code.length < 6 || connState !== 'connected' || !name.trim()} className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#164733] px-4 font-extrabold text-[#FFF0BD] disabled:opacity-45">
                  <Users className="h-4 w-4" /> انضم
                </button>
              </form>

              {publicRooms.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-sm font-extrabold text-[#E8CA68]">غرف مفتوحة</h2>
                  {publicRooms.map((room) => (
                    <button key={room.code} type="button" disabled={connState !== 'connected'} onClick={() => handleJoin(room.code)} className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/20 bg-[#0B2B1F] px-3 py-2.5 text-right hover:border-[#D4AF37]/55 disabled:opacity-50">
                      <span className="flex items-center gap-2">
                        <GameEmblem gameId={room.gameId} size={36} />
                        <span><strong className="block text-sm text-[#F5EFE0]">{GAMES_MAP[room.gameId].name}</strong><span className="text-xs text-[#AFC2B7]">{room.hostName} · لاعب واحد</span></span>
                      </span>
                      <span dir="ltr" className="font-mono text-sm font-black tracking-wider text-[#F5DC84]">{room.code}</span>
                    </button>
                  ))}
                </div>
              )}
              {errorMsg && <p role="alert" className="rounded-xl border border-red-300/25 bg-red-950/40 px-3 py-2 text-sm font-bold text-red-100">{errorMsg}</p>}
            </>
          )}

          {!compact && (
            <button type="button" onClick={onBackToGames} className="inline-flex items-center gap-2 text-sm font-bold text-[#C7D5CC] hover:text-white">
              <ArrowRight className="h-4 w-4" /> الرجوع للألعاب
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
