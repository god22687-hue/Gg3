import React, { useEffect, useRef, useState } from 'react';
import { CloudRain, Flag, Headphones, HeartPulse, Mic, MicOff, Moon, Pause, Snowflake, Users, Volume2, VolumeX } from 'lucide-react';
import { HorrorAudioEngine } from './game/audio';
import { HospitalEngine } from './game/HospitalEngine';
import { MultiplayerManager, MultiplayerMember } from './game/multiplayer';
import {
  ActiveKeypadData,
  CLUE_NOTES,
  ClueNoteData,
  DEFAULT_F_KEY_BINDINGS,
  F_KEYS,
  FKeyAction,
  FKeyCode,
  GameSettings,
  HudSnapshot,
  Language,
  MAX_INVENTORY_SLOTS,
  MAX_SURVIVAL_DAYS,
  OrientationMode,
  ScreenMode,
  STRINGS,
} from './game/types';
import {
  CaughtOverlay,
  CodeNoteModal,
  ControlModeModal,
  ControlsModal,
  ElevatorPanelModal,
  EscapeVictoryOverlay,
  EyelidOverlay,
  IntroOverlay,
  KeypadModal,
  MainMenuOverlay,
  NoteReaderModal,
  PauseModal,
  SettingsModal,
} from './components/Overlays';
import { TouchControls } from './components/TouchControls';
import { MultiplayerModal, MultiplayerStatus } from './components/MultiplayerModal';
import { HudCustomizer } from './components/HudCustomizer';
import { HudLayoutConfig, loadHudLayout, resetHudLayout, saveHudLayout } from './game/hudLayout';

const FKEY_STORAGE_KEY = 'lastward_fkey_bindings_v1';

function loadFKeyBindings(): Record<FKeyCode, FKeyAction> {
  try {
    const raw = window.localStorage.getItem(FKEY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_F_KEY_BINDINGS };
    const parsed = JSON.parse(raw) as Partial<Record<FKeyCode, FKeyAction>>;
    const out = { ...DEFAULT_F_KEY_BINDINGS };
    for (const k of F_KEYS) {
      if (parsed[k]) out[k] = parsed[k]!;
    }
    return out;
  } catch {
    return { ...DEFAULT_F_KEY_BINDINGS };
  }
}

const DEFAULT_SETTINGS: GameSettings = {
  language: 'ar',
  sensitivity: 1.0,
  masterVolume: 0.85,
  muted: false,
  graphics: 'high',
  targetFps: 60,
  smartPerformance: true,
  orientation: 'landscape',
  controlMode: 'touch',
  showTouchControls: true,
  customIntroName: null,
  customBgmName: null,
  fKeyBindings: loadFKeyBindings(),
};

const INITIAL_HUD: HudSnapshot = {
  hasFlashlight: false,
  flashlightOn: false,
  flashlightBattery: 100,
  health: 100,
  crouching: false,
  sprinting: false,
  stamina: 100,
  exhausted: false,
  isHiding: false,
  inTrap: false,
  trapProgress: 0,
  dangerLevel: 0,
  inspectedItemHint: null,
  generatorOn: false,
  gateLocksLeft: 4,
  hasWeapon: false,
  prompt: null,
  hidePrompt: null,
  holdProgress: 0,
  eyelidOpen: 0,
  awakeningBlur: 0,
  blackoutAlpha: 0,
  hudReady: false,
  introElapsed: 0,
  dayCount: 1,
  respawnText: null,
  deathCause: null,
  deathMessage: null,
  inventory: Array(MAX_INVENTORY_SLOTS).fill(null),
  selectedSlot: 0,
  currentFloor: 4,
  currentWingAr: 'الجناح الشرقي',
  currentWingEn: 'East Wing',
  roomsExplored: 1,
  totalRooms: 48,
  playSeconds: 0,
  hunger: 100,
  uvOn: false,
  hasUvFlashlight: false,
  eatingActive: false,
  eatingProgress: 0,
  eatingLabel: null,
  elevatorFloor: 0,
  elevatorMoving: false,
  moonPhase: 'full',
  weatherType: 'rain',
  projectorActive: false,
  projectorElapsed: 0,
  sprayUsesLeft: null,
  downed: false,
  downedLeft: 40,
  nearbyReviveId: null,
  nearbyReviveName: null,
  activePings: [],
  doorPeeking: false,
  currentFps: 60,
  bossActive: false,
  bossHp: 0,
  bossMaxHp: 420,
  bossNameAr: 'الغوريلا السوداء',
  bossNameEn: 'BLACK GORILLA',
  roofDoorPushProgress: 0,
  zombieActive: false,
  zombieSecondsLeft: 2700,
  batOverlayAlpha: 0,
  knockdownAlpha: 0,
  zombieKillAlpha: 0,
  stats: {
    seconds: 0,
    roomsExplored: 1,
    revives: 0,
    doorsUnlocked: 0,
    pingsSent: 0,
    emotesUsed: 0,
    dayCount: 1,
  },
  bloodBagsCount: 0,
  reviveHoldProgress: 0,
  revivingTargetId: null,
  carryingTeammateId: null,
  ridingGurneyId: null,
  pushingGurneyId: null,
  mpDeaths: 0,
  banished: false,
  recallPartsCollected: 0,
  hasRecallDevice: false,
  nearbyCarryId: null,
  nearbyBoostId: null,
  nearbyShoveId: null,
  intercomActive: false,
  micMode: 'team',
  boostedActive: false,
  safeBoxOpenItems: null,
  hasRedFlashlight: false,
  redFlashlightOn: false,
  breathHold: 100,
  breathActive: false,
  watchHeld: false,
  watchSecondsLeft: 2700,
  whisperMode: false,
  cabinetCapacity: 0,
  nearbyBarricadeDoorId: null,
  mimicShadowActive: false,
  elevatorFueled: false,
  hasPolaroid: false,
  polaroidFlashes: 5,
  polaroidFlashAlpha: 0,
  hasLighter: false,
  lighterOn: false,
  lighterFuel: 100,
  hasEmf: false,
  emfLevel: 0,
  hasWinterSuit: false,
  coldLevel: 0,
  bleeding: false,
  poisoned: false,
  canCraftBandage: false,
  canCraftWeapon: false,
  phoneHeld: false,
  frozenDoorProgress: 0,
  peekingSide: 0,
  wallWriteMode: 'off',
  pianoPlaying: false,
  pianoSleepActive: false,
  powerRoute: 'balanced',
  hasCheckpoint: false,
  visitorFlash: false,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HospitalEngine | null>(null);
  const audioRef = useRef<HorrorAudioEngine | null>(null);
  const mpRef = useRef<MultiplayerManager | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [screen, setScreen] = useState<ScreenMode>('menu');
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [paused, setPaused] = useState(false);
  const [activeModal, setActiveModal] = useState<
    'none' | 'settings' | 'control_mode' | 'controls' | 'note' | 'code_note' | 'keypad' | 'elevator' | 'multiplayer' | 'hud_customize'
  >('none');
  const [mpStatus, setMpStatus] = useState<MultiplayerStatus>('idle');
  const [mpError, setMpError] = useState<string | null>(null);
  const [mpRoomCode, setMpRoomCode] = useState('');
  const [mpMembers, setMpMembers] = useState<MultiplayerMember[]>([]);
  const [mpSelfId, setMpSelfId] = useState('');
  const [mpIsHost, setMpIsHost] = useState(false);
  const [mpMicOn, setMpMicOn] = useState(false);
  const [mpMicMode, setMpMicMode] = useState<'team' | 'radio'>('team');
  const [mpIntercomOn, setMpIntercomOn] = useState(false);
  const [mpSpeakerOn, setMpSpeakerOn] = useState(true);
  const [activeNote, setActiveNote] = useState<ClueNoteData>(CLUE_NOTES.note_406);
  const [activeKeypad, setActiveKeypad] = useState<ActiveKeypadData>({
    doorId: 'door_406',
    titleAr: 'لوحة الرمز السري — غرفة 406',
    titleEn: 'Door 406 Keypad',
  });
  const [escapeStats, setEscapeStats] = useState({ seconds: 0, rooms: 1 });
  const [toastText, setToastText] = useState<string | null>(null);
  const [warming, setWarming] = useState(false);
  const [warmProgress, setWarmProgress] = useState(0);
  const [isPortrait, setIsPortrait] = useState(() => window.innerHeight > window.innerWidth);
  const [hudLayout, setHudLayout] = useState<HudLayoutConfig>(() =>
    loadHudLayout(window.innerHeight > window.innerWidth),
  );

  const strings = STRINGS[settings.language];
  const langRef = useRef<Language>(settings.language);
  langRef.current = settings.language;
  const fKeysRef = useRef<Record<FKeyCode, FKeyAction>>(settings.fKeyBindings);
  fKeysRef.current = settings.fKeyBindings;
  const micOnRef = useRef(mpMicOn);
  micOnRef.current = mpMicOn;
  const speakerOnRef = useRef(mpSpeakerOn);
  speakerOnRef.current = mpSpeakerOn;

  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    engineRef.current?.setLanguage(settings.language);
  }, [settings.language]);

  // Zero-reload Portrait vs Landscape detection + instant WebGL resize
  useEffect(() => {
    const check = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      setHudLayout(loadHudLayout(portrait));
      engineRef.current?.triggerResize();
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  const applyOrientationPreference = (mode: OrientationMode) => {
    try {
      const scr = window.screen as unknown as {
        orientation?: {
          lock?: (mode: string) => Promise<void>;
          unlock?: () => void;
        };
      };
      if (!scr.orientation) return;
      if (mode === 'auto') {
        scr.orientation.unlock?.();
      } else {
        scr.orientation.lock?.(mode).catch(() => {});
      }
    } catch {
      // Orientation lock API not supported in desktop/embedded browsers
    }
  };

  // Initialize isolated Three.js & Web Audio engines once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const audio = new HorrorAudioEngine();
    audioRef.current = audio;

    const engine = new HospitalEngine(mount, audio, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onNoteOpen: () => {
        setPaused(true);
        engine.setPaused(true);
        setActiveModal('note');
      },
      onCodeNoteOpen: (note) => {
        setActiveNote(note);
        setPaused(true);
        engine.setPaused(true);
        setActiveModal('code_note');
      },
      onKeypadOpen: (keypad) => {
        setActiveKeypad(keypad);
        setPaused(true);
        engine.setPaused(true);
        setActiveModal('keypad');
      },
      onTransientMessage: (kind, extra) => {
        const s = STRINGS[langRef.current];
        let msg = '';
        if (kind === 'need_item') msg = `${s.msgNeedItem}${extra ?? ''}`;
        else if (kind === 'inv_full') msg = s.msgInventoryFull;
        else if (kind === 'no_flashlight') msg = s.msgNoFlashlight;
        else if (kind === 'battery_empty') msg = s.msgBatteryEmpty;
        else if (kind === 'battery_loaded') msg = s.msgBatteryLoaded;
        else if (kind === 'door_unlocked') msg = s.msgDoorUnlocked;
        else if (kind === 'hold_hint') msg = s.msgHoldHint;
        else if (kind === 'picked') msg = `${s.msgPickedUp}${extra ?? ''}`;
        else if (kind === 'glass_broken') msg = s.msgGlassBroken;
        else if (kind === 'planks_broken') msg = s.msgPlanksBroken;
        else if (kind === 'chain_cut') msg = s.msgChainCut;
        else if (kind === 'gen_need_parts') msg = s.msgGenNeedParts;
        else if (kind === 'gen_on') msg = s.msgGenOn;
        else if (kind === 'gen_off_gate') msg = s.msgGenOffGate;
        else if (kind === 'stalker_stunned') msg = s.msgStalkerStunned;
        else if (kind === 'dog_distracted') msg = s.msgDogDistracted;
        else if (kind === 'dog_scared') msg = s.msgDogScared;
        else if (kind === 'snake_repelled') msg = s.msgSnakeRepelled;
        else if (kind === 'snake_bite') msg = s.msgSnakeBite;
        else if (kind === 'dog_bite') msg = s.msgDogBite;
        else if (kind === 'trapped') msg = s.msgTrapped;
        else if (kind === 'trap_free') msg = s.msgTrapFree;
        else if (kind === 'hiding') msg = s.msgHiding;
        else if (kind === 'caught_warn') msg = s.msgCaughtWarn;
        else if (kind === 'faucet_closed') msg = s.msgFaucetClosed;
        else if (kind === 'fuse_needed')
          msg = langRef.current === 'ar' ? 'تحتاج فيوز كهربائي لإصلاح صندوق الجناح' : 'A fuse is needed to repair this wing box';
        else if (kind === 'power_on')
          msg = langRef.current === 'ar' ? 'عادت الكهرباء إلى هذا الجناح' : 'Power restored to this wing';
        else if (kind === 'power_out')
          msg = langRef.current === 'ar' ? 'انقطعت الكهرباء عن أحد الأجنحة!' : 'Power went out in a wing!';
        else if (kind === 'spray_used')
          msg = langRef.current === 'ar' ? `تم رش علامة حمراء (${extra ?? ''})` : `Red mark sprayed (${extra ?? ''})`;
        else if (kind === 'spray_empty')
          msg = langRef.current === 'ar' ? 'نفد طلاء البخاخ' : 'Spray paint is empty';
        else if (kind === 'elevator_moving')
          msg = langRef.current === 'ar' ? `المصعد يتحرك إلى الطابق ${extra ?? ''}` : `Elevator moving to floor ${extra ?? ''}`;
        else if (kind === 'food_full')
          msg = langRef.current === 'ar' ? 'لست جائعًا الآن' : 'You are not hungry right now';
        else if (kind === 'uv_on')
          msg = langRef.current === 'ar' ? 'تم تشغيل كشاف الأشعة فوق البنفسجية' : 'UV light turned on';
        else if (kind === 'uv_off')
          msg = langRef.current === 'ar' ? 'تم إطفاء كشاف الأشعة فوق البنفسجية' : 'UV light turned off';
        else if (kind === 'projector_on')
          msg = langRef.current === 'ar' ? 'بدأ عرض الشريط على الجدار' : 'Projector reel started';
        else if (kind === 'projector_off')
          msg = langRef.current === 'ar' ? 'توقف جهاز العرض' : 'Projector stopped';
        else if (kind === 'bottle_thrown')
          msg = langRef.current === 'ar' ? 'تم رمي الزجاجة لتشتيت الانتباه' : 'Bottle thrown as a distraction';
        else if (kind === 'radio_toggled')
          msg =
            langRef.current === 'ar'
              ? extra === 'ON'
                ? 'تم تشغيل الراديو الملعون (قد يسمعك!)'
                : 'تم إطفاء الراديو'
              : extra === 'ON'
                ? 'Cursed radio turned on (it may hear this!)'
                : 'Radio turned off';
        else if (kind === 'roof_coop_need2')
          msg =
            langRef.current === 'ar'
              ? 'باب السطح ثقيل جدًا — يحتاج تعاون لاعبين اثنين على الأقل!'
              : 'Heavy rooftop door — requires at least 2 players pushing together!';
        else if (kind === 'roof_door_opened')
          msg =
            langRef.current === 'ar'
              ? 'تم فتح باب السطح الثقيل!'
              : 'The heavy rooftop door has been forced open!';
        else if (kind === 'f4_down_locked')
          msg =
            langRef.current === 'ar'
              ? 'النزول إلى الطابق الثالث مغلق — اصعد إلى السطح أولًا واهزم الغوريلا'
              : 'Descent to Floor 3 is locked — defeat the Rooftop Gorilla first';
        else if (kind === 'gorilla_roar')
          msg =
            langRef.current === 'ar'
              ? 'الغوريلا السوداء تحرس السطح! استعد للقتال!'
              : 'The Black Gorilla guards the rooftop! Prepare to fight!';
        else if (kind === 'gorilla_defeated')
          msg =
            langRef.current === 'ar'
              ? 'سقطت الغوريلا! التقط مفتاح النزول إلى الطابق الثالث'
              : 'Gorilla defeated! Pick up the Floor 3 descent key';
        else if (kind === 'zombie_awakened')
          msg =
            langRef.current === 'ar'
              ? 'تحطم تمثال السطح! الزومبي يطاردكم في جميع الطوابق الآن!'
              : 'The rooftop statue shattered! The Zombie now hunts across all floors!';
        else if (kind === 'ghost_scare')
          msg =
            langRef.current === 'ar'
              ? 'شبح مرعب أسقطك أرضًا!'
              : 'A corridor ghost knocked you down!';
        else if (kind === 'mannequin_hit')
          msg =
            langRef.current === 'ar'
              ? 'مانيكان متحرك ضربك من الخلف!'
              : 'A moving mannequin struck you from behind!';
        else if (kind === 'cctv_switch')
          msg =
            langRef.current === 'ar'
              ? `شاشة المراقبة: ${extra ?? ''}`
              : `CCTV Feed: ${extra ?? ''}`;
        else if (kind === 'elevator_no_fuel')
          msg =
            langRef.current === 'ar'
              ? 'المصعد معطّل — ابحث عن جالون وقود واملأ المولد في المواقف (P)'
              : 'Elevator disabled — find a Fuel Can and fill the generator in Parking (P)';
        else if (kind === 'elevator_fueled')
          msg =
            langRef.current === 'ar'
              ? 'تم تشغيل المصعد بالوقود!'
              : 'Elevator generator fueled and running!';
        else if (kind === 'polaroid_flash')
          msg =
            langRef.current === 'ar'
              ? `ومضة بولارويد! (${extra ?? ''})`
              : `Polaroid flash! (${extra ?? ''})`;
        else if (kind === 'polaroid_empty')
          msg =
            langRef.current === 'ar' ? 'نفدت ومضات الكاميرا' : 'No camera flashes left';
        else if (kind === 'lighter_on')
          msg = langRef.current === 'ar' ? 'تم إشعال الولاعة' : 'Lighter lit';
        else if (kind === 'lighter_off')
          msg = langRef.current === 'ar' ? 'تم إطفاء الولاعة' : 'Lighter extinguished';
        else if (kind === 'lighter_empty')
          msg = langRef.current === 'ar' ? 'نفد وقود الولاعة' : 'Lighter out of fuel';
        else if (kind === 'med_healed')
          msg =
            langRef.current === 'ar'
              ? 'تحسنت حالتك وتوقف النزيف'
              : 'Treated wounds and stopped bleeding';
        else if (kind === 'toxic_break')
          msg =
            langRef.current === 'ar'
              ? 'تحطمت قارورة سم! ابتعد عن الغاز السام!'
              : 'Toxic vial shattered! Leave the poison vapor!';
        else if (kind === 'crafted_bandage')
          msg = langRef.current === 'ar' ? 'تم صنع ضمادة علاجية' : 'Crafted a bandage';
        else if (kind === 'crafted_weapon')
          msg = langRef.current === 'ar' ? 'تم تركيب سلاح من الماسورة' : 'Crafted a pipe weapon';
        else if (kind === 'cassette_inserted')
          msg =
            langRef.current === 'ar'
              ? 'تم إدخال شريط الكاسيت وتشغيل جهاز العرض'
              : 'Cassette inserted — projector started';
        else if (kind === 'winter_suit_on')
          msg =
            langRef.current === 'ar'
              ? 'ارتديت البدلة الشتوية الثقيلة (حماية من البرد)'
              : 'Wearing heavy winter suit (blizzard protection)';
        else if (kind === 'frozen_cracked')
          msg =
            langRef.current === 'ar' ? 'انكسر الجليد عن الباب!' : 'Ice cracked open on the door!';
        else if (kind === 'phone_whisper')
          msg =
            langRef.current === 'ar' ? 'همس غريب عبر الهاتف الملعون...' : 'A strange whisper on the line...';
        else if (kind === 'piano_playing')
          msg =
            langRef.current === 'ar'
              ? 'البيانو الملعون يعزف! غادر الغرفة فورًا!'
              : 'The cursed piano is playing! Leave the room now!';
        else if (kind === 'piano_sleep')
          msg =
            langRef.current === 'ar'
              ? 'ثَقُلت أجفانك... تغرق في النوم لمدة 15 ثانية!'
              : 'Your eyelids grow heavy... drifting to sleep for 15 seconds!';
        else if (kind === 'piano_wake')
          msg =
            langRef.current === 'ar' ? 'استيقظت ببطء من أثر البيانو.' : 'You slowly wake from the piano trance.';
        else if (kind === 'power_switched')
          msg =
            langRef.current === 'ar'
              ? `تم توجيه الطاقة إلى: ${extra ?? ''}`
              : `Power routed to: ${extra ?? ''}`;
        else if (kind === 'corpse_looted')
          msg =
            langRef.current === 'ar'
              ? `عُثر في الجثة على: ${extra ?? ''}`
              : `Found on corpse: ${extra ?? ''}`;
        else if (kind === 'wall_written')
          msg =
            langRef.current === 'ar'
              ? extra === 'BLOOD'
                ? 'تمت الكتابة بالدم على الجدار'
                : 'تمت الكتابة بالطباشير على الجدار'
              : `Wrote on wall (${extra ?? ''})`;
        else if (kind === 'checkpoint_saved')
          msg =
            langRef.current === 'ar' ? 'تم حفظ نقطة التوقف' : 'Checkpoint saved';
        else if (kind === 'visitor_seen')
          msg =
            langRef.current === 'ar'
              ? 'شخص ما يراقبك خلف النافذة!'
              : 'Someone is watching behind the window!';

        setToastText(msg);
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => setToastText(null), 3400);
      },
      onIntroFinished: () => {
        setScreen('awakening');
      },
      onAwakeningDone: () => {
        setScreen('playing');
      },
      onEscaped: (seconds, rooms) => {
        setEscapeStats({ seconds, rooms });
        setScreen('escaped');
      },
      onCaught: (seconds, rooms) => {
        setEscapeStats({ seconds, rooms });
        setPaused(false);
        setActiveModal('none');
        setToastText(null);
        setScreen('caught');
      },
      onRespawnStart: () => {
        setPaused(false);
        setActiveModal('none');
        setToastText(null);
        setScreen('caught');
      },
      onFKeyPressed: (code) => {
        const action = fKeysRef.current[code];
        const eng = engineRef.current;
        const aud = audioRef.current;
        const mp = mpRef.current;
        if (!eng || !aud) return;
        aud.unlock();
        if (action === 'mic_toggle') {
          void mp?.setMicEnabled(!micOnRef.current);
        } else if (action === 'chat_mute') {
          mp?.setChatSpeakerEnabled(!speakerOnRef.current);
        } else if (action === 'ping') {
          eng.triggerQuickPing();
        } else if (action === 'emote_wave') {
          eng.triggerEmote('wave');
        } else if (action === 'emote_dance') {
          eng.triggerEmote('dance');
        } else if (action === 'emote_clap') {
          eng.triggerEmote('clap');
        } else if (action === 'emote_salute') {
          eng.triggerEmote('salute');
        } else if (action === 'emote_laugh') {
          eng.triggerEmote('laugh');
        } else if (action === 'react_shock') {
          aud.playReactionSound('shock');
        } else if (action === 'react_gasp') {
          aud.playReactionSound('gasp');
        } else if (action === 'react_fail') {
          aud.playReactionSound('fail');
        } else if (action === 'react_cheer') {
          aud.playReactionSound('cheer');
        }
      },
      onPauseRequested: () => {
        setActiveModal((curr) => {
          // No-Pause Anti-Cheat: closing Settings/HUD Customizer never pauses the world
          if (curr !== 'none') {
            setPaused(false);
            engine.setPaused(false);
            return 'none';
          }
          setPaused((prev) => {
            const next = !prev;
            engine.setPaused(next);
            return next;
          });
          return 'none';
        });
      },
    });
    engineRef.current = engine;
    engine.setPerformanceProfile(DEFAULT_SETTINGS.targetFps, DEFAULT_SETTINGS.smartPerformance);

    const mp = new MultiplayerManager({
      onStatusChange: (status, err) => {
        setMpStatus(status);
        setMpError(err ?? null);
        if (status === 'idle' || status === 'error') {
          engine.clearRemotePlayers();
        }
      },
      onMembersChange: (members, selfId, code, isHost) => {
        setMpMembers(members);
        setMpSelfId(selfId);
        setMpRoomCode(code);
        setMpIsHost(isHost);
      },
      onGameStarted: (isDropIn, selfSlot, restoredState) => {
        audioRef.current?.unlock();
        setPaused(false);
        setActiveModal('none');
        setToastText(null);
        engine.clearRemotePlayers();
        engine.setLanguage(langRef.current);
        engine.setMultiplayerContext(
          true,
          selfSlot,
          mp.localMemberId,
          mp.localMemberName,
          mp.localMemberColor,
        );
        if (isDropIn) {
          engine.startDropInAtBed(selfSlot, restoredState);
          setScreen(restoredState?.pose ? 'playing' : 'awakening');
        } else {
          void runPrewarmAndStart(() => {
            setScreen('intro');
            engine.startIntroCutscene();
          });
        }
      },
      onVoiceStateChange: (micOn, speakerOn, mode, intercomOn) => {
        setMpMicOn(micOn);
        setMpSpeakerOn(speakerOn);
        if (mode) {
          setMpMicMode(mode);
          engine.setLocalMicMode(mode);
        }
        if (typeof intercomOn === 'boolean') setMpIntercomOn(intercomOn);
      },
      onRemotePoses: (poses) => {
        engine.applyRemotePlayers(poses);
      },
      onRemoteWorldEvent: (ev) => {
        engine.applyRemoteWorldEvent(ev);
      },
    });
    mpRef.current = mp;
    engine.setWorldEventEmitter((ev) => {
      if (mp.active) mp.sendWorldEvent(ev);
    });
    engine.setElevatorOpenCallback(() => {
      setPaused(true);
      engine.setPaused(true);
      setActiveModal('elevator');
    });

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      engine.setWorldEventEmitter(null);
      mp.dispose();
      engine.dispose();
      audio.dispose();
      mpRef.current = null;
      engineRef.current = null;
      audioRef.current = null;
    };
  }, []);

  // Broadcast local player pose, voice distances, and periodic UUID persistent snapshots
  useEffect(() => {
    if (mpStatus !== 'playing' || screen !== 'playing') return;
    let tick = 0;
    const id = window.setInterval(() => {
      const eng = engineRef.current;
      const mp = mpRef.current;
      if (!eng || !mp || !mp.active) return;
      mp.sendLocalPose(eng.getLocalPlayerPose());
      mp.updateVoiceDistances(eng.getRemotePlayerDistances());
      tick += 1;
      if (tick % 30 === 0) {
        const snap = eng.getLocalSnapshotForSave();
        mp.saveLocalSnapshot(snap.inventory, snap.deaths, snap.banished, snap.pose);
      }
    }, 66);
    return () => window.clearInterval(id);
  }, [mpStatus, screen]);

  const updateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      audioRef.current?.setVolume(next.masterVolume);
      audioRef.current?.setMuted(next.muted);
      engineRef.current?.setSensitivity(next.sensitivity);
      engineRef.current?.setGraphics(next.graphics);
      engineRef.current?.setPerformanceProfile(next.targetFps, next.smartPerformance);
      if (patch.controlMode) engineRef.current?.setControlMode(patch.controlMode);
      if (patch.orientation) applyOrientationPreference(patch.orientation);
      if (patch.fKeyBindings) {
        try {
          window.localStorage.setItem(FKEY_STORAGE_KEY, JSON.stringify(next.fKeyBindings));
        } catch {
          // ignore storage quota errors
        }
      }
      return next;
    });
  };

  const requestImmersiveFullscreen = () => {
    try {
      const docEl = document.documentElement as HTMLElement & {
        requestFullscreen?: (opts?: FullscreenOptions) => Promise<void>;
        webkitRequestFullscreen?: () => Promise<void>;
      };
      if (!document.fullscreenElement) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions).catch(() => {
            docEl.requestFullscreen?.().catch(() => {});
          });
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen().catch(() => {});
        }
      }
      if (settings.orientation === 'landscape') {
        applyOrientationPreference('landscape');
      }
    } catch {
      // Ignore fullscreen denial in restricted browsers
    }
  };

  const runPrewarmAndStart = async (onReady: () => void) => {
    setWarming(true);
    setWarmProgress(12);
    const startMs = performance.now();
    const minDurationMs = 2100; // Smart 2-3s pre-warming loader to eliminate intro/awakening stutter
    let rafId = 0;
    const tick = () => {
      const elapsed = performance.now() - startMs;
      setWarmProgress(Math.min(92, 12 + (elapsed / minDurationMs) * 80));
      if (elapsed < minDurationMs) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    try {
      await engineRef.current?.warmUpScene();
    } catch {
      // Continue safely
    }
    const remaining = Math.max(0, minDurationMs - (performance.now() - startMs));
    await new Promise((r) => window.setTimeout(r, remaining));
    window.cancelAnimationFrame(rafId);
    setWarmProgress(100);
    await new Promise((r) => window.setTimeout(r, 140));
    setWarming(false);
    onReady();
  };

  const handleUploadIntroAudio = async (file: File) => {
    const ok = await audioRef.current?.setCustomIntroFile(file);
    if (ok) {
      updateSettings({ customIntroName: file.name });
    }
  };

  const handleUploadBgmAudio = async (file: File) => {
    const ok = await audioRef.current?.setCustomBgmFile(file);
    if (ok) {
      updateSettings({ customBgmName: file.name });
    }
  };

  const handleStartNewGame = (keepMpSession = false) => {
    if (!keepMpSession && mpRef.current?.active) {
      mpRef.current.leaveRoom(true);
      setMpRoomCode('');
      setMpMembers([]);
      setMpIsHost(false);
      engineRef.current?.setMultiplayerContext(false, 1, '', '', '#8ef0c8');
    }
    requestImmersiveFullscreen();
    if (settings.orientation !== 'auto') applyOrientationPreference(settings.orientation);
    audioRef.current?.unlock();
    setPaused(false);
    setActiveModal('none');
    setToastText(null);
    engineRef.current?.clearRemotePlayers();
    engineRef.current?.setLanguage(settings.language);
    void runPrewarmAndStart(() => {
      setScreen('intro');
      engineRef.current?.startIntroCutscene();
    });
  };

  const handlePauseToggle = () => {
    audioRef.current?.playUiTick();
    const next = !paused;
    setPaused(next);
    engineRef.current?.setPaused(next);
    if (!next) setActiveModal('none');
  };

  const handleCloseModal = () => {
    audioRef.current?.playUiTick();
    if (
      activeModal === 'note' ||
      activeModal === 'code_note' ||
      activeModal === 'keypad' ||
      activeModal === 'elevator'
    ) {
      setActiveModal('none');
      setPaused(false);
      engineRef.current?.setPaused(false);
    } else {
      setActiveModal('none');
    }
  };

  const handleReturnMainMenu = () => {
    audioRef.current?.playUiTick();
    if (mpRef.current?.active) {
      mpRef.current.leaveRoom(true);
      setMpRoomCode('');
      setMpMembers([]);
      setMpIsHost(false);
      engineRef.current?.setMultiplayerContext(false, 1, '', '', '#8ef0c8');
    }
    setPaused(false);
    setActiveModal('none');
    setToastText(null);
    engineRef.current?.clearRemotePlayers();
    engineRef.current?.setPaused(false);
    engineRef.current?.setMode('menu');
    setScreen('menu');
  };

  const isPlayingActive = screen === 'playing' && !paused && activeModal === 'none';

  return (
    <div
      className="fixed top-0 left-0 w-screen h-screen overflow-hidden bg-[#050505] select-none touch-none overscroll-none"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: '#050505',
        touchAction: 'none',
        overscrollBehavior: 'none',
      }}
      onPointerDown={() => {
        requestImmersiveFullscreen();
        if (screen === 'menu') {
          audioRef.current?.unlock();
          audioRef.current?.startAmbience(true);
        }
      }}
    >
      {/* Isolated Full-Viewport WebGL Canvas */}
      <div
        ref={canvasMountRef}
        className="fixed top-0 left-0 w-screen h-screen overflow-hidden touch-none overscroll-none"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          overflow: 'hidden',
          touchAction: 'none',
          overscrollBehavior: 'none',
          filter:
            screen === 'awakening' && hud.awakeningBlur > 0.2
              ? `blur(${hud.awakeningBlur.toFixed(1)}px)`
              : 'none',
        }}
      />

      {/* Stalker Danger / Exhaustion / Low-Health Pulsing Corner Vignette */}
      {screen === 'playing' && (hud.dangerLevel > 0.04 || hud.health < 65 || hud.exhausted || hud.stamina < 25) && (
        <div
          className={`fixed inset-0 z-15 pointer-events-none transition-opacity duration-200 ${
            hud.exhausted || hud.dangerLevel > 0.18 || hud.stamina < 22 ? 'ward-heartbeat-pulse' : ''
          }`}
          style={{
            background: `radial-gradient(circle at center, transparent 40%, rgba(${
              hud.dangerLevel > 0.12 || hud.health < 65 ? '145,14,14' : '118,32,28'
            },${Math.min(
              0.74,
              hud.dangerLevel * 0.58 +
                (hud.health < 65 ? (65 - hud.health) / 140 : 0) +
                (hud.exhausted ? 0.34 : hud.stamina < 25 ? ((25 - hud.stamina) / 25) * 0.26 : 0),
            ).toFixed(2)}) 100%)`,
          }}
        />
      )}

      {/* Hiding Claustrophobic Dark Vignette Framing */}
      {screen === 'playing' && hud.isHiding && (
        <div
          className="fixed inset-0 z-16 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 28%, rgba(2,4,5,0.88) 72%, rgba(0,0,0,0.97) 100%)',
          }}
        />
      )}

      {/* Bat Swarm Vision Obstruction Overlay */}
      {screen === 'playing' && hud.batOverlayAlpha > 0.02 && (
        <div
          className="fixed inset-0 z-24 pointer-events-none transition-opacity duration-75"
          style={{
            opacity: Math.min(0.92, hud.batOverlayAlpha),
            background:
              'radial-gradient(ellipse at 32% 40%, rgba(4,4,6,0.92) 0%, rgba(0,0,0,0.86) 38%, rgba(6,5,8,0.72) 65%, rgba(0,0,0,0.96) 100%)',
          }}
        />
      )}

      {/* Ghost / Mannequin Knockdown Impact Flash */}
      {screen === 'playing' && hud.knockdownAlpha > 0.02 && (
        <div
          className="fixed inset-0 z-26 pointer-events-none"
          style={{
            opacity: Math.min(0.85, hud.knockdownAlpha),
            background:
              'radial-gradient(circle at center, rgba(16,4,8,0.35) 18%, rgba(92,8,14,0.85) 100%)',
          }}
        />
      )}

      {/* Zombie Brutal Kill Crimson Cutscene Overlay */}
      {hud.zombieKillAlpha > 0.02 && (
        <div
          className="fixed inset-0 z-35 pointer-events-none"
          style={{
            opacity: Math.min(0.96, hud.zombieKillAlpha),
            background:
              'radial-gradient(circle at center, rgba(120,6,6,0.48) 12%, rgba(72,2,2,0.92) 62%, rgba(18,0,0,0.98) 100%)',
          }}
        />
      )}

      {/* Synchronized Pure Black Screen (Cymbal impact + 2.0s total silence) */}
      <div
        className="fixed inset-0 z-40 pointer-events-none bg-black transition-opacity"
        style={{
          opacity: hud.blackoutAlpha,
          transitionDuration: hud.blackoutAlpha > 0.5 ? '70ms' : '900ms',
        }}
      />

      {/* Smart 2-3s Pre-Warming Loader (prevents lag spikes in intro & awakening!) */}
      {warming && (
        <div
          dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#050505] px-6 text-center"
        >
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#eef4f1] mb-2">
            {strings.titleAr}
          </h2>
          <p className="text-xs text-[#8da59d] mb-5">
            {settings.language === 'ar'
              ? 'جارٍ تهيئة الإضاءة والصوت لأداء ثابت 60 إطارًا...'
              : 'Warming shaders & audio for steady 60 FPS...'}
          </p>
          <div className="w-56 sm:w-72 h-1.5 rounded-full bg-[rgba(182,200,194,0.16)] overflow-hidden">
            <div
              className="h-full bg-[#7ef0ce] transition-all duration-100"
              style={{ width: `${Math.round(warmProgress)}%` }}
            />
          </div>
          <span className="mt-2 font-mono-num text-[11px] text-[#7ef0ce]">
            {Math.round(warmProgress)}%
          </span>
        </div>
      )}

      {/* 18-Second Cinematic Intro Overlay (Karaoke Sync) */}
      {screen === 'intro' && (
        <IntroOverlay
          strings={strings}
          language={settings.language}
          onSkip={() => engineRef.current?.skipIntro()}
        />
      )}

      {/* Awakening Eyelid Shutter Vignette */}
      {screen === 'awakening' && <EyelidOverlay openAmount={hud.eyelidOpen} />}

      {screen === 'awakening' && (
        <button
          type="button"
          onClick={() => engineRef.current?.skipAwakening()}
          className="fixed top-4 left-4 z-30 px-4 py-1.5 rounded border border-[rgba(192,210,204,0.3)] bg-[rgba(8,14,15,0.68)] text-xs font-semibold text-[#c9d7d2] cursor-pointer whitespace-nowrap"
        >
          {strings.skipWake}
        </button>
      )}

      {/* Main Menu (RTL Arabic, SPA) */}
      {screen === 'menu' && (
        <MainMenuOverlay
          strings={strings}
          language={settings.language}
          muted={settings.muted}
          onToggleMute={() => updateSettings({ muted: !settings.muted })}
          onStartGame={() => handleStartNewGame(false)}
          hasCheckpoint={hud.hasCheckpoint}
          onContinueGame={() => {
            audioRef.current?.unlock();
            if (engineRef.current?.resumeFromCheckpoint()) {
              setScreen('playing');
            }
          }}
          onOpenMultiplayer={() => {
            audioRef.current?.unlock();
            audioRef.current?.playUiTick();
            setMpError(null);
            setActiveModal('multiplayer');
          }}
          onOpenSettings={() => {
            audioRef.current?.playUiTick();
            setActiveModal('settings');
          }}
          onOpenControlMode={() => {
            audioRef.current?.playUiTick();
            setActiveModal('control_mode');
          }}
          onOpenControls={() => {
            audioRef.current?.playUiTick();
            setActiveModal('controls');
          }}
        />
      )}

      {/* Minimal Top HUD + Diegetic Floor/Wing Plaque */}
      {screen === 'playing' && (
        <div
          dir="ltr"
          className="fixed top-3 left-3 right-3 sm:top-3.5 sm:left-4 sm:right-4 z-30 flex items-center justify-between gap-2 pointer-events-none"
        >
          <button
            type="button"
            onClick={handlePauseToggle}
            aria-label={strings.pause}
            className="pointer-events-auto w-10 h-10 shrink-0 rounded-full border border-[rgba(182,200,194,0.26)] bg-[rgba(8,14,15,0.56)] hover:bg-[rgba(16,26,25,0.78)] flex items-center justify-center text-[#dce8e4] cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5">
              <div
                dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
                className="px-2.5 py-1 rounded border border-[rgba(220,120,110,0.3)] bg-[rgba(24,8,8,0.64)] text-[10px] sm:text-xs font-bold text-[#f2cbc6] whitespace-nowrap"
              >
                {strings.dayLabel} {hud.dayCount} / {MAX_SURVIVAL_DAYS}
              </div>
              {mpStatus === 'playing' && mpRoomCode && (
                <div
                  dir="ltr"
                  className="px-2 py-1 rounded border border-[rgba(116,220,192,0.38)] bg-[rgba(10,32,28,0.68)] text-[10px] sm:text-xs font-mono-num font-bold text-[#a4f2d8] whitespace-nowrap flex items-center gap-1"
                >
                  <Users className="w-3 h-3" />
                  <span>
                    {mpMembers.length}/5 · #{mpRoomCode}
                  </span>
                </div>
              )}
              <div
                dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
                className="px-3 py-1 rounded border border-[rgba(182,200,194,0.2)] bg-[rgba(6,11,12,0.56)] text-[11px] sm:text-xs font-semibold text-[#d2e0db] whitespace-nowrap"
              >
                {hud.currentFloor === -1
                  ? `${strings.courtyardLabel} · ${4 - hud.gateLocksLeft}/4`
                  : hud.currentFloor === 0
                    ? `${strings.basementLabel} · ${settings.language === 'ar' ? hud.currentWingAr : hud.currentWingEn}`
                    : hud.currentFloor === 5
                      ? `${settings.language === 'ar' ? 'السطح' : 'Rooftop'}`
                      : `${strings.floorLabel} ${hud.currentFloor} · ${settings.language === 'ar' ? hud.currentWingAr : hud.currentWingEn}`}
              </div>
              <div
                dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
                className="hidden sm:flex items-center gap-1 px-2 py-1 rounded border border-[rgba(154,174,198,0.24)] bg-[rgba(6,10,16,0.58)] text-[10px] font-semibold whitespace-nowrap"
                style={{
                  color: hud.moonPhase === 'blood' ? '#f59088' : '#c6d6ea',
                }}
              >
                <Moon className="w-3 h-3 shrink-0" />
                <span>
                  {settings.language === 'ar'
                    ? hud.moonPhase === 'blood'
                      ? 'دموي'
                      : hud.moonPhase === 'crescent'
                        ? 'هلال'
                        : 'بدر'
                    : hud.moonPhase === 'blood'
                      ? 'Blood'
                      : hud.moonPhase === 'crescent'
                        ? 'Crescent'
                        : 'Full'}
                </span>
                {hud.weatherType === 'rain' ? (
                  <CloudRain className="w-3 h-3 text-[#8bbef0] shrink-0" />
                ) : hud.weatherType === 'snow' ? (
                  <Snowflake className="w-3 h-3 text-[#dbeafe] shrink-0" />
                ) : null}
              </div>
            </div>
            {(hud.health < 100 || hud.hunger < 96 || hud.bleeding || hud.poisoned) && (
              <div className="flex items-center gap-1.5">
                {(hud.health < 100 || hud.bleeding || hud.poisoned) && (
                  <div className="w-20 h-1.5 rounded-full bg-[rgba(20,6,6,0.75)] border border-[rgba(220,112,102,0.3)] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${hud.bleeding || hud.poisoned ? 'animate-pulse' : ''}`}
                      style={{
                        width: `${Math.max(0, hud.health)}%`,
                        backgroundColor: hud.poisoned ? '#99cc2a' : hud.health < 35 ? '#e84840' : '#d96e62',
                      }}
                    />
                  </div>
                )}
                {hud.hunger < 96 && (
                  <div className="w-16 h-1.5 rounded-full bg-[rgba(22,16,6,0.75)] border border-[rgba(228,182,102,0.28)] overflow-hidden">
                    <div
                      className="h-full transition-all duration-150"
                      style={{
                        width: `${Math.max(0, hud.hunger)}%`,
                        backgroundColor: hud.hunger < 25 ? '#e67c3a' : '#d9b162',
                      }}
                    />
                  </div>
                )}
              </div>
            )}
            {/* Subtle 45:00 Statue / Zombie Awakening Timer */}
            <div
              dir="ltr"
              className="px-2 py-0.5 rounded border text-[9px] sm:text-[10px] font-mono-num font-bold tracking-wider whitespace-nowrap"
              style={{
                backgroundColor: hud.zombieActive ? 'rgba(64,8,8,0.78)' : 'rgba(6,11,12,0.52)',
                borderColor: hud.zombieActive ? 'rgba(248,88,88,0.65)' : 'rgba(182,200,194,0.18)',
                color: hud.zombieActive ? '#ff9d98' : '#b7cbc4',
              }}
            >
              {hud.zombieActive
                ? settings.language === 'ar'
                  ? '⚠ الزومبي يطاردكم'
                  : '⚠ ZOMBIE ACTIVE'
                : `${String(Math.floor(hud.zombieSecondsLeft / 60)).padStart(2, '0')}:${String(hud.zombieSecondsLeft % 60).padStart(2, '0')}`}
            </div>
            {/* Small Red Gorilla Boss HP Bar (Top-Center for all players) */}
            {hud.bossActive && (
              <div
                dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
                className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded border border-[rgba(220,56,56,0.55)] bg-[rgba(18,4,4,0.78)]"
              >
                <div className="w-40 sm:w-52 flex items-center justify-between text-[9px] sm:text-[10px] font-bold text-[#ffd2ce]">
                  <span>{settings.language === 'ar' ? hud.bossNameAr : hud.bossNameEn}</span>
                  <span className="font-mono-num">
                    {Math.max(0, hud.bossHp)}/{hud.bossMaxHp}
                  </span>
                </div>
                <div className="w-40 sm:w-52 h-1.5 rounded-full bg-[rgba(40,6,6,0.92)] overflow-hidden">
                  <div
                    className="h-full bg-[#dc2626] transition-all duration-150"
                    style={{
                      width: `${Math.max(0, Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {mpStatus === 'playing' && (
              <>
                {(hud.recallPartsCollected > 0 || hud.hasRecallDevice || hud.banished) && (
                  <div className="px-2 py-0.5 rounded border border-[rgba(82,240,200,0.5)] bg-[rgba(10,36,30,0.72)] text-[9px] font-mono-num font-bold text-[#9cf7de]">
                    {hud.hasRecallDevice ? '8/8 ✓' : `${hud.recallPartsCollected}/8`}
                  </div>
                )}
                {mpIntercomOn && (
                  <div className="px-2 py-0.5 rounded border border-[rgba(255,96,96,0.75)] bg-[rgba(90,14,14,0.82)] text-[9px] font-bold text-[#ffd4d4] animate-pulse">
                    {settings.language === 'ar' ? 'بث' : 'PA'}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    audioRef.current?.unlock();
                    void mpRef.current?.setMicEnabled(!mpMicOn);
                  }}
                  aria-label={mpMicOn ? (settings.language === 'ar' ? 'كتم المايك' : 'Mute Mic') : (settings.language === 'ar' ? 'تشغيل المايك' : 'Enable Mic')}
                  className="pointer-events-auto w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors"
                  style={{
                    background: mpMicOn ? 'rgba(24, 118, 86, 0.72)' : 'rgba(8, 14, 15, 0.58)',
                    borderColor: mpMicOn ? 'rgba(116, 240, 194, 0.78)' : 'rgba(182, 200, 194, 0.26)',
                    color: mpMicOn ? '#e8fff6' : '#c0cec9',
                  }}
                >
                  {mpMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = mpMicMode === 'team' ? 'radio' : 'team';
                    setMpMicMode(next);
                    mpRef.current?.setMicMode(next);
                    engineRef.current?.setLocalMicMode(next);
                  }}
                  aria-label={settings.language === 'ar' ? 'تبديل وضع المايك' : 'Toggle Mic Mode'}
                  className="pointer-events-auto h-9 px-2 rounded-full border text-[9px] font-bold cursor-pointer transition-colors"
                  style={{
                    background: mpMicMode === 'radio' ? 'rgba(92, 58, 18, 0.72)' : 'rgba(14, 42, 38, 0.65)',
                    borderColor: mpMicMode === 'radio' ? 'rgba(248, 196, 98, 0.75)' : 'rgba(112, 224, 196, 0.55)',
                    color: mpMicMode === 'radio' ? '#ffebbd' : '#c8f8eb',
                  }}
                >
                  {mpMicMode === 'radio'
                    ? settings.language === 'ar' ? 'مكبر' : 'PA'
                    : settings.language === 'ar' ? 'فريق' : 'Team'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioRef.current?.unlock();
                    mpRef.current?.setChatSpeakerEnabled(!mpSpeakerOn);
                  }}
                  aria-label={mpSpeakerOn ? (settings.language === 'ar' ? 'كتم صوت الأصدقاء' : 'Mute Friends Voice') : (settings.language === 'ar' ? 'سماع الأصدقاء' : 'Unmute Friends Voice')}
                  className="pointer-events-auto w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors"
                  style={{
                    background: mpSpeakerOn ? 'rgba(22, 68, 92, 0.68)' : 'rgba(48, 18, 18, 0.62)',
                    borderColor: mpSpeakerOn ? 'rgba(128, 210, 248, 0.7)' : 'rgba(232, 112, 102, 0.55)',
                    color: mpSpeakerOn ? '#e2f6ff' : '#f2c0bc',
                  }}
                >
                  {mpSpeakerOn ? <Headphones className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => updateSettings({ muted: !settings.muted })}
              aria-label={settings.muted ? strings.soundOff : strings.soundOn}
              className="pointer-events-auto w-10 h-10 shrink-0 rounded-full border border-[rgba(182,200,194,0.26)] bg-[rgba(8,14,15,0.56)] hover:bg-[rgba(16,26,25,0.78)] flex items-center justify-center text-[#dce8e4] cursor-pointer"
            >
              {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* Minimal Center Reticle */}
      {isPlayingActive && (
        <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div
            className="rounded-full transition-all duration-150"
            style={{
              width: hud.prompt ? 9 : 4,
              height: hud.prompt ? 9 : 4,
              backgroundColor: hud.prompt ? '#8af0be' : 'rgba(224,236,232,0.56)',
              boxShadow: hud.prompt ? '0 0 10px rgba(100,240,175,0.65)' : '0 0 4px rgba(0,0,0,0.8)',
            }}
          />
        </div>
      )}

      {/* Transient Notification Message */}
      {toastText && screen === 'playing' && (
        <div
          dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed top-15 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-4 py-1.5 rounded bg-[rgba(6,11,12,0.9)] border border-[rgba(186,204,198,0.28)] text-[#e2ece8] text-xs sm:text-sm font-medium whitespace-nowrap max-w-[92vw] truncate"
        >
          {toastText}
        </div>
      )}

      {/* Timed Handheld Eating Progress Bar */}
      {hud.eatingActive && screen === 'playing' && (
        <div
          dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-[rgba(10,12,8,0.82)] border border-[rgba(234,186,98,0.42)]"
        >
          <span className="text-[11px] font-semibold text-[#fce7be] whitespace-nowrap">
            {hud.eatingLabel || (settings.language === 'ar' ? 'جارٍ تناول الطعام...' : 'Eating...')}
          </span>
          <div className="w-36 h-1.5 rounded-full bg-[rgba(38,28,12,0.85)] overflow-hidden">
            <div
              className="h-full bg-[#e8b85a] transition-all duration-100"
              style={{ width: `${Math.min(100, Math.round(hud.eatingProgress * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Silent Visual Quick Ping Markers (projected from teammates & self) */}
      {screen === 'playing' && hud.activePings.map((ping) => (
        <div
          key={ping.id}
          className="fixed z-22 pointer-events-none flex flex-col items-center -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${Math.max(5, Math.min(95, ping.screenX))}%`,
            top: `${Math.max(10, Math.min(88, ping.screenY))}%`,
            opacity: ping.inFront ? Math.min(1, ping.timeLeft * 0.65 + 0.35) : 0.45,
          }}
        >
          <div
            className="w-7 h-7 rounded-full border-2 flex items-center justify-center animate-pulse shadow-lg"
            style={{
              borderColor: ping.color,
              backgroundColor: 'rgba(8, 16, 18, 0.72)',
              color: ping.color,
              boxShadow: `0 0 14px ${ping.color}`,
            }}
          >
            <Flag className="w-3.5 h-3.5" />
          </div>
          <span
            className="mt-0.5 px-1.5 py-0.2 rounded bg-[rgba(5,10,12,0.82)] text-[9px] font-mono-num font-bold whitespace-nowrap"
            style={{ color: ping.color }}
          >
            {Math.round(ping.dist)}m
          </span>
        </div>
      ))}

      {/* 40-Second Multiplayer Downed Overlay */}
      {screen === 'playing' && hud.downed && (
        <div
          dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-28 pointer-events-none flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(90,10,10,0.22)_0%,rgba(50,4,4,0.72)_100%)]"
        >
          <div className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl border border-[rgba(255,104,104,0.55)] bg-[rgba(20,4,4,0.8)]">
            <HeartPulse className="w-9 h-9 text-[#ff6c6c] animate-pulse" />
            <span className="font-mono-num text-3xl font-bold text-[#ffd6d6]">
              {Math.max(0, Math.ceil(hud.downedLeft))}s
            </span>
          </div>
        </div>
      )}

      {/* Banished After 5 Deaths Waiting Overlay */}
      {screen === 'playing' && hud.banished && (
        <div
          dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-29 pointer-events-none flex flex-col items-center justify-center bg-[rgba(4,6,8,0.84)]"
        >
          <div className="flex flex-col items-center gap-2 px-6 py-5 rounded-xl border border-[rgba(82,240,200,0.5)] bg-[rgba(8,22,20,0.9)]">
            <span className="text-base font-bold text-[#dffbf2]">
              {settings.language === 'ar' ? 'طُردت مؤقتًا (5/5 وفيات)' : 'Temporarily Banished (5/5 Deaths)'}
            </span>
            <span className="text-xs text-[#9de6d1] font-mono-num">
              {settings.language === 'ar'
                ? `جهاز الاستدعاء: ${hud.recallPartsCollected}/8`
                : `Recall Device: ${hud.recallPartsCollected}/8`}
            </span>
          </div>
        </div>
      )}

      {/* Shared Team Safe Box Modal */}
      {screen === 'playing' && hud.safeBoxOpenItems && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 pointer-events-auto">
          <div
            dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
            className="w-[310px] max-h-[85vh] modal-scroll rounded-xl border border-[rgba(92,228,196,0.48)] bg-[rgba(8,18,20,0.95)] p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#dcfaf0]">
                {settings.language === 'ar' ? 'خزنة الفريق المشتركة' : 'Team Safe Box'}
              </span>
              <button
                type="button"
                onClick={() => engineRef.current?.closeSafeBox()}
                className="w-7 h-7 rounded-full border border-white/25 text-white text-xs font-bold cursor-pointer"
              >
                X
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }).map((_, idx) => {
                const it = hud.safeBoxOpenItems!.items[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!it}
                    onClick={() => engineRef.current?.safeBoxWithdraw(idx)}
                    className="h-14 rounded-lg border border-[rgba(150,200,190,0.28)] bg-[rgba(16,32,34,0.8)] flex flex-col items-center justify-center text-[10px] text-[#e2f2ee] px-1 cursor-pointer disabled:opacity-35"
                  >
                    {it ? (settings.language === 'ar' ? it.nameAr : it.nameEn) : '—'}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => engineRef.current?.safeBoxDeposit()}
              className="w-full py-2 rounded-lg bg-[#1d6e5a] hover:bg-[#23856d] text-white text-xs font-bold cursor-pointer"
            >
              {settings.language === 'ar' ? 'إيداع الأداة المحددة' : 'Deposit Selected Item'}
            </button>
          </div>
        </div>
      )}

      {/* Subtle Spray Paint Counter */}
      {hud.sprayUsesLeft !== null && isPlayingActive && (
        <div className="fixed bottom-20 right-4 z-25 pointer-events-none px-2 py-0.5 rounded bg-[rgba(48,14,14,0.72)] border border-[rgba(248,113,113,0.42)] text-[10px] font-mono-num font-bold text-[#fecaca]">
          {hud.sprayUsesLeft}/25
        </div>
      )}

      {/* Touch / Inventory Controls (Responsive Portrait & Landscape + Control Mode Aware!) */}
      <TouchControls
        visible={isPlayingActive && hud.hudReady && (settings.showTouchControls || settings.controlMode !== 'touch')}
        controlMode={settings.controlMode}
        isPortrait={isPortrait}
        hudLayout={hudLayout}
        strings={strings}
        language={settings.language}
        hasFlashlight={hud.hasFlashlight}
        flashlightOn={hud.flashlightOn}
        flashlightBattery={hud.flashlightBattery}
        crouching={hud.crouching}
        sprinting={hud.sprinting}
        stamina={hud.stamina}
        hasWeapon={hud.hasWeapon}
        isHiding={hud.isHiding}
        inTrap={hud.inTrap}
        prompt={hud.prompt}
        hidePrompt={hud.hidePrompt}
        holdProgress={hud.inTrap ? hud.trapProgress : hud.holdProgress}
        inventory={hud.inventory}
        selectedSlot={hud.selectedSlot}
        onJoystick={(x, y) => engineRef.current?.setJoystick(x, y)}
        onLookDelta={(dx, dy) => engineRef.current?.addLookDelta(dx, dy)}
        onToggleFlashlight={() => engineRef.current?.toggleFlashlight()}
        onToggleCrouch={() => engineRef.current?.toggleCrouch()}
        onSprintHeld={(held) => engineRef.current?.setSprintHeld(held)}
        onInteractDown={() => {
          engineRef.current?.setInteractHeld(true);
          engineRef.current?.triggerInteract();
        }}
        onInteractUp={() => engineRef.current?.setInteractHeld(false)}
        onHide={() => engineRef.current?.triggerHide()}
        onStrike={() => engineRef.current?.triggerStrike()}
        onSelectSlot={(idx) => engineRef.current?.selectSlot(idx)}
        onDropSelected={() => engineRef.current?.dropSelectedItem()}
        onUseSelected={() => engineRef.current?.useSelectedItem()}
        onJump={() => engineRef.current?.triggerJump()}
        nearbyReviveId={hud.nearbyReviveId}
        nearbyReviveName={hud.nearbyReviveName}
        reviveHoldProgress={hud.reviveHoldProgress}
        bloodBagsCount={hud.bloodBagsCount}
        carryingTeammateId={hud.carryingTeammateId}
        nearbyCarryId={hud.nearbyCarryId}
        nearbyBoostId={hud.nearbyBoostId}
        nearbyShoveId={hud.nearbyShoveId}
        doorPeeking={hud.doorPeeking}
        onRevive={() => engineRef.current?.triggerReviveNearby()}
        onReviveHoldStart={() => engineRef.current?.setReviveHold(true)}
        onReviveHoldEnd={() => engineRef.current?.setReviveHold(false)}
        onCarryToggle={() => engineRef.current?.toggleCarryTeammate()}
        onBoost={() => engineRef.current?.triggerShoulderBoost()}
        onShove={() => engineRef.current?.triggerShoveFriend()}
        onThrowArc={() => engineRef.current?.triggerThrowArcItem()}
        onEmote={(emote) => engineRef.current?.triggerEmote(emote)}
        onQuickPing={() => engineRef.current?.triggerQuickPing()}
        onTurn180={() => engineRef.current?.triggerQuickTurn()}
        inspectedItemHint={hud.inspectedItemHint}
        hasRedFlashlight={hud.hasRedFlashlight}
        redFlashlightOn={hud.redFlashlightOn}
        onToggleRedFlashlight={() => engineRef.current?.toggleRedFlashlight()}
        breathHold={hud.breathHold}
        breathActive={hud.breathActive}
        onBreathHoldStart={() => engineRef.current?.setBreathHeld(true)}
        onBreathHoldEnd={() => engineRef.current?.setBreathHeld(false)}
        cabinetCapacity={hud.cabinetCapacity}
        onWatchHoldStart={() => engineRef.current?.setWatchHeld(true)}
        onWatchHoldEnd={() => engineRef.current?.setWatchHeld(false)}
        nearbyBarricadeDoorId={hud.nearbyBarricadeDoorId}
        onBarricadeDoor={() => engineRef.current?.triggerBarricadeDoor()}
        hasPolaroid={hud.hasPolaroid}
        polaroidFlashes={hud.polaroidFlashes}
        onPolaroidFlash={() => engineRef.current?.triggerPolaroidFlash()}
        hasLighter={hud.hasLighter}
        lighterOn={hud.lighterOn}
        lighterFuel={hud.lighterFuel}
        onToggleLighter={() => engineRef.current?.toggleLighter()}
        hasEmf={hud.hasEmf}
        emfLevel={hud.emfLevel}
        canCraftBandage={hud.canCraftBandage}
        canCraftWeapon={hud.canCraftWeapon}
        onCraftBandage={() => engineRef.current?.craftBandage()}
        onCraftWeapon={() => engineRef.current?.craftWeapon()}
        peekingSide={hud.peekingSide}
        onPeekSide={(side) => engineRef.current?.setPeekSide(side)}
        wallWriteMode={hud.wallWriteMode}
        onCycleWallWrite={() => engineRef.current?.cycleWallWriteMode()}
      />

      {/* Phase 5 Velvety Corner Shading (lightweight SSAO feel) + Window Visitor Lightning Flash */}
      {screen === 'playing' && (
        <div
          className="fixed inset-0 z-[5] pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(0,0,0,0) 58%, rgba(2,4,5,0.46) 100%)',
          }}
        />
      )}
      {screen === 'playing' && hud.visitorFlash && (
        <div
          className="fixed inset-0 z-30 pointer-events-none bg-[#dbeafe]"
          style={{ opacity: 0.24 }}
        />
      )}

      {/* Phase 4 Atmospheric Overlays: Polaroid Flash, Toxic Poison Vapor, Blizzard Frost */}
      {screen === 'playing' && hud.polaroidFlashAlpha > 0.02 && (
        <div
          className="fixed inset-0 z-40 pointer-events-none bg-white"
          style={{ opacity: hud.polaroidFlashAlpha * 0.9 }}
        />
      )}
      {screen === 'playing' && hud.poisoned && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, rgba(0,0,0,0) 45%, rgba(132,204,22,0.28) 100%)',
          }}
        />
      )}
      {screen === 'playing' && hud.coldLevel > 30 && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, rgba(0,0,0,0) 48%, rgba(186,230,253,${Math.min(0.36, ((hud.coldLevel - 30) / 70) * 0.36)}) 100%)`,
          }}
        />
      )}

      {/* Modals (No-Pause Anti-Cheat: Settings & HUD Customizer run live while world stays active!) */}
      {paused && activeModal === 'none' && (
        <PauseModal
          strings={strings}
          language={settings.language}
          onResume={handlePauseToggle}
          onSettings={() => {
            // No-Pause Anti-Cheat: resume live world when opening Settings
            setPaused(false);
            engineRef.current?.setPaused(false);
            setActiveModal('settings');
          }}
          onControlMode={() => {
            setPaused(false);
            engineRef.current?.setPaused(false);
            setActiveModal('control_mode');
          }}
          onControls={() => {
            setPaused(false);
            engineRef.current?.setPaused(false);
            setActiveModal('controls');
          }}
          onRestart={() => handleStartNewGame(mpStatus === 'playing')}
          onMainMenu={handleReturnMainMenu}
        />
      )}

      {activeModal === 'multiplayer' && (
        <MultiplayerModal
          language={settings.language}
          status={mpStatus}
          errorCode={mpError}
          roomCode={mpRoomCode}
          members={mpMembers}
          selfId={mpSelfId}
          isHost={mpIsHost}
          onCreateRoom={(name) => {
            audioRef.current?.playUiTick();
            mpRef.current?.createRoom(name);
          }}
          onJoinRoom={(code, name) => {
            audioRef.current?.playUiTick();
            mpRef.current?.joinRoom(code, name);
          }}
          onStartGame={() => {
            audioRef.current?.playUiTick();
            mpRef.current?.startGameForAll();
          }}
          onLeave={() => {
            audioRef.current?.playUiTick();
            mpRef.current?.leaveRoom(true);
            setMpRoomCode('');
            setMpMembers([]);
            setMpIsHost(false);
            engineRef.current?.clearRemotePlayers();
          }}
          onClose={handleCloseModal}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          strings={strings}
          settings={settings}
          onChange={updateSettings}
          onOpenHudCustomizer={() => {
            audioRef.current?.playUiTick();
            setActiveModal('hud_customize');
          }}
          onUploadIntroAudio={handleUploadIntroAudio}
          onUploadBgmAudio={handleUploadBgmAudio}
          onClose={handleCloseModal}
        />
      )}

      {activeModal === 'hud_customize' && (
        <HudCustomizer
          language={settings.language}
          isPortrait={isPortrait}
          initialLayout={hudLayout}
          onSave={(layout) => {
            audioRef.current?.playUiTick();
            saveHudLayout(isPortrait, layout);
            setHudLayout(layout);
            setActiveModal('settings');
          }}
          onReset={() => {
            audioRef.current?.playUiTick();
            const fresh = resetHudLayout(isPortrait);
            setHudLayout(fresh);
          }}
          onClose={() => {
            audioRef.current?.playUiTick();
            setActiveModal('settings');
          }}
        />
      )}

      {activeModal === 'control_mode' && (
        <ControlModeModal
          strings={strings}
          language={settings.language}
          controlMode={settings.controlMode}
          onSelect={(mode) => {
            audioRef.current?.playUiTick();
            updateSettings({ controlMode: mode });
          }}
          onClose={handleCloseModal}
        />
      )}

      {activeModal === 'controls' && (
        <ControlsModal strings={strings} language={settings.language} onClose={handleCloseModal} />
      )}

      {activeModal === 'note' && (
        <NoteReaderModal strings={strings} language={settings.language} onClose={handleCloseModal} />
      )}

      {activeModal === 'code_note' && (
        <CodeNoteModal
          strings={strings}
          language={settings.language}
          note={activeNote}
          onClose={handleCloseModal}
        />
      )}

      {activeModal === 'keypad' && (
        <KeypadModal
          strings={strings}
          language={settings.language}
          keypad={activeKeypad}
          onSubmit={(code) => engineRef.current?.submitDoorCode(code) ?? false}
          onBeep={() => audioRef.current?.playKeypadBeep()}
          onClose={handleCloseModal}
        />
      )}

      {activeModal === 'elevator' && (
        <ElevatorPanelModal
          language={settings.language}
          currentFloor={hud.elevatorFloor}
          moving={hud.elevatorMoving}
          onSelectFloor={(idx) => {
            audioRef.current?.playUiTick();
            engineRef.current?.travelElevatorTo(idx);
            setActiveModal('none');
            setPaused(false);
            engineRef.current?.setPaused(false);
          }}
          onClose={handleCloseModal}
        />
      )}

      {screen === 'escaped' && (
        <EscapeVictoryOverlay
          strings={strings}
          language={settings.language}
          seconds={escapeStats.seconds}
          roomsExplored={escapeStats.rooms}
          stats={hud.stats}
          onPlayAgain={() => handleStartNewGame(mpStatus === 'playing')}
          onMainMenu={handleReturnMainMenu}
        />
      )}

      {/* Granny-Style Respawn Blackout Phrase (Exact Death Cause + Day X / 5 before bed awakening!) */}
      {screen === 'caught' && hud.respawnText && (
        <div
          dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(54,6,6,0.75)_0%,rgba(0,0,0,0.98)_72%)] px-6 text-center pointer-events-none gap-3"
        >
          {hud.deathMessage && (
            <p className="font-display text-xl sm:text-3xl font-bold text-[#ff867c] drop-shadow-[0_0_20px_rgba(200,32,32,0.65)]">
              {hud.deathMessage}
            </p>
          )}
          <p className="font-display text-3xl sm:text-5xl font-bold text-[#f2dedb] tracking-wide">
            {hud.respawnText}
          </p>
          <p className="text-xs sm:text-sm text-[#b99692]">
            {strings.attemptsLeftLabel} {Math.max(0, MAX_SURVIVAL_DAYS - hud.dayCount + 1)} / {MAX_SURVIVAL_DAYS}
          </p>
        </div>
      )}

      {screen === 'caught' && !hud.respawnText && (
        <CaughtOverlay
          strings={strings}
          language={settings.language}
          deathMessage={hud.deathMessage}
          seconds={escapeStats.seconds}
          roomsExplored={escapeStats.rooms}
          stats={hud.stats}
          onRetry={() => handleStartNewGame(mpStatus === 'playing')}
          onMainMenu={handleReturnMainMenu}
        />
      )}
    </div>
  );
}
