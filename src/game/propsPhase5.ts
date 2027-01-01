import * as THREE from 'three';
import { MaterialPalette } from './props';

let sharedCrateGeo: THREE.BoxGeometry | null = null;
let sharedCrateMat: THREE.MeshStandardMaterial | null = null;
let sharedBloodDecalTex: THREE.CanvasTexture | null = null;

function getSharedCrateResources(): {
  geo: THREE.BoxGeometry;
  mat: THREE.MeshStandardMaterial;
} {
  if (!sharedCrateGeo) sharedCrateGeo = new THREE.BoxGeometry(0.42, 0.3, 0.36);
  if (!sharedCrateMat) {
    sharedCrateMat = new THREE.MeshStandardMaterial({
      color: 0x5c4c3a,
      roughness: 0.9,
      metalness: 0.04,
    });
  }
  return { geo: sharedCrateGeo, mat: sharedCrateMat };
}

/**
 * Shared procedural blood splatter / footprint decal texture for floor & wall trails.
 */
export function getSharedBloodDecalTexture(): THREE.CanvasTexture {
  if (sharedBloodDecalTex) return sharedBloodDecalTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Dark dried crimson main smear
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 108);
  grad.addColorStop(0, 'rgba(92, 10, 10, 0.9)');
  grad.addColorStop(0.55, 'rgba(66, 8, 8, 0.65)');
  grad.addColorStop(1, 'rgba(40, 4, 4, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(128, 128, 88, 62, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Scattered droplets
  ctx.fillStyle = 'rgba(82, 8, 8, 0.78)';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + Math.sin(i * 3.1) * 0.4;
    const r = 46 + ((i * 19) % 58);
    const sz = 4 + ((i * 7) % 14);
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.85, sz, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  sharedBloodDecalTex = tex;
  return tex;
}

/**
 * Generates an eerie blood/paint wall mural clue texture showing one ordered digit of the Basement stair code.
 */
export function createWallBloodMuralTexture(orderNum: number, digit: string, symbol: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Subtle dark grime wash behind mural
  const bg = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
  bg.addColorStop(0, 'rgba(46, 6, 6, 0.62)');
  bg.addColorStop(1, 'rgba(18, 2, 2, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Dripping vertical blood streaks
  ctx.fillStyle = 'rgba(138, 16, 16, 0.72)';
  for (let i = 0; i < 14; i++) {
    const x = 90 + i * 26;
    const h = 45 + ((i * 53) % 140);
    ctx.fillRect(x, 120, 4 + (i % 4), h);
  }

  // Painted eerie circular seal
  ctx.strokeStyle = 'rgba(175, 22, 20, 0.85)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 260, 148, 0, Math.PI * 2);
  ctx.stroke();

  // Order marker at top (e.g. I, II, III, IV)
  const romans = ['I', 'II', 'III', 'IV'];
  ctx.fillStyle = '#e09c96';
  ctx.font = 'bold 42px serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${romans[orderNum - 1] ?? orderNum} · ${symbol}`, 256, 92);

  // Huge bold blood-painted digit
  ctx.fillStyle = '#d4221e';
  ctx.font = 'bold 240px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(digit, 256, 275);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Animated running water stream + sink splash + floor puddle for open faucets!
 */
export function createRunningWaterEffect(): {
  group: THREE.Group;
  streamMesh: THREE.Mesh;
  puddleMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const streamMat = new THREE.MeshStandardMaterial({
    color: 0xaadfff,
    transparent: true,
    opacity: 0.62,
    roughness: 0.1,
    metalness: 0.1,
  });
  const streamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.017, 0.16, 8), streamMat);
  streamMesh.position.set(0, -0.08, 0);
  group.add(streamMesh);

  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x3b6c88,
    transparent: true,
    opacity: 0.56,
    roughness: 0.08,
    metalness: 0.75,
  });
  const puddleMesh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), puddleMat);
  puddleMesh.rotation.x = -Math.PI / 2;
  puddleMesh.position.set(0, -0.96, 0.35);
  group.add(puddleMesh);

  return { group, streamMesh, puddleMesh };
}

/**
 * Operating Room Furnishing:
 * Hollow stainless steel operating table (hiding underneath!), overhead circular surgical lamp,
 * surgical instrument tray, and optional wall safe (`safe_or`).
 */
export function createOperatingRoomFurnishing(mat: MaterialPalette): {
  group: THREE.Group;
  tableMesh: THREE.Object3D;
  trayDrawerPivot: THREE.Group;
  trayDrawerHit: THREE.Mesh;
  itemMountLocal: THREE.Vector3;
} {
  const group = new THREE.Group();

  // Operating Table (centered, hollow underneath so player can crawl under to hide!)
  const tableGroup = new THREE.Group();
  const steelMat = mat.surgicalSteel;
  const padMat = new THREE.MeshStandardMaterial({ color: 0x263836, roughness: 0.55 });
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.78), steelMat);
  topSlab.position.y = 0.86;
  tableGroup.add(topSlab);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.07, 0.72), padMat);
  pad.position.y = 0.935;
  tableGroup.add(pad);
  // 4 corner legs leaving wide open hiding gap underneath!
  for (const sx of [-0.88, 0.88]) {
    for (const sz of [-0.3, 0.3]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.86, 8), mat.chrome);
      leg.position.set(sx, 0.43, sz);
      tableGroup.add(leg);
    }
  }
  const tableHit = new THREE.Mesh(
    new THREE.BoxGeometry(2.18, 0.96, 0.86),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  tableHit.position.y = 0.48;
  tableGroup.add(tableHit);
  tableGroup.position.set(-0.4, 0, 0.15);
  group.add(tableGroup);

  // Overhead Circular Surgical Lamp Arm (iconic Outlast / RE visual silhouette!)
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.45, 10), mat.darkSteel);
  armBase.position.set(-0.4, 3.05, 0.15);
  group.add(armBase);
  const lampRing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.11, 20), steelMat);
  lampRing.position.set(-0.4, 2.38, 0.15);
  group.add(lampRing);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xd8f0f2,
    emissive: 0x5aa4b0,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10), bulbMat);
    bulb.position.set(-0.4 + Math.cos(a) * 0.34, 2.31, 0.15 + Math.sin(a) * 0.34);
    group.add(bulb);
  }

  // Rolling Surgical Instrument Cart with openable drawer!
  const cartX = 1.25;
  const cartZ = -0.35;
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.78, 0.46), steelMat);
  cartBody.position.set(cartX, 0.46, cartZ);
  group.add(cartBody);
  const trayTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.52), mat.chrome);
  trayTop.position.set(cartX, 0.87, cartZ);
  group.add(trayTop);
  // Scalpel & forceps silhouettes
  for (const ix of [-0.16, 0.0, 0.16]) {
    const tool = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.22), mat.chrome);
    tool.position.set(cartX + ix, 0.895, cartZ);
    group.add(tool);
  }

  const trayDrawerPivot = new THREE.Group();
  trayDrawerPivot.position.set(cartX, 0.68, cartZ + 0.04);
  group.add(trayDrawerPivot);
  const dSlab = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.36), mat.cabinetMetal);
  trayDrawerPivot.add(dSlab);
  const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), mat.chrome);
  dHandle.rotation.z = Math.PI / 2;
  dHandle.position.set(0, 0, 0.2);
  trayDrawerPivot.add(dHandle);
  const trayDrawerHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.18, 0.26),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  trayDrawerHit.position.set(0, 0, 0.18);
  trayDrawerPivot.add(trayDrawerHit);

  return {
    group,
    tableMesh: tableHit,
    trayDrawerPivot,
    trayDrawerHit,
    itemMountLocal: new THREE.Vector3(0, 0.03, 0.05),
  };
}

/**
 * Emergency Bay / ER Furnishing:
 * Wheeled gurney, torn hanging privacy curtain, crash cart / defibrillator monitor.
 */
export function createEmergencyBayFurnishing(mat: MaterialPalette): {
  group: THREE.Group;
  crashDrawerGroup: THREE.Group;
  crashDrawerHit: THREE.Mesh;
  itemMountLocal: THREE.Vector3;
} {
  const group = new THREE.Group();

  // Wheeled ER Gurney
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.12, 0.72), mat.paintedMetal);
  gTop.position.set(-0.9, 0.76, 0.2);
  group.add(gTop);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.08, 0.66),
    new THREE.MeshStandardMaterial({ color: 0x4b534f, roughness: 0.92 }),
  );
  mattress.position.set(-0.9, 0.86, 0.2);
  group.add(mattress);
  for (const sx of [-1.72, -0.08]) {
    for (const sz of [-0.08, 0.48]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8), mat.chrome);
      leg.position.set(sx, 0.38, sz);
      group.add(leg);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), mat.rubber);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(sx, 0.06, sz);
      group.add(wheel);
    }
  }

  // Torn Hanging Privacy Curtain Rail
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.2, 8), mat.chrome);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(-0.9, 2.35, -0.62);
  group.add(rail);
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x5c726d,
    roughness: 0.96,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const h = 1.65 - (i % 2) * 0.45;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.46, h), curtainMat);
    panel.position.set(-1.6 + i * 0.48, 2.35 - h * 0.5, -0.62);
    panel.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.14;
    group.add(panel);
  }

  // Red Crash Cart / Defibrillator Unit with openable top drawer!
  const redMat = new THREE.MeshStandardMaterial({ color: 0x6b2420, roughness: 0.52, metalness: 0.3 });
  const cartX = 1.25;
  const cartZ = -0.3;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.5), redMat);
  body.position.set(cartX, 0.5, cartZ);
  group.add(body);
  const defib = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.26), mat.darkSteel);
  defib.position.set(cartX, 1.08, cartZ);
  group.add(defib);

  const crashDrawerGroup = new THREE.Group();
  crashDrawerGroup.position.set(cartX, 0.78, cartZ + 0.05);
  group.add(crashDrawerGroup);
  const dFront = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.4), mat.cabinetMetal);
  crashDrawerGroup.add(dFront);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.03), mat.chrome);
  handle.position.set(0, 0, 0.22);
  crashDrawerGroup.add(handle);
  const crashDrawerHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.2, 0.28),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  crashDrawerHit.position.set(0, 0, 0.2);
  crashDrawerGroup.add(crashDrawerHit);

  return {
    group,
    crashDrawerGroup,
    crashDrawerHit,
    itemMountLocal: new THREE.Vector3(0, 0.02, 0.06),
  };
}

/**
 * Reception / Nurse Station Furnishing:
 * Long multi-drawer wooden counter (3 independent openable drawers!), swivel chair, scattered files, CRT monitor.
 */
export function createNurseStationFurnishing(mat: MaterialPalette): {
  group: THREE.Group;
  drawers: { group: THREE.Group; hit: THREE.Mesh; mount: THREE.Vector3 }[];
} {
  const group = new THREE.Group();
  const w = 2.6;
  const h = 0.88;
  const d = 0.72;

  const counter = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.wood);
  counter.position.set(0, h * 0.5, -0.3);
  group.add(counter);

  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.05, d + 0.12), mat.darkSteel);
  top.position.set(0, h + 0.025, -0.3);
  group.add(top);

  // Vintage CRT monitor silhouette + scattered folders
  const crt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.38), mat.darkSteel);
  crt.position.set(-0.75, h + 0.23, -0.35);
  group.add(crt);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x162a24, emissive: 0x0c3828, emissiveIntensity: 0.45 }),
  );
  screen.position.set(-0.75, h + 0.23, -0.155);
  group.add(screen);

  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.3), mat.paper);
    f.position.set(0.1 + i * 0.26, h + 0.06, -0.28 + (i % 2) * 0.08);
    f.rotation.y = (i - 1.5) * 0.2;
    group.add(f);
  }

  // Swivel desk chair silhouette
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.48), mat.rubber);
  seat.position.set(0.2, 0.48, -1.05);
  group.add(seat);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 8), mat.chrome);
  post.position.set(0.2, 0.24, -1.05);
  group.add(post);

  // 3 Openable Wooden Sliding Drawers along the front of the nurse counter!
  const drawers: { group: THREE.Group; hit: THREE.Mesh; mount: THREE.Vector3 }[] = [];
  for (const dx of [-0.78, 0, 0.78]) {
    const dg = new THREE.Group();
    dg.position.set(dx, h - 0.16, -0.02);
    group.add(dg);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.38), mat.wood);
    dg.add(box);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), mat.chrome);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 0, 0.21);
    dg.add(handle);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.2, 0.24),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.position.set(0, 0, 0.2);
    dg.add(hit);
    drawers.push({ group: dg, hit, mount: new THREE.Vector3(0, 0.02, 0.04) });
  }

  return { group, drawers };
}

/**
 * Instanced High-Density Storage Shelf Bank for Pharmacy/Archive rooms (single GPU draw call for all boxes!).
 */
export function createArchiveShelfInstanced(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  const w = 1.9;
  const d = 0.56;
  const h = 2.25;

  for (const sx of [-w * 0.48, w * 0.48]) {
    for (const sz of [-d * 0.46, d * 0.46]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.045), mat.darkSteel);
      post.position.set(sx, h * 0.5, sz);
      group.add(post);
    }
  }
  const levels = [0.22, 0.72, 1.22, 1.72, 2.16];
  for (const sy of levels) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), mat.paintedMetal);
    shelf.position.y = sy;
    group.add(shelf);
  }

  const { geo, mat: crateMat } = getSharedCrateResources();
  const boxPositions: [number, number, number][] = [];
  for (let li = 0; li < 4; li++) {
    const sy = levels[li] + 0.165;
    for (let xi = -1; xi <= 1; xi++) {
      if ((li + xi + 3) % 4 === 0) continue; // occasional gap for realism
      boxPositions.push([xi * 0.54, sy, (li % 2 === 0 ? 1 : -1) * 0.04]);
    }
  }
  const inst = new THREE.InstancedMesh(geo, crateMat, boxPositions.length);
  const dummy = new THREE.Object3D();
  boxPositions.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.y = (i % 3 - 1) * 0.12;
    dummy.scale.set(0.9 + (i % 2) * 0.18, 0.85 + (i % 3) * 0.16, 1.0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  group.add(inst);
  return group;
}

/**
 * Twin Corridor Steel Locker Bank (searchable & hideable right in hospital hallways!).
 */
export function createCorridorLockerBank(mat: MaterialPalette): {
  group: THREE.Group;
  doorPivots: THREE.Group[];
  doorHits: THREE.Mesh[];
  itemMounts: THREE.Vector3[];
} {
  const group = new THREE.Group();
  const lockerW = 0.58;
  const h = 2.02;
  const d = 0.48;
  const count = 2;
  const doorPivots: THREE.Group[] = [];
  const doorHits: THREE.Mesh[] = [];
  const itemMounts: THREE.Vector3[] = [];

  for (let i = 0; i < count; i++) {
    const lx = (i - 0.5) * (lockerW + 0.03);
    const back = new THREE.Mesh(new THREE.BoxGeometry(lockerW, h, 0.03), mat.cabinetMetal);
    back.position.set(lx, h * 0.5, -d * 0.5);
    group.add(back);
    const top = new THREE.Mesh(new THREE.BoxGeometry(lockerW, 0.03, d), mat.paintedMetal);
    top.position.set(lx, h, 0);
    group.add(top);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(lockerW, 0.04, d), mat.darkSteel);
    bot.position.set(lx, 0.02, 0);
    group.add(bot);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, h, d), mat.paintedMetal);
      side.position.set(lx + sx * lockerW * 0.5, h * 0.5, 0);
      group.add(side);
    }
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(lockerW - 0.05, 0.025, d - 0.05), mat.darkSteel);
    shelf.position.set(lx, 1.05, 0);
    group.add(shelf);

    const pivot = new THREE.Group();
    pivot.position.set(lx - lockerW * 0.5, h * 0.5, d * 0.5);
    group.add(pivot);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(lockerW - 0.02, h - 0.06, 0.025), mat.cabinetMetal);
    slab.position.set(lockerW * 0.5, 0, 0);
    pivot.add(slab);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.04), mat.chrome);
    handle.position.set(lockerW - 0.08, 0, 0.025);
    pivot.add(handle);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(lockerW, h, 0.22),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.position.set(lockerW * 0.5, 0, 0.02);
    pivot.add(hit);

    doorPivots.push(pivot);
    doorHits.push(hit);
    itemMounts.push(new THREE.Vector3(lx, 1.08, 0.02));
  }

  return { group, doorPivots, doorHits, itemMounts };
}
