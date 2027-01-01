import * as THREE from 'three';
import { ItemKind } from './types';
import { MaterialPalette } from './props';

const EXTRA_KEY_COLORS: Record<string, { color: number; emissive: number }> = {
  car_key: { color: 0x62b6d8, emissive: 0x10364a },
  safe_key: { color: 0xe68452, emissive: 0x451a0a },
  guard_key: { color: 0x82d88e, emissive: 0x14381c },
  master_key: { color: 0xffe46b, emissive: 0x5c4a08 },
};

/**
 * Multi-part 3D pickable item meshes for all Phase 3 tools & keys.
 */
export function createPhase3ItemMesh(kind: ItemKind, mat: MaterialPalette): THREE.Group | null {
  const g = new THREE.Group();

  if (kind === 'hammer') {
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.85, metalness: 0.04 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x8a9396, roughness: 0.36, metalness: 0.86 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 0.34, 10), wood);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 0.024, 0);
    handle.castShadow = true;
    g.add(handle);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.048, 0.14), steel);
    head.position.set(0.14, 0.026, 0);
    head.castShadow = true;
    g.add(head);
    const claw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.018, 0.05), steel);
    claw.position.set(0.145, 0.024, -0.08);
    claw.rotation.y = 0.25;
    g.add(claw);
  } else if (kind === 'wire_cutter') {
    const gripMat = new THREE.MeshStandardMaterial({ color: 0xc24b2c, roughness: 0.62, metalness: 0.08 });
    const jawMat = new THREE.MeshStandardMaterial({ color: 0x768287, roughness: 0.34, metalness: 0.9 });
    for (const sz of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.22, 8), gripMat);
      h.rotation.z = Math.PI / 2;
      h.rotation.y = sz * 0.18;
      h.position.set(-0.07, 0.018, sz * 0.032);
      g.add(h);
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.022), jawMat);
      jaw.position.set(0.075, 0.018, sz * 0.012);
      jaw.rotation.y = -sz * 0.22;
      g.add(jaw);
    }
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.026, 10), mat.chrome);
    bolt.position.set(0.035, 0.018, 0);
    g.add(bolt);
  } else if (kind === 'gear') {
    const iron = new THREE.MeshStandardMaterial({ color: 0x9ca4a8, roughness: 0.38, metalness: 0.88, emissive: 0x1e2428, emissiveIntensity: 0.3 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 10, 18), iron);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.028;
    g.add(ring);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.046, 12), mat.darkSteel);
    hub.position.y = 0.028;
    g.add(hub);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, 0.048), iron);
      tooth.position.set(Math.cos(ang) * 0.125, 0.028, Math.sin(ang) * 0.125);
      tooth.rotation.y = -ang;
      g.add(tooth);
    }
  } else if (kind === 'car_battery') {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.2, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x1d2326, roughness: 0.65, metalness: 0.18 }),
    );
    body.position.y = 0.1;
    body.castShadow = true;
    g.add(body);
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(0.29, 0.032, 0.19),
      new THREE.MeshStandardMaterial({ color: 0xb83728, roughness: 0.55 }),
    );
    top.position.y = 0.21;
    g.add(top);
    const termP = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.045, 10), new THREE.MeshStandardMaterial({ color: 0xe64538, metalness: 0.7, roughness: 0.3 }));
    termP.position.set(-0.085, 0.24, 0);
    g.add(termP);
    const termN = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.045, 10), mat.chrome);
    termN.position.set(0.085, 0.24, 0);
    g.add(termN);
  } else if (kind === 'meat') {
    const flesh = new THREE.MeshStandardMaterial({ color: 0x8a2c2c, roughness: 0.68, metalness: 0.04 });
    const bone = new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.75 });
    const steak = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.045, 12), flesh);
    steak.scale.set(1.25, 1, 0.85);
    steak.position.y = 0.026;
    g.add(steak);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 8), bone);
    b.rotation.z = Math.PI / 2;
    b.position.set(0.08, 0.028, 0);
    g.add(b);
  } else if (EXTRA_KEY_COLORS[kind]) {
    const tint = EXTRA_KEY_COLORS[kind];
    const keyMat = new THREE.MeshStandardMaterial({
      color: tint.color,
      roughness: 0.26,
      metalness: 0.9,
      emissive: tint.emissive,
      emissiveIntensity: 0.55,
    });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 10, 18), keyMat);
    bow.rotation.x = Math.PI / 2;
    bow.position.set(-0.056, 0.014, 0);
    g.add(bow);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.115, 10), keyMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.032, 0.014, 0);
    g.add(shaft);
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.008, 0.028), keyMat);
    t1.position.set(0.068, 0.014, 0.016);
    g.add(t1);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.008, 0.02), keyMat);
    t2.position.set(0.086, 0.014, 0.012);
    g.add(t2);
  } else {
    return null;
  }

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.28, 0.34),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.y = 0.08;
  g.add(hit);
  return g;
}

/**
 * Detailed Composite 3D Parked Car with:
 * - Hinged openable Trunk (revealing loot inside!)
 * - Hinged openable Hood (engine block + battery slot!)
 * - Breakable Side Glass Window (smashed with hammer/crowbar!)
 */
export function createDetailedCar(
  bodyColor: number,
  mat: MaterialPalette,
): {
  group: THREE.Group;
  trunkPivot: THREE.Group;
  trunkHit: THREE.Mesh;
  trunkItemLocal: THREE.Vector3;
  hoodPivot: THREE.Group;
  hoodHit: THREE.Mesh;
  hoodItemLocal: THREE.Vector3;
  glassMesh: THREE.Mesh;
  glassHit: THREE.Mesh;
  cabinItemLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.22,
    metalness: 0.78,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    reflectivity: 0.92,
  });
  const trim = new THREE.MeshStandardMaterial({ color: 0x16191b, roughness: 0.72, metalness: 0.25 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x151718, roughness: 0.94, metalness: 0.02 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7ca6b5,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    transmission: 0,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x262220, roughness: 0.92 });

  // Lower chassis (hollowed trunk/hood bays suggested by raised floor)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.52, 4.18), paint);
  chassis.position.set(0, 0.58, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Dark inner recess surfaces for trunk & engine bay
  const trunkWell = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.85), interiorMat);
  trunkWell.position.set(0, 0.81, -1.55);
  group.add(trunkWell);

  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.78), mat.darkSteel);
  engineBlock.position.set(0, 0.82, 1.48);
  group.add(engineBlock);

  // Bumpers (front + rear)
  for (const sz of [-2.12, 2.12]) {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.22, 0.18), trim);
    bumper.position.set(0, 0.42, sz);
    group.add(bumper);
  }

  // Headlights (dim glassy) & Taillights (dark ruby)
  const headMat = new THREE.MeshStandardMaterial({ color: 0xc8cfa8, roughness: 0.2, metalness: 0.4, emissive: 0x222618, emissiveIntensity: 0.35 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x8f2222, roughness: 0.25, emissive: 0x3b0909, emissiveIntensity: 0.5 });
  for (const sx of [-0.68, 0.68]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), headMat);
    hl.position.set(sx, 0.68, 2.1);
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.06), tailMat);
    tl.position.set(sx, 0.68, -2.1);
    group.add(tl);
  }

  // Roof + Pillars + Interior Seats
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.09, 1.88), paint);
  roof.position.set(0, 1.46, -0.1);
  roof.castShadow = true;
  group.add(roof);

  for (const sx of [-0.78, 0.78]) {
    const pA = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.09), paint);
    pA.position.set(sx, 1.15, 0.88);
    pA.rotation.x = -0.36;
    group.add(pA);
    const pB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.09), trim);
    pB.position.set(sx, 1.14, -0.12);
    group.add(pB);
    const pC = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.12), paint);
    pC.position.set(sx, 1.15, -1.04);
    pC.rotation.x = 0.34;
    group.add(pC);
  }

  // Front & rear windshields
  const fGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.64, 0.04), glassMat);
  fGlass.position.set(0, 1.16, 0.92);
  fGlass.rotation.x = -0.36;
  group.add(fGlass);

  const rGlass = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.62, 0.04), glassMat);
  rGlass.position.set(0, 1.15, -1.08);
  rGlass.rotation.x = 0.34;
  group.add(rGlass);

  // Driver seat + passenger seat inside cabin
  for (const sx of [-0.42, 0.42]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.5), interiorMat);
    seat.position.set(sx, 0.88, -0.02);
    group.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.1), interiorMat);
    back.position.set(sx, 1.08, -0.24);
    group.add(back);
  }

  // Right non-breakable side glass
  const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 1.65), glassMat);
  rightGlass.position.set(0.79, 1.15, -0.08);
  group.add(rightGlass);

  // Left BREAKABLE side glass window (faces -X, smash with Hammer/Crowbar!)
  const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 1.65), glassMat.clone());
  glassMesh.position.set(-0.79, 1.15, -0.08);
  group.add(glassMesh);
  const glassHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.72, 1.75),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  glassHit.position.set(-0.88, 1.15, -0.08);
  group.add(glassHit);

  // 4 Wheels with metallic rims
  const wheelPositions: [number, number][] = [
    [-0.92, 1.28],
    [0.92, 1.28],
    [-0.92, -1.28],
    [0.92, -1.28],
  ];
  for (const [wx, wz] of wheelPositions) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), rubber);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.34, wz);
    group.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.26, 10), mat.chrome);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, 0.34, wz);
    group.add(rim);
  }

  // Hinged TRUNK lid at rear (-Z)
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(0, 0.86, -1.16);
  group.add(trunkPivot);
  const trunkLid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.06, 0.94), paint);
  trunkLid.position.set(0, 0.02, -0.47);
  trunkPivot.add(trunkLid);
  const trunkHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.48, 1.1),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  trunkHit.position.set(0, 0.08, -0.52);
  trunkPivot.add(trunkHit);

  // Hinged HOOD lid at front (+Z)
  const hoodPivot = new THREE.Group();
  hoodPivot.position.set(0, 0.86, 1.0);
  group.add(hoodPivot);
  const hoodLid = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 1.08), paint);
  hoodLid.position.set(0, 0.02, 0.54);
  hoodPivot.add(hoodLid);
  const hoodHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.48, 1.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hoodHit.position.set(0, 0.08, 0.58);
  hoodPivot.add(hoodHit);

  return {
    group,
    trunkPivot,
    trunkHit,
    trunkItemLocal: new THREE.Vector3(0, 0.92, -1.6),
    hoodPivot,
    hoodHit,
    hoodItemLocal: new THREE.Vector3(0.32, 0.94, 1.5),
    glassMesh,
    glassHit,
    cabinItemLocal: new THREE.Vector3(-0.35, 0.95, 0.05),
  };
}

/**
 * Heavy Backup Diesel Generator Unit for the Basement B1 (needs Gear + Car Battery!).
 */
export function createGeneratorUnit(mat: MaterialPalette): {
  group: THREE.Group;
  interactMesh: THREE.Mesh;
  ledMat: THREE.MeshStandardMaterial;
  gearVisual: THREE.Mesh;
  batVisual: THREE.Mesh;
} {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.05), mat.darkSteel);
  base.position.y = 0.08;
  group.add(base);

  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.92, 0.84),
    new THREE.MeshStandardMaterial({ color: 0x3f4e3c, roughness: 0.72, metalness: 0.42 }),
  );
  housing.position.set(-0.08, 0.62, 0);
  housing.castShadow = true;
  group.add(housing);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.45, 10), mat.darkSteel);
  exhaust.position.set(0.55, 1.55, -0.22);
  group.add(exhaust);

  // Visible installed gear & battery slots (shown once player inserts them!)
  const gearVisual = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.036, 10, 16),
    new THREE.MeshStandardMaterial({ color: 0xc2cbd0, roughness: 0.35, metalness: 0.85 }),
  );
  gearVisual.position.set(0.05, 0.68, 0.44);
  gearVisual.visible = false;
  group.add(gearVisual);

  const batVisual = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.2, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xc23c2a, roughness: 0.55 }),
  );
  batVisual.position.set(-0.46, 0.58, 0.44);
  batVisual.visible = false;
  group.add(batVisual);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xff3b2f,
    emissive: 0xff2211,
    emissiveIntensity: 1.5,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), ledMat);
  led.position.set(0.42, 0.95, 0.43);
  group.add(led);

  const interactMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.4, 1.25),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  interactMesh.position.y = 0.72;
  group.add(interactMesh);

  return { group, interactMesh, ledMat, gearVisual, batVisual };
}

/**
 * Unscrewable Wall Electrical Panel / Ventilation Grate (requires Screwdriver Hold).
 */
export function createServicePanel(
  kind: 'elec' | 'vent',
  mat: MaterialPalette,
): {
  group: THREE.Group;
  coverPivot: THREE.Group;
  hitMesh: THREE.Mesh;
  itemLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  const w = kind === 'elec' ? 0.64 : 0.72;
  const h = kind === 'elec' ? 0.84 : 0.52;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), mat.darkSteel);
  group.add(frame);

  const coverPivot = new THREE.Group();
  coverPivot.position.set(-w * 0.5, 0, 0.08);
  group.add(coverPivot);

  const coverMat =
    kind === 'elec'
      ? new THREE.MeshStandardMaterial({ color: 0x526266, roughness: 0.55, metalness: 0.55 })
      : new THREE.MeshStandardMaterial({ color: 0x3b4042, roughness: 0.7, metalness: 0.62 });
  const cover = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.03), coverMat);
  cover.position.set(w * 0.5, 0, 0);
  coverPivot.add(cover);

  if (kind === 'vent') {
    for (let i = -2; i <= 2; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.025, 0.05), mat.darkSteel);
      slat.position.set(w * 0.5, i * 0.085, 0.015);
      coverPivot.add(slat);
    }
  } else {
    const warn = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.01),
      new THREE.MeshStandardMaterial({ color: 0xdcb438, roughness: 0.6 }),
    );
    warn.rotation.z = Math.PI / 4;
    warn.position.set(w * 0.5, 0.16, 0.022);
    coverPivot.add(warn);
  }

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.3),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.z = 0.08;
  group.add(hitMesh);

  return {
    group,
    coverPivot,
    hitMesh,
    itemLocal: new THREE.Vector3(0, -0.1, 0.08),
  };
}

/**
 * Nailed wooden planks barrier across doors or the courtyard escape gate.
 */
export function createWoodenPlanks(width = 1.4): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.9, metalness: 0.04 });
  const nail = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.5, metalness: 0.8 });
  const heights = [0.82, 1.32, 1.78];
  const tilts = [0.06, -0.05, 0.03];
  heights.forEach((y, i) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.15, 0.055), wood);
    plank.position.set(0, y, 0.02);
    plank.rotation.z = tilts[i];
    g.add(plank);
    for (const sx of [-width * 0.4, width * 0.4]) {
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 6), nail);
      n.rotation.x = Math.PI / 2;
      n.position.set(sx, y, 0.04);
      g.add(n);
    }
  });
  return g;
}

/**
 * Fortified Exterior Courtyard Escape Gate with 4 physical removable locks:
 * 1) Wooden Planks (Hammer/Crowbar)
 * 2) Metal Chain (Wire Cutter)
 * 3) Electronic Keypad Lock (Basement Generator ON)
 * 4) Master Padlock (Master Key)
 */
export function createFortifiedEscapeGate(mat: MaterialPalette): {
  group: THREE.Group;
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  planksMesh: THREE.Group;
  chainMesh: THREE.Group;
  elecLedMat: THREE.MeshStandardMaterial;
  padlockMesh: THREE.Group;
  interactMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x1b2022, roughness: 0.55, metalness: 0.82 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x3b3d39, roughness: 0.94 });

  // Heavy flanking stone gate pillars
  for (const sz of [-2.4, 2.4]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.0, 0.75), stone);
    pillar.position.set(0, 2.0, sz);
    group.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), stone);
    cap.position.set(0, 4.08, sz);
    group.add(cap);
  }
  const arch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 5.4), iron);
  arch.position.set(0, 3.6, 0);
  group.add(arch);

  const makeGateLeaf = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, side * 2.05);
    group.add(pivot);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.02), iron);
    railBot.position.set(0, 0.28, -side * 1.01);
    pivot.add(railBot);
    const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 2.02), iron);
    railMid.position.set(0, 1.55, -side * 1.01);
    pivot.add(railMid);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.02), iron);
    railTop.position.set(0, 2.85, -side * 1.01);
    pivot.add(railTop);
    for (let i = 0; i < 8; i++) {
      const zOff = -side * (0.14 + i * 0.255);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.05, 8), iron);
      bar.position.set(0, 1.56, zOff);
      pivot.add(bar);
    }
    return pivot;
  };
  const leftPivot = makeGateLeaf(-1);
  const rightPivot = makeGateLeaf(1);

  // Lock 1: Wooden Planks across gate center
  const planksMesh = createWoodenPlanks(2.6);
  planksMesh.rotation.y = Math.PI / 2;
  planksMesh.position.set(0.14, 0, 0);
  group.add(planksMesh);

  // Lock 2: Heavy Metal Chain wrapped around center bars
  const chainMesh = new THREE.Group();
  chainMesh.position.set(0.16, 1.35, 0);
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x8f989e, roughness: 0.4, metalness: 0.9 });
  for (let i = -3; i <= 3; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 6, 12), chainMat);
    link.position.set(0, i * 0.02, i * 0.09);
    link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
    chainMesh.add(link);
  }
  group.add(chainMesh);

  // Lock 3: Electronic Mag-Lock box with status LED
  const elecBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.24), mat.darkSteel);
  elecBox.position.set(0.16, 1.75, -0.35);
  group.add(elecBox);
  const elecLedMat = new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff1e10, emissiveIntensity: 1.6 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), elecLedMat);
  led.position.set(0.24, 1.82, -0.35);
  group.add(led);

  // Lock 4: Master Golden Padlock
  const padlockMesh = new THREE.Group();
  padlockMesh.position.set(0.18, 1.15, 0);
  const brass = new THREE.MeshStandardMaterial({ color: 0xdfb94c, roughness: 0.28, metalness: 0.92, emissive: 0x3b2c06, emissiveIntensity: 0.45 });
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.14), brass);
  padlockMesh.add(pBody);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.015, 8, 12, Math.PI), mat.chrome);
  shackle.rotation.y = Math.PI / 2;
  shackle.position.y = 0.08;
  padlockMesh.add(shackle);
  group.add(padlockMesh);

  const interactMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 2.8, 3.6),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  interactMesh.position.set(0.15, 1.4, 0);
  group.add(interactMesh);

  return { group, leftPivot, rightPivot, planksMesh, chainMesh, elecLedMat, padlockMesh, interactMesh };
}

/**
 * Heavy Steel Floor Safe (opened with Safe Key -> contains Master Key!).
 */
export function createIronSafe(mat: MaterialPalette): {
  group: THREE.Group;
  doorPivot: THREE.Group;
  hitMesh: THREE.Mesh;
  itemLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x262e30, roughness: 0.45, metalness: 0.78 });
  const w = 0.72, h = 0.72, d = 0.62;
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), metal);
  back.position.set(0, h * 0.5, -d * 0.5);
  group.add(back);
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, d), metal);
    s.position.set(sx * (w * 0.5 - 0.03), h * 0.5, 0);
    group.add(s);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), metal);
  top.position.set(0, h - 0.03, 0);
  group.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), metal);
  bot.position.set(0, 0.03, 0);
  group.add(bot);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-w * 0.5 + 0.03, h * 0.5, d * 0.5);
  group.add(doorPivot);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.06, 0.05), metal);
  slab.position.set((w - 0.06) * 0.5, 0, 0);
  doorPivot.add(slab);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), mat.chrome);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(w * 0.48, 0.04, 0.04);
  doorPivot.add(dial);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.35),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(w * 0.46, 0, 0.05);
  doorPivot.add(hitMesh);

  return { group, doorPivot, hitMesh, itemLocal: new THREE.Vector3(0, 0.14, 0.02) };
}

/**
 * Metallic Bear Trap (snaps shut on player's foot -> hold to pry open!).
 */
export function createBearTrap(): {
  group: THREE.Group;
  jawL: THREE.Group;
  jawR: THREE.Group;
  hitMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.62, metalness: 0.82 });
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.03, 14), iron);
  pan.position.y = 0.02;
  group.add(pan);

  const makeJaw = (dir: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(dir * 0.18, 0.03, 0);
    group.add(pivot);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 6, 12, Math.PI), iron);
    arc.rotation.z = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    arc.rotation.x = Math.PI / 2;
    pivot.add(arc);
    for (let i = -2; i <= 2; i++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 5), iron);
      tooth.position.set(dir * 0.16, 0.045, i * 0.07);
      pivot.add(tooth);
    }
    return pivot;
  };
  const jawL = makeJaw(-1);
  const jawR = makeJaw(1);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.25, 0.56),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = 0.08;
  group.add(hitMesh);

  return { group, jawL, jawR, hitMesh };
}

/**
 * Main Stalker Entity (Granny / Evil Nun inspired tall gaunt articulated horror figure).
 */
export function createStalkerModel(): {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  eyeMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x171819, roughness: 0.94, metalness: 0.06 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x9aa09a, roughness: 0.78, metalness: 0.04 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffd670, emissive: 0xff5a22, emissiveIntensity: 2.2 });

  // Torso / Tattered long hospital coat
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.38, 12), coatMat);
  robe.position.y = 1.05;
  robe.castShadow = true;
  group.add(robe);

  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.3), coatMat);
  shoulders.position.y = 1.62;
  group.add(shoulders);

  // Articulated hunched head
  const head = new THREE.Group();
  head.position.set(0, 1.84, 0.08);
  group.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 14), skinMat);
  skull.scale.set(0.88, 1.18, 0.95);
  head.add(skull);

  // Sunken dark hair drape
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), coatMat);
  hair.position.set(0, 0.03, -0.02);
  head.add(hair);

  // Glowing pinpoint eyes
  for (const sx of [-0.068, 0.068]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
    eye.position.set(sx, 0.02, 0.16);
    head.add(eye);
  }

  // Long gaunt articulated arms
  const makeArm = (sx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.38, 1.6, 0);
    group.add(pivot);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.78, 8), coatMat);
    sleeve.position.y = -0.38;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.06), skinMat);
    hand.position.y = -0.82;
    pivot.add(hand);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const makeLeg = (sx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.14, 0.78, 0);
    group.add(pivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.78, 8), coatMat);
    leg.position.y = -0.39;
    pivot.add(leg);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Subtle menacing eye light cast forward
  const aura = new THREE.PointLight(0xff4c24, 0.65, 5.2, 1.8);
  aura.position.set(0, 1.8, 0.38);
  group.add(aura);

  return { group, head, leftArm, rightArm, leftLeg, rightLeg, eyeMat };
}

/**
 * Fierce Courtyard Guard Dog (multi-part composite quadruped).
 */
export function createGuardDogModel(): {
  group: THREE.Group;
  legs: THREE.Mesh[];
  head: THREE.Group;
} {
  const group = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0x221a16, roughness: 0.9 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffaa33, emissive: 0xff4400, emissiveIntensity: 1.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.78), fur);
  body.position.set(0, 0.48, 0);
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.44);
  group.add(head);
  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), fur);
  head.add(cranium);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.24), fur);
  snout.position.set(0, -0.04, 0.22);
  head.add(snout);
  for (const sx of [-0.09, 0.09]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), fur);
    ear.position.set(sx, 0.16, -0.04);
    head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
    eye.position.set(sx * 0.85, 0.04, 0.13);
    head.add(eye);
  }

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.32, 6), fur);
  tail.rotation.x = -0.6;
  tail.position.set(0, 0.58, -0.48);
  group.add(tail);

  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.28], [0.14, -0.28]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.38, 6), fur);
    leg.position.set(lx, 0.19, lz);
    group.add(leg);
    legs.push(leg);
  }

  return { group, legs, head };
}

/**
 * Venomous Basement Snake (coiled S-curve body + cobra hood).
 */
export function createSnakeModel(): THREE.Group {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x2c4a26, roughness: 0.48, metalness: 0.14 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0.035, 0.1),
    new THREE.Vector3(-0.1, 0.04, -0.18),
    new THREE.Vector3(0.18, 0.04, 0.12),
    new THREE.Vector3(0.32, 0.18, 0.02),
    new THREE.Vector3(0.36, 0.34, 0.06),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.04, 8, false), skin));
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), skin);
  hood.scale.set(1.2, 1.3, 0.45);
  hood.position.set(0.36, 0.33, 0.05);
  g.add(hood);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffdd44, emissive: 0xaa8800, emissiveIntensity: 1.5 });
  for (const sx of [-0.035, 0.035]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), eyeMat);
    e.position.set(0.36 + sx, 0.36, 0.09);
    g.add(e);
  }
  return g;
}

/**
 * Sudden Scare Crow (dark silhouette with hinged wings).
 */
export function createCrowModel(): { group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh } {
  const group = new THREE.Group();
  const feather = new THREE.MeshStandardMaterial({ color: 0x101214, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 8), feather);
  body.rotation.x = Math.PI / 2;
  group.add(body);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 5), new THREE.MeshStandardMaterial({ color: 0x3b352c }));
  beak.rotation.x = -Math.PI / 2;
  beak.position.set(0, 0.02, 0.19);
  group.add(beak);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.18), feather);
  wingL.position.set(-0.2, 0.02, 0);
  group.add(wingL);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.18), feather);
  wingR.position.set(0.2, 0.02, 0);
  group.add(wingR);
  return { group, wingL, wingR };
}

/**
 * Courtyard Night Owl silhouette perched on a dead tree branch.
 */
export function createOwlModel(): THREE.Group {
  const g = new THREE.Group();
  const feather = new THREE.MeshStandardMaterial({ color: 0x3d362d, roughness: 0.92 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), feather);
  body.scale.set(0.85, 1.35, 0.85);
  body.position.y = 0.24;
  g.add(body);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffd266, emissive: 0xcc8800, emissiveIntensity: 1.8 });
  for (const sx of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), eyeMat);
    eye.position.set(sx, 0.36, 0.14);
    g.add(eye);
  }
  return g;
}

/**
 * Courtyard Bare/Pine Tree composite model.
 */
export function createCourtyardTree(bare: boolean): THREE.Group {
  const g = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ color: 0x2b231d, roughness: 0.95 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 5.2, 8), bark);
  trunk.position.y = 2.6;
  trunk.castShadow = true;
  g.add(trunk);

  if (bare) {
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 2.4, 6), bark);
      br.position.set(Math.cos(ang) * 0.7, 4.1 + (i % 2) * 0.6, Math.sin(ang) * 0.7);
      br.rotation.z = Math.cos(ang) * -0.7;
      br.rotation.x = Math.sin(ang) * 0.7;
      g.add(br);
    }
  } else {
    const pine = new THREE.MeshStandardMaterial({ color: 0x16241a, roughness: 0.92 });
    for (let l = 0; l < 3; l++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9 - l * 0.45, 2.4, 8), pine);
      cone.position.y = 3.2 + l * 1.3;
      g.add(cone);
    }
  }
  return g;
}
