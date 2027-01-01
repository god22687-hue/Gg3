import * as THREE from 'three';
import { ItemKind } from './types';
import { createItemMesh, MaterialPalette } from './props';
import { createPhase3ItemMesh } from './propsPhase3';
import { createPhase4ItemMesh } from './phase4Systems';
import { createRedFlashlightMesh } from './bossAndHorror';

/**
 * Color-coded key tints so players can distinguish Floor/Wing/Exit keys instantly in flashlight beams.
 */
const KEY_COLORS: Record<string, { color: number; emissive: number }> = {
  key_404: { color: 0xcda44a, emissive: 0x423008 },
  key_wing_4w: { color: 0x5ca698, emissive: 0x103630 },
  key_stair_4: { color: 0xd46d59, emissive: 0x3f120c },
  key_stair_3: { color: 0x7ea6cf, emissive: 0x14263b },
  key_stair_2: { color: 0xb68cc9, emissive: 0x2e1738 },
  key_roof_boss: { color: 0xffd24c, emissive: 0x7a4800 },
  key_exit: { color: 0xe6d36a, emissive: 0x4f430b },
  nurse_key: { color: 0xe384b4, emissive: 0x44122c },
};

/**
 * Extended physical 3D pickable item mesh factory supporting all Phase 1–4 items.
 */
export function createPhase2ItemMesh(
  kind: ItemKind,
  mat: MaterialPalette,
  codeNoteTex?: THREE.CanvasTexture,
): THREE.Group {
  if (kind === 'flashlight' || kind === 'battery' || kind === 'code_note') {
    return createItemMesh(kind, mat, codeNoteTex);
  }
  if (kind === 'red_flashlight') return createRedFlashlightMesh();
  const p3 = createPhase3ItemMesh(kind, mat);
  if (p3) return p3;
  const p4 = createPhase4ItemMesh(kind, mat);
  if (p4) return p4;

  const g = new THREE.Group();

  if (kind === 'screwdriver') {
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0xb6422c,
      roughness: 0.55,
      metalness: 0.12,
    });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.13, 12), handleMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(-0.06, 0.022, 0);
    grip.castShadow = true;
    g.add(grip);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.018, 10), mat.rubber);
    collar.rotation.z = Math.PI / 2;
    collar.position.set(0.008, 0.022, 0);
    g.add(collar);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.15, 8), mat.chrome);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.085, 0.022, 0);
    g.add(shaft);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.004, 0.014), mat.surgicalSteel);
    tip.position.set(0.16, 0.022, 0);
    g.add(tip);
  } else if (kind === 'crowbar') {
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d28,
      roughness: 0.52,
      metalness: 0.72,
    });
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.018, -0.02),
      new THREE.Vector3(-0.2, 0.018, 0.025),
      new THREE.Vector3(0.14, 0.018, 0.0),
      new THREE.Vector3(0.24, 0.018, 0.015),
      new THREE.Vector3(0.27, 0.018, 0.075),
    ]);
    const bar = new THREE.Mesh(new THREE.TubeGeometry(barCurve, 18, 0.013, 8, false), ironMat);
    bar.castShadow = true;
    g.add(bar);

    const pry = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.032), mat.chrome);
    pry.position.set(-0.25, 0.018, -0.03);
    pry.rotation.y = 0.6;
    g.add(pry);
  } else if (kind === 'axe') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5d3b22, roughness: 0.78 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0x9b1f1c, roughness: 0.38, metalness: 0.62 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.72, 8), woodMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.04, 0.03, 0);
    g.add(handle);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.026, 0.24), redMat);
    blade.position.set(0.24, 0.03, 0.07);
    g.add(blade);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.035), mat.chrome);
    edge.position.set(0.24, 0.03, 0.19);
    g.add(edge);
  } else if (kind === 'bat') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8d6338, roughness: 0.62 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.85 });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.022, 0.62, 10), woodMat);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.05, 0.035, 0);
    g.add(barrel);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.023, 0.2, 10), gripMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(-0.26, 0.035, 0);
    g.add(grip);
  } else if (kind === 'knife') {
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x241e1b, roughness: 0.75 });
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.026, 0.036), handleMat);
    grip.position.set(-0.08, 0.02, 0);
    g.add(grip);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.082), mat.chrome);
    guard.position.set(-0.01, 0.02, 0);
    g.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.042), mat.surgicalSteel);
    blade.position.set(0.11, 0.02, 0);
    g.add(blade);
  } else if (kind === 'uv_flashlight') {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x261a36,
      roughness: 0.42,
      metalness: 0.72,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.2, 12), bodyMat);
    body.rotation.z = Math.PI / 2;
    body.position.set(-0.02, 0.03, 0);
    g.add(body);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.026, 0.06, 12), bodyMat);
    head.rotation.z = Math.PI / 2;
    head.position.set(0.095, 0.03, 0);
    g.add(head);
    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.032, 12),
      new THREE.MeshStandardMaterial({
        color: 0xb76eff,
        emissive: 0x9028ff,
        emissiveIntensity: 2.2,
      }),
    );
    lens.rotation.y = Math.PI / 2;
    lens.position.set(0.126, 0.03, 0);
    g.add(lens);
  } else if (kind === 'spray_paint') {
    const canMat = new THREE.MeshStandardMaterial({
      color: 0xb82424,
      roughness: 0.34,
      metalness: 0.65,
    });
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.18, 12), canMat);
    can.position.set(0, 0.09, 0);
    g.add(can);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.022, 12), mat.chrome);
    rim.position.set(0, 0.175, 0);
    g.add(rim);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.032, 10),
      new THREE.MeshStandardMaterial({ color: 0xe84838, roughness: 0.45 }),
    );
    cap.position.set(0, 0.2, 0);
    g.add(cap);
  } else if (kind === 'fuse') {
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xd8f4e8,
      emissive: 0x3ec488,
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.15,
    });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), glassMat);
    core.rotation.z = Math.PI / 2;
    core.position.set(0, 0.026, 0);
    g.add(core);
    for (const sx of [-0.056, 0.056]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.026, 10), mat.chrome);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(sx, 0.026, 0);
      g.add(cap);
    }
  } else if (kind === 'food_beans' || kind === 'food_tuna' || kind === 'food_pepsi') {
    const isTuna = kind === 'food_tuna';
    const isPepsi = kind === 'food_pepsi';
    const labelColor = isPepsi ? 0x1b4ec4 : isTuna ? 0x327c8c : 0xa64e2a;
    const h = isTuna ? 0.068 : isPepsi ? 0.135 : 0.112;
    const r = isTuna ? 0.048 : 0.038;
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, h, 14),
      new THREE.MeshStandardMaterial({ color: labelColor, roughness: 0.35, metalness: 0.55 }),
    );
    can.position.set(0, h * 0.5, 0);
    g.add(can);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.012, 14), mat.chrome);
    lid.position.set(0, h + 0.002, 0);
    g.add(lid);
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(r + 0.001, r + 0.001, h * 0.24, 14),
      new THREE.MeshStandardMaterial({ color: isPepsi ? 0xd82828 : 0xe4d4b0, roughness: 0.4 }),
    );
    stripe.position.set(0, h * 0.52, 0);
    g.add(stripe);
  } else if (kind === 'food_chicken') {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xa45e2e, roughness: 0.72 }),
    );
    body.scale.set(1.25, 0.72, 0.88);
    body.position.set(0, 0.052, 0);
    g.add(body);
    const bone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.012, 0.075, 8),
      new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.8 }),
    );
    bone.rotation.z = Math.PI / 2;
    bone.position.set(0.088, 0.052, 0);
    g.add(bone);
  } else if (kind === 'distraction_bottle') {
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x3b6e4a,
      roughness: 0.16,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.15, 10), glassMat);
    base.position.set(0, 0.075, 0);
    g.add(base);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.028, 0.09, 10), glassMat);
    neck.position.set(0, 0.19, 0);
    g.add(neck);
  } else if (kind === 'blood_bag') {
    g.add(createBloodBagMesh());
  } else if (kind === 'recall_part') {
    g.add(createRecallPartMesh());
  } else if (kind === 'recall_device') {
    g.add(createRecallDeviceMesh());
  } else {
    // Color-coded brass/steel key
    const tint = KEY_COLORS[kind] ?? KEY_COLORS.key_404;
    const keyMat = new THREE.MeshStandardMaterial({
      color: tint.color,
      roughness: 0.28,
      metalness: 0.9,
      emissive: tint.emissive,
      emissiveIntensity: 0.42,
    });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 10, 18), keyMat);
    bow.rotation.x = Math.PI / 2;
    bow.position.set(-0.052, 0.012, 0);
    g.add(bow);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.105, 10), keyMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.03, 0.012, 0);
    g.add(shaft);

    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.007, 0.025), keyMat);
    tooth1.position.set(0.06, 0.012, 0.015);
    g.add(tooth1);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.007, 0.018), keyMat);
    tooth2.position.set(0.078, 0.012, 0.012);
    g.add(tooth2);
  }

  // Effortless mobile raycast hitbox
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.22, 0.3),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.y = 0.055;
  g.add(hit);

  return g;
}

/**
 * Generates a small procedural code-note texture for any room clue.
 */
export function createDynamicCodeNoteTexture(roomLabel: string, code: string): THREE.CanvasTexture {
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
  ctx.fillText(roomLabel, 128, 52);
  ctx.fillStyle = '#7c1f1c';
  ctx.font = 'bold 64px monospace';
  ctx.fillText(code, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Detailed Hospital Bathroom Fixture Assembly:
 * Ceramic sink pedestal + faucet + mirror + toilet tank/bowl + openable wall medicine cabinet.
 */
export function createBathroomFurnishing(mat: MaterialPalette): {
  group: THREE.Group;
  medDoorPivot: THREE.Group;
  medDoorHit: THREE.Mesh;
  medItemLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  const ceramic = new THREE.MeshStandardMaterial({
    color: 0xaab2ae,
    roughness: 0.28,
    metalness: 0.06,
  });
  const tileDark = new THREE.MeshStandardMaterial({
    color: 0x3a4846,
    roughness: 0.55,
    metalness: 0.1,
  });

  // Ceramic Sink Pedestal (local left-back)
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.72, 12), ceramic);
  ped.position.set(-1.1, 0.36, -0.95);
  group.add(ped);

  const basin = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.44), ceramic);
  basin.position.set(-1.1, 0.78, -0.92);
  group.add(basin);

  const drainHole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 10), mat.darkSteel);
  drainHole.position.set(-1.1, 0.862, -0.9);
  group.add(drainHole);

  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.14, 8), mat.chrome);
  faucetStem.position.set(-1.1, 0.92, -1.08);
  group.add(faucetStem);
  const faucetSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8), mat.chrome);
  faucetSpout.rotation.x = Math.PI / 2;
  faucetSpout.position.set(-1.1, 0.98, -1.01);
  group.add(faucetSpout);

  // Wall Mirror Frame above sink
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.82, 0.04), mat.darkSteel);
  mirrorFrame.position.set(-1.1, 1.56, -1.16);
  group.add(mirrorFrame);

  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.74),
    new THREE.MeshStandardMaterial({
      color: 0x627378,
      roughness: 0.14,
      metalness: 0.86,
    }),
  );
  mirrorGlass.position.set(-1.1, 1.56, -1.135);
  group.add(mirrorGlass);

  // Ceramic Toilet Unit (right-back)
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.38, 12), ceramic);
  tBase.position.set(1.05, 0.19, -0.92);
  group.add(tBase);

  const tBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.08, 14), ceramic);
  tBowl.scale.set(0.95, 1, 1.18);
  tBowl.position.set(1.05, 0.41, -0.88);
  group.add(tBowl);

  const tTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.2), ceramic);
  tTank.position.set(1.05, 0.62, -1.08);
  group.add(tTank);

  const flushHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.02), mat.chrome);
  flushHandle.position.set(0.86, 0.78, -0.97);
  group.add(flushHandle);

  // Privacy partition panel between sink and toilet
  const part = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 1.05), tileDark);
  part.position.set(0.18, 0.96, -0.74);
  group.add(part);

  // Openable Wall Medicine Cabinet (center-left side wall, faces +Z!)
  const cabX = -0.35;
  const cabY = 1.48;
  const cabZ = -1.12;
  const cw = 0.56;
  const ch = 0.68;
  const cd = 0.22;
  const back = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.02), mat.cabinetMetal);
  back.position.set(cabX, cabY, cabZ - cd * 0.5);
  group.add(back);
  const top = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.025, cd), mat.paintedMetal);
  top.position.set(cabX, cabY + ch * 0.5, cabZ);
  group.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.025, cd), mat.paintedMetal);
  bot.position.set(cabX, cabY - ch * 0.5, cabZ);
  group.add(bot);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.04, 0.02, cd - 0.04), mat.darkSteel);
  shelf.position.set(cabX, cabY - 0.04, cabZ);
  group.add(shelf);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.025, ch, cd), mat.paintedMetal);
    side.position.set(cabX + sx * (cw * 0.5), cabY, cabZ);
    group.add(side);
  }

  const medDoorPivot = new THREE.Group();
  medDoorPivot.position.set(cabX - cw * 0.5, cabY, cabZ + cd * 0.5);
  group.add(medDoorPivot);
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.024), mat.paintedMetal);
  doorSlab.position.set(cw * 0.5, 0, 0);
  medDoorPivot.add(doorSlab);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8), mat.chrome);
  handle.position.set(cw - 0.06, 0, 0.026);
  medDoorPivot.add(handle);
  const medDoorHit = new THREE.Mesh(
    new THREE.BoxGeometry(cw + 0.06, ch + 0.06, 0.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  medDoorHit.position.set(cw * 0.5, 0, 0.02);
  medDoorPivot.add(medDoorHit);

  // Floor drain grate
  const drain = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.24), mat.darkSteel);
  drain.position.set(0.0, 0.015, 0.35);
  group.add(drain);

  return {
    group,
    medDoorPivot,
    medDoorHit,
    medItemLocal: new THREE.Vector3(cabX, cabY - 0.025, cabZ + 0.02),
  };
}

/**
 * Doctor's Office Desk with openable sliding drawer, scattered chart papers, and desk lamp silhouette.
 */
export function createOfficeDesk(mat: MaterialPalette): {
  group: THREE.Group;
  drawerGroup: THREE.Group;
  drawerHit: THREE.Mesh;
  itemMountLocal: THREE.Vector3;
} {
  const group = new THREE.Group();
  const w = 1.48;
  const d = 0.74;
  const h = 0.78;

  // Left solid pedestal leg
  const pedL = new THREE.Mesh(new THREE.BoxGeometry(0.36, h, d - 0.08), mat.wood);
  pedL.position.set(-w * 0.34, h * 0.5, 0);
  group.add(pedL);

  // Right steel support legs
  for (const lz of [-d * 0.38, d * 0.38]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, h, 8), mat.darkSteel);
    leg.position.set(w * 0.42, h * 0.5, lz);
    group.add(leg);
  }

  // Tabletop
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, d), mat.wood);
  top.position.y = h;
  group.add(top);

  // Scattered papers + monitor silhouette
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), mat.paper);
  p1.rotation.x = -Math.PI / 2;
  p1.rotation.z = 0.18;
  p1.position.set(-0.22, h + 0.026, 0.08);
  group.add(p1);

  const monBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.18), mat.darkSteel);
  monBase.position.set(0.35, h + 0.032, -0.14);
  group.add(monBase);
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), mat.darkSteel);
  monStand.position.set(0.35, h + 0.11, -0.16);
  group.add(monStand);
  const monScreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.035), mat.darkSteel);
  monScreen.position.set(0.35, h + 0.28, -0.14);
  group.add(monScreen);

  // Openable sliding center drawer
  const dw = 0.58;
  const dd = 0.46;
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(0.1, h - 0.11, 0.06);
  group.add(drawerGroup);

  const dFloor = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.018, dd), mat.wood);
  dFloor.position.y = -0.05;
  drawerGroup.add(dFloor);
  for (const sx of [-1, 1]) {
    const dSide = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, dd), mat.wood);
    dSide.position.set(sx * (dw * 0.5 - 0.009), 0, 0);
    drawerGroup.add(dSide);
  }
  const dBack = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.1, 0.018), mat.wood);
  dBack.position.set(0, 0, -dd * 0.5 + 0.009);
  drawerGroup.add(dBack);

  const front = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.03, 0.125, 0.024), mat.cabinetMetal);
  front.position.set(0, 0, dd * 0.5 + 0.008);
  drawerGroup.add(front);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), mat.chrome);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 0, dd * 0.5 + 0.034);
  drawerGroup.add(handle);

  const drawerHit = new THREE.Mesh(
    new THREE.BoxGeometry(dw + 0.06, 0.2, 0.22),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  drawerHit.position.set(0, 0, dd * 0.5 + 0.04);
  drawerGroup.add(drawerHit);

  return {
    group,
    drawerGroup,
    drawerHit,
    itemMountLocal: new THREE.Vector3(0.0, -0.036, 0.06),
  };
}

/**
 * Heavy industrial storage shelving rack + wooden supply crates.
 */
export function createStorageRack(mat: MaterialPalette): THREE.Group {
  const group = new THREE.Group();
  const w = 1.65;
  const d = 0.58;
  const h = 2.15;

  for (const sx of [-w * 0.48, w * 0.48]) {
    for (const sz of [-d * 0.46, d * 0.46]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.045), mat.darkSteel);
      post.position.set(sx, h * 0.5, sz);
      group.add(post);
    }
  }
  for (const sy of [0.22, 0.85, 1.48, 2.08]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.035, d), mat.paintedMetal);
    shelf.position.y = sy;
    group.add(shelf);
  }

  // Supply boxes on shelves
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x5c4e3d, roughness: 0.88 });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.42), crateMat);
  c1.position.set(-0.45, 0.42, 0);
  group.add(c1);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.36), mat.cabinetMetal);
  c2.position.set(0.38, 1.03, 0.02);
  group.add(c2);
  const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.4), crateMat);
  c3.position.set(-0.18, 1.67, 0);
  group.add(c3);

  return group;
}

/**
 * Security double-door barrier dividing West Wing from East Wing along the main corridor.
 */
export function createDoubleWingDoor(
  mat: MaterialPalette,
  signTex: THREE.CanvasTexture,
): {
  frameGroup: THREE.Group;
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  interactMesh: THREE.Mesh;
} {
  const frameGroup = new THREE.Group();
  const totalW = 3.2; // spans corridor width
  const doorH = 2.4;
  const openingW = 1.7;
  const sideWallW = (totalW - openingW) * 0.5;

  // Flanking jamb bulkhead walls + overhead lintel
  for (const sx of [-1, 1]) {
    const bulk = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 3.35, sideWallW),
      mat.darkSteel,
    );
    bulk.position.set(0, 1.675, sx * (openingW * 0.5 + sideWallW * 0.5));
    frameGroup.add(bulk);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, openingW + 0.12), mat.darkSteel);
  lintel.position.set(0, doorH + 0.475, 0);
  frameGroup.add(lintel);

  // Double-sided wing sign mounted on overhead lintel
  for (const dir of [-1, 1]) {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.38),
      new THREE.MeshBasicMaterial({ map: signTex }),
    );
    sign.position.set(dir * 0.13, doorH + 0.32, 0);
    sign.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    frameGroup.add(sign);
  }

  // Twin swinging steel doors
  const leafW = openingW * 0.5 - 0.02;
  const makeLeaf = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, side * (openingW * 0.5));
    frameGroup.add(pivot);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.075, doorH, leafW), mat.cabinetMetal);
    slab.position.set(0, doorH * 0.5, -side * (leafW * 0.5));
    pivot.add(slab);

    const win = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.55, 0.28), mat.doorGlass);
    win.position.set(0, 1.56, -side * (leafW * 0.45));
    pivot.add(win);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, leafW - 0.18), mat.chrome);
    bar.position.set(0, 1.05, -side * (leafW * 0.5));
    pivot.add(bar);

    return pivot;
  };

  const leftPivot = makeLeaf(-1);
  const rightPivot = makeLeaf(1);

  const interactMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, doorH, openingW),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  interactMesh.position.set(0, doorH * 0.5, 0);
  frameGroup.add(interactMesh);

  return { frameGroup, leftPivot, rightPivot, interactMesh };
}

/**
 * Multi-floor concrete stairwell module connecting Floor `f` (y=0) down to `f+1` (y=-4.0).
 * Flight 1 descends going East (x: 18.4 → 21.6, z: 4.0..5.65, y: 0 → -2.0).
 * Mid-landing spans x: 21.6..23.2, z: 3.7..7.9, y: -2.0.
 * Flight 2 descends going West (x: 21.6 → 18.4, z: 5.95..7.6, y: -2.0 → -4.0).
 */
export function createFloorStairwellModule(
  mat: MaterialPalette,
  floorNum: number,
  hasLowerFloor: boolean,
  floorPlaqueTex: THREE.CanvasTexture,
  exitSignTex: THREE.CanvasTexture,
): THREE.Group {
  const group = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({
    color: 0x343a38,
    roughness: 0.92,
    metalness: 0.05,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x2b3230,
    roughness: 0.9,
  });

  // Main floor landing (x: 16.55..18.45, z: 3.6..8.0)
  const landing = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.24, 4.4), concrete);
  landing.position.set(17.52, -0.12, 5.8);
  group.add(landing);

  // Overhead stairwell enclosure ceiling slab on top floor (Floor 4)
  if (floorNum === 4) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 4.8), concrete);
    roof.position.set(20.0, 3.45, 5.8);
    group.add(roof);
  }

  // Exterior enclosing stairwell concrete walls (East, North, South)
  const backW = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.0, 4.6), wallMat);
  backW.position.set(23.25, 1.5, 5.8);
  group.add(backW);

  const northW = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.0, 0.24), wallMat);
  northW.position.set(20.0, 1.5, 3.55);
  group.add(northW);

  const southW = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.0, 0.24), wallMat);
  southW.position.set(20.0, 1.5, 8.05);
  group.add(southW);

  // Floor Number Plaque clearly mounted on East wall of landing
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.48),
    new THREE.MeshBasicMaterial({ map: floorPlaqueTex }),
  );
  plaque.rotation.y = -Math.PI / 2;
  plaque.position.set(23.1, 1.9, 5.8);
  group.add(plaque);

  // Green Exit sign above doorway inside stairwell
  const exitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 0.26),
    new THREE.MeshBasicMaterial({ map: exitSignTex }),
  );
  exitSign.rotation.y = -Math.PI / 2;
  exitSign.position.set(16.52, 2.75, 5.78);
  group.add(exitSign);

  // Subtle landing emergency bulb
  const bulb = new THREE.PointLight(0x52cc92, 2.1, 9.5, 1.5);
  bulb.position.set(17.8, 2.65, 5.8);
  group.add(bulb);

  // Safety rail along edge of upper landing if open to lower floor
  if (hasLowerFloor) {
    const numSteps = 10;
    const dx = 3.2 / numSteps;
    const dy = 2.0 / numSteps;

    // Flight 1: descends going East along North half (z: 4.0..5.65)
    for (let i = 0; i < numSteps; i++) {
      const stepY = -i * dy - dy * 0.5;
      const step = new THREE.Mesh(new THREE.BoxGeometry(dx + 0.04, dy, 1.75), concrete);
      step.position.set(18.45 + i * dx + dx * 0.5, stepY, 4.78);
      group.add(step);
    }

    // Mid-landing (x: 21.65..23.25, z: 3.6..8.0, y: -2.0)
    const mid = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.24, 4.4), concrete);
    mid.position.set(22.45, -2.12, 5.8);
    group.add(mid);

    // Mid-landing dim amber safety light
    const midLight = new THREE.PointLight(0xd99b52, 1.8, 8.0, 1.6);
    midLight.position.set(22.2, 0.4, 5.8);
    group.add(midLight);

    // Flight 2: descends going West along South half (z: 5.95..7.6)
    for (let i = 0; i < numSteps; i++) {
      const stepY = -2.0 - i * dy - dy * 0.5;
      const step = new THREE.Mesh(new THREE.BoxGeometry(dx + 0.04, dy, 1.75), concrete);
      step.position.set(21.65 - i * dx - dx * 0.5, stepY, 6.82);
      group.add(step);
    }

    // Center tubular chrome divider handrail
    const r1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(18.45, 0.9, 5.75),
      new THREE.Vector3(21.65, -1.1, 5.75),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(r1Curve, 6, 0.024, 6, false), mat.chrome));

    const r2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(21.65, -1.1, 5.85),
      new THREE.Vector3(18.45, -3.1, 5.85),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(r2Curve, 6, 0.024, 6, false), mat.chrome));
  } else {
    // Solid floor cap on Floor 1 bottom stairwell
    const baseFill = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 4.4), concrete);
    baseFill.position.set(20.6, -0.12, 5.8);
    group.add(baseFill);
  }

  return group;
}

export interface DrawerSlotEntry {
  group: THREE.Group;
  hit: THREE.Mesh;
  baseZ: number;
}

export interface LockerDoorEntry {
  pivot: THREE.Group;
  hit: THREE.Mesh;
  openDir: number;
}

// Shared reusable dummy for InstancedMesh matrix building (zero runtime allocation)
const _instDummy = new THREE.Object3D();

/**
 * Small Hospital Side Table with 3 independent openable sliding drawers.
 * Uses InstancedMesh for rubber feet to minimize draw calls.
 */
export function createSmallDrawerTable(mat: MaterialPalette): {
  group: THREE.Group;
  drawers: DrawerSlotEntry[];
} {
  const group = new THREE.Group();
  const w = 0.62;
  const d = 0.46;
  const h = 0.82;

  // Frame carcass (open front for sliding drawers)
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mat.wood);
  top.position.set(0, h, 0);
  group.add(top);

  const bot = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.03, d - 0.02), mat.cabinetMetal);
  bot.position.set(0, 0.08, 0);
  group.add(bot);

  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, h - 0.08, 0.025), mat.cabinetMetal);
  back.position.set(0, h * 0.5 + 0.03, -d * 0.5 + 0.015);
  group.add(back);

  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, h - 0.08, d - 0.02), mat.paintedMetal);
    side.position.set(sx * (w * 0.5 - 0.015), h * 0.5 + 0.03, 0);
    group.add(side);
  }

  // InstancedMesh 4 rubber leveling feet (single draw call)
  const footGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.07, 8);
  const feetInst = new THREE.InstancedMesh(footGeo, mat.rubber, 4);
  let fi = 0;
  for (const sx of [-w * 0.42, w * 0.42]) {
    for (const sz of [-d * 0.38, d * 0.38]) {
      _instDummy.position.set(sx, 0.035, sz);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      feetInst.setMatrixAt(fi++, _instDummy.matrix);
    }
  }
  feetInst.instanceMatrix.needsUpdate = true;
  feetInst.computeBoundingSphere();
  group.add(feetInst);

  // 3 independent stacked sliding drawers
  const drawers: DrawerSlotEntry[] = [];
  const dw = w - 0.08;
  const dh = 0.2;
  const dd = d - 0.06;
  const floorGeo = new THREE.BoxGeometry(dw, 0.016, dd);
  const frontGeo = new THREE.BoxGeometry(dw + 0.02, dh - 0.02, 0.024);
  const sideGeo = new THREE.BoxGeometry(0.016, dh - 0.05, dd);
  const handleGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.14, 8);
  const hitGeo = new THREE.BoxGeometry(dw + 0.04, dh + 0.01, 0.16);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const rowYs = [0.21, 0.44, 0.67];
  for (let i = 0; i < 3; i++) {
    const dg = new THREE.Group();
    const baseZ = 0.02;
    dg.position.set(0, rowYs[i], baseZ);
    group.add(dg);

    const floor = new THREE.Mesh(floorGeo, mat.wood);
    floor.position.y = -dh * 0.35;
    dg.add(floor);
    for (const sx of [-1, 1]) {
      const sd = new THREE.Mesh(sideGeo, mat.wood);
      sd.position.set(sx * (dw * 0.5 - 0.008), 0, 0);
      dg.add(sd);
    }
    const front = new THREE.Mesh(frontGeo, mat.paintedMetal);
    front.position.set(0, 0, dd * 0.5);
    dg.add(front);
    const handle = new THREE.Mesh(handleGeo, mat.chrome);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 0, dd * 0.5 + 0.026);
    dg.add(handle);

    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.set(0, 0, dd * 0.5 + 0.03);
    dg.add(hit);
    drawers.push({ group: dg, hit, baseZ });
  }

  return { group, drawers };
}

/**
 * Large Hospital Examination / Filing Table with 6 independent openable drawers (2 cols x 3 rows).
 * Uses InstancedMesh for leveling feet and corner trim bolts.
 */
export function createLargeDrawerTable(mat: MaterialPalette): {
  group: THREE.Group;
  drawers: DrawerSlotEntry[];
} {
  const group = new THREE.Group();
  const w = 1.48;
  const d = 0.56;
  const h = 0.84;

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.048, d), mat.wood);
  top.position.set(0, h, 0);
  group.add(top);

  const bot = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.032, d - 0.04), mat.cabinetMetal);
  bot.position.set(0, 0.08, 0);
  group.add(bot);

  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.08, 0.028), mat.cabinetMetal);
  back.position.set(0, h * 0.5 + 0.03, -d * 0.5 + 0.016);
  group.add(back);

  // Left, Center divider, and Right vertical walls
  for (const sx of [-w * 0.5 + 0.018, 0, w * 0.5 - 0.018]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.032, h - 0.08, d - 0.03), mat.paintedMetal);
    panel.position.set(sx, h * 0.5 + 0.03, 0);
    group.add(panel);
  }

  // InstancedMesh 6 rubber feet (single draw call)
  const footGeo = new THREE.CylinderGeometry(0.024, 0.026, 0.075, 8);
  const feetInst = new THREE.InstancedMesh(footGeo, mat.rubber, 6);
  let fi = 0;
  for (const sx of [-w * 0.44, 0, w * 0.44]) {
    for (const sz of [-d * 0.4, d * 0.4]) {
      _instDummy.position.set(sx, 0.038, sz);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      feetInst.setMatrixAt(fi++, _instDummy.matrix);
    }
  }
  feetInst.instanceMatrix.needsUpdate = true;
  feetInst.computeBoundingSphere();
  group.add(feetInst);

  // 6 independent sliding drawers (left column 0..2, right column 3..5)
  const drawers: DrawerSlotEntry[] = [];
  const dw = w * 0.5 - 0.08;
  const dh = 0.21;
  const dd = d - 0.07;
  const floorGeo = new THREE.BoxGeometry(dw, 0.016, dd);
  const frontGeo = new THREE.BoxGeometry(dw + 0.016, dh - 0.022, 0.024);
  const sideGeo = new THREE.BoxGeometry(0.016, dh - 0.05, dd);
  const handleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.17, 8);
  const hitGeo = new THREE.BoxGeometry(dw + 0.04, dh + 0.01, 0.18);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const colXs = [-w * 0.25, w * 0.25];
  const rowYs = [0.22, 0.45, 0.68];
  for (let col = 0; col < 2; col++) {
    for (let row = 0; row < 3; row++) {
      const dg = new THREE.Group();
      const baseZ = 0.02;
      dg.position.set(colXs[col], rowYs[row], baseZ);
      group.add(dg);

      const floor = new THREE.Mesh(floorGeo, mat.wood);
      floor.position.y = -dh * 0.36;
      dg.add(floor);
      for (const sx of [-1, 1]) {
        const sd = new THREE.Mesh(sideGeo, mat.wood);
        sd.position.set(sx * (dw * 0.5 - 0.008), 0, 0);
        dg.add(sd);
      }
      const front = new THREE.Mesh(frontGeo, mat.cabinetMetal);
      front.position.set(0, 0, dd * 0.5);
      dg.add(front);
      const handle = new THREE.Mesh(handleGeo, mat.chrome);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(0, 0, dd * 0.5 + 0.026);
      dg.add(handle);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(0, 0, dd * 0.5 + 0.03);
      dg.add(hit);
      drawers.push({ group: dg, hit, baseZ });
    }
  }

  return { group, drawers };
}

/**
 * Multi-Compartment Hospital Locker / Supply Cabinet with 2, 4, or 6 independent hinged doors.
 * Uses InstancedMesh for ventilation louver slots to keep draw calls minimal.
 */
export function createMultiLockerCabinet(
  mat: MaterialPalette,
  compartments: 2 | 4 | 6,
): {
  group: THREE.Group;
  doors: LockerDoorEntry[];
} {
  const group = new THREE.Group();
  const cols = compartments === 6 ? 3 : 2;
  const rows = compartments === 2 ? 1 : 2;
  const cellW = 0.44;
  const totalW = cols * cellW;
  const totalH = rows === 1 ? 1.88 : 1.94;
  const d = 0.48;
  const cellH = (totalH - 0.1) / rows;

  // Outer frame
  const back = new THREE.Mesh(new THREE.BoxGeometry(totalW, totalH, 0.025), mat.cabinetMetal);
  back.position.set(0, totalH * 0.5, -d * 0.5 + 0.012);
  group.add(back);

  const top = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.02, 0.035, d), mat.paintedMetal);
  top.position.set(0, totalH, 0);
  group.add(top);

  const bot = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.02, 0.06, d), mat.darkSteel);
  bot.position.set(0, 0.03, 0);
  group.add(bot);

  // Vertical column dividers
  for (let c = 0; c <= cols; c++) {
    const x = -totalW * 0.5 + c * cellW;
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.024, totalH, d), mat.paintedMetal);
    div.position.set(x, totalH * 0.5, 0);
    group.add(div);
  }
  // Horizontal middle shelf divider for 4 or 6 compartments
  if (rows === 2) {
    const mid = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.026, d - 0.02), mat.darkSteel);
    mid.position.set(0, 0.06 + cellH, 0);
    group.add(mid);
  }

  // InstancedMesh ventilation louver slits on cabinet side panels (stay grounded when doors open!)
  const ventCount = 6 * 2;
  const ventGeo = new THREE.BoxGeometry(0.012, 0.014, d * 0.56);
  const ventInst = new THREE.InstancedMesh(ventGeo, mat.darkSteel, ventCount);
  let vi = 0;
  for (const sx of [-1, 1]) {
    for (let l = 0; l < 6; l++) {
      _instDummy.position.set(sx * (totalW * 0.5 + 0.014), totalH - 0.16 - l * 0.042, 0);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      ventInst.setMatrixAt(vi++, _instDummy.matrix);
    }
  }
  ventInst.instanceMatrix.needsUpdate = true;
  ventInst.computeBoundingSphere();
  group.add(ventInst);

  const doors: LockerDoorEntry[] = [];
  const doorSlabGeo = new THREE.BoxGeometry(cellW - 0.03, cellH - 0.035, 0.024);
  const handleGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.1, 8);
  const hitGeo = new THREE.BoxGeometry(cellW, cellH, 0.18);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  for (let r = 0; r < rows; r++) {
    const cy = 0.06 + cellH * (r + 0.5);
    for (let c = 0; c < cols; c++) {
      const cx = -totalW * 0.5 + cellW * (c + 0.5);
      const isRightSide = c === cols - 1 && cols > 1;
      const pivotX = isRightSide ? cx + cellW * 0.5 - 0.01 : cx - cellW * 0.5 + 0.01;
      const doorOffset = isRightSide ? -(cellW * 0.5 - 0.01) : cellW * 0.5 - 0.01;
      const openDir = isRightSide ? 1.75 : -1.75;

      const pivot = new THREE.Group();
      pivot.position.set(pivotX, cy, d * 0.5);
      group.add(pivot);

      const slab = new THREE.Mesh(doorSlabGeo, mat.cabinetMetal);
      slab.position.set(doorOffset, 0, 0);
      pivot.add(slab);

      const handle = new THREE.Mesh(handleGeo, mat.chrome);
      handle.position.set(isRightSide ? doorOffset - cellW * 0.34 : doorOffset + cellW * 0.34, 0, 0.024);
      pivot.add(handle);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(doorOffset, 0, 0.02);
      pivot.add(hit);

      doors.push({ pivot, hit, openDir });
    }
  }

  return { group, doors };
}

/**
 * Varied Hospital Sink Unit:
 * - 'small': compact single-basin wall ceramic hand sink
 * - 'large': wide double-basin stainless surgical scrub sink
 */
export function createVariedSink(mat: MaterialPalette, size: 'small' | 'large'): THREE.Group {
  const group = new THREE.Group();
  const isLarge = size === 'large';
  const w = isLarge ? 1.24 : 0.52;
  const d = isLarge ? 0.54 : 0.4;
  const sinkMat = isLarge
    ? mat.surgicalSteel
    : new THREE.MeshStandardMaterial({ color: 0xaeb6b2, roughness: 0.28, metalness: 0.06 });

  if (isLarge) {
    // Double-basin scrub trough with tubular legs
    for (const sx of [-w * 0.42, w * 0.42]) {
      for (const sz of [-d * 0.36, d * 0.36]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.82, 8), mat.darkSteel);
        leg.position.set(sx, 0.41, sz);
        group.add(leg);
      }
    }
    const trough = new THREE.Mesh(new THREE.BoxGeometry(w, 0.26, d), sinkMat);
    trough.position.set(0, 0.84, 0);
    group.add(trough);
    const splash = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, 0.04), sinkMat);
    splash.position.set(0, 1.14, -d * 0.5 + 0.02);
    group.add(splash);
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, d - 0.08), mat.darkSteel);
    div.position.set(0, 0.86, 0);
    group.add(div);
    for (const fx of [-w * 0.26, w * 0.26]) {
      const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10), mat.darkSteel);
      drain.position.set(fx, 0.972, 0.02);
      group.add(drain);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.2, 8), mat.chrome);
      stem.position.set(fx, 1.06, -d * 0.38);
      group.add(stem);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 8), mat.chrome);
      spout.rotation.x = Math.PI / 2;
      spout.position.set(fx, 1.14, -d * 0.24);
      group.add(spout);
    }
  } else {
    // Compact single-basin ceramic wall sink with mirror plate
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 0.72, 10), sinkMat);
    ped.position.set(0, 0.36, -0.02);
    group.add(ped);
    const basin = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), sinkMat);
    basin.position.set(0, 0.76, 0);
    group.add(basin);
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 8), mat.darkSteel);
    drain.position.set(0, 0.832, 0.02);
    group.add(drain);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.12, 8), mat.chrome);
    stem.position.set(0, 0.89, -d * 0.36);
    group.add(stem);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.12, 8), mat.chrome);
    spout.rotation.x = Math.PI / 2;
    spout.position.set(0, 0.94, -d * 0.22);
    group.add(spout);
  }

  return group;
}

/** Crimson IV Blood Bag Pouch for 12s teammate revival (stackable up to 5). */
export function createBloodBagMesh(): THREE.Group {
  const g = new THREE.Group();
  const pouchMat = new THREE.MeshStandardMaterial({
    color: 0x9b181c,
    roughness: 0.26,
    metalness: 0.06,
    emissive: 0x3b0507,
    emissiveIntensity: 0.45,
  });
  const plasticMat = new THREE.MeshStandardMaterial({ color: 0xc9d4d2, roughness: 0.35, metalness: 0.08 });
  const labelMat = new THREE.MeshBasicMaterial({ color: 0xf1ece2 });

  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.21), pouchMat);
  pouch.position.y = 0.025;
  g.add(pouch);

  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.07), labelMat);
  label.rotation.x = -Math.PI / 2;
  label.position.set(0, 0.048, -0.01);
  g.add(label);

  const port = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.055, 8), plasticMat);
  port.rotation.x = Math.PI / 2;
  port.position.set(0, 0.022, 0.125);
  g.add(port);

  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 12), plasticMat);
  loop.rotation.x = Math.PI / 2;
  loop.position.set(0, 0.022, -0.125);
  g.add(loop);

  return g;
}

/** Distinct glowing brass/steel shard of the 8-piece Recall Device. */
export function createRecallPartMesh(): THREE.Group {
  const g = new THREE.Group();
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x455a60, roughness: 0.32, metalness: 0.8 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x52f0c8,
    emissive: 0x2cd4ab,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.16), chassisMat);
  base.position.y = 0.05;
  g.add(base);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.11, 10), glowMat);
  core.position.set(0, 0.11, 0);
  g.add(core);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 8), chassisMat);
  pin.position.set(0.065, 0.16, 0);
  g.add(pin);
  return g;
}

/** Massive assembled Recall Device console (slows carrier to 1/3 speed!). */
export function createRecallDeviceMesh(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2d3c42, roughness: 0.42, metalness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x9aa6ac, roughness: 0.28, metalness: 0.88 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x3ef2be,
    emissive: 0x28d6a3,
    emissiveIntensity: 1.2,
    roughness: 0.18,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.34), bodyMat);
  g.add(body);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.04), trimMat);
  frame.position.set(0, 0.06, 0.17);
  g.add(frame);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.15), screenMat);
  screen.position.set(0, 0.06, 0.194);
  g.add(screen);
  for (const sx of [-0.2, 0.2]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.48, 8), trimMat);
    ant.position.set(sx, 0.44, -0.06);
    g.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), screenMat);
    tip.position.set(sx, 0.68, -0.06);
    g.add(tip);
  }
  return g;
}

/** Shared Team Safe Box (1 on F4, 2 on F3, 1 on F2, 1 on F1). */
export function createSharedSafeBox(mat: MaterialPalette): { group: THREE.Group; hit: THREE.Mesh; ledMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e333e, roughness: 0.38, metalness: 0.78 });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.48), bodyMat);
  trim.position.y = 0.31;
  group.add(trim);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.04), mat.surgicalSteel);
  door.position.set(0, 0.31, 0.245);
  group.add(door);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.036, 14), mat.chrome);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0.11, 0.31, 0.275);
  group.add(dial);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x52e6c0,
    emissive: 0x35c9a4,
    emissiveIntensity: 1.1,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), ledMat);
  led.position.set(-0.16, 0.47, 0.272);
  group.add(led);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.72, 0.56),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.y = 0.34;
  group.add(hit);

  return { group, hit, ledMat };
}

/** Interactive Hospital Intercom PA Microphone (broadcasts voice with echo across all floors). */
export function createIntercomMicUnit(mat: MaterialPalette): { group: THREE.Group; hit: THREE.Mesh; ledMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.2), mat.darkSteel);
  base.position.y = 0.035;
  group.add(base);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.28, 8), mat.chrome);
  neck.position.set(0, 0.19, -0.02);
  neck.rotation.x = 0.22;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mat.darkSteel);
  head.scale.set(0.85, 1.25, 0.85);
  head.position.set(0, 0.32, 0.02);
  group.add(head);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x802020,
    emissive: 0xff3b30,
    emissiveIntensity: 0.25,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), ledMat);
  led.position.set(0.09, 0.08, 0.05);
  group.add(led);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.48, 0.36),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.y = 0.22;
  group.add(hit);

  return { group, hit, ledMat };
}

