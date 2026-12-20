import * as THREE from 'three';
import { BlockType } from '../types';

export function registerModBlockTextures(
  textures: Map<string, THREE.CanvasTexture>,
  createCanvas: (draw: (ctx: CanvasRenderingContext2D) => void) => THREE.CanvasTexture
) {
  // 1. Cyber Neon Tech Mod
  textures.set(
    'neon_cyan_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#071426';
      ctx.fillRect(0, 0, 16, 16);
      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillRect(2, 13, 12, 1);
      ctx.fillRect(2, 2, 1, 12);
      ctx.fillRect(13, 2, 1, 12);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'cyber_core_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#140b29';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#3b0764';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(0, 7, 16, 2);
      ctx.fillRect(7, 0, 2, 16);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(2, 2, 4, 4);
      ctx.fillRect(10, 2, 4, 4);
      ctx.fillRect(2, 10, 4, 4);
      ctx.fillRect(10, 10, 4, 4);
      ctx.fillStyle = '#fdf4ff';
      ctx.fillRect(6, 6, 4, 4);
    })
  );

  textures.set(
    'plasma_glass',
    createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.24)';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.92)';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(2, 2, 3, 1);
      ctx.fillRect(2, 3, 1, 2);
      ctx.fillRect(10, 10, 2, 2);
      ctx.fillRect(12, 9, 1, 1);
    })
  );

  // 2. Japanese Zen Craft Mod
  textures.set(
    'tatami_mat_top',
    createCanvas((ctx) => {
      ctx.fillStyle = '#a3b15e';
      ctx.fillRect(0, 0, 16, 16);
      for (let y = 1; y < 15; y++) {
        for (let x = 2; x < 14; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#b7c673' : '#96a552';
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Woven dark green/indigo brocade borders on left & right
      ctx.fillStyle = '#1b4332';
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      ctx.fillStyle = '#d4af37';
      for (let y = 1; y < 16; y += 3) {
        ctx.fillRect(0, y, 1, 1);
        ctx.fillRect(15, y, 1, 1);
      }
    })
  );

  textures.set(
    'tatami_mat_side',
    createCanvas((ctx) => {
      ctx.fillStyle = '#9aa858';
      ctx.fillRect(0, 0, 16, 4);
      ctx.fillStyle = '#c8a96e';
      ctx.fillRect(0, 4, 16, 12);
      ctx.fillStyle = '#9c7840';
      for (let x = 0; x < 16; x += 2) {
        ctx.fillRect(x, 6, 1, 8);
      }
    })
  );

  textures.set(
    'shoji_screen',
    createCanvas((ctx) => {
      ctx.fillStyle = '#fdf8ef';
      ctx.fillRect(0, 0, 16, 16);
      // Warm cedar wood frame and classic kumiko lattice
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      ctx.fillStyle = '#7b4f2e';
      ctx.fillRect(5, 2, 1, 12);
      ctx.fillRect(10, 2, 1, 12);
      ctx.fillRect(2, 5, 12, 1);
      ctx.fillRect(2, 10, 12, 1);
      ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'bamboo_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(0, 0, 16, 16);
      const stalks = [0, 4, 8, 12];
      for (const sx of stalks) {
        ctx.fillStyle = '#65a30d';
        ctx.fillRect(sx, 0, 3, 16);
        ctx.fillStyle = '#84cc16';
        ctx.fillRect(sx + 1, 0, 1, 16);
        ctx.fillStyle = '#365314';
        ctx.fillRect(sx + 3, 0, 1, 16);
      }
      // Bamboo joints
      ctx.fillStyle = '#bef264';
      ctx.fillRect(0, 4, 8, 1);
      ctx.fillRect(8, 9, 8, 1);
      ctx.fillRect(0, 13, 8, 1);
      ctx.fillStyle = '#365314';
      ctx.fillRect(0, 5, 8, 1);
      ctx.fillRect(8, 10, 8, 1);
      ctx.fillRect(0, 14, 8, 1);
    })
  );

  // 3. Dragon Flame Mod
  textures.set(
    'dragon_scale_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#1f0c24';
      ctx.fillRect(0, 0, 16, 16);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const ox = col * 4 + (row % 2 === 0 ? 0 : 2);
          const oy = row * 4;
          ctx.fillStyle = '#4c1d95';
          ctx.fillRect(ox % 16, oy, 3, 3);
          ctx.fillStyle = '#991b1b';
          ctx.fillRect((ox + 1) % 16, oy + 1, 2, 1);
          ctx.fillStyle = '#f97316';
          ctx.fillRect((ox + 1) % 16, oy, 1, 1);
        }
      }
    })
  );

  textures.set(
    'blaze_forge_brick',
    createCanvas((ctx) => {
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(7, 0, 1, 7);
      ctx.fillRect(3, 8, 1, 8);
      ctx.fillRect(11, 8, 1, 8);
      // Dark iron bricks
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, 7, 7);
      ctx.fillRect(8, 0, 8, 7);
      ctx.fillRect(0, 8, 3, 8);
      ctx.fillRect(4, 8, 7, 8);
      ctx.fillRect(12, 8, 4, 8);
      // Glowing highlights inside bricks
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(1, 1, 5, 5);
      ctx.fillRect(9, 1, 6, 5);
      ctx.fillRect(5, 9, 5, 6);
    })
  );

  textures.set(
    'ruby_ore',
    createCanvas((ctx) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, 16, 16);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#686868' : '#8a8a8a';
        ctx.fillRect((i * 7) % 16, (i * 11) % 16, 2, 1);
      }
      // Bright crimson ruby shards
      const shards = [
        [3, 3],
        [10, 4],
        [6, 9],
        [11, 11],
        [2, 12]
      ];
      for (const [sx, sy] of shards) {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(sx, sy, 3, 3);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx, sy, 2, 2);
        ctx.fillStyle = '#fecaca';
        ctx.fillRect(sx, sy, 1, 1);
      }
    })
  );

  // 4. Atlantis Abyss Mod
  textures.set(
    'abyssal_coral_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(1, 1, 14, 14);
      // Coral pink & luminous aqua polyps
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(2, 3, 4, 4);
      ctx.fillRect(10, 9, 4, 4);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(3, 4, 2, 2);
      ctx.fillRect(11, 10, 2, 2);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(9, 2, 4, 4);
      ctx.fillRect(3, 10, 4, 3);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(10, 3, 2, 2);
    })
  );

  textures.set(
    'trident_altar_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0f3c52';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 0, 2, 16);
      ctx.fillRect(14, 0, 2, 16);
      // Glowing cyan trident emblem
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(7, 3, 2, 10);
      ctx.fillRect(4, 3, 2, 5);
      ctx.fillRect(10, 3, 2, 5);
      ctx.fillRect(4, 7, 8, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 3, 2, 3);
    })
  );

  // 5. Sports Car & Highway Mod
  textures.set(
    'asphalt_road_block_top',
    createCanvas((ctx) => {
      ctx.fillStyle = '#262930';
      ctx.fillRect(0, 0, 16, 16);
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#1f2228' : '#31353e';
        ctx.fillRect((i * 5) % 16, (i * 9) % 16, 1, 1);
      }
      // Crisp shoulder white lines
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(1, 0, 1, 16);
      ctx.fillRect(14, 0, 1, 16);
      // Center dashed yellow highway stripe
      ctx.fillStyle = '#facc15';
      ctx.fillRect(7, 1, 2, 5);
      ctx.fillRect(7, 10, 2, 5);
    })
  );

  textures.set(
    'asphalt_road_block_side',
    createCanvas((ctx) => {
      ctx.fillStyle = '#2a2d35';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillStyle = '#181a20';
      ctx.fillRect(0, 14, 16, 2);
    })
  );

  textures.set(
    'road_guardrail_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 16, 16);
      // Corrugated steel rail bands
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 2, 16, 4);
      ctx.fillRect(0, 10, 16, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 2, 16, 1);
      ctx.fillRect(0, 10, 16, 1);
      // Safety orange-white hazard reflectors
      ctx.fillStyle = '#f97316';
      ctx.fillRect(2, 6, 4, 4);
      ctx.fillRect(10, 6, 4, 4);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(3, 7, 2, 2);
      ctx.fillRect(11, 7, 2, 2);
    })
  );

  // 6. Luxury Cruise Ship Mod
  textures.set(
    'harbor_pier_wood',
    createCanvas((ctx) => {
      ctx.fillStyle = '#854d0e';
      ctx.fillRect(0, 0, 16, 16);
      for (let y = 0; y < 16; y += 4) {
        ctx.fillStyle = '#a16207';
        ctx.fillRect(0, y, 16, 3);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(0, y, 16, 1);
        ctx.fillStyle = '#422006';
        ctx.fillRect(0, y + 3, 16, 1);
      }
      // Brass marine rivets
      ctx.fillStyle = '#fde047';
      ctx.fillRect(2, 1, 1, 1);
      ctx.fillRect(13, 1, 1, 1);
      ctx.fillRect(2, 9, 1, 1);
      ctx.fillRect(13, 9, 1, 1);
    })
  );

  textures.set(
    'buoy_beacon_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 16, 16);
      // White maritime safety bands
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 5, 16, 3);
      ctx.fillRect(0, 11, 16, 2);
      // Glowing amber harbor beacon lantern core
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(5, 1, 6, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(6, 2, 4, 2);
    })
  );

  // 7. Amusement Park Mod (mod_amusement_park)
  textures.set(
    'bounce_pad_block_top',
    createCanvas((ctx) => {
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(7, 4, 2, 8);
      ctx.fillRect(5, 6, 6, 2);
      ctx.fillRect(6, 5, 4, 1);
    })
  );

  textures.set(
    'bounce_pad_block_side',
    createCanvas((ctx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(0, 0, 16, 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 4, 16, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(2, 8, 2, 5);
      ctx.fillRect(7, 8, 2, 5);
      ctx.fillRect(12, 8, 2, 5);
    })
  );

  textures.set(
    'speed_boost_pad',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(1, 1, 14, 14);
      // Glowing cyan & gold boost chevrons
      const chevrons = [
        [2, '#22d3ee'],
        [7, '#facc15'],
        [12, '#38bdf8']
      ] as const;
      for (const [cy, col] of chevrons) {
        ctx.fillStyle = col;
        ctx.fillRect(6, cy, 4, 1);
        ctx.fillRect(4, cy + 1, 3, 1);
        ctx.fillRect(9, cy + 1, 3, 1);
        ctx.fillRect(3, cy + 2, 2, 1);
        ctx.fillRect(11, cy + 2, 2, 1);
      }
    })
  );

  textures.set(
    'confetti_party_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      const dots: [number, number, string][] = [
        [2, 2, '#ef4444'],
        [6, 3, '#3b82f6'],
        [11, 2, '#10b981'],
        [4, 7, '#ec4899'],
        [9, 6, '#f59e0b'],
        [12, 8, '#8b5cf6'],
        [3, 11, '#06b6d4'],
        [7, 12, '#f43f5e'],
        [11, 12, '#22c55e'],
        [6, 9, '#eab308']
      ];
      for (const [dx, dy, col] of dots) {
        ctx.fillStyle = col;
        ctx.fillRect(dx, dy, 2, 2);
      }
    })
  );

  // 8. Space Galaxy Mod (mod_space_galaxy)
  textures.set(
    'moon_cheese_stone',
    createCanvas((ctx) => {
      ctx.fillStyle = '#e5d388';
      ctx.fillRect(0, 0, 16, 16);
      for (let i = 0; i < 32; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f0e29e' : '#d8c26d';
        ctx.fillRect((i * 5) % 16, (i * 11) % 16, 2, 1);
      }
      // Lunar cheese craters
      const craters = [
        [2, 2, 4],
        [9, 3, 3],
        [5, 9, 4],
        [11, 10, 3]
      ];
      for (const [cx, cy, sz] of craters) {
        ctx.fillStyle = '#b79e43';
        ctx.fillRect(cx, cy, sz, sz);
        ctx.fillStyle = '#9c832f';
        ctx.fillRect(cx + 1, cy + 1, Math.max(1, sz - 2), Math.max(1, sz - 2));
      }
    })
  );

  textures.set(
    'starlight_prism_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#f0abfc';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 4, 2, 8);
      ctx.fillRect(4, 7, 8, 2);
    })
  );

  textures.set(
    'nebula_crystal_glass',
    createCanvas((ctx) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.36)';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = 'rgba(196, 181, 253, 0.92)';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(0, 0, 1, 16);
      ctx.fillRect(15, 0, 1, 16);
      ctx.fillStyle = 'rgba(244, 114, 182, 0.65)';
      ctx.fillRect(3, 4, 3, 2);
      ctx.fillRect(9, 9, 4, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(4, 3, 1, 1);
      ctx.fillRect(11, 5, 1, 1);
      ctx.fillRect(6, 12, 1, 1);
    })
  );

  // 9. Arcane Magic Mod (mod_arcane_magic)
  textures.set(
    'arcane_rune_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#1e1035';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#3b0764';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillRect(2, 13, 12, 1);
      ctx.fillRect(2, 2, 1, 12);
      ctx.fillRect(13, 2, 1, 12);
      // Arcane diamond & sigil glyph
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(7, 4, 2, 8);
      ctx.fillRect(4, 7, 8, 2);
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#fdf4ff';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'healing_crystal_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#059669';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(3, 3, 10, 10);
      // Radiant medical/vitality cross
      ctx.fillStyle = '#d1fae5';
      ctx.fillRect(7, 4, 2, 8);
      ctx.fillRect(4, 7, 8, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'levitation_cloud_pad',
    createCanvas((ctx) => {
      ctx.fillStyle = '#dff2ff';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 2, 6, 4);
      ctx.fillRect(8, 5, 5, 4);
      ctx.fillRect(3, 9, 8, 4);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(6, 6, 4, 2);
    })
  );

  // 10. Candy Kingdom Mod (mod_candy_kingdom)
  textures.set(
    'strawberry_wafer_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(0, 2, 16, 3);
      ctx.fillRect(0, 8, 16, 3);
      ctx.fillRect(0, 13, 16, 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, 5, 16, 3);
      ctx.fillStyle = '#f9a8d4';
      for (let x = 1; x < 16; x += 4) {
        ctx.fillRect(x, 0, 1, 16);
      }
    })
  );

  textures.set(
    'rainbow_sugar_block',
    createCanvas((ctx) => {
      const bands = ['#fb7185', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#c084fc'];
      for (let y = 0; y < 16; y++) {
        ctx.fillStyle = bands[Math.floor((y * bands.length) / 16) % bands.length];
        ctx.fillRect(0, y, 16, 1);
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(2, 2, 2, 2);
      ctx.fillRect(10, 5, 2, 2);
      ctx.fillRect(5, 10, 2, 2);
      ctx.fillRect(12, 12, 2, 2);
    })
  );

  textures.set(
    'marshmallow_bounce_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(0, 12, 16, 4);
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 4, 4, 2);
      ctx.fillRect(9, 6, 3, 2);
    })
  );

  // 11. Steampunk Clockwork Mod
  textures.set(
    'brass_gear_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(1, 1, 14, 14);
      // Riveted brass frame
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(1, 1, 2, 2);
      ctx.fillRect(13, 1, 2, 2);
      ctx.fillRect(1, 13, 2, 2);
      ctx.fillRect(13, 13, 2, 2);
      // Gear teeth & center axle
      ctx.fillStyle = '#451a03';
      ctx.fillRect(5, 3, 6, 10);
      ctx.fillRect(3, 5, 10, 6);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#292524';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'steam_vent_pad_top',
    createCanvas((ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(4, 5, 8, 2);
      ctx.fillRect(4, 9, 8, 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(5, 6, 2, 1);
      ctx.fillRect(9, 10, 2, 1);
    })
  );

  textures.set(
    'steam_vent_pad_side',
    createCanvas((ctx) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, 16, 3);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(2, 6, 12, 7);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(4, 8, 8, 3);
    })
  );

  textures.set(
    'clockwork_lantern',
    createCanvas((ctx) => {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(7, 3, 2, 10);
      ctx.fillRect(3, 7, 10, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, 6, 1, 1);
      ctx.fillRect(9, 9, 1, 1);
    })
  );

  // 12. Frost & Viking Citadel Mod
  textures.set(
    'frost_brick_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(7, 0, 1, 7);
      ctx.fillRect(15, 8, 1, 7);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(1, 1, 5, 5);
      ctx.fillRect(9, 1, 6, 5);
      ctx.fillRect(1, 9, 13, 5);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(2, 2, 3, 2);
      ctx.fillRect(10, 10, 3, 2);
    })
  );

  textures.set(
    'glacial_crystal_lamp',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, 0, 2, 2);
      ctx.fillRect(14, 0, 2, 2);
      ctx.fillRect(0, 14, 2, 2);
      ctx.fillRect(14, 14, 2, 2);
    })
  );

  textures.set(
    'slippery_glacier_pad',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(3, 4, 8, 2);
      ctx.fillRect(5, 8, 8, 2);
      ctx.fillRect(2, 12, 7, 2);
    })
  );

  // 13. Jurassic Dino Fossils Mod
  textures.set(
    'fossil_limestone_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#d6c69c';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#c4b181';
      ctx.fillRect(2, 2, 4, 3);
      ctx.fillRect(11, 11, 3, 3);
      // Fossil skull/bone spiral imprint
      ctx.fillStyle = '#f5f5f4';
      ctx.fillRect(4, 5, 8, 6);
      ctx.fillRect(5, 4, 6, 8);
      ctx.fillStyle = '#78716c';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#f5f5f4';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'amber_resin_lamp',
    createCanvas((ctx) => {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(4, 4, 4, 4);
      // Prehistoric insect silhouette
      ctx.fillStyle = '#451a03';
      ctx.fillRect(7, 7, 3, 2);
      ctx.fillRect(6, 6, 1, 1);
      ctx.fillRect(10, 6, 1, 1);
      ctx.fillRect(8, 9, 1, 2);
    })
  );

  textures.set(
    'volcanic_basalt_brick',
    createCanvas((ctx) => {
      ctx.fillStyle = '#292524';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillRect(9, 1, 6, 6);
      ctx.fillRect(1, 9, 6, 6);
      ctx.fillRect(9, 9, 6, 6);
      // Glowing magma fissures
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(7, 2, 1, 12);
      ctx.fillRect(2, 7, 11, 1);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(7, 7, 1, 1);
    })
  );

  // 14. Pirate Treasure Cove Mod
  textures.set(
    'pirate_treasure_chest_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillRect(0, 6, 16, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(6, 5, 4, 4);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(7, 6, 2, 2);
    })
  );

  textures.set(
    'ship_cannon_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#334155';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(11, 3, 2, 2);
      ctx.fillRect(3, 11, 2, 2);
      ctx.fillRect(11, 11, 2, 2);
    })
  );

  textures.set(
    'emerald_coin_pile',
    createCanvas((ctx) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(2, 2, 4, 4);
      ctx.fillRect(9, 3, 4, 4);
      ctx.fillRect(4, 9, 4, 4);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(6, 5, 4, 4);
      ctx.fillStyle = '#6ee7b7';
      ctx.fillRect(7, 6, 2, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(11, 11, 3, 3);
    })
  );

  // 15. Pharaoh Pyramid Mod
  textures.set(
    'pharaoh_hieroglyph_stone',
    createCanvas((ctx) => {
      ctx.fillStyle = '#e6cc8f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#d4b472';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      // Gilded lapis eye-of-horus / hieroglyphs
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(3, 4, 10, 2);
      ctx.fillRect(3, 10, 10, 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(7, 7, 2, 2);
    })
  );

  textures.set(
    'sun_disk_lantern',
    createCanvas((ctx) => {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, 6, 4, 4);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(1, 1, 3, 3);
      ctx.fillRect(12, 1, 3, 3);
      ctx.fillRect(1, 12, 3, 3);
      ctx.fillRect(12, 12, 3, 3);
    })
  );

  textures.set(
    'turquoise_scarab_tile',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(6, 6, 4, 2);
    })
  );

  // 16. Panda Bamboo Sanctuary Mod
  textures.set(
    'panda_plush_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 16, 16);
      // Panda ears
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, 4, 4);
      ctx.fillRect(12, 0, 4, 4);
      // Panda eye patches
      ctx.fillRect(3, 5, 4, 4);
      ctx.fillRect(9, 5, 4, 4);
      // Bright eyes & rosy cheeks
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, 6, 2, 2);
      ctx.fillRect(10, 6, 2, 2);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(2, 10, 2, 2);
      ctx.fillRect(12, 10, 2, 2);
      // Cute nose & mouth
      ctx.fillStyle = '#111827';
      ctx.fillRect(7, 10, 2, 2);
      ctx.fillRect(6, 12, 4, 1);
    })
  );

  textures.set(
    'paper_lantern_gold',
    createCanvas((ctx) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(1, 2, 14, 12);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(7, 2, 2, 12);
      ctx.fillRect(1, 7, 14, 2);
    })
  );

  textures.set(
    'jade_bamboo_tile',
    createCanvas((ctx) => {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(1, 1, 6, 6);
      ctx.fillRect(9, 9, 6, 6);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(9, 1, 6, 6);
      ctx.fillRect(1, 9, 6, 6);
      ctx.fillStyle = '#ecfccb';
      ctx.fillRect(2, 2, 4, 1);
      ctx.fillRect(10, 10, 4, 1);
    })
  );

  // 17. Spooky Haunted Manor Mod
  textures.set(
    'haunted_purple_brick',
    createCanvas((ctx) => {
      ctx.fillStyle = '#1e1b2e';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(0, 7, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillRect(7, 0, 1, 7);
      ctx.fillRect(14, 8, 1, 7);
      ctx.fillStyle = '#312e4a';
      ctx.fillRect(1, 1, 5, 5);
      ctx.fillRect(9, 1, 6, 5);
      ctx.fillRect(1, 9, 12, 5);
    })
  );

  textures.set(
    'soul_lantern_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(5, 5, 6, 6);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(7, 6, 2, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
    })
  );

  textures.set(
    'cobweb_trap_carpet',
    createCanvas((ctx) => {
      ctx.fillStyle = '#3b0764';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(0, 0, 16, 1);
      ctx.fillRect(0, 15, 16, 1);
      ctx.fillStyle = '#f3e8ff';
      for (let i = 0; i < 16; i += 2) {
        ctx.fillRect(i, i, 2, 2);
        ctx.fillRect(14 - i, i, 2, 2);
      }
      ctx.fillRect(7, 0, 2, 16);
      ctx.fillRect(0, 7, 16, 2);
    })
  );

  // 18. Honeybee Apiary Craft Mod
  textures.set(
    'honeycomb_gold_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(2, 2, 5, 5);
      ctx.fillRect(9, 2, 5, 5);
      ctx.fillRect(2, 9, 5, 5);
      ctx.fillRect(9, 9, 5, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(10, 3, 2, 2);
      ctx.fillRect(3, 10, 2, 2);
      ctx.fillRect(10, 10, 2, 2);
    })
  );

  textures.set(
    'nectar_glow_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(6, 6, 4, 4);
    })
  );

  textures.set(
    'pollen_carpet_pad',
    createCanvas((ctx) => {
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(2, 2, 4, 4);
      ctx.fillRect(10, 3, 4, 4);
      ctx.fillRect(5, 9, 5, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(11, 4, 2, 2);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(1, 13, 4, 2);
      ctx.fillRect(11, 12, 4, 3);
    })
  );

  // 19. Thunder Storm Olympus Mod
  textures.set(
    'marble_olympus_pillar',
    createCanvas((ctx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 16, 16);
      // Gold top/bottom bands
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 0, 16, 2);
      ctx.fillRect(0, 14, 16, 2);
      // Vertical fluted column shading
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(2, 2, 2, 12);
      ctx.fillRect(7, 2, 2, 12);
      ctx.fillRect(12, 2, 2, 12);
    })
  );

  textures.set(
    'lightning_coil_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(7, 2, 3, 5);
      ctx.fillRect(5, 6, 6, 2);
      ctx.fillRect(6, 8, 3, 6);
    })
  );

  textures.set(
    'storm_cloud_pad',
    createCanvas((ctx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(2, 4, 12, 2);
      ctx.fillRect(2, 10, 12, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(6, 6, 4, 4);
    })
  );

  // 20. Crystal Geode Cave Mod
  textures.set(
    'amethyst_geode_block',
    createCanvas((ctx) => {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#52525b';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(4, 4, 4, 6);
      ctx.fillRect(9, 6, 3, 5);
      ctx.fillStyle = '#fae8ff';
      ctx.fillRect(5, 5, 2, 2);
      ctx.fillRect(10, 7, 1, 2);
    })
  );

  textures.set(
    'prism_crystal_lamp',
    createCanvas((ctx) => {
      ctx.fillStyle = '#831843';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillStyle = '#fdf4ff';
      ctx.fillRect(6, 6, 4, 4);
    })
  );

  textures.set(
    'crystal_healing_tile',
    createCanvas((ctx) => {
      ctx.fillStyle = '#be185d';
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(1, 1, 14, 14);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(6, 3, 4, 10);
      ctx.fillRect(3, 6, 10, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 7, 2, 2);
    })
  );
}

export function registerModBlockMaterials(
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

  const bright = (texName: string) =>
    new THREE.MeshBasicMaterial({
      map: textures.get(texName)!,
      transparent: false,
      depthWrite: true,
      depthTest: true
    });

  materials.set('neon_cyan_block', bright('neon_cyan_block'));
  materials.set('cyber_core_block', bright('cyber_core_block'));
  materials.set(
    'plasma_glass',
    new THREE.MeshLambertMaterial({
      map: textures.get('plasma_glass')!,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      depthTest: true
    })
  );

  const tatamiTop = solid('tatami_mat_top');
  const tatamiSide = solid('tatami_mat_side');
  materials.set('tatami_mat', [tatamiSide, tatamiSide, tatamiTop, tatamiSide, tatamiSide, tatamiSide]);

  materials.set('shoji_screen', solid('shoji_screen'));
  materials.set('bamboo_block', solid('bamboo_block'));

  materials.set('dragon_scale_block', solid('dragon_scale_block'));
  materials.set('blaze_forge_brick', bright('blaze_forge_brick'));
  materials.set('ruby_ore', solid('ruby_ore'));

  materials.set('abyssal_coral_block', bright('abyssal_coral_block'));
  materials.set('trident_altar_block', bright('trident_altar_block'));

  const asphaltTop = solid('asphalt_road_block_top');
  const asphaltSide = solid('asphalt_road_block_side');
  materials.set('asphalt_road_block', [asphaltSide, asphaltSide, asphaltTop, asphaltSide, asphaltSide, asphaltSide]);
  materials.set('road_guardrail_block', solid('road_guardrail_block'));

  materials.set('harbor_pier_wood', solid('harbor_pier_wood'));
  materials.set('buoy_beacon_block', bright('buoy_beacon_block'));

  const bounceTop = solid('bounce_pad_block_top');
  const bounceSide = solid('bounce_pad_block_side');
  materials.set('bounce_pad_block', [bounceSide, bounceSide, bounceTop, bounceSide, bounceSide, bounceSide]);
  materials.set('speed_boost_pad', bright('speed_boost_pad'));
  materials.set('confetti_party_block', bright('confetti_party_block'));

  materials.set('moon_cheese_stone', solid('moon_cheese_stone'));
  materials.set('starlight_prism_block', bright('starlight_prism_block'));
  materials.set(
    'nebula_crystal_glass',
    new THREE.MeshLambertMaterial({
      map: textures.get('nebula_crystal_glass')!,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      depthTest: true
    })
  );

  materials.set('arcane_rune_block', bright('arcane_rune_block'));
  materials.set('healing_crystal_block', bright('healing_crystal_block'));
  materials.set('levitation_cloud_pad', solid('levitation_cloud_pad'));

  materials.set('strawberry_wafer_block', solid('strawberry_wafer_block'));
  materials.set('rainbow_sugar_block', bright('rainbow_sugar_block'));
  materials.set('marshmallow_bounce_block', solid('marshmallow_bounce_block'));

  // 11. Steampunk Clockwork
  materials.set('brass_gear_block', solid('brass_gear_block'));
  const steamTop = solid('steam_vent_pad_top');
  const steamSide = solid('steam_vent_pad_side');
  materials.set('steam_vent_pad', [steamSide, steamSide, steamTop, steamSide, steamSide, steamSide]);
  materials.set('clockwork_lantern', bright('clockwork_lantern'));

  // 12. Frost & Viking Citadel
  materials.set('frost_brick_block', solid('frost_brick_block'));
  materials.set('glacial_crystal_lamp', bright('glacial_crystal_lamp'));
  materials.set('slippery_glacier_pad', bright('slippery_glacier_pad'));

  // 13. Jurassic Dino Fossils
  materials.set('fossil_limestone_block', solid('fossil_limestone_block'));
  materials.set('amber_resin_lamp', bright('amber_resin_lamp'));
  materials.set('volcanic_basalt_brick', solid('volcanic_basalt_brick'));

  // 14. Pirate Treasure Cove
  materials.set('pirate_treasure_chest_block', solid('pirate_treasure_chest_block'));
  materials.set('ship_cannon_block', solid('ship_cannon_block'));
  materials.set('emerald_coin_pile', bright('emerald_coin_pile'));

  // 15. Pharaoh Pyramid
  materials.set('pharaoh_hieroglyph_stone', solid('pharaoh_hieroglyph_stone'));
  materials.set('sun_disk_lantern', bright('sun_disk_lantern'));
  materials.set('turquoise_scarab_tile', solid('turquoise_scarab_tile'));

  // 16. Panda Bamboo Sanctuary
  materials.set('panda_plush_block', solid('panda_plush_block'));
  materials.set('paper_lantern_gold', bright('paper_lantern_gold'));
  materials.set('jade_bamboo_tile', solid('jade_bamboo_tile'));

  // 17. Spooky Haunted Manor
  materials.set('haunted_purple_brick', solid('haunted_purple_brick'));
  materials.set('soul_lantern_block', bright('soul_lantern_block'));
  materials.set('cobweb_trap_carpet', solid('cobweb_trap_carpet'));

  // 18. Honeybee Apiary Craft
  materials.set('honeycomb_gold_block', solid('honeycomb_gold_block'));
  materials.set('nectar_glow_block', bright('nectar_glow_block'));
  materials.set('pollen_carpet_pad', solid('pollen_carpet_pad'));

  // 19. Thunder Storm Olympus
  materials.set('marble_olympus_pillar', solid('marble_olympus_pillar'));
  materials.set('lightning_coil_block', bright('lightning_coil_block'));
  materials.set('storm_cloud_pad', bright('storm_cloud_pad'));

  // 20. Crystal Geode Cave
  materials.set('amethyst_geode_block', solid('amethyst_geode_block'));
  materials.set('prism_crystal_lamp', bright('prism_crystal_lamp'));
  materials.set('crystal_healing_tile', bright('crystal_healing_tile'));
}
