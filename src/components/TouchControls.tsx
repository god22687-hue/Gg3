import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Battery,
  BatteryCharging,
  Beef,
  Cog,
  CupSoda,
  Drumstick,
  EyeOff,
  FileText,
  Fish,
  Flag,
  Flashlight,
  FlashlightOff,
  Footprints,
  Hammer,
  Hand,
  HeartPulse,
  KeyRound,
  Laugh,
  LogOut,
  Music,
  PackagePlus,
  RotateCw,
  Scissors,
  Shield,
  Smile,
  Sparkles,
  SprayCan,
  Trash2,
  Unlock,
  Utensils,
  Wine,
  Wrench,
  Zap,
  Clock,
  Wind,
  Lock,
  Camera,
  Flame,
  Fuel,
  Radio,
  Bandage,
  FlaskConical,
  Shirt,
  Disc,
  Eye,
  PenTool,
} from 'lucide-react';
import { HudLayoutConfig } from '../game/hudLayout';
import { ControlMode, EmoteKind, InteractPrompt, InventoryItem, LocaleStrings } from '../game/types';

interface TouchControlsProps {
  visible: boolean;
  controlMode: ControlMode;
  isPortrait: boolean;
  hudLayout: HudLayoutConfig;
  strings: LocaleStrings;
  language: 'ar' | 'en';
  hasFlashlight: boolean;
  flashlightOn: boolean;
  flashlightBattery: number;
  crouching: boolean;
  sprinting: boolean;
  stamina: number;
  hasWeapon: boolean;
  isHiding: boolean;
  inTrap: boolean;
  prompt: InteractPrompt | null;
  hidePrompt: InteractPrompt | null;
  holdProgress: number; // 0..1
  inventory: (InventoryItem | null)[];
  selectedSlot: number;
  onJoystick: (x: number, y: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onToggleFlashlight: () => void;
  onToggleCrouch: () => void;
  onSprintHeld: (held: boolean) => void;
  onInteractDown: () => void;
  onInteractUp: () => void;
  onHide: () => void;
  onStrike: () => void;
  onSelectSlot: (idx: number) => void;
  onDropSelected: () => void;
  onUseSelected?: () => void;
  onJump?: () => void;
  nearbyReviveId?: string | null;
  nearbyReviveName?: string | null;
  reviveHoldProgress?: number; // 0..1 over 12s
  bloodBagsCount?: number;
  carryingTeammateId?: string | null;
  nearbyCarryId?: string | null;
  nearbyBoostId?: string | null;
  nearbyShoveId?: string | null;
  doorPeeking?: boolean;
  onRevive?: () => void;
  onReviveHoldStart?: () => void;
  onReviveHoldEnd?: () => void;
  onCarryToggle?: () => void;
  onBoost?: () => void;
  onShove?: () => void;
  onThrowArc?: () => void;
  onEmote?: (emote: EmoteKind) => void;
  onQuickPing?: () => void;
  onTurn180?: () => void;
  inspectedItemHint?: { name: string; hint: string } | null;
  hasRedFlashlight?: boolean;
  redFlashlightOn?: boolean;
  onToggleRedFlashlight?: () => void;
  breathHold?: number;
  breathActive?: boolean;
  onBreathHoldStart?: () => void;
  onBreathHoldEnd?: () => void;
  cabinetCapacity?: number;
  onWatchHoldStart?: () => void;
  onWatchHoldEnd?: () => void;
  nearbyBarricadeDoorId?: string | null;
  onBarricadeDoor?: () => void;
  hasPolaroid?: boolean;
  polaroidFlashes?: number;
  onPolaroidFlash?: () => void;
  hasLighter?: boolean;
  lighterOn?: boolean;
  lighterFuel?: number;
  onToggleLighter?: () => void;
  hasEmf?: boolean;
  emfLevel?: number;
  canCraftBandage?: boolean;
  canCraftWeapon?: boolean;
  onCraftBandage?: () => void;
  onCraftWeapon?: () => void;
  peekingSide?: -1 | 0 | 1;
  onPeekSide?: (side: -1 | 0 | 1) => void;
  wallWriteMode?: 'off' | 'blood' | 'chalk';
  onCycleWallWrite?: () => void;
}

const STICK_RADIUS = 30;
const MAX_LOOK_STEP = 90;

function renderItemIcon(kind: InventoryItem['kind']) {
  const cls = 'w-3.5 h-3.5 sm:w-4 sm:h-4';
  switch (kind) {
    case 'flashlight':
      return <Flashlight className={`${cls} text-[#f2dfb0]`} />;
    case 'battery':
      return <BatteryCharging className={`${cls} text-[#9ee8ba]`} />;
    case 'key_404':
      return <KeyRound className={`${cls} text-[#e4c16e]`} />;
    case 'key_wing_4w':
      return <KeyRound className={`${cls} text-[#6ecbb8]`} />;
    case 'key_stair_4':
      return <KeyRound className={`${cls} text-[#e68470]`} />;
    case 'key_stair_3':
      return <KeyRound className={`${cls} text-[#8eb8e0]`} />;
    case 'key_stair_2':
      return <KeyRound className={`${cls} text-[#c89cde]`} />;
    case 'key_exit':
      return <KeyRound className={`${cls} text-[#ffe678]`} />;
    case 'car_key':
      return <KeyRound className={`${cls} text-[#84d8f2]`} />;
    case 'safe_key':
      return <KeyRound className={`${cls} text-[#e8a45c]`} />;
    case 'guard_key':
      return <KeyRound className={`${cls} text-[#94d996]`} />;
    case 'master_key':
      return <KeyRound className={`${cls} text-[#ffdf66]`} />;
    case 'nurse_key':
      return <KeyRound className={`${cls} text-[#f096c4]`} />;
    case 'screwdriver':
      return <Wrench className={`${cls} text-[#df7c68]`} />;
    case 'crowbar':
      return <Hammer className={`${cls} text-[#cf6f68]`} />;
    case 'hammer':
      return <Hammer className={`${cls} text-[#e0b878]`} />;
    case 'wire_cutter':
      return <Scissors className={`${cls} text-[#d9847c]`} />;
    case 'gear':
      return <Cog className={`${cls} text-[#c0cbd0]`} />;
    case 'car_battery':
      return <Battery className={`${cls} text-[#7ee0a8]`} />;
    case 'meat':
      return <Beef className={`${cls} text-[#e07268]`} />;
    case 'code_note':
      return <FileText className={`${cls} text-[#dcd6c3]`} />;
    case 'uv_flashlight':
      return <Sparkles className={`${cls} text-[#c084fc]`} />;
    case 'spray_paint':
      return <SprayCan className={`${cls} text-[#f87171]`} />;
    case 'fuse':
      return <Zap className={`${cls} text-[#facc15]`} />;
    case 'food_beans':
      return <Utensils className={`${cls} text-[#eab308]`} />;
    case 'food_tuna':
      return <Fish className={`${cls} text-[#7dd3fc]`} />;
    case 'food_pepsi':
      return <CupSoda className={`${cls} text-[#60a5fa]`} />;
    case 'food_chicken':
      return <Drumstick className={`${cls} text-[#fb923c]`} />;
    case 'distraction_bottle':
      return <Wine className={`${cls} text-[#86efac]`} />;
    case 'blood_bag':
      return <HeartPulse className={`${cls} text-[#f87171]`} />;
    case 'recall_part':
      return <Cog className={`${cls} text-[#5eead4]`} />;
    case 'recall_device':
      return <Shield className={`${cls} text-[#2dd4bf]`} />;
    case 'red_flashlight':
      return <Flashlight className={`${cls} text-[#ff4b4b]`} />;
    case 'fuel_can':
      return <Fuel className={`${cls} text-[#e05248]`} />;
    case 'polaroid_cam':
      return <Camera className={`${cls} text-[#e6dfd2]`} />;
    case 'lighter':
      return <Flame className={`${cls} text-[#f59e0b]`} />;
    case 'emf_meter':
      return <Radio className={`${cls} text-[#4ade80]`} />;
    case 'winter_suit':
      return <Shirt className={`${cls} text-[#93c5fd]`} />;
    case 'cassette_tape':
      return <Disc className={`${cls} text-[#d6c298]`} />;
    case 'med_bottle':
      return <HeartPulse className={`${cls} text-[#f87171]`} />;
    case 'toxic_vial':
      return <FlaskConical className={`${cls} text-[#a3e635]`} />;
    case 'cloth':
      return <PackagePlus className={`${cls} text-[#dcd6c4]`} />;
    case 'alcohol':
      return <FlaskConical className={`${cls} text-[#60a5fa]`} />;
    case 'pipe':
      return <Wrench className={`${cls} text-[#9ca3af]`} />;
    case 'duct_tape':
      return <Cog className={`${cls} text-[#94a3b8]`} />;
    case 'crafted_bandage':
      return <Bandage className={`${cls} text-[#f3f0e6]`} />;
    case 'crafted_weapon':
      return <Hammer className={`${cls} text-[#cbd5e1]`} />;
    default:
      return <PackagePlus className={`${cls} text-[#d6e2de]`} />;
  }
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  visible,
  controlMode,
  isPortrait: _isPortrait,
  hudLayout,
  strings,
  language,
  hasFlashlight,
  flashlightOn,
  flashlightBattery,
  crouching,
  sprinting,
  stamina,
  hasWeapon,
  isHiding,
  inTrap,
  prompt,
  hidePrompt,
  holdProgress: _holdProgress,
  inventory,
  selectedSlot,
  onJoystick,
  onLookDelta,
  onToggleFlashlight,
  onToggleCrouch,
  onSprintHeld,
  onInteractDown,
  onInteractUp,
  onHide,
  onStrike,
  onSelectSlot,
  onDropSelected,
  onUseSelected,
  onJump,
  nearbyReviveId,
  nearbyReviveName,
  reviveHoldProgress = 0,
  bloodBagsCount = 0,
  carryingTeammateId,
  nearbyCarryId,
  nearbyBoostId,
  nearbyShoveId,
  doorPeeking,
  onRevive,
  onReviveHoldStart,
  onReviveHoldEnd,
  onCarryToggle,
  onBoost,
  onShove,
  onThrowArc,
  onEmote,
  onQuickPing,
  onTurn180,
  inspectedItemHint,
  hasRedFlashlight = false,
  redFlashlightOn = false,
  onToggleRedFlashlight,
  breathHold = 100,
  breathActive = false,
  onBreathHoldStart,
  onBreathHoldEnd,
  cabinetCapacity = 0,
  onWatchHoldStart,
  onWatchHoldEnd,
  nearbyBarricadeDoorId = null,
  onBarricadeDoor,
  hasPolaroid = false,
  polaroidFlashes = 0,
  onPolaroidFlash,
  hasLighter = false,
  lighterOn = false,
  lighterFuel = 100,
  onToggleLighter,
  hasEmf = false,
  emfLevel = 0,
  canCraftBandage = false,
  canCraftWeapon = false,
  onCraftBandage,
  onCraftWeapon,
  peekingSide = 0,
  onPeekSide,
  wallWriteMode = 'off',
  onCycleWallWrite,
}) => {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [stickActive, setStickActive] = useState(false);
  const [emoteOpen, setEmoteOpen] = useState(false);

  const stickTouchId = useRef<number | null>(null);
  const stickOrigin = useRef({ x: 0, y: 0 });
  const stickScaleRef = useRef(1);
  const lookTouchId = useRef<number | null>(null);
  const lookLast = useRef({ x: 0, y: 0 });

  if (!visible) return null;

  const stop = (e: React.TouchEvent | React.MouseEvent) => e.stopPropagation();

  const handleStickStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickTouchId.current !== null) return;
    const t = e.changedTouches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    stickTouchId.current = t.identifier;
    stickScaleRef.current = Math.max(0.5, hudLayout.joystick.scale);
    stickOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    setStickActive(true);
    updateStick(t.clientX, t.clientY);
  };

  const updateStick = (clientX: number, clientY: number) => {
    const scale = stickScaleRef.current;
    const dx = (clientX - stickOrigin.current.x) / scale;
    const dy = (clientY - stickOrigin.current.y) / scale;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, STICK_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0.01 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0.01 ? Math.sin(angle) * clamped : 0;
    setKnobOffset({ x: kx, y: ky });
    onJoystick(kx / STICK_RADIUS, -ky / STICK_RADIUS);
  };

  const handleStickMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === stickTouchId.current) {
        updateStick(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleStickEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === stickTouchId.current) {
        stickTouchId.current = null;
        setStickActive(false);
        setKnobOffset({ x: 0, y: 0 });
        onJoystick(0, 0);
        break;
      }
    }
  };

  const handleLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchId.current !== null) return;
    const target = e.target as HTMLElement | null;
    // Strictly isolate camera rotation from any HUD button or joystick
    if (target?.closest('[data-hud-control="true"]')) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === stickTouchId.current) continue;
      lookTouchId.current = t.identifier;
      lookLast.current = { x: t.clientX, y: t.clientY };
      break;
    }
  };

  const handleLookMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookTouchId.current && t.identifier !== stickTouchId.current) {
        const rawDx = t.clientX - lookLast.current.x;
        const rawDy = t.clientY - lookLast.current.y;
        lookLast.current = { x: t.clientX, y: t.clientY };
        const dx = Math.max(-MAX_LOOK_STEP, Math.min(MAX_LOOK_STEP, rawDx));
        const dy = Math.max(-MAX_LOOK_STEP, Math.min(MAX_LOOK_STEP, rawDy));
        onLookDelta(dx, dy);
        break;
      }
    }
  };

  const handleLookEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchId.current) {
        lookTouchId.current = null;
        break;
      }
    }
  };

  const placedStyle = (id: keyof HudLayoutConfig, extraOpacity = 1): React.CSSProperties => {
    const cfg = hudLayout[id];
    return {
      left: `${cfg.xPct}%`,
      top: `${cfg.yPct}%`,
      transform: `translate(-50%, -50%) scale(${cfg.scale})`,
      opacity: cfg.opacity * extraOpacity,
    };
  };

  const isItemPickup = prompt?.kind === 'pickup_item';
  const selectedItem = inventory[selectedSlot];
  const isTouchMode = controlMode === 'touch';
  const usableMeta = (() => {
    if (!selectedItem) return null;
    const ar = language === 'ar';
    switch (selectedItem.kind) {
      case 'uv_flashlight':
        return { label: ar ? 'أشعة UV' : 'UV', icon: <Sparkles className="w-3 h-3 text-[#d8b4fe]" />, cls: 'border-[rgba(192,132,252,0.62)] bg-[rgba(58,22,92,0.64)] text-[#f3e8ff]' };
      case 'spray_paint':
        return { label: ar ? `بخاخ ${selectedItem.uses ?? 0}` : `Spray ${selectedItem.uses ?? 0}`, icon: <SprayCan className="w-3 h-3 text-[#fca5a5]" />, cls: 'border-[rgba(248,113,113,0.62)] bg-[rgba(88,20,20,0.64)] text-[#fee2e2]' };
      case 'food_beans':
      case 'food_tuna':
      case 'food_chicken':
      case 'meat':
        return { label: ar ? 'أكل' : 'Eat', icon: <Utensils className="w-3 h-3 text-[#fcd34d]" />, cls: 'border-[rgba(251,191,36,0.58)] bg-[rgba(78,50,14,0.66)] text-[#fef3c7]' };
      case 'food_pepsi':
        return { label: ar ? 'شرب' : 'Drink', icon: <CupSoda className="w-3 h-3 text-[#93c5fd]" />, cls: 'border-[rgba(96,165,250,0.58)] bg-[rgba(16,42,82,0.66)] text-[#dbeafe]' };
      case 'distraction_bottle':
        return { label: ar ? 'رمي' : 'Throw', icon: <Wine className="w-3 h-3 text-[#86efac]" />, cls: 'border-[rgba(134,239,172,0.58)] bg-[rgba(16,58,34,0.66)] text-[#dcfce7]' };
      default:
        return null;
    }
  })();

  return (
    <div dir="ltr" className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden">
      {/* FULL-SCREEN Multi-Touch Camera Look Surface (strictly isolated from all HUD controls) */}
      {isTouchMode && (
        <div
          className="fixed inset-0 pointer-events-auto touch-none"
          onTouchStart={handleLookStart}
          onTouchMove={handleLookMove}
          onTouchEnd={handleLookEnd}
          onTouchCancel={handleLookEnd}
        />
      )}

      {/* Minimal icon-only Peek indicator when silently sliding a door open */}
      {doorPeeking && (
        <div className="fixed left-1/2 top-[56%] -translate-x-1/2 pointer-events-none flex items-center justify-center w-8 h-8 rounded-full border border-[rgba(148,236,196,0.55)] bg-[rgba(10,28,22,0.55)] text-[#b8ffe0]">
          <Hand className="w-3.5 h-3.5" />
        </div>
      )}

      {/* Subtle hint for Keyboard & Mouse Pointer Lock mode */}
      {controlMode === 'keyboard' && (
        <div
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed bottom-16 left-1/2 -translate-x-1/2 pointer-events-none px-3 py-1 rounded bg-[rgba(6,11,12,0.58)] text-[11px] text-[#9bb0a9] whitespace-nowrap"
        >
          {strings.pointerLockHint}
        </div>
      )}

      {/* Custom-placed Stamina bar when sprinting */}
      {isTouchMode && stamina < 98 && (
        <div
          className="fixed pointer-events-none w-20 h-1 rounded-full bg-[rgba(8,14,13,0.48)] border border-[rgba(200,216,210,0.16)] overflow-hidden"
          style={{
            left: `${hudLayout.sprint.xPct}%`,
            top: `${Math.max(4, hudLayout.sprint.yPct - 7)}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${stamina}%`,
              backgroundColor: stamina < 25 ? '#c7584a' : '#c6ddd4',
            }}
          />
        </div>
      )}

      {/* Virtual Joystick (independently positioned & scaled) */}
      {isTouchMode && (
        <div
          data-hud-control="true"
          className="fixed pointer-events-auto touch-none w-[74px] h-[74px] flex items-center justify-center"
          style={placedStyle('joystick')}
          onTouchStart={handleStickStart}
          onTouchMove={handleStickMove}
          onTouchEnd={handleStickEnd}
          onTouchCancel={handleStickEnd}
        >
          <div
            className="relative w-full h-full rounded-full border transition-colors"
            style={{
              background: stickActive ? 'rgba(18, 28, 26, 0.34)' : 'rgba(10, 16, 15, 0.2)',
              borderColor: stickActive ? 'rgba(202, 224, 215, 0.5)' : 'rgba(182, 200, 194, 0.22)',
            }}
          >
            <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[rgba(210,224,218,0.3)]">
              <ArrowUp className="w-2.5 h-2.5" />
            </span>
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[rgba(210,224,218,0.3)]">
              <ArrowDown className="w-2.5 h-2.5" />
            </span>
            <div
              className="absolute left-1/2 top-1/2 w-8 h-8 rounded-full border"
              style={{
                transform: `translate(calc(-50% + ${knobOffset.x}px), calc(-50% + ${knobOffset.y}px))`,
                background: stickActive ? 'rgba(208, 224, 218, 0.32)' : 'rgba(190, 208, 201, 0.16)',
                borderColor: stickActive ? 'rgba(232, 244, 239, 0.68)' : 'rgba(204, 220, 214, 0.3)',
              }}
            />
          </div>
        </div>
      )}

      {/* 5-Slot Inventory Bar (independently positioned & scaled) */}
      <div
        data-hud-control="true"
        className="fixed pointer-events-auto flex items-end gap-1 max-w-[96vw]"
        style={placedStyle('inventory')}
      >
        <div
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="flex items-center gap-1 p-1 rounded bg-[rgba(7,12,13,0.46)] border border-[rgba(182,200,194,0.2)]"
        >
          {inventory.slice(0, 5).map((item, idx) => {
            const active = idx === selectedSlot;
            return (
              <button
                key={idx}
                type="button"
                data-hud-control="true"
                title={item ? (language === 'ar' ? item.nameAr : item.nameEn) : undefined}
                onTouchStart={(e) => {
                  stop(e);
                  e.preventDefault();
                  onSelectSlot(idx);
                }}
                onClick={(e) => {
                  stop(e);
                  onSelectSlot(idx);
                }}
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded border flex flex-col items-center justify-center transition-colors cursor-pointer"
                style={{
                  background: active ? 'rgba(42, 62, 57, 0.6)' : 'rgba(12, 18, 18, 0.38)',
                  borderColor: active ? 'rgba(206, 228, 218, 0.68)' : 'rgba(170, 188, 182, 0.18)',
                }}
              >
                <span className="absolute top-0 right-0.5 text-[7px] font-mono-num text-[rgba(200,216,210,0.42)]">
                  {idx + 1}
                </span>
                {item && renderItemIcon(item.kind)}
                {item?.kind === 'flashlight' && (
                  <div className="absolute bottom-0.5 left-1 right-1 h-0.5 rounded-full bg-[rgba(0,0,0,0.55)] overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${flashlightBattery}%`,
                        backgroundColor: flashlightBattery < 20 ? '#d95848' : '#edd58e',
                      }}
                    />
                  </div>
                )}
                {item?.kind === 'spray_paint' && item.uses !== undefined && (
                  <span className="absolute bottom-0 left-0.5 text-[7px] font-mono-num font-bold leading-none text-[#fca5a5] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
                    {item.uses}
                  </span>
                )}
                {item?.kind === 'polaroid_cam' && (
                  <span className="absolute bottom-0 left-0.5 text-[7px] font-mono-num font-bold leading-none text-[#fde68a] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
                    {polaroidFlashes}
                  </span>
                )}
                {item?.kind === 'lighter' && (
                  <span className="absolute bottom-0 left-0.5 text-[7px] font-mono-num font-bold leading-none text-[#fbbf24] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
                    {lighterFuel}%
                  </span>
                )}
                {item && (item.quantity ?? 1) > 1 && (
                  <span className="absolute bottom-0 left-0.5 px-0.5 rounded bg-[rgba(5,12,10,0.86)] text-[8px] font-mono-num font-bold leading-none text-[#9ff0c8] drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
                    x{item.quantity}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {usableMeta && onUseSelected && (
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onUseSelected();
            }}
            onClick={(e) => {
              stop(e);
              onUseSelected();
            }}
            aria-label={usableMeta.label}
            className={`h-8 sm:h-9 px-2 rounded border flex flex-col items-center justify-center gap-0.5 text-[7px] font-bold cursor-pointer active:scale-95 ${usableMeta.cls}`}
          >
            {usableMeta.icon}
            <span className="whitespace-nowrap">{usableMeta.label}</span>
          </button>
        )}

        {selectedItem && (
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onDropSelected();
            }}
            onClick={(e) => {
              stop(e);
              onDropSelected();
            }}
            aria-label={strings.drop}
            className="h-8 sm:h-9 px-2 rounded border border-[rgba(210,126,112,0.34)] bg-[rgba(48,18,16,0.5)] text-[#edd0ca] flex items-center justify-center cursor-pointer active:scale-95"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Manual Crafting mini-buttons inside Inventory UI */}
        {canCraftBandage && onCraftBandage && (
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onCraftBandage();
            }}
            onClick={(e) => {
              stop(e);
              onCraftBandage();
            }}
            aria-label={language === 'ar' ? 'صنع ضمادة' : 'Craft Bandage'}
            className="h-8 sm:h-9 px-2 rounded border border-[rgba(134,239,172,0.5)] bg-[rgba(16,46,28,0.68)] text-[#bbf7d0] flex items-center gap-1 text-[8px] font-bold cursor-pointer active:scale-95"
          >
            <Bandage className="w-3 h-3" />
            <span>{language === 'ar' ? 'صنع' : 'Craft'}</span>
          </button>
        )}
        {canCraftWeapon && onCraftWeapon && (
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onCraftWeapon();
            }}
            onClick={(e) => {
              stop(e);
              onCraftWeapon();
            }}
            aria-label={language === 'ar' ? 'تركيب سلاح' : 'Craft Weapon'}
            className="h-8 sm:h-9 px-2 rounded border border-[rgba(251,191,36,0.5)] bg-[rgba(54,36,12,0.68)] text-[#fde68a] flex items-center gap-1 text-[8px] font-bold cursor-pointer active:scale-95"
          >
            <Hammer className="w-3 h-3" />
            <span>{language === 'ar' ? 'تركيب' : 'Weld'}</span>
          </button>
        )}
      </div>

      {/* Subtle Cryptic Bottom Item Hint (auto-hides on forward/backward movement) */}
      {inspectedItemHint && (
        <div
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed bottom-1 left-1/2 -translate-x-1/2 z-25 pointer-events-none px-3 py-0.5 rounded bg-[rgba(5,5,5,0.72)] border border-[rgba(182,200,194,0.16)] text-center max-w-[90vw]"
        >
          <span className="text-[10px] font-bold text-[#e6f2ee]">{inspectedItemHint.name}</span>
          <span className="mx-1.5 text-[9px] text-[#7f938d]">—</span>
          <span className="text-[10px] italic text-[#adc2bb]">{inspectedItemHint.hint}</span>
        </div>
      )}

      {/* Individual Custom-Placed Touch Action Buttons */}
      {isTouchMode && (
        <>
          {/* Flashlight */}
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onToggleFlashlight();
            }}
            onClick={(e) => {
              stop(e);
              onToggleFlashlight();
            }}
            aria-label={strings.flashlight}
            className="fixed pointer-events-auto w-10 h-10 rounded-full border flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer"
            style={{
              ...placedStyle('flashlight'),
              background: !hasFlashlight
                ? 'rgba(10,14,14,0.18)'
                : flashlightOn
                  ? 'rgba(235, 220, 178, 0.24)'
                  : 'rgba(10, 16, 15, 0.3)',
              borderColor: !hasFlashlight
                ? 'rgba(160,176,170,0.16)'
                : flashlightOn
                  ? 'rgba(244, 226, 176, 0.6)'
                  : 'rgba(182, 200, 194, 0.24)',
              color: !hasFlashlight ? '#5e6f69' : flashlightOn ? '#f6e7bd' : '#c5d3cd',
            }}
          >
            {flashlightOn ? <Flashlight className="w-3.5 h-3.5" /> : <FlashlightOff className="w-3.5 h-3.5" />}
            <span className="text-[7px] leading-none font-semibold whitespace-nowrap">
              {hasFlashlight ? `${flashlightBattery}%` : strings.flashlight}
            </span>
          </button>

          {/* Crouch */}
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onToggleCrouch();
            }}
            onClick={(e) => {
              stop(e);
              onToggleCrouch();
            }}
            aria-label={strings.crouch}
            className="fixed pointer-events-auto w-10 h-10 rounded-full border flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer"
            style={{
              ...placedStyle('crouch'),
              background: crouching ? 'rgba(116, 168, 154, 0.28)' : 'rgba(10, 16, 15, 0.28)',
              borderColor: crouching ? 'rgba(156, 214, 198, 0.6)' : 'rgba(182, 200, 194, 0.22)',
              color: crouching ? '#d9f2ea' : '#c5d3cd',
            }}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span className="text-[7px] leading-none font-semibold whitespace-nowrap">{strings.crouch}</span>
          </button>

          {/* Sprint */}
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onSprintHeld(true);
            }}
            onTouchEnd={(e) => {
              stop(e);
              onSprintHeld(false);
            }}
            onTouchCancel={(e) => {
              stop(e);
              onSprintHeld(false);
            }}
            onMouseDown={(e) => {
              stop(e);
              onSprintHeld(true);
            }}
            onMouseUp={(e) => {
              stop(e);
              onSprintHeld(false);
            }}
            onMouseLeave={() => onSprintHeld(false)}
            aria-label={strings.sprint}
            className="fixed pointer-events-auto w-10 h-10 rounded-full border flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer"
            style={{
              ...placedStyle('sprint'),
              background: sprinting ? 'rgba(186, 114, 96, 0.3)' : 'rgba(10, 16, 15, 0.28)',
              borderColor: sprinting ? 'rgba(228, 156, 134, 0.64)' : 'rgba(182, 200, 194, 0.22)',
              color: sprinting ? '#f6d8cf' : '#c5d3cd',
            }}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span className="text-[7px] leading-none font-semibold whitespace-nowrap">{strings.sprint}</span>
          </button>

          {/* Strike / Defend */}
          {hasWeapon && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onStrike();
              }}
              onClick={(e) => {
                stop(e);
                onStrike();
              }}
              aria-label={strings.strike}
              className="fixed pointer-events-auto w-10 h-10 rounded-full border flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer"
              style={{
                ...placedStyle('strike'),
                background: 'rgba(168, 52, 44, 0.32)',
                borderColor: 'rgba(238, 128, 114, 0.68)',
                color: '#ffe2dd',
              }}
            >
              <Hammer className="w-3.5 h-3.5" />
              <span className="text-[7px] leading-none font-bold whitespace-nowrap">{strings.strike}</span>
            </button>
          )}

          {/* Dedicated Hide Button */}
          {hidePrompt && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onHide();
              }}
              onClick={(e) => {
                stop(e);
                onHide();
              }}
              aria-label={language === 'ar' ? 'اختباء' : 'Hide'}
              className="fixed pointer-events-auto w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              style={{
                ...placedStyle('hide'),
                background: 'rgba(34, 86, 128, 0.38)',
                borderColor: 'rgba(138, 206, 248, 0.78)',
                color: '#e6f6ff',
              }}
            >
              <EyeOff className="w-4 h-4" />
            </button>
          )}

          {/* Dedicated Take Item / Pickup Button */}
          {isItemPickup && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onInteractDown();
              }}
              onTouchEnd={(e) => {
                stop(e);
                onInteractUp();
              }}
              onTouchCancel={(e) => {
                stop(e);
                onInteractUp();
              }}
              onMouseDown={(e) => {
                stop(e);
                onInteractDown();
              }}
              onMouseUp={(e) => {
                stop(e);
                onInteractUp();
              }}
              onMouseLeave={onInteractUp}
              aria-label={strings.takeItem}
              className="fixed pointer-events-auto w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              style={{
                ...placedStyle('pickup'),
                background: 'rgba(148, 114, 34, 0.36)',
                borderColor: 'rgba(244, 218, 128, 0.8)',
                color: '#fff1bd',
              }}
            >
              <PackagePlus className="w-4 h-4" />
            </button>
          )}

          {/* Primary Interact / Exit Hide / Escape Trap Button */}
          <button
            type="button"
            data-hud-control="true"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onInteractDown();
            }}
            onTouchEnd={(e) => {
              stop(e);
              onInteractUp();
            }}
            onTouchCancel={(e) => {
              stop(e);
              onInteractUp();
            }}
            onMouseDown={(e) => {
              stop(e);
              onInteractDown();
            }}
            onMouseUp={(e) => {
              stop(e);
              onInteractUp();
            }}
            onMouseLeave={onInteractUp}
            aria-label={inTrap ? strings.escapeTrap : isHiding ? strings.exitHide : strings.interact}
            className="fixed pointer-events-auto w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 cursor-pointer"
            style={{
              ...placedStyle('interact', prompt || isHiding || inTrap ? 1 : 0.72),
              background: inTrap
                ? 'rgba(196, 62, 44, 0.38)'
                : isHiding
                  ? 'rgba(84, 152, 192, 0.32)'
                  : prompt
                    ? 'rgba(84, 192, 146, 0.3)'
                    : 'rgba(10, 16, 15, 0.24)',
              borderColor: inTrap
                ? 'rgba(248, 128, 104, 0.82)'
                : isHiding
                  ? 'rgba(142, 206, 242, 0.76)'
                  : prompt
                    ? 'rgba(142, 238, 196, 0.78)'
                    : 'rgba(182, 200, 194, 0.22)',
              color: inTrap ? '#ffebe6' : isHiding ? '#e4f5ff' : prompt ? '#e8fff4' : '#96a8a2',
            }}
          >
            {inTrap ? (
              <Unlock className="w-4 h-4" />
            ) : isHiding ? (
              <LogOut className="w-4 h-4" />
            ) : (
              <Hand className="w-4 h-4" />
            )}
          </button>

          {/* Subtle Jump Button (for stairs & obstacles) */}
          {onJump && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onJump();
              }}
              onClick={(e) => {
                stop(e);
                onJump();
              }}
              aria-label={language === 'ar' ? 'قفز' : 'Jump'}
              className="fixed pointer-events-auto w-9 h-9 rounded-full border border-[rgba(182,200,194,0.24)] bg-[rgba(10,16,15,0.28)] text-[#c5d3cd] flex items-center justify-center active:scale-95 cursor-pointer"
              style={{
                left: `${Math.min(94, Math.max(6, hudLayout.sprint.xPct))}%`,
                top: `${Math.max(18, hudLayout.sprint.yPct - 14)}%`,
                transform: `translate(-50%, -50%) scale(${Math.min(1, hudLayout.sprint.scale)})`,
                opacity: hudLayout.sprint.opacity * 0.88,
              }}
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Contextual 12s Blood-Bag Revive + Carry/Drop Teammate Buttons */}
          {(nearbyReviveId || carryingTeammateId) && !isHiding && !inTrap && (
            <div className="fixed left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto flex items-center gap-3">
              {nearbyReviveId && (onReviveHoldStart || onRevive) && (
                <button
                  type="button"
                  data-hud-control="true"
                  title={nearbyReviveName ?? undefined}
                  onTouchStart={(e) => {
                    stop(e);
                    e.preventDefault();
                    if (onReviveHoldStart) onReviveHoldStart();
                    else onRevive?.();
                  }}
                  onTouchEnd={(e) => {
                    stop(e);
                    onReviveHoldEnd?.();
                  }}
                  onTouchCancel={(e) => {
                    stop(e);
                    onReviveHoldEnd?.();
                  }}
                  onMouseDown={(e) => {
                    stop(e);
                    if (onReviveHoldStart) onReviveHoldStart();
                  }}
                  onMouseUp={(e) => {
                    stop(e);
                    onReviveHoldEnd?.();
                  }}
                  onMouseLeave={() => onReviveHoldEnd?.()}
                  aria-label={language === 'ar' ? 'إنعاش (اضغط مطولًا 12ث)' : 'Revive (Hold 12s)'}
                  className="relative w-14 h-14 rounded-full border-2 border-[rgba(255,108,108,0.92)] bg-[rgba(138,24,24,0.78)] text-[#ffeceb] flex flex-col items-center justify-center active:scale-95 cursor-pointer shadow-[0_0_24px_rgba(255,72,72,0.55)]"
                >
                  <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r="25"
                      fill="none"
                      stroke="rgba(120,255,190,0.95)"
                      strokeWidth="3.5"
                      strokeDasharray={157}
                      strokeDashoffset={157 * (1 - Math.max(0, Math.min(1, reviveHoldProgress)))}
                    />
                  </svg>
                  <HeartPulse className="w-5 h-5" />
                  <span className="text-[8px] font-mono-num font-bold leading-none">
                    {reviveHoldProgress > 0 ? `${Math.ceil((1 - reviveHoldProgress) * 12)}s` : `${bloodBagsCount}🩸`}
                  </span>
                </button>
              )}
              {(nearbyCarryId || carryingTeammateId) && onCarryToggle && (
                <button
                  type="button"
                  data-hud-control="true"
                  onTouchStart={(e) => {
                    stop(e);
                    e.preventDefault();
                    onCarryToggle();
                  }}
                  onClick={(e) => {
                    stop(e);
                    onCarryToggle();
                  }}
                  aria-label={carryingTeammateId ? (language === 'ar' ? 'وضع' : 'Drop') : (language === 'ar' ? 'حمل' : 'Carry')}
                  className="w-12 h-12 rounded-full border-2 border-[rgba(244,198,102,0.88)] bg-[rgba(82,58,16,0.78)] text-[#fff3d2] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
                >
                  <Hand className="w-4 h-4" />
                  <span className="text-[9px] font-bold leading-none mt-0.5">
                    {carryingTeammateId ? (language === 'ar' ? 'وضع' : 'Drop') : (language === 'ar' ? 'حمل' : 'Carry')}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Contextual Co-op Shoulder Boost & Friend Shove Buttons */}
          {(nearbyBoostId || nearbyShoveId) && !nearbyReviveId && !isHiding && !inTrap && (
            <div className="fixed left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2 pointer-events-auto flex items-center gap-2.5">
              {nearbyBoostId && onBoost && (
                <button
                  type="button"
                  data-hud-control="true"
                  onTouchStart={(e) => {
                    stop(e);
                    e.preventDefault();
                    onBoost();
                  }}
                  onClick={(e) => {
                    stop(e);
                    onBoost();
                  }}
                  aria-label={language === 'ar' ? 'تسلق' : 'Boost'}
                  className="w-11 h-11 rounded-full border border-[rgba(116,232,196,0.8)] bg-[rgba(16,64,54,0.74)] text-[#d8fff3] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span className="text-[8px] font-bold leading-none">{language === 'ar' ? 'تسلق' : 'Boost'}</span>
                </button>
              )}
              {nearbyShoveId && onShove && (
                <button
                  type="button"
                  data-hud-control="true"
                  onTouchStart={(e) => {
                    stop(e);
                    e.preventDefault();
                    onShove();
                  }}
                  onClick={(e) => {
                    stop(e);
                    onShove();
                  }}
                  aria-label={language === 'ar' ? 'دفع' : 'Shove'}
                  className="w-11 h-11 rounded-full border border-[rgba(248,156,112,0.8)] bg-[rgba(78,34,16,0.74)] text-[#ffe5d8] flex flex-col items-center justify-center active:scale-95 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4 -rotate-90" />
                  <span className="text-[8px] font-bold leading-none">{language === 'ar' ? 'دفع' : 'Shove'}</span>
                </button>
              )}
            </div>
          )}

          {/* Parabolic Arc Throw Button when holding a throwable item */}
          {onThrowArc && inventory[selectedSlot] && inventory[selectedSlot]?.kind !== 'recall_device' && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onThrowArc();
              }}
              onClick={(e) => {
                stop(e);
                onThrowArc();
              }}
              aria-label={language === 'ar' ? 'رمي قوسي' : 'Throw'}
              className="fixed bottom-[64px] left-1/2 -translate-x-1/2 pointer-events-auto px-2.5 py-1 rounded-full border border-[rgba(148,224,200,0.45)] bg-[rgba(10,28,24,0.68)] text-[#d8f6ec] text-[9px] font-bold active:scale-95 cursor-pointer"
            >
              {language === 'ar' ? '↗ رمي' : '↗ Throw'}
            </button>
          )}

          {/* Quick Ping Button (custom-placed, silent visual marker) */}
          {onQuickPing && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onQuickPing();
              }}
              onClick={(e) => {
                stop(e);
                onQuickPing();
              }}
              aria-label={language === 'ar' ? 'إشارة سريعة' : 'Quick Ping'}
              className="fixed pointer-events-auto w-9 h-9 rounded-full border border-[rgba(120,224,242,0.6)] bg-[rgba(16,58,72,0.44)] text-[#d8f7ff] flex items-center justify-center active:scale-95 cursor-pointer"
              style={placedStyle('ping')}
            >
              <Flag className="w-4 h-4" />
            </button>
          )}

          {/* Quick 180° Turn Button (beside movement joystick) */}
          {onTurn180 && !isHiding && !inTrap && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onTurn180();
              }}
              onClick={(e) => {
                stop(e);
                onTurn180();
              }}
              aria-label={language === 'ar' ? 'التفات 180°' : 'Turn 180°'}
              className="fixed pointer-events-auto w-9 h-9 rounded-full border border-[rgba(196,214,208,0.48)] bg-[rgba(12,20,19,0.46)] text-[#e2f0eb] flex flex-col items-center justify-center active:scale-90 cursor-pointer"
              style={placedStyle('turn180')}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="text-[7px] font-mono-num font-bold leading-none">180°</span>
            </button>
          )}

          {/* Emote / Dance Wheel Button (custom-placed, PUBG/Free Fire style) */}
          {onEmote && !isHiding && !inTrap && (
            <div className="fixed pointer-events-auto" style={placedStyle('emote')}>
              {emoteOpen && (
                <div
                  data-hud-control="true"
                  className="absolute bottom-11 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1.5 rounded-full border border-[rgba(238,206,120,0.45)] bg-[rgba(12,18,19,0.88)] shadow-2xl"
                >
                  {(
                    [
                      ['wave', <Hand key="w" className="w-4 h-4" />],
                      ['dance', <Music key="d" className="w-4 h-4" />],
                      ['clap', <Sparkles key="c" className="w-4 h-4" />],
                      ['salute', <Shield key="s" className="w-4 h-4" />],
                      ['laugh', <Laugh key="l" className="w-4 h-4" />],
                    ] as [EmoteKind, React.ReactNode][]
                  ).map(([kind, icon]) => (
                    <button
                      key={kind}
                      type="button"
                      data-hud-control="true"
                      onTouchStart={(e) => {
                        stop(e);
                        e.preventDefault();
                        onEmote(kind);
                        setEmoteOpen(false);
                      }}
                      onClick={(e) => {
                        stop(e);
                        onEmote(kind);
                        setEmoteOpen(false);
                      }}
                      aria-label={kind}
                      className="w-9 h-9 rounded-full border border-[rgba(238,206,120,0.34)] bg-[rgba(62,48,16,0.68)] hover:bg-[rgba(96,74,24,0.85)] text-[#fff2c2] flex items-center justify-center active:scale-90 cursor-pointer"
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                data-hud-control="true"
                onTouchStart={(e) => {
                  stop(e);
                  e.preventDefault();
                  setEmoteOpen((v) => !v);
                }}
                onClick={(e) => {
                  stop(e);
                  setEmoteOpen((v) => !v);
                }}
                aria-label={language === 'ar' ? 'الرقصات والحركات' : 'Emotes'}
                className="w-9 h-9 rounded-full border border-[rgba(238,206,120,0.6)] bg-[rgba(72,54,18,0.44)] text-[#fff2c2] flex items-center justify-center active:scale-95 cursor-pointer"
              >
                <Smile className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Very small Mechanical Wristwatch hold button tucked far in bottom-left corner */}
      {onWatchHoldStart && onWatchHoldEnd && (
        <button
          type="button"
          data-hud-control="true"
          onTouchStart={(e) => {
            stop(e);
            e.preventDefault();
            onWatchHoldStart();
          }}
          onTouchEnd={(e) => {
            stop(e);
            onWatchHoldEnd();
          }}
          onTouchCancel={onWatchHoldEnd}
          onMouseDown={(e) => {
            stop(e);
            onWatchHoldStart();
          }}
          onMouseUp={onWatchHoldEnd}
          onMouseLeave={onWatchHoldEnd}
          aria-label={language === 'ar' ? 'الساعة اليدوية' : 'Wristwatch'}
          className="fixed bottom-1.5 left-1.5 pointer-events-auto w-7 h-7 rounded-full border border-[rgba(196,214,208,0.28)] bg-[rgba(8,14,15,0.45)] text-[#b8cfc6] flex items-center justify-center active:scale-90 cursor-pointer opacity-70 hover:opacity-100"
        >
          <Clock className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Rare Stealth Red Flashlight toggle (only when owned!) */}
      {hasRedFlashlight && onToggleRedFlashlight && (
        <button
          type="button"
          data-hud-control="true"
          onTouchStart={(e) => {
            stop(e);
            e.preventDefault();
            onToggleRedFlashlight();
          }}
          onClick={(e) => {
            stop(e);
            onToggleRedFlashlight();
          }}
          aria-label={language === 'ar' ? 'كشاف أحمر' : 'Red Light'}
          className={`fixed bottom-10 left-1.5 pointer-events-auto w-8 h-8 rounded-full border flex items-center justify-center active:scale-90 cursor-pointer ${
            redFlashlightOn
              ? 'border-[#ff4b4b] bg-[rgba(120,16,16,0.72)] text-[#ffd6d6]'
              : 'border-[rgba(255,90,90,0.38)] bg-[rgba(38,10,12,0.52)] text-[#f29d9d]'
          }`}
        >
          <Flashlight className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Phase 4: Polaroid Flash, Metal Lighter, and EMF Danger LED Bar */}
      {(hasPolaroid || hasLighter || hasEmf) && (
        <div className="fixed bottom-[76px] left-1.5 pointer-events-auto flex flex-col gap-1.5">
          {hasPolaroid && onPolaroidFlash && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onPolaroidFlash();
              }}
              onClick={(e) => {
                stop(e);
                onPolaroidFlash();
              }}
              aria-label="Polaroid Flash"
              className="w-8 h-8 rounded-full border border-[rgba(253,230,138,0.48)] bg-[rgba(30,28,22,0.62)] text-[#fef08a] flex flex-col items-center justify-center text-[8px] font-mono-num active:scale-90 cursor-pointer"
            >
              <Camera className="w-3 h-3" />
              <span className="leading-none">{polaroidFlashes}</span>
            </button>
          )}
          {hasLighter && onToggleLighter && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onToggleLighter();
              }}
              onClick={(e) => {
                stop(e);
                onToggleLighter();
              }}
              aria-label="Lighter"
              className={`w-8 h-8 rounded-full border flex items-center justify-center active:scale-90 cursor-pointer ${
                lighterOn
                  ? 'border-[#fbbf24] bg-[rgba(120,62,12,0.72)] text-[#fef3c7]'
                  : 'border-[rgba(251,191,36,0.34)] bg-[rgba(30,20,10,0.56)] text-[#fcd34d]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
            </button>
          )}
          {hasEmf && (
            <div className="flex flex-col items-center gap-0.5 px-1 py-1 rounded border border-[rgba(110,231,183,0.28)] bg-[rgba(8,14,12,0.64)]">
              {[5, 4, 3, 2, 1].map((lvl) => {
                const active = emfLevel >= lvl;
                const col =
                  lvl >= 5 ? '#ef4444' : lvl === 4 ? '#f97316' : lvl === 3 ? '#eab308' : '#4ade80';
                return (
                  <div
                    key={lvl}
                    className="w-2.5 h-1 rounded-sm transition-opacity"
                    style={{ backgroundColor: active ? col : 'rgba(255,255,255,0.12)' }}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Phase 5: Corner & Door Peeking (النظرة الخاطفة) + Blood/Chalk Wall Writing */}
      {(onPeekSide || onCycleWallWrite) && !isHiding && !inTrap && (
        <div className="fixed bottom-1.5 left-10 pointer-events-auto flex items-center gap-1">
          {onPeekSide && (
            <>
              <button
                type="button"
                data-hud-control="true"
                onTouchStart={(e) => {
                  stop(e);
                  e.preventDefault();
                  onPeekSide(-1);
                }}
                onTouchEnd={(e) => {
                  stop(e);
                  onPeekSide(0);
                }}
                onMouseDown={() => onPeekSide(-1)}
                onMouseUp={() => onPeekSide(0)}
                onMouseLeave={() => onPeekSide(0)}
                aria-label="Peek Left"
                className={`w-7 h-7 rounded-full border flex items-center justify-center text-[9px] font-bold cursor-pointer ${
                  peekingSide === -1
                    ? 'border-[#86efac] bg-[rgba(22,72,48,0.75)] text-[#dcfce7]'
                    : 'border-[rgba(196,214,208,0.28)] bg-[rgba(8,14,15,0.45)] text-[#b8cfc6]'
                }`}
              >
                <Eye className="w-3 h-3" />
              </button>
              <button
                type="button"
                data-hud-control="true"
                onTouchStart={(e) => {
                  stop(e);
                  e.preventDefault();
                  onPeekSide(1);
                }}
                onTouchEnd={(e) => {
                  stop(e);
                  onPeekSide(0);
                }}
                onMouseDown={() => onPeekSide(1)}
                onMouseUp={() => onPeekSide(0)}
                onMouseLeave={() => onPeekSide(0)}
                aria-label="Peek Right"
                className={`w-7 h-7 rounded-full border flex items-center justify-center text-[9px] font-bold cursor-pointer ${
                  peekingSide === 1
                    ? 'border-[#86efac] bg-[rgba(22,72,48,0.75)] text-[#dcfce7]'
                    : 'border-[rgba(196,214,208,0.28)] bg-[rgba(8,14,15,0.45)] text-[#b8cfc6]'
                }`}
              >
                <Eye className="w-3 h-3 scale-x-[-1]" />
              </button>
            </>
          )}
          {onCycleWallWrite && (
            <button
              type="button"
              data-hud-control="true"
              onTouchStart={(e) => {
                stop(e);
                e.preventDefault();
                onCycleWallWrite();
              }}
              onClick={(e) => {
                stop(e);
                onCycleWallWrite();
              }}
              aria-label="Wall Writing"
              className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer ${
                wallWriteMode === 'blood'
                  ? 'border-[#ef4444] bg-[rgba(100,16,16,0.75)] text-[#fecaca]'
                  : wallWriteMode === 'chalk'
                    ? 'border-[#e5e7eb] bg-[rgba(64,68,70,0.75)] text-[#f9fafb]'
                    : 'border-[rgba(196,214,208,0.28)] bg-[rgba(8,14,15,0.45)] text-[#b8cfc6]'
              }`}
            >
              <PenTool className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Compact Door Barricade trigger when near unlocked room door */}
      {nearbyBarricadeDoorId && onBarricadeDoor && !isHiding && !inTrap && (
        <button
          type="button"
          data-hud-control="true"
          onTouchStart={(e) => {
            stop(e);
            e.preventDefault();
            onBarricadeDoor();
          }}
          onClick={(e) => {
            stop(e);
            onBarricadeDoor();
          }}
          aria-label={language === 'ar' ? 'إغلاق الباب بألواح' : 'Barricade Door'}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 pointer-events-auto px-2.5 py-1 rounded-full border border-[rgba(224,180,104,0.55)] bg-[rgba(48,34,14,0.72)] text-[#f7e2b4] flex items-center gap-1 text-[11px] active:scale-95 cursor-pointer"
        >
          <Lock className="w-3 h-3" />
          <span>{language === 'ar' ? 'سد الباب' : 'Barricade'}</span>
        </button>
      )}

      {/* Hold-Breath stealth meter & button while hiding inside beds / group cabinets */}
      {isHiding && onBreathHoldStart && onBreathHoldEnd && (
        <div
          data-hud-control="true"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 pointer-events-auto flex flex-col items-center gap-1.5"
        >
          <div className="w-28 h-1.5 rounded-full bg-[rgba(8,14,15,0.68)] border border-[rgba(200,224,216,0.28)] overflow-hidden">
            <div
              className="h-full transition-all duration-75"
              style={{
                width: `${breathHold}%`,
                backgroundColor: breathHold < 25 ? '#e05248' : breathActive ? '#70e8c0' : '#b8d6cc',
              }}
            />
          </div>
          <button
            type="button"
            onTouchStart={(e) => {
              stop(e);
              e.preventDefault();
              onBreathHoldStart();
            }}
            onTouchEnd={(e) => {
              stop(e);
              onBreathHoldEnd();
            }}
            onTouchCancel={onBreathHoldEnd}
            onMouseDown={(e) => {
              stop(e);
              onBreathHoldStart();
            }}
            onMouseUp={onBreathHoldEnd}
            onMouseLeave={onBreathHoldEnd}
            className={`px-3 py-1 rounded-full border text-[11px] flex items-center gap-1 cursor-pointer active:scale-95 ${
              breathActive
                ? 'border-[#70e8c0] bg-[rgba(18,62,50,0.78)] text-[#d8fff0]'
                : 'border-[rgba(200,220,214,0.42)] bg-[rgba(10,16,18,0.64)] text-[#d0e2dc]'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>
              {language === 'ar'
                ? `كتم النفس${cabinetCapacity > 1 ? ` (${cabinetCapacity})` : ''}`
                : `Hold Breath${cabinetCapacity > 1 ? ` (${cabinetCapacity})` : ''}`}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
