import * as THREE from 'three';
import { BlockType, InventoryItem } from '../types';
import { textureManager } from './textures';

const ICON_SIZE = 48;
const iconCache = new Map<string, string>();
let lastTextureVersion = -1;

export function clearItemIconCache() {
  iconCache.clear();
}

function ensureCacheFresh() {
  if (lastTextureVersion !== textureManager.textureVersion) {
    iconCache.clear();
    lastTextureVersion = textureManager.textureVersion;
  }
}

function getCanvasFromMaterial(mat: THREE.Material | undefined): HTMLCanvasElement | null {
  if (!mat) return null;
  const map = (mat as THREE.MeshLambertMaterial | THREE.MeshBasicMaterial).map;
  if (map && map.image instanceof HTMLCanvasElement) {
    return map.image;
  }
  return null;
}

function getBlockFaceImages(blockType: BlockType): {
  top: HTMLCanvasElement | null;
  left: HTMLCanvasElement | null;
  right: HTMLCanvasElement | null;
} {
  const mat = textureManager.getMaterial(blockType);
  if (Array.isArray(mat)) {
    // Three.js BoxGeometry material order: [px(0), nx(1), py(2), ny(3), pz(4), nz(5)]
    // Top = +Y (2), Left/Front = +Z (4), Right = +X (0)
    return {
      top: getCanvasFromMaterial(mat[2]) || getCanvasFromMaterial(mat[0]),
      left: getCanvasFromMaterial(mat[4]) || getCanvasFromMaterial(mat[0]),
      right: getCanvasFromMaterial(mat[0]) || getCanvasFromMaterial(mat[4])
    };
  }
  const single = getCanvasFromMaterial(mat);
  return { top: single, left: single, right: single };
}

function create48Canvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function draw16Grid(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  palette: Record<string, string>,
  scale = 3,
  offsetX = 0,
  offsetY = 0
) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale);
    }
  }
}

function drawSpriteTextureCentered(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  scale = 2.625 // 16 * 2.625 = 42px centered in 48px
) {
  const size = Math.round(16 * scale);
  const offset = Math.floor((ICON_SIZE - size) / 2);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, offset, offset, size, size);
  ctx.restore();
}

interface IsoBoxOptions {
  cx?: number;
  topY?: number;
  dx?: number;
  dy?: number;
  h?: number;
  alpha?: number;
  emissive?: boolean;
  innerCoreColor?: string;
  outlineColor?: string;
}

function drawIsometricBox(
  ctx: CanvasRenderingContext2D,
  topImg: HTMLCanvasElement | null,
  leftImg: HTMLCanvasElement | null,
  rightImg: HTMLCanvasElement | null,
  opts: IsoBoxOptions = {}
) {
  const cx = opts.cx ?? 24;
  const topY = opts.topY ?? 4;
  const dx = opts.dx ?? 18;
  const dy = opts.dy ?? 10;
  const h = opts.h ?? 20;
  const alpha = opts.alpha ?? 1;
  const emissive = opts.emissive ?? false;

  const T = { x: cx, y: topY };
  const Lt = { x: cx - dx, y: topY + dy };
  const Rt = { x: cx + dx, y: topY + dy };
  const C = { x: cx, y: topY + dy * 2 };
  const Lb = { x: cx - dx, y: topY + dy + h };
  const Rb = { x: cx + dx, y: topY + dy + h };
  const B = { x: cx, y: topY + dy * 2 + h };

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;

  // Optional shadowed core for foliage / spawner cages
  if (opts.innerCoreColor) {
    ctx.fillStyle = opts.innerCoreColor;
    ctx.beginPath();
    ctx.moveTo(T.x, T.y + 0.5);
    ctx.lineTo(Rt.x - 0.5, Rt.y + 0.5);
    ctx.lineTo(Rb.x - 0.5, Rb.y - 0.5);
    ctx.lineTo(B.x, B.y - 0.5);
    ctx.lineTo(Lb.x + 0.5, Lb.y - 0.5);
    ctx.lineTo(Lt.x + 0.5, Lt.y + 0.5);
    ctx.closePath();
    ctx.fill();
  }

  const overlap = alpha >= 0.99 && !opts.innerCoreColor ? 0.55 : 0;

  // 1. LEFT FACE (Lt -> C -> B -> Lb)
  if (leftImg) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(Lt.x, Lt.y - overlap);
    ctx.lineTo(C.x + overlap, C.y - overlap);
    ctx.lineTo(B.x + overlap, B.y);
    ctx.lineTo(Lb.x, Lb.y);
    ctx.closePath();
    ctx.clip();
    const lw = leftImg.width || 16;
    const lh = leftImg.height || 16;
    ctx.setTransform(dx / lw, dy / lw, 0, h / lh, Lt.x, Lt.y);
    ctx.drawImage(leftImg, 0, 0);
    if (!emissive) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.17)';
      ctx.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
    }
    ctx.restore();
  }

  // 2. RIGHT FACE (C -> Rt -> Rb -> B)
  if (rightImg) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(C.x, C.y - overlap);
    ctx.lineTo(Rt.x, Rt.y - overlap);
    ctx.lineTo(Rb.x, Rb.y);
    ctx.lineTo(B.x, B.y);
    ctx.closePath();
    ctx.clip();
    const rw = rightImg.width || 16;
    const rh = rightImg.height || 16;
    ctx.setTransform(dx / rw, -dy / rw, 0, h / rh, C.x, C.y);
    ctx.drawImage(rightImg, 0, 0);
    if (!emissive) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
    }
    ctx.restore();
  }

  // 3. TOP FACE (T -> Rt -> C -> Lt)
  if (topImg) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(T.x, T.y);
    ctx.lineTo(Rt.x, Rt.y);
    ctx.lineTo(C.x, C.y);
    ctx.lineTo(Lt.x, Lt.y);
    ctx.closePath();
    ctx.clip();
    const tw = topImg.width || 16;
    const th = topImg.height || 16;
    ctx.setTransform(dx / tw, dy / th, -dx / tw, dy / th, T.x, T.y);
    ctx.drawImage(topImg, 0, 0);
    ctx.restore();
  }

  if (opts.outlineColor) {
    ctx.strokeStyle = opts.outlineColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(T.x, T.y);
    ctx.lineTo(Rt.x, Rt.y);
    ctx.lineTo(Rb.x, Rb.y);
    ctx.lineTo(B.x, B.y);
    ctx.lineTo(Lb.x, Lb.y);
    ctx.lineTo(Lt.x, Lt.y);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

function drawSolidIsoColorBox(
  ctx: CanvasRenderingContext2D,
  topColor: string,
  leftColor: string,
  rightColor: string,
  cx: number,
  topY: number,
  dx: number,
  dy: number,
  h: number
) {
  const T = { x: cx, y: topY };
  const Lt = { x: cx - dx, y: topY + dy };
  const Rt = { x: cx + dx, y: topY + dy };
  const C = { x: cx, y: topY + dy * 2 };
  const Lb = { x: cx - dx, y: topY + dy + h };
  const Rb = { x: cx + dx, y: topY + dy + h };
  const B = { x: cx, y: topY + dy * 2 + h };

  ctx.fillStyle = leftColor;
  ctx.beginPath();
  ctx.moveTo(Lt.x, Lt.y - 0.5);
  ctx.lineTo(C.x + 0.5, C.y - 0.5);
  ctx.lineTo(B.x + 0.5, B.y);
  ctx.lineTo(Lb.x, Lb.y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = rightColor;
  ctx.beginPath();
  ctx.moveTo(C.x, C.y - 0.5);
  ctx.lineTo(Rt.x, Rt.y - 0.5);
  ctx.lineTo(Rb.x, Rb.y);
  ctx.lineTo(B.x, B.y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.moveTo(T.x, T.y);
  ctx.lineTo(Rt.x, Rt.y);
  ctx.lineTo(C.x, C.y);
  ctx.lineTo(Lt.x, Lt.y);
  ctx.closePath();
  ctx.fill();
}

const LEAF_INNER_COLORS: Partial<Record<BlockType, string>> = {
  leaves: '#1e4b11',
  birch_leaves: '#365620',
  spruce_leaves: '#173117',
  jungle_leaves: '#1a4c10',
  acacia_leaves: '#344c14',
  dark_oak_leaves: '#142d0d',
  golden_leaves: '#946200',
  festive_tree_leaves: '#0f391f'
};

const SPRITE_BLOCK_TEXTURES: Partial<Record<BlockType, string>> = {
  tall_grass: 'tall_grass',
  poppy: 'poppy',
  dandelion: 'dandelion',
  sugar_cane: 'sugar_cane',
  oak_sapling: 'oak_sapling',
  birch_sapling: 'birch_sapling',
  spruce_sapling: 'spruce_sapling',
  sakura_sapling: 'sakura_sapling',
  aether_sapling: 'aether_sapling',
  wheat_crop: 'wheat_crop',
  pumpkin_crop: 'pumpkin_crop',
  melon_crop: 'melon_crop',
  torch: 'torch',
  ladder: 'ladder',
  iron_bars: 'iron_bars',
  cobweb: 'cobweb'
};

const TRANSLUCENT_CUBES = new Set<BlockType>([
  'glass',
  'tinted_glass',
  'water',
  'ice',
  'cloud_block',
  'slime_block',
  'plasma_glass',
  'nebula_crystal_glass',
  'levitation_cloud_pad',
  'shoji_screen'
]);

const EMISSIVE_CUBES = new Set<BlockType>([
  'glowstone',
  'sea_lantern',
  'lava',
  'magma_block',
  'redstone_lamp',
  'beacon',
  'lantern',
  'festival_lantern_red',
  'neon_cyan_block',
  'cyber_core_block',
  'blaze_forge_brick',
  'abyssal_coral_block',
  'trident_altar_block',
  'buoy_beacon_block',
  'confetti_party_block',
  'starlight_prism_block',
  'arcane_rune_block',
  'healing_crystal_block',
  'rainbow_sugar_block',
  'clockwork_lantern',
  'glacial_crystal_lamp',
  'amber_resin_lamp',
  'emerald_coin_pile',
  'sun_disk_lantern',
  'paper_lantern_gold',
  'soul_lantern_block',
  'nectar_glow_block',
  'lightning_coil_block',
  'prism_crystal_lamp',
  'crystal_healing_tile'
]);

const CUSTOM_TOOL_SPRITE_IDS = new Set([
  'laser_saber',
  'arcane_staff',
  'candy_cane_hammer'
]);

function drawSpecialBlockIcon(ctx: CanvasRenderingContext2D, blockType: BlockType): boolean {
  const faces = getBlockFaceImages(blockType);

  // 1. Flat 16x16 texture sprites (plants, saplings, torch, ladder, bars, cobweb)
  const spriteTexName = SPRITE_BLOCK_TEXTURES[blockType];
  if (spriteTexName) {
    const tex = textureManager.getTexture(spriteTexName);
    if (tex && tex.image instanceof HTMLCanvasElement) {
      drawSpriteTextureCentered(ctx, tex.image, 2.625);
      return true;
    }
  }

  // 2. Classic tall oak door item sprite
  if (blockType === 'door_oak' || blockType === 'door_oak_open') {
    draw16Grid(
      ctx,
      [
        '....OOOOOOOO....',
        '....OWWWWWWDO...',
        '....OW.WW.WWO...',
        '....OW.WW.WWO...',
        '....OWWWWWWWO...',
        '....OW.WW.WWO...',
        '....OW.WW.WWO...',
        '....OWMMMMWWO...',
        '....OWWWWWWWOH..',
        '....OWMMMMWWO...',
        '....OWMWWMWWO...',
        '....OWMWWMWWO...',
        '....OWMMMMWWO...',
        '....OWWWWWWWOO..',
        '....ODDDDDDDDO..',
        '....OOOOOOOOOO..'
      ],
      {
        O: '#473015',
        W: '#b2874c',
        M: '#936a35',
        D: '#704f24',
        H: '#242424'
      },
      3
    );
    return true;
  }

  // 3. 3D Isometric Beds (red, blue, white)
  if (blockType === 'bed_red' || blockType === 'bed_blue' || blockType === 'bed_white') {
    const blanketTop =
      blockType === 'bed_red' ? '#d32f2f' : blockType === 'bed_blue' ? '#1e6bd6' : '#f1f1f1';
    const blanketLeft =
      blockType === 'bed_red' ? '#b32424' : blockType === 'bed_blue' ? '#1754ab' : '#d2d2d2';
    const blanketRight =
      blockType === 'bed_red' ? '#8c1b1b' : blockType === 'bed_blue' ? '#124084' : '#b2b2b2';

    // Wooden legs
    drawSolidIsoColorBox(ctx, '#8b6232', '#6f4c24', '#543919', 15, 22, 3, 1.5, 6);
    drawSolidIsoColorBox(ctx, '#8b6232', '#6f4c24', '#543919', 24, 27, 3, 1.5, 6);
    drawSolidIsoColorBox(ctx, '#8b6232', '#6f4c24', '#543919', 33, 22, 3, 1.5, 6);

    // Lower wooden frame
    drawSolidIsoColorBox(ctx, '#a67a45', '#875f31', '#694923', 24, 15, 17, 9, 5);
    // Mattress blanket section (front-right half)
    drawSolidIsoColorBox(ctx, blanketTop, blanketLeft, blanketRight, 26, 12, 14, 7.5, 6);
    // Pillow / head section (back-left half)
    drawSolidIsoColorBox(ctx, '#f8f8f8', '#dcdcdc', '#bdbdbd', 18, 10, 8, 4.5, 6);
    // Blanket fold stripe
    drawSolidIsoColorBox(ctx, '#ffffff', '#e2e2e2', '#c8c8c8', 21, 13.5, 7, 4, 2);
    return true;
  }

  // 4. Cake (half-height isometric)
  if (blockType === 'cake') {
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 13,
      dx: 16,
      dy: 9,
      h: 11
    });
    return true;
  }

  // 5. Heaven Gate Frames (empty & eye-filled 3/4 isometric) & Heaven Portal tile
  if (blockType === 'end_portal_frame' || blockType === 'heaven_portal_frame_eye') {
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 9,
      dx: 18,
      dy: 10,
      h: 15,
      emissive: blockType === 'heaven_portal_frame_eye'
    });
    if (blockType === 'heaven_portal_frame_eye') {
      drawSolidIsoColorBox(ctx, '#b8fffb', '#26e8df', '#0fa8a0', 24, 5, 5, 3, 4);
      ctx.fillStyle = '#fff59d';
      ctx.fillRect(23, 8, 2, 3);
    }
    return true;
  }

  if (blockType === 'heaven_portal') {
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 16,
      dx: 18,
      dy: 10,
      h: 4,
      alpha: 0.88,
      emissive: true,
      outlineColor: 'rgba(180, 255, 255, 0.9)'
    });
    return true;
  }

  // 6. Enchanting Table (3/4 obsidian base + floating ruby/gold book)
  if (blockType === 'enchanting_table') {
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 12,
      dx: 18,
      dy: 9.5,
      h: 13
    });
    // Floating open book sprite centered over top
    drawSolidIsoColorBox(ctx, '#b91c1c', '#7f1d1d', '#991b1b', 24, 6, 7, 3.8, 2.5);
    drawSolidIsoColorBox(ctx, '#fef3c7', '#fde68a', '#e5c158', 24, 5.5, 5.5, 2.8, 1.5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(23, 5, 2, 4);
    return true;
  }

  // 7. Chest & Ender Chest (slightly inset isometric box)
  if (blockType === 'chest' || blockType === 'ender_chest') {
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 6,
      dx: 16,
      dy: 9,
      h: 18
    });
    return true;
  }

  // 8. Anvil (3-tier isometric forged iron silhouette)
  if (blockType === 'anvil') {
    drawSolidIsoColorBox(ctx, '#4f4f55', '#3b3b40', '#2a2a2e', 24, 24, 15, 7.5, 6);
    drawSolidIsoColorBox(ctx, '#434348', '#333338', '#252529', 24, 19, 8, 4.2, 7);
    drawSolidIsoColorBox(ctx, '#6c6c75', '#4c4c52', '#35353a', 24, 7, 17, 8.2, 8);
    return true;
  }

  // 9. Hopper (basin + collar + spout)
  if (blockType === 'hopper') {
    drawSolidIsoColorBox(ctx, '#3e3e42', '#343438', '#27272a', 24, 29, 5, 2.8, 7);
    drawSolidIsoColorBox(ctx, '#4e4e54', '#3f3f44', '#2e2e33', 24, 20, 10, 5.5, 6);
    drawSolidIsoColorBox(ctx, '#5c5c63', '#49494f', '#36363b', 24, 7, 17, 9, 8);
    // Dark hollow inside basin
    drawSolidIsoColorBox(ctx, '#1b1b1f', '#141418', '#101013', 24, 9, 13, 6.8, 1);
    return true;
  }

  // 10. Fence Oak (two isometric posts + rails)
  if (blockType === 'fence_oak') {
    // Back-left post
    drawSolidIsoColorBox(ctx, '#b99359', '#9a7741', '#7c5d2e', 14, 10, 4.5, 2.5, 22);
    // Upper & lower horizontal rails
    drawSolidIsoColorBox(ctx, '#b28b51', '#926f3b', '#74562a', 24, 15, 11, 5.8, 4);
    drawSolidIsoColorBox(ctx, '#b28b51', '#926f3b', '#74562a', 24, 24, 11, 5.8, 4);
    // Front-right post
    drawSolidIsoColorBox(ctx, '#b99359', '#9a7741', '#7c5d2e', 34, 20, 4.5, 2.5, 22);
    return true;
  }

  // 11. Beacon (obsidian base + bright star core + cyan glass shell)
  if (blockType === 'beacon') {
    drawSolidIsoColorBox(ctx, '#261a3d', '#191129', '#100b1c', 24, 26, 13, 7, 5);
    drawSolidIsoColorBox(ctx, '#d6ffff', '#79fff7', '#35d6cd', 24, 14, 9, 5, 11);
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 4,
      dx: 18,
      dy: 10,
      h: 20,
      alpha: 0.62,
      emissive: true,
      outlineColor: 'rgba(180, 250, 255, 0.85)'
    });
    return true;
  }

  // 12. Mob Spawner (fiery center inside iron cage)
  if (blockType === 'mob_spawner') {
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 4,
      dx: 18,
      dy: 10,
      h: 20,
      innerCoreColor: '#111b26'
    });
    // Glowing mini flame core peeking through cage
    ctx.fillStyle = '#ff9800';
    ctx.fillRect(21, 21, 6, 6);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(22, 22, 4, 4);
    // Re-draw top & front crossbar tint subtly so cage looks in front
    ctx.fillStyle = '#25374a';
    ctx.fillRect(23, 18, 2, 12);
    return true;
  }

  // 13. Standard translucent cubes (glass, tinted_glass, water, ice, cloud_block, slime_block)
  if (TRANSLUCENT_CUBES.has(blockType)) {
    const isGlass = blockType === 'glass' || blockType === 'tinted_glass';
    drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
      cx: 24,
      topY: 4,
      dx: 18,
      dy: 10,
      h: 20,
      alpha: isGlass ? 0.86 : 0.84,
      outlineColor:
        blockType === 'glass'
          ? 'rgba(195, 244, 255, 0.7)'
          : blockType === 'tinted_glass'
          ? 'rgba(251, 191, 36, 0.65)'
          : undefined
    });
    return true;
  }

  // 14. Standard & foliage full cubes
  const innerCore = LEAF_INNER_COLORS[blockType];
  drawIsometricBox(ctx, faces.top, faces.left, faces.right, {
    cx: 24,
    topY: 4,
    dx: 18,
    dy: 10,
    h: 20,
    emissive: EMISSIVE_CUBES.has(blockType),
    innerCoreColor: innerCore
  });
  return true;
}

// ============================================================
// 16x16 Classic Pixel-Art Item Templates (for tools, armor, food, materials)
// ============================================================

const TOOL_TIERS: Record<string, { hi: string; mid: string; dark: string; edge: string }> = {
  wood: { hi: '#c9a66b', mid: '#a47e47', dark: '#735428', edge: '#4a3415' },
  stone: { hi: '#b5b5b5', mid: '#898989', dark: '#5e5e5e', edge: '#383838' },
  iron: { hi: '#ffffff', mid: '#d8d8d8', dark: '#9aa0a6', edge: '#52565b' },
  gold: { hi: '#fff48f', mid: '#f7c926', dark: '#c98e0b', edge: '#754d00' },
  diamond: { hi: '#a3fff7', mid: '#38e3d6', dark: '#14a399', edge: '#095954' },
  obsidian: { hi: '#d48cff', mid: '#7c2ea8', dark: '#461569', edge: '#1e0830' },
  leather: { hi: '#bd7843', mid: '#8d5524', dark: '#633915', edge: '#3b200a' }
};

function drawToolSprite(
  ctx: CanvasRenderingContext2D,
  toolType: NonNullable<InventoryItem['toolType']>,
  tierKey: string
) {
  const t = TOOL_TIERS[tierKey] || TOOL_TIERS.iron;
  const pal: Record<string, string> = {
    '1': t.hi,
    '2': t.mid,
    '3': t.dark,
    O: t.edge,
    S: '#8c6239',
    W: '#5c3c1e',
    K: '#362210'
  };

  if (toolType === 'pickaxe') {
    draw16Grid(
      ctx,
      [
        '......OOOOOO....',
        '....OO111122O...',
        '...O112222332O..',
        '..O123OOOO2323O.',
        '..O23O...OSW23O.',
        '..OO....OSWK.2O.',
        '.......OSWK..3O.',
        '......OSWK...OO.',
        '.....OSWK.......',
        '....OSWK........',
        '...OSWK.........',
        '..OSWK..........',
        '.OSWK...........',
        '.OWK............',
        '..K.............',
        '................'
      ],
      pal
    );
    return;
  }

  if (toolType === 'axe') {
    draw16Grid(
      ctx,
      [
        '.......OOOOO....',
        '.....OO11122O...',
        '....O1112232O...',
        '....O1222332O...',
        '....O233OWS2O...',
        '.....OOOSWKOO...',
        '......OSWK......',
        '.....OSWK.......',
        '....OSWK........',
        '...OSWK.........',
        '..OSWK..........',
        '.OSWK...........',
        '.OWK............',
        '..K.............',
        '................',
        '................'
      ],
      pal
    );
    return;
  }

  if (toolType === 'sword') {
    draw16Grid(
      ctx,
      [
        '............OOOO',
        '...........O112O',
        '..........O1123O',
        '.........O1123O.',
        '........O1123O..',
        '.......O1123O...',
        '..OO..O1123O....',
        '..O2OO1123O.....',
        '...O22123O......',
        '....O323O.......',
        '...OSWO23O......',
        '..OSWK.O2O......',
        '.OSWK...O.......',
        '.OWK............',
        '.KK.............',
        '................'
      ],
      pal
    );
    return;
  }

  if (toolType === 'shovel') {
    draw16Grid(
      ctx,
      [
        '..........OOOOO.',
        '.........O11122O',
        '.........O11223O',
        '.........O22333O',
        '........OSW333O.',
        '.......OSWKOOO..',
        '......OSWK......',
        '.....OSWK.......',
        '....OSWK........',
        '...OSWK.........',
        '..OSWK..........',
        '.OSWK...........',
        '.OWK............',
        '..K.............',
        '................',
        '................'
      ],
      pal
    );
    return;
  }

  // hoe
  draw16Grid(
    ctx,
    [
      '......OOOOOOO...',
      '....OO1111223O..',
      '...O112223332O..',
      '...O23OOOOSW3O..',
      '....OO...OSWK...',
      '........OSWK....',
      '.......OSWK.....',
      '......OSWK......',
      '.....OSWK.......',
      '....OSWK........',
      '...OSWK.........',
      '..OSWK..........',
      '.OSWK...........',
      '.OWK............',
      '..K.............',
      '................'
    ],
    pal
  );
}

function drawArmorSprite(
  ctx: CanvasRenderingContext2D,
  slot: NonNullable<InventoryItem['armorSlot']>,
  material: NonNullable<InventoryItem['armorMaterial']>
) {
  const t = TOOL_TIERS[material] || TOOL_TIERS.iron;
  const pal: Record<string, string> = {
    '1': t.hi,
    '2': t.mid,
    '3': t.dark,
    O: t.edge
  };

  if (slot === 'helmet') {
    draw16Grid(
      ctx,
      [
        '................',
        '....OOOOOOOO....',
        '...O11112222O...',
        '..O1122222233O..',
        '..O1222222223O..',
        '..O2222332223O..',
        '..O222O..O223O..',
        '..O23O....O33O..',
        '..O33O....O33O..',
        '..OOO......OOO..',
        '................',
        '................',
        '................',
        '................',
        '................',
        '................'
      ],
      pal
    );
    return;
  }

  if (slot === 'chestplate') {
    draw16Grid(
      ctx,
      [
        '..OOOO....OOOO..',
        '.O1112O..O2223O.',
        '.O11222OO22233O.',
        '.O122211222233O.',
        '.O222111122233O.',
        '..OO22112223OO..',
        '...O22222223O...',
        '...O22233223O...',
        '...O22222233O...',
        '...O22322333O...',
        '...O22222233O...',
        '...O33333333O...',
        '....OOOOOOOO....',
        '................',
        '................',
        '................'
      ],
      pal
    );
    return;
  }

  if (slot === 'leggings') {
    draw16Grid(
      ctx,
      [
        '...OOOOOOOOOO...',
        '..O1111222223O..',
        '..O1222332223O..',
        '..O2222222233O..',
        '..O2223OO3233O..',
        '..O223O..O323O..',
        '..O223O..O323O..',
        '..O223O..O323O..',
        '..O233O..O333O..',
        '..O233O..O333O..',
        '..O333O..O333O..',
        '..O333O..O333O..',
        '..OOOO....OOOO..',
        '................',
        '................',
        '................'
      ],
      pal
    );
    return;
  }

  // boots
  draw16Grid(
    ctx,
    [
      '................',
      '................',
      '................',
      '................',
      '..OOOO....OOOO..',
      '..O123O..O123O..',
      '..O223O..O223O..',
      '..O223O..O223O..',
      '.O1223O..O1223O.',
      '.O2233O..O2233O.',
      '.O3333O..O3333O.',
      '.OOOOOO..OOOOOO.',
      '................',
      '................',
      '................',
      '................'
    ],
    pal
  );
}

function drawSpawnEggSprite(
  ctx: CanvasRenderingContext2D,
  primaryColor: string,
  spotColor: string
) {
  draw16Grid(
    ctx,
    [
      '......OOOO......',
      '.....O1111O.....',
      '....O11SS11O....',
      '...O1SS11111O...',
      '...O11111SS1O...',
      '..O11SS11SS22O..',
      '..O11SS111222O..',
      '..O1111SS2222O..',
      '..O2111SS2S22O..',
      '..O22SS222SS2O..',
      '..O22SS222222O..',
      '...O2222SS22O...',
      '...O2222SS22O...',
      '....O222222O....',
      '.....OOOOOO.....',
      '................'
    ],
    {
      O: '#161616',
      '1': primaryColor,
      '2': primaryColor,
      S: spotColor
    }
  );
  // Subtle bottom-right shade over lower half for classic Minecraft egg depth
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let y = 8; y < 14; y++) {
    ctx.fillRect(6, y * 3, 36, 3);
  }
  ctx.restore();
}

function drawSpecialNonBlockItem(ctx: CanvasRenderingContext2D, item: Omit<InventoryItem, 'count'>): boolean {
  // 1. Spawn Egg
  if (item.type === 'spawn_egg') {
    drawSpawnEggSprite(ctx, item.iconColor || '#70b070', item.eggSecondaryColor || '#ffffff');
    return true;
  }

  // 2. Tools with toolType + toolTier (unless overridden by bespoke mod sprite)
  if (item.toolType && item.toolTier && !CUSTOM_TOOL_SPRITE_IDS.has(item.id)) {
    drawToolSprite(ctx, item.toolType, item.toolTier);
    return true;
  }

  // 3. Armor with armorSlot + armorMaterial (bespoke Seraphim Halo Helmet icon)
  if (item.id === 'seraphim_halo_helmet') {
    draw16Grid(
      ctx,
      [
        '.......YY.......',
        '..Y...YWWY...Y..',
        '....GGGGGGGG....',
        '..GGYYYYYYYYGG..',
        '.GYWWGGGGGGWWYG.',
        '.GYG........GYG.',
        'GGY...GGGG...YGG',
        'GYG..GWWWWG..GYG',
        'GGY...GGGG...YGG',
        '.GYG........GYG.',
        '.GYWWGGGGGGWWYG.',
        '..GGYYYYYYYYGG..',
        '....GGGGGGGG....',
        '..Y...YWWY...Y..',
        '.......YY.......',
        '................'
      ],
      {
        G: '#f59e0b',
        Y: '#fde047',
        W: '#fef9c3'
      }
    );
    return true;
  }

  if (item.id === 'notebook') {
    draw16Grid(
      ctx,
      [
        '................',
        '...BBBBBBBBBB...',
        '..BLLBBBBBBBLB..',
        '..BWWWWWWWWWWB..',
        '..BWWKKWWKKWWB..',
        '..BWWWWWWWWWWB..',
        '..BWWKKKKKKWWB..',
        '..BWWWWWWWWWWB..',
        '..BWWKKKKKWWWB..',
        '..BWWWWWWWWWWB..',
        '..BWWKKKWWWWWB..',
        '..BWWWWWWWWWWB..',
        '..BLLBBBBBBBLB..',
        '...BBBBBBBBBB...',
        '................',
        '................'
      ],
      {
        B: '#1d4ed8',
        L: '#60a5fa',
        W: '#f8fafc',
        K: '#334155'
      }
    );
    return true;
  }

  if (item.id === 'magnifying_glass') {
    draw16Grid(
      ctx,
      [
        '................',
        '.....GGGGGG.....',
        '....GCCCCCCCG...',
        '...GCWWCCCCCCG..',
        '...GCWCCCCCCCG..',
        '...GCCCCCCCCCG..',
        '...GCCCCCCCCCG..',
        '....GCCCCCCCG...',
        '.....GGGGGGGB...',
        '..........GBB...',
        '.........GBB....',
        '........GBB.....',
        '.......BBB......',
        '......BBB.......',
        '................',
        '................'
      ],
      {
        G: '#475569',
        C: '#7dd3fc',
        W: '#f0f9ff',
        B: '#92400e'
      }
    );
    return true;
  }

  if (item.id === 'diploma_scroll') {
    draw16Grid(
      ctx,
      [
        '................',
        '...YYYYYYYYYY...',
        '..YWWWWWWWWWWY..',
        '..YWWGGGGGGWWY..',
        '..YWWWWWWWWWWY..',
        '..YWWGGGGGWWWY..',
        '..YWWWWWWWWWWY..',
        '..YWWWWWRRWWWY..',
        '..YWWWWRYYRWWY..',
        '..YWWWWWRRWWWY..',
        '..YWWWWWRRWWWY..',
        '..YWWWWWWWWWWY..',
        '..YWWWWWWWWWWY..',
        '...YYYYYYYYYY...',
        '................',
        '................'
      ],
      {
        Y: '#f59e0b',
        W: '#fef3c7',
        G: '#78350f',
        R: '#dc2626'
      }
    );
    return true;
  }

  if (item.armorSlot && item.armorMaterial) {
    drawArmorSprite(ctx, item.armorSlot, item.armorMaterial);
    return true;
  }

  // 4. Individual item sprites by id
  switch (item.id) {
    case 'bow':
      draw16Grid(
        ctx,
        [
          '.........OOO....',
          '.......OO12O....',
          '.....OO12WO.C...',
          '....O12WO...C...',
          '...O1WO.....C...',
          '..O2WO......C...',
          '..O1O.......C...',
          '.O1O........C...',
          '.O1O........C...',
          '..O1O.......C...',
          '..O2WO......C...',
          '...O1WO.....C...',
          '....O12WO...C...',
          '.....OO12WO.C...',
          '.......OO12O....',
          '.........OOO....'
        ],
        { O: '#3d2610', '1': '#9c6e3b', '2': '#c7975c', W: '#6b4721', C: '#d9d9d9' }
      );
      return true;

    case 'arrow':
      draw16Grid(
        ctx,
        [
          '...........OOOO.',
          '..........O111O.',
          '..........O122O.',
          '.........O12O1O.',
          '........OSWO.OO.',
          '.......OSWO.....',
          '......OSWO......',
          '.....OSWO.......',
          '....OSWO........',
          '...OSWO.........',
          '.OOOWO..........',
          'O33OWO..........',
          'O333O...........',
          '.O333O..........',
          '..O3O...........',
          '...O............'
        ],
        {
          O: '#2e2e2e',
          '1': '#eef4f8',
          '2': '#9eaab3',
          S: '#9e7442',
          W: '#6e4c24',
          '3': '#f2f2f2'
        }
      );
      return true;

    case 'flint_and_steel':
      draw16Grid(
        ctx,
        [
          '.......OOOOO....',
          '......O11122O...',
          '.....O112232O...',
          '.....O12OO32O...',
          '.....O2O.O2O....',
          '......O..O2O....',
          '....OOO..O3O....',
          '...O444O.O3O....',
          '..O45544OO3O....',
          '..O4544333O.....',
          '..O44333OO......',
          '...OOOOO........',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          O: '#262626',
          '1': '#ffffff',
          '2': '#cfd8dc',
          '3': '#78909c',
          '4': '#546e7a',
          '5': '#37474f'
        }
      );
      return true;

    case 'bucket':
    case 'water_bucket':
    case 'lava_bucket': {
      const liquidHi =
        item.id === 'water_bucket' ? '#63a4ff' : item.id === 'lava_bucket' ? '#ffeb3b' : '#4a4f54';
      const liquidMid =
        item.id === 'water_bucket' ? '#2c6be0' : item.id === 'lava_bucket' ? '#ff7019' : '#2a2e33';
      draw16Grid(
        ctx,
        [
          '................',
          '....OOOOOOOO....',
          '...O11222233O...',
          '..O1LLLLLLLL3O..',
          '..O1MMMMMMMM3O..',
          '..O1122222333O..',
          '...O12222233O...',
          '...O12222233O...',
          '...O12222233O...',
          '...O12222233O...',
          '....O222233O....',
          '....O222233O....',
          '.....O3333O.....',
          '......OOOO......',
          '................',
          '................'
        ],
        {
          O: '#363b40',
          '1': '#f0f4f7',
          '2': '#b8c2cc',
          '3': '#7f8994',
          L: liquidHi,
          M: liquidMid
        }
      );
      return true;
    }

    case 'oak_boat':
    case 'birch_boat':
    case 'spruce_boat': {
      const boatPal =
        item.id === 'birch_boat'
          ? { O: '#5c5233', '1': '#e8dcab', '2': '#cdb97c', '3': '#9e8b53' }
          : item.id === 'spruce_boat'
          ? { O: '#2b1b0c', '1': '#8a5d33', '2': '#6b4522', '3': '#4d3014' }
          : { O: '#4a3217', '1': '#c79c63', '2': '#a27943', '3': '#785629' };
      draw16Grid(
        ctx,
        [
          '................',
          '......OO........',
          '.....O12O.......',
          '.....O23O.......',
          '......OO........',
          '..OOOOOOOOOOOO..',
          '.O111111111122O.',
          '.O123333333323O.',
          '.O222222222233O.',
          '..O2222222233O..',
          '...O33333333O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................',
          '................'
        ],
        boatPal
      );
      return true;
    }

    case 'car_wheel_part':
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '.....OOOOOO.....',
          '...OO111111OO...',
          '..O1122222211O..',
          '.O122OOOOOO221O.',
          '.O12O334433O21O.',
          '.O12O345543O21O.',
          '.O12O345543O21O.',
          '.O12O334433O21O.',
          '.O122OOOOOO221O.',
          '..O1122222211O..',
          '...OO111111OO...',
          '.....OOOOOO.....',
          '................',
          '................'
        ],
        {
          O: '#09090b',
          '1': '#27272a',
          '2': '#3f3f46',
          '3': '#94a3b8',
          '4': '#e2e8f0',
          '5': '#f8fafc'
        }
      );
      return true;

    case 'turbo_engine':
      draw16Grid(
        ctx,
        [
          '................',
          '...OOOO..OOOO...',
          '..OYYYYOOYYYYO..',
          '..OYYYYGGYYYYO..',
          '.OOCCCCCCCCCCOO.',
          '.OC11RRRRRR11CO.',
          '.OC1R222222R1CO.',
          '.OC1R2BBBB2R1CO.',
          '.OC1R222222R1CO.',
          '.OC11RRRRRR11CO.',
          '..OCCCCCCCCCCO..',
          '..OOCCCCCCCCOO..',
          '....O11OO11O....',
          '....OOOOOOOO....',
          '................',
          '................'
        ],
        {
          O: '#18181b',
          C: '#64748b',
          '1': '#cbd5e1',
          R: '#dc2626',
          '2': '#f97316',
          Y: '#eab308',
          G: '#facc15',
          B: '#38bdf8'
        }
      );
      return true;

    case 'red_sports_car':
    case 'blue_police_car': {
      const isPolice = item.id === 'blue_police_car';
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '......BBBB......',
          '.....OOOOOO.....',
          '....OGGGGGGO....',
          '...OGGGGGGGGO...',
          '.OORRRRRRRRRROO.',
          'OYRRRRRRRRRRRRLO',
          'ORRRWWWRRRRWWWRR',
          'OORRRRRRRRRRRROO',
          '..OO12O..OO12O..',
          '..O133O..O133O..',
          '..OOOOO..OOOOO..',
          '................',
          '................',
          '................'
        ],
        isPolice
          ? {
              O: '#0f172a',
              B: '#ef4444',
              G: '#bae6fd',
              R: '#1d4ed8',
              W: '#f8fafc',
              Y: '#fde047',
              L: '#f87171',
              '1': '#18181b',
              '2': '#94a3b8',
              '3': '#e2e8f0'
            }
          : {
              O: '#1f0707',
              B: '#dc2626',
              G: '#bae6fd',
              R: '#ef4444',
              W: '#fef08a',
              Y: '#fef08a',
              L: '#fb7185',
              '1': '#18181b',
              '2': '#cbd5e1',
              '3': '#f1f5f9'
            }
      );
      return true;
    }

    case 'luxury_cruise_ship':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OO..OO.....',
          '.....RR..RR.....',
          '....OOOOOOOO....',
          '...OWWWWWWWWO...',
          '...OWBWBWBWWO...',
          '..OOWWWWWWWWOO..',
          '..OWWBWBWBWBWO..',
          '.OOGGGGGGGGGGOO.',
          '.ONNNNNNNNNNNNO.',
          '.ONWWWWWWWWWWNO.',
          '..ONNNNNNNNNNO..',
          '...OOOOOOOOOO...',
          '..~~~~~~~~~~~~..',
          '................',
          '................'
        ],
        {
          O: '#0f172a',
          R: '#dc2626',
          W: '#f8fafc',
          B: '#38bdf8',
          G: '#facc15',
          N: '#1e3a8a',
          '~': '#0ea5e9'
        }
      );
      return true;

    case 'yacht_speedboat':
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '.......OO.......',
          '......OGGO......',
          '.....OGGGGO.....',
          '....OOWWWWOO....',
          '..OOWWWWWWWWOO..',
          '.OWWWWWWWWWWWWO.',
          '.OTTTTTTTTTTTTO.',
          '..OTTTTTTTTTTO..',
          '...OOOOOOOOOO...',
          '..~~~~~~~~~~~~..',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          O: '#0f172a',
          G: '#38bdf8',
          W: '#f8fafc',
          T: '#0284c7',
          '~': '#22d3ee'
        }
      );
      return true;

    case 'stick':
      draw16Grid(
        ctx,
        [
          '............OO..',
          '...........O12O.',
          '..........O12O..',
          '.........O12O...',
          '........O12O....',
          '.......O12O.....',
          '......O12O......',
          '.....O12O.......',
          '....O12O........',
          '...O12O.........',
          '..O12O..........',
          '.O12O...........',
          '.O2O............',
          '..O.............',
          '................',
          '................'
        ],
        { O: '#3d2611', '1': '#a87d48', '2': '#785327' }
      );
      return true;

    case 'iron_ingot':
    case 'gold_ingot': {
      const pal =
        item.id === 'gold_ingot'
          ? { O: '#6e4700', '1': '#fff899', '2': '#f7c51e', '3': '#c98808' }
          : { O: '#484d52', '1': '#ffffff', '2': '#d8dee3', '3': '#8f98a0' };
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '................',
          '......OOOOOO....',
          '....OO111112O...',
          '..OO111122223O..',
          '.O11222222333O..',
          '.O2222333333O...',
          '.O23333333OO....',
          '.O333333OO......',
          '..OOOOOO........',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        pal
      );
      return true;
    }

    case 'diamond':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOOO.....',
          '...OO111122OO...',
          '..O1111122222O..',
          '.O111222222233O.',
          '.O112222112233O.',
          '.O122221122233O.',
          '.O222222222333O.',
          '..O2222222333O..',
          '...O22223333O...',
          '....O233333O....',
          '.....O3333O.....',
          '......OOOO......',
          '................',
          '................',
          '................'
        ],
        { O: '#0a4a46', '1': '#c4fffa', '2': '#42ede0', '3': '#15a196' }
      );
      return true;

    case 'emerald':
      draw16Grid(
        ctx,
        [
          '.....OOOOOO.....',
          '....O111122O....',
          '...O11222232O...',
          '..O1121122332O..',
          '..O1211222333O..',
          '..O1222223333O..',
          '..O2222223333O..',
          '..O2222233333O..',
          '..O2223333333O..',
          '...O23333333O...',
          '....O333333O....',
          '.....OOOOOO.....',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#064a1c', '1': '#b3ffd0', '2': '#17dd62', '3': '#098a39' }
      );
      return true;

    case 'redstone':
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '......OOO.......',
          '....OO122O......',
          '...O112223O.....',
          '..O12221233O....',
          '..O222223333O...',
          '.O12223332333O..',
          '.O22333322233O..',
          '..O333322333O...',
          '...OOOO333OO....',
          '.......OOO......',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#4a0604', '1': '#ff9e99', '2': '#ed2218', '3': '#9e0c07' }
      );
      return true;

    case 'lapis_lazuli':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOO......',
          '....O11222O.....',
          '...O1122232O....',
          '..O122122333O...',
          '..O222223333O...',
          '..O222333333O...',
          '...O2333333O....',
          '....O33333O.....',
          '.....OOOOO......',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#0f2057', '1': '#82b1ff', '2': '#2962ff', '3': '#1438a6' }
      );
      return true;

    case 'flint':
      draw16Grid(
        ctx,
        [
          '................',
          '.......OOOO.....',
          '......O1122O....',
          '.....O11223O....',
          '....O122333O....',
          '...O1233333O....',
          '...O2333333O....',
          '...O233333O.....',
          '....O3333O......',
          '.....OOOO.......',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#18191c', '1': '#79818a', '2': '#4a5057', '3': '#2c3036' }
      );
      return true;

    case 'bone':
      draw16Grid(
        ctx,
        [
          '..........OOO...',
          '.........O111O..',
          '.........O1211O.',
          '..........O221O.',
          '.........O12OO..',
          '........O12O....',
          '.......O12O.....',
          '......O12O......',
          '.....O12O.......',
          '....O12O........',
          '..OO12O.........',
          '.O1122O.........',
          '.O1211O.........',
          '..OOO2O.........',
          '....OO..........',
          '................'
        ],
        { O: '#57574f', '1': '#f5f5e6', '2': '#d4d4bf' }
      );
      return true;

    case 'bone_meal':
      draw16Grid(
        ctx,
        [
          '................',
          '......OOO.......',
          '....OO112O......',
          '...O111122O.....',
          '..O11211222O....',
          '..O111211222O...',
          '.O11111212222O..',
          '.O12111122222O..',
          '..O222222222O...',
          '...OOOO222OO....',
          '.......OOO......',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#70706b', '1': '#ffffff', '2': '#dcdcd0' }
      );
      return true;

    case 'slime_ball':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOO......',
          '...OO11222OO....',
          '..O111222232O...',
          '..O112222233O...',
          '..O222212233O...',
          '..O222222333O...',
          '..O223223333O...',
          '...O3333333O....',
          '....OOOOOOO.....',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#2d5c1a', '1': '#b9ff99', '2': '#76d94c', '3': '#4ba327' }
      );
      return true;

    case 'wheat':
      draw16Grid(
        ctx,
        [
          '...........OO...',
          '..........O12O..',
          '.........O121O..',
          '........O1212O..',
          '.......O1212O...',
          '......O1212O....',
          '.....O1212O.....',
          '....O1212O......',
          '...O3212O.......',
          '..O3322O........',
          '.O333OO.........',
          '.O33O...........',
          '..OO............',
          '................',
          '................',
          '................'
        ],
        { O: '#594210', '1': '#fff078', '2': '#e3b836', '3': '#919c34' }
      );
      return true;

    case 'wheat_seeds':
    case 'pumpkin_seeds':
    case 'melon_seeds': {
      const pal =
        item.id === 'pumpkin_seeds'
          ? { O: '#6b4d23', '1': '#fff2cc', '2': '#e0be79' }
          : item.id === 'melon_seeds'
          ? { O: '#1f1f1f', '1': '#666155', '2': '#38342b' }
          : { O: '#284a12', '1': '#a2e053', '2': '#6aa829' };
      draw16Grid(
        ctx,
        [
          '................',
          '.....OO.........',
          '....O12O........',
          '....O22O..OO....',
          '.....OO..O12O...',
          '.........O22O...',
          '..OO......OO....',
          '.O12O...........',
          '.O22O....OO.....',
          '..OO....O12O....',
          '........O22O....',
          '.........OO.....',
          '................',
          '................',
          '................',
          '................'
        ],
        pal
      );
      return true;
    }

    case 'apple':
    case 'golden_apple': {
      const pal =
        item.id === 'golden_apple'
          ? { O: '#6e4700', S: '#69471e', '1': '#fff9a6', '2': '#ffd11a', '3': '#c98806' }
          : { O: '#590808', S: '#5e3b17', '1': '#ff9494', '2': '#e02828', '3': '#9e0f0f' };
      draw16Grid(
        ctx,
        [
          '........OO......',
          '.......OSSO.....',
          '.....OOOSSO.....',
          '...OO222222OO...',
          '..O2112222222O..',
          '.O211222222223O.',
          '.O222222222233O.',
          '.O222222222233O.',
          '.O222222222333O.',
          '..O2222222333O..',
          '..O3222223333O..',
          '...O33223333O...',
          '....OOO33OOO....',
          '.......OO.......',
          '................',
          '................'
        ],
        pal
      );
      return true;
    }

    case 'bread':
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '.....OOOOOO.....',
          '...OO111222OO...',
          '..O1121122222O..',
          '.O222221222333O.',
          '.O222222223333O.',
          '.O23332233333O..',
          '..O33333333OO...',
          '...OOOOOOOO.....',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#4f2f0e', '1': '#f5cf87', '2': '#d49a4c', '3': '#996424' }
      );
      return true;

    case 'steak':
    case 'porkchop': {
      const pal =
        item.id === 'porkchop'
          ? { O: '#59231f', '1': '#ffd1c9', '2': '#e88b7d', '3': '#b85a4c' }
          : { O: '#3b150e', '1': '#d98e7b', '2': '#8f3a25', '3': '#5e2112' };
      draw16Grid(
        ctx,
        [
          '................',
          '....OOOOOO......',
          '..OO111222OO....',
          '.O1112222223O...',
          '.O12222232233O..',
          '.O22223333333O..',
          '..O223333333O...',
          '...OO33333OO....',
          '.....OOOOO......',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        pal
      );
      return true;
    }

    case 'carrot':
      draw16Grid(
        ctx,
        [
          '..........OOG...',
          '.........OGGGO..',
          '........OG11G...',
          '........O22OO...',
          '.......O122O....',
          '......O1223O....',
          '.....O1223O.....',
          '....O1223O......',
          '...O2223O.......',
          '..O2233O........',
          '.O233OO.........',
          '.O33O...........',
          '..OO............',
          '................',
          '................',
          '................'
        ],
        { O: '#4a2608', G: '#45a825', '1': '#ffb74d', '2': '#f57c00', '3': '#bf5200' }
      );
      return true;

    case 'potato':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOO......',
          '...OO11222OO....',
          '..O111222222O...',
          '.O11222322233O..',
          '.O22222222333O..',
          '..O223222333O...',
          '...OO33333OO....',
          '.....OOOOO......',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#5c411e', '1': '#f0d399', '2': '#d1a358', '3': '#996f32' }
      );
      return true;

    case 'melon_slice':
      draw16Grid(
        ctx,
        [
          '................',
          '.........OO.....',
          '.......OORRO....',
          '.....OORRRRRRO..',
          '....ORRSORRRGO..',
          '...ORRRRRSRGGO..',
          '..ORRSORRRGGO...',
          '..ORRRRRGGGO....',
          '...OOGGGGGO.....',
          '.....OOOOO......',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#1f4a14', R: '#f0433c', S: '#1f1f1f', G: '#62bd3e' }
      );
      return true;

    case 'pumpkin_pie':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOOO.....',
          '...OO111222OO...',
          '..O1122222223O..',
          '.O122211222333O.',
          '.OCCCCCC333CCCO.',
          '..OCCCCC33CCCO..',
          '...OOOOOOOOOO...',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#542c0c', '1': '#f7a643', '2': '#d97818', '3': '#a8530b', C: '#e8c48b' }
      );
      return true;

    case 'spider_eye':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOOO.....',
          '...OO112222OO...',
          '..O1112223322O..',
          '..O1122233333O..',
          '.O1222PPP33333O.',
          '.O222PPWPP3333O.',
          '.O222PPPPP3333O.',
          '..O2223333333O..',
          '..O2333333333O..',
          '...OO333333OO...',
          '.....OOOOOO.....',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          O: '#2e0712',
          '1': '#e84878',
          '2': '#a8183b',
          '3': '#690b22',
          P: '#240529',
          W: '#ffb3c9'
        }
      );
      return true;

    case 'heaven_eye':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOOO.....',
          '...OOGGGGGGOO...',
          '..OG11122221GO..',
          '.OG1112222332GO.',
          '.OG122PPP2333GO.',
          '.OG22PPWPP333GO.',
          '.OG22PPYPP333GO.',
          '.OG222PPP3333GO.',
          '.OG2233333333GO.',
          '..OG33333333GO..',
          '...OOGGGGGGOO...',
          '.....OOOOOO.....',
          '................',
          '................',
          '................'
        ],
        {
          O: '#0b3847',
          G: '#ffd54f',
          '1': '#c4fffb',
          '2': '#26e8df',
          '3': '#0fa1a8',
          P: '#074454',
          W: '#ffffff',
          Y: '#fff176'
        }
      );
      return true;

    case 'cyber_blade':
      draw16Grid(
        ctx,
        [
          '.............OOO',
          '............O11O',
          '...........O121O',
          '..........O121O.',
          '.........O121O..',
          '........O121O...',
          '.......O121O....',
          '......O121O.....',
          '..OO.O121O......',
          '..O3O221O.......',
          '...O33OO........',
          '..O4O3O.........',
          '.O44O...........',
          'O44O............',
          'OOO.............',
          '................'
        ],
        { O: '#082f49', '1': '#a5f3fc', '2': '#22d3ee', '3': '#0284c7', '4': '#334155' }
      );
      return true;

    case 'quantum_pickaxe':
      draw16Grid(
        ctx,
        [
          '....OOOOOO......',
          '..OO112221OO....',
          '.O1222332211O...',
          '.O22O...OO212O..',
          '..OO...O4O.O21O.',
          '......O4O...O2O.',
          '.....O4O.....OO.',
          '....O4O.........',
          '...O4O..........',
          '..O4O...........',
          '.O4O............',
          'O4O.............',
          'OO..............',
          '................',
          '................',
          '................'
        ],
        { O: '#1e1b4b', '1': '#f0abfc', '2': '#a855f7', '3': '#22d3ee', '4': '#475569' }
      );
      return true;

    case 'energy_cell':
      draw16Grid(
        ctx,
        [
          '......OOOO......',
          '......O33O......',
          '....OOO33OOO....',
          '...O44444444O...',
          '...O41122114O...',
          '...O41222214O...',
          '...O41211214O...',
          '...O42211224O...',
          '...O42222224O...',
          '...O41122114O...',
          '...O44444444O...',
          '...O33333333O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................'
        ],
        { O: '#0c4a6e', '1': '#a5f3fc', '2': '#22d3ee', '3': '#94a3b8', '4': '#334155' }
      );
      return true;

    case 'katana_blade':
      draw16Grid(
        ctx,
        [
          '..............OO',
          '.............O1O',
          '............O12O',
          '...........O12O.',
          '..........O12O..',
          '.........O12O...',
          '........O12O....',
          '.......O12O.....',
          '......O12O......',
          '....OO22O.......',
          '...O333O........',
          '..O4O3O.........',
          '.O44O...........',
          'O44O............',
          'OOO.............',
          '................'
        ],
        { O: '#1e293b', '1': '#ffffff', '2': '#cbd5e1', '3': '#d97706', '4': '#991b1b' }
      );
      return true;

    case 'matcha_tea':
      draw16Grid(
        ctx,
        [
          '................',
          '......O..O......',
          '.....O....O.....',
          '...OOOOOOOOOO...',
          '..O3111111113O..',
          '..O3122222213O..',
          '..O3333333333O..',
          '..O4444444444O..',
          '..O4445555444O..',
          '...O44444444O...',
          '...O44444444O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#27272a', '1': '#86efac', '2': '#22c55e', '3': '#e7e5e4', '4': '#57534e', '5': '#a8a29e' }
      );
      return true;

    case 'shuriken_star':
      draw16Grid(
        ctx,
        [
          '......OOO.......',
          '......O12O......',
          '.....O112O......',
          '....OO12OO......',
          '.OOOO112O.......',
          'O11112OO2111O...',
          'O2222OOOO2221O..',
          '.OOOO.O12OOOO...',
          '.....O212O......',
          '.....O21O.......',
          '.....O2O........',
          '......O.........',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#1e293b', '1': '#f1f5f9', '2': '#64748b' }
      );
      return true;

    case 'ruby_gem':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOOO.....',
          '...OO112222OO...',
          '..O1112222232O..',
          '..O1122122333O..',
          '..O2222223333O..',
          '..O2222333333O..',
          '...O22333333O...',
          '....O333333O....',
          '.....O3333O.....',
          '......O33O......',
          '.......OO.......',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#450a0a', '1': '#fecaca', '2': '#ef4444', '3': '#991b1b' }
      );
      return true;

    case 'dragonfire_sword':
      draw16Grid(
        ctx,
        [
          '.............OOO',
          '............O11O',
          '...........O123O',
          '..........O123O.',
          '.........O123O..',
          '........O123O...',
          '.......O123O....',
          '......O123O.....',
          '..OO.O123O......',
          '..O4O233O.......',
          '...O44OO........',
          '..O5O4O.........',
          '.O55O...........',
          'O55O............',
          'OOO.............',
          '................'
        ],
        { O: '#450a0a', '1': '#fef08a', '2': '#f97316', '3': '#dc2626', '4': '#fbbf24', '5': '#292524' }
      );
      return true;

    case 'phoenix_apple':
      draw16Grid(
        ctx,
        [
          '........OO......',
          '.......OSSO.....',
          '.....OOOSSO.....',
          '...OO221122OO...',
          '..O2111222222O..',
          '.O211222233223O.',
          '.O222222333233O.',
          '.O222222222233O.',
          '.O222222222333O.',
          '..O2222222333O..',
          '..O3222223333O..',
          '...O33223333O...',
          '....OOO33OOO....',
          '.......OO.......',
          '................',
          '................'
        ],
        { O: '#7c2d12', S: '#fde047', '1': '#fef9c3', '2': '#fb7185', '3': '#e11d48' }
      );
      return true;

    case 'mermaid_pearl':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOOO.....',
          '...OO111222OO...',
          '..O1111222232O..',
          '.O111222223332O.',
          '.O122222233333O.',
          '.O222223333333O.',
          '.O222233333333O.',
          '..O2233333333O..',
          '...OO333333OO...',
          '.....OOOOOO.....',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#164e63', '1': '#ffffff', '2': '#67e8f9', '3': '#06b6d4' }
      );
      return true;

    case 'sea_trident':
      draw16Grid(
        ctx,
        [
          '.......O....OOO.',
          '......O1O..O11O.',
          '......O12OO12O..',
          '.....O.O2O12O...',
          '....O1O.O22O.O..',
          '....O12OO2OO1O..',
          '.....O222221O...',
          '......O3333O....',
          '.....O3O33O.....',
          '....O3O.........',
          '...O3O..........',
          '..O3O...........',
          '.O3O............',
          'O3O.............',
          'OO..............',
          '................'
        ],
        { O: '#0c4a6e', '1': '#a5f3fc', '2': '#22d3ee', '3': '#0284c7' }
      );
      return true;

    case 'kelp_roll':
      draw16Grid(
        ctx,
        [
          '................',
          '....OOOOOOOO....',
          '..OO33333333OO..',
          '.O311111111113O.',
          '.O311222222113O.',
          '.O312445544213O.',
          '.O312455554213O.',
          '.O311222222113O.',
          '..O3311111133O..',
          '..O3333333333O..',
          '...O33333333O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#14532d', '1': '#f8fafc', '2': '#e2e8f0', '3': '#15803d', '4': '#fb7185', '5': '#f97316' }
      );
      return true;

    case 'bumper_kart':
      draw16Grid(
        ctx,
        [
          '................',
          '......OOOO......',
          '.....O2222O.....',
          '....O233332O....',
          '..OOO111111OOO..',
          '.O441111111144O.',
          'O44411555511444O',
          'O44411111111444O',
          '.OO4444444444OO.',
          '..O66O....O66O..',
          '..O66O....O66O..',
          '...OO......OO...',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#1e293b', '1': '#ec4899', '2': '#fef08a', '3': '#38bdf8', '4': '#facc15', '5': '#ffffff', '6': '#111827' }
      );
      return true;

    case 'party_popper':
      draw16Grid(
        ctx,
        [
          '.......1.2..3...',
          '.....4..1.5..2..',
          '....1..3...4....',
          '.....OOOOO......',
          '....O55665O.....',
          '...O556655O.....',
          '..O665566O......',
          '..O65566O.......',
          '.O55665O........',
          '.O5665O.........',
          'O6555O..........',
          'O555O...........',
          'O55O............',
          'OOO.............',
          '................',
          '................'
        ],
        { O: '#422006', '1': '#ef4444', '2': '#3b82f6', '3': '#facc15', '4': '#22c55e', '5': '#f97316', '6': '#fef08a' }
      );
      return true;

    case 'moon_rover':
      draw16Grid(
        ctx,
        [
          '.........OO.....',
          '........O33O....',
          '.........OO.....',
          '....OOOO.O......',
          '...O1111OO......',
          '..O1222211OOO...',
          '.O44111111144O..',
          '.O44444444444O..',
          '..O55O.O55O.O55O',
          '..O55O.O55O.O55O',
          '...OO...OO...OO.',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#0f172a', '1': '#f8fafc', '2': '#38bdf8', '3': '#facc15', '4': '#cbd5e1', '5': '#334155' }
      );
      return true;

    case 'laser_saber':
      draw16Grid(
        ctx,
        [
          '.............OOO',
          '............O11O',
          '...........O121O',
          '..........O121O.',
          '.........O121O..',
          '........O121O...',
          '.......O121O....',
          '......O121O.....',
          '.....O121O......',
          '...OO221O.......',
          '..O333OO........',
          '..O43O..........',
          '.O44O...........',
          'O44O............',
          'OOO.............',
          '................'
        ],
        { O: '#3b0764', '1': '#ffffff', '2': '#e879f9', '3': '#cbd5e1', '4': '#334155' }
      );
      return true;

    case 'star_candy':
      draw16Grid(
        ctx,
        [
          '.......OO.......',
          '......O11O......',
          '......O12O......',
          '..OOOO1112OOOO..',
          '.O111122222221O.',
          '..O1122332222O..',
          '...O12233222O...',
          '....O222222O....',
          '...O222OO222O...',
          '..O222O..O222O..',
          '.O22OO....OO22O.',
          '.OOO........OOO.',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#78350f', '1': '#fef9c3', '2': '#facc15', '3': '#ffffff' }
      );
      return true;

    case 'arcane_staff':
      draw16Grid(
        ctx,
        [
          '..........OOOO..',
          '.........O1122O.',
          '........O112332O',
          '........O123432O',
          '........O223332O',
          '.........O2222O.',
          '........OO55OO..',
          '.......O55O.....',
          '......O55O......',
          '.....O55O.......',
          '....O55O........',
          '...O55O.........',
          '..O55O..........',
          '.O55O...........',
          'O55O............',
          'OOO.............'
        ],
        { O: '#2e1065', '1': '#ffffff', '2': '#e879f9', '3': '#a855f7', '4': '#38bdf8', '5': '#78350f' }
      );
      return true;

    case 'mana_potion':
      draw16Grid(
        ctx,
        [
          '......OOOO......',
          '......O55O......',
          '.....OO44OO.....',
          '.....O4444O.....',
          '......O44O......',
          '....OOO44OOO....',
          '...O41122114O...',
          '..O4122222214O..',
          '..O4222332224O..',
          '..O4223333224O..',
          '..O4222222224O..',
          '...O42222224O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................'
        ],
        { O: '#1e1b4b', '1': '#a5f3fc', '2': '#38bdf8', '3': '#6366f1', '4': '#e2e8f0', '5': '#a16207' }
      );
      return true;

    case 'magic_broom':
      draw16Grid(
        ctx,
        [
          '.............OO.',
          '............O11O',
          '...........O11O.',
          '..........O11O..',
          '.........O11O...',
          '........O11O....',
          '.......O11O.....',
          '......O11O......',
          '....OOO22O......',
          '..OO3322O.......',
          '.O34334O........',
          'O34343O.........',
          'O4343O..........',
          'O343O...........',
          '.OOO............',
          '................'
        ],
        { O: '#3b0764', '1': '#92400e', '2': '#c084fc', '3': '#fde047', '4': '#eab308' }
      );
      return true;

    case 'candy_cane_hammer':
      draw16Grid(
        ctx,
        [
          '...OOOOOO.......',
          '..O112211O......',
          '.O11221122O.....',
          '.O22112211O.....',
          '..OOOOOOOO......',
          '.....O11O.......',
          '.....O22O.......',
          '.....O11O.......',
          '.....O22O.......',
          '.....O11O.......',
          '.....O22O.......',
          '.....O11O.......',
          '.....O22O.......',
          '.....O11O.......',
          '......OO........',
          '................'
        ],
        { O: '#881337', '1': '#ffffff', '2': '#f43f5e' }
      );
      return true;

    case 'rainbow_lollipop':
      draw16Grid(
        ctx,
        [
          '....OOOOOO......',
          '..OO112233OO....',
          '.O1122334455O...',
          '.O2233445511O...',
          '.O3344551122O...',
          '.O4455112233O...',
          '..OO551122OO....',
          '....OOOOOO......',
          '......OO........',
          '......OO........',
          '......OO........',
          '......OO........',
          '......OO........',
          '......OO........',
          '......OO........',
          '................'
        ],
        { O: '#831843', '1': '#fb7185', '2': '#fb923c', '3': '#facc15', '4': '#4ade80', '5': '#38bdf8' }
      );
      return true;

    case 'brass_wrench_blade':
      draw16Grid(
        ctx,
        [
          '....OO....OO....',
          '...O11O..O11O...',
          '...O12OOOO21O...',
          '...OO122221OO...',
          '.....O2222O.....',
          '.....OO11OO.....',
          '......O12O......',
          '......O12O......',
          '......O12O......',
          '......O12O......',
          '......O12O......',
          '......O22O......',
          '.....O3333O.....',
          '.....OOOOOO.....',
          '................',
          '................'
        ],
        { O: '#451a03', '1': '#fde047', '2': '#d97706', '3': '#92400e' }
      );
      return true;

    case 'steam_drill_pickaxe':
      draw16Grid(
        ctx,
        [
          '...OOOOOOOOOO...',
          '..O1122222211O..',
          '.O11O333333O11O.',
          '.OO..OO44OO..OO.',
          '.......O5O......',
          '.......O4O......',
          '.......O5O......',
          '.......O4O......',
          '.......O5O......',
          '.......O4O......',
          '.......O5O......',
          '.......O4O......',
          '......O33O......',
          '.......OO.......',
          '................',
          '................'
        ],
        { O: '#1e293b', '1': '#38bdf8', '2': '#0ea5e9', '3': '#f59e0b', '4': '#b45309', '5': '#94a3b8' }
      );
      return true;

    case 'espresso_gear_brew':
    case 'pumpkin_latte':
    case 'honey_boba_tea':
      draw16Grid(
        ctx,
        [
          '.......OO.......',
          '......O11O......',
          '....OOOOOOOO....',
          '...O11111111O...',
          '...O22222222OOOO',
          '...O22333222O..O',
          '...O22222222O..O',
          '...O22333222OOOO',
          '....O222222O....',
          '....O222222O....',
          '.....OOOOOO.....',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          O: '#292524',
          '1': item.id === 'pumpkin_latte' ? '#fed7aa' : '#fef3c7',
          '2': item.id === 'espresso_gear_brew' ? '#451a03' : item.id === 'pumpkin_latte' ? '#ea580c' : '#d97706',
          '3': item.id === 'honey_boba_tea' ? '#1c1917' : '#fbbf24'
        }
      );
      return true;

    case 'frostbite_battleaxe':
      draw16Grid(
        ctx,
        [
          '..OOOOO.........',
          '.O11122O........',
          'O1122222O.......',
          'O1222322OO......',
          'O122222O4O......',
          '.O2222O4O.......',
          '..OOOO4O........',
          '.....O4O........',
          '....O4O.........',
          '...O4O..........',
          '..O4O...........',
          '.O4O............',
          'O4O.............',
          'OO..............',
          '................',
          '................'
        ],
        { O: '#082f49', '1': '#e0f2fe', '2': '#38bdf8', '3': '#ffffff', '4': '#78350f' }
      );
      return true;

    case 'glacier_helm':
      draw16Grid(
        ctx,
        [
          '.OO..........OO.',
          'O11O..OOOO..O11O',
          'O12O.O2332O.O21O',
          '.O2OO233332OO2O.',
          '..O2233333322O..',
          '..O2333OO3332O..',
          '..O233O..O332O..',
          '..O233O..O332O..',
          '...OOO....OOO...',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#0c4a6e', '1': '#f8fafc', '2': '#cbd5e1', '3': '#38bdf8' }
      );
      return true;

    case 'viking_mead':
    case 'pirate_grog':
    case 'honey_jar_drink':
    case 'ambrosia_nectar':
      draw16Grid(
        ctx,
        [
          '......OOOO......',
          '.....O4444O.....',
          '....OO1111OO....',
          '...O11111111O...',
          '...O22222222O...',
          '...O22333222O...',
          '...O22232222O...',
          '...O22222222O...',
          '...O22222222O...',
          '....O222222O....',
          '.....OOOOOO.....',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          O: '#292524',
          '1': item.id === 'pirate_grog' ? '#bef264' : '#fef3c7',
          '2':
            item.id === 'pirate_grog'
              ? '#65a30d'
              : item.id === 'ambrosia_nectar'
              ? '#fde047'
              : '#f59e0b',
          '3': item.id === 'ambrosia_nectar' ? '#38bdf8' : '#fef08a',
          '4': '#92400e'
        }
      );
      return true;

    case 'dino_claw_blade':
    case 'cutlass_sabre':
    case 'anubis_khopesh':
    case 'stinger_rapier':
    case 'amethyst_greatsword':
      draw16Grid(
        ctx,
        [
          '.............OOO',
          '............O11O',
          '...........O122O',
          '..........O122O.',
          '.........O122O..',
          '........O122O...',
          '.......O122O....',
          '......O122O.....',
          '...OOO122O......',
          '...O3O22O.......',
          '....O33O........',
          '...O4O3O........',
          '..O44O..........',
          '.O44O...........',
          '.OOO............',
          '................'
        ],
        {
          O: '#18181b',
          '1': '#ffffff',
          '2':
            item.id === 'dino_claw_blade'
              ? '#facc15'
              : item.id === 'cutlass_sabre'
              ? '#94a3b8'
              : item.id === 'anubis_khopesh'
              ? '#fbbf24'
              : item.id === 'stinger_rapier'
              ? '#fde047'
              : '#c084fc',
          '3': item.id === 'amethyst_greatsword' ? '#7e22ce' : '#d97706',
          '4': '#57534e'
        }
      );
      return true;

    case 'fossil_excavator_pick':
    case 'sandstorm_pickaxe':
    case 'crystal_resonance_pick':
      draw16Grid(
        ctx,
        [
          '...OOOOOOOOO....',
          '..O112222211O...',
          '.O12O..O3O..21O.',
          '.OO....O3O...OO.',
          '.......O3O......',
          '.......O3O......',
          '.......O3O......',
          '.......O3O......',
          '.......O3O......',
          '.......O3O......',
          '.......O3O......',
          '.......O3O......',
          '......O44O......',
          '.......OO.......',
          '................',
          '................'
        ],
        {
          O: '#1c1917',
          '1': '#f8fafc',
          '2':
            item.id === 'fossil_excavator_pick'
              ? '#d6c69c'
              : item.id === 'sandstorm_pickaxe'
              ? '#fbbf24'
              : '#f472b6',
          '3': '#78350f',
          '4': '#38bdf8'
        }
      );
      return true;

    case 'amber_drumstick':
      draw16Grid(
        ctx,
        [
          '................',
          '.....OOOOO......',
          '...OO11222OO....',
          '..O112222222O...',
          '..O122222223O...',
          '..O222222233O...',
          '...O2222333OO...',
          '....OO233OO4O...',
          '......OOO44O....',
          '........O4O4O...',
          '.........OOO....',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#451a03', '1': '#fed7aa', '2': '#ea580c', '3': '#9a3412', '4': '#f5f5f4' }
      );
      return true;

    case 'flintlock_blaster':
      draw16Grid(
        ctx,
        [
          '................',
          '................',
          '..OOOOOOOOOOO...',
          '.O11111111122O..',
          '.O11111111111O..',
          '..OOOOOO3333O...',
          '......O3333O....',
          '......O33O2O....',
          '.....O33O.......',
          '....O33O........',
          '....O3O.........',
          '.....O..........',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#18181b', '1': '#64748b', '2': '#fbbf24', '3': '#78350f' }
      );
      return true;

    case 'scarab_amulet_apple':
      draw16Grid(
        ctx,
        [
          '.......OO.......',
          '......O33O......',
          '....OOO33OOO....',
          '..OO11122111OO..',
          '.O111224422111O.',
          '.O122244442221O.',
          '.O122243342221O.',
          '..O2222442222O..',
          '...O22222222O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#451a03', '1': '#fef08a', '2': '#f59e0b', '3': '#1d4ed8', '4': '#14b8a6' }
      );
      return true;

    case 'bamboo_bo_staff':
      draw16Grid(
        ctx,
        [
          '.............OO.',
          '............O12O',
          '...........O12O.',
          '..........O33O..',
          '.........O12O...',
          '........O12O....',
          '.......O33O.....',
          '......O12O......',
          '.....O12O.......',
          '....O33O........',
          '...O12O.........',
          '..O12O..........',
          '.O33O...........',
          'O12O............',
          '.OO.............',
          '................'
        ],
        { O: '#14532d', '1': '#86efac', '2': '#22c55e', '3': '#fef08a' }
      );
      return true;

    case 'panda_baozi':
      draw16Grid(
        ctx,
        [
          '...OO......OO...',
          '..O22O....O22O..',
          '...OOOOOO.OOO...',
          '..O1111111111O..',
          '.O112211112211O.',
          '.O112111111211O.',
          '.O111112211111O.',
          '..O1111111111O..',
          '...OOOOOOOOOO...',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#57534e', '1': '#f8fafc', '2': '#111827' }
      );
      return true;

    case 'reaper_scythe':
      draw16Grid(
        ctx,
        [
          '...OOOOOOOOOO...',
          '..O1112222222O..',
          '.O112222333OO...',
          '.O122O...O3O....',
          '..OO....O3O.....',
          '.......O3O......',
          '......O3O.......',
          '.....O3O........',
          '....O3O.........',
          '...O3O..........',
          '..O3O...........',
          '.O3O............',
          'O3O.............',
          'OO..............',
          '................',
          '................'
        ],
        { O: '#0f172a', '1': '#e0f2fe', '2': '#38bdf8', '3': '#312e81' }
      );
      return true;

    case 'vampire_candy_corn':
    case 'rock_candy_shard':
      draw16Grid(
        ctx,
        [
          '.......OO.......',
          '......O11O......',
          '.....O1111O.....',
          '.....O2222O.....',
          '....O222222O....',
          '....O222222O....',
          '...O33333333O...',
          '...O33333333O...',
          '....OOOOOOOO....',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          O: '#2e1065',
          '1': '#ffffff',
          '2': item.id === 'vampire_candy_corn' ? '#f97316' : '#e879f9',
          '3': item.id === 'vampire_candy_corn' ? '#facc15' : '#a855f7'
        }
      );
      return true;

    case 'royal_jelly_bread':
      draw16Grid(
        ctx,
        [
          '................',
          '....OOOOOOOO....',
          '..OO33333333OO..',
          '.O311111111113O.',
          '.O312222222213O.',
          '.O312233332213O.',
          '.O311222222113O.',
          '..O3333333333O..',
          '...OOOOOOOOOO...',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        { O: '#78350f', '1': '#fef08a', '2': '#f59e0b', '3': '#d97706' }
      );
      return true;

    case 'mjolnir_thunder_hammer':
      draw16Grid(
        ctx,
        [
          '..OOOOOOOOOO....',
          '.O1112222111O...',
          '.O1223333221O...',
          '.O1222222221O...',
          '..OOOOOOOOOO....',
          '......O4O.......',
          '......O4O.......',
          '......O4O.......',
          '......O4O.......',
          '......O4O.......',
          '......O4O.......',
          '......O4O.......',
          '.....O33O.......',
          '......OO........',
          '................',
          '................'
        ],
        { O: '#0f172a', '1': '#e2e8f0', '2': '#64748b', '3': '#38bdf8', '4': '#78350f' }
      );
      return true;

    default:
      return false;
  }
}

export function getItemIconDataUrl(
  item: Omit<InventoryItem, 'count'> & { count?: number }
): string {
  ensureCacheFresh();

  const cacheKey = `${item.id}|${item.blockType || ''}|${item.type}|${item.iconColor || ''}|${
    item.eggSecondaryColor || ''
  }`;
  const cached = iconCache.get(cacheKey);
  if (cached) return cached;

  const { canvas, ctx } = create48Canvas();

  // Render genuine block icons (even for coal_ore / iron_ore which have blockType set)
  if (item.blockType) {
    drawSpecialBlockIcon(ctx, item.blockType);
  } else if (!drawSpecialNonBlockItem(ctx, item)) {
    // Fallback solid isometric swatch using item's iconColor
    drawSolidIsoColorBox(
      ctx,
      item.iconColor || '#9e9e9e',
      item.iconColor || '#757575',
      item.iconColor || '#555555',
      24,
      8,
      14,
      8,
      16
    );
  }

  const dataUrl = canvas.toDataURL();
  iconCache.set(cacheKey, dataUrl);
  return dataUrl;
}
