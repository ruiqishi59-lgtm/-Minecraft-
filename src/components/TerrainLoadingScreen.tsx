import React, { useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';
import { useTr } from '../i18nContext';

interface TerrainLoadingScreenProps {
  isLoading: boolean;
  worldName?: string;
  worldType?: string;
  customWorldId?: string;
  stage?: string;
  dimension?: 'default' | 'heaven' | 'sun' | 'moon' | 'cosmos';
  onFinished?: () => void;
  onComplete?: () => void;
}

const FILM_SCENES = [
  {
    until: 0.25,
    chapter: '第 1 幕 · 甦醒',
    subtitle: '黎明照亮方塊大陸，冒險者背起行囊踏上全新旅程！'
  },
  {
    until: 0.52,
    chapter: '第 2 幕 · 春櫻神社',
    subtitle: '走過朱紅千本鳥居，在飄舞櫻花瓣中探索古老神社遺跡！'
  },
  {
    until: 0.78,
    chapter: '第 3 幕 · 地底奪寶',
    subtitle: '揮舞鑽石鎬開採閃耀寶石，機靈閃避突襲的綠皮苦力怕！'
  },
  {
    until: 1.0,
    chapter: '最終幕 · 跨界降臨',
    subtitle: '穿過燦爛天界光門，屬於你的方塊傳奇世界即刻展開！'
  }
];

const FILM_DURATION_MS = 9000;
const INK = '#1c1917';

function drawCartoonBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  topCap?: string
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (topCap) {
    ctx.fillStyle = topCap;
    ctx.fillRect(x, y, w, Math.max(6, Math.round(h * 0.28)));
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function drawCartoonHero(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  walkPhase: number,
  options?: {
    shirt?: string;
    hair?: string;
    facing?: 1 | -1;
    holding?: 'pickaxe' | 'sword' | 'none';
    swing?: number;
  }
) {
  const shirt = options?.shirt || '#38bdf8';
  const hair = options?.hair || '#5c3a21';
  const facing = options?.facing || 1;
  const swing = options?.swing || 0;
  const legSwing = Math.sin(walkPhase) * 9;
  const armSwing = Math.cos(walkPhase) * 8;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * facing, scale);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  // Back leg
  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate((-legSwing * Math.PI) / 180);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-7, 0, 12, 22);
  ctx.strokeRect(-7, 0, 12, 22);
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate((legSwing * Math.PI) / 180);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(-5, 0, 12, 22);
  ctx.strokeRect(-5, 0, 12, 22);
  ctx.restore();

  // Torso
  ctx.fillStyle = shirt;
  ctx.fillRect(-10, -40, 20, 26);
  ctx.strokeRect(-10, -40, 20, 26);

  // Head
  ctx.fillStyle = '#fcd5b5';
  ctx.fillRect(-13, -66, 26, 26);
  ctx.strokeRect(-13, -66, 26, 26);

  // Hair cap
  ctx.fillStyle = hair;
  ctx.fillRect(-13, -66, 26, 9);
  ctx.fillRect(-13, -66, 6, 15);
  ctx.strokeRect(-13, -66, 26, 9);

  // Cute cartoon eyes + blush
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1, -55, 5, 5);
  ctx.fillRect(8, -55, 5, 5);
  ctx.fillStyle = '#111827';
  ctx.fillRect(3, -54, 3, 4);
  ctx.fillRect(10, -54, 3, 4);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(1, -48, 4, 2);

  // Smiling mouth
  ctx.beginPath();
  ctx.moveTo(4, -46);
  ctx.quadraticCurveTo(8, -43, 11, -46);
  ctx.stroke();

  // Front Arm + Held Tool
  ctx.save();
  ctx.translate(4, -36);
  ctx.rotate(((armSwing - swing) * Math.PI) / 180);
  ctx.fillStyle = shirt;
  ctx.fillRect(-5, 0, 10, 10);
  ctx.strokeRect(-5, 0, 10, 10);
  ctx.fillStyle = '#fcd5b5';
  ctx.fillRect(-5, 10, 10, 11);
  ctx.strokeRect(-5, 10, 10, 11);

  if (options?.holding === 'pickaxe') {
    ctx.translate(2, 18);
    ctx.rotate(-0.55);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-2, -16, 5, 22);
    ctx.strokeRect(-2, -16, 5, 22);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-12, -21, 24, 7);
    ctx.strokeRect(-12, -21, 24, 7);
  } else if (options?.holding === 'sword') {
    ctx.translate(2, 18);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-2, -6, 5, 10);
    ctx.strokeRect(-2, -6, 5, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-3, -28, 7, 22);
    ctx.strokeRect(-3, -28, 7, 22);
  }
  ctx.restore();

  ctx.restore();
}

function drawCartoonCreeper(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, hop: number) {
  ctx.save();
  ctx.translate(cx, cy - hop);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  // Body
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(-11, -38, 22, 26);
  ctx.strokeRect(-11, -38, 22, 26);

  // Feet
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(-13, -12, 12, 12);
  ctx.strokeRect(-13, -12, 12, 12);
  ctx.fillRect(1, -12, 12, 12);
  ctx.strokeRect(1, -12, 12, 12);

  // Head
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(-13, -62, 26, 24);
  ctx.strokeRect(-13, -62, 26, 24);

  // Classic Creeper expression
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-9, -56, 6, 6);
  ctx.fillRect(3, -56, 6, 6);
  ctx.fillRect(-3, -50, 6, 5);
  ctx.fillRect(-6, -46, 3, 6);
  ctx.fillRect(3, -46, 3, 6);
  ctx.fillRect(-3, -46, 6, 3);
  ctx.restore();
}

export const TerrainLoadingScreen: React.FC<TerrainLoadingScreenProps> = ({
  isLoading,
  worldName = '我的世界',
  worldType = 'default',
  customWorldId,
  dimension = 'default',
  onFinished,
  onComplete
}) => {
  const { tr } = useTr();
  const [progress, setProgress] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const effectiveFinish = onComplete || onFinished;
  const finishRef = useRef(effectiveFinish);
  finishRef.current = effectiveFinish;

  useEffect(() => {
    if (!isLoading) {
      setProgress(0);
      setSceneIdx(0);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    const startTime = performance.now();
    let completed = false;
    let rafId = 0;

    // Seed decorative sakura petals & stars cleanly without per-frame allocation
    const petals = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 47) % 100,
      y: (i * 29) % 100,
      spd: 14 + (i % 5) * 5,
      sway: 1 + (i % 4) * 0.6,
      size: 6 + (i % 4) * 2
    }));

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.max(0, Math.min(1, elapsed / FILM_DURATION_MS));
      const pct = Math.min(100, Math.round(t * 100));
      setProgress(pct);

      const idx = FILM_SCENES.findIndex((s) => t <= s.until);
      setSceneIdx(idx === -1 ? FILM_SCENES.length - 1 : idx);

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          const motion = prefersReducedMotion ? 0 : 1;
          const timeSec = (elapsed / 1000) * motion;
          const groundY = h * 0.72;

          // ========================================================
          // SCENE 1: SUNRISE OVERWORLD
          // ========================================================
          if (t < 0.25) {
            const st = t / 0.25;
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, '#38bdf8');
            sky.addColorStop(0.65, '#bae6fd');
            sky.addColorStop(1, '#fef08a');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            // Cartoon Square Sun
            const sunY = h * (0.38 - st * 0.14);
            ctx.fillStyle = '#fde047';
            ctx.fillRect(w * 0.72, sunY, 74, 74);
            ctx.strokeStyle = INK;
            ctx.lineWidth = 4;
            ctx.strokeRect(w * 0.72, sunY, 74, 74);

            // Fluffy Cartoon Clouds
            for (let c = 0; c < 4; c++) {
              const cx = ((w * (0.12 + c * 0.28) + timeSec * (16 + c * 4)) % (w + 160)) - 80;
              const cy = h * (0.16 + (c % 2) * 0.08);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(cx, cy, 110, 32);
              ctx.fillRect(cx + 22, cy - 16, 64, 18);
              ctx.strokeStyle = INK;
              ctx.lineWidth = 3;
              ctx.strokeRect(cx, cy, 110, 32);
            }

            // Distant Rolling Hills
            ctx.fillStyle = '#4ade80';
            ctx.beginPath();
            ctx.moveTo(0, groundY);
            for (let hx = 0; hx <= w; hx += 60) {
              ctx.lineTo(hx, groundY - 36 - Math.sin(hx * 0.008) * 28);
            }
            ctx.lineTo(w, groundY + 40);
            ctx.lineTo(0, groundY + 40);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3;
            ctx.stroke();

            // Blocky Oak Tree
            const treeX = w * 0.18;
            drawCartoonBlock(ctx, treeX, groundY - 96, 28, 96, '#92400e');
            drawCartoonBlock(ctx, treeX - 42, groundY - 160, 112, 72, '#22c55e', '#4ade80');

            // Tiled Blocky Grass Foreground
            const tileW = 54;
            for (let gx = 0; gx < w + tileW; gx += tileW) {
              drawCartoonBlock(ctx, gx, groundY, tileW, h - groundY, '#78350f', '#22c55e');
            }

            // Two Cartoon Heroes Jogging Together
            const hero1X = w * (0.28 + st * 0.34);
            const hero2X = hero1X - 72;
            drawCartoonHero(ctx, hero1X, groundY - 2, Math.min(1.4, w / 680 + 0.65), timeSec * 10, {
              shirt: '#0ea5e9',
              hair: '#451a03',
              holding: 'sword'
            });
            drawCartoonHero(ctx, hero2X, groundY - 2, Math.min(1.3, w / 720 + 0.6), timeSec * 10 + 1.2, {
              shirt: '#10b981',
              hair: '#c2410c',
              holding: 'none'
            });
          }

          // ========================================================
          // SCENE 2: SAKURA SHINTO SHRINE & PETALS
          // ========================================================
          else if (t < 0.52) {
            const st = (t - 0.25) / 0.27;
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, '#fbcfe8');
            sky.addColorStop(0.55, '#fde68a');
            sky.addColorStop(1, '#fda4af');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            // Soft Sun Halo
            ctx.fillStyle = 'rgba(255, 250, 235, 0.75)';
            ctx.beginPath();
            ctx.arc(w * 0.5, h * 0.34, 96, 0, Math.PI * 2);
            ctx.fill();

            // Cartoon Sakura Trees on left and right
            drawCartoonBlock(ctx, w * 0.12, groundY - 120, 26, 120, '#78350f');
            drawCartoonBlock(ctx, w * 0.12 - 54, groundY - 196, 134, 86, '#f472b6', '#fbcfe8');

            drawCartoonBlock(ctx, w * 0.84, groundY - 120, 26, 120, '#78350f');
            drawCartoonBlock(ctx, w * 0.84 - 54, groundY - 196, 134, 86, '#f472b6', '#fbcfe8');

            // Shinto Shrine Pavilion & Vermilion Torii
            const center = w * 0.5;
            drawCartoonBlock(ctx, center - 110, groundY - 32, 220, 32, '#9ca3af', '#e5e7eb');
            drawCartoonBlock(ctx, center - 74, groundY - 118, 148, 86, '#fef3c7');
            drawCartoonBlock(ctx, center - 96, groundY - 148, 192, 34, '#334155', '#f59e0b');

            // Foreground Vermilion Torii Gate
            drawCartoonBlock(ctx, center - 165, groundY - 155, 22, 155, '#dc2626', '#1c1917');
            drawCartoonBlock(ctx, center + 143, groundY - 155, 22, 155, '#dc2626', '#1c1917');
            drawCartoonBlock(ctx, center - 196, groundY - 178, 392, 24, '#dc2626', '#1c1917');

            // Stone Courtyard Ground
            const tileW = 54;
            for (let gx = 0; gx < w + tileW; gx += tileW) {
              drawCartoonBlock(ctx, gx, groundY, tileW, h - groundY, '#57534e', '#a8a29e');
            }

            // Hero walking up to the shrine
            drawCartoonHero(ctx, w * (0.28 + st * 0.2), groundY - 2, Math.min(1.4, w / 680 + 0.65), timeSec * 7, {
              shirt: '#e11d48',
              hair: '#1e1b4b',
              holding: 'none'
            });

            // Cartoon Cherry Blossom Petals Drifting
            for (const p of petals) {
              const px = ((p.x * 0.01 * w + timeSec * 42 * p.sway) % (w + 40)) - 20;
              const py = (p.y * 0.01 * groundY + timeSec * p.spd) % groundY;
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(timeSec * 2.2 + p.x);
              ctx.fillStyle = '#fbcfe8';
              ctx.strokeStyle = INK;
              ctx.lineWidth = 2;
              ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
              ctx.strokeRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
              ctx.restore();
            }
          }

          // ========================================================
          // SCENE 3: CRYSTAL CAVERN & CREEPER
          // ========================================================
          else if (t < 0.78) {
            const st = (t - 0.52) / 0.26;
            const cave = ctx.createLinearGradient(0, 0, 0, h);
            cave.addColorStop(0, '#0f172a');
            cave.addColorStop(0.6, '#1e293b');
            cave.addColorStop(1, '#09090b');
            ctx.fillStyle = cave;
            ctx.fillRect(0, 0, w, h);

            // Stone Pillars & Glowing Diamond Ore Veins
            drawCartoonBlock(ctx, w * 0.06, h * 0.14, 72, groundY - h * 0.14, '#334155');
            drawCartoonBlock(ctx, w * 0.66, h * 0.28, 74, 74, '#475569');
            // Diamond specs inside ore
            ctx.fillStyle = '#22d3ee';
            ctx.fillRect(w * 0.66 + 14, h * 0.28 + 14, 16, 16);
            ctx.fillRect(w * 0.66 + 44, h * 0.28 + 38, 16, 16);

            // Warm Wall Torch + Glow
            ctx.fillStyle = 'rgba(251, 146, 60, 0.24)';
            ctx.beginPath();
            ctx.arc(w * 0.34, h * 0.4, 90 + Math.sin(timeSec * 12) * 8, 0, Math.PI * 2);
            ctx.fill();
            drawCartoonBlock(ctx, w * 0.34 - 7, h * 0.4, 14, 48, '#92400e', '#facc15');

            // Deepslate Floor
            const tileW = 54;
            for (let gx = 0; gx < w + tileW; gx += tileW) {
              drawCartoonBlock(ctx, gx, groundY, tileW, h - groundY, '#1e293b', '#475569');
            }

            // Hero Mining Sparkles!
            const swing = Math.sin(timeSec * 11) * 28;
            drawCartoonHero(ctx, w * 0.56, groundY - 2, Math.min(1.45, w / 680 + 0.68), 0.3, {
              shirt: '#0ea5e9',
              hair: '#451a03',
              holding: 'pickaxe',
              swing
            });
            if (Math.sin(timeSec * 11) > 0.4) {
              ctx.fillStyle = '#67e8f9';
              for (let s = 0; s < 5; s++) {
                const ang = (s / 5) * Math.PI * 2 + timeSec * 4;
                ctx.fillRect(
                  w * 0.65 + Math.cos(ang) * 26,
                  groundY - 76 + Math.sin(ang) * 26,
                  8,
                  8
                );
              }
            }

            // Playful Cartoon Creeper hopping on the left!
            const hop = Math.abs(Math.sin(timeSec * 6)) * 20;
            drawCartoonCreeper(ctx, w * (0.24 + st * 0.08), groundY - 2, Math.min(1.35, w / 700 + 0.65), hop);
          }

          // ========================================================
          // SCENE 4: GOLDEN AETHER PORTAL LEAP -> ENTER WORLD
          // ========================================================
          else {
            const st = (t - 0.78) / 0.22;
            const aether = ctx.createLinearGradient(0, 0, 0, h);
            aether.addColorStop(0, '#0c4a6e');
            aether.addColorStop(0.55, '#0284c7');
            aether.addColorStop(1, '#fef08a');
            ctx.fillStyle = aether;
            ctx.fillRect(0, 0, w, h);

            // Floating Cloud Ground
            const tileW = 54;
            for (let gx = w * 0.15; gx < w * 0.85; gx += tileW) {
              drawCartoonBlock(ctx, gx, groundY, tileW, 44, '#e0f2fe', '#ffffff');
            }

            // Towering Portal Frame + Swirling Cyan/Gold Core
            const pX = w * 0.64;
            const pY = groundY - 190;
            const glowGrad = ctx.createRadialGradient(pX + 52, pY + 95, 10, pX + 52, pY + 95, 130);
            glowGrad.addColorStop(0, '#a5f3fc');
            glowGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.55)');
            glowGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
            ctx.fillStyle = glowGrad;
            ctx.beginPath();
            ctx.arc(pX + 52, pY + 95, 130, 0, Math.PI * 2);
            ctx.fill();

            drawCartoonBlock(ctx, pX, pY, 104, 190, '#22d3ee');
            drawCartoonBlock(ctx, pX - 18, pY, 22, 190, '#fbbf24');
            drawCartoonBlock(ctx, pX + 100, pY, 22, 190, '#fbbf24');
            drawCartoonBlock(ctx, pX - 18, pY - 20, 140, 22, '#f59e0b');

            // Hero joyfully leaping right into the portal!
            const jumpX = w * (0.34 + st * 0.34);
            const jumpArc = Math.sin(st * Math.PI) * 95;
            drawCartoonHero(ctx, jumpX, groundY - 4 - jumpArc, Math.min(1.4, w / 680 + 0.65), timeSec * 12, {
              shirt: '#0ea5e9',
              hair: '#451a03',
              holding: 'sword'
            });

            // Bright iris fade-out in final 12% straight into live 3D world
            if (st > 0.72) {
              const alpha = Math.min(1, (st - 0.72) / 0.28);
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.78})`;
              ctx.fillRect(0, 0, w, h);
            }
          }

          ctx.restore();
        }
      }

      if (elapsed >= FILM_DURATION_MS) {
        if (!completed) {
          completed = true;
          setProgress(100);
          finishRef.current?.();
        }
        return;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isLoading]);

  if (!isLoading) return null;

  const currentScene = FILM_SCENES[sceneIdx] || FILM_SCENES[0];
  const modeHint =
    customWorldId === 'world_skyblock'
      ? '🏝️ 空島極限生存'
      : customWorldId === 'world_sakura_edo_castle'
      ? '🏯 櫻花江戶幕府名城'
      : customWorldId === 'world_cyber_neon_city'
      ? '🌃 賽博未來霓虹都會'
      : customWorldId === 'world_medieval_citadel'
      ? '🏰 中世紀王國城堡'
      : customWorldId === 'world_modern_mansion'
      ? '🏙️ 現代豪華海景別墅'
      : customWorldId === 'world_aether_temple'
      ? '☁️ 天堂以太失落神廟'
      : worldType === 'heaven' || dimension === 'heaven'
      ? '☁️ 天堂以太世界'
      : worldType === 'fusion'
      ? '🌌 萬界融合神域'
      : worldType === 'mountains'
      ? '🏔️ 高聳山脈'
      : worldType === 'flat'
      ? '🟩 超平坦世界'
      : '🌲 預設森林地貌';

  return (
    <div
      id="minecraft-terrain-loading-screen"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0c0a09] text-white font-mono select-none overflow-hidden animate-block-veil-in"
    >
      {/* Top Cinema Letterbox Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-5 py-3 bg-[#0c0a09]/92 border-b-2 border-stone-800">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-stone-950 font-black">
            <Film className="h-4 w-4" />
          </span>
          <div>
            <div className="text-xs sm:text-sm font-black tracking-wide text-amber-300">
              {tr('盜版Rickie-2015 · 卡通冒險序章')}
            </div>
            <div className="text-[11px] text-stone-300">
              {tr(worldName)} • {tr(modeHint)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-stone-200">
          <span className="text-amber-300">{tr(currentScene.chapter)}</span>
          <span className="text-stone-500">•</span>
          <span>
            {sceneIdx + 1} / {FILM_SCENES.length}
          </span>
        </div>
      </div>

      {/* Full-bleed 2D Cel-Shaded Cartoon Animation Canvas */}
      <div className="relative flex-1 w-full overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Bottom Cinema Letterbox Bar with Subtitles & Film Progress */}
      <div className="relative z-20 px-5 py-4 bg-[#0c0a09]/94 border-t-2 border-stone-800 flex flex-col items-center gap-3">
        <p className="text-center text-sm sm:text-base font-black text-white tracking-wide drop-shadow">
          {tr(currentScene.subtitle)}
        </p>

        <div className="w-full max-w-xl space-y-1.5">
          <div className="w-full h-3.5 rounded-full bg-stone-800 border border-stone-600 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-400 font-bold">
            <span>{tr('動畫播映完畢後將自動進入遊戲世界')}</span>
            <span className="text-amber-300">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
