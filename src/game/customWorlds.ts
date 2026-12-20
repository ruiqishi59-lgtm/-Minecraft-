import { BlockType, InventoryItem } from '../types';
import { ITEM_DEFINITIONS } from './crafting';
import { isModEnabled } from './mods';

export interface CustomWorldSpawnInfo {
  x: number;
  y: number;
  z: number;
  timeOfDay?: number;
}

export function getCustomWorldSpawn(customWorldId?: string | null): CustomWorldSpawnInfo | null {
  switch (customWorldId) {
    case 'world_skyblock':
      return { x: 2.5, y: 19.2, z: 2.5, timeOfDay: 0.25 };
    case 'world_medieval_citadel':
      return { x: 0.5, y: 9.2, z: 16.5, timeOfDay: 0.25 };
    case 'world_modern_mansion':
      return { x: -2.5, y: 9.2, z: 20.5, timeOfDay: 0.28 };
    case 'world_aether_temple':
      return { x: 0.5, y: 17.2, z: 12.5, timeOfDay: 0.22 };
    case 'world_sakura_edo_castle':
      return { x: 0.5, y: 9.2, z: 24.5, timeOfDay: 0.24 };
    case 'world_cyber_neon_city':
      return { x: 0.5, y: 9.2, z: 11.5, timeOfDay: 0.78 };
    default:
      return null;
  }
}

function makeSlot(id: string, count: number): InventoryItem | null {
  const def = ITEM_DEFINITIONS[id];
  if (!def) return null;
  return { ...def, count };
}

function hash2d(x: number, z: number, seed: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233 + (seed % 1000) * 19.123) * 43758.5453;
  return s - Math.floor(s);
}

export interface CustomWorldChunkContext {
  customWorldId: string;
  cx: number;
  cz: number;
  chunkSize: number;
  seaLevel: number;
  seed: number;
  setBlockInChunk: (x: number, y: number, z: number, block: BlockType) => void;
  setChestLoot: (x: number, y: number, z: number, slots: (InventoryItem | null)[]) => void;
  registerShrine: (x: number, y: number, z: number) => void;
}

export function generateCustomMarketplaceChunk(ctx: CustomWorldChunkContext): boolean {
  const { customWorldId, cx, cz, chunkSize, seed, setBlockInChunk, setChestLoot, registerShrine } = ctx;
  const startX = cx * chunkSize;
  const startZ = cz * chunkSize;
  const endX = startX + chunkSize;
  const endZ = startZ + chunkSize;

  const inChunk = (x: number, z: number) => x >= startX && x < endX && z >= startZ && z < endZ;
  const put = (x: number, y: number, z: number, block: BlockType) => {
    if (inChunk(x, z) && y >= 0 && y < 44) {
      setBlockInChunk(x, y, z, block);
    }
  };
  const putTree = (
    tx: number,
    ty: number,
    tz: number,
    woodBlock: BlockType,
    leafBlock: BlockType,
    height: number = 4
  ) => {
    for (let dy = 0; dy < height; dy++) {
      put(tx, ty + dy, tz, woodBlock);
    }
    for (let lx = tx - 2; lx <= tx + 2; lx++) {
      for (let lz = tz - 2; lz <= tz + 2; lz++) {
        for (let ly = ty + height - 2; ly <= ty + height; ly++) {
          const dist = Math.abs(lx - tx) + Math.abs(lz - tz);
          if (ly === ty + height && dist > 2) continue;
          if (dist >= 4) continue;
          if (lx === tx && lz === tz && ly < ty + height) continue;
          put(lx, ly, lz, leafBlock);
        }
      }
    }
  };

  // =========================================================================
  // 1. SKYBLOCK PRO: Floating starter island + sand island + nether island
  // =========================================================================
  if (customWorldId === 'world_skyblock') {
    // Starter L-shaped Grass Island: x in 0..5, z in 0..5 (cutout 3..5, 3..5 optional or full rich 6x6)
    for (let x = 0; x <= 5; x++) {
      for (let z = 0; z <= 5; z++) {
        if (x >= 4 && z <= 1) continue; // classic stepped island silhouette
        put(x, 16, z, x === 2 && z === 2 ? 'bedrock' : 'dirt');
        put(x, 17, z, 'dirt');
        put(x, 18, z, 'grass');
      }
    }
    // Starter Oak Tree at (4, 19, 4)
    putTree(4, 19, 4, 'wood', 'leaves', 4);
    // Starter Chest at (1, 19, 1)
    if (inChunk(1, 1)) {
      put(1, 19, 1, 'chest');
      const chestSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      chestSlots[0] = makeSlot('lava_bucket', 1);
      chestSlots[1] = makeSlot('ice', 2);
      chestSlots[2] = makeSlot('oak_sapling', 2);
      chestSlots[3] = makeSlot('wheat_seeds', 4);
      chestSlots[4] = makeSlot('melon_seeds', 2);
      chestSlots[5] = makeSlot('bone', 4);
      chestSlots[6] = makeSlot('bread', 3);
      chestSlots[7] = makeSlot('torch', 4);
      setChestLoot(1, 19, 1, chestSlots);
    }

    // Desert Sand Island at x: 18..22, z: 2..6
    for (let x = 18; x <= 22; x++) {
      for (let z = 2; z <= 6; z++) {
        put(x, 16, z, 'sandstone');
        put(x, 17, z, 'sand');
        put(x, 18, z, 'sand');
      }
    }
    put(21, 19, 4, 'cactus');
    put(21, 20, 4, 'cactus');
    if (inChunk(19, 4)) {
      put(19, 19, 4, 'chest');
      const sandSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      sandSlots[0] = makeSlot('pumpkin_seeds', 2);
      sandSlots[1] = makeSlot('sugar_cane', 4);
      sandSlots[2] = makeSlot('iron_ingot', 6);
      sandSlots[3] = makeSlot('melon_slice', 4);
      sandSlots[4] = makeSlot('obsidian', 4);
      setChestLoot(19, 19, 4, sandSlots);
    }

    // Mini Nether & Glowstone Island at x: -18..-14, z: 14..18
    for (let x = -18; x <= -14; x++) {
      for (let z = 14; z <= 18; z++) {
        put(x, 17, z, 'nether_brick');
        put(x, 18, z, 'netherrack');
        put(x, 19, z, (x + z) % 2 === 0 ? 'netherrack' : 'soul_sand');
      }
    }
    put(-15, 19, 17, 'lava');
    put(-15, 20, 15, 'glowstone');
    put(-15, 21, 15, 'glowstone');
    if (inChunk(-17, 15)) {
      put(-17, 20, 15, 'chest');
      const netherSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      netherSlots[0] = makeSlot('obsidian', 10);
      netherSlots[1] = makeSlot('diamond', 3);
      netherSlots[2] = makeSlot('golden_apple', 2);
      netherSlots[3] = makeSlot('gold_ingot', 6);
      netherSlots[4] = makeSlot('blaze_rod', 2);
      setChestLoot(-17, 20, 15, netherSlots);
    }

    // Floating Sakura Sky Island at x: -15..-10, z: -15..-10
    for (let x = -15; x <= -10; x++) {
      for (let z = -15; z <= -10; z++) {
        put(x, 20, z, 'stone');
        put(x, 21, z, 'dirt');
        put(x, 22, z, x === -12 && z === -12 ? 'sea_lantern' : 'grass');
      }
    }
    putTree(-13, 23, -13, 'wood', 'sakura_blossom_block', 4);
    if (cx === -1 && cz === -1) {
      registerShrine(-12.5, 22, -12.5);
    }
    return true;
  }

  // =========================================================================
  // 2. MEDIEVAL CITADEL: Moat, drawbridge, 4 corner towers, royal throne keep
  // =========================================================================
  if (customWorldId === 'world_medieval_citadel') {
    for (let x = startX; x < endX; x++) {
      for (let z = startZ; z < endZ; z++) {
        const cheb = Math.max(Math.abs(x), Math.abs(z));
        const outsideHill =
          cheb > 34
            ? Math.round(Math.sin(x * 0.08) * 2 + Math.cos(z * 0.08) * 2 + Math.min(6, (cheb - 34) * 0.2))
            : 0;
        const groundY = Math.max(4, Math.min(18, 8 + outsideHill));

        for (let y = 0; y <= groundY; y++) {
          let blk: BlockType = 'stone';
          if (y === 0) blk = 'bedrock';
          else if (y === groundY) blk = cheb <= 23 ? 'cobblestone' : 'grass';
          else if (y >= groundY - 2) blk = 'dirt';
          put(x, y, z, blk);
        }

        // Water Moat Ring (cheb in 24..27), bridged on south gate (+Z, x in -2..2)
        if (cheb >= 24 && cheb <= 27) {
          if (z >= 24 && Math.abs(x) <= 2) {
            put(x, 8, z, 'planks');
            put(x, 7, z, 'oak_pillar');
            if (Math.abs(x) === 2 && (z === 24 || z === 27)) {
              put(x, 9, z, 'fence_oak');
              put(x, 10, z, 'lantern');
            }
          } else {
            put(x, 8, z, 'water');
            put(x, 7, z, 'water');
            put(x, 6, z, 'gravel');
          }
        }
      }
    }

    // Outer Stone Brick Curtain Walls (cheb in 20..22, leave south gatehouse x in -2..2 open y=9..12)
    for (let x = -22; x <= 22; x++) {
      for (let z = -22; z <= 22; z++) {
        const cheb = Math.max(Math.abs(x), Math.abs(z));
        if (cheb < 20 || cheb > 22) continue;
        if (!inChunk(x, z)) continue;

        const isSouthGate = z >= 20 && Math.abs(x) <= 2;
        for (let y = 9; y <= 15; y++) {
          if (isSouthGate && y <= 12) continue;
          const b: BlockType = hash2d(x + y, z, seed) > 0.84 ? 'mossy_stone_bricks' : 'stone_bricks';
          put(x, y, z, b);
        }
        // Battlements
        if ((x + z) % 2 === 0 || cheb === 20) {
          put(x, 16, z, 'stone_bricks');
        }
        if (isSouthGate) {
          put(x, 13, z, 'iron_bars');
        }
      }
    }

    // 4 Corner Bastion Towers
    for (const sx of [-20, 20]) {
      for (const sz of [-20, 20]) {
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            const tx = sx + dx;
            const tz = sz + dz;
            if (!inChunk(tx, tz)) continue;
            const edge = Math.max(Math.abs(dx), Math.abs(dz)) === 2;
            for (let y = 9; y <= 20; y++) {
              if (edge) {
                put(tx, y, tz, y % 4 === 0 ? 'chiseled_stone' : 'stone_bricks');
              } else if (y === 14 || y === 20) {
                put(tx, y, tz, 'planks');
              }
            }
            // Conical roof
            if (Math.max(Math.abs(dx), Math.abs(dz)) <= 2) put(tx, 21, tz, 'dark_oak_planks');
            if (Math.max(Math.abs(dx), Math.abs(dz)) <= 1) put(tx, 22, tz, 'wool_red');
            if (dx === 0 && dz === 0) {
              put(tx, 23, tz, 'gold_block');
              put(tx, 24, tz, 'lantern');
            }
          }
        }
      }
    }

    // Royal Boulevard & Courtyard Stalls
    for (let z = 3; z <= 22; z++) {
      for (let x = -2; x <= 2; x++) {
        put(x, 8, z, x === 0 ? 'smooth_stone' : 'stone_bricks');
      }
      if (z % 5 === 0) {
        put(-3, 9, z, 'oak_pillar');
        put(-3, 10, z, 'lantern');
        put(3, 9, z, 'oak_pillar');
        put(3, 10, z, 'lantern');
      }
    }
    // Courtyard Merchant Stalls
    for (const stallX of [-11, 8]) {
      for (let dx = 0; dx <= 3; dx++) {
        for (let dz = 10; dz <= 13; dz++) {
          const sx = stallX + dx;
          if (!inChunk(sx, dz)) continue;
          if ((dx === 0 || dx === 3) && (dz === 10 || dz === 13)) {
            put(sx, 9, dz, 'fence_oak');
            put(sx, 10, dz, 'fence_oak');
          }
          put(sx, 11, dz, dx % 2 === 0 ? 'wool_red' : 'wool_yellow');
        }
      }
      put(stallX + 1, 9, 11, 'crafting_table');
      put(stallX + 2, 9, 11, 'furnace');
      if (inChunk(stallX + 1, 12)) {
        put(stallX + 1, 9, 12, 'chest');
        const marketSlots: (InventoryItem | null)[] = new Array(27).fill(null);
        marketSlots[0] = makeSlot('bread', 8);
        marketSlots[1] = makeSlot('emerald', 5);
        marketSlots[2] = makeSlot('iron_ingot', 6);
        marketSlots[3] = makeSlot('apple', 6);
        setChestLoot(stallX + 1, 9, 12, marketSlots);
      }
    }

    // Grand Inner Keep & Throne Hall (x: -7..7, z: -13..2)
    for (let x = -7; x <= 7; x++) {
      for (let z = -13; z <= 2; z++) {
        if (!inChunk(x, z)) continue;
        const onWall = Math.abs(x) === 7 || z === -13 || z === 2;
        const isKeepDoor = z === 2 && Math.abs(x) <= 1;
        put(x, 8, z, Math.abs(x) <= 1 ? 'wool_red' : (x + z) % 2 === 0 ? 'quartz_block' : 'smooth_stone');

        for (let y = 9; y <= 18; y++) {
          if (onWall) {
            if (isKeepDoor && y <= 12) continue;
            if (y === 12 && Math.abs(x) !== 7 && (x + z) % 3 === 0) {
              put(x, y, z, 'glass');
            } else {
              put(x, y, z, Math.abs(x) === 7 && (z === -13 || z === 2) ? 'chiseled_stone' : 'stone_bricks');
            }
          }
        }
        put(x, 19, z, Math.abs(x) === 7 || z === -13 || z === 2 ? 'wool_red' : 'dark_oak_planks');
      }
    }
    // Royal Throne Dais & Treasury Chests inside Keep
    put(0, 9, -10, 'quartz_block');
    put(0, 10, -10, 'gold_block');
    put(-1, 9, -10, 'gold_block');
    put(1, 9, -10, 'gold_block');
    put(-3, 9, -8, 'enchanting_table');
    put(3, 9, -8, 'anvil');
    for (const bx of [-5, -4, 4, 5]) {
      put(bx, 9, -11, 'bookshelf');
      put(bx, 10, -11, 'bookshelf');
    }
    put(-5, 11, -5, 'glowstone');
    put(5, 11, -5, 'glowstone');
    if (inChunk(-2, -10)) {
      put(-2, 9, -10, 'chest');
      const royalSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      royalSlots[0] = makeSlot('diamond', 4);
      royalSlots[1] = makeSlot('emerald', 8);
      royalSlots[2] = makeSlot('iron_sword', 1);
      royalSlots[3] = makeSlot('iron_chestplate', 1);
      royalSlots[4] = makeSlot('golden_apple', 3);
      setChestLoot(-2, 9, -10, royalSlots);
    }

    // Surrounding Forest Trees outside moat
    if (Math.max(Math.abs(cx), Math.abs(cz)) >= 2) {
      const tx = startX + 8;
      const tz = startZ + 8;
      if (Math.max(Math.abs(tx), Math.abs(tz)) > 30 && hash2d(cx, cz, seed + 12) > 0.35) {
        putTree(tx, 9, tz, 'wood', 'leaves', 4);
      }
    }
    return true;
  }

  // =========================================================================
  // 3. MODERN MANSION: Oceanfront lawn, 2-story glass villa, infinity pool
  // =========================================================================
  if (customWorldId === 'world_modern_mansion') {
    for (let x = startX; x < endX; x++) {
      for (let z = startZ; z < endZ; z++) {
        if (x < -19) {
          const floorY = Math.max(2, 6 + Math.floor(Math.sin(z * 0.12) * 1.2));
          for (let y = 0; y <= floorY; y++) {
            put(x, y, z, y === 0 ? 'bedrock' : y >= floorY - 1 ? 'sand' : 'stone');
          }
          for (let wy = floorY + 1; wy <= 7; wy++) {
            put(x, wy, z, 'water');
          }
        } else if (x <= -15) {
          const beachY = x <= -17 ? 7 : 8;
          for (let y = 0; y <= beachY; y++) {
            put(x, y, z, y === 0 ? 'bedrock' : y >= beachY - 1 ? 'sand' : 'stone');
          }
        } else {
          for (let y = 0; y <= 8; y++) {
            put(x, y, z, y === 0 ? 'bedrock' : y === 8 ? 'grass' : y >= 6 ? 'dirt' : 'stone');
          }
        }
      }
    }

    // Modern Villa Footprint (x: -8..14, z: -10..10)
    for (let x = -8; x <= 14; x++) {
      for (let z = -10; z <= 10; z++) {
        if (!inChunk(x, z)) continue;
        // Polished foundation & wood terrace
        put(x, 8, z, x <= -4 ? 'dark_oak_planks' : 'quartz_block');

        const onShell = x === -8 || x === 14 || z === -10 || z === 10;
        for (let y = 9; y <= 17; y++) {
          if (y === 13) {
            // Second floor slab + cantilevered overhang
            put(x, y, z, 'quartz_block');
            continue;
          }
          if (y === 17) {
            // Rooftop terrace slab
            put(x, y, z, x === 0 || z === 0 ? 'sea_lantern' : 'quartz_block');
            continue;
          }
          if (onShell) {
            // Entrance doorway on +Z
            if (z === 10 && x >= -3 && x <= -1 && y <= 11) continue;
            // Corner pillars & glass curtain walls
            const isPillar =
              (x === -8 || x === 14) && (z === -10 || z === 10 || z === 0);
            if (isPillar || y === 9) {
              put(x, y, z, 'quartz_block');
            } else {
              put(x, y, z, 'tinted_glass');
            }
          }
        }
        // Rooftop parapet
        if (onShell) {
          put(x, 18, z, 'tinted_glass');
        }
      }
    }
    // Interior Modern Furnishing & Lighting
    put(-6, 9, -8, 'jukebox');
    put(-5, 9, -8, 'note_block');
    put(10, 9, -8, 'bookshelf');
    put(11, 9, -8, 'bookshelf');
    put(10, 10, -8, 'bookshelf');
    put(11, 10, -8, 'bookshelf');
    put(10, 14, -6, 'bed_white');
    put(10, 14, -5, 'bed_white_foot');
    put(-4, 9, 0, 'crafting_table');
    put(-3, 9, 0, 'ender_chest');
    put(4, 18, 0, 'diamond_block');
    put(4, 19, 0, 'beacon');
    putTree(10, 18, 6, 'birch_wood', 'sakura_blossom_block', 3);

    // Infinity Swimming Pool & Sun Deck (x: -13..2, z: 12..18)
    for (let x = -13; x <= 2; x++) {
      for (let z = 12; z <= 18; z++) {
        if (!inChunk(x, z)) continue;
        const inPool = x >= -11 && x <= -3 && z >= 13 && z <= 17;
        if (inPool) {
          put(x, 6, z, (x + z) % 3 === 0 ? 'sea_lantern' : 'quartz_block');
          put(x, 7, z, 'water');
          put(x, 8, z, 'water');
        } else {
          put(x, 8, z, 'smooth_stone');
        }
      }
    }
    // Beachfront Palm/Sakura accent
    putTree(-12, 9, -6, 'birch_wood', 'sakura_blossom_block', 4);
    if (cx === -1 && cz === -1) {
      registerShrine(-12.5, 9, -6.5);
    }
    return true;
  }

  // =========================================================================
  // 4. AETHER TEMPLE: Floating marble & gold sky temple + cloud causeways
  // =========================================================================
  if (customWorldId === 'world_aether_temple') {
    for (let x = startX; x < endX; x++) {
      for (let z = startZ; z < endZ; z++) {
        const dist = Math.sqrt(x * x + z * z);
        const onMain = Math.abs(x) <= 15 && Math.abs(z) <= 15;
        const wingIsland =
          (Math.abs(x - 24) <= 5 && Math.abs(z) <= 5) ||
          (Math.abs(x + 24) <= 5 && Math.abs(z) <= 5) ||
          (Math.abs(z + 26) <= 5 && Math.abs(x) <= 5);

        if (onMain || wingIsland) {
          const baseY = onMain ? 16 : 18;
          const depth = onMain ? 5 : 4;
          for (let dy = 0; dy <= depth; dy++) {
            let blk: BlockType = 'aether_dirt';
            if (dy === 0) blk = onMain && Math.abs(x) <= 10 && Math.abs(z) <= 10 ? 'quartz_block' : 'aether_grass';
            else if (dy === depth && hash2d(x, z, seed + 17) > 0.72) blk = 'glowstone';
            else if (dy >= 2 && hash2d(x, z, seed + 29) > 0.9) blk = 'emerald_block';
            put(x, baseY - dy, z, blk);
          }
        } else if (
          // Cloud causeway bridges linking main temple to wing sky islands
          (Math.abs(z) <= 1 && Math.abs(x) > 15 && Math.abs(x) < 19) ||
          (Math.abs(x) <= 1 && z < -15 && z > -21) ||
          (dist > 22 && hash2d(x * 0.25, z * 0.25, seed + 88) > 0.84)
        ) {
          put(x, 16, z, 'cloud_block');
        }
      }
    }

    // Colonnade Marble & Gold Sanctuary (-10..10, z: -12..8)
    for (let x = -10; x <= 10; x++) {
      for (let z = -12; z <= 8; z++) {
        if (!inChunk(x, z)) continue;
        const isEdge = Math.abs(x) === 9 || z === -11 || z === 7;
        const isCornerCol =
          (Math.abs(x) === 9 && (z === -11 || z === -5 || z === 1 || z === 7)) ||
          (z === -11 && Math.abs(x) % 4 === 1);
        if (isCornerCol) {
          for (let y = 17; y <= 24; y++) {
            put(x, y, z, y === 17 || y === 24 ? 'gold_block' : 'quartz_block');
          }
        }
        // Grand Roof Pediment (y=25..27)
        if (Math.abs(x) <= 10 && z >= -12 && z <= 8) {
          put(x, 25, z, isEdge ? 'gold_block' : 'quartz_block');
          if (Math.abs(x) <= 6 && z >= -9 && z <= 5) {
            put(x, 26, z, Math.abs(x) === 0 ? 'sea_lantern' : 'quartz_block');
          }
          if (Math.abs(x) <= 2 && z >= -6 && z <= 2) {
            put(x, 27, z, 'gold_block');
          }
        }
      }
    }
    // Celestial Altar & Portal Heart at (x: -2..2, z: -8)
    for (let px = -2; px <= 2; px++) {
      put(px, 17, -8, 'gold_block');
      if (px === -1 || px === 0 || px === 1) {
        put(px, 18, -8, 'heaven_portal_frame_eye');
      }
    }
    put(-2, 18, -8, 'emerald_block');
    put(2, 18, -8, 'emerald_block');
    put(0, 19, -8, 'glowstone');
    put(0, 20, -8, 'beacon');
    if (inChunk(-3, -6)) {
      put(-3, 17, -6, 'chest');
      const aetherSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      aetherSlots[0] = makeSlot('diamond_sword', 1);
      aetherSlots[1] = makeSlot('golden_apple', 4);
      aetherSlots[2] = makeSlot('emerald', 10);
      aetherSlots[3] = makeSlot('cloud_block', 32);
      setChestLoot(-3, 17, -6, aetherSlots);
    }

    // Golden Trees on wing sky islands
    putTree(24, 19, 0, 'aether_wood', 'golden_leaves', 5);
    putTree(-24, 19, 0, 'aether_wood', 'golden_leaves', 5);
    putTree(0, 19, -26, 'aether_wood', 'golden_leaves', 5);
    return true;
  }

  // =========================================================================
  // 5. SAKURA EDO CASTLE (NEW): Tiered Shogun Keep + Moat + Blossom Grove
  // =========================================================================
  if (customWorldId === 'world_sakura_edo_castle') {
    for (let x = startX; x < endX; x++) {
      for (let z = startZ; z < endZ; z++) {
        const cheb = Math.max(Math.abs(x), Math.abs(z));
        const hill =
          cheb > 28
            ? Math.round(Math.sin(x * 0.06) * 2 + Math.cos(z * 0.06) * 2 + Math.min(5, (cheb - 28) * 0.18))
            : 0;
        const groundY = Math.max(5, Math.min(16, 8 + hill));
        for (let y = 0; y <= groundY; y++) {
          put(x, y, z, y === 0 ? 'bedrock' : y === groundY ? 'grass' : y >= groundY - 2 ? 'dirt' : 'stone');
        }

        // Koi Moat (cheb in 16..19), Vermilion Drum Bridge at +Z (x in -2..2)
        if (cheb >= 16 && cheb <= 19) {
          if (z >= 16 && Math.abs(x) <= 2) {
            put(x, 9, z, 'planks');
            if (Math.abs(x) === 2) {
              put(x, 10, z, 'wool_red');
              if (z === 16 || z === 19) put(x, 11, z, 'festival_lantern_red');
            }
          } else {
            put(x, 8, z, 'water');
            put(x, 7, z, 'water');
            put(x, 6, z, 'mossy_cobblestone');
          }
        }
      }
    }

    // Approach Stone Walk & Vermilion Torii Entrance (z: 12..25)
    for (let z = 11; z <= 25; z++) {
      for (let x = -1; x <= 1; x++) {
        put(x, 8, z, 'smooth_stone');
      }
    }
    for (const dy of [9, 10, 11, 12, 13]) {
      put(-2, dy, 21, 'wool_red');
      put(2, dy, 21, 'wool_red');
    }
    for (let tx = -3; tx <= 3; tx++) {
      put(tx, 14, 21, 'wool_red');
      put(tx, 13, 21, Math.abs(tx) <= 2 ? 'dark_oak_planks' : 'air');
    }
    put(-3, 14, 21, 'gold_block');
    put(3, 14, 21, 'gold_block');

    // Tier 1 Battered Stone Ishigaki Base (x: -11..11, z: -11..11, y: 9..12)
    for (let x = -11; x <= 11; x++) {
      for (let z = -11; z <= 11; z++) {
        if (!inChunk(x, z)) continue;
        const isDoor = z >= 10 && Math.abs(x) <= 1;
        for (let y = 9; y <= 12; y++) {
          const inset = Math.floor((y - 9) * 0.5);
          if (Math.abs(x) <= 11 - inset && Math.abs(z) <= 11 - inset) {
            if (isDoor && y <= 11) continue;
            put(x, y, z, y === 12 ? 'smooth_stone' : 'stone_bricks');
          }
        }
      }
    }
    // Tier 2 White Plaster Keep + Sweeping Dark-Oak & Red Eaves (x: -7..7, z: -7..7, y: 13..19)
    for (let x = -9; x <= 9; x++) {
      for (let z = -9; z <= 9; z++) {
        if (!inChunk(x, z)) continue;
        const onRoofEave = Math.max(Math.abs(x), Math.abs(z)) >= 8;
        if (onRoofEave) {
          put(x, 14, z, Math.max(Math.abs(x), Math.abs(z)) === 9 ? 'dark_oak_planks' : 'wool_red');
          continue;
        }
        const onWall = Math.abs(x) === 7 || Math.abs(z) === 7;
        for (let y = 13; y <= 18; y++) {
          if (onWall) {
            if (z === 7 && Math.abs(x) <= 1 && y <= 15) continue;
            put(x, y, z, (x === 0 || z === 0) && y === 15 ? 'festival_lantern_red' : 'quartz_block');
          }
        }
        put(x, 19, z, Math.max(Math.abs(x), Math.abs(z)) >= 6 ? 'wool_red' : 'dark_oak_planks');
      }
    }
    // Tier 3 Shogun Watchtower Pavilion (x: -5..5, z: -5..5, y: 20..27)
    for (let x = -5; x <= 5; x++) {
      for (let z = -5; z <= 5; z++) {
        if (!inChunk(x, z)) continue;
        const onWall = Math.abs(x) === 4 || Math.abs(z) === 4;
        if (Math.max(Math.abs(x), Math.abs(z)) <= 4) {
          for (let y = 20; y <= 24; y++) {
            if (onWall) put(x, y, z, y === 22 && (x === 0 || z === 0) ? 'tinted_glass' : 'quartz_block');
          }
        }
        put(x, 25, z, Math.max(Math.abs(x), Math.abs(z)) === 5 ? 'dark_oak_planks' : 'wool_red');
        if (Math.max(Math.abs(x), Math.abs(z)) <= 3) put(x, 26, z, 'dark_oak_planks');
        if (Math.max(Math.abs(x), Math.abs(z)) <= 1) put(x, 27, z, 'gold_block');
      }
    }
    put(0, 28, 0, 'gold_block');
    put(0, 29, 0, 'festival_lantern_red');
    // Interior Shogun Shrine & Chest
    put(0, 13, -3, 'gold_block');
    put(0, 14, -3, 'diamond_block');
    if (inChunk(-2, -3)) {
      put(-2, 13, -3, 'chest');
      const edoSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      edoSlots[0] = makeSlot('golden_apple', 3);
      edoSlots[1] = makeSlot('diamond', 4);
      edoSlots[2] = makeSlot('sakura_blossom_block', 32);
      edoSlots[3] = makeSlot('festival_lantern_red', 12);
      setChestLoot(-2, 13, -3, edoSlots);
    }

    // Lush Sakura Cherry Blossom Grove circling the moat
    const sakuraSpots: [number, number][] = [
      [-23, 18], [23, 18], [-24, 0], [24, 0], [-23, -18], [23, -18], [-10, 24], [10, 24]
    ];
    for (const [sx, sz] of sakuraSpots) {
      putTree(sx, 9, sz, 'wood', 'sakura_blossom_block', 4);
    }
    if (cx === 0 && cz === 0) {
      registerShrine(0.5, 9, 0.5);
    }
    return true;
  }

  // =========================================================================
  // 6. CYBER NEON CITY (NEW): Glowing boulevards, neon skyscrapers & beacon hub
  // =========================================================================
  if (customWorldId === 'world_cyber_neon_city') {
    const useCyberModBlocks = isModEnabled('mod_cyber_tech');
    const neonTrim: BlockType = useCyberModBlocks ? 'neon_cyan_block' : 'sea_lantern';
    const coreAccent: BlockType = useCyberModBlocks ? 'cyber_core_block' : 'emerald_block';
    const cyberGlass: BlockType = useCyberModBlocks ? 'plasma_glass' : 'tinted_glass';

    for (let x = startX; x < endX; x++) {
      for (let z = startZ; z < endZ; z++) {
        const isMainRoad = Math.abs(x) <= 3 || Math.abs(z) <= 3;
        const isCenterLine = (x === 0 && Math.abs(z) % 4 === 0) || (z === 0 && Math.abs(x) % 4 === 0);
        const isCurb =
          ((Math.abs(x) === 4 || Math.abs(z) === 4) && Math.max(Math.abs(x), Math.abs(z)) <= 36);

        for (let y = 0; y <= 8; y++) {
          let blk: BlockType = 'stone';
          if (y === 0) blk = 'bedrock';
          else if (y === 8) {
            if (isCenterLine) blk = neonTrim;
            else if (isMainRoad) blk = 'obsidian';
            else if (isCurb) blk = 'redstone_lamp';
            else blk = 'deepslate';
          } else if (y >= 5) {
            blk = 'deepslate';
          }
          put(x, y, z, blk);
        }
      }
    }

    // Central Cyber Reactor Plaza (-3..3, z: -3..3)
    for (let px = -2; px <= 2; px++) {
      for (let pz = -2; pz <= 2; pz++) {
        put(px, 8, pz, Math.abs(px) <= 1 && Math.abs(pz) <= 1 ? 'diamond_block' : coreAccent);
      }
    }
    put(0, 9, 0, 'beacon');
    if (inChunk(2, 2)) {
      put(2, 9, 2, 'chest');
      const cyberSlots: (InventoryItem | null)[] = new Array(27).fill(null);
      cyberSlots[0] = makeSlot('diamond_pickaxe', 1);
      cyberSlots[1] = makeSlot('redstone', 32);
      cyberSlots[2] = makeSlot('sea_lantern', 16);
      cyberSlots[3] = makeSlot('golden_apple', 2);
      setChestLoot(2, 9, 2, cyberSlots);
    }

    // 4 Quadrant Cyber Towers
    const towers: Array<{ x1: number; x2: number; z1: number; z2: number; topY: number; accent: BlockType }> = [
      { x1: 7, x2: 15, z1: 7, z2: 15, topY: 28, accent: neonTrim },
      { x1: -15, x2: -7, z1: 7, z2: 15, topY: 32, accent: coreAccent },
      { x1: 7, x2: 15, z1: -15, z2: -7, topY: 34, accent: 'diamond_block' },
      { x1: -15, x2: -7, z1: -15, z2: -7, topY: 26, accent: 'redstone_lamp' },
      { x1: 19, x2: 26, z1: -14, z2: -6, topY: 24, accent: neonTrim },
      { x1: -26, x2: -19, z1: 6, z2: 14, topY: 30, accent: coreAccent }
    ];

    for (const tw of towers) {
      for (let x = tw.x1; x <= tw.x2; x++) {
        for (let z = tw.z1; z <= tw.z2; z++) {
          if (!inChunk(x, z)) continue;
          const onCorner = (x === tw.x1 || x === tw.x2) && (z === tw.z1 || z === tw.z2);
          const onWall = x === tw.x1 || x === tw.x2 || z === tw.z1 || z === tw.z2;
          for (let y = 9; y <= tw.topY; y++) {
            if (onCorner) {
              put(x, y, z, y % 4 === 0 ? tw.accent : 'obsidian');
            } else if (onWall) {
              if (y === 9 && (x === Math.floor((tw.x1 + tw.x2) / 2) || z === Math.floor((tw.z1 + tw.z2) / 2))) {
                continue;
              }
              put(x, y, z, y % 5 === 0 ? tw.accent : cyberGlass);
            } else if (y === tw.topY) {
              put(x, y, z, 'deepslate');
            }
          }
        }
      }
      // Rooftop antenna spire
      const cxT = Math.floor((tw.x1 + tw.x2) / 2);
      const czT = Math.floor((tw.z1 + tw.z2) / 2);
      put(cxT, tw.topY + 1, czT, tw.accent);
      put(cxT, tw.topY + 2, czT, 'iron_bars');
      put(cxT, tw.topY + 3, czT, 'beacon');
    }

    // Elevated Skybridges at y=19 connecting +Z towers & -Z towers
    for (let x = -7; x <= 7; x++) {
      for (const bz of [10, 11, -11, -10]) {
        put(x, 19, bz, 'deepslate');
        if (Math.abs(bz) === 11) {
          put(x, 20, bz, cyberGlass);
          put(x, 21, bz, neonTrim);
        }
      }
    }
    return true;
  }

  return false;
}
