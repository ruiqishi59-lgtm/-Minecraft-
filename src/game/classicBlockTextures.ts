import * as THREE from 'three';
import { BlockType } from '../types';
import { registerExtraClassicBlockTextures, registerExtraClassicBlockMaterials } from './extraClassicBlocks';

type CanvasMaker = (draw: (ctx: CanvasRenderingContext2D) => void) => THREE.CanvasTexture;

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function drawSpeckles(
  ctx: CanvasRenderingContext2D,
  baseColor: string,
  speckles: { color: string; count: number; seed: number; size?: number }[]
) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 16, 16);
  speckles.forEach(({ color, count, seed, size = 1 }) => {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const rx = Math.floor((Math.abs(Math.sin(i * 12.9898 + seed * 7.13)) * 43758.5453) % 16);
      const ry = Math.floor((Math.abs(Math.cos(i * 78.233 + seed * 3.71)) * 23421.631) % 16);
      ctx.fillRect(rx, ry, size, size);
    }
  });
}

function drawMcStone(ctx: CanvasRenderingContext2D, seed = 41) {
  const grays = ['#7d7d7d', '#757575', '#868686', '#6c6c6c', '#8e8e8e'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const sx = Math.floor(x / 2) + (y % 2) * 0.5;
      const h = hash2d(sx, y, seed) * 0.65 + hash2d(x, y, seed + 13) * 0.35;
      ctx.fillStyle = grays[Math.min(grays.length - 1, Math.floor(h * grays.length))];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#626262';
  [
    [2, 2, 3], [10, 4, 2], [4, 7, 4], [1, 11, 3], [9, 13, 3]
  ].forEach(([sx, sy, sw]) => ctx.fillRect(sx, sy, sw, 1));
  ctx.fillStyle = '#979797';
  [
    [5, 1, 2], [11, 6, 3], [2, 9, 2], [7, 14, 3]
  ].forEach(([hx, hy, hw]) => ctx.fillRect(hx, hy, hw, 1));
}

function drawOre(
  ctx: CanvasRenderingContext2D,
  oreShadow: string,
  oreMain: string,
  oreHighlight: string,
  seed: number
) {
  drawMcStone(ctx, seed);
  const clusters = [
    [2, 2, 3, 2],
    [9, 3, 3, 2],
    [5, 7, 3, 2],
    [11, 8, 3, 2],
    [3, 12, 3, 2],
    [10, 12, 3, 2]
  ];
  clusters.forEach(([ox, oy, ow, oh]) => {
    ctx.fillStyle = oreShadow;
    ctx.fillRect(ox, oy, ow, oh);
    ctx.fillStyle = oreMain;
    ctx.fillRect(ox, oy, ow - 1, oh);
    ctx.fillStyle = oreHighlight;
    ctx.fillRect(ox, oy, 1, 1);
  });
}

function drawPlanks(ctx: CanvasRenderingContext2D, base: string, light: string, mid: string, dark: string) {
  const tones = [base, mid, light, base];
  for (let y = 0; y < 16; y++) {
    const row = Math.floor(y / 4);
    const localY = y % 4;
    for (let x = 0; x < 16; x++) {
      if (localY === 3) {
        ctx.fillStyle = dark;
      } else if (localY === 0) {
        ctx.fillStyle = hash2d(x, y, 31) > 0.3 ? light : base;
      } else {
        const g = hash2d(Math.floor(x / 2), y + row * 3, 37);
        ctx.fillStyle = tones[Math.min(3, Math.floor(g * 4))];
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = dark;
  ctx.fillRect(7, 0, 1, 3);
  ctx.fillRect(15, 0, 1, 3);
  ctx.fillRect(3, 4, 1, 3);
  ctx.fillRect(11, 4, 1, 3);
  ctx.fillRect(6, 8, 1, 3);
  ctx.fillRect(14, 8, 1, 3);
  ctx.fillRect(1, 12, 1, 3);
  ctx.fillRect(9, 12, 1, 3);
}

function drawSapling(
  ctx: CanvasRenderingContext2D,
  trunkColor: string,
  leafMain: string,
  leafLight: string,
  leafDark: string
) {
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = trunkColor;
  ctx.fillRect(7, 9, 2, 7);
  ctx.fillStyle = leafDark;
  ctx.fillRect(4, 4, 8, 6);
  ctx.fillStyle = leafMain;
  ctx.fillRect(5, 2, 6, 7);
  ctx.fillRect(3, 5, 10, 4);
  ctx.fillStyle = leafLight;
  ctx.fillRect(6, 3, 2, 2);
  ctx.fillRect(9, 5, 2, 2);
  ctx.fillRect(5, 6, 2, 2);
}

function drawFlower(ctx: CanvasRenderingContext2D, petalMain: string, petalLight: string, centerColor: string) {
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = '#3d7a20';
  ctx.fillRect(7, 8, 2, 8);
  ctx.fillRect(5, 11, 2, 2);
  ctx.fillRect(9, 10, 2, 2);
  ctx.fillStyle = petalMain;
  ctx.fillRect(5, 3, 6, 6);
  ctx.fillRect(4, 4, 8, 4);
  ctx.fillStyle = petalLight;
  ctx.fillRect(6, 3, 2, 2);
  ctx.fillRect(8, 6, 2, 2);
  ctx.fillStyle = centerColor;
  ctx.fillRect(7, 5, 2, 2);
}

export function registerClassicBlockTextures(
  textures: Map<string, THREE.CanvasTexture>,
  createCanvas: CanvasMaker
) {
  // Birch Wood & Planks & Leaves (Official Minecraft Birch palette)
  textures.set('birch_wood_side', createCanvas((ctx) => {
    drawSpeckles(ctx, '#e8e7e0', [
      { color: '#d7d5cb', count: 28, seed: 101 },
      { color: '#f3f2ec', count: 16, seed: 103 }
    ]);
    ctx.fillStyle = '#393a38';
    ctx.fillRect(2, 2, 4, 2);
    ctx.fillRect(10, 4, 5, 1);
    ctx.fillRect(1, 8, 3, 2);
    ctx.fillRect(7, 9, 6, 2);
    ctx.fillRect(3, 13, 5, 2);
    ctx.fillRect(12, 12, 3, 1);
    ctx.fillStyle = '#1f201e';
    ctx.fillRect(3, 3, 2, 1);
    ctx.fillRect(9, 10, 3, 1);
    ctx.fillRect(5, 13, 2, 1);
  }));
  textures.set('birch_wood_top', createCanvas((ctx) => {
    ctx.fillStyle = '#e8e7e0';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#c8b88a';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#b49f71';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#978054';
    ctx.fillRect(6, 6, 4, 4);
  }));
  textures.set('birch_planks', createCanvas((ctx) => drawPlanks(ctx, '#c8b77a', '#d7c88d', '#bda96c', '#8e7c48')));
  textures.set('birch_leaves', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    const cols = ['#6ba845', '#80bf56', '#568d34', '#467628'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (hash2d(x, y, 105) > 0.18) {
          ctx.fillStyle = cols[Math.min(3, Math.floor(hash2d(Math.floor(x / 2), Math.floor(y / 2), 106) * 4))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }));

  // Spruce Wood & Planks & Leaves (Official Minecraft Spruce palette)
  textures.set('spruce_wood_side', createCanvas((ctx) => {
    const cols = ['#3b2510', '#482e15', '#2e1c0b', '#54361a'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const s = hash2d(x, Math.floor(y / 3), 111);
        ctx.fillStyle = cols[Math.min(3, Math.floor(s * 4))];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#221407';
    ctx.fillRect(2, 0, 1, 16);
    ctx.fillRect(7, 0, 1, 16);
    ctx.fillRect(12, 0, 1, 16);
  }));
  textures.set('spruce_wood_top', createCanvas((ctx) => {
    ctx.fillStyle = '#3b2510';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#785633';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#634426';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#4f351c';
    ctx.fillRect(6, 6, 4, 4);
  }));
  textures.set('spruce_planks', createCanvas((ctx) => drawPlanks(ctx, '#735330', '#85623d', '#674929', '#483119')));
  textures.set('spruce_leaves', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    const cols = ['#3a613b', '#49764a', '#2b4a2c', '#538254'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (hash2d(x, y, 115) > 0.17) {
          ctx.fillStyle = cols[Math.min(3, Math.floor(hash2d(Math.floor(x / 2), Math.floor(y / 2), 116) * 4))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }));

  // Saplings
  textures.set('oak_sapling', createCanvas((ctx) => drawSapling(ctx, '#684e2e', '#4c8f29', '#70b844', '#2e5c17')));
  textures.set('birch_sapling', createCanvas((ctx) => drawSapling(ctx, '#dad8cd', '#6ba845', '#8dd162', '#47762a')));
  textures.set('spruce_sapling', createCanvas((ctx) => drawSapling(ctx, '#3b2510', '#3a613b', '#4e7d4f', '#254226')));
  textures.set('sakura_sapling', createCanvas((ctx) => drawSapling(ctx, '#5c3c28', '#e89cb9', '#f6cede', '#c56b8f')));
  textures.set('aether_sapling', createCanvas((ctx) => drawSapling(ctx, '#b0bec5', '#fbbf24', '#fef08a', '#d97706')));

  // Flora & Crops
  textures.set('tall_grass', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#559636';
    ctx.fillRect(2, 7, 2, 9);
    ctx.fillRect(6, 4, 2, 12);
    ctx.fillRect(10, 6, 2, 10);
    ctx.fillRect(13, 8, 2, 8);
    ctx.fillStyle = '#79c05a';
    ctx.fillRect(3, 5, 1, 4);
    ctx.fillRect(7, 3, 1, 5);
    ctx.fillRect(11, 5, 1, 4);
  }));
  textures.set('poppy', createCanvas((ctx) => drawFlower(ctx, '#d12c24', '#f2574f', '#1d1d1f')));
  textures.set('dandelion', createCanvas((ctx) => drawFlower(ctx, '#f7d127', '#fff078', '#c49112')));
  textures.set('sugar_cane', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#75b84b';
    ctx.fillRect(3, 0, 2, 16);
    ctx.fillRect(7, 1, 2, 15);
    ctx.fillRect(11, 0, 2, 16);
    ctx.fillStyle = '#97db69';
    ctx.fillRect(3, 4, 2, 1);
    ctx.fillRect(7, 9, 2, 1);
    ctx.fillRect(11, 5, 2, 1);
  }));

  // Stones, Minerals, Ores, Ice, Nether, End, Ocean (Authentic Minecraft palettes)
  textures.set('gravel', createCanvas((ctx) => drawSpeckles(ctx, '#837f7e', [
    { color: '#656160', count: 44, seed: 201 },
    { color: '#9f9b99', count: 38, seed: 202 },
    { color: '#54504f', count: 16, seed: 203 }
  ])));
  textures.set('clay', createCanvas((ctx) => drawSpeckles(ctx, '#a0a6b3', [
    { color: '#8b919e', count: 30, seed: 203 },
    { color: '#b4bac6', count: 26, seed: 204 }
  ])));
  textures.set('ice', createCanvas((ctx) => {
    drawSpeckles(ctx, '#91b8ff', [
      { color: '#abcaff', count: 24, seed: 205 },
      { color: '#79a4f5', count: 18, seed: 206 }
    ]);
    ctx.fillStyle = '#d9e8ff';
    ctx.fillRect(2, 2, 4, 1);
    ctx.fillRect(3, 3, 2, 1);
    ctx.fillRect(9, 10, 4, 1);
  }));
  textures.set('packed_ice', createCanvas((ctx) => drawSpeckles(ctx, '#8ab3ff', [
    { color: '#9fc3ff', count: 32, seed: 207 },
    { color: '#729de8', count: 26, seed: 208 }
  ])));
  textures.set('moss_block', createCanvas((ctx) => drawSpeckles(ctx, '#597d29', [
    { color: '#6c9433', count: 46, seed: 209 },
    { color: '#47661f', count: 36, seed: 210 }
  ])));
  textures.set('mossy_cobblestone', createCanvas((ctx) => {
    // Same interlocking 16x16 cobblestone layout with creeping Minecraft moss
    const cobbleRows = [
      '5544434455443445',
      '4211252112345214',
      '4101251011245103',
      '5322344223354324',
      '4554454554454554',
      '2112432112342112',
      '1012420012341012',
      '3233532223453223',
      '5445445445544545',
      '2124211242112421',
      '1024101241012410',
      '3335322353223532',
      '4544545544544544',
      '2421124211242112',
      '1410124101241012',
      '3532235322353223'
    ];
    const palette: Record<string, string> = {
      '0': '#989898',
      '1': '#848484',
      '2': '#747474',
      '3': '#646464',
      '4': '#4a6b2d',
      '5': '#3b5b21'
    };
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = palette[cobbleRows[y][x]] || '#747474';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#5c8c38';
    ctx.fillRect(1, 4, 3, 1);
    ctx.fillRect(6, 7, 3, 2);
    ctx.fillRect(11, 11, 3, 2);
    ctx.fillRect(3, 12, 2, 1);
  }));
  textures.set('deepslate', createCanvas((ctx) => {
    const cols = ['#505055', '#434348', '#5e5e65', '#36363b'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const s = hash2d(Math.floor(x / 2), y, 213) * 0.65 + hash2d(x, y, 214) * 0.35;
        ctx.fillStyle = cols[Math.min(3, Math.floor(s * 4))];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));
  textures.set('coal_block', createCanvas((ctx) => {
    drawSpeckles(ctx, '#161618', [
      { color: '#0d0d0f', count: 32, seed: 215 },
      { color: '#27272c', count: 24, seed: 216 }
    ]);
    ctx.fillStyle = '#0c0c0e';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
  }));
  textures.set('iron_block', createCanvas((ctx) => {
    // Official Minecraft Block of Iron: bright brushed silver plate with stepped bevel & subtle 4-panel seams
    ctx.fillStyle = '#dcdcdc';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 15, 1);
    ctx.fillRect(0, 0, 1, 15);
    ctx.fillRect(1, 1, 13, 1);
    ctx.fillRect(1, 1, 1, 13);
    ctx.fillStyle = '#a7a7a7';
    ctx.fillRect(1, 15, 15, 1);
    ctx.fillRect(15, 1, 1, 15);
    ctx.fillStyle = '#c4c4c4';
    ctx.fillRect(2, 14, 13, 1);
    ctx.fillRect(14, 2, 1, 13);
    ctx.fillStyle = '#ececec';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(7, 2, 1, 12);
    ctx.fillRect(2, 7, 12, 1);
  }));
  textures.set('gold_ore', createCanvas((ctx) =>
    drawOre(ctx, '#b88214', '#fcee4b', '#fff8a6', 220)
  ));
  textures.set('gold_block', createCanvas((ctx) => {
    // Official Minecraft Block of Gold
    ctx.fillStyle = '#f9d423';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#fff59d';
    ctx.fillRect(0, 0, 15, 1);
    ctx.fillRect(0, 0, 1, 15);
    ctx.fillRect(1, 1, 13, 1);
    ctx.fillRect(1, 1, 1, 13);
    ctx.fillStyle = '#b87b0c';
    ctx.fillRect(1, 15, 15, 1);
    ctx.fillRect(15, 1, 1, 15);
    ctx.fillStyle = '#e0a817';
    ctx.fillRect(2, 14, 13, 1);
    ctx.fillRect(14, 2, 1, 13);
    ctx.fillStyle = '#ffe759';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#fff8c4';
    ctx.fillRect(4, 4, 4, 3);
  }));
  textures.set('lapis_ore', createCanvas((ctx) =>
    drawOre(ctx, '#12317a', '#1b46a8', '#5f8ff0', 224)
  ));
  textures.set('lapis_block', createCanvas((ctx) => {
    ctx.fillStyle = '#143684';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#2d5ec9';
    ctx.fillRect(1, 1, 14, 14);
    drawSpeckles(ctx, '#1b46a8', [
      { color: '#14337a', count: 34, seed: 225 },
      { color: '#396ee0', count: 24, seed: 226 },
      { color: '#6b9bf7', count: 10, seed: 227 }
    ]);
    ctx.fillStyle = '#123073';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
  }));
  textures.set('emerald_ore', createCanvas((ctx) =>
    drawOre(ctx, '#0b8f3c', '#17dd62', '#9affbe', 228)
  ));
  textures.set('netherrack', createCanvas((ctx) => {
    const cols = ['#612626', '#723232', '#4d1b1b', '#833e3e'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const s = hash2d(Math.floor(x / 2), y, 230) * 0.55 + hash2d(x, y, 231) * 0.45;
        ctx.fillStyle = cols[Math.min(3, Math.floor(s * 4))];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));
  textures.set('nether_brick', createCanvas((ctx) => {
    ctx.fillStyle = '#1b0b0e';
    ctx.fillRect(0, 0, 16, 16);
    const drawBrick = (bx: number, by: number, bw: number) => {
      ctx.fillStyle = '#2c1519';
      ctx.fillRect(bx, by, bw, 3);
      ctx.fillStyle = '#3b1d22';
      ctx.fillRect(bx, by, bw, 1);
    };
    drawBrick(0, 0, 7); drawBrick(8, 0, 8);
    drawBrick(0, 4, 3); drawBrick(4, 4, 7); drawBrick(12, 4, 4);
    drawBrick(0, 8, 7); drawBrick(8, 8, 8);
    drawBrick(0, 12, 5); drawBrick(6, 12, 6); drawBrick(13, 12, 3);
  }));
  textures.set('soul_sand', createCanvas((ctx) => {
    drawSpeckles(ctx, '#513e32', [
      { color: '#3d2d23', count: 38, seed: 232 },
      { color: '#644e3f', count: 24, seed: 233 }
    ]);
    ctx.fillStyle = '#291d16';
    ctx.fillRect(2, 3, 3, 2);
    ctx.fillRect(9, 4, 3, 2);
    ctx.fillRect(4, 8, 5, 3);
    ctx.fillRect(11, 10, 3, 3);
    ctx.fillRect(2, 12, 2, 2);
  }));
  textures.set('magma_block', createCanvas((ctx) => {
    drawSpeckles(ctx, '#311511', [
      { color: '#cf4a0e', count: 30, seed: 234, size: 2 },
      { color: '#f28c18', count: 16, seed: 235 },
      { color: '#ffd84d', count: 8, seed: 236 }
    ]);
  }));
  textures.set('end_stone', createCanvas((ctx) => {
    const cols = ['#dbde9e', '#e7eab3', '#c6c987', '#b2b573'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const s = hash2d(Math.floor(x / 2), Math.floor(y / 2), 237) * 0.5 + hash2d(x, y, 238) * 0.5;
        ctx.fillStyle = cols[Math.min(3, Math.floor(s * 4))];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#a4a765';
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(10, 6, 3, 2);
    ctx.fillRect(5, 11, 2, 2);
  }));
  textures.set('prismarine', createCanvas((ctx) => drawSpeckles(ctx, '#5ea095', [
    { color: '#42766d', count: 34, seed: 238, size: 2 },
    { color: '#7bc4b8', count: 24, seed: 239 }
  ])));
  textures.set('sea_lantern', createCanvas((ctx) => {
    ctx.fillStyle = '#73b8ad';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#b9ebe2';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#e8fffb';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 5, 4, 6);
  }));
  textures.set('bone_block', createCanvas((ctx) => {
    ctx.fillStyle = '#e5e0cf';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#c6bfa9';
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(4, 2, 1, 12);
    ctx.fillRect(10, 2, 1, 12);
    ctx.fillStyle = '#f2eee1';
    ctx.fillRect(2, 3, 1, 10);
    ctx.fillRect(7, 3, 2, 10);
  }));
  textures.set('crying_obsidian', createCanvas((ctx) => {
    drawSpeckles(ctx, '#150e22', [
      { color: '#2c1c48', count: 28, seed: 240 },
      { color: '#8a3ffc', count: 16, seed: 241, size: 2 },
      { color: '#c084fc', count: 8, seed: 242 }
    ]);
  }));
  textures.set('slime_block', createCanvas((ctx) => {
    ctx.fillStyle = '#79c865';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#529f42';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#a7e892';
    ctx.fillRect(4, 4, 3, 3);
  }));
  textures.set('sponge', createCanvas((ctx) => {
    drawSpeckles(ctx, '#c7c242', [
      { color: '#ded956', count: 24, seed: 242 },
      { color: '#989226', count: 16, seed: 243, size: 2 }
    ]);
    ctx.fillStyle = '#6e6815';
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(10, 4, 2, 2);
    ctx.fillRect(6, 10, 2, 2);
    ctx.fillRect(11, 11, 2, 2);
  }));

  // Crops & Pumpkins & Melons (Official Minecraft Pumpkin #d67e22 / Melon #6da62f)
  textures.set('pumpkin_side', createCanvas((ctx) => {
    ctx.fillStyle = '#d67e22';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#a9580e';
    for (let x = 2; x < 16; x += 4) ctx.fillRect(x, 0, 1, 16);
    ctx.fillStyle = '#e59235';
    for (let x = 0; x < 16; x += 4) ctx.fillRect(x, 2, 1, 12);
  }));
  textures.set('pumpkin_top', createCanvas((ctx) => {
    ctx.fillStyle = '#d67e22';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#9c4e0a';
    ctx.fillRect(0, 4, 16, 1);
    ctx.fillRect(0, 11, 16, 1);
    ctx.fillStyle = '#605131';
    ctx.fillRect(6, 6, 4, 4);
  }));
  textures.set('melon_side', createCanvas((ctx) => {
    ctx.fillStyle = '#6da62f';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#49761c';
    for (let x = 1; x < 16; x += 4) ctx.fillRect(x, 0, 2, 16);
    ctx.fillStyle = '#86bf41';
    for (let x = 3; x < 16; x += 4) ctx.fillRect(x, 1, 1, 14);
  }));
  textures.set('melon_top', createCanvas((ctx) => {
    ctx.fillStyle = '#6da62f';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#49761c';
    ctx.fillRect(7, 7, 2, 2);
  }));
  textures.set('pumpkin_crop', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#488c27';
    ctx.fillRect(7, 6, 2, 10);
    ctx.fillRect(4, 9, 8, 2);
    ctx.fillStyle = '#d67e22';
    ctx.fillRect(5, 11, 6, 5);
  }));
  textures.set('melon_crop', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#488c27';
    ctx.fillRect(7, 6, 2, 10);
    ctx.fillRect(4, 8, 8, 2);
    ctx.fillStyle = '#6da62f';
    ctx.fillRect(5, 11, 6, 5);
  }));

  // Wool blocks (Official Minecraft Wool Dye Hex Palettes + Woven Knit)
  const woolColors: [string, string, string, string][] = [
    ['wool_white', '#e9ecec', '#d8dede', '#f7f9f9'],
    ['wool_red', '#a12722', '#871d19', '#b8352f'],
    ['wool_blue', '#35399d', '#282c80', '#454ab2'],
    ['wool_yellow', '#f8c627', '#dda717', '#ffdb54'],
    ['wool_green', '#546d1b', '#415613', '#688326']
  ];
  woolColors.forEach(([id, c1, c2, c3]) => {
    textures.set(id, createCanvas((ctx) => {
      drawSpeckles(ctx, c1, [
        { color: c2, count: 36, seed: 260 },
        { color: c3, count: 22, seed: 261 }
      ]);
    }));
  });

  // Chest (Official Minecraft Oak Chest #a56e2b + Iron Latch)
  textures.set('chest_side', createCanvas((ctx) => {
    ctx.fillStyle = '#a56e2b';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#8b591e';
    ctx.fillRect(1, 2, 14, 1);
    ctx.fillRect(1, 8, 14, 1);
    ctx.fillRect(1, 12, 14, 1);
    ctx.fillStyle = '#35200a';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillRect(0, 5, 16, 1);
  }));
  textures.set('chest_front', createCanvas((ctx) => {
    ctx.fillStyle = '#a56e2b';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#8b591e';
    ctx.fillRect(1, 2, 14, 1);
    ctx.fillRect(1, 9, 14, 1);
    ctx.fillRect(1, 13, 14, 1);
    ctx.fillStyle = '#35200a';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillStyle = '#d8d8d8';
    ctx.fillRect(6, 4, 4, 4);
    ctx.fillStyle = '#808080';
    ctx.fillRect(7, 6, 2, 2);
  }));

  // Door (2-block tall bottom & top halves), Fence, Iron Bars, Ladder
  textures.set('door_oak', createCanvas((ctx) => {
    ctx.fillStyle = '#a57644';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#67441f';
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(2, 2, 12, 1);
    ctx.fillStyle = '#875c2f';
    ctx.fillRect(3, 4, 10, 9);
    ctx.fillStyle = '#996b38';
    ctx.fillRect(4, 5, 8, 7);
    ctx.fillStyle = '#4e3113';
    ctx.fillRect(7, 4, 1, 9);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(11, 1, 3, 2);
    ctx.fillStyle = '#5c5c5c';
    ctx.fillRect(12, 2, 1, 1);
  }));
  textures.set('door_oak_top', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#a57644';
    ctx.fillRect(0, 0, 16, 3);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 3, 16);
    ctx.fillRect(13, 0, 3, 16);
    ctx.fillRect(7, 3, 2, 11);
    ctx.fillRect(3, 8, 10, 2);
    ctx.fillStyle = '#67441f';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = 'rgba(191, 230, 255, 0.42)';
    ctx.fillRect(3, 3, 4, 5);
    ctx.fillRect(9, 3, 4, 5);
    ctx.fillRect(3, 10, 4, 4);
    ctx.fillRect(9, 10, 4, 4);
  }));
  textures.set('fence_oak', createCanvas((ctx) => drawPlanks(ctx, '#a2824e', '#b4905a', '#957543', '#674d28')));
  textures.set('iron_bars', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#8b9098';
    ctx.fillRect(2, 0, 2, 16);
    ctx.fillRect(7, 0, 2, 16);
    ctx.fillRect(12, 0, 2, 16);
    ctx.fillRect(0, 4, 16, 2);
    ctx.fillRect(0, 11, 16, 2);
    ctx.fillStyle = '#c8cdd4';
    ctx.fillRect(2, 0, 1, 16);
    ctx.fillRect(7, 0, 1, 16);
    ctx.fillRect(12, 0, 1, 16);
  }));
  textures.set('ladder', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = '#8f6333';
    ctx.fillRect(2, 0, 2, 16);
    ctx.fillRect(12, 0, 2, 16);
    ctx.fillStyle = '#b9884c';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(2, 6, 12, 2);
    ctx.fillRect(2, 10, 12, 2);
    ctx.fillRect(2, 14, 12, 2);
  }));

  // 2-Block-Long Beds (Official Minecraft Wool & Oak Frame Palette)
  const bedColors: [string, string, string][] = [
    ['bed_red', '#a12722', '#7e1a16'],
    ['bed_blue', '#35399d', '#26297a'],
    ['bed_white', '#e9ecec', '#c8cece']
  ];
  bedColors.forEach(([id, blanket, shade]) => {
    textures.set(`${id}_top`, createCanvas((ctx) => {
      ctx.fillStyle = '#67441f';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillStyle = '#f4f6f6';
      ctx.fillRect(0, 1, 16, 8);
      ctx.fillStyle = '#cfd5d5';
      ctx.fillRect(1, 2, 14, 1);
      ctx.fillRect(0, 8, 16, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 3, 12, 4);
      ctx.fillStyle = blanket;
      ctx.fillRect(0, 10, 16, 6);
    }));
    textures.set(`${id}_side`, createCanvas((ctx) => {
      ctx.fillStyle = '#f4f6f6';
      ctx.fillRect(0, 0, 8, 6);
      ctx.fillStyle = blanket;
      ctx.fillRect(8, 0, 8, 8);
      ctx.fillRect(0, 6, 8, 2);
      ctx.fillStyle = '#a2824e';
      ctx.fillRect(0, 8, 16, 5);
      ctx.fillStyle = '#5c3c1b';
      ctx.fillRect(0, 13, 3, 3);
    }));
    textures.set(`${id}_foot_top`, createCanvas((ctx) => {
      ctx.fillStyle = blanket;
      ctx.fillRect(0, 0, 16, 12);
      ctx.fillStyle = shade;
      ctx.fillRect(0, 12, 16, 3);
      ctx.fillStyle = '#67441f';
      ctx.fillRect(0, 15, 16, 1);
    }));
    textures.set(`${id}_foot_side`, createCanvas((ctx) => {
      ctx.fillStyle = blanket;
      ctx.fillRect(0, 0, 16, 8);
      ctx.fillStyle = shade;
      ctx.fillRect(12, 0, 4, 8);
      ctx.fillStyle = '#a2824e';
      ctx.fillRect(0, 8, 16, 5);
      ctx.fillStyle = '#5c3c1b';
      ctx.fillRect(13, 13, 3, 3);
    }));
  });

  // Jukebox, Enchanting Table, Anvil (Official Minecraft palettes)
  textures.set('jukebox_top', createCanvas((ctx) => {
    ctx.fillStyle = '#6b4122';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#472a14';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#4aedd9';
    ctx.fillRect(4, 6, 8, 4);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(5, 7, 6, 2);
  }));
  textures.set('jukebox_side', createCanvas((ctx) => drawPlanks(ctx, '#734525', '#8f5a35', '#673d20', '#472812')));
  textures.set('enchanting_top', createCanvas((ctx) => {
    ctx.fillStyle = '#140f21';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#a12722';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#4aedd9';
    ctx.fillRect(2, 2, 2, 2);
    ctx.fillRect(12, 2, 2, 2);
    ctx.fillRect(2, 12, 2, 2);
    ctx.fillRect(12, 12, 2, 2);
    ctx.fillStyle = '#f2e8cf';
    ctx.fillRect(5, 5, 6, 5);
  }));
  textures.set('enchanting_side', createCanvas((ctx) => {
    ctx.fillStyle = '#140f21';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#a12722';
    ctx.fillRect(0, 0, 16, 4);
    ctx.fillStyle = '#4aedd9';
    ctx.fillRect(6, 7, 4, 4);
  }));
  textures.set('anvil', createCanvas((ctx) => {
    ctx.fillStyle = '#363639';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#525257';
    ctx.fillRect(1, 1, 14, 4);
    ctx.fillStyle = '#6e6e75';
    ctx.fillRect(2, 1, 12, 1);
    ctx.fillStyle = '#444448';
    ctx.fillRect(4, 5, 8, 6);
    ctx.fillRect(2, 11, 12, 5);
  }));

  registerExtraClassicBlockTextures(textures, createCanvas);
}

export function registerClassicBlockMaterials(
  textures: Map<string, THREE.CanvasTexture>,
  materials: Map<BlockType, THREE.Material | THREE.Material[]>
) {
  const solid = (texName: string) =>
    new THREE.MeshLambertMaterial({
      map: textures.get(texName)!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    });

  const cutout = (texName: string) =>
    new THREE.MeshLambertMaterial({
      map: textures.get(texName)!,
      transparent: false,
      alphaTest: 0.2,
      depthWrite: true,
      depthTest: true
    });

  const translucent = (texName: string, opacity = 0.78) =>
    new THREE.MeshLambertMaterial({
      map: textures.get(texName)!,
      transparent: true,
      opacity,
      depthWrite: false,
      depthTest: true
    });

  const emissiveSolid = (texName: string) =>
    new THREE.MeshBasicMaterial({
      map: textures.get(texName)!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    });

  // Woods & Leaves
  const birchSide = solid('birch_wood_side');
  const birchTop = solid('birch_wood_top');
  materials.set('birch_wood', [birchSide, birchSide, birchTop, birchTop, birchSide, birchSide]);
  materials.set('birch_planks', solid('birch_planks'));
  materials.set('birch_leaves', cutout('birch_leaves'));

  const spruceSide = solid('spruce_wood_side');
  const spruceTop = solid('spruce_wood_top');
  materials.set('spruce_wood', [spruceSide, spruceSide, spruceTop, spruceTop, spruceSide, spruceSide]);
  materials.set('spruce_planks', solid('spruce_planks'));
  materials.set('spruce_leaves', cutout('spruce_leaves'));

  // Saplings & Plants
  materials.set('oak_sapling', cutout('oak_sapling'));
  materials.set('birch_sapling', cutout('birch_sapling'));
  materials.set('spruce_sapling', cutout('spruce_sapling'));
  materials.set('sakura_sapling', cutout('sakura_sapling'));
  materials.set('aether_sapling', cutout('aether_sapling'));
  materials.set('tall_grass', cutout('tall_grass'));
  materials.set('poppy', cutout('poppy'));
  materials.set('dandelion', cutout('dandelion'));
  materials.set('sugar_cane', cutout('sugar_cane'));

  // Stones & Ores & Natural
  materials.set('gravel', solid('gravel'));
  materials.set('clay', solid('clay'));
  materials.set('ice', translucent('ice', 0.78));
  materials.set('packed_ice', new THREE.MeshStandardMaterial({
    map: textures.get('packed_ice')!,
    roughness: 0.16,
    metalness: 0.06,
    envMapIntensity: 1.15
  }));
  materials.set('moss_block', solid('moss_block'));
  materials.set('mossy_cobblestone', solid('mossy_cobblestone'));
  materials.set('deepslate', solid('deepslate'));
  materials.set('coal_block', solid('coal_block'));
  materials.set('iron_block', new THREE.MeshStandardMaterial({
    map: textures.get('iron_block')!,
    roughness: 0.32,
    metalness: 0.48,
    envMapIntensity: 1.1
  }));
  materials.set('gold_ore', solid('gold_ore'));
  materials.set('gold_block', new THREE.MeshStandardMaterial({
    map: textures.get('gold_block')!,
    roughness: 0.26,
    metalness: 0.56,
    envMapIntensity: 1.25
  }));
  materials.set('lapis_ore', solid('lapis_ore'));
  materials.set('lapis_block', solid('lapis_block'));
  materials.set('emerald_ore', solid('emerald_ore'));
  materials.set('netherrack', solid('netherrack'));
  materials.set('nether_brick', solid('nether_brick'));
  materials.set('soul_sand', solid('soul_sand'));
  materials.set('magma_block', emissiveSolid('magma_block'));
  materials.set('end_stone', solid('end_stone'));
  materials.set('prismarine', solid('prismarine'));
  materials.set('sea_lantern', emissiveSolid('sea_lantern'));
  materials.set('bone_block', solid('bone_block'));
  materials.set('crying_obsidian', solid('crying_obsidian'));
  materials.set('slime_block', translucent('slime_block', 0.86));
  materials.set('sponge', solid('sponge'));

  // Pumpkins & Melons
  const pumpSide = solid('pumpkin_side');
  const pumpTop = solid('pumpkin_top');
  materials.set('pumpkin', [pumpSide, pumpSide, pumpTop, pumpTop, pumpSide, pumpSide]);
  const melSide = solid('melon_side');
  const melTop = solid('melon_top');
  materials.set('melon_block', [melSide, melSide, melTop, melTop, melSide, melSide]);
  materials.set('pumpkin_crop', cutout('pumpkin_crop'));
  materials.set('melon_crop', cutout('melon_crop'));

  // Wool
  materials.set('wool_white', solid('wool_white'));
  materials.set('wool_red', solid('wool_red'));
  materials.set('wool_blue', solid('wool_blue'));
  materials.set('wool_yellow', solid('wool_yellow'));
  materials.set('wool_green', solid('wool_green'));

  // Functional Blocks
  const chestSide = solid('chest_side');
  const chestFront = solid('chest_front');
  materials.set('chest', [chestSide, chestSide, chestSide, chestSide, chestFront, chestSide]);
  materials.set('door_oak', solid('door_oak'));
  materials.set('door_oak_top', cutout('door_oak_top'));
  materials.set('door_oak_open', solid('door_oak'));
  materials.set('door_oak_top_open', cutout('door_oak_top'));
  materials.set('fence_oak', solid('fence_oak'));
  materials.set('iron_bars', cutout('iron_bars'));
  materials.set('ladder', cutout('ladder'));

  (['bed_red', 'bed_blue', 'bed_white'] as const).forEach((bedId) => {
    const bTop = solid(`${bedId}_top`);
    const bSide = solid(`${bedId}_side`);
    materials.set(bedId, [bSide, bSide, bTop, bSide, bSide, bSide]);

    const bFootTop = solid(`${bedId}_foot_top`);
    const bFootSide = solid(`${bedId}_foot_side`);
    materials.set(`${bedId}_foot` as BlockType, [
      bFootSide,
      bFootSide,
      bFootTop,
      bFootSide,
      bFootSide,
      bFootSide
    ]);
  });

  const jukeSide = solid('jukebox_side');
  const jukeTop = solid('jukebox_top');
  materials.set('jukebox', [jukeSide, jukeSide, jukeTop, jukeSide, jukeSide, jukeSide]);

  const enchSide = solid('enchanting_side');
  const enchTop = solid('enchanting_top');
  materials.set('enchanting_table', [enchSide, enchSide, enchTop, enchSide, enchSide, enchSide]);

  materials.set('anvil', solid('anvil'));

  registerExtraClassicBlockMaterials(textures, materials);
}
