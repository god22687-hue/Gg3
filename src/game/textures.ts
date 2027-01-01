import * as THREE from 'three';

export interface ProceduralTextureSet {
  floorColor: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  wallColor: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  ceilingColor: THREE.CanvasTexture;
  ceilingBump: THREE.CanvasTexture;
  fabricColor: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  woodDoorColor: THREE.CanvasTexture;
  woodDoorBump: THREE.CanvasTexture;
  windowGlassColor: THREE.CanvasTexture;
  paperColor: THREE.CanvasTexture;
  corridorSignExit: THREE.CanvasTexture;
  plaque404: THREE.CanvasTexture;
  plaque405: THREE.CanvasTexture;
  plaque406: THREE.CanvasTexture;
  plaque407: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  moonGlow: THREE.CanvasTexture;
  getPlaque: (num: string, sub: string) => THREE.CanvasTexture;
  getWingSign: (textAr: string, textEn: string, accent?: string) => THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAniso: number): ProceduralTextureSet {
  const rand = seededRand(4041998);
  const allTextures: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    allTextures.push(t);
    return t;
  };

  // 1. Hospital Floor Tiles (Grimy faded sage/grey ceramic checkerboard with dark grout & damp stains)
  const [fColC, fCol] = makeCanvas(512, 512);
  const [fRghC, fRgh] = makeCanvas(512, 512);
  const [fBmpC, fBmp] = makeCanvas(512, 512);
  const tileCount = 4;
  const tSize = 512 / tileCount;

  fCol.fillStyle = '#232826';
  fCol.fillRect(0, 0, 512, 512);
  fRgh.fillStyle = '#d8d8d8';
  fRgh.fillRect(0, 0, 512, 512);
  fBmp.fillStyle = '#303030';
  fBmp.fillRect(0, 0, 512, 512);

  for (let y = 0; y < tileCount; y++) {
    for (let x = 0; x < tileCount; x++) {
      const alt = (x + y) % 2 === 0;
      const baseV = alt ? 104 : 84;
      const gShift = alt ? 6 : 4;
      const jitter = Math.floor((rand() - 0.5) * 14);
      const r = baseV - 6 + jitter;
      const g = baseV + gShift + jitter;
      const b = baseV - 1 + jitter;

      const pad = 4;
      fCol.fillStyle = `rgb(${r},${g},${b})`;
      fCol.fillRect(x * tSize + pad, y * tSize + pad, tSize - pad * 2, tSize - pad * 2);

      // Roughness per tile (smooth worn center, rougher near grout)
      const rv = Math.floor(110 + rand() * 55);
      fRgh.fillStyle = `rgb(${rv},${rv},${rv})`;
      fRgh.fillRect(x * tSize + pad, y * tSize + pad, tSize - pad * 2, tSize - pad * 2);

      fBmp.fillStyle = '#dcdcdc';
      fBmp.fillRect(x * tSize + pad, y * tSize + pad, tSize - pad * 2, tSize - pad * 2);

      // Subtle mottled tile mineral speckles
      for (let s = 0; s < 55; s++) {
        const sx = x * tSize + pad + rand() * (tSize - pad * 2);
        const sy = y * tSize + pad + rand() * (tSize - pad * 2);
        const sr = 1 + rand() * 4;
        const alpha = 0.04 + rand() * 0.08;
        fCol.fillStyle = rand() > 0.5 ? `rgba(20,25,22,${alpha})` : `rgba(170,180,172,${alpha * 0.6})`;
        fCol.fillRect(sx, sy, sr, sr);
      }

      // Occasional hairline crack
      if (rand() > 0.65) {
        fCol.strokeStyle = 'rgba(20,24,22,0.45)';
        fCol.lineWidth = 1.2;
        fBmp.strokeStyle = '#555555';
        fBmp.lineWidth = 1.5;
        const cx = x * tSize + pad + rand() * (tSize - pad * 2);
        const cy = y * tSize + pad + rand() * (tSize - pad * 2);
        fCol.beginPath();
        fBmp.beginPath();
        fCol.moveTo(cx, cy);
        fBmp.moveTo(cx, cy);
        for (let k = 0; k < 3; k++) {
          const nx = Math.min(Math.max(cx + (rand() - 0.5) * 65, x * tSize + pad), (x + 1) * tSize - pad);
          const ny = Math.min(Math.max(cy + (rand() - 0.5) * 65, y * tSize + pad), (y + 1) * tSize - pad);
          fCol.lineTo(nx, ny);
          fBmp.lineTo(nx, ny);
        }
        fCol.stroke();
        fBmp.stroke();
      }
    }
  }
  // Grime patches
  for (let i = 0; i < 18; i++) {
    const gx = rand() * 512;
    const gy = rand() * 512;
    const rad = 28 + rand() * 70;
    const grad = fCol.createRadialGradient(gx, gy, 2, gx, gy, rad);
    grad.addColorStop(0, 'rgba(28,32,26,0.34)');
    grad.addColorStop(1, 'rgba(28,32,26,0)');
    fCol.fillStyle = grad;
    fCol.beginPath();
    fCol.arc(gx, gy, rad, 0, Math.PI * 2);
    fCol.fill();

    // Damp gloss variance in roughness
    const rGrad = fRgh.createRadialGradient(gx, gy, 2, gx, gy, rad * 0.7);
    rGrad.addColorStop(0, 'rgba(65,65,65,0.5)');
    rGrad.addColorStop(1, 'rgba(130,130,130,0)');
    fRgh.fillStyle = rGrad;
    fRgh.beginPath();
    fRgh.arc(gx, gy, rad * 0.7, 0, Math.PI * 2);
    fRgh.fill();
  }

  const floorColor = track(configureTexture(fColC, true, maxAniso, 3, 3));
  const floorRoughness = track(configureTexture(fRghC, false, maxAniso, 3, 3));
  const floorBump = track(configureTexture(fBmpC, false, maxAniso, 3, 3));

  // 2. Hospital Wall (Peeling upper plaster + weathered institutional teal-green lower wainscot + molding strip)
  const [wColC, wCol] = makeCanvas(512, 512);
  const [wBmpC, wBmp] = makeCanvas(512, 512);

  // Upper plaster
  const plasterGrad = wCol.createLinearGradient(0, 0, 0, 320);
  plasterGrad.addColorStop(0, '#4f5753');
  plasterGrad.addColorStop(0.25, '#68716b');
  plasterGrad.addColorStop(0.85, '#626b64');
  plasterGrad.addColorStop(1, '#4b544e');
  wCol.fillStyle = plasterGrad;
  wCol.fillRect(0, 0, 512, 322);

  wBmp.fillStyle = '#909090';
  wBmp.fillRect(0, 0, 512, 322);

  // Lower hospital green-grey painted wainscot
  const wainscotGrad = wCol.createLinearGradient(0, 322, 0, 512);
  wainscotGrad.addColorStop(0, '#3a4a44');
  wainscotGrad.addColorStop(0.8, '#2d3b36');
  wainscotGrad.addColorStop(1, '#1e2824');
  wCol.fillStyle = wainscotGrad;
  wCol.fillRect(0, 322, 512, 190);
  wBmp.fillStyle = '#b4b4b4';
  wBmp.fillRect(0, 322, 512, 190);

  // Horizontal subtle wainscot tile lines
  for (let ty = 344; ty < 512; ty += 36) {
    wCol.fillStyle = 'rgba(12,18,16,0.28)';
    wCol.fillRect(0, ty, 512, 2);
    wBmp.fillStyle = '#505050';
    wBmp.fillRect(0, ty, 512, 2);
  }
  for (let tx = 0; tx < 512; tx += 64) {
    wCol.fillStyle = 'rgba(12,18,16,0.24)';
    wCol.fillRect(tx, 322, 2, 190);
    wBmp.fillStyle = '#505050';
    wBmp.fillRect(tx, 322, 2, 190);
  }

  // Chair rail / dado molding band
  wCol.fillStyle = '#26302c';
  wCol.fillRect(0, 314, 512, 12);
  wCol.fillStyle = '#4f5d56';
  wCol.fillRect(0, 314, 512, 3);
  wBmp.fillStyle = '#e5e5e5';
  wBmp.fillRect(0, 314, 512, 12);

  // Moisture stains & peeling paint flakes
  for (let i = 0; i < 24; i++) {
    const sx = rand() * 512;
    const sw = 12 + rand() * 34;
    const sh = 45 + rand() * 165;
    const drip = wCol.createLinearGradient(sx, 0, sx, sh);
    drip.addColorStop(0, 'rgba(30,34,26,0.38)');
    drip.addColorStop(0.7, 'rgba(38,40,30,0.12)');
    drip.addColorStop(1, 'rgba(38,40,30,0)');
    wCol.fillStyle = drip;
    wCol.fillRect(sx, 0, sw, sh);
  }
  for (let i = 0; i < 40; i++) {
    const px = rand() * 512;
    const py = 40 + rand() * 260;
    const pw = 8 + rand() * 28;
    const ph = 6 + rand() * 22;
    wCol.fillStyle = `rgba(54,56,48,${0.18 + rand() * 0.25})`;
    wCol.fillRect(px, py, pw, ph);
    wBmp.fillStyle = '#5a5a5a';
    wBmp.fillRect(px, py, pw, ph);
  }
  // Fine plaster grain
  for (let i = 0; i < 1800; i++) {
    const gx = rand() * 512;
    const gy = rand() * 512;
    const gv = 100 + Math.floor(rand() * 80);
    wBmp.fillStyle = `rgba(${gv},${gv},${gv},0.18)`;
    wBmp.fillRect(gx, gy, 2, 2);
  }

  const wallColor = track(configureTexture(wColC, true, maxAniso, 2, 1));
  const wallBump = track(configureTexture(wBmpC, false, maxAniso, 2, 1));

  // 3. Acoustic Drop Ceiling Tiles
  const [cColC, cCol] = makeCanvas(512, 512);
  const [cBmpC, cBmp] = makeCanvas(512, 512);
  cCol.fillStyle = '#4f5551';
  cCol.fillRect(0, 0, 512, 512);
  cBmp.fillStyle = '#d0d0d0';
  cBmp.fillRect(0, 0, 512, 512);

  // Metal T-bar grid
  cCol.fillStyle = '#262c29';
  cBmp.fillStyle = '#383838';
  for (let g = 0; g <= 512; g += 128) {
    cCol.fillRect(g - 3, 0, 6, 512);
    cCol.fillRect(0, g - 3, 512, 6);
    cBmp.fillRect(g - 3, 0, 6, 512);
    cBmp.fillRect(0, g - 3, 512, 6);
  }
  // Pinhole acoustic speckles + water ring stain
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    cCol.fillStyle = 'rgba(20,24,20,0.22)';
    cCol.fillRect(x, y, 2, 2);
    cBmp.fillStyle = '#707070';
    cBmp.fillRect(x, y, 2, 2);
  }
  const sGrad = cCol.createRadialGradient(190, 290, 12, 190, 290, 95);
  sGrad.addColorStop(0, 'rgba(62,56,42,0.45)');
  sGrad.addColorStop(0.75, 'rgba(54,49,36,0.22)');
  sGrad.addColorStop(1, 'rgba(54,49,36,0)');
  cCol.fillStyle = sGrad;
  cCol.beginPath();
  cCol.arc(190, 290, 95, 0, Math.PI * 2);
  cCol.fill();

  const ceilingColor = track(configureTexture(cColC, true, maxAniso, 3, 3));
  const ceilingBump = track(configureTexture(cBmpC, false, maxAniso, 3, 3));

  // 4. Aged Linen Fabric (bedsheet & pillow)
  const [fabC, fab] = makeCanvas(512, 512);
  const [fabBC, fabB] = makeCanvas(512, 512);
  fab.fillStyle = '#aeb6b0';
  fab.fillRect(0, 0, 512, 512);
  fabB.fillStyle = '#888888';
  fabB.fillRect(0, 0, 512, 512);

  // Subtle cross-weave
  for (let i = 0; i < 512; i += 4) {
    fab.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,38,34,0.06)';
    fab.fillRect(i, 0, 2, 512);
    fab.fillRect(0, i, 512, 2);
    fabB.fillStyle = i % 8 === 0 ? 'rgba(210,210,210,0.25)' : 'rgba(60,60,60,0.25)';
    fabB.fillRect(i, 0, 2, 512);
    fabB.fillRect(0, i, 512, 2);
  }
  // Subtle hospital blanket blue-grey hem stripes
  fab.fillStyle = 'rgba(66,92,98,0.45)';
  fab.fillRect(0, 24, 512, 16);
  fab.fillRect(0, 48, 512, 6);
  // Soft age discoloration
  for (let i = 0; i < 14; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 30 + rand() * 80;
    const g = fab.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(84,82,66,0.2)');
    g.addColorStop(1, 'rgba(84,82,66,0)');
    fab.fillStyle = g;
    fab.beginPath();
    fab.arc(x, y, r, 0, Math.PI * 2);
    fab.fill();
  }
  const fabricColor = track(configureTexture(fabC, true, maxAniso, 1, 1));
  const fabricBump = track(configureTexture(fabBC, false, maxAniso, 2, 2));

  // 5. Painted Institutional Wood/Metal Door
  const [dColC, dCol] = makeCanvas(512, 512);
  const [dBmpC, dBmp] = makeCanvas(512, 512);
  dCol.fillStyle = '#3c4a46';
  dCol.fillRect(0, 0, 512, 512);
  dBmp.fillStyle = '#909090';
  dBmp.fillRect(0, 0, 512, 512);

  // Scratched paint vertical grain
  for (let i = 0; i < 120; i++) {
    const x = rand() * 512;
    dCol.fillStyle = rand() > 0.5 ? 'rgba(20,26,24,0.16)' : 'rgba(90,108,102,0.12)';
    dCol.fillRect(x, 0, 1 + rand() * 4, 512);
    dBmp.fillStyle = rand() > 0.5 ? '#757575' : '#a8a8a8';
    dBmp.fillRect(x, 0, 2, 512);
  }
  // Kick plate near bottom
  dCol.fillStyle = '#525856';
  dCol.fillRect(14, 420, 484, 88);
  dBmp.fillStyle = '#d4d4d4';
  dBmp.fillRect(14, 420, 484, 88);
  // Subtle grime around handle area
  const hGrime = dCol.createRadialGradient(410, 260, 8, 410, 260, 95);
  hGrime.addColorStop(0, 'rgba(18,16,12,0.45)');
  hGrime.addColorStop(1, 'rgba(18,16,12,0)');
  dCol.fillStyle = hGrime;
  dCol.beginPath();
  dCol.arc(410, 260, 95, 0, Math.PI * 2);
  dCol.fill();

  const woodDoorColor = track(configureTexture(dColC, true, maxAniso, 1, 1));
  const woodDoorBump = track(configureTexture(dBmpC, false, maxAniso, 1, 1));

  // 6. Dusty Rain-Streaked Window Glass
  const [gColC, gCol] = makeCanvas(512, 512);
  const skyGrad = gCol.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, 'rgba(84,116,148,0.55)');
  skyGrad.addColorStop(0.65, 'rgba(54,82,110,0.42)');
  skyGrad.addColorStop(1, 'rgba(26,38,48,0.68)');
  gCol.fillStyle = skyGrad;
  gCol.fillRect(0, 0, 512, 512);

  // Dust around pane edges
  gCol.strokeStyle = 'rgba(22,28,26,0.55)';
  gCol.lineWidth = 34;
  gCol.strokeRect(0, 0, 512, 512);

  // Rain streaks
  for (let i = 0; i < 65; i++) {
    const rx = rand() * 512;
    const ry = rand() * 440;
    const rl = 24 + rand() * 88;
    gCol.strokeStyle = `rgba(185,212,235,${0.12 + rand() * 0.25})`;
    gCol.lineWidth = 1 + rand() * 1.4;
    gCol.beginPath();
    gCol.moveTo(rx, ry);
    gCol.lineTo(rx - 3 + rand() * 6, ry + rl);
    gCol.stroke();
  }
  const windowGlassColor = track(configureTexture(gColC, true, maxAniso, 1, 1));

  // 7. Medical Chart Paper Texture
  const [pColC, pCol] = makeCanvas(512, 640);
  pCol.fillStyle = '#c9c4b4';
  pCol.fillRect(0, 0, 512, 640);
  pCol.strokeStyle = '#6c7772';
  pCol.lineWidth = 3;
  pCol.strokeRect(26, 26, 460, 588);
  pCol.fillStyle = '#252e2b';
  pCol.font = 'bold 28px Georgia, serif';
  pCol.textAlign = 'center';
  pCol.fillText('WARD 4 — ROOM 404', 256, 82);
  pCol.fillStyle = '#7b2a26';
  pCol.font = 'bold 18px monospace';
  pCol.fillText('RESTRICTED / NIGHT SHIFT', 256, 114);
  pCol.fillStyle = '#2b3230';
  for (let y = 160; y < 510; y += 28) {
    const len = 180 + rand() * 220;
    pCol.fillRect(54, y, len, 6);
    pCol.fillStyle = 'rgba(43,50,48,0.45)';
    pCol.fillRect(54, y + 11, len * 0.72, 3);
    pCol.fillStyle = '#2b3230';
  }
  pCol.strokeStyle = '#8e2824';
  pCol.lineWidth = 4;
  pCol.beginPath();
  pCol.arc(380, 545, 42, 0, Math.PI * 2);
  pCol.stroke();
  pCol.fillStyle = '#8e2824';
  pCol.font = 'bold 15px monospace';
  pCol.fillText('LOCKED', 380, 550);
  const paperColor = track(configureTexture(pColC, true, maxAniso, 1, 1));

  // 8. Exit Sign ("مخرج طوارئ / الدرج")
  const [exC, ex] = makeCanvas(512, 192);
  ex.fillStyle = '#072216';
  ex.fillRect(0, 0, 512, 192);
  ex.strokeStyle = '#38d388';
  ex.lineWidth = 10;
  ex.strokeRect(10, 10, 492, 172);
  ex.fillStyle = '#7affbf';
  ex.textAlign = 'center';
  ex.font = 'bold 54px Cairo, sans-serif';
  ex.fillText('مخرج الدرج', 256, 94);
  ex.font = 'bold 30px monospace';
  ex.fillText('EXIT / STAIRS  →', 256, 148);
  const corridorSignExit = track(configureTexture(exC, true, maxAniso, 1, 1));

  // 9. Cached Door Plaques & Wing/Floor Signs
  const plaqueCache = new Map<string, THREE.CanvasTexture>();
  const makePlaque = (num: string, sub: string) => {
    const key = `${num}|${sub}`;
    const existing = plaqueCache.get(key);
    if (existing) return existing;
    const [pc, pctx] = makeCanvas(256, 128);
    pctx.fillStyle = '#242c2a';
    pctx.fillRect(0, 0, 256, 128);
    pctx.strokeStyle = '#8a9992';
    pctx.lineWidth = 6;
    pctx.strokeRect(8, 8, 240, 112);
    pctx.fillStyle = '#d4ded9';
    pctx.textAlign = 'center';
    pctx.font = 'bold 58px monospace';
    pctx.fillText(num, 128, 72);
    pctx.fillStyle = '#9aa8a2';
    pctx.font = '600 18px sans-serif';
    pctx.fillText(sub, 128, 104);
    const tex = track(configureTexture(pc, true, maxAniso, 1, 1));
    plaqueCache.set(key, tex);
    return tex;
  };

  const wingSignCache = new Map<string, THREE.CanvasTexture>();
  const makeWingSign = (textAr: string, textEn: string, accent = '#58d49c') => {
    const key = `${textAr}|${textEn}|${accent}`;
    const existing = wingSignCache.get(key);
    if (existing) return existing;
    const [wc, wctx] = makeCanvas(512, 160);
    wctx.fillStyle = '#0e1917';
    wctx.fillRect(0, 0, 512, 160);
    wctx.strokeStyle = accent;
    wctx.lineWidth = 8;
    wctx.strokeRect(8, 8, 496, 144);
    wctx.fillStyle = '#e5f2ec';
    wctx.textAlign = 'center';
    wctx.font = 'bold 48px Cairo, sans-serif';
    wctx.fillText(textAr, 256, 78);
    wctx.fillStyle = '#9bb5ab';
    wctx.font = 'bold 24px monospace';
    wctx.fillText(textEn, 256, 126);
    const tex = track(configureTexture(wc, true, maxAniso, 1, 1));
    wingSignCache.set(key, tex);
    return tex;
  };

  // 10. Soft radial contact shadow decal
  const [shC, sh] = makeCanvas(256, 256);
  const shGrad = sh.createRadialGradient(128, 128, 10, 128, 128, 124);
  shGrad.addColorStop(0, 'rgba(0,0,0,0.68)');
  shGrad.addColorStop(0.6, 'rgba(0,0,0,0.28)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sh.fillStyle = shGrad;
  sh.fillRect(0, 0, 256, 256);
  const contactShadow = track(configureTexture(shC, false, 1, 1, 1));

  // 11. Volumetric Moonlight Glow Sheet
  const [mC, m] = makeCanvas(256, 256);
  const mGrad = m.createLinearGradient(0, 0, 0, 256);
  mGrad.addColorStop(0, 'rgba(130,175,215,0.42)');
  mGrad.addColorStop(0.55, 'rgba(110,152,190,0.14)');
  mGrad.addColorStop(1, 'rgba(90,130,170,0)');
  m.fillStyle = mGrad;
  m.fillRect(0, 0, 256, 256);
  const moonGlow = track(configureTexture(mC, true, 1, 1, 1));

  return {
    floorColor,
    floorRoughness,
    floorBump,
    wallColor,
    wallBump,
    ceilingColor,
    ceilingBump,
    fabricColor,
    fabricBump,
    woodDoorColor,
    woodDoorBump,
    windowGlassColor,
    paperColor,
    corridorSignExit,
    plaque404: makePlaque('404', 'WARD A'),
    plaque405: makePlaque('405', 'ISOLATION'),
    plaque406: makePlaque('406', 'STORAGE'),
    plaque407: makePlaque('407', 'NURSE'),
    contactShadow,
    moonGlow,
    getPlaque: makePlaque,
    getWingSign: makeWingSign,
    dispose: () => {
      for (const tex of allTextures) tex.dispose();
    },
  };
}

/**
 * Live dynamic ECG Pulse Monitor screen drawn onto an offscreen canvas.
 */
export class ECGScreenTexture {
  readonly texture: THREE.CanvasTexture;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private phase = 0;
  private lastBeatFlag = false;
  bpm = 74;

  constructor(maxAniso: number) {
    const [c, ctx] = makeCanvas(256, 160);
    this.canvas = c;
    this.ctx = ctx;
    this.texture = configureTexture(c, true, maxAniso, 1, 1);
    this.draw(0, false);
  }

  private waveSample(t: number): number {
    const u = ((t % 1) + 1) % 1;
    // P-QRS-T cardiac waveform shape
    if (u > 0.12 && u < 0.2) return -Math.sin(((u - 0.12) / 0.08) * Math.PI) * 0.14;
    if (u >= 0.28 && u < 0.31) return 0.16;
    if (u >= 0.31 && u < 0.35) return -0.92;
    if (u >= 0.35 && u < 0.39) return 0.32;
    if (u >= 0.52 && u < 0.68) return -Math.sin(((u - 0.52) / 0.16) * Math.PI) * 0.24;
    return 0;
  }

  /**
   * Advances waveform and returns true on the exact frame a QRS spike fires (for synced audio beep).
   */
  update(dt: number, active: boolean): boolean {
    const rate = this.bpm / 60;
    this.phase += dt * rate;
    const frac = this.phase % 1;
    const isPeak = frac >= 0.31 && frac <= 0.38;
    const triggered = active && isPeak && !this.lastBeatFlag;
    this.lastBeatFlag = isPeak;

    this.draw(this.phase, active);
    return triggered;
  }

  private draw(t: number, active: boolean): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#04120e';
    ctx.fillRect(0, 0, 256, 160);

    // Faint medical grid
    ctx.strokeStyle = 'rgba(42,145,105,0.18)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 160);
      ctx.stroke();
    }
    for (let y = 0; y <= 160; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    // Header
    ctx.fillStyle = active ? '#56f0a5' : '#3a6b54';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('ECG II', 10, 20);
    ctx.fillStyle = active ? '#49d8e8' : '#2e5d64';
    ctx.fillText('SpO2 97%', 10, 148);

    // Live BPM readout
    ctx.fillStyle = active ? '#66ffba' : '#4a6b5c';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(active ? `${Math.round(this.bpm)}` : '--', 246, 36);
    ctx.font = 'bold 11px monospace';
    ctx.fillText('BPM', 246, 50);
    ctx.textAlign = 'left';

    // Trace curve
    ctx.strokeStyle = active ? '#58ffb0' : '#2e6149';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = active ? '#38ff99' : 'transparent';
    ctx.shadowBlur = active ? 8 : 0;
    ctx.beginPath();
    const baseY = 92;
    const amp = 42;
    const cursorX = ((t * 0.45) % 1) * 256;
    let first = true;
    for (let x = 0; x <= 256; x += 2) {
      const dist = (x - cursorX + 256) % 256;
      if (dist > 0 && dist < 16) {
        first = true;
        continue;
      }
      const sample = active ? this.waveSample((x / 256) * 2.2 - 0.1) : 0;
      const y = baseY + sample * amp;
      if (first) {
        ctx.moveTo(x, y);
        first = false;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Bright sweeping dot
    if (active) {
      const dotY = baseY + this.waveSample((cursorX / 256) * 2.2 - 0.1) * amp;
      ctx.fillStyle = '#d2ffe9';
      ctx.beginPath();
      ctx.arc(cursorX, dotY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    this.texture.needsUpdate = true;
  }

  dispose(): void {
    this.texture.dispose();
  }
}
