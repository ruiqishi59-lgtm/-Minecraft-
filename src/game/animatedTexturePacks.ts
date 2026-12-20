import * as THREE from 'three';

export interface AnimatedTextureEntry {
  key: string;
  texture: THREE.CanvasTexture;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  drawFrame: (ctx: CanvasRenderingContext2D, t: number) => void;
}

const PACK_SIZE = 64;

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function boostAnimeRgb(r: number, g: number, b: number, satBoost = 1.24, brightShift = 8): [number, number, number] {
  const avg = (r + g + b) / 3;
  // Quantize subtly into clean cel-shaded steps (18-level steps) while keeping vibrant hues
  let nr = avg + (r - avg) * satBoost + brightShift;
  let ng = avg + (g - avg) * satBoost + brightShift;
  let nb = avg + (b - avg) * satBoost + brightShift;
  nr = Math.round(clampByte(nr) / 14) * 14;
  ng = Math.round(clampByte(ng) / 14) * 14;
  nb = Math.round(clampByte(nb) / 14) * 14;
  return [clampByte(nr), clampByte(ng), clampByte(nb)];
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
  color = '#ffffff'
) {
  if (alpha <= 0.05 || radius <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx + radius * 0.28, cy - radius * 0.28);
  ctx.lineTo(cx + radius, cy);
  ctx.lineTo(cx + radius * 0.28, cy + radius * 0.28);
  ctx.lineTo(cx, cy + radius);
  ctx.lineTo(cx - radius * 0.28, cy + radius * 0.28);
  ctx.lineTo(cx - radius, cy);
  ctx.lineTo(cx - radius * 0.28, cy - radius * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function createCanvas64(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = PACK_SIZE;
  canvas.height = PACK_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}

function applyCanvasToTexture(
  tex: THREE.CanvasTexture,
  canvas: HTMLCanvasElement,
  isAnimated: boolean
) {
  tex.image = canvas;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (isAnimated) {
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
  } else {
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
  }
  tex.needsUpdate = true;
}

/**
 * Automatically transforms ANY 16x16 procedural block canvas into a crisp 64x64
 * cel-shaded Cartoon / Anime texture while preserving alpha transparency masks.
 */
function cartoonizeCanvasTo64(
  srcCanvas: HTMLCanvasElement,
  hasCutoutAlpha: boolean
): HTMLCanvasElement {
  const w = srcCanvas.width || 16;
  const h = srcCanvas.height || 16;
  const sctx = srcCanvas.getContext('2d')!;
  const srcData = sctx.getImageData(0, 0, w, h).data;

  // Read smoothed neighborhood average in 16x16 space to eliminate noisy grain
  const cellR = new Float32Array(w * h);
  const cellG = new Float32Array(w * h);
  const cellB = new Float32Array(w * h);
  const cellA = new Uint8Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const a = srcData[idx + 3];
      cellA[y * w + x] = a;
      if (a < 28) continue;

      let sr = srcData[idx] * 2;
      let sg = srcData[idx + 1] * 2;
      let sb = srcData[idx + 2] * 2;
      let weight = 2;

      const neighbors = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1]
      ];
      for (const [nx, ny] of neighbors) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const nIdx = (ny * w + nx) * 4;
        if (srcData[nIdx + 3] < 28) continue;
        const diff =
          Math.abs(srcData[nIdx] - srcData[idx]) +
          Math.abs(srcData[nIdx + 1] - srcData[idx + 1]) +
          Math.abs(srcData[nIdx + 2] - srcData[idx + 2]);
        // Only blend neighbors of similar region so crisp plank/brick lines remain sharp!
        if (diff < 68) {
          sr += srcData[nIdx];
          sg += srcData[nIdx + 1];
          sb += srcData[nIdx + 2];
          weight += 1;
        }
      }

      const [br, bg, bb] = boostAnimeRgb(sr / weight, sg / weight, sb / weight);
      cellR[y * w + x] = br;
      cellG[y * w + x] = bg;
      cellB[y * w + x] = bb;
    }
  }

  const { canvas, ctx } = createCanvas64();
  const scale = PACK_SIZE / w;
  ctx.clearRect(0, 0, PACK_SIZE, PACK_SIZE);

  // Fill smooth cel-shaded regions
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const a = cellA[i];
      if (a < 28) continue;
      ctx.fillStyle = `rgba(${cellR[i]},${cellG[i]},${cellB[i]},${(a / 255).toFixed(2)})`;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }

  // Draw crisp comic-ink contour lines along high-contrast boundaries & alpha silhouettes
  ctx.fillStyle = 'rgba(34, 24, 20, 0.56)';
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (cellA[i] < 28) continue;
      const checkEdge = (nx: number, ny: number, ex: number, ey: number, ew: number, eh: number) => {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) {
          if (hasCutoutAlpha) ctx.fillRect(ex, ey, ew, eh);
          return;
        }
        const ni = ny * w + nx;
        if (cellA[ni] < 28) {
          ctx.fillRect(ex, ey, ew, eh);
          return;
        }
        const contrast =
          Math.abs(cellR[ni] - cellR[i]) +
          Math.abs(cellG[ni] - cellG[i]) +
          Math.abs(cellB[ni] - cellB[i]);
        if (contrast > 105) {
          ctx.fillRect(ex, ey, ew, eh);
        }
      };

      const px = x * scale;
      const py = y * scale;
      checkEdge(x + 1, y, px + scale - 1, py, 1, scale);
      checkEdge(x, y + 1, px, py + scale - 1, scale, 1);
    }
  }

  // Subtle cartoon block bevel highlight & ink border on solid opaque blocks
  if (!hasCutoutAlpha) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(2, 2, PACK_SIZE - 4, 2);
    ctx.fillRect(2, 2, 2, PACK_SIZE - 4);
    ctx.fillStyle = 'rgba(20, 14, 12, 0.22)';
    ctx.fillRect(0, PACK_SIZE - 2, PACK_SIZE, 2);
    ctx.fillRect(PACK_SIZE - 2, 0, 2, PACK_SIZE);
    ctx.strokeStyle = 'rgba(32, 22, 18, 0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, PACK_SIZE - 2, PACK_SIZE - 2);
  }

  return canvas;
}

function drawAnimeFrameBorder(ctx: CanvasRenderingContext2D, inkColor = '#2a1d17', highlightAlpha = 0.22) {
  ctx.fillStyle = `rgba(255,255,255,${highlightAlpha})`;
  ctx.fillRect(2, 2, PACK_SIZE - 4, 3);
  ctx.fillRect(2, 2, 3, PACK_SIZE - 4);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(2, PACK_SIZE - 4, PACK_SIZE - 4, 2);
  ctx.fillRect(PACK_SIZE - 4, 2, 2, PACK_SIZE - 4);
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, PACK_SIZE - 2, PACK_SIZE - 2);
}

/**
 * Hand-crafted 64x64 Cartoon / Anime Block Art for iconic world blocks
 */
function buildCartoonHeroStatic(key: string): HTMLCanvasElement | null {
  if (key === 'grass_top') {
    const { canvas, ctx } = createCanvas64();
    const grad = ctx.createLinearGradient(0, 0, PACK_SIZE, PACK_SIZE);
    grad.addColorStop(0, '#72e34d');
    grad.addColorStop(1, '#44b82e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);

    // Soft cel-shaded meadow patches
    ctx.fillStyle = '#8ef065';
    ctx.beginPath();
    ctx.arc(18, 16, 11, 0, Math.PI * 2);
    ctx.arc(48, 42, 10, 0, Math.PI * 2);
    ctx.fill();

    // Curved cartoon grass blades
    const blades = [
      [12, 20], [34, 14], [50, 22], [22, 46], [42, 54], [14, 52]
    ];
    blades.forEach(([bx, by]) => {
      ctx.strokeStyle = '#24661a';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 3, by - 7, bx - 5, by - 9);
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 6, bx + 5, by - 8);
      ctx.stroke();
    });

    // Cute tiny anime flowers
    [[26, 28], [48, 14]].forEach(([fx, fy]) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(fx - 2, fy, 2, 0, Math.PI * 2);
      ctx.arc(fx + 2, fy, 2, 0, Math.PI * 2);
      ctx.arc(fx, fy - 2, 2, 0, Math.PI * 2);
      ctx.arc(fx, fy + 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    drawAnimeFrameBorder(ctx, '#1e4d17', 0.25);
    return canvas;
  }

  if (key === 'grass_side') {
    const { canvas, ctx } = createCanvas64();
    // Warm cel-shaded cartoon dirt base
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.fillStyle = '#7f4f32';
    ctx.fillRect(0, 46, PACK_SIZE, 18);

    // Smooth cartoon pebbles
    [
      [14, 34, 5], [44, 38, 6], [28, 50, 4.5], [52, 52, 4], [12, 54, 3.5]
    ].forEach(([px, py, pr]) => {
      ctx.fillStyle = '#6c442d';
      ctx.beginPath();
      ctx.arc(px, py + 1, pr + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b07b58';
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Scalloped bubbly cartoon grass cap
    ctx.fillStyle = '#255c18';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(PACK_SIZE, 0);
    ctx.lineTo(PACK_SIZE, 18);
    ctx.quadraticCurveTo(54, 27, 46, 18);
    ctx.quadraticCurveTo(36, 26, 28, 17);
    ctx.quadraticCurveTo(18, 28, 10, 18);
    ctx.quadraticCurveTo(4, 24, 0, 19);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#62d943';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(PACK_SIZE, 0);
    ctx.lineTo(PACK_SIZE, 15);
    ctx.quadraticCurveTo(54, 23, 46, 15);
    ctx.quadraticCurveTo(36, 23, 28, 14);
    ctx.quadraticCurveTo(18, 24, 10, 15);
    ctx.quadraticCurveTo(4, 20, 0, 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#92f573';
    ctx.fillRect(2, 2, PACK_SIZE - 4, 5);
    drawAnimeFrameBorder(ctx, '#2a1d17', 0.16);
    return canvas;
  }

  if (key === 'dirt') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.fillStyle = '#b07854';
    ctx.fillRect(4, 4, 26, 14);
    ctx.fillRect(36, 26, 22, 14);
    ctx.fillStyle = '#7d4d30';
    ctx.fillRect(6, 40, 24, 16);
    [
      [16, 18, 5], [46, 14, 4], [28, 36, 5.5], [50, 48, 4.5], [14, 50, 4]
    ].forEach(([px, py, pr]) => {
      ctx.fillStyle = '#4e2f1e';
      ctx.beginPath();
      ctx.arc(px, py + 1.5, pr + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8b6e61';
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });
    drawAnimeFrameBorder(ctx, '#382216', 0.16);
    return canvas;
  }

  if (key === 'stone') {
    const { canvas, ctx } = createCanvas64();
    const grad = ctx.createLinearGradient(0, 0, PACK_SIZE, PACK_SIZE);
    grad.addColorStop(0, '#9eaabd');
    grad.addColorStop(1, '#798599');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);

    // Bold cel-shaded stone facets
    ctx.fillStyle = '#b7c3d6';
    ctx.fillRect(6, 6, 24, 12);
    ctx.fillRect(36, 20, 20, 10);
    ctx.fillStyle = '#687387';
    ctx.fillRect(10, 38, 22, 12);

    // Crisp cartoon rock fracture lines
    ctx.strokeStyle = '#464f61';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, 24);
    ctx.lineTo(24, 24);
    ctx.lineTo(30, 30);
    ctx.moveTo(36, 14);
    ctx.lineTo(52, 14);
    ctx.moveTo(28, 50);
    ctx.lineTo(48, 50);
    ctx.stroke();

    drawAnimeFrameBorder(ctx, '#363e4d', 0.24);
    return canvas;
  }

  if (key === 'cobblestone') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#3b4252';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    const stones: [number, number, number, number, string][] = [
      [3, 3, 27, 17, '#9aa5b8'],
      [33, 3, 28, 19, '#8894a8'],
      [3, 23, 18, 18, '#818da1'],
      [24, 25, 22, 16, '#a5b0c4'],
      [49, 25, 12, 18, '#8d99ad'],
      [3, 44, 29, 17, '#94a0b5'],
      [35, 46, 26, 15, '#7e8a9e']
    ];
    stones.forEach(([sx, sy, sw, sh, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.roundRect(sx + 2, sy + 2, sw - 6, 4, 2);
      ctx.fill();
      ctx.strokeStyle = '#2b303d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 5);
      ctx.stroke();
    });
    return canvas;
  }

  if (key === 'wood_side') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#7d5634';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.fillStyle = '#916741';
    ctx.fillRect(6, 0, 12, PACK_SIZE);
    ctx.fillRect(28, 0, 14, PACK_SIZE);
    ctx.fillRect(50, 0, 10, PACK_SIZE);

    ctx.strokeStyle = '#472d18';
    ctx.lineWidth = 2.5;
    [18, 42, 58].forEach((vx, idx) => {
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.bezierCurveTo(vx + (idx % 2 === 0 ? 3 : -3), 22, vx - 2, 44, vx, PACK_SIZE);
      ctx.stroke();
    });
    // Cute wood knot
    ctx.strokeStyle = '#472d18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(30, 32, 4, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawAnimeFrameBorder(ctx, '#3b2413', 0.14);
    return canvas;
  }

  if (key === 'wood_top') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#6f4a2a';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.fillStyle = '#eab87d';
    ctx.fillRect(6, 6, PACK_SIZE - 12, PACK_SIZE - 12);
    [12, 20, 26].forEach((r) => {
      ctx.strokeStyle = '#b57e45';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(PACK_SIZE / 2 - r, PACK_SIZE / 2 - r, r * 2, r * 2);
    });
    ctx.fillStyle = '#9c6734';
    ctx.fillRect(28, 28, 8, 8);
    drawAnimeFrameBorder(ctx, '#3b2413', 0.14);
    return canvas;
  }

  if (key === 'planks') {
    const { canvas, ctx } = createCanvas64();
    const tones = ['#e0a969', '#d49a59', '#e5b376', '#cc9050'];
    for (let i = 0; i < 4; i++) {
      const y = i * 16;
      ctx.fillStyle = tones[i];
      ctx.fillRect(0, y, PACK_SIZE, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, y + 1, PACK_SIZE, 3);
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(0, y + 14, PACK_SIZE, 2);
      const splitX = i % 2 === 0 ? 32 : 16;
      ctx.fillRect(splitX, y, 2, 16);
      if (i % 2 === 1) ctx.fillRect(48, y, 2, 16);
    }
    drawAnimeFrameBorder(ctx, '#4f3117', 0.16);
    return canvas;
  }

  if (key === 'sand') {
    const { canvas, ctx } = createCanvas64();
    const grad = ctx.createLinearGradient(0, 0, PACK_SIZE, PACK_SIZE);
    grad.addColorStop(0, '#fae69e');
    grad.addColorStop(1, '#e6c873');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    [16, 36, 52].forEach((sy) => {
      ctx.beginPath();
      ctx.moveTo(6, sy);
      ctx.bezierCurveTo(22, sy - 5, 42, sy + 5, 58, sy);
      ctx.stroke();
    });
    drawAnimeFrameBorder(ctx, '#b8943c', 0.2);
    return canvas;
  }

  if (key === 'brick') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#efe5d8';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    const drawRow = (y: number, cols: [number, number, string][]) => {
      cols.forEach(([x, w, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(x, y, w, 13, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.24)';
        ctx.fillRect(x + 2, y + 2, w - 4, 3);
        ctx.strokeStyle = '#5c261c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, w, 13, 3);
        ctx.stroke();
      });
    };
    drawRow(1, [[1, 29, '#d15643'], [33, 30, '#bf4937']]);
    drawRow(17, [[1, 14, '#c44d3b'], [18, 28, '#db5f4b'], [49, 14, '#bd4735']]);
    drawRow(33, [[1, 29, '#bf4937'], [33, 30, '#d65a47']]);
    drawRow(49, [[1, 18, '#d45845'], [22, 26, '#c24b39'], [51, 12, '#cf5442']]);
    return canvas;
  }

  if (key === 'tatami_mat') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#c8d67a';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.strokeStyle = '#a8ba56';
    ctx.lineWidth = 2;
    for (let y = 4; y < PACK_SIZE; y += 6) {
      ctx.beginPath();
      ctx.moveTo(4, y);
      ctx.lineTo(PACK_SIZE - 4, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#1f4d36';
    ctx.fillRect(0, 0, 7, PACK_SIZE);
    ctx.fillRect(PACK_SIZE - 7, 0, 7, PACK_SIZE);
    drawAnimeFrameBorder(ctx, '#203b25', 0.16);
    return canvas;
  }

  if (key === 'shoji_screen') {
    const { canvas, ctx } = createCanvas64();
    ctx.fillStyle = '#fff9eb';
    ctx.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
    ctx.fillStyle = 'rgba(253, 230, 138, 0.25)';
    ctx.fillRect(6, 6, 52, 52);
    ctx.fillStyle = '#5c3b20';
    for (let i = 0; i <= 3; i++) {
      const p = i * 20;
      ctx.fillRect(p, 0, 4, PACK_SIZE);
      ctx.fillRect(0, p, PACK_SIZE, 4);
    }
    return canvas;
  }

  return null;
}

/**
 * Registers live animated 64x64 Cartoon / Anime block textures!
 */
function buildCartoonAnimatedEntry(
  key: string,
  tex: THREE.CanvasTexture
): AnimatedTextureEntry | null {
  const leafPalettes: Record<string, { base: string; light: string; dark: string; ink: string; sparkle: string }> = {
    leaves: { base: '#49c433', light: '#7ef25c', dark: '#2d8a1e', ink: '#1a5412', sparkle: '#fef08a' },
    birch_leaves: { base: '#7cd957', light: '#aff587', dark: '#4fa331', ink: '#2d631a', sparkle: '#ffffff' },
    spruce_leaves: { base: '#2c8a5e', light: '#47b881', dark: '#1b5c3d', ink: '#0f3824', sparkle: '#bae6fd' },
    golden_leaves: { base: '#fbbf24', light: '#fef08a', dark: '#d97706', ink: '#92400e', sparkle: '#ffffff' },
    sakura_blossom_block: { base: '#f9a8d4', light: '#fbcfe8', dark: '#f472b6', ink: '#9d174d', sparkle: '#ffffff' },
    festive_tree_leaves: { base: '#15803d', light: '#22c55e', dark: '#14532d', ink: '#052e16', sparkle: '#fde047' }
  };

  if (key === 'water') {
    const { canvas, ctx } = createCanvas64();
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      c.clearRect(0, 0, PACK_SIZE, PACK_SIZE);
      const grad = c.createLinearGradient(0, 0, 0, PACK_SIZE);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(1, '#0284c7');
      c.fillStyle = grad;
      c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);

      // Scrolling stylized cartoon wave ribbons
      for (let row = 0; row < 4; row++) {
        const yBase = 10 + row * 16;
        const shift = ((t * 22 + row * 14) % 32);
        c.strokeStyle = 'rgba(224, 247, 255, 0.85)';
        c.lineWidth = 3;
        c.lineCap = 'round';
        c.beginPath();
        for (let x = -16; x <= PACK_SIZE + 16; x += 16) {
          const wx = x + shift;
          const wy = yBase + Math.sin((x + t * 18) * 0.14 + row) * 3.5;
          if (x === -16) c.moveTo(wx, wy);
          else c.lineTo(wx, wy);
        }
        c.stroke();
      }

      // Sparkling sun diamond glints
      const p1 = Math.max(0, Math.sin(t * 3.2));
      const p2 = Math.max(0, Math.cos(t * 2.7 + 1.2));
      drawFourPointStar(c, 18, 18, 5 * p1, p1 * 0.95);
      drawFourPointStar(c, 48, 44, 4.5 * p2, p2 * 0.9);
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  if (key === 'lava') {
    const { canvas, ctx } = createCanvas64();
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      const pulse = Math.sin(t * 2.8) * 0.5 + 0.5;
      c.fillStyle = '#b91c1c';
      c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);

      // Flowing cel-shaded orange magma cells
      const blobs = [
        [16, 16, 13], [46, 20, 12], [22, 46, 14], [50, 48, 11]
      ];
      blobs.forEach(([bx, by, br], idx) => {
        const ox = Math.sin(t * 1.9 + idx * 1.7) * 4;
        const oy = Math.cos(t * 1.5 + idx * 2.1) * 4;
        const r = br + Math.sin(t * 3.2 + idx) * 2.2;
        c.fillStyle = '#f97316';
        c.beginPath();
        c.arc(bx + ox, by + oy, r, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fde047';
        c.beginPath();
        c.arc(bx + ox - 2, by + oy - 2, r * 0.45, 0, Math.PI * 2);
        c.fill();
      });

      c.fillStyle = `rgba(255, 255, 224, ${(0.35 + pulse * 0.45).toFixed(2)})`;
      c.beginPath();
      c.arc(32, 32, 4 + pulse * 3, 0, Math.PI * 2);
      c.fill();
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  if (key === 'heaven_portal') {
    const { canvas, ctx } = createCanvas64();
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      const grad = c.createRadialGradient(32, 32, 4, 32, 32, 42);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.45, '#67e8f9');
      grad.addColorStop(1, '#7c3aed');
      c.fillStyle = grad;
      c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);

      c.save();
      c.translate(32, 32);
      c.rotate(t * 2.2);
      c.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      c.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.arc(10, 0, 14, 0, Math.PI * 1.15);
        c.stroke();
      }
      c.restore();

      drawFourPointStar(c, 16, 16, 5, 0.9);
      drawFourPointStar(c, 48, 48, 5, 0.9);
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  if (key === 'glowstone' || key === 'lantern' || key === 'festival_lantern_red' || key === 'jack_o_lantern_front') {
    const { canvas, ctx } = createCanvas64();
    const isRed = key === 'festival_lantern_red';
    const isPumpkin = key === 'jack_o_lantern_front';
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      const glow = 0.5 + 0.5 * Math.sin(t * 4.2);
      if (isPumpkin) {
        c.fillStyle = '#ea580c';
        c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
        c.fillStyle = '#c2410c';
        [14, 32, 50].forEach((rx) => c.fillRect(rx, 0, 2, PACK_SIZE));
        const eyeCol = glow > 0.45 ? '#fef08a' : '#fde047';
        c.fillStyle = eyeCol;
        c.beginPath();
        c.moveTo(12, 26); c.lineTo(24, 16); c.lineTo(26, 26); c.fill();
        c.beginPath();
        c.moveTo(52, 26); c.lineTo(40, 16); c.lineTo(38, 26); c.fill();
        c.fillRect(14, 40, 36, 10);
        c.fillStyle = '#c2410c';
        c.fillRect(24, 40, 5, 4);
        c.fillRect(36, 46, 5, 4);
        drawAnimeFrameBorder(c, '#7c2d12', 0.18);
        return;
      }

      if (isRed) {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
        c.fillStyle = '#ef4444';
        c.beginPath();
        c.roundRect(6, 8, 52, 48, 10);
        c.fill();
        c.fillStyle = `rgba(254, 240, 138, ${(0.5 + glow * 0.45).toFixed(2)})`;
        c.beginPath();
        c.arc(32, 32, 14 + glow * 3, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fbbf24';
        c.fillRect(16, 4, 32, 6);
        c.fillRect(16, 54, 32, 6);
        drawAnimeFrameBorder(c, '#7f1d1d', 0.2);
        return;
      }

      c.fillStyle = key === 'lantern' ? '#1e293b' : '#b45309';
      c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
      c.fillStyle = '#f59e0b';
      c.beginPath();
      c.roundRect(6, 6, 52, 52, 6);
      c.fill();
      c.fillStyle = `rgba(254, 249, 195, ${(0.65 + glow * 0.35).toFixed(2)})`;
      c.beginPath();
      c.roundRect(12, 12, 40, 40, 6);
      c.fill();
      drawFourPointStar(c, 32, 32, 10 + glow * 5, 0.9, '#ffffff');
      drawAnimeFrameBorder(c, key === 'lantern' ? '#0f172a' : '#78350f', 0.22);
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  if (key === 'torch') {
    const { canvas, ctx } = createCanvas64();
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      c.clearRect(0, 0, PACK_SIZE, PACK_SIZE);
      const sway = Math.sin(t * 8.5) * 2.5;
      // Cartoon wooden handle
      c.fillStyle = '#78350f';
      c.fillRect(26, 26, 12, 34);
      c.fillStyle = '#b45309';
      c.fillRect(28, 28, 5, 30);
      c.strokeStyle = '#3b1c0a';
      c.lineWidth = 2;
      c.strokeRect(26, 26, 12, 34);

      // Animated anime flame
      c.fillStyle = 'rgba(251, 146, 60, 0.45)';
      c.beginPath();
      c.arc(32 + sway * 0.4, 18, 15, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#f97316';
      c.beginPath();
      c.moveTo(22, 26);
      c.quadraticCurveTo(22, 10, 32 + sway, 4);
      c.quadraticCurveTo(42, 10, 42, 26);
      c.closePath();
      c.fill();

      c.fillStyle = '#fef08a';
      c.beginPath();
      c.moveTo(26, 25);
      c.quadraticCurveTo(27, 15, 32 + sway * 0.7, 10);
      c.quadraticCurveTo(37, 15, 38, 25);
      c.closePath();
      c.fill();
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  if (leafPalettes[key]) {
    const pal = leafPalettes[key];
    const { canvas, ctx } = createCanvas64();
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      c.clearRect(0, 0, PACK_SIZE, PACK_SIZE);
      const puffs: [number, number, number][] = [
        [18, 18, 15], [46, 18, 14], [32, 30, 16], [16, 46, 15], [46, 46, 15], [32, 12, 11], [32, 50, 11]
      ];
      // Outer ink contour pass
      c.fillStyle = pal.ink;
      puffs.forEach(([px, py, pr]) => {
        c.beginPath();
        c.arc(px, py, pr + 2, 0, Math.PI * 2);
        c.fill();
      });
      // Base cel body
      c.fillStyle = pal.base;
      puffs.forEach(([px, py, pr]) => {
        c.beginPath();
        c.arc(px, py, pr, 0, Math.PI * 2);
        c.fill();
      });
      // Shadow & sunny cel highlights
      c.fillStyle = pal.dark;
      c.beginPath();
      c.arc(46, 46, 11, 0, Math.PI * 2);
      c.arc(16, 48, 10, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = pal.light;
      puffs.slice(0, 3).forEach(([px, py, pr]) => {
        c.beginPath();
        c.arc(px - 3, py - 3, pr * 0.55, 0, Math.PI * 2);
        c.fill();
      });

      if (key === 'festive_tree_leaves') {
        const blink = Math.floor(t * 3) % 2 === 0;
        const bulbs: [number, number, string][] = [
          [16, 18, blink ? '#ef4444' : '#fde047'],
          [46, 20, blink ? '#38bdf8' : '#ef4444'],
          [26, 44, blink ? '#fde047' : '#38bdf8'],
          [48, 46, blink ? '#a855f7' : '#22c55e']
        ];
        bulbs.forEach(([bx, by, col]) => {
          c.fillStyle = col;
          c.beginPath();
          c.arc(bx, by, 4, 0, Math.PI * 2);
          c.fill();
        });
      } else {
        const glint = Math.max(0, Math.sin(t * 2.5 + (key.length % 5)));
        drawFourPointStar(c, 22, 20, 4.5 * glint, glint * 0.9, pal.sparkle);
        drawFourPointStar(c, 46, 38, 3.8 * (1 - glint), (1 - glint) * 0.85, pal.sparkle);
      }
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  const gemConfigs: Record<string, { bg: string; gem: string; gemLight: string; isBlock: boolean }> = {
    diamond_ore: { bg: '#8b96ab', gem: '#22d3ee', gemLight: '#cffafe', isBlock: false },
    emerald_block: { bg: '#10b981', gem: '#34d399', gemLight: '#ecfdf5', isBlock: true },
    diamond_block: { bg: '#06b6d4', gem: '#67e8f9', gemLight: '#ffffff', isBlock: true },
    redstone_ore: { bg: '#8b96ab', gem: '#ef4444', gemLight: '#fecaca', isBlock: false },
    redstone_block: { bg: '#dc2626', gem: '#f87171', gemLight: '#fee2e2', isBlock: true },
    ruby_ore: { bg: '#8b96ab', gem: '#e11d48', gemLight: '#ffe4e6', isBlock: false }
  };

  if (gemConfigs[key]) {
    const cfg = gemConfigs[key];
    const { canvas, ctx } = createCanvas64();
    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      c.fillStyle = cfg.bg;
      c.fillRect(0, 0, PACK_SIZE, PACK_SIZE);
      if (cfg.isBlock) {
        c.fillStyle = cfg.gem;
        c.beginPath();
        c.roundRect(7, 7, 50, 50, 8);
        c.fill();
        c.fillStyle = cfg.gemLight;
        c.beginPath();
        c.moveTo(14, 14);
        c.lineTo(36, 14);
        c.lineTo(14, 36);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        c.lineWidth = 2.5;
        c.strokeRect(7, 7, 50, 50);
      } else {
        const crystals = [
          [14, 14, 12], [42, 16, 11], [22, 38, 13], [46, 44, 10]
        ];
        crystals.forEach(([cx, cy, cs]) => {
          c.fillStyle = cfg.gem;
          c.beginPath();
          c.roundRect(cx, cy, cs, cs, 3);
          c.fill();
          c.fillStyle = cfg.gemLight;
          c.fillRect(cx + 2, cy + 2, cs * 0.45, cs * 0.45);
          c.strokeStyle = '#1e293b';
          c.lineWidth = 2;
          c.strokeRect(cx, cy, cs, cs);
        });
      }
      const s1 = Math.max(0, Math.sin(t * 3.8));
      const s2 = Math.max(0, Math.cos(t * 3.4 + 0.9));
      drawFourPointStar(c, 20, 20, 6.5 * s1, s1, '#ffffff');
      drawFourPointStar(c, 46, 44, 6.0 * s2, s2, '#ffffff');
      drawAnimeFrameBorder(c, '#1e293b', 0.25);
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  if (key === 'glass' || key === 'tinted_glass' || key === 'plasma_glass') {
    const { canvas, ctx } = createCanvas64();
    const frameCol = key === 'plasma_glass' ? '#a855f7' : key === 'tinted_glass' ? '#475569' : '#38bdf8';
    const fillCol =
      key === 'plasma_glass'
        ? 'rgba(216, 180, 254, 0.28)'
        : key === 'tinted_glass'
        ? 'rgba(51, 65, 85, 0.45)'
        : 'rgba(186, 230, 253, 0.22)';

    const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
      c.clearRect(0, 0, PACK_SIZE, PACK_SIZE);
      c.fillStyle = fillCol;
      c.fillRect(3, 3, PACK_SIZE - 6, PACK_SIZE - 6);

      // Glossy diagonal anime reflection shine sweeping cleanly
      const sweep = ((t * 28) % 90) - 20;
      c.save();
      c.beginPath();
      c.rect(4, 4, PACK_SIZE - 8, PACK_SIZE - 8);
      c.clip();
      c.fillStyle = 'rgba(255, 255, 255, 0.42)';
      c.beginPath();
      c.moveTo(sweep, 0);
      c.lineTo(sweep + 12, 0);
      c.lineTo(sweep - 34, PACK_SIZE);
      c.lineTo(sweep - 46, PACK_SIZE);
      c.closePath();
      c.fill();
      c.restore();

      c.strokeStyle = frameCol;
      c.lineWidth = 4;
      c.strokeRect(2, 2, PACK_SIZE - 4, PACK_SIZE - 4);
      c.strokeStyle = '#0f172a';
      c.lineWidth = 1.5;
      c.strokeRect(0.75, 0.75, PACK_SIZE - 1.5, PACK_SIZE - 1.5);
    };
    drawFrame(ctx, 0);
    applyCanvasToTexture(tex, canvas, true);
    return { key, texture: tex, canvas, ctx, drawFrame };
  }

  return null;
}

const CUTOUT_ALPHA_KEYS = new Set<string>([
  'leaves',
  'birch_leaves',
  'spruce_leaves',
  'golden_leaves',
  'sakura_blossom_block',
  'festive_tree_leaves',
  'torch',
  'glass',
  'tinted_glass',
  'plasma_glass',
  'oak_sapling',
  'birch_sapling',
  'spruce_sapling',
  'sakura_sapling',
  'aether_sapling',
  'tall_grass',
  'poppy',
  'dandelion',
  'sugar_cane',
  'wheat_crop',
  'pumpkin_crop',
  'melon_crop',
  'ladder',
  'iron_bars',
  'cobweb',
  'door_oak',
  'door_oak_top',
  'flower_pot',
  'cactus_side',
  'water',
  'ice'
]);

/**
 * Applies full texture-pack styling (Cartoon/Anime Animated, Retro 8-Bit, Celestial, Gothic)
 * across ALL generated block textures and populates animated texture entries.
 */
export function applyTexturePackStyling(
  packId: string,
  textures: Map<string, THREE.CanvasTexture>,
  animatedEntries: AnimatedTextureEntry[]
) {
  animatedEntries.length = 0;
  if (!packId || packId === 'classic') return;

  if (packId === 'cartoon_anime') {
    textures.forEach((tex, key) => {
      const animated = buildCartoonAnimatedEntry(key, tex);
      if (animated) {
        animatedEntries.push(animated);
        return;
      }

      const heroStatic = buildCartoonHeroStatic(key);
      if (heroStatic) {
        applyCanvasToTexture(tex, heroStatic, false);
        return;
      }

      if (tex.image instanceof HTMLCanvasElement) {
        const hasAlpha = CUTOUT_ALPHA_KEYS.has(key);
        const stylized = cartoonizeCanvasTo64(tex.image, hasAlpha);
        applyCanvasToTexture(tex, stylized, false);
      }
    });
    return;
  }

  // Color / Filter transformations for Retro 8-Bit, Celestial & Dark Gothic packs
  textures.forEach((tex, key) => {
    if (!(tex.image instanceof HTMLCanvasElement)) return;
    const canvas = tex.image;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;

    if (packId === 'retro8bit') {
      // Chunky 2x2 pixel-quantized NES high-contrast palette
      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          const i = (y * w + x) * 4;
          if (d[i + 3] < 24) continue;
          const qr = Math.round(d[i] / 64) * 64;
          const qg = Math.round(d[i + 1] / 64) * 64;
          const qb = Math.round(d[i + 2] / 64) * 64;
          for (let dy = 0; dy < 2 && y + dy < h; dy++) {
            for (let dx = 0; dx < 2 && x + dx < w; dx++) {
              const ni = ((y + dy) * w + (x + dx)) * 4;
              if (d[ni + 3] < 24) continue;
              d[ni] = clampByte(qr);
              d[ni + 1] = clampByte(qg);
              d[ni + 2] = clampByte(qb);
            }
          }
        }
      }
    } else if (packId === 'celestial') {
      // Luminous pastel celestial highlight tint
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 24) continue;
        d[i] = clampByte(d[i] * 1.06 + 18);
        d[i + 1] = clampByte(d[i + 1] * 1.08 + 20);
        d[i + 2] = clampByte(d[i + 2] * 1.12 + 28);
      }
    } else if (packId === 'gothic') {
      // Deep desaturated obsidian & iron medieval contrast
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 24) continue;
        const avg = (d[i] + d[i + 1] + d[i + 2]) / 3;
        d[i] = clampByte((avg * 0.52 + d[i] * 0.48) * 0.78);
        d[i + 1] = clampByte((avg * 0.54 + d[i + 1] * 0.46) * 0.78);
        d[i + 2] = clampByte((avg * 0.48 + d[i + 2] * 0.52) * 0.84 + 4);
      }
    }

    ctx.putImageData(img, 0, 0);
    tex.needsUpdate = true;

    // Give Celestial pack shimmering diamond/water animations too
    if (
      packId === 'celestial' &&
      (key === 'water' || key === 'heaven_portal' || key === 'glowstone' || key === 'diamond_block')
    ) {
      const baseSnap = document.createElement('canvas');
      baseSnap.width = w;
      baseSnap.height = h;
      baseSnap.getContext('2d')!.drawImage(canvas, 0, 0);
      const drawFrame = (c: CanvasRenderingContext2D, t: number) => {
        c.clearRect(0, 0, w, h);
        c.drawImage(baseSnap, 0, 0);
        const s = Math.max(0, Math.sin(t * 3.5 + key.length));
        if (s > 0.25) {
          c.fillStyle = `rgba(255,255,255,${(s * 0.85).toFixed(2)})`;
          const sx = Math.floor(((t * 3) + key.length * 3) % (w - 3));
          const sy = Math.floor(((t * 2) + key.length * 5) % (h - 3));
          c.fillRect(sx, sy + 1, 3, 1);
          c.fillRect(sx + 1, sy, 1, 3);
        }
      };
      animatedEntries.push({ key, texture: tex, canvas, ctx, drawFrame });
    }
  });
}
