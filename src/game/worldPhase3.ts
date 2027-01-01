import * as THREE from 'three';
import { CollisionWorld } from './physics';
import { createHospitalDoor, createOpenableNightstand, MaterialPalette } from './props';
import { createStorageRack } from './propsPhase2';
import {
  createBearTrap,
  createCourtyardTree,
  createDetailedCar,
  createFortifiedEscapeGate,
  createGeneratorUnit,
  createGuardDogModel,
  createIronSafe,
  createOwlModel,
  createServicePanel,
  createSnakeModel,
} from './propsPhase3';
import { ProceduralTextureSet } from './textures';
import { ContainerRecord, DoorRecord, SpawnedItemSpec } from './hospitalBuilder';

export const BASEMENT_FLOOR_IDX = 4;
export const BASEMENT_Y = -16.0;
export const COURTYARD_FLOOR_IDX = 5;
export const COURTYARD_Y = -12.0;

export interface CarPartRecord {
  id: string;
  carId: string;
  part: 'trunk' | 'hood' | 'glass';
  floorIdx: number;
  unlocked: boolean;
  open: boolean;
  broken: boolean;
  current: number;
  openValue: number;
  pivot?: THREE.Group;
  glassMesh?: THREE.Mesh;
  hitMesh: THREE.Mesh;
  requiredItem?: 'car_key' | 'crowbar' | 'hammer';
  worldPos: THREE.Vector3;
}

export interface ServicePanelRecord {
  id: string;
  kind: 'elec' | 'vent' | 'safe';
  floorIdx: number;
  open: boolean;
  current: number;
  openValue: number;
  pivot: THREE.Group;
  hitMesh: THREE.Mesh;
  requiredItem: 'screwdriver' | 'safe_key' | 'nurse_key';
  labelAr: string;
  labelEn: string;
}

export interface BearTrapRecord {
  id: string;
  floorIdx: number;
  x: number;
  z: number;
  armed: boolean;
  sprung: boolean;
  group: THREE.Group;
  jawL: THREE.Group;
  jawR: THREE.Group;
  hitMesh: THREE.Mesh;
}

export interface SnakeRecord {
  id: string;
  floorIdx: number;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  repelTimer: number;
  biteCooldown: number;
  group: THREE.Group;
}

export interface HideSpotRecord {
  id: string;
  floorIdx: number;
  kind: 'cabinet' | 'bed';
  x: number;
  z: number;
  y: number;
  exitX: number;
  exitZ: number;
  lookYaw: number;
  hitMesh: THREE.Mesh;
  labelAr: string;
  labelEn: string;
}

export interface GateState {
  planksRemoved: boolean;
  chainCut: boolean;
  elecDisabled: boolean;
  padlockRemoved: boolean;
  open: boolean;
  angle: number;
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  planksMesh: THREE.Group;
  chainMesh: THREE.Group;
  elecLedMat: THREE.MeshStandardMaterial;
  padlockMesh: THREE.Group;
  interactMesh: THREE.Mesh;
  colliderId: string;
}

export interface GeneratorState {
  hasGear: boolean;
  hasBattery: boolean;
  running: boolean;
  ledMat: THREE.MeshStandardMaterial;
  gearVisual: THREE.Mesh;
  batVisual: THREE.Mesh;
  interactMesh: THREE.Mesh;
  light: THREE.PointLight;
}

export interface Phase3WorldResult {
  basementGroup: THREE.Group;
  courtyardGroup: THREE.Group;
  doors: DoorRecord[];
  doorInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[];
  containers: ContainerRecord[];
  containerInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[];
  itemSpecs: SpawnedItemSpec[];
  cars: CarPartRecord[];
  panels: ServicePanelRecord[];
  traps: BearTrapRecord[];
  snakes: SnakeRecord[];
  hideSpots: HideSpotRecord[];
  gate: GateState;
  generator: GeneratorState;
  guardDog: {
    group: THREE.Group;
    legs: THREE.Mesh[];
    head: THREE.Group;
    homeX: number;
    homeZ: number;
    x: number;
    z: number;
    yaw: number;
    distractTimer: number;
    scaredTimer: number;
    barkCooldown: number;
    biteCooldown: number;
    meatPos: THREE.Vector3 | null;
  };
  owlPos: THREE.Vector3;
  basementFlicker: { light: THREE.PointLight; base: number };
}

export function buildBasementAndCourtyard(
  scene: THREE.Scene,
  collisions: CollisionWorld,
  palette: MaterialPalette,
  textures: ProceduralTextureSet,
): Phase3WorldResult {
  const doors: DoorRecord[] = [];
  const doorInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[] = [];
  const containers: ContainerRecord[] = [];
  const containerInteractables: { id: string; mesh: THREE.Object3D; floorIdx: number; maxDist: number }[] = [];
  const itemSpecs: SpawnedItemSpec[] = [];
  const cars: CarPartRecord[] = [];
  const panels: ServicePanelRecord[] = [];
  const traps: BearTrapRecord[] = [];
  const snakes: SnakeRecord[] = [];
  const hideSpots: HideSpotRecord[] = [];

  // =========================================================================
  // 1. BASEMENT B1: SUBTERRANEAN PARKING GARAGE, STORAGE & GENERATOR ROOM
  // =========================================================================
  const basementGroup = new THREE.Group();
  basementGroup.position.y = BASEMENT_Y;
  scene.add(basementGroup);

  const concreteFloor = new THREE.MeshStandardMaterial({ color: 0x26292a, roughness: 0.94, metalness: 0.08 });
  const concreteWall = new THREE.MeshStandardMaterial({ color: 0x2e3230, roughness: 0.92 });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0x8f7a38, polygonOffset: true, polygonOffsetFactor: -1 });

  // Garage spans x: [-23.4, 16.65], z: [-5.2, 14.8]
  const gW = 40.2;
  const gD = 20.0;
  const gCX = -3.35;
  const gCZ = 4.8;
  const gH = 3.65;

  const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(gW, gD), concreteFloor);
  bFloor.rotation.x = -Math.PI / 2;
  bFloor.position.set(gCX, 0, gCZ);
  bFloor.receiveShadow = true;
  basementGroup.add(bFloor);

  const bCeil = new THREE.Mesh(new THREE.PlaneGeometry(gW, gD), concreteWall);
  bCeil.rotation.x = Math.PI / 2;
  bCeil.position.set(gCX, gH, gCZ);
  basementGroup.add(bCeil);

  // Perimeter basement walls + collisions
  const addBWall = (id: string, x: number, z: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, gH, d), concreteWall);
    m.position.set(x, gH * 0.5, z);
    basementGroup.add(m);
    collisions.addCenterSize(id, x, z, w, d, true, BASEMENT_FLOOR_IDX);
  };
  addBWall('b_wall_w', -23.4, gCZ, 0.35, gD);
  addBWall('b_wall_n', gCX, -5.2, gW, 0.35);
  addBWall('b_wall_s', gCX, 14.8, gW, 0.35);
  // East wall leaving stairwell doorway gap z ∈ [5.1, 6.45]
  addBWall('b_wall_e_n', 16.58, -0.05, 0.35, 10.3);
  addBWall('b_wall_e_s', 16.58, 10.65, 0.35, 8.3);

  // Concrete ceiling cap over stairwell exit at B1 (so player can walk straight out at x=16.55)
  const bStairLand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 4.4), concreteFloor);
  bStairLand.position.set(17.55, -0.12, 5.8);
  basementGroup.add(bStairLand);
  const bStairFill = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.24, 4.4), concreteFloor);
  bStairFill.position.set(20.8, -0.12, 5.8);
  basementGroup.add(bStairFill);
  const bStairWallE = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.0, 4.6), concreteWall);
  bStairWallE.position.set(23.25, 1.5, 5.8);
  basementGroup.add(bStairWallE);
  const bStairWallN = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.0, 0.24), concreteWall);
  bStairWallN.position.set(20.0, 1.5, 3.55);
  basementGroup.add(bStairWallN);
  const bStairWallS = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.0, 0.24), concreteWall);
  bStairWallS.position.set(20.0, 1.5, 8.05);
  basementGroup.add(bStairWallS);
  collisions.addBox(`st_wall_e_${BASEMENT_FLOOR_IDX}`, 23.1, 23.45, 3.5, 8.1, true, BASEMENT_FLOOR_IDX);
  collisions.addBox(`st_wall_n_${BASEMENT_FLOOR_IDX}`, 16.55, 23.4, 3.4, 3.72, true, BASEMENT_FLOOR_IDX);
  collisions.addBox(`st_wall_s_${BASEMENT_FLOOR_IDX}`, 16.55, 23.4, 7.88, 8.2, true, BASEMENT_FLOOR_IDX);
  collisions.addBox(`st_div_${BASEMENT_FLOOR_IDX}`, 18.48, 21.62, 5.68, 5.92, true, BASEMENT_FLOOR_IDX);
  collisions.addBox(`st_block_n_bot_${BASEMENT_FLOOR_IDX}`, 18.35, 18.65, 3.6, 5.75, true, BASEMENT_FLOOR_IDX);

  // Structural garage support pillars + parking bay stripes
  for (const px of [-14.0, -4.0, 6.0]) {
    for (const pz of [2.5, 8.8]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.68, gH, 0.68), concreteWall);
      col.position.set(px, gH * 0.5, pz);
      basementGroup.add(col);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.32, 0.71), stripeMat);
      band.position.set(px, 1.15, pz);
      basementGroup.add(band);
      collisions.addCenterSize(`b_pil_${px}_${pz}`, px, pz, 0.72, 0.72, true, BASEMENT_FLOOR_IDX);
    }
  }
  // Overhead industrial ceiling pipes
  for (const pz of [1.2, 5.8, 10.6]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, gW - 1, 8), palette.darkSteel);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(gCX, gH - 0.25, pz);
    basementGroup.add(pipe);
  }
  // Parking bay paint lines
  for (const bx of [-16.5, -10.5, -4.5, 1.5, 7.5]) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 5.0), stripeMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(bx, 0.012, -1.8);
    basementGroup.add(line);
  }

  // Faint emergency sodium & red lighting in pitch-dark Basement B1
  const l1 = new THREE.PointLight(0xc98242, 0.68, 12.5, 1.9);
  l1.position.set(8.5, 3.1, 5.8);
  basementGroup.add(l1);
  const l2 = new THREE.PointLight(0xb82e26, 0.56, 12.5, 1.9);
  l2.position.set(-7.5, 3.1, 4.5);
  basementGroup.add(l2);
  const l3 = new THREE.PointLight(0x3cb87a, 0.58, 9.5, 1.9);
  l3.position.set(15.2, 2.8, 5.8);
  basementGroup.add(l3);

  // Storage racks along South basement wall
  for (const sx of [-16.5, -11.5, 2.5, 9.5]) {
    const rack = createStorageRack(palette);
    rack.position.set(sx, 0, 13.9);
    basementGroup.add(rack);
    collisions.addCenterSize(`b_rack_${sx}`, sx, 13.9, 1.7, 0.65, true, BASEMENT_FLOOR_IDX);
  }

  // GENERATOR UNIT (far West-South alcove: x=-19.5, z=11.0)
  const gen = createGeneratorUnit(palette);
  gen.group.position.set(-19.5, 0, 10.6);
  gen.group.rotation.y = Math.PI / 4;
  basementGroup.add(gen.group);
  collisions.addCenterSize('b_gen_col', -19.5, 10.6, 1.75, 1.25, true, BASEMENT_FLOOR_IDX);
  const genLight = new THREE.PointLight(0xff2a1e, 0.92, 8.0, 1.9);
  genLight.position.set(-19.5, 2.2, 10.6);
  basementGroup.add(genLight);

  // Electrical Panel (on East-North pillar area wall: x=12.0, z=-4.95) -> holds GUARD KEY!
  const elec = createServicePanel('elec', palette);
  elec.group.position.set(12.0, 1.5, -4.96);
  basementGroup.add(elec.group);
  panels.push({
    id: 'panel_elec_b1',
    kind: 'elec',
    floorIdx: BASEMENT_FLOOR_IDX,
    open: false,
    current: 0,
    openValue: -1.85,
    pivot: elec.coverPivot,
    hitMesh: elec.hitMesh,
    requiredItem: 'screwdriver',
    labelAr: 'لوحة الكهرباء (مفك براغي)',
    labelEn: 'Electrical Panel (Screwdriver)',
  });
  itemSpecs.push({
    uid: 'guard_key',
    kind: 'guard_key',
    floorIdx: BASEMENT_FLOOR_IDX,
    parent: elec.group,
    localPos: elec.itemLocal,
    containerId: 'panel_elec_b1',
  });

  // Ventilation Grate (on West wall: x=-23.15, z=5.8) -> hides note_b1 & battery!
  const vent = createServicePanel('vent', palette);
  vent.group.position.set(-23.14, 1.05, 5.8);
  vent.group.rotation.y = Math.PI / 2;
  basementGroup.add(vent.group);
  panels.push({
    id: 'panel_vent_b1',
    kind: 'vent',
    floorIdx: BASEMENT_FLOOR_IDX,
    open: false,
    current: 0,
    openValue: -1.85,
    pivot: vent.coverPivot,
    hitMesh: vent.hitMesh,
    requiredItem: 'screwdriver',
    labelAr: 'فتحة التهوية (مفك براغي)',
    labelEn: 'Air Vent (Screwdriver)',
  });
  itemSpecs.push({
    uid: 'note_b1',
    kind: 'code_note',
    floorIdx: BASEMENT_FLOOR_IDX,
    parent: vent.group,
    localPos: vent.itemLocal.clone().add(new THREE.Vector3(-0.08, 0, 0)),
    noteId: 'note_b1',
    containerId: 'panel_vent_b1',
  });
  itemSpecs.push({
    uid: 'bat_b1_vent',
    kind: 'battery',
    floorIdx: BASEMENT_FLOOR_IDX,
    parent: vent.group,
    localPos: vent.itemLocal.clone().add(new THREE.Vector3(0.12, 0, 0)),
    containerId: 'panel_vent_b1',
  });

  // 4 DETAILED PARKED CARS (Trunk, Hood, Breakable Side Glass!)
  const carDefs: {
    id: string;
    x: number;
    z: number;
    rotY: number;
    color: number;
    trunkItem?: { uid: string; kind: SpawnedItemSpec['kind']; req: 'car_key' | 'crowbar' };
    hoodItem?: { uid: string; kind: SpawnedItemSpec['kind'] };
    glassItem?: { uid: string; kind: SpawnedItemSpec['kind'] };
  }[] = [
    {
      id: 'car_1',
      x: 4.5,
      z: -1.9,
      rotY: 0,
      color: 0x6b2624, // Dark burgundy sedan
      trunkItem: { uid: 'gear', kind: 'gear', req: 'car_key' },
      glassItem: { uid: 'bat_car1', kind: 'battery' },
    },
    {
      id: 'car_2',
      x: -1.5,
      z: -1.9,
      rotY: 0,
      color: 0x6a7073, // Silver SUV
      hoodItem: { uid: 'car_battery', kind: 'car_battery' },
      trunkItem: { uid: 'meat_b1', kind: 'meat', req: 'crowbar' },
    },
    {
      id: 'car_3',
      x: -7.5,
      z: -1.9,
      rotY: 0,
      color: 0x222c38, // Dark navy van/sedan
      glassItem: { uid: 'wire_cutter', kind: 'wire_cutter' },
    },
    {
      id: 'car_4',
      x: -13.5,
      z: -1.9,
      rotY: 0,
      color: 0x7c6a2e, // Abandoned mustard coupe
      trunkItem: { uid: 'safe_key', kind: 'safe_key', req: 'crowbar' },
    },
  ];

  for (const cd of carDefs) {
    const car = createDetailedCar(cd.color, palette);
    car.group.position.set(cd.x, 0, cd.z);
    car.group.rotation.y = cd.rotY;
    basementGroup.add(car.group);
    collisions.addCenterSize(`col_${cd.id}`, cd.x, cd.z, 2.0, 4.3, true, BASEMENT_FLOOR_IDX);

    const tId = `${cd.id}_trunk`;
    cars.push({
      id: tId,
      carId: cd.id,
      part: 'trunk',
      floorIdx: BASEMENT_FLOOR_IDX,
      unlocked: !cd.trunkItem,
      open: false,
      broken: false,
      current: 0,
      openValue: -1.25,
      pivot: car.trunkPivot,
      hitMesh: car.trunkHit,
      requiredItem: cd.trunkItem?.req,
      worldPos: new THREE.Vector3(cd.x, BASEMENT_Y + 1.0, cd.z - 1.8),
    });
    if (cd.trunkItem) {
      itemSpecs.push({
        uid: cd.trunkItem.uid,
        kind: cd.trunkItem.kind,
        floorIdx: BASEMENT_FLOOR_IDX,
        parent: car.group,
        localPos: car.trunkItemLocal,
        containerId: tId,
      });
    }

    const hId = `${cd.id}_hood`;
    cars.push({
      id: hId,
      carId: cd.id,
      part: 'hood',
      floorIdx: BASEMENT_FLOOR_IDX,
      unlocked: !cd.hoodItem,
      open: false,
      broken: false,
      current: 0,
      openValue: 1.15,
      pivot: car.hoodPivot,
      hitMesh: car.hoodHit,
      requiredItem: cd.hoodItem ? 'crowbar' : undefined,
      worldPos: new THREE.Vector3(cd.x, BASEMENT_Y + 1.0, cd.z + 1.8),
    });
    if (cd.hoodItem) {
      itemSpecs.push({
        uid: cd.hoodItem.uid,
        kind: cd.hoodItem.kind,
        floorIdx: BASEMENT_FLOOR_IDX,
        parent: car.group,
        localPos: car.hoodItemLocal,
        containerId: hId,
      });
    }

    const glId = `${cd.id}_glass`;
    cars.push({
      id: glId,
      carId: cd.id,
      part: 'glass',
      floorIdx: BASEMENT_FLOOR_IDX,
      unlocked: false,
      open: false,
      broken: false,
      current: 0,
      openValue: 1,
      glassMesh: car.glassMesh,
      hitMesh: car.glassHit,
      requiredItem: 'hammer',
      worldPos: new THREE.Vector3(cd.x - 1.0, BASEMENT_Y + 1.2, cd.z),
    });
    if (cd.glassItem) {
      itemSpecs.push({
        uid: cd.glassItem.uid,
        kind: cd.glassItem.kind,
        floorIdx: BASEMENT_FLOOR_IDX,
        parent: car.group,
        localPos: car.cabinItemLocal,
        containerId: glId,
      });
    }
  }

  // 2 Venomous Snakes in Basement
  for (const [sid, sx, sz] of [
    ['snake_1', -10.5, 11.4] as const,
    ['snake_2', 1.8, 10.6] as const,
  ]) {
    const s = createSnakeModel();
    s.position.set(sx, 0, sz);
    basementGroup.add(s);
    snakes.push({
      id: sid,
      floorIdx: BASEMENT_FLOOR_IDX,
      homeX: sx,
      homeZ: sz,
      x: sx,
      z: sz,
      repelTimer: 0,
      biteCooldown: 0,
      group: s,
    });
  }

  // =========================================================================
  // 2. EXTERIOR COURTYARD (الحوش الخارجي) — Connected to Floor 1 West Door!
  // =========================================================================
  const courtyardGroup = new THREE.Group();
  courtyardGroup.position.y = COURTYARD_Y;
  scene.add(courtyardGroup);

  const grassGround = new THREE.Mesh(
    new THREE.PlaneGeometry(58, 66),
    new THREE.MeshStandardMaterial({ color: 0x18261a, roughness: 0.96, metalness: 0.02 }),
  );
  grassGround.rotation.x = -Math.PI / 2;
  grassGround.position.set(-46, -0.02, 6);
  grassGround.receiveShadow = true;
  courtyardGroup.add(grassGround);

  // Gravel walkway from Hospital Exit Door (-23.1) straight to Fortified Gate (-52.5)
  const gravel = new THREE.Mesh(
    new THREE.PlaneGeometry(31, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x353632, roughness: 0.95 }),
  );
  gravel.rotation.x = -Math.PI / 2;
  gravel.position.set(-38.0, 0.01, 5.78);
  gravel.receiveShadow = true;
  courtyardGroup.add(gravel);

  // Dense Grass Tufts (InstancedMesh for crisp 60 FPS Android speed!)
  const bladeGeo = new THREE.ConeGeometry(0.08, 0.42, 4);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x243b22, roughness: 0.92 });
  const grassCount = 260;
  const grassInst = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  for (let i = 0; i < grassCount; i++) {
    const gx = -51.5 + Math.random() * 27.5;
    let gz = -16 + Math.random() * 44;
    if (gz > 2.8 && gz < 8.8) gz = Math.random() > 0.5 ? gz + 6.5 : gz - 6.5;
    dummy.position.set(gx, 0.18, gz);
    dummy.scale.set(0.8 + Math.random() * 0.7, 0.65 + Math.random() * 0.9, 0.8 + Math.random() * 0.7);
    dummy.rotation.y = Math.random() * Math.PI * 2;
    dummy.updateMatrix();
    grassInst.setMatrixAt(i, dummy.matrix);
    cColor.setHSL(0.32 + (Math.random() - 0.5) * 0.05, 0.28, 0.14 + Math.random() * 0.08);
    grassInst.setColorAt(i, cColor);
  }
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  courtyardGroup.add(grassInst);

  // Perimeter Stone/Iron Wall enclosing Courtyard cleanly
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x2a2e2c, roughness: 0.92 });
  const addFence = (id: string, x: number, z: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 3.6, d), fenceMat);
    m.position.set(x, 1.8, z);
    courtyardGroup.add(m);
    collisions.addCenterSize(id, x, z, w, d, true, COURTYARD_FLOOR_IDX);
  };
  addFence('cy_north', -38.0, -17.5, 31.0, 0.45);
  addFence('cy_south', -38.0, 28.5, 31.0, 0.45);
  addFence('cy_west_n', -52.5, -7.2, 0.5, 21.0);
  addFence('cy_west_s', -52.5, 18.4, 0.5, 20.5);
  // Hospital West facade backing behind exit door
  addFence('cy_east_n', -22.9, -6.5, 0.4, 21.5);
  addFence('cy_east_s', -22.9, 18.5, 0.4, 21.0);

  // Trees around courtyard & eerie perched Owl!
  const treeCoords: [number, number, boolean][] = [
    [-29.5, -10.5, false],
    [-38.5, -13.5, true],
    [-47.5, -11.0, false],
    [-46.0, 21.0, true],
    [-31.5, 22.0, false],
    [-28.0, 13.0, true],
  ];
  for (const [tx, tz, bare] of treeCoords) {
    const tree = createCourtyardTree(bare);
    tree.position.set(tx, 0, tz);
    courtyardGroup.add(tree);
    collisions.addCenterSize(`tree_${tx}_${tz}`, tx, tz, 0.8, 0.8, true, COURTYARD_FLOOR_IDX);
  }
  const owl = createOwlModel();
  owl.position.set(-38.0, 4.4, -13.0);
  owl.rotation.y = 0.2;
  courtyardGroup.add(owl);
  const owlPos = new THREE.Vector3(-38.0, COURTYARD_Y + 4.4, -13.0);

  // Faint pitch-night moonlight & dim gate lamp so flashlight cuts through Courtyard darkness
  const cyMoon = new THREE.DirectionalLight(0x4b6c94, 0.14);
  cyMoon.position.set(-60, 24, -10);
  courtyardGroup.add(cyMoon);
  const cyGateLamp = new THREE.PointLight(0xd9b464, 0.85, 11.5, 1.85);
  cyGateLamp.position.set(-51.0, 3.6, 5.78);
  courtyardGroup.add(cyGateLamp);

  // FORTIFIED MAIN ESCAPE GATE (x = -52.5, z = 5.78) — 4 physical locks!
  const gateObj = createFortifiedEscapeGate(palette);
  gateObj.group.position.set(-52.5, 0, 5.78);
  courtyardGroup.add(gateObj.group);
  collisions.addBox('cy_gate_col', -52.9, -52.1, 3.5, 8.1, true, COURTYARD_FLOOR_IDX);

  const gate: GateState = {
    planksRemoved: false,
    chainCut: false,
    elecDisabled: false,
    padlockRemoved: false,
    open: false,
    angle: 0,
    leftPivot: gateObj.leftPivot,
    rightPivot: gateObj.rightPivot,
    planksMesh: gateObj.planksMesh,
    chainMesh: gateObj.chainMesh,
    elecLedMat: gateObj.elecLedMat,
    padlockMesh: gateObj.padlockMesh,
    interactMesh: gateObj.interactMesh,
    colliderId: 'cy_gate_col',
  };

  // GUARD HOUSE (غرفة الحارس): x ∈ [-41.2, -35.2], z ∈ [13.5, 18.8]
  const ghWallMat = new THREE.MeshStandardMaterial({ color: 0x3b3832, roughness: 0.9 });
  const ghCX = -38.2;
  const ghCZ = 16.2;
  const ghW = 6.0;
  const ghD = 5.2;
  const ghH = 3.0;
  const ghRoof = new THREE.Mesh(new THREE.BoxGeometry(ghW + 0.6, 0.25, ghD + 0.6), palette.darkSteel);
  ghRoof.position.set(ghCX, ghH + 0.12, ghCZ);
  courtyardGroup.add(ghRoof);
  const addGHWall = (id: string, x: number, z: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, ghH, d), ghWallMat);
    m.position.set(x, ghH * 0.5, z);
    courtyardGroup.add(m);
    collisions.addCenterSize(id, x, z, w, d, true, COURTYARD_FLOOR_IDX);
  };
  addGHWall('gh_s', ghCX, ghCZ + ghD * 0.5, ghW, 0.22);
  addGHWall('gh_w', ghCX - ghW * 0.5, ghCZ, 0.22, ghD);
  addGHWall('gh_e', ghCX + ghW * 0.5, ghCZ, 0.22, ghD);
  // North front wall with door gap x ∈ [-38.8, -37.6]
  addGHWall('gh_n_l', -40.0, ghCZ - ghD * 0.5, 2.4, 0.22);
  addGHWall('gh_n_r', -36.4, ghCZ - ghD * 0.5, 2.4, 0.22);
  const ghDoorObj = createHospitalDoor(palette, textures.getPlaque('G1', 'GUARD'));
  ghDoorObj.frameGroup.position.set(-38.2, 0, ghCZ - ghD * 0.5);
  courtyardGroup.add(ghDoorObj.frameGroup);
  collisions.addBox('gh_door_col', -38.85, -37.55, ghCZ - ghD * 0.5 - 0.15, ghCZ - ghD * 0.5 + 0.15, true, COURTYARD_FLOOR_IDX);
  doors.push({
    id: 'door_guard_house',
    floorIdx: COURTYARD_FLOOR_IDX,
    pivot: ghDoorObj.hingePivot,
    unlocked: false,
    open: false,
    angle: 0,
    openDir: 1.56,
    colliderId: 'gh_door_col',
    lockType: 'key',
    requiredItem: 'guard_key',
    labelNameAr: 'غرفة الحارس',
    labelNameEn: 'Guard House',
  });
  doorInteractables.push({ id: 'door_guard_house', mesh: ghDoorObj.interactMesh, floorIdx: COURTYARD_FLOOR_IDX, maxDist: 2.7 });

  const ghLight = new THREE.PointLight(0xc98842, 0.72, 7.5, 1.9);
  ghLight.position.set(ghCX, 2.4, ghCZ);
  courtyardGroup.add(ghLight);

  // Iron Safe inside Guard House -> opens with `safe_key` -> MASTER KEY!
  const safe = createIronSafe(palette);
  safe.group.position.set(ghCX + 1.6, 0, ghCZ + 1.4);
  safe.group.rotation.y = Math.PI;
  courtyardGroup.add(safe.group);
  panels.push({
    id: 'safe_guard',
    kind: 'safe',
    floorIdx: COURTYARD_FLOOR_IDX,
    open: false,
    current: 0,
    openValue: -1.8,
    pivot: safe.doorPivot,
    hitMesh: safe.hitMesh,
    requiredItem: 'safe_key',
    labelAr: 'خزنة الحارس (مفتاح الخزنة)',
    labelEn: 'Guard Safe (Safe Key)',
  });
  itemSpecs.push({
    uid: 'master_key',
    kind: 'master_key',
    floorIdx: COURTYARD_FLOOR_IDX,
    parent: safe.group,
    localPos: safe.itemLocal,
    containerId: 'safe_guard',
  });

  // Guard House nightstand with spare battery
  const gStand = createOpenableNightstand(palette);
  gStand.group.position.set(ghCX - 1.6, 0, ghCZ + 1.5);
  gStand.group.rotation.y = Math.PI;
  courtyardGroup.add(gStand.group);
  containers.push({
    id: 'ns_guard',
    floorIdx: COURTYARD_FLOOR_IDX,
    kind: 'drawer',
    open: false,
    current: 0,
    openValue: 0.34,
    baseZ: 0,
    target: gStand.drawerGroup,
    labelAr: 'درج الحارس',
    labelEn: 'Guard Drawer',
  });
  containerInteractables.push({ id: 'ns_guard', mesh: gStand.drawerHit, floorIdx: COURTYARD_FLOOR_IDX, maxDist: 2.4 });
  itemSpecs.push({
    uid: 'bat_guard',
    kind: 'battery',
    floorIdx: COURTYARD_FLOOR_IDX,
    parent: gStand.drawerGroup,
    localPos: gStand.itemMountLocal,
    containerId: 'ns_guard',
  });

  // Fierce Courtyard Guard Dog patrolling between Guard House & Main Escape Gate!
  const dogModel = createGuardDogModel();
  dogModel.group.position.set(-43.0, 0, 8.2);
  courtyardGroup.add(dogModel.group);
  const guardDog = {
    ...dogModel,
    homeX: -43.0,
    homeZ: 8.2,
    x: -43.0,
    z: 8.2,
    yaw: 0,
    distractTimer: 0,
    scaredTimer: 0,
    barkCooldown: 0,
    biteCooldown: 0,
    meatPos: null as THREE.Vector3 | null,
  };

  // =========================================================================
  // 3. BEAR TRAPS (2 in Basement, 1 in Courtyard grass!)
  // =========================================================================
  const trapCoords: [string, number, number, number][] = [
    ['trap_b1_1', BASEMENT_FLOOR_IDX, 9.2, 5.8],
    ['trap_b1_2', BASEMENT_FLOOR_IDX, -11.5, 4.8],
    ['trap_cy_1', COURTYARD_FLOOR_IDX, -37.8, 10.6],
  ];
  for (const [tid, fIdx, tx, tz] of trapCoords) {
    const bt = createBearTrap();
    bt.group.position.set(tx, 0, tz);
    if (fIdx === BASEMENT_FLOOR_IDX) basementGroup.add(bt.group);
    else courtyardGroup.add(bt.group);
    traps.push({
      id: tid,
      floorIdx: fIdx,
      x: tx,
      z: tz,
      armed: true,
      sprung: false,
      group: bt.group,
      jawL: bt.jawL,
      jawR: bt.jawR,
      hitMesh: bt.hitMesh,
    });
  }

  return {
    basementGroup,
    courtyardGroup,
    doors,
    doorInteractables,
    containers,
    containerInteractables,
    itemSpecs,
    cars,
    panels,
    traps,
    snakes,
    hideSpots,
    gate,
    generator: {
      hasGear: false,
      hasBattery: false,
      running: false,
      ledMat: gen.ledMat,
      gearVisual: gen.gearVisual,
      batVisual: gen.batVisual,
      interactMesh: gen.interactMesh,
      light: genLight,
    },
    guardDog,
    owlPos,
    basementFlicker: { light: l1, base: 2.8 },
  };
}
