import * as THREE from 'three';
import { MobEntity, MobType } from '../types';
import { VoxelWorld } from './world';
import { soundManager } from './audio';
import { isVipActive } from '../utils/googleAuth';
import { buildSeraphimBossModel, createSeraphimAssets } from './seraphimModel';
import {
  animateCelestialEntity,
  buildCelestialEntityMesh,
  isBossMobType,
  isCelestialMobType
} from './celestialEntities';

function mobHash(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 113.1 + y * 257.3 + seed * 41.7) * 43758.5453;
  return n - Math.floor(n);
}

function mobShade(hex: string, amount: number): string {
  const clean = hex.replace('#', '').padEnd(6, '0').slice(0, 6);
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function makeMobPixelMat(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  emissive: boolean = false
): THREE.Material {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;

  return emissive
    ? new THREE.MeshBasicMaterial({ map: tex })
    : new THREE.MeshLambertMaterial({ map: tex });
}

function fillMobNoise(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  baseHex: string,
  variance: number,
  seed: number
) {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const delta = (mobHash(x, y, seed) - 0.5) * 2 * variance;
      ctx.fillStyle = mobShade(baseHex, Math.round(delta));
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

export class MobManager {
  public mobs: MobEntity[] = [];
  public mobMeshes: Map<string, THREE.Group> = new Map();
  public difficulty: 'peaceful' | 'easy' | 'normal' = 'normal';
  public isPaused: boolean = false;

  private hurtMat = new THREE.MeshBasicMaterial({ color: 0xff3333 });

  // Minecraft-Authentic Pixel-Art Mob Materials
  private skeletonHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#cfcfcf', 14, 1)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#cfcfcf', 14, 2)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#dedede', 12, 3)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#b5b5b5', 10, 4)),
    makeMobPixelMat(8, 8, (c) => {
      // Classic Minecraft Skeleton Skull Front (8x8)
      fillMobNoise(c, 0, 0, 8, 8, '#d4d4d4', 14, 5);
      // Deep black eye sockets (2x2)
      c.fillStyle = '#181818';
      c.fillRect(1, 3, 2, 2);
      c.fillRect(5, 3, 2, 2);
      // Inverted-T nose cavity
      c.fillStyle = '#404040';
      c.fillRect(3, 5, 2, 1);
      // Pixel teeth jaw line
      c.fillStyle = '#1f1f1f';
      c.fillRect(1, 6, 6, 1);
      c.fillStyle = '#dcdcdc';
      c.fillRect(2, 6, 1, 1);
      c.fillRect(4, 6, 1, 1);
      c.fillRect(6, 6, 1, 1);
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#c8c8c8', 14, 6))
  ];
  private skeletonRibMat = makeMobPixelMat(8, 12, (c) => {
    c.fillStyle = '#2d2d2d';
    c.fillRect(0, 0, 8, 12);
    fillMobNoise(c, 3, 0, 2, 12, '#d4d4d4', 10, 7);
    // Clavicle & 3 rib pairs
    [1, 3, 5, 7].forEach((ry) => {
      fillMobNoise(c, 0, ry, 8, 1, '#dedede', 8, 8 + ry);
    });
    fillMobNoise(c, 0, 10, 8, 2, '#cccccc', 10, 14);
  });
  private skeletonBoneMat = makeMobPixelMat(4, 12, (c) => fillMobNoise(c, 0, 0, 4, 12, '#d0d0d0', 14, 15));

  private rabbitMat = makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#c49a6c', 18, 16));
  private rabbitHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#c49a6c', 16, 17)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#c49a6c', 16, 18)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#cca476', 14, 19)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#b58b5e', 12, 20)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#c49a6c', 16, 21);
      c.fillStyle = '#1a1a1a';
      c.fillRect(1, 3, 1, 2);
      c.fillRect(6, 3, 1, 2);
      c.fillStyle = '#ff9aa2';
      c.fillRect(3, 5, 2, 1);
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#bc9264', 16, 22))
  ];
  private rabbitEarsMat = makeMobPixelMat(4, 8, (c) => {
    fillMobNoise(c, 0, 0, 4, 8, '#c49a6c', 12, 23);
    c.fillStyle = '#f4a7b9';
    c.fillRect(1, 1, 2, 6);
  });

  // Villager pixel materials
  private villagerHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 10, (c) => fillMobNoise(c, 0, 0, 8, 10, '#bd886c', 12, 24)),
    makeMobPixelMat(8, 10, (c) => fillMobNoise(c, 0, 0, 8, 10, '#bd886c', 12, 25)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#c49074', 10, 26)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#a67358', 10, 27)),
    makeMobPixelMat(8, 10, (c) => {
      fillMobNoise(c, 0, 0, 8, 10, '#bd886c', 12, 28);
      // Iconic Villager dark unibrow
      c.fillStyle = '#472a13';
      c.fillRect(1, 3, 6, 1);
      // Emerald green eyes with white sclera
      c.fillStyle = '#ffffff';
      c.fillRect(1, 4, 1, 1);
      c.fillRect(6, 4, 1, 1);
      c.fillStyle = '#2e7d32';
      c.fillRect(2, 4, 1, 1);
      c.fillRect(5, 4, 1, 1);
      // Subtle mouth crease
      c.fillStyle = '#85563e';
      c.fillRect(3, 8, 2, 1);
    }),
    makeMobPixelMat(8, 10, (c) => fillMobNoise(c, 0, 0, 8, 10, '#b58064', 12, 29))
  ];
  private villagerNoseMat = makeMobPixelMat(4, 6, (c) => fillMobNoise(c, 0, 0, 4, 6, '#ad785d', 10, 30));
  private villagerRobeMat = makeMobPixelMat(8, 12, (c) => {
    fillMobNoise(c, 0, 0, 8, 12, '#624024', 12, 31);
    c.fillStyle = '#462b15';
    c.fillRect(3, 1, 2, 11);
    c.fillStyle = '#7e5534';
    c.fillRect(0, 10, 8, 1);
  });
  private villagerFarmerHatMat = makeMobPixelMat(8, 8, (c) => {
    fillMobNoise(c, 0, 0, 8, 8, '#d4af37', 16, 32);
    c.fillStyle = '#a17c1a';
    c.fillRect(0, 6, 8, 1);
  });
  private villagerLibrarianMat = makeMobPixelMat(8, 8, (c) => {
    fillMobNoise(c, 0, 0, 8, 8, '#c0392b', 14, 33);
    c.fillStyle = '#f1c40f';
    c.fillRect(0, 6, 8, 1);
  });
  private villagerSmithMat = makeMobPixelMat(8, 10, (c) => {
    fillMobNoise(c, 0, 0, 8, 10, '#2a2a2a', 10, 34);
    c.fillStyle = '#555555';
    c.fillRect(0, 0, 8, 1);
  });

  // Creeper Iconic Pixel Camouflage & Face
  private creeperSkinMat = makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4ba83b', 28, 35));
  private creeperHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4ba83b', 28, 36)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4ba83b', 28, 37)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#55b544', 28, 38)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#3d8f2f', 24, 39)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#4ba83b', 26, 40);
      // Iconic Minecraft Creeper Face!
      c.fillStyle = '#0f0f0f';
      c.fillRect(1, 2, 2, 2); // Left eye
      c.fillRect(5, 2, 2, 2); // Right eye
      c.fillRect(3, 4, 2, 2); // Nose bridge
      c.fillRect(2, 5, 4, 2); // Mouth upper
      c.fillRect(2, 6, 1, 2); // Left fang
      c.fillRect(5, 6, 1, 2); // Right fang
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4ba83b', 28, 41))
  ];
  private creeperFootMat = makeMobPixelMat(4, 6, (c) => {
    fillMobNoise(c, 0, 0, 4, 6, '#4ba83b', 24, 42);
    c.fillStyle = '#1b3d14';
    c.fillRect(0, 5, 1, 1);
    c.fillRect(2, 5, 1, 1);
  });

  // Zombie Iconic Pixel Materials
  private zombieHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#54823d', 16, 43)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#54823d', 16, 44)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#467032', 16, 45)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#446b31', 12, 46)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#54823d', 16, 47);
      // Classic dark hair/brow & hollow black eyes
      fillMobNoise(c, 0, 0, 8, 1, '#3d632c', 12, 48);
      c.fillStyle = '#111b0c';
      c.fillRect(1, 4, 2, 1);
      c.fillRect(5, 4, 2, 1);
      c.fillStyle = '#365826';
      c.fillRect(3, 5, 2, 1);
      c.fillStyle = '#27421b';
      c.fillRect(2, 6, 4, 1);
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4c7837', 16, 49))
  ];
  private zombieSkinMat = makeMobPixelMat(4, 12, (c) => fillMobNoise(c, 0, 0, 4, 12, '#54823d', 14, 50));
  private zombieShirtMat = makeMobPixelMat(8, 12, (c) => {
    fillMobNoise(c, 0, 0, 8, 12, '#008c99', 14, 51);
    // Torn collar & tattered patches
    c.fillStyle = '#54823d';
    c.fillRect(2, 0, 4, 1);
    c.fillRect(3, 1, 2, 1);
    c.fillStyle = '#005b63';
    c.fillRect(1, 5, 2, 2);
    c.fillRect(5, 8, 2, 2);
  });
  private zombiePantsMat = makeMobPixelMat(4, 12, (c) => {
    fillMobNoise(c, 0, 0, 4, 10, '#2a3480', 12, 52);
    fillMobNoise(c, 0, 10, 4, 2, '#3d3d3d', 10, 53);
  });

  // Pig Pixel Materials
  private pigMat = makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f09cb1', 12, 54));
  private pigHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f09cb1', 12, 55)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f09cb1', 12, 56)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f5aac0', 10, 57)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#df889e', 10, 58)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#f09cb1', 12, 59);
      // Iconic Minecraft Pig corner-set eyes (white outer, black inner)
      c.fillStyle = '#ffffff';
      c.fillRect(0, 3, 1, 1);
      c.fillRect(7, 3, 1, 1);
      c.fillStyle = '#111111';
      c.fillRect(1, 3, 1, 1);
      c.fillRect(6, 3, 1, 1);
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#e892a8', 12, 60))
  ];
  private pigSnoutMat = makeMobPixelMat(4, 3, (c) => {
    fillMobNoise(c, 0, 0, 4, 3, '#f7b2c4', 10, 61);
    c.fillStyle = '#7a3346';
    c.fillRect(0, 1, 1, 1);
    c.fillRect(3, 1, 1, 1);
  });

  // Cow Pixel Materials (Brown & White Dappled Hide)
  private cowHideMat = makeMobPixelMat(12, 10, (c) => {
    fillMobNoise(c, 0, 0, 12, 10, '#4d3528', 14, 62);
    // White cow patches
    fillMobNoise(c, 1, 1, 4, 4, '#ececec', 8, 63);
    fillMobNoise(c, 7, 5, 4, 4, '#ececec', 8, 64);
    fillMobNoise(c, 5, 1, 2, 2, '#ececec', 8, 65);
  });
  private cowHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4d3528', 14, 66)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4d3528', 14, 67)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#593e30', 12, 68)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#3f2a1f', 12, 69)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#4d3528', 14, 70);
      // Forehead white blaze
      fillMobNoise(c, 2, 0, 3, 3, '#ebebeb', 8, 71);
      // Wide-set Minecraft Cow eyes
      c.fillStyle = '#ffffff';
      c.fillRect(1, 3, 1, 1);
      c.fillRect(6, 3, 1, 1);
      c.fillStyle = '#111111';
      c.fillRect(0, 3, 1, 1);
      c.fillRect(7, 3, 1, 1);
      // Warm beige-pink muzzle
      fillMobNoise(c, 1, 5, 6, 3, '#cfb2a9', 10, 72);
      c.fillStyle = '#4a3028';
      c.fillRect(2, 6, 1, 1);
      c.fillRect(5, 6, 1, 1);
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#4d3528', 14, 73))
  ];
  private cowHornMat = makeMobPixelMat(4, 4, (c) => fillMobNoise(c, 0, 0, 4, 4, '#d7ccc8', 12, 74));

  // Sheep, Chicken, Wolf, Spider, Enderman, Iron Golem
  private sheepWoolMat = makeMobPixelMat(10, 10, (c) => fillMobNoise(c, 0, 0, 10, 10, '#f0efeb', 14, 75));
  private sheepSkinMat = makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#e3c3a3', 10, 76));
  private sheepHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#e3c3a3', 10, 77)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#e3c3a3', 10, 78)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f0efeb', 12, 79)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#d4b392', 10, 80)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#e3c3a3', 10, 81);
      // Wool bangs at top
      fillMobNoise(c, 0, 0, 8, 2, '#f0efeb', 12, 82);
      // Cute corner eyes
      c.fillStyle = '#ffffff';
      c.fillRect(1, 3, 1, 1);
      c.fillRect(6, 3, 1, 1);
      c.fillStyle = '#141414';
      c.fillRect(0, 3, 1, 1);
      c.fillRect(7, 3, 1, 1);
      // Soft pink nose
      c.fillStyle = '#e5989b';
      c.fillRect(3, 5, 2, 2);
    }),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f0efeb', 12, 83))
  ];

  private chickenWhiteMat = makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#f7f7f7', 10, 84));
  private chickenHeadMats: THREE.Material[] = [
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#f7f7f7', 10, 85)),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#f7f7f7', 10, 86)),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#ffffff', 8, 87)),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#e6e6e6', 8, 88)),
    makeMobPixelMat(6, 6, (c) => {
      fillMobNoise(c, 0, 0, 6, 6, '#f7f7f7', 10, 89);
      c.fillStyle = '#111111';
      c.fillRect(0, 2, 1, 1);
      c.fillRect(5, 2, 1, 1);
    }),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#f2f2f2', 10, 90))
  ];
  private chickenBeakMat = makeMobPixelMat(4, 4, (c) => fillMobNoise(c, 0, 0, 4, 4, '#f5a623', 12, 91));
  private chickenWattleMat = makeMobPixelMat(4, 4, (c) => fillMobNoise(c, 0, 0, 4, 4, '#d93829', 10, 92));

  private wolfFurMat = makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#bdbdbd', 16, 93));
  private wolfLightMat = makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#e6e6e6', 10, 94));
  private wolfHeadMats: THREE.Material[] = [
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#bdbdbd', 16, 95)),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#bdbdbd', 16, 96)),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#c7c7c7', 14, 97)),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#a6a6a6', 12, 98)),
    makeMobPixelMat(6, 6, (c) => {
      fillMobNoise(c, 0, 0, 6, 6, '#bdbdbd', 14, 99);
      c.fillStyle = '#ffffff';
      c.fillRect(0, 2, 1, 1);
      c.fillRect(5, 2, 1, 1);
      c.fillStyle = '#111111';
      c.fillRect(1, 2, 1, 1);
      c.fillRect(4, 2, 1, 1);
    }),
    makeMobPixelMat(6, 6, (c) => fillMobNoise(c, 0, 0, 6, 6, '#b3b3b3', 16, 100))
  ];
  private wolfDarkMat = new THREE.MeshLambertMaterial({ color: 0x2b2b2b });

  private spiderBodyMat = makeMobPixelMat(8, 8, (c) => {
    fillMobNoise(c, 0, 0, 8, 8, '#282222', 14, 101);
    c.fillStyle = '#3d3434';
    c.fillRect(2, 2, 2, 2);
    c.fillRect(5, 5, 2, 1);
  });
  private spiderHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#282222', 14, 102)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#282222', 14, 103)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#2e2727', 14, 104)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#1e1919', 10, 105)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#241e1e', 12, 106);
      // Iconic glowing crimson 8-eye spider cluster!
      c.fillStyle = '#ff1744';
      c.fillRect(1, 2, 2, 1);
      c.fillRect(5, 2, 2, 1);
      c.fillRect(2, 4, 1, 1);
      c.fillRect(5, 4, 1, 1);
      c.fillStyle = '#ff8a80';
      c.fillRect(1, 2, 1, 1);
      c.fillRect(6, 2, 1, 1);
    }, true),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#282222', 14, 107))
  ];

  private endermanMat = makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#141418', 10, 108));
  private endermanHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#141418', 10, 109)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#141418', 10, 110)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#18181f', 10, 111)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#101014', 8, 112)),
    makeMobPixelMat(8, 8, (c) => {
      fillMobNoise(c, 0, 0, 8, 8, '#141418', 10, 113);
      // Iconic glowing 3-pixel-wide magenta Enderman eyes!
      c.fillStyle = '#d946ef';
      c.fillRect(0, 4, 3, 1);
      c.fillRect(5, 4, 3, 1);
      c.fillStyle = '#f5d0fe';
      c.fillRect(1, 4, 1, 1);
      c.fillRect(6, 4, 1, 1);
    }, true),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#141418', 10, 114))
  ];

  private golemIronMat = makeMobPixelMat(8, 8, (c) => {
    fillMobNoise(c, 0, 0, 8, 8, '#d4d4cf', 14, 115);
    c.fillStyle = '#a6a69e';
    c.fillRect(0, 0, 8, 1);
    c.fillRect(0, 7, 8, 1);
    // Corner rivets
    c.fillStyle = '#8b8b84';
    c.fillRect(1, 1, 1, 1);
    c.fillRect(6, 1, 1, 1);
  });
  private golemHeadMats: THREE.Material[] = [
    makeMobPixelMat(8, 10, (c) => fillMobNoise(c, 0, 0, 8, 10, '#d4d4cf', 14, 116)),
    makeMobPixelMat(8, 10, (c) => fillMobNoise(c, 0, 0, 8, 10, '#d4d4cf', 14, 117)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#deded8', 12, 118)),
    makeMobPixelMat(8, 8, (c) => fillMobNoise(c, 0, 0, 8, 8, '#b5b5ae', 10, 119)),
    makeMobPixelMat(8, 10, (c) => {
      fillMobNoise(c, 0, 0, 8, 10, '#d4d4cf', 14, 120);
      // Heavy iron brow
      c.fillStyle = '#8f8f88';
      c.fillRect(1, 3, 6, 1);
      // Glowing crimson golem eyes
      c.fillStyle = '#1b1b1b';
      c.fillRect(1, 4, 2, 1);
      c.fillRect(5, 4, 2, 1);
      c.fillStyle = '#ef4444';
      c.fillRect(2, 4, 1, 1);
      c.fillRect(5, 4, 1, 1);
      // Moss vine creeping across forehead
      c.fillStyle = '#4c8c33';
      c.fillRect(1, 0, 2, 2);
      c.fillRect(2, 2, 1, 1);
    }),
    makeMobPixelMat(8, 10, (c) => fillMobNoise(c, 0, 0, 8, 10, '#c8c8c2', 14, 121))
  ];
  private golemChestMat = makeMobPixelMat(12, 10, (c) => {
    fillMobNoise(c, 0, 0, 12, 10, '#d4d4cf', 14, 122);
    // Riveted seams
    c.fillStyle = '#999992';
    c.fillRect(0, 4, 12, 1);
    // Creeping moss/vines over iron chest
    c.fillStyle = '#4c8c33';
    c.fillRect(1, 1, 3, 2);
    c.fillRect(2, 3, 2, 3);
    c.fillRect(8, 2, 3, 2);
    c.fillRect(9, 4, 2, 2);
    c.fillStyle = '#68b044';
    c.fillRect(2, 2, 1, 1);
    c.fillRect(9, 3, 1, 1);
  });

  // Shared Seraphim Boss materials & eye geometries (pure 3D procedural PBR/emissive)
  private seraphimAssets = createSeraphimAssets();

  public onSeraphimDefeated?: () => void;
  public seraphimProjectiles: { mesh: THREE.Mesh; velocity: THREE.Vector3; life: number }[] = [];
  private projectileGeom = new THREE.SphereGeometry(0.35, 8, 8);
  private projectileMat = new THREE.MeshBasicMaterial({ color: 0xffea00 });
  private coalGeom = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  private coalMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });

  private creeperFuseState: Map<string, { timer: number; hissed: boolean }> = new Map();
  private hurtVisualState: Map<string, boolean> = new Map();
  private tickFrame: number = 0;

  private readonly _ray = new THREE.Ray();
  private readonly _rayBox = new THREE.Box3();
  private readonly _rayCenter = new THREE.Vector3();
  private readonly _raySize = new THREE.Vector3();
  private readonly _rayHit = new THREE.Vector3();
  private readonly _yAxis = new THREE.Vector3(0, 1, 0);

  private nextMobId: number = 1;
  private spawnTimer: number = 0;

  constructor(private scene: THREE.Scene, private world: VoxelWorld) {
    // Pre-spawn some friendly rabbits and an initial night guard
    this.spawnInitialMobs();
  }

  private spawnInitialMobs() {
    for (let i = 0; i < 4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * 15;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const y = this.findSurfaceY(x, z);
      this.createMob('rabbit', x, y, z);
    }
  }

  private findSurfaceY(x: number, z: number, startY?: number): number {
    const maxY =
      typeof startY === 'number'
        ? Math.min(this.world.worldHeight, Math.max(2, Math.floor(startY)))
        : this.world.worldHeight;
    for (let y = maxY; y >= 0; y--) {
      if (this.world.getBlockDirect(x, y, z) !== 'air') {
        return y + 1;
      }
    }
    return 10;
  }

  private buildSkeletonMesh(): THREE.Group {
    const group = new THREE.Group();

    // 1. Head (0.5 x 0.5 x 0.5) with 8x8 Skeleton Skull texture
    const headGeom = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const head = new THREE.Mesh(headGeom, this.skeletonHeadMats);
    head.position.y = 1.65;
    head.name = 'head';
    group.add(head);

    // 2. Ribcage Torso
    const bodyGeom = new THREE.BoxGeometry(0.5, 0.65, 0.25);
    const body = new THREE.Mesh(bodyGeom, this.skeletonRibMat);
    body.position.y = 1.05;
    body.name = 'body';
    group.add(body);

    // 3. Arms
    const armGeom = new THREE.BoxGeometry(0.14, 0.65, 0.14);
    const leftArm = new THREE.Mesh(armGeom, this.skeletonBoneMat);
    leftArm.position.set(-0.35, 1.05, 0.15);
    leftArm.rotation.x = -Math.PI / 3;
    leftArm.name = 'arm_l';
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeom, this.skeletonBoneMat);
    rightArm.position.set(0.35, 1.05, 0.15);
    rightArm.rotation.x = -Math.PI / 3;
    rightArm.name = 'arm_r';
    group.add(rightArm);

    // 4. Legs
    const legGeom = new THREE.BoxGeometry(0.14, 0.72, 0.14);
    const leftLeg = new THREE.Mesh(legGeom, this.skeletonBoneMat);
    leftLeg.position.set(-0.14, 0.36, 0);
    leftLeg.name = 'leg_l';
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeom, this.skeletonBoneMat);
    rightLeg.position.set(0.14, 0.36, 0);
    rightLeg.name = 'leg_r';
    group.add(rightLeg);

    return group;
  }

  private buildRabbitMesh(): THREE.Group {
    const group = new THREE.Group();

    const bodyGeom = new THREE.BoxGeometry(0.35, 0.3, 0.45);
    const body = new THREE.Mesh(bodyGeom, this.rabbitMat);
    body.position.y = 0.22;
    body.name = 'body';
    group.add(body);

    const headGeom = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    const head = new THREE.Mesh(headGeom, this.rabbitHeadMats);
    head.position.set(0, 0.35, 0.22);
    head.name = 'head';

    // Long Ears
    const earGeom = new THREE.BoxGeometry(0.06, 0.24, 0.04);
    const earL = new THREE.Mesh(earGeom, this.rabbitEarsMat);
    earL.position.set(-0.07, 0.2, -0.04);
    earL.rotation.x = -0.15;
    earL.name = 'ear_l';
    head.add(earL);

    const earR = new THREE.Mesh(earGeom, this.rabbitEarsMat);
    earR.position.set(0.07, 0.2, -0.04);
    earR.rotation.x = -0.15;
    earR.name = 'ear_r';
    head.add(earR);

    group.add(head);

    const tailGeom = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const tail = new THREE.Mesh(tailGeom, this.chickenWhiteMat);
    tail.position.set(0, 0.25, -0.25);
    group.add(tail);

    const pawGeom = new THREE.BoxGeometry(0.08, 0.12, 0.12);
    const pawFL = new THREE.Mesh(pawGeom, this.rabbitMat);
    pawFL.position.set(-0.12, 0.06, 0.14);
    pawFL.name = 'paw_fl';
    group.add(pawFL);

    const pawFR = new THREE.Mesh(pawGeom, this.rabbitMat);
    pawFR.position.set(0.12, 0.06, 0.14);
    pawFR.name = 'paw_fr';
    group.add(pawFR);

    const pawBL = new THREE.Mesh(pawGeom, this.rabbitMat);
    pawBL.position.set(-0.13, 0.06, -0.14);
    pawBL.name = 'paw_bl';
    group.add(pawBL);

    const pawBR = new THREE.Mesh(pawGeom, this.rabbitMat);
    pawBR.position.set(0.13, 0.06, -0.14);
    pawBR.name = 'paw_br';
    group.add(pawBR);

    return group;
  }

  private buildVillagerMesh(profession: 'farmer' | 'librarian' | 'weaponsmith' | 'cleric' = 'farmer'): THREE.Group {
    const group = new THREE.Group();

    // 1. Head (0.5 x 0.62 x 0.5) with classic pixel unibrow & emerald eyes
    const headGeom = new THREE.BoxGeometry(0.5, 0.62, 0.5);
    const head = new THREE.Mesh(headGeom, this.villagerHeadMats);
    head.position.y = 1.7;
    head.name = 'head';

    // Iconic Villager Nose
    const noseGeom = new THREE.BoxGeometry(0.12, 0.28, 0.16);
    const nose = new THREE.Mesh(noseGeom, this.villagerNoseMat);
    nose.position.set(0, -0.08, 0.31);
    head.add(nose);

    if (profession === 'farmer') {
      const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.8), this.villagerFarmerHatMat);
      hatBrim.position.y = 0.34;
      head.add(hatBrim);
      const hatTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.2, 0.52), this.villagerFarmerHatMat);
      hatTop.position.y = 0.44;
      head.add(hatTop);
    } else if (profession === 'librarian') {
      const bookHat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.54), this.villagerLibrarianMat);
      bookHat.position.y = 0.33;
      head.add(bookHat);
    }

    group.add(head);

    // 2. Long Robe / Torso
    const robeGeom = new THREE.BoxGeometry(0.54, 0.85, 0.38);
    const robe = new THREE.Mesh(robeGeom, this.villagerRobeMat);
    robe.position.y = 1.05;
    robe.name = 'body';

    if (profession === 'weaponsmith') {
      const apron = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.7, 0.04), this.villagerSmithMat);
      apron.position.set(0, -0.05, 0.19);
      robe.add(apron);
    }
    group.add(robe);

    // 3. Folded Arms
    const sleeveGeom = new THREE.BoxGeometry(0.58, 0.22, 0.22);
    const foldedArms = new THREE.Mesh(sleeveGeom, this.villagerRobeMat);
    foldedArms.position.set(0, 1.08, 0.25);
    foldedArms.name = 'folded_arms';
    group.add(foldedArms);

    // 4. Legs
    const legGeom = new THREE.BoxGeometry(0.18, 0.65, 0.18);
    const legL = new THREE.Mesh(legGeom, this.villagerRobeMat);
    legL.position.set(-0.14, 0.32, 0);
    legL.name = 'leg_l';
    group.add(legL);

    const legR = new THREE.Mesh(legGeom, this.villagerRobeMat);
    legR.position.set(0.14, 0.32, 0);
    legR.name = 'leg_r';
    group.add(legR);

    return group;
  }

  private buildCreeperMesh(): THREE.Group {
    const group = new THREE.Group();

    // 1. Head with iconic Creeper pixel-camo & printed face
    const headGeom = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const head = new THREE.Mesh(headGeom, this.creeperHeadMats);
    head.position.y = 1.45;
    head.name = 'head';
    group.add(head);

    // 2. Torso
    const bodyGeom = new THREE.BoxGeometry(0.48, 0.65, 0.26);
    const body = new THREE.Mesh(bodyGeom, this.creeperSkinMat);
    body.position.y = 0.90;
    body.name = 'body';
    group.add(body);

    // 3. Four stubby legs
    const legGeom = new THREE.BoxGeometry(0.18, 0.32, 0.18);
    const legFL = new THREE.Mesh(legGeom, this.creeperFootMat);
    legFL.position.set(-0.15, 0.16, 0.12);
    legFL.name = 'paw_fl';
    group.add(legFL);

    const legFR = new THREE.Mesh(legGeom, this.creeperFootMat);
    legFR.position.set(0.15, 0.16, 0.12);
    legFR.name = 'paw_fr';
    group.add(legFR);

    const legBL = new THREE.Mesh(legGeom, this.creeperFootMat);
    legBL.position.set(-0.15, 0.16, -0.12);
    legBL.name = 'paw_bl';
    group.add(legBL);

    const legBR = new THREE.Mesh(legGeom, this.creeperFootMat);
    legBR.position.set(0.15, 0.16, -0.12);
    legBR.name = 'paw_br';
    group.add(legBR);

    return group;
  }

  private buildZombieMesh(): THREE.Group {
    const group = new THREE.Group();

    // 1. Head
    const headGeom = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const head = new THREE.Mesh(headGeom, this.zombieHeadMats);
    head.position.y = 1.65;
    head.name = 'head';
    group.add(head);

    // 2. Torso (Tattered cyan shirt)
    const bodyGeom = new THREE.BoxGeometry(0.5, 0.72, 0.28);
    const body = new THREE.Mesh(bodyGeom, this.zombieShirtMat);
    body.position.y = 1.05;
    body.name = 'body';
    group.add(body);

    // 3. Outstretched Arms
    const armGeom = new THREE.BoxGeometry(0.16, 0.65, 0.16);
    const armL = new THREE.Mesh(armGeom, this.zombieSkinMat);
    armL.position.set(-0.35, 1.15, 0.28);
    armL.rotation.x = -Math.PI / 2;
    armL.name = 'arm_l';
    group.add(armL);

    const armR = new THREE.Mesh(armGeom, this.zombieSkinMat);
    armR.position.set(0.35, 1.15, 0.28);
    armR.rotation.x = -Math.PI / 2;
    armR.name = 'arm_r';
    group.add(armR);

    // 4. Legs (Dark blue jeans + boots)
    const legGeom = new THREE.BoxGeometry(0.2, 0.7, 0.2);
    const legL = new THREE.Mesh(legGeom, this.zombiePantsMat);
    legL.position.set(-0.14, 0.35, 0);
    legL.name = 'leg_l';
    group.add(legL);

    const legR = new THREE.Mesh(legGeom, this.zombiePantsMat);
    legR.position.set(0.14, 0.35, 0);
    legR.name = 'leg_r';
    group.add(legR);

    return group;
  }

  private buildPigMesh(): THREE.Group {
    const group = new THREE.Group();

    const bodyGeom = new THREE.BoxGeometry(0.55, 0.5, 0.75);
    const body = new THREE.Mesh(bodyGeom, this.pigMat);
    body.position.y = 0.5;
    body.name = 'body';
    group.add(body);

    const headGeom = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const head = new THREE.Mesh(headGeom, this.pigHeadMats);
    head.position.set(0, 0.65, 0.45);
    head.name = 'head';

    const snoutGeom = new THREE.BoxGeometry(0.2, 0.14, 0.08);
    const snout = new THREE.Mesh(snoutGeom, this.pigSnoutMat);
    snout.position.set(0, -0.06, 0.23);
    head.add(snout);
    group.add(head);

    const legGeom = new THREE.BoxGeometry(0.16, 0.35, 0.16);
    const paws = [
      [-0.18, 0.18, 0.22, 'paw_fl'],
      [0.18, 0.18, 0.22, 'paw_fr'],
      [-0.18, 0.18, -0.22, 'paw_bl'],
      [0.18, 0.18, -0.22, 'paw_br']
    ] as const;

    paws.forEach(([lx, ly, lz, name]) => {
      const leg = new THREE.Mesh(legGeom, this.pigMat);
      leg.position.set(lx, ly, lz);
      leg.name = name;
      group.add(leg);
    });

    return group;
  }

  private buildCowMesh(): THREE.Group {
    const group = new THREE.Group();

    const bodyGeom = new THREE.BoxGeometry(0.65, 0.65, 0.95);
    const body = new THREE.Mesh(bodyGeom, this.cowHideMat);
    body.position.y = 0.7;
    body.name = 'body';
    group.add(body);

    const headGeom = new THREE.BoxGeometry(0.44, 0.44, 0.44);
    const head = new THREE.Mesh(headGeom, this.cowHeadMats);
    head.position.set(0, 0.95, 0.58);
    head.name = 'head';

    const hornGeom = new THREE.BoxGeometry(0.08, 0.16, 0.08);
    const hornL = new THREE.Mesh(hornGeom, this.cowHornMat);
    hornL.position.set(-0.24, 0.22, -0.05);
    head.add(hornL);
    const hornR = new THREE.Mesh(hornGeom, this.cowHornMat);
    hornR.position.set(0.24, 0.22, -0.05);
    head.add(hornR);
    group.add(head);

    const legGeom = new THREE.BoxGeometry(0.18, 0.48, 0.18);
    const paws = [
      [-0.22, 0.24, 0.32, 'paw_fl'],
      [0.22, 0.24, 0.32, 'paw_fr'],
      [-0.22, 0.24, -0.32, 'paw_bl'],
      [0.22, 0.24, -0.32, 'paw_br']
    ] as const;

    paws.forEach(([lx, ly, lz, name]) => {
      const leg = new THREE.Mesh(legGeom, this.cowHideMat);
      leg.position.set(lx, ly, lz);
      leg.name = name;
      group.add(leg);
    });

    return group;
  }

  private buildSheepMesh(): THREE.Group {
    const group = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 0.92), this.sheepWoolMat);
    body.position.y = 0.68;
    body.name = 'body';
    group.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.44), this.sheepHeadMats);
    head.position.set(0, 0.88, 0.56);
    head.name = 'head';

    const woolCrown = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.36), this.sheepWoolMat);
    woolCrown.position.set(0, 0.18, -0.04);
    head.add(woolCrown);
    group.add(head);

    const legGeom = new THREE.BoxGeometry(0.16, 0.44, 0.16);
    const paws = [
      [-0.2, 0.22, 0.28, 'paw_fl'],
      [0.2, 0.22, 0.28, 'paw_fr'],
      [-0.2, 0.22, -0.28, 'paw_bl'],
      [0.2, 0.22, -0.28, 'paw_br']
    ] as const;
    paws.forEach(([lx, ly, lz, name]) => {
      const leg = new THREE.Mesh(legGeom, this.sheepSkinMat);
      leg.position.set(lx, ly, lz);
      leg.name = name;
      group.add(leg);
    });

    return group;
  }

  private buildChickenMesh(): THREE.Group {
    const group = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.46), this.chickenWhiteMat);
    body.position.y = 0.36;
    body.name = 'body';
    group.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.24), this.chickenHeadMats);
    head.position.set(0, 0.56, 0.22);
    head.name = 'head';

    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.14), this.chickenBeakMat);
    beak.position.set(0, -0.01, 0.16);
    head.add(beak);

    const wattle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.08), this.chickenWattleMat);
    wattle.position.set(0, -0.1, 0.13);
    head.add(wattle);

    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.14), this.chickenWattleMat);
    comb.position.set(0, 0.17, 0);
    head.add(comb);
    group.add(head);

    const wingGeom = new THREE.BoxGeometry(0.06, 0.22, 0.34);
    const wingL = new THREE.Mesh(wingGeom, this.chickenWhiteMat);
    wingL.position.set(-0.21, 0.38, 0);
    wingL.name = 'wing_l';
    group.add(wingL);

    const wingR = new THREE.Mesh(wingGeom, this.chickenWhiteMat);
    wingR.position.set(0.21, 0.38, 0);
    wingR.name = 'wing_r';
    group.add(wingR);

    const legGeom = new THREE.BoxGeometry(0.06, 0.22, 0.08);
    const legL = new THREE.Mesh(legGeom, this.chickenBeakMat);
    legL.position.set(-0.09, 0.11, 0);
    legL.name = 'leg_l';
    group.add(legL);

    const legR = new THREE.Mesh(legGeom, this.chickenBeakMat);
    legR.position.set(0.09, 0.11, 0);
    legR.name = 'leg_r';
    group.add(legR);

    return group;
  }

  private buildWolfMesh(): THREE.Group {
    const group = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.78), this.wolfFurMat);
    body.position.y = 0.52;
    body.name = 'body';
    group.add(body);

    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.28), this.wolfLightMat);
    mane.position.set(0, 0.54, 0.26);
    group.add(mane);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.38), this.wolfHeadMats);
    head.position.set(0, 0.68, 0.52);
    head.name = 'head';

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.22), this.wolfLightMat);
    snout.position.set(0, -0.07, 0.24);
    head.add(snout);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), this.wolfDarkMat);
    nose.position.set(0, -0.03, 0.35);
    head.add(nose);

    const earGeom = new THREE.BoxGeometry(0.1, 0.14, 0.08);
    const earL = new THREE.Mesh(earGeom, this.wolfFurMat);
    earL.position.set(-0.13, 0.24, -0.04);
    head.add(earL);
    const earR = new THREE.Mesh(earGeom, this.wolfFurMat);
    earR.position.set(0.13, 0.24, -0.04);
    head.add(earR);
    group.add(head);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.42), this.wolfFurMat);
    tail.position.set(0, 0.58, -0.52);
    tail.rotation.x = 0.45;
    tail.name = 'tail';
    group.add(tail);

    const legGeom = new THREE.BoxGeometry(0.12, 0.36, 0.12);
    const paws = [
      [-0.14, 0.18, 0.24, 'paw_fl'],
      [0.14, 0.18, 0.24, 'paw_fr'],
      [-0.14, 0.18, -0.24, 'paw_bl'],
      [0.14, 0.18, -0.24, 'paw_br']
    ] as const;
    paws.forEach(([lx, ly, lz, name]) => {
      const leg = new THREE.Mesh(legGeom, this.wolfFurMat);
      leg.position.set(lx, ly, lz);
      leg.name = name;
      group.add(leg);
    });

    return group;
  }

  private buildSpiderMesh(): THREE.Group {
    const group = new THREE.Group();

    const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.82), this.spiderBodyMat);
    abdomen.position.set(0, 0.42, -0.42);
    abdomen.name = 'body';
    group.add(abdomen);

    const thorax = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.36), this.spiderBodyMat);
    thorax.position.set(0, 0.38, 0.12);
    group.add(thorax);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.46), this.spiderHeadMats);
    head.position.set(0, 0.4, 0.48);
    head.name = 'head';
    group.add(head);

    const legGeom = new THREE.BoxGeometry(0.78, 0.1, 0.1);
    for (let i = 0; i < 4; i++) {
      const zPos = 0.24 - i * 0.2;
      const legL = new THREE.Mesh(legGeom, this.spiderBodyMat);
      legL.position.set(-0.56, 0.28, zPos);
      legL.rotation.z = 0.35;
      legL.rotation.y = (i - 1.5) * 0.22;
      legL.name = `sleg_l_${i}`;
      group.add(legL);

      const legR = new THREE.Mesh(legGeom, this.spiderBodyMat);
      legR.position.set(0.56, 0.28, zPos);
      legR.rotation.z = -0.35;
      legR.rotation.y = -(i - 1.5) * 0.22;
      legR.name = `sleg_r_${i}`;
      group.add(legR);
    }

    return group;
  }

  private buildEndermanMesh(): THREE.Group {
    const group = new THREE.Group();

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), this.endermanHeadMats);
    head.position.y = 2.6;
    head.name = 'head';
    group.add(head);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.24), this.endermanMat);
    body.position.y = 2.0;
    body.name = 'body';
    group.add(body);

    const armGeom = new THREE.BoxGeometry(0.12, 1.45, 0.12);
    const armL = new THREE.Mesh(armGeom, this.endermanMat);
    armL.position.set(-0.32, 1.62, 0);
    armL.name = 'arm_l';
    group.add(armL);

    const armR = new THREE.Mesh(armGeom, this.endermanMat);
    armR.position.set(0.32, 1.62, 0);
    armR.name = 'arm_r';
    group.add(armR);

    const legGeom = new THREE.BoxGeometry(0.12, 1.65, 0.12);
    const legL = new THREE.Mesh(legGeom, this.endermanMat);
    legL.position.set(-0.14, 0.82, 0);
    legL.name = 'leg_l';
    group.add(legL);

    const legR = new THREE.Mesh(legGeom, this.endermanMat);
    legR.position.set(0.14, 0.82, 0);
    legR.name = 'leg_r';
    group.add(legR);

    return group;
  }

  private buildIronGolemMesh(): THREE.Group {
    const group = new THREE.Group();

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.52), this.golemHeadMats);
    head.position.y = 2.48;
    head.name = 'head';

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.16), this.golemIronMat);
    nose.position.set(0, -0.1, 0.3);
    head.add(nose);
    group.add(head);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.82, 0.62), this.golemChestMat);
    chest.position.y = 1.78;
    chest.name = 'body';
    group.add(chest);

    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.4), this.golemIronMat);
    waist.position.y = 1.22;
    group.add(waist);

    const armGeom = new THREE.BoxGeometry(0.28, 1.45, 0.32);
    const armL = new THREE.Mesh(armGeom, this.golemIronMat);
    armL.position.set(-0.74, 1.45, 0);
    armL.name = 'arm_l';
    group.add(armL);

    const armR = new THREE.Mesh(armGeom, this.golemIronMat);
    armR.position.set(0.74, 1.45, 0);
    armR.name = 'arm_r';
    group.add(armR);

    const legGeom = new THREE.BoxGeometry(0.32, 1.05, 0.34);
    const legL = new THREE.Mesh(legGeom, this.golemIronMat);
    legL.position.set(-0.26, 0.52, 0);
    legL.name = 'leg_l';
    group.add(legL);

    const legR = new THREE.Mesh(legGeom, this.golemIronMat);
    legR.position.set(0.26, 0.52, 0);
    legR.name = 'leg_r';
    group.add(legR);

    return group;
  }

  private buildSeraphimMesh(): THREE.Group {
    return buildSeraphimBossModel(this.seraphimAssets);
  }

  public createMob(
    type: MobType,
    x: number,
    y: number,
    z: number,
    profession?: 'farmer' | 'librarian' | 'weaponsmith' | 'cleric'
  ): MobEntity {
    const id = `mob_${this.nextMobId++}`;
    const isSkeleton = type === 'skeleton';
    const isVillager = type === 'villager';
    const isCreeper = type === 'creeper';
    const isZombie = type === 'zombie';
    const isSeraphim = type === 'seraphim';
    const isBoss = isBossMobType(type);

    const chosenProf = profession || (
      Math.random() < 0.35 ? 'farmer' :
      Math.random() < 0.6 ? 'librarian' :
      Math.random() < 0.85 ? 'weaponsmith' : 'cleric'
    );

    const trades = isVillager ? this.generateTradesForProfession(chosenProf) : undefined;
    const hpMap: Record<MobType, number> = {
      cosmic_god: 1200,
      sun_god: 480,
      moon_god: 450,
      seraphim: 350,
      iron_golem: 100,
      enderman: 40,
      astral_sentinel: 34,
      phoenix: 26,
      villager: 24,
      star_jelly: 22,
      skeleton: 20,
      zombie: 20,
      creeper: 20,
      solar_sprite: 18,
      lunar_wisp: 18,
      spider: 16,
      wolf: 14,
      cow: 12,
      pig: 10,
      sheep: 10,
      moon_rabbit: 8,
      rabbit: 6,
      chicken: 5
    };
    const maxHp = hpMap[type] ?? 12;

    const bossTitleMap: Partial<Record<MobType, string>> = {
      seraphim: '天界熾天使 · 塞拉芬 (Seraphim)',
      sun_god: '☀️ 太陽神 · 烈陽聖皇 (Sun God)',
      moon_god: '🌙 月球神 · 月華天尊 (Moon God)',
      cosmic_god: '🌌 宇宙萬神之主 · 創世星皇 (Supreme God)'
    };

    const entity: MobEntity = {
      id,
      type,
      position: { x, y, z },
      rotationY: Math.random() * Math.PI * 2,
      velocity: { x: 0, y: 0, z: 0 },
      health: maxHp,
      maxHealth: maxHp,
      state: 'idle',
      stateTimer: 1 + Math.random() * 2,
      attackCooldown: 0,
      hurtCooldown: 0,
      isGrounded: !isBoss && type !== 'solar_sprite' && type !== 'phoenix' && type !== 'lunar_wisp' && type !== 'star_jelly' && type !== 'astral_sentinel',
      profession: isVillager ? chosenProf : undefined,
      trades,
      bossTitle: isBoss ? bossTitleMap[type] : undefined,
      bossPhase: isBoss ? 1 : undefined,
      bossAttackTimer: isBoss ? 2.0 : undefined
    };

    let mesh: THREE.Group;
    if (isSeraphim) {
      mesh = this.buildSeraphimMesh();
      soundManager.playSeraphimSpawn();
    } else if (isCelestialMobType(type)) {
      mesh = buildCelestialEntityMesh(type);
      if (isBoss) soundManager.playSeraphimSpawn();
    } else if (isSkeleton) {
      mesh = this.buildSkeletonMesh();
    } else if (isVillager) {
      mesh = this.buildVillagerMesh(chosenProf);
    } else if (isCreeper) {
      mesh = this.buildCreeperMesh();
    } else if (isZombie) {
      mesh = this.buildZombieMesh();
    } else if (type === 'pig') {
      mesh = this.buildPigMesh();
    } else if (type === 'cow') {
      mesh = this.buildCowMesh();
    } else if (type === 'sheep') {
      mesh = this.buildSheepMesh();
    } else if (type === 'chicken') {
      mesh = this.buildChickenMesh();
    } else if (type === 'wolf') {
      mesh = this.buildWolfMesh();
    } else if (type === 'spider') {
      mesh = this.buildSpiderMesh();
    } else if (type === 'enderman') {
      mesh = this.buildEndermanMesh();
    } else if (type === 'iron_golem') {
      mesh = this.buildIronGolemMesh();
    } else {
      mesh = this.buildRabbitMesh();
    }

    mesh.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mat = Array.isArray(child.material) ? child.material[0] : child.material;
        const isGlowPart = mat instanceof THREE.MeshBasicMaterial;
        child.castShadow = !isGlowPart;
        child.receiveShadow = !isGlowPart;
      }
    });
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.mobMeshes.set(id, mesh);
    this.mobs.push(entity);

    return entity;
  }

  private generateTradesForProfession(prof: 'farmer' | 'librarian' | 'weaponsmith' | 'cleric') {
    if (prof === 'farmer') {
      return [
        { id: 't1', inputItem: 'wheat', inputCount: 8, outputItem: 'emerald', outputCount: 1 },
        { id: 't2', inputItem: 'emerald', inputCount: 1, outputItem: 'bread', outputCount: 4 },
        { id: 't3', inputItem: 'hay_block', inputCount: 1, outputItem: 'emerald', outputCount: 2 }
      ];
    } else if (prof === 'librarian') {
      return [
        { id: 't1', inputItem: 'stick', inputCount: 8, outputItem: 'emerald', outputCount: 1 },
        { id: 't2', inputItem: 'emerald', inputCount: 2, outputItem: 'bookshelf', outputCount: 1 },
        { id: 't3', inputItem: 'glass', inputCount: 4, outputItem: 'emerald', outputCount: 1 }
      ];
    } else if (prof === 'weaponsmith') {
      return [
        { id: 't1', inputItem: 'iron_ore', inputCount: 4, outputItem: 'emerald', outputCount: 1 },
        { id: 't2', inputItem: 'emerald', inputCount: 3, outputItem: 'iron_sword', outputCount: 1 },
        { id: 't3', inputItem: 'emerald', inputCount: 4, outputItem: 'iron_pickaxe', outputCount: 1 },
        { id: 't4', inputItem: 'emerald', inputCount: 6, outputItem: 'diamond_sword', outputCount: 1 }
      ];
    } else {
      return [
        { id: 't1', inputItem: 'emerald', inputCount: 2, outputItem: 'glowstone', outputCount: 4 },
        { id: 't2', inputItem: 'emerald', inputCount: 4, outputItem: 'golden_apple', outputCount: 1 },
        { id: 't3', inputItem: 'bone', inputCount: 6, outputItem: 'emerald', outputCount: 1 }
      ];
    }
  }

  public removeMob(id: string) {
    const idx = this.mobs.findIndex((m) => m.id === id);
    if (idx !== -1) {
      this.mobs.splice(idx, 1);
    }
    this.hurtVisualState.delete(id);
    const mesh = this.mobMeshes.get(id);
    if (mesh) {
      this.scene.remove(mesh);
      this.mobMeshes.delete(id);
    }
  }

  public clearAllMobs(keepBoss: boolean = false) {
    for (const [id, mesh] of this.mobMeshes.entries()) {
      const mob = this.mobs.find((m) => m.id === id);
      if (keepBoss && mob && mob.type === 'seraphim') continue;
      this.scene.remove(mesh);
      this.mobMeshes.delete(id);
      this.hurtVisualState.delete(id);
    }
    this.mobs = keepBoss ? this.mobs.filter((m) => m.type === 'seraphim') : [];
    if (!keepBoss) {
      this.clearProjectiles();
    }
  }

  public clearProjectiles() {
    for (const p of this.seraphimProjectiles) {
      this.scene.remove(p.mesh);
    }
    this.seraphimProjectiles = [];
  }

  public spawnVillageVillagers(
    villages: ({ x: number; y: number; z: number } | { centerX: number; centerZ: number; groundY: number })[]
  ) {
    const currentVillagers = this.mobs.filter((m) => m.type === 'villager').length;
    if (currentVillagers >= 24) return;

    const profs: ('farmer' | 'librarian' | 'weaponsmith' | 'cleric')[] = [
      'weaponsmith',
      'farmer',
      'librarian',
      'cleric',
      'farmer',
      'librarian'
    ];

    // Spread villagers across town center plaza, grand marketplace stalls (NE), residential street (SW), and windmill farm (SE)
    const villagerOffsets: [number, number][] = [
      [7, -6],   // Marketplace aisle (weaponsmith)
      [12, -8],  // Marketplace bakery & harvest stall (farmer)
      [7, -10],  // Marketplace library & enchanting stall (librarian)
      [-2, -2],  // Central plaza fountain (cleric)
      [8, 8],    // Grand farm & windmill (farmer)
      [-7, 6]    // Residential quarter (librarian)
    ];

    villages.forEach((v) => {
      const cx = 'centerX' in v ? v.centerX : v.x;
      const cz = 'centerZ' in v ? v.centerZ : v.z;

      villagerOffsets.forEach(([ox, oz], idx) => {
        if (this.mobs.filter((m) => m.type === 'villager').length >= 24) return;
        const vx = cx + ox;
        const vz = cz + oz;
        const hasNearby = this.mobs.some(
          (m) => m.type === 'villager' && Math.hypot(m.position.x - vx, m.position.z - vz) < 4
        );
        if (hasNearby) return;
        const vy = this.findSurfaceY(vx, vz);
        const prof = profs[idx % profs.length];
        this.createMob('villager', vx, vy, vz, prof);
      });

      // Spawn up to 2 protective Iron Golems per grand town (plaza + marketplace entrance)
      const golemSpots: [number, number][] = [
        [-1, 2],
        [4, -8]
      ];
      for (const [gox, goz] of golemSpots) {
        const currentGolems = this.mobs.filter((m) => m.type === 'iron_golem').length;
        if (currentGolems >= 6) break;
        const gx = cx + gox;
        const gz = cz + goz;
        const hasNearbyGolem = this.mobs.some(
          (m) => m.type === 'iron_golem' && Math.hypot(m.position.x - gx, m.position.z - gz) < 10
        );
        if (!hasNearbyGolem) {
          const gy = this.findSurfaceY(gx, gz);
          this.createMob('iron_golem', gx, gy, gz);
        }
      }
    });
  }

  public damageMob(
    id: string,
    damage: number,
    knockbackDir?: THREE.Vector3
  ): { died: boolean; dropItem?: string; dropCount?: number } {
    const mob = this.mobs.find((m) => m.id === id);
    if (!mob) return { died: false };

    mob.health -= damage;
    mob.hurtCooldown = 0.35;
    if (mob.type === 'seraphim') {
      soundManager.playSeraphimHurt();
    } else if (mob.type === 'villager') {
      soundManager.playVillagerNo();
    } else {
      soundManager.playHit();
    }

    // Knockback (Iron Golem has heavy knockback resistance)
    if (knockbackDir) {
      const kbMult = mob.type === 'seraphim' || mob.type === 'iron_golem' ? 1.5 : 5;
      mob.velocity.x = knockbackDir.x * kbMult;
      mob.velocity.y = mob.type === 'seraphim' ? 0.5 : 3;
      mob.velocity.z = knockbackDir.z * kbMult;
    }

    // Enderman short-range blink teleport when hurt
    if (mob.health > 0 && mob.type === 'enderman' && Math.random() < 0.65) {
      const blinkAngle = Math.random() * Math.PI * 2;
      const blinkDist = 4 + Math.random() * 4;
      const nx = mob.position.x + Math.cos(blinkAngle) * blinkDist;
      const nz = mob.position.z + Math.sin(blinkAngle) * blinkDist;
      mob.position.x = nx;
      mob.position.z = nz;
      mob.position.y = this.findSurfaceY(nx, nz);
    }

    if (mob.health <= 0) {
      // Death
      this.removeMob(id);
      if (mob.type === 'seraphim') {
        soundManager.playSeraphimDefeat();
        this.clearProjectiles();
        this.onSeraphimDefeated?.();
        return { died: true, dropItem: 'seraphim_halo_helmet', dropCount: 1 };
      }
      if (mob.type === 'sun_god') {
        return { died: true, dropItem: 'gold_block', dropCount: 8 };
      }
      if (mob.type === 'moon_god') {
        return { died: true, dropItem: 'diamond_block', dropCount: 6 };
      }
      if (mob.type === 'cosmic_god') {
        return { died: true, dropItem: 'seraphim_halo_helmet', dropCount: 1 };
      }
      if (mob.type === 'solar_sprite' || mob.type === 'phoenix') {
        return { died: true, dropItem: 'glowstone', dropCount: 2 };
      }
      if (mob.type === 'moon_rabbit' || mob.type === 'lunar_wisp') {
        return { died: true, dropItem: 'diamond', dropCount: 1 };
      }
      if (mob.type === 'star_jelly' || mob.type === 'astral_sentinel') {
        return { died: true, dropItem: 'emerald', dropCount: 2 };
      }
      if (mob.type === 'villager') {
        return { died: true, dropItem: 'emerald', dropCount: 1 };
      }
      if (mob.type === 'creeper') {
        return { died: true, dropItem: 'tnt', dropCount: 1 };
      }
      if (mob.type === 'zombie') {
        return { died: true, dropItem: Math.random() < 0.5 ? 'iron_ore' : 'porkchop', dropCount: 1 };
      }
      if (mob.type === 'spider') {
        return { died: true, dropItem: 'spider_eye', dropCount: 1 };
      }
      if (mob.type === 'enderman') {
        return { died: true, dropItem: Math.random() < 0.45 ? 'diamond' : 'emerald', dropCount: 1 };
      }
      if (mob.type === 'iron_golem') {
        return { died: true, dropItem: 'iron_ore', dropCount: 3 };
      }
      if (mob.type === 'cow') {
        return { died: true, dropItem: 'steak', dropCount: 2 };
      }
      if (mob.type === 'pig') {
        return { died: true, dropItem: 'porkchop', dropCount: 2 };
      }
      if (mob.type === 'sheep') {
        return { died: true, dropItem: 'wheat', dropCount: 2 };
      }
      if (mob.type === 'chicken') {
        return { died: true, dropItem: Math.random() < 0.5 ? 'arrow' : 'apple', dropCount: 2 };
      }
      if (mob.type === 'wolf') {
        return { died: true, dropItem: 'bone', dropCount: 2 };
      }
      const isSkeleton = mob.type === 'skeleton';
      return {
        died: true,
        dropItem: isSkeleton ? 'bone' : 'apple',
        dropCount: isSkeleton ? 2 : 1
      };
    }

    return { died: false };
  }

  public update(
    delta: number,
    playerPos: THREE.Vector3,
    onPlayerAttacked: (damage: number) => void,
    mobSpawnMultiplier: number,
    playerGameMode: 'survival' | 'creative' = 'survival'
  ) {
    if (this.isPaused) return;
    const isPlayerInvisibleToMonsters = playerGameMode === 'creative';

    // 0. Update Seraphim Holy Projectiles
    for (let pIdx = this.seraphimProjectiles.length - 1; pIdx >= 0; pIdx--) {
      const p = this.seraphimProjectiles[pIdx];
      p.life -= delta;
      p.mesh.position.addScaledVector(p.velocity, delta);

      // Hit player check (Creative players are invisible & immune to hostile projectiles)
      if (!isPlayerInvisibleToMonsters) {
        const pDist = p.mesh.position.distanceTo(playerPos);
        if (pDist < 1.35) {
          onPlayerAttacked(4); // 2 hearts damage
          soundManager.playHit();
          this.scene.remove(p.mesh);
          this.seraphimProjectiles.splice(pIdx, 1);
          continue;
        }
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.seraphimProjectiles.splice(pIdx, 1);
      }
    }

    // 1. Spawning cycle
    if (this.difficulty === 'peaceful') {
      for (let i = this.mobs.length - 1; i >= 0; i--) {
        const t = this.mobs[i].type;
        if (t === 'skeleton' || t === 'zombie' || t === 'creeper' || t === 'spider' || t === 'enderman') {
          this.removeMob(this.mobs[i].id);
        }
      }
    }

    this.spawnTimer += delta;
    if (this.spawnTimer >= 5.0) {
      this.spawnTimer = 0;
      this.trySpawnAroundPlayer(playerPos, mobSpawnMultiplier);
    }

    this.tickFrame = (this.tickFrame + 1) & 0x7fffffff;

    // 2. Update each mob AI and physics
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const mob = this.mobs[i];
      const mesh = this.mobMeshes.get(mob.id);
      if (!mesh) continue;

      // Cooldowns
      if (mob.hurtCooldown > 0) mob.hurtCooldown -= delta;
      if (mob.attackCooldown > 0) mob.attackCooldown -= delta;

      // Distance to player
      const dx = playerPos.x - mob.position.x;
      const dz = playerPos.z - mob.position.z;
      const distSq = dx * dx + dz * dz;
      const distToPlayer = Math.sqrt(distSq);
      const hostileDist = isPlayerInvisibleToMonsters ? Infinity : distToPlayer;

      const isBoss = isBossMobType(mob.type);
      // Despawn if way too far (never despawn Bosses or Iron Golem!)
      if (distToPlayer > 85 && !isBoss && mob.type !== 'iron_golem') {
        this.removeMob(mob.id);
        continue;
      }

      // Hurt visual tinting (only traverse mesh when hurt state transitions)
      const isHurt = mob.hurtCooldown > 0;
      const wasHurt = this.hurtVisualState.get(mob.id) ?? false;
      if (isHurt !== wasHurt) {
        this.hurtVisualState.set(mob.id, isHurt);
        this.applyHurtEffect(mesh, isHurt);
      }

      // Throttle distant non-boss mobs (> 30 blocks) to half-rate updates with doubled step
      const isDistant = distSq > 900 && !isBoss;
      if (isDistant && ((i + this.tickFrame) & 1) === 1) {
        continue;
      }
      const stepDelta = isDistant ? delta * 2 : delta;

      // AI Decision Logic (Hostile monsters cannot see players in Creative mode)
      if (mob.type === 'seraphim') {
        this.updateSeraphimAI(
          mob,
          dx,
          dz,
          distToPlayer,
          stepDelta,
          onPlayerAttacked,
          playerPos,
          isPlayerInvisibleToMonsters
        );
      } else if (mob.type === 'sun_god' || mob.type === 'moon_god' || mob.type === 'cosmic_god') {
        this.updateCelestialBossAI(
          mob,
          dx,
          dz,
          distToPlayer,
          stepDelta,
          playerPos,
          isPlayerInvisibleToMonsters
        );
      } else if (
        mob.type === 'solar_sprite' ||
        mob.type === 'phoenix' ||
        mob.type === 'lunar_wisp' ||
        mob.type === 'star_jelly' ||
        mob.type === 'astral_sentinel'
      ) {
        this.updateCelestialAmbientAI(mob, dx, dz, distToPlayer, stepDelta);
      } else if (mob.type === 'moon_rabbit') {
        this.updateRabbitAI(mob, dx, dz, hostileDist, stepDelta);
      } else if (mob.type === 'skeleton') {
        this.updateSkeletonAI(mob, dx, dz, hostileDist, stepDelta, onPlayerAttacked);
      } else if (mob.type === 'zombie') {
        this.updateZombieAI(mob, dx, dz, hostileDist, stepDelta, onPlayerAttacked);
      } else if (mob.type === 'creeper') {
        this.updateCreeperAI(mob, mesh, dx, dz, hostileDist, stepDelta, onPlayerAttacked);
      } else if (mob.type === 'spider') {
        this.updateSpiderAI(mob, dx, dz, hostileDist, stepDelta, onPlayerAttacked);
      } else if (mob.type === 'enderman') {
        this.updateEndermanAI(mob, dx, dz, hostileDist, stepDelta, onPlayerAttacked);
      } else if (mob.type === 'iron_golem') {
        this.updateIronGolemAI(mob, dx, dz, distToPlayer, stepDelta);
      } else if (mob.type === 'wolf') {
        this.updateWolfAI(mob, dx, dz, distToPlayer, stepDelta);
      } else if (mob.type === 'villager') {
        this.updateVillagerAI(mob, dx, dz, distToPlayer, stepDelta);
      } else if (mob.type === 'rabbit') {
        this.updateRabbitAI(mob, dx, dz, hostileDist, stepDelta);
      } else {
        this.updateAnimalAI(mob, dx, dz, distToPlayer, stepDelta);
      }

      // Physics and Terrain Collision
      this.applyMobPhysics(mob, stepDelta);

      // Update mesh position and rotation
      mesh.position.set(mob.position.x, mob.position.y, mob.position.z);
      mesh.rotation.y = mob.rotationY;

      // Skip skeletal limb animation beyond 36 blocks for non-boss mobs
      if (distSq <= 1296 || isBoss) {
        this.animateMobLimbs(mesh, mob, stepDelta);
      }
    }
  }

  private updateSeraphimAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    onPlayerAttacked: (dmg: number) => void,
    playerPos: THREE.Vector3,
    ignorePlayer: boolean = false
  ) {
    mob.bossPhase = mob.health <= 175 ? 2 : 1;
    mob.bossTitle = mob.bossPhase === 2
      ? '🔥【神聖狂暴 · 壇上紅炭】天界熾天使 · 塞拉芬 (Seraphim, 350 HP)'
      : '✨【聖經六翼 · 全知聖眼】天界熾天使 · 塞拉芬 (Seraphim, 350 HP)';

    const isPhase2 = mob.bossPhase === 2;
    // Divine hovering altitude
    const targetHoverY = 22 + Math.sin(Date.now() * 0.002) * (isPhase2 ? 3.5 : 2.0);

    if (ignorePlayer) {
      // Creative mode: Seraphim cannot see the player; hovers and wanders peacefully
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        mob.state = mob.state === 'idle' ? 'wander' : 'idle';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 3 + Math.random() * 4;
      }
      if (mob.state === 'wander') {
        mob.velocity.x = Math.sin(mob.rotationY) * 2.5;
        mob.velocity.z = Math.cos(mob.rotationY) * 2.5;
      } else {
        mob.velocity.x *= 0.9;
        mob.velocity.z *= 0.9;
      }
      mob.velocity.y = (targetHoverY - mob.position.y) * 1.2;
      mob.bossAttackTimer = 2.0;
      return;
    }

    // Always face the player
    mob.rotationY = Math.atan2(dx, dz);

    // 3D Celestial Flight AI
    if (dist > 22) {
      // Approach player
      const angle = Math.atan2(dx, dz);
      const speed = isPhase2 ? 7.5 : 4.5;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;
      mob.velocity.y = (targetHoverY - mob.position.y) * 1.5;
    } else if (dist < 10) {
      // Strafe or retreat
      const angle = Math.atan2(dx, dz) + Math.PI;
      const speed = isPhase2 ? 6.0 : 3.5;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;
      mob.velocity.y = (targetHoverY - mob.position.y) * 1.5;
    } else {
      // Circling majestic orbit around player
      const orbitAngle = Math.atan2(dz, dx) + (isPhase2 ? 1.6 : 1.2);
      const speed = isPhase2 ? 6.5 : 3.8;
      mob.velocity.x = Math.cos(orbitAngle) * speed;
      mob.velocity.z = Math.sin(orbitAngle) * speed;
      mob.velocity.y = (targetHoverY - mob.position.y) * 1.5;
    }

    // Direct melee damage if swooping close in phase 2
    if (isPhase2 && dist < 3.2) {
      onPlayerAttacked(5);
      soundManager.playHit();
    }

    // Boss Attack Timer
    if (typeof mob.bossAttackTimer !== 'number') mob.bossAttackTimer = 2.0;
    mob.bossAttackTimer -= delta;

    if (mob.bossAttackTimer <= 0) {
      mob.bossAttackTimer = isPhase2 ? 1.8 : 3.0;
      soundManager.playSeraphimAttack();

      const roll = Math.random();

      if (roll < 0.4) {
        // BIBLICAL ABILITY 1: 【壇上取下的神聖紅炭 (Burning Live Coals of the Altar - Isaiah 6:6)】
        // Heavy flaming coal cubes that explode with divine purifying fire
        const dir = new THREE.Vector3(dx, playerPos.y + 0.8 - mob.position.y, dz).normalize();

        const pMesh = new THREE.Mesh(this.coalGeom, this.coalMat);
        pMesh.position.set(mob.position.x, mob.position.y + 1.8, mob.position.z);
        this.scene.add(pMesh);

        this.seraphimProjectiles.push({
          mesh: pMesh,
          velocity: dir.multiplyScalar(isPhase2 ? 18 : 13),
          life: 4.5
        });
      } else if (roll < 0.75) {
        // BIBLICAL ABILITY 2: 【六翼熾火神聖羽刃 (Seraphic Fiery Feathers Barrage)】
        // 5-way spread of fiery wings feathers
        const spreadAngles = [-0.3, -0.15, 0, 0.15, 0.3];
        spreadAngles.forEach((spread) => {
          const dir = new THREE.Vector3(dx, playerPos.y + 1.2 - mob.position.y, dz).normalize();
          const rotatedDir = dir.applyAxisAngle(this._yAxis, spread);
          const pMesh = new THREE.Mesh(this.projectileGeom, this.projectileMat);
          pMesh.position.set(mob.position.x, mob.position.y + 1.6, mob.position.z);
          this.scene.add(pMesh);

          this.seraphimProjectiles.push({
            mesh: pMesh,
            velocity: rotatedDir.multiplyScalar(isPhase2 ? 16 : 12),
            life: 4.5
          });
        });
      } else {
        // BIBLICAL ABILITY 3: 【三聖頌神聖天音震動 & 全知聖眼神光 (Trisagion Shockwave & Omniscient Gaze - Isaiah 6:3-4)】
        // 8 radiating beams in all directions (Ophanim wheels attack)
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const dir = new THREE.Vector3(Math.cos(angle), -0.15, Math.sin(angle)).normalize();
          const pMesh = new THREE.Mesh(this.projectileGeom, this.projectileMat);
          pMesh.position.set(mob.position.x, mob.position.y + 1.6, mob.position.z);
          this.scene.add(pMesh);

          this.seraphimProjectiles.push({
            mesh: pMesh,
            velocity: dir.multiplyScalar(14),
            life: 4.0
          });
        }
      }
    }
  }

  private updateCelestialBossAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    playerPos: THREE.Vector3,
    ignorePlayer: boolean
  ) {
    const isCosmic = mob.type === 'cosmic_god';
    const isSun = mob.type === 'sun_god';
    const isPhase2 = mob.health <= mob.maxHealth * 0.5;
    mob.bossPhase = isPhase2 ? 2 : 1;

    if (isCosmic) {
      mob.bossTitle = isPhase2
        ? '🌌【星界終焉 · 萬神降臨】宇宙萬神之主 · 創世星皇'
        : '🌌【掌管萬神 · 創世秩序】宇宙萬神之主 · 創世星皇';
    } else if (isSun) {
      mob.bossTitle = isPhase2
        ? '🔥【耀斑暴走 · 恆星熔滅】太陽神 · 烈陽聖皇'
        : '☀️【金烏輝光 · 太陽神域】太陽神 · 烈陽聖皇';
    } else {
      mob.bossTitle = isPhase2
        ? '❄️【極寒月蝕 · 星辰崩落】月球神 · 月華天尊'
        : '🌙【銀輝潮汐 · 月宮主宰】月球神 · 月華天尊';
    }

    const baseFloor = this.world.currentWorldType === 'cosmos' ? 18 : isSun ? 16 : 13;
    const hoverHeight = isCosmic ? 5.2 : 3.2;
    const targetHoverY = baseFloor + hoverHeight + Math.sin(Date.now() * 0.0018 + (isCosmic ? 0 : isSun ? 2 : 4)) * (isPhase2 ? 2.4 : 1.4);

    if (ignorePlayer) {
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        mob.state = mob.state === 'idle' ? 'wander' : 'idle';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 3.5 + Math.random() * 4;
      }
      if (mob.state === 'wander') {
        mob.velocity.x = Math.sin(mob.rotationY) * (isCosmic ? 2.2 : 3.0);
        mob.velocity.z = Math.cos(mob.rotationY) * (isCosmic ? 2.2 : 3.0);
      } else {
        mob.velocity.x *= 0.9;
        mob.velocity.z *= 0.9;
      }
      mob.velocity.y = (targetHoverY - mob.position.y) * 1.4;
      mob.bossAttackTimer = 2.4;
      return;
    }

    mob.rotationY = Math.atan2(dx, dz);
    const orbitAngle = Math.atan2(dx, dz);
    const preferredDist = isCosmic ? 18 : 13;
    if (dist > preferredDist + 4) {
      const spd = isCosmic ? 4.2 : isPhase2 ? 7.0 : 4.8;
      mob.velocity.x = Math.sin(orbitAngle) * spd;
      mob.velocity.z = Math.cos(orbitAngle) * spd;
    } else if (dist < preferredDist - 3) {
      mob.velocity.x = -Math.sin(orbitAngle) * 3.0;
      mob.velocity.z = -Math.cos(orbitAngle) * 3.0;
    } else {
      const strafeDir = Math.sin(Date.now() * 0.0007 + (isSun ? 1.5 : 0)) >= 0 ? 1 : -1;
      mob.velocity.x = Math.cos(orbitAngle) * 3.2 * strafeDir;
      mob.velocity.z = -Math.sin(orbitAngle) * 3.2 * strafeDir;
    }
    mob.velocity.y = (targetHoverY - mob.position.y) * 1.5;

    if (typeof mob.bossAttackTimer !== 'number') mob.bossAttackTimer = 2.4;
    mob.bossAttackTimer -= delta;
    if (mob.bossAttackTimer <= 0) {
      mob.bossAttackTimer = isCosmic ? (isPhase2 ? 1.9 : 2.8) : isPhase2 ? 2.1 : 3.2;
      soundManager.playSeraphimAttack();

      const projColor = isCosmic ? 0xc084fc : isSun ? 0xff7b00 : 0x7dd3fc;
      const altColor = isCosmic ? 0x38bdf8 : isSun ? 0xffef7a : 0xf0f9ff;
      const spawnY = mob.position.y + (isCosmic ? 3.8 : 2.2);
      const roll = Math.random();

      if (roll < 0.5) {
        const count = isCosmic ? (isPhase2 ? 5 : 3) : 3;
        for (let s = 0; s < count; s++) {
          const spread = (s - (count - 1) / 2) * 0.22;
          const dir = new THREE.Vector3(dx, playerPos.y + 1.0 - spawnY, dz).normalize().applyAxisAngle(this._yAxis, spread);
          const geo = new THREE.SphereGeometry(isCosmic ? 0.55 : 0.42, 10, 8);
          const mat = new THREE.MeshBasicMaterial({ color: s % 2 === 0 ? projColor : altColor });
          const pMesh = new THREE.Mesh(geo, mat);
          pMesh.position.set(mob.position.x, spawnY, mob.position.z);
          this.scene.add(pMesh);
          this.seraphimProjectiles.push({
            mesh: pMesh,
            velocity: dir.multiplyScalar(isCosmic ? 15 : 13),
            life: 4.5
          });
        }
      } else {
        const ringCount = isCosmic ? 10 : isSun ? 8 : 6;
        for (let r = 0; r < ringCount; r++) {
          const a = (r / ringCount) * Math.PI * 2;
          const dir = new THREE.Vector3(Math.cos(a), -0.08, Math.sin(a)).normalize();
          const geo = new THREE.OctahedronGeometry(isCosmic ? 0.46 : 0.36, 0);
          const mat = new THREE.MeshBasicMaterial({ color: r % 2 === 0 ? projColor : altColor });
          const pMesh = new THREE.Mesh(geo, mat);
          pMesh.position.set(mob.position.x, spawnY, mob.position.z);
          this.scene.add(pMesh);
          this.seraphimProjectiles.push({
            mesh: pMesh,
            velocity: dir.multiplyScalar(isPhase2 ? 14 : 11),
            life: 4.2
          });
        }
      }
    }
  }

  private updateCelestialAmbientAI(mob: MobEntity, dx: number, dz: number, dist: number, delta: number) {
    mob.stateTimer -= delta;
    if (mob.stateTimer <= 0) {
      mob.state = Math.random() < 0.72 ? 'wander' : 'idle';
      mob.rotationY = Math.random() * Math.PI * 2;
      mob.stateTimer = 2.5 + Math.random() * 4;
    }
    const baseY = this.findSurfaceY(mob.position.x, mob.position.z, mob.position.y + 4) + (mob.type === 'phoenix' ? 4.2 : mob.type === 'star_jelly' ? 3.2 : 2.2);
    const waveY = Math.sin(Date.now() * 0.002 + mob.position.x * 0.2) * 0.9;
    mob.velocity.y = (baseY + waveY - mob.position.y) * 1.4;

    if (mob.state === 'wander') {
      const spd = mob.type === 'phoenix' ? 4.2 : mob.type === 'astral_sentinel' ? 2.6 : 2.0;
      mob.velocity.x = Math.sin(mob.rotationY) * spd;
      mob.velocity.z = Math.cos(mob.rotationY) * spd;
    } else {
      mob.velocity.x *= 0.92;
      mob.velocity.z *= 0.92;
    }
    if (dist > 34) {
      const backA = Math.atan2(dx, dz);
      mob.rotationY = backA;
    }
  }

  private updateCreeperAI(
    mob: MobEntity,
    mesh: THREE.Group,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    onPlayerAttacked: (dmg: number) => void
  ) {
    let fuse = this.creeperFuseState.get(mob.id);
    if (!fuse) {
      fuse = { timer: 0, hissed: false };
      this.creeperFuseState.set(mob.id, fuse);
    }

    if (dist <= 3.4) {
      // In explosion priming range!
      mob.state = 'attack';
      mob.velocity.x = 0;
      mob.velocity.z = 0;
      mob.rotationY = Math.atan2(dx, dz);

      if (!fuse.hissed) {
        soundManager.playCreeperHiss();
        fuse.hissed = true;
      }

      fuse.timer += delta;
      // White flashing & swelling
      const swell = 1.0 + (fuse.timer / 1.4) * 0.35;
      mesh.scale.set(swell, swell, swell);

      if (fuse.timer >= 1.4) {
        // DETONATE!
        this.world.explodeAt(mob.position.x, mob.position.y + 0.5, mob.position.z, 3.5);
        if (dist <= 5.0) {
          onPlayerAttacked(Math.floor(15 - dist * 2));
        }
        this.removeMob(mob.id);
        this.creeperFuseState.delete(mob.id);
        return;
      }
    } else if (dist <= 16) {
      // Chase player silently
      mob.state = 'chase';
      const speed = 2.1;
      const angle = Math.atan2(dx, dz);
      mob.rotationY = angle;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;

      // Reset fuse if escaped
      if (fuse.timer > 0) {
        fuse.timer = Math.max(0, fuse.timer - delta * 2);
        mesh.scale.set(1, 1, 1);
        if (fuse.timer === 0) fuse.hissed = false;
      }
    } else {
      mesh.scale.set(1, 1, 1);
      if (fuse.timer > 0) {
        fuse.timer = 0;
        fuse.hissed = false;
      }
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        if (mob.state === 'idle') {
          mob.state = 'wander';
          mob.rotationY = Math.random() * Math.PI * 2;
          mob.stateTimer = 2 + Math.random() * 3;
        } else {
          mob.state = 'idle';
          mob.velocity.x = 0;
          mob.velocity.z = 0;
          mob.stateTimer = 1.5 + Math.random() * 2.5;
        }
      }
      if (mob.state === 'wander') {
        mob.velocity.x = Math.sin(mob.rotationY) * 0.9;
        mob.velocity.z = Math.cos(mob.rotationY) * 0.9;
      } else {
        mob.velocity.x = 0;
        mob.velocity.z = 0;
      }
    }
  }

  private updateZombieAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    onPlayerAttacked: (dmg: number) => void
  ) {
    if (dist <= 1.4) {
      mob.state = 'attack';
      mob.velocity.x *= 0.5;
      mob.velocity.z *= 0.5;
      mob.rotationY = Math.atan2(dx, dz);

      if (mob.attackCooldown <= 0) {
        mob.attackCooldown = 1.2;
        soundManager.playPlayerHurt();
        onPlayerAttacked(3);
      }
    } else if (dist <= 18) {
      mob.state = 'chase';
      const speed = 2.0;
      const angle = Math.atan2(dx, dz);
      mob.rotationY = angle;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;

      // Occasional zombie groan
      if (Math.random() < 0.005) {
        soundManager.playZombieGroan();
      }
    } else {
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        if (mob.state === 'idle') {
          mob.state = 'wander';
          mob.rotationY = Math.random() * Math.PI * 2;
          mob.stateTimer = 2 + Math.random() * 3;
        } else {
          mob.state = 'idle';
          mob.velocity.x = 0;
          mob.velocity.z = 0;
          mob.stateTimer = 1.5 + Math.random() * 2.5;
        }
      }
      if (mob.state === 'wander') {
        mob.velocity.x = Math.sin(mob.rotationY) * 0.95;
        mob.velocity.z = Math.cos(mob.rotationY) * 0.95;
      } else {
        mob.velocity.x = 0;
        mob.velocity.z = 0;
      }
    }
  }

  private updateAnimalAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number
  ) {
    // Wander peacefully
    mob.stateTimer -= delta;
    if (mob.stateTimer <= 0) {
      if (mob.state === 'idle') {
        mob.state = 'wander';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 2.5 + Math.random() * 3.5;
        if (Math.random() < 0.25) {
          soundManager.playAnimalSound();
        }
      } else {
        mob.state = 'idle';
        mob.velocity.x = 0;
        mob.velocity.z = 0;
        mob.stateTimer = 2 + Math.random() * 2;
      }
    }

    if (mob.state === 'wander') {
      const speed = mob.type === 'rabbit' ? 1.4 : mob.type === 'chicken' ? 1.1 : 0.9;
      mob.velocity.x = Math.sin(mob.rotationY) * speed;
      mob.velocity.z = Math.cos(mob.rotationY) * speed;
      if (mob.isGrounded && Math.random() < 0.08) {
        mob.velocity.y = mob.type === 'rabbit' ? 2.5 : mob.type === 'chicken' ? 2.1 : 1.5;
      }
    }
  }

  private updateSpiderAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    onPlayerAttacked: (dmg: number) => void
  ) {
    if (dist <= 1.5) {
      mob.state = 'attack';
      mob.velocity.x *= 0.5;
      mob.velocity.z *= 0.5;
      mob.rotationY = Math.atan2(dx, dz);

      if (mob.attackCooldown <= 0) {
        mob.attackCooldown = 1.0;
        soundManager.playPlayerHurt();
        onPlayerAttacked(this.difficulty === 'easy' ? 1.5 : 2.5);
      }
    } else if (dist <= 18) {
      mob.state = 'chase';
      const angle = Math.atan2(dx, dz);
      mob.rotationY = angle;
      const speed = 3.2;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;
      // Agile pounce jump
      if (mob.isGrounded && dist < 5.5 && Math.random() < 0.08) {
        mob.velocity.y = 3.8;
      }
    } else {
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        mob.state = mob.state === 'idle' ? 'wander' : 'idle';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 2 + Math.random() * 2;
      }
      if (mob.state === 'wander') {
        mob.velocity.x = Math.sin(mob.rotationY) * 1.4;
        mob.velocity.z = Math.cos(mob.rotationY) * 1.4;
      } else {
        mob.velocity.x = 0;
        mob.velocity.z = 0;
      }
    }
  }

  private updateEndermanAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    onPlayerAttacked: (dmg: number) => void
  ) {
    if (dist <= 1.8) {
      mob.state = 'attack';
      mob.velocity.x *= 0.4;
      mob.velocity.z *= 0.4;
      mob.rotationY = Math.atan2(dx, dz);
      if (mob.attackCooldown <= 0) {
        mob.attackCooldown = 1.1;
        soundManager.playPlayerHurt();
        onPlayerAttacked(this.difficulty === 'easy' ? 2.5 : 4.0);
      }
    } else if (dist <= 16) {
      mob.state = 'chase';
      const angle = Math.atan2(dx, dz);
      mob.rotationY = angle;
      const speed = 3.0;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;
    } else {
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        mob.state = mob.state === 'idle' ? 'wander' : 'idle';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 2.5 + Math.random() * 3;
      }
      if (mob.state === 'wander') {
        mob.velocity.x = Math.sin(mob.rotationY) * 1.1;
        mob.velocity.z = Math.cos(mob.rotationY) * 1.1;
      } else {
        mob.velocity.x = 0;
        mob.velocity.z = 0;
      }
    }
  }

  private updateWolfAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number
  ) {
    // Hunts nearby skeletons or rabbits; otherwise stays friendly and trots near player
    let prey: MobEntity | null = null;
    let preyDist = 12;
    for (const other of this.mobs) {
      if (other.id === mob.id) continue;
      if (other.type === 'skeleton' || other.type === 'rabbit') {
        const pd = Math.hypot(other.position.x - mob.position.x, other.position.z - mob.position.z);
        if (pd < preyDist) {
          preyDist = pd;
          prey = other;
        }
      }
    }

    if (prey) {
      const pdx = prey.position.x - mob.position.x;
      const pdz = prey.position.z - mob.position.z;
      const angle = Math.atan2(pdx, pdz);
      mob.rotationY = angle;
      if (preyDist <= 1.4) {
        mob.state = 'attack';
        mob.velocity.x *= 0.4;
        mob.velocity.z *= 0.4;
        if (mob.attackCooldown <= 0) {
          mob.attackCooldown = 1.0;
          this.damageMob(prey.id, 4, new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)));
        }
      } else {
        mob.state = 'chase';
        mob.velocity.x = Math.sin(angle) * 2.8;
        mob.velocity.z = Math.cos(angle) * 2.8;
      }
      return;
    }

    if (dist < 4.5) {
      mob.state = 'idle';
      mob.velocity.x *= 0.5;
      mob.velocity.z *= 0.5;
      mob.rotationY = Math.atan2(dx, dz);
    } else {
      this.updateAnimalAI(mob, dx, dz, dist, delta);
    }
  }

  private updateIronGolemAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number
  ) {
    // Protects village & player by targeting nearby hostile monsters
    let targetMonster: MobEntity | null = null;
    let closestMonsterDist = 16;
    for (const other of this.mobs) {
      if (
        other.type === 'zombie' ||
        other.type === 'skeleton' ||
        other.type === 'creeper' ||
        other.type === 'spider' ||
        other.type === 'enderman'
      ) {
        const md = Math.hypot(other.position.x - mob.position.x, other.position.z - mob.position.z);
        if (md < closestMonsterDist) {
          closestMonsterDist = md;
          targetMonster = other;
        }
      }
    }

    if (targetMonster) {
      const mdx = targetMonster.position.x - mob.position.x;
      const mdz = targetMonster.position.z - mob.position.z;
      const angle = Math.atan2(mdx, mdz);
      mob.rotationY = angle;
      if (closestMonsterDist <= 2.1) {
        mob.state = 'attack';
        mob.velocity.x *= 0.3;
        mob.velocity.z *= 0.3;
        if (mob.attackCooldown <= 0) {
          mob.attackCooldown = 1.1;
          const kb = new THREE.Vector3(Math.sin(angle), 0.7, Math.cos(angle)).normalize();
          this.damageMob(targetMonster.id, 10, kb);
        }
      } else {
        mob.state = 'chase';
        mob.velocity.x = Math.sin(angle) * 2.2;
        mob.velocity.z = Math.cos(angle) * 2.2;
      }
      return;
    }

    // Patrol peacefully
    mob.stateTimer -= delta;
    if (mob.stateTimer <= 0) {
      if (mob.state === 'idle') {
        mob.state = 'wander';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 3 + Math.random() * 3;
      } else {
        mob.state = 'idle';
        mob.velocity.x = 0;
        mob.velocity.z = 0;
        mob.stateTimer = 2 + Math.random() * 2;
      }
    }
    if (mob.state === 'wander') {
      mob.velocity.x = Math.sin(mob.rotationY) * 0.8;
      mob.velocity.z = Math.cos(mob.rotationY) * 0.8;
    }
  }

  private updateSkeletonAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number,
    onPlayerAttacked: (dmg: number) => void
  ) {
    const chaseRange = 18;
    const attackRange = 1.4;

    if (dist <= attackRange) {
      // In attack range
      mob.state = 'attack';
      mob.velocity.x *= 0.5;
      mob.velocity.z *= 0.5;
      mob.rotationY = Math.atan2(dx, dz);

      if (mob.attackCooldown <= 0) {
        mob.attackCooldown = 1.5;
        soundManager.playPlayerHurt();
        const damage = this.difficulty === 'easy' ? 1.5 : 2.5;
        onPlayerAttacked(damage);
      }
    } else if (dist <= chaseRange) {
      // Chase player aggressively!
      mob.state = 'chase';
      const speed = 2.4;
      const angle = Math.atan2(dx, dz);
      mob.rotationY = angle;
      mob.velocity.x = Math.sin(angle) * speed;
      mob.velocity.z = Math.cos(angle) * speed;
    } else {
      // Idle or wander
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        if (mob.state === 'idle') {
          mob.state = 'wander';
          mob.rotationY = Math.random() * Math.PI * 2;
          mob.stateTimer = 2 + Math.random() * 3;
        } else {
          mob.state = 'idle';
          mob.velocity.x = 0;
          mob.velocity.z = 0;
          mob.stateTimer = 1.5 + Math.random() * 2;
        }
      }

      if (mob.state === 'wander') {
        const speed = 1.0;
        mob.velocity.x = Math.sin(mob.rotationY) * speed;
        mob.velocity.z = Math.cos(mob.rotationY) * speed;
      }
    }
  }

  private updateRabbitAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number
  ) {
    const fleeRange = 6.5;

    if (dist < fleeRange) {
      // Flee away from player!
      mob.state = 'flee';
      const fleeAngle = Math.atan2(-dx, -dz);
      mob.rotationY = fleeAngle;
      const speed = 3.8;
      mob.velocity.x = Math.sin(fleeAngle) * speed;
      mob.velocity.z = Math.cos(fleeAngle) * speed;

      // Small hops when fleeing
      if (mob.isGrounded && Math.random() < 0.25) {
        mob.velocity.y = 3.5;
      }
    } else {
      // Wander peacefully
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        if (mob.state === 'idle') {
          mob.state = 'wander';
          mob.rotationY = Math.random() * Math.PI * 2;
          mob.stateTimer = 2 + Math.random() * 3;
        } else {
          mob.state = 'idle';
          mob.velocity.x = 0;
          mob.velocity.z = 0;
          mob.stateTimer = 2 + Math.random() * 2;
        }
      }

      if (mob.state === 'wander') {
        const speed = 1.2;
        mob.velocity.x = Math.sin(mob.rotationY) * speed;
        mob.velocity.z = Math.cos(mob.rotationY) * speed;
        if (mob.isGrounded && Math.random() < 0.1) {
          mob.velocity.y = 2.5; // gentle cute hop
        }
      }
    }
  }

  private updateVillagerAI(
    mob: MobEntity,
    dx: number,
    dz: number,
    dist: number,
    delta: number
  ) {
    // If player is close by (< 4 blocks), villager looks curiously at player and stops
    if (dist < 4.0) {
      mob.state = 'idle';
      mob.velocity.x *= 0.3;
      mob.velocity.z *= 0.3;
      // Turn to face player smoothly
      const targetAngle = Math.atan2(dx, dz);
      let angleDiff = targetAngle - mob.rotationY;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      mob.rotationY += angleDiff * Math.min(1, delta * 4);

      // Occasional friendly greeting grunt
      mob.stateTimer -= delta;
      if (mob.stateTimer <= 0) {
        if (Math.random() < 0.4) {
          soundManager.playVillagerHrmm();
        }
        mob.stateTimer = 8 + Math.random() * 8;
      }
      return;
    }

    // Peaceful wander around village
    mob.stateTimer -= delta;
    if (mob.stateTimer <= 0) {
      if (mob.state === 'idle') {
        mob.state = 'wander';
        mob.rotationY = Math.random() * Math.PI * 2;
        mob.stateTimer = 3 + Math.random() * 4;
        if (Math.random() < 0.2) {
          soundManager.playVillagerHrmm();
        }
      } else {
        mob.state = 'idle';
        mob.velocity.x = 0;
        mob.velocity.z = 0;
        mob.stateTimer = 2 + Math.random() * 3;
      }
    }

    if (mob.state === 'wander') {
      const speed = 1.1; // Gentle stroll
      mob.velocity.x = Math.sin(mob.rotationY) * speed;
      mob.velocity.z = Math.cos(mob.rotationY) * speed;
    }
  }

  private applyMobPhysics(mob: MobEntity, delta: number) {
    const isFloatingMob =
      isBossMobType(mob.type) ||
      mob.type === 'solar_sprite' ||
      mob.type === 'phoenix' ||
      mob.type === 'lunar_wisp' ||
      mob.type === 'star_jelly' ||
      mob.type === 'astral_sentinel';

    if (!isFloatingMob) {
      // Gravity (Chickens flap gently to glide)
      mob.velocity.y -= (this.world.currentWorldType === 'moon' ? 8.5 : 16) * delta;
      if (mob.type === 'chicken' && mob.velocity.y < -2.4) {
        mob.velocity.y = -2.4;
      }
    }

    // Proposed new positions
    const nextX = mob.position.x + mob.velocity.x * delta;
    const nextZ = mob.position.z + mob.velocity.z * delta;
    let nextY = mob.position.y + mob.velocity.y * delta;

    // Check foot block directly without re-entrant chunk generation
    if (!isFloatingMob) {
      const blockAtNext = this.world.getBlockDirect(nextX, mob.position.y + 0.1, nextZ);
      const blockAbove = this.world.getBlockDirect(nextX, mob.position.y + 1.1, nextZ);

      if (blockAtNext !== 'air') {
        // Can step up 1 block?
        if (blockAbove === 'air' && mob.isGrounded) {
          nextY = Math.floor(mob.position.y) + 1.0;
          mob.velocity.y = 0;
        } else {
          // Blocked horizontally
          mob.velocity.x = 0;
          mob.velocity.z = 0;
          if (mob.state === 'wander') {
            mob.rotationY += Math.PI * 0.5 + Math.random() * 0.5;
          }
        }
      }

      // Ground check starting just above the mob's current altitude (avoids full-column sky scans)
      const floorY = this.findSurfaceY(nextX, nextZ, mob.position.y + 2.5);
      if (nextY <= floorY) {
        nextY = floorY;
        mob.velocity.y = 0;
        mob.isGrounded = true;
      } else {
        mob.isGrounded = false;
      }
    } else {
      mob.isGrounded = false;
    }

    mob.position.x = nextX;
    mob.position.y = nextY;
    mob.position.z = nextZ;
  }

  private applyHurtEffect(mesh: THREE.Group, isHurt: boolean) {
    mesh.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (!child.userData.origMaterial) {
          child.userData.origMaterial = child.material;
        }
        if (isHurt) {
          child.material = this.hurtMat;
        } else if (child.userData.origMaterial && child.material === this.hurtMat) {
          child.material = child.userData.origMaterial;
        }
      }
    });
  }

  private getCachedLimb(mesh: THREE.Group, name: string): THREE.Object3D | undefined {
    let cache = mesh.userData._limbs as Record<string, THREE.Object3D | null> | undefined;
    if (!cache) {
      cache = {};
      mesh.userData._limbs = cache;
    }
    let obj = cache[name];
    if (obj === undefined) {
      obj = mesh.getObjectByName(name) || null;
      cache[name] = obj;
    }
    return obj || undefined;
  }

  private animateMobLimbs(mesh: THREE.Group, mob: MobEntity, delta: number) {
    const isMoving = Math.abs(mob.velocity.x) > 0.1 || Math.abs(mob.velocity.z) > 0.1;
    const time = performance.now() * 0.008;
    const vipDynamicActive = isVipActive();

    // 全新世界動態 (VIP 會員專屬動態物理): 呼吸律動與重心微擺
    if (vipDynamicActive) {
      const breathPulse = Math.sin(time * 3 + mob.rotationY) * 0.025;
      mesh.position.y = mob.position.y + Math.max(0, breathPulse);

      // Subtle dynamic banking / tilt when moving or turning
      if (isMoving) {
        mesh.rotation.z = Math.sin(time * 2) * 0.04;
      } else {
        mesh.rotation.z = 0;
      }
    }

    if (isCelestialMobType(mob.type)) {
      animateCelestialEntity(mesh, mob.type, performance.now() * 0.001, mob.bossPhase === 2);
      return;
    }

    if (mob.type === 'skeleton') {
      const legL = this.getCachedLimb(mesh, 'leg_l');
      const legR = this.getCachedLimb(mesh, 'leg_r');
      const armL = this.getCachedLimb(mesh, 'arm_l');
      const armR = this.getCachedLimb(mesh, 'arm_r');
      const head = this.getCachedLimb(mesh, 'head');

      if (legL && legR) {
        if (isMoving) {
          const swingScale = vipDynamicActive ? 0.75 : 0.6;
          legL.rotation.x = Math.sin(time) * swingScale;
          legR.rotation.x = -Math.sin(time) * swingScale;
        } else {
          legL.rotation.x = 0;
          legR.rotation.x = 0;
        }
      }

      // VIP Dynamic Arms & Bow Aiming Sway
      if (vipDynamicActive) {
        if (armR) {
          armR.rotation.x = -1.2 + Math.sin(time * 1.5) * 0.08;
        }
        if (armL) {
          armL.rotation.x = -1.1 + Math.cos(time * 1.5) * 0.08;
        }
        if (head && mob.state === 'chase') {
          head.rotation.y = Math.sin(time * 4) * 0.1;
        }
      }
    } else if (mob.type === 'villager') {
      const legL = this.getCachedLimb(mesh, 'leg_l');
      const legR = this.getCachedLimb(mesh, 'leg_r');
      const head = this.getCachedLimb(mesh, 'head');
      const body = this.getCachedLimb(mesh, 'body');

      if (legL && legR) {
        if (isMoving) {
          const swingScale = vipDynamicActive ? 0.65 : 0.5;
          legL.rotation.x = Math.sin(time) * swingScale;
          legR.rotation.x = -Math.sin(time) * swingScale;
        } else {
          legL.rotation.x = 0;
          legR.rotation.x = 0;
        }
      }

      if (head) {
        if (mob.state === 'idle') {
          head.rotation.y = Math.sin(time * 0.4) * (vipDynamicActive ? 0.16 : 0.08);
          if (vipDynamicActive) {
            head.rotation.x = Math.sin(time * 0.6) * 0.06; // Dynamic curtsy nod
          }
        } else if (isMoving && vipDynamicActive) {
          head.rotation.y = Math.sin(time * 1.2) * 0.05;
        }
      }

      if (vipDynamicActive && body) {
        // Dynamic breathing scale
        const scaleBreath = 1.0 + Math.sin(time * 2.2) * 0.015;
        body.scale.set(1.0, scaleBreath, 1.0);
      }
    } else if (mob.type === 'rabbit') {
      // Rabbit hop tilt & dynamic ear twitches
      const body = this.getCachedLimb(mesh, 'body');
      if (body) {
        if (!mob.isGrounded) {
          body.rotation.x = -0.3;
        } else {
          body.rotation.x = 0;
        }
        if (vipDynamicActive && mob.isGrounded) {
          body.scale.y = 1.0 + Math.sin(time * 4) * 0.03;
        }
      }

      // VIP Dynamic ear twitches
      if (vipDynamicActive) {
        const earL = this.getCachedLimb(mesh, 'ear_l');
        const earR = this.getCachedLimb(mesh, 'ear_r');
        if (earL && earR) {
          earL.rotation.z = Math.sin(time * 5) * 0.08;
          earR.rotation.z = -Math.sin(time * 5) * 0.08;
        }
      }
    } else if (mob.type === 'seraphim') {
      const isPhase2 = mob.bossPhase === 2;
      const flyFreq = isPhase2 ? 6.8 : 4.2;
      const flapAngle = Math.sin(time * flyFreq) * (isPhase2 ? 0.48 : 0.32);

      // 1. FLIGHT WINGS (飛翔雙翼 - majestic sweeping wing beats)
      const wingFlyL = this.getCachedLimb(mesh, 'wing_fly_l');
      const wingFlyR = this.getCachedLimb(mesh, 'wing_fly_r');
      if (wingFlyL && wingFlyR) {
        wingFlyL.rotation.y = flapAngle - 0.15;
        wingFlyL.rotation.z = 0.16 + Math.cos(time * flyFreq) * 0.14;
        wingFlyR.rotation.y = -flapAngle + 0.15;
        wingFlyR.rotation.z = -0.16 - Math.cos(time * flyFreq) * 0.14;
      }

      // 2. FACE-COVERING WINGS (遮面雙翼 - regal framing & Phase 2 flared posture)
      const wingFaceL = this.getCachedLimb(mesh, 'wing_face_l');
      const wingFaceR = this.getCachedLimb(mesh, 'wing_face_r');
      if (wingFaceL && wingFaceR) {
        const breath = Math.sin(time * (isPhase2 ? 4.0 : 2.2)) * 0.1;
        const flare = isPhase2 ? 0.28 : 0.0;
        wingFaceL.rotation.y = -0.52 - flare + breath;
        wingFaceL.rotation.z = -0.1 + breath * 0.4;
        wingFaceR.rotation.y = 0.52 + flare - breath;
        wingFaceR.rotation.z = 0.1 - breath * 0.4;
      }

      // 3. FEET-COVERING WINGS (遮腳雙翼 - fiery lower mantle swaying)
      const wingFeetL = this.getCachedLimb(mesh, 'wing_feet_l');
      const wingFeetR = this.getCachedLimb(mesh, 'wing_feet_r');
      if (wingFeetL && wingFeetR) {
        const feetBreath = Math.cos(time * 2.1) * 0.08;
        wingFeetL.rotation.y = -0.42 + feetBreath;
        wingFeetL.rotation.x = -feetBreath * 0.5;
        wingFeetR.rotation.y = 0.42 - feetBreath;
        wingFeetR.rotation.x = -feetBreath * 0.5;
      }

      // 4. TRIPLE OPHANIM GYROSCOPIC WAR-WHEELS (輪中之輪旋轉)
      const ringOuter = this.getCachedLimb(mesh, 'ophanim_ring_outer');
      const ringMid = this.getCachedLimb(mesh, 'ophanim_ring_mid');
      const ringInner = this.getCachedLimb(mesh, 'ophanim_ring_inner');
      const spinSpeed = isPhase2 ? 2.8 : 1.3;
      if (ringOuter) {
        ringOuter.rotation.x += delta * spinSpeed * 1.1;
        ringOuter.rotation.z += delta * spinSpeed * 0.85;
      }
      if (ringMid) {
        ringMid.rotation.y += delta * spinSpeed * 1.6;
        ringMid.rotation.z -= delta * spinSpeed * 0.7;
      }
      if (ringInner) {
        ringInner.rotation.y -= delta * spinSpeed * 2.1;
        ringInner.rotation.x -= delta * spinSpeed * 1.1;
      }

      // 5. JUDGMENT GREATSWORD CLEAVE & POISE
      const bladeArm = this.getCachedLimb(mesh, 'blade_arm');
      if (bladeArm) {
        const cleave = isPhase2
          ? Math.sin(time * 4.2) * 0.42 - 0.35
          : Math.sin(time * 1.8) * 0.16 - 0.1;
        bladeArm.rotation.x = cleave;
        bladeArm.rotation.z = Math.cos(time * (isPhase2 ? 3.4 : 1.5)) * 0.14 - 0.12;
      }

      // 6. FLOWING ROBE TAIL RIBBONS
      const robeC = this.getCachedLimb(mesh, 'robe_tail_c');
      const robeL = this.getCachedLimb(mesh, 'robe_tail_l');
      const robeR = this.getCachedLimb(mesh, 'robe_tail_r');
      const wave = Math.sin(time * (isPhase2 ? 5.2 : 2.8)) * 0.16;
      if (robeC) robeC.rotation.x = 0.22 + wave;
      if (robeL) robeL.rotation.x = 0.26 - wave * 0.8;
      if (robeR) robeR.rotation.x = 0.26 + wave * 0.8;

      // 7. ORBITAL SPEARS & PULSING CORE & HALO
      const spears = this.getCachedLimb(mesh, 'orbital_spears');
      if (spears) {
        spears.position.y = 2.35 + Math.sin(time * 2.4) * 0.14;
        spears.rotation.z = Math.sin(time * (isPhase2 ? 2.8 : 1.1)) * 0.18;
      }

      const core = this.getCachedLimb(mesh, 'fire_core');
      if (core) {
        const pulse = 1.0 + Math.sin(time * (isPhase2 ? 7.5 : 4.0)) * (isPhase2 ? 0.08 : 0.04);
        core.scale.set(pulse, pulse, pulse);
      }

      const halo = this.getCachedLimb(mesh, 'halo');
      if (halo) {
        halo.rotation.z += delta * (isPhase2 ? 2.8 : 1.2);
      }

      const sparks = this.getCachedLimb(mesh, 'holy_sparks');
      if (sparks) {
        sparks.rotation.y += delta * (isPhase2 ? 2.4 : 1.1);
      }
    } else if (mob.type === 'spider') {
      for (let i = 0; i < 4; i++) {
        const legL = this.getCachedLimb(mesh, `sleg_l_${i}`);
        const legR = this.getCachedLimb(mesh, `sleg_r_${i}`);
        const phase = i % 2 === 0 ? 0 : Math.PI;
        if (legL) legL.rotation.y = (i - 1.5) * 0.22 + (isMoving ? Math.sin(time * 2.2 + phase) * 0.28 : 0);
        if (legR) legR.rotation.y = -(i - 1.5) * 0.22 - (isMoving ? Math.sin(time * 2.2 + phase) * 0.28 : 0);
      }
    } else if (mob.type === 'chicken') {
      const legL = this.getCachedLimb(mesh, 'leg_l');
      const legR = this.getCachedLimb(mesh, 'leg_r');
      const wingL = this.getCachedLimb(mesh, 'wing_l');
      const wingR = this.getCachedLimb(mesh, 'wing_r');
      if (legL && legR) {
        legL.rotation.x = isMoving ? Math.sin(time * 1.8) * 0.65 : 0;
        legR.rotation.x = isMoving ? -Math.sin(time * 1.8) * 0.65 : 0;
      }
      if (wingL && wingR) {
        const flap = !mob.isGrounded ? Math.sin(time * 4.5) * 0.75 + 0.5 : isMoving ? Math.sin(time * 2) * 0.15 : 0;
        wingL.rotation.z = flap;
        wingR.rotation.z = -flap;
      }
    } else if (mob.type === 'zombie' || mob.type === 'enderman' || mob.type === 'iron_golem') {
      const legL = this.getCachedLimb(mesh, 'leg_l');
      const legR = this.getCachedLimb(mesh, 'leg_r');
      const armL = this.getCachedLimb(mesh, 'arm_l');
      const armR = this.getCachedLimb(mesh, 'arm_r');
      const swing = isMoving ? Math.sin(time) * 0.6 : 0;
      if (legL && legR) {
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
      }
      if (armL && armR && mob.type !== 'zombie') {
        armL.rotation.x = mob.state === 'attack' ? -1.4 : -swing * 0.85;
        armR.rotation.x = mob.state === 'attack' ? -1.4 : swing * 0.85;
      }
    } else if (
      mob.type === 'pig' ||
      mob.type === 'cow' ||
      mob.type === 'sheep' ||
      mob.type === 'wolf' ||
      mob.type === 'creeper'
    ) {
      const fl = this.getCachedLimb(mesh, 'paw_fl');
      const fr = this.getCachedLimb(mesh, 'paw_fr');
      const bl = this.getCachedLimb(mesh, 'paw_bl');
      const br = this.getCachedLimb(mesh, 'paw_br');
      const swing = isMoving ? Math.sin(time * 1.2) * 0.55 : 0;
      if (fl) fl.rotation.x = swing;
      if (br) br.rotation.x = swing;
      if (fr) fr.rotation.x = -swing;
      if (bl) bl.rotation.x = -swing;
      if (mob.type === 'wolf') {
        const tail = this.getCachedLimb(mesh, 'tail');
        if (tail) tail.rotation.z = Math.sin(time * 2.5) * 0.25;
      }
    }
  }

  private trySpawnAroundPlayer(playerPos: THREE.Vector3, mobSpawnMultiplier: number) {
    const dim = this.world.currentWorldType;

    // Dimension-exclusive ambient creatures ONLY (zero Overworld mobs in Sun, Moon, or Cosmos!)
    if (dim === 'sun' || dim === 'moon' || dim === 'cosmos') {
      const exclusiveCount = this.mobs.filter(
        (m) =>
          m.type === 'solar_sprite' ||
          m.type === 'phoenix' ||
          m.type === 'moon_rabbit' ||
          m.type === 'lunar_wisp' ||
          m.type === 'star_jelly' ||
          m.type === 'astral_sentinel'
      ).length;
      if (exclusiveCount < 8) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 10 + Math.random() * 18;
        const x = playerPos.x + Math.cos(angle) * dist;
        const z = playerPos.z + Math.sin(angle) * dist;
        const surfaceY = this.findSurfaceY(x, z);
        const type: MobType =
          dim === 'sun'
            ? Math.random() < 0.55
              ? 'solar_sprite'
              : 'phoenix'
            : dim === 'moon'
              ? Math.random() < 0.55
                ? 'moon_rabbit'
                : 'lunar_wisp'
              : Math.random() < 0.55
                ? 'star_jelly'
                : 'astral_sentinel';
        const spawnY = type === 'moon_rabbit' ? surfaceY : surfaceY + 2.5;
        this.createMob(type, x, spawnY, z);
      }
      return;
    }

    const currentMonsters = this.mobs.filter(
      (m) => m.type === 'skeleton' || m.type === 'zombie' || m.type === 'creeper' || m.type === 'spider' || m.type === 'enderman'
    ).length;
    const currentAnimals = this.mobs.filter(
      (m) => m.type === 'rabbit' || m.type === 'cow' || m.type === 'pig' || m.type === 'sheep' || m.type === 'chicken' || m.type === 'wolf'
    ).length;

    // Monsters: high multiplier at night or stormy weather (never spawn in peaceful)
    const maxMonsters = this.difficulty === 'peaceful' ? 0 : Math.floor(9 * mobSpawnMultiplier);
    if (this.difficulty !== 'peaceful' && currentMonsters < maxMonsters && Math.random() < mobSpawnMultiplier) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 22 + Math.random() * 18;
      const x = playerPos.x + Math.cos(angle) * dist;
      const z = playerPos.z + Math.sin(angle) * dist;
      const y = this.findSurfaceY(x, z);

      const roll = Math.random();
      const mobType: MobType =
        roll < 0.28
          ? 'zombie'
          : roll < 0.54
          ? 'skeleton'
          : roll < 0.74
          ? 'spider'
          : roll < 0.90
          ? 'creeper'
          : 'enderman';
      this.createMob(mobType, x, y, z);
    }

    // Peaceful / Biome-adaptive Animals
    if (currentAnimals < 9 && Math.random() < 0.5) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 12 + Math.random() * 18;
      const x = playerPos.x + Math.cos(angle) * dist;
      const z = playerPos.z + Math.sin(angle) * dist;
      const y = this.findSurfaceY(x, z);
      const biome = this.world.getBiome(x, z);

      let animalType: MobType = 'sheep';
      const roll = Math.random();
      if (biome === 'snow') {
        animalType = roll < 0.45 ? 'wolf' : roll < 0.75 ? 'rabbit' : 'sheep';
      } else if (biome === 'forest') {
        animalType = roll < 0.28 ? 'wolf' : roll < 0.55 ? 'chicken' : roll < 0.8 ? 'sheep' : 'pig';
      } else if (biome === 'desert') {
        animalType = 'rabbit';
      } else if (biome === 'swamp') {
        animalType = roll < 0.5 ? 'pig' : 'chicken';
      } else {
        animalType = roll < 0.24 ? 'cow' : roll < 0.48 ? 'pig' : roll < 0.72 ? 'sheep' : roll < 0.9 ? 'chicken' : 'rabbit';
      }
      this.createMob(animalType, x, y, z);
    }
  }

  public checkPlayerAttackRay(
    rayOrigin: THREE.Vector3,
    rayDir: THREE.Vector3,
    range: number = 3.8
  ): { hitMob: MobEntity; distance: number } | null {
    let closestMob: MobEntity | null = null;
    let closestDist = range;
    this._ray.set(rayOrigin, rayDir);

    for (const mob of this.mobs) {
      const isBoss = isBossMobType(mob.type);
      const isCosmic = mob.type === 'cosmic_god';
      const isTall = mob.type === 'enderman' || mob.type === 'iron_golem';
      const isSpider = mob.type === 'spider';
      const isSmall = mob.type === 'rabbit' || mob.type === 'chicken' || mob.type === 'moon_rabbit';
      const effectiveMaxDist = isCosmic ? 22.0 : isBoss ? 18.0 : range;
      const boxCenterY = mob.position.y + (isCosmic ? 4.4 : isBoss ? 2.6 : isTall ? 1.4 : isSpider ? 0.45 : isSmall ? 0.35 : 0.8);
      if (isCosmic) this._raySize.set(5.4, 7.2, 5.4);
      else if (isBoss) this._raySize.set(3.8, 5.2, 3.8);
      else if (isTall) this._raySize.set(1.0, 2.75, 1.0);
      else if (isSpider) this._raySize.set(1.3, 0.9, 1.3);
      else if (isSmall) this._raySize.set(0.65, 0.7, 0.65);
      else this._raySize.set(0.85, 1.8, 0.85);

      this._rayCenter.set(mob.position.x, boxCenterY, mob.position.z);
      this._rayBox.setFromCenterAndSize(this._rayCenter, this._raySize);

      const hitPoint = this._ray.intersectBox(this._rayBox, this._rayHit);
      if (hitPoint) {
        const d = rayOrigin.distanceTo(hitPoint);
        if (d <= effectiveMaxDist && d < closestDist) {
          closestDist = d;
          closestMob = mob;
        }
      }
    }

    return closestMob ? { hitMob: closestMob, distance: closestDist } : null;
  }

  public checkPlayerInteractRay(
    rayOrigin: THREE.Vector3,
    rayDir: THREE.Vector3,
    range: number = 4.2
  ): MobEntity | null {
    let closestVillager: MobEntity | null = null;
    let closestDist = range;
    this._ray.set(rayOrigin, rayDir);
    this._raySize.set(1.0, 2.0, 1.0);

    for (const mob of this.mobs) {
      if (mob.type !== 'villager') continue;
      this._rayCenter.set(mob.position.x, mob.position.y + 0.9, mob.position.z);
      this._rayBox.setFromCenterAndSize(this._rayCenter, this._raySize);

      const hitPoint = this._ray.intersectBox(this._rayBox, this._rayHit);
      if (hitPoint) {
        const d = rayOrigin.distanceTo(hitPoint);
        if (d < closestDist) {
          closestDist = d;
          closestVillager = mob;
        }
      }
    }

    return closestVillager;
  }

  public markTexturesNeedUpdate() {
    const refreshMat = (mat: THREE.Material) => {
      if ('map' in mat && mat.map instanceof THREE.Texture) {
        mat.map.needsUpdate = true;
      }
      mat.needsUpdate = true;
    };

    Object.values(this).forEach((val) => {
      if (val instanceof THREE.Material) {
        refreshMat(val);
      } else if (Array.isArray(val)) {
        val.forEach((item) => {
          if (item instanceof THREE.Material) {
            refreshMat(item);
          }
        });
      }
    });

    this.mobMeshes.forEach((group) => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(refreshMat);
          } else if (obj.material) {
            refreshMat(obj.material);
          }
        }
      });
    });
  }
}
