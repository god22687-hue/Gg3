import React, { useState } from 'react';
import { Check, Copy, LogIn, Play, PlusCircle, Users, X } from 'lucide-react';
import { Language } from '../game/types';
import { MAX_MP_PLAYERS, MultiplayerMember } from '../game/multiplayer';

export type MultiplayerStatus = 'idle' | 'creating' | 'joining' | 'lobby' | 'playing' | 'error';

interface MultiplayerModalProps {
  language: Language;
  status: MultiplayerStatus;
  errorCode: string | null;
  roomCode: string;
  members: MultiplayerMember[];
  selfId: string;
  isHost: boolean;
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (code: string, playerName: string) => void;
  onStartGame: () => void;
  onLeave: () => void;
  onClose: () => void;
}

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  language,
  status,
  errorCode,
  roomCode,
  members,
  selfId,
  isHost,
  onCreateRoom,
  onJoinRoom,
  onStartGame,
  onLeave,
  onClose,
}) => {
  const isAr = language === 'ar';
  const [tab, setTab] = useState<'host' | 'join'>('host');
  const [joinCode, setJoinCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [copied, setCopied] = useState(false);

  const errorText = (code: string | null) => {
    if (!code) return null;
    if (isAr) {
      if (code === 'invalid_code') return 'أدخل كود غرفة صحيحًا مكوّنًا من 3 أرقام.';
      if (code === 'not_found') return 'تعذّر العثور على الغرفة. تأكد من الكود وأن المضيف متصل.';
      if (code === 'room_full') return 'الغرفة ممتلئة (الحد الأقصى 5 لاعبين).';
      if (code === 'host_left') return 'غادر المضيف الغرفة.';
      if (code === 'code_busy') return 'تعذّر حجز كود الغرفة، حاول مرة أخرى.';
      return 'حدث خطأ في الاتصال بالشبكة السحابية.';
    }
    if (code === 'invalid_code') return 'Enter a valid 3-digit room code.';
    if (code === 'not_found') return 'Room not found. Check the code and ensure host is online.';
    if (code === 'room_full') return 'Room is full (max 5 players).';
    if (code === 'host_left') return 'The host left the room.';
    if (code === 'code_busy') return 'Room code unavailable, try again.';
    return 'Network connection error.';
  };

  const handleCopy = () => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const inLobby = status === 'lobby' && roomCode.length === 3;
  const isBusy = status === 'creating' || status === 'joining';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(5,5,5,0.88)] px-3 py-2"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded border border-[rgba(156,214,196,0.28)] bg-[#0b1213] p-3.5 sm:p-5 [@media(max-height:460px)]:p-3 shadow-2xl max-h-[85vh] overflow-y-auto modal-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-[rgba(182,200,194,0.14)]">
          <div className="flex items-center gap-2 text-[#e8f4f0]">
            <Users className="w-5 h-5 text-[#6ad4ba]" />
            <h2 className="text-lg font-bold">
              {isAr ? 'لعب جماعي (2 - 5 لاعبين)' : 'Multiplayer (2 - 5 Players)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="w-9 h-9 rounded flex items-center justify-center text-[#9fb2ac] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Waiting Room Lobby View */}
        {inLobby ? (
          <div className="mt-4 space-y-4">
            <div className="rounded border border-[rgba(106,212,186,0.34)] bg-[#071011] p-3.5 text-center">
              <p className="text-xs text-[#9cbab2] mb-1">
                {isAr ? 'كود الغرفة (شاركه مع أصدقائك)' : 'Room Code (share with friends)'}
              </p>
              <div className="flex items-center justify-center gap-3">
                <span className="font-mono-num text-4xl font-bold tracking-[0.28em] text-[#eefaf6]">
                  {roomCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded border border-[rgba(156,214,196,0.34)] bg-[#142422] hover:bg-[#1b302d] text-xs font-semibold text-[#dff2ec] flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#7ef0c2]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#a9c0b9]">
                <span>{isAr ? 'اللاعبون المنضمون' : 'Joined Players'}</span>
                <span className="font-mono-num font-semibold text-[#dff2ec]">
                  {members.length} / {MAX_MP_PLAYERS}
                </span>
              </div>
              <div className="space-y-1.5">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between px-3 py-2 rounded border border-[rgba(182,200,194,0.14)] bg-[#080e0f]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: m.color }}
                      />
                      <span className="text-sm font-semibold text-[#e6f0ec]">
                        {m.name}
                        {m.id === selfId ? (isAr ? ' (أنت)' : ' (You)') : ''}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#8ba59e]">
                      {m.isHost ? (isAr ? 'المضيف' : 'Host') : isAr ? `لاعب ${m.slot}` : `Player ${m.slot}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              {isHost ? (
                <button
                  type="button"
                  onClick={onStartGame}
                  className="flex-1 h-11 rounded border border-[rgba(128,232,196,0.62)] bg-[rgba(38,112,92,0.5)] hover:bg-[rgba(48,136,112,0.66)] text-[#f2fff9] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  {isAr ? 'بدء اللعب للجميع' : 'Start for Everyone'}
                </button>
              ) : (
                <div className="flex-1 h-11 rounded border border-[rgba(182,200,194,0.18)] bg-[#080e0f] flex items-center justify-center text-xs text-[#b6cac4]">
                  {isAr ? 'بانتظار المضيف لبدء اللعبة...' : 'Waiting for host to start...'}
                </div>
              )}
              <button
                type="button"
                onClick={onLeave}
                className="px-4 h-11 rounded border border-[rgba(220,120,110,0.38)] bg-[#221010] hover:bg-[#311616] text-[#f0cbc6] font-semibold text-xs cursor-pointer"
              >
                {isAr ? 'خروج' : 'Leave'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Optional Player Name */}
            <div className="space-y-1">
              <label className="text-xs text-[#aac0b9] block">
                {isAr ? 'اسمك (اختياري)' : 'Display Name (optional)'}
              </label>
              <input
                type="text"
                maxLength={14}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder={isAr ? 'مثال: أحمد' : 'e.g. Alex'}
                className="w-full h-10 px-3 rounded border border-[rgba(182,200,194,0.2)] bg-[#070b0c] text-sm text-[#eef6f3] placeholder-[#5e726c] outline-none focus:border-[rgba(128,232,196,0.55)]"
              />
            </div>

            {/* Host / Join Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTab('host')}
                className={`h-10 rounded border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'host'
                    ? 'border-[rgba(128,232,196,0.58)] bg-[#142a26] text-[#effff8]'
                    : 'border-[rgba(182,200,194,0.16)] bg-[#080d0e] text-[#94a8a2]'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                {isAr ? 'إنشاء غرفة (Host)' : 'Create Room (Host)'}
              </button>
              <button
                type="button"
                onClick={() => setTab('join')}
                className={`h-10 rounded border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'join'
                    ? 'border-[rgba(128,232,196,0.58)] bg-[#142a26] text-[#effff8]'
                    : 'border-[rgba(182,200,194,0.16)] bg-[#080d0e] text-[#94a8a2]'
                }`}
              >
                <LogIn className="w-4 h-4" />
                {isAr ? 'انضمام إلى غرفة' : 'Join Room'}
              </button>
            </div>

            {tab === 'host' ? (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-[#9cb2ab] leading-relaxed">
                  {isAr
                    ? 'ينشئ غرفة أونلاين بكود من 3 أرقام فقط لمشاركة الدخول مع أصدقائك (من 2 إلى 5 لاعبين) عبر PeerJS.'
                    : 'Creates an online room with a 3-digit code so 2–5 players can join via PeerJS.'}
                </p>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onCreateRoom(playerName)}
                  className="w-full h-11 rounded border border-[rgba(128,232,196,0.58)] bg-[rgba(34,98,82,0.5)] hover:bg-[rgba(44,124,104,0.65)] disabled:opacity-50 text-[#f2fff9] font-bold text-sm cursor-pointer"
                >
                  {isBusy
                    ? isAr
                      ? 'جارٍ إنشاء الغرفة...'
                      : 'Creating room...'
                    : isAr
                      ? 'إنشاء غرفة الآن'
                      : 'Create Room Now'}
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs text-[#aac0b9] block">
                    {isAr ? 'أدخل كود الغرفة (3 أرقام)' : 'Enter 3-Digit Room Code'}
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={3}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="482"
                    className="w-full h-12 px-3 rounded border border-[rgba(182,200,194,0.24)] bg-[#070b0c] text-center font-mono-num text-2xl font-bold tracking-[0.35em] text-[#eef6f3] placeholder-[#43534e] outline-none focus:border-[rgba(128,232,196,0.62)]"
                  />
                </div>
                <button
                  type="button"
                  disabled={isBusy || joinCode.length !== 3}
                  onClick={() => onJoinRoom(joinCode, playerName)}
                  className="w-full h-11 rounded border border-[rgba(128,232,196,0.58)] bg-[rgba(34,98,82,0.5)] hover:bg-[rgba(44,124,104,0.65)] disabled:opacity-40 text-[#f2fff9] font-bold text-sm cursor-pointer"
                >
                  {isBusy
                    ? isAr
                      ? 'جارٍ الاتصال...'
                      : 'Connecting...'
                    : isAr
                      ? 'انضمام للغرفة'
                      : 'Join Room'}
                </button>
              </div>
            )}

            {status === 'error' && errorText(errorCode) && (
              <div className="rounded border border-[rgba(232,102,92,0.45)] bg-[rgba(46,14,14,0.75)] px-3 py-2 text-xs text-[#ffbcb6]">
                {errorText(errorCode)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
