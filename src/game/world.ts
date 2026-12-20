import * as THREE from 'three';
import { BlockType, WorldType, BiomeType, BoardMetadata, InventoryItem } from '../types';
import { textureManager } from './textures';
import { soundManager } from './audio';
import { ITEM_DEFINITIONS } from './crafting';
import { translateText } from '../i18nContext';
import { isModEnabled } from './mods';
import { generateCustomMarketplaceChunk, getCustomWorldSpawn } from './customWorlds';
import { isMobileOrTabletGPU } from '../utils/webgl';

export interface BreakParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  mesh: THREE.Mesh;
  life: number;
}

interface LightBlockSpec {
  color: number;
  intensity: number;
  tint: [number, number, number];
}

const LIGHT_BLOCK_SPECS: Partial<Record<BlockType, LightBlockSpec>> = {
  torch: { color: 0xffb347, intensity: 4.2, tint: [1.0, 0.72, 0.32] },
  glowstone: { color: 0xffe078, intensity: 4.5, tint: [1.0, 0.85, 0.42] },
  lantern: { color: 0xffc05c, intensity: 4.4, tint: [1.0, 0.76, 0.36] },
  sea_lantern: { color: 0x99f6ff, intensity: 4.4, tint: [0.55, 0.92, 1.0] },
  jack_o_lantern: { color: 0xff9a33, intensity: 4.2, tint: [1.0, 0.62, 0.25] },
  festival_lantern_red: { color: 0xff6e4a, intensity: 4.2, tint: [1.0, 0.48, 0.32] },
  lava: { color: 0xff5a22, intensity: 4.4, tint: [1.0, 0.44, 0.20] },
  magma_block: { color: 0xff6e38, intensity: 3.6, tint: [1.0, 0.50, 0.25] },
  crying_obsidian: { color: 0xb96bff, intensity: 3.8, tint: [0.76, 0.46, 1.0] },
  enchanting_table: { color: 0x80d8ff, intensity: 3.4, tint: [0.56, 0.86, 1.0] },
  redstone_lamp: { color: 0xffd27d, intensity: 4.4, tint: [1.0, 0.82, 0.48] },
  beacon: { color: 0x70fff8, intensity: 4.8, tint: [0.48, 1.0, 0.96] },
  heaven_portal_frame_eye: { color: 0x5efcf2, intensity: 3.4, tint: [0.42, 0.96, 0.94] },
  heaven_portal: { color: 0x9cfcff, intensity: 4.8, tint: [0.62, 0.96, 1.0] },
  neon_cyan_block: { color: 0x22d3ee, intensity: 4.2, tint: [0.22, 0.92, 1.0] },
  cyber_core_block: { color: 0x38bdf8, intensity: 4.4, tint: [0.35, 0.85, 1.0] },
  blaze_forge_brick: { color: 0xf97316, intensity: 4.0, tint: [1.0, 0.56, 0.22] },
  abyssal_coral_block: { color: 0x2dd4bf, intensity: 3.8, tint: [0.28, 0.92, 0.84] },
  trident_altar_block: { color: 0x38bdf8, intensity: 4.2, tint: [0.32, 0.88, 1.0] },
  buoy_beacon_block: { color: 0xfbbf24, intensity: 4.4, tint: [1.0, 0.82, 0.35] },
  confetti_party_block: { color: 0xfde047, intensity: 3.6, tint: [1.0, 0.92, 0.56] },
  starlight_prism_block: { color: 0xc084fc, intensity: 4.4, tint: [0.78, 0.62, 1.0] },
  arcane_rune_block: { color: 0xe879f9, intensity: 4.0, tint: [0.88, 0.52, 1.0] },
  healing_crystal_block: { color: 0x34d399, intensity: 4.4, tint: [0.36, 0.96, 0.68] },
  rainbow_sugar_block: { color: 0xf472b6, intensity: 3.8, tint: [1.0, 0.72, 0.86] },
  clockwork_lantern: { color: 0xfbbf24, intensity: 4.3, tint: [1.0, 0.82, 0.42] },
  glacial_crystal_lamp: { color: 0x38bdf8, intensity: 4.3, tint: [0.42, 0.92, 1.0] },
  amber_resin_lamp: { color: 0xf59e0b, intensity: 4.2, tint: [1.0, 0.74, 0.28] },
  emerald_coin_pile: { color: 0xfde047, intensity: 4.0, tint: [1.0, 0.90, 0.44] },
  sun_disk_lantern: { color: 0xfde047, intensity: 4.6, tint: [1.0, 0.92, 0.48] },
  paper_lantern_gold: { color: 0xfef08a, intensity: 4.2, tint: [1.0, 0.94, 0.62] },
  soul_lantern_block: { color: 0x38bdf8, intensity: 4.2, tint: [0.42, 0.88, 1.0] },
  nectar_glow_block: { color: 0xfbbf24, intensity: 4.1, tint: [1.0, 0.84, 0.36] },
  lightning_coil_block: { color: 0x60a5fa, intensity: 4.6, tint: [0.48, 0.86, 1.0] },
  prism_crystal_lamp: { color: 0xf472b6, intensity: 4.4, tint: [1.0, 0.68, 0.92] },
  crystal_healing_tile: { color: 0xf9a8d4, intensity: 3.8, tint: [1.0, 0.76, 0.88] }
};

interface LightSourceEntry {
  x: number;
  y: number;
  z: number;
  color: number;
  intensity: number;
  tint: [number, number, number];
}

export interface DoorOrientation {
  axis: 'x' | 'z';
  hx: 0.11 | 0.89;
  hz: 0.11 | 0.89;
}

interface CachedExposedBlock {
  type: BlockType;
  x: number;
  y: number;
  z: number;
  aoShade: number;
  bedYaw: number;
  doorYaw: number;
  doorOffsetX: number;
  doorOffsetZ: number;
  isSelfLight: boolean;
}

const SAKURA_PETAL_MAX = 320;
const SAKURA_PETAL_COLORS = [0xffd9e8, 0xffb4cf, 0xfff0f5, 0xff9ec2];

export class VoxelWorld {
  public blocks: Map<string, BlockType> = new Map();
  public playerModifications: Map<string, BlockType> = new Map();
  public generatedChunks: Set<string> = new Set();
  public chunkBlocks: Map<string, Set<string>> = new Map();
  private chunkExposedCache: Map<string, CachedExposedBlock[]> = new Map();
  private chunkLightCache: Map<string, LightSourceEntry[]> = new Map();

  public readonly chunkSize: number = 16;
  public renderRadius: number = 5; // 11x11 chunks = 176x176 blocks expanse around player
  public worldHeight: number = 44;
  public seaLevel: number = 6;

  public currentSeed: number = 88888;
  public currentWorldType: WorldType = 'default';
  public currentWorldId: string = 'default';
  public currentCustomWorldId: string | null = null;
  public isMenuPanorama: boolean = false;
  public centerChunkX: number = 0;
  public centerChunkZ: number = 0;
  public villageLocations: { x: number; y: number; z: number }[] = [];
  public shrineLocations: { x: number; y: number; z: number }[] = [];
  public heavenPortalLocation: { x: number; y: number; z: number } | null = null;
  public treasureChestLoot: Map<string, (InventoryItem | null)[]> = new Map();

  public boardData: Map<string, BoardMetadata> = new Map();
  private boardMeshes: Map<string, THREE.Group> = new Map();
  public doorOrientations: Map<string, DoorOrientation> = new Map();

  private instancedMeshes: Map<BlockType, THREE.InstancedMesh> = new Map();
  private maxInstances: Map<BlockType, number> = new Map();
  private knownBlockTypes: Set<BlockType> = new Set();
  private dummy = new THREE.Object3D();
  private dirty: boolean = true;

  // Visual particles for broken blocks
  private particles: BreakParticle[] = [];
  private particleGeom = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  private colorBurstMats: Map<number, THREE.MeshBasicMaterial> = new Map();

  // Shrine sakura cherry blossom wind particle system (single-draw-call InstancedMesh)
  private sakuraPetalMesh!: THREE.InstancedMesh;
  private sakuraPetalDummy = new THREE.Object3D();
  private sakuraWindTime: number = 0;
  private sakuraUploadAccum: number = 0.04;
  private sakuraInitialized: boolean = false;
  private sakuraLastAnchorX: number = 0;
  private sakuraLastAnchorZ: number = 0;
  private readonly petalX = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalY = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalZ = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalVy = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalFloorY = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalPhase = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalSway = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalScale = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalRotX = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalRotY = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalRotZ = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalSpinX = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalSpinY = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalSpinZ = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalAge = new Float32Array(SAKURA_PETAL_MAX);
  private readonly petalLife = new Float32Array(SAKURA_PETAL_MAX);

  // Tracked saplings & crops for periodic growth ticks
  private trackedPlants: Set<string> = new Set();
  private plantTickTimer: number = 0;

  // Tracked light-emitting blocks & pooled 7x7 illumination lights
  private lightSources: LightSourceEntry[] = [];
  private readonly _lightCandidates: { src: LightSourceEntry; distSq: number }[] = [];
  private readonly _blockLightMap: Map<number, number> = new Map();
  private pointLightPool: THREE.PointLight[] = [];
  private lightUpdateTimer: number = 0;
  private lightsDirty: boolean = true;
  private readonly tempLightColor = new THREE.Color();

  // Outline helper for highlighted block
  public selectionBox: THREE.LineSegments;

  constructor(public scene: THREE.Scene) {
    this.createInstancedMeshes();
    this.createSakuraPetalMesh();

    // Pool of 10 non-shadow-casting PointLights illuminating up to 56 blocks away
    for (let i = 0; i < 10; i++) {
      const pl = new THREE.PointLight(0xffb347, 0, 14.0, 1.15);
      pl.castShadow = false;
      pl.visible = false;
      this.pointLightPool.push(pl);
      this.scene.add(pl);
    }

    this.generateMenuPanorama();

    // Selection wireframe box
    const boxGeom = new THREE.BoxGeometry(1.004, 1.004, 1.004);
    const edges = new THREE.EdgesGeometry(boxGeom);
    this.selectionBox = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.85,
        depthWrite: false
      })
    );
    this.selectionBox.renderOrder = 5;
    this.selectionBox.visible = false;
    this.scene.add(this.selectionBox);
  }

  public getKey(x: number, y: number, z: number): string {
    return `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
  }

  public getBlock(x: number, y: number, z: number): BlockType {
    const key = this.getKey(x, y, z);
    const existing = this.blocks.get(key);
    if (existing !== undefined) return existing;

    const cx = Math.floor(x / this.chunkSize);
    const cz = Math.floor(z / this.chunkSize);
    const chunkKey = `${cx},${cz}`;
    if (!this.generatedChunks.has(chunkKey)) {
      this.generateChunk(cx, cz);
      return this.blocks.get(key) || 'air';
    }

    return 'air';
  }

  public setBlock(x: number, y: number, z: number, type: BlockType, playSound: boolean = true): boolean {
    const key = this.getKey(x, y, z);
    const prev = this.blocks.get(key);

    const cx = Math.floor(x / this.chunkSize);
    const cz = Math.floor(z / this.chunkSize);
    const chunkKey = `${cx},${cz}`;
    let bSet = this.chunkBlocks.get(chunkKey);
    if (!bSet) {
      bSet = new Set();
      this.chunkBlocks.set(chunkKey, bSet);
    }

    if (type === 'air') {
      if (prev && prev !== 'air') {
        this.blocks.delete(key);
        bSet.delete(key);
        this.trackedPlants.delete(key);
        this.playerModifications.set(key, 'air');
        if (prev === 'chalkboard_black' || prev === 'whiteboard_white') {
          this.removeBoardAtKey(key);
        }
        if (this.isDoorBlockType(prev)) {
          const doorBottomY = prev === 'door_oak_top' || prev === 'door_oak_top_open' ? y - 1 : y;
          const d1 = this.doorOrientations.delete(this.getKey(x, doorBottomY, z));
          const d2 = this.doorOrientations.delete(key);
          if (d1 || d2) this.saveDoorsForWorld();
        }
        if (playSound) {
          soundManager.playBlockBreak(prev);
          this.spawnBreakParticles(x + 0.5, y + 0.5, z + 0.5, prev);
        }
        this.invalidateChunkCacheForBlock(x, z);
        this.dirty = true;
        return true;
      }
      return false;
    }

    this.blocks.set(key, type);
    bSet.add(key);
    this.playerModifications.set(key, type);
    if (this.isGrowablePlant(type)) {
      this.trackedPlants.add(key);
    } else {
      this.trackedPlants.delete(key);
    }
    if (type === 'chalkboard_black' || type === 'whiteboard_white') {
      if (!this.boardData.has(key)) {
        this.boardData.set(key, {
          text: translateText(
            type === 'whiteboard_white'
              ? '教育版白板\n右鍵點擊即可書寫筆記'
              : '教育版黑板\n右鍵點擊即可書寫粉筆字'
          ),
          colorMode: type === 'whiteboard_white' ? 'white' : 'black',
          size: 'poster',
          facing: 0
        });
        this.saveBoardsForWorld();
      }
    } else if (prev === 'chalkboard_black' || prev === 'whiteboard_white') {
      this.removeBoardAtKey(key);
    }
    if (!this.isDoorBlockType(type) && prev && this.isDoorBlockType(prev)) {
      const doorBottomY = prev === 'door_oak_top' || prev === 'door_oak_top_open' ? y - 1 : y;
      const d1 = this.doorOrientations.delete(this.getKey(x, doorBottomY, z));
      const d2 = this.doorOrientations.delete(key);
      if (d1 || d2) this.saveDoorsForWorld();
    }
    if (playSound) {
      soundManager.playBlockPlace(type);
    }
    this.invalidateChunkCacheForBlock(x, z);
    this.dirty = true;
    return true;
  }

  private isGrowablePlant(type: BlockType): boolean {
    return (
      type === 'oak_sapling' ||
      type === 'birch_sapling' ||
      type === 'spruce_sapling' ||
      type === 'sakura_sapling' ||
      type === 'aether_sapling' ||
      type === 'pumpkin_crop' ||
      type === 'melon_crop' ||
      type === 'sugar_cane'
    );
  }

  private getBoardStorageKey(worldId: string): string {
    return `pirate_minecraft_boards_v1_${worldId || 'default'}`;
  }

  private getDoorStorageKey(worldId: string): string {
    return `pirate_minecraft_doors_v1_${worldId || 'default'}`;
  }

  private isDoorBlockType(type: BlockType): boolean {
    return (
      type === 'door_oak' ||
      type === 'door_oak_top' ||
      type === 'door_oak_open' ||
      type === 'door_oak_top_open'
    );
  }

  private isWallForDoor(b: BlockType): boolean {
    return (
      b !== 'air' &&
      !this.isDoorBlockType(b) &&
      b !== 'water' &&
      b !== 'lava' &&
      b !== 'torch' &&
      b !== 'wheat_crop' &&
      b !== 'pumpkin_crop' &&
      b !== 'melon_crop' &&
      b !== 'oak_sapling' &&
      b !== 'birch_sapling' &&
      b !== 'spruce_sapling' &&
      b !== 'sakura_sapling' &&
      b !== 'aether_sapling' &&
      b !== 'tall_grass' &&
      b !== 'poppy' &&
      b !== 'dandelion' &&
      b !== 'sugar_cane' &&
      b !== 'ladder' &&
      b !== 'heaven_portal'
    );
  }

  public loadDoorsForWorld(worldId: string) {
    this.doorOrientations.clear();
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(this.getDoorStorageKey(worldId || this.currentWorldId));
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, DoorOrientation>;
      Object.entries(parsed).forEach(([k, v]) => {
        if (
          v &&
          (v.axis === 'x' || v.axis === 'z') &&
          (v.hx === 0.11 || v.hx === 0.89) &&
          (v.hz === 0.11 || v.hz === 0.89)
        ) {
          this.doorOrientations.set(k, v);
        }
      });
    } catch (err) {
      console.warn('Failed to load door orientations:', err);
    }
  }

  public saveDoorsForWorld() {
    if (typeof window === 'undefined') return;
    try {
      const obj: Record<string, DoorOrientation> = {};
      this.doorOrientations.forEach((v, k) => {
        obj[k] = v;
      });
      localStorage.setItem(this.getDoorStorageKey(this.currentWorldId), JSON.stringify(obj));
    } catch (err) {
      console.warn('Failed to save door orientations:', err);
    }
  }

  public setDoorOrientation(x: number, yBottom: number, z: number, orientation: DoorOrientation) {
    const key = this.getKey(x, yBottom, z);
    this.doorOrientations.set(key, orientation);
    this.saveDoorsForWorld();
    this.invalidateChunkCacheForBlock(x, z);
    this.dirty = true;
  }

  public computePlacementDoorOrientation(
    x: number,
    yBottom: number,
    z: number,
    lookDirX: number,
    lookDirZ: number
  ): DoorOrientation {
    const westWall =
      this.isWallForDoor(this.getBlock(x - 1, yBottom, z)) ||
      this.isWallForDoor(this.getBlock(x - 1, yBottom + 1, z));
    const eastWall =
      this.isWallForDoor(this.getBlock(x + 1, yBottom, z)) ||
      this.isWallForDoor(this.getBlock(x + 1, yBottom + 1, z));
    const northWall =
      this.isWallForDoor(this.getBlock(x, yBottom, z - 1)) ||
      this.isWallForDoor(this.getBlock(x, yBottom + 1, z - 1));
    const southWall =
      this.isWallForDoor(this.getBlock(x, yBottom, z + 1)) ||
      this.isWallForDoor(this.getBlock(x, yBottom + 1, z + 1));

    const westDoor = this.isDoorBlockType(this.getBlock(x - 1, yBottom, z));
    const eastDoor = this.isDoorBlockType(this.getBlock(x + 1, yBottom, z));
    const northDoor = this.isDoorBlockType(this.getBlock(x, yBottom, z - 1));
    const southDoor = this.isDoorBlockType(this.getBlock(x, yBottom, z + 1));

    let axis: 'x' | 'z' = Math.abs(lookDirZ) >= Math.abs(lookDirX) ? 'x' : 'z';
    const hasXFrame = (westWall || westDoor) && (eastWall || eastDoor) && !northWall && !southWall;
    const hasZFrame = (northWall || northDoor) && (southWall || southDoor) && !westWall && !eastWall;
    if (hasXFrame && !hasZFrame) axis = 'x';
    else if (hasZFrame && !hasXFrame) axis = 'z';

    if (axis === 'x') {
      const hz: 0.11 | 0.89 = lookDirZ <= 0 ? 0.89 : 0.11;
      let hx: 0.11 | 0.89;
      if (eastDoor && !westDoor) hx = 0.11;
      else if (westDoor && !eastDoor) hx = 0.89;
      else if (westWall && !eastWall) hx = 0.11;
      else if (eastWall && !westWall) hx = 0.89;
      else hx = lookDirZ <= 0 ? 0.11 : 0.89;
      return { axis, hx, hz };
    }

    const hx: 0.11 | 0.89 = lookDirX <= 0 ? 0.89 : 0.11;
    let hz: 0.11 | 0.89;
    if (southDoor && !northDoor) hz = 0.11;
    else if (northDoor && !southDoor) hz = 0.89;
    else if (northWall && !southWall) hz = 0.11;
    else if (southWall && !northWall) hz = 0.89;
    else hz = lookDirX <= 0 ? 0.89 : 0.11;
    return { axis, hx, hz };
  }

  private hasOverheadBlockDirect(x: number, baseY: number, z: number): boolean {
    for (let dy = 2; dy <= 7; dy++) {
      if (this.isWallForDoor(this.getBlockDirect(x, baseY + dy, z))) {
        return true;
      }
    }
    return false;
  }

  private inferDoorOrientationDirect(x: number, yBottom: number, z: number): DoorOrientation {
    const westWall =
      this.isWallForDoor(this.getBlockDirect(x - 1, yBottom, z)) ||
      this.isWallForDoor(this.getBlockDirect(x - 1, yBottom + 1, z));
    const eastWall =
      this.isWallForDoor(this.getBlockDirect(x + 1, yBottom, z)) ||
      this.isWallForDoor(this.getBlockDirect(x + 1, yBottom + 1, z));
    const northWall =
      this.isWallForDoor(this.getBlockDirect(x, yBottom, z - 1)) ||
      this.isWallForDoor(this.getBlockDirect(x, yBottom + 1, z - 1));
    const southWall =
      this.isWallForDoor(this.getBlockDirect(x, yBottom, z + 1)) ||
      this.isWallForDoor(this.getBlockDirect(x, yBottom + 1, z + 1));

    const westDoor = this.isDoorBlockType(this.getBlockDirect(x - 1, yBottom, z));
    const eastDoor = this.isDoorBlockType(this.getBlockDirect(x + 1, yBottom, z));
    const northDoor = this.isDoorBlockType(this.getBlockDirect(x, yBottom, z - 1));
    const southDoor = this.isDoorBlockType(this.getBlockDirect(x, yBottom, z + 1));

    const xScore = (westWall ? 2 : 0) + (eastWall ? 2 : 0) + (westDoor ? 1 : 0) + (eastDoor ? 1 : 0);
    const zScore = (northWall ? 2 : 0) + (southWall ? 2 : 0) + (northDoor ? 1 : 0) + (southDoor ? 1 : 0);

    let axis: 'x' | 'z' = 'x';
    if (zScore > xScore) {
      axis = 'z';
    } else if (xScore === zScore && !westWall && !eastWall && (northWall || southWall)) {
      axis = 'z';
    }

    if (axis === 'x') {
      let hx: 0.11 | 0.89 = 0.11;
      if (eastDoor && !westDoor) hx = 0.11;
      else if (westDoor && !eastDoor) hx = 0.89;
      else if (eastWall && !westWall) hx = 0.89;
      else hx = 0.11;

      const northRoof = this.hasOverheadBlockDirect(x, yBottom, z - 1);
      const southRoof = this.hasOverheadBlockDirect(x, yBottom, z + 1);
      let hz: 0.11 | 0.89 = 0.89;
      if (southRoof && !northRoof) hz = 0.11;
      else if (northRoof && !southRoof) hz = 0.89;
      return { axis: 'x', hx, hz };
    }

    let hz: 0.11 | 0.89 = 0.11;
    if (southDoor && !northDoor) hz = 0.11;
    else if (northDoor && !southDoor) hz = 0.89;
    else if (southWall && !northWall) hz = 0.89;
    else hz = 0.11;

    const westRoof = this.hasOverheadBlockDirect(x - 1, yBottom, z);
    const eastRoof = this.hasOverheadBlockDirect(x + 1, yBottom, z);
    let hx: 0.11 | 0.89 = 0.11;
    if (westRoof && !eastRoof) hx = 0.89;
    else if (eastRoof && !westRoof) hx = 0.11;
    return { axis: 'z', hx, hz };
  }

  private resolveDoorTransform(
    x: number,
    y: number,
    z: number,
    type: BlockType
  ): { doorYaw: number; doorOffsetX: number; doorOffsetZ: number } {
    const isTop = type === 'door_oak_top' || type === 'door_oak_top_open';
    const isOpen = type === 'door_oak_open' || type === 'door_oak_top_open';
    const maybeBottom = isTop ? y - 1 : y;
    const yBottom =
      isTop && this.isDoorBlockType(this.getBlockDirect(x, maybeBottom, z)) ? maybeBottom : y;

    const orient =
      this.doorOrientations.get(this.getKey(x, yBottom, z)) ||
      this.inferDoorOrientationDirect(x, yBottom, z);

    const ux = orient.hx < 0.5 ? 1 : -1;
    const uz = orient.hz < 0.5 ? 1 : -1;
    const dx = orient.axis === 'x' ? (isOpen ? 0 : ux) : (isOpen ? ux : 0);
    const dz = orient.axis === 'x' ? (isOpen ? uz : 0) : (isOpen ? 0 : uz);

    return {
      doorOffsetX: orient.hx + 0.39 * dx,
      doorOffsetZ: orient.hz + 0.39 * dz,
      doorYaw: Math.atan2(-dz, dx)
    };
  }

  public loadBoardsForWorld(worldId: string) {
    this.currentWorldId = worldId || 'default';
    this.boardData.clear();
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(this.getBoardStorageKey(this.currentWorldId));
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, BoardMetadata>;
          Object.entries(parsed).forEach(([k, v]) => {
            if (v && typeof v.text === 'string') {
              this.boardData.set(k, v);
            }
          });
        }
      } catch (err) {
        console.warn('Failed to load board metadata:', err);
      }
    }
    this.syncBoardMeshes();
  }

  public saveBoardsForWorld() {
    if (typeof window === 'undefined') return;
    try {
      const obj: Record<string, BoardMetadata> = {};
      this.boardData.forEach((v, k) => {
        obj[k] = v;
      });
      localStorage.setItem(this.getBoardStorageKey(this.currentWorldId), JSON.stringify(obj));
    } catch (err) {
      console.warn('Failed to save board metadata:', err);
    }
  }

  public getBoardMetadata(x: number, y: number, z: number): BoardMetadata {
    const key = this.getKey(x, y, z);
    const existing = this.boardData.get(key);
    if (existing) return existing;
    const blockType = this.getBlock(x, y, z);
    const isWhite = blockType === 'whiteboard_white';
    return {
      text: translateText(
        isWhite
          ? '教育版白板\n右鍵點擊即可書寫筆記'
          : '教育版黑板\n右鍵點擊即可書寫粉筆字'
      ),
      colorMode: isWhite ? 'white' : 'black',
      size: 'poster',
      facing: 0
    };
  }

  public setBoardMetadata(x: number, y: number, z: number, meta: BoardMetadata) {
    const key = this.getKey(x, y, z);
    const nextBlockType: BlockType = meta.colorMode === 'white' ? 'whiteboard_white' : 'chalkboard_black';
    this.boardData.set(key, { ...meta });

    if (this.blocks.get(key) !== nextBlockType) {
      this.blocks.set(key, nextBlockType);
      this.playerModifications.set(key, nextBlockType);
      const cx = Math.floor(x / this.chunkSize);
      const cz = Math.floor(z / this.chunkSize);
      const chunkKey = `${cx},${cz}`;
      let bSet = this.chunkBlocks.get(chunkKey);
      if (!bSet) {
        bSet = new Set();
        this.chunkBlocks.set(chunkKey, bSet);
      }
      bSet.add(key);
    }

    this.saveBoardsForWorld();
    this.rebuildSingleBoardMesh(key, nextBlockType);
  }

  private disposeBoardGroup(group: THREE.Group) {
    this.scene.remove(group);
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && 'map' in m && m.map) {
            (m.map as THREE.Texture).dispose();
          }
          m?.dispose();
        });
      }
    });
  }

  private removeBoardAtKey(key: string) {
    this.boardData.delete(key);
    const existingGroup = this.boardMeshes.get(key);
    if (existingGroup) {
      this.disposeBoardGroup(existingGroup);
      this.boardMeshes.delete(key);
    }
    this.saveBoardsForWorld();
  }

  private clearBoardMeshes() {
    this.boardMeshes.forEach((group) => {
      this.disposeBoardGroup(group);
    });
    this.boardMeshes.clear();
  }

  private createBoardCanvasTexture(meta: BoardMetadata): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d')!;

    const isWhite = meta.colorMode === 'white';
    // Base surface
    ctx.fillStyle = isWhite ? '#f8fafc' : '#161b1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (isWhite) {
      // Subtle grid lines for whiteboard
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 32; gx < canvas.width; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
      }
      for (let gy = 32; gy < canvas.height; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(canvas.width, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    } else {
      // Chalkboard subtle dust streaks
      const grad = ctx.createRadialGradient(256, 160, 20, 256, 160, 250);
      grad.addColorStop(0, 'rgba(255,255,255,0.05)');
      grad.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    }

    // Wrap lines cleanly for CJK and ASCII
    const rawText = translateText(
      (meta.text || '').trim() || (isWhite ? '白板筆記' : '黑板筆記')
    );
    const maxWidth = canvas.width - 48;
    const paragraphs = rawText.split('\n');
    const initialFontSize = paragraphs.length > 5 || rawText.length > 85 ? 22 : paragraphs.length > 3 || rawText.length > 42 ? 27 : 34;
    ctx.font = `bold ${initialFontSize}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;

    const wrappedLines: string[] = [];
    for (const para of paragraphs) {
      if (!para) {
        wrappedLines.push('');
        continue;
      }
      let current = '';
      for (const ch of para) {
        const test = current + ch;
        if (ctx.measureText(test).width > maxWidth && current.length > 0) {
          wrappedLines.push(current);
          current = ch;
        } else {
          current = test;
        }
      }
      if (current) wrappedLines.push(current);
    }

    const lineHeight = initialFontSize * 1.32;
    const visibleLines = wrappedLines.slice(0, 8);
    const totalHeight = visibleLines.length * lineHeight;
    const startY = Math.max(44, (canvas.height - totalHeight) / 2 + initialFontSize * 0.72);

    ctx.fillStyle = isWhite ? '#0f172a' : '#f8fafc';
    ctx.textAlign = 'center';
    visibleLines.forEach((line, idx) => {
      ctx.fillText(line, canvas.width / 2, startY + idx * lineHeight);
    });

    // Subtle footer hint
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = isWhite ? 'rgba(71, 85, 105, 0.72)' : 'rgba(226, 232, 240, 0.55)';
    ctx.fillText(translateText('教育版 · 右鍵編輯'), canvas.width - 14, canvas.height - 12);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  private buildBoardGroup(x: number, y: number, z: number, meta: BoardMetadata): THREE.Group {
    const group = new THREE.Group();
    const isWhite = meta.colorMode === 'white';
    const sizeSpec =
      meta.size === 'slate'
        ? { w: 0.94, h: 0.78, hasLegs: false }
        : meta.size === 'board'
        ? { w: 2.52, h: 1.54, hasLegs: true }
        : { w: 1.76, h: 0.94, hasLegs: false };

    const frameMat = new THREE.MeshLambertMaterial({
      color: isWhite ? 0xcbd5e1 : 0x7c5634
    });
    const trimMat = new THREE.MeshLambertMaterial({
      color: isWhite ? 0x475569 : 0x5c3d22
    });

    const boardDepth = 0.08;
    const frameThickness = 0.07;

    // Backing panel
    const backMesh = new THREE.Mesh(
      new THREE.BoxGeometry(sizeSpec.w, sizeSpec.h, boardDepth),
      frameMat
    );
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    group.add(backMesh);

    // Front writing surface with CanvasTexture
    const canvasTex = this.createBoardCanvasTexture(meta);
    const faceMat = new THREE.MeshBasicMaterial({ map: canvasTex });
    const faceW = sizeSpec.w - frameThickness * 2;
    const faceH = sizeSpec.h - frameThickness * 2;
    const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(faceW, faceH), faceMat);
    frontPanel.position.set(0, 0, boardDepth / 2 + 0.005);
    group.add(frontPanel);

    // Back writing surface (so legible from both sides like a classroom divider)
    const backPanel = new THREE.Mesh(new THREE.PlaneGeometry(faceW, faceH), faceMat);
    backPanel.position.set(0, 0, -(boardDepth / 2 + 0.005));
    backPanel.rotation.y = Math.PI;
    group.add(backPanel);

    // Raised border trim rails
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(sizeSpec.w + 0.02, frameThickness, boardDepth + 0.025),
      trimMat
    );
    topRail.position.set(0, sizeSpec.h / 2 - frameThickness / 2, 0);
    group.add(topRail);

    const trayRail = new THREE.Mesh(
      new THREE.BoxGeometry(sizeSpec.w + 0.04, frameThickness * 1.1, boardDepth + 0.09),
      trimMat
    );
    trayRail.position.set(0, -sizeSpec.h / 2 + frameThickness / 2, 0.02);
    group.add(trayRail);

    // Chalk sticks or Whiteboard markers on the tray
    const stickMat1 = new THREE.MeshBasicMaterial({ color: isWhite ? 0x0f172a : 0xf8fafc });
    const stickMat2 = new THREE.MeshBasicMaterial({ color: isWhite ? 0x0284c7 : 0xfacc15 });
    const stick1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), stickMat1);
    stick1.position.set(-sizeSpec.w * 0.22, -sizeSpec.h / 2 + frameThickness + 0.012, boardDepth / 2 + 0.035);
    const stick2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), stickMat2);
    stick2.position.set(-sizeSpec.w * 0.05, -sizeSpec.h / 2 + frameThickness + 0.012, boardDepth / 2 + 0.035);
    group.add(stick1, stick2);

    // Twin classroom legs for large 2x3 boards
    if (sizeSpec.hasLegs) {
      const legH = 0.56;
      const legGeom = new THREE.BoxGeometry(0.1, legH, 0.12);
      const leftLeg = new THREE.Mesh(legGeom, trimMat);
      leftLeg.position.set(-sizeSpec.w * 0.36, -sizeSpec.h / 2 - legH / 2 + 0.04, 0);
      const rightLeg = new THREE.Mesh(legGeom, trimMat);
      rightLeg.position.set(sizeSpec.w * 0.36, -sizeSpec.h / 2 - legH / 2 + 0.04, 0);
      group.add(leftLeg, rightLeg);
    }

    const yOffset = sizeSpec.hasLegs ? sizeSpec.h / 2 + 0.52 - 0.5 : 0.5;
    group.position.set(x + 0.5, y + yOffset, z + 0.5);
    group.rotation.y = (meta.facing || 0) * (Math.PI / 2);
    return group;
  }

  private rebuildSingleBoardMesh(key: string, blockType: BlockType) {
    const old = this.boardMeshes.get(key);
    if (old) {
      this.disposeBoardGroup(old);
      this.boardMeshes.delete(key);
    }
    const [x, y, z] = key.split(',').map(Number);
    const stored = this.boardData.get(key);
    const isWhite = blockType === 'whiteboard_white';
    const meta: BoardMetadata = stored || {
      text: translateText(
        isWhite
          ? '教育版白板\n右鍵點擊即可書寫筆記'
          : '教育版黑板\n右鍵點擊即可書寫粉筆字'
      ),
      colorMode: isWhite ? 'white' : 'black',
      size: 'poster',
      facing: 0
    };
    if (!stored) this.boardData.set(key, meta);

    const group = this.buildBoardGroup(x, y, z, meta);
    this.scene.add(group);
    this.boardMeshes.set(key, group);
  }

  public syncBoardMeshes() {
    // Remove boards no longer present in blocks
    Array.from(this.boardMeshes.keys()).forEach((key) => {
      const t = this.blocks.get(key);
      if (t !== 'chalkboard_black' && t !== 'whiteboard_white') {
        const g = this.boardMeshes.get(key);
        if (g) this.disposeBoardGroup(g);
        this.boardMeshes.delete(key);
      }
    });

    // Ensure every chalkboard/whiteboard block has an active 3D mesh
    this.blocks.forEach((type, key) => {
      if (type === 'chalkboard_black' || type === 'whiteboard_white') {
        if (!this.boardMeshes.has(key)) {
          this.rebuildSingleBoardMesh(key, type);
        }
      }
    });
  }

  public explodeAt(centerX: number, centerY: number, centerZ: number, radius: number = 3.5) {
    soundManager.playExplosion();
    const rInt = Math.ceil(radius);
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq <= radius * radius) {
            const bx = Math.floor(centerX + dx);
            const by = Math.floor(centerY + dy);
            const bz = Math.floor(centerZ + dz);
            const block = this.getBlock(bx, by, bz);
            if (block !== 'air' && block !== 'bedrock' && block !== 'obsidian') {
              this.setBlock(bx, by, bz, 'air', false);
              if (Math.random() < 0.25) {
                this.spawnBreakParticles(bx + 0.5, by + 0.5, bz + 0.5, block);
              }
            }
          }
        }
      }
    }
    this.dirty = true;
  }

  public detonateTnt(x: number, y: number, z: number) {
    this.setBlock(x, y, z, 'air', false);
    this.explodeAt(x + 0.5, y + 0.5, z + 0.5, 4.0);
  }

  public absorbWaterWithSponge(x: number, y: number, z: number): number {
    let absorbed = 0;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const bx = x + dx;
          const by = y + dy;
          const bz = z + dz;
          if (this.getBlock(bx, by, bz) === 'water') {
            this.setBlock(bx, by, bz, 'air', false);
            absorbed++;
          }
        }
      }
    }
    if (absorbed > 0) {
      soundManager.playWaterSplash(false, 0.7);
      this.dirty = true;
    }
    return absorbed;
  }

  public growSapling(x: number, y: number, z: number): boolean {
    const sapling = this.getBlock(x, y, z);
    const cx = Math.floor(x / this.chunkSize);
    const cz = Math.floor(z / this.chunkSize);
    const chunkKey = `${cx},${cz}`;
    let bSet = this.chunkBlocks.get(chunkKey);
    if (!bSet) {
      bSet = new Set();
      this.chunkBlocks.set(chunkKey, bSet);
    }

    const key = this.getKey(x, y, z);
    this.blocks.delete(key);
    this.trackedPlants.delete(key);
    this.playerModifications.set(key, 'air');

    if (sapling === 'oak_sapling') {
      this.spawnCustomTree(x, y, z, 'wood', 'leaves', 4, bSet, true);
    } else if (sapling === 'birch_sapling') {
      this.spawnCustomTree(x, y, z, 'birch_wood', 'birch_leaves', 5, bSet, true);
    } else if (sapling === 'spruce_sapling') {
      this.spawnSpruceTree(x, y, z, bSet, true);
    } else if (sapling === 'sakura_sapling') {
      this.spawnCustomTree(x, y, z, 'wood', 'sakura_blossom_block', 4, bSet, true);
    } else if (sapling === 'aether_sapling') {
      this.spawnCustomTree(x, y, z, 'aether_wood', 'golden_leaves', 5, bSet, true);
    } else {
      return false;
    }

    soundManager.playBlockPlace('leaves');
    this.dirty = true;
    return true;
  }

  public growCrop(x: number, y: number, z: number): boolean {
    const b = this.getBlock(x, y, z);
    if (
      b === 'oak_sapling' ||
      b === 'birch_sapling' ||
      b === 'spruce_sapling' ||
      b === 'sakura_sapling' ||
      b === 'aether_sapling'
    ) {
      return this.growSapling(x, y, z);
    }

    if (b === 'pumpkin_crop') {
      this.setBlock(x, y, z, 'pumpkin', true);
      return true;
    }

    if (b === 'melon_crop') {
      this.setBlock(x, y, z, 'melon_block', true);
      return true;
    }

    if (b === 'sugar_cane') {
      let topY = y;
      while (topY < y + 2 && this.getBlock(x, topY + 1, z) === 'sugar_cane') {
        topY++;
      }
      if (topY - y < 2 && this.getBlock(x, topY + 1, z) === 'air') {
        this.setBlock(x, topY + 1, z, 'sugar_cane', true);
        return true;
      }
      return false;
    }

    if (b === 'wheat_crop') {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      let spawned = false;
      for (const [dx, dz] of dirs) {
        if (
          this.getBlock(x + dx, y, z + dz) === 'air' &&
          this.getBlock(x + dx, y - 1, z + dz) === 'farmland'
        ) {
          this.setBlock(x + dx, y, z + dz, 'wheat_crop', false);
          spawned = true;
        }
      }
      return spawned;
    }

    return false;
  }

  private createInstancedMeshes() {
    const blockTypes: { type: BlockType; max: number }[] = [
      { type: 'grass', max: 28000 },
      { type: 'dirt', max: 22000 },
      { type: 'stone', max: 26000 },
      { type: 'cobblestone', max: 8000 },
      { type: 'bedrock', max: 26000 },
      { type: 'mossy_cobblestone', max: 3500 },
      { type: 'deepslate', max: 18000 },
      { type: 'wood', max: 9000 },
      { type: 'planks', max: 8000 },
      { type: 'leaves', max: 20000 },
      { type: 'birch_wood', max: 6000 },
      { type: 'birch_planks', max: 4000 },
      { type: 'birch_leaves', max: 14000 },
      { type: 'spruce_wood', max: 6000 },
      { type: 'spruce_planks', max: 4000 },
      { type: 'spruce_leaves', max: 14000 },
      { type: 'oak_sapling', max: 1500 },
      { type: 'birch_sapling', max: 1500 },
      { type: 'spruce_sapling', max: 1500 },
      { type: 'sakura_sapling', max: 1500 },
      { type: 'aether_sapling', max: 1500 },
      { type: 'tall_grass', max: 12000 },
      { type: 'poppy', max: 3500 },
      { type: 'dandelion', max: 3500 },
      { type: 'sugar_cane', max: 3500 },
      { type: 'sand', max: 18000 },
      { type: 'gravel', max: 4000 },
      { type: 'clay', max: 3000 },
      { type: 'ice', max: 5000 },
      { type: 'packed_ice', max: 3000 },
      { type: 'moss_block', max: 2500 },
      { type: 'coal_ore', max: 4000 },
      { type: 'coal_block', max: 1500 },
      { type: 'iron_ore', max: 4000 },
      { type: 'iron_block', max: 1500 },
      { type: 'gold_ore', max: 2500 },
      { type: 'gold_block', max: 1500 },
      { type: 'lapis_ore', max: 2500 },
      { type: 'lapis_block', max: 1500 },
      { type: 'emerald_ore', max: 2000 },
      { type: 'brick', max: 3000 },
      { type: 'glass', max: 4000 },
      { type: 'torch', max: 2000 },
      { type: 'glowstone', max: 4000 },
      { type: 'hay_block', max: 2500 },
      { type: 'bookshelf', max: 2500 },
      { type: 'farmland', max: 3000 },
      { type: 'wheat_crop', max: 4000 },
      { type: 'pumpkin', max: 2000 },
      { type: 'melon_block', max: 2000 },
      { type: 'pumpkin_crop', max: 1500 },
      { type: 'melon_crop', max: 1500 },
      { type: 'wool_white', max: 3000 },
      { type: 'wool_red', max: 3500 },
      { type: 'wool_blue', max: 2000 },
      { type: 'wool_yellow', max: 2000 },
      { type: 'wool_green', max: 2000 },
      { type: 'aether_grass', max: 16000 },
      { type: 'aether_dirt', max: 12000 },
      { type: 'aether_wood', max: 5000 },
      { type: 'golden_leaves', max: 12000 },
      { type: 'cloud_block', max: 8000 },
      { type: 'emerald_block', max: 2500 },
      { type: 'diamond_ore', max: 2500 },
      { type: 'diamond_block', max: 2000 },
      { type: 'redstone_ore', max: 2500 },
      { type: 'redstone_block', max: 2000 },
      { type: 'obsidian', max: 3000 },
      { type: 'crying_obsidian', max: 2000 },
      { type: 'netherrack', max: 3000 },
      { type: 'nether_brick', max: 2500 },
      { type: 'soul_sand', max: 2500 },
      { type: 'magma_block', max: 2000 },
      { type: 'end_stone', max: 2500 },
      { type: 'prismarine', max: 2500 },
      { type: 'sea_lantern', max: 2000 },
      { type: 'bone_block', max: 2000 },
      { type: 'slime_block', max: 2000 },
      { type: 'sponge', max: 1500 },
      { type: 'tnt', max: 2000 },
      { type: 'crafting_table', max: 2000 },
      { type: 'furnace', max: 2000 },
      { type: 'chest', max: 2000 },
      { type: 'door_oak', max: 1500 },
      { type: 'door_oak_top', max: 1500 },
      { type: 'door_oak_open', max: 1500 },
      { type: 'door_oak_top_open', max: 1500 },
      { type: 'fence_oak', max: 2500 },
      { type: 'iron_bars', max: 2000 },
      { type: 'ladder', max: 2000 },
      { type: 'bed_red', max: 1000 },
      { type: 'bed_red_foot', max: 1000 },
      { type: 'bed_blue', max: 1000 },
      { type: 'bed_blue_foot', max: 1000 },
      { type: 'bed_white', max: 1000 },
      { type: 'bed_white_foot', max: 1000 },
      { type: 'jukebox', max: 1000 },
      { type: 'enchanting_table', max: 1000 },
      { type: 'anvil', max: 1000 },
      { type: 'water', max: 24000 },
      { type: 'lava', max: 4000 },
      { type: 'snow_block', max: 22000 },
      { type: 'cactus', max: 3000 },
      { type: 'sandstone', max: 8000 },
      { type: 'mud', max: 8000 },
      { type: 'stone_bricks', max: 6000 },
      { type: 'chiseled_stone', max: 3500 },
      { type: 'lantern', max: 3500 },
      { type: 'quartz_block', max: 5000 },
      { type: 'terracotta', max: 5000 },
      { type: 'oak_pillar', max: 3500 },
      { type: 'tinted_glass', max: 3000 },
      { type: 'festival_lantern_red', max: 3000 },
      { type: 'sakura_blossom_block', max: 7000 },
      { type: 'jack_o_lantern', max: 2000 },
      { type: 'turkey_feast_block', max: 2000 },
      { type: 'christmas_gift_block', max: 2000 },
      { type: 'festive_tree_leaves', max: 4000 },
      { type: 'granite', max: 2500 },
      { type: 'diorite', max: 2000 },
      { type: 'andesite', max: 2500 },
      { type: 'smooth_stone', max: 3000 },
      { type: 'mossy_stone_bricks', max: 2500 },
      { type: 'cracked_stone_bricks', max: 2000 },
      { type: 'mycelium', max: 800 },
      { type: 'podzol', max: 1600 },
      { type: 'red_sand', max: 800 },
      { type: 'red_sandstone', max: 800 },
      { type: 'cobweb', max: 512 },
      { type: 'jungle_wood', max: 800 },
      { type: 'jungle_planks', max: 800 },
      { type: 'jungle_leaves', max: 800 },
      { type: 'acacia_wood', max: 800 },
      { type: 'acacia_planks', max: 800 },
      { type: 'acacia_leaves', max: 800 },
      { type: 'dark_oak_wood', max: 2200 },
      { type: 'dark_oak_planks', max: 4000 },
      { type: 'dark_oak_leaves', max: 1200 },
      { type: 'wool_orange', max: 512 },
      { type: 'wool_magenta', max: 512 },
      { type: 'wool_light_blue', max: 512 },
      { type: 'wool_lime', max: 512 },
      { type: 'wool_pink', max: 512 },
      { type: 'wool_gray', max: 512 },
      { type: 'wool_light_gray', max: 512 },
      { type: 'wool_cyan', max: 512 },
      { type: 'wool_purple', max: 512 },
      { type: 'wool_brown', max: 512 },
      { type: 'wool_black', max: 512 },
      { type: 'dispenser', max: 512 },
      { type: 'note_block', max: 512 },
      { type: 'piston', max: 512 },
      { type: 'sticky_piston', max: 512 },
      { type: 'redstone_lamp', max: 512 },
      { type: 'ender_chest', max: 512 },
      { type: 'beacon', max: 512 },
      { type: 'mob_spawner', max: 512 },
      { type: 'end_portal_frame', max: 512 },
      { type: 'heaven_portal_frame_eye', max: 512 },
      { type: 'heaven_portal', max: 256 },
      { type: 'purpur_block', max: 800 },
      { type: 'purpur_pillar', max: 800 },
      { type: 'nether_quartz_ore', max: 800 },
      { type: 'red_nether_brick', max: 3000 },
      { type: 'nether_wart_block', max: 800 },
      { type: 'prismarine_bricks', max: 800 },
      { type: 'dark_prismarine', max: 800 },
      { type: 'brown_mushroom_block', max: 512 },
      { type: 'red_mushroom_block', max: 512 },
      { type: 'cake', max: 512 },
      { type: 'command_block', max: 512 },
      { type: 'observer', max: 512 },
      { type: 'hopper', max: 512 },
      { type: 'dropper', max: 512 },
      { type: 'neon_cyan_block', max: 2000 },
      { type: 'cyber_core_block', max: 1500 },
      { type: 'plasma_glass', max: 2000 },
      { type: 'tatami_mat', max: 1500 },
      { type: 'shoji_screen', max: 1500 },
      { type: 'bamboo_block', max: 1500 },
      { type: 'dragon_scale_block', max: 1500 },
      { type: 'blaze_forge_brick', max: 1500 },
      { type: 'ruby_ore', max: 1800 },
      { type: 'abyssal_coral_block', max: 1500 },
      { type: 'trident_altar_block', max: 1500 },
      { type: 'asphalt_road_block', max: 2500 },
      { type: 'road_guardrail_block', max: 1500 },
      { type: 'harbor_pier_wood', max: 2500 },
      { type: 'buoy_beacon_block', max: 1200 },
      { type: 'bounce_pad_block', max: 1200 },
      { type: 'speed_boost_pad', max: 1500 },
      { type: 'confetti_party_block', max: 1200 },
      { type: 'moon_cheese_stone', max: 2000 },
      { type: 'starlight_prism_block', max: 1200 },
      { type: 'nebula_crystal_glass', max: 1500 },
      { type: 'arcane_rune_block', max: 1500 },
      { type: 'healing_crystal_block', max: 1200 },
      { type: 'levitation_cloud_pad', max: 1500 },
      { type: 'strawberry_wafer_block', max: 1800 },
      { type: 'rainbow_sugar_block', max: 1500 },
      { type: 'marshmallow_bounce_block', max: 1500 },
      { type: 'brass_gear_block', max: 1500 },
      { type: 'steam_vent_pad', max: 1200 },
      { type: 'clockwork_lantern', max: 1200 },
      { type: 'frost_brick_block', max: 1800 },
      { type: 'glacial_crystal_lamp', max: 1200 },
      { type: 'slippery_glacier_pad', max: 1500 },
      { type: 'fossil_limestone_block', max: 1800 },
      { type: 'amber_resin_lamp', max: 1200 },
      { type: 'volcanic_basalt_brick', max: 1800 },
      { type: 'pirate_treasure_chest_block', max: 1200 },
      { type: 'ship_cannon_block', max: 1000 },
      { type: 'emerald_coin_pile', max: 1200 },
      { type: 'pharaoh_hieroglyph_stone', max: 2000 },
      { type: 'sun_disk_lantern', max: 1200 },
      { type: 'turquoise_scarab_tile', max: 1500 },
      { type: 'panda_plush_block', max: 1500 },
      { type: 'paper_lantern_gold', max: 1200 },
      { type: 'jade_bamboo_tile', max: 1800 },
      { type: 'haunted_purple_brick', max: 1800 },
      { type: 'soul_lantern_block', max: 1200 },
      { type: 'cobweb_trap_carpet', max: 1200 },
      { type: 'honeycomb_gold_block', max: 1800 },
      { type: 'nectar_glow_block', max: 1200 },
      { type: 'pollen_carpet_pad', max: 1500 },
      { type: 'marble_olympus_pillar', max: 1800 },
      { type: 'lightning_coil_block', max: 1200 },
      { type: 'storm_cloud_pad', max: 1200 },
      { type: 'amethyst_geode_block', max: 1800 },
      { type: 'prism_crystal_lamp', max: 1200 },
      { type: 'crystal_healing_tile', max: 1200 },
      { type: 'globe_block', max: 512 },
      { type: 'microscope_block', max: 512 },
      { type: 'telescope_block', max: 512 },
      { type: 'chemistry_table', max: 512 },
      { type: 'periodic_chart_block', max: 512 },
      { type: 'dna_model_block', max: 512 },
      { type: 'solar_model_block', max: 512 },
      { type: 'abacus_block', max: 512 },
      { type: 'robot_kit_block', max: 512 },
      { type: 'easel_block', max: 512 },
      { type: 'compass_table', max: 512 },
      { type: 'music_metronome_block', max: 512 }
    ];

    const compactGpu = isMobileOrTabletGPU();
    const geom = new THREE.BoxGeometry(1, 1, 1);
    (this as unknown as { sharedBlockGeom?: THREE.BoxGeometry }).sharedBlockGeom = geom;

    for (const { type, max } of blockTypes) {
      this.knownBlockTypes.add(type);
      // Lazy-allocate non-terrain / mod / rare blocks only if actually present in active chunks
      const isModOrRare = max <= 2500 && type !== 'bedrock' && type !== 'sand' && type !== 'stone' && type !== 'dirt' && type !== 'grass' && type !== 'water';
      if (isModOrRare && compactGpu) {
        continue;
      }
      const initialMax = isModOrRare ? Math.min(max, 128) : compactGpu ? Math.max(256, Math.round(max * 0.55)) : max;
      this.createInstancedMeshForBlock(type, initialMax, geom);
    }
  }

  private createInstancedMeshForBlock(
    type: BlockType,
    max: number,
    sharedGeom?: THREE.BoxGeometry
  ): THREE.InstancedMesh {
    const geom =
      sharedGeom ||
      (this as unknown as { sharedBlockGeom?: THREE.BoxGeometry }).sharedBlockGeom ||
      new THREE.BoxGeometry(1, 1, 1);
    (this as unknown as { sharedBlockGeom?: THREE.BoxGeometry }).sharedBlockGeom = geom;
    const mat = textureManager.getMaterial(type);
    const imesh = new THREE.InstancedMesh(geom, mat, max);
    this.knownBlockTypes.add(type);
    imesh.count = 0;
    imesh.visible = false;
    const isTranslucent =
      type === 'water' ||
      type === 'glass' ||
      type === 'tinted_glass' ||
      type === 'plasma_glass' ||
      type === 'nebula_crystal_glass' ||
      type === 'ice' ||
      type === 'slime_block' ||
      type === 'heaven_portal';
    const skipShadowCast =
      isTranslucent ||
      type === 'bedrock' ||
      type === 'tall_grass' ||
      type === 'poppy' ||
      type === 'dandelion' ||
      type === 'wheat_crop' ||
      type === 'pumpkin_crop' ||
      type === 'melon_crop' ||
      type === 'oak_sapling' ||
      type === 'birch_sapling' ||
      type === 'spruce_sapling' ||
      type === 'sakura_sapling' ||
      type === 'aether_sapling' ||
      type === 'sugar_cane' ||
      type === 'torch' ||
      type === 'cobweb';
    imesh.castShadow = !skipShadowCast;
    imesh.receiveShadow = type !== 'water' && type !== 'heaven_portal' && type !== 'bedrock';
    if (type === 'water') imesh.renderOrder = 1;
    else if (type === 'ice') imesh.renderOrder = 2;
    else if (
      type === 'glass' ||
      type === 'tinted_glass' ||
      type === 'plasma_glass' ||
      type === 'nebula_crystal_glass' ||
      type === 'slime_block' ||
      type === 'heaven_portal'
    ) imesh.renderOrder = 3;
    // CRITICAL FIX: Disable frustum culling on instanced chunk meshes so
    // rotating the camera or spawning in doesn't cause terrain to turn transparent/disappear!
    imesh.frustumCulled = false;
    imesh.matrixAutoUpdate = false;
    this.instancedMeshes.set(type, imesh);
    this.maxInstances.set(type, max);
    this.scene.add(imesh);
    return imesh;
  }

  public refreshMaterialsFromTextureManager() {
    this.instancedMeshes.forEach((imesh, type) => {
      const nextMat = textureManager.getMaterial(type);
      imesh.material = nextMat;
    });
    this.dirty = true;
    this.rebuildMeshes();
  }

  private ensureMeshCapacity(
    type: BlockType,
    minRequired: number,
    populatedCount: number = 0
  ): THREE.InstancedMesh | undefined {
    const existing = this.instancedMeshes.get(type);
    if (!existing) return undefined;
    const currentMax = this.maxInstances.get(type) || 10000;
    if (minRequired <= currentMax) return existing;

    const nextMax = Math.max(currentMax * 2, minRequired + 4096);
    const nextMesh = new THREE.InstancedMesh(existing.geometry, existing.material, nextMax);
    const copyCount = Math.min(Math.max(existing.count, populatedCount), currentMax);
    nextMesh.count = copyCount;
    nextMesh.visible = copyCount > 0;
    nextMesh.castShadow = existing.castShadow;
    nextMesh.receiveShadow = existing.receiveShadow;
    nextMesh.renderOrder = existing.renderOrder;
    nextMesh.frustumCulled = false;
    nextMesh.matrixAutoUpdate = false;

    const mat4 = new THREE.Matrix4();
    const col = new THREE.Color();
    for (let i = 0; i < copyCount; i++) {
      existing.getMatrixAt(i, mat4);
      nextMesh.setMatrixAt(i, mat4);
      if (existing.instanceColor) {
        existing.getColorAt(i, col);
        nextMesh.setColorAt(i, col);
      }
    }
    if (nextMesh.instanceMatrix) {
      nextMesh.instanceMatrix.needsUpdate = true;
    }
    if (nextMesh.instanceColor) {
      nextMesh.instanceColor.needsUpdate = true;
    }

    this.scene.remove(existing);
    existing.dispose();
    this.instancedMeshes.set(type, nextMesh);
    this.maxInstances.set(type, nextMax);
    this.scene.add(nextMesh);
    return nextMesh;
  }

  // Smooth multi-octave 2D noise
  private hash2d(x: number, z: number, seed: number): number {
    const s = Math.sin(x * 12.9898 + z * 78.233 + (seed % 1000) * 19.123) * 43758.5453;
    return s - Math.floor(s);
  }

  private smoothNoise(x: number, z: number, seed: number): number {
    const iX = Math.floor(x);
    const iZ = Math.floor(z);
    const fX = x - iX;
    const fZ = z - iZ;
    // Cubic Hermite smoothstep
    const u = fX * fX * (3.0 - 2.0 * fX);
    const v = fZ * fZ * (3.0 - 2.0 * fZ);

    const n00 = this.hash2d(iX, iZ, seed);
    const n10 = this.hash2d(iX + 1, iZ, seed);
    const n01 = this.hash2d(iX, iZ + 1, seed);
    const n11 = this.hash2d(iX + 1, iZ + 1, seed);

    const nx0 = n00 * (1.0 - u) + n10 * u;
    const nx1 = n01 * (1.0 - u) + n11 * u;
    return nx0 * (1.0 - v) + nx1 * v;
  }

  private fbmNoise(x: number, z: number, seed: number, octaves: number = 3): number {
    let total = 0;
    let frequency = 0.022;
    let amplitude = 1.0;
    let maxValue = 0;
    for (let i = 0; i < octaves; i++) {
      total += this.smoothNoise(x * frequency, z * frequency, seed + i * 17) * amplitude;
      maxValue += amplitude;
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    return total / maxValue;
  }

  public getSurfaceY(x: number, z: number): number {
    for (let y = this.worldHeight; y >= 0; y--) {
      const b = this.getBlock(x, y, z);
      if (b !== 'air') return y;
    }
    return 6;
  }

  public getBiome(x: number, z: number): BiomeType {
    if (this.currentWorldType === 'heaven') {
      return 'heaven';
    }
    if (this.currentWorldType === 'sun') {
      return 'sun';
    }
    if (this.currentWorldType === 'moon') {
      return 'moon';
    }
    if (this.currentWorldType === 'cosmos') {
      return 'cosmos';
    }
    if (this.currentWorldType === 'flat') {
      return 'plains';
    }
    if (this.currentWorldType === 'mountains') {
      return 'mountains';
    }

    // Broad macro climate maps with distinct seeds
    // fbmNoise with x*0.35 yields wide spans ~70-150 blocks across
    const temp = this.fbmNoise(x * 0.35, z * 0.35, this.currentSeed + 101, 2);
    const moisture = this.fbmNoise(x * 0.35, z * 0.35, this.currentSeed + 202, 2);
    const elevation = this.fbmNoise(x * 0.65, z * 0.65, this.currentSeed + 505, 3);

    // High altitude mountain peaks
    if (elevation > 0.74) {
      return 'mountains';
    }

    // Snowy Tundra: cold temperature
    if (temp < 0.33) {
      return 'snow';
    }

    // Desert: high temperature, dry/low moisture
    if (temp > 0.63 && moisture < 0.45) {
      return 'desert';
    }

    // Swamp: high moisture, warm/moderate temperature
    if (moisture > 0.64 && temp >= 0.33) {
      return 'swamp';
    }

    // Forest: moderate temp, medium-high moisture
    if (moisture > 0.48) {
      return 'forest';
    }

    // Plains: classic open grasslands
    return 'plains';
  }

  public generateChunk(cx: number, cz: number) {
    const chunkKey = `${cx},${cz}`;
    if (this.generatedChunks.has(chunkKey)) return;
    this.generatedChunks.add(chunkKey);

    let bSet = this.chunkBlocks.get(chunkKey);
    if (!bSet) {
      bSet = new Set();
      this.chunkBlocks.set(chunkKey, bSet);
    }

    const startX = cx * this.chunkSize;
    const startZ = cz * this.chunkSize;
    const endX = startX + this.chunkSize;
    const endZ = startZ + this.chunkSize;
    const seed = this.currentSeed;
    const worldType = this.currentWorldType;
    const customId = this.currentCustomWorldId;

    if (
      customId &&
      generateCustomMarketplaceChunk({
        customWorldId: customId,
        cx,
        cz,
        chunkSize: this.chunkSize,
        seaLevel: this.seaLevel,
        seed,
        setBlockInChunk: (bx, by, bz, block) => {
          const k = this.getKey(bx, by, bz);
          if (block === 'air') {
            this.blocks.delete(k);
            bSet?.delete(k);
          } else {
            this.blocks.set(k, block);
            bSet?.add(k);
          }
        },
        setChestLoot: (bx, by, bz, slots) => {
          this.treasureChestLoot.set(this.getKey(bx, by, bz), slots);
        },
        registerShrine: (sx, sy, sz) => {
          if (!this.shrineLocations.some((s) => Math.abs(s.x - sx) < 1 && Math.abs(s.z - sz) < 1)) {
            this.shrineLocations.push({ x: sx, y: sy, z: sz });
          }
        }
      })
    ) {
      // Custom Marketplace World chunk built; fall through directly to playerModifications
    } else if (worldType === 'heaven') {
      // Heaven (Aether) Dimension: Floating celestial sky islands drifting above the clouds
      for (let x = startX; x < endX; x++) {
        for (let z = startZ; z < endZ; z++) {
          // Island density noise
          const islandNoise = this.fbmNoise(x * 0.05, z * 0.05, seed + 777, 3);
          const islandHeightOffset = Math.floor(Math.sin(x * 0.04 + z * 0.04) * 4);
          const centerDist = Math.sqrt(x * x + z * z);

          // Always guarantee a generous spawn island at center (0,0)
          const isSpawnIsland = centerDist < 20;

          if (islandNoise > 0.42 || isSpawnIsland) {
            const surfaceY = 16 + islandHeightOffset;
            const depth = isSpawnIsland ? 5 : Math.max(3, Math.floor((islandNoise - 0.42) * 20 + 3));

            for (let dy = 0; dy <= depth; dy++) {
              const y = surfaceY - dy;
              if (y < 1) continue;
              let block: BlockType = 'aether_dirt';
              if (dy === 0) {
                block = 'aether_grass';
              } else if (dy === depth && Math.random() < 0.2) {
                block = 'glowstone'; // Luminous glowing crystals at the bottom of celestial islands
              } else if (dy > 2 && Math.random() < 0.08) {
                block = 'emerald_block'; // Celestial emerald core
              }
              const k = this.getKey(x, y, z);
              this.blocks.set(k, block);
              bSet.add(k);
            }
          } else if (islandNoise > 0.36 && Math.random() < 0.3) {
            // Floating cloud walkways between islands
            const k = this.getKey(x, 14, z);
            this.blocks.set(k, 'cloud_block');
            bSet.add(k);
          }
        }
      }

      // Celestial Trees & Golden Foliage
      const localX = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 333) * 12)) + 2;
      const localZ = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 444) * 12)) + 2;
      const treeX = startX + localX;
      const treeZ = startZ + localZ;
      const treeSurfaceY = this.getSurfaceY(treeX, treeZ);

      if (treeSurfaceY >= 14 && this.getBlock(treeX, treeSurfaceY, treeZ) === 'aether_grass') {
        this.spawnAetherTree(treeX, treeSurfaceY + 1, treeZ, bSet);
      }

      // Guaranteed Celestial Return Portal on Central Spawn Island (spans x=-3..3 across cx=-1 and cx=0)
      if ((cx === 0 || cx === -1) && cz === 0) {
        this.spawnHeavenPortal(startX, startZ, bSet);
      }
    } else if (worldType === 'sun') {
      // Solar Dimension: blazing golden citadel, magma veins, crimson obsidian pillars & floating solar islands
      for (let x = startX; x < endX; x++) {
        for (let z = startZ; z < endZ; z++) {
          const dist = Math.hypot(x, z);
          const islandNoise = this.fbmNoise(x * 0.055, z * 0.055, seed + 1313, 3);
          const isCitadel = dist < 24;
          const isOuterRing = dist >= 24 && dist < 38 && islandNoise > 0.42;
          if (!isCitadel && !isOuterRing && islandNoise <= 0.5) continue;

          const waveY = isCitadel ? 0 : Math.floor(Math.sin(x * 0.06 + z * 0.05) * 2);
          const surfaceY = 16 + waveY;
          const depth = isCitadel ? 5 : 3 + Math.floor((islandNoise - 0.35) * 8);

          for (let dy = 0; dy <= depth; dy++) {
            const y = surfaceY - dy;
            if (y < 1) continue;
            let block: BlockType = 'red_nether_brick';
            if (dy === 0) {
              if (isCitadel) {
                const ring = Math.round(dist);
                if (ring === 0 || ring === 1 || ring === 8 || ring === 16 || ring === 23) {
                  block = 'gold_block';
                } else if (Math.abs(x) <= 1 || Math.abs(z) <= 1) {
                  block = ring % 3 === 0 ? 'glowstone' : 'honeycomb_gold_block';
                } else if ((x + z) % 5 === 0) {
                  block = 'glowstone';
                } else {
                  block = ring % 2 === 0 ? 'red_sandstone' : 'magma_block';
                }
              } else {
                block = (x * 7 + z * 13) % 9 === 0 ? 'glowstone' : Math.abs(x + z) % 4 === 0 ? 'gold_block' : 'magma_block';
              }
            } else if (dy === depth) {
              block = (x + z) % 3 === 0 ? 'glowstone' : 'obsidian';
            } else if (dy === 1) {
              block = 'terracotta';
            }
            const k = this.getKey(x, y, z);
            this.blocks.set(k, block);
            bSet.add(k);
          }

          // Towering solar obelisks with beacon crowns around the citadel perimeter
          const isPillarSpot =
            (Math.abs(x) === 15 && Math.abs(z) === 15) ||
            (Math.abs(x) === 19 && z === 0) ||
            (x === 0 && Math.abs(z) === 19);
          if (isPillarSpot) {
            for (let py = 1; py <= 9; py++) {
              const pBlock: BlockType = py === 9 ? 'beacon' : py === 8 ? 'glowstone' : py % 3 === 0 ? 'gold_block' : 'red_nether_brick';
              const pk = this.getKey(x, surfaceY + py, z);
              this.blocks.set(pk, pBlock);
              bSet.add(pk);
            }
          }
        }
      }
    } else if (worldType === 'moon') {
      // Lunar Dimension: silver-white regolith, crater basins, dark basalt maria & glowing moon crystals
      for (let x = startX; x < endX; x++) {
        for (let z = startZ; z < endZ; z++) {
          const dist = Math.hypot(x, z);
          const craterWave = Math.sin(x * 0.08) * Math.cos(z * 0.08);
          const n = this.fbmNoise(x * 0.045, z * 0.045, seed + 2424, 3);
          let surfaceY = 12 + Math.floor(n * 5 + craterWave * 1.5);
          // Crisp spawn crater plateau
          if (dist < 14) {
            surfaceY = 13;
          } else if (dist >= 14 && dist < 21) {
            surfaceY = 14 + (dist > 17 && dist < 19 ? 1 : 0);
          }
          // Carve scenic craters farther out
          const cellX = Math.floor((x + 12) / 28);
          const cellZ = Math.floor((z + 12) / 28);
          const crCenterDist = Math.hypot(x - cellX * 28, z - cellZ * 28);
          if (dist > 26 && crCenterDist < 9) {
            if (crCenterDist < 6) surfaceY -= 2;
            else surfaceY += 1;
          }

          for (let y = Math.max(1, surfaceY - 5); y <= surfaceY; y++) {
            let block: BlockType = 'andesite';
            if (y === surfaceY) {
              if (dist < 14 && (Math.abs(x) === 0 || Math.abs(z) === 0) && dist > 2 && dist < 11) {
                block = Math.round(dist) % 2 === 0 ? 'quartz_block' : 'packed_ice';
              } else if (dist > 26 && crCenterDist < 3) {
                block = 'packed_ice';
              } else if (n < 0.36) {
                block = 'smooth_stone';
              } else if (n > 0.68) {
                block = 'quartz_block';
              } else {
                block = (x + z) % 7 === 0 ? 'diorite' : 'end_stone';
              }
            } else if (y === surfaceY - 1) {
              block = 'diorite';
            }
            const k = this.getKey(x, y, z);
            this.blocks.set(k, block);
            bSet.add(k);
          }

          // Glowing moon crystal spires & ancient beacons
          const isMoonSpire =
            (Math.abs(x) === 12 && Math.abs(z) === 12) ||
            (dist > 20 && Math.abs(this.hash2d(x, z, seed + 551)) > 0.992);
          if (isMoonSpire) {
            const h = Math.abs(x) === 12 ? 6 : 3 + (Math.abs(x + z) % 4);
            for (let py = 1; py <= h; py++) {
              const cBlock: BlockType = py === h ? 'beacon' : py === h - 1 ? 'glowstone' : 'packed_ice';
              const ck = this.getKey(x, surfaceY + py, z);
              this.blocks.set(ck, cBlock);
              bSet.add(ck);
            }
          }
        }
      }
    } else if (worldType === 'cosmos') {
      // Cosmic Sanctuary: grand floating obsidian-gold-amethyst astral arena surrounded by satellite islands
      for (let x = startX; x < endX; x++) {
        for (let z = startZ; z < endZ; z++) {
          const dist = Math.hypot(x, z);
          const isMainSanctuary = dist <= 32;
          const isSatellite =
            (Math.hypot(x - 42, z) <= 8) ||
            (Math.hypot(x + 42, z) <= 8) ||
            (Math.hypot(x, z - 42) <= 8) ||
            (Math.hypot(x, z + 42) <= 8);
          // Energy star bridges connecting main sanctuary to satellites
          const isBridge =
            (Math.abs(x) <= 2 && Math.abs(z) > 32 && Math.abs(z) < 42) ||
            (Math.abs(z) <= 2 && Math.abs(x) > 32 && Math.abs(x) < 42);

          if (!isMainSanctuary && !isSatellite && !isBridge) continue;

          const surfaceY = 18;
          const depth = isMainSanctuary ? (dist < 14 ? 4 : 2) : isSatellite ? 2 : 1;

          for (let dy = 0; dy <= depth; dy++) {
            const y = surfaceY - dy;
            let block: BlockType = 'obsidian';
            if (dy === 0) {
              if (isMainSanctuary) {
                const r = Math.round(dist);
                if (r === 0 || r === 1) {
                  block = 'beacon';
                } else if (r === 10 || r === 20 || r === 31) {
                  block = 'gold_block';
                } else if (r === 11 || r === 21) {
                  block = 'diamond_block';
                } else if (Math.abs(x) === Math.abs(z) && r < 30) {
                  block = r % 3 === 0 ? 'glowstone' : 'purpur_block';
                } else if (Math.abs(x) <= 1 || Math.abs(z) <= 1) {
                  block = r % 4 === 0 ? 'glowstone' : 'lapis_block';
                } else if ((x * x + z * z) % 23 === 0) {
                  block = 'amethyst_geode_block';
                } else if ((x + z) % 2 === 0) {
                  block = 'crying_obsidian';
                } else {
                  block = 'obsidian';
                }
              } else if (isSatellite) {
                block = Math.abs(x) === 42 || Math.abs(z) === 42 ? 'gold_block' : (x + z) % 3 === 0 ? 'purpur_block' : 'diamond_block';
              } else {
                block = (Math.abs(x) + Math.abs(z)) % 2 === 0 ? 'packed_ice' : 'gold_block';
              }
            } else if (dy === depth) {
              block = (x + z) % 4 === 0 ? 'glowstone' : 'crying_obsidian';
            }
            const k = this.getKey(x, y, z);
            this.blocks.set(k, block);
            bSet.add(k);
          }

          // Four cardinal deity shrine pillars on the satellite islands
          if ((Math.abs(x) === 42 && z === 0) || (x === 0 && Math.abs(z) === 42)) {
            const shrineBlock: BlockType =
              x === 42 ? 'gold_block' : x === -42 ? 'packed_ice' : z === 42 ? 'quartz_block' : 'purpur_block';
            for (let py = 1; py <= 8; py++) {
              const sk = this.getKey(x, surfaceY + py, z);
              this.blocks.set(sk, py === 8 ? 'beacon' : py === 7 ? 'glowstone' : shrineBlock);
              bSet.add(sk);
            }
          }
          // Cosmic corner obelisks on the sanctuary rim
          if (Math.abs(x) === 20 && Math.abs(z) === 20) {
            for (let py = 1; py <= 7; py++) {
              const pk = this.getKey(x, surfaceY + py, z);
              this.blocks.set(pk, py === 7 ? 'beacon' : py % 2 === 0 ? 'gold_block' : 'crying_obsidian');
              bSet.add(pk);
            }
          }
        }
      }
    } else if (worldType === 'fusion') {
      // All-in-One Fusion Realm (多元宇宙萬界融合神域) - VIP Member Exclusive
      // Combines:
      // 1. Superflat expansive plains
      // 2. Default rolling hills, lakes, ores & villages
      // 3. Towering mountain cliffs & peaks
      // 4. Floating celestial Aether sky islands & cloud decks overhead
      for (let x = startX; x < endX; x++) {
        for (let z = startZ; z < endZ; z++) {
          const groundY = this.getProceduralSurfaceY(x, z, seed, worldType);

          // Build Ground column from bedrock (Y=0) up to ground surface
          for (let y = 0; y <= groundY; y++) {
            let block: BlockType = 'stone';

            if (y === groundY) {
              if (groundY <= this.seaLevel) {
                block = 'sand';
              } else if (groundY >= 17) {
                block = 'cobblestone';
              } else {
                block = 'grass';
              }
            } else if (y >= groundY - 3) {
              block = 'dirt';
            } else if (y === 0) {
              block = 'bedrock';
            } else {
              // Mineral ores distribution
              const oreChance = Math.sin(x * 3.1 + y * 7.7 + z * 5.3 + (seed % 1000) * 0.1);
              if (oreChance > 0.82) {
                block = 'coal_ore';
              } else if (oreChance < -0.84 && y < 10) {
                block = 'iron_ore';
              } else if (oreChance > 0.94 && y < 6) {
                block = 'emerald_block';
              } else {
                block = 'stone';
              }
            }

            const k = this.getKey(x, y, z);
            this.blocks.set(k, block);
            bSet.add(k);
          }

          // Fill crystal water up to seaLevel in low basins
          if (groundY < this.seaLevel) {
            for (let wy = groundY + 1; wy <= this.seaLevel; wy++) {
              const wk = this.getKey(x, wy, z);
              this.blocks.set(wk, 'water');
              bSet.add(wk);
            }
          }

          // Overhead Sky Layer: Floating Celestial Aether Sky Islands & Cloud Bridges
          const skyIslandNoise = this.fbmNoise(x * 0.045, z * 0.045, seed + 777, 3);
          const skyHeightOffset = Math.floor(Math.sin(x * 0.04 + z * 0.04) * 3);

          if (skyIslandNoise > 0.44) {
            const islandSurfaceY = 30 + skyHeightOffset;
            const depth = Math.max(3, Math.floor((skyIslandNoise - 0.44) * 16 + 2));

            for (let dy = 0; dy <= depth; dy++) {
              const y = islandSurfaceY - dy;
              // Ensure ample airspace above mountain surface and below world roof
              if (y <= groundY + 3 || y >= this.worldHeight) continue;

              let block: BlockType = 'aether_dirt';
              if (dy === 0) {
                block = 'aether_grass';
              } else if (dy === depth && Math.random() < 0.25) {
                block = 'glowstone'; // Floating underside crystal lanterns
              } else if (dy > 1 && Math.random() < 0.1) {
                block = 'emerald_block'; // Celestial emerald core
              }
              const k = this.getKey(x, y, z);
              this.blocks.set(k, block);
              bSet.add(k);
            }
          } else if (skyIslandNoise > 0.38 && Math.random() < 0.28) {
            // Floating cloud bridges between sky islands
            const cloudY = 28;
            if (cloudY > groundY + 3 && cloudY < this.worldHeight) {
              const k = this.getKey(x, cloudY, z);
              this.blocks.set(k, 'cloud_block');
              bSet.add(k);
            }
          }
        }
      }

      // Grand 32x32 Multi-Chunk Village + Covered Marketplace (Minecraft region probability)
      const portalInfo = this.getPortalSanctumClusterInfo(cx, cz, seed);
      const isPortalSanctumChunk = portalInfo !== null;
      const villageInfo = !isPortalSanctumChunk ? this.getVillageClusterInfo(cx, cz, seed) : null;
      const isVillageChunk = villageInfo !== null;
      if (portalInfo) {
        this.spawnGrandUndergroundTempleQuadrant(startX, startZ, bSet, seed, worldType, portalInfo);
      } else if (villageInfo) {
        this.spawnGrandVillageQuadrant(startX, startZ, bSet, seed, worldType, villageInfo);
      }

      // Ground Trees (Oak / Sakura) or Minecraft-probability Biome Ruins & Shrines
      if (!isVillageChunk && !isPortalSanctumChunk) {
        const isSpawnChunk = cx === 0 && cz === 0;
        const spawnedRuin =
          !isSpawnChunk && this.isMinecraftRuinChunk(cx, cz, seed)
            ? this.spawnBiomeRuin(startX, startZ, bSet, seed, cx, cz)
            : false;
        if (!spawnedRuin) {
          const localX = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 77) * 12)) + 2;
          const localZ = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 177) * 12)) + 2;
          const treeX = startX + localX;
          const treeZ = startZ + localZ;
          let groundSurfaceY = 0;
          for (let y = 24; y >= 0; y--) {
            if (this.getBlock(treeX, y, treeZ) === 'grass') {
              groundSurfaceY = y;
              break;
            }
          }
          if (groundSurfaceY > this.seaLevel && groundSurfaceY < 20) {
            if (this.hash2d(cx, cz, seed + 512) < 0.14) {
              this.spawnCustomTree(treeX, groundSurfaceY + 1, treeZ, 'wood', 'sakura_blossom_block', 4, bSet);
            } else {
              this.spawnTree(treeX, groundSurfaceY + 1, treeZ, bSet);
            }
          }
        }
      }

      // Celestial Trees on floating Aether islands
      const skyLocalX = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 333) * 12)) + 2;
      const skyLocalZ = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 444) * 12)) + 2;
      const skyTreeX = startX + skyLocalX;
      const skyTreeZ = startZ + skyLocalZ;
      for (let y = this.worldHeight - 1; y >= 22; y--) {
        if (this.getBlock(skyTreeX, y, skyTreeZ) === 'aether_grass' && y + 6 < this.worldHeight) {
          this.spawnAetherTree(skyTreeX, y + 1, skyTreeZ, bSet);
          break;
        }
      }
    } else {
      // Overworld / Mountains / Flat / Biomes
      for (let x = startX; x < endX; x++) {
        for (let z = startZ; z < endZ; z++) {
          const biome = this.getBiome(x, z);
          const surfaceY = this.getProceduralSurfaceY(x, z, seed, worldType);

          // Generate block column from bedrock up to surface
          for (let y = 0; y <= surfaceY; y++) {
            let block: BlockType = 'stone';

            if (y === surfaceY) {
              if (worldType !== 'flat' && surfaceY <= this.seaLevel) {
                if (biome === 'swamp') {
                  block = surfaceY < this.seaLevel ? 'mud' : 'water';
                } else if (biome === 'snow') {
                  block = surfaceY === this.seaLevel ? 'ice' : 'snow_block';
                } else {
                  block = this.hash2d(x, z, seed + 615) > 0.84 ? 'clay' : 'sand';
                }
              } else if (biome === 'snow') {
                block = 'snow_block';
              } else if (biome === 'desert') {
                block = 'sand';
              } else if (biome === 'swamp') {
                block = this.hash2d(x, z, seed + 621) > 0.82 ? 'moss_block' : 'mud';
              } else if ((worldType === 'mountains' || biome === 'mountains') && surfaceY >= 20) {
                block = 'snow_block'; // High alpine snowy peak
              } else if ((worldType === 'mountains' || biome === 'mountains') && surfaceY >= 15) {
                const cliffHash = this.hash2d(x, z, seed + 625);
                block = cliffHash > 0.65 ? 'andesite' : cliffHash > 0.35 ? 'stone' : 'cobblestone';
              } else if (biome === 'forest' && this.hash2d(x, z, seed + 631) > 0.88) {
                block = 'podzol';
              } else if (surfaceY >= 15 && this.hash2d(x, z, seed + 637) > 0.86) {
                block = 'moss_block';
              } else {
                block = 'grass';
              }
            } else if (y >= surfaceY - 3) {
              if (biome === 'desert') {
                block = y >= surfaceY - 1 ? 'sand' : 'sandstone';
              } else if (biome === 'swamp') {
                block = y === surfaceY - 1 ? 'mud' : 'dirt';
              } else if ((worldType === 'mountains' || biome === 'mountains') && surfaceY >= 16) {
                block = this.hash2d(x + y, z, seed + 619) > 0.72 ? 'granite' : 'stone';
              } else {
                block = this.hash2d(x + y, z, seed + 617) > 0.9 ? 'gravel' : 'dirt';
              }
            } else if (y === 0) {
              block = 'bedrock';
            } else {
              // Mineral Ores distribution
              const oreChance = Math.sin(x * 3.1 + y * 7.7 + z * 5.3 + (seed % 1000) * 0.1);
              if (isModEnabled('mod_dragon_flame') && oreChance > 0.89 && oreChance <= 0.935 && y <= 8) {
                block = 'ruby_ore';
              } else if (oreChance > 0.83) {
                block = 'coal_ore';
              } else if (oreChance < -0.86 && y < 10) {
                block = 'iron_ore';
              } else if (oreChance > 0.74 && oreChance <= 0.79 && y < 8) {
                block = 'gold_ore';
              } else if (oreChance < -0.78 && oreChance >= -0.82 && y < 7) {
                block = 'lapis_ore';
              } else if (oreChance > 0.96 && y <= 5 && biome === 'mountains') {
                block = 'emerald_ore';
              } else if (oreChance > 0.94 && y <= 4) {
                block = 'diamond_ore';
              } else if (oreChance < -0.92 && y <= 6) {
                block = 'redstone_ore';
              } else if (y <= 2) {
                block = 'deepslate';
              } else {
                block = 'stone';
              }
            }

            const k = this.getKey(x, y, z);
            this.blocks.set(k, block);
            bSet.add(k);
          }

          // Natural crystal lakes, bays & frozen snow-ponds up to seaLevel
          if (worldType !== 'flat' && surfaceY < this.seaLevel) {
            for (let wy = surfaceY + 1; wy <= this.seaLevel; wy++) {
              const wk = this.getKey(x, wy, z);
              const waterBlock: BlockType =
                biome === 'snow' && wy === this.seaLevel ? 'ice' : 'water';
              this.blocks.set(wk, waterBlock);
              bSet.add(wk);
            }
          }

          // Scenic mossy boulders in lush mountains/forests
          if (
            worldType !== 'flat' &&
            surfaceY > this.seaLevel + 1 &&
            surfaceY < 18 &&
            (biome === 'forest' || biome === 'mountains') &&
            this.hash2d(x, z, seed + 927) > 0.994
          ) {
            const bk = this.getKey(x, surfaceY + 1, z);
            this.blocks.set(bk, this.hash2d(x, z, seed + 929) > 0.45 ? 'mossy_cobblestone' : 'andesite');
            bSet.add(bk);
          }

          // Surface flora: tall grass, flowers, sugar cane, wild pumpkins & melons
          if (worldType !== 'flat' && surfaceY > this.seaLevel && surfaceY < 20) {
            const topBlock = this.getBlockDirect(x, surfaceY, z);
            const floraHash = this.hash2d(x, z, seed + 911);
            if (topBlock === 'grass' || topBlock === 'podzol' || topBlock === 'moss_block') {
              if (floraHash > 0.87 && floraHash <= 0.948) {
                const fk = this.getKey(x, surfaceY + 1, z);
                this.blocks.set(fk, 'tall_grass');
                bSet.add(fk);
              } else if (floraHash > 0.948 && floraHash <= 0.972) {
                const fk = this.getKey(x, surfaceY + 1, z);
                this.blocks.set(fk, 'poppy');
                bSet.add(fk);
              } else if (floraHash > 0.972 && floraHash <= 0.991) {
                const fk = this.getKey(x, surfaceY + 1, z);
                this.blocks.set(fk, 'dandelion');
                bSet.add(fk);
              } else if (floraHash > 0.991 && floraHash <= 0.9955) {
                const fk = this.getKey(x, surfaceY + 1, z);
                this.blocks.set(fk, 'pumpkin');
                bSet.add(fk);
              } else if (floraHash > 0.9955) {
                const fk = this.getKey(x, surfaceY + 1, z);
                this.blocks.set(fk, 'melon_block');
                bSet.add(fk);
              }
            } else if (topBlock === 'sand' && surfaceY === this.seaLevel + 1 && floraHash > 0.94) {
              const sk1 = this.getKey(x, surfaceY + 1, z);
              const sk2 = this.getKey(x, surfaceY + 2, z);
              this.blocks.set(sk1, 'sugar_cane');
              this.blocks.set(sk2, 'sugar_cane');
              bSet.add(sk1);
              bSet.add(sk2);
            }
          }
        }
      }

      // Village / Underground Heaven Temple / Biome Ruins & Shrines / Flora generation
      const portalInfo = worldType !== 'flat' ? this.getPortalSanctumClusterInfo(cx, cz, seed) : null;
      const isPortalSanctumChunk = portalInfo !== null;
      const villageInfo =
        worldType !== 'flat' && !isPortalSanctumChunk
          ? this.getVillageClusterInfo(cx, cz, seed)
          : null;
      const isVillageChunk = villageInfo !== null;
      const isSpawnChunk = cx === 0 && cz === 0;

      if (portalInfo) {
        this.spawnGrandUndergroundTempleQuadrant(startX, startZ, bSet, seed, worldType, portalInfo);
      } else if (villageInfo) {
        this.spawnGrandVillageQuadrant(startX, startZ, bSet, seed, worldType, villageInfo);
      }

      const spawnedBiomeRuin =
        worldType !== 'flat' &&
        !isVillageChunk &&
        !isPortalSanctumChunk &&
        !isSpawnChunk &&
        this.isMinecraftRuinChunk(cx, cz, seed)
          ? this.spawnBiomeRuin(startX, startZ, bSet, seed, cx, cz)
          : false;

      // Biome-specific vegetation & flora features
      if (worldType !== 'flat' && !isVillageChunk && !isPortalSanctumChunk && !spawnedBiomeRuin) {
        const localX = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 77) * 12)) + 2;
        const localZ = Math.abs(Math.floor(this.hash2d(cx, cz, seed + 177) * 12)) + 2;
        const featX = startX + localX;
        const featZ = startZ + localZ;
        const featSurfaceY = this.getSurfaceY(featX, featZ);
        const chunkBiome = this.getBiome(featX, featZ);

        if (featSurfaceY > this.seaLevel && featSurfaceY < 24) {
          if (chunkBiome === 'desert') {
            // Desert: Spiky cactus columns
            const groundBlock = this.getBlock(featX, featSurfaceY, featZ);
            if (groundBlock === 'sand') {
              this.spawnCactus(featX, featSurfaceY + 1, featZ, bSet);
            }
          } else if (chunkBiome === 'snow') {
            // Snow: Conical snow-dusted spruce trees
            this.spawnSpruceTree(featX, featSurfaceY + 1, featZ, bSet);
          } else if (chunkBiome === 'swamp') {
            // Swamp: Broad weeping willow trees with hanging vines
            this.spawnSwampTree(featX, featSurfaceY + 1, featZ, bSet);
          } else if (chunkBiome === 'forest') {
            // Forest: Dense oak + birch + occasional Sakura cherry blossom trees
            const treeRoll = this.hash2d(cx, cz, seed + 303);
            if (treeRoll < 0.14) {
              this.spawnCustomTree(featX, featSurfaceY + 1, featZ, 'wood', 'sakura_blossom_block', 4, bSet);
            } else if (treeRoll < 0.5) {
              this.spawnCustomTree(featX, featSurfaceY + 1, featZ, 'birch_wood', 'birch_leaves', 5, bSet);
            } else {
              this.spawnTree(featX, featSurfaceY + 1, featZ, bSet);
            }
            const extraX = startX + ((localX + 7) % 12) + 2;
            const extraZ = startZ + ((localZ + 7) % 12) + 2;
            const extraY = this.getSurfaceY(extraX, extraZ);
            if (extraY > this.seaLevel && extraY < 20) {
              this.spawnTree(extraX, extraY + 1, extraZ, bSet);
            }
          } else if (chunkBiome === 'plains') {
            // Plains: Sparse oak, birch, or scenic sakura trees
            if (this.hash2d(cx, cz, seed + 999) < 0.52) {
              const treeRoll = this.hash2d(cx, cz, seed + 998);
              if (treeRoll < 0.14) {
                this.spawnCustomTree(featX, featSurfaceY + 1, featZ, 'wood', 'sakura_blossom_block', 4, bSet);
              } else if (treeRoll < 0.42) {
                this.spawnCustomTree(featX, featSurfaceY + 1, featZ, 'birch_wood', 'birch_leaves', 5, bSet);
              } else {
                this.spawnTree(featX, featSurfaceY + 1, featZ, bSet);
              }
            }
          } else if (chunkBiome === 'mountains') {
            // Mountains: Alpine spruce & rare high-blossom sakura
            if (this.hash2d(cx, cz, seed + 888) < 0.45 && featSurfaceY < 20) {
              if (this.hash2d(cx, cz, seed + 889) < 0.15) {
                this.spawnCustomTree(featX, featSurfaceY + 1, featZ, 'wood', 'sakura_blossom_block', 4, bSet);
              } else {
                this.spawnSpruceTree(featX, featSurfaceY + 1, featZ, bSet);
              }
            }
          }
        }
      }
    }

    // Apply player modifications in this chunk
    this.playerModifications.forEach((val, key) => {
      const [mx, , mz] = key.split(',').map(Number);
      if (mx >= startX && mx < endX && mz >= startZ && mz < endZ) {
        if (val === 'air') {
          this.blocks.delete(key);
          bSet?.delete(key);
          this.trackedPlants.delete(key);
        } else {
          this.blocks.set(key, val);
          bSet?.add(key);
          if (this.isGrowablePlant(val)) {
            this.trackedPlants.add(key);
          }
        }
      }
    });

    this.invalidateChunkCache(cx, cz, true);
  }

  private spawnHeavenPortal(startX: number, startZ: number, bSet: Set<string>) {
    const portalZ = 8;
    const groundY = 16;
    const endX = startX + this.chunkSize;
    const endZ = startZ + this.chunkSize;

    const put = (x: number, y: number, z: number, block: BlockType | 'air') => {
      if (x < startX || x >= endX || z < startZ || z >= endZ) return;
      const k = this.getKey(x, y, z);
      if (block === 'air') {
        this.blocks.delete(k);
        bSet.delete(k);
      } else {
        this.blocks.set(k, block);
        bSet.add(k);
      }
    };

    // 1. Clear airspace above sanctuary dais (prevents hill terrain blocks clipping through arch)
    for (let px = -3; px <= 3; px++) {
      for (let pz = 5; pz <= 11; pz++) {
        for (let py = groundY + 1; py <= groundY + 9; py++) {
          put(px, py, pz, 'air');
        }
      }
    }

    // 2. Stepped Sanctuary Dais (7x7 centered at x=0, z=8 => world center 0.5, 17, 8.5)
    for (let px = -3; px <= 3; px++) {
      for (let pz = 5; pz <= 11; pz++) {
        const isBorder = Math.abs(px) === 3 || pz === 5 || pz === 11;
        const isCorner = Math.abs(px) === 3 && (pz === 5 || pz === 11);
        const isThresholdCore = Math.abs(px) <= 1 && pz === portalZ;
        const isWalkway = Math.abs(px) <= 1 && !isBorder;

        // Solid foundation below dais floor
        put(px, groundY - 1, pz, 'quartz_block');

        let floorBlk: BlockType = 'quartz_block';
        if (isCorner) floorBlk = 'diamond_block';
        else if (isBorder) floorBlk = 'gold_block';
        else if (isThresholdCore) floorBlk = 'diamond_block';
        else if (isWalkway) floorBlk = 'lapis_block';

        put(px, groundY, pz, floorBlk);
      }
    }

    // Corner Pillar Plinth Accents (aligned under floating 3D obelisks)
    for (const cxOff of [-2, 2]) {
      for (const czOff of [6, 10]) {
        put(cxOff, groundY, czOff, 'gold_block');
      }
    }

    // 3. Outer Supporting Buttresses (x = -3, 3 at z = 8)
    for (const bx of [-3, 3]) {
      put(bx, groundY + 1, portalZ, 'gold_block');
      put(bx, groundY + 2, portalZ, 'quartz_block');
      put(bx, groundY + 3, portalZ, 'lapis_block');
      put(bx, groundY + 4, portalZ, 'diamond_block');
    }

    // 4. Grand Archway Pillars (x = -2 and x = 2 -> open 3-wide doorway at x = -1, 0, 1)
    for (let y = 1; y <= 6; y++) {
      const mat: BlockType =
        y === 1 || y === 6 ? 'gold_block' : y === 3 || y === 5 ? 'sea_lantern' : 'quartz_block';
      put(-2, groundY + y, portalZ, mat);
      put(2, groundY + y, portalZ, mat);
    }

    // 5. Monumental Stepped Crown Lintel (y = 22..23)
    for (let x = -2; x <= 2; x++) {
      const lintelMat: BlockType =
        x === 0 ? 'emerald_block' : Math.abs(x) === 1 ? 'sea_lantern' : 'gold_block';
      put(x, groundY + 6, portalZ, lintelMat);
    }
    put(-1, groundY + 7, portalZ, 'quartz_block');
    put(0, groundY + 7, portalZ, 'beacon');
    put(1, groundY + 7, portalZ, 'quartz_block');
  }

  private spawnAetherTree(rootX: number, rootY: number, rootZ: number, bSet: Set<string>) {
    const trunkHeight = 5;
    for (let dy = 0; dy < trunkHeight; dy++) {
      const k = this.getKey(rootX, rootY + dy, rootZ);
      this.blocks.set(k, 'aether_wood');
      bSet.add(k);
    }
    // Celestial golden leaves canopy
    const leafBaseY = rootY + trunkHeight - 2;
    for (let ly = 0; ly <= 3; ly++) {
      const radius = ly >= 2 ? 1 : 2;
      for (let lx = -radius; lx <= radius; lx++) {
        for (let lz = -radius; lz <= radius; lz++) {
          if (ly >= 2 && Math.abs(lx) === 1 && Math.abs(lz) === 1) continue;
          const k = this.getKey(rootX + lx, leafBaseY + ly, rootZ + lz);
          if (!this.blocks.has(k)) {
            // Golden celestial leaves with occasional glowstone fruit
            const leafBlock = (lx === 0 && lz === 1 && ly === 0) ? 'glowstone' : 'golden_leaves';
            this.blocks.set(k, leafBlock);
            bSet.add(k);
          }
        }
      }
    }
  }

  private getProceduralSurfaceY(x: number, z: number, seed: number, worldType: WorldType): number {
    if (worldType === 'heaven') {
      return 16 + Math.floor(Math.sin(x * 0.04 + z * 0.04) * 4);
    }
    if (worldType === 'sun') {
      return 16;
    }
    if (worldType === 'moon') {
      return 13;
    }
    if (worldType === 'cosmos') {
      return 18;
    }
    if (worldType === 'flat') {
      return 4;
    }

    // Domain warp coordinates for natural organic valleys, bays & mountain ridges
    const warpX = x + (this.fbmNoise(x * 0.38, z * 0.38, seed + 313, 2) - 0.5) * 16;
    const warpZ = z + (this.fbmNoise(x * 0.38, z * 0.38, seed + 617, 2) - 0.5) * 16;
    const distFromOrigin = Math.hypot(x, z);
    const spawnFlatten = distFromOrigin < 20 ? Math.max(0, 1 - distFromOrigin / 20) : 0;

    if (worldType === 'fusion') {
      const macro = this.fbmNoise(warpX * 0.25, warpZ * 0.25, seed + 888, 2);
      let h = 9;
      if (macro < 0.34) {
        h = 5 + Math.round((macro / 0.34) * 3);
      } else if (macro > 0.64) {
        const n = this.fbmNoise(warpX, warpZ, seed, 4);
        const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
        h = Math.floor(9 + ridge * 15 + n * 5);
      } else {
        const n = this.fbmNoise(warpX, warpZ, seed, 3);
        h = Math.floor(6 + n * 9);
      }
      if (spawnFlatten > 0) {
        h = Math.round(h * (1 - spawnFlatten) + 9 * spawnFlatten);
      }
      return Math.max(3, Math.min(28, h));
    }

    const biome = this.getBiome(x, z);
    const continental = this.fbmNoise(warpX * 0.35, warpZ * 0.35, seed + 901, 2);
    let rawH = 8;

    if (worldType === 'mountains' || biome === 'mountains') {
      const n = this.fbmNoise(warpX * 0.9, warpZ * 0.9, seed, 4);
      const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
      rawH = Math.floor(7 + ridge * 16 + n * 6 + continental * 4);
    } else if (biome === 'desert') {
      const dune = this.fbmNoise(warpX * 0.7, warpZ * 0.7, seed, 3);
      rawH = Math.floor(6 + dune * 5.5 + Math.sin(warpX * 0.14 + warpZ * 0.08) * 1.2);
    } else if (biome === 'swamp') {
      const marsh = this.fbmNoise(warpX * 1.1, warpZ * 1.1, seed, 2);
      rawH = Math.floor(4 + marsh * 4.5);
    } else if (biome === 'snow') {
      const n = this.fbmNoise(warpX * 0.85, warpZ * 0.85, seed, 3);
      rawH = Math.floor(5.5 + n * 8.5 + continental * 3);
    } else if (biome === 'forest') {
      const n = this.fbmNoise(warpX * 0.9, warpZ * 0.9, seed, 3);
      const riverDip = Math.abs(continental - 0.5) < 0.055 ? -3 : 0;
      rawH = Math.floor(6 + n * 9.5 + continental * 3 + riverDip);
    } else {
      // Plains: terraced meadows with gentle scenic lakes/rivers
      const n = this.fbmNoise(warpX * 0.8, warpZ * 0.8, seed, 3);
      const terraced = Math.floor(n * 5.5) * 0.6 + n * 4.5;
      const riverDip = Math.abs(continental - 0.48) < 0.055 ? -3 : 0;
      rawH = Math.floor(5.5 + terraced + continental * 2.5 + riverDip);
    }

    if (spawnFlatten > 0) {
      rawH = Math.round(rawH * (1 - spawnFlatten) + 9 * spawnFlatten);
    }
    return Math.max(3, Math.min(28, rawH));
  }

  /**
   * Minecraft-Accurate Region Grid Placement for Villages (~0.08–0.1% chunk frequency: 32×32 chunk regions, separation >= 10 chunks)
   */
  private getVillageClusterInfo(
    cx: number,
    cz: number,
    seed: number = this.currentSeed
  ): { anchorCx: number; anchorCz: number; qx: 0 | 1; qz: 0 | 1 } | null {
    const REGION = 32;
    const rx = Math.floor((cx + 16) / REGION);
    const rz = Math.floor((cz + 16) / REGION);
    const regionStartX = rx * REGION - 16;
    const regionStartZ = rz * REGION - 16;

    // Separation = 10 chunks across borders (valid offset inside [3..20] in 32-chunk span)
    const span = REGION - 12;
    let anchorCx = regionStartX + 3 + Math.floor(this.hash2d(rx, rz, seed + 1201) * span);
    let anchorCz = regionStartZ + 3 + Math.floor(this.hash2d(rx, rz, seed + 1307) * span);

    // Never place a 2x2 village overlapping world spawn (cx in [-1..0], cz in [-1..0])
    if (anchorCx >= -2 && anchorCx <= 0 && anchorCz >= -2 && anchorCz <= 0) {
      anchorCx += 3;
    }

    // Quick coordinate match before biome check
    if (
      (cx !== anchorCx && cx !== anchorCx + 1) ||
      (cz !== anchorCz && cz !== anchorCz + 1)
    ) {
      return null;
    }

    // Match Minecraft village biome eligibility (Plains, Forest, Desert, Snow; skip steep Mountains & Swamp)
    const centerX = anchorCx * this.chunkSize + 16;
    const centerZ = anchorCz * this.chunkSize + 16;
    const centerBiome = this.getBiome(centerX, centerZ);
    if (centerBiome === 'mountains' || centerBiome === 'swamp') {
      return null;
    }

    return {
      anchorCx,
      anchorCz,
      qx: (cx - anchorCx) as 0 | 1,
      qz: (cz - anchorCz) as 0 | 1
    };
  }

  /**
   * Minecraft-Accurate Region Grid Placement for Surface Ruins + Shrines (~0.31% combined frequency: 18×18 chunk regions, separation >= 5)
   */
  private isMinecraftRuinChunk(cx: number, cz: number, seed: number): boolean {
    const REGION = 18;
    const rx = Math.floor((cx + 9) / REGION);
    const rz = Math.floor((cz + 9) / REGION);
    const regionStartX = rx * REGION - 9;
    const regionStartZ = rz * REGION - 9;

    const span = REGION - 5; // guarantees >= 5 chunks separation across borders
    const candCx = regionStartX + 2 + Math.floor(this.hash2d(rx, rz, seed + 4441) * span);
    const candCz = regionStartZ + 2 + Math.floor(this.hash2d(rx, rz, seed + 4483) * span);
    return cx === candCx && cz === candCz;
  }

  private setVillageBlock(x: number, y: number, z: number, block: BlockType, bSet: Set<string>) {
    const k = this.getKey(x, y, z);
    this.blocks.set(k, block);
    bSet.add(k);
  }

  private clearVillageBlock(x: number, y: number, z: number, bSet: Set<string>) {
    const k = this.getKey(x, y, z);
    this.blocks.delete(k);
    bSet.delete(k);
  }

  private spawnGrandVillageQuadrant(
    chunkStartX: number,
    chunkStartZ: number,
    bSet: Set<string>,
    seed: number,
    worldType: WorldType,
    info: { anchorCx: number; anchorCz: number; qx: 0 | 1; qz: 0 | 1 }
  ) {
    // Compute a chunk-order-independent shared ground elevation for all 4 quadrants of this 32x32 town
    const townCenterX = info.anchorCx * this.chunkSize + 16;
    const townCenterZ = info.anchorCz * this.chunkSize + 16;
    const rawCenterY = this.getProceduralSurfaceY(townCenterX, townCenterZ, seed, worldType);
    const groundY = Math.max(this.seaLevel + 2, Math.min(16, rawCenterY));
    const maxClearY = worldType === 'fusion' ? Math.min(21, groundY + 11) : groundY + 12;

    const put = (lx: number, dy: number, lz: number, block: BlockType) => {
      this.setVillageBlock(chunkStartX + lx, groundY + dy, chunkStartZ + lz, block, bSet);
    };
    const clear = (lx: number, dy: number, lz: number) => {
      this.clearVillageBlock(chunkStartX + lx, groundY + dy, chunkStartZ + lz, bSet);
    };
    const placeMarketChest = (lx: number, dy: number, lz: number, salt: number) => {
      const wx = chunkStartX + lx;
      const wy = groundY + dy;
      const wz = chunkStartZ + lz;
      const ck = this.getKey(wx, wy, wz);
      this.blocks.set(ck, 'chest');
      bSet.add(ck);
      this.treasureChestLoot.set(
        ck,
        this.createDeterministicChestLoot(wx, wy, wz, seed + salt, 'market')
      );
    };

    // 1. Level entire 16x16 quadrant foundation at groundY & clear surface clutter above
    for (let lx = 0; lx < 16; lx++) {
      for (let lz = 0; lz < 16; lz++) {
        const wx = chunkStartX + lx;
        const wz = chunkStartZ + lz;
        for (let fy = Math.max(1, groundY - 6); fy < groundY; fy++) {
          this.setVillageBlock(
            wx,
            fy,
            wz,
            fy >= groundY - 2 ? 'dirt' : 'stone',
            bSet
          );
        }
        put(lx, 0, lz, 'grass');
        for (let cy = groundY + 1; cy <= maxClearY; cy++) {
          this.clearVillageBlock(wx, cy, wz, bSet);
        }
      }
    }

    // 2. Shared Cross-Boulevard Grid joining all 4 chunks at the central plaza intersection
    // qx=0 puts N-S road along lx=13..15; qx=1 continues along lx=0..2 -> seamless 6-wide boulevard
    // qz=0 puts E-W road along lz=13..15; qz=1 continues along lz=0..2 -> seamless 6-wide boulevard
    const nsStart = info.qx === 0 ? 13 : 0;
    const nsEnd = info.qx === 0 ? 15 : 2;
    const ewStart = info.qz === 0 ? 13 : 0;
    const ewEnd = info.qz === 0 ? 15 : 2;

    for (let lx = nsStart; lx <= nsEnd; lx++) {
      for (let lz = 0; lz < 16; lz++) {
        const isEdge = (info.qx === 0 && lx === 13) || (info.qx === 1 && lx === 2);
        put(lx, 0, lz, isEdge ? 'stone_bricks' : (lx + lz) % 2 === 0 ? 'cobblestone' : 'smooth_stone');
      }
    }
    for (let lx = 0; lx < 16; lx++) {
      for (let lz = ewStart; lz <= ewEnd; lz++) {
        const isEdge = (info.qz === 0 && lz === 13) || (info.qz === 1 && lz === 2);
        put(lx, 0, lz, isEdge ? 'stone_bricks' : (lx + lz) % 2 === 0 ? 'cobblestone' : 'smooth_stone');
      }
    }

    // Streetlamps along boulevard corners
    const placeStreetLamp = (lx: number, lz: number) => {
      put(lx, 1, lz, 'cobblestone');
      put(lx, 2, lz, 'oak_pillar');
      put(lx, 3, lz, 'oak_pillar');
      put(lx, 4, lz, 'lantern');
    };

    const { qx, qz } = info;

    if (qx === 0 && qz === 0) {
      // =========================================================
      // DISTRICT (0,0): Central Plaza Fountain, Music Stage & Grand Inn
      // =========================================================
      this.villageLocations.push({ x: townCenterX, y: groundY, z: townCenterZ });

      // Grand Plaza pavement (lx=9..15, lz=9..15)
      for (let lx = 9; lx <= 15; lx++) {
        for (let lz = 9; lz <= 15; lz++) {
          put(lx, 0, lz, (lx + lz) % 2 === 0 ? 'stone_bricks' : 'smooth_stone');
        }
      }

      // Ornamental Town Fountain & Lantern Spire (lx=10..13, lz=10..13)
      for (let lx = 10; lx <= 13; lx++) {
        for (let lz = 10; lz <= 13; lz++) {
          const isBorder = lx === 10 || lx === 13 || lz === 10 || lz === 13;
          put(lx, 1, lz, isBorder ? 'quartz_block' : 'water');
        }
      }
      put(11, 1, 11, 'chiseled_stone');
      put(11, 2, 11, 'quartz_block');
      put(11, 3, 11, 'sea_lantern');
      put(11, 4, 11, 'gold_block');

      // Plaza Music Stage featuring a Jukebox!
      put(9, 1, 12, 'planks');
      put(9, 1, 13, 'planks');
      put(9, 2, 12, 'jukebox');
      put(9, 2, 13, 'lantern');

      placeStreetLamp(12, 7);
      placeStreetLamp(7, 12);

      // Grand 2-Story Village Inn / Town Hall (lx=1..8, lz=1..8, 8x8 footprint)
      for (let lx = 1; lx <= 8; lx++) {
        for (let lz = 1; lz <= 8; lz++) {
          put(lx, 0, lz, (lx + lz) % 2 === 0 ? 'stone_bricks' : 'planks');
          const isOuter = lx === 1 || lx === 8 || lz === 1 || lz === 8;
          const isCorner = (lx === 1 || lx === 8) && (lz === 1 || lz === 8);
          const isSouthDoor = lz === 8 && (lx === 4 || lx === 5);
          const isEastDoor = lx === 8 && lz === 4;
          const isWindow =
            !isCorner &&
            !isSouthDoor &&
            !isEastDoor &&
            isOuter &&
            (lx === 3 || lx === 6 || lz === 3 || lz === 6);

          for (let dy = 1; dy <= 5; dy++) {
            if (isCorner) {
              put(lx, dy, lz, 'oak_pillar');
            } else if (isOuter) {
              if ((isSouthDoor || isEastDoor) && dy <= 2) continue;
              if (dy === 4) {
                put(lx, dy, lz, 'terracotta');
              } else if (dy === 5) {
                put(lx, dy, lz, 'oak_pillar');
              } else if (isWindow && dy === 2) {
                put(lx, dy, lz, 'glass');
              } else {
                put(lx, dy, lz, dy === 1 ? 'stone_bricks' : 'planks');
              }
            } else {
              clear(lx, dy, lz);
            }
          }
          // Stepped Gable Roof
          put(lx, 6, lz, lx === 1 || lx === 8 || lz === 1 || lz === 8 ? 'spruce_planks' : 'brick');
          if (lx >= 2 && lx <= 7 && lz >= 2 && lz <= 7) {
            put(lx, 7, lz, 'brick');
          }
          if (lx >= 3 && lx <= 6 && lz >= 3 && lz <= 6) {
            put(lx, 8, lz, 'spruce_planks');
          }
        }
      }
      // Inn Doors & Festive Entry Lanterns
      put(4, 1, 8, 'door_oak');
      put(4, 2, 8, 'door_oak_top');
      put(5, 1, 8, 'door_oak');
      put(5, 2, 8, 'door_oak_top');
      put(3, 3, 9, 'festival_lantern_red');
      put(6, 3, 9, 'festival_lantern_red');
      put(8, 1, 4, 'door_oak');
      put(8, 2, 4, 'door_oak_top');

      // Inn Interior Furnishings
      put(2, 1, 2, 'crafting_table');
      put(3, 1, 2, 'furnace');
      put(4, 1, 2, 'bookshelf');
      put(5, 1, 2, 'bookshelf');
      put(2, 1, 4, 'bed_red');
      put(2, 1, 5, 'bed_red_foot');
      put(6, 1, 2, 'bed_blue');
      put(6, 1, 3, 'bed_blue_foot');
      put(7, 1, 2, 'lantern');
      put(4, 5, 4, 'glowstone');
      placeMarketChest(7, 1, 6, 101);
    } else if (qx === 1 && qz === 0) {
      // =========================================================
      // DISTRICT (1,0): GRAND COVERED MARKETPLACE & STALLS (大型市集建築區)
      // =========================================================
      placeStreetLamp(3, 12);
      placeStreetLamp(3, 2);

      // Market Plaza Floor across lx=3..15, lz=1..12
      for (let lx = 3; lx <= 15; lx++) {
        for (let lz = 1; lz <= 12; lz++) {
          const isWalkway = lz === 6 || lz === 7 || lx === 9 || lx === 10 || lx === 3;
          put(lx, 0, lz, isWalkway ? 'stone_bricks' : (lx + lz) % 2 === 0 ? 'smooth_stone' : 'cobblestone');
        }
      }

      // Grand Entrance Archway facing the Central Boulevard (lx=4, lz=5..8)
      for (let dy = 1; dy <= 4; dy++) {
        put(4, dy, 5, dy === 1 ? 'chiseled_stone' : 'oak_pillar');
        put(4, dy, 8, dy === 1 ? 'chiseled_stone' : 'oak_pillar');
      }
      for (let lz = 5; lz <= 8; lz++) {
        put(4, 4, lz, 'stone_bricks');
        put(4, 5, lz, lz === 6 || lz === 7 ? 'gold_block' : 'oak_pillar');
      }
      put(3, 3, 5, 'festival_lantern_red');
      put(3, 3, 8, 'festival_lantern_red');

      // Market Hall Perimeter Support Pillars (height 4) & Striped Awning Roof (y=+4..+6)
      const hallPillars: [number, number][] = [
        [4, 1], [9, 1], [15, 1],
        [4, 4], [15, 4],
        [4, 9], [15, 9],
        [4, 12], [9, 12], [15, 12]
      ];
      for (const [px, pz] of hallPillars) {
        for (let dy = 1; dy <= 4; dy++) {
          put(px, dy, pz, dy === 1 ? 'stone_bricks' : 'oak_pillar');
        }
      }

      // Iconic Striped Market Canopy Roof covering lx=4..15, lz=1..12
      const canopyPalette: BlockType[] = ['wool_red', 'wool_white', 'wool_yellow', 'wool_white'];
      for (let lx = 4; lx <= 15; lx++) {
        for (let lz = 1; lz <= 12; lz++) {
          const stripe = canopyPalette[Math.abs(lx) % canopyPalette.length];
          put(lx, 5, lz, stripe);
          // Central raised skylight ridge over the main aisle (lz=5..8, lx=5..14)
          if (lx >= 5 && lx <= 14 && lz >= 5 && lz <= 8) {
            put(lx, 6, lz, lz === 6 || lz === 7 ? 'tinted_glass' : 'oak_pillar');
          }
        }
      }
      // Hanging Market Lanterns along the central aisle ceiling
      put(6, 4, 6, 'lantern');
      put(10, 4, 7, 'festival_lantern_red');
      put(13, 4, 6, 'lantern');

      // --- STALL 1 (NW): Blacksmith & Armory Forge Stall (lx=5..8, lz=1..4) ---
      for (let lx = 5; lx <= 8; lx++) {
        put(lx, 1, 4, 'stone_bricks'); // Counter
        put(lx, 4, 1, 'wool_gray');
      }
      put(5, 1, 1, 'furnace');
      put(6, 1, 1, 'furnace');
      put(7, 1, 1, 'iron_block');
      put(8, 1, 1, 'stone_bricks');
      put(8, 1, 2, 'lava');
      put(8, 2, 2, 'iron_bars');
      put(6, 1, 2, 'anvil');
      put(5, 2, 4, 'lantern');
      placeMarketChest(5, 1, 3, 201);

      // --- STALL 2 (NE): Bakery, Fruit & Harvest Stall (lx=11..14, lz=1..4) ---
      for (let lx = 11; lx <= 14; lx++) {
        put(lx, 1, 4, 'planks'); // Display counter
        put(lx, 4, 1, lx % 2 === 0 ? 'wool_orange' : 'wool_white');
      }
      put(11, 2, 4, 'cake');
      put(12, 2, 4, 'turkey_feast_block');
      put(13, 2, 4, 'pumpkin');
      put(14, 2, 4, 'melon_block');
      put(12, 1, 1, 'hay_block');
      put(13, 1, 1, 'hay_block');
      put(13, 2, 1, 'hay_block');
      put(14, 2, 1, 'lantern');
      placeMarketChest(11, 1, 2, 202);

      // --- STALL 3 (SW): Library & Enchanting Goods Stall (lx=5..8, lz=9..12) ---
      for (let lx = 5; lx <= 8; lx++) {
        put(lx, 1, 9, 'birch_planks'); // Book counter
        put(lx, 4, 12, lx % 2 === 0 ? 'wool_purple' : 'wool_white');
      }
      put(5, 1, 12, 'bookshelf');
      put(6, 1, 12, 'bookshelf');
      put(7, 1, 12, 'bookshelf');
      put(5, 2, 12, 'bookshelf');
      put(6, 2, 12, 'bookshelf');
      put(6, 1, 10, 'enchanting_table');
      put(8, 2, 9, 'lantern');
      placeMarketChest(8, 1, 11, 203);

      // --- STALL 4 (SE): Emerald & Gem Trade Vault (lx=11..14, lz=9..12) ---
      for (let lx = 11; lx <= 14; lx++) {
        put(lx, 1, 9, 'quartz_block'); // Luxury display counter
        put(lx, 4, 12, lx % 2 === 0 ? 'wool_lime' : 'wool_white');
      }
      put(11, 1, 12, 'emerald_block');
      put(12, 1, 12, 'gold_block');
      put(13, 1, 12, 'lapis_block');
      put(14, 1, 12, 'diamond_block');
      put(12, 2, 9, 'emerald_block');
      put(14, 2, 9, 'sea_lantern');
      placeMarketChest(11, 1, 10, 204);
    } else if (qx === 0 && qz === 1) {
      // =========================================================
      // DISTRICT (0,1): Artisan Residential Quarter & Covered Well
      // =========================================================
      placeStreetLamp(12, 3);
      placeStreetLamp(12, 11);

      // House A: Bright Birch Residence (lx=1..6, lz=3..8)
      for (let lx = 1; lx <= 6; lx++) {
        for (let lz = 3; lz <= 8; lz++) {
          put(lx, 0, lz, 'birch_planks');
          const isOuter = lx === 1 || lx === 6 || lz === 3 || lz === 8;
          const isCorner = (lx === 1 || lx === 6) && (lz === 3 || lz === 8);
          const isDoor = lx === 6 && lz === 5;
          const isWin = !isCorner && !isDoor && isOuter && (lx === 3 || lx === 4 || lz === 6);

          for (let dy = 1; dy <= 3; dy++) {
            if (isCorner) {
              put(lx, dy, lz, 'birch_wood');
            } else if (isOuter) {
              if (isDoor && dy <= 2) continue;
              put(lx, dy, lz, isWin && dy === 2 ? 'glass' : 'birch_planks');
            } else {
              clear(lx, dy, lz);
            }
          }
          put(lx, 4, lz, isOuter ? 'stone_bricks' : 'birch_planks');
          if (lx >= 2 && lx <= 5 && lz >= 4 && lz <= 7) {
            put(lx, 5, lz, 'stone_bricks');
          }
        }
      }
      put(6, 1, 5, 'door_oak');
      put(6, 2, 5, 'door_oak_top');
      put(2, 1, 4, 'bed_blue');
      put(2, 1, 5, 'bed_blue_foot');
      put(2, 1, 7, 'bookshelf');
      put(2, 2, 7, 'torch');
      placeMarketChest(4, 1, 4, 301);

      // House B: Cozy Spruce Craftsman Cottage (lx=6..11, lz=10..15)
      for (let lx = 6; lx <= 11; lx++) {
        for (let lz = 10; lz <= 15; lz++) {
          put(lx, 0, lz, 'spruce_planks');
          const isOuter = lx === 6 || lx === 11 || lz === 10 || lz === 15;
          const isCorner = (lx === 6 || lx === 11) && (lz === 10 || lz === 15);
          const isDoor = lx === 11 && lz === 12;
          const isWin = !isCorner && !isDoor && isOuter && (lx === 8 || lx === 9 || lz === 13);

          for (let dy = 1; dy <= 3; dy++) {
            if (isCorner) {
              put(lx, dy, lz, 'spruce_wood');
            } else if (isOuter) {
              if (isDoor && dy <= 2) continue;
              put(lx, dy, lz, isWin && dy === 2 ? 'glass' : 'spruce_planks');
            } else {
              clear(lx, dy, lz);
            }
          }
          put(lx, 4, lz, isOuter ? 'cobblestone' : 'terracotta');
          if (lx >= 7 && lx <= 10 && lz >= 11 && lz <= 14) {
            put(lx, 5, lz, 'terracotta');
          }
        }
      }
      put(11, 1, 12, 'door_oak');
      put(11, 2, 12, 'door_oak_top');
      put(7, 1, 11, 'bed_white');
      put(7, 1, 12, 'bed_white_foot');
      put(7, 1, 14, 'crafting_table');
      put(8, 1, 14, 'furnace');
      put(10, 2, 14, 'lantern');
      placeMarketChest(9, 1, 11, 302);

      // Stone Village Well & Flower Garden (lx=8..10, lz=4..6)
      for (let lx = 8; lx <= 10; lx++) {
        for (let lz = 4; lz <= 6; lz++) {
          const isCenter = lx === 9 && lz === 5;
          put(lx, 1, lz, isCenter ? 'water' : 'cobblestone');
          if (!isCenter && (lx === 8 || lx === 10) && (lz === 4 || lz === 6)) {
            put(lx, 2, lz, 'fence_oak');
            put(lx, 3, lz, 'fence_oak');
          }
          put(lx, 4, lz, 'planks');
        }
      }
      put(7, 1, 7, 'poppy');
      put(8, 1, 7, 'dandelion');
      put(10, 1, 7, 'poppy');
    } else {
      // =========================================================
      // DISTRICT (1,1): Grand Irrigated Farm & Windmill Granary
      // =========================================================
      placeStreetLamp(3, 3);
      placeStreetLamp(3, 12);

      // Windmill Tower & Granary (lx=10..14, lz=4..8, rising 9 blocks tall)
      for (let lx = 10; lx <= 14; lx++) {
        for (let lz = 4; lz <= 8; lz++) {
          put(lx, 0, lz, 'cobblestone');
          const isOuter = lx === 10 || lx === 14 || lz === 4 || lz === 8;
          const isCorner = (lx === 10 || lx === 14) && (lz === 4 || lz === 8);
          const isDoor = lx === 10 && lz === 6;

          for (let dy = 1; dy <= 7; dy++) {
            if (dy >= 5 && (lx === 10 || lx === 14) && (lz === 4 || lz === 8)) continue; // Taper top tower
            if (isCorner && dy <= 4) {
              put(lx, dy, lz, 'wood');
            } else if (isOuter) {
              if (isDoor && dy <= 2) continue;
              put(lx, dy, lz, dy <= 2 ? 'cobblestone' : 'planks');
            } else {
              clear(lx, dy, lz);
            }
          }
        }
      }
      // Windmill Roof Cap & Rotating Cross Sails on West Face (lx=9)
      for (let lx = 11; lx <= 13; lx++) {
        for (let lz = 5; lz <= 7; lz++) {
          put(lx, 8, lz, 'spruce_planks');
        }
      }
      put(12, 9, 6, 'lantern');
      // Sails Hub at (lx=9, dy=6, lz=6)
      put(9, 6, 6, 'oak_pillar');
      for (let s = 1; s <= 3; s++) {
        put(9, 6 + s, 6, 'wool_white');
        put(9, 6 - s, 6, 'wool_white');
        put(9, 6, 6 + s, 'wool_white');
        put(9, 6, 6 - s, 'wool_white');
      }
      put(10, 1, 6, 'door_oak');
      put(10, 2, 6, 'door_oak_top');
      put(13, 1, 5, 'hay_block');
      put(13, 2, 5, 'hay_block');
      put(13, 1, 7, 'hay_block');
      placeMarketChest(12, 1, 5, 401);

      // North Farm Plot: Golden Wheat Fields (lx=4..8, lz=4..8)
      for (let lx = 4; lx <= 8; lx++) {
        for (let lz = 4; lz <= 8; lz++) {
          const isBorder = lx === 4 || lx === 8 || lz === 4 || lz === 8;
          if (isBorder) {
            put(lx, 0, lz, 'wood');
          } else if (lx === 6) {
            put(lx, 0, lz, 'water');
          } else {
            put(lx, 0, lz, 'farmland');
            put(lx, 1, lz, 'wheat_crop');
          }
        }
      }

      // South Grand Farm Plot: Wheat, Pumpkins & Melons (lx=4..14, lz=10..14)
      for (let lx = 4; lx <= 14; lx++) {
        for (let lz = 10; lz <= 14; lz++) {
          const isBorder = lx === 4 || lx === 14 || lz === 10 || lz === 14;
          if (isBorder) {
            put(lx, 0, lz, 'wood');
            if ((lx + lz) % 3 === 0) put(lx, 1, lz, 'fence_oak');
          } else if (lz === 12) {
            put(lx, 0, lz, 'water');
          } else {
            put(lx, 0, lz, 'farmland');
            if (lx <= 7) {
              put(lx, 1, lz, 'wheat_crop');
            } else if (lx <= 10) {
              put(lx, 1, lz, lz === 11 ? 'pumpkin_crop' : 'pumpkin');
            } else {
              put(lx, 1, lz, lz === 11 ? 'melon_crop' : 'melon_block');
            }
          }
        }
      }
      // Hay Stacks beside the granary
      put(15, 1, 6, 'hay_block');
      put(15, 1, 7, 'hay_block');
      put(15, 2, 6, 'hay_block');
    }
  }

  public computeHeavenPortalChunk(seed: number): { cx: number; cz: number } {
    const candidates: [number, number][] = [
      [4, 2],
      [-4, 2],
      [4, -2],
      [-4, -2],
      [2, 4],
      [-2, 4],
      [2, -4],
      [-2, -4]
    ];
    const idx = Math.abs(Math.floor(this.hash2d(19, 37, seed + 707) * candidates.length)) % candidates.length;
    return { cx: candidates[idx][0], cz: candidates[idx][1] };
  }

  public getHeavenPortalLocation(): { x: number; y: number; z: number } | null {
    if (this.currentWorldType === 'heaven' || this.currentWorldType === 'flat') {
      return null;
    }
    if (this.heavenPortalLocation) {
      return this.heavenPortalLocation;
    }
    const c = this.computeHeavenPortalChunk(this.currentSeed);
    return { x: c.cx * this.chunkSize + 16, y: 3, z: c.cz * this.chunkSize + 16 };
  }

  public getTreasureChestLoot(x: number, y: number, z: number): (InventoryItem | null)[] | null {
    return this.treasureChestLoot.get(this.getKey(x, y, z)) || null;
  }

  private createDeterministicChestLoot(
    x: number,
    y: number,
    z: number,
    seed: number,
    tier: 'ruin' | 'sanctum' | 'market'
  ): (InventoryItem | null)[] {
    const slots: (InventoryItem | null)[] = new Array(27).fill(null);
    const marketPool: { id: string; min: number; max: number; weight: number }[] = [
      { id: 'emerald', min: 1, max: 5, weight: 1.0 },
      { id: 'bread', min: 2, max: 6, weight: 0.95 },
      { id: 'apple', min: 2, max: 5, weight: 0.9 },
      { id: 'wheat', min: 3, max: 8, weight: 0.85 },
      { id: 'carrot', min: 2, max: 5, weight: 0.8 },
      { id: 'potato', min: 2, max: 5, weight: 0.8 },
      { id: 'melon_slice', min: 2, max: 6, weight: 0.75 },
      { id: 'pumpkin_pie', min: 1, max: 3, weight: 0.65 },
      { id: 'iron_ingot', min: 1, max: 4, weight: 0.75 },
      { id: 'gold_ingot', min: 1, max: 3, weight: 0.65 },
      { id: 'golden_apple', min: 1, max: 1, weight: 0.45 },
      { id: 'iron_pickaxe', min: 1, max: 1, weight: 0.35 }
    ];
    const ruinPool: { id: string; min: number; max: number; weight: number }[] = [
      { id: 'iron_ingot', min: 2, max: 6, weight: 1.0 },
      { id: 'gold_ingot', min: 1, max: 5, weight: 0.9 },
      { id: 'emerald', min: 1, max: 4, weight: 0.85 },
      { id: 'diamond', min: 1, max: 2, weight: 0.6 },
      { id: 'golden_apple', min: 1, max: 2, weight: 0.55 },
      { id: 'spider_eye', min: 1, max: 2, weight: 0.75 },
      { id: 'redstone', min: 2, max: 6, weight: 0.85 },
      { id: 'bone', min: 2, max: 5, weight: 0.85 },
      { id: 'arrow', min: 4, max: 12, weight: 0.8 },
      { id: 'obsidian', min: 1, max: 3, weight: 0.5 },
      { id: 'iron_sword', min: 1, max: 1, weight: 0.45 },
      { id: 'iron_chestplate', min: 1, max: 1, weight: 0.4 }
    ];
    const sanctumPool: { id: string; min: number; max: number; weight: number }[] = [
      { id: 'diamond', min: 2, max: 5, weight: 1.0 },
      { id: 'emerald', min: 2, max: 6, weight: 1.0 },
      { id: 'golden_apple', min: 1, max: 3, weight: 0.85 },
      { id: 'iron_ingot', min: 3, max: 8, weight: 0.95 },
      { id: 'spider_eye', min: 1, max: 3, weight: 0.85 },
      { id: 'obsidian', min: 2, max: 5, weight: 0.75 },
      { id: 'redstone', min: 3, max: 8, weight: 0.8 },
      { id: 'diamond_pickaxe', min: 1, max: 1, weight: 0.45 },
      { id: 'diamond_helmet', min: 1, max: 1, weight: 0.45 },
      { id: 'gold_ingot', min: 2, max: 6, weight: 0.85 }
    ];
    const pool = tier === 'sanctum' ? sanctumPool : tier === 'market' ? marketPool : ruinPool;
    const itemTargetCount = tier === 'sanctum' ? 6 : tier === 'market' ? 5 : 4;
    let placed = 0;

    for (let attempt = 0; attempt < 18 && placed < itemTargetCount; attempt++) {
      const h1 = this.hash2d(x + attempt * 7, z - attempt * 11, seed + y * 31 + attempt * 13);
      const entry = pool[Math.floor(h1 * pool.length) % pool.length];
      const h2 = this.hash2d(x - attempt * 5, z + attempt * 17, seed + attempt * 97);
      if (h2 > entry.weight && attempt < 12) continue;

      const def = ITEM_DEFINITIONS[entry.id];
      if (!def) continue;

      const hCount = this.hash2d(x + attempt * 3, y + z + attempt, seed + 515);
      const count = entry.min + Math.floor(hCount * (entry.max - entry.min + 1));
      const slotIdx = Math.floor(this.hash2d(x + attempt * 13, z + attempt * 19, seed + 808) * 27) % 27;

      let chosenIdx = slotIdx;
      for (let off = 0; off < 27; off++) {
        const probe = (slotIdx + off) % 27;
        if (!slots[probe]) {
          chosenIdx = probe;
          break;
        }
      }
      if (!slots[chosenIdx]) {
        slots[chosenIdx] = { ...def, count: Math.min(def.maxStack, count) };
        placed++;
      }
    }

    // Guarantee at least 1 high-value gem in ruin/sanctum/market chests
    if (!slots.some((s) => s?.id === 'diamond' || s?.id === 'emerald')) {
      const gemId = tier === 'sanctum' ? 'diamond' : 'emerald';
      const def = ITEM_DEFINITIONS[gemId];
      if (def) {
        const empty = slots.findIndex((s) => s === null);
        if (empty !== -1) slots[empty] = { ...def, count: tier === 'sanctum' ? 2 : 1 };
      }
    }
    return slots;
  }

  /**
   * Builds an authentic real-world Japanese Shinto Shrine ("神社遺跡"), classified under the Ruins system.
   * Features Myojin Torii, Komainu, Toro lanterns, Temizuya basin, Ema rack, Engawa veranda,
   * Shimenawa & Shide, Saisen-bako & Suzu bell, and a Nagare-zukuri gabled roof with Katsuogi & Chigi.
   * Fits cleanly within the 16x16 chunk [chunkStartX+1..chunkStartX+15] x [chunkStartZ+1..chunkStartZ+15].
   */
  private spawnAncientShrineRuin(
    centerX: number,
    centerZ: number,
    surfaceY: number,
    bSet: Set<string>,
    seed: number,
    cx: number,
    cz: number
  ): boolean {
    const baseY = Math.min(25, Math.max(this.seaLevel + 2, surfaceY));

    const put = (dx: number, dy: number, dz: number, block: BlockType) => {
      const k = this.getKey(centerX + dx, baseY + dy, centerZ + dz);
      this.blocks.set(k, block);
      bSet.add(k);
    };
    const clear = (dx: number, dy: number, dz: number) => {
      const k = this.getKey(centerX + dx, baseY + dy, centerZ + dz);
      this.blocks.delete(k);
      bSet.delete(k);
    };

    // 1. Tamagaki Stone Terrace, Gravel Courtyard & Stone Sando Approach (15x15: dx, dz in [-7..7])
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const wx = centerX + dx;
        const wz = centerZ + dz;
        for (let fy = Math.max(1, baseY - 5); fy < baseY; fy++) {
          const fk = this.getKey(wx, fy, wz);
          this.blocks.set(fk, fy >= baseY - 2 ? 'cobblestone' : 'stone');
          bSet.add(fk);
        }
        const isBorder = Math.abs(dx) === 7 || Math.abs(dz) === 7;
        const isPath = Math.abs(dx) <= 1 && dz >= 0;
        const isGardenEdge = Math.abs(dx) >= 5 && dz <= 0;
        const floorMat: BlockType = isPath
          ? (dz % 2 === 0 ? 'smooth_stone' : 'stone_bricks')
          : isBorder
          ? ((dx + dz) % 3 === 0 ? 'mossy_stone_bricks' : 'stone_bricks')
          : isGardenEdge
          ? 'moss_block'
          : 'gravel';
        put(dx, 0, dz, floorMat);

        for (let cy = 1; cy <= 13; cy++) {
          clear(dx, cy, dz);
        }
      }
    }

    // Tamagaki Perimeter Stone Fence & Corner Stone Pillars
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const isEdge = Math.abs(dx) === 7 || Math.abs(dz) === 7;
        if (!isEdge) continue;
        if (dz === 7 && Math.abs(dx) <= 2) continue; // Open south Sandō entrance
        const isCorner = Math.abs(dx) === 7 && Math.abs(dz) === 7;
        put(dx, 1, dz, isCorner ? 'chiseled_stone' : 'stone_bricks');
        if (isCorner) {
          put(dx, 2, dz, 'lantern');
        }
      }
    }

    // Ceremonial South Stone Approach Steps (dz = 6..7)
    for (let dx = -2; dx <= 2; dx++) {
      put(dx, 0, 7, 'stone_bricks');
      put(dx, 0, 6, 'smooth_stone');
    }

    // Komainu Guardian Lion-Dog Statues flanking the entrance (dx = ±3, dz = 6)
    for (const kx of [-3, 3]) {
      put(kx, 1, 6, 'chiseled_stone');
      put(kx, 2, 6, 'andesite');
      put(kx, 3, 6, 'smooth_stone');
    }

    // 2. Authentic Myōjin Vermilion Torii Gate (dz = 4)
    for (const px of [-2, 2]) {
      put(px, 1, 4, 'deepslate'); // Kamebara dark stone base sleeve
      put(px, 2, 4, 'wool_red');
      put(px, 3, 4, 'wool_red');
      put(px, 4, 4, 'wool_red');
    }
    // Lower Nuki horizontal beam & Sacred Shimenawa + Gakuzuka crest
    for (let dx = -3; dx <= 3; dx++) {
      put(dx, 4, 4, 'wool_red');
    }
    for (let dx = -1; dx <= 1; dx++) {
      put(dx, 3, 4, dx === 0 ? 'wool_white' : 'hay_block'); // Shimenawa & central Shide
    }
    put(0, 5, 4, 'gold_block'); // Gakuzuka golden plaque
    // Upper Shimaki vermilion under-lintel & upturned Obsidian Kasagi cap
    for (let dx = -4; dx <= 4; dx++) {
      const isTip = Math.abs(dx) === 4;
      put(dx, 5, 4, dx === 0 ? 'gold_block' : isTip ? 'obsidian' : 'wool_red');
      put(dx, 6, 4, 'obsidian');
      if (isTip) {
        put(dx, 7, 4, 'obsidian');
      }
    }

    // 3. Authentic Tōrō Stone Lanterns along Sandō (dx = ±3, dz = 2)
    for (const sx of [-3, 3]) {
      put(sx, 1, 2, 'cobblestone');
      put(sx, 2, 2, 'andesite');
      put(sx, 3, 2, 'lantern');
      put(sx, 4, 2, 'smooth_stone');
    }

    // 4. Temizuya / Chōzuya Purification Water Pavilion (west courtyard: dx = -6..-4, dz = 1..3)
    for (let dx = -6; dx <= -4; dx++) {
      for (let dz = 1; dz <= 3; dz++) {
        put(dx, 1, dz, dx === -5 && dz === 2 ? 'water' : 'chiseled_stone');
      }
    }
    for (const px of [-6, -4]) {
      for (const pz of [1, 3]) {
        put(px, 2, pz, 'oak_pillar');
      }
    }
    for (let dx = -6; dx <= -4; dx++) {
      for (let dz = 1; dz <= 3; dz++) {
        put(dx, 3, dz, dz === 2 ? 'obsidian' : 'dark_oak_planks');
      }
    }

    // 5. Ema Prayer Plaque Rack (east courtyard: dx = 5, dz = 2..3)
    put(5, 1, 1, 'oak_pillar');
    put(5, 2, 1, 'oak_pillar');
    put(5, 1, 3, 'oak_pillar');
    put(5, 2, 3, 'oak_pillar');
    put(5, 1, 2, 'planks');
    put(5, 2, 2, 'birch_planks');
    put(5, 3, 2, 'dark_oak_planks');
    put(5, 3, 1, 'dark_oak_planks');
    put(5, 3, 3, 'dark_oak_planks');

    // 6. Raised Engawa Cedar Veranda & Worship Hall (Haiden / Honden: dx = -4..4, dz = -6..0)
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -6; dz <= 0; dz++) {
        const isFrontStep = dz === 0 && Math.abs(dx) <= 1;
        const isEdge = Math.abs(dx) === 4 || dz === -6 || dz === 0;
        put(dx, 1, dz, isFrontStep ? 'smooth_stone' : isEdge ? 'stone_bricks' : 'spruce_planks');
      }
    }
    // Vermilion Veranda Balustrades along sides (dx = ±4, dz = -5..-1)
    for (let dz = -5; dz <= -1; dz++) {
      put(-4, 2, dz, dz % 2 === 0 ? 'dark_oak_wood' : 'wool_red');
      put(4, 2, dz, dz % 2 === 0 ? 'dark_oak_wood' : 'wool_red');
    }

    // Haiden White Shikkui Plaster Walls, Cedar Pillars & Vermilion Beams (dy = 2..4)
    for (let dy = 2; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -5; dz <= -2; dz++) {
          const isWall = Math.abs(dx) === 3 || dz === -5 || dz === -2;
          if (!isWall) continue;
          if (dz === -2 && Math.abs(dx) <= 1 && dy <= 3) continue; // Open worship doorway
          const isCorner = Math.abs(dx) === 3 && (dz === -5 || dz === -2);
          const isSideLattice = dy === 3 && !isCorner && Math.abs(dx) === 3 && (dz === -4 || dz === -3);
          put(
            dx,
            dy,
            dz,
            isCorner
              ? 'dark_oak_wood'
              : isSideLattice
              ? 'birch_planks'
              : dy === 4
              ? 'wool_red'
              : 'wool_white'
          );
        }
      }
    }

    // Real-World Worship Threshold: Saisen-bako Offering Box, Suzu Bell & Shimenawa Rope
    put(0, 2, -1, 'dark_oak_planks'); // Saisen-bako slatted offering box
    put(0, 3, -1, 'wool_white');      // Suzu-o braided bell rope
    put(0, 4, -1, 'gold_block');      // Golden Suzu bell
    put(-2, 3, -1, 'lantern');        // Warm sanctuary paper lanterns
    put(2, 3, -1, 'lantern');
    for (let dx = -2; dx <= 2; dx++) {
      put(dx, 4, -2, 'hay_block');    // Shimenawa sacred braided straw rope
    }
    put(-2, 3, -2, 'wool_white');     // Hanging white Shide zigzag paper
    put(2, 3, -2, 'wool_white');

    // 7. Authentic Nagare-zukuri Sloped Gabled Roof (Hinoki/Slate with Katsuogi & Crossed Chigi)
    // Slopes smoothly from front Kōhai portico (dz=0, dy=5) up to east-west ridge (dz=-3, dy=8), down to back (dz=-6, dy=5)
    for (let dx = -5; dx <= 5; dx++) {
      const isGableEnd = Math.abs(dx) === 5;
      // Front Kōhai overhang & back eave (dy = 5)
      put(dx, 5, 0, 'obsidian');
      put(dx, 5, -6, 'obsidian');
      // Mid-lower slope (dy = 6)
      put(dx, 6, -1, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      put(dx, 6, -5, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      // Upper slope (dy = 7)
      put(dx, 7, -2, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      put(dx, 7, -4, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      // Fill gable pediment triangles under roof ends (dx = ±3..4)
      if (Math.abs(dx) === 3) {
        put(dx, 5, -2, 'wool_white');
        put(dx, 5, -3, 'wool_white');
        put(dx, 5, -4, 'wool_white');
        put(dx, 6, -3, 'wool_white');
        put(dx, 7, -3, 'dark_oak_wood');
      }
      // Main horizontal ridge beam Mune (dz = -3, dy = 8)
      put(dx, 8, -3, 'obsidian');
    }

    // Golden Katsuogi horizontal billets along the roof ridge (dy = 9, dz = -3)
    for (const kx of [-2, 0, 2]) {
      put(kx, 9, -3, 'gold_block');
    }
    // Crossed Chigi forked gable finial horns rising at left & right ridge ends (dx = ±4)
    for (const cxSign of [-1, 1]) {
      const cxBase = cxSign * 4;
      put(cxBase, 9, -4, 'gold_block');
      put(cxBase, 9, -2, 'gold_block');
      put(cxBase, 10, -4, 'birch_planks');
      put(cxBase, 10, -2, 'birch_planks');
    }

    // 8. Sacred Inner Sanctuary Altar & Hidden Offering Chests ('ruin' loot tier preserved)
    put(0, 1, -3, 'glowstone');
    put(0, 2, -4, 'gold_block');
    put(0, 3, -4, 'diamond_block'); // Sacred Yata-mirror Shintai symbol
    put(-2, 2, -4, 'oak_pillar');
    put(2, 2, -4, 'oak_pillar');

    const chestX = centerX - 1;
    const chestY = baseY + 2;
    const chestZ = centerZ - 4;
    const chestKey = this.getKey(chestX, chestY, chestZ);
    this.blocks.set(chestKey, 'chest');
    bSet.add(chestKey);
    this.treasureChestLoot.set(
      chestKey,
      this.createDeterministicChestLoot(chestX, chestY, chestZ, seed + cx * 41 + cz * 19, 'ruin')
    );

    const chest2X = centerX + 1;
    const chest2Key = this.getKey(chest2X, chestY, chestZ);
    this.blocks.set(chest2Key, 'chest');
    bSet.add(chest2Key);
    this.treasureChestLoot.set(
      chest2Key,
      this.createDeterministicChestLoot(chest2X, chestY, chestZ, seed + cx * 73 + cz * 31, 'ruin')
    );

    // 9. Sacred Shinboku Tree with Shimenawa Collar (dx = 5, dz = -4) & Moss/Flower Accents
    this.spawnCustomTree(centerX + 5, baseY + 1, centerZ - 4, 'wood', 'sakura_blossom_block', 4, bSet);
    put(5, 2, -4, 'hay_block'); // Sacred tree Shimenawa wrap
    put(-5, 1, -3, 'moss_block');
    put(-5, 2, -3, 'poppy');
    put(5, 1, -1, 'moss_block');
    put(5, 2, -1, 'dandelion');

    const sx = centerX + 0.5;
    const sz = centerZ + 0.5;
    if (!this.shrineLocations.some((s) => Math.abs(s.x - sx) < 1 && Math.abs(s.z - sz) < 1)) {
      this.shrineLocations.push({ x: sx, y: baseY, z: sz });
    }

    return true;
  }

  private spawnBiomeRuin(
    chunkStartX: number,
    chunkStartZ: number,
    bSet: Set<string>,
    seed: number,
    cx: number,
    cz: number
  ): boolean {
    const centerX = chunkStartX + 8;
    const centerZ = chunkStartZ + 8;
    const surfaceY = this.getSurfaceY(centerX, centerZ);
    if (surfaceY <= this.seaLevel || surfaceY > 25) return false;

    const biome = this.getBiome(centerX, centerZ);
    const shrineClassifierRoll = this.hash2d(cx, cz, seed + 518);

    // Shrines are classified as a Ruin category ("神社分類遺跡")
    const isShrineEligibleBiome =
      biome === 'plains' || biome === 'forest' || biome === 'mountains' || biome === 'snow';
    if (isShrineEligibleBiome && shrineClassifierRoll < 0.48) {
      return this.spawnAncientShrineRuin(centerX, centerZ, surfaceY, bSet, seed, cx, cz);
    }

    const baseY = surfaceY;
    const isDesert = biome === 'desert';
    const isSnowOrMountain = biome === 'snow' || biome === 'mountains';

    const floorMat: BlockType = isDesert
      ? 'sandstone'
      : isSnowOrMountain
      ? 'stone_bricks'
      : 'mossy_stone_bricks';
    const wallMat: BlockType = isDesert
      ? 'terracotta'
      : isSnowOrMountain
      ? 'cracked_stone_bricks'
      : 'stone_bricks';
    const trimMat: BlockType = isDesert
      ? 'chiseled_stone'
      : isSnowOrMountain
      ? 'packed_ice'
      : 'mossy_stone_bricks';
    const lightMat: BlockType = isSnowOrMountain ? 'lantern' : 'torch';

    // 7x7 classic biome ruin footprint strictly inside [chunkStartX+5..chunkStartX+11] x [chunkStartZ+5..chunkStartZ+11]
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const wx = centerX + dx;
        const wz = centerZ + dz;
        for (let fy = Math.max(1, baseY - 2); fy <= baseY; fy++) {
          const fk = this.getKey(wx, fy, wz);
          this.blocks.set(fk, fy === baseY ? floorMat : 'cobblestone');
          bSet.add(fk);
        }
        for (let cy = baseY + 1; cy <= baseY + 5; cy++) {
          const ak = this.getKey(wx, cy, wz);
          this.blocks.delete(ak);
          bSet.delete(ak);
        }
      }
    }

    // Perimeter weathered walls & corner pillars
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const isEdge = Math.abs(dx) === 3 || Math.abs(dz) === 3;
        if (!isEdge) continue;
        if (dz === 3 && Math.abs(dx) <= 1) continue;

        const wx = centerX + dx;
        const wz = centerZ + dz;
        const isCorner = Math.abs(dx) === 3 && Math.abs(dz) === 3;
        const colH = isCorner
          ? 4
          : this.hash2d(wx, wz, seed + 555) > 0.35
          ? 2
          : 1;

        for (let h = 1; h <= colH; h++) {
          const wk = this.getKey(wx, baseY + h, wz);
          this.blocks.set(wk, isCorner ? trimMat : wallMat);
          bSet.add(wk);
        }
        if (isCorner) {
          const lk = this.getKey(wx, baseY + colH + 1, wz);
          this.blocks.set(lk, lightMat);
          bSet.add(lk);
        }
      }
    }

    const altarK = this.getKey(centerX, baseY + 1, centerZ);
    this.blocks.set(altarK, isDesert ? 'gold_block' : 'chiseled_stone');
    bSet.add(altarK);

    const chestX = centerX;
    const chestY = baseY + 1;
    const chestZ = centerZ - 1;
    const chestKey = this.getKey(chestX, chestY, chestZ);
    this.blocks.set(chestKey, 'chest');
    bSet.add(chestKey);
    this.treasureChestLoot.set(
      chestKey,
      this.createDeterministicChestLoot(chestX, chestY, chestZ, seed + cx * 37 + cz * 17, 'ruin')
    );

    if (this.hash2d(cx, cz, seed + 666) > 0.45) {
      const c2x = centerX + 2;
      const c2y = baseY + 1;
      const c2z = centerZ - 2;
      const c2Key = this.getKey(c2x, c2y, c2z);
      this.blocks.set(c2Key, 'chest');
      bSet.add(c2Key);
      this.treasureChestLoot.set(
        c2Key,
        this.createDeterministicChestLoot(c2x, c2y, c2z, seed + cx * 71 + cz * 29, 'ruin')
      );
    }

    return true;
  }

  private getPortalSanctumClusterInfo(
    cx: number,
    cz: number,
    seed: number
  ): { anchorCx: number; anchorCz: number; qx: 0 | 1; qz: 0 | 1 } | null {
    const pc = this.computeHeavenPortalChunk(seed);
    if ((cx === pc.cx || cx === pc.cx + 1) && (cz === pc.cz || cz === pc.cz + 1)) {
      return {
        anchorCx: pc.cx,
        anchorCz: pc.cz,
        qx: (cx - pc.cx) as 0 | 1,
        qz: (cz - pc.cz) as 0 | 1
      };
    }
    return null;
  }

  private spawnGrandUndergroundTempleQuadrant(
    chunkStartX: number,
    chunkStartZ: number,
    bSet: Set<string>,
    seed: number,
    worldType: WorldType,
    info: { anchorCx: number; anchorCz: number; qx: 0 | 1; qz: 0 | 1 }
  ) {
    // 2x2 Chunk (32x32) Grand Subterranean Temple centered at (centerX, centerZ)
    const centerX = info.anchorCx * this.chunkSize + 16;
    const centerZ = info.anchorCz * this.chunkSize + 16;
    const portalY = 3;

    this.heavenPortalLocation = { x: centerX, y: portalY, z: centerZ };

    const put = (wx: number, y: number, wz: number, block: BlockType) => {
      const k = this.getKey(wx, y, wz);
      this.blocks.set(k, block);
      bSet.add(k);
    };
    const clear = (wx: number, y: number, wz: number) => {
      const k = this.getKey(wx, y, wz);
      this.blocks.delete(k);
      bSet.delete(k);
    };

    const frameCoords: [number, number][] = [
      [-1, -2], [0, -2], [1, -2],
      [2, -1], [2, 0], [2, 1],
      [1, 2], [0, 2], [-1, 2],
      [-2, 1], [-2, 0], [-2, -1]
    ];

    // Pillar grid positions across the 27x27 underground temple hall
    const pillarCoords: [number, number][] = [
      [-9, -9], [-4, -9], [4, -9], [9, -9],
      [-9, -4], [-4, -4], [4, -4], [9, -4],
      [-9, 4],  [-4, 4],  [4, 4],  [9, 4],
      [-9, 9],  [-4, 9],  [4, 9],  [9, 9]
    ];

    for (let wx = chunkStartX; wx < chunkStartX + this.chunkSize; wx++) {
      for (let wz = chunkStartZ; wz < chunkStartZ + this.chunkSize; wz++) {
        const dx = wx - centerX;
        const dz = wz - centerZ;
        const absDx = Math.abs(dx);
        const absDz = Math.abs(dz);
        const boxDist = Math.max(absDx, absDz);

        const rawSurf = this.getProceduralSurfaceY(wx, wz, seed, worldType);
        const biome = this.getBiome(wx, wz);

        // Smooth natural hillside overburden sealing the subterranean temple underground
        // Guarantees >= 2 blocks of natural earth/stone roof above the Y=10/11 temple vault while blending smoothly at chunk edges
        const hillTarget = boxDist <= 12 ? 13 : Math.max(rawSurf, Math.round(13 - (boxDist - 12) * 1.9));
        const surfaceY = Math.min(worldType === 'fusion' ? 20 : 22, Math.max(rawSurf, hillTarget));

        const topBlock: BlockType =
          biome === 'desert'
            ? 'sand'
            : biome === 'snow'
            ? 'snow_block'
            : biome === 'swamp'
            ? 'mud'
            : 'grass';

        // 1. Rebuild natural overburden surface & fill earth/stone sealing above temple vault
        const ceilingHeight = absDx <= 6 && absDz <= 6 ? 11 : 10;
        const startFillY = boxDist <= 13 ? ceilingHeight + 1 : 1;

        for (let y = startFillY; y <= surfaceY; y++) {
          if (y === surfaceY) {
            put(wx, y, wz, topBlock);
          } else if (y >= surfaceY - 2) {
            put(wx, y, wz, biome === 'desert' ? 'sandstone' : 'dirt');
          } else {
            put(wx, y, wz, y <= 2 ? 'deepslate' : 'stone');
          }
        }
        // Clear any surface flora directly over the temple hill except natural grass/sand unless staircase
        const maxSkyClear = worldType === 'fusion' ? 21 : this.worldHeight - 1;
        for (let y = surfaceY + 1; y <= maxSkyClear; y++) {
          clear(wx, y, wz);
        }

        // Subtle ancient moss stones peeking on the hill crown above the temple
        if (boxDist === 0 || (absDx === 2 && absDz === 2)) {
          put(wx, surfaceY + 1, wz, 'chiseled_stone');
          put(wx, surfaceY + 2, wz, 'lantern');
        }

        // Outside the 27x27 temple bounds (|dx|>13 or |dz|>13), handle the South Entrance Stairway (dz=14..15, |dx|<=2)
        if (boxDist > 13) {
          if (dz >= 14 && dz <= 15 && absDx <= 2) {
            // Ruined surface entrance gate arch & descending subterranean staircase
            const stairStepY = dz === 15 ? 6 : 5;
            for (let y = 1; y <= surfaceY + 4; y++) {
              if (absDx === 2) {
                // Stone brick stair tunnel side walls & entrance pillars
                if (y <= Math.max(stairStepY + 3, surfaceY + 2)) {
                  put(wx, y, wz, y === surfaceY + 2 ? 'chiseled_stone' : 'stone_bricks');
                }
              } else {
                // Stair treads & vaulted headroom
                if (y < stairStepY) {
                  put(wx, y, wz, 'stone_bricks');
                } else if (y === stairStepY) {
                  put(wx, y, wz, dx === 0 ? 'quartz_block' : 'stone_bricks');
                } else if (y <= stairStepY + 3) {
                  clear(wx, y, wz);
                } else if (dz === 14 && y === stairStepY + 4) {
                  put(wx, y, wz, 'stone_bricks');
                }
              }
            }
            if (dz === 15 && absDx === 2) {
              put(wx, surfaceY + 3, wz, 'lantern');
            }
            if (dz === 15 && absDx <= 1) {
              // Entrance lintel beam at top of gate
              put(wx, 10, wz, dx === 0 ? 'sea_lantern' : 'mossy_stone_bricks');
            }
          }
          continue;
        }

        // 2. Inside the 27x27 Underground Grand Temple (|dx|<=13 && |dz|<=13)
        // Clear cavernous interior from Y=2 up to ceilingHeight - 1
        for (let y = 2; y < ceilingHeight; y++) {
          clear(wx, y, wz);
        }

        // Vaulted Temple Ceiling Slab (Y = ceilingHeight)
        const isVaultRib = absDx === 6 || absDz === 6 || absDx === 0 || absDz === 0;
        const isDomeGlowRing = absDx <= 4 && absDz <= 4 && (absDx === 4 || absDz === 4);
        let ceilingMat: BlockType = isVaultRib
          ? 'quartz_block'
          : (absDx + absDz) % 2 === 0
          ? 'stone_bricks'
          : 'deepslate';
        if (dx === 0 && dz === 0) {
          ceilingMat = 'beacon';
        } else if (isDomeGlowRing && (absDx === 0 || absDz === 0 || (absDx === 4 && absDz === 4))) {
          ceilingMat = 'sea_lantern';
        } else if (absDx <= 3 && absDz <= 3) {
          ceilingMat = (absDx + absDz) % 2 === 0 ? 'lapis_block' : 'quartz_block';
        }
        put(wx, ceilingHeight, wz, ceilingMat);

        // Hanging Temple Chandelier & Sub-Ribs at Y = ceilingHeight - 1
        if ((absDx === 6 && absDz === 6) || (absDx === 6 && dz === 0) || (dx === 0 && absDz === 6)) {
          put(wx, ceilingHeight - 1, wz, 'sea_lantern');
        } else if (dx === 0 && dz === 0) {
          put(wx, ceilingHeight - 1, wz, 'iron_bars');
          put(wx, ceilingHeight - 2, wz, 'glowstone');
        }

        // Outer Subterranean Perimeter Fortress Walls (|dx|===13 || |dz|===13)
        const isOuterWall = absDx === 13 || absDz === 13;
        const isSouthEntryGap = dz === 13 && absDx <= 1;
        if (isOuterWall && !isSouthEntryGap) {
          for (let y = 1; y < ceilingHeight; y++) {
            const isTrim = y === 1 || y === ceilingHeight - 1 || (absDx === 13 && absDz === 13);
            const wallHash = this.hash2d(wx, wz + y, seed + 313);
            let mat: BlockType = isTrim
              ? 'deepslate'
              : wallHash > 0.72
              ? 'mossy_stone_bricks'
              : wallHash < 0.2
              ? 'cracked_stone_bricks'
              : 'stone_bricks';
            if (y === 4 && (absDx === 0 || absDz === 0 || absDx === 6 || absDz === 6)) {
              mat = 'lantern';
            }
            put(wx, y, wz, mat);
          }
          continue;
        }
        if (isSouthEntryGap) {
          // Connect South entrance doorway cleanly (step Y=4, clear Y=5..8, lintel Y=9)
          for (let y = 1; y <= 4; y++) {
            put(wx, y, wz, y === 4 && dx === 0 ? 'quartz_block' : 'stone_bricks');
          }
          put(wx, ceilingHeight - 1, wz, 'mossy_stone_bricks');
          continue;
        }

        // 3. Grand Temple Floor (Y = 1) + Interior Stair Landing (dz=11..12, |dx|<=1)
        const isMainWalkway = absDx <= 2 || absDz <= 2;
        const inPoolZone = absDx >= 5 && absDx <= 8 && absDz >= 5 && absDz <= 8;
        if ((dz === 12 || dz === 11) && absDx <= 1) {
          const innerStepY = dz === 12 ? 3 : 2;
          for (let y = 1; y <= innerStepY; y++) {
            put(wx, y, wz, y === innerStepY && dx === 0 ? 'quartz_block' : 'stone_bricks');
          }
        } else if (inPoolZone && absDx >= 6 && absDx <= 7 && absDz >= 6 && absDz <= 7) {
          // Luminous sunken magma (north) / water (south) ceremonial pools covered by crystal glass
          put(wx, 1, wz, dz < 0 ? 'lava' : 'water');
          put(wx, 2, wz, 'tinted_glass');
        } else if (inPoolZone) {
          put(wx, 1, wz, 'chiseled_stone');
        } else if (isMainWalkway) {
          put(wx, 1, wz, absDx === 0 || absDz === 0 ? 'quartz_block' : 'stone_bricks');
        } else {
          put(wx, 1, wz, (absDx + absDz) % 2 === 0 ? 'stone_bricks' : 'smooth_stone');
        }

        // 4. Monumental Floor-to-Ceiling Colonnade Pillars
        if (pillarCoords.some(([px, pz]) => px === dx && pz === dz)) {
          for (let y = 1; y < ceilingHeight; y++) {
            const pMat: BlockType =
              y === 1 || y === ceilingHeight - 1
                ? 'chiseled_stone'
                : y === 2 || y === ceilingHeight - 2
                ? 'gold_block'
                : 'quartz_block';
            put(wx, y, wz, pMat);
          }
          // Torch/lantern brackets on inner face of pillars
          if (absDx === 4 && absDz === 4) {
            put(wx + (dx > 0 ? -1 : 1), 4, wz, 'lantern');
          }
        }

        // 5. Central Raised Heaven Gate Sanctum Dais (|dx|<=3, |dz|<=3)
        if (absDx <= 3 && absDz <= 3) {
          // Lower step at Y = 2
          put(wx, 2, wz, absDx === 3 && absDz === 3 ? 'gold_block' : 'quartz_block');
          if (absDx === 3 && absDz === 3) {
            // Corner sanctum obelisks with luminous sea lanterns
            put(wx, 3, wz, 'chiseled_stone');
            put(wx, 4, wz, 'sea_lantern');
          }

          // Upper platform at Y = 3 (portal rim)
          if (absDx <= 2 && absDz <= 2) {
            const frameIdx = frameCoords.findIndex(([fx, fz]) => fx === dx && fz === dz);
            if (frameIdx !== -1) {
              const hasEye = frameIdx % 2 === 0 || frameIdx === 3; // 7 pre-filled, 5 empty sockets
              put(wx, portalY, wz, hasEye ? 'heaven_portal_frame_eye' : 'end_portal_frame');
            } else if (absDx <= 1 && absDz <= 1) {
              // 3x3 portal interior recessed to Y=2 obsidian & lapis core
              put(wx, 2, wz, (absDx + absDz) % 2 === 0 ? 'obsidian' : 'lapis_block');
              clear(wx, portalY, wz);
            } else {
              // Dais corner blocks at (±2, ±2)
              put(wx, portalY, wz, 'chiseled_stone');
            }
          }
        }

        // 6. Four Outer Corner Shrine Alcoves & Sanctum Treasure Chests
        if (absDx >= 10 && absDz >= 10) {
          put(wx, 1, wz, 'obsidian');
          if (absDx === 12 && absDz === 12) {
            put(wx, 2, wz, 'emerald_block');
            put(wx, 3, wz, 'sea_lantern');
          } else if (absDx === 11 && absDz === 12) {
            put(wx, 2, wz, 'bookshelf');
          } else if (absDx === 12 && absDz === 11) {
            put(wx, 2, wz, 'gold_block');
          } else if (absDx === 11 && absDz === 11) {
            const chestKey = this.getKey(wx, 2, wz);
            this.blocks.set(chestKey, 'chest');
            bSet.add(chestKey);
            this.treasureChestLoot.set(
              chestKey,
              this.createDeterministicChestLoot(wx, 2, wz, seed + dx * 43 + dz * 71, 'sanctum')
            );
          }
        }

        // Enchanting Altar & Crafting Shrine along North Gallery (dz = -11, dx = -2..2)
        if (dz === -11 && absDx <= 2) {
          if (dx === 0) {
            put(wx, 2, wz, 'enchanting_table');
          } else if (absDx === 1) {
            put(wx, 2, wz, 'bookshelf');
            put(wx, 3, wz, 'bookshelf');
          } else {
            put(wx, 2, wz, 'chiseled_stone');
            put(wx, 3, wz, 'lantern');
          }
        }
      }
    }
  }

  private spawnTree(rootX: number, rootY: number, rootZ: number, bSet: Set<string>) {
    const trunkHeight = 4 + Math.floor(Math.random() * 2);

    // Wood trunk
    for (let dy = 0; dy < trunkHeight; dy++) {
      const k = this.getKey(rootX, rootY + dy, rootZ);
      this.blocks.set(k, 'wood');
      bSet.add(k);
    }

    // Leaves canopy
    const leafBaseY = rootY + trunkHeight - 2;
    for (let ly = 0; ly <= 3; ly++) {
      const radius = ly >= 2 ? 1 : 2;
      for (let lx = -radius; lx <= radius; lx++) {
        for (let lz = -radius; lz <= radius; lz++) {
          if (ly >= 2 && Math.abs(lx) === 1 && Math.abs(lz) === 1) continue;
          const k = this.getKey(rootX + lx, leafBaseY + ly, rootZ + lz);
          if (!this.blocks.has(k)) {
            this.blocks.set(k, 'leaves');
            bSet.add(k);
          }
        }
      }
    }
  }

  private spawnCustomTree(
    rootX: number,
    rootY: number,
    rootZ: number,
    trunkType: BlockType,
    leafType: BlockType,
    baseHeight: number,
    bSet: Set<string>,
    recordModification: boolean = false
  ) {
    const trunkHeight = baseHeight + Math.floor(Math.random() * 2);
    for (let dy = 0; dy < trunkHeight; dy++) {
      const k = this.getKey(rootX, rootY + dy, rootZ);
      this.blocks.set(k, trunkType);
      bSet.add(k);
      if (recordModification) this.playerModifications.set(k, trunkType);
    }

    const leafBaseY = rootY + trunkHeight - 2;
    for (let ly = 0; ly <= 3; ly++) {
      const radius = ly >= 2 ? 1 : 2;
      for (let lx = -radius; lx <= radius; lx++) {
        for (let lz = -radius; lz <= radius; lz++) {
          if (ly >= 2 && Math.abs(lx) === 1 && Math.abs(lz) === 1) continue;
          const k = this.getKey(rootX + lx, leafBaseY + ly, rootZ + lz);
          if (!this.blocks.has(k)) {
            this.blocks.set(k, leafType);
            bSet.add(k);
            if (recordModification) this.playerModifications.set(k, leafType);
          }
        }
      }
    }
  }

  private spawnCactus(rootX: number, rootY: number, rootZ: number, bSet: Set<string>) {
    const height = 2 + Math.floor(Math.random() * 2); // 2 or 3 blocks tall
    for (let dy = 0; dy < height; dy++) {
      const k = this.getKey(rootX, rootY + dy, rootZ);
      this.blocks.set(k, 'cactus');
      bSet.add(k);
    }
  }

  private spawnSpruceTree(
    rootX: number,
    rootY: number,
    rootZ: number,
    bSet: Set<string>,
    recordModification: boolean = false
  ) {
    const trunkHeight = 6 + Math.floor(Math.random() * 2);
    // Straight tall spruce wood trunk
    for (let dy = 0; dy < trunkHeight; dy++) {
      const k = this.getKey(rootX, rootY + dy, rootZ);
      this.blocks.set(k, 'spruce_wood');
      bSet.add(k);
      if (recordModification) this.playerModifications.set(k, 'spruce_wood');
    }

    // Top spike
    const topKey = this.getKey(rootX, rootY + trunkHeight, rootZ);
    this.blocks.set(topKey, 'spruce_leaves');
    bSet.add(topKey);
    if (recordModification) this.playerModifications.set(topKey, 'spruce_leaves');

    if (!recordModification) {
      const snowTopKey = this.getKey(rootX, rootY + trunkHeight + 1, rootZ);
      this.blocks.set(snowTopKey, 'snow_block');
      bSet.add(snowTopKey);
    }

    // Tiered conical branches
    const tiers = [
      { yOffset: trunkHeight - 1, radius: 1 },
      { yOffset: trunkHeight - 2, radius: 2 },
      { yOffset: trunkHeight - 3, radius: 1 },
      { yOffset: trunkHeight - 4, radius: 2 },
      { yOffset: trunkHeight - 5, radius: 1 }
    ];

    for (const tier of tiers) {
      const ly = rootY + tier.yOffset;
      const r = tier.radius;
      for (let lx = -r; lx <= r; lx++) {
        for (let lz = -r; lz <= r; lz++) {
          if (r === 2 && Math.abs(lx) === 2 && Math.abs(lz) === 2) continue;
          const k = this.getKey(rootX + lx, ly, rootZ + lz);
          if (!this.blocks.has(k)) {
            this.blocks.set(k, 'spruce_leaves');
            bSet.add(k);
            if (recordModification) this.playerModifications.set(k, 'spruce_leaves');
          }
        }
      }
    }
  }

  private spawnSwampTree(rootX: number, rootY: number, rootZ: number, bSet: Set<string>) {
    const trunkHeight = 4 + Math.floor(Math.random() * 2);
    // Gnarled wood trunk
    for (let dy = 0; dy < trunkHeight; dy++) {
      const k = this.getKey(rootX, rootY + dy, rootZ);
      this.blocks.set(k, 'wood');
      bSet.add(k);
    }

    // Broad drooping swamp canopy
    const leafBaseY = rootY + trunkHeight - 1;
    for (let ly = -1; ly <= 2; ly++) {
      const radius = ly === 2 ? 1 : 3;
      for (let lx = -radius; lx <= radius; lx++) {
        for (let lz = -radius; lz <= radius; lz++) {
          if (radius === 3 && (Math.abs(lx) + Math.abs(lz) > 4)) continue;
          const k = this.getKey(rootX + lx, leafBaseY + ly, rootZ + lz);
          if (!this.blocks.has(k)) {
            this.blocks.set(k, 'leaves');
            bSet.add(k);
          }
        }
      }
    }

    // Drooping hanging leaf vines around perimeter
    const vineOffsets = [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -1], [2, 1]];
    for (const [vx, vz] of vineOffsets) {
      const vk = this.getKey(rootX + vx, leafBaseY - 2, rootZ + vz);
      if (!this.blocks.has(vk)) {
        this.blocks.set(vk, 'leaves');
        bSet.add(vk);
      }
    }
  }

  private invalidateChunkCache(cx: number, cz: number, includeNeighbors: boolean = false) {
    this.chunkExposedCache.delete(`${cx},${cz}`);
    this.chunkLightCache.delete(`${cx},${cz}`);
    if (includeNeighbors) {
      this.chunkExposedCache.delete(`${cx + 1},${cz}`);
      this.chunkLightCache.delete(`${cx + 1},${cz}`);
      this.chunkExposedCache.delete(`${cx - 1},${cz}`);
      this.chunkLightCache.delete(`${cx - 1},${cz}`);
      this.chunkExposedCache.delete(`${cx},${cz + 1}`);
      this.chunkLightCache.delete(`${cx},${cz + 1}`);
      this.chunkExposedCache.delete(`${cx},${cz - 1}`);
      this.chunkLightCache.delete(`${cx},${cz - 1}`);
    }
  }

  private invalidateChunkCacheForBlock(x: number, z: number) {
    const fx = Math.floor(x);
    const fz = Math.floor(z);
    const cx = Math.floor(fx / this.chunkSize);
    const cz = Math.floor(fz / this.chunkSize);
    this.chunkExposedCache.delete(`${cx},${cz}`);
    this.chunkLightCache.delete(`${cx},${cz}`);
    const lx = ((fx % this.chunkSize) + this.chunkSize) % this.chunkSize;
    const lz = ((fz % this.chunkSize) + this.chunkSize) % this.chunkSize;
    if (lx === 0) {
      this.chunkExposedCache.delete(`${cx - 1},${cz}`);
      this.chunkLightCache.delete(`${cx - 1},${cz}`);
    } else if (lx === this.chunkSize - 1) {
      this.chunkExposedCache.delete(`${cx + 1},${cz}`);
      this.chunkLightCache.delete(`${cx + 1},${cz}`);
    }
    if (lz === 0) {
      this.chunkExposedCache.delete(`${cx},${cz - 1}`);
      this.chunkLightCache.delete(`${cx},${cz - 1}`);
    } else if (lz === this.chunkSize - 1) {
      this.chunkExposedCache.delete(`${cx},${cz + 1}`);
      this.chunkLightCache.delete(`${cx},${cz + 1}`);
    }
  }

  private getOrBuildChunkCache(cx: number, cz: number): CachedExposedBlock[] {
    const chunkKey = `${cx},${cz}`;
    const existing = this.chunkExposedCache.get(chunkKey);
    if (existing) return existing;

    const cached: CachedExposedBlock[] = [];
    const chunkLights: LightSourceEntry[] = [];
    const bSet = this.chunkBlocks.get(chunkKey);

    if (bSet) {
      bSet.forEach((key) => {
        const type = this.blocks.get(key);
        if (!type || type === 'air' || type === 'chalkboard_black' || type === 'whiteboard_white') return;
        if (!this.knownBlockTypes.has(type) && !textureManager.getMaterial(type)) return;

        const c1 = key.indexOf(',');
        const c2 = key.indexOf(',', c1 + 1);
        const x = Number(key.slice(0, c1));
        const y = Number(key.slice(c1 + 1, c2));
        const z = Number(key.slice(c2 + 1));
        if (!this.isExposed(x, y, z, type)) return;

        const isSelfLight = Boolean(LIGHT_BLOCK_SPECS[type]);
        const lightSpec = LIGHT_BLOCK_SPECS[type];
        if (lightSpec) {
          chunkLights.push({
            x,
            y,
            z,
            color: lightSpec.color,
            intensity: lightSpec.intensity,
            tint: lightSpec.tint
          });
        }

        let bedYaw = 0;
        if (
          type === 'bed_red' ||
          type === 'bed_blue' ||
          type === 'bed_white' ||
          type === 'bed_red_foot' ||
          type === 'bed_blue_foot' ||
          type === 'bed_white_foot'
        ) {
          const isFoot = type.endsWith('_foot');
          const baseBed = isFoot ? (type.slice(0, -5) as BlockType) : type;
          const partner = isFoot ? baseBed : (`${type}_foot` as BlockType);
          if (!isFoot) {
            if (this.getBlockDirect(x, y, z + 1) === partner) bedYaw = 0;
            else if (this.getBlockDirect(x, y, z - 1) === partner) bedYaw = Math.PI;
            else if (this.getBlockDirect(x + 1, y, z) === partner) bedYaw = Math.PI / 2;
            else if (this.getBlockDirect(x - 1, y, z) === partner) bedYaw = -Math.PI / 2;
          } else {
            if (this.getBlockDirect(x, y, z - 1) === partner) bedYaw = 0;
            else if (this.getBlockDirect(x, y, z + 1) === partner) bedYaw = Math.PI;
            else if (this.getBlockDirect(x - 1, y, z) === partner) bedYaw = Math.PI / 2;
            else if (this.getBlockDirect(x + 1, y, z) === partner) bedYaw = -Math.PI / 2;
          }
        }

        let doorYaw = 0;
        let doorOffsetX = 0.5;
        let doorOffsetZ = 0.5;
        if (this.isDoorBlockType(type)) {
          const doorT = this.resolveDoorTransform(x, y, z, type);
          doorYaw = doorT.doorYaw;
          doorOffsetX = doorT.doorOffsetX;
          doorOffsetZ = doorT.doorOffsetZ;
        }

        let aoShade = 1.0;
        if (!isSelfLight && type !== 'water' && type !== 'glass' && type !== 'tinted_glass') {
          const hasRoof1 = this.getBlockDirect(x, y + 1, z) !== 'air';
          const hasRoof2 = !hasRoof1 && this.getBlockDirect(x, y + 2, z) !== 'air';
          let overhangSides = 0;
          if (this.getBlockDirect(x + 1, y + 1, z) !== 'air') overhangSides++;
          if (this.getBlockDirect(x - 1, y + 1, z) !== 'air') overhangSides++;
          if (this.getBlockDirect(x, y + 1, z + 1) !== 'air') overhangSides++;
          if (this.getBlockDirect(x, y + 1, z - 1) !== 'air') overhangSides++;

          if (hasRoof1) {
            aoShade -= 0.14;
          } else if (hasRoof2) {
            aoShade -= 0.08;
          }
          if (overhangSides > 0) {
            aoShade -= overhangSides * 0.032;
          }
          const heightBoost = Math.min(0.04, Math.max(-0.04, (y - 9) * 0.004));
          aoShade = Math.max(0.74, Math.min(1.0, aoShade + heightBoost));
        }

        cached.push({
          type,
          x,
          y,
          z,
          aoShade,
          bedYaw,
          doorYaw,
          doorOffsetX,
          doorOffsetZ,
          isSelfLight
        });
      });
    }

    this.chunkExposedCache.set(chunkKey, cached);
    this.chunkLightCache.set(chunkKey, chunkLights);
    return cached;
  }

  // Immediate visible horizon chunk generation (3x3 immediate ring always synchronous; outer rings respect per-frame budget)
  public updateActiveChunks(centerCx: number, centerCz: number, maxNewChunks: number = 999): boolean {
    if (this.isMenuPanorama) return false;
    let newlyGenerated = false;
    let generatedCount = 0;
    const r = this.renderRadius;

    outer: for (let ring = 0; ring <= r; ring++) {
      for (let cx = centerCx - ring; cx <= centerCx + ring; cx++) {
        for (let cz = centerCz - ring; cz <= centerCz + ring; cz++) {
          if (ring > 0 && Math.max(Math.abs(cx - centerCx), Math.abs(cz - centerCz)) !== ring) continue;
          const key = `${cx},${cz}`;
          if (!this.generatedChunks.has(key)) {
            this.generateChunk(cx, cz);
            newlyGenerated = true;
            generatedCount++;
            if (ring >= 2 && generatedCount >= maxNewChunks) {
              break outer;
            }
          }
        }
      }
    }

    if (centerCx !== this.centerChunkX || centerCz !== this.centerChunkZ || newlyGenerated) {
      this.centerChunkX = centerCx;
      this.centerChunkZ = centerCz;
      this.dirty = true;
      return true;
    }
    return false;
  }

  // Invisible lookahead pre-generation of outer rings (r+1, r+2) so crossing chunk borders never stutters or pops in
  private pregenerateLookaheadChunks(centerCx: number, centerCz: number, lookYaw?: number, budget: number = 2) {
    if (this.isMenuPanorama || budget <= 0) return;
    const r = this.renderRadius;
    const fwdX = typeof lookYaw === 'number' ? -Math.sin(lookYaw) : 0;
    const fwdZ = typeof lookYaw === 'number' ? -Math.cos(lookYaw) : 0;
    const hasLook = typeof lookYaw === 'number';

    let bestScore = Infinity;
    let bestCx = 0;
    let bestCz = 0;
    let found = false;

    for (let generated = 0; generated < budget; generated++) {
      bestScore = Infinity;
      found = false;

      for (let ring = r + 1; ring <= r + 2; ring++) {
        for (let dx = -ring; dx <= ring; dx++) {
          for (let dz = -ring; dz <= ring; dz++) {
            if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
            const cx = centerCx + dx;
            const cz = centerCz + dz;
            const key = `${cx},${cz}`;
            if (this.generatedChunks.has(key)) continue;

            const distSq = dx * dx + dz * dz;
            let dirPenalty = 0;
            if (hasLook && distSq > 0) {
              const invLen = 1 / Math.sqrt(distSq);
              const dot = (dx * fwdX + dz * fwdZ) * invLen;
              dirPenalty = (1 - dot) * 4.5;
            }
            const score = (ring - r) * 100 + distSq * 0.1 + dirPenalty;
            if (score < bestScore) {
              bestScore = score;
              bestCx = cx;
              bestCz = cz;
              found = true;
            }
          }
        }
        if (found) break;
      }

      if (!found) break;
      this.generateChunk(bestCx, bestCz);
      this.getOrBuildChunkCache(bestCx, bestCz);
    }

    // Also keep exposed caches warm for the inner (r+1) ring if already generated
    const warmRing = r + 1;
    for (let dx = -warmRing; dx <= warmRing; dx++) {
      for (let dz = -warmRing; dz <= warmRing; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== warmRing) continue;
        const cx = centerCx + dx;
        const cz = centerCz + dz;
        const key = `${cx},${cz}`;
        if (this.generatedChunks.has(key) && !this.chunkExposedCache.has(key)) {
          this.getOrBuildChunkCache(cx, cz);
          return;
        }
      }
    }
  }

  public setRenderRadius(radius: number, playerPos?: THREE.Vector3) {
    const nextRadius = Math.max(2, Math.min(6, radius));
    if (nextRadius !== this.renderRadius) {
      this.renderRadius = nextRadius;
      this.dirty = true;
    }
    if (playerPos) {
      this.update(0, playerPos);
    }
  }

  private setPanoramaBlock(x: number, y: number, z: number, type: BlockType) {
    const fx = Math.floor(x);
    const fy = Math.floor(y);
    const fz = Math.floor(z);
    const key = `${fx},${fy},${fz}`;
    if (type === 'air') {
      this.blocks.delete(key);
      return;
    }
    this.blocks.set(key, type);
    const cx = Math.floor(fx / this.chunkSize);
    const cz = Math.floor(fz / this.chunkSize);
    const chunkKey = `${cx},${cz}`;
    let bSet = this.chunkBlocks.get(chunkKey);
    if (!bSet) {
      bSet = new Set();
      this.chunkBlocks.set(chunkKey, bSet);
    }
    bSet.add(key);
  }

  private plantPanoramaTree(x: number, baseY: number, z: number, golden: boolean = false) {
    const trunkH = 4 + (Math.abs(x * 7 + z * 13) % 2);
    for (let dy = 0; dy < trunkH; dy++) {
      this.setPanoramaBlock(x, baseY + dy, z, 'wood');
    }
    const leafType: BlockType = golden ? 'golden_leaves' : 'leaves';
    const topY = baseY + trunkH;
    for (let lx = -2; lx <= 2; lx++) {
      for (let lz = -2; lz <= 2; lz++) {
        for (let ly = -1; ly <= 1; ly++) {
          if (Math.abs(lx) === 2 && Math.abs(lz) === 2 && ly >= 0) continue;
          if (ly === 1 && (Math.abs(lx) > 1 || Math.abs(lz) > 1)) continue;
          if (lx === 0 && lz === 0 && ly < 0) continue;
          this.setPanoramaBlock(x + lx, topY + ly, z + lz, leafType);
        }
      }
    }
  }

  private plantPanoramaSakuraTree(x: number, baseY: number, z: number) {
    const trunkH = 4 + (Math.abs(x * 7 + z * 13) % 2);
    for (let dy = 0; dy < trunkH; dy++) {
      this.setPanoramaBlock(x, baseY + dy, z, 'wood');
    }
    const topY = baseY + trunkH;
    for (let lx = -2; lx <= 2; lx++) {
      for (let lz = -2; lz <= 2; lz++) {
        for (let ly = -1; ly <= 1; ly++) {
          if (Math.abs(lx) === 2 && Math.abs(lz) === 2 && ly >= 0) continue;
          if (ly === 1 && (Math.abs(lx) > 1 || Math.abs(lz) > 1)) continue;
          if (lx === 0 && lz === 0 && ly < 0) continue;
          this.setPanoramaBlock(x + lx, topY + ly, z + lz, 'sakura_blossom_block');
        }
      }
    }
  }

  private buildPanoramaTorii(
    cx: number,
    baseY: number,
    cz: number,
    span: number = 3,
    height: number = 6,
    ryobuBraces: boolean = false
  ) {
    for (let dy = 0; dy <= height - 1; dy++) {
      this.setPanoramaBlock(cx - span, baseY + dy, cz, dy <= 1 ? 'deepslate' : 'wool_red');
      this.setPanoramaBlock(cx + span, baseY + dy, cz, dy <= 1 ? 'deepslate' : 'wool_red');
      if (ryobuBraces && dy <= height - 2) {
        this.setPanoramaBlock(cx - span, baseY + dy, cz - 1, dy === 0 ? 'deepslate' : 'wool_red');
        this.setPanoramaBlock(cx - span, baseY + dy, cz + 1, dy === 0 ? 'deepslate' : 'wool_red');
        this.setPanoramaBlock(cx + span, baseY + dy, cz - 1, dy === 0 ? 'deepslate' : 'wool_red');
        this.setPanoramaBlock(cx + span, baseY + dy, cz + 1, dy === 0 ? 'deepslate' : 'wool_red');
      }
    }
    // Lower Nuki tie beam + Shimenawa rope
    for (let dx = -span - 1; dx <= span + 1; dx++) {
      this.setPanoramaBlock(cx + dx, baseY + height - 2, cz, 'wool_red');
    }
    // Upper Shimaki vermilion beam + central Gakuzuka golden plaque
    for (let dx = -span - 2; dx <= span + 2; dx++) {
      const isTip = Math.abs(dx) === span + 2;
      this.setPanoramaBlock(
        cx + dx,
        baseY + height - 1,
        cz,
        dx === 0 ? 'gold_block' : isTip ? 'obsidian' : 'wool_red'
      );
      // Black/obsidian Kasagi curved top lintel
      this.setPanoramaBlock(cx + dx, baseY + height, cz, 'obsidian');
      if (isTip) {
        this.setPanoramaBlock(cx + dx, baseY + height + 1, cz, 'obsidian');
      }
    }
  }

  // Dedicated 360° Main Menu Panorama Showcase — Authentic Real-World Lakeside & Mountain Japanese Shrine Complex
  public generateMenuPanorama() {
    this.isMenuPanorama = true;
    this.currentSeed = 201501;
    this.currentWorldType = 'default';
    this.currentWorldId = '__menu_panorama__';
    this.currentCustomWorldId = null;
    this.blocks.clear();
    this.generatedChunks.clear();
    this.chunkBlocks.clear();
    this.chunkExposedCache.clear();
    this.chunkLightCache.clear();
    this.playerModifications.clear();
    this.trackedPlants.clear();
    this.boardData.clear();
    this.clearBoardMeshes();
    this.villageLocations = [];
    this.shrineLocations = [];
    this.sakuraInitialized = false;
    this.heavenPortalLocation = null;
    this.treasureChestLoot.clear();
    this.centerChunkX = 0;
    this.centerChunkZ = 0;

    const innerRadius = 46;
    const outerHorizonRadius = 62;
    const waterLevel = 6;

    // 1. Sculpt scenic crater lagoon, shrine hill north terrace, sakura hills, waterfall cliffs & snowy peaks
    for (let x = -outerHorizonRadius; x <= outerHorizonRadius; x++) {
      for (let z = -outerHorizonRadius; z <= outerHorizonRadius; z++) {
        const dist = Math.sqrt(x * x + z * z);
        if (dist > outerHorizonRadius) continue;

        if (dist > innerRadius) {
          this.setPanoramaBlock(x, waterLevel - 1, z, 'sand');
          this.setPanoramaBlock(x, waterLevel, z, 'water');
          continue;
        }

        const lagoonDip = Math.max(0, 1 - dist / 19) * 5.2;
        const cliffRing = Math.max(0, (dist - 15) / 26);
        const ridgeWave =
          Math.sin(x * 0.11) * 2.2 +
          Math.cos(z * 0.11) * 2.1 +
          Math.sin((x - z) * 0.08) * 1.6;

        const alpineBoost =
          dist > 22 && (z < -16 || (x < -10 && z > 8))
            ? Math.pow(Math.min(1, (dist - 20) / 24), 1.35) * 15
            : 0;
        const waterfallPlateau =
          x > 13 && z < 4 && z > -18 ? Math.min(12, Math.max(0, (dist - 16) * 0.85)) : 0;

        let h = Math.round(7.4 - lagoonDip + cliffRing * 10 + ridgeWave + alpineBoost + waterfallPlateau);
        h = Math.max(2, Math.min(28, h));

        const minFillY = Math.max(1, h - 4);
        for (let y = minFillY; y <= h; y++) {
          let b: BlockType = 'stone';
          if (y === h) {
            if (h >= 21) b = 'snow_block';
            else if (h >= 16) b = (x + z) % 3 === 0 ? 'andesite' : 'cobblestone';
            else if (h <= waterLevel + 1 && dist < 21) b = 'sand';
            else b = 'grass';
          } else if (y >= h - 2 && h < 19) {
            b = h <= waterLevel + 1 ? 'sand' : 'dirt';
          }
          this.setPanoramaBlock(x, y, z, b);
        }

        if (h < waterLevel) {
          for (let wy = h + 1; wy <= waterLevel; wy++) {
            this.setPanoramaBlock(x, wy, z, 'water');
          }
        }
      }
    }

    // 2. Real-World Itsukushima-Style Floating Sea O-Torii ("海中大鳥居") in South Lagoon (x = 0, z = 14)
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = 13; dz <= 15; dz++) {
        this.setPanoramaBlock(dx, 4, dz, 'stone_bricks');
        this.setPanoramaBlock(dx, 5, dz, 'mossy_stone_bricks');
      }
    }
    this.buildPanoramaTorii(0, 6, 14, 3, 7, true);

    // 3. Real-World Vermilion Taiko-bashi Arched Bridge across the Lagoon (x = -1..1, z = -1..11)
    for (let bz = -1; bz <= 11; bz++) {
      const norm = (bz - 5) / 6;
      const archY = Math.round(7 + (1 - norm * norm) * 2.2);
      for (let bx = -1; bx <= 1; bx++) {
        this.setPanoramaBlock(bx, archY, bz, bx === 0 ? 'spruce_planks' : 'planks');
      }
      this.setPanoramaBlock(-2, archY + 1, bz, 'wool_red');
      this.setPanoramaBlock(2, archY + 1, bz, 'wool_red');
      if ((bz + 1) % 3 === 0) {
        this.setPanoramaBlock(-2, archY + 2, bz, 'gold_block');
        this.setPanoramaBlock(2, archY + 2, bz, 'gold_block');
      }
    }

    // 4. Authentic Real-World Grand Shinto Shrine Complex (Keidai Terrace: x = -10..10, z = -22..-4)
    const shrineY = 11;
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -22; dz <= -4; dz++) {
        for (let fy = 5; fy < shrineY; fy++) {
          this.setPanoramaBlock(dx, fy, dz, fy >= shrineY - 2 ? 'cobblestone' : 'stone');
        }
        const isPath = Math.abs(dx) <= 1;
        this.setPanoramaBlock(
          dx,
          shrineY,
          dz,
          isPath ? 'smooth_stone' : Math.abs(dx) >= 9 ? 'moss_block' : 'gravel'
        );
        for (let cy = shrineY + 1; cy <= shrineY + 16; cy++) {
          this.setPanoramaBlock(dx, cy, dz, 'air');
        }
      }
    }

    // Sweeping Ceremonial Stone Staircase down to Lagoon Shore (z = -4..-1)
    for (let step = 0; step < 4; step++) {
      const sz = -4 + step;
      const sy = shrineY - step;
      for (let sx = -3; sx <= 3; sx++) {
        for (let fy = 6; fy <= sy; fy++) {
          this.setPanoramaBlock(sx, fy, sz, fy === sy ? 'smooth_stone' : 'stone_bricks');
        }
      }
      this.setPanoramaBlock(-3, sy + 1, sz, 'chiseled_stone');
      this.setPanoramaBlock(3, sy + 1, sz, 'chiseled_stone');
      if (step % 2 === 0) {
        this.setPanoramaBlock(-3, sy + 2, sz, 'lantern');
        this.setPanoramaBlock(3, sy + 2, sz, 'lantern');
      }
    }

    // Pair of Komainu Guardian Lion-Dogs at top of Shrine Staircase (z = -5, x = ±3)
    for (const kx of [-3, 3]) {
      this.setPanoramaBlock(kx, shrineY + 1, -5, 'chiseled_stone');
      this.setPanoramaBlock(kx, shrineY + 2, -5, 'andesite');
      this.setPanoramaBlock(kx, shrineY + 3, -5, 'smooth_stone');
    }

    // Courtyard Myōjin Torii Gate (z = -6) & Tōrō Stone Lanterns (z = -8)
    this.buildPanoramaTorii(0, shrineY + 1, -6, 2, 5);
    for (const lx of [-3, 3]) {
      this.setPanoramaBlock(lx, shrineY + 1, -8, 'cobblestone');
      this.setPanoramaBlock(lx, shrineY + 2, -8, 'andesite');
      this.setPanoramaBlock(lx, shrineY + 3, -8, 'lantern');
      this.setPanoramaBlock(lx, shrineY + 4, -8, 'smooth_stone');
    }

    // Temizuya / Chōzuya Water Purification Pavilion (west courtyard: x = -7, z = -8)
    for (let dx = -8; dx <= -6; dx++) {
      for (let dz = -9; dz <= -7; dz++) {
        this.setPanoramaBlock(dx, shrineY + 1, dz, dx === -7 && dz === -8 ? 'water' : 'chiseled_stone');
      }
    }
    for (const px of [-8, -6]) {
      for (const pz of [-9, -7]) {
        this.setPanoramaBlock(px, shrineY + 2, pz, 'oak_pillar');
      }
    }
    for (let dx = -9; dx <= -5; dx++) {
      for (let dz = -10; dz <= -6; dz++) {
        this.setPanoramaBlock(dx, shrineY + 3, dz, dz === -8 ? 'obsidian' : 'dark_oak_planks');
      }
    }

    // Shamusho / Ema Prayer Hall (east courtyard: x = 7, z = -8)
    for (let dx = 6; dx <= 8; dx++) {
      for (let dz = -9; dz <= -7; dz++) {
        this.setPanoramaBlock(dx, shrineY + 1, dz, 'stone_bricks');
      }
    }
    for (const px of [6, 8]) {
      for (const pz of [-9, -7]) {
        this.setPanoramaBlock(px, shrineY + 2, pz, 'dark_oak_wood');
        this.setPanoramaBlock(px, shrineY + 3, pz, 'wool_white');
      }
    }
    this.setPanoramaBlock(7, shrineY + 2, -8, 'birch_planks'); // Hanging Ema prayer board
    this.setPanoramaBlock(7, shrineY + 3, -8, 'lantern');
    for (let dx = 5; dx <= 9; dx++) {
      for (let dz = -10; dz <= -6; dz++) {
        this.setPanoramaBlock(dx, shrineY + 4, dz, dz === -8 ? 'obsidian' : 'dark_oak_planks');
      }
    }

    // Grand Real-World Haiden Worship Hall & Nagare-zukuri Roof (x = -6..6, z = -20..-11)
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -19; dz <= -11; dz++) {
        const isEdge = Math.abs(dx) === 6 || dz === -11 || dz === -19;
        this.setPanoramaBlock(dx, shrineY + 1, dz, isEdge ? 'stone_bricks' : 'spruce_planks');
      }
    }
    // Front wooden stairs up to Engawa (z = -10, x = -1..1)
    for (let dx = -1; dx <= 1; dx++) {
      this.setPanoramaBlock(dx, shrineY + 1, -10, 'smooth_stone');
    }
    // Vermilion Veranda Railings
    for (let dz = -18; dz <= -12; dz++) {
      this.setPanoramaBlock(-6, shrineY + 2, dz, dz % 2 === 0 ? 'dark_oak_wood' : 'wool_red');
      this.setPanoramaBlock(6, shrineY + 2, dz, dz % 2 === 0 ? 'dark_oak_wood' : 'wool_red');
    }

    // White Shikkui Plaster & Vermilion Timber Sanctuary Walls (dy = 2..5)
    for (let dy = 2; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        for (let dz = -18; dz <= -12; dz++) {
          const isWall = Math.abs(dx) === 5 || dz === -18 || dz === -12;
          if (!isWall) continue;
          if (dz === -12 && Math.abs(dx) <= 1 && dy <= 4) continue; // Wide Haiden entrance
          const isPillar = Math.abs(dx) === 5 && (dz === -18 || dz === -12);
          const isSideLattice = dy === 3 && !isPillar && (dx === -5 || dx === 5) && Math.abs(dz + 15) <= 1;
          this.setPanoramaBlock(
            dx,
            shrineY + dy,
            dz,
            isPillar
              ? 'dark_oak_wood'
              : isSideLattice
              ? 'birch_planks'
              : dy === 5
              ? 'wool_red'
              : 'wool_white'
          );
        }
      }
    }

    // Real-World Worship Threshold: Saisen-bako Offering Box, Suzu Bell & Shimenawa + Shide
    for (let dx = -1; dx <= 1; dx++) {
      this.setPanoramaBlock(dx, shrineY + 2, -11, 'dark_oak_planks'); // Wide Saisen-bako offering box
    }
    this.setPanoramaBlock(0, shrineY + 3, -11, 'wool_white');         // Suzu-o rope
    this.setPanoramaBlock(0, shrineY + 4, -11, 'gold_block');         // Golden Suzu bell
    this.setPanoramaBlock(-2, shrineY + 4, -11, 'lantern');
    this.setPanoramaBlock(2, shrineY + 4, -11, 'lantern');
    for (let dx = -3; dx <= 3; dx++) {
      this.setPanoramaBlock(dx, shrineY + 5, -12, 'hay_block');       // Shimenawa sacred rope
    }
    for (const sx of [-2, 0, 2]) {
      this.setPanoramaBlock(sx, shrineY + 4, -12, 'wool_white');      // Hanging white Shide
    }

    // Sanctum interior mirror altar
    this.setPanoramaBlock(0, shrineY + 2, -15, 'glowstone');
    this.setPanoramaBlock(0, shrineY + 3, -15, 'gold_block');
    this.setPanoramaBlock(0, shrineY + 4, -15, 'diamond_block');

    // Authentic Sloped Nagare-zukuri / Irimoya Roof (NO Pagoda Spire or Beacon)
    // Slopes smoothly from front Kōhai canopy (z = -10, y = shrineY + 6) up to ridge (z = -15, y = shrineY + 10)
    for (let dx = -7; dx <= 7; dx++) {
      const isGableEnd = Math.abs(dx) === 7;
      // Outer eaves (z = -10 front Kōhai portico, z = -20 rear eave)
      this.setPanoramaBlock(dx, shrineY + 6, -10, 'obsidian');
      this.setPanoramaBlock(dx, shrineY + 6, -20, 'obsidian');
      // Slope tier 2
      this.setPanoramaBlock(dx, shrineY + 7, -11, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      this.setPanoramaBlock(dx, shrineY + 7, -19, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      // Slope tier 3
      this.setPanoramaBlock(dx, shrineY + 8, -12, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      this.setPanoramaBlock(dx, shrineY + 8, -18, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      // Slope tier 4
      this.setPanoramaBlock(dx, shrineY + 9, -13, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      this.setPanoramaBlock(dx, shrineY + 9, -17, isGableEnd ? 'obsidian' : 'dark_oak_planks');
      this.setPanoramaBlock(dx, shrineY + 9, -14, 'dark_oak_planks');
      this.setPanoramaBlock(dx, shrineY + 9, -16, 'dark_oak_planks');
      // White gable pediment infill under side roof peaks
      if (Math.abs(dx) === 5) {
        for (let gz = -17; gz <= -13; gz++) {
          this.setPanoramaBlock(dx, shrineY + 6, gz, 'wool_white');
        }
        for (let gz = -16; gz <= -14; gz++) {
          this.setPanoramaBlock(dx, shrineY + 7, gz, 'wool_white');
        }
        this.setPanoramaBlock(dx, shrineY + 8, -15, 'dark_oak_wood');
      }
      // Main horizontal ridge Mune (z = -15, y = shrineY + 10)
      this.setPanoramaBlock(dx, shrineY + 10, -15, 'obsidian');
    }
    // Golden Katsuogi billets along the ridge
    for (const kx of [-4, -2, 0, 2, 4]) {
      this.setPanoramaBlock(kx, shrineY + 11, -15, 'gold_block');
    }
    // Crossed Chigi forked gable horns at East & West ridge ends (x = ±6)
    for (const cxSign of [-1, 1]) {
      const cxPos = cxSign * 6;
      this.setPanoramaBlock(cxPos, shrineY + 11, -16, 'gold_block');
      this.setPanoramaBlock(cxPos, shrineY + 11, -14, 'gold_block');
      this.setPanoramaBlock(cxPos, shrineY + 12, -16, 'birch_planks');
      this.setPanoramaBlock(cxPos, shrineY + 12, -14, 'birch_planks');
    }

    // 5. East Mountain Waterfall & Cedar Rest Arbor (East: x = 18..26, z = -14..8)
    for (let wy = 7; wy <= 20; wy++) {
      const zShift = Math.floor((20 - wy) * 0.25);
      this.setPanoramaBlock(24, wy, -12 + zShift, 'water');
      this.setPanoramaBlock(25, wy, -12 + zShift, 'water');
      this.setPanoramaBlock(23, wy, -12 + zShift, 'andesite');
      this.setPanoramaBlock(26, wy, -12 + zShift, 'andesite');
    }
    const tx = 18;
    const tz = 8;
    const ty = 10;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let fy = 6; fy < ty; fy++) this.setPanoramaBlock(tx + dx, fy, tz + dz, 'cobblestone');
        this.setPanoramaBlock(tx + dx, ty, tz + dz, 'spruce_planks');
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) {
          this.setPanoramaBlock(tx + dx, ty + 1, tz + dz, 'dark_oak_wood');
          this.setPanoramaBlock(tx + dx, ty + 2, tz + dz, 'dark_oak_wood');
        }
      }
    }
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        this.setPanoramaBlock(tx + dx, ty + 3, tz + dz, dz === 0 ? 'obsidian' : 'dark_oak_planks');
      }
    }
    this.setPanoramaBlock(tx, ty + 4, tz, 'gold_block');

    // 6. Real-World Senbon Torii ("千本鳥居") Hillside Path on West Ridge (x = -17, z = 2..11)
    this.buildPanoramaTorii(-17, 10, 2, 2, 4);
    this.buildPanoramaTorii(-17, 10, 6, 2, 4);
    this.buildPanoramaTorii(-17, 10, 10, 2, 4);
    for (let sz = 1; sz <= 12; sz++) {
      this.setPanoramaBlock(-17, 9, sz, 'stone_bricks');
    }
    this.setPanoramaBlock(-15, 10, 8, 'lantern');

    // 7. Authentic Japanese Mountain Cedar & Sakura Forest Groves (framing every camera angle)
    const sakuraSpots = [
      { x: -12, y: 11, z: -9 },
      { x: 12, y: 11, z: -9 },
      { x: -13, y: 10, z: 10 },
      { x: 14, y: 10, z: 14 },
      { x: -16, y: 11, z: -18 },
      { x: 16, y: 12, z: -18 },
      { x: -8, y: 10, z: 22 },
      { x: 10, y: 10, z: 22 }
    ];
    for (const st of sakuraSpots) {
      this.plantPanoramaSakuraTree(st.x, st.y, st.z);
    }
    this.plantPanoramaTree(-24, 13, -10, true);
    this.plantPanoramaTree(-22, 13, 14, true);
    this.plantPanoramaTree(24, 13, 18, true);
    this.plantPanoramaTree(14, 13, -22, true);
    this.plantPanoramaTree(-14, 14, -24, true);

    for (let cx = -4; cx <= 4; cx++) {
      for (let cz = -4; cz <= 4; cz++) {
        this.generatedChunks.add(`${cx},${cz}`);
      }
    }

    this.rebuildMeshes();
  }

  public generateTerrain(seed: number = 88888, worldType: WorldType = 'default', customWorldId?: string | null) {
    this.isMenuPanorama = false;
    this.currentSeed = seed;
    this.currentWorldType = worldType;
    this.currentCustomWorldId = customWorldId || null;
    this.blocks.clear();
    this.generatedChunks.clear();
    this.chunkBlocks.clear();
    this.chunkExposedCache.clear();
    this.chunkLightCache.clear();
    this.playerModifications.clear();
    this.trackedPlants.clear();
    this.boardData.clear();
    this.clearBoardMeshes();
    this.villageLocations = [];
    this.shrineLocations = [];
    this.sakuraInitialized = false;
    this.treasureChestLoot.clear();
    if (!this.currentCustomWorldId && worldType !== 'flat' && worldType !== 'heaven') {
      const pc = this.computeHeavenPortalChunk(seed);
      this.heavenPortalLocation = { x: pc.cx * this.chunkSize + 16, y: 3, z: pc.cz * this.chunkSize + 16 };
    } else {
      this.heavenPortalLocation = null;
    }
    this.centerChunkX = 0;
    this.centerChunkZ = 0;

    const r = this.renderRadius;
    for (let cx = -r; cx <= r; cx++) {
      for (let cz = -r; cz <= r; cz++) {
        this.generateChunk(cx, cz);
      }
    }

    this.rebuildMeshes();
  }

  public loadWorld(data: import('../types').WorldSaveData) {
    this.isMenuPanorama = false;
    this.currentSeed = data.seed ?? 88888;
    this.currentWorldType = data.worldType ?? 'default';
    this.currentWorldId = data.id || 'default';
    this.currentCustomWorldId = data.customWorldId || null;
    this.blocks.clear();
    this.generatedChunks.clear();
    this.chunkBlocks.clear();
    this.chunkExposedCache.clear();
    this.chunkLightCache.clear();
    this.playerModifications.clear();
    this.trackedPlants.clear();
    this.clearBoardMeshes();
    this.villageLocations = [];
    this.shrineLocations = [];
    this.sakuraInitialized = false;
    this.treasureChestLoot.clear();
    if (this.currentWorldType !== 'flat' && this.currentWorldType !== 'heaven') {
      const pc = this.computeHeavenPortalChunk(this.currentSeed);
      this.heavenPortalLocation = { x: pc.cx * this.chunkSize + 16, y: 3, z: pc.cz * this.chunkSize + 16 };
    } else {
      this.heavenPortalLocation = null;
    }

    if (data.modifiedBlocks) {
      Object.entries(data.modifiedBlocks).forEach(([k, val]) => {
        this.playerModifications.set(k, val);
      });
    }

    this.loadBoardsForWorld(this.currentWorldId);
    this.loadDoorsForWorld(this.currentWorldId);

    const playerX = data.player?.x ?? 0;
    const playerZ = data.player?.z ?? 0;
    const pcX = Math.floor(playerX / this.chunkSize);
    const pcZ = Math.floor(playerZ / this.chunkSize);
    this.centerChunkX = pcX;
    this.centerChunkZ = pcZ;

    const r = this.renderRadius;
    for (let cx = pcX - r; cx <= pcX + r; cx++) {
      for (let cz = pcZ - r; cz <= pcZ + r; cz++) {
        this.generateChunk(cx, cz);
      }
    }

    this.rebuildMeshes();
  }

  private isOpaque(type: BlockType): boolean {
    return (
      type !== 'air' &&
      type !== 'leaves' &&
      type !== 'birch_leaves' &&
      type !== 'spruce_leaves' &&
      type !== 'golden_leaves' &&
      type !== 'glass' &&
      type !== 'tinted_glass' &&
      type !== 'plasma_glass' &&
      type !== 'nebula_crystal_glass' &&
      type !== 'torch' &&
      type !== 'wheat_crop' &&
      type !== 'pumpkin_crop' &&
      type !== 'melon_crop' &&
      type !== 'oak_sapling' &&
      type !== 'birch_sapling' &&
      type !== 'spruce_sapling' &&
      type !== 'sakura_sapling' &&
      type !== 'aether_sapling' &&
      type !== 'tall_grass' &&
      type !== 'poppy' &&
      type !== 'dandelion' &&
      type !== 'sugar_cane' &&
      type !== 'water' &&
      type !== 'ice' &&
      type !== 'slime_block' &&
      type !== 'door_oak' &&
      type !== 'door_oak_top' &&
      type !== 'door_oak_open' &&
      type !== 'door_oak_top_open' &&
      type !== 'fence_oak' &&
      type !== 'iron_bars' &&
      type !== 'ladder' &&
      type !== 'bed_red' &&
      type !== 'bed_red_foot' &&
      type !== 'bed_blue' &&
      type !== 'bed_blue_foot' &&
      type !== 'bed_white' &&
      type !== 'bed_white_foot' &&
      type !== 'enchanting_table' &&
      type !== 'anvil' &&
      type !== 'chest' &&
      type !== 'ender_chest' &&
      type !== 'cobweb' &&
      type !== 'jungle_leaves' &&
      type !== 'acacia_leaves' &&
      type !== 'dark_oak_leaves' &&
      type !== 'mob_spawner' &&
      type !== 'end_portal_frame' &&
      type !== 'heaven_portal_frame_eye' &&
      type !== 'heaven_portal' &&
      type !== 'cake' &&
      type !== 'hopper' &&
      type !== 'chalkboard_black' &&
      type !== 'whiteboard_white'
    );
  }

  // Fast direct block lookup without re-triggering recursive chunk generation during rebuildMeshes
  public getBlockDirect(x: number, y: number, z: number): BlockType {
    const key = this.getKey(x, y, z);
    return this.blocks.get(key) || 'air';
  }

  private isExposed(x: number, y: number, z: number, currentType: BlockType): boolean {
    if (!this.isOpaque(currentType) && currentType !== 'water') {
      return true;
    }

    // Zero-allocation direct neighbor checks (prevents ~60k array allocations per rebuild)
    const n1 = this.getBlockDirect(x + 1, y, z);
    const n2 = this.getBlockDirect(x - 1, y, z);
    const n3 = this.getBlockDirect(x, y + 1, z);
    const n4 = this.getBlockDirect(x, y - 1, z);
    const n5 = this.getBlockDirect(x, y, z + 1);
    const n6 = this.getBlockDirect(x, y, z - 1);

    if (currentType === 'water') {
      // Only render water cubes exposed to air or non-water translucent/cutout blocks
      return (
        (n1 !== 'water' && !this.isOpaque(n1)) ||
        (n2 !== 'water' && !this.isOpaque(n2)) ||
        (n3 !== 'water' && !this.isOpaque(n3)) ||
        (n4 !== 'water' && !this.isOpaque(n4)) ||
        (n5 !== 'water' && !this.isOpaque(n5)) ||
        (n6 !== 'water' && !this.isOpaque(n6))
      );
    }

    return (
      !this.isOpaque(n1) ||
      !this.isOpaque(n2) ||
      !this.isOpaque(n3) ||
      !this.isOpaque(n4) ||
      !this.isOpaque(n5) ||
      !this.isOpaque(n6)
    );
  }

  public rebuildMeshes() {
    const counts: Map<BlockType, number> = new Map();
    this.instancedMeshes.forEach((_, type) => counts.set(type, 0));
    this.lightSources.length = 0;

    const r = this.isMenuPanorama ? Math.max(this.renderRadius, 4) : this.renderRadius;
    const minCx = this.centerChunkX - r;
    const maxCx = this.centerChunkX + r;
    const minCz = this.centerChunkZ - r;
    const maxCz = this.centerChunkZ + r;

    const activeChunkCaches: CachedExposedBlock[][] = [];

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const cached = this.getOrBuildChunkCache(cx, cz);
        if (cached.length > 0) {
          activeChunkCaches.push(cached);
        }
        const chunkLights = this.chunkLightCache.get(`${cx},${cz}`);
        if (chunkLights && chunkLights.length > 0) {
          for (let li = 0; li < chunkLights.length; li++) {
            this.lightSources.push(chunkLights[li]);
          }
        }
      }
    }

    // Build zero-alloc 11x11x11 (dx, dy, dz in [-5, +5]) voxel illumination boost map
    const packLightCoord = (lx: number, ly: number, lz: number) =>
      ((lx + 1048576) * 2097152 + (lz + 1048576)) * 1024 + (ly + 64);

    const blockLightMap = this._blockLightMap;
    blockLightMap.clear();
    if (this.lightSources.length > 0) {
      const centerWx = this.centerChunkX * this.chunkSize + this.chunkSize * 0.5;
      const centerWz = this.centerChunkZ * this.chunkSize + this.chunkSize * 0.5;
      const sourcesToSpread =
        this.lightSources.length <= 360
          ? this.lightSources
          : [...this.lightSources]
              .sort(
                (a, b) =>
                  (a.x - centerWx) ** 2 + (a.z - centerWz) ** 2 -
                  ((b.x - centerWx) ** 2 + (b.z - centerWz) ** 2)
              )
              .slice(0, 360);

      for (const src of sourcesToSpread) {
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 5; dz++) {
            for (let dy = -4; dy <= 4; dy++) {
              const distSq = dx * dx + dy * dy + dz * dz;
              if (distSq > 28) continue;
              const dist = Math.sqrt(distSq);
              const falloff = Math.pow(Math.max(0, 1 - dist / 5.4), 1.35);
              if (falloff <= 0.02) continue;

              const k = packLightCoord(src.x + dx, src.y + dy, src.z + dz);
              const bR = Math.round(0.76 * falloff * src.tint[0] * 255);
              const bG = Math.round(0.76 * falloff * src.tint[1] * 255);
              const bB = Math.round(0.76 * falloff * src.tint[2] * 255);
              const prev = blockLightMap.get(k);
              if (prev === undefined) {
                blockLightMap.set(k, (bR << 16) | (bG << 8) | bB);
              } else {
                const pR = (prev >> 16) & 255;
                const pG = (prev >> 8) & 255;
                const pB = prev & 255;
                blockLightMap.set(
                  k,
                  ((bR > pR ? bR : pR) << 16) |
                    ((bG > pG ? bG : pG) << 8) |
                    (bB > pB ? bB : pB)
                );
              }
            }
          }
        }
      }
    }

    const hasLights = blockLightMap.size > 0;

    for (let ci = 0; ci < activeChunkCaches.length; ci++) {
      const chunkList = activeChunkCaches[ci];
      for (let bi = 0; bi < chunkList.length; bi++) {
        const { type, x, y, z, aoShade, bedYaw, doorYaw, doorOffsetX, doorOffsetZ, isSelfLight } = chunkList[bi];
        let imesh = this.instancedMeshes.get(type);
        if (!imesh) {
          imesh = this.createInstancedMeshForBlock(type, 64);
        }

        const idx = counts.get(type) || 0;
        const max = this.maxInstances.get(type) || 10000;
        if (idx >= max) {
          imesh = this.ensureMeshCapacity(type, idx + 1, idx);
          if (!imesh) continue;
        }

        if (type === 'torch') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.3, z + 0.5);
          this.dummy.scale.set(0.18, 0.6, 0.18);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'wheat_crop' || type === 'tall_grass' || type === 'sugar_cane') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.45, z + 0.5);
          this.dummy.scale.set(0.88, 0.9, 0.88);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (
          type === 'oak_sapling' ||
          type === 'birch_sapling' ||
          type === 'spruce_sapling' ||
          type === 'sakura_sapling' ||
          type === 'aether_sapling'
        ) {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.38, z + 0.5);
          this.dummy.scale.set(0.7, 0.76, 0.7);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'poppy' || type === 'dandelion') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.32, z + 0.5);
          this.dummy.scale.set(0.5, 0.64, 0.5);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'pumpkin_crop' || type === 'melon_crop') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.3, z + 0.5);
          this.dummy.scale.set(0.65, 0.6, 0.65);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (
          type === 'bed_red' ||
          type === 'bed_blue' ||
          type === 'bed_white' ||
          type === 'bed_red_foot' ||
          type === 'bed_blue_foot' ||
          type === 'bed_white_foot'
        ) {
          this.dummy.rotation.set(0, bedYaw, 0);
          this.dummy.position.set(x + 0.5, y + 0.28, z + 0.5);
          this.dummy.scale.set(0.94, 0.56, 1.0);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (
          type === 'door_oak' ||
          type === 'door_oak_top' ||
          type === 'door_oak_open' ||
          type === 'door_oak_top_open'
        ) {
          this.dummy.rotation.set(0, doorYaw, 0);
          this.dummy.position.set(x + doorOffsetX, y + 0.5, z + doorOffsetZ);
          this.dummy.scale.set(0.96, 1.0, 0.18);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'fence_oak') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.5, z + 0.5);
          this.dummy.scale.set(0.36, 1.0, 0.36);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'iron_bars') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.5, z + 0.5);
          this.dummy.scale.set(0.98, 1.0, 0.16);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'ladder') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.5, z + 0.5);
          this.dummy.scale.set(0.92, 1.0, 0.18);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'enchanting_table') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.38, z + 0.5);
          this.dummy.scale.set(0.96, 0.76, 0.96);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'anvil') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.44, z + 0.5);
          this.dummy.scale.set(0.76, 0.88, 0.62);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'chest' || type === 'ender_chest') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.44, z + 0.5);
          this.dummy.scale.set(0.88, 0.88, 0.88);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'end_portal_frame' || type === 'heaven_portal_frame_eye') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.4, z + 0.5);
          this.dummy.scale.set(1, 0.8, 1);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'heaven_portal') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.58, z + 0.5);
          this.dummy.scale.set(1, 0.24, 1);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'cake') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.28, z + 0.5);
          this.dummy.scale.set(0.86, 0.52, 0.86);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else if (type === 'hopper') {
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.position.set(x + 0.5, y + 0.45, z + 0.5);
          this.dummy.scale.set(0.88, 0.9, 0.88);
          this.dummy.updateMatrix();
          imesh.setMatrixAt(idx, this.dummy.matrix);
        } else {
          // Fast direct matrix write for standard 1x1x1 unit cubes (skips Euler->Quaternion math)
          const arr = imesh.instanceMatrix.array as Float32Array;
          const o = idx * 16;
          arr[o] = 1;
          arr[o + 1] = 0;
          arr[o + 2] = 0;
          arr[o + 3] = 0;
          arr[o + 4] = 0;
          arr[o + 5] = 1;
          arr[o + 6] = 0;
          arr[o + 7] = 0;
          arr[o + 8] = 0;
          arr[o + 9] = 0;
          arr[o + 10] = 1;
          arr[o + 11] = 0;
          arr[o + 12] = x + 0.5;
          arr[o + 13] = y + 0.5;
          arr[o + 14] = z + 0.5;
          arr[o + 15] = 1;
        }

        const lightBoost =
          hasLights && !isSelfLight ? blockLightMap.get(packLightCoord(x, y, z)) : undefined;

        if (lightBoost !== undefined) {
          const litBase = Math.max(aoShade, 0.96);
          const boostR = ((lightBoost >> 16) & 255) / 255;
          const boostG = ((lightBoost >> 8) & 255) / 255;
          const boostB = (lightBoost & 255) / 255;
          this.tempLightColor.setRGB(
            Math.max(1.04, litBase + boostR),
            Math.max(1.04, litBase + boostG),
            Math.max(1.04, litBase + boostB)
          );
        } else {
          this.tempLightColor.setRGB(aoShade, aoShade, aoShade);
        }
        imesh.setColorAt(idx, this.tempLightColor);

        counts.set(type, idx + 1);
      }
    }

    // Update instance counts and upload only active range to GPU (avoids megabyte buffer copies)
    this.instancedMeshes.forEach((imesh, type) => {
      const c = counts.get(type) || 0;
      imesh.count = c;
      imesh.visible = c > 0;
      if (c > 0 && imesh.instanceMatrix) {
        imesh.instanceMatrix.clearUpdateRanges();
        imesh.instanceMatrix.addUpdateRange(0, c * 16);
        imesh.instanceMatrix.needsUpdate = true;
      }
      if (c > 0 && imesh.instanceColor) {
        imesh.instanceColor.clearUpdateRanges();
        imesh.instanceColor.addUpdateRange(0, c * 3);
        imesh.instanceColor.needsUpdate = true;
      }
    });

    if (this.boardData.size > 0 || this.boardMeshes.size > 0) {
      this.syncBoardMeshes();
    }
    this.lightsDirty = true;
    this.dirty = false;
  }

  private createSakuraPetalMesh() {
    // Graceful cupped cherry-blossom petal geometry with subtle V-notch tip (4 triangles)
    const positions = new Float32Array([
      // Base stem center (0)
      0.0, -0.09, 0.0,
      // Left mid-wing (1)
      -0.085, 0.01, 0.018,
      // Center cup (2)
      0.0, 0.04, -0.014,
      // Right mid-wing (3)
      0.085, 0.01, 0.018,
      // Left petal lobe tip (4)
      -0.048, 0.11, 0.012,
      // Right petal lobe tip (5)
      0.048, 0.11, 0.012
    ]);
    const indices = [
      0, 1, 2,
      0, 2, 3,
      1, 4, 2,
      2, 5, 3
    ];
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    const mat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      emissive: 0xffb8d2,
      emissiveIntensity: 0.28,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });

    const mesh = new THREE.InstancedMesh(geom, mat, SAKURA_PETAL_MAX);
    mesh.count = 0;
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 4;

    const c = new THREE.Color();
    for (let i = 0; i < SAKURA_PETAL_MAX; i++) {
      c.setHex(SAKURA_PETAL_COLORS[i % SAKURA_PETAL_COLORS.length]);
      mesh.setColorAt(i, c);
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    this.sakuraPetalMesh = mesh;
    this.scene.add(mesh);
  }

  private resetSakuraPetal(
    i: number,
    anchorX: number,
    anchorY: number,
    anchorZ: number,
    spreadRadius: number,
    randomProgress: boolean
  ) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * spreadRadius;
    const wx = anchorX + Math.cos(angle) * rad;
    const wz = anchorZ + Math.sin(angle) * rad;
    const floorY = anchorY - 1.5;
    const spawnHeight = 9.0 + Math.random() * 11.0;

    this.petalX[i] = wx;
    this.petalZ[i] = wz;
    this.petalFloorY[i] = floorY;
    this.petalVy[i] = -(0.46 + Math.random() * 0.48); // Gentle slow drift
    this.petalPhase[i] = Math.random() * Math.PI * 2;
    this.petalSway[i] = 0.55 + Math.random() * 0.9;
    this.petalScale[i] = 0.8 + Math.random() * 0.65;
    this.petalRotX[i] = Math.random() * Math.PI * 2;
    this.petalRotY[i] = Math.random() * Math.PI * 2;
    this.petalRotZ[i] = Math.random() * Math.PI * 2;
    this.petalSpinX[i] = (Math.random() - 0.5) * 2.1;
    this.petalSpinY[i] = (Math.random() - 0.5) * 2.6;
    this.petalSpinZ[i] = (Math.random() - 0.5) * 1.9;
    const life = 11.0 + Math.random() * 8.0;
    this.petalLife[i] = life;

    if (randomProgress) {
      const progress = Math.random();
      this.petalY[i] = floorY + 0.5 + (1 - progress) * spawnHeight;
      this.petalAge[i] = progress * life;
    } else {
      this.petalY[i] = anchorY + spawnHeight;
      this.petalAge[i] = 0;
    }
  }

  private updateSakuraPetals(delta: number, playerPos?: THREE.Vector3) {
    if (!this.sakuraPetalMesh) return;

    let anchorX = 0;
    let anchorY = 12;
    let anchorZ = -10;
    let spreadRadius = 18;
    let targetCount = 0;

    if (this.isMenuPanorama) {
      anchorX = 0;
      anchorY = 12;
      anchorZ = -10;
      spreadRadius = 21;
      targetCount = 240;
    } else if (playerPos && this.shrineLocations.length > 0 && this.currentWorldType !== 'heaven') {
      let nearest = this.shrineLocations[0];
      let bestDistSq = Infinity;
      for (let i = 0; i < this.shrineLocations.length; i++) {
        const s = this.shrineLocations[i];
        const dx = s.x - playerPos.x;
        const dz = s.z - playerPos.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          nearest = s;
        }
      }

      const dist = Math.sqrt(bestDistSq);
      if (dist <= 68) {
        // Dense swirling petals inside/right next to the Shrine, smoothly tapering with distance
        const proximity = Math.max(0, Math.min(1, 1 - (dist - 8) / 56));
        const densityCurve = proximity * proximity * (3 - 2 * proximity);
        targetCount = Math.round(22 + densityCurve * 298);
        const playerBlend = dist < 14 ? 0.25 : 0.1;
        anchorX = nearest.x + (playerPos.x - nearest.x) * playerBlend;
        anchorY = nearest.y + 1.5;
        anchorZ = nearest.z + (playerPos.z - nearest.z) * playerBlend;
        spreadRadius = 15 + (1 - densityCurve) * 7;
      }
    }

    if (targetCount <= 0) {
      if (this.sakuraPetalMesh.visible) {
        this.sakuraPetalMesh.visible = false;
        this.sakuraPetalMesh.count = 0;
      }
      return;
    }

    targetCount = Math.min(SAKURA_PETAL_MAX, targetCount);

    if (
      !this.sakuraInitialized ||
      Math.hypot(anchorX - this.sakuraLastAnchorX, anchorZ - this.sakuraLastAnchorZ) > 28
    ) {
      this.sakuraInitialized = true;
      this.sakuraLastAnchorX = anchorX;
      this.sakuraLastAnchorZ = anchorZ;
      for (let i = 0; i < SAKURA_PETAL_MAX; i++) {
        this.resetSakuraPetal(i, anchorX, anchorY, anchorZ, spreadRadius, true);
      }
    } else {
      this.sakuraLastAnchorX = anchorX;
      this.sakuraLastAnchorZ = anchorZ;
    }

    this.sakuraWindTime += delta;
    this.sakuraUploadAccum += delta;
    if (this.sakuraUploadAccum < 0.032 && this.sakuraPetalMesh.visible) {
      return;
    }
    const stepDt = this.sakuraUploadAccum;
    this.sakuraUploadAccum = 0;

    const t = this.sakuraWindTime;
    const globalWindX = Math.sin(t * 0.36) * 0.72 + Math.sin(t * 0.91) * 0.26 + 0.45;
    const globalWindZ = Math.cos(t * 0.29) * 0.58 + Math.sin(t * 0.73) * 0.22 + 0.16;

    const dummy = this.sakuraPetalDummy;
    const maxDistSq = (spreadRadius + 8) * (spreadRadius + 8);

    for (let i = 0; i < targetCount; i++) {
      this.petalAge[i] += stepDt;
      const phase = this.petalPhase[i];
      const sway = this.petalSway[i];

      const flutterX = Math.sin(t * 1.9 + phase) * 0.55 * sway;
      const flutterZ = Math.cos(t * 1.65 + phase * 1.3) * 0.48 * sway;
      const flutterY = Math.sin(t * 2.4 + phase) * 0.12;

      this.petalX[i] += (globalWindX + flutterX) * stepDt;
      this.petalZ[i] += (globalWindZ + flutterZ) * stepDt;
      this.petalY[i] += (this.petalVy[i] + flutterY) * stepDt;

      this.petalRotX[i] += this.petalSpinX[i] * stepDt;
      this.petalRotY[i] += this.petalSpinY[i] * stepDt;
      this.petalRotZ[i] += this.petalSpinZ[i] * stepDt;

      const dx = this.petalX[i] - anchorX;
      const dz = this.petalZ[i] - anchorZ;
      const outOfBounds = dx * dx + dz * dz > maxDistSq;

      if (
        this.petalY[i] <= this.petalFloorY[i] ||
        this.petalAge[i] >= this.petalLife[i] ||
        outOfBounds
      ) {
        this.resetSakuraPetal(i, anchorX, anchorY, anchorZ, spreadRadius, false);
      }

      const age = this.petalAge[i];
      const fadeIn = Math.min(1, age / 0.55);
      const heightRemain = Math.max(0, this.petalY[i] - this.petalFloorY[i]);
      const fadeOut = Math.min(1, heightRemain / 0.9);
      const s = this.petalScale[i] * fadeIn * fadeOut;

      dummy.position.set(this.petalX[i], this.petalY[i], this.petalZ[i]);
      dummy.rotation.set(this.petalRotX[i], this.petalRotY[i], this.petalRotZ[i]);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      this.sakuraPetalMesh.setMatrixAt(i, dummy.matrix);
    }

    this.sakuraPetalMesh.visible = true;
    this.sakuraPetalMesh.count = targetCount;
    this.sakuraPetalMesh.instanceMatrix.clearUpdateRanges();
    this.sakuraPetalMesh.instanceMatrix.addUpdateRange(0, targetCount * 16);
    this.sakuraPetalMesh.instanceMatrix.needsUpdate = true;
  }

  private syncNearestPointLights(playerPos: THREE.Vector3) {
    if (this.pointLightPool.length === 0) return;
    const maxDistSq = 60 * 60;
    const candidates = this._lightCandidates;
    candidates.length = 0;

    for (let i = 0; i < this.lightSources.length; i++) {
      const src = this.lightSources[i];
      const dx = src.x + 0.5 - playerPos.x;
      const dy = src.y + 0.5 - playerPos.y;
      const dz = src.z + 0.5 - playerPos.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq <= maxDistSq) {
        candidates.push({ src, distSq });
      }
    }

    candidates.sort((a, b) => a.distSq - b.distSq);

    for (let i = 0; i < this.pointLightPool.length; i++) {
      const pl = this.pointLightPool[i];
      const item = candidates[i];
      if (item) {
        pl.visible = true;
        pl.position.set(item.src.x + 0.5, item.src.y + 0.65, item.src.z + 0.5);
        pl.color.setHex(item.src.color);
        pl.intensity = item.src.intensity * 1.25;
        pl.distance = 14.0;
        pl.decay = 1.15;
      } else {
        pl.intensity = 0;
        pl.visible = false;
      }
    }
  }

  public update(delta: number, playerPos?: THREE.Vector3, playerYaw?: number) {
    if (playerPos) {
      const cx = Math.floor(playerPos.x / this.chunkSize);
      const cz = Math.floor(playerPos.z / this.chunkSize);
      // Generate immediate 3x3 ring synchronously and budget outer visible chunks to eliminate frame freezes
      const activeChanged = this.updateActiveChunks(cx, cz, delta === 0 ? 999 : 2);
      if (delta > 0 && !this.isMenuPanorama && !activeChanged && !this.dirty) {
        // Silently pre-generate and cache outer rings ahead of player movement during idle frames
        this.pregenerateLookaheadChunks(cx, cz, playerYaw, 1);
      }
    }

    if (this.dirty) {
      this.rebuildMeshes();
    }

    if (delta > 0) {
      textureManager.updateAnimation(delta);
      this.updateSakuraPetals(delta, playerPos);
    }

    if (playerPos) {
      this.lightUpdateTimer += delta;
      if (this.lightsDirty || this.lightUpdateTimer >= 0.12) {
        this.lightUpdateTimer = 0;
        this.lightsDirty = false;
        this.syncNearestPointLights(playerPos);
      }
    }

    // Natural plant/sapling/crop growth ticks
    if (delta > 0 && this.trackedPlants.size > 0 && !this.isMenuPanorama) {
      this.plantTickTimer += delta;
      if (this.plantTickTimer >= 4.0) {
        this.plantTickTimer = 0;
        const keys = Array.from(this.trackedPlants);
        if (keys.length > 0) {
          const sampleKey = keys[Math.floor(Math.random() * keys.length)];
          if (Math.random() < 0.35) {
            const [px, py, pz] = sampleKey.split(',').map(Number);
            this.growCrop(px, py, pz);
          }
        }
      }
    }

    // Update break particles (this.particleGeom is shared, so never dispose it per particle)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.velocity.y -= 14 * delta; // gravity
      p.position.addScaledVector(p.velocity, delta);
      p.mesh.position.copy(p.position);
      p.mesh.scale.setScalar(Math.max(0.01, p.life * 2));
    }
  }

  private spawnBreakParticles(cx: number, cy: number, cz: number, blockType: BlockType) {
    if (this.particles.length >= 40) return;
    const mat = textureManager.getMaterial(blockType);
    const particleMat = Array.isArray(mat) ? mat[0] : mat;

    const count = this.particles.length >= 24 ? 4 : 6;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeom, particleMat);
      const pos = new THREE.Vector3(
        cx + (Math.random() - 0.5) * 0.6,
        cy + (Math.random() - 0.5) * 0.6,
        cz + (Math.random() - 0.5) * 0.6
      );
      mesh.position.copy(pos);
      this.scene.add(mesh);

      this.particles.push({
        position: pos,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          Math.random() * 3 + 1,
          (Math.random() - 0.5) * 4
        ),
        mesh,
        life: 0.45 + Math.random() * 0.25
      });
    }
  }

  public spawnColorBurst(
    cx: number,
    cy: number,
    cz: number,
    colors: number[],
    count: number = 14
  ) {
    if (this.particles.length >= 64 || colors.length === 0) return;
    const spawnTotal = Math.min(count, 64 - this.particles.length);
    for (let i = 0; i < spawnTotal; i++) {
      const hex = colors[i % colors.length];
      let mat = this.colorBurstMats.get(hex);
      if (!mat) {
        mat = new THREE.MeshBasicMaterial({ color: hex });
        this.colorBurstMats.set(hex, mat);
      }
      const mesh = new THREE.Mesh(this.particleGeom, mat);
      const pos = new THREE.Vector3(
        cx + (Math.random() - 0.5) * 0.45,
        cy + (Math.random() - 0.5) * 0.45,
        cz + (Math.random() - 0.5) * 0.45
      );
      mesh.position.copy(pos);
      this.scene.add(mesh);

      this.particles.push({
        position: pos,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 6.5,
          Math.random() * 4.5 + 1.8,
          (Math.random() - 0.5) * 6.5
        ),
        mesh,
        life: 0.55 + Math.random() * 0.35
      });
    }
  }

  // Fast DDA Raycast for Minecraft Voxel Grids
  public raycastVoxel(
    rayOrigin: THREE.Vector3,
    rayDir: THREE.Vector3,
    maxDistance: number = 6
  ): {
    hit: boolean;
    blockPos: { x: number; y: number; z: number };
    faceNormal: { x: number; y: number; z: number };
    blockType: BlockType;
  } | null {
    let px = Math.floor(rayOrigin.x);
    let py = Math.floor(rayOrigin.y);
    let pz = Math.floor(rayOrigin.z);

    const stepX = rayDir.x > 0 ? 1 : -1;
    const stepY = rayDir.y > 0 ? 1 : -1;
    const stepZ = rayDir.z > 0 ? 1 : -1;

    const deltaDistX = Math.abs(1 / (rayDir.x || 1e-6));
    const deltaDistY = Math.abs(1 / (rayDir.y || 1e-6));
    const deltaDistZ = Math.abs(1 / (rayDir.z || 1e-6));

    let sideDistX = (stepX > 0 ? px + 1 - rayOrigin.x : rayOrigin.x - px) * deltaDistX;
    let sideDistY = (stepY > 0 ? py + 1 - rayOrigin.y : rayOrigin.y - py) * deltaDistY;
    let sideDistZ = (stepZ > 0 ? pz + 1 - rayOrigin.z : rayOrigin.z - pz) * deltaDistZ;

    let normalX = 0;
    let normalY = 0;
    let normalZ = 0;
    let dist = 0;

    while (dist < maxDistance) {
      const block = this.getBlock(px, py, pz);
      if (block !== 'air') {
        return {
          hit: true,
          blockPos: { x: px, y: py, z: pz },
          faceNormal: { x: normalX, y: normalY, z: normalZ },
          blockType: block
        };
      }

      if (sideDistX < sideDistY) {
        if (sideDistX < sideDistZ) {
          dist = sideDistX;
          sideDistX += deltaDistX;
          px += stepX;
          normalX = -stepX;
          normalY = 0;
          normalZ = 0;
        } else {
          dist = sideDistZ;
          sideDistZ += deltaDistZ;
          pz += stepZ;
          normalX = 0;
          normalY = 0;
          normalZ = -stepZ;
        }
      } else {
        if (sideDistY < sideDistZ) {
          dist = sideDistY;
          sideDistY += deltaDistY;
          py += stepY;
          normalX = 0;
          normalY = -stepY;
          normalZ = 0;
        } else {
          dist = sideDistZ;
          sideDistZ += deltaDistZ;
          pz += stepZ;
          normalX = 0;
          normalY = 0;
          normalZ = -stepZ;
        }
      }
    }

    return null;
  }

  public markTexturesNeedUpdate() {
    textureManager.markAllTexturesNeedUpdate();
    this.boardMeshes.forEach((group) => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && 'map' in m && m.map instanceof THREE.Texture) {
              m.map.needsUpdate = true;
            }
            if (m) m.needsUpdate = true;
          });
        }
      });
    });
    this.instancedMeshes.forEach((imesh) => {
      if (imesh.instanceMatrix) {
        imesh.instanceMatrix.needsUpdate = true;
      }
    });
  }

  private isPassableSpawnBlock(b: BlockType): boolean {
    return (
      b === 'air' ||
      b === 'water' ||
      b === 'torch' ||
      b === 'wheat_crop' ||
      b === 'pumpkin_crop' ||
      b === 'melon_crop' ||
      b === 'oak_sapling' ||
      b === 'birch_sapling' ||
      b === 'spruce_sapling' ||
      b === 'sakura_sapling' ||
      b === 'aether_sapling' ||
      b === 'tall_grass' ||
      b === 'poppy' ||
      b === 'dandelion' ||
      b === 'sugar_cane' ||
      b === 'door_oak_open' ||
      b === 'door_oak_top_open' ||
      b === 'ladder' ||
      b === 'heaven_portal'
    );
  }

  public getSafeSurfaceY(x: number, z: number, preferredY?: number): number {
    const bx = Math.floor(x);
    const bz = Math.floor(z);

    if (typeof preferredY === 'number' && Number.isFinite(preferredY) && preferredY > -15) {
      const footY = Math.floor(preferredY + 0.1);
      const headY = Math.floor(preferredY + 1.62);
      if (
        this.isPassableSpawnBlock(this.getBlock(bx, footY, bz)) &&
        this.isPassableSpawnBlock(this.getBlock(bx, headY, bz))
      ) {
        return preferredY;
      }
      // If saved/preferred position is buried inside solid blocks, scan upward for open sky/air
      for (let y = Math.max(1, footY); y <= this.worldHeight + 12; y++) {
        if (
          this.isPassableSpawnBlock(this.getBlock(bx, y, bz)) &&
          this.isPassableSpawnBlock(this.getBlock(bx, y + 1, bz))
        ) {
          return y + 0.1;
        }
      }
    }

    // No preferred Y: find highest solid block at (x, z) and stand safely on top
    for (let y = this.worldHeight; y >= 0; y--) {
      const block = this.getBlock(bx, y, bz);
      if (!this.isPassableSpawnBlock(block)) {
        return y + 1.25;
      }
    }
    const customSpawn = getCustomWorldSpawn(this.currentCustomWorldId);
    if (customSpawn) return customSpawn.y;
    return this.currentWorldType === 'flat' ? 6 : this.currentWorldType === 'heaven' ? 18 : 14;
  }

  public getSpawnPosition(): THREE.Vector3 {
    const y = this.getSafeSurfaceY(0.5, 0.5, undefined);
    return new THREE.Vector3(0.5, Math.max(y, 4), 0.5);
  }
}
