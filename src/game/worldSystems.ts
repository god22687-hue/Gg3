import * as THREE from 'three';
import { CollisionWorld } from './physics';
import { FLOOR_HEIGHT } from './hospitalBuilder';

export type MoonPhase = 'crescent' | 'full' | 'blood';
export type WeatherType = 'clear' | 'rain' | 'snow';

export const ELEVATOR_X = 15.05;
export const ELEVATOR_DOOR_Z = 4.92;
export const ELEVATOR_FLOOR_LABELS = ['4', '3', '2', '1', 'P'] as const;

export const BLOOD_POOL_SPOTS: [number, number, number, number][] = [
  [0, -1.2, 5.9, 0.72],
  [0, 10.6, 5.6, 0.6],
  [1, -8.5, 5.8, 0.85],
  [2, 5.4, 6.0, 0.78],
  [3, -12.8, 5.7, 0.9],
  [4, 2.2, 1.5, 1.15], // Basement P
  [4, -5.8, 6.2, 0.95],
];

export interface ElevatorStop {
  floorIdx: number; // 0=F4, 1=F3, 2=F2, 3=F1, 4=P(B1)
  leftDoor: THREE.Mesh;
  rightDoor: THREE.Mesh;
  indicatorMat: THREE.MeshStandardMaterial;
  indicatorTex: THREE.CanvasTexture;
  callMesh: THREE.Mesh;
  panelMesh: THREE.Mesh;
  colliderId: string;
}

export interface WingFuseBox {
  id: string;
  floorIdx: number; // 0..3
  wing: 'east' | 'west';
  x: number;
  z: number;
  powered: boolean;
  doorPivot: THREE.Group;
  open: boolean;
  ledMat: THREE.MeshStandardMaterial;
  interactMesh: THREE.Object3D;
  lights: {
    light: THREE.PointLight;
    tubeMat: THREE.MeshStandardMaterial;
    baseIntensity: number;
    behavior: 'steady_dim' | 'dusty' | 'flicker' | 'dead';
    phase: number;
  }[];
}

export interface FridgeRecord {
  id: string;
  floorIdx: number;
  group: THREE.Group;
  doorPivot: THREE.Group;
  open: boolean;
  angle: number;
  interactMesh: THREE.Object3D;
  x: number;
  z: number;
}

export interface CursedRadioRecord {
  id: string;
  floorIdx: number;
  x: number;
  z: number;
  on: boolean;
  ledMat: THREE.MeshBasicMaterial;
  interactMesh: THREE.Object3D;
  pulseTimer: number;
}

export interface UvClueMesh {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  floorIdx: number;
  worldPos: THREE.Vector3;
}

export interface FootprintPool {
  addPrint(x: number, y: number, z: number, yaw: number, kind: 'human' | 'creature', bloody: boolean): void;
  clear(): void;
  dispose(): void;
}

/**
 * 40-Second Live Animated Projector Film Renderer (Two Children Story)
 * Projects onto a flat plaster wall with transparent blending so real wall texture shows behind!
 */
export class ProjectorFilmRenderer {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  active = false;
  elapsed = 0;
  readonly duration = 40.0;
  readonly group = new THREE.Group();
  readonly screenMesh: THREE.Mesh;
  readonly screenMat: THREE.MeshBasicMaterial;
  readonly beamCone: THREE.Mesh;
  readonly beamMat: THREE.MeshBasicMaterial;
  readonly lensMat: THREE.MeshStandardMaterial;
  readonly glowLight: THREE.PointLight;
  readonly interactMesh: THREE.Object3D;
  private lastRedraw = 0;

  constructor(floorY: number) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 288;
    this.ctx = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;

    // Placed inside Room 406 (Admin Office, Floor 4 East Wing: cx=13.2, side='north', backZ=-1.71)
    this.group.position.set(13.2, floorY, 0);

    // Computer desk & chair
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x3b352e, roughness: 0.85 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x262c30, roughness: 0.4, metalness: 0.78 });
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.76), deskMat);
    deskTop.position.set(0, 0.76, 1.55);
    this.group.add(deskTop);
    for (const [lx, lz] of [
      [-0.7, 1.24],
      [0.7, 1.24],
      [-0.7, 1.86],
      [0.7, 1.86],
    ]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), metalMat);
      leg.position.set(lx, 0.38, lz);
      this.group.add(leg);
    }

    // Swivel desk chair facing the connected computer & projector
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.44), metalMat);
    chairSeat.position.set(-0.36, 0.46, 2.26);
    this.group.add(chairSeat);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.06), metalMat);
    chairBack.position.set(-0.36, 0.72, 2.46);
    this.group.add(chairBack);
    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), metalMat);
    chairStem.position.set(-0.36, 0.24, 2.26);
    this.group.add(chairStem);

    // Connected Computer Monitor on table
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.04), metalMat);
    mon.position.set(-0.42, 0.99, 1.48);
    mon.rotation.y = 0.24;
    this.group.add(mon);
    const monGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.24),
      new THREE.MeshBasicMaterial({ color: 0x285648 }),
    );
    monGlow.position.set(-0.41, 0.99, 1.503);
    monGlow.rotation.y = 0.24;
    this.group.add(monGlow);

    // Projector body on table facing North flat back wall (z = -1.62)
    const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.28), metalMat);
    projBody.position.set(0.24, 0.855, 1.48);
    this.group.add(projBody);
    this.interactMesh = projBody;

    this.lensMat = new THREE.MeshStandardMaterial({
      color: 0xdff5ff,
      emissive: 0xa8d8ff,
      emissiveIntensity: 0.25,
      roughness: 0.1,
    });
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.05, 12), this.lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0.24, 0.86, 1.33);
    this.group.add(lens);

    // Soft projector light cone from lens toward wall
    const coneGeo = new THREE.ConeGeometry(1.15, 2.9, 16, 1, true);
    coneGeo.rotateX(-Math.PI / 2);
    coneGeo.translate(0, 0, -1.45);
    this.beamMat = new THREE.MeshBasicMaterial({
      color: 0xc2d8e8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.beamCone = new THREE.Mesh(coneGeo, this.beamMat);
    this.beamCone.position.set(0.24, 0.86, 1.3);
    this.group.add(this.beamCone);

    // Projected image directly on flat wall — transparent so plaster texture subtly shows behind!
    this.screenMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), this.screenMat);
    this.screenMesh.position.set(0.0, 1.72, -1.59);
    this.group.add(this.screenMesh);

    this.glowLight = new THREE.PointLight(0xaac8dc, 0, 6.5, 1.8);
    this.glowLight.position.set(0.0, 1.72, -0.8);
    this.group.add(this.glowLight);

    this.drawStandbyFrame();
  }

  toggle(): boolean {
    this.active = !this.active;
    if (this.active) {
      this.elapsed = 0;
      this.screenMat.opacity = 0.84;
      this.beamMat.opacity = 0.07;
      this.lensMat.emissiveIntensity = 3.2;
      this.glowLight.intensity = 1.05;
      this.renderFrame(0);
    } else {
      this.screenMat.opacity = 0.14;
      this.beamMat.opacity = 0;
      this.lensMat.emissiveIntensity = 0.25;
      this.glowLight.intensity = 0;
      this.drawStandbyFrame();
    }
    return this.active;
  }

  stop(): void {
    this.active = false;
    this.elapsed = 0;
    this.screenMat.opacity = 0.14;
    this.beamMat.opacity = 0;
    this.lensMat.emissiveIntensity = 0.25;
    this.glowLight.intensity = 0;
    this.drawStandbyFrame();
  }

  update(dt: number): boolean {
    if (!this.active) return false;
    this.elapsed += dt;
    this.lastRedraw += dt;
    if (this.lastRedraw >= 0.066) {
      this.lastRedraw = 0;
      this.renderFrame(this.elapsed);
    }
    if (this.elapsed >= this.duration) {
      this.stop();
      return true; // finished!
    }
    return false;
  }

  private drawStandbyFrame(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#070a0b';
    ctx.fillRect(0, 0, 512, 288);
    ctx.fillStyle = 'rgba(180,210,200,0.42)';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ARCHIVE TAPE // 1998-11-14', 256, 134);
    ctx.font = '13px monospace';
    ctx.fillStyle = 'rgba(150,180,170,0.34)';
    ctx.fillText('PRESS INTERACT TO PLAY [40s]', 256, 162);
    this.texture.needsUpdate = true;
  }

  private drawChild(x: number, y: number, h: number, limpPhase: number, isSister: boolean, color: string): void {
    const ctx = this.ctx;
    const w = h * 0.34;
    const bob = isSister ? Math.abs(Math.sin(limpPhase)) * 5 : Math.abs(Math.sin(limpPhase)) * 2.5;
    const tilt = isSister ? Math.sin(limpPhase) * 0.14 : 0;
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.rotate(tilt);
    ctx.fillStyle = color;
    // Small realistic child proportions
    ctx.beginPath();
    ctx.arc(0, -h + h * 0.15, h * 0.13, 0, Math.PI * 2);
    ctx.fill();
    // Torso/coat
    ctx.fillRect(-w * 0.5, -h + h * 0.28, w, h * 0.42);
    // Legs
    const legSwing = Math.sin(limpPhase) * (h * 0.12);
    ctx.fillRect(-w * 0.38, -h * 0.32, w * 0.28, h * 0.32 + legSwing * 0.3);
    ctx.fillRect(w * 0.1, -h * 0.32, w * 0.28, h * 0.32 - (isSister ? legSwing * 0.65 : legSwing * 0.3));
    ctx.restore();
  }

  private drawCreature(x: number, y: number, h: number, crouch = 0): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#030405';
    // Towering gaunt shadowed figure
    const topY = -h + crouch * 18;
    ctx.beginPath();
    ctx.ellipse(0, topY + h * 0.35, h * 0.22, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Elongated head
    ctx.beginPath();
    ctx.ellipse(0, topY + h * 0.06, h * 0.1, h * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Long arms hanging low
    ctx.lineWidth = Math.max(4, h * 0.065);
    ctx.strokeStyle = '#030405';
    ctx.beginPath();
    ctx.moveTo(-h * 0.18, topY + h * 0.22);
    ctx.lineTo(-h * 0.29, -h * 0.06 + crouch * 16);
    ctx.moveTo(h * 0.18, topY + h * 0.22);
    ctx.lineTo(h * 0.29, -h * 0.04 + crouch * 16);
    ctx.stroke();
    // Faint pale eye pinpoints
    ctx.fillStyle = 'rgba(220,235,230,0.45)';
    ctx.fillRect(-h * 0.045, topY + h * 0.04, 3, 2);
    ctx.fillRect(h * 0.025, topY + h * 0.04, 3, 2);
    ctx.restore();
  }

  private renderFrame(t: number): void {
    const ctx = this.ctx;
    // Aged CCTV dark monochrome base
    ctx.fillStyle = '#0a0e0e';
    ctx.fillRect(0, 0, 512, 288);

    // Subtle film vignette + perspective corridor lines
    let camLabel = 'CAM-4W // TREATMENT ROOM';

    if (t < 10) {
      // 0–10s: Two children (brother + limping sister) exiting F4W treatment room -> corridor cams -> elevator pressing P!
      if (t < 4.0) {
        camLabel = 'CAM-4W // CORRIDOR EAST';
        ctx.fillStyle = '#182020';
        ctx.fillRect(0, 0, 512, 200);
        ctx.fillStyle = '#0e1313';
        ctx.fillRect(0, 200, 512, 88);
        // Perspective hallway
        ctx.strokeStyle = 'rgba(130,150,145,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 36, 95, 164); // Treatment door on left
        ctx.beginPath();
        ctx.moveTo(0, 200);
        ctx.lineTo(256, 128);
        ctx.lineTo(512, 200);
        ctx.stroke();

        const u = t / 4.0;
        const bx = 92 + u * 230;
        this.drawChild(bx + 24, 212, 54, t * 5.2, false, '#2d3a3a');
        this.drawChild(bx - 12, 214, 42, t * 4.4, true, '#3d3336'); // limping injured sister
      } else if (t < 7.2) {
        camLabel = 'CAM-4E // HALLWAY TO ELEVATOR';
        ctx.fillStyle = '#151b1c';
        ctx.fillRect(0, 0, 512, 195);
        ctx.fillStyle = '#0b1011';
        ctx.fillRect(0, 195, 512, 93);
        ctx.fillStyle = '#263033';
        ctx.fillRect(360, 52, 86, 143); // Elevator steel frame
        ctx.strokeStyle = 'rgba(180,200,195,0.28)';
        ctx.strokeRect(360, 52, 86, 143);

        const u = (t - 4.0) / 3.2;
        const bx = 130 + u * 255;
        this.drawChild(bx + 20, 206, 52, t * 5.8, false, '#2e3b3a');
        this.drawChild(bx - 12, 208, 40, t * 4.6, true, '#3d3336');
      } else {
        // Inside elevator camera close-up pressing P button with dim glowing ring!
        camLabel = 'CAM-ELEV // INTERIOR';
        ctx.fillStyle = '#1b2022';
        ctx.fillRect(0, 0, 512, 288);
        // Metal panel on right
        ctx.fillStyle = '#2d3438';
        ctx.fillRect(290, 32, 142, 224);
        const btns = ['4', '3', '2', '1', 'P'];
        btns.forEach((b, i) => {
          const by = 64 + i * 38;
          const isP = b === 'P' && t > 8.1;
          ctx.beginPath();
          ctx.arc(360, by, 14, 0, Math.PI * 2);
          ctx.fillStyle = isP ? '#20322b' : '#14191b';
          ctx.fill();
          ctx.lineWidth = isP ? 3 : 1.5;
          ctx.strokeStyle = isP ? '#8ce8be' : 'rgba(165,180,175,0.45)';
          ctx.stroke();
          ctx.fillStyle = isP ? '#d8fff0' : '#96a8a2';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(b, 360, by + 5);
        });
        // Small child hand reaching up to press P
        const reach = Math.min(1, Math.max(0, (t - 7.3) / 0.8));
        ctx.strokeStyle = '#6c625c';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(150, 288);
        ctx.lineTo(150 + reach * 204, 288 - reach * 72);
        ctx.stroke();
      }
    } else if (t < 23) {
      // 10–23s: Parking Basement P, towering dark creature emerges, fleeing, brother shields sister before 23s!
      camLabel = 'CAM-P01 // PARKING BASEMENT';
      ctx.fillStyle = '#0c1012';
      ctx.fillRect(0, 0, 512, 185);
      ctx.fillStyle = '#141718';
      ctx.fillRect(0, 185, 512, 103);
      // Garage pillars & parked car silhouette
      ctx.fillStyle = '#07090a';
      ctx.fillRect(72, 0, 38, 190);
      ctx.fillRect(408, 0, 38, 190);
      ctx.fillStyle = '#1c2023';
      ctx.fillRect(28, 152, 118, 48);

      const u = (t - 10) / 13.0;
      const childX = 210 + Math.sin(u * Math.PI) * 70;
      const creatureX = 430 - u * 165;
      // Brother steps in front of sister to shield her near 18–23s
      const shield = t > 18 ? 1 : 0;
      this.drawChild(childX - 24, 226, 42, t * 6.5, true, '#3d3236');
      this.drawChild(childX + (shield ? 28 : 10), 226, 54, t * 6.8, false, '#2b3838');
      this.drawCreature(creatureX, 232, 134, shield ? 0.35 : 0.1);

      if (t >= 22.1) {
        // 23s tragic moment — darkened impact flash
        ctx.fillStyle = `rgba(92, 6, 6, ${Math.min(0.65, (t - 22.1) * 0.72)})`;
        ctx.fillRect(0, 0, 512, 288);
      }
    } else if (t < 28) {
      // 23–28s: Little sister alone backing away until 28s
      camLabel = 'CAM-P01 // PARKING BASEMENT';
      ctx.fillStyle = '#0b0e10';
      ctx.fillRect(0, 0, 512, 185);
      ctx.fillStyle = '#131516';
      ctx.fillRect(0, 185, 512, 103);
      // Dark fallen silhouette on ground
      ctx.fillStyle = '#070606';
      ctx.fillRect(265, 224, 46, 12);

      const u = (t - 23) / 5.0;
      this.drawChild(180 - u * 55, 228, 42, t * 7.2, true, '#423438');
      this.drawCreature(255 - u * 105, 232, 136, 0.45);
      if (t >= 27.2) {
        ctx.fillStyle = `rgba(118, 6, 6, ${Math.min(0.72, (t - 27.2) * 0.85)})`;
        ctx.fillRect(0, 0, 512, 288);
      }
    } else if (t < 32) {
      // 28–32s: Glitch interference & red distortion trying to obscure scene WITHOUT hiding the silhouette!
      camLabel = 'SIGNAL LOST // OVERRIDE';
      ctx.fillStyle = '#140606';
      ctx.fillRect(0, 0, 512, 288);
      this.drawCreature(185, 232, 136, 0.55);
      // Red tearing bars & glitch stripes (partial transparency so event remains visible)
      for (let i = 0; i < 16; i++) {
        const y = Math.random() * 288;
        const h = 4 + Math.random() * 14;
        ctx.fillStyle =
          Math.random() > 0.35
            ? `rgba(156, 12, 12, ${0.22 + Math.random() * 0.32})`
            : `rgba(220, 220, 220, ${0.14 + Math.random() * 0.2})`;
        ctx.fillRect(0, y, 512, h);
      }
    } else {
      // 32–40s: Creature remains completely motionless in place; villagers flee outside hospital!
      const u = (t - 32) / 8.0;
      if (u < 0.5) {
        camLabel = 'CAM-P01 // 03:41 AM';
        ctx.fillStyle = '#080b0d';
        ctx.fillRect(0, 0, 512, 185);
        ctx.fillStyle = '#101213';
        ctx.fillRect(0, 185, 512, 103);
        ctx.fillStyle = '#220808';
        ctx.beginPath();
        ctx.ellipse(195, 234, 48, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawCreature(195, 232, 138, 0.0); // motionless, never flees
      } else {
        camLabel = 'EXT-GATE // EVACUATION';
        ctx.fillStyle = '#0a0f18';
        ctx.fillRect(0, 0, 512, 196);
        ctx.fillStyle = '#0e1312';
        ctx.fillRect(0, 196, 512, 92);
        // Hospital silhouette
        ctx.fillStyle = '#05070a';
        ctx.fillRect(40, 58, 180, 138);
        // Running villagers fleeing left->right
        const ru = (u - 0.5) * 2;
        for (let i = 0; i < 6; i++) {
          const vx = 180 + ru * 240 + i * 36;
          this.drawChild(vx % 520, 228 + (i % 2) * 14, 58 + (i % 3) * 8, t * 8 + i, false, '#283032');
        }
      }
    }

    // Subtle analog grain & scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < 288; y += 3) {
      ctx.fillRect(0, y, 512, 1);
    }

    // Minimal CCTV Timestamp HUD
    ctx.fillStyle = 'rgba(220,235,230,0.72)';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`REC ●  ${camLabel}`, 16, 22);
    ctx.textAlign = 'right';
    ctx.fillText(`00:${String(Math.floor(t)).padStart(2, '0')} / 00:40`, 496, 22);

    this.texture.needsUpdate = true;
  }

  dispose(): void {
    this.texture.dispose();
  }
}

/**
 * Night Weather System (STRICTLY NO SUN!):
 * Cycles between Crescent Moon, Full Moon, and Blood Moon with real 3D falling Rain & Snow.
 */
export class NightWeatherSystem {
  readonly group = new THREE.Group();
  moonPhase: MoonPhase = 'full';
  weatherType: WeatherType = 'rain';
  private phaseTimer = 0;
  private weatherTimer = 0;

  private readonly moonMesh: THREE.Mesh;
  private readonly moonMat: THREE.MeshBasicMaterial;
  private readonly moonLight: THREE.DirectionalLight;

  private readonly rainLines: THREE.LineSegments;
  private readonly rainPositions: Float32Array;
  private readonly rainCount = 260;

  private readonly snowPoints: THREE.Points;
  private readonly snowPositions: Float32Array;
  private readonly snowCount = 200;

  constructor(scene: THREE.Scene) {
    scene.add(this.group);

    // Moon disc visible high in night sky (NO sun!)
    this.moonMat = new THREE.MeshBasicMaterial({ color: 0xcfe0f5, fog: false });
    this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 16), this.moonMat);
    this.moonMesh.position.set(-54, 42, -38);
    this.group.add(this.moonMesh);

    this.moonLight = new THREE.DirectionalLight(0x6d93ba, 0.22);
    this.moonLight.position.set(-50, 38, -32);
    this.moonLight.castShadow = false;
    this.group.add(this.moonLight);

    // Helper: push particle outside hospital interior box (x: -20..26, z: -3.5..14.5, y: -16..3.9)
    const pickExteriorXZ = (): [number, number] => {
      for (let attempt = 0; attempt < 16; attempt++) {
        const rx = -55 + Math.random() * 88;
        const rz = -42 + Math.random() * 76;
        if (rx < -20.8 || rx > 27.2 || rz < -4.2 || rz > 15.2) return [rx, rz];
      }
      return [-36 - Math.random() * 18, -12 + Math.random() * 26];
    };

    // 3D Falling Rain Streaks STRICTLY EXTERIOR (Courtyard, Forest & outside windows — NEVER inside roofs!)
    this.rainPositions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const [rx, rz] = pickExteriorXZ();
      const ry = -14 + Math.random() * 34;
      this.rainPositions[i * 6] = rx;
      this.rainPositions[i * 6 + 1] = ry;
      this.rainPositions[i * 6 + 2] = rz;
      this.rainPositions[i * 6 + 3] = rx - 0.08;
      this.rainPositions[i * 6 + 4] = ry - 0.85;
      this.rainPositions[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0x8fb4d4,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.group.add(this.rainLines);

    // 3D Drifting Snowflakes STRICTLY EXTERIOR
    this.snowPositions = new Float32Array(this.snowCount * 3);
    for (let i = 0; i < this.snowCount; i++) {
      const [sx, sz] = pickExteriorXZ();
      this.snowPositions[i * 3] = sx;
      this.snowPositions[i * 3 + 1] = -14 + Math.random() * 34;
      this.snowPositions[i * 3 + 2] = sz;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xe4edf5,
      size: 0.16,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.visible = false;
    this.group.add(this.snowPoints);

    this.applyPhase('full');
  }

  private applyPhase(phase: MoonPhase): void {
    this.moonPhase = phase;
    if (phase === 'crescent') {
      this.moonMat.color.setHex(0x88a0b8);
      this.moonMesh.scale.set(0.65, 0.65, 0.65);
      this.moonLight.color.setHex(0x3a5470);
      this.moonLight.intensity = 0.08;
    } else if (phase === 'full') {
      this.moonMat.color.setHex(0xd4e2f4);
      this.moonMesh.scale.set(1.0, 1.0, 1.0);
      this.moonLight.color.setHex(0x6d93ba);
      this.moonLight.intensity = 0.22;
    } else {
      // Blood Moon!
      this.moonMat.color.setHex(0xc82222);
      this.moonMesh.scale.set(1.22, 1.22, 1.22);
      this.moonLight.color.setHex(0x9c1e1e);
      this.moonLight.intensity = 0.26;
    }
  }

  update(dt: number, elapsed: number): void {
    this.phaseTimer += dt;
    if (this.phaseTimer >= 120) {
      this.phaseTimer = 0;
      const order: MoonPhase[] = ['crescent', 'full', 'blood'];
      this.applyPhase(order[(order.indexOf(this.moonPhase) + 1) % order.length]);
    }

    this.weatherTimer += dt;
    if (this.weatherTimer >= 75) {
      this.weatherTimer = 0;
      const order: WeatherType[] = ['rain', 'snow', 'clear'];
      this.weatherType = order[(order.indexOf(this.weatherType) + 1) % order.length];
      this.rainLines.visible = this.weatherType === 'rain';
      this.snowPoints.visible = this.weatherType === 'snow';
    }

    if (this.rainLines.visible) {
      const pos = this.rainPositions;
      for (let i = 0; i < this.rainCount; i++) {
        const idx = i * 6;
        pos[idx + 1] -= 18 * dt;
        pos[idx + 4] -= 18 * dt;
        if (pos[idx + 1] < -16) {
          const ny = 18;
          pos[idx + 1] = ny;
          pos[idx + 4] = ny - 0.85;
        }
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;
    }

    if (this.snowPoints.visible) {
      const pos = this.snowPositions;
      for (let i = 0; i < this.snowCount; i++) {
        const idx = i * 3;
        pos[idx] += Math.sin(elapsed * 0.8 + i) * 0.35 * dt;
        pos[idx + 1] -= 1.8 * dt;
        if (pos[idx + 1] < -16) pos[idx + 1] = 18;
      }
      this.snowPoints.geometry.attributes.position.needsUpdate = true;
    }
  }

  dispose(): void {
    this.moonMesh.geometry.dispose();
    this.moonMat.dispose();
    this.rainLines.geometry.dispose();
    (this.rainLines.material as THREE.Material).dispose();
    this.snowPoints.geometry.dispose();
    (this.snowPoints.material as THREE.Material).dispose();
  }
}

/**
 * Zero-GC Pre-allocated Pooled Footprints in dust & blood
 * — normal human shoe size vs huge creature clawed prints!
 */
export function createFootprintPool(scene: THREE.Scene): FootprintPool {
  const maxPrints = 96;
  const prints: THREE.Mesh[] = [];
  let cursor = 0;

  const humanGeo = new THREE.PlaneGeometry(0.14, 0.28);
  humanGeo.rotateX(-Math.PI / 2);
  const creatureGeo = new THREE.PlaneGeometry(0.36, 0.62);
  creatureGeo.rotateX(-Math.PI / 2);

  const dustMat = new THREE.MeshBasicMaterial({
    color: 0x383a36,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const bloodMat = new THREE.MeshBasicMaterial({
    color: 0x3a0505,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const group = new THREE.Group();
  scene.add(group);

  for (let i = 0; i < maxPrints; i++) {
    const m = new THREE.Mesh(humanGeo, dustMat);
    m.visible = false;
    m.frustumCulled = false;
    prints.push(m);
    group.add(m);
  }

  return {
    addPrint(x, y, z, yaw, kind, bloody) {
      const m = prints[cursor];
      m.geometry = kind === 'creature' ? creatureGeo : humanGeo;
      m.material = bloody ? bloodMat : dustMat;
      m.position.set(x, y + 0.014, z);
      m.rotation.y = yaw;
      m.visible = true;
      cursor = (cursor + 1) % maxPrints;
    },
    clear() {
      for (const m of prints) m.visible = false;
      cursor = 0;
    },
    dispose() {
      group.removeFromParent();
      humanGeo.dispose();
      creatureGeo.dispose();
      dustMat.dispose();
      bloodMat.dispose();
    },
  };
}

/**
 * Builds the functioning Interior Elevator connecting Floors 4, 3, 2, 1 & Parking Basement P.
 */
export function buildElevatorShaft(
  scene: THREE.Scene,
  collisions: CollisionWorld,
): { stops: ElevatorStop[]; group: THREE.Group } {
  const group = new THREE.Group();
  scene.add(group);
  const stops: ElevatorStop[] = [];

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x464e52, roughness: 0.38, metalness: 0.82 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x222729, roughness: 0.55, metalness: 0.65 });
  const btnMat = new THREE.MeshStandardMaterial({ color: 0x162220, emissive: 0x3ea882, emissiveIntensity: 0.8 });

  for (let floorIdx = 0; floorIdx < 5; floorIdx++) {
    const floorY = -floorIdx * FLOOR_HEIGHT;
    const g = new THREE.Group();
    g.position.set(ELEVATOR_X, floorY, ELEVATOR_DOOR_Z);
    group.add(g);

    // Outer recessed elevator frame protruding cleanly against north corridor wall
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.42, 0.9), frameMat);
    topBar.position.set(0, 2.52, -0.45);
    g.add(topBar);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 0.9), frameMat);
    sideL.position.set(-0.78, 1.35, -0.45);
    g.add(sideL);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 0.9), frameMat);
    sideR.position.set(0.78, 1.35, -0.45);
    g.add(sideR);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.6, 0.1), steelMat);
    backWall.position.set(0, 1.3, -0.85);
    g.add(backWall);

    // Sliding double steel doors
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.28, 0.06), steelMat);
    leftDoor.position.set(-0.35, 1.14, 0.02);
    g.add(leftDoor);
    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.28, 0.06), steelMat);
    rightDoor.position.set(0.35, 1.14, 0.02);
    g.add(rightDoor);

    // Floor indicator screen overhead
    const indCanvas = document.createElement('canvas');
    indCanvas.width = 128;
    indCanvas.height = 64;
    const ictx = indCanvas.getContext('2d')!;
    ictx.fillStyle = '#070b0a';
    ictx.fillRect(0, 0, 128, 64);
    ictx.fillStyle = '#8ef0c4';
    ictx.font = 'bold 38px monospace';
    ictx.textAlign = 'center';
    ictx.fillText(ELEVATOR_FLOOR_LABELS[0], 64, 46);
    const indicatorTex = new THREE.CanvasTexture(indCanvas);
    const indicatorMat = new THREE.MeshStandardMaterial({
      map: indicatorTex,
      emissiveMap: indicatorTex,
      emissive: 0x88f2c2,
      emissiveIntensity: 0.95,
    });
    const indMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.24), indicatorMat);
    indMesh.position.set(0, 2.52, 0.01);
    g.add(indMesh);

    // Call button panel on right frame
    const callMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.06), btnMat);
    callMesh.position.set(0.92, 1.24, 0.04);
    g.add(callMesh);

    // Interior floor selection panel inside cab
    const panelMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.06), btnMat);
    panelMesh.position.set(-0.62, 1.28, -0.35);
    panelMesh.rotation.y = Math.PI / 2;
    g.add(panelMesh);

    // Subtle interior warm dim ceiling light
    const cabLight = new THREE.PointLight(0xc2c8a8, 0.42, 3.2, 2);
    cabLight.position.set(0, 2.32, -0.45);
    g.add(cabLight);

    const colliderId = `elev_door_${floorIdx}`;
    collisions.addBox(
      colliderId,
      ELEVATOR_X - 0.72,
      ELEVATOR_X + 0.72,
      ELEVATOR_DOOR_Z - 0.08,
      ELEVATOR_DOOR_Z + 0.08,
      true,
      floorIdx,
    );

    stops.push({
      floorIdx,
      leftDoor,
      rightDoor,
      indicatorMat,
      indicatorTex,
      callMesh,
      panelMesh,
      colliderId,
    });
  }

  return { stops, group };
}

/**
 * Builds 8 Wing Fuse Boxes + dimmed/flickering/dead/dusty horror lights, Fridges, Cursed Radios,
 * Dark Realism Gore/Blood Props, and UV Hidden Clues across all 4 floors & basement!
 */
export function buildWingSystemsAndHorrorProps(scene: THREE.Scene): {
  fuseBoxes: WingFuseBox[];
  fridges: FridgeRecord[];
  radios: CursedRadioRecord[];
  uvClues: UvClueMesh[];
  group: THREE.Group;
} {
  const group = new THREE.Group();
  scene.add(group);

  const fuseBoxes: WingFuseBox[] = [];
  const fridges: FridgeRecord[] = [];
  const radios: CursedRadioRecord[] = [];
  const uvClues: UvClueMesh[] = [];

  const metalBoxMat = new THREE.MeshStandardMaterial({ color: 0x3b4244, roughness: 0.48, metalness: 0.72 });
  const fridgeMat = new THREE.MeshStandardMaterial({ color: 0x7b8588, roughness: 0.36, metalness: 0.45 });
  const darkBloodMat = new THREE.MeshStandardMaterial({ color: 0x2d0303, roughness: 0.22, metalness: 0.1 });
  const severedSkinMat = new THREE.MeshStandardMaterial({ color: 0x6f5a52, roughness: 0.74 });
  const animalFurMat = new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.94 });
  const radioMat = new THREE.MeshStandardMaterial({ color: 0x2a241f, roughness: 0.72, metalness: 0.22 });

  // 1. 8 Wing Fuse Boxes (1 East + 1 West on each of Floors 4, 3, 2, 1)
  for (let floorIdx = 0; floorIdx < 4; floorIdx++) {
    const floorY = -floorIdx * FLOOR_HEIGHT;
    const wings: { wing: 'east' | 'west'; x: number; z: number; lightXs: number[]; darkness: number }[] = [
      { wing: 'east', x: 3.1, z: 4.18, lightXs: [0.5, 5.2, 10.6], darkness: floorIdx === 0 ? 0.58 : 0.42 },
      { wing: 'west', x: -4.2, z: 4.18, lightXs: [-6.8, -12.4, -18.5], darkness: floorIdx === 2 ? 0.28 : 0.48 },
    ];

    for (const w of wings) {
      const boxGroup = new THREE.Group();
      boxGroup.position.set(w.x, floorY + 1.38, w.z);
      group.add(boxGroup);

      const casing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.16), metalBoxMat);
      boxGroup.add(casing);

      const doorPivot = new THREE.Group();
      doorPivot.position.set(-0.23, 0, 0.09);
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.03), metalBoxMat);
      doorLeaf.position.set(0.23, 0, 0);
      doorPivot.add(doorLeaf);
      boxGroup.add(doorPivot);

      const ledMat = new THREE.MeshStandardMaterial({
        color: 0xff3b30,
        emissive: 0xff2820,
        emissiveIntensity: 1.8,
      });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), ledMat);
      led.position.set(0.14, 0.18, 0.03);
      doorPivot.add(led);

      // Wing ceiling bulbs: mixed dead, dusty/dim, flickering continuously!
      const lights: WingFuseBox['lights'] = [];
      w.lightXs.forEach((lx, i) => {
        const behavior: WingFuseBox['lights'][number]['behavior'] =
          i === 1 ? 'flicker' : i === 2 && floorIdx % 2 === 1 ? 'dead' : i === 0 ? 'dusty' : 'steady_dim';
        // Varied atmospheric wing colors: antique yellow, horror crimson, and dim cold white!
        const bulbHex =
          behavior === 'dead'
            ? 0x1a1e1d
            : (floorIdx + i) % 3 === 0
            ? 0xe8be6a
            : (floorIdx + i) % 3 === 1
            ? 0xc8322a
            : 0xcfe4dc;
        const tubeMat = new THREE.MeshStandardMaterial({
          color: behavior === 'dead' ? 0x1a1e1d : bulbHex,
          emissive: behavior === 'dead' ? 0x000000 : bulbHex,
          emissiveIntensity: 0,
        });
        const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.22), tubeMat);
        fixture.position.set(lx, floorY + 3.55, 5.78);
        group.add(fixture);

        const pLight = new THREE.PointLight(
          bulbHex,
          0,
          behavior === 'dusty' ? 6.5 : 8.2,
          2.0,
        );
        pLight.castShadow = false;
        pLight.position.set(lx, floorY + 3.25, 5.78);
        group.add(pLight);

        lights.push({
          light: pLight,
          tubeMat,
          baseIntensity: behavior === 'dead' ? 0 : behavior === 'dusty' ? w.darkness * 0.62 : w.darkness,
          behavior,
          phase: Math.random() * 10,
        });
      });

      fuseBoxes.push({
        id: `fuse_${floorIdx}_${w.wing}`,
        floorIdx,
        wing: w.wing,
        x: w.x,
        z: w.z,
        powered: floorIdx === 0 && w.wing === 'east', // Start only 4E partly active; others dark!
        doorPivot,
        open: false,
        ledMat,
        interactMesh: doorLeaf,
        lights,
      });
    }
  }

  // 2. Refrigerators filled with canned food, Pepsi & meat across corridors/breakrooms
  const fridgeSpots: [number, number, number, number][] = [
    [0, 5.2, 4.52, 0], // Floor 4 East
    [1, 8.1, 4.52, 0], // Floor 3 East
    [2, -8.3, 4.52, 0], // Floor 2 West
    [3, 1.8, 4.52, 0], // Floor 1 East
    [4, 11.2, 4.52, 0], // Basement B1
  ];
  fridgeSpots.forEach(([floorIdx, fx, fz, rot], idx) => {
    const floorY = -floorIdx * FLOOR_HEIGHT;
    const fg = new THREE.Group();
    fg.position.set(fx, floorY, fz);
    fg.rotation.y = rot;
    group.add(fg);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.72, 0.68), fridgeMat);
    body.position.set(0, 0.86, 0);
    fg.add(body);

    // Interior shelves
    for (const sy of [0.55, 1.02, 1.44]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.56), metalBoxMat);
      sh.position.set(0, sy, 0.02);
      fg.add(sh);
    }

    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.37, 0.86, 0.35);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.66, 0.06), fridgeMat);
    door.position.set(0.37, 0, 0);
    doorPivot.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.06), metalBoxMat);
    handle.position.set(0.66, 0.14, 0.05);
    doorPivot.add(handle);
    fg.add(doorPivot);

    // Interior dim fridge bulb
    const fl = new THREE.PointLight(0xd2e8ff, 0.35, 2.2, 2);
    fl.position.set(0, 1.4, 0.25);
    fg.add(fl);

    fridges.push({
      id: `fridge_${idx}`,
      floorIdx,
      group: fg,
      doorPivot,
      open: false,
      angle: 0,
      interactMesh: door,
      x: fx,
      z: fz,
    });
  });

  // 3. Cursed Radios scattered in dark wings
  const radioSpots: [number, number, number][] = [
    [0, 6.2, 7.22],
    [1, -9.8, 7.22],
    [2, 11.4, 7.22],
    [3, -15.6, 7.22],
  ];
  radioSpots.forEach(([floorIdx, rx, rz], idx) => {
    const floorY = -floorIdx * FLOOR_HEIGHT;
    const rg = new THREE.Group();
    rg.position.set(rx, floorY + 0.2, rz);
    group.add(rg);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.16), radioMat);
    rg.add(body);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xe84838 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), ledMat);
    led.position.set(0.11, 0.04, 0.09);
    rg.add(led);
    radios.push({
      id: `radio_${idx}`,
      floorIdx,
      x: rx,
      z: rz,
      on: idx % 2 === 0,
      ledMat,
      interactMesh: body,
      pulseTimer: Math.random() * 2,
    });
  });

  // 4. Dark Realism Gore/Blood Pools + Severed Fingers/Limbs + Human & Animal Corpses
  const bloodSpots = BLOOD_POOL_SPOTS;
  bloodSpots.forEach(([floorIdx, bx, bz, rad], i) => {
    const y = -floorIdx * FLOOR_HEIGHT + 0.01;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(rad, 14), darkBloodMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(bx, y, bz);
    group.add(pool);

    // Subtle dark severed fingers/hand prop beside pool
    for (let f = 0; f < 3; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.06, 3, 6), severedSkinMat);
      finger.rotation.set(Math.PI / 2, 0, Math.random() * Math.PI);
      finger.position.set(bx + (Math.random() - 0.5) * 0.45, y + 0.015, bz + (Math.random() - 0.5) * 0.45);
      group.add(finger);
    }

    // Covered human corpse silhouette in Basement & dark wings
    if (i === 5 || i === 3) {
      const sheetMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.95 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.25, 4, 8), sheetMat);
      body.rotation.z = Math.PI / 2;
      body.scale.set(0.65, 1, 0.9);
      body.position.set(bx + 0.4, y + 0.14, bz - 0.25);
      group.add(body);
    }

    // Fallen animal corpse silhouette near pools on Floors 3, 2, and Basement P
    if (i === 2 || i === 4 || i === 6) {
      const ag = new THREE.Group();
      ag.position.set(bx - 0.38, y + 0.09, bz + 0.28);
      ag.rotation.y = i * 1.1;
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.38, 4, 8), animalFurMat);
      torso.rotation.z = Math.PI / 2;
      ag.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), animalFurMat);
      head.position.set(0.28, -0.01, 0.02);
      ag.add(head);
      const legGeo = new THREE.CylinderGeometry(0.022, 0.018, 0.22, 5);
      for (const [lx, lz] of [
        [-0.14, 0.08],
        [-0.12, -0.08],
        [0.14, 0.08],
        [0.16, -0.08],
      ]) {
        const leg = new THREE.Mesh(legGeo, animalFurMat);
        leg.rotation.x = Math.PI / 2;
        leg.position.set(lx, -0.02, lz);
        ag.add(leg);
      }
      group.add(ag);
    }
  });

  // 5. Hidden UV Clues (only glowing purple when UV Flashlight is ON!)
  const uvSpots: [number, number, number, number, string][] = [
    [0, 12.2, 1.55, 4.13, 'P'],
    [0, -8.8, 1.5, 4.13, '4W → P'],
    [1, 3.6, 1.45, 4.13, '23:28'],
    [2, -5.2, 1.5, 4.13, 'FUSE'],
    [4, 4.8, 1.45, 2.12, 'HELP'],
  ];
  for (const [floorIdx, ux, uy, uz, txt] of uvSpots) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = '#c46bff';
    ctx.font = 'bold 58px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(txt, 128, 78);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.52), mat);
    m.position.set(ux, -floorIdx * FLOOR_HEIGHT + uy, uz);
    group.add(m);
    uvClues.push({
      mesh: m,
      mat,
      floorIdx,
      worldPos: m.position.clone(),
    });
  }

  return { fuseBoxes, fridges, radios, uvClues, group };
}

/**
 * Redraws the overhead LED floor indicator texture on all elevator stops.
 */
export function updateElevatorIndicator(stops: ElevatorStop[], activeFloorIdx: number): void {
  const label = ELEVATOR_FLOOR_LABELS[activeFloorIdx] ?? '4';
  for (const s of stops) {
    const canvas = s.indicatorTex.image as HTMLCanvasElement | undefined;
    if (!canvas) continue;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#070b0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = activeFloorIdx === 4 ? '#f29084' : '#8ef0c4';
    ctx.font = 'bold 38px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, canvas.width / 2, 46);
    s.indicatorTex.needsUpdate = true;
  }
}
