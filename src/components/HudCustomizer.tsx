import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Backpack,
  EyeOff,
  Flag,
  Flashlight,
  Footprints,
  Hammer,
  Hand,
  PackagePlus,
  RotateCcw,
  RotateCw,
  Save,
  Smile,
  X,
} from 'lucide-react';
import {
  clampHudElement,
  cloneHudLayout,
  getDefaultHudLayout,
  HUD_CONTROL_LABELS,
  HUD_CONTROL_ORDER,
  HudControlId,
  HudLayoutConfig,
} from '../game/hudLayout';
import { Language } from '../game/types';

interface HudCustomizerProps {
  language: Language;
  isPortrait: boolean;
  initialLayout: HudLayoutConfig;
  onSave: (layout: HudLayoutConfig) => void;
  onReset: () => void;
  onClose: () => void;
}

export const HudCustomizer: React.FC<HudCustomizerProps> = ({
  language,
  isPortrait,
  initialLayout,
  onSave,
  onReset,
  onClose,
}) => {
  const isAr = language === 'ar';
  const [draft, setDraft] = useState<HudLayoutConfig>(() => cloneHudLayout(initialLayout));
  const [selected, setSelected] = useState<HudControlId>('interact');
  const draggingRef = useRef<{
    id: HudControlId;
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const startDrag = (id: HudControlId, clientX: number, clientY: number, pointerId: number) => {
    setSelected(id);
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const curX = (draft[id].xPct / 100) * w;
    const curY = (draft[id].yPct / 100) * h;
    draggingRef.current = {
      id,
      pointerId,
      offsetX: curX - clientX,
      offsetY: curY - clientY,
    };
  };

  const moveDrag = (clientX: number, clientY: number, pointerId: number) => {
    const active = draggingRef.current;
    if (!active || active.pointerId !== pointerId) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const nx = ((clientX + active.offsetX) / w) * 100;
    const ny = ((clientY + active.offsetY) / h) * 100;
    setDraft((prev) => ({
      ...prev,
      [active.id]: clampHudElement({
        ...prev[active.id],
        xPct: nx,
        yPct: ny,
      }),
    }));
  };

  const endDrag = (pointerId: number) => {
    if (draggingRef.current?.pointerId === pointerId) {
      draggingRef.current = null;
    }
  };

  const updateSelected = (patch: Partial<{ scale: number; opacity: number }>) => {
    setDraft((prev) => ({
      ...prev,
      [selected]: clampHudElement({
        ...prev[selected],
        ...patch,
      }),
    }));
  };

  const handleReset = () => {
    const fresh = getDefaultHudLayout(isPortrait);
    setDraft(fresh);
    onReset();
  };

  const handleSave = () => {
    onSave(cloneHudLayout(draft));
  };

  const selCfg = draft[selected];

  const renderPreviewContent = (id: HudControlId) => {
    const label = isAr ? HUD_CONTROL_LABELS[id].ar : HUD_CONTROL_LABELS[id].en;
    switch (id) {
      case 'joystick':
        return (
          <div className="relative w-[76px] h-[76px] rounded-full border-2 border-[rgba(202,224,215,0.6)] bg-[rgba(14,24,22,0.45)] flex items-center justify-center">
            <ArrowUp className="absolute top-1 left-1/2 -translate-x-1/2 w-3 h-3 text-[#b6ccc4]" />
            <ArrowDown className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 text-[#b6ccc4]" />
            <div className="w-8 h-8 rounded-full border border-[rgba(232,244,239,0.8)] bg-[rgba(208,224,218,0.28)]" />
          </div>
        );
      case 'inventory':
        return (
          <div className="flex items-center gap-1 p-1.5 rounded bg-[rgba(10,18,19,0.72)] border border-[rgba(182,200,194,0.45)]">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="w-8 h-8 rounded border border-[rgba(196,214,208,0.3)] bg-[rgba(20,30,28,0.65)] flex items-center justify-center text-[9px] font-mono-num text-[#c6dbd3]"
              >
                {n === 1 ? <Backpack className="w-3.5 h-3.5 text-[#a8d8c8]" /> : n}
              </div>
            ))}
          </div>
        );
      case 'flashlight':
        return (
          <div className="w-11 h-11 rounded-full border border-[rgba(244,226,176,0.72)] bg-[rgba(235,220,178,0.22)] flex flex-col items-center justify-center gap-0.5 text-[#f6e7bd]">
            <Flashlight className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'كشاف' : 'Light'}</span>
          </div>
        );
      case 'interact':
        return (
          <div className="w-12 h-12 rounded-full border border-[rgba(142,238,196,0.8)] bg-[rgba(84,192,146,0.3)] flex flex-col items-center justify-center gap-0.5 text-[#e8fff4]">
            <Hand className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'تفاعل' : 'Use'}</span>
          </div>
        );
      case 'pickup':
        return (
          <div className="w-11 h-11 rounded-full border border-[rgba(244,218,128,0.78)] bg-[rgba(154,122,38,0.32)] flex flex-col items-center justify-center gap-0.5 text-[#fff1bd]">
            <PackagePlus className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'التقاط' : 'Take'}</span>
          </div>
        );
      case 'hide':
        return (
          <div className="w-11 h-11 rounded-full border border-[rgba(138,206,248,0.8)] bg-[rgba(34,86,128,0.42)] flex flex-col items-center justify-center gap-0.5 text-[#e6f6ff]">
            <EyeOff className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'اختباء' : 'Hide'}</span>
          </div>
        );
      case 'sprint':
        return (
          <div className="w-11 h-11 rounded-full border border-[rgba(228,156,134,0.72)] bg-[rgba(186,114,96,0.28)] flex flex-col items-center justify-center gap-0.5 text-[#f6d8cf]">
            <Footprints className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'ركض' : 'Run'}</span>
          </div>
        );
      case 'crouch':
        return (
          <div className="w-11 h-11 rounded-full border border-[rgba(156,214,198,0.72)] bg-[rgba(116,168,154,0.28)] flex flex-col items-center justify-center gap-0.5 text-[#d9f2ea]">
            <ArrowDown className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'انحناء' : 'Crouch'}</span>
          </div>
        );
      case 'strike':
        return (
          <div className="w-11 h-11 rounded-full border border-[rgba(238,128,114,0.78)] bg-[rgba(168,52,44,0.34)] flex flex-col items-center justify-center gap-0.5 text-[#ffe2dd]">
            <Hammer className="w-4 h-4" />
            <span className="text-[7px] font-bold whitespace-nowrap">{isAr ? 'ضرب' : 'Hit'}</span>
          </div>
        );
      case 'emote':
        return (
          <div className="w-10 h-10 rounded-full border border-[rgba(238,206,120,0.72)] bg-[rgba(128,96,24,0.34)] flex flex-col items-center justify-center gap-0.5 text-[#fff2c2]">
            <Smile className="w-4 h-4" />
          </div>
        );
      case 'ping':
        return (
          <div className="w-10 h-10 rounded-full border border-[rgba(120,224,242,0.72)] bg-[rgba(22,86,104,0.34)] flex flex-col items-center justify-center gap-0.5 text-[#dff8ff]">
            <Flag className="w-4 h-4" />
          </div>
        );
      case 'turn180':
        return (
          <div className="w-10 h-10 rounded-full border border-[rgba(196,214,208,0.68)] bg-[rgba(20,32,30,0.46)] flex flex-col items-center justify-center gap-0.5 text-[#e6f2ee]">
            <RotateCw className="w-3.5 h-3.5" />
            <span className="text-[7px] font-mono-num font-bold leading-none">180°</span>
          </div>
        );
      default:
        return <span>{label}</span>;
    }
  };

  return (
    <div
      dir="ltr"
      data-allow-touch="true"
      className="fixed inset-0 z-[70] select-none overflow-hidden bg-[rgba(5,5,5,0.42)]"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(162,212,196,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(162,212,196,0.06) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
      }}
      onPointerMove={(e) => moveDrag(e.clientX, e.clientY, e.pointerId)}
      onPointerUp={(e) => endDrag(e.pointerId)}
      onPointerCancel={(e) => endDrag(e.pointerId)}
    >
      {/* Top Control Toolbar */}
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="fixed top-2.5 left-1/2 -translate-x-1/2 z-[80] w-[96vw] max-w-2xl rounded border border-[rgba(164,218,200,0.32)] bg-[rgba(9,16,17,0.95)] p-2.5 sm:p-3 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[rgba(182,200,194,0.14)]">
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-[#eef7f4] truncate">
              {isAr ? 'تخصيص أزرار التحكم (اسحب أي زر لتغيير مكانه)' : 'Customize HUD (Drag any button to reposition)'}
            </h2>
            <p className="text-[10px] sm:text-[11px] text-[#8eb2a7]">
              {isAr ? 'المحدد الآن:' : 'Selected:'}{' '}
              <span className="font-bold text-[#9ff0d4]">
                {isAr ? HUD_CONTROL_LABELS[selected].ar : HUD_CONTROL_LABELS[selected].en}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="h-8 px-2.5 rounded border border-[rgba(220,162,110,0.45)] bg-[rgba(48,30,14,0.75)] hover:bg-[rgba(68,42,18,0.85)] text-[11px] font-semibold text-[#f5dab8] flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'إعادة التعيين' : 'Reset'}</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="h-8 px-3 rounded border border-[rgba(128,236,196,0.68)] bg-[rgba(34,110,88,0.72)] hover:bg-[rgba(46,138,110,0.85)] text-[11px] font-bold text-[#f2fff9] flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isAr ? 'حفظ التخطيط' : 'Save Layout'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق' : 'Close'}
              className="w-8 h-8 rounded border border-[rgba(182,200,194,0.24)] bg-[#0b1213] hover:bg-[#172424] flex items-center justify-center text-[#c6d6d0] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Independent Size (50% - 150%) & Opacity Sliders */}
        <div className="grid grid-cols-2 gap-3 pt-2.5 items-center">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#c5d7d1]">{isAr ? 'الحجم' : 'Size'}</span>
              <span className="font-mono-num font-bold text-[#9cf0d4]">{Math.round(selCfg.scale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.5}
              step={0.05}
              value={selCfg.scale}
              onChange={(e) => updateSelected({ scale: parseFloat(e.target.value) })}
              className="horror-slider"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#c5d7d1]">{isAr ? 'الشفافية' : 'Opacity'}</span>
              <span className="font-mono-num font-bold text-[#9cf0d4]">{Math.round(selCfg.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={1.0}
              step={0.05}
              value={selCfg.opacity}
              onChange={(e) => updateSelected({ opacity: parseFloat(e.target.value) })}
              className="horror-slider"
            />
          </div>
        </div>
      </div>

      {/* Draggable Live Control Previews */}
      {HUD_CONTROL_ORDER.map((id) => {
        const item = draft[id];
        const isSel = selected === id;
        return (
          <div
            key={id}
            data-hud-drag="true"
            onPointerDown={(e) => {
              e.stopPropagation();
              (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
              startDrag(id, e.clientX, e.clientY, e.pointerId);
            }}
            onPointerMove={(e) => {
              e.stopPropagation();
              moveDrag(e.clientX, e.clientY, e.pointerId);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              endDrag(e.pointerId);
            }}
            onPointerCancel={(e) => {
              e.stopPropagation();
              endDrag(e.pointerId);
            }}
            className="fixed touch-none cursor-grab active:cursor-grabbing flex flex-col items-center"
            style={{
              left: `${item.xPct}%`,
              top: `${item.yPct}%`,
              transform: `translate(-50%, -50%) scale(${item.scale})`,
              opacity: item.opacity,
              zIndex: isSel ? 76 : 72,
            }}
          >
            <div
              className="relative rounded-full p-1 transition-shadow"
              style={{
                borderRadius: id === 'inventory' ? 10 : 9999,
                outline: isSel ? '2px dashed #7ef2c8' : '1px dashed rgba(210,232,224,0.28)',
                outlineOffset: '3px',
                boxShadow: isSel ? '0 0 18px rgba(96,240,188,0.4)' : 'none',
              }}
            >
              {renderPreviewContent(id)}
            </div>
            <span className="mt-1 px-1.5 py-0.5 rounded bg-[rgba(5,10,11,0.86)] text-[8px] font-bold text-[#d8ece5] whitespace-nowrap pointer-events-none">
              {isAr ? HUD_CONTROL_LABELS[id].ar : HUD_CONTROL_LABELS[id].en}
            </span>
          </div>
        );
      })}
    </div>
  );
};
