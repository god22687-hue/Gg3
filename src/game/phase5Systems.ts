import * as THREE from 'three';
import { SurvivalStats } from './types';

export const CHECKPOINT_KEY = 'lastward_solo_checkpoint_v1';

export interface SoloCheckpointData {
  savedAt: number;
  floorIdx: number;
  x: number;
  z: number;
  yaw: number;
  health: number;
  hunger: number;
  playSeconds: number;
  dayCount: number;
  elevatorFueled: boolean;
  powerRoute: 'east' | 'west' | 'elevator' | 'balanced';
  roomsVisited: string[];
  unlockedDoors: string[];
  inventory: {
    uid: string;
    kind: string;
    nameAr: string;
    nameEn: string;
    quantity?: number;
    uses?: number;
    maxUses?: number;
  }[];
  revivesCount: number;
  doorsUnlockedCount: number;
  gorillaDead: boolean;
  f4DownGateUnlocked: boolean;
}

export function saveSoloCheckpoint(data: SoloCheckpointData): void {
  try {
    localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSoloCheckpoint(): SoloCheckpointData | null {
  try {
    const raw = localStorage.getItem(CHECKPOINT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SoloCheckpointData;
    if (!parsed || typeof parsed.floorIdx !== 'number' || typeof parsed.x !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSoloCheckpoint(): void {
  try {
    localStorage.removeItem(CHECKPOINT_KEY);
  } catch {
    // ignore
  }
}

export function computePlayerTitle(
  stats: SurvivalStats | undefined,
  gorillaDefeated: boolean,
  language: 'ar' | 'en',
): { title: string; badge: string } {
  const revives = stats?.revives ?? 0;
  const rooms = stats?.roomsExplored ?? 1;
  const doors = stats?.doorsUnlocked ?? 0;
  const days = stats?.dayCount ?? 1;

  if (revives >= 2) {
    return {
      title: language === 'ar' ? 'المُسعف البطل' : 'Heroic Medic',
      badge: 'MED',
    };
  }
  if (gorillaDefeated) {
    return {
      title: language === 'ar' ? 'صائد الوحوش' : 'Monster Hunter',
      badge: 'SLAY',
    };
  }
  if (days === 1 && rooms >= 14) {
    return {
      title: language === 'ar' ? 'الناجي الشبح' : 'Ghost Survivor',
      badge: 'GHST',
    };
  }
  if (doors >= 10 || rooms >= 24) {
    return {
      title: language === 'ar' ? 'مستكشف الأسرار' : 'Secret Seeker',
      badge: 'SEEK',
    };
  }
  if (days <= 2 && rooms >= 8) {
    return {
      title: language === 'ar' ? 'أسطورة الجناح' : 'Ward Legend',
      badge: 'LGND',
    };
  }
  return {
    title: language === 'ar' ? 'ناجي الظلام' : 'Shadow Survivor',
    badge: 'SURV',
  };
}

/**
 * Vintage dark wooden upright piano for the Large Entertainment Room.
 * Low-poly, zero shadow pass for steady 60 FPS.
 */
export function createCursedPiano(): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  keysGroup: THREE.Group;
  lid: THREE.Mesh;
} {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x261610, roughness: 0.42, metalness: 0.12 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x8e6e36, roughness: 0.35, metalness: 0.78 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xebe4d1, roughness: 0.55 });
  const ebony = new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.6 });

  // Main upright cabinet
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.32, 0.56), wood);
  body.position.set(0, 0.66, -0.1);
  group.add(body);

  // Curved top cornice / lid
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.62), wood);
  lid.position.set(0, 1.36, -0.09);
  group.add(lid);

  // Keybed projection
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.36), wood);
  bed.position.set(0, 0.72, 0.28);
  group.add(bed);

  // Front legs
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.72, 8), wood);
    leg.position.set(s * 0.66, 0.36, 0.38);
    group.add(leg);
  }

  // Brass pedals
  for (let i = -1; i <= 1; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.14), trim);
    p.position.set(i * 0.12, 0.08, 0.24);
    group.add(p);
  }

  // Music stand & sheet
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xd9cfb2, roughness: 0.92, side: THREE.DoubleSide }),
  );
  sheet.position.set(0, 1.02, 0.19);
  sheet.rotation.x = -0.18;
  group.add(sheet);

  // Keys group (animates when playing!)
  const keysGroup = new THREE.Group();
  keysGroup.position.set(0, 0.79, 0.28);
  for (let i = -7; i <= 7; i++) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.03, 0.24), ivory);
    k.position.set(i * 0.096, 0, 0);
    keysGroup.add(k);
    if (i % 3 !== 0 && i < 7) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.042, 0.14), ebony);
      b.position.set(i * 0.096 + 0.048, 0.022, -0.04);
      keysGroup.add(b);
    }
  }
  group.add(keysGroup);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.5, 1.0),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = 0.75;
  group.add(hitMesh);

  return { group, hitMesh, keysGroup, lid };
}

/**
 * Pale organic humanoid Window Visitor appearing behind windows under lightning
 * (NO boxy robot geometry — sculpted curved silhouette with pale eyes).
 */
export function createWindowVisitorModel(): THREE.Group {
  const g = new THREE.Group();
  const flesh = new THREE.MeshStandardMaterial({
    color: 0x26292c,
    roughness: 0.92,
    metalness: 0.0,
    emissive: 0x0a0e12,
    emissiveIntensity: 0.25,
  });
  const paleSkin = new THREE.MeshStandardMaterial({
    color: 0x9aa4a0,
    roughness: 0.88,
    emissive: 0x1e2524,
    emissiveIntensity: 0.3,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xeaf4f0 });

  // Tapered organic draped coat/torso
  const torsoPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.1),
    new THREE.Vector2(0.21, 0.85),
    new THREE.Vector2(0.24, 1.38),
    new THREE.Vector2(0.11, 1.56),
    new THREE.Vector2(0.0, 1.58),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 10), flesh);
  g.add(torso);

  // Tilted pale elongated head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 10), paleSkin);
  head.scale.set(0.84, 1.18, 0.92);
  head.position.set(0, 1.78, 0.03);
  head.rotation.z = 0.18;
  g.add(head);

  // Faint staring eyes
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
    eye.position.set(s * 0.052, 1.81, 0.16);
    g.add(eye);
  }

  // Long drooping arms pressed near glass
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.028, 0.95, 7), flesh);
    arm.position.set(s * 0.25, 1.12, 0.08);
    arm.rotation.z = s * 0.08;
    arm.rotation.x = -0.18;
    g.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 7), paleSkin);
    hand.position.set(s * 0.29, 0.65, 0.17);
    g.add(hand);
  }

  g.visible = false;
  return g;
}

/**
 * Main Electrical Power Distribution Board (routes limited power to East Wing, West Wing, or Elevator).
 */
export function createPowerDistPanel(): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  leds: { east: THREE.MeshStandardMaterial; west: THREE.MeshStandardMaterial; elev: THREE.MeshStandardMaterial };
} {
  const group = new THREE.Group();
  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.35, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x363d3f, roughness: 0.68, metalness: 0.52 }),
  );
  group.add(cabinet);

  const mkLed = (x: number, col: number) => {
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.04), mat);
    mesh.position.set(x, 0.34, 0.14);
    group.add(mesh);
    const breaker = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.22, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x1e2224, roughness: 0.5 }),
    );
    breaker.position.set(x, 0.04, 0.15);
    group.add(breaker);
    return mat;
  };

  const east = mkLed(-0.34, 0x38ff8c);
  const west = mkLed(0, 0xfacc15);
  const elev = mkLed(0.34, 0xef4444);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.55, 0.65),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.z = 0.2;
  group.add(hitMesh);

  return { group, hitMesh, leds: { east, west, elev } };
}

/**
 * Searchable fallen staff corpse holding ID cards or bonus keys.
 */
export function createCorpseProp(): { group: THREE.Group; hitMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const scrub = new THREE.MeshStandardMaterial({ color: 0x2e4a47, roughness: 0.96 });
  const skin = new THREE.MeshStandardMaterial({ color: 0x8b867d, roughness: 0.92 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.95 });

  // Torso flat on floor
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.66, 8), scrub);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0, 0.14, 0);
  group.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 8), skin);
  head.position.set(0.46, 0.13, 0.03);
  group.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
  cap.position.set(0.48, 0.14, 0.02);
  group.add(cap);

  // Legs
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.68, 7), scrub);
    leg.rotation.z = Math.PI / 2;
    leg.rotation.y = s * 0.18;
    leg.position.set(-0.62, 0.09, s * 0.11);
    group.add(leg);
  }

  // Arms
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 7), scrub);
  arm.rotation.z = Math.PI / 2;
  arm.rotation.y = -0.65;
  arm.position.set(0.14, 0.08, 0.28);
  group.add(arm);

  // Blood stain beneath
  const stain = new THREE.Mesh(
    new THREE.CircleGeometry(0.48, 12),
    new THREE.MeshBasicMaterial({ color: 0x3b0808, transparent: true, opacity: 0.72, depthWrite: false }),
  );
  stain.rotation.x = -Math.PI / 2;
  stain.position.set(0.12, 0.012, 0.05);
  group.add(stain);

  // Shiny ID badge glint
  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.015, 0.065),
    new THREE.MeshStandardMaterial({ color: 0xe8edf2, emissive: 0x557799, emissiveIntensity: 0.35 }),
  );
  badge.position.set(0.16, 0.29, 0.08);
  group.add(badge);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.55, 0.85),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = 0.22;
  group.add(hitMesh);

  return { group, hitMesh };
}

/**
 * Lightweight Volumetric Dust Motes suspended inside the flashlight cone.
 */
export function createVolumetricDustMotes(): {
  points: THREE.Points;
  update: (dt: number, elapsed: number, visible: boolean) => void;
  dispose: () => void;
} {
  const count = 48;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const z = -(0.6 + Math.random() * 5.2);
    const spread = Math.abs(z) * 0.28;
    pos[i * 3] = (Math.random() - 0.5) * 2 * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 1.4 * spread;
    pos[i * 3 + 2] = z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xfff5dc,
    size: 0.035,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.visible = false;

  return {
    points,
    update(dt: number, elapsed: number, visible: boolean) {
      points.visible = visible;
      if (!visible) return;
      const arr = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += Math.sin(elapsed * 0.9 + i * 1.7) * 0.05 * dt;
        arr[i * 3] += Math.cos(elapsed * 0.7 + i * 2.1) * 0.04 * dt;
      }
      geo.attributes.position.needsUpdate = true;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Secret UV glowing footprints visible ONLY under the UV flashlight!
 */
export function createUvFootprintTrail(
  floorIdx: number,
  spots: [number, number, number][],
): { group: THREE.Group; mat: THREE.MeshBasicMaterial; floorIdx: number } {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xb975ff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const geo = new THREE.PlaneGeometry(0.16, 0.34);
  for (const [x, z, rotY] of spots) {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rotY;
    m.position.set(x, -floorIdx * 4.0 + 0.022, z);
    group.add(m);
  }
  return { group, mat, floorIdx };
}
