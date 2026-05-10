import * as THREE from "three";

function makeTexture(canvas: HTMLCanvasElement, repeat = 4, aniso = 16) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = aniso;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function drawPyramidCell(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  sz: number,
) {
  const cx = ox + sz / 2;
  const cy = oy + sz / 2;

  // Top-left facet (most lit)
  const tl = ctx.createLinearGradient(ox, oy, cx, cy);
  tl.addColorStop(0, "rgba(255,255,255,0.28)");
  tl.addColorStop(1, "rgba(255,255,255,0.04)");
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(ox, oy);
  ctx.lineTo(ox + sz, oy);
  ctx.closePath();
  ctx.fillStyle = tl;
  ctx.fill();

  // Right facet (mid lit)
  const rt = ctx.createLinearGradient(ox + sz, oy, cx, cy);
  rt.addColorStop(0, "rgba(255,255,255,0.12)");
  rt.addColorStop(1, "rgba(0,0,0,0.06)");
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(ox + sz, oy);
  ctx.lineTo(ox + sz, oy + sz);
  ctx.closePath();
  ctx.fillStyle = rt;
  ctx.fill();

  // Bottom facet (shadow)
  const bt = ctx.createLinearGradient(cx, cy, cx, oy + sz);
  bt.addColorStop(0, "rgba(0,0,0,0.08)");
  bt.addColorStop(1, "rgba(0,0,0,0.50)");
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(ox + sz, oy + sz);
  ctx.lineTo(ox, oy + sz);
  ctx.closePath();
  ctx.fillStyle = bt;
  ctx.fill();

  // Left facet (deep shadow)
  const lt = ctx.createLinearGradient(ox, oy, cx, cy);
  lt.addColorStop(0, "rgba(0,0,0,0.38)");
  lt.addColorStop(1, "rgba(0,0,0,0.04)");
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(ox, oy + sz);
  ctx.lineTo(ox, oy);
  ctx.closePath();
  ctx.fillStyle = lt;
  ctx.fill();

  // Groove lines
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(ox, oy, sz, sz);
}

export interface ShortsTextures {
  fabricMap: THREE.CanvasTexture;
  paddingMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function createShortsTextures(aniso = 16): ShortsTextures {
  const SIZE = 1024;
  const PYR = 36;

  // ── 1. Fabric Map: diagonal rib weave + perforations ──
  const fabCanvas = document.createElement("canvas");
  fabCanvas.width = SIZE;
  fabCanvas.height = SIZE;
  const fCtx = fabCanvas.getContext("2d")!;

  fCtx.fillStyle = "#c8c8c8";
  fCtx.fillRect(0, 0, SIZE, SIZE);

  for (let i = -SIZE; i < SIZE * 2; i += 7) {
    fCtx.beginPath();
    fCtx.moveTo(i, 0);
    fCtx.lineTo(i + SIZE, SIZE);
    fCtx.strokeStyle = "rgba(0,0,0,0.09)";
    fCtx.lineWidth = 2;
    fCtx.stroke();

    fCtx.beginPath();
    fCtx.moveTo(i + 3, 0);
    fCtx.lineTo(i + 3 + SIZE, SIZE);
    fCtx.strokeStyle = "rgba(255,255,255,0.04)";
    fCtx.lineWidth = 1;
    fCtx.stroke();
  }

  for (let y = 6; y < SIZE; y += 10) {
    for (let x = y % 20 === 6 ? 5 : 10; x < SIZE; x += 20) {
      fCtx.beginPath();
      fCtx.arc(x, y, 1.2, 0, Math.PI * 2);
      fCtx.fillStyle = "rgba(0,0,0,0.12)";
      fCtx.fill();
    }
  }

  const fabricMap = makeTexture(fabCanvas, 5, aniso);

  // ── 2. Padding Map: triangular pyramid grid ──
  const padCanvas = document.createElement("canvas");
  padCanvas.width = SIZE;
  padCanvas.height = SIZE;
  const pCtx = padCanvas.getContext("2d")!;

  pCtx.fillStyle = "#5a5a5a";
  pCtx.fillRect(0, 0, SIZE, SIZE);

  const rows = Math.ceil(SIZE / PYR) + 2;
  const cols = Math.ceil(SIZE / PYR) + 2;

  for (let r = -1; r < rows; r++) {
    for (let c = -1; c < cols; c++) {
      drawPyramidCell(pCtx, c * PYR, r * PYR, PYR);
    }
  }

  // Brand watermark
  pCtx.save();
  pCtx.font = "bold 18px Arial";
  pCtx.fillStyle = "rgba(0,0,0,0.18)";
  pCtx.textAlign = "center";
  for (let y = 60; y < SIZE; y += 120) {
    for (let x = 80; x < SIZE; x += 160) {
      pCtx.save();
      pCtx.translate(x, y);
      pCtx.rotate(-0.3);
      pCtx.fillText("CHAMPRO", 0, 0);
      pCtx.restore();
    }
  }
  pCtx.restore();

  const paddingMap = makeTexture(padCanvas, 4, aniso);

  // ── 3. Roughness Map: smooth peaks, rough valleys ──
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = SIZE;
  roughCanvas.height = SIZE;
  const rCtx = roughCanvas.getContext("2d")!;

  rCtx.fillStyle = "#888888";
  rCtx.fillRect(0, 0, SIZE, SIZE);

  for (let r = -1; r < rows; r++) {
    for (let c = -1; c < cols; c++) {
      const ox = c * PYR;
      const oy = r * PYR;
      const cx = ox + PYR / 2;
      const cy = oy + PYR / 2;

      const g = rCtx.createRadialGradient(cx, cy, 0, cx, cy, PYR * 0.7);
      g.addColorStop(0, "rgba(255,255,255,0.85)");
      g.addColorStop(0.6, "rgba(120,120,120,0.4)");
      g.addColorStop(1, "rgba(0,0,0,0.55)");
      rCtx.fillStyle = g;
      rCtx.fillRect(ox, oy, PYR, PYR);
    }
  }

  const roughnessMap = makeTexture(roughCanvas, 4, aniso);

  return { fabricMap, paddingMap, roughnessMap };
}