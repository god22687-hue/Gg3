import React, { useState } from 'react';
import { DoorOpen, Gamepad2, Keyboard, SlidersHorizontal, Smartphone, Upload, Users, Volume2, VolumeX, X } from 'lucide-react';
import {
  ActiveKeypadData,
  ClueNoteData,
  ControlMode,
  F_KEY_ACTION_LABELS,
  F_KEYS,
  FKeyAction,
  FKeyCode,
  GameSettings,
  GraphicsQuality,
  Language,
  LocaleStrings,
  OrientationMode,
  SurvivalStats,
  TargetFps,
} from '../game/types';
import { computePlayerTitle } from '../game/phase5Systems';

/* === CINEMATIC ARABIC RTL MAIN MENU OVER LIVE 3D CORRIDOR === */
export const MainMenuOverlay: React.FC<{
  strings: LocaleStrings;
  language: Language;
  muted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
  onOpenMultiplayer: () => void;
  onOpenSettings: () => void;
  onOpenControlMode: () => void;
  onOpenControls: () => void;
  hasCheckpoint?: boolean;
  onContinueGame?: () => void;
}> = ({
  strings,
  language,
  muted,
  onToggleMute,
  onStartGame,
  onOpenMultiplayer,
  onOpenSettings,
  onOpenControlMode,
  onOpenControls,
  hasCheckpoint = false,
  onContinueGame,
}) => (
  <div
    dir={language === 'ar' ? 'rtl' : 'ltr'}
    className="fixed inset-0 z-30 flex flex-col justify-between px-4 py-3 sm:px-10 sm:py-5 [@media(orientation:landscape)]:py-2 bg-gradient-to-b from-[rgba(5,5,5,0.72)] via-[rgba(5,5,5,0.2)] to-[rgba(5,5,5,0.86)] overflow-y-auto modal-scroll"
    style={{ maxHeight: '100vh' }}
  >
    <div className="flex justify-end shrink-0">
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? strings.soundOff : strings.soundOn}
        className="w-10 h-10 rounded-full border border-[rgba(188,206,200,0.28)] bg-[rgba(8,14,15,0.66)] hover:bg-[rgba(18,28,27,0.85)] flex items-center justify-center text-[#d4e0dc] transition-colors cursor-pointer"
      >
        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
    </div>

    <div className="flex flex-col items-center text-center my-auto py-1 max-h-[85vh] overflow-y-auto modal-scroll w-full">
      <h1 className="font-display text-3xl sm:text-6xl [@media(max-height:460px)]:text-3xl font-bold text-[#eef4f1] leading-tight drop-shadow-[0_10px_35px_rgba(0,0,0,0.95)] text-balance">
        {strings.titleAr}
      </h1>
      <div className="w-24 sm:w-32 h-px bg-gradient-to-r from-transparent via-[rgba(195,216,208,0.52)] to-transparent my-1.5 sm:my-2" />
      <p className="font-mono-num text-[11px] sm:text-sm tracking-[0.38em] text-[#9fb5ae] drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
        {strings.subtitleEn}
      </p>

      <div className="mt-3 sm:mt-5 [@media(max-height:460px)]:mt-2.5 flex flex-col items-center gap-2 [@media(max-height:460px)]:gap-1.5 w-full max-w-[320px]">
        {hasCheckpoint && onContinueGame && (
          <button
            type="button"
            onClick={onContinueGame}
            className="w-full h-11 [@media(max-height:460px)]:h-9 rounded border border-[rgba(148,242,196,0.72)] bg-[rgba(26,92,68,0.58)] hover:bg-[rgba(34,116,86,0.72)] active:scale-[0.98] text-[#eefcf5] font-bold text-sm tracking-wide transition-all whitespace-nowrap cursor-pointer"
          >
            {language === 'ar' ? 'استكمال اللعب' : 'Continue Game'}
          </button>
        )}

        <button
          type="button"
          onClick={onStartGame}
          className="w-full h-11 [@media(max-height:460px)]:h-9 rounded border border-[rgba(220,235,228,0.68)] bg-[rgba(216,230,224,0.16)] hover:bg-[rgba(216,230,224,0.28)] active:scale-[0.98] text-[#f4f9f7] font-bold text-sm tracking-wide transition-all whitespace-nowrap cursor-pointer"
        >
          {hasCheckpoint
            ? language === 'ar'
              ? 'بدء جيم جديد من البداية'
              : 'New Game from Start'
            : language === 'ar'
              ? 'لعب فردي (أوفلاين)'
              : 'Single Player (Offline)'}
        </button>

        <button
          type="button"
          onClick={onOpenMultiplayer}
          className="w-full h-10 [@media(max-height:460px)]:h-9 rounded border border-[rgba(116,220,192,0.58)] bg-[rgba(20,66,58,0.48)] hover:bg-[rgba(28,88,76,0.64)] active:scale-[0.98] text-[#e6fcf5] font-bold text-xs sm:text-sm tracking-wide transition-all whitespace-nowrap cursor-pointer flex items-center justify-center gap-2"
        >
          <Users className="w-4 h-4 text-[#7ce6c8] shrink-0" />
          <span>{language === 'ar' ? 'لعب جماعي (أونلاين 2 - 5 لاعبين)' : 'Multiplayer (Online 2 - 5 Players)'}</span>
        </button>

        {/* Settings and Control Mode side by side (kept cleanly separated!) */}
        <div className="flex items-center gap-2 w-full">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex-1 h-10 [@media(max-height:460px)]:h-8 rounded border border-[rgba(182,200,194,0.28)] bg-[rgba(8,14,15,0.66)] hover:bg-[rgba(20,30,29,0.82)] text-[#ccd9d4] font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            {strings.settings}
          </button>
          <button
            type="button"
            onClick={onOpenControlMode}
            className="flex-1 h-10 [@media(max-height:460px)]:h-8 rounded border border-[rgba(156,214,196,0.34)] bg-[rgba(14,28,26,0.72)] hover:bg-[rgba(22,42,38,0.86)] text-[#dceee8] font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            {strings.controlModeBtn}
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenControls}
          className="w-full h-9 [@media(max-height:460px)]:h-8 rounded border border-[rgba(182,200,194,0.18)] bg-[rgba(6,11,12,0.52)] hover:bg-[rgba(16,24,24,0.7)] text-[#a9bdb6] font-medium text-xs transition-colors whitespace-nowrap cursor-pointer"
        >
          {strings.controls}
        </button>
      </div>
    </div>

    <div className="text-center text-[10px] sm:text-xs text-[#7d918b] shrink-0 pt-1">
      {strings.controlsDesktopHint}
    </div>
  </div>
);

/* === 18-SECOND SILENT FAST-CUT INTRO OVERLAY (NO SUBTITLES) === */
export const IntroOverlay: React.FC<{
  strings: LocaleStrings;
  language: Language;
  onSkip: () => void;
}> = ({ strings, language, onSkip }) => (
  <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="fixed inset-0 z-30 pointer-events-none">
    <div className="fixed top-0 left-0 right-0 h-11 bg-black/92" />
    <div className="fixed bottom-0 left-0 right-0 h-14 bg-black/92" />

    <button
      type="button"
      onClick={onSkip}
      className="fixed top-2.5 left-4 z-40 pointer-events-auto px-4 py-1.5 rounded border border-[rgba(206,224,218,0.38)] bg-[rgba(10,16,17,0.82)] hover:bg-[rgba(24,36,35,0.92)] text-xs font-semibold text-[#e6efec] cursor-pointer whitespace-nowrap"
    >
      {strings.skipIntro}
    </button>
  </div>
);

/* === SETTINGS MODAL (Optional Orientation + Audio Upload) === */
export const SettingsModal: React.FC<{
  strings: LocaleStrings;
  settings: GameSettings;
  onChange: (next: Partial<GameSettings>) => void;
  onOpenHudCustomizer: () => void;
  onUploadIntroAudio: (file: File) => void;
  onUploadBgmAudio: (file: File) => void;
  onClose: () => void;
}> = ({ strings, settings, onChange, onOpenHudCustomizer, onUploadIntroAudio, onUploadBgmAudio, onClose }) => (
  <div
    dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(3,6,7,0.84)] px-4"
    onClick={onClose}
  >
    <div
      className="w-full max-w-md rounded border border-[rgba(182,200,194,0.24)] bg-[#0c1314]/95 p-3.5 sm:p-5 [@media(max-height:460px)]:p-3 shadow-2xl max-h-[85vh] overflow-y-auto modal-scroll"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between pb-3 border-b border-[rgba(182,200,194,0.12)]">
        <h2 className="text-lg font-bold text-[#e6efec]">{strings.settings}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={strings.close}
          className="w-9 h-9 rounded flex items-center justify-center text-[#9fb2ac] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4 mt-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-[#c8d6d1]">{strings.languageLabel}</span>
          <div className="flex items-center gap-1 p-1 rounded bg-[#070b0c] border border-[rgba(182,200,194,0.16)]">
            {(['ar', 'en'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChange({ language: lang })}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  settings.language === lang
                    ? 'bg-[#283834] text-[#f0f7f4]'
                    : 'text-[#8ea09a] hover:text-[#d6e2de]'
                }`}
              >
                {lang === 'ar' ? 'العربية' : 'English'}
              </button>
            ))}
          </div>
        </div>

        {/* Screen Orientation Selector (Auto / Landscape / Portrait) */}
        <div className="space-y-1.5">
          <span className="text-sm text-[#c8d6d1] block">{strings.orientationLabel}</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['auto', strings.orientationAuto],
                ['landscape', strings.orientationLandscape],
                ['portrait', strings.orientationPortrait],
              ] as [OrientationMode, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onChange({ orientation: val })}
                className={`h-9 rounded border text-xs font-semibold transition-colors whitespace-nowrap px-2 cursor-pointer ${
                  settings.orientation === val
                    ? 'border-[rgba(202,224,215,0.62)] bg-[#1f2e2b] text-[#f0f7f4]'
                    : 'border-[rgba(182,200,194,0.16)] bg-[#080d0e] text-[#8ea09a] hover:text-[#d6e2de]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#c8d6d1]">{strings.volumeLabel}</span>
            <span className="font-mono-num text-[#9fb5ae]">
              {settings.muted ? strings.soundOff : `${Math.round(settings.masterVolume * 100)}%`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChange({ muted: !settings.muted })}
              className="w-9 h-9 shrink-0 rounded border border-[rgba(182,200,194,0.22)] bg-[#080e0f] flex items-center justify-center text-[#cddad5] cursor-pointer"
            >
              {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.muted ? 0 : settings.masterVolume}
              onChange={(e) => onChange({ masterVolume: parseFloat(e.target.value), muted: false })}
              className="horror-slider"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#c8d6d1]">{strings.sensitivityLabel}</span>
            <span className="font-mono-num text-[#9fb5ae]">{settings.sensitivity.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.0}
            step={0.1}
            value={settings.sensitivity}
            onChange={(e) => onChange({ sensitivity: parseFloat(e.target.value) })}
            className="horror-slider"
          />
        </div>

        {/* Frame Rate & Quality (30 / 60 / 90 / 120 / 144 FPS) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#c8d6d1]">
              {settings.language === 'ar' ? 'معدل الإطارات (FPS)' : 'Frame Rate (FPS)'}
            </span>
            <span className="font-mono-num text-xs text-[#7ef0ce]">{settings.targetFps} FPS</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {([30, 60, 90, 120, 144] as TargetFps[]).map((fps) => (
              <button
                key={fps}
                type="button"
                onClick={() => onChange({ targetFps: fps })}
                className={`h-8 rounded border font-mono-num text-xs font-bold transition-colors cursor-pointer ${
                  settings.targetFps === fps
                    ? 'border-[rgba(126,240,206,0.75)] bg-[rgba(22,68,56,0.68)] text-[#eafff8]'
                    : 'border-[rgba(182,200,194,0.16)] bg-[#080d0e] text-[#8ea09a] hover:text-[#d6e2de]'
                }`}
              >
                {fps}
              </button>
            ))}
          </div>
        </div>

        {/* Smart Performance Mode Toggle */}
        <div className="flex items-center justify-between gap-4 pt-0.5">
          <div className="min-w-0">
            <span className="text-sm text-[#c8d6d1] block">
              {settings.language === 'ar' ? 'وضع الأداء الذكي' : 'Smart Performance Mode'}
            </span>
            <span className="text-[11px] text-[#7f938d] block">
              {settings.language === 'ar'
                ? 'تعديل الدقة تلقائيًا لمنع التقطيع'
                : 'Auto-scales sharpness to keep frames smooth'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChange({ smartPerformance: !settings.smartPerformance })}
            className={`shrink-0 px-3.5 py-1.5 rounded border text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
              settings.smartPerformance
                ? 'border-[rgba(126,240,206,0.68)] bg-[rgba(22,68,56,0.68)] text-[#eafff8]'
                : 'border-[rgba(182,200,194,0.25)] bg-[#080d0e] text-[#9fb2ac]'
            }`}
          >
            {settings.smartPerformance
              ? settings.language === 'ar'
                ? 'مفعّل'
                : 'ON'
              : settings.language === 'ar'
                ? 'مغلق'
                : 'OFF'}
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm text-[#c8d6d1] block">{strings.graphicsLabel}</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['high', strings.graphicsHigh],
                ['medium', strings.graphicsMedium],
                ['low', strings.graphicsLow],
              ] as [GraphicsQuality, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onChange({ graphics: val })}
                className={`h-9 rounded border text-xs font-semibold transition-colors whitespace-nowrap px-2 cursor-pointer ${
                  settings.graphics === val
                    ? 'border-[rgba(202,224,215,0.62)] bg-[#1f2e2b] text-[#f0f7f4]'
                    : 'border-[rgba(182,200,194,0.16)] bg-[#080d0e] text-[#8ea09a] hover:text-[#d6e2de]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="text-sm text-[#c8d6d1]">{strings.touchLabel}</span>
          <button
            type="button"
            onClick={() => onChange({ showTouchControls: !settings.showTouchControls })}
            className="px-3.5 py-1.5 rounded border border-[rgba(182,200,194,0.25)] bg-[#080d0e] text-xs font-semibold text-[#dce8e4] cursor-pointer whitespace-nowrap"
          >
            {settings.showTouchControls ? strings.touchAuto : strings.touchHidden}
          </button>
        </div>

        {/* Pro HUD Customizer Entry Button */}
        <button
          type="button"
          onClick={onOpenHudCustomizer}
          className="w-full h-10 rounded border border-[rgba(116,224,194,0.48)] bg-[rgba(18,52,46,0.52)] hover:bg-[rgba(26,72,62,0.68)] text-[#e8fcf5] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#7ef0ce]" />
          <span>{settings.language === 'ar' ? 'تخصيص أزرار التحكم (Customize HUD)' : 'Customize HUD Controls'}</span>
        </button>

        <div className="pt-2 border-t border-[rgba(182,200,194,0.1)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs text-[#c8d6d1] block">{strings.introAudioLabel}</span>
            <span className="text-[11px] text-[#7f938d] block truncate">
              {settings.customIntroName || strings.introAudioDefault}
            </span>
          </div>
          <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[rgba(182,200,194,0.28)] bg-[#080d0e] hover:bg-[#162222] text-xs font-semibold text-[#dce8e4] cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" />
            {strings.introAudioUpload}
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadIntroAudio(file);
              }}
            />
          </label>
        </div>

        <div className="pt-2 border-t border-[rgba(182,200,194,0.1)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-xs text-[#c8d6d1] block">
              {settings.language === 'ar' ? 'موسيقى اللعب المستمرة' : 'Gameplay Background Music'}
            </span>
            <span className="text-[11px] text-[#7f938d] block truncate">
              {settings.customBgmName ||
                (settings.language === 'ar'
                  ? 'الموسيقى الأساسية (مقصوصة آخر 5 ثوانٍ)'
                  : 'Default BGM (Last 5s trimmed)')}
            </span>
          </div>
          <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[rgba(126,240,206,0.34)] bg-[#081211] hover:bg-[#142825] text-xs font-semibold text-[#dceee8] cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" />
            {strings.introAudioUpload}
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadBgmAudio(file);
              }}
            />
          </label>
        </div>
        {/* Customizable F1–F12 Quick Actions (Mic, Mute, Ping, Emotes, Comedic SFX) */}
        <div className="pt-2.5 border-t border-[rgba(182,200,194,0.12)] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#dcebe6]">
              {settings.language === 'ar' ? 'اختصارات الكمبيوتر (F1 – F12)' : 'PC Quick Keys (F1 – F12)'}
            </span>
            <span className="text-[10px] text-[#7f938d]">
              {settings.language === 'ar' ? 'قابلة للتعديل' : 'Customizable'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {F_KEYS.map((fk: FKeyCode) => (
              <label
                key={fk}
                className="flex items-center gap-1.5 px-2 py-1 rounded border border-[rgba(182,200,194,0.16)] bg-[#080d0e]"
              >
                <span className="font-mono-num text-[10px] font-bold text-[#7ef0ce] w-7 shrink-0">
                  {fk}
                </span>
                <select
                  value={settings.fKeyBindings[fk]}
                  onChange={(e) =>
                    onChange({
                      fKeyBindings: {
                        ...settings.fKeyBindings,
                        [fk]: e.target.value as FKeyAction,
                      },
                    })
                  }
                  className="flex-1 min-w-0 bg-transparent text-[10px] text-[#dce8e4] outline-none cursor-pointer"
                >
                  {(Object.keys(F_KEY_ACTION_LABELS) as FKeyAction[]).map((act) => (
                    <option key={act} value={act} className="bg-[#0c1314] text-[#e6efec]">
                      {settings.language === 'ar' ? F_KEY_ACTION_LABELS[act].ar : F_KEY_ACTION_LABELS[act].en}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-4 w-full h-10 rounded border border-[rgba(202,220,213,0.4)] bg-[#1a2725] hover:bg-[#233431] text-[#ebf3f0] font-semibold text-sm transition-colors cursor-pointer"
      >
        {strings.close}
      </button>
    </div>
  </div>
);

/* === CONTROLS GUIDE MODAL === */
export const ControlsModal: React.FC<{
  strings: LocaleStrings;
  language: Language;
  onClose: () => void;
}> = ({ strings, language, onClose }) => (
  <div
    dir={language === 'ar' ? 'rtl' : 'ltr'}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(3,6,7,0.84)] px-4"
    onClick={onClose}
  >
    <div
      className="w-full max-w-md rounded border border-[rgba(182,200,194,0.24)] bg-[#0c1314] p-6 shadow-2xl max-h-[88vh] overflow-y-auto modal-scroll"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between pb-3 border-b border-[rgba(182,200,194,0.12)]">
        <h2 className="text-lg font-bold text-[#e6efec]">{strings.controlsTitle}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={strings.close}
          className="w-9 h-9 rounded flex items-center justify-center text-[#9fb2ac] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3.5 mt-4 text-sm leading-relaxed">
        <div>
          <h3 className="font-bold text-[#e0ece8] mb-0.5">{strings.controlsMoveTitle}</h3>
          <p className="text-[#9fb2ac] text-xs sm:text-sm">{strings.controlsMoveDesc}</p>
        </div>
        <div className="pt-2.5 border-t border-[rgba(182,200,194,0.08)]">
          <h3 className="font-bold text-[#e0ece8] mb-0.5">{strings.controlsLookTitle}</h3>
          <p className="text-[#9fb2ac] text-xs sm:text-sm">{strings.controlsLookDesc}</p>
        </div>
        <div className="pt-2.5 border-t border-[rgba(182,200,194,0.08)]">
          <h3 className="font-bold text-[#e0ece8] mb-0.5">{strings.controlsActionsTitle}</h3>
          <p className="text-[#9fb2ac] text-xs sm:text-sm">{strings.controlsActionsDesc}</p>
        </div>
        <p className="pt-2.5 border-t border-[rgba(182,200,194,0.08)] text-[11px] text-[#7f938d]">
          {strings.controlsDesktopHint}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full h-10 rounded border border-[rgba(202,220,213,0.4)] bg-[#1a2725] hover:bg-[#233431] text-[#ebf3f0] font-semibold text-sm transition-colors cursor-pointer"
      >
        {strings.close}
      </button>
    </div>
  </div>
);

/* === DEDICATED CONTROL MODE SELECTOR MODAL (Cleanly separated from Settings!) === */
export const ControlModeModal: React.FC<{
  strings: LocaleStrings;
  language: Language;
  controlMode: ControlMode;
  onSelect: (mode: ControlMode) => void;
  onClose: () => void;
}> = ({ strings, language, controlMode, onSelect, onClose }) => {
  const options: { id: ControlMode; icon: React.ReactNode; title: string; desc: string }[] = [
    {
      id: 'touch',
      icon: <Smartphone className="w-5 h-5" />,
      title: strings.controlTouchTitle,
      desc: strings.controlTouchDesc,
    },
    {
      id: 'gamepad',
      icon: <Gamepad2 className="w-5 h-5" />,
      title: strings.controlGamepadTitle,
      desc: strings.controlGamepadDesc,
    },
    {
      id: 'keyboard',
      icon: <Keyboard className="w-5 h-5" />,
      title: strings.controlKeyboardTitle,
      desc: strings.controlKeyboardDesc,
    },
  ];

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(3,6,7,0.86)] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded border border-[rgba(164,214,198,0.28)] bg-[#0b1313] p-5 shadow-2xl max-h-[88vh] overflow-y-auto modal-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[rgba(182,200,194,0.12)]">
          <h2 className="text-lg font-bold text-[#e6efec]">{strings.controlModeTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.close}
            className="w-9 h-9 rounded flex items-center justify-center text-[#9fb2ac] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 mt-4">
          {options.map((opt) => {
            const active = controlMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelect(opt.id)}
                className="w-full text-start p-3.5 rounded border transition-colors cursor-pointer flex items-start gap-3"
                style={{
                  background: active ? 'rgba(34, 68, 58, 0.56)' : 'rgba(8, 13, 14, 0.72)',
                  borderColor: active ? 'rgba(148, 228, 196, 0.72)' : 'rgba(182, 200, 194, 0.16)',
                }}
              >
                <div
                  className="w-9 h-9 shrink-0 rounded flex items-center justify-center border"
                  style={{
                    borderColor: active ? 'rgba(162, 236, 206, 0.55)' : 'rgba(182, 200, 194, 0.18)',
                    color: active ? '#a4f2d2' : '#96aca4',
                  }}
                >
                  {opt.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#edf5f2]">{opt.title}</div>
                  <div className="text-xs text-[#96aba4] mt-0.5 leading-relaxed">{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-10 rounded border border-[rgba(202,220,213,0.4)] bg-[#1a2725] hover:bg-[#233431] text-[#ebf3f0] font-semibold text-sm transition-colors cursor-pointer"
        >
          {strings.close}
        </button>
      </div>
    </div>
  );
};

/* === PAUSE MODAL (Settings & Control Mode side-by-side!) === */
export const PauseModal: React.FC<{
  strings: LocaleStrings;
  language: Language;
  onResume: () => void;
  onSettings: () => void;
  onControlMode: () => void;
  onControls: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}> = ({
  strings,
  language,
  onResume,
  onSettings,
  onControlMode,
  onControls,
  onRestart,
  onMainMenu,
}) => (
  <div
    dir={language === 'ar' ? 'rtl' : 'ltr'}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(3,6,7,0.8)] px-4"
  >
    <div className="w-full max-w-xs rounded border border-[rgba(182,200,194,0.24)] bg-[#0c1314] p-5 text-center shadow-2xl">
      <h2 className="font-display text-3xl font-bold text-[#ecf4f1] mb-4">{strings.pause}</h2>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onResume}
          className="h-10 rounded border border-[rgba(216,232,226,0.5)] bg-[#1d2e2a] hover:bg-[#273d38] text-[#f2f8f5] font-bold text-sm cursor-pointer"
        >
          {strings.resume}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSettings}
            className="h-10 rounded border border-[rgba(182,200,194,0.22)] bg-[#080e0f] hover:bg-[#131e1f] text-[#cddad5] font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
          >
            {strings.settings}
          </button>
          <button
            type="button"
            onClick={onControlMode}
            className="h-10 rounded border border-[rgba(156,214,196,0.32)] bg-[#10201d] hover:bg-[#18302b] text-[#d8eee6] font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
          >
            {strings.controlModeBtn}
          </button>
        </div>
        <button
          type="button"
          onClick={onControls}
          className="h-10 rounded border border-[rgba(182,200,194,0.22)] bg-[#080e0f] hover:bg-[#131e1f] text-[#cddad5] font-semibold text-sm cursor-pointer"
        >
          {strings.controls}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="h-10 rounded border border-[rgba(182,200,194,0.22)] bg-[#080e0f] hover:bg-[#131e1f] text-[#cddad5] font-semibold text-sm cursor-pointer"
        >
          {strings.restart}
        </button>
        <button
          type="button"
          onClick={onMainMenu}
          className="h-10 rounded border border-[rgba(196,108,96,0.34)] bg-[rgba(48,18,16,0.5)] hover:bg-[rgba(72,26,24,0.68)] text-[#e8cbc6] font-semibold text-sm mt-1 cursor-pointer"
        >
          {strings.mainMenu}
        </button>
      </div>
    </div>
  </div>
);

/* === PATIENT DOSSIER NOTE READER === */
export const NoteReaderModal: React.FC<{
  strings: LocaleStrings;
  language: Language;
  onClose: () => void;
}> = ({ strings, language, onClose }) => (
  <div
    dir={language === 'ar' ? 'rtl' : 'ltr'}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(5,5,5,0.82)] px-4"
    onClick={onClose}
  >
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      aria-label={strings.close}
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-11 h-11 rounded-full border border-[rgba(240,248,245,0.65)] bg-[rgba(12,18,19,0.92)] hover:bg-[rgba(34,48,46,0.98)] text-[#f5faf8] flex items-center justify-center shadow-2xl cursor-pointer"
    >
      <X className="w-6 h-6" />
    </button>
    <div
      className="w-full max-w-lg rounded border border-[#6e6a5c] bg-[#cbc4b2] text-[#1f2422] p-5 sm:p-6 shadow-2xl max-h-[82vh] overflow-y-auto modal-scroll mt-8"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="border-b border-[#8c8472] pb-2.5 mb-3.5">
        <h2 className="font-display text-2xl font-bold text-[#181d1b]">{strings.noteTitle}</h2>
        <p className="text-xs font-semibold text-[#5b332d] mt-1">{strings.noteDate}</p>
      </div>
      <div className="space-y-2.5 text-sm leading-relaxed font-medium text-[#222826]">
        {strings.noteBody.map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-[#8c8472] flex items-center justify-between gap-4">
        <span className="text-xs text-[#4a483e] font-semibold">{strings.noteFooter}</span>
        <button
          type="button"
          onClick={onClose}
          className="px-5 h-9 rounded bg-[#1f2927] text-[#ebf2ef] font-semibold text-sm hover:bg-[#2c3a37] cursor-pointer whitespace-nowrap"
        >
          {strings.close}
        </button>
      </div>
    </div>
  </div>
);

/* === DYNAMIC SECRET CODE NOTE MODAL === */
export const CodeNoteModal: React.FC<{
  strings: LocaleStrings;
  language: Language;
  note: ClueNoteData;
  onClose: () => void;
}> = ({ strings, language, note, onClose }) => (
  <div
    dir={language === 'ar' ? 'rtl' : 'ltr'}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(5,5,5,0.82)] px-4"
    onClick={onClose}
  >
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      aria-label={strings.close}
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-11 h-11 rounded-full border border-[rgba(240,248,245,0.65)] bg-[rgba(12,18,19,0.92)] hover:bg-[rgba(34,48,46,0.98)] text-[#f5faf8] flex items-center justify-center shadow-2xl cursor-pointer"
    >
      <X className="w-6 h-6" />
    </button>
    <div
      className="w-full max-w-xs rounded border border-[#6e6a5c] bg-[#cbc4b2] text-[#1f2422] p-5 sm:p-6 text-center shadow-2xl max-h-[82vh] overflow-y-auto modal-scroll mt-8"
      onClick={(e) => e.stopPropagation()}
    >
      <h2 className="font-display text-xl font-bold mb-2">
        {language === 'ar' ? note.titleAr : note.titleEn}
      </h2>
      <p className="text-xs text-[#444038] mb-4 leading-relaxed">
        {language === 'ar' ? note.bodyAr : note.bodyEn}
      </p>
      <div className="font-mono-num text-4xl font-bold tracking-[0.28em] text-[#7a1e1a] py-3 border-y border-[#8c8472]">
        {note.code}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-5 px-6 h-9 rounded bg-[#1f2927] text-[#ebf2ef] font-semibold text-sm hover:bg-[#2c3a37] cursor-pointer"
      >
        {strings.close}
      </button>
    </div>
  </div>
);

/* === DYNAMIC DOOR KEYPAD MODAL === */
export const KeypadModal: React.FC<{
  strings: LocaleStrings;
  language: Language;
  keypad: ActiveKeypadData;
  onSubmit: (code: string) => boolean;
  onBeep: () => void;
  onClose: () => void;
}> = ({ strings, language, keypad, onSubmit, onBeep, onClose }) => {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<'idle' | 'wrong' | 'ok'>('idle');

  const pressDigit = (d: string) => {
    if (digits.length >= 4 || status === 'ok') return;
    onBeep();
    setStatus('idle');
    setDigits((prev) => prev + d);
  };

  const handleEnter = () => {
    const ok = onSubmit(digits);
    if (ok) {
      setStatus('ok');
      window.setTimeout(onClose, 550);
    } else {
      setStatus('wrong');
      setDigits('');
    }
  };

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,5,6,0.82)] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[270px] rounded border border-[rgba(182,200,194,0.28)] bg-[#0f1718] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="flex items-center justify-between mb-3 gap-2">
          <h2 className="text-sm font-bold text-[#e5efeb] truncate">
            {language === 'ar' ? keypad.titleAr : keypad.titleEn}
          </h2>
          <button type="button" onClick={onClose} className="text-[#8ea09a] hover:text-white cursor-pointer shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="h-12 mb-3 rounded border border-[rgba(120,180,150,0.3)] bg-[#06130e] flex items-center justify-center font-mono-num text-2xl tracking-[0.42em]"
          style={{
            color: status === 'wrong' ? '#ff6c5c' : status === 'ok' ? '#62f2a6' : '#a8f2cc',
          }}
        >
          {status === 'wrong'
            ? strings.keypadWrong
            : status === 'ok'
              ? strings.keypadUnlocked
              : digits.padEnd(4, '•')}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === 'CLR') {
                  onBeep();
                  setDigits('');
                  setStatus('idle');
                } else if (key === 'OK') {
                  handleEnter();
                } else {
                  pressDigit(key);
                }
              }}
              className="h-11 rounded border border-[rgba(182,200,194,0.2)] bg-[#172324] hover:bg-[#233435] text-sm font-bold text-[#eaf3ef] cursor-pointer active:scale-95"
            >
              {key === 'CLR' ? strings.keypadClear : key === 'OK' ? strings.keypadEnter : key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* === ESCAPE VICTORY SCREEN === */
export const EscapeVictoryOverlay: React.FC<{
  strings: LocaleStrings;
  language: Language;
  seconds: number;
  roomsExplored: number;
  stats?: SurvivalStats;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}> = ({ strings, language, seconds, roomsExplored, stats, onPlayAgain, onMainMenu }) => {
  const ar = language === 'ar';
  const totalSec = stats?.seconds ?? seconds;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const formattedTime = `${mins}:${String(secs).padStart(2, '0')}`;
  const rooms = stats?.roomsExplored ?? roomsExplored;

  return (
    <div
      dir={ar ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[rgba(4,9,10,0.92)] px-6 text-center"
    >
      <div className="w-16 h-16 rounded-full border border-[rgba(104,238,168,0.42)] bg-[rgba(22,62,44,0.42)] flex items-center justify-center mb-4 text-[#88f2ba]">
        <DoorOpen className="w-8 h-8" />
      </div>
      <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#eef7f2] mb-2">
        {strings.victoryTitle}
      </h1>
      <div className="mb-2 px-3 py-1 rounded-full border border-[rgba(251,191,36,0.55)] bg-[rgba(68,48,12,0.52)] text-[#fde68a] text-xs font-bold">
        {computePlayerTitle(stats, false, language).title}
      </div>
      <p className="text-sm text-[#9bb3a8] max-w-md mb-5 leading-relaxed">{strings.victoryDesc}</p>

      <div className="grid grid-cols-3 gap-2.5 w-full max-w-sm mb-6 px-4 py-3 rounded border border-[rgba(182,200,194,0.2)] bg-[#0c1614]">
        <div>
          <span className="text-[10px] text-[#8aa198] block">{strings.victoryTime}</span>
          <span className="font-mono-num text-base font-bold text-[#eaf4ef]">{formattedTime}</span>
        </div>
        <div>
          <span className="text-[10px] text-[#8aa198] block">{strings.victoryRooms}</span>
          <span className="font-mono-num text-base font-bold text-[#eaf4ef]">{rooms}/48</span>
        </div>
        <div>
          <span className="text-[10px] text-[#8aa198] block">{strings.dayLabel}</span>
          <span className="font-mono-num text-base font-bold text-[#eaf4ef]">{stats?.dayCount ?? 1}/5</span>
        </div>
        <div>
          <span className="text-[10px] text-[#8aa198] block">{ar ? 'أبواب مفتوحة' : 'Doors'}</span>
          <span className="font-mono-num text-base font-bold text-[#b8f0d8]">{stats?.doorsUnlocked ?? 0}</span>
        </div>
        <div>
          <span className="text-[10px] text-[#8aa198] block">{ar ? 'إنعاش' : 'Revives'}</span>
          <span className="font-mono-num text-base font-bold text-[#ffd2a6]">{stats?.revives ?? 0}</span>
        </div>
        <div>
          <span className="text-[10px] text-[#8aa198] block">{ar ? 'إشارات / حركات' : 'Pings / Emotes'}</span>
          <span className="font-mono-num text-base font-bold text-[#bfe6ff]">
            {(stats?.pingsSent ?? 0)} / {(stats?.emotesUsed ?? 0)}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          type="button"
          onClick={onPlayAgain}
          className="flex-1 h-11 rounded border border-[rgba(148,238,192,0.62)] bg-[rgba(52,148,104,0.28)] hover:bg-[rgba(64,176,124,0.38)] text-[#f2fcf7] font-bold text-sm cursor-pointer"
        >
          {strings.victoryPlayAgain}
        </button>
        <button
          type="button"
          onClick={onMainMenu}
          className="flex-1 h-11 rounded border border-[rgba(182,200,194,0.26)] bg-[#0c1415] hover:bg-[#172424] text-[#dce8e4] font-semibold text-sm cursor-pointer"
        >
          {strings.mainMenu}
        </button>
      </div>
    </div>
  );
};

/* === CAUGHT / GAME OVER SCREEN (Day 5 / 5) === */
export const CaughtOverlay: React.FC<{
  strings: LocaleStrings;
  language: Language;
  deathMessage?: string | null;
  seconds: number;
  roomsExplored: number;
  stats?: SurvivalStats;
  onRetry: () => void;
  onMainMenu: () => void;
}> = ({ strings, language, deathMessage, seconds, roomsExplored, stats, onRetry, onMainMenu }) => {
  const ar = language === 'ar';
  const totalSec = stats?.seconds ?? seconds;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const formattedTime = `${mins}:${String(secs).padStart(2, '0')}`;
  const rooms = stats?.roomsExplored ?? roomsExplored;

  return (
    <div
      dir={ar ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(56,8,8,0.88)_0%,rgba(6,2,2,0.97)_75%)] px-6 text-center"
    >
      <div className="w-16 h-16 rounded-full border border-[rgba(235,88,82,0.5)] bg-[rgba(92,16,16,0.45)] flex items-center justify-center mb-4 text-[#ff7e76]">
        <X className="w-8 h-8" />
      </div>
      <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#fbeae8] mb-2 drop-shadow-[0_4px_24px_rgba(180,20,20,0.65)]">
        {strings.caughtTitle}
      </h1>
      <div className="mb-2 px-3 py-1 rounded-full border border-[rgba(251,191,36,0.45)] bg-[rgba(68,40,12,0.52)] text-[#fde68a] text-xs font-bold">
        {computePlayerTitle(stats, false, language).title}
      </div>
      {deathMessage && (
        <p className="text-base sm:text-xl font-bold text-[#ff8a80] mb-2 px-4 py-1.5 rounded border border-[rgba(255,104,96,0.38)] bg-[rgba(64,12,12,0.62)]">
          {deathMessage}
        </p>
      )}
      <p className="text-sm text-[#d4a5a0] max-w-md mb-5 leading-relaxed">{strings.caughtDesc}</p>

      <div className="grid grid-cols-3 gap-2.5 w-full max-w-sm mb-6 px-4 py-3 rounded border border-[rgba(210,112,102,0.28)] bg-[rgba(24,8,8,0.82)]">
        <div>
          <span className="text-[10px] text-[#c29692] block">{strings.victoryTime}</span>
          <span className="font-mono-num text-base font-bold text-[#fcebe8]">{formattedTime}</span>
        </div>
        <div>
          <span className="text-[10px] text-[#c29692] block">{strings.victoryRooms}</span>
          <span className="font-mono-num text-base font-bold text-[#fcebe8]">{rooms}/48</span>
        </div>
        <div>
          <span className="text-[10px] text-[#c29692] block">{strings.dayLabel}</span>
          <span className="font-mono-num text-base font-bold text-[#fcebe8]">{stats?.dayCount ?? 5}/5</span>
        </div>
        <div>
          <span className="text-[10px] text-[#c29692] block">{ar ? 'أبواب مفتوحة' : 'Doors'}</span>
          <span className="font-mono-num text-base font-bold text-[#f2c8c4]">{stats?.doorsUnlocked ?? 0}</span>
        </div>
        <div>
          <span className="text-[10px] text-[#c29692] block">{ar ? 'إنعاش' : 'Revives'}</span>
          <span className="font-mono-num text-base font-bold text-[#ffd2a6]">{stats?.revives ?? 0}</span>
        </div>
        <div>
          <span className="text-[10px] text-[#c29692] block">{ar ? 'إشارات / حركات' : 'Pings / Emotes'}</span>
          <span className="font-mono-num text-base font-bold text-[#f2d8d6]">
            {(stats?.pingsSent ?? 0)} / {(stats?.emotesUsed ?? 0)}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
        <button
          type="button"
          onClick={onRetry}
          className="flex-1 h-11 rounded border border-[rgba(238,116,104,0.72)] bg-[rgba(148,36,32,0.48)] hover:bg-[rgba(182,48,42,0.58)] text-[#fff2f0] font-bold text-sm cursor-pointer"
        >
          {strings.caughtRetry}
        </button>
        <button
          type="button"
          onClick={onMainMenu}
          className="flex-1 h-11 rounded border border-[rgba(196,170,168,0.26)] bg-[#140c0c] hover:bg-[#221414] text-[#e4d0ce] font-semibold text-sm cursor-pointer"
        >
          {strings.mainMenu}
        </button>
      </div>
    </div>
  );
};

/* === AWAKENING EYELID SHUTTER VIGNETTE === */
export const EyelidOverlay: React.FC<{ openAmount: number }> = ({ openAmount }) => {
  if (openAmount >= 0.995) return null;
  const closedPct = Math.max(0, Math.min(54, (1 - openAmount) * 54));
  return (
    <div className="fixed inset-0 z-25 pointer-events-none overflow-hidden">
      <div
        className="absolute top-0 left-0 right-0 bg-[#020304]"
        style={{ height: `${closedPct}%`, boxShadow: '0 24px 60px 30px rgba(2,3,4,0.96)' }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 bg-[#020304]"
        style={{ height: `${closedPct}%`, boxShadow: '0 -24px 60px 30px rgba(2,3,4,0.96)' }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, transparent ${Math.round(openAmount * 48)}%, rgba(2,3,4,${Math.max(0, 1 - openAmount * 0.85)}) 100%)`,
        }}
      />
    </div>
  );
};

/* === INTERIOR ELEVATOR FLOOR PANEL (4, 3, 2, 1, P ONLY — Roof is stair-only) === */
const ELEVATOR_STOPS: { idx: number; label: string; ar: string; en: string }[] = [
  { idx: 0, label: '4', ar: 'الطابق الرابع', en: 'Fourth Floor' },
  { idx: 1, label: '3', ar: 'الطابق الثالث', en: 'Third Floor' },
  { idx: 2, label: '2', ar: 'الطابق الثاني', en: 'Second Floor' },
  { idx: 3, label: '1', ar: 'الطابق الأول', en: 'First Floor' },
  { idx: 4, label: 'P', ar: 'المواقف السفلية', en: 'Parking Basement' },
];

export const ElevatorPanelModal: React.FC<{
  language: Language;
  currentFloor: number;
  moving: boolean;
  onSelectFloor: (idx: number) => void;
  onClose: () => void;
}> = ({ language, currentFloor, moving, onSelectFloor, onClose }) => {
  const ar = language === 'ar';
  return (
    <div
      dir={ar ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,5,6,0.84)] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[290px] rounded border border-[rgba(148,170,162,0.32)] bg-[#101617] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[rgba(182,200,194,0.12)]">
          <div>
            <h2 className="text-sm font-bold text-[#e6efec]">
              {ar ? 'لوحة المصعد الداخلي' : 'Interior Elevator Panel'}
            </h2>
            <p className="text-[11px] text-[#7f948d] mt-0.5">
              {ar ? 'السطح عبر الدرج فقط' : 'Roof accessible via stairs only'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ar ? 'إغلاق' : 'Close'}
            className="w-8 h-8 rounded flex items-center justify-center text-[#96aaa3] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {ELEVATOR_STOPS.map((stop) => {
            const active = currentFloor === stop.idx;
            return (
              <button
                key={stop.idx}
                type="button"
                disabled={moving || active}
                onClick={() => onSelectFloor(stop.idx)}
                className={`w-full h-12 px-3 rounded border flex items-center justify-between transition-all ${
                  active
                    ? 'border-[rgba(96,240,178,0.68)] bg-[rgba(16,46,36,0.55)] cursor-default'
                    : moving
                      ? 'border-[rgba(150,168,162,0.14)] bg-[#0b1011] opacity-55 cursor-wait'
                      : 'border-[rgba(182,200,194,0.22)] bg-[#0a0f10] hover:bg-[#162220] hover:border-[rgba(150,224,194,0.48)] cursor-pointer active:scale-[0.99]'
                }`}
              >
                <span className="text-xs font-semibold text-[#d2e0db]">{ar ? stop.ar : stop.en}</span>
                <span
                  className="w-8 h-8 rounded-full font-mono-num text-sm font-bold flex items-center justify-center border"
                  style={{
                    color: active ? '#8ef5c4' : '#c8d6d1',
                    borderColor: active ? 'rgba(110, 244, 184, 0.85)' : 'rgba(176, 194, 188, 0.28)',
                    boxShadow: active ? '0 0 12px rgba(72, 224, 160, 0.45), inset 0 0 8px rgba(72, 224, 160, 0.22)' : 'none',
                    backgroundColor: active ? 'rgba(18, 56, 42, 0.72)' : 'rgba(14, 20, 21, 0.9)',
                  }}
                >
                  {stop.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full h-9 rounded border border-[rgba(202,220,213,0.3)] bg-[#172322] hover:bg-[#20302e] text-[#e6efec] font-semibold text-xs cursor-pointer"
        >
          {ar ? 'إغلاق' : 'Close'}
        </button>
      </div>
    </div>
  );
};
