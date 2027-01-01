import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface MaterialPalette {
  paintedMetal: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  mattress: THREE.MeshStandardMaterial;
  sheet: THREE.MeshStandardMaterial;
  pillow: THREE.MeshStandardMaterial;
  curtain: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  cabinetMetal: THREE.MeshStandardMaterial;
  amberGlass: THREE.MeshPhysicalMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  ivBag: THREE.MeshPhysicalMaterial;
  salineLiquid: THREE.MeshStandardMaterial;
  paper: THREE.MeshStandardMaterial;
  plainPaper: THREE.MeshStandardMaterial;
  surgicalSteel: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  doorWood: THREE.MeshStandardMaterial;
  doorGlass: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialPalette(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): MaterialPalette {
  const paintedMetal = new THREE.MeshStandardMaterial({
    color: 0x8d9791,
    roughness: 0.56,
    metalness: 0.45,
  });
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xc2cbc7,
    roughness: 0.22,
    metalness: 0.92,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x262d2b,
    roughness: 0.48,
    metalness: 0.78,
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x161817,
    roughness: 0.92,
    metalness: 0.04,
  });
  const mattress = new THREE.MeshStandardMaterial({
    color: 0x737d7a,
    roughness: 0.78,
    metalness: 0.02,
    bumpMap: textures.fabricBump,
    bumpScale: 0.008,
  });
  const sheet = new THREE.MeshStandardMaterial({
    map: textures.fabricColor,
    bumpMap: textures.fabricBump,
    bumpScale: 0.022,
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const pillow = new THREE.MeshStandardMaterial({
    color: 0xb5bdb7,
    bumpMap: textures.fabricBump,
    bumpScale: 0.015,
    roughness: 0.92,
    metalness: 0.0,
  });
  const curtain = new THREE.MeshStandardMaterial({
    color: 0x8fa3ad,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const wood = new THREE.MeshStandardMaterial({
    color: 0x4b3f33,
    roughness: 0.74,
    metalness: 0.04,
  });
  const cabinetMetal = new THREE.MeshStandardMaterial({
    color: 0x46524e,
    roughness: 0.62,
    metalness: 0.48,
  });
  const amberGlass = new THREE.MeshPhysicalMaterial({
    color: 0x7a3d14,
    roughness: 0.14,
    metalness: 0.0,
    transparent: true,
    opacity: 0.86,
    clearcoat: 0.8,
  });
  const clearGlass = new THREE.MeshPhysicalMaterial({
    color: 0xb9d0d6,
    roughness: 0.12,
    metalness: 0.0,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 0.45,
    transmission: isSoftwareGl ? 0 : 0.55,
    ior: 1.48,
    thickness: 0.1,
    depthWrite: false,
  });
  const ivBag = new THREE.MeshPhysicalMaterial({
    color: 0xc2d5d8,
    roughness: 0.25,
    metalness: 0.0,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    clearcoat: 0.6,
  });
  const salineLiquid = new THREE.MeshStandardMaterial({
    color: 0x8ec1cf,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.68,
  });
  const paper = new THREE.MeshStandardMaterial({
    map: textures.paperColor,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const plainPaper = new THREE.MeshStandardMaterial({
    color: 0xc0bcb0,
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const surgicalSteel = new THREE.MeshStandardMaterial({
    color: 0xd0d8d5,
    roughness: 0.18,
    metalness: 0.96,
  });
  const contactShadow = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const doorWood = new THREE.MeshStandardMaterial({
    map: textures.woodDoorColor,
    bumpMap: textures.woodDoorBump,
    bumpScale: 0.015,
    roughness: 0.72,
    metalness: 0.08,
  });
  const doorGlass = new THREE.MeshStandardMaterial({
    color: 0x5c7278,
    roughness: 0.45,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const all = [
    paintedMetal, chrome, darkSteel, rubber, mattress, sheet, pillow,
    curtain, wood, cabinetMetal, amberGlass, clearGlass, ivBag, salineLiquid,
    paper, plainPaper, surgicalSteel, contactShadow, doorWood, doorGlass,
  ];

  return {
    paintedMetal, chrome, darkSteel, rubber, mattress, sheet, pillow,
    curtain, wood, cabinetMetal, amberGlass, clearGlass, ivBag, salineLiquid,
    paper, plainPaper, surgicalSteel, contactShadow, doorWood, doorGlass,
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}

function addContactShadow(parent: THREE.Group, mat: THREE.MeshBasicMaterial, w: number, d: number, y = 0.008) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  parent.add(mesh);
}

function createCasterWheel(mat: MaterialPalette, radius = 0.055): THREE.Group {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.026, 16), mat.rubber);
  tire.rotation.z = Math.PI / 2;
  tire.position.y = radius;
  tire.castShadow = true;
  g.add(tire);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, 0.032, 12), mat.chrome);
  hub.rotation.z = Math.PI / 2;
  hub.position.y = radius;
  g.add(hub);

  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.038, radius * 1.1, 0.024), mat.darkSteel);
  fork.position.set(0, radius * 1.38, 0.008);
  g.add(fork);

  return g;
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w * 0.5;
  const y = -h * 0.5;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/**
 * Detailed multi-part Hospital Bed with arched tubular frame, locking casters,
 * safety rails, crank handle, contoured pillow, and organic folded cloth bedsheet.
 */
export function createHospitalBed(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  const bedW = 1.08;
  const bedL = 2.18;
  const deckY = 0.54;

  addContactShadow(group, mat.contactShadow, bedW + 0.55, bedL + 0.55);

  // 4 corner casters & vertical tubular legs
  const legOffsets: [number, number][] = [
    [-bedW * 0.44, -bedL * 0.45],
    [bedW * 0.44, -bedL * 0.45],
    [-bedW * 0.44, bedL * 0.45],
    [bedW * 0.44, bedL * 0.45],
  ];
  for (const [lx, lz] of legOffsets) {
    const caster = createCasterWheel(mat, 0.06);
    caster.position.set(lx, 0, lz);
    group.add(caster);

    const legH = lz < 0 ? 1.12 : 0.92;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, legH, 12), mat.paintedMetal);
    leg.position.set(lx, 0.12 + legH * 0.5, lz);
    leg.castShadow = true;
    group.add(leg);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), mat.chrome);
    cap.position.set(lx, 0.12 + legH, lz);
    group.add(cap);
  }

  // Headboard & footboard arched tubular bows + vertical balusters
  const makeBoard = (z: number, topY: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-bedW * 0.44, topY - 0.1, z),
      new THREE.Vector3(-bedW * 0.25, topY + 0.06, z),
      new THREE.Vector3(bedW * 0.25, topY + 0.06, z),
      new THREE.Vector3(bedW * 0.44, topY - 0.1, z),
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.021, 10, false), mat.paintedMetal);
    arch.castShadow = true;
    group.add(arch);

    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, bedW * 0.88, 10), mat.paintedMetal);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(0, deckY + 0.04, z);
    group.add(crossBar);

    for (let i = -3; i <= 3; i++) {
      const bx = i * 0.12;
      const barH = topY - deckY - Math.abs(i) * 0.014;
      const baluster = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, barH, 8), mat.chrome);
      baluster.position.set(bx, deckY + 0.04 + barH * 0.5, z);
      group.add(baluster);
    }
  };
  makeBoard(-bedL * 0.45, 1.24);
  makeBoard(bedL * 0.45, 1.04);

  // Under-deck longitudinal & transverse steel chassis rails
  for (const sx of [-bedW * 0.44, bedW * 0.44]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, bedL * 0.9), mat.darkSteel);
    rail.position.set(sx, deckY - 0.04, 0);
    rail.castShadow = true;
    group.add(rail);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(bedW * 0.92, 0.03, bedL * 0.9), mat.darkSteel);
  deck.position.set(0, deckY - 0.01, 0);
  group.add(deck);

  // Lower undercarriage stretcher bar
  const lowerBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, bedL * 0.9, 10), mat.darkSteel);
  lowerBar.rotation.x = Math.PI / 2;
  lowerBar.position.set(0, 0.25, 0);
  group.add(lowerBar);

  // Footboard mechanical crank handle
  const crankCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.46, bedL * 0.44),
    new THREE.Vector3(0.24, 0.46, bedL * 0.54),
    new THREE.Vector3(0.24, 0.36, bedL * 0.56),
    new THREE.Vector3(0.24, 0.36, bedL * 0.64),
  ]);
  const crank = new THREE.Mesh(new THREE.TubeGeometry(crankCurve, 14, 0.01, 8, false), mat.chrome);
  group.add(crank);

  // Side safety rail (left side raised, right side lowered so player exits cleanly)
  const makeSideRail = (x: number, yTop: number, zCenter: number, len: number) => {
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, deckY, zCenter - len * 0.5),
      new THREE.Vector3(x, yTop, zCenter - len * 0.45),
      new THREE.Vector3(x, yTop, zCenter + len * 0.45),
      new THREE.Vector3(x, deckY, zCenter + len * 0.5),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 22, 0.014, 8, false), mat.chrome);
    tube.castShadow = true;
    group.add(tube);
    for (let k = -2; k <= 2; k++) {
      const postH = yTop - deckY;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, postH, 8), mat.chrome);
      post.position.set(x, deckY + postH * 0.5, zCenter + k * (len * 0.19));
      group.add(post);
    }
  };
  makeSideRail(-bedW * 0.49, deckY + 0.34, -0.1, 1.32);
  makeSideRail(bedW * 0.49, deckY + 0.12, -0.1, 1.24); // lowered right rail

  // Sculpted beveled mattress
  const matShape = roundedRectShape(bedW - 0.08, bedL - 0.24, 0.06);
  const matGeo = new THREE.ExtrudeGeometry(matShape, {
    depth: 0.135,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  matGeo.rotateX(Math.PI / 2);
  const mattressMesh = new THREE.Mesh(matGeo, mat.mattress);
  mattressMesh.position.set(0, deckY + 0.165, 0);
  mattressMesh.castShadow = true;
  mattressMesh.receiveShadow = true;
  group.add(mattressMesh);

  // Organic wrinkled cloth bedsheet folded over lower half of the mattress
  const sSegX = 28;
  const sSegZ = 34;
  const sheetGeo = new THREE.PlaneGeometry(bedW + 0.16, 1.48, sSegX, sSegZ);
  sheetGeo.rotateX(-Math.PI / 2);
  const pos = sheetGeo.attributes.position as THREE.BufferAttribute;
  const halfInnerW = (bedW - 0.04) * 0.5;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let z = pos.getZ(i);
    let y = deckY + 0.198;

    // Gentle cloth drape over left/right edges
    const absX = Math.abs(x);
    if (absX > halfInnerW) {
      const over = absX - halfInnerW;
      y -= Math.pow(over / 0.1, 1.65) * 0.19;
      x = Math.sign(x) * (halfInnerW + Math.min(over, 0.08) * 0.42);
    }
    // Slight drape over foot edge (+Z)
    if (z > 0.58) {
      const overZ = z - 0.58;
      y -= Math.pow(overZ / 0.16, 1.55) * 0.17;
      z = 0.58 + overZ * 0.45;
    }
    // Subtle crumpled wrinkles & diagonal pulled fold from waking up
    const wrinkle =
      Math.sin(x * 13.0 + z * 8.5) * 0.011 +
      Math.cos(z * 19.0 - x * 6.0) * 0.007 +
      Math.sin((z + 0.4) * 7.0) * 0.009;
    const kickRidge = Math.exp(-Math.pow((x - 0.16) * 4.5, 2) - Math.pow((z + 0.25) * 3.8, 2)) * 0.065;
    y += wrinkle + kickRidge;

    pos.setXYZ(i, x, y, z);
  }
  sheetGeo.computeVertexNormals();
  const sheetMesh = new THREE.Mesh(sheetGeo, mat.sheet);
  sheetMesh.position.set(0, 0, 0.22);
  sheetMesh.castShadow = true;
  sheetMesh.receiveShadow = true;
  group.add(sheetMesh);

  // Rolled cuffed top fold across the folded edge of the sheet
  const cuffCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-halfInnerW + 0.02, deckY + 0.205, -0.49),
    new THREE.Vector3(-0.18, deckY + 0.225, -0.44),
    new THREE.Vector3(0.14, deckY + 0.215, -0.52),
    new THREE.Vector3(halfInnerW - 0.02, deckY + 0.195, -0.42),
  ]);
  const cuff = new THREE.Mesh(new THREE.TubeGeometry(cuffCurve, 22, 0.036, 10, false), mat.sheet);
  cuff.scale.set(1, 0.65, 1.35);
  cuff.position.y = 0.245;
  cuff.castShadow = true;
  group.add(cuff);

  // Contoured pillow with subtle center head indentation
  const pilGeo = new THREE.SphereGeometry(0.32, 24, 16);
  const pPos = pilGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pPos.count; i++) {
    let x = pPos.getX(i) * 1.18;
    let y = pPos.getY(i) * 0.32;
    let z = pPos.getZ(i) * 0.72;
    if (y > 0) {
      const dent = Math.exp(-(x * x * 18 + z * z * 22)) * 0.042;
      y -= dent;
    }
    pPos.setXYZ(i, x, y, z);
  }
  pilGeo.computeVertexNormals();
  const pillowMesh = new THREE.Mesh(pilGeo, mat.pillow);
  pillowMesh.position.set(0.02, deckY + 0.265, -0.68);
  pillowMesh.rotation.y = 0.08;
  pillowMesh.rotation.x = 0.12;
  pillowMesh.castShadow = true;
  pillowMesh.receiveShadow = true;
  group.add(pillowMesh);

  return group;
}

/**
 * Multi-part IV Stand with 5-arm caster base, telescoping chrome poles,
 * dual curved hooks, translucent saline bag, drip chamber, and curved tubing.
 */
export function createIVStand(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 0.68, 0.68);

  // Center hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.09, 12), mat.darkSteel);
  hub.position.y = 0.12;
  group.add(hub);

  // 5-star caster legs
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.29, 8), mat.chrome);
    arm.rotation.z = Math.PI / 2 - 0.14;
    arm.rotation.y = angle;
    arm.position.set(Math.cos(angle) * 0.145, 0.1, Math.sin(angle) * 0.145);
    arm.castShadow = true;
    group.add(arm);

    const caster = createCasterWheel(mat, 0.032);
    caster.position.set(Math.cos(angle) * 0.27, 0, Math.sin(angle) * 0.27);
    group.add(caster);
  }

  // Lower & upper telescoping poles
  const lowerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 1.05, 10), mat.paintedMetal);
  lowerPole.position.y = 0.64;
  lowerPole.castShadow = true;
  group.add(lowerPole);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 12), mat.darkSteel);
  collar.position.y = 1.16;
  group.add(collar);

  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.04, 10), mat.rubber);
  knob.rotation.z = Math.PI / 2;
  knob.position.set(0.032, 1.16, 0);
  group.add(knob);

  const upperPole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.88, 10), mat.chrome);
  upperPole.position.y = 1.59;
  upperPole.castShadow = true;
  group.add(upperPole);

  // Dual curved IV hooks
  for (const dir of [-1, 1]) {
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.0, 0),
      new THREE.Vector3(dir * 0.08, 2.06, 0),
      new THREE.Vector3(dir * 0.15, 2.02, 0),
      new THREE.Vector3(dir * 0.14, 1.94, 0),
    ]);
    const hook = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 14, 0.0055, 8, false), mat.chrome);
    group.add(hook);
  }

  // Hanging translucent saline bag (LatheGeometry silhouette)
  const bagPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.052, 0.02),
    new THREE.Vector2(0.06, 0.1),
    new THREE.Vector2(0.056, 0.2),
    new THREE.Vector2(0.018, 0.24),
    new THREE.Vector2(0.001, 0.25),
  ];
  const bagGeo = new THREE.LatheGeometry(bagPts, 14);
  bagGeo.scale(1.0, 1.0, 0.46);
  const bag = new THREE.Mesh(bagGeo, mat.ivBag);
  bag.position.set(-0.14, 1.71, 0);
  bag.renderOrder = 3;
  group.add(bag);

  // Fluid inside IV bag
  const liqGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, 0.01),
      new THREE.Vector2(0.044, 0.025),
      new THREE.Vector2(0.049, 0.095),
      new THREE.Vector2(0.046, 0.12),
      new THREE.Vector2(0.001, 0.12),
    ],
    12,
  );
  liqGeo.scale(1.0, 1.0, 0.42);
  const liq = new THREE.Mesh(liqGeo, mat.salineLiquid);
  liq.position.set(-0.14, 1.715, 0);
  liq.renderOrder = 2;
  group.add(liq);

  // Drip chamber
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.068, 10), mat.ivBag);
  chamber.position.set(-0.14, 1.66, 0);
  group.add(chamber);

  // Dangling curved IV tube toward bed
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 1.62, 0),
    new THREE.Vector3(-0.19, 1.32, 0.06),
    new THREE.Vector3(-0.34, 1.04, 0.12),
    new THREE.Vector3(-0.56, 0.88, 0.16),
    new THREE.Vector3(-0.78, 0.78, 0.14),
  ]);
  const ivTube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 22, 0.004, 6, false), mat.salineLiquid);
  group.add(ivTube);

  return group;
}

/**
 * Rolling ECG Pulse Monitor with angled chassis, live scrolling CanvasTexture screen,
 * glowing buttons, and hanging lead cables.
 */
export function createECGMonitor(
  mat: MaterialPalette,
  ecgScreenTex: THREE.CanvasTexture,
): { group: THREE.Group; screenMat: THREE.MeshStandardMaterial; screenMesh: THREE.Mesh } {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 0.65, 0.65);

  // 4-leg wheeled rolling stand
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.035, 0.36), mat.darkSteel);
  basePlate.position.y = 0.095;
  group.add(basePlate);
  for (const [cx, cz] of [
    [-0.17, -0.16],
    [0.17, -0.16],
    [-0.17, 0.16],
    [0.17, 0.16],
  ]) {
    const caster = createCasterWheel(mat, 0.034);
    caster.position.set(cx, 0, cz);
    group.add(caster);
  }

  // Stand column
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.08, 12), mat.paintedMetal);
  col.position.y = 0.65;
  col.castShadow = true;
  group.add(col);

  // Accessory basket halfway up
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.18), mat.darkSteel);
  basket.position.set(0, 0.72, 0.09);
  group.add(basket);

  // Top swivel mount tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.28), mat.darkSteel);
  tray.position.y = 1.19;
  group.add(tray);

  // Beveled monitor chassis housing
  const casingShape = roundedRectShape(0.36, 0.26, 0.026);
  const casingGeo = new THREE.ExtrudeGeometry(casingShape, {
    depth: 0.17,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  const casing = new THREE.Mesh(casingGeo, mat.paintedMetal);
  casing.position.set(0, 1.335, -0.09);
  casing.rotation.x = -0.08;
  casing.castShadow = true;
  group.add(casing);

  // Screen bezel recess
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.19, 0.012), mat.darkSteel);
  bezel.position.set(-0.015, 1.352, 0.095);
  bezel.rotation.x = -0.08;
  group.add(bezel);

  // Live glowing ECG screen
  const screenMat = new THREE.MeshStandardMaterial({
    map: ecgScreenTex,
    emissive: 0x35ff9a,
    emissiveMap: ecgScreenTex,
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.05,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.285, 0.168), screenMat);
  screenMesh.position.set(-0.015, 1.352, 0.103);
  screenMesh.rotation.x = -0.08;
  group.add(screenMesh);

  // Small rotary dial & control buttons along right bezel edge
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 12), mat.chrome);
  dial.rotation.x = Math.PI / 2 - 0.08;
  dial.position.set(0.155, 1.31, 0.095);
  group.add(dial);

  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.016, 0.01),
      b === 0 ? new THREE.MeshStandardMaterial({ color: 0x52ff9b, emissive: 0x22aa55, emissiveIntensity: 0.8 }) : mat.rubber,
    );
    btn.position.set(0.155, 1.39 - b * 0.028, 0.092);
    group.add(btn);
  }

  // Draped patient sensor cable
  const leadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 1.24, 0.05),
    new THREE.Vector3(0.2, 0.92, 0.08),
    new THREE.Vector3(0.18, 0.72, 0.05),
    new THREE.Vector3(0.32, 0.85, 0.15),
  ]);
  const lead = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 18, 0.005, 6, false), mat.rubber);
  group.add(lead);

  return { group, screenMat, screenMesh };
}

/**
 * Metal medical utility table with lower shelf, scattered papers (with interactive dossier),
 * surgical kidney tray, tools, amber medicine bottles, and compact lamp.
 */
export function createMedicalTable(mat: MaterialPalette): {
  group: THREE.Group;
  noteInteractMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const w = 1.38;
  const d = 0.72;
  const h = 0.84;

  addContactShadow(group, mat.contactShadow, w + 0.4, d + 0.4);

  // Tubular legs with rubber feet
  for (const [lx, lz] of [
    [-w * 0.46, -d * 0.44],
    [w * 0.46, -d * 0.44],
    [-w * 0.46, d * 0.44],
    [w * 0.46, d * 0.44],
  ]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.035, 10), mat.rubber);
    foot.position.set(lx, 0.0175, lz);
    group.add(foot);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, h, 10), mat.chrome);
    leg.position.set(lx, h * 0.5, lz);
    leg.castShadow = true;
    group.add(leg);
  }

  // Lower steel shelf
  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.022, d - 0.08), mat.paintedMetal);
  lowerShelf.position.y = 0.24;
  lowerShelf.receiveShadow = true;
  lowerShelf.castShadow = true;
  group.add(lowerShelf);

  // Upper beveled steel tabletop with subtle raised lip
  const topShape = roundedRectShape(w, d, 0.03);
  const topGeo = new THREE.ExtrudeGeometry(topShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  topGeo.rotateX(Math.PI / 2);
  const top = new THREE.Mesh(topGeo, mat.surgicalSteel);
  top.position.y = h + 0.02;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const lipBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.035, 0.012), mat.chrome);
  lipBack.position.set(0, h + 0.04, -d * 0.49);
  group.add(lipBack);

  const surfY = h + 0.03;

  // Clipboard + interactive readable patient dossier
  const clipBoard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.009, 0.34), mat.wood);
  clipBoard.position.set(-0.22, surfY + 0.005, 0.08);
  clipBoard.rotation.y = 0.19;
  clipBoard.castShadow = true;
  group.add(clipBoard);

  const clipMetal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 0.036), mat.chrome);
  clipMetal.position.set(-0.245, surfY + 0.015, -0.07);
  clipMetal.rotation.y = 0.19;
  group.add(clipMetal);

  const mainNote = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.3), mat.paper);
  mainNote.rotation.x = -Math.PI / 2;
  mainNote.rotation.z = -0.19;
  mainNote.position.set(-0.22, surfY + 0.012, 0.085);
  group.add(mainNote);

  // Invisible enlarged hitbox for effortless mobile tapping/raycasting
  const noteInteractMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.2, 0.48),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  noteInteractMesh.position.set(-0.22, surfY + 0.06, 0.08);
  group.add(noteInteractMesh);

  // Extra scattered loose papers
  const paperSpecs: [number, number, number][] = [
    [-0.44, -0.08, -0.28],
    [0.02, -0.12, 0.42],
    [-0.08, 0.18, -0.12],
  ];
  for (let i = 0; i < paperSpecs.length; i++) {
    const [px, pz, rot] = paperSpecs[i];
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.27), i === 1 ? mat.paper : mat.plainPaper);
    sheet.rotation.x = -Math.PI / 2;
    sheet.rotation.z = rot;
    sheet.position.set(px, surfY + 0.004 + i * 0.002, pz);
    group.add(sheet);
  }

  // Stainless steel surgical tray (kidney-ish beveled basin)
  const trayShape = roundedRectShape(0.28, 0.17, 0.055);
  const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  trayGeo.rotateX(Math.PI / 2);
  const sTray = new THREE.Mesh(trayGeo, mat.surgicalSteel);
  sTray.position.set(0.32, surfY + 0.028, 0.08);
  sTray.rotation.y = -0.24;
  sTray.castShadow = true;
  group.add(sTray);

  // Scalpel & forceps resting across surgical tray
  const scalpelHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.005, 0.011), mat.surgicalSteel);
  scalpelHandle.position.set(0.29, surfY + 0.036, 0.08);
  scalpelHandle.rotation.y = 0.25;
  group.add(scalpelHandle);
  const forceps = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.15, 6), mat.chrome);
  forceps.rotation.z = Math.PI / 2;
  forceps.rotation.y = -0.45;
  forceps.position.set(0.34, surfY + 0.036, 0.06);
  group.add(forceps);

  // Amber glass medicine bottles (LatheGeometry silhouettes)
  const bottlePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.032, 0),
    new THREE.Vector2(0.034, 0.095),
    new THREE.Vector2(0.016, 0.125),
    new THREE.Vector2(0.018, 0.148),
    new THREE.Vector2(0, 0.148),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottlePts, 14);
  for (const [bx, bz, s] of [
    [0.48, -0.14, 1.0],
    [0.4, -0.21, 0.82],
    [0.54, -0.05, 0.7],
  ]) {
    const b = new THREE.Mesh(bottleGeo, mat.amberGlass);
    b.scale.setScalar(s);
    b.position.set(bx, surfY, bz);
    b.castShadow = true;
    group.add(b);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * s, 0.02 * s, 0.022 * s, 10), mat.rubber);
    cap.position.set(bx, surfY + 0.152 * s, bz);
    group.add(cap);

    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0345 * s, 0.0345 * s, 0.048 * s, 12, 1, true, 0, Math.PI * 1.15), mat.plainPaper);
    label.position.set(bx, surfY + 0.052 * s, bz);
    label.rotation.y = -0.8;
    group.add(label);
  }

  // Metal supply box on lower shelf
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.28), mat.cabinetMetal);
  box.position.set(-0.28, 0.33, 0);
  box.rotation.y = 0.08;
  group.add(box);

  return { group, noteInteractMesh };
}

export function createNightstand(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 0.72, 0.72);

  const w = 0.48;
  const d = 0.44;
  const h = 0.76;

  // Feet
  for (const [fx, fz] of [
    [-w * 0.42, -d * 0.4],
    [w * 0.42, -d * 0.4],
    [-w * 0.42, d * 0.4],
    [w * 0.42, d * 0.4],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 8), mat.chrome);
    leg.position.set(fx, 0.05, fz);
    group.add(leg);
  }

  // Cabinet body
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.14, d), mat.paintedMetal);
  body.position.y = 0.1 + (h - 0.14) * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Overhanging top lip
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.028, d + 0.03), mat.darkSteel);
  top.position.y = h - 0.026;
  group.add(top);

  // Drawer front + curved handle
  const drawer = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, 0.14, 0.016), mat.cabinetMetal);
  drawer.position.set(0, h - 0.14, d * 0.5 + 0.008);
  group.add(drawer);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.11, 8), mat.chrome);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, h - 0.14, d * 0.5 + 0.03);
  group.add(handle);

  // Water tumbler glass on top
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.095, 14, 1, true), mat.clearGlass);
  glass.position.set(0.08, h + 0.04, 0.04);
  group.add(glass);

  // Small pill bottle
  const pill = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.068, 12), mat.amberGlass);
  pill.position.set(-0.1, h + 0.026, -0.05);
  group.add(pill);
  const pillCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.018, 12), mat.plainPaper);
  pillCap.position.set(-0.1, h + 0.065, -0.05);
  group.add(pillCap);

  return group;
}

export function createWardCabinet(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  const w = 1.04;
  const d = 0.52;
  const h = 2.08;

  addContactShadow(group, mat.contactShadow, w + 0.4, d + 0.45);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.1, d - 0.04), mat.darkSteel);
  plinth.position.y = 0.05;
  group.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.14, d), mat.cabinetMetal);
  body.position.y = 0.1 + (h - 0.14) * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Twin recessed steel doors with center seam & vertical handles
  for (const side of [-1, 1]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, h - 0.24, 0.018), mat.paintedMetal);
    door.position.set(side * (w * 0.245), h * 0.52, d * 0.5 + 0.008);
    group.add(door);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 8), mat.chrome);
    handle.position.set(side * 0.05, 1.12, d * 0.5 + 0.032);
    group.add(handle);

    // Louvered vent slats near top
    for (let v = 0; v < 4; v++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.012), mat.darkSteel);
      slat.position.set(side * (w * 0.245), 1.82 - v * 0.036, d * 0.5 + 0.018);
      group.add(slat);
    }
  }

  return group;
}

export function createHospitalChair(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 0.72, 0.72);

  // Bent tubular side frames
  for (const sx of [-0.21, 0.21]) {
    const frameCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0, 0.21),
      new THREE.Vector3(sx, 0.43, 0.21),
      new THREE.Vector3(sx, 0.43, -0.2),
      new THREE.Vector3(sx, 0.84, -0.26),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(frameCurve, 24, 0.014, 8, false), mat.chrome);
    tube.castShadow = true;
    group.add(tube);

    const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.43, 8), mat.chrome);
    backLeg.position.set(sx, 0.215, -0.2);
    backLeg.castShadow = true;
    group.add(backLeg);
  }

  // Molded wooden seat
  const seatShape = roundedRectShape(0.46, 0.44, 0.05);
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  seatGeo.rotateX(Math.PI / 2);
  const seat = new THREE.Mesh(seatGeo, mat.wood);
  seat.position.set(0, 0.46, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  group.add(seat);

  // Curved wooden backrest
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.024), mat.wood);
  back.position.set(0, 0.74, -0.245);
  back.rotation.x = -0.14;
  back.castShadow = true;
  group.add(back);

  return group;
}

/**
 * Moonlit recessed hospital window with mullions, rain-streaked glass, swaying sheer curtains,
 * volumetric moonlight beam sheets, moon disc & distant exterior silhouette.
 */
export function createMoonlitWindow(
  mat: MaterialPalette,
  textures: ProceduralTextureSet,
): { group: THREE.Group; curtainLeft: THREE.Mesh; curtainRight: THREE.Mesh } {
  const group = new THREE.Group();
  const winW = 2.6;
  const winH = 1.65;

  // Heavy exterior perimeter frame
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, 0.09, 0.28), mat.darkSteel);
  topBar.position.set(0, winH * 0.5, 0);
  group.add(topBar);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.24, 0.08, 0.38), mat.paintedMetal);
  sill.position.set(0, -winH * 0.5, 0.05);
  sill.receiveShadow = true;
  group.add(sill);

  for (const sx of [-winW * 0.5, winW * 0.5]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.09, winH, 0.28), mat.darkSteel);
    jamb.position.set(sx, 0, 0);
    group.add(jamb);
  }

  // Interior mullions (2 verticals + 1 horizontal transom)
  for (const mx of [-winW / 6, winW / 6]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.04, winH, 0.08), mat.darkSteel);
    mullion.position.set(mx, 0, -0.02);
    group.add(mullion);
  }
  const transom = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.04, 0.08), mat.darkSteel);
  transom.position.set(0, 0.24, -0.02);
  group.add(transom);

  // Dusty rain-streaked glass pane
  const glassMat = new THREE.MeshBasicMaterial({
    map: textures.windowGlassColor,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), glassMat);
  glass.position.set(0, 0, -0.06);
  glass.renderOrder = 2;
  group.add(glass);

  // Exterior night backdrop behind window + glowing moon disc
  const skyBack = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 5.2),
    new THREE.MeshBasicMaterial({ color: 0x0b1522 }),
  );
  skyBack.position.set(0, 0.35, -3.4);
  group.add(skyBack);

  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 24),
    new THREE.MeshBasicMaterial({ color: 0xdcebf7 }),
  );
  moon.position.set(-0.55, 0.62, -3.2);
  group.add(moon);

  // Distant dark tree/building silhouettes outside
  const silMat = new THREE.MeshBasicMaterial({ color: 0x060a0e });
  const farWing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.2), silMat);
  farWing.position.set(1.4, -0.55, -2.5);
  group.add(farWing);

  for (let b = 0; b < 3; b++) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 2.2, 6), silMat);
    trunk.position.set(-1.3 + b * 0.48, -0.5 + (b % 2) * 0.2, -2.2 - b * 0.12);
    trunk.rotation.z = (b - 1) * 0.14;
    group.add(trunk);
  }

  // Curtain rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, winW + 0.56, 10), mat.chrome);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, winH * 0.5 + 0.14, 0.18);
  group.add(rod);

  // Pleated sheer curtains hanging left & right
  const makeCurtain = (xOffset: number): THREE.Mesh => {
    const geo = new THREE.PlaneGeometry(0.66, winH + 0.52, 16, 14);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const wave = Math.sin(x * 26.0) * 0.045;
      const sway = Math.max(0, (winH * 0.5 - y) / winH) * 0.06;
      pos.setZ(i, wave + sway);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat.curtain);
    mesh.position.set(xOffset, -0.1, 0.2);
    mesh.renderOrder = 3;
    return mesh;
  };
  const curtainLeft = makeCurtain(-winW * 0.42);
  const curtainRight = makeCurtain(winW * 0.42);
  group.add(curtainLeft, curtainRight);

  // Soft volumetric moonlight shaft angling down into the room
  const beamMat = new THREE.MeshBasicMaterial({
    map: textures.moonGlow,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beam1 = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.8), beamMat);
  beam1.position.set(0, -0.65, 1.45);
  beam1.rotation.x = -0.92;
  beam1.renderOrder = 4;
  group.add(beam1);

  return { group, curtainLeft, curtainRight };
}

/**
 * Heavy institutional hospital door hinged along its left edge so rotation.y opens naturally.
 */
export function createHospitalDoor(
  mat: MaterialPalette,
  plaqueTexture?: THREE.CanvasTexture,
): {
  frameGroup: THREE.Group;
  hingePivot: THREE.Group;
  interactMesh: THREE.Mesh;
} {
  const doorW = 1.14;
  const doorH = 2.34;
  const frameGroup = new THREE.Group();

  // Steel doorframe
  const head = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.16, 0.09, 0.24), mat.darkSteel);
  head.position.set(0, doorH + 0.045, 0);
  frameGroup.add(head);

  for (const sx of [-doorW * 0.5 - 0.04, doorW * 0.5 + 0.04]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.08, doorH + 0.04, 0.24), mat.darkSteel);
    jamb.position.set(sx, doorH * 0.5, 0);
    frameGroup.add(jamb);
  }

  // Optional room number plaque beside door
  if (plaqueTexture) {
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.16),
      new THREE.MeshStandardMaterial({ map: plaqueTexture, roughness: 0.45, metalness: 0.25 }),
    );
    plaque.position.set(-doorW * 0.5 - 0.34, 1.72, 0.13);
    frameGroup.add(plaque);
  }

  // Hinged door slab pivoted at left edge (-doorW/2)
  const hingePivot = new THREE.Group();
  hingePivot.position.set(-doorW * 0.5, 0, 0);
  frameGroup.add(hingePivot);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.065), mat.doorWood);
  slab.position.set(doorW * 0.5, doorH * 0.5, 0);
  slab.castShadow = true;
  slab.receiveShadow = true;
  hingePivot.add(slab);

  // Stainless kickplate on both sides
  const kick = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.06, 0.34, 0.072), mat.paintedMetal);
  kick.position.set(doorW * 0.5, 0.2, 0);
  hingePivot.add(kick);

  // Frosted observation window frame + glass
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.46, 0.078), mat.darkSteel);
  winFrame.position.set(doorW * 0.5, 1.62, 0);
  hingePivot.add(winFrame);

  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.38), mat.doorGlass);
  glassPane.position.set(doorW * 0.5, 1.62, 0.041);
  hingePivot.add(glassPane);
  const glassPaneBack = glassPane.clone();
  glassPaneBack.position.z = -0.041;
  glassPaneBack.rotation.y = Math.PI;
  hingePivot.add(glassPaneBack);

  // Double-sided curved chrome lever handles
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.015), mat.chrome);
    plate.position.set(doorW - 0.14, 1.04, side * 0.04);
    hingePivot.add(plate);

    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 8), mat.chrome);
    lever.rotation.z = Math.PI / 2;
    lever.position.set(doorW - 0.18, 1.05, side * 0.08);
    hingePivot.add(lever);
  }

  // Hinge barrels
  for (const hy of [0.38, 1.18, 1.98]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 8), mat.darkSteel);
    barrel.position.set(0.005, hy, 0.036);
    hingePivot.add(barrel);
  }

  const interactMesh = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.24),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  interactMesh.position.set(doorW * 0.5, doorH * 0.5, 0);
  hingePivot.add(interactMesh);

  return { frameGroup, hingePivot, interactMesh };
}

/**
 * Recessed twin-tube ceiling fluorescent light fixture.
 */
export function createFluorescentFixture(mat: MaterialPalette, alive = true): {
  group: THREE.Group;
  tubeMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();

  const housing = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.085, 0.34), mat.paintedMetal);
  housing.position.y = -0.042;
  group.add(housing);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.025, 0.4), mat.darkSteel);
  trim.position.y = -0.01;
  group.add(trim);

  const tubeMat = new THREE.MeshStandardMaterial({
    color: alive ? 0xdfe9e6 : 0x454d4a,
    emissive: alive ? 0xcfe8dc : 0x000000,
    emissiveIntensity: alive ? 2.4 : 0,
    roughness: 0.25,
    metalness: 0.05,
  });

  const tube1 = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.24, 10), tubeMat);
  tube1.rotation.z = Math.PI / 2;
  tube1.position.set(0, -0.092, -0.075);
  group.add(tube1);

  const deadMat = new THREE.MeshStandardMaterial({ color: 0x3b413f, roughness: 0.4 });
  const tube2 = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.24, 10), deadMat);
  tube2.rotation.z = Math.PI / 2;
  tube2.position.set(0, -0.092, 0.075);
  group.add(tube2);

  return { group, tubeMat };
}

/**
 * Abandoned hospital wheelchair for corridor depth & eerie silhouette.
 */
export function createWheelchair(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 0.95, 1.05);

  // Rear big wheels with push rims
  for (const sx of [-0.31, 0.31]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 10, 22), mat.rubber);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(sx, 0.3, -0.1);
    tire.castShadow = true;
    group.add(tire);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.008, 8, 18), mat.chrome);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(sx + Math.sign(sx) * 0.032, 0.3, -0.1);
    group.add(rim);

    // Cross spokes
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.54, 6), mat.chrome);
      spoke.rotation.x = (s / 4) * Math.PI;
      spoke.position.set(sx, 0.3, -0.1);
      group.add(spoke);
    }

    // Front caster wheel
    const front = createCasterWheel(mat, 0.085);
    front.position.set(sx * 0.85, 0, 0.3);
    group.add(front);

    // Side upright frame & push handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.85, 0.25, 0.28),
      new THREE.Vector3(sx * 0.85, 0.48, 0.22),
      new THREE.Vector3(sx * 0.85, 0.48, -0.22),
      new THREE.Vector3(sx * 0.85, 0.94, -0.26),
      new THREE.Vector3(sx * 0.85, 0.94, -0.42),
    ]);
    const frame = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 22, 0.015, 8, false), mat.chrome);
    frame.castShadow = true;
    group.add(frame);

    const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.36), mat.rubber);
    armrest.position.set(sx * 0.85, 0.68, 0.02);
    group.add(armrest);
  }

  // Seat & backrest canvas
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.04, 0.44), mat.darkSteel);
  seat.position.set(0, 0.47, 0.02);
  seat.castShadow = true;
  group.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.42, 0.04), mat.darkSteel);
  backrest.position.set(0, 0.72, -0.24);
  backrest.rotation.x = -0.1;
  backrest.castShadow = true;
  group.add(backrest);

  return group;
}

/**
 * Abandoned hospital gurney parked along the dark corridor.
 */
export function createGurney(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 2.15, 0.98);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.56), mat.darkSteel);
  base.position.y = 0.14;
  group.add(base);

  for (const [cx, cz] of [
    [-0.72, -0.24],
    [0.72, -0.24],
    [-0.72, 0.24],
    [0.72, 0.24],
  ]) {
    const caster = createCasterWheel(mat, 0.065);
    caster.position.set(cx, 0, cz);
    group.add(caster);
  }

  // Hydraulic pedestal
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.62, 12), mat.paintedMetal);
  column.position.y = 0.46;
  column.castShadow = true;
  group.add(column);

  // Stretcher top mattress
  const topShape = roundedRectShape(1.94, 0.72, 0.06);
  const topGeo = new THREE.ExtrudeGeometry(topShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  topGeo.rotateX(Math.PI / 2);
  const top = new THREE.Mesh(topGeo, mat.mattress);
  top.position.y = 0.86;
  top.castShadow = true;
  group.add(top);

  // Draped sheet across gurney
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.78), mat.sheet);
  cloth.position.set(0.18, 0.87, 0);
  cloth.rotation.y = 0.06;
  group.add(cloth);

  return group;
}

/**
 * Distant stairwell at the far east end of the corridor (NOT adjacent to Room 404).
 */
export function createStairwell(
  mat: MaterialPalette,
  exitSignTexture: THREE.CanvasTexture,
): THREE.Group {
  const group = new THREE.Group();

  // Illuminated green Arabic exit sign hanging above stairwell entrance
  const signBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.34, 0.86),
    mat.darkSteel,
  );
  signBox.position.set(0, 2.75, 0);
  group.add(signBox);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.29),
    new THREE.MeshBasicMaterial({ map: exitSignTexture }),
  );
  signFace.rotation.y = -Math.PI / 2;
  signFace.position.set(-0.055, 2.75, 0);
  group.add(signFace);

  // Concrete steps climbing upward into shadow
  const stepMat = new THREE.MeshStandardMaterial({
    color: 0x3a403e,
    roughness: 0.9,
    metalness: 0.04,
  });
  for (let i = 0; i < 10; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.19, 2.4), stepMat);
    step.position.set(0.95 + i * 0.36, 0.095 + i * 0.19, 0);
    step.receiveShadow = true;
    group.add(step);
  }

  // Tubular steel handrail
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.75, 0.95, -1.08),
    new THREE.Vector3(4.3, 2.8, -1.08),
  ]);
  const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 8, 0.022, 8, false), mat.chrome);
  group.add(rail);
  const railR = rail.clone();
  railR.position.z = 2.16;
  group.add(railR);

  return group;
}

/**
 * Floating atmospheric dust motes drifting slowly through moonlight and corridor fog.
 */
export function createDustParticles(count: number): {
  points: THREE.Points;
  update: (dt: number) => void;
  dispose: () => void;
} {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    // Spread across Room 404 and the main corridor
    if (i < count * 0.45) {
      positions[i * 3] = -3.2 + Math.random() * 6.4;
      positions[i * 3 + 1] = 0.35 + Math.random() * 2.85;
      positions[i * 3 + 2] = -3.8 + Math.random() * 7.5;
    } else {
      positions[i * 3] = -14 + Math.random() * 31;
      positions[i * 3 + 1] = 0.35 + Math.random() * 2.8;
      positions[i * 3 + 2] = 4.2 + Math.random() * 2.8;
    }
    speeds[i] = 0.05 + Math.random() * 0.09;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xbdd4dc,
    size: 0.028,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);

  let elapsed = 0;
  const update = (dt: number) => {
    elapsed += dt;
    const attr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + speeds[i] * dt * 0.55;
      let x = attr.getX(i) + Math.sin(elapsed * 0.4 + i) * 0.008 * dt;
      if (y > 3.2) y = 0.35;
      attr.setXY(i, x, y);
    }
    attr.needsUpdate = true;
  };

  return {
    points,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Generates a small procedural texture for the secret keypad code paper ("4072").
 */
export function createCodeNoteTexture(code: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8bfa7';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#6c624e';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 172);
  ctx.fillStyle = '#3b2e26';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOOR 406 CODE', 128, 52);
  ctx.fillStyle = '#7c1f1c';
  ctx.font = 'bold 68px monospace';
  ctx.fillText(code, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Multi-part physical 3D pickable item meshes (Flashlight, Battery, Brass Key 404, Secret Code Note).
 */
export function createItemMesh(
  kind: 'flashlight' | 'battery' | 'key_404' | 'code_note',
  mat: MaterialPalette,
  codeNoteTex?: THREE.CanvasTexture,
): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'flashlight') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.19, 14),
      mat.darkSteel,
    );
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.026;
    body.castShadow = true;
    g.add(body);

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0255, 0.0255, 0.068, 14),
      mat.rubber,
    );
    grip.rotation.z = Math.PI / 2;
    grip.position.set(-0.02, 0.026, 0);
    g.add(grip);

    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.024, 0.056, 16),
      mat.chrome,
    );
    head.rotation.z = -Math.PI / 2;
    head.position.set(0.115, 0.026, 0);
    g.add(head);

    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.031, 14),
      new THREE.MeshStandardMaterial({
        color: 0xf7e7b8,
        emissive: 0xd9bf7a,
        emissiveIntensity: 0.75,
        roughness: 0.1,
      }),
    );
    lens.rotation.y = Math.PI / 2;
    lens.position.set(0.144, 0.026, 0);
    g.add(lens);
  } else if (kind === 'battery') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.072, 14),
      new THREE.MeshStandardMaterial({ color: 0x1d2122, roughness: 0.45, metalness: 0.55 }),
    );
    body.rotation.z = Math.PI / 2;
    body.position.y = 0.021;
    body.castShadow = true;
    g.add(body);

    const copper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0205, 0.0205, 0.026, 14),
      new THREE.MeshStandardMaterial({ color: 0xc27732, roughness: 0.3, metalness: 0.85 }),
    );
    copper.rotation.z = Math.PI / 2;
    copper.position.set(0.024, 0.021, 0);
    g.add(copper);

    const nub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.01, 10),
      mat.chrome,
    );
    nub.rotation.z = Math.PI / 2;
    nub.position.set(0.04, 0.021, 0);
    g.add(nub);
  } else if (kind === 'key_404') {
    const brass = new THREE.MeshStandardMaterial({
      color: 0xcda44a,
      roughness: 0.28,
      metalness: 0.92,
      emissive: 0x423008,
      emissiveIntensity: 0.25,
    });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 10, 18), brass);
    bow.rotation.x = Math.PI / 2;
    bow.position.set(-0.045, 0.01, 0);
    g.add(bow);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.095, 10), brass);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.028, 0.01, 0);
    g.add(shaft);

    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.022), brass);
    tooth1.position.set(0.056, 0.01, 0.014);
    g.add(tooth1);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.016), brass);
    tooth2.position.set(0.072, 0.01, 0.011);
    g.add(tooth2);
  } else {
    const paperMat = codeNoteTex
      ? new THREE.MeshStandardMaterial({ map: codeNoteTex, roughness: 0.9, side: THREE.DoubleSide })
      : mat.paper;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.12), paperMat);
    sheet.position.y = 0.006;
    sheet.castShadow = true;
    g.add(sheet);
  }

  // Enlarged invisible hitbox so tapping items inside drawers/cabinets on mobile feels effortless
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.2, 0.26),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.y = 0.05;
  g.add(hit);

  return g;
}

/**
 * Openable Hollow Ward Steel Cabinet with twin hinged doors & interior shelves
 * so the player sees physical items inside when opening.
 */
export function createOpenableWardCabinet(mat: MaterialPalette): {
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  leftDoorHit: THREE.Mesh;
  rightDoorHit: THREE.Mesh;
  shelfMidWorldLocal: THREE.Vector3;
  shelfLowWorldLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  const w = 1.08;
  const d = 0.54;
  const h = 2.08;
  const wallT = 0.032;

  addContactShadow(group, mat.contactShadow, w + 0.45, d + 0.5);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.1, d - 0.04), mat.darkSteel);
  plinth.position.y = 0.05;
  group.add(plinth);

  // Hollow back, top, bottom, and side walls
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.1, wallT), mat.cabinetMetal);
  back.position.set(0, 0.1 + (h - 0.1) * 0.5, -d * 0.5 + wallT * 0.5);
  back.receiveShadow = true;
  group.add(back);

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(wallT, h - 0.1, d), mat.cabinetMetal);
  sideL.position.set(-w * 0.5 + wallT * 0.5, 0.1 + (h - 0.1) * 0.5, 0);
  sideL.castShadow = true;
  group.add(sideL);

  const sideR = new THREE.Mesh(new THREE.BoxGeometry(wallT, h - 0.1, d), mat.cabinetMetal);
  sideR.position.set(w * 0.5 - wallT * 0.5, 0.1 + (h - 0.1) * 0.5, 0);
  sideR.castShadow = true;
  group.add(sideR);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, wallT, d), mat.darkSteel);
  bottom.position.set(0, 0.116, 0);
  bottom.receiveShadow = true;
  group.add(bottom);

  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, wallT, d + 0.02), mat.cabinetMetal);
  top.position.set(0, h - wallT * 0.5, 0);
  top.castShadow = true;
  group.add(top);

  // Interior steel shelves (items sit visibly on top of these!)
  const shelfMid = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2, 0.024, d - 0.08), mat.darkSteel);
  shelfMid.position.set(0, 1.24, -0.02);
  shelfMid.receiveShadow = true;
  group.add(shelfMid);

  const shelfLow = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2, 0.024, d - 0.08), mat.darkSteel);
  shelfLow.position.set(0, 0.72, -0.02);
  shelfLow.receiveShadow = true;
  group.add(shelfLow);

  const makeDoorPivot = (side: -1 | 1) => {
    const doorW = w * 0.5 - 0.022;
    const doorH = h - 0.17;
    const pivot = new THREE.Group();
    pivot.position.set(side * (w * 0.5 - 0.018), 0.12 + doorH * 0.5, d * 0.5);
    group.add(pivot);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.024), mat.paintedMetal);
    slab.position.set(-side * (doorW * 0.5), 0, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    pivot.add(slab);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.17, 8), mat.chrome);
    handle.position.set(-side * (doorW - 0.06), 0.08, 0.028);
    pivot.add(handle);

    for (let v = 0; v < 4; v++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.012), mat.darkSteel);
      slat.position.set(-side * (doorW * 0.5), 0.68 - v * 0.036, 0.016);
      pivot.add(slat);
    }

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, doorH, 0.18),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.position.set(-side * (doorW * 0.5), 0, 0.02);
    pivot.add(hit);

    return { pivot, hit };
  };

  const left = makeDoorPivot(-1);
  const right = makeDoorPivot(1);

  return {
    group,
    leftDoorPivot: left.pivot,
    rightDoorPivot: right.pivot,
    leftDoorHit: left.hit,
    rightDoorHit: right.hit,
    shelfMidWorldLocal: new THREE.Vector3(-0.18, 1.255, 0.04),
    shelfLowWorldLocal: new THREE.Vector3(0.22, 0.735, 0.04),
  };
}

/**
 * Openable Nightstand with sliding top drawer exposing the brass Room 404 key inside.
 */
export function createOpenableNightstand(mat: MaterialPalette): {
  group: THREE.Group;
  drawerGroup: THREE.Group;
  drawerHit: THREE.Mesh;
  itemMountLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  addContactShadow(group, mat.contactShadow, 0.74, 0.74);

  const w = 0.5;
  const d = 0.46;
  const h = 0.76;

  // Feet
  for (const [fx, fz] of [
    [-w * 0.42, -d * 0.4],
    [w * 0.42, -d * 0.4],
    [-w * 0.42, d * 0.4],
    [w * 0.42, d * 0.4],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 8), mat.chrome);
    leg.position.set(fx, 0.05, fz);
    group.add(leg);
  }

  // Lower closed cabinet body
  const lower = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.34, d), mat.paintedMetal);
  lower.position.y = 0.1 + (h - 0.34) * 0.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  group.add(lower);

  // Side walls framing the upper open drawer cavity
  const cavityH = 0.2;
  const cavityY = h - 0.04 - cavityH * 0.5;
  const sL = new THREE.Mesh(new THREE.BoxGeometry(0.03, cavityH, d), mat.paintedMetal);
  sL.position.set(-w * 0.5 + 0.015, cavityY, 0);
  group.add(sL);
  const sR = new THREE.Mesh(new THREE.BoxGeometry(0.03, cavityH, d), mat.paintedMetal);
  sR.position.set(w * 0.5 - 0.015, cavityY, 0);
  group.add(sR);
  const sBack = new THREE.Mesh(new THREE.BoxGeometry(w, cavityH, 0.03), mat.darkSteel);
  sBack.position.set(0, cavityY, -d * 0.5 + 0.015);
  group.add(sBack);

  // Top overhanging lid
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.03, d + 0.04), mat.darkSteel);
  top.position.y = h - 0.015;
  group.add(top);

  // Sliding drawer box
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(0, cavityY - 0.01, 0);
  group.add(drawerGroup);

  const dw = w - 0.08;
  const dd = d - 0.08;
  const dFloor = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.018, dd), mat.wood);
  dFloor.position.y = -0.058;
  drawerGroup.add(dFloor);
  const dSideL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, dd), mat.wood);
  dSideL.position.set(-dw * 0.5 + 0.009, 0, 0);
  drawerGroup.add(dSideL);
  const dSideR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, dd), mat.wood);
  dSideR.position.set(dw * 0.5 - 0.009, 0, 0);
  drawerGroup.add(dSideR);
  const dBack = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.12, 0.018), mat.wood);
  dBack.position.set(0, 0, -dd * 0.5 + 0.009);
  drawerGroup.add(dBack);

  const front = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.16, 0.024), mat.cabinetMetal);
  front.position.set(0, 0, d * 0.5 - 0.006);
  front.castShadow = true;
  drawerGroup.add(front);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), mat.chrome);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 0, d * 0.5 + 0.024);
  drawerGroup.add(handle);

  const drawerHit = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.24, 0.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  drawerHit.position.set(0, 0, d * 0.5 + 0.02);
  drawerGroup.add(drawerHit);

  // Water glass & pill bottle on top
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.095, 14, 1, true), mat.clearGlass);
  glass.position.set(0.11, h + 0.048, 0.04);
  group.add(glass);

  const pill = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.068, 12), mat.amberGlass);
  pill.position.set(-0.1, h + 0.034, -0.05);
  group.add(pill);

  return {
    group,
    drawerGroup,
    drawerHit,
    itemMountLocal: new THREE.Vector3(0, -0.044, 0.03),
  };
}

/**
 * Medical utility table WITH a real sliding under-table drawer holding the secret code note (4072) & spare battery.
 */
export function createOpenableMedicalTable(mat: MaterialPalette): {
  group: THREE.Group;
  noteInteractMesh: THREE.Mesh;
  drawerGroup: THREE.Group;
  drawerHit: THREE.Mesh;
  noteMountLocal: THREE.Vector3;
  batteryMountLocal: THREE.Vector3;
} {
  const base = createMedicalTable(mat);
  const g = base.group;

  // Under-table drawer frame rails
  const frameY = 0.75;
  const dw = 0.56;
  const dd = 0.48;
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.13, dd), mat.darkSteel);
  railL.position.set(-dw * 0.5 - 0.012, frameY, 0.08);
  g.add(railL);
  const railR = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.13, dd), mat.darkSteel);
  railR.position.set(dw * 0.5 + 0.012, frameY, 0.08);
  g.add(railR);

  // Sliding drawer box
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(0, frameY, 0.08);
  g.add(drawerGroup);

  const dFloor = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.018, dd), mat.paintedMetal);
  dFloor.position.y = -0.052;
  drawerGroup.add(dFloor);
  const dSideL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, dd), mat.paintedMetal);
  dSideL.position.set(-dw * 0.5 + 0.009, 0, 0);
  drawerGroup.add(dSideL);
  const dSideR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, dd), mat.paintedMetal);
  dSideR.position.set(dw * 0.5 - 0.009, 0, 0);
  drawerGroup.add(dSideR);
  const dBack = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.1, 0.018), mat.paintedMetal);
  dBack.position.set(0, 0, -dd * 0.5 + 0.009);
  drawerGroup.add(dBack);

  const front = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.03, 0.12, 0.024), mat.cabinetMetal);
  front.position.set(0, 0, dd * 0.5 + 0.006);
  front.castShadow = true;
  drawerGroup.add(front);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8), mat.chrome);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 0, dd * 0.5 + 0.034);
  drawerGroup.add(handle);

  const drawerHit = new THREE.Mesh(
    new THREE.BoxGeometry(dw + 0.06, 0.18, 0.22),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  drawerHit.position.set(0, 0, dd * 0.5 + 0.04);
  drawerGroup.add(drawerHit);

  return {
    group: g,
    noteInteractMesh: base.noteInteractMesh,
    drawerGroup,
    drawerHit,
    noteMountLocal: new THREE.Vector3(-0.11, -0.038, 0.06),
    batteryMountLocal: new THREE.Vector3(0.14, -0.04, 0.05),
  };
}

/**
 * Wall-mounted digital keypad panel beside Door 406.
 */
export function createKeypadBox(mat: MaterialPalette): {
  group: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.05), mat.darkSteel);
  group.add(housing);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x0b2419, emissive: 0x164a33, emissiveIntensity: 0.7 }),
  );
  screen.position.set(0, 0.065, 0.027);
  group.add(screen);

  // Tiny button grid
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.012), mat.paintedMetal);
      btn.position.set((c - 1) * 0.034, -0.005 - r * 0.034, 0.028);
      group.add(btn);
    }
  }

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xff4433,
    emissive: 0xff2211,
    emissiveIntensity: 1.4,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), ledMat);
  led.position.set(0.05, 0.098, 0.028);
  group.add(led);

  return { group, ledMat };
}

/**
 * Grand multi-story abandoned hospital exterior at night for the 18-second intro cutscene:
 * main concrete wings, portico entrance, dozens of instanced dark windows, moonlight,
 * iron perimeter fence, dead trees, and swaying grass tufts.
 */
export function createHospitalExterior(mat: MaterialPalette): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x2a3130,
    roughness: 0.92,
    metalness: 0.05,
  });
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x121815,
    roughness: 0.98,
    metalness: 0.0,
  });
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f1e,
    roughness: 0.85,
    metalness: 0.08,
  });
  disposables.push(concreteMat, groundMat, roadMat);

  // Expansive night lawn ground & paved walkway
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 90), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const walkway = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 34), roadMat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.02, 16);
  group.add(walkway);

  // Main 4-story Hospital Central Block + Left/Right Wings
  const centerBlock = new THREE.Mesh(new THREE.BoxGeometry(24, 15.5, 11), concreteMat);
  centerBlock.position.set(0, 7.75, -5.5);
  group.add(centerBlock);

  for (const sx of [-18.5, 18.5]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(14, 12.2, 9.2), concreteMat);
    wing.position.set(sx, 6.1, -3.6);
    group.add(wing);

    const wingCornice = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.65, 9.8), mat.darkSteel);
    wingCornice.position.set(sx, 12.4, -3.6);
    group.add(wingCornice);
  }

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.75, 11.6), mat.darkSteel);
  cornice.position.set(0, 15.75, -5.5);
  group.add(cornice);

  // Covered concrete entrance portico & columns
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.7, 5.2), mat.darkSteel);
  porticoRoof.position.set(0, 4.4, 2.3);
  group.add(porticoRoof);
  for (const cx of [-3.6, 3.6]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 0.65), concreteMat);
    col.position.set(cx, 2.2, 4.3);
    group.add(col);
  }
  // Entrance warm dim overhang bulb casting eerie cone over walkway
  const entryGlow = new THREE.PointLight(0xd99b66, 3.8, 12, 1.5);
  entryGlow.position.set(0, 3.8, 3.2);
  group.add(entryGlow);

  // Double dark entrance doors
  const entDoors = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.1, 0.25), mat.darkSteel);
  entDoors.position.set(0, 1.55, 0.08);
  group.add(entDoors);

  // Illuminated rooftop red medical cross emblem
  const crossMat = new THREE.MeshBasicMaterial({ color: 0xcc2c2c });
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.3, 0.25), crossMat);
  crossV.position.set(0, 17.5, -0.3);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 0.25), crossMat);
  crossH.position.set(0, 17.5, -0.3);
  group.add(crossV, crossH);
  const crossGlow = new THREE.PointLight(0xd63630, 5.5, 16, 1.5);
  crossGlow.position.set(0, 17.5, 1.5);
  group.add(crossGlow);
  disposables.push(crossMat);

  // Instanced Recessed Windows across facade (some faintly lit with cold moonlight/amber)
  const winGeo = new THREE.PlaneGeometry(1.55, 1.95);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const winPositions: { x: number; y: number; z: number; tint: number }[] = [];
  for (let floor = 0; floor < 4; floor++) {
    const wy = 3.2 + floor * 3.35;
    for (let col = -4; col <= 4; col++) {
      if (floor === 0 && Math.abs(col) <= 1) continue;
      const lit = (floor === 2 && col === -2) || (floor === 1 && col === 3) || (floor === 3 && col === 1);
      winPositions.push({
        x: col * 2.45,
        y: wy,
        z: 0.06,
        tint: lit ? 0x557388 : 0x0a1116,
      });
    }
  }
  for (const sx of [-18.5, 18.5]) {
    for (let floor = 0; floor < 3; floor++) {
      const wy = 3.0 + floor * 3.25;
      for (let col = -2; col <= 2; col++) {
        const lit = floor === 1 && ((sx < 0 && col === 1) || (sx > 0 && col === -1));
        winPositions.push({
          x: sx + col * 2.4,
          y: wy,
          z: 1.06,
          tint: lit ? 0x5b4c38 : 0x090f14,
        });
      }
    }
  }
  const winInst = new THREE.InstancedMesh(winGeo, winMat, winPositions.length);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  winPositions.forEach((wp, i) => {
    dummy.position.set(wp.x, wp.y, wp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    winInst.setMatrixAt(i, dummy.matrix);
    cTmp.setHex(wp.tint);
    winInst.setColorAt(i, cTmp);
  });
  winInst.instanceMatrix.needsUpdate = true;
  if (winInst.instanceColor) winInst.instanceColor.needsUpdate = true;
  winInst.computeBoundingSphere();
  group.add(winInst);
  disposables.push(winGeo, winMat);

  // Full moon behind the hospital roof
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 32),
    new THREE.MeshBasicMaterial({ color: 0xdcebf8, fog: false }),
  );
  moonDisc.position.set(-14, 26, -34);
  group.add(moonDisc);

  // Cool moonlight key illuminating facade & grass
  const extMoon = new THREE.DirectionalLight(0x8bb6df, 1.35);
  extMoon.position.set(-22, 28, 22);
  group.add(extMoon);

  // Perimeter wrought-iron fence with gate gap along walkway
  for (let fx = -24; fx <= 24; fx += 0.85) {
    if (Math.abs(fx) < 3.6) continue;
    const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.25, 6), mat.darkSteel);
    picket.position.set(fx, 1.12, 16.8);
    group.add(picket);
  }
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.08, 0.08), mat.darkSteel);
    rail.position.set(sx * 13.8, 1.9, 16.8);
    group.add(rail);
  }

  // Silhouetted dead trees flanking the grounds
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x161a18, roughness: 0.96 });
  disposables.push(treeMat);
  const treeCoords: [number, number, number][] = [
    [-11.5, 11.2, 1.15],
    [-16.2, 8.6, 1.3],
    [10.8, 12.1, 1.0],
    [15.4, 9.2, 1.25],
    [-7.8, 19.5, 0.95],
    [8.6, 18.8, 1.1],
  ];
  for (const [tx, tz, s] of treeCoords) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.34 * s, 6.2 * s, 7), treeMat);
    trunk.position.set(tx, 3.0 * s, tz);
    group.add(trunk);
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + tx;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.1 * s, 3.2 * s, 5), treeMat);
      branch.position.set(
        tx + Math.cos(ang) * 0.95 * s,
        (4.2 + b * 0.55) * s,
        tz + Math.sin(ang) * 0.95 * s,
      );
      branch.rotation.z = Math.cos(ang) * 0.65;
      branch.rotation.x = Math.sin(ang) * 0.65;
      group.add(branch);
    }
  }

  // Instanced grass tufts across lawn
  const tuftGeo = new THREE.ConeGeometry(0.16, 0.65, 5);
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x1a261e, roughness: 0.95 });
  const tuftCount = 260;
  const grass = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  for (let i = 0; i < tuftCount; i++) {
    const gx = (Math.random() - 0.5) * 44;
    if (Math.abs(gx) < 3.6) continue;
    const gz = 3 + Math.random() * 24;
    const sc = 0.6 + Math.random() * 1.1;
    dummy.position.set(gx, 0.28 * sc, gz);
    dummy.rotation.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.2);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
  grass.computeBoundingSphere();
  group.add(grass);
  disposables.push(tuftGeo, tuftMat);

  return {
    group,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

