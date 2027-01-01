import * as THREE from 'three';
import { ItemKind } from './types';
import { MaterialPalette } from './props';

/**
 * Phase 4 procedural 3D item meshes, vintage torn real floor maps,
 * elevator fuel generator, candles, dual-risk medicine cabinets,
 * cursed landline phones, and toxic vapor clouds.
 * Kept strictly low-poly / zero shadow casting for steady 60 FPS.
 */

export function createPhase4ItemMesh(kind: ItemKind, mat: MaterialPalette): THREE.Group | null {
  const g = new THREE.Group();
  const metalDark = new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.45, metalness: 0.8 });
  const metalBrushed = new THREE.MeshStandardMaterial({ color: 0x8f969e, roughness: 0.32, metalness: 0.85 });
  const redPaint = new THREE.MeshStandardMaterial({ color: 0x8c1e1b, roughness: 0.52, metalness: 0.25 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.9, metalness: 0.05 });

  switch (kind) {
    case 'fuel_can': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.31, 0.12), redPaint);
      body.position.y = 0.155;
      g.add(body);
      const ribMat = new THREE.MeshStandardMaterial({ color: 0x611311, roughness: 0.65, metalness: 0.3 });
      for (const s of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.015), ribMat);
        rib.position.set(0, 0.15, s * 0.062);
        g.add(rib);
      }
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), redPaint);
      handle.position.set(-0.02, 0.325, 0);
      g.add(handle);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.09, 8), metalBrushed);
      spout.position.set(0.08, 0.34, 0);
      spout.rotation.z = -0.32;
      g.add(spout);
      const hazard = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.07, 0.126),
        new THREE.MeshStandardMaterial({ color: 0xd9a834, roughness: 0.7 })
      );
      hazard.position.set(0, 0.17, 0);
      g.add(hazard);
      return g;
    }

    case 'polaroid_cam': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.15), new THREE.MeshStandardMaterial({ color: 0xdfd8c8, roughness: 0.65 }));
      body.position.y = 0.065;
      g.add(body);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.164, 0.04, 0.165), rubber);
      base.position.set(0, 0.025, 0.005);
      g.add(base);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.02, 0.152), new THREE.MeshStandardMaterial({ color: 0xd44b3e, roughness: 0.5 }));
      stripe.position.set(0, 0.055, 0.003);
      g.add(stripe);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.045, 12), metalDark);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 0.072, 0.085);
      g.add(lens);
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.01, 10),
        new THREE.MeshStandardMaterial({ color: 0x1a2c38, roughness: 0.1, metalness: 0.9 })
      );
      glass.rotation.x = Math.PI / 2;
      glass.position.set(0, 0.072, 0.108);
      g.add(glass);
      const flash = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.028, 0.015),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdbeeff, emissiveIntensity: 0.35, roughness: 0.2 })
      );
      flash.position.set(0.045, 0.105, 0.076);
      g.add(flash);
      return g;
    }

    case 'lighter': {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.068, 0.02), metalBrushed);
      lower.position.y = 0.034;
      g.add(lower);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.026, 0.02), metalBrushed);
      lid.position.set(-0.024, 0.078, 0);
      lid.rotation.z = 0.9;
      g.add(lid);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.016), metalDark);
      guard.position.set(0.004, 0.078, 0);
      g.add(guard);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 8), new THREE.MeshStandardMaterial({ color: 0xc8a454, metalness: 0.85, roughness: 0.35 }));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(-0.01, 0.078, 0);
      g.add(wheel);
      g.scale.setScalar(1.65);
      return g;
    }

    case 'emf_meter': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.155, 0.036), rubber);
      body.position.y = 0.078;
      g.add(body);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.06, 0.01), metalDark);
      bezel.position.set(0, 0.108, 0.019);
      g.add(bezel);
      const ledColors = [0x33d15a, 0xa8e036, 0xf2c938, 0xe87b23, 0xe02828];
      for (let i = 0; i < 5; i++) {
        const led = new THREE.Mesh(
          new THREE.BoxGeometry(0.01, 0.01, 0.008),
          new THREE.MeshStandardMaterial({ color: ledColors[i], emissive: ledColors[i], emissiveIntensity: i === 0 ? 1.4 : 0.2 })
        );
        led.position.set(-0.024 + i * 0.012, 0.11, 0.024);
        g.add(led);
      }
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.055, 0.039), new THREE.MeshStandardMaterial({ color: 0x3a4046, roughness: 0.7 }));
      grip.position.set(0, 0.04, 0);
      g.add(grip);
      return g;
    }

    case 'winter_suit': {
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.18), new THREE.MeshStandardMaterial({ color: 0x2f4354, roughness: 0.92 }));
      torso.position.y = 0.17;
      g.add(torso);
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xc5bfb0, roughness: 0.95 }));
      hood.position.set(0, 0.36, -0.02);
      g.add(hood);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.385, 0.045, 0.185), new THREE.MeshStandardMaterial({ color: 0xc9d4dc, roughness: 0.6 }));
      stripe.position.set(0, 0.21, 0);
      g.add(stripe);
      for (const s of [-1, 1]) {
        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.12), new THREE.MeshStandardMaterial({ color: 0x283847, roughness: 0.9 }));
        sleeve.position.set(s * 0.22, 0.16, 0.02);
        sleeve.rotation.z = s * 0.25;
        g.add(sleeve);
      }
      return g;
    }

    case 'cassette_tape': {
      const shell = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.088, 0.02), new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.55 }));
      shell.position.y = 0.045;
      g.add(shell);
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.048, 0.022), new THREE.MeshStandardMaterial({ color: 0xc8b482, roughness: 0.85 }));
      label.position.set(0, 0.052, 0);
      g.add(label);
      for (const s of [-1, 1]) {
        const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.024, 10), new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.5 }));
        reel.rotation.x = Math.PI / 2;
        reel.position.set(s * 0.028, 0.046, 0);
        g.add(reel);
      }
      g.scale.setScalar(1.25);
      return g;
    }

    case 'med_bottle': {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.04, 0.12, 10),
        new THREE.MeshStandardMaterial({ color: 0xe8ece8, roughness: 0.45 })
      );
      bottle.position.y = 0.06;
      g.add(bottle);
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.055, 10), new THREE.MeshStandardMaterial({ color: 0xd93832, roughness: 0.65 }));
      label.position.y = 0.055;
      g.add(label);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 10), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5 }));
      cap.position.y = 0.132;
      g.add(cap);
      g.scale.setScalar(1.3);
      return g;
    }

    case 'toxic_vial': {
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.032, 0.11, 10),
        new THREE.MeshStandardMaterial({ color: 0x99cc2a, emissive: 0x4b7010, emissiveIntensity: 0.45, roughness: 0.25, transparent: true, opacity: 0.85 })
      );
      glass.position.y = 0.055;
      g.add(glass);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.026, 8), new THREE.MeshStandardMaterial({ color: 0x6b4b2a, roughness: 0.9 }));
      cork.position.y = 0.12;
      g.add(cork);
      g.scale.setScalar(1.35);
      return g;
    }

    case 'cloth': {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.95 }));
      roll.rotation.z = Math.PI / 2;
      roll.position.y = 0.055;
      g.add(roll);
      const fold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.12), new THREE.MeshStandardMaterial({ color: 0xc2b9a7, roughness: 0.96 }));
      fold.position.set(0.02, 0.012, 0.05);
      g.add(fold);
      return g;
    }

    case 'alcohol': {
      const jug = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.16, 0.068), new THREE.MeshStandardMaterial({ color: 0xc8dde6, roughness: 0.35, transparent: true, opacity: 0.82 }));
      jug.position.y = 0.08;
      g.add(jug);
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.06, 0.072), new THREE.MeshStandardMaterial({ color: 0x2c68a3, roughness: 0.65 }));
      label.position.y = 0.075;
      g.add(label);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.028, 8), new THREE.MeshStandardMaterial({ color: 0x1d4f82, roughness: 0.5 }));
      cap.position.y = 0.172;
      g.add(cap);
      return g;
    }

    case 'pipe': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 10), mat.darkSteel || metalDark);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.y = 0.03;
      g.add(shaft);
      const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10), metalDark);
      elbow.position.set(0.28, 0.03, 0);
      g.add(elbow);
      return g;
    }

    case 'duct_tape': {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.055, 0.022, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x7b8288, roughness: 0.55, metalness: 0.3 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.024;
      g.add(ring);
      g.scale.setScalar(1.2);
      return g;
    }

    case 'crafted_bandage': {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 10), new THREE.MeshStandardMaterial({ color: 0xebe6db, roughness: 0.92 }));
      roll.position.y = 0.055;
      g.add(roll);
      const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.016), redPaint);
      crossA.position.set(0, 0.112, 0);
      g.add(crossA);
      const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.045), redPaint);
      crossB.position.set(0, 0.112, 0);
      g.add(crossB);
      return g;
    }

    case 'crafted_weapon': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.68, 10), mat.darkSteel || metalDark);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.y = 0.035;
      g.add(shaft);
      for (let i = 0; i < 3; i++) {
        const tape = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.05, 10), metalBrushed);
        tape.rotation.z = Math.PI / 2;
        tape.position.set(-0.2 + i * 0.22, 0.035, 0);
        g.add(tape);
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.09), metalDark);
      head.position.set(0.32, 0.035, 0);
      g.add(head);
      return g;
    }

    default:
      return null;
  }
}

/**
 * Vintage torn floor plan board depicting the REAL hospital wing layout,
 * corridor, rooms, elevator shaft (x=15.05), and east stairwell.
 */
export function createFloorMapBoard(floorLabel: string, floorIdx: number): THREE.Group {
  const g = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;

  // Aged yellowed parchment background
  ctx.fillStyle = '#c8ba98';
  ctx.fillRect(0, 0, 512, 300);

  // Grime vignette & water stains
  const grad = ctx.createRadialGradient(256, 150, 40, 256, 150, 280);
  grad.addColorStop(0, 'rgba(195,178,136,0)');
  grad.addColorStop(1, 'rgba(55,42,26,0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 300);

  // Torn corner stains
  ctx.fillStyle = 'rgba(28,22,16,0.88)';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(44, 0); ctx.lineTo(18, 22); ctx.lineTo(0, 38); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(512, 300); ctx.lineTo(462, 300); ctx.lineTo(486, 265); ctx.lineTo(512, 250); ctx.closePath(); ctx.fill();

  // Header
  ctx.strokeStyle = '#33281d';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 484, 272);
  ctx.fillStyle = '#2b1e14';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.fillText(`MAP — ${floorLabel}`, 256, 48);

  // Real corridor spine (X = -20 to +26 mapped to x=36..476)
  const mapX = (wx: number) => 36 + ((wx + 21) / 48) * 440;
  // North wing rooms
  ctx.strokeStyle = '#2d231a';
  ctx.lineWidth = 2;
  const numRooms = 6;
  for (let i = 0; i < numRooms; i++) {
    const rx = 44 + i * 62;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120,104,78,0.22)' : 'rgba(92,78,56,0.28)';
    ctx.fillRect(rx, 66, 56, 58);
    ctx.strokeRect(rx, 66, 56, 58);
    // South wing rooms
    ctx.fillRect(rx, 166, 56, 58);
    ctx.strokeRect(rx, 166, 56, 58);
    ctx.fillStyle = '#382b1e';
    ctx.font = 'bold 12px monospace';
    const baseNum = floorIdx === 4 ? 'P' : `${4 - floorIdx}`;
    ctx.fillText(`${baseNum}0${i + 1}`, rx + 28, 100);
    ctx.fillText(`${baseNum}0${i + 7}`, rx + 28, 200);
  }

  // Main corridor
  ctx.fillStyle = '#d8ccb0';
  ctx.fillRect(36, 126, 440, 38);
  ctx.strokeRect(36, 126, 440, 38);
  ctx.fillStyle = '#473624';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('WEST WING  ◄───  MAIN CORRIDOR  ───►  EAST WING', 215, 149);

  // Elevator shaft marker at x=15.05
  const ex = mapX(15.05);
  ctx.fillStyle = '#8b241d';
  ctx.fillRect(ex - 16, 166, 32, 34);
  ctx.strokeRect(ex - 16, 166, 32, 34);
  ctx.fillStyle = '#f2e4c8';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('ELEV', ex, 187);

  // East stairwell marker
  ctx.fillStyle = '#2d593e';
  ctx.fillRect(422, 66, 46, 58);
  ctx.strokeRect(422, 66, 46, 58);
  ctx.fillStyle = '#f2e4c8';
  ctx.fillText('STAIR', 445, 99);

  // "You are here" red ink ring & blood smudge
  ctx.strokeStyle = '#991b18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ex - 18, 144, 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(110,18,14,0.34)';
  ctx.beginPath();
  ctx.ellipse(340, 236, 32, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Footer note
  ctx.fillStyle = '#4a1d17';
  ctx.font = 'bold 14px serif';
  ctx.fillText(floorIdx === 4 ? 'GENERATOR & FUEL IN PARKING (P)' : 'ROOFTOP: STAIRS ONLY  |  ELEVATOR: P - 4', 256, 266);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.94, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x2c241b, roughness: 0.88 })
  );
  g.add(frame);

  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.84),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 })
  );
  board.position.z = 0.028;
  g.add(board);

  return g;
}

export function createElevatorFuelGen(): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  ledMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.05, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x3b443e, roughness: 0.72, metalness: 0.45 })
  );
  housing.position.y = 0.525;
  group.add(housing);

  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.62, 12),
    new THREE.MeshStandardMaterial({ color: 0x8d231d, roughness: 0.6, metalness: 0.3 })
  );
  tank.rotation.z = Math.PI / 2;
  tank.position.set(0, 1.15, -0.05);
  group.add(tank);

  const funnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.04, 0.14, 10),
    new THREE.MeshStandardMaterial({ color: 0x8f969e, roughness: 0.35, metalness: 0.85 })
  );
  funnel.position.set(-0.22, 1.32, -0.05);
  group.add(funnel);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xe03228,
    emissive: 0xe03228,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.04), ledMat);
  led.position.set(0.28, 0.82, 0.365);
  group.add(led);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.5, 1.05),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.75;
  group.add(hitMesh);

  return { group, hitMesh, ledMat };
}

export function createCandleRig(x: number, y: number, z: number): {
  group: THREE.Group;
  flame: THREE.Mesh;
  light: THREE.PointLight;
  hitMesh: THREE.Mesh;
  lit: boolean;
} {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.025, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c4b32, roughness: 0.6, metalness: 0.6 })
  );
  group.add(saucer);

  const wax = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.048, 0.19, 10),
    new THREE.MeshStandardMaterial({ color: 0xded2b8, roughness: 0.85 })
  );
  wax.position.y = 0.1;
  group.add(wax);

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.024, 0.075, 6),
    new THREE.MeshBasicMaterial({ color: 0xffb347 })
  );
  flame.position.y = 0.235;
  flame.visible = false;
  group.add(flame);

  const light = new THREE.PointLight(0xffa44a, 0, 7.5, 1.8);
  light.position.y = 0.3;
  light.castShadow = false;
  group.add(light);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.52, 0.42),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.22;
  group.add(hitMesh);

  return { group, flame, light, hitMesh, lit: false };
}

export function createMedicineCabinet(): {
  group: THREE.Group;
  doorPivot: THREE.Group;
  hitMesh: THREE.Mesh;
  open: boolean;
} {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.72, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xc2cac5, roughness: 0.55, metalness: 0.25 })
  );
  group.add(box);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.31, 0, 0.115);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.72, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xd8dfd9, roughness: 0.45, metalness: 0.2 })
  );
  door.position.set(0.31, 0, 0);
  doorPivot.add(door);

  const crossMat = new THREE.MeshStandardMaterial({ color: 0x9e211c, roughness: 0.65 });
  const cA = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.036), crossMat);
  cA.position.set(0.31, 0, 0);
  doorPivot.add(cA);
  const cB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.036), crossMat);
  cB.position.set(0.31, 0, 0);
  doorPivot.add(cB);

  group.add(doorPivot);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.92, 0.55),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.z = 0.15;
  group.add(hitMesh);

  return { group, doorPivot, hitMesh, open: false };
}

export function createLandlinePhone(): {
  group: THREE.Group;
  handset: THREE.Group;
  hitMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1b1d1f, roughness: 0.6, metalness: 0.2 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.22), baseMat);
  base.position.y = 0.055;
  group.add(base);

  const dial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.015, 14),
    new THREE.MeshStandardMaterial({ color: 0xd8d0bd, roughness: 0.55 })
  );
  dial.rotation.x = 0.55;
  dial.position.set(0, 0.095, 0.055);
  group.add(dial);

  const handset = new THREE.Group();
  handset.position.set(0, 0.13, -0.025);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.045), baseMat);
  handset.add(bar);
  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.042, 10), baseMat);
    cap.position.set(s * 0.12, -0.012, 0);
    handset.add(cap);
  }
  group.add(handset);

  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.38, 0.45),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.14;
  group.add(hitMesh);

  return { group, handset, hitMesh };
}

export function createToxicVaporCloud(): {
  group: THREE.Group;
  mat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xa4d435,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const puffGeo = new THREE.SphereGeometry(0.55, 8, 6);
  const offsets: [number, number, number, number][] = [
    [0, 0.4, 0, 1.15],
    [0.45, 0.55, 0.25, 0.9],
    [-0.42, 0.48, -0.22, 0.95],
    [0.12, 0.95, -0.15, 0.8],
  ];
  for (const [ox, oy, oz, sc] of offsets) {
    const m = new THREE.Mesh(puffGeo, mat);
    m.position.set(ox, oy, oz);
    m.scale.setScalar(sc);
    group.add(m);
  }
  group.visible = false;
  return { group, mat };
}
