export type HudControlId =
  | 'joystick'
  | 'flashlight'
  | 'interact'
  | 'pickup'
  | 'hide'
  | 'sprint'
  | 'crouch'
  | 'strike'
  | 'emote'
  | 'ping'
  | 'turn180'
  | 'inventory';

export interface HudElementLayout {
  xPct: number; // Center X in viewport percentage (5..95)
  yPct: number; // Center Y in viewport percentage (5..95)
  scale: number; // 0.5..1.5
  opacity: number; // 0.25..1.0
}

export type HudLayoutConfig = Record<HudControlId, HudElementLayout>;

export const HUD_CONTROL_ORDER: HudControlId[] = [
  'joystick',
  'interact',
  'pickup',
  'hide',
  'flashlight',
  'sprint',
  'crouch',
  'strike',
  'emote',
  'ping',
  'turn180',
  'inventory',
];

export const HUD_CONTROL_LABELS: Record<HudControlId, { ar: string; en: string }> = {
  joystick: { ar: 'عصا الحركة', en: 'Joystick' },
  flashlight: { ar: 'زر الكشاف', en: 'Flashlight' },
  interact: { ar: 'زر التفاعل', en: 'Interact' },
  pickup: { ar: 'زر الالتقاط', en: 'Take' },
  hide: { ar: 'زر الاختباء', en: 'Hide' },
  sprint: { ar: 'زر الركض', en: 'Sprint' },
  crouch: { ar: 'زر الانحناء', en: 'Crouch' },
  strike: { ar: 'زر الضرب', en: 'Strike' },
  emote: { ar: 'زر الرقصات', en: 'Emotes' },
  ping: { ar: 'زر الإشارة', en: 'Ping' },
  turn180: { ar: 'التفات 180°', en: 'Turn 180°' },
  inventory: { ar: 'شريط الحقيبة', en: 'Inventory' },
};

export const DEFAULT_HUD_LAYOUT_LANDSCAPE: HudLayoutConfig = {
  joystick: { xPct: 11, yPct: 78, scale: 1.0, opacity: 0.9 },
  inventory: { xPct: 50, yPct: 91, scale: 1.0, opacity: 0.9 },
  interact: { xPct: 91, yPct: 80, scale: 1.0, opacity: 0.95 },
  pickup: { xPct: 80, yPct: 68, scale: 1.0, opacity: 0.95 },
  hide: { xPct: 89, yPct: 60, scale: 1.0, opacity: 0.92 },
  flashlight: { xPct: 82, yPct: 84, scale: 0.95, opacity: 0.9 },
  sprint: { xPct: 73, yPct: 84, scale: 0.95, opacity: 0.9 },
  crouch: { xPct: 64, yPct: 84, scale: 0.95, opacity: 0.9 },
  strike: { xPct: 91, yPct: 43, scale: 1.0, opacity: 0.92 },
  emote: { xPct: 8, yPct: 38, scale: 0.95, opacity: 0.88 },
  ping: { xPct: 8, yPct: 50, scale: 0.95, opacity: 0.88 },
  turn180: { xPct: 19, yPct: 78, scale: 0.9, opacity: 0.88 },
};

export const DEFAULT_HUD_LAYOUT_PORTRAIT: HudLayoutConfig = {
  joystick: { xPct: 18, yPct: 77, scale: 1.0, opacity: 0.9 },
  inventory: { xPct: 50, yPct: 93, scale: 0.95, opacity: 0.9 },
  interact: { xPct: 84, yPct: 78, scale: 1.0, opacity: 0.95 },
  pickup: { xPct: 84, yPct: 66, scale: 0.95, opacity: 0.95 },
  hide: { xPct: 66, yPct: 66, scale: 0.95, opacity: 0.92 },
  flashlight: { xPct: 67, yPct: 79, scale: 0.95, opacity: 0.9 },
  sprint: { xPct: 84, yPct: 55, scale: 0.95, opacity: 0.9 },
  crouch: { xPct: 67, yPct: 55, scale: 0.95, opacity: 0.9 },
  strike: { xPct: 84, yPct: 44, scale: 0.95, opacity: 0.92 },
  emote: { xPct: 12, yPct: 42, scale: 0.9, opacity: 0.88 },
  ping: { xPct: 12, yPct: 52, scale: 0.9, opacity: 0.88 },
  turn180: { xPct: 33, yPct: 77, scale: 0.9, opacity: 0.88 },
};

const STORAGE_KEY_LANDSCAPE = 'lastward_hud_layout_landscape_v1';
const STORAGE_KEY_PORTRAIT = 'lastward_hud_layout_portrait_v1';

export function cloneHudLayout(cfg: HudLayoutConfig): HudLayoutConfig {
  const out = {} as HudLayoutConfig;
  for (const id of HUD_CONTROL_ORDER) {
    out[id] = { ...cfg[id] };
  }
  return out;
}

export function clampHudElement(el: HudElementLayout): HudElementLayout {
  return {
    xPct: Math.max(5, Math.min(95, el.xPct)),
    yPct: Math.max(7, Math.min(95, el.yPct)),
    scale: Math.max(0.5, Math.min(1.5, Number(el.scale.toFixed(2)))),
    opacity: Math.max(0.25, Math.min(1.0, Number(el.opacity.toFixed(2)))),
  };
}

export function getDefaultHudLayout(isPortrait: boolean): HudLayoutConfig {
  return cloneHudLayout(isPortrait ? DEFAULT_HUD_LAYOUT_PORTRAIT : DEFAULT_HUD_LAYOUT_LANDSCAPE);
}

export function loadHudLayout(isPortrait: boolean): HudLayoutConfig {
  const fallback = getDefaultHudLayout(isPortrait);
  try {
    const raw = window.localStorage.getItem(isPortrait ? STORAGE_KEY_PORTRAIT : STORAGE_KEY_LANDSCAPE);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<HudControlId, Partial<HudElementLayout>>>;
    for (const id of HUD_CONTROL_ORDER) {
      const saved = parsed[id];
      if (!saved) continue;
      fallback[id] = clampHudElement({
        xPct: typeof saved.xPct === 'number' && Number.isFinite(saved.xPct) ? saved.xPct : fallback[id].xPct,
        yPct: typeof saved.yPct === 'number' && Number.isFinite(saved.yPct) ? saved.yPct : fallback[id].yPct,
        scale: typeof saved.scale === 'number' && Number.isFinite(saved.scale) ? saved.scale : fallback[id].scale,
        opacity:
          typeof saved.opacity === 'number' && Number.isFinite(saved.opacity) ? saved.opacity : fallback[id].opacity,
      });
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveHudLayout(isPortrait: boolean, cfg: HudLayoutConfig): void {
  try {
    const clean = {} as HudLayoutConfig;
    for (const id of HUD_CONTROL_ORDER) {
      clean[id] = clampHudElement(cfg[id]);
    }
    window.localStorage.setItem(isPortrait ? STORAGE_KEY_PORTRAIT : STORAGE_KEY_LANDSCAPE, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetHudLayout(isPortrait: boolean): HudLayoutConfig {
  try {
    window.localStorage.removeItem(isPortrait ? STORAGE_KEY_PORTRAIT : STORAGE_KEY_LANDSCAPE);
  } catch {
    // Ignore storage errors
  }
  return getDefaultHudLayout(isPortrait);
}
