import * as THREE from 'three';

export interface CctvEntityPos {
  x: number;
  z: number;
  floorIdx: number;
  color: string;
  size: number;
  label?: string;
}

export interface CctvSnapshot {
  elapsed: number;
  players: CctvEntityPos[];
  stalker: CctvEntityPos;
  zombie: CctvEntityPos | null;
  dog: CctvEntityPos | null;
  ghosts: CctvEntityPos[];
  wingPowered: boolean[]; // 8 wings (F4E, F4W, F3E, F3W, F2E, F2W, F1E, F1W)
  moonPhase: 'crescent' | 'full' | 'blood';
  weatherType: 'clear' | 'rain' | 'snow';
}

/**
 * Lightweight zero-extra-WebGL-pass Live CCTV Surveillance Monitor Wall.
 * Renders real-time entity blips, silhouettes, power states, and weather onto a small
 * pooled 2D CanvasTexture (384×216) throttled at ~5 Hz ONLY when nearby on that floor.
 */
export class CctvMonitorWall {
  readonly group = new THREE.Group();
  readonly interactMesh: THREE.Object3D;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly texture: THREE.CanvasTexture;
  private readonly screenMat: THREE.MeshBasicMaterial;
  private readonly glowLight: THREE.PointLight;
  private focusMode = 0; // 0 = 4-split, 1..4 = zoomed single feed
  private lastDraw = 0;
  readonly kind: 'director' | 'guard';
  private readonly feeds: readonly [string, string, string, string];

  constructor(kind: 'director' | 'guard') {
    this.kind = kind;
    this.feeds =
      kind === 'director'
        ? ['CAM-4E // HALL', 'CAM-4W // WARD', 'CAM-3 // CORRIDOR', 'CAM-2/1 // LOWER']
        : ['EXT-STREET', 'EXT-GATE', 'EXT-YARD', 'CAM-P01 // PARKING'];

    this.canvas = document.createElement('canvas');
    this.canvas.width = 384;
    this.canvas.height = 216;
    this.ctx = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;

    const casingMat = new THREE.MeshStandardMaterial({
      color: 0x1e2426,
      roughness: 0.48,
      metalness: 0.72,
    });

    // Outer recessed steel monitor console frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.18, 1.28, 0.14), casingMat);
    this.group.add(frame);
    this.interactMesh = frame;

    // 4-split live CRT/LCD screen surface
    this.screenMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      toneMapped: false,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.02, 1.12), this.screenMat);
    screen.position.set(0, 0.01, 0.075);
    this.group.add(screen);

    // Small status LED bar underneath
    const ledMat = new THREE.MeshBasicMaterial({
      color: kind === 'director' ? 0x5eead4 : 0xfbbf24,
    });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), ledMat);
    led.position.set(0.88, -0.58, 0.075);
    this.group.add(led);

    // Soft phosphor bounce light into the security room
    this.glowLight = new THREE.PointLight(
      kind === 'director' ? 0x6ba89e : 0x7e9bb0,
      0.55,
      4.5,
      2.0,
    );
    this.glowLight.position.set(0, 0, 0.48);
    this.group.add(this.glowLight);

    // Draw initial standby picture
    this.renderFeed({
      elapsed: 0,
      players: [],
      stalker: { x: 0, z: 5.78, floorIdx: 2, color: '#ff4d4d', size: 6 },
      zombie: null,
      dog: null,
      ghosts: [],
      wingPowered: [true, false, false, false, false, false, false, false],
      moonPhase: 'full',
      weatherType: 'rain',
    });
  }

  cycleFocus(): number {
    this.focusMode = (this.focusMode + 1) % 5;
    this.lastDraw = -10; // force crisp immediate redraw
    return this.focusMode;
  }

  getFocusLabel(lang: 'ar' | 'en'): string {
    if (this.focusMode === 0) {
      return lang === 'ar' ? 'عرض جميع الكاميرات (4×)' : 'All Cameras (4x Split)';
    }
    return this.feeds[this.focusMode - 1] ?? this.feeds[0];
  }

  update(elapsed: number, snapshot: CctvSnapshot, force = false): void {
    // Throttle cleanly to ~5 Hz so phone CPU stays cool
    if (!force && elapsed - this.lastDraw < 0.2) return;
    this.lastDraw = elapsed;
    this.renderFeed(snapshot);
  }

  private renderFeed(snap: CctvSnapshot): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#050809';
    ctx.fillRect(0, 0, 384, 216);

    if (this.focusMode === 0) {
      // 2×2 split security grid
      const rects: [number, number, number, number][] = [
        [2, 2, 189, 105],
        [193, 2, 189, 105],
        [2, 109, 189, 105],
        [193, 109, 189, 105],
      ];
      for (let i = 0; i < 4; i++) {
        this.drawSingleCam(i, rects[i][0], rects[i][1], rects[i][2], rects[i][3], snap);
      }
      ctx.strokeStyle = 'rgba(130, 170, 162, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(192, 0);
      ctx.lineTo(192, 216);
      ctx.moveTo(0, 108);
      ctx.lineTo(384, 108);
      ctx.stroke();
    } else {
      this.drawSingleCam(this.focusMode - 1, 2, 2, 380, 212, snap);
    }

    // Subtle analog CRT scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < 216; y += 3) {
      ctx.fillRect(0, y, 384, 1);
    }

    this.texture.needsUpdate = true;
  }

  private drawSingleCam(
    camIdx: number,
    ox: number,
    oy: number,
    w: number,
    h: number,
    snap: CctvSnapshot,
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, w, h);
    ctx.clip();

    // Base tint depending on indoor vs exterior moon phase
    const isBloodMoon = this.kind === 'guard' && camIdx < 3 && snap.moonPhase === 'blood';
    const powerIdx = this.kind === 'director' ? Math.min(7, camIdx * 2) : -1;
    const isDim = powerIdx >= 0 && !snap.wingPowered[powerIdx];

    ctx.fillStyle = isBloodMoon ? '#1c090a' : isDim ? '#06090a' : '#0b1414';
    ctx.fillRect(ox, oy, w, h);

    // Draw schematic corridor/courtyard architectural lines
    ctx.strokeStyle = isBloodMoon ? 'rgba(200,82,82,0.28)' : 'rgba(130,185,170,0.22)';
    ctx.lineWidth = 1.5;

    if (this.kind === 'director') {
      // Corridor schematic box
      ctx.strokeRect(ox + w * 0.08, oy + h * 0.28, w * 0.84, h * 0.44);
      // Room doorway ticks
      for (let r = 1; r <= 4; r++) {
        const rx = ox + w * (0.08 + r * 0.168);
        ctx.beginPath();
        ctx.moveTo(rx, oy + h * 0.24);
        ctx.lineTo(rx, oy + h * 0.28);
        ctx.moveTo(rx, oy + h * 0.72);
        ctx.lineTo(rx, oy + h * 0.76);
        ctx.stroke();
      }
    } else if (camIdx === 3) {
      // Basement P parking bays
      ctx.strokeRect(ox + w * 0.08, oy + h * 0.22, w * 0.84, h * 0.56);
      for (let p = 0; p < 3; p++) {
        const px = ox + w * (0.16 + p * 0.26);
        ctx.fillStyle = 'rgba(70,86,92,0.35)';
        ctx.fillRect(px, oy + h * 0.3, w * 0.14, h * 0.18);
      }
    } else {
      // Exterior Street / Gate / Courtyard
      ctx.fillStyle = 'rgba(40,56,52,0.24)';
      ctx.fillRect(ox, oy + h * 0.44, w, h * 0.18);
      ctx.strokeRect(ox + w * 0.12, oy + h * 0.22, w * 0.76, h * 0.58);
      // Animated rain/snow streaks inside exterior feeds
      if (snap.weatherType === 'rain' || snap.weatherType === 'snow') {
        ctx.fillStyle =
          snap.weatherType === 'rain' ? 'rgba(148,195,232,0.38)' : 'rgba(235,244,255,0.48)';
        for (let i = 0; i < 12; i++) {
          const sx = ox + ((i * 37 + snap.elapsed * (snap.weatherType === 'rain' ? 28 : 11)) % w);
          const sy = oy + ((i * 23 + snap.elapsed * (snap.weatherType === 'rain' ? 95 : 22)) % h);
          if (snap.weatherType === 'rain') ctx.fillRect(sx, sy, 1, 7);
          else ctx.fillRect(sx, sy, 2, 2);
        }
      }
    }

    // Helper mapping world (x, z) into camera viewport
    const mapEntity = (ex: number, ez: number, minX: number, maxX: number, minZ: number, maxZ: number) => ({
      px: ox + w * (0.08 + 0.84 * THREE.MathUtils.clamp((ex - minX) / (maxX - minX), 0, 1)),
      py: oy + h * (0.22 + 0.56 * THREE.MathUtils.clamp((ez - minZ) / (maxZ - minZ), 0, 1)),
    });

    const drawBlip = (ent: CctvEntityPos, minX: number, maxX: number, minZ: number, maxZ: number) => {
      const { px, py } = mapEntity(ent.x, ent.z, minX, maxX, minZ, maxZ);
      ctx.fillStyle = ent.color;
      ctx.beginPath();
      ctx.arc(px, py, this.focusMode === 0 ? Math.max(2.5, ent.size * 0.6) : ent.size, 0, Math.PI * 2);
      ctx.fill();
    };

    const matchesFeed = (floorIdx: number, x: number): boolean => {
      if (this.kind === 'director') {
        if (camIdx === 0) return floorIdx === 0 && x >= 0;
        if (camIdx === 1) return floorIdx === 0 && x < 0;
        if (camIdx === 2) return floorIdx === 1;
        return floorIdx === 2 || floorIdx === 3;
      }
      if (camIdx === 3) return floorIdx === 4; // Parking Basement P
      return floorIdx === 5; // Courtyard / Gate / Street
    };

    const bounds: [number, number, number, number] =
      this.kind === 'director'
        ? camIdx === 0
          ? [0, 18, -2, 12]
          : camIdx === 1
            ? [-24, 0, -2, 12]
            : [-22, 18, -2, 12]
        : camIdx === 3
          ? [-22, 18, -2, 14]
          : [-54, -22, -16, 26];

    for (const p of snap.players) {
      if (matchesFeed(p.floorIdx, p.x)) drawBlip(p, ...bounds);
    }
    if (matchesFeed(snap.stalker.floorIdx, snap.stalker.x)) {
      drawBlip(snap.stalker, ...bounds);
    }
    if (snap.zombie && matchesFeed(snap.zombie.floorIdx, snap.zombie.x)) {
      drawBlip(snap.zombie, ...bounds);
    }
    if (snap.dog && matchesFeed(snap.dog.floorIdx, snap.dog.x)) {
      drawBlip(snap.dog, ...bounds);
    }
    for (const g of snap.ghosts) {
      if (matchesFeed(g.floorIdx, g.x)) drawBlip(g, ...bounds);
    }

    // Blinking REC dot & feed header
    const recOn = Math.sin(snap.elapsed * 4) > -0.2;
    if (recOn) {
      ctx.fillStyle = '#ff4242';
      ctx.beginPath();
      ctx.arc(ox + 10, oy + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isBloodMoon ? '#ffaaa4' : '#b8e8dc';
    ctx.font = this.focusMode === 0 ? 'bold 9px monospace' : 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(this.feeds[camIdx], ox + 17, oy + 13);

    // Bottom status bar
    ctx.fillStyle = 'rgba(180,210,202,0.68)';
    ctx.font = this.focusMode === 0 ? '8px monospace' : '11px monospace';
    ctx.textAlign = 'right';
    const secs = Math.floor(snap.elapsed);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    const statusTag =
      this.kind === 'guard' && camIdx < 3
        ? `${snap.moonPhase.toUpperCase()} · ${snap.weatherType.toUpperCase()} · ${mm}:${ss}`
        : isDim
          ? `LOW PWR · ${mm}:${ss}`
          : `LIVE · ${mm}:${ss}`;
    ctx.fillText(statusTag, ox + w - 6, oy + h - 6);

    ctx.restore();
  }

  dispose(): void {
    this.texture.dispose();
    this.screenMat.dispose();
  }
}
