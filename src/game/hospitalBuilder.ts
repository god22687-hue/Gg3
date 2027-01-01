import * as THREE from 'three';
import { CollisionWorld } from './physics';
import {
  createFluorescentFixture,
  createGurney,
  createHospitalBed,
  createHospitalChair,
  createHospitalDoor,
  createIVStand,
  createKeypadBox,
  createOpenableNightstand,
  createOpenableWardCabinet,
  createWheelchair,
  MaterialPalette,
} from './props';
import {
  createBathroomFurnishing,
  createDoubleWingDoor,
  createDynamicCodeNoteTexture,
  createFloorStairwellModule,
  createIntercomMicUnit,
  createLargeDrawerTable,
  createMultiLockerCabinet,
  createOfficeDesk,
  createSharedSafeBox,
  createSmallDrawerTable,
  createStorageRack,
  createVariedSink,
} from './propsPhase2';
import { createIronSafe, createWoodenPlanks } from './propsPhase3';
import {
  createArchiveShelfInstanced,
  createCorridorLockerBank,
  createEmergencyBayFurnishing,
  createNurseStationFurnishing,
  createOperatingRoomFurnishing,
  createRunningWaterEffect,
  createWallBloodMuralTexture,
  getSharedBloodDecalTexture,
} from './propsPhase5';
import { ProceduralTextureSet } from './textures';
import { CLUE_NOTES, ItemKind } from './types';
import { ServicePanelRecord } from './worldPhase3';

export const FLOOR_HEIGHT = 4.0;
export const CORR_MIN_X = -23.1;
export const CORR_MAX_X = 16.55;
export const CORR_Z_CENTER = 5.78;
export const CORR_Z_NORTH = 4.09;
export const CORR_Z_SOUTH = 7.47;
export const WING_DIVIDER_X = -3.4;

export type RoomArchetype =
  | 'patient'
  | 'bathroom'
  | 'office'
  | 'storage'
  | 'operating'
  | 'emergency'
  | 'nurse';

export interface RunningFaucetRecord {
  id: string;
  floorIdx: number;
  running: boolean;
  worldPos: THREE.Vector3;
  streamMesh: THREE.Mesh;
  puddleMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
}

export interface DoorRecord {
  id: string;
  floorIdx: number; // 0=Floor 4, 1=Floor 3, 2=Floor 2, 3=Floor 1
  pivot: THREE.Group;
  pivot2?: THREE.Group; // second leaf for double wing doors
  unlocked: boolean;
  open: boolean;
  angle: number;
  openDir: number;
  colliderId: string;
  lockType: 'free' | 'key' | 'keypad' | 'hold' | 'exit' | 'planks';
  requiredItem?: ItemKind;
  requiredCode?: string;
  holdDuration?: number;
  keypadTitleAr?: string;
  keypadTitleEn?: string;
  labelNameAr: string;
  labelNameEn: string;
  ledMat?: THREE.MeshStandardMaterial;
  planksMesh?: THREE.Group;
  roomRecord?: RoomRecord;
}

export interface ContainerRecord {
  id: string;
  floorIdx: number;
  kind: 'door' | 'drawer';
  open: boolean;
  current: number; // angle (rad) or slide offset (m)
  openValue: number;
  baseZ?: number;
  target: THREE.Object3D;
  labelAr: string;
  labelEn: string;
}

export interface RoomRecord {
  roomNumber: string;
  floorIdx: number;
  wing: 'east' | 'west';
  archetype: RoomArchetype;
  centerX: number;
  centerZ: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  interiorGroup: THREE.Group;
  doorId?: string;
  visited: boolean;
}

export interface SpawnedItemSpec {
  uid: string;
  kind: ItemKind;
  floorIdx: number;
  parent: THREE.Object3D;
  localPos: THREE.Vector3;
  rotY?: number;
  containerId?: string; // if inside a closed container
  noteId?: string;
}

export interface FloorBuildResult {
  floorGroups: THREE.Group[];
  rooms: RoomRecord[];
  doors: DoorRecord[];
  containers: ContainerRecord[];
  itemSpecs: SpawnedItemSpec[];
  flickerLights: { light: THREE.PointLight; tubeMat: THREE.MeshStandardMaterial; base: number }[];
  doorInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[];
  containerInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[];
  hideSpotDefs: {
    id: string;
    floorIdx: number;
    kind: 'cabinet' | 'bed';
    x: number;
    z: number;
    exitX: number;
    exitZ: number;
    lookYaw: number;
    mesh: THREE.Object3D;
    requireOpenContainerId?: string;
  }[];
  faucets: RunningFaucetRecord[];
  extraSafes: ServicePanelRecord[];
  extraTextures: THREE.CanvasTexture[];
  gurneys: GurneyRecord[];
  sharedSafes: SharedSafeRecord[];
  intercomMics: IntercomRecord[];
  bloodBagSpawns: BloodBagSpawnDef[];
}

export interface GurneyRecord {
  id: string;
  floorIdx: number;
  group: THREE.Group;
  corpseMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
  colliderId: string;
  x: number;
  z: number;
  rotY: number;
  corpseThrown: boolean;
  riderId: string | null;
}

export interface SharedSafeRecord {
  id: string;
  floorIdx: number;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  ledMat: THREE.MeshStandardMaterial;
}

export interface IntercomRecord {
  id: string;
  floorIdx: number;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  ledMat: THREE.MeshStandardMaterial;
}

export interface BloodBagSpawnDef {
  uid: string;
  floorIdx: number;
  worldX: number;
  worldZ: number;
}

interface RoomSlotDef {
  suffix: string;
  cx: number;
  width: number;
  side: 'north' | 'south';
  wing: 'east' | 'west';
  archetype: RoomArchetype;
  subLabel: string;
  lock?: {
    lockType: 'key' | 'keypad' | 'hold';
    requiredItem?: ItemKind;
    requiredCode?: string;
    holdDuration?: number;
    keypadTitleAr?: string;
    keypadTitleEn?: string;
  };
}

function getRoomSlotsForFloor(floorNum: number): RoomSlotDef[] {
  const archMatrix: Record<number, RoomArchetype[]> = {
    4: ['emergency', 'office', 'nurse', 'patient', 'bathroom', 'operating', 'office', 'storage', 'bathroom', 'emergency', 'patient'],
    3: ['emergency', 'nurse', 'bathroom', 'patient', 'operating', 'patient', 'nurse', 'storage', 'bathroom', 'emergency', 'patient'],
    2: ['office', 'patient', 'nurse', 'bathroom', 'emergency', 'storage', 'operating', 'bathroom', 'patient', 'emergency', 'storage'],
    1: ['operating', 'patient', 'storage', 'bathroom', 'nurse', 'emergency', 'office', 'bathroom', 'patient', 'storage', 'emergency'],
  };
  const a = archMatrix[floorNum];
  const labelFor = (t: RoomArchetype) => {
    switch (t) {
      case 'operating':
        return 'OR';
      case 'emergency':
        return 'ER BAY';
      case 'nurse':
        return 'NURSE';
      case 'bathroom':
        return 'BATH';
      case 'office':
        return 'DOCTOR';
      case 'storage':
        return 'ARCHIVE';
      default:
        return 'WARD';
    }
  };

  // Exact symmetric 11 rooms per floor + X04 (Room 404 hero on Floor 4, standard furnished on Floors 1-3)
  // = 12 rooms per floor × 4 floors = EXACTLY 48 ROOMS!
  const defs: RoomSlotDef[] = [
    // EAST WING (6 rooms: X04, X05, X06 north; X01, X02, X03 south)
    { suffix: '05', cx: 6.65, width: 6.5, side: 'north', wing: 'east', archetype: a[0], subLabel: labelFor(a[0]) },
    { suffix: '06', cx: 13.2, width: 6.6, side: 'north', wing: 'east', archetype: a[1], subLabel: labelFor(a[1]) },
    { suffix: '01', cx: 0.0, width: 6.8, side: 'south', wing: 'east', archetype: a[2], subLabel: labelFor(a[2]) },
    { suffix: '02', cx: 6.65, width: 6.5, side: 'south', wing: 'east', archetype: a[3], subLabel: labelFor(a[3]) },
    { suffix: '03', cx: 13.2, width: 6.6, side: 'south', wing: 'east', archetype: a[4], subLabel: labelFor(a[4]) },
    // WEST WING (6 rooms: X07, X08, X09 north; X12, X11, X10 south)
    { suffix: '07', cx: -6.65, width: 6.5, side: 'north', wing: 'west', archetype: a[5], subLabel: labelFor(a[5]) },
    { suffix: '08', cx: -13.15, width: 6.5, side: 'north', wing: 'west', archetype: a[6], subLabel: labelFor(a[6]) },
    { suffix: '09', cx: -19.75, width: 6.7, side: 'north', wing: 'west', archetype: a[7], subLabel: labelFor(a[7]) },
    { suffix: '12', cx: -6.65, width: 6.5, side: 'south', wing: 'west', archetype: a[8], subLabel: labelFor(a[8]) },
    { suffix: '11', cx: -13.15, width: 6.5, side: 'south', wing: 'west', archetype: a[9], subLabel: labelFor(a[9]) },
    { suffix: '10', cx: -19.75, width: 6.7, side: 'south', wing: 'west', archetype: a[10], subLabel: labelFor(a[10]) },
  ];

  // Add X04 slot for Floors 3, 2, 1 (Floor 4 Room 404 is preserved untouched in HospitalEngine!)
  if (floorNum !== 4) {
    defs.unshift({
      suffix: '04',
      cx: 0.0,
      width: 6.8,
      side: 'north',
      wing: 'east',
      archetype: 'patient',
      subLabel: 'WARD',
    });
  }

  // Balanced 48-door distribution:
  // - Room 404 (start room, key on its main table)
  // - 9 directly unlocked ('free'): 401, 405, 402, 304, 306, 201, 204, 103, 104
  // - 8 unbreakable secret-code keypad doors ('keypad'): 406, 410, 302, 309, 205, 211, 108, 105
  // - 30 keyed doors ('key', breakable with 1–2 melee tools rapidly draining durability)
  const unlockedRooms = new Set(['401', '405', '402', '304', '306', '201', '204', '103', '104']);
  const applyLock = (suffix: string, lock: RoomSlotDef['lock']) => {
    const found = defs.find((d) => d.suffix === suffix);
    if (found) found.lock = lock;
  };
  if (floorNum === 4) {
    applyLock('06', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_406.code,
      keypadTitleAr: 'لوحة الرمز السري — غرفة 406',
      keypadTitleEn: 'Door 406 Keypad',
    });
    applyLock('10', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_406.code,
      keypadTitleAr: 'خزنة الأسلحة — غرفة 410',
      keypadTitleEn: 'Armory 410 Keypad',
    });
  } else if (floorNum === 3) {
    applyLock('02', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_302.code,
      keypadTitleAr: 'لوحة الرمز السري — غرفة 302',
      keypadTitleEn: 'Door 302 Keypad',
    });
    applyLock('09', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_302.code,
      keypadTitleAr: 'خزنة المعمل — غرفة 309',
      keypadTitleEn: 'Lab Vault 309 Keypad',
    });
  } else if (floorNum === 2) {
    applyLock('05', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_205.code,
      keypadTitleAr: 'لوحة الرمز السري — غرفة 205',
      keypadTitleEn: 'Door 205 Keypad',
    });
    applyLock('11', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_205.code,
      keypadTitleAr: 'مخزن العتاد — غرفة 211',
      keypadTitleEn: 'Gear Vault 211 Keypad',
    });
  } else if (floorNum === 1) {
    applyLock('08', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_108.code,
      keypadTitleAr: 'لوحة الرمز السري — غرفة 108',
      keypadTitleEn: 'Door 108 Keypad',
    });
    applyLock('05', {
      lockType: 'keypad',
      requiredCode: CLUE_NOTES.note_stair_b1.code,
      keypadTitleAr: 'غرفة العمليات المحصنة — 105',
      keypadTitleEn: 'OR Vault 105 Keypad',
    });
  }

  // Assign breakable keyed locks to remaining non-unlocked rooms (using keys placed strictly forward!)
  for (const def of defs) {
    const rn = `${floorNum}${def.suffix}`;
    if (def.lock || unlockedRooms.has(rn)) continue;
    // Choose a progression key that sits strictly outside/before this room (never inside it!)
    const keyPool: ItemKind[] =
      floorNum === 4
        ? ['key_404', 'key_wing_4w', 'nurse_key']
        : floorNum === 3
          ? ['key_stair_4', 'nurse_key', 'guard_key']
          : floorNum === 2
            ? ['key_stair_3', 'safe_key', 'guard_key']
            : ['key_stair_2', 'safe_key', 'master_key'];
    const idx = parseInt(def.suffix, 10) || 0;
    const pickedKey = keyPool[idx % keyPool.length];
    def.lock = {
      lockType: 'key',
      requiredItem: pickedKey,
    };
  }

  return defs;
}

/**
 * Builds ALL 4 stacked floors (Floor 4 at y=0 down to Floor 1 at y=-12),
 * 8 wings, 48 distinct furnished rooms, security wing dividers, stairwells,
 * openable cabinets/drawers/medicine cabinets, under-bed searchable spots,
 * and complete Granny/RE progression items & batteries.
 */
export function buildAllFloors(
  scene: THREE.Scene,
  collisions: CollisionWorld,
  palette: MaterialPalette,
  textures: ProceduralTextureSet,
  createWallMesh: (w: number, h: number, repeatX: number) => THREE.Mesh,
): FloorBuildResult {
  const floorGroups: THREE.Group[] = [];
  const rooms: RoomRecord[] = [];
  const doors: DoorRecord[] = [];
  const containers: ContainerRecord[] = [];
  const itemSpecs: SpawnedItemSpec[] = [];
  const flickerLights: { light: THREE.PointLight; tubeMat: THREE.MeshStandardMaterial; base: number }[] = [];
  const doorInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[] = [];
  const containerInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[] = [];
  const hideSpotDefs: FloorBuildResult['hideSpotDefs'] = [];
  const faucets: RunningFaucetRecord[] = [];
  const extraSafes: ServicePanelRecord[] = [];
  const extraTextures: THREE.CanvasTexture[] = [];
  const gurneys: GurneyRecord[] = [];
  const sharedSafes: SharedSafeRecord[] = [];
  const intercomMics: IntercomRecord[] = [];
  const bloodBagSpawns: BloodBagSpawnDef[] = [];

  const bloodDecalMat = new THREE.MeshBasicMaterial({
    map: getSharedBloodDecalTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });

  // Blood wall mural metadata mapping: roomNum -> [orderNum, digit, symbol] (forms Basement code 3849!)
  const wallMurals: Record<string, [number, string, string]> = {
    '407': [1, '3', 'OR'],
    '308': [2, '8', 'NURSE'],
    '207': [3, '4', 'ARCH'],
    '105': [4, '9', 'OR'],
  };
  const runningFaucetRooms = new Set(['403', '407', '301', '202', '105']);

  // Pre-build clue note textures for world placement
  const noteTextures: Record<string, THREE.CanvasTexture> = {};
  for (const n of Object.values(CLUE_NOTES)) {
    const tex = createDynamicCodeNoteTexture(n.id.replace('note_', 'ROOM '), n.code);
    noteTextures[n.id] = tex;
    extraTextures.push(tex);
  }
  void noteTextures;

  const sharedFloorMat = new THREE.MeshStandardMaterial({
    map: textures.floorColor,
    roughnessMap: textures.floorRoughness,
    bumpMap: textures.floorBump,
    bumpScale: 0.015,
    roughness: 0.92,
    metalness: 0.08,
  });
  const sharedCeilMat = new THREE.MeshStandardMaterial({
    map: textures.ceilingColor,
    bumpMap: textures.ceilingBump,
    bumpScale: 0.015,
    roughness: 0.94,
  });
  const bathFloorMat = new THREE.MeshStandardMaterial({
    color: 0x3b4846,
    roughness: 0.65,
    metalness: 0.08,
  });

  // Floor index mapping: 0 -> Floor 4 (y=0), 1 -> Floor 3 (y=-4), 2 -> Floor 2 (y=-8), 3 -> Floor 1 (y=-12)
  for (let floorIdx = 0; floorIdx < 4; floorIdx++) {
    const floorNum = 4 - floorIdx;
    const floorY = -floorIdx * FLOOR_HEIGHT;
    const fGroup = new THREE.Group();
    fGroup.position.y = floorY;
    scene.add(fGroup);
    floorGroups.push(fGroup);

    const corrLen = CORR_MAX_X - CORR_MIN_X;
    const corrCenterX = (CORR_MIN_X + CORR_MAX_X) * 0.5;
    const corrH = 3.35;

    // 1. Main Corridor Floor & Ceiling
    const cFloor = new THREE.Mesh(new THREE.PlaneGeometry(corrLen + 0.4, 3.45), sharedFloorMat);
    cFloor.rotation.x = -Math.PI / 2;
    cFloor.position.set(corrCenterX, 0, CORR_Z_CENTER);
    cFloor.receiveShadow = true;
    fGroup.add(cFloor);

    const cCeil = new THREE.Mesh(new THREE.PlaneGeometry(corrLen + 0.4, 3.45), sharedCeilMat);
    cCeil.rotation.x = Math.PI / 2;
    cCeil.position.set(corrCenterX, corrH, CORR_Z_CENTER);
    fGroup.add(cCeil);

    // West Dead-End Wall (or Main Exit Door on Floor 1!)
    if (floorNum === 1) {
      const exitSignTex = textures.getWingSign('المخرج الرئيسي', 'MAIN EXIT', '#4af096');
      const exitDoor = createDoubleWingDoor(palette, exitSignTex);
      exitDoor.frameGroup.position.set(CORR_MIN_X + 0.08, 0, CORR_Z_CENTER);
      fGroup.add(exitDoor.frameGroup);

      const exitColId = 'main_exit_door_col';
      collisions.addBox(exitColId, CORR_MIN_X - 0.15, CORR_MIN_X + 0.25, 4.0, 7.6, true, floorIdx);
      doors.push({
        id: 'main_exit_door',
        floorIdx,
        pivot: exitDoor.leftPivot,
        pivot2: exitDoor.rightPivot,
        unlocked: false,
        open: false,
        angle: 0,
        openDir: 1.5,
        colliderId: exitColId,
        lockType: 'exit',
        requiredItem: 'key_exit',
        labelNameAr: 'باب الخروج إلى الحوش',
        labelNameEn: 'Courtyard Exit Door',
      });
      doorInteractables.push({ id: 'main_exit_door', mesh: exitDoor.interactMesh, floorIdx, maxDist: 2.8 });

      const exitGlow = new THREE.PointLight(0x3ad685, 0.85, 8.0, 1.9);
      exitGlow.position.set(CORR_MIN_X + 1.4, 2.4, CORR_Z_CENTER);
      fGroup.add(exitGlow);
    } else {
      const wEnd = createWallMesh(3.6, corrH, 1.4);
      wEnd.rotation.y = Math.PI / 2;
      wEnd.position.set(CORR_MIN_X - 0.09, corrH * 0.5, CORR_Z_CENTER);
      fGroup.add(wEnd);
      collisions.addBox(`corr_w_${floorIdx}`, CORR_MIN_X - 0.3, CORR_MIN_X + 0.08, 4.0, 7.6, true, floorIdx);

      const westRed = new THREE.PointLight(0xc22822, 0.95, 8.5, 1.85);
      westRed.position.set(CORR_MIN_X + 1.2, 2.5, CORR_Z_CENTER);
      fGroup.add(westRed);
    }

    // 2. Wing Divider Security Double-Door at x = -3.4 (separates East Wing & West Wing!)
    const wingLabelTex = textures.getWingSign(
      `الطابق ${floorNum} · الجناح الغربي`,
      `FLOOR ${floorNum} · WEST WING`,
      floorNum === 4 ? '#58c4b0' : floorNum === 3 ? '#d9a452' : floorNum === 2 ? '#c7725e' : '#7ea6cf',
    );
    const wingDoor = createDoubleWingDoor(palette, wingLabelTex);
    wingDoor.frameGroup.position.set(WING_DIVIDER_X, 0, CORR_Z_CENTER);
    fGroup.add(wingDoor.frameGroup);

    const wingColId = `wing_door_col_${floorIdx}`;
    collisions.addBox(wingColId, WING_DIVIDER_X - 0.14, WING_DIVIDER_X + 0.14, 4.1, 7.45, true, floorIdx);

    const wingLock: Partial<DoorRecord> =
      floorNum === 4
        ? { lockType: 'key', requiredItem: 'key_wing_4w' }
        : floorNum === 3
          ? { lockType: 'hold', requiredItem: 'screwdriver', holdDuration: 2.5 }
          : floorNum === 2
            ? { lockType: 'hold', requiredItem: 'crowbar', holdDuration: 2.7 }
            : { lockType: 'hold', requiredItem: 'screwdriver', holdDuration: 2.5 };

    doors.push({
      id: `wing_door_${floorIdx}`,
      floorIdx,
      pivot: wingDoor.leftPivot,
      pivot2: wingDoor.rightPivot,
      unlocked: false,
      open: false,
      angle: 0,
      openDir: 1.48,
      colliderId: wingColId,
      lockType: wingLock.lockType!,
      requiredItem: wingLock.requiredItem,
      holdDuration: wingLock.holdDuration,
      labelNameAr: `باب الجناح الغربي (ط${floorNum})`,
      labelNameEn: `Floor ${floorNum} West Wing`,
    });
    doorInteractables.push({ id: `wing_door_${floorIdx}`, mesh: wingDoor.interactMesh, floorIdx, maxDist: 2.7 });

    // 3. Stairwell Security Door & Multi-Floor Stairwell Module at x = 16.55
    const stairFlankN = createWallMesh(1.0, corrH, 0.5);
    stairFlankN.rotation.y = Math.PI / 2;
    stairFlankN.position.set(CORR_MAX_X, corrH * 0.5, 4.62);
    fGroup.add(stairFlankN);
    const stairFlankS = createWallMesh(1.0, corrH, 0.5);
    stairFlankS.rotation.y = Math.PI / 2;
    stairFlankS.position.set(CORR_MAX_X, corrH * 0.5, 6.94);
    fGroup.add(stairFlankS);
    const stairTop = createWallMesh(1.22, corrH - 2.34, 0.5);
    stairTop.rotation.y = Math.PI / 2;
    stairTop.position.set(CORR_MAX_X, 2.34 + (corrH - 2.34) * 0.5, CORR_Z_CENTER);
    fGroup.add(stairTop);

    collisions.addBox(`st_flank_n_${floorIdx}`, CORR_MAX_X - 0.14, CORR_MAX_X + 0.14, 4.0, 5.2, true, floorIdx);
    collisions.addBox(`st_flank_s_${floorIdx}`, CORR_MAX_X - 0.14, CORR_MAX_X + 0.14, 6.36, 7.6, true, floorIdx);

    const stairPlaque = textures.getPlaque(`F${floorNum}`, `FLOOR ${floorNum}`);
    const stairDoorObj = createHospitalDoor(palette, stairPlaque);
    stairDoorObj.frameGroup.rotation.y = Math.PI / 2;
    stairDoorObj.frameGroup.position.set(CORR_MAX_X, 0, CORR_Z_CENTER);
    fGroup.add(stairDoorObj.frameGroup);

    const stairColId = `stair_door_col_${floorIdx}`;
    collisions.addBox(stairColId, CORR_MAX_X - 0.14, CORR_MAX_X + 0.14, 5.18, 6.38, true, floorIdx);

    // Floor 4, 3, 2 stairwell doors require their respective floor stair key; Floor 1 descends to Basement B1 (barricaded by planks!)
    const stairReqKey: ItemKind | undefined =
      floorNum === 4 ? 'key_stair_4' : floorNum === 3 ? 'key_stair_3' : floorNum === 2 ? 'key_stair_2' : undefined;

    let stairPlanks: THREE.Group | undefined;
    let stairLedMat: THREE.MeshStandardMaterial | undefined;
    if (floorNum === 1) {
      stairPlanks = createWoodenPlanks(1.32);
      stairPlanks.position.set(0, 0, 0.14);
      stairDoorObj.frameGroup.add(stairPlanks);
      const stairKp = createKeypadBox(palette);
      stairKp.group.rotation.y = -Math.PI / 2;
      stairKp.group.position.set(CORR_MAX_X - 0.15, 1.38, 4.92);
      fGroup.add(stairKp.group);
      stairLedMat = stairKp.ledMat;
      doorInteractables.push({ id: `stair_door_${floorIdx}`, mesh: stairKp.group, floorIdx, maxDist: 2.6 });
    }

    doors.push({
      id: `stair_door_${floorIdx}`,
      floorIdx,
      pivot: stairDoorObj.hingePivot,
      unlocked: !stairReqKey && floorNum !== 1,
      open: false,
      angle: 0,
      openDir: 1.56,
      colliderId: stairColId,
      lockType: floorNum === 1 ? 'planks' : stairReqKey ? 'key' : 'free',
      requiredItem: floorNum === 1 ? 'hammer' : stairReqKey,
      requiredCode: floorNum === 1 ? CLUE_NOTES.note_stair_b1.code : undefined,
      holdDuration: floorNum === 1 ? 2.4 : undefined,
      keypadTitleAr: floorNum === 1 ? 'رمز درج القبو B1 (الأرقام المرسومة بالدماء)' : undefined,
      keypadTitleEn: floorNum === 1 ? 'Basement B1 Stairwell (Blood Wall Code)' : undefined,
      labelNameAr: floorNum === 1 ? 'باب درج القبو B1 (ألواح + رمز)' : `باب درج الطابق ${floorNum}`,
      labelNameEn: floorNum === 1 ? 'Basement B1 Stairwell (Planks + Code)' : `Floor ${floorNum} Stairwell`,
      ledMat: stairLedMat,
      planksMesh: stairPlanks,
    });
    doorInteractables.push({ id: `stair_door_${floorIdx}`, mesh: stairDoorObj.interactMesh, floorIdx, maxDist: 2.6 });

    // ALL 4 floors now have a descending flight (Floor 1 descends right into Underground Parking Garage B1!)
    const stairModule = createFloorStairwellModule(
      palette,
      floorNum,
      true,
      textures.getWingSign(`الطابق ${floorNum}`, `FLOOR ${floorNum}`, '#72d9a8'),
      textures.corridorSignExit,
    );
    fGroup.add(stairModule);

    // Stairwell outer perimeter collisions for this floor + central divider between North/South flights
    if (floorNum === 4) {
      // Open south east side on Floor 4 so the ascending Rooftop Staircase exits cleanly past x=23.1!
      collisions.addBox(`st_wall_e_${floorIdx}`, 23.1, 23.45, 3.5, 5.8, true, floorIdx);
    } else {
      collisions.addBox(`st_wall_e_${floorIdx}`, 23.1, 23.45, 3.5, 8.1, true, floorIdx);
    }
    collisions.addBox(`st_wall_n_${floorIdx}`, 16.55, 23.4, 3.4, 3.72, true, floorIdx);
    collisions.addBox(`st_wall_s_${floorIdx}`, 16.55, 23.4, 7.88, 8.2, true, floorIdx);
    collisions.addBox(`st_div_${floorIdx}`, 18.48, 21.62, 5.68, 5.92, true, floorIdx);

    // 4. Build All Rooms Along North & South Walls of the Corridor
    const slots = getRoomSlotsForFloor(floorNum);

    // Build North/South corridor wall segments cleanly with doorway gaps at each room's cx
    const buildCorridorWallWithGaps = (side: 'north' | 'south', wallZ: number) => {
      const doorHalf = 0.57;
      const sideSlots = slots
        .filter((s) => s.side === side)
        .map((s) => s.cx)
        .concat(side === 'north' && floorNum === 4 ? [0.8] : []) // keep hero Room 404 door gap at x=0.8
        .sort((a, b) => a - b);

      let cursor = CORR_MIN_X;
      let segIdx = 0;
      for (const doorX of sideSlots) {
        const leftEnd = doorX - doorHalf;
        if (leftEnd > cursor + 0.05) {
          const segW = leftEnd - cursor;
          const seg = createWallMesh(segW, corrH, Math.max(1, segW / 2.5));
          seg.position.set(cursor + segW * 0.5, corrH * 0.5, wallZ);
          fGroup.add(seg);
          collisions.addBox(`cw_${floorIdx}_${side}_${segIdx++}`, cursor, leftEnd, wallZ - 0.13, wallZ + 0.13, true, floorIdx);
        }
        // Overhead lintel above doorway
        const lintel = createWallMesh(doorHalf * 2 + 0.04, corrH - 2.34, 0.5);
        lintel.position.set(doorX, 2.34 + (corrH - 2.34) * 0.5, wallZ);
        fGroup.add(lintel);
        cursor = doorX + doorHalf;
      }
      if (CORR_MAX_X > cursor + 0.05) {
        const segW = CORR_MAX_X - cursor;
        const seg = createWallMesh(segW, corrH, Math.max(1, segW / 2.5));
        seg.position.set(cursor + segW * 0.5, corrH * 0.5, wallZ);
        fGroup.add(seg);
        collisions.addBox(`cw_${floorIdx}_${side}_${segIdx++}`, cursor, CORR_MAX_X, wallZ - 0.13, wallZ + 0.13, true, floorIdx);
      }
    };
    buildCorridorWallWithGaps('north', CORR_Z_NORTH);
    buildCorridorWallWithGaps('south', CORR_Z_SOUTH);

    // 5. Build Every Room's Shell, Door, Furniture, & Openable Search Spots!
    for (const slot of slots) {
      const roomNum = `${floorNum}${slot.suffix}`;
      const roomDepth = 5.8;
      const wallZFront = slot.side === 'north' ? CORR_Z_NORTH : CORR_Z_SOUTH;
      const dirZ = slot.side === 'north' ? -1 : 1; // points into room
      const minX = slot.cx - slot.width * 0.5;
      const maxX = slot.cx + slot.width * 0.5;
      const backZ = wallZFront + dirZ * roomDepth;
      const minZ = Math.min(wallZFront, backZ);
      const maxZ = Math.max(wallZFront, backZ);
      const centerZ = (minZ + maxZ) * 0.5;

      // Door assembly in corridor wall
      const plaqueTex = textures.getPlaque(roomNum, slot.subLabel);
      const doorObj = createHospitalDoor(palette, plaqueTex);
      doorObj.frameGroup.position.set(slot.cx, 0, wallZFront);
      if (slot.side === 'south') doorObj.frameGroup.rotation.y = Math.PI;
      fGroup.add(doorObj.frameGroup);

      const doorId = `door_${roomNum}`;
      const colId = `door_col_${roomNum}`;
      collisions.addBox(colId, slot.cx - 0.58, slot.cx + 0.58, wallZFront - 0.13, wallZFront + 0.13, true, floorIdx);

      let ledMat: THREE.MeshStandardMaterial | undefined;
      if (slot.lock?.lockType === 'keypad') {
        const kp = createKeypadBox(palette);
        kp.group.position.set(
          slot.cx + (slot.side === 'south' ? -0.82 : 0.82),
          1.38,
          wallZFront + (slot.side === 'south' ? -0.13 : 0.13),
        );
        if (slot.side === 'south') kp.group.rotation.y = Math.PI;
        fGroup.add(kp.group);
        ledMat = kp.ledMat;
        doorInteractables.push({ id: doorId, mesh: kp.group, floorIdx, maxDist: 2.4 });
      }

      // Culled Room Interior Group (hidden automatically when door is closed & player is outside!)
      const interiorGroup = new THREE.Group();
      fGroup.add(interiorGroup);

      const rFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(slot.width - 0.08, roomDepth - 0.08),
        slot.archetype === 'bathroom' ? bathFloorMat : sharedFloorMat,
      );
      rFloor.rotation.x = -Math.PI / 2;
      rFloor.position.set(slot.cx, 0.005, centerZ);
      rFloor.receiveShadow = true;
      interiorGroup.add(rFloor);

      const rCeil = new THREE.Mesh(
        new THREE.PlaneGeometry(slot.width - 0.08, roomDepth - 0.08),
        sharedCeilMat,
      );
      rCeil.rotation.x = Math.PI / 2;
      rCeil.position.set(slot.cx, corrH, centerZ);
      interiorGroup.add(rCeil);

      // Room Back & Side Walls
      const backWall = createWallMesh(slot.width, corrH, 2.2);
      backWall.position.set(slot.cx, corrH * 0.5, backZ);
      interiorGroup.add(backWall);
      collisions.addBox(`rb_${roomNum}`, minX, maxX, backZ - 0.13, backZ + 0.13, true, floorIdx);

      const sideL = createWallMesh(roomDepth, corrH, 2.0);
      sideL.rotation.y = Math.PI / 2;
      sideL.position.set(minX, corrH * 0.5, centerZ);
      interiorGroup.add(sideL);
      collisions.addBox(`rl_${roomNum}`, minX - 0.13, minX + 0.13, minZ, maxZ, true, floorIdx);

      const sideR = createWallMesh(roomDepth, corrH, 2.0);
      sideR.rotation.y = Math.PI / 2;
      sideR.position.set(maxX, corrH * 0.5, centerZ);
      interiorGroup.add(sideR);
      collisions.addBox(`rr_${roomNum}`, maxX - 0.13, maxX + 0.13, minZ, maxZ, true, floorIdx);

      // Dead ceiling fixture silhouette inside room
      const roomFix = createFluorescentFixture(palette, false);
      roomFix.group.position.set(slot.cx, corrH, centerZ);
      interiorGroup.add(roomFix.group);

      // Room orientation helper: inner furniture group sits centered near back wall facing doorway!
      const furnRoot = new THREE.Group();
      furnRoot.position.set(slot.cx, 0, backZ - dirZ * 1.4);
      furnRoot.rotation.y = slot.side === 'north' ? 0 : Math.PI;
      interiorGroup.add(furnRoot);

      // Populate Archetype Furniture + Openable Containers + Item Spawn Points
      const pushContainer = (
        cid: string,
        kind: 'door' | 'drawer',
        openValue: number,
        target: THREE.Object3D,
        hitMesh: THREE.Object3D,
        labelAr: string,
        labelEn: string,
        baseZ?: number,
      ) => {
        containers.push({
          id: cid,
          floorIdx,
          kind,
          open: false,
          current: 0,
          openValue,
          baseZ,
          target,
          labelAr,
          labelEn,
        });
        containerInteractables.push({ id: cid, mesh: hitMesh, floorIdx, maxDist: 2.5 });
      };

      // Mount eerie blood-painted wall numeral clue if assigned to this room!
      const muralSpec = wallMurals[roomNum];
      if (muralSpec) {
        const mTex = createWallBloodMuralTexture(muralSpec[0], muralSpec[1], muralSpec[2]);
        extraTextures.push(mTex);
        const mural = new THREE.Mesh(
          new THREE.PlaneGeometry(1.45, 1.45),
          new THREE.MeshBasicMaterial({
            map: mTex,
            transparent: true,
            depthWrite: false,
          }),
        );
        mural.position.set(slot.cx + (slot.side === 'north' ? 0.9 : -0.9), 1.68, backZ - dirZ * 0.12);
        if (slot.side === 'south') mural.rotation.y = Math.PI;
        interiorGroup.add(mural);
        // Subtle blood smear on floor right below the wall numeral
        const smear = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.05), bloodDecalMat);
        smear.rotation.x = -Math.PI / 2;
        smear.rotation.z = (floorNum + slot.cx) * 0.35;
        smear.position.set(slot.cx, 0.012, backZ - dirZ * 1.1);
        interiorGroup.add(smear);
      }

      const addFaucetEffect = (fId: string, localX: number, localY: number, localZ: number, parentObj: THREE.Object3D) => {
        const fx = createRunningWaterEffect();
        fx.group.position.set(localX, localY, localZ);
        parentObj.add(fx.group);
        const hitMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.65, 0.65),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        hitMesh.position.set(0, 0.02, 0.05);
        fx.group.add(hitMesh);
        // Compute world position inside floor coordinate frame
        const sgnX = slot.side === 'north' ? 1 : -1;
        const wx = slot.cx + sgnX * localX;
        const wz = backZ - dirZ * 1.4 + (slot.side === 'north' ? 1 : -1) * localZ;
        faucets.push({
          id: fId,
          floorIdx,
          running: true,
          worldPos: new THREE.Vector3(wx, floorY + localY, wz),
          streamMesh: fx.streamMesh,
          puddleMesh: fx.puddleMesh,
          hitMesh,
        });
      };

      const maybePlaceSpecialItem = (
        parent: THREE.Object3D,
        localPos: THREE.Vector3,
        containerId?: string,
        underBed = false,
      ) => {
        void underBed;
        // Authoritative Progression Item Map (strictly solvable, zero missing keys!)
        const placements: Record<string, { kind: ItemKind; uid: string; noteId?: string }> = {
          '406': { kind: 'key_wing_4w', uid: 'key_wing_4w' },
          '408': { kind: 'key_stair_4', uid: 'key_stair_4' },
          '410': { kind: 'hammer', uid: 'hammer' },
          '305': { kind: 'screwdriver', uid: 'screwdriver' },
          '306': { kind: 'code_note', uid: 'note_302', noteId: 'note_302' },
          '302': { kind: 'meat', uid: 'meat_302' },
          '308': { kind: 'nurse_key', uid: 'nurse_key' },
          '311': { kind: 'crowbar', uid: 'crowbar' },
          '309': { kind: 'key_stair_3', uid: 'key_stair_3' },
          '201': { kind: 'code_note', uid: 'note_205', noteId: 'note_205' },
          '205': { kind: 'car_key', uid: 'car_key' },
          '210': { kind: 'key_stair_2', uid: 'key_stair_2' },
          '103': { kind: 'code_note', uid: 'note_108', noteId: 'note_108' },
          '108': { kind: 'key_exit', uid: 'key_exit' },
        };
        const spec = placements[roomNum];
        if (spec && !itemSpecs.some((s) => s.uid === spec.uid)) {
          itemSpecs.push({
            uid: spec.uid,
            kind: spec.kind,
            floorIdx,
            parent,
            localPos: localPos.clone(),
            containerId,
            noteId: spec.noteId,
          });
          return true;
        }
        return false;
      };

      const batteryRooms = new Set([
        '401', '402', '403', '405', '406', '407', '408', '409', '410', '411', '412',
        '301', '302', '304', '305', '307', '309', '310', '311',
        '201', '202', '204', '205', '207', '208', '210', '212',
        '101', '103', '104', '106', '107', '109', '110', '112',
      ]);

      const sgn = slot.side === 'north' ? 1 : -1;

      if (slot.archetype === 'operating') {
        const orSet = createOperatingRoomFurnishing(palette);
        furnRoot.add(orSet.group);
        const cid = `ortray_${roomNum}`;
        pushContainer(cid, 'drawer', 0.34, orSet.trayDrawerPivot, orSet.trayDrawerHit, 'درج عربة العمليات', 'Surgical Cart Drawer', -0.31);
        const placedSpecial = maybePlaceSpecialItem(orSet.trayDrawerPivot, orSet.itemMountLocal, cid);
        if (!placedSpecial && batteryRooms.has(roomNum)) {
          itemSpecs.push({
            uid: `bat_${roomNum}`,
            kind: 'battery',
            floorIdx,
            parent: orSet.trayDrawerPivot,
            localPos: orSet.itemMountLocal.clone(),
            containerId: cid,
          });
        }
        // Under-Operating-Table hiding spot!
        hideSpotDefs.push({
          id: `hide_optable_${roomNum}`,
          floorIdx,
          kind: 'bed',
          x: slot.cx - sgn * 0.4,
          z: backZ - dirZ * 1.4 + sgn * 0.15,
          exitX: slot.cx + sgn * 0.8,
          exitZ: backZ - dirZ * 2.5,
          lookYaw: slot.side === 'north' ? Math.PI : 0,
          mesh: orSet.tableMesh,
        });
        // Add Varied Double-Basin Surgical Scrub Sink in Operating Rooms
        const orSink = createVariedSink(palette, 'large');
        orSink.position.set(-1.75, 0, -0.82);
        furnRoot.add(orSink);
        if (runningFaucetRooms.has(roomNum)) {
          addFaucetEffect(`faucet_${roomNum}`, -1.45, 1.02, -0.78, furnRoot);
        }
        // Mount Operating Room Safe (`safe_or`) in Room 105 (unlocked with nurse_key -> note_stair_b1!)
        if (roomNum === '105') {
          const safeObj = createIronSafe(palette);
          safeObj.group.position.set(-1.95, 0, 0.45);
          safeObj.group.rotation.y = Math.PI / 2;
          furnRoot.add(safeObj.group);
          extraSafes.push({
            id: 'safe_or',
            kind: 'safe',
            floorIdx,
            open: false,
            current: 0,
            openValue: -1.8,
            pivot: safeObj.doorPivot,
            hitMesh: safeObj.hitMesh,
            requiredItem: 'nurse_key',
            labelAr: 'خزنة غرفة العمليات (مفتاح مكتب الممرضات)',
            labelEn: 'OR Safe (Nurse Desk Key)',
          });
          itemSpecs.push({
            uid: 'note_stair_b1',
            kind: 'code_note',
            floorIdx,
            parent: safeObj.group,
            localPos: safeObj.itemLocal.clone(),
            containerId: 'safe_or',
            noteId: 'note_stair_b1',
          });
        }
      } else if (slot.archetype === 'emergency') {
        const erSet = createEmergencyBayFurnishing(palette);
        furnRoot.add(erSet.group);
        const cid = `ercart_${roomNum}`;
        pushContainer(cid, 'drawer', 0.34, erSet.crashDrawerGroup, erSet.crashDrawerHit, 'درج عربة الإنعاش', 'Crash Cart Drawer', -0.25);
        const placedSpecial = maybePlaceSpecialItem(erSet.crashDrawerGroup, erSet.itemMountLocal, cid);
        if (!placedSpecial && batteryRooms.has(roomNum)) {
          itemSpecs.push({
            uid: `bat_${roomNum}`,
            kind: 'battery',
            floorIdx,
            parent: erSet.crashDrawerGroup,
            localPos: erSet.itemMountLocal.clone(),
            containerId: cid,
          });
        }
      } else if (slot.archetype === 'nurse') {
        const nsSet = createNurseStationFurnishing(palette);
        furnRoot.add(nsSet.group);
        let placed = false;
        nsSet.drawers.forEach((dr, di) => {
          const cid = `nursedr_${roomNum}_${di}`;
          pushContainer(cid, 'drawer', 0.34, dr.group, dr.hit, `درج الممرضات ${di + 1}`, `Nurse Drawer ${di + 1}`, -0.02);
          if (di === 1 && !placed) {
            placed = maybePlaceSpecialItem(dr.group, dr.mount, cid);
          }
          if (di === 2 && !placed && batteryRooms.has(roomNum)) {
            itemSpecs.push({
              uid: `bat_${roomNum}`,
              kind: 'battery',
              floorIdx,
              parent: dr.group,
              localPos: dr.mount.clone(),
              containerId: cid,
            });
          }
        });
      } else if (slot.archetype === 'patient') {
        const bed = createHospitalBed(palette);
        bed.position.set(-1.35, 0, 0.25);
        furnRoot.add(bed);
        const iv = createIVStand(palette);
        iv.position.set(-0.45, 0, -0.35);
        furnRoot.add(iv);
        const ns = createOpenableNightstand(palette);
        ns.group.position.set(-0.25, 0, -0.82);
        furnRoot.add(ns.group);
        const cid = `ns_${roomNum}`;
        pushContainer(cid, 'drawer', 0.34, ns.drawerGroup, ns.drawerHit, 'درج الكومودينو', 'Nightstand Drawer', 0);

        const placedSpecial = maybePlaceSpecialItem(ns.drawerGroup, ns.itemMountLocal, cid);
        if (!placedSpecial && batteryRooms.has(roomNum)) {
          const underBedLocal = new THREE.Vector3(-1.35, 0.02, 0.35);
          itemSpecs.push({
            uid: `bat_${roomNum}`,
            kind: 'battery',
            floorIdx,
            parent: furnRoot,
            localPos: underBedLocal,
          });
        }
        // Varied patient room furniture: alternate 3-drawer small table & 6-drawer large table + small sink
        const rIdx = parseInt(roomNum, 10) || 0;
        if (rIdx % 2 === 0) {
          const smallTbl = createSmallDrawerTable(palette);
          smallTbl.group.position.set(1.38, 0, -0.78);
          furnRoot.add(smallTbl.group);
          smallTbl.drawers.forEach((dr, di) => {
            pushContainer(`pt3dr_${roomNum}_${di}`, 'drawer', 0.3, dr.group, dr.hit, `درج طاولة ${di + 1}`, `Table Drawer ${di + 1}`, dr.baseZ);
          });
          const pSink = createVariedSink(palette, 'small');
          pSink.position.set(0.62, 0, -0.88);
          furnRoot.add(pSink);
        } else {
          const largeTbl = createLargeDrawerTable(palette);
          largeTbl.group.position.set(1.22, 0, -0.76);
          furnRoot.add(largeTbl.group);
          largeTbl.drawers.forEach((dr, di) => {
            pushContainer(`pt6dr_${roomNum}_${di}`, 'drawer', 0.32, dr.group, dr.hit, `درج مكتب ${di + 1}`, `Cabinet Drawer ${di + 1}`, dr.baseZ);
          });
        }
        hideSpotDefs.push({
          id: `hide_bed_${roomNum}`,
          floorIdx,
          kind: 'bed',
          x: slot.cx - sgn * 1.35,
          z: backZ - dirZ * 1.4 + sgn * 0.25,
          exitX: slot.cx - sgn * 0.4,
          exitZ: backZ - dirZ * 2.5,
          lookYaw: slot.side === 'north' ? Math.PI : 0,
          mesh: bed,
        });
      } else if (slot.archetype === 'bathroom') {
        const bath = createBathroomFurnishing(palette);
        furnRoot.add(bath.group);
        const cid = `med_${roomNum}`;
        pushContainer(cid, 'door', -1.8, bath.medDoorPivot, bath.medDoorHit, 'خزانة الحمام', 'Medicine Cabinet');
        const placedSpecial = maybePlaceSpecialItem(bath.group, bath.medItemLocal, cid);
        if (!placedSpecial && batteryRooms.has(roomNum)) {
          itemSpecs.push({
            uid: `bat_${roomNum}`,
            kind: 'battery',
            floorIdx,
            parent: bath.group,
            localPos: bath.medItemLocal.clone(),
            containerId: cid,
          });
        }
        if (runningFaucetRooms.has(roomNum)) {
          addFaucetEffect(`faucet_${roomNum}`, -1.1, 0.96, -0.96, bath.group);
        }
        // Bathroom stall corner hiding spot
        hideSpotDefs.push({
          id: `hide_stall_${roomNum}`,
          floorIdx,
          kind: 'cabinet',
          x: slot.cx + sgn * 1.1,
          z: backZ - dirZ * 0.72,
          exitX: slot.cx + sgn * 0.2,
          exitZ: backZ - dirZ * 1.6,
          lookYaw: slot.side === 'north' ? Math.PI : 0,
          mesh: bath.group,
        });
      } else if (slot.archetype === 'office') {
        const desk = createOfficeDesk(palette);
        desk.group.position.set(-0.7, 0, -0.15);
        furnRoot.add(desk.group);
        const chair = createHospitalChair(palette);
        chair.position.set(-0.65, 0, 0.72);
        chair.rotation.y = Math.PI + 0.25;
        furnRoot.add(chair);
        const cab = createOpenableWardCabinet(palette);
        cab.group.position.set(1.55, 0, -0.65);
        furnRoot.add(cab.group);

        const cidDesk = `desk_${roomNum}`;
        pushContainer(cidDesk, 'drawer', 0.34, desk.drawerGroup, desk.drawerHit, 'درج المكتب', 'Desk Drawer', 0.06);
        const cidCab = `cabL_${roomNum}`;
        pushContainer(cidCab, 'door', -1.8, cab.leftDoorPivot, cab.leftDoorHit, 'خزانة الملفات', 'Filing Cabinet');

        const placedSpecial = maybePlaceSpecialItem(desk.drawerGroup, desk.itemMountLocal, cidDesk);
        if (!placedSpecial && batteryRooms.has(roomNum)) {
          itemSpecs.push({
            uid: `bat_${roomNum}`,
            kind: 'battery',
            floorIdx,
            parent: cab.group,
            localPos: cab.shelfMidWorldLocal.clone(),
            containerId: cidCab,
          });
        }
        // Add extra varied multi-compartment locker cabinet (2 or 4 compartments) in office rooms
        const officeSlots: 2 | 4 = (parseInt(roomNum, 10) || 0) % 2 === 0 ? 4 : 2;
        const offLocker = createMultiLockerCabinet(palette, officeSlots);
        offLocker.group.position.set(0.58, 0, -0.82);
        furnRoot.add(offLocker.group);
        offLocker.doors.forEach((dEntry, di) => {
          pushContainer(`offlk_${roomNum}_${di}`, 'door', dEntry.openDir, dEntry.pivot, dEntry.hit, `خزانة ${di + 1}`, `Locker ${di + 1}`);
        });

        hideSpotDefs.push({
          id: `hide_cab_${roomNum}`,
          floorIdx,
          kind: 'cabinet',
          x: slot.cx + sgn * 1.55,
          z: backZ - dirZ * 0.75,
          exitX: slot.cx + sgn * 1.55,
          exitZ: backZ - dirZ * 1.6,
          lookYaw: slot.side === 'north' ? Math.PI : 0,
          mesh: cab.group,
          requireOpenContainerId: cidCab,
        });
      } else {
        // Pharmacy / Archive Storage room with InstancedMesh crates (single draw call!)
        const rack = createArchiveShelfInstanced(palette);
        rack.position.set(-1.35, 0, -0.58);
        furnRoot.add(rack);
        // Replace secondary rack with 6-compartment steel supply locker in storage rooms
        const stLocker = createMultiLockerCabinet(palette, 6);
        stLocker.group.position.set(0.08, 0, -0.82);
        furnRoot.add(stLocker.group);
        stLocker.doors.forEach((dEntry, di) => {
          pushContainer(`stlk_${roomNum}_${di}`, 'door', dEntry.openDir, dEntry.pivot, dEntry.hit, `دولاب ${di + 1}`, `Locker ${di + 1}`);
        });
        const cab = createOpenableWardCabinet(palette);
        cab.group.position.set(1.55, 0, -0.65);
        furnRoot.add(cab.group);
        const cidCab = `stcab_${roomNum}`;
        pushContainer(cidCab, 'door', -1.8, cab.leftDoorPivot, cab.leftDoorHit, 'خزانة المخزن', 'Storage Locker');
        pushContainer(`stcabR_${roomNum}`, 'door', 1.8, cab.rightDoorPivot, cab.rightDoorHit, 'خزانة المخزن', 'Storage Locker');

        const placedSpecial = maybePlaceSpecialItem(cab.group, cab.shelfMidWorldLocal, cidCab);
        if (!placedSpecial && batteryRooms.has(roomNum)) {
          itemSpecs.push({
            uid: `bat_${roomNum}`,
            kind: 'battery',
            floorIdx,
            parent: cab.group,
            localPos: cab.shelfLowWorldLocal.clone(),
            containerId: cidCab,
          });
        }
        hideSpotDefs.push({
          id: `hide_cab_${roomNum}`,
          floorIdx,
          kind: 'cabinet',
          x: slot.cx + sgn * 1.55,
          z: backZ - dirZ * 0.75,
          exitX: slot.cx + sgn * 1.55,
          exitZ: backZ - dirZ * 1.6,
          lookYaw: slot.side === 'north' ? Math.PI : 0,
          mesh: cab.group,
          requireOpenContainerId: cidCab,
        });
      }

      const roomRec: RoomRecord = {
        roomNumber: roomNum,
        floorIdx,
        wing: slot.wing,
        archetype: slot.archetype,
        centerX: slot.cx,
        centerZ,
        minX,
        maxX,
        minZ,
        maxZ,
        interiorGroup,
        doorId,
        visited: false,
      };
      rooms.push(roomRec);

      doors.push({
        id: doorId,
        floorIdx,
        pivot: doorObj.hingePivot,
        unlocked: !slot.lock,
        open: false,
        angle: 0,
        openDir: slot.side === 'north' ? 1.56 : -1.56,
        colliderId: colId,
        lockType: slot.lock?.lockType ?? 'free',
        requiredItem: slot.lock?.requiredItem,
        requiredCode: slot.lock?.requiredCode,
        holdDuration: slot.lock?.holdDuration,
        keypadTitleAr: slot.lock?.keypadTitleAr,
        keypadTitleEn: slot.lock?.keypadTitleEn,
        labelNameAr: `باب ${roomNum}`,
        labelNameEn: `Door ${roomNum}`,
        ledMat,
        roomRecord: roomRec,
      });
      doorInteractables.push({ id: doorId, mesh: doorObj.interactMesh, floorIdx, maxDist: 2.6 });
    }

    // 6. Corridor Ceiling Fluorescent Fixtures (1 flickering hero light + 1 dim emergency green per floor!)
    const fixtureXs = [-18.5, -10.0, 0.8, 10.5];
    fixtureXs.forEach((fx, idx) => {
      const alive = idx === 2 || (idx === 3 && floorNum !== 4) || (idx === 1 && floorNum === 2);
      const fix = createFluorescentFixture(palette, alive);
      fix.group.position.set(fx, corrH, CORR_Z_CENTER);
      fGroup.add(fix.group);

      if (idx === 2) {
        const l = new THREE.PointLight(floorNum === 3 ? 0xc2d4b0 : 0x9ec2b4, 0.62, 10.5, 1.85);
        l.position.set(fx, corrH - 0.32, CORR_Z_CENTER);
        fGroup.add(l);
        flickerLights.push({ light: l, tubeMat: fix.tubeMat, base: 0.62 });
      } else if (alive) {
        const l = new THREE.PointLight(floorNum === 2 ? 0xc22e28 : 0x3ec488, 0.48, 8.5, 1.9);
        l.position.set(fx, corrH - 0.32, CORR_Z_CENTER);
        fGroup.add(l);
      }
    });

    // Corridor Abandoned Wheelchair & Gurney Props per Floor (kept clear of wing dividers & doorways)
    const wcXs = [-9.8, -15.6, -9.8, -15.6];
    const wcX = wcXs[floorIdx] ?? -9.8;
    const wc = createWheelchair(palette);
    wc.position.set(wcX, 0, 6.45);
    wc.rotation.y = 0.6 + floorIdx * 0.4;
    fGroup.add(wc);
    collisions.addCenterSize(`wc_${floorIdx}`, wcX, 6.45, 0.82, 0.82, true, floorIdx);

    const gurneyXs = [9.8, 9.8, 9.8, 9.8];
    const gurneyX = gurneyXs[floorIdx] ?? 9.8;
    const gurney = createGurney(palette);
    gurney.position.set(gurneyX, 0, 6.82);
    gurney.rotation.y = -0.06 + floorIdx * 0.04;
    fGroup.add(gurney);
    const gurneyColId = `gurney_${floorIdx}`;
    collisions.addCenterSize(gurneyColId, gurneyX, 6.82, 1.95, 0.82, true, floorIdx);

    // Draped corpse silhouette on each corridor gurney (interactive: toss off / ride / push!)
    const corpseMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 1.15, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c6460, roughness: 0.94 }),
    );
    corpseMesh.rotation.z = Math.PI / 2;
    corpseMesh.scale.set(1.0, 1.0, 0.72);
    corpseMesh.position.set(0, 0.96, 0);
    gurney.add(corpseMesh);

    const gurneyHit = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.25, 1.05),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    gurneyHit.position.y = 0.65;
    gurney.add(gurneyHit);

    gurneys.push({
      id: `gurney_${floorIdx}`,
      floorIdx,
      group: gurney,
      corpseMesh,
      hitMesh: gurneyHit,
      colliderId: gurneyColId,
      x: gurneyX,
      z: 6.82,
      rotY: gurney.rotation.y,
      corpseThrown: false,
      riderId: null,
    });

    // === 3 Blood Bags per Floor (12 total, respawn every 10 min during Gorilla/Zombie fight) ===
    const bloodCoords: [number, number][] = [
      [13.4, 4.78],
      [-0.8, 6.96],
      [-14.2, 4.86],
    ];
    bloodCoords.forEach(([bx, bz], bi) => {
      const uid = `blood_bag_f${floorNum}_${bi + 1}`;
      bloodBagSpawns.push({ uid, floorIdx, worldX: bx, worldZ: bz });
      itemSpecs.push({
        uid,
        kind: 'blood_bag',
        floorIdx,
        parent: fGroup,
        localPos: new THREE.Vector3(bx, 0.02, bz),
      });
    });

    // === 8 Unique Recall Device Pieces (1 per wing across Floors 4–1 East & West) ===
    const recallWingSpecs: { wing: 'east' | 'west'; x: number; z: number }[] = [
      { wing: 'east', x: 5.4, z: 4.62 },
      { wing: 'west', x: -8.2, z: 6.95 },
    ];
    recallWingSpecs.forEach((rw, wi) => {
      const partIdx = floorIdx * 2 + wi + 1; // 1..8
      itemSpecs.push({
        uid: `recall_part_${partIdx}`,
        kind: 'recall_part',
        floorIdx,
        parent: fGroup,
        localPos: new THREE.Vector3(rw.x, 0.02, rw.z),
      });
    });

    // === 5 Shared Safe Boxes across the hospital (1 on F4, 2 on F3, 1 on F2, 1 on F1) ===
    const safeSpots: [number, number][] =
      floorNum === 4
        ? [[15.1, 4.55]]
        : floorNum === 3
          ? [[15.1, 4.55], [-21.4, 6.92]]
          : floorNum === 2
            ? [[-21.4, 6.92]]
            : [[15.1, 4.55]];
    safeSpots.forEach(([sx, sz], si) => {
      const sObj = createSharedSafeBox(palette);
      sObj.group.position.set(sx, 0, sz);
      if (sz > CORR_Z_CENTER) sObj.group.rotation.y = Math.PI;
      fGroup.add(sObj.group);
      collisions.addCenterSize(`ssafe_${floorNum}_${si}`, sx, sz, 0.72, 0.54, true, floorIdx);
      sharedSafes.push({
        id: `shared_safe_f${floorNum}_${si + 1}`,
        floorIdx,
        group: sObj.group,
        hitMesh: sObj.hit,
        ledMat: sObj.ledMat,
      });
    });

    // === Hospital Intercom PA Microphone on Floor 4 East Reception/Nurse Desk ===
    if (floorNum === 4) {
      const icPed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.42), palette.wood);
      icPed.position.set(-1.95, 0.46, 4.52);
      fGroup.add(icPed);
      collisions.addCenterSize('ic_ped_f4', -1.95, 4.52, 0.72, 0.48, true, floorIdx);

      const ic = createIntercomMicUnit(palette);
      ic.group.position.set(-1.95, 0.92, 4.52);
      fGroup.add(ic.group);
      intercomMics.push({
        id: 'intercom_f4',
        floorIdx,
        group: ic.group,
        hitMesh: ic.hit,
        ledMat: ic.ledMat,
      });
    }

    // Phase 5: Corridor Twin Steel Locker Banks (openable instant tap + hideable; most intentionally empty!)
    const lockerPlacements: [number, number][] = [
      [3.35, 4.44],
      [-16.45, 7.12],
    ];
    lockerPlacements.forEach(([lx, lz], bi) => {
      const bank = createCorridorLockerBank(palette);
      bank.group.position.set(lx, 0, lz);
      if (lz > CORR_Z_CENTER) bank.group.rotation.y = Math.PI;
      fGroup.add(bank.group);
      collisions.addCenterSize(`corrlock_${floorIdx}_${bi}`, lx, lz, 1.24, 0.52, true, floorIdx);
      bank.doorPivots.forEach((pv, li) => {
        const cid = `cl_${floorIdx}_${bi}_${li}`;
        containers.push({
          id: cid,
          floorIdx,
          kind: 'door',
          open: false,
          current: 0,
          openValue: -1.78,
          target: pv,
          labelAr: 'خزانة الممر المعدنية',
          labelEn: 'Corridor Locker',
        });
        containerInteractables.push({ id: cid, mesh: bank.doorHits[li], floorIdx, maxDist: 2.4 });
        // Doubled spare battery spawns across corridor lockers
        if (li === floorIdx % 2) {
          itemSpecs.push({
            uid: `bat_cl_${floorIdx}_${bi}`,
            kind: 'battery',
            floorIdx,
            parent: bank.group,
            localPos: bank.itemMounts[li].clone(),
            containerId: cid,
          });
        }
      });
      hideSpotDefs.push({
        id: `hide_cl_${floorIdx}_${bi}`,
        floorIdx,
        kind: 'cabinet',
        x: lx,
        z: lz + (lz > CORR_Z_CENTER ? -0.15 : 0.15),
        exitX: lx,
        exitZ: lz + (lz > CORR_Z_CENTER ? -0.95 : 0.95),
        lookYaw: lz > CORR_Z_CENTER ? 0 : Math.PI,
        mesh: bank.group,
        requireOpenContainerId: `cl_${floorIdx}_${bi}_0`,
      });
    });

    // Phase 5: Blood Trail Decals along corridors leading subtly toward clue rooms!
    const trailPositions: [number, number, number][] = [
      [-5.2, 5.2, 0.25],
      [-7.4, 4.9, -0.4],
      [-11.8, 5.1, 0.6],
      [2.6, 5.9, -0.2],
      [12.4, 6.2, 0.3],
    ];
    trailPositions.forEach(([tx, tz, rot]) => {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.72), bloodDecalMat);
      decal.rotation.x = -Math.PI / 2;
      decal.rotation.z = rot + floorIdx * 0.4;
      decal.position.set(tx, 0.014, tz);
      fGroup.add(decal);
    });
  }

  // Forward-Only Key Validation Guarantee:
  // No room (other than start Room 404, whose key intentionally lies on its main table)
  // may ever contain the exact key required to unlock that room's own door.
  for (const door of doors) {
    if (door.lockType !== 'key' || !door.requiredItem || !door.roomRecord) continue;
    const rNum = door.roomRecord.roomNumber;
    if (rNum === '404') continue;
    const conflictIdx = itemSpecs.findIndex(
      (it) => it.kind === door.requiredItem && it.containerId?.endsWith(`_${rNum}`),
    );
    if (conflictIdx >= 0) {
      // Relocate the door lock to an earlier/alternate progression key so forward-only invariant always holds
      door.requiredItem = door.floorIdx === 0 ? 'key_404' : 'key_wing_4w';
    }
  }

  return {
    floorGroups,
    rooms,
    doors,
    containers,
    itemSpecs,
    flickerLights,
    doorInteractables,
    containerInteractables,
    hideSpotDefs,
    faucets,
    extraSafes,
    extraTextures,
    gurneys,
    sharedSafes,
    intercomMics,
    bloodBagSpawns,
  };
}

/**
 * Continuous elevation helper spanning ALL 5 stacked floors (Floor 4 at y=0 down to Basement B1 at y=-16)
 * plus the Exterior Courtyard (floorIdx=5 at y=-12 outside Floor 1's West End door!).
 */
export function evaluateFloorAndStairHeight(
  x: number,
  z: number,
  prevFootY: number,
): { footY: number; floorIdx: number } {
  // Exterior Courtyard (west of Floor 1's main_exit_door at x=-23.1)
  if (x < -23.1 && prevFootY <= -10.5 && prevFootY >= -13.5) {
    return { footY: -12.0, floorIdx: 5 };
  }

  // Rooftop Deck & Upper Return Bridge (floorIdx = 6, y = +4.0)
  if (x <= 16.55 && prevFootY >= 2.2) {
    return { footY: 4.0, floorIdx: 6 };
  }
  // Rooftop Ascending Staircase & Landing above Floor 4 (south flight rises 0 -> 4.0 eastbound)
  if (x > 16.55 && prevFootY >= -0.35) {
    if (x >= 23.95 && prevFootY >= 2.0) {
      return { footY: 4.0, floorIdx: 6 };
    }
    if (z >= 5.8 && x >= 18.45 && (prevFootY >= 0.08 || x > 20.0 || (prevFootY >= -0.35 && x > 18.55))) {
      const t = THREE.MathUtils.clamp((x - 18.45) / 5.55, 0, 1);
      const y = t * 4.0;
      return { footY: y, floorIdx: y >= 2.4 ? 6 : 0 };
    }
    if (z < 5.8 && prevFootY >= 2.2) {
      return { footY: 4.0, floorIdx: 6 };
    }
  }

  // Outside stairwell (main corridors & rooms): snap cleanly to nearest floor (0..4)
  if (x <= 18.45) {
    const idx = THREE.MathUtils.clamp(Math.round(-prevFootY / FLOOR_HEIGHT), 0, 4);
    return { footY: -idx * FLOOR_HEIGHT, floorIdx: idx };
  }

  // Mid-landing (east side x >= 21.65): bays 0..3 -> mid-landings at -2, -6, -10, -14
  if (x >= 21.65) {
    const midBay = THREE.MathUtils.clamp(Math.round((-prevFootY - 2.0) / FLOOR_HEIGHT), 0, 3);
    const midY = -midBay * FLOOR_HEIGHT - 2.0;
    return { footY: midY, floorIdx: midBay };
  }

  // Determine active stairwell bay (0: F4<->F3, 1: F3<->F2, 2: F2<->F1, 3: F1<->B1) continuously
  let bayIdx = 0;
  if (Math.abs(prevFootY + 4.0) < 0.35) {
    bayIdx = z < 5.8 ? 1 : 0;
  } else if (Math.abs(prevFootY + 8.0) < 0.35) {
    bayIdx = z < 5.8 ? 2 : 1;
  } else if (Math.abs(prevFootY + 12.0) < 0.35) {
    bayIdx = z < 5.8 ? 3 : 2;
  } else {
    bayIdx = THREE.MathUtils.clamp(Math.floor(-prevFootY / FLOOR_HEIGHT), 0, 3);
  }

  const topY = -bayIdx * FLOOR_HEIGHT;
  const midY = topY - 2.0;
  const botY = topY - 4.0;

  if (z < 5.8) {
    const t = THREE.MathUtils.clamp((x - 18.45) / 3.2, 0, 1);
    const y = THREE.MathUtils.lerp(topY, midY, t);
    return { footY: y, floorIdx: bayIdx };
  }

  const u = THREE.MathUtils.clamp((21.65 - x) / 3.2, 0, 1);
  const y = THREE.MathUtils.lerp(midY, botY, u);
  const activeIdx = y < topY - 2.3 ? Math.min(4, bayIdx + 1) : bayIdx;
  return { footY: y, floorIdx: activeIdx };
}
