import * as THREE from 'three';
import { BlockType } from '../types';
import { registerClassicBlockTextures, registerClassicBlockMaterials } from './classicBlockTextures';
import { registerModBlockTextures, registerModBlockMaterials } from './modBlocks';
import { AnimatedTextureEntry, applyTexturePackStyling } from './animatedTexturePacks';

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function pick(palette: string[], x: number, y: number, seed: number): string {
  return palette[Math.floor(hash2d(x, y, seed) * palette.length)];
}

export const sharedWorldEnvUniforms = {
  uWindTime: { value: 0 },
  uWindStrength: { value: 0.35 },
  uWindDir: { value: new THREE.Vector2(0.84, 0.54).normalize() },
  uNightFactor: { value: 0.0 },
  uWeatherWindMult: { value: 1.0 }
};

export function setWorldEnvironmentState(nightFactor: number, weatherWindMult: number = 1.0) {
  sharedWorldEnvUniforms.uNightFactor.value = nightFactor;
  sharedWorldEnvUniforms.uWeatherWindMult.value = weatherWindMult;
}

const FOLIAGE_LEAF_BLOCKS = new Set<BlockType>([
  'leaves',
  'birch_leaves',
  'spruce_leaves',
  'golden_leaves',
  'sakura_blossom_block',
  'festive_tree_leaves',
  'jungle_leaves',
  'acacia_leaves',
  'dark_oak_leaves'
]);

const FOLIAGE_PLANT_BLOCKS = new Set<BlockType>([
  'tall_grass',
  'wheat_crop',
  'poppy',
  'dandelion',
  'sugar_cane',
  'oak_sapling',
  'birch_sapling',
  'spruce_sapling',
  'sakura_sapling',
  'aether_sapling'
]);

export class TextureManager {
  private textures: Map<string, THREE.CanvasTexture> = new Map();
  private materials: Map<BlockType, THREE.Material | THREE.Material[]> = new Map();
  private animatedEntries: AnimatedTextureEntry[] = [];
  private animTime: number = 0;
  private animAccumulator: number = 0;
  private windClock: number = 0;
  public currentTexturePack: string = 'classic';
  public textureVersion: number = 0;

  constructor() {
    this.generateAllTextures();
    this.generateMaterials();
  }

  private createCanvas(draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    draw(ctx);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  }

  private drawStoneBase(ctx: CanvasRenderingContext2D, seed = 41) {
    // Classic Minecraft 16x16 horizontal stratified stone palette
    const grays = ['#7d7d7d', '#757575', '#868686', '#6c6c6c', '#8e8e8e'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const sx = Math.floor(x / 2) + (y % 2) * 0.5;
        const h = hash2d(sx, y, seed) * 0.65 + hash2d(x, y, seed + 13) * 0.35;
        const idx = Math.min(grays.length - 1, Math.floor(h * grays.length));
        ctx.fillStyle = grays[idx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#626262';
    const streaks = [
      [2, 2, 3], [10, 4, 2], [4, 7, 4], [1, 11, 3], [9, 13, 3], [12, 9, 2]
    ];
    streaks.forEach(([sx, sy, sw]) => ctx.fillRect(sx, sy, sw, 1));
    ctx.fillStyle = '#979797';
    const highlights = [
      [5, 1, 2], [11, 6, 3], [2, 9, 2], [7, 14, 3]
    ];
    highlights.forEach(([hx, hy, hw]) => ctx.fillRect(hx, hy, hw, 1));
  }

  private drawDirtBase(ctx: CanvasRenderingContext2D, seed = 11) {
    // Official Minecraft dirt palette
    const dirt = ['#866043', '#79553a', '#6d4b32', '#966c4a', '#593d29'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = pick(dirt, x, y, seed);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // Signature Minecraft grey pebble flecks
    ctx.fillStyle = '#716a65';
    const pebbles = [[2, 3], [11, 5], [6, 10], [13, 13], [4, 14], [9, 1]];
    pebbles.forEach(([px, py]) => ctx.fillRect(px, py, 1, 1));
    ctx.fillStyle = '#4e3522';
    const darks = [[1, 7], [8, 4], [14, 9], [5, 12], [10, 14]];
    darks.forEach(([dx, dy]) => ctx.fillRect(dx, dy, 1, 1));
  }

  private drawPlanksBase(ctx: CanvasRenderingContext2D) {
    // Authentic Minecraft Oak Planks (#a2824e / #b4905a / #8f6f3e / #674d28)
    const plankTones = ['#a2824e', '#ac8953', '#b4905a', '#957543'];
    for (let y = 0; y < 16; y++) {
      const boardRow = Math.floor(y / 4);
      const localY = y % 4;
      for (let x = 0; x < 16; x++) {
        if (localY === 3) {
          ctx.fillStyle = '#674d28';
        } else if (localY === 0) {
          ctx.fillStyle = hash2d(x, y, 71) > 0.3 ? '#be9b63' : '#b28e57';
        } else {
          const grain = hash2d(Math.floor(x / 2), y + boardRow * 3, 73);
          ctx.fillStyle = plankTones[Math.min(3, Math.floor(grain * 4))];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#644a26';
    ctx.fillRect(7, 0, 1, 3);
    ctx.fillRect(15, 0, 1, 3);
    ctx.fillRect(3, 4, 1, 3);
    ctx.fillRect(11, 4, 1, 3);
    ctx.fillRect(6, 8, 1, 3);
    ctx.fillRect(14, 8, 1, 3);
    ctx.fillRect(1, 12, 1, 3);
    ctx.fillRect(9, 12, 1, 3);
  }

  private generateAllTextures() {
    // Clear previous CanvasTextures if reloading pack
    this.textures.forEach((tex) => tex.dispose());
    this.textures.clear();

    // 1. Dirt
    this.textures.set('dirt', this.createCanvas((ctx) => {
      this.drawDirtBase(ctx, 11);
    }));

    // 2. Grass Top (Official Minecraft Plains grass #79c05a mosaic)
    this.textures.set('grass_top', this.createCanvas((ctx) => {
      const grass = ['#79c05a', '#6ab14d', '#88cc68', '#5c9f41', '#518f38'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const cluster = hash2d(Math.floor((x + (y % 2)) / 2), Math.floor(y / 2), 21) * 0.4 + hash2d(x, y, 22) * 0.6;
          ctx.fillStyle = grass[Math.min(4, Math.floor(cluster * 5))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 3. Grass Side (Official Minecraft Dirt + Jagged Plains Grass Overhang)
    this.textures.set('grass_side', this.createCanvas((ctx) => {
      this.drawDirtBase(ctx, 17);
      const overhangDepths = [3, 4, 5, 3, 2, 4, 5, 4, 3, 4, 6, 4, 3, 5, 4, 3];
      const grassCols = ['#79c05a', '#6ab14d', '#88cc68', '#599b3e'];
      for (let x = 0; x < 16; x++) {
        const depth = overhangDepths[x];
        if (depth < 16) {
          ctx.fillStyle = '#583d29';
          ctx.fillRect(x, depth, 1, 1);
        }
        for (let y = 0; y < depth; y++) {
          ctx.fillStyle = y === depth - 1 ? '#539139' : pick(grassCols, x, y, 29);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 4. Stone
    this.textures.set('stone', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 41);
    }));

    // 5. Cobblestone (Authentic 16x16 interlocking rounded Minecraft cobbles)
    this.textures.set('cobblestone', this.createCanvas((ctx) => {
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
        '0': '#9e9e9e',
        '1': '#8a8a8a',
        '2': '#797979',
        '3': '#696969',
        '4': '#575757',
        '5': '#474747'
      };
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = palette[cobbleRows[y][x]] || '#797979';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 5b. Bedrock (Classic high-contrast Minecraft unbreakable bedrock mosaic)
    this.textures.set('bedrock', this.createCanvas((ctx) => {
      const bedCols = ['#555555', '#2b2b2b', '#7a7a7a', '#171717', '#666666', '#3c3c3c'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const sx = Math.floor(x / 2) + (y % 2);
          const h = hash2d(sx, Math.floor(y / 2), 67) * 0.5 + hash2d(x, y, 68) * 0.5;
          ctx.fillStyle = bedCols[Math.min(bedCols.length - 1, Math.floor(h * bedCols.length))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#121212';
      ctx.fillRect(1, 2, 3, 2);
      ctx.fillRect(8, 5, 4, 2);
      ctx.fillRect(3, 10, 3, 2);
      ctx.fillRect(11, 12, 3, 2);
      ctx.fillStyle = '#8d8d8d';
      ctx.fillRect(5, 1, 2, 2);
      ctx.fillRect(12, 3, 2, 2);
      ctx.fillRect(7, 9, 3, 1);
    }));

    // 6. Wood Side (Oak Log Bark)
    this.textures.set('wood_side', this.createCanvas((ctx) => {
      const barkCols = ['#685231', '#5a4528', '#735b37', '#4e3b20'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const streak = hash2d(x, Math.floor(y / 3), 51) * 0.7 + hash2d(x, y, 52) * 0.3;
          ctx.fillStyle = barkCols[Math.min(3, Math.floor(streak * 4))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Deep vertical bark fissures
      ctx.fillStyle = '#3b2c17';
      [2, 6, 10, 14].forEach((bx, idx) => {
        for (let y = 0; y < 16; y++) {
          if ((y + idx * 3) % 5 !== 0) {
            ctx.fillRect(bx, y, 1, 1);
          }
        }
      });
      // Lighter ridge highlights beside fissures
      ctx.fillStyle = '#7e653f';
      [3, 7, 11, 15].forEach((hx, idx) => {
        for (let y = 0; y < 16; y++) {
          if ((y + idx * 2) % 4 === 1) {
            ctx.fillRect(hx, y, 1, 1);
          }
        }
      });
    }));

    // 7. Wood Top (Oak Log Concentric Rings)
    this.textures.set('wood_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#4e3b20';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#5e4828';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#b99662';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#9e7c4c';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#c4a26d';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#9b7848';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#b79460';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#7d5f34';
      ctx.fillRect(7, 7, 2, 2);
    }));

    // 8. Planks
    this.textures.set('planks', this.createCanvas((ctx) => {
      this.drawPlanksBase(ctx);
    }));

    // 9. Leaves (Crisp Minecraft Oak Leaf Clusters)
    this.textures.set('leaves', this.createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      const leafCols = ['#489828', '#397b1e', '#57ac34', '#2c6215', '#65ba40'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const v = hash2d(x, y, 83);
          if (v > 0.18) {
            ctx.fillStyle = leafCols[Math.min(4, Math.floor(hash2d(Math.floor(x / 2), Math.floor(y / 2), 84) * 5))];
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }));

    // 10. Sand (Official Minecraft Sand #dbd3a0 palette)
    this.textures.set('sand', this.createCanvas((ctx) => {
      const sandCols = ['#e3dba8', '#dbd3a0', '#d0c58d', '#eae2b6', '#c5b87d'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const wave = hash2d(Math.floor((x + y) / 2), y, 91) * 0.45 + hash2d(x, y, 92) * 0.55;
          ctx.fillStyle = sandCols[Math.min(4, Math.floor(wave * 5))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 11. Coal Ore (Stone + Minecraft Black Coal Clusters)
    this.textures.set('coal_ore', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 41);
      const clusters = [
        [2, 2, 3, 2], [3, 4, 2, 1],
        [9, 3, 4, 2], [10, 5, 2, 1],
        [4, 9, 3, 3], [5, 8, 2, 1],
        [10, 10, 3, 3], [12, 12, 2, 2]
      ];
      clusters.forEach(([cx, cy, cw, ch]) => {
        ctx.fillStyle = '#1b1b1b';
        ctx.fillRect(cx, cy, cw, ch);
        ctx.fillStyle = '#363636';
        ctx.fillRect(cx, cy, 1, 1);
      });
    }));

    // 12. Iron Ore (Stone + Minecraft Raw Iron Peach-Tan Nuggets)
    this.textures.set('iron_ore', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 41);
      const nuggets = [
        [2, 3, 3, 2], [9, 2, 3, 2], [5, 7, 3, 2], [11, 8, 3, 2], [3, 12, 3, 2], [10, 12, 3, 2]
      ];
      nuggets.forEach(([ix, iy, iw, ih]) => {
        ctx.fillStyle = '#a87c60';
        ctx.fillRect(ix, iy, iw, ih);
        ctx.fillStyle = '#d8af93';
        ctx.fillRect(ix, iy, iw - 1, 1);
        ctx.fillStyle = '#f2d5be';
        ctx.fillRect(ix, iy, 1, 1);
      });
    }));

    // 13. Brick (Official Minecraft Bricks #924b3c + Pale Mortar #b9b3aa)
    this.textures.set('brick', this.createCanvas((ctx) => {
      ctx.fillStyle = '#b9b3aa';
      ctx.fillRect(0, 0, 16, 16);
      const bCols = ['#924b3c', '#823f31', '#a45646', '#8b4436'];
      const drawRow = (y: number, splits: number[]) => {
        let start = 0;
        splits.forEach((end, i) => {
          const w = end - start;
          if (w > 0) {
            ctx.fillStyle = bCols[(i + y) % bCols.length];
            ctx.fillRect(start, y, w, 3);
            ctx.fillStyle = '#ad5f4e';
            ctx.fillRect(start, y, w, 1);
            ctx.fillStyle = '#733427';
            ctx.fillRect(start, y + 2, w, 1);
          }
          start = end + 1;
        });
      };
      drawRow(0, [7, 16]);
      drawRow(4, [3, 11, 16]);
      drawRow(8, [7, 16]);
      drawRow(12, [4, 12, 16]);
    }));

    // 14. Glass (Official Minecraft 1.14+ Crisp Bordered Glass)
    this.textures.set('glass', this.createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(202, 240, 248, 0.2)';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#a9dde8';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = '#e4f9fd';
      ctx.fillRect(1, 1, 14, 1);
      ctx.fillRect(1, 1, 1, 14);
      // Classic Minecraft diagonal glint pixels
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 4, 1, 1);
      ctx.fillRect(3, 3, 1, 1);
      ctx.fillRect(4, 2, 1, 1);
      ctx.fillRect(11, 13, 1, 1);
      ctx.fillRect(12, 12, 1, 1);
      ctx.fillRect(13, 11, 1, 1);
    }));

    // 15. Torch
    this.textures.set('torch', this.createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.fillStyle = '#6c4d27';
      ctx.fillRect(7, 6, 2, 9);
      ctx.fillStyle = '#8b6637';
      ctx.fillRect(7, 6, 1, 8);
      ctx.fillStyle = '#ff8f00';
      ctx.fillRect(6, 2, 4, 4);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(7, 2, 2, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 3, 2, 1);
    }));

    // 16. Glowstone (Crystalline Amber Grid)
    this.textures.set('glowstone', this.createCanvas((ctx) => {
      ctx.fillStyle = '#8a5d1c';
      ctx.fillRect(0, 0, 16, 16);
      const stones = [
        [1, 1, 6, 5], [8, 1, 7, 6], [1, 7, 5, 7], [7, 8, 8, 7]
      ];
      stones.forEach(([gx, gy, gw, gh]) => {
        ctx.fillStyle = '#d99e2e';
        ctx.fillRect(gx, gy, gw, gh);
        ctx.fillStyle = '#ffd966';
        ctx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);
        ctx.fillStyle = '#fff5c2';
        ctx.fillRect(gx + 1, gy + 1, Math.max(1, gw - 4), Math.max(1, gh - 4));
      });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 2, 2, 1);
      ctx.fillRect(10, 10, 2, 2);
    }));

    // 17. Hay Block
    this.textures.set('hay_block_side', this.createCanvas((ctx) => {
      const hayCols = ['#d9b63a', '#e6c953', '#c5a02c', '#b48f22'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const streak = hash2d(x, Math.floor(y / 3), 101);
          ctx.fillStyle = hayCols[Math.min(3, Math.floor(streak * 4))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Red binding twine
      ctx.fillStyle = '#b71c1c';
      ctx.fillRect(0, 4, 16, 2);
      ctx.fillRect(0, 11, 16, 2);
      ctx.fillStyle = '#e53935';
      ctx.fillRect(0, 4, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
    }));

    this.textures.set('hay_block_top', this.createCanvas((ctx) => {
      const hayCols = ['#d9b63a', '#e6c953', '#c5a02c', '#b48f22'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(hayCols, x, y, 105);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#b71c1c';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillRect(2, 13, 12, 1);
      ctx.fillRect(2, 2, 1, 12);
      ctx.fillRect(13, 2, 1, 12);
    }));

    // 18. Bookshelf (Authentic Oak Shelf with Colorful Books)
    this.textures.set('bookshelf', this.createCanvas((ctx) => {
      // Oak top & bottom frame
      this.drawPlanksBase(ctx);
      // Recessed dark shelves
      ctx.fillStyle = '#3d2815';
      ctx.fillRect(0, 2, 16, 5);
      ctx.fillRect(0, 10, 16, 5);
      ctx.fillStyle = '#9c7847';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 7, 16, 3);
      ctx.fillRect(0, 15, 16, 1);

      const spines = ['#b71c1c', '#1565c0', '#2e7d32', '#ef6c00', '#6a1b9a', '#00838f', '#c62828'];
      const drawRowBooks = (y: number, seed: number) => {
        let bx = 1;
        let i = 0;
        while (bx < 15) {
          const w = (i + seed) % 3 === 0 ? 2 : 1;
          const h = (i + seed) % 2 === 0 ? 5 : 4;
          const topY = y + (5 - h);
          ctx.fillStyle = spines[(i * 3 + seed) % spines.length];
          ctx.fillRect(bx, topY, w, h);
          // Gold / cream spine stripe
          ctx.fillStyle = '#fff59d';
          ctx.fillRect(bx, topY + 1, w, 1);
          bx += w + ((i + seed) % 2);
          i++;
        }
      };
      drawRowBooks(2, 1);
      drawRowBooks(10, 4);
    }));

    // 19. Farmland
    this.textures.set('farmland_top', this.createCanvas((ctx) => {
      const soil = ['#4e3118', '#5c3c1e', '#432813'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = y % 3 === 0 ? '#321c0b' : pick(soil, x, y, 111);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 20. Wheat Crop
    this.textures.set('wheat_crop', this.createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      [2, 5, 9, 12].forEach((wx, idx) => {
        const h = idx % 2 === 0 ? 12 : 10;
        const startY = 16 - h;
        ctx.fillStyle = '#689f38';
        ctx.fillRect(wx, startY + 4, 1, h - 4);
        ctx.fillStyle = '#f9a825';
        ctx.fillRect(wx, startY, 2, 5);
        ctx.fillStyle = '#fff176';
        ctx.fillRect(wx, startY, 1, 3);
      });
    }));

    // 21. Aether Grass
    this.textures.set('aether_grass_top', this.createCanvas((ctx) => {
      const colors = ['#26c6da', '#00b4d8', '#80deea', '#0096c7', '#ade8f4'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(colors, x, y, 121);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 4, 1, 1);
      ctx.fillRect(10, 11, 1, 1);
    }));

    this.textures.set('aether_grass_side', this.createCanvas((ctx) => {
      const dirtColors = ['#5e548e', '#4d4375', '#6f5e9c', '#3c3559'];
      const grassColors = ['#26c6da', '#00b4d8', '#80deea', '#ade8f4'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(dirtColors, x, y, 125);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      const depths = [3, 4, 5, 3, 4, 5, 3, 4, 5, 4, 3, 5, 4, 3, 4, 3];
      for (let x = 0; x < 16; x++) {
        for (let y = 0; y < depths[x]; y++) {
          ctx.fillStyle = pick(grassColors, x, y, 127);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 22. Aether Dirt
    this.textures.set('aether_dirt', this.createCanvas((ctx) => {
      const colors = ['#5e548e', '#4d4375', '#6f5e9c', '#3c3559', '#7b68a6'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(colors, x, y, 131);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 23. Aether Wood
    this.textures.set('aether_wood_side', this.createCanvas((ctx) => {
      const colors = ['#cfd8dc', '#b0bec5', '#eceff1', '#90a4ae'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(colors, x, Math.floor(y / 2), 135);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#78909c';
      ctx.fillRect(4, 0, 1, 16);
      ctx.fillRect(11, 0, 1, 16);
    }));

    this.textures.set('aether_wood_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#90a4ae';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#ffe082';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#ffe082';
      ctx.fillRect(6, 6, 4, 4);
    }));

    // 24. Golden Leaves
    this.textures.set('golden_leaves', this.createCanvas((ctx) => {
      const colors = ['#ffc107', '#ffb300', '#ffa000', '#ffd54f', '#ffe082'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (hash2d(x, y, 141) <= 0.2) {
            ctx.clearRect(x, y, 1, 1);
          } else {
            ctx.fillStyle = pick(colors, x, y, 142);
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 3, 1, 1);
      ctx.fillRect(9, 12, 1, 1);
    }));

    // 25. Cloud Block (solid opaque to prevent depth-sorting transparency bleed in sky islands)
    this.textures.set('cloud_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#edf5ff';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#dceeff';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 2, 8, 5);
      ctx.fillRect(6, 8, 8, 5);
      ctx.fillStyle = '#f5faff';
      ctx.fillRect(10, 2, 4, 4);
      ctx.fillRect(2, 9, 4, 4);
    }));

    // 26. Emerald Block (Official Minecraft #17dd62 beveled octagonal jewel)
    this.textures.set('emerald_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#0ea848';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#62f998';
      ctx.fillRect(0, 0, 15, 1);
      ctx.fillRect(0, 0, 1, 15);
      ctx.fillStyle = '#076f2e';
      ctx.fillRect(1, 15, 15, 1);
      ctx.fillRect(15, 1, 1, 15);
      ctx.fillStyle = '#17dd62';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#0b8538';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#43f383';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#b4ffd0';
      ctx.fillRect(5, 5, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(5, 5, 1, 2);
    }));

    // 27. Diamond Ore (Stone + Official Minecraft #4aedd9 Diamond Shards)
    this.textures.set('diamond_ore', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 41);
      const gems = [
        [2, 2], [9, 3], [5, 7], [11, 8], [2, 11], [9, 12]
      ];
      gems.forEach(([gx, gy]) => {
        ctx.fillStyle = '#1ca89b';
        ctx.fillRect(gx, gy, 3, 2);
        ctx.fillStyle = '#4aedd9';
        ctx.fillRect(gx, gy, 2, 2);
        ctx.fillStyle = '#befef6';
        ctx.fillRect(gx, gy, 1, 1);
      });
    }));

    // 28. Diamond Block (Official Minecraft #62f5eb gleaming beveled block)
    this.textures.set('diamond_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#38d8cd';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b4fef9';
      ctx.fillRect(0, 0, 15, 1);
      ctx.fillRect(0, 0, 1, 15);
      ctx.fillRect(1, 1, 14, 1);
      ctx.fillRect(1, 1, 1, 14);
      ctx.fillStyle = '#1b8f88';
      ctx.fillRect(1, 15, 15, 1);
      ctx.fillRect(15, 1, 1, 15);
      ctx.fillStyle = '#62f5eb';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#d6fffe';
      ctx.fillRect(4, 4, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, 4, 2, 2);
    }));

    // 29. Redstone Ore (Stone + Official Minecraft Redstone Flecks)
    this.textures.set('redstone_ore', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 41);
      const flecks = [[3, 2], [10, 3], [6, 7], [12, 9], [3, 12], [9, 13]];
      flecks.forEach(([fx, fy]) => {
        ctx.fillStyle = '#990b08';
        ctx.fillRect(fx, fy, 3, 2);
        ctx.fillStyle = '#f21d16';
        ctx.fillRect(fx, fy, 2, 2);
        ctx.fillStyle = '#ff8682';
        ctx.fillRect(fx, fy, 1, 1);
      });
    }));

    // 30. Redstone Block (Official Minecraft #af1812 faceted redstone slab)
    this.textures.set('redstone_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#7e0f0b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#df261e';
      ctx.fillRect(1, 1, 14, 1);
      ctx.fillRect(1, 1, 1, 14);
      ctx.fillStyle = '#af1812';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#f13b32';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#ff857e';
      ctx.fillRect(4, 4, 4, 3);
    }));

    // 31. Obsidian (Official Minecraft #0f0b18/#2b1d45 Deep Volcanic Glass)
    this.textures.set('obsidian', this.createCanvas((ctx) => {
      const obsCols = ['#0f0b18', '#1b142c', '#291c43', '#090610', '#382659'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const cluster = hash2d(Math.floor(x / 2), y, 161) * 0.5 + hash2d(x, y, 162) * 0.5;
          ctx.fillStyle = obsCols[Math.min(4, Math.floor(cluster * 5))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#4c3478';
      ctx.fillRect(3, 4, 2, 1);
      ctx.fillRect(10, 10, 2, 1);
      ctx.fillRect(6, 13, 2, 1);
    }));

    // 32. TNT Side (Official Minecraft #db412c Sticks + White Band + Crisp Pixel "TNT")
    this.textures.set('tnt_side', this.createCanvas((ctx) => {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = x % 4 === 0 ? '#a12516' : x % 4 === 1 ? '#eb5540' : '#db412c';
        ctx.fillRect(x, 0, 1, 16);
      }
      ctx.fillStyle = '#8b1b0f';
      ctx.fillRect(0, 4, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(0, 5, 16, 6);
      ctx.fillStyle = '#141414';
      // T
      ctx.fillRect(2, 6, 3, 1);
      ctx.fillRect(3, 7, 1, 3);
      // N
      ctx.fillRect(6, 6, 1, 4);
      ctx.fillRect(7, 7, 1, 1);
      ctx.fillRect(8, 8, 1, 1);
      ctx.fillRect(9, 6, 1, 4);
      // T
      ctx.fillRect(11, 6, 3, 1);
      ctx.fillRect(12, 7, 1, 3);
    }));

    // 33. TNT Top
    this.textures.set('tnt_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#a12516';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#db412c';
      ctx.fillRect(1, 1, 14, 14);
      for (let gy = 2; gy < 14; gy += 3) {
        for (let gx = 2; gx < 14; gx += 3) {
          ctx.fillStyle = '#736e6b';
          ctx.fillRect(gx, gy, 2, 2);
          ctx.fillStyle = '#c4bfbc';
          ctx.fillRect(gx, gy, 1, 1);
        }
      }
      ctx.fillStyle = '#222222';
      ctx.fillRect(7, 7, 2, 2);
    }));

    // 34. TNT Bottom
    this.textures.set('tnt_bottom', this.createCanvas((ctx) => {
      ctx.fillStyle = '#a12516';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#c73320';
      ctx.fillRect(1, 1, 14, 14);
      for (let gy = 2; gy < 14; gy += 3) {
        for (let gx = 2; gx < 14; gx += 3) {
          ctx.fillStyle = '#5c4338';
          ctx.fillRect(gx, gy, 2, 2);
        }
      }
    }));

    // 35. Crafting Table Top (Iconic Minecraft 3x3 oak grid)
    this.textures.set('crafting_table_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#8b572a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#ad733d';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#4f2f15';
      ctx.fillRect(2, 2, 12, 12);
      for (let gy = 0; gy < 3; gy++) {
        for (let gx = 0; gx < 3; gx++) {
          ctx.fillStyle = '#a26a35';
          ctx.fillRect(3 + gx * 4, 3 + gy * 4, 3, 3);
          ctx.fillStyle = '#c48b51';
          ctx.fillRect(3 + gx * 4, 3 + gy * 4, 2, 2);
        }
      }
    }));

    // 36. Crafting Table Front (Saw + Hammer) & Side (Pliers + Saw)
    this.textures.set('crafting_table_front', this.createCanvas((ctx) => {
      this.drawPlanksBase(ctx);
      ctx.fillStyle = '#5a381d';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      // Hanging Saw (left)
      ctx.fillStyle = '#8d99a6';
      ctx.fillRect(3, 5, 2, 8);
      ctx.fillRect(5, 5, 1, 6);
      ctx.fillStyle = '#d3dce3';
      ctx.fillRect(3, 5, 1, 7);
      ctx.fillStyle = '#4e3322';
      ctx.fillRect(3, 3, 3, 2);
      // Hanging Hammer (right)
      ctx.fillStyle = '#6c7680';
      ctx.fillRect(9, 4, 4, 2);
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(10, 6, 2, 6);
    }));

    this.textures.set('crafting_table_side', this.createCanvas((ctx) => {
      this.drawPlanksBase(ctx);
      ctx.fillStyle = '#5a381d';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      // Pliers / Wrench tool silhouette
      ctx.fillStyle = '#6c7680';
      ctx.fillRect(4, 4, 1, 4);
      ctx.fillRect(6, 4, 1, 4);
      ctx.fillRect(5, 7, 1, 5);
      ctx.fillStyle = '#b4c0ca';
      ctx.fillRect(10, 5, 2, 7);
      ctx.fillStyle = '#4e3322';
      ctx.fillRect(10, 3, 2, 2);
    }));

    // 37. Furnace Front, Side, Top (Classic Minecraft Furnace Masonry)
    this.textures.set('furnace_top', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 181);
      ctx.fillStyle = '#4c4c4c';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = '#585858';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#757575';
      ctx.fillRect(5, 5, 6, 6);
    }));

    this.textures.set('furnace_front', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 182);
      ctx.fillStyle = '#424242';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      // Upper chamber arch
      ctx.fillStyle = '#222222';
      ctx.fillRect(3, 3, 10, 3);
      ctx.fillStyle = '#4f4f4f';
      ctx.fillRect(3, 2, 10, 1);
      // Middle lintel bar
      ctx.fillStyle = '#696969';
      ctx.fillRect(2, 7, 12, 2);
      // Lower firebox opening + glowing embers
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(4, 10, 8, 5);
      ctx.fillStyle = '#ff6d00';
      ctx.fillRect(5, 11, 6, 3);
      ctx.fillStyle = '#ffca28';
      ctx.fillRect(6, 12, 4, 2);
      ctx.fillStyle = '#ffff8d';
      ctx.fillRect(7, 12, 2, 1);
    }));

    this.textures.set('furnace_side', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 183);
      // Horizontal masonry seams
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 5, 16, 1);
      ctx.fillRect(0, 10, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(7, 0, 1, 5);
      ctx.fillRect(3, 5, 1, 5);
      ctx.fillRect(11, 5, 1, 5);
      ctx.fillRect(8, 10, 1, 5);
    }));

    // 38. Water (Official Minecraft #3f76e4 water palette)
    this.textures.set('water', this.createCanvas((ctx) => {
      const waterCols = ['#3f76e4', '#3367d2', '#4c84ec', '#2a58bd', '#5b92f3'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const wave = hash2d(Math.floor((x + y * 0.5) / 2), y, 191);
          ctx.fillStyle = waterCols[Math.min(4, Math.floor(wave * 5))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 39. Lava (Official Minecraft molten #cf5b13/#f7a828 magma)
    this.textures.set('lava', this.createCanvas((ctx) => {
      const lavaCols = ['#cf5b13', '#e67317', '#f79c24', '#b8430b', '#9e3208'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const blob = hash2d(Math.floor(x / 2), Math.floor(y / 2), 195);
          ctx.fillStyle = lavaCols[Math.min(4, Math.floor(blob * 5))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(3, 3, 3, 2);
      ctx.fillRect(10, 9, 3, 2);
      ctx.fillStyle = '#fff59d';
      ctx.fillRect(4, 3, 1, 1);
      ctx.fillRect(11, 9, 1, 1);
    }));

    // 40. Snow Block (Official Minecraft #f9fefe crisp snow)
    this.textures.set('snow_block', this.createCanvas((ctx) => {
      const snowCols = ['#f9fefe', '#eff7f9', '#ffffff', '#e3eff4'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(snowCols, x, y, 201);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));

    // 41. Cactus Side & Top (Official Minecraft #578b30 Cactus)
    this.textures.set('cactus_side', this.createCanvas((ctx) => {
      const cactusCols = ['#578b30', '#487626', '#649a3a', '#3c651f'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(cactusCols, x, y, 211);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#2d4e15';
      [0, 4, 8, 12, 15].forEach((cx) => ctx.fillRect(cx, 0, 1, 16));
      ctx.fillStyle = '#d7e8c5';
      const spines = [[1, 3], [5, 6], [9, 2], [13, 8], [1, 11], [6, 13], [10, 12], [14, 14]];
      spines.forEach(([sx, sy]) => ctx.fillRect(sx, sy, 1, 1));
    }));

    this.textures.set('cactus_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#487626';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#365b1b';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#2a4814';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#649a3a';
      ctx.fillRect(6, 6, 4, 4);
    }));

    // 42. Sandstone Side & Top (Official Minecraft #e0d7a3 Sandstone)
    this.textures.set('sandstone_side', this.createCanvas((ctx) => {
      const cols = ['#e0d7a3', '#d7cd97', '#e8e0b2', '#cbbd84'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = y < 3 ? '#eae2b6' : pick(cols, x, y, 221);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#b9aa70';
      ctx.fillRect(0, 3, 16, 1);
      ctx.fillRect(0, 9, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
    }));

    this.textures.set('sandstone_top', this.createCanvas((ctx) => {
      const cols = ['#e0d7a3', '#d8ce98', '#cfbf87', '#e6deb2'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(cols, x, y, 225);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#c2b176';
      ctx.fillRect(1, 1, 14, 1);
      ctx.fillRect(1, 14, 14, 1);
      ctx.fillRect(1, 1, 1, 14);
      ctx.fillRect(14, 1, 1, 14);
    }));

    // 43. Mud (Official Minecraft Mangrove Mud #3c383b palette)
    this.textures.set('mud', this.createCanvas((ctx) => {
      const mudCols = ['#3c383b', '#332f32', '#474347', '#2b272a', '#423d40'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(mudCols, x, y, 231);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#242023';
      ctx.fillRect(3, 5, 2, 2);
      ctx.fillRect(10, 8, 3, 2);
    }));

    // 44. Stone Bricks (Official Minecraft #7a7a7a Stone Bricks)
    this.textures.set('stone_bricks', this.createCanvas((ctx) => {
      this.drawStoneBase(ctx, 241);
      ctx.fillStyle = '#4d4d4d';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 8, 16, 1);
      ctx.fillRect(0, 0, 1, 8);
      ctx.fillRect(8, 0, 1, 8);
      ctx.fillRect(4, 8, 1, 8);
      ctx.fillRect(12, 8, 1, 8);
      ctx.fillStyle = '#979797';
      ctx.fillRect(1, 1, 7, 1);
      ctx.fillRect(9, 1, 7, 1);
      ctx.fillRect(5, 9, 7, 1);
    }));

    // 45. Chiseled Stone Bricks
    this.textures.set('chiseled_stone', this.createCanvas((ctx) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillRect(3, 3, 10, 1);
      ctx.fillRect(3, 12, 10, 1);
      ctx.fillRect(3, 3, 1, 10);
      ctx.fillRect(12, 3, 1, 10);
      ctx.fillStyle = '#9a9a9a';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillRect(2, 2, 1, 12);
      ctx.fillStyle = '#555555';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#a4a4a4';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#3e3e3e';
      ctx.fillRect(7, 7, 2, 2);
    }));

    // 46. Lantern
    this.textures.set('lantern', this.createCanvas((ctx) => {
      ctx.fillStyle = '#2d323a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#48505c';
      ctx.fillRect(1, 1, 14, 2);
      ctx.fillRect(1, 13, 14, 2);
      ctx.fillStyle = '#f59819';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#ffcf48';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#fff8dc';
      ctx.fillRect(6, 5, 4, 6);
      ctx.fillStyle = '#252a32';
      ctx.fillRect(7, 3, 2, 10);
      ctx.fillRect(3, 7, 10, 2);
    }));

    // 47. Quartz Block (Official Minecraft #ece6dd Block of Quartz)
    this.textures.set('quartz_block', this.createCanvas((ctx) => {
      const qCols = ['#ece6dd', '#e7e0d6', '#f4f0e9', '#ded6ca'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(qCols, x, y, 251);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#d1c8b9';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(1, 1, 14, 1);
      ctx.fillRect(1, 1, 1, 14);
    }));

    // 48. Terracotta (Official Minecraft #985d43 Terracotta)
    this.textures.set('terracotta', this.createCanvas((ctx) => {
      const terraCols = ['#985d43', '#8c533b', '#a4674c', '#804a33'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(terraCols, x, y, 261);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#b27458';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillRect(2, 13, 12, 1);
      ctx.fillStyle = '#73402b';
      ctx.fillRect(4, 5, 8, 6);
      ctx.fillStyle = '#ba7d61';
      ctx.fillRect(5, 6, 6, 4);
    }));

    // 49. Oak Pillar
    this.textures.set('oak_pillar_side', this.createCanvas((ctx) => {
      const woodCols = ['#9c7846', '#8d6a3a', '#aa8450', '#7e5d32'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(woodCols, x, Math.floor(y / 2), 271);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#5c411f';
      ctx.fillRect(2, 0, 1, 16);
      ctx.fillRect(7, 0, 2, 16);
      ctx.fillRect(13, 0, 1, 16);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(0, 1, 16, 1);
      ctx.fillRect(0, 14, 16, 1);
    }));

    // 50. Tinted / Stained Glass
    this.textures.set('tinted_glass', this.createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(20, 184, 166, 0.45)';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(7, 2, 2, 2);
      ctx.fillRect(5, 4, 2, 2);
      ctx.fillRect(9, 4, 2, 2);
      ctx.fillRect(3, 6, 2, 4);
      ctx.fillRect(11, 6, 2, 4);
      ctx.fillRect(5, 10, 2, 2);
      ctx.fillRect(9, 10, 2, 2);
      ctx.fillRect(7, 12, 2, 2);
    }));

    // 51. Education Edition Blackboard
    this.textures.set('chalkboard_black', this.createCanvas((ctx) => {
      ctx.fillStyle = '#7c5329';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#181c20';
      ctx.fillRect(1, 2, 14, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(3, 4, 7, 1);
      ctx.fillRect(3, 6, 10, 1);
      ctx.fillRect(3, 8, 5, 1);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(3, 11, 8, 1);
    }));

    // 52. Education Edition Whiteboard
    this.textures.set('whiteboard_white', this.createCanvas((ctx) => {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(1, 2, 14, 12);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(3, 4, 8, 1);
      ctx.fillRect(3, 6, 10, 1);
      ctx.fillRect(3, 8, 6, 1);
      ctx.fillStyle = '#334155';
      ctx.fillRect(3, 11, 7, 1);
    }));

    // 52b. Education Edition Blocks (12 STEM, Geography, Math, Art & Music classroom props)
    this.textures.set('globe_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(2, 12, 12, 3);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(7, 10, 2, 3);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(3, 2, 10, 9);
      ctx.fillRect(4, 1, 8, 11);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(4, 3, 4, 3);
      ctx.fillRect(8, 5, 4, 3);
      ctx.fillRect(5, 7, 3, 2);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(6, 1, 4, 1);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(2, 4, 1, 5);
      ctx.fillRect(13, 4, 1, 5);
    }));

    this.textures.set('microscope_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(3, 13, 10, 2);
      ctx.fillRect(10, 5, 2, 8);
      ctx.fillRect(5, 2, 5, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(5, 1, 3, 1);
      ctx.fillRect(6, 4, 2, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, 9, 7, 1);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(6, 10, 2, 2);
    }));

    this.textures.set('telescope_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(2, 2, 1, 1);
      ctx.fillRect(13, 3, 1, 1);
      ctx.fillRect(10, 1, 1, 1);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(7, 9, 2, 6);
      ctx.fillRect(4, 12, 2, 3);
      ctx.fillRect(10, 12, 2, 3);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(3, 5, 8, 3);
      ctx.fillRect(9, 3, 4, 3);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(12, 3, 2, 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(6, 8, 4, 1);
    }));

    this.textures.set('chemistry_table', this.createCanvas((ctx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 6, 16, 2);
      ctx.fillStyle = '#475569';
      ctx.fillRect(1, 8, 14, 7);
      // Glowing beakers on table top
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(2, 3, 3, 3);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(7, 2, 3, 4);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(12, 3, 2, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(3, 1, 1, 2);
      ctx.fillRect(8, 1, 1, 1);
      ctx.fillRect(12, 2, 2, 1);
    }));

    this.textures.set('periodic_chart_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 16, 16);
      const colors = ['#38bdf8', '#f472b6', '#fbbf24', '#4ade80', '#c084fc', '#fb923c'];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          if (r === 0 && c > 0 && c < 5) continue;
          ctx.fillStyle = colors[(r * 2 + c) % colors.length];
          ctx.fillRect(2 + c * 2, 3 + r * 3, 2, 2);
        }
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(1, 1, 14, 1);
      ctx.fillRect(1, 14, 14, 1);
    }));

    this.textures.set('dna_model_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 16, 16);
      const rungs = ['#f43f5e', '#38bdf8', '#4ade80', '#fde047', '#c084fc'];
      for (let y = 1; y < 15; y += 2) {
        const off = Math.round(Math.sin(y * 0.65) * 4);
        const x1 = 7 + off;
        const x2 = 7 - off;
        ctx.fillStyle = rungs[Math.floor(y / 2) % rungs.length];
        ctx.fillRect(Math.min(x1, x2), y, Math.abs(x2 - x1) + 2, 1);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(x1, y, 2, 2);
        ctx.fillStyle = '#f9a8d4';
        ctx.fillRect(x2, y, 2, 2);
      }
    }));

    this.textures.set('solar_model_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#090b1a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#334155';
      ctx.fillRect(2, 13, 12, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(7, 8, 2, 5);
      // Orbit rings
      ctx.fillStyle = '#475569';
      ctx.fillRect(2, 6, 12, 1);
      // Glowing Sun center
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(6, 4, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(7, 5, 2, 2);
      // Planets
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(3, 5, 2, 2);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(11, 5, 2, 2);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(12, 2, 2, 2);
    }));

    this.textures.set('abacus_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#291506';
      ctx.fillRect(2, 2, 12, 12);
      const beadColors = ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8'];
      for (let row = 0; row < 4; row++) {
        const y = 3 + row * 3;
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(2, y + 1, 12, 1);
        ctx.fillStyle = beadColors[row];
        ctx.fillRect(3 + (row % 2), y, 2, 2);
        ctx.fillRect(6 + (row % 2), y, 2, 2);
        ctx.fillRect(11 - (row % 2), y, 2, 2);
      }
    }));

    this.textures.set('robot_kit_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 16, 16);
      // Antenna
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(7, 1, 2, 3);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(6, 0, 4, 2);
      // Robot head & visor
      ctx.fillStyle = '#64748b';
      ctx.fillRect(3, 4, 10, 8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, 6, 8, 3);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(5, 7, 2, 1);
      ctx.fillRect(9, 7, 2, 1);
      // Chest LED bar
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(4, 13, 8, 2);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(5, 13, 2, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(9, 13, 2, 2);
    }));

    this.textures.set('easel_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(7, 1, 2, 14);
      ctx.fillRect(3, 11, 2, 4);
      ctx.fillRect(11, 11, 2, 4);
      // Painted canvas
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(3, 2, 10, 9);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(4, 3, 8, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(9, 3, 2, 2);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(4, 7, 8, 3);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(5, 6, 2, 2);
    }));

    this.textures.set('compass_table', this.createCanvas((ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(2, 8, 4, 6);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(6, 6, 6, 4);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(7, 3, 2, 10);
      ctx.fillRect(3, 7, 10, 2);
      // Red North needle
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(7, 3, 2, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(7, 7, 2, 2);
    }));

    this.textures.set('music_metronome_block', this.createCanvas((ctx) => {
      ctx.fillStyle = '#3b0764';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(4, 11, 8, 4);
      ctx.fillRect(5, 6, 6, 5);
      ctx.fillRect(6, 2, 4, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(7, 3, 2, 9);
      ctx.fillRect(9, 5, 3, 2);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(2, 3, 2, 3);
      ctx.fillRect(12, 2, 2, 4);
    }));

    // 53. Festival Lantern Red (Lunar New Year / Lantern Festival glowing crimson-gold lantern)
    this.textures.set('festival_lantern_red', this.createCanvas((ctx) => {
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(2, 0, 12, 2);
      ctx.fillRect(2, 14, 12, 2);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(1, 2, 14, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(7, 4, 2, 8);
      ctx.fillRect(4, 7, 8, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(6, 6, 4, 4);
    }));

    // 54. Sakura Blossom Block (Official Minecraft Cherry Leaves #e89cb9/#f3bed3 palette)
    this.textures.set('sakura_blossom_block', this.createCanvas((ctx) => {
      const sakuraCols = ['#f3bed3', '#e89cb9', '#d87fa3', '#fae0ea'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(sakuraCols, x, y, 541);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 3, 2, 1);
      ctx.fillRect(10, 5, 2, 1);
      ctx.fillRect(5, 11, 2, 1);
      ctx.fillStyle = '#be5c84';
      ctx.fillRect(7, 2, 1, 1);
      ctx.fillRect(12, 11, 1, 1);
    }));

    // 55. Jack-o'-Lantern (Official Minecraft #d67e22 Carved Pumpkin)
    this.textures.set('jack_o_lantern_side', this.createCanvas((ctx) => {
      const pCols = ['#d67e22', '#c36c17', '#e59235', '#a9580e'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const rib = x % 4 === 0 ? -1 : 0;
          ctx.fillStyle = rib < 0 ? '#9c4e0a' : pick(pCols, x, y, 551);
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }));
    this.textures.set('jack_o_lantern_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#d67e22';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#9c4e0a';
      ctx.fillRect(0, 4, 16, 1);
      ctx.fillRect(0, 11, 16, 1);
      ctx.fillRect(4, 0, 1, 16);
      ctx.fillRect(11, 0, 1, 16);
      ctx.fillStyle = '#605131';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#42361e';
      ctx.fillRect(7, 7, 2, 2);
    }));
    this.textures.set('jack_o_lantern_front', this.createCanvas((ctx) => {
      const pCols = ['#d67e22', '#c36c17', '#e59235'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = x % 4 === 0 ? '#9c4e0a' : pick(pCols, x, y, 552);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Carved glowing eyes, nose, and jagged grin
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(3, 4, 3, 3);
      ctx.fillRect(10, 4, 3, 3);
      ctx.fillRect(7, 7, 2, 2);
      ctx.fillRect(2, 10, 12, 2);
      ctx.fillRect(4, 12, 2, 1);
      ctx.fillRect(7, 12, 2, 1);
      ctx.fillRect(10, 12, 2, 1);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(4, 5, 1, 1);
      ctx.fillRect(11, 5, 1, 1);
    }));

    // 56. Turkey Feast / Autumn Harvest Crate (Thanksgiving)
    this.textures.set('turkey_feast_block', this.createCanvas((ctx) => {
      const oakCols = ['#b45309', '#92400e', '#d97706', '#78350f'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(oakCols, x, y, 561);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Golden wheat ribbon & crimson maple emblem
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(7, 2, 2, 12);
      ctx.fillRect(2, 7, 12, 2);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(6, 6, 4, 4);
    }));

    // 57. Christmas Gift Block (Winter / Christmas wrapped present)
    this.textures.set('christmas_gift_block_side', this.createCanvas((ctx) => {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(1, 1, 14, 14);
      // Gold vertical & horizontal ribbon
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(6, 0, 4, 16);
      ctx.fillRect(0, 6, 16, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(7, 0, 2, 16);
      ctx.fillRect(0, 7, 16, 2);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(2, 2, 2, 2);
      ctx.fillRect(12, 12, 2, 2);
    }));
    this.textures.set('christmas_gift_block_top', this.createCanvas((ctx) => {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(6, 0, 4, 16);
      ctx.fillRect(0, 6, 16, 4);
      // Center ribbon bow
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(4, 4, 3, 3);
      ctx.fillRect(9, 4, 3, 3);
      ctx.fillRect(4, 9, 3, 3);
      ctx.fillRect(9, 9, 3, 3);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(6, 6, 4, 4);
    }));

    // 58. Festive Holiday Tree Leaves (Snow-dusted spruce with colorful bulbs)
    this.textures.set('festive_tree_leaves', this.createCanvas((ctx) => {
      const pineCols = ['#14532d', '#166534', '#15803d', '#0f3f22'];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = pick(pineCols, x, y, 581);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Snow frost specks
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(1, 1, 3, 1);
      ctx.fillRect(10, 2, 4, 1);
      ctx.fillRect(4, 13, 4, 1);
      // Bright Christmas fairy bulbs
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(3, 4, 2, 2);
      ctx.fillRect(12, 10, 2, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(9, 5, 2, 2);
      ctx.fillRect(2, 11, 2, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(6, 8, 2, 2);
      ctx.fillRect(12, 4, 2, 2);
    }));

    registerClassicBlockTextures(this.textures, (draw) => this.createCanvas(draw));
    registerModBlockTextures(this.textures, (draw) => this.createCanvas(draw));

    this.animatedEntries = [];
    this.animTime = 0;
    this.animAccumulator = 0;
    applyTexturePackStyling(this.currentTexturePack, this.textures, this.animatedEntries);
  }

  public updateAnimation(delta: number) {
    if (delta <= 0) return;

    // Update smooth real-time wind clock & organic gust envelope every frame
    this.windClock = (this.windClock + delta) % 10000;
    sharedWorldEnvUniforms.uWindTime.value = this.windClock;
    const gustSlow = Math.sin(this.windClock * 0.34) * 0.5 + 0.5;
    const gustMed = Math.sin(this.windClock * 0.87 + 1.35) * 0.5 + 0.5;
    const gustPeak = Math.pow(gustSlow * 0.62 + gustMed * 0.38, 1.5);
    const gustStrength = (0.14 + 0.86 * gustPeak) * sharedWorldEnvUniforms.uWeatherWindMult.value;
    sharedWorldEnvUniforms.uWindStrength.value = Math.min(1.6, gustStrength);

    if (this.animatedEntries.length === 0) return;
    this.animTime += delta;
    this.animAccumulator += delta;
    if (this.animAccumulator < 0.1) return;
    this.animAccumulator = 0;
    for (const entry of this.animatedEntries) {
      entry.drawFrame(entry.ctx, this.animTime);
      entry.texture.needsUpdate = true;
    }
  }

  public setTexturePack(packId: string) {
    this.currentTexturePack = packId;
    this.generateAllTextures();
    this.generateMaterials();
    this.textureVersion += 1;
  }

  private generateMaterials() {
    // Dispose old materials cleanly before recreating
    this.materials.forEach((mat) => {
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else {
        mat.dispose();
      }
    });
    this.materials.clear();

    const dirtTex = this.textures.get('dirt')!;
    const grassTopTex = this.textures.get('grass_top')!;
    const grassSideTex = this.textures.get('grass_side')!;
    const stoneTex = this.textures.get('stone')!;
    const cobbleTex = this.textures.get('cobblestone')!;
    const woodSideTex = this.textures.get('wood_side')!;
    const woodTopTex = this.textures.get('wood_top')!;
    const planksTex = this.textures.get('planks')!;
    const leavesTex = this.textures.get('leaves')!;
    const sandTex = this.textures.get('sand')!;
    const coalTex = this.textures.get('coal_ore')!;
    const ironTex = this.textures.get('iron_ore')!;
    const brickTex = this.textures.get('brick')!;
    const glassTex = this.textures.get('glass')!;
    const torchTex = this.textures.get('torch')!;

    const createSolidMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshLambertMaterial({
        map: tex,
        transparent: false,
        depthWrite: true,
        depthTest: true
      });

    // Grass block has multi-material: [px, nx, py, ny, pz, nz]
    const sideMat = createSolidMat(grassSideTex);
    const topMat = createSolidMat(grassTopTex);
    const bottomMat = createSolidMat(dirtTex);
    this.materials.set('grass', [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat]);

    // Wood log: top & bottom are rings, sides are bark
    const logSide = createSolidMat(woodSideTex);
    const logTop = createSolidMat(woodTopTex);
    this.materials.set('wood', [logSide, logSide, logTop, logTop, logSide, logSide]);

    // Uniform blocks
    this.materials.set('dirt', createSolidMat(dirtTex));
    this.materials.set('stone', createSolidMat(stoneTex));
    this.materials.set('cobblestone', createSolidMat(cobbleTex));
    this.materials.set('bedrock', createSolidMat(this.textures.get('bedrock')!));
    this.materials.set('planks', createSolidMat(planksTex));
    this.materials.set('leaves', new THREE.MeshLambertMaterial({
      map: leavesTex,
      transparent: false,
      alphaTest: 0.25,
      depthWrite: true,
      depthTest: true
    }));
    this.materials.set('sand', createSolidMat(sandTex));
    this.materials.set('coal_ore', createSolidMat(coalTex));
    this.materials.set('iron_ore', createSolidMat(ironTex));
    this.materials.set('brick', createSolidMat(brickTex));
    this.materials.set('glass', new THREE.MeshLambertMaterial({
      map: glassTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      depthTest: true
    }));
    this.materials.set('torch', new THREE.MeshBasicMaterial({
      map: torchTex,
      transparent: false,
      alphaTest: 0.2,
      depthWrite: true,
      depthTest: true
    }));

    const glowTex = this.textures.get('glowstone')!;
    this.materials.set('glowstone', new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: false,
      depthWrite: true,
      depthTest: true
    }));

    const haySide = createSolidMat(this.textures.get('hay_block_side')!);
    const hayTop = createSolidMat(this.textures.get('hay_block_top')!);
    this.materials.set('hay_block', [haySide, haySide, hayTop, hayTop, haySide, haySide]);

    // Bookshelf has planks top/bottom and books on 4 sides (authentic Minecraft!)
    const bookshelfSide = createSolidMat(this.textures.get('bookshelf')!);
    const planksMat = createSolidMat(planksTex);
    this.materials.set('bookshelf', [bookshelfSide, bookshelfSide, planksMat, planksMat, bookshelfSide, bookshelfSide]);

    const farmSide = createSolidMat(dirtTex);
    const farmTop = createSolidMat(this.textures.get('farmland_top')!);
    this.materials.set('farmland', [farmSide, farmSide, farmTop, farmSide, farmSide, farmSide]);

    this.materials.set('wheat_crop', new THREE.MeshLambertMaterial({
      map: this.textures.get('wheat_crop')!,
      transparent: false,
      alphaTest: 0.25,
      depthWrite: true,
      depthTest: true
    }));

    // Aether materials
    const aetherGrassTop = createSolidMat(this.textures.get('aether_grass_top')!);
    const aetherGrassSide = createSolidMat(this.textures.get('aether_grass_side')!);
    const aetherDirtMat = createSolidMat(this.textures.get('aether_dirt')!);
    this.materials.set('aether_grass', [aetherGrassSide, aetherGrassSide, aetherGrassTop, aetherDirtMat, aetherGrassSide, aetherGrassSide]);
    this.materials.set('aether_dirt', aetherDirtMat);

    const aetherLogSide = createSolidMat(this.textures.get('aether_wood_side')!);
    const aetherLogTop = createSolidMat(this.textures.get('aether_wood_top')!);
    this.materials.set('aether_wood', [aetherLogSide, aetherLogSide, aetherLogTop, aetherLogTop, aetherLogSide, aetherLogSide]);

    this.materials.set('golden_leaves', new THREE.MeshLambertMaterial({
      map: this.textures.get('golden_leaves')!,
      transparent: false,
      alphaTest: 0.25,
      depthWrite: true,
      depthTest: true
    }));

    this.materials.set('cloud_block', new THREE.MeshLambertMaterial({
      map: this.textures.get('cloud_block')!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    }));

    this.materials.set('emerald_block', new THREE.MeshStandardMaterial({
      map: this.textures.get('emerald_block')!,
      roughness: 0.24,
      metalness: 0.28,
      envMapIntensity: 1.15
    }));
    this.materials.set('diamond_ore', createSolidMat(this.textures.get('diamond_ore')!));
    this.materials.set('diamond_block', new THREE.MeshStandardMaterial({
      map: this.textures.get('diamond_block')!,
      roughness: 0.18,
      metalness: 0.34,
      envMapIntensity: 1.25
    }));
    this.materials.set('redstone_ore', createSolidMat(this.textures.get('redstone_ore')!));
    this.materials.set('redstone_block', createSolidMat(this.textures.get('redstone_block')!));
    this.materials.set('obsidian', new THREE.MeshStandardMaterial({
      map: this.textures.get('obsidian')!,
      roughness: 0.34,
      metalness: 0.15,
      envMapIntensity: 0.9
    }));

    // TNT
    const tntSide = createSolidMat(this.textures.get('tnt_side')!);
    const tntTop = createSolidMat(this.textures.get('tnt_top')!);
    const tntBottom = createSolidMat(this.textures.get('tnt_bottom')!);
    this.materials.set('tnt', [tntSide, tntSide, tntTop, tntBottom, tntSide, tntSide]);

    // Crafting Table: Top 3x3 grid, Front saw+hammer, Sides pliers+saw, Bottom oak planks
    const craftTop = createSolidMat(this.textures.get('crafting_table_top')!);
    const craftFront = createSolidMat(this.textures.get('crafting_table_front')!);
    const craftSide = createSolidMat(this.textures.get('crafting_table_side')!);
    this.materials.set('crafting_table', [craftSide, craftSide, craftTop, planksMat, craftFront, craftSide]);

    // Furnace: Front firebox, Top/Bottom stone rim, Sides masonry
    const furnaceFront = createSolidMat(this.textures.get('furnace_front')!);
    const furnaceSide = createSolidMat(this.textures.get('furnace_side')!);
    const furnaceTop = createSolidMat(this.textures.get('furnace_top')!);
    this.materials.set('furnace', [furnaceSide, furnaceSide, furnaceTop, furnaceTop, furnaceFront, furnaceSide]);

    // Water & Lava (PBR specular water reflects sun & environment sky)
    this.materials.set('water', new THREE.MeshStandardMaterial({
      map: this.textures.get('water')!,
      transparent: true,
      opacity: 0.78,
      roughness: 0.12,
      metalness: 0.08,
      envMapIntensity: 1.45,
      depthWrite: false,
      depthTest: true
    }));

    this.materials.set('lava', new THREE.MeshBasicMaterial({
      map: this.textures.get('lava')!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    }));

    // Biome Materials
    this.materials.set('snow_block', createSolidMat(this.textures.get('snow_block')!));

    const cactusSide = createSolidMat(this.textures.get('cactus_side')!);
    const cactusTop = createSolidMat(this.textures.get('cactus_top')!);
    this.materials.set('cactus', [cactusSide, cactusSide, cactusTop, cactusTop, cactusSide, cactusSide]);

    const sandstoneSide = createSolidMat(this.textures.get('sandstone_side')!);
    const sandstoneTop = createSolidMat(this.textures.get('sandstone_top')!);
    this.materials.set('sandstone', [sandstoneSide, sandstoneSide, sandstoneTop, sandstoneTop, sandstoneSide, sandstoneSide]);

    this.materials.set('mud', createSolidMat(this.textures.get('mud')!));

    // Decorative Crafting Blocks
    this.materials.set('stone_bricks', createSolidMat(this.textures.get('stone_bricks')!));
    this.materials.set('chiseled_stone', createSolidMat(this.textures.get('chiseled_stone')!));
    this.materials.set('lantern', new THREE.MeshBasicMaterial({
      map: this.textures.get('lantern')!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    }));
    this.materials.set('quartz_block', new THREE.MeshStandardMaterial({
      map: this.textures.get('quartz_block')!,
      roughness: 0.42,
      metalness: 0.05,
      envMapIntensity: 0.85
    }));
    this.materials.set('terracotta', createSolidMat(this.textures.get('terracotta')!));
    const pillarSide = createSolidMat(this.textures.get('oak_pillar_side')!);
    this.materials.set('oak_pillar', [pillarSide, pillarSide, logTop, logTop, pillarSide, pillarSide]);
    this.materials.set('tinted_glass', new THREE.MeshLambertMaterial({
      map: this.textures.get('tinted_glass')!,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      depthTest: true
    }));

    // Education Edition Chalkboard (Black), Whiteboard (White) & 12 STEM/Classroom Props
    this.materials.set('chalkboard_black', createSolidMat(this.textures.get('chalkboard_black')!));
    this.materials.set('whiteboard_white', createSolidMat(this.textures.get('whiteboard_white')!));
    this.materials.set('globe_block', createSolidMat(this.textures.get('globe_block')!));
    this.materials.set('microscope_block', createSolidMat(this.textures.get('microscope_block')!));
    this.materials.set('telescope_block', createSolidMat(this.textures.get('telescope_block')!));
    this.materials.set('chemistry_table', createSolidMat(this.textures.get('chemistry_table')!));
    this.materials.set('periodic_chart_block', createSolidMat(this.textures.get('periodic_chart_block')!));
    this.materials.set('dna_model_block', createSolidMat(this.textures.get('dna_model_block')!));
    this.materials.set('solar_model_block', createSolidMat(this.textures.get('solar_model_block')!));
    this.materials.set('abacus_block', createSolidMat(this.textures.get('abacus_block')!));
    this.materials.set('robot_kit_block', createSolidMat(this.textures.get('robot_kit_block')!));
    this.materials.set('easel_block', createSolidMat(this.textures.get('easel_block')!));
    this.materials.set('compass_table', createSolidMat(this.textures.get('compass_table')!));
    this.materials.set('music_metronome_block', createSolidMat(this.textures.get('music_metronome_block')!));

    // Seasonal Holiday Blocks
    this.materials.set('festival_lantern_red', new THREE.MeshBasicMaterial({
      map: this.textures.get('festival_lantern_red')!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    }));
    this.materials.set('sakura_blossom_block', createSolidMat(this.textures.get('sakura_blossom_block')!));

    const jackSide = createSolidMat(this.textures.get('jack_o_lantern_side')!);
    const jackTop = createSolidMat(this.textures.get('jack_o_lantern_top')!);
    const jackFront = new THREE.MeshBasicMaterial({
      map: this.textures.get('jack_o_lantern_front')!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    });
    this.materials.set('jack_o_lantern', [jackSide, jackSide, jackTop, jackTop, jackFront, jackSide]);

    this.materials.set('turkey_feast_block', createSolidMat(this.textures.get('turkey_feast_block')!));

    const giftSide = createSolidMat(this.textures.get('christmas_gift_block_side')!);
    const giftTop = createSolidMat(this.textures.get('christmas_gift_block_top')!);
    this.materials.set('christmas_gift_block', [giftSide, giftSide, giftTop, giftSide, giftSide, giftSide]);

    this.materials.set('festive_tree_leaves', new THREE.MeshBasicMaterial({
      map: this.textures.get('festive_tree_leaves')!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    }));

    registerClassicBlockMaterials(this.textures, this.materials);
    registerModBlockMaterials(this.textures, this.materials);

    // Safety guard: guarantee all non-translucent blocks always render fully opaque with depth writing enabled
    const INTENTIONALLY_TRANSLUCENT = new Set<BlockType>([
      'water',
      'glass',
      'tinted_glass',
      'plasma_glass',
      'nebula_crystal_glass',
      'ice',
      'slime_block',
      'heaven_portal'
    ]);
    this.materials.forEach((entry, blockType) => {
      if (INTENTIONALLY_TRANSLUCENT.has(blockType)) return;
      const list = Array.isArray(entry) ? entry : [entry];
      list.forEach((mat) => {
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
        mat.depthTest = true;
        mat.side = THREE.FrontSide;
      });
    });

    this.attachWorldMaterialShaders();
  }

  private attachWorldMaterialShaders() {
    const enhanceMat = (mat: THREE.Material, windMode: 'none' | 'leaves' | 'plant') => {
      const supportsBakedGlow =
        mat instanceof THREE.MeshLambertMaterial || mat instanceof THREE.MeshStandardMaterial;
      if (!supportsBakedGlow && windMode === 'none') return;
      if (mat.userData.__worldShaderAttached) return;
      mat.userData.__worldShaderAttached = true;

      const cacheTag = `${supportsBakedGlow ? 'lit' : 'basic'}_${windMode}_v2`;
      mat.customProgramCacheKey = () => cacheTag;

      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uWindTime = sharedWorldEnvUniforms.uWindTime;
        shader.uniforms.uWindStrength = sharedWorldEnvUniforms.uWindStrength;
        shader.uniforms.uWindDir = sharedWorldEnvUniforms.uWindDir;
        shader.uniforms.uNightFactor = sharedWorldEnvUniforms.uNightFactor;

        if (windMode !== 'none') {
          shader.vertexShader =
            `uniform float uWindTime;\nuniform float uWindStrength;\nuniform vec2 uWindDir;\n` +
            shader.vertexShader;

          const windChunk =
            windMode === 'leaves'
              ? `
                #include <begin_vertex>
                vec4 _instPosW = vec4(0.0, 0.0, 0.0, 1.0);
                #ifdef USE_INSTANCING
                  _instPosW = instanceMatrix * _instPosW;
                #endif
                vec3 _wPt = (modelMatrix * _instPosW).xyz + transformed;
                float _gustSweep = sin(dot(_wPt.xz, uWindDir) * 0.14 - uWindTime * 1.55) * 0.5 + 0.5;
                float _localGust = mix(0.22, 1.0, _gustSweep) * uWindStrength;
                float _wWaveA = sin(uWindTime * 2.15 + _wPt.x * 0.72 + _wPt.z * 0.58 + _wPt.y * 0.35);
                float _wWaveB = cos(uWindTime * 4.5 + _wPt.x * 1.65 - _wPt.z * 1.35);
                float _leafAmp = 0.056 * _localGust;
                transformed.x += (uWindDir.x * _wWaveA + _wWaveB * 0.28) * _leafAmp;
                transformed.z += (uWindDir.y * _wWaveA - _wWaveB * 0.28) * _leafAmp;
                transformed.y += sin(uWindTime * 2.9 + _wPt.x * 1.1 + _wPt.z * 0.9) * 0.022 * _localGust;
              `
              : `
                #include <begin_vertex>
                vec4 _instPosW = vec4(0.0, 0.0, 0.0, 1.0);
                #ifdef USE_INSTANCING
                  _instPosW = instanceMatrix * _instPosW;
                #endif
                vec3 _wPt = (modelMatrix * _instPosW).xyz + transformed;
                float _gustSweep = sin(dot(_wPt.xz, uWindDir) * 0.16 - uWindTime * 1.65) * 0.5 + 0.5;
                float _localGust = mix(0.25, 1.0, _gustSweep) * uWindStrength;
                float _rootAnchor = clamp(position.y + 0.5, 0.0, 1.0);
                float _wWaveA = sin(uWindTime * 2.4 + _wPt.x * 0.85 + _wPt.z * 0.75);
                float _wWaveB = cos(uWindTime * 4.9 + _wPt.x * 1.9 - _wPt.z * 1.5);
                float _plantAmp = _rootAnchor * _rootAnchor * 0.15 * _localGust;
                transformed.x += (uWindDir.x * (_wWaveA + 0.3) + _wWaveB * 0.32) * _plantAmp;
                transformed.z += (uWindDir.y * (_wWaveA + 0.3) - _wWaveB * 0.32) * _plantAmp;
              `;

          shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', windChunk);
        }

        if (supportsBakedGlow) {
          shader.fragmentShader = `uniform float uNightFactor;\n` + shader.fragmentShader;
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `
              #include <emissivemap_fragment>
              #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
                vec3 _bakedLampGlow = max(vColor.rgb - vec3(1.03), vec3(0.0));
                totalEmissiveRadiance += diffuseColor.rgb * _bakedLampGlow * mix(0.55, 1.45, uNightFactor);
              #endif
            `
          );
        }
      };
      mat.needsUpdate = true;
    };

    this.materials.forEach((matEntry, blockType) => {
      const windMode: 'none' | 'leaves' | 'plant' = FOLIAGE_LEAF_BLOCKS.has(blockType)
        ? 'leaves'
        : FOLIAGE_PLANT_BLOCKS.has(blockType)
        ? 'plant'
        : 'none';

      if (Array.isArray(matEntry)) {
        matEntry.forEach((m) => enhanceMat(m, windMode));
      } else {
        enhanceMat(matEntry, windMode);
      }
    });
  }

  public getMaterial(type: BlockType): THREE.Material | THREE.Material[] {
    return this.materials.get(type) || this.materials.get('dirt')!;
  }

  public getTexture(name: string): THREE.CanvasTexture | undefined {
    return this.textures.get(name);
  }

  public markAllTexturesNeedUpdate() {
    this.textures.forEach((tex) => {
      tex.needsUpdate = true;
    });
    this.materials.forEach((mat) => {
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          m.needsUpdate = true;
        });
      } else {
        mat.needsUpdate = true;
      }
    });
  }
}

export const textureManager = new TextureManager();
