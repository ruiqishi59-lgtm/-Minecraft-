import * as THREE from 'three';
import { BlockType } from '../types';

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function pick(palette: string[], x: number, y: number, seed: number): string {
  return palette[Math.floor(hash2d(x, y, seed) * palette.length)];
}

export function registerExtraClassicBlockTextures(
  textures: Map<string, THREE.CanvasTexture>,
  createCanvas: (draw: (ctx: CanvasRenderingContext2D) => void) => THREE.CanvasTexture
) {
  const drawPlanks = (ctx: CanvasRenderingContext2D, tones: string[], darkEdge: string, hiEdge: string, seed: number) => {
    for (let y = 0; y < 16; y++) {
      const boardRow = Math.floor(y / 4);
      const localY = y % 4;
      for (let x = 0; x < 16; x++) {
        if (localY === 3) {
          ctx.fillStyle = darkEdge;
        } else if (localY === 0) {
          ctx.fillStyle = hash2d(x, y, seed) > 0.35 ? hiEdge : tones[0];
        } else {
          const g = hash2d(Math.floor(x / 2), y + boardRow * 3, seed + 5);
          ctx.fillStyle = tones[Math.min(tones.length - 1, Math.floor(g * tones.length))];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = darkEdge;
    ctx.fillRect(6, 0, 1, 3);
    ctx.fillRect(14, 0, 1, 3);
    ctx.fillRect(2, 4, 1, 3);
    ctx.fillRect(10, 4, 1, 3);
    ctx.fillRect(5, 8, 1, 3);
    ctx.fillRect(13, 8, 1, 3);
    ctx.fillRect(1, 12, 1, 3);
    ctx.fillRect(9, 12, 1, 3);
  };

  const drawLeaves = (ctx: CanvasRenderingContext2D, tones: string[], seed: number) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const h = hash2d(x, y, seed);
        if (h < 0.24) continue;
        ctx.fillStyle = tones[Math.min(tones.length - 1, Math.floor(hash2d(x, y, seed + 9) * tones.length))];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  };

  const drawLogTop = (ctx: CanvasRenderingContext2D, bark: string, rings: string[]) => {
    ctx.fillStyle = bark;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = rings[0];
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = rings[1];
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = rings[0];
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = rings[2];
    ctx.fillRect(7, 7, 2, 2);
  };

  // 1. Granite, Diorite, Andesite, Smooth Stone
  textures.set('granite', createCanvas((ctx) => {
    const p = ['#9f6b58', '#8d5b49', '#b07a67', '#7b4d3d', '#c3907f'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 301);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#5c3c31';
    [[2, 3], [9, 6], [4, 12], [13, 10]].forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
    ctx.fillStyle = '#d4a696';
    [[5, 2], [12, 4], [7, 10], [1, 14]].forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
  }));

  textures.set('diorite', createCanvas((ctx) => {
    const p = ['#d7d7d9', '#c4c4c6', '#eaeaea', '#a2a2a6', '#7b7b80'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const h = hash2d(x, y, 302);
        ctx.fillStyle = h > 0.85 ? p[4] : h > 0.7 ? p[3] : p[Math.floor(h * 3)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('andesite', createCanvas((ctx) => {
    const p = ['#88898b', '#7b7c7e', '#999a9c', '#6b6c6e', '#a5a6a8'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, Math.floor(x / 1.5), y, 303);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('smooth_stone', createCanvas((ctx) => {
    const p = ['#9f9f9f', '#979797', '#a6a6a6', '#919191'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 304);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#bababa';
    ctx.fillRect(1, 1, 14, 1);
    ctx.fillRect(1, 1, 1, 14);
    ctx.fillStyle = '#6f6f6f';
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = '#858585';
    ctx.fillRect(0, 7, 16, 1);
  }));

  // 2. Mossy Stone Bricks & Cracked Stone Bricks
  const drawStoneBricksGrid = (ctx: CanvasRenderingContext2D, seed: number) => {
    const tones = ['#7a7a7a', '#858585', '#6e6e6e', '#8e8e8e'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(tones, x, y, seed);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#535353';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 8, 16, 1);
    ctx.fillRect(7, 0, 1, 8);
    ctx.fillRect(15, 0, 1, 8);
    ctx.fillRect(3, 8, 1, 8);
    ctx.fillRect(11, 8, 1, 8);
    ctx.fillStyle = '#9b9b9b';
    ctx.fillRect(1, 1, 6, 1);
    ctx.fillRect(8, 1, 7, 1);
    ctx.fillRect(4, 9, 7, 1);
  };

  textures.set('mossy_stone_bricks', createCanvas((ctx) => {
    drawStoneBricksGrid(ctx, 305);
    const moss = ['#4d7329', '#5e8834', '#3c5b20'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (hash2d(x, y, 306) > 0.68) {
          ctx.fillStyle = pick(moss, x, y, 307);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }));

  textures.set('cracked_stone_bricks', createCanvas((ctx) => {
    drawStoneBricksGrid(ctx, 308);
    ctx.fillStyle = '#3f3f3f';
    [[2, 2], [3, 3], [4, 3], [4, 4], [5, 5], [10, 2], [11, 3], [11, 4], [12, 5], [6, 10], [7, 11], [8, 12], [9, 12], [9, 13]].forEach(([x, y]) => {
      ctx.fillRect(x, y, 1, 1);
    });
  }));

  // 3. Mycelium & Podzol & Red Sand & Red Sandstone & Cobweb
  textures.set('mycelium_top', createCanvas((ctx) => {
    const p = ['#6f636a', '#7c6e75', '#62565e', '#887880', '#584c53'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 309);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('mycelium_side', createCanvas((ctx) => {
    const dirt = ['#866043', '#79553a', '#6d4b32', '#966c4a'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(dirt, x, y, 310);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const myc = ['#6f636a', '#7c6e75', '#62565e'];
    for (let x = 0; x < 16; x++) {
      const d = 2 + (x % 3 === 0 ? 2 : x % 2);
      for (let y = 0; y < d; y++) {
        ctx.fillStyle = pick(myc, x, y, 311);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('podzol_top', createCanvas((ctx) => {
    const p = ['#5b3f1e', '#6b4b24', '#4e3518', '#79562a', '#432c14'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 312);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('podzol_side', createCanvas((ctx) => {
    const dirt = ['#866043', '#79553a', '#6d4b32'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(dirt, x, y, 313);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const pod = ['#5b3f1e', '#6b4b24', '#4e3518'];
    for (let x = 0; x < 16; x++) {
      const d = 2 + (x % 4 === 1 ? 2 : 1);
      for (let y = 0; y < d; y++) {
        ctx.fillStyle = pick(pod, x, y, 314);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('red_sand', createCanvas((ctx) => {
    const p = ['#be6621', '#cb6f27', '#b15c1b', '#d4792f', '#a65317'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 315);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('red_sandstone', createCanvas((ctx) => {
    const p = ['#ba631e', '#c76c23', '#ad5919', '#9f4f15'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 316);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#994c14';
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillRect(0, 12, 16, 1);
  }));

  textures.set('cobweb', createCanvas((ctx) => {
    ctx.fillStyle = '#e8ecee';
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(i, i, 1, 1);
      ctx.fillRect(15 - i, i, 1, 1);
      if (i % 2 === 0) {
        ctx.fillRect(7, i, 1, 1);
        ctx.fillRect(i, 7, 1, 1);
      }
    }
    ctx.fillStyle = '#ffffff';
    [[3, 5], [5, 3], [10, 3], [12, 5], [3, 10], [5, 12], [10, 12], [12, 10], [7, 7]].forEach(([x, y]) => {
      ctx.fillRect(x, y, 1, 1);
    });
  }));

  // 4. Jungle, Acacia & Dark Oak Wood / Planks / Leaves
  textures.set('jungle_wood_side', createCanvas((ctx) => {
    const p = ['#55441a', '#634f21', '#483915', '#5b4b24'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, Math.floor(y / 2), x, 320);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#5c7829';
    ctx.fillRect(3, 2, 2, 1);
    ctx.fillRect(10, 8, 2, 1);
    ctx.fillRect(6, 13, 3, 1);
  }));
  textures.set('jungle_wood_top', createCanvas((ctx) => {
    drawLogTop(ctx, '#55441a', ['#9d714a', '#b3845a', '#7c5636']);
  }));
  textures.set('jungle_planks', createCanvas((ctx) => {
    drawPlanks(ctx, ['#a07351', '#aa7c58', '#956947'], '#6f4b30', '#b98b65', 321);
  }));
  textures.set('jungle_leaves', createCanvas((ctx) => {
    drawLeaves(ctx, ['#2e7d19', '#3b9622', '#236211', '#4aa82c'], 322);
  }));

  textures.set('acacia_wood_side', createCanvas((ctx) => {
    const p = ['#676157', '#736c61', '#5a544b', '#7f786c'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, Math.floor(y / 2), 323);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));
  textures.set('acacia_wood_top', createCanvas((ctx) => {
    drawLogTop(ctx, '#676157', ['#a85a32', '#be693b', '#874422']);
  }));
  textures.set('acacia_planks', createCanvas((ctx) => {
    drawPlanks(ctx, ['#a85a32', '#b36137', '#9b512c'], '#71381b', '#c17145', 324);
  }));
  textures.set('acacia_leaves', createCanvas((ctx) => {
    drawLeaves(ctx, ['#5d7f24', '#6b912b', '#4d6a1c', '#7da636'], 325);
  }));

  textures.set('dark_oak_wood_side', createCanvas((ctx) => {
    const p = ['#3c2e1c', '#453521', '#322516', '#4d3c26'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, Math.floor(y / 2), 326);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));
  textures.set('dark_oak_wood_top', createCanvas((ctx) => {
    drawLogTop(ctx, '#3c2e1c', ['#533b23', '#61462b', '#3e2b18']);
  }));
  textures.set('dark_oak_planks', createCanvas((ctx) => {
    drawPlanks(ctx, ['#422b15', '#4c3219', '#382411'], '#271709', '#593d20', 327);
  }));
  textures.set('dark_oak_leaves', createCanvas((ctx) => {
    drawLeaves(ctx, ['#274f1c', '#316224', '#1d3e14', '#3b742c'], 328);
  }));

  // 5. All remaining 11 Classic Wool colors
  const extraWools: [string, string, string, string][] = [
    ['wool_orange', '#f07613', '#d6600b', '#f88d31'],
    ['wool_magenta', '#bd44b3', '#a33299', '#d25cc9'],
    ['wool_light_blue', '#3aafd9', '#2b95bd', '#5bc4ea'],
    ['wool_lime', '#70b919', '#5a9911', '#88d02e'],
    ['wool_pink', '#ed8dac', '#d67394', '#f6a7c1'],
    ['wool_gray', '#3e4447', '#2f3437', '#4f5659'],
    ['wool_light_gray', '#8e8e86', '#76766e', '#a5a59d'],
    ['wool_cyan', '#158991', '#0e6f76', '#24a3ac'],
    ['wool_purple', '#792aac', '#601d8d', '#903fc4'],
    ['wool_brown', '#724728', '#5b371d', '#875735'],
    ['wool_black', '#141519', '#0c0d10', '#23252b']
  ];
  extraWools.forEach(([key, base, dark, light], idx) => {
    textures.set(key, createCanvas((ctx) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const h = hash2d(x, y, 340 + idx);
          ctx.fillStyle = h < 0.25 ? dark : h > 0.78 ? light : base;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));
  });

  // 6. Dispenser, Dropper, Observer, Piston, Sticky Piston, Note Block, Redstone Lamp
  textures.set('dispenser_front', createCanvas((ctx) => {
    const p = ['#7c7c7c', '#6e6e6e', '#888888'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 360);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#535353';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(5, 4, 6, 5);
    ctx.fillRect(6, 9, 4, 2);
    ctx.fillStyle = '#333333';
    ctx.fillRect(6, 5, 4, 3);
  }));

  textures.set('dropper_front', createCanvas((ctx) => {
    const p = ['#7c7c7c', '#6e6e6e', '#888888'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 361);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#1d1d1d';
    ctx.fillRect(5, 6, 6, 4);
    ctx.fillRect(7, 10, 2, 2);
  }));

  textures.set('observer_front', createCanvas((ctx) => {
    const p = ['#565656', '#4a4a4a', '#636363'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 362);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // Angry face eyes & mouth
    ctx.fillStyle = '#1f1f1f';
    ctx.fillRect(3, 4, 4, 3);
    ctx.fillRect(9, 4, 4, 3);
    ctx.fillRect(4, 10, 8, 2);
    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(4, 5, 2, 2);
    ctx.fillRect(10, 5, 2, 2);
    ctx.fillStyle = '#992222';
    ctx.fillRect(7, 13, 2, 2);
  }));

  textures.set('piston_top', createCanvas((ctx) => {
    drawPlanks(ctx, ['#b4905a', '#a2824e', '#8f6f3e'], '#674d28', '#c6a26c', 363);
  }));
  textures.set('piston_side', createCanvas((ctx) => {
    ctx.fillStyle = '#757575';
    ctx.fillRect(0, 4, 16, 12);
    ctx.fillStyle = '#5e5e5e';
    ctx.fillRect(0, 4, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillStyle = '#b4905a';
    ctx.fillRect(0, 0, 16, 4);
    ctx.fillStyle = '#674d28';
    ctx.fillRect(0, 3, 16, 1);
    ctx.fillStyle = '#383838';
    ctx.fillRect(3, 7, 10, 5);
    ctx.fillStyle = '#9b7b4b';
    ctx.fillRect(4, 8, 8, 3);
  }));
  textures.set('sticky_piston_top', createCanvas((ctx) => {
    drawPlanks(ctx, ['#b4905a', '#a2824e', '#8f6f3e'], '#674d28', '#c6a26c', 364);
    const slime = ['#76c84d', '#5aa636', '#95df6e'];
    for (let y = 2; y < 14; y++) {
      for (let x = 2; x < 14; x++) {
        if (hash2d(x, y, 365) > 0.35) {
          ctx.fillStyle = pick(slime, x, y, 366);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }));

  textures.set('note_block', createCanvas((ctx) => {
    const p = ['#69442e', '#5a3824', '#775038', '#4d2f1d'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 367);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#3b2213';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = '#25140b';
    ctx.fillRect(7, 4, 2, 7);
    ctx.fillRect(9, 4, 3, 2);
    ctx.fillRect(4, 9, 4, 3);
  }));

  textures.set('redstone_lamp', createCanvas((ctx) => {
    ctx.fillStyle = '#683f1d';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#e6a64d';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#f8d27d';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#fff3b8';
    ctx.fillRect(6, 6, 4, 4);
    ctx.fillStyle = '#3e2310';
    ctx.fillRect(0, 0, 2, 2);
    ctx.fillRect(14, 0, 2, 2);
    ctx.fillRect(0, 14, 2, 2);
    ctx.fillRect(14, 14, 2, 2);
  }));

  // 7. Ender Chest, Beacon, Mob Spawner, End Portal Frame
  textures.set('ender_chest_side', createCanvas((ctx) => {
    const p = ['#1c2d2d', '#142222', '#263a3a', '#0f1a1a'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 368);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#091010';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
  }));
  textures.set('ender_chest_front', createCanvas((ctx) => {
    const p = ['#1c2d2d', '#142222', '#263a3a', '#0f1a1a'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 369);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#091010';
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillStyle = '#d4b855';
    ctx.fillRect(7, 4, 2, 3);
  }));

  textures.set('beacon', createCanvas((ctx) => {
    ctx.fillStyle = '#a8e6ec';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#d9f8fc';
    ctx.fillRect(1, 1, 14, 1);
    ctx.fillRect(1, 1, 1, 14);
    ctx.fillStyle = '#36c9c2';
    ctx.fillRect(3, 3, 10, 9);
    ctx.fillStyle = '#99fff8';
    ctx.fillRect(5, 5, 6, 5);
    ctx.fillStyle = '#1b1429';
    ctx.fillRect(2, 12, 12, 3);
    ctx.fillStyle = '#473666';
    ctx.fillRect(3, 12, 10, 1);
  }));

  textures.set('mob_spawner', createCanvas((ctx) => {
    ctx.fillStyle = '#101924';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#223244';
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
    ctx.fillRect(7, 2, 2, 12);
    ctx.fillRect(2, 7, 12, 2);
    ctx.fillStyle = '#ff9100';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#ffea00';
    ctx.fillRect(6, 6, 4, 4);
    // Keep metal cage crossbar visible over core
    ctx.fillStyle = '#2b3e54';
    ctx.fillRect(7, 2, 2, 12);
    ctx.fillRect(2, 7, 12, 2);
  }));

  // Celestial Heaven Gate (天界傳送之門) — empty socket & eye-filled state + translucent portal vortex
  textures.set('end_portal_top', createCanvas((ctx) => {
    ctx.fillStyle = '#2d8290';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#48b5c4';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#e8c454';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#a2f3f5';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#0d2638';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#184e6b';
    ctx.fillRect(6, 6, 4, 4);
  }));
  textures.set('end_portal_side', createCanvas((ctx) => {
    ctx.fillStyle = '#e8e2c4';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#3899a8';
    ctx.fillRect(0, 0, 16, 4);
    ctx.fillStyle = '#e8c454';
    ctx.fillRect(0, 4, 16, 1);
    ctx.fillStyle = '#256c78';
    ctx.fillRect(2, 6, 12, 7);
    ctx.fillStyle = '#7be6ec';
    ctx.fillRect(6, 7, 4, 4);
  }));
  textures.set('heaven_portal_frame_eye_top', createCanvas((ctx) => {
    ctx.fillStyle = '#2d8290';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#48b5c4';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#f2d060';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#a2f3f5';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#0d2638';
    ctx.fillRect(4, 4, 8, 8);
    // Glowing Eye of Heaven gem inserted in center
    ctx.fillStyle = '#19d4cb';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#99fff8';
    ctx.fillRect(6, 6, 4, 4);
    ctx.fillStyle = '#fff59d';
    ctx.fillRect(7, 6, 2, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 6, 1, 1);
  }));
  textures.set('heaven_portal', createCanvas((ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    const p = [
      'rgba(56, 232, 235, 0.72)',
      'rgba(145, 250, 255, 0.85)',
      'rgba(255, 230, 128, 0.78)',
      'rgba(34, 184, 207, 0.68)'
    ];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dx = x - 7.5;
        const dy = y - 7.5;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 2.6) {
          ctx.fillStyle = 'rgba(255, 252, 210, 0.92)';
        } else {
          ctx.fillStyle = pick(p, x, y, 412);
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#ffffff';
    [[2, 3], [12, 2], [4, 12], [13, 11], [7, 7], [8, 8]].forEach(([x, y]) => {
      ctx.fillRect(x, y, 1, 1);
    });
  }));

  // 8. Purpur, Nether Quartz Ore, Red Nether Brick, Nether Wart Block, Prismarine Bricks, Dark Prismarine
  textures.set('purpur_block', createCanvas((ctx) => {
    ctx.fillStyle = '#a97da9';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#bb91bb';
    ctx.fillRect(1, 1, 6, 6);
    ctx.fillRect(9, 1, 6, 6);
    ctx.fillRect(1, 9, 6, 6);
    ctx.fillRect(9, 9, 6, 6);
    ctx.fillStyle = '#7e567e';
    ctx.fillRect(0, 7, 16, 2);
    ctx.fillRect(7, 0, 2, 16);
  }));

  textures.set('purpur_pillar', createCanvas((ctx) => {
    ctx.fillStyle = '#a97da9';
    ctx.fillRect(0, 0, 16, 16);
    for (let x = 0; x < 16; x += 4) {
      ctx.fillStyle = '#c19ac1';
      ctx.fillRect(x, 0, 2, 16);
      ctx.fillStyle = '#855c85';
      ctx.fillRect(x + 2, 0, 1, 16);
    }
  }));

  textures.set('nether_quartz_ore', createCanvas((ctx) => {
    const p = ['#612626', '#723232', '#521d1d'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 370);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const q = [[2, 3], [3, 3], [3, 4], [10, 2], [11, 2], [11, 3], [6, 8], [7, 8], [7, 9], [12, 11], [13, 11], [3, 12], [4, 12]];
    ctx.fillStyle = '#ece6db';
    q.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
    ctx.fillStyle = '#c7bdb0';
    [[2, 4], [10, 3], [6, 9], [12, 12], [3, 13]].forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
  }));

  textures.set('red_nether_brick', createCanvas((ctx) => {
    const p = ['#470709', '#570d10', '#390406'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 371);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#240203';
    for (let y = 0; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
    ctx.fillRect(7, 0, 1, 4);
    ctx.fillRect(3, 4, 1, 4);
    ctx.fillRect(11, 4, 1, 4);
    ctx.fillRect(7, 8, 1, 4);
    ctx.fillRect(3, 12, 1, 4);
  }));

  textures.set('nether_wart_block', createCanvas((ctx) => {
    const p = ['#720303', '#880808', '#5e0202', '#9c1212'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, Math.floor(x / 2), Math.floor(y / 2), 372);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('prismarine_bricks', createCanvas((ctx) => {
    const p = ['#5fa394', '#6ab0a1', '#4f8f81'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 373);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#36685d';
    for (let y = 0; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
    ctx.fillRect(7, 0, 1, 4);
    ctx.fillRect(3, 4, 1, 4);
    ctx.fillRect(11, 8, 1, 4);
    ctx.fillRect(5, 12, 1, 4);
  }));

  textures.set('dark_prismarine', createCanvas((ctx) => {
    const p = ['#33584c', '#3d695a', '#29473d', '#477a69'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 374);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#203830';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 8, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(8, 0, 1, 16);
  }));

  // 9. Mushroom Blocks, Cake, Command Block, Hopper
  textures.set('brown_mushroom_block', createCanvas((ctx) => {
    const p = ['#957050', '#876447', '#a27b59'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 375);
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }));

  textures.set('red_mushroom_block', createCanvas((ctx) => {
    const p = ['#c52828', '#b42020', '#d13434'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 376);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#f2ece1';
    ctx.fillRect(2, 2, 3, 3);
    ctx.fillRect(10, 3, 4, 3);
    ctx.fillRect(4, 10, 3, 3);
    ctx.fillRect(11, 11, 3, 2);
  }));

  textures.set('cake_top', createCanvas((ctx) => {
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#dcd7cc';
    ctx.fillRect(1, 14, 14, 1);
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(4, 4, 2, 2);
    ctx.fillRect(10, 5, 2, 2);
    ctx.fillRect(6, 10, 2, 2);
    ctx.fillRect(11, 10, 2, 2);
  }));
  textures.set('cake_side', createCanvas((ctx) => {
    ctx.fillStyle = '#b96f3a';
    ctx.fillRect(1, 5, 14, 10);
    ctx.fillStyle = '#995729';
    ctx.fillRect(1, 11, 14, 1);
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(1, 5, 14, 3);
    ctx.fillRect(3, 8, 2, 2);
    ctx.fillRect(8, 8, 2, 3);
    ctx.fillRect(12, 8, 2, 2);
  }));

  textures.set('command_block', createCanvas((ctx) => {
    ctx.fillStyle = '#c47b4a';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#8b512c';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#6bd3a0';
    ctx.fillRect(5, 5, 2, 2);
    ctx.fillStyle = '#e69f56';
    ctx.fillRect(9, 5, 2, 2);
    ctx.fillStyle = '#6bb4e6';
    ctx.fillRect(5, 9, 2, 2);
    ctx.fillStyle = '#d77be6';
    ctx.fillRect(9, 9, 2, 2);
  }));

  textures.set('hopper', createCanvas((ctx) => {
    const p = ['#47474b', '#3a3a3e', '#55555a'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(p, x, y, 377);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#252528';
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(5, 11, 6, 4);
  }));
}

export function registerExtraClassicBlockMaterials(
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

  const emissiveSolid = (texName: string) =>
    new THREE.MeshBasicMaterial({
      map: textures.get(texName)!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    });

  const dirtMat = materials.get('dirt') as THREE.Material;
  const stoneMat = solid('smooth_stone');
  const cobbleMat = materials.get('cobblestone') as THREE.Material;

  materials.set('granite', solid('granite'));
  materials.set('diorite', solid('diorite'));
  materials.set('andesite', solid('andesite'));
  materials.set('smooth_stone', stoneMat);
  materials.set('mossy_stone_bricks', solid('mossy_stone_bricks'));
  materials.set('cracked_stone_bricks', solid('cracked_stone_bricks'));

  const mycTop = solid('mycelium_top');
  const mycSide = solid('mycelium_side');
  materials.set('mycelium', [mycSide, mycSide, mycTop, dirtMat, mycSide, mycSide]);

  const podTop = solid('podzol_top');
  const podSide = solid('podzol_side');
  materials.set('podzol', [podSide, podSide, podTop, dirtMat, podSide, podSide]);

  materials.set('red_sand', solid('red_sand'));
  materials.set('red_sandstone', solid('red_sandstone'));
  materials.set('cobweb', cutout('cobweb'));

  const jSide = solid('jungle_wood_side');
  const jTop = solid('jungle_wood_top');
  materials.set('jungle_wood', [jSide, jSide, jTop, jTop, jSide, jSide]);
  materials.set('jungle_planks', solid('jungle_planks'));
  materials.set('jungle_leaves', cutout('jungle_leaves'));

  const aSide = solid('acacia_wood_side');
  const aTop = solid('acacia_wood_top');
  materials.set('acacia_wood', [aSide, aSide, aTop, aTop, aSide, aSide]);
  materials.set('acacia_planks', solid('acacia_planks'));
  materials.set('acacia_leaves', cutout('acacia_leaves'));

  const dSide = solid('dark_oak_wood_side');
  const dTop = solid('dark_oak_wood_top');
  materials.set('dark_oak_wood', [dSide, dSide, dTop, dTop, dSide, dSide]);
  materials.set('dark_oak_planks', solid('dark_oak_planks'));
  materials.set('dark_oak_leaves', cutout('dark_oak_leaves'));

  const extraWoolIds: BlockType[] = [
    'wool_orange',
    'wool_magenta',
    'wool_light_blue',
    'wool_lime',
    'wool_pink',
    'wool_gray',
    'wool_light_gray',
    'wool_cyan',
    'wool_purple',
    'wool_brown',
    'wool_black'
  ];
  extraWoolIds.forEach((id) => {
    materials.set(id, solid(id));
  });

  const dispFront = solid('dispenser_front');
  const dropFront = solid('dropper_front');
  const obsFront = solid('observer_front');
  const furnaceSide = solid('furnace_side');
  const furnaceTop = solid('furnace_top');
  materials.set('dispenser', [furnaceSide, furnaceSide, furnaceTop, furnaceTop, dispFront, furnaceSide]);
  materials.set('dropper', [furnaceSide, furnaceSide, furnaceTop, furnaceTop, dropFront, furnaceSide]);
  materials.set('observer', [furnaceSide, furnaceSide, furnaceTop, furnaceTop, obsFront, furnaceSide]);

  const pisTop = solid('piston_top');
  const pisSide = solid('piston_side');
  const sPisTop = solid('sticky_piston_top');
  materials.set('piston', [pisSide, pisSide, pisTop, cobbleMat, pisSide, pisSide]);
  materials.set('sticky_piston', [pisSide, pisSide, sPisTop, cobbleMat, pisSide, pisSide]);

  materials.set('note_block', solid('note_block'));
  materials.set('redstone_lamp', emissiveSolid('redstone_lamp'));

  const ecSide = solid('ender_chest_side');
  const ecFront = solid('ender_chest_front');
  materials.set('ender_chest', [ecSide, ecSide, ecSide, ecSide, ecFront, ecSide]);

  materials.set('beacon', emissiveSolid('beacon'));
  materials.set('mob_spawner', cutout('mob_spawner'));

  const epTop = solid('end_portal_top');
  const epSide = solid('end_portal_side');
  const epEyeTop = emissiveSolid('heaven_portal_frame_eye_top');
  const endStoneMat = solid('end_stone');
  materials.set('end_portal_frame', [epSide, epSide, epTop, endStoneMat, epSide, epSide]);
  materials.set('heaven_portal_frame_eye', [epSide, epSide, epEyeTop, endStoneMat, epSide, epSide]);
  materials.set(
    'heaven_portal',
    new THREE.MeshBasicMaterial({
      map: textures.get('heaven_portal')!,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );

  materials.set('purpur_block', solid('purpur_block'));
  materials.set('purpur_pillar', solid('purpur_pillar'));
  materials.set('nether_quartz_ore', solid('nether_quartz_ore'));
  materials.set('red_nether_brick', solid('red_nether_brick'));
  materials.set('nether_wart_block', solid('nether_wart_block'));
  materials.set('prismarine_bricks', solid('prismarine_bricks'));
  materials.set('dark_prismarine', solid('dark_prismarine'));
  materials.set('brown_mushroom_block', solid('brown_mushroom_block'));
  materials.set('red_mushroom_block', solid('red_mushroom_block'));

  const cakeTop = solid('cake_top');
  const cakeSide = solid('cake_side');
  materials.set('cake', [cakeSide, cakeSide, cakeTop, cakeSide, cakeSide, cakeSide]);

  materials.set('command_block', solid('command_block'));
  materials.set('hopper', solid('hopper'));
}
