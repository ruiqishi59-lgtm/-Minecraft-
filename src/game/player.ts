import * as THREE from 'three';
import { InventoryItem, PlayerStats, BlockType, PlayerEmoteId } from '../types';
import { VoxelWorld } from './world';
import { MobManager } from './mobs';
import { soundManager } from './audio';
import { ITEM_DEFINITIONS } from './crafting';
import {
  getSkinById,
  buildPlayerModel,
  createFirstPersonArmMaterials,
  applyArmorToPlayerModel,
  animatePlayerVisualAccessories
} from './skins';
import { textureManager } from './textures';
import { translateText } from '../i18nContext';

export class PlayerController {
  public camera: THREE.PerspectiveCamera;
  public position: THREE.Vector3;
  public velocity: THREE.Vector3 = new THREE.Vector3();
  public isGrounded: boolean = false;
  public isFlying: boolean = false;
  public isSneaking: boolean = false;
  public isSprinting: boolean = false;
  public isInWater: boolean = false;
  private lastWPressTime: number = 0;

  // View angles & Perspective
  public yaw: number = 0;
  public pitch: number = 0;
  public viewMode: 'first_person' | 'third_person_back' | 'third_person_front' = 'first_person';
  public thirdPersonMesh: THREE.Group | null = null;

  // Boat riding & custom Bed spawn point
  public ridingBoatId: string | null = null;
  public customSpawnPoint: { x: number; y: number; z: number } | null = null;
  private magmaHurtCooldown: number = 0;

  // Inventory & Stats
  public stats: PlayerStats = {
    health: 20,
    maxHealth: 20,
    hunger: 20,
    maxHunger: 20,
    armor: 0,
    maxArmor: 20,
    score: 0,
    activeHotbarIndex: 0,
    gameMode: 'survival'
  };

  // 9 Hotbar slots + 27 Main Inventory slots = 36 slots
  public inventory: (InventoryItem | null)[] = new Array(36).fill(null);

  // 4 Armor slots: [0: helmet, 1: chestplate, 2: leggings, 3: boots]
  public armor: (InventoryItem | null)[] = [null, null, null, null];

  // Keyboard state
  private keys: Record<string, boolean> = {};

  // Touch / Mobile / Tablet virtual joystick & button inputs
  public touchMoveVector: { x: number; y: number } = { x: 0, y: 0 };
  public touchJumpActive: boolean = false;
  public touchFlyUpActive: boolean = false;
  public touchFlyDownActive: boolean = false;
  public touchSprintActive: boolean = false;
  public touchSneakActive: boolean = false;
  public keyboardSneakToggle: boolean = false;

  // Hand swing & action animations
  public isSwinging: boolean = false;
  public swingProgress: number = 0;
  public placeRecoilTimer: number = 0;
  public eatAnimationTimer: number = 0;
  public idleTimer: number = 0;
  public isSitting: boolean = false;
  public activeEmote: {
    id: PlayerEmoteId;
    elapsed: number;
    duration: number;
    didSecondHop?: boolean;
  } | null = null;

  // Hurt & Death animation
  public hurtTimer: number = 0;
  public spawnProtectionTimer: number = 0; // seconds of invulnerability after spawning/entering world
  public isDead: boolean = false;
  public deathReason: string = '';
  public deathTilt: number = 0;

  // Settings & Visuals
  public mouseSensitivityMultiplier: number = 1.0;
  public viewBobbing: boolean = true;
  public autoJumpEnabled: boolean = true;
  public isPaused: boolean = false;
  private walkDistance: number = 0;
  private stepDistanceAccum: number = 0;
  private wasGrounded: boolean = false;
  private wasInWater: boolean = false;
  private wasBackgroundMode: boolean = true;

  // Survival timers
  private hungerTimer: number = 0;
  private regenTimer: number = 0;
  private regenHealCount: number = 0;
  private starveTimer: number = 0;
  private lowGravityTimer: number = 0;
  private crystalHealTimer: number = 0;
  private haloRegenTimer: number = 0;
  private haloElapsed: number = 0;

  // Mouse drag tracking (for when pointer lock is not active)
  private isMouseDown: boolean = false;
  private lastMouseX: number = 0;
  private lastMouseY: number = 0;
  private handleCanvasMouseDownBound: ((e: MouseEvent) => void) | null = null;

  // Held item 3D mesh attached to camera
  public heldItemAnchor: THREE.Group;
  public handLight: THREE.PointLight;
  public handLightEnabled: boolean = true;
  private heldItemMesh: THREE.Object3D | null = null;
  public isBackgroundMode: boolean = true; // In main menu or background scenic view, hand and handLight are hidden
  public sleepPose: {
    active: boolean;
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
    roll: number;
  } | null = null;

  constructor(
    public domElement: HTMLElement,
    private world: VoxelWorld,
    private mobManager: MobManager
  ) {
    const initAspect = window.innerHeight > 0 ? window.innerWidth / window.innerHeight : 16 / 9;
    this.camera = new THREE.PerspectiveCamera(75, initAspect, 0.12, 380);
    this.position = this.world.getSpawnPosition();
    this.camera.position.copy(this.position);

    // Setup held item anchor and hand lighting
    this.heldItemAnchor = new THREE.Group();
    this.heldItemAnchor.position.set(0.38, -0.32, -0.6);
    this.camera.add(this.heldItemAnchor);

    // Soft point light ensuring hand and held items are always illuminated and visible
    this.handLight = new THREE.PointLight(0xffeedd, 0.9, 6);
    this.handLight.position.set(0.25, 0.15, -0.35);
    this.camera.add(this.handLight);

    // Initial background mode hides hand and hand light
    this.heldItemAnchor.visible = !this.isBackgroundMode;
    this.handLight.visible = !this.isBackgroundMode;

    // CRITICAL: Three.js requires camera to be added to the scene graph to render its children (hand/held item)
    this.world.scene.add(this.camera);

    // Setup 3D Third-person character model
    const skinId = (typeof window !== 'undefined' && localStorage.getItem('minecraft_player_skin')) || 'steve';
    const skin = getSkinById(skinId);
    this.thirdPersonMesh = buildPlayerModel(skin);
    this.enableShadowsOnGroup(this.thirdPersonMesh);
    this.thirdPersonMesh.visible = false;
    this.world.scene.add(this.thirdPersonMesh);

    this.initInventoryForMode('survival');
    this.bindEvents();
    this.updateHeldItemMesh();
  }

  private lastSpacePressTime: number = 0;
  private readonly _forward = new THREE.Vector3();
  private readonly _right = new THREE.Vector3();
  private readonly _moveDir = new THREE.Vector3();
  private readonly _eyePos = new THREE.Vector3();
  private readonly _lookDir = new THREE.Vector3();
  private readonly _lookDirNeg = new THREE.Vector3();
  private readonly _worldDirScratch = new THREE.Vector3();
  private readonly _camPosScratch = new THREE.Vector3();

  public initInventoryForMode(mode: 'survival' | 'creative') {
    this.stats.gameMode = mode;
    this.inventory = new Array(36).fill(null);
    this.armor = [null, null, null, null];
    this.syncArmorStats();
    this.updateThirdPersonArmor();

    if (mode === 'survival') {
      // Pure authentic survival start: 100% clean inventory!
      // No free cheat tools, weapons, blocks, or torches. Punch trees to survive!
      this.isFlying = false;
      this.velocity.set(0, 0, 0);
    } else {
      // In creative mode: populate hotbar with popular builder materials
      this.inventory[0] = { ...ITEM_DEFINITIONS['grass'], count: 64 };
      this.inventory[1] = { ...ITEM_DEFINITIONS['stone'], count: 64 };
      this.inventory[2] = { ...ITEM_DEFINITIONS['wood'], count: 64 };
      this.inventory[3] = { ...ITEM_DEFINITIONS['planks'], count: 64 };
      this.inventory[4] = { ...ITEM_DEFINITIONS['glass'], count: 64 };
      this.inventory[5] = { ...ITEM_DEFINITIONS['brick'], count: 64 };
      this.inventory[6] = { ...ITEM_DEFINITIONS['torch'], count: 64 };
      this.inventory[7] = { ...ITEM_DEFINITIONS['iron_sword'], count: 1 };
      this.inventory[8] = { ...ITEM_DEFINITIONS['apple'], count: 64 };
    }
    this.updateHeldItemMesh();
  }

  public getArmorDefense(): number {
    let total = 0;
    for (const piece of this.armor) {
      if (piece && typeof piece.defense === 'number') {
        total += piece.defense;
      }
    }
    return Math.max(0, Math.min(20, total));
  }

  public syncArmorStats() {
    this.stats.armor = this.getArmorDefense();
    this.stats.maxArmor = 20;
  }

  public hasSeraphimHalo(): boolean {
    return this.armor[0]?.id === 'seraphim_halo_helmet';
  }

  private enableShadowsOnGroup(group: THREE.Object3D) {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        const isTransparent = Boolean(mat && mat.transparent && mat.opacity < 0.85);
        obj.castShadow = !isTransparent;
        obj.receiveShadow = true;
      }
    });
  }

  public updateThirdPersonArmor() {
    if (this.thirdPersonMesh) {
      applyArmorToPlayerModel(this.thirdPersonMesh, this.armor);
      this.enableShadowsOnGroup(this.thirdPersonMesh);
    }
  }

  public setArmor(newArmor: (InventoryItem | null)[]) {
    this.armor = [0, 1, 2, 3].map((idx) => (newArmor[idx] ? { ...newArmor[idx]! } : null));
    this.syncArmorStats();
    this.updateThirdPersonArmor();
  }

  public equipArmorFromActiveSlot(): { equipped: boolean; itemName: string; armorPoints: number } | null {
    const active = this.getActiveItem();
    if (!active || active.type !== 'armor' || !active.armorSlot) return null;
    const slotMap: Record<NonNullable<InventoryItem['armorSlot']>, number> = {
      helmet: 0,
      chestplate: 1,
      leggings: 2,
      boots: 3
    };
    const armorIdx = slotMap[active.armorSlot];
    const prevArmor = this.armor[armorIdx];
    this.armor[armorIdx] = { ...active, count: 1 };
    if (this.stats.gameMode === 'survival') {
      this.inventory[this.stats.activeHotbarIndex] = prevArmor ? { ...prevArmor } : null;
    }
    this.syncArmorStats();
    this.updateThirdPersonArmor();
    this.updateHeldItemMesh();
    soundManager.playButtonClick();
    return {
      equipped: true,
      itemName: active.name,
      armorPoints: this.getArmorDefense()
    };
  }

  public setGameMode(mode: 'survival' | 'creative') {
    this.stats.gameMode = mode;
    if (mode === 'survival') {
      this.isFlying = false;
      this.velocity.set(0, 0, 0);
      this.stats.health = Math.min(this.stats.health, this.stats.maxHealth);
    } else {
      this.stats.health = this.stats.maxHealth;
      this.stats.hunger = this.stats.maxHunger;
    }
  }

  private isTextInputFocused(target: EventTarget | null): boolean {
    const el = target instanceof HTMLElement ? target : (document.activeElement as HTMLElement | null);
    if (!el) return false;
    return (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement ||
      el.isContentEditable
    );
  }

  public clearHeldKeys() {
    this.keys = {};
    this.isSprinting = this.touchSprintActive;
    this.isSneaking = Boolean(this.keyboardSneakToggle || this.touchSneakActive);
    this.isMouseDown = false;
  }

  private bindEvents() {
    window.addEventListener('blur', () => {
      this.clearHeldKeys();
    });

    window.addEventListener('keydown', (e) => {
      if (this.isTextInputFocused(e.target)) {
        return;
      }

      this.keys[e.code] = true;

      // Sprint: Control keys OR double-tap 'W'
      if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
        this.isSprinting = true;
      }
      if (e.code === 'KeyW' && !e.repeat) {
        const now = performance.now();
        if (now - this.lastWPressTime < 280) {
          this.isSprinting = true;
        }
        this.lastWPressTime = now;
      }

      // Sneak (Crouch): Shift holds sneak; KeyC toggles sneak on/off
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.isSneaking = true;
        this.isSprinting = false;
      }
      if (e.code === 'KeyC' && !e.repeat) {
        this.keyboardSneakToggle = !this.keyboardSneakToggle;
        this.isSneaking = Boolean(
          this.keys['ShiftLeft'] ||
          this.keys['ShiftRight'] ||
          this.keyboardSneakToggle ||
          this.touchSneakActive
        );
        if (this.isSneaking) {
          this.isSprinting = false;
        }
      }

      // Number keys 1-9 for hotbar selection
      if (e.key >= '1' && e.key <= '9') {
        this.stats.activeHotbarIndex = parseInt(e.key) - 1;
        this.updateHeldItemMesh();
      }

      // 'F' key: Toggle flight (Creative mode only!)
      if (e.code === 'KeyF' && !e.repeat) {
        if (this.stats.gameMode === 'creative') {
          this.isFlying = !this.isFlying;
          this.velocity.set(0, 0, 0);
        }
      }

      // F5 key: Toggle perspective (1st Person -> 3rd Person Back -> 3rd Person Front)
      if (e.code === 'F5' && !e.repeat) {
        e.preventDefault();
        this.cycleViewMode();
      }

      // Double-space detection to toggle creative flight
      if (e.code === 'Space' && !e.repeat && this.stats.gameMode === 'creative') {
        const now = performance.now();
        if (now - this.lastSpacePressTime < 340) {
          this.isFlying = !this.isFlying;
          this.velocity.set(0, 0, 0);
          this.lastSpacePressTime = 0;
        } else {
          this.lastSpacePressTime = now;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;

      if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
        this.isSprinting = this.touchSprintActive;
      }
      if (e.code === 'KeyW' && !this.keys['ControlLeft'] && !this.keys['ControlRight']) {
        this.isSprinting = this.touchSprintActive;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.isSneaking = Boolean(
          this.keys['ShiftLeft'] ||
          this.keys['ShiftRight'] ||
          this.keyboardSneakToggle ||
          this.touchSneakActive
        );
      }
    });

    window.addEventListener('wheel', (e) => {
      if (document.pointerLockElement === this.domElement) {
        if (e.deltaY > 0) {
          this.stats.activeHotbarIndex = (this.stats.activeHotbarIndex + 1) % 9;
        } else {
          this.stats.activeHotbarIndex = (this.stats.activeHotbarIndex - 1 + 9) % 9;
        }
        this.updateHeldItemMesh();
      }
    });

    this.handleCanvasMouseDownBound = (e: MouseEvent) => {
      void soundManager.unlockAudio();
      this.isMouseDown = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    };
    this.domElement.addEventListener('mousedown', this.handleCanvasMouseDownBound);

    window.addEventListener('mouseup', () => {
      this.isMouseDown = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === this.domElement) {
        const sensitivity = 0.0024 * this.mouseSensitivityMultiplier;
        this.yaw -= e.movementX * sensitivity;
        this.pitch -= e.movementY * sensitivity;
      } else if (this.isMouseDown) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        const sensitivity = 0.0035 * this.mouseSensitivityMultiplier;
        this.yaw -= dx * sensitivity;
        this.pitch -= dy * sensitivity;
      }

      // Clamp pitch to avoid neck break
      const maxPitch = Math.PI / 2 - 0.05;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    });
  }

  public rebindDomElement(newDomElement: HTMLElement) {
    if (this.domElement && this.handleCanvasMouseDownBound) {
      this.domElement.removeEventListener('mousedown', this.handleCanvasMouseDownBound);
    }
    this.domElement = newDomElement;
    if (this.domElement && this.handleCanvasMouseDownBound) {
      this.domElement.addEventListener('mousedown', this.handleCanvasMouseDownBound);
    }
  }

  public getActiveItem(): InventoryItem | null {
    return this.inventory[this.stats.activeHotbarIndex] || null;
  }

  public cycleViewMode(): 'first_person' | 'third_person_back' | 'third_person_front' {
    if (this.viewMode === 'first_person') {
      this.viewMode = 'third_person_back';
    } else if (this.viewMode === 'third_person_back') {
      this.viewMode = 'third_person_front';
    } else {
      this.viewMode = 'first_person';
    }
    soundManager.playButtonClick();
    return this.viewMode;
  }

  public triggerPlaceRecoil() {
    this.placeRecoilTimer = 0.12;
  }

  public triggerEatAnimation() {
    this.eatAnimationTimer = 0.45;
  }

  public getActiveEmoteId(): PlayerEmoteId | null {
    if (this.activeEmote) return this.activeEmote.id;
    if (this.isSitting) return 'sit';
    return null;
  }

  public triggerEmote(emoteId: PlayerEmoteId): { active: boolean; isSitting: boolean } {
    if (this.isDead || this.sleepPose?.active) {
      return { active: false, isSitting: this.isSitting };
    }

    if (emoteId === 'sit') {
      this.activeEmote = null;
      this.isSitting = !this.isSitting;
      if (this.isSitting) {
        this.isSprinting = false;
        this.keyboardSneakToggle = false;
        this.isSneaking = false;
      }
      return { active: this.isSitting, isSitting: this.isSitting };
    }

    this.isSitting = false;

    const durations: Record<Exclude<PlayerEmoteId, 'sit'>, number> = {
      wave: 2.2,
      clap: 2.0,
      dance: 3.4,
      jump_cheer: 1.8,
      nod: 1.6,
      bow: 2.0,
      spin: 1.5
    };

    this.activeEmote = {
      id: emoteId,
      elapsed: 0,
      duration: durations[emoteId],
      didSecondHop: false
    };

    if (emoteId === 'jump_cheer' && !this.ridingBoatId && (this.isGrounded || this.isInWater) && !this.isFlying) {
      this.velocity.y = 8.8;
      this.isGrounded = false;
    }

    return { active: true, isSitting: false };
  }

  public refreshSkin() {
    const skinId = (typeof window !== 'undefined' && localStorage.getItem('minecraft_player_skin')) || 'steve';
    const skin = getSkinById(skinId);

    if (this.thirdPersonMesh) {
      const wasVisible = this.thirdPersonMesh.visible;
      this.world.scene.remove(this.thirdPersonMesh);
      this.thirdPersonMesh.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && 'map' in m && m.map instanceof THREE.Texture) {
              m.map.dispose();
            }
            m?.dispose();
          });
        }
      });
      this.thirdPersonMesh = buildPlayerModel(skin);
      this.enableShadowsOnGroup(this.thirdPersonMesh);
      this.thirdPersonMesh.visible = wasVisible;
      this.world.scene.add(this.thirdPersonMesh);
      this.updateThirdPersonArmor();
    }

    this.updateHeldItemMesh();
  }

  public updateHeldItemMesh() {
    // Clear previous
    if (this.heldItemMesh) {
      this.heldItemMesh.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.name === 'fp_arm_part') {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && 'map' in m && m.map instanceof THREE.Texture) {
              m.map.dispose();
            }
            m?.dispose();
          });
        }
      });
      this.heldItemAnchor.remove(this.heldItemMesh);
      this.heldItemMesh = null;
    }

    const skinId = (typeof window !== 'undefined' && localStorage.getItem('minecraft_player_skin')) || 'steve';
    const skin = getSkinById(skinId);
    const activeItem = this.getActiveItem();

    // 1. Right arm base group with Minecraft pixel-art sleeve & skin textures
    const armGroup = new THREE.Group();
    const { sleeveMats, skinMats } = createFirstPersonArmMaterials(skin);

    // Upper arm sleeve (comes from lower right towards screen)
    const sleeveGeom = new THREE.BoxGeometry(0.14, 0.17, 0.32);
    const sleeve = new THREE.Mesh(sleeveGeom, sleeveMats);
    sleeve.name = 'fp_arm_part';
    sleeve.position.set(0.06, -0.06, 0.12);
    armGroup.add(sleeve);

    // Forearm
    const forearmGeom = new THREE.BoxGeometry(0.12, 0.13, 0.26);
    const forearm = new THREE.Mesh(forearmGeom, skinMats);
    forearm.name = 'fp_arm_part';
    forearm.position.set(0.06, -0.05, -0.10);
    armGroup.add(forearm);

    // Hand & Fist
    const handGeom = new THREE.BoxGeometry(0.11, 0.11, 0.12);
    const hand = new THREE.Mesh(handGeom, skinMats);
    hand.name = 'fp_arm_part';
    hand.position.set(0.06, -0.05, -0.26);
    armGroup.add(hand);

    // 2. Attach held item into the hand
    if (!activeItem) {
      // Bare fist ready to punch
      armGroup.rotation.set(0.18, -0.25, 0.08);
    } else if (activeItem.type === 'block' && activeItem.blockType) {
      // Authentic 3D textured voxel block resting in palm (or thin framed slate for boards)
      const isBoard =
        activeItem.blockType === 'chalkboard_black' || activeItem.blockType === 'whiteboard_white';
      const blockGeom = isBoard
        ? new THREE.BoxGeometry(0.32, 0.24, 0.06)
        : new THREE.BoxGeometry(0.28, 0.28, 0.28);
      const blockMat = textureManager.getMaterial(activeItem.blockType);
      const blockMesh = new THREE.Mesh(blockGeom, blockMat);
      blockMesh.position.set(-0.04, 0.10, -0.26);
      blockMesh.rotation.set(isBoard ? 0.15 : 0.35, isBoard ? 0.45 : 0.65, -0.1);
      armGroup.add(blockMesh);
      armGroup.rotation.set(0.20, -0.22, 0.08);
    } else if (activeItem.type === 'tool') {
      // 3D Voxel Tool held in the hand's grip
      const toolGroup = new THREE.Group();
      const handleMat = new THREE.MeshLambertMaterial({ color: 0x79553a });
      const handleGeom = new THREE.BoxGeometry(0.038, 0.44, 0.038);
      const handle = new THREE.Mesh(handleGeom, handleMat);
      toolGroup.add(handle);

      const tierColor = activeItem.iconColor || '#e0e0e0';
      const isObsidianTier = activeItem.toolTier === 'obsidian' || activeItem.id.includes('obsidian');
      const isDiamondTier = activeItem.toolTier === 'diamond' || activeItem.id.includes('diamond');
      const headMat = isObsidianTier
        ? new THREE.MeshStandardMaterial({
            color: 0x3b1f5e,
            emissive: 0x9c27b0,
            emissiveIntensity: 0.55,
            roughness: 0.25,
            metalness: 0.75
          })
        : isDiamondTier
        ? new THREE.MeshStandardMaterial({
            color: tierColor,
            emissive: 0x00838f,
            emissiveIntensity: 0.25,
            roughness: 0.2,
            metalness: 0.5
          })
        : new THREE.MeshLambertMaterial({ color: tierColor });

      const isPick =
        activeItem.id.includes('pickaxe') ||
        activeItem.id === 'candy_cane_hammer' ||
        activeItem.id === 'mjolnir_thunder_hammer' ||
        activeItem.id === 'fossil_excavator_pick' ||
        activeItem.id === 'crystal_resonance_pick';
      const isAxe =
        (activeItem.id.includes('axe') || activeItem.id === 'frostbite_battleaxe') && !isPick;
      const isSword =
        activeItem.id.includes('sword') ||
        activeItem.id === 'cyber_blade' ||
        activeItem.id === 'katana_blade' ||
        activeItem.id === 'laser_saber' ||
        activeItem.id === 'brass_wrench_blade' ||
        activeItem.id === 'dino_claw_blade' ||
        activeItem.id === 'cutlass_sabre' ||
        activeItem.id === 'anubis_khopesh' ||
        activeItem.id === 'bamboo_bo_staff' ||
        activeItem.id === 'reaper_scythe' ||
        activeItem.id === 'stinger_rapier';
      const isStaff = activeItem.id === 'arcane_staff' || activeItem.id === 'flintlock_blaster';
      const isPopper = activeItem.id === 'party_popper';
      const isTrident = activeItem.id === 'sea_trident';
      const isShovel = activeItem.id.includes('shovel');
      const isHoe = activeItem.toolType === 'hoe' || activeItem.id.includes('hoe');
      const isBow = activeItem.id.includes('bow');
      const isBoat = activeItem.id.includes('boat') && activeItem.id !== 'yacht_speedboat';
      const isCar =
        activeItem.id === 'red_sports_car' ||
        activeItem.id === 'blue_police_car' ||
        activeItem.id === 'bumper_kart' ||
        activeItem.id === 'moon_rover';
      const isBroom = activeItem.id === 'magic_broom';
      const isCruise = activeItem.id === 'luxury_cruise_ship' || activeItem.id === 'yacht_speedboat';
      const isBucket = activeItem.id.includes('bucket');
      const isFlintSteel = activeItem.id === 'flint_and_steel';

      if (isPick) {
        // Pickaxe curved double-sided head
        const pickCross = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.36), headMat);
        pickCross.position.set(0, 0.20, 0);
        toolGroup.add(pickCross);
        const pickTip1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.08), headMat);
        pickTip1.position.set(0, 0.16, 0.19);
        toolGroup.add(pickTip1);
        const pickTip2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.08), headMat);
        pickTip2.position.set(0, 0.16, -0.19);
        toolGroup.add(pickTip2);
      } else if (isTrident) {
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.045), headMat);
        shaft.position.y = 0.08;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.24), headMat);
        bar.position.y = 0.36;
        const pMid = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.05), headMat);
        pMid.position.y = 0.46;
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.04), headMat);
        pL.position.set(0, 0.43, -0.10);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.04), headMat);
        pR.position.set(0, 0.43, 0.10);
        toolGroup.add(shaft, bar, pMid, pL, pR);
      } else if (isAxe) {
        // Broad Axe blade
        const axeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.16), headMat);
        axeBlade.position.set(0, 0.16, 0.07);
        toolGroup.add(axeBlade);
      } else if (isHoe) {
        // Classic L-shaped Hoe blade
        const hoeHead = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.22), headMat);
        hoeHead.position.set(0, 0.20, 0.08);
        toolGroup.add(hoeHead);
        const hoeTip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.05), headMat);
        hoeTip.position.set(0, 0.14, 0.17);
        toolGroup.add(hoeTip);
      } else if (isSword) {
        // Crossguard + long blade
        const isKatana = activeItem.id === 'katana_blade';
        const isCyber = activeItem.id === 'cyber_blade';
        const isDragon = activeItem.id === 'dragonfire_sword';
        const isLaser = activeItem.id === 'laser_saber';
        const guard = new THREE.Mesh(
          new THREE.BoxGeometry(isKatana ? 0.11 : 0.16, 0.04, isKatana ? 0.08 : 0.06),
          new THREE.MeshLambertMaterial({ color: isObsidianTier || isDragon || isKatana ? 0xffca28 : 0x424242 })
        );
        guard.position.y = 0.05;
        toolGroup.add(guard);
        const bladeMat = isCyber
          ? new THREE.MeshBasicMaterial({ color: 0x22d3ee })
          : isDragon
          ? new THREE.MeshBasicMaterial({ color: 0xff6b2b })
          : isLaser
          ? new THREE.MeshBasicMaterial({ color: 0xe879f9 })
          : headMat;
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(isKatana ? 0.03 : 0.04, isKatana ? 0.62 : 0.52, isKatana ? 0.055 : 0.09),
          bladeMat
        );
        blade.position.y = isKatana ? 0.36 : 0.31;
        toolGroup.add(blade);
        const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), headMat);
        pommel.position.y = -0.22;
        toolGroup.add(pommel);
      } else if (isStaff) {
        const longShaft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.58, 0.045), handleMat);
        longShaft.position.y = 0.08;
        const ring = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.09), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
        ring.position.y = 0.36;
        const orb = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshBasicMaterial({ color: 0xe879f9 }));
        orb.position.y = 0.44;
        toolGroup.add(longShaft, ring, orb);
      } else if (isPopper) {
        toolGroup.remove(handle);
        const cone = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.11), new THREE.MeshLambertMaterial({ color: 0xf97316 }));
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        stripe.position.y = 0.05;
        toolGroup.add(cone, stripe);
      } else if (isBroom) {
        toolGroup.remove(handle);
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.48), new THREE.MeshLambertMaterial({ color: 0x78350f }));
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
        band.position.z = 0.16;
        const bristle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 0.18), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
        bristle.position.z = 0.26;
        toolGroup.add(shaft, band, bristle);
      } else if (isShovel) {
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.15), headMat);
        scoop.position.y = 0.22;
        toolGroup.add(scoop);
      } else if (isBow) {
        const bowLimb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.12), new THREE.MeshLambertMaterial({ color: 0x8d6e63 }));
        bowLimb.position.y = 0.1;
        toolGroup.add(bowLimb);
      } else if (isBoat) {
        // Miniature boat in hand
        toolGroup.remove(handle);
        const boatMat = new THREE.MeshLambertMaterial({ color: tierColor });
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.28), boatMat);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.30), boatMat);
        rim.position.y = 0.05;
        toolGroup.add(hull, rim);
      } else if (isCar) {
        // Miniature 3D sports / police / bumper / moon rover in hand
        toolGroup.remove(handle);
        const isPolice = activeItem.id === 'blue_police_car';
        const isKart = activeItem.id === 'bumper_kart';
        const isRover = activeItem.id === 'moon_rover';
        const bodyColor = isPolice ? 0x1d4ed8 : isKart ? 0xec4899 : isRover ? 0xe2e8f0 : 0xef4444;
        const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
        const cabMat = new THREE.MeshLambertMaterial({
          color: isPolice ? 0xf8fafc : isKart ? 0xfacc15 : isRover ? 0xfacc15 : 0xb91c1c
        });
        const glassMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.34), bodyMat);
        chassis.position.y = 0.04;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.16), cabMat);
        cabin.position.set(0, 0.11, 0.01);
        const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.055, 0.17), glassMat);
        windshield.position.set(0, 0.11, 0.01);
        toolGroup.add(chassis, cabin, windshield);
        for (const wx of [-0.10, 0.10]) {
          for (const wz of [-0.11, 0.11]) {
            const w = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.07), wheelMat);
            w.position.set(wx, 0.02, wz);
            toolGroup.add(w);
          }
        }
        if (isPolice) {
          const redBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
          redBar.position.set(-0.035, 0.16, 0.01);
          const blueBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
          blueBar.position.set(0.035, 0.16, 0.01);
          toolGroup.add(redBar, blueBar);
        } else {
          const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.02, 0.05), wheelMat);
          spoiler.position.set(0, 0.11, 0.15);
          toolGroup.add(spoiler);
        }
      } else if (isCruise) {
        // Miniature 3D cruise ship / yacht in hand
        toolGroup.remove(handle);
        const isCruiseShip = activeItem.id === 'luxury_cruise_ship';
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.09, isCruiseShip ? 0.42 : 0.32),
          new THREE.MeshLambertMaterial({ color: isCruiseShip ? 0x1e3a8a : 0x0284c7 })
        );
        hull.position.y = 0.02;
        const superStruct = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.08, isCruiseShip ? 0.28 : 0.16),
          new THREE.MeshLambertMaterial({ color: 0xf8fafc })
        );
        superStruct.position.set(0, 0.10, 0.02);
        toolGroup.add(hull, superStruct);
        if (isCruiseShip) {
          const funnel1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
          funnel1.position.set(0, 0.17, -0.04);
          const funnel2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
          funnel2.position.set(0, 0.17, 0.06);
          toolGroup.add(funnel1, funnel2);
        } else {
          const glass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.08), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
          glass.position.set(0, 0.11, -0.05);
          toolGroup.add(glass);
        }
      } else if (isBucket) {
        toolGroup.remove(handle);
        const metalMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.18), metalMat);
        toolGroup.add(body);
        if (activeItem.id === 'water_bucket' || activeItem.id === 'lava_bucket') {
          const fillColor = activeItem.id === 'water_bucket' ? 0x2563eb : 0xf97316;
          const fill = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.04, 0.14),
            new THREE.MeshBasicMaterial({ color: fillColor })
          );
          fill.position.y = 0.095;
          toolGroup.add(fill);
        }
      } else if (isFlintSteel) {
        toolGroup.remove(handle);
        const steel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.05), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
        const flint = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 0.05), new THREE.MeshLambertMaterial({ color: 0x334155 }));
        flint.position.set(0.07, -0.02, 0);
        toolGroup.add(steel, flint);
      } else {
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.08), headMat);
        head.position.y = 0.18;
        toolGroup.add(head);
      }

      toolGroup.position.set(0.06, 0.04, -0.28);
      toolGroup.rotation.set(0.4, 0.15, -0.35);
      armGroup.add(toolGroup);
      armGroup.rotation.set(0.15, -0.20, 0.08);
    } else if (activeItem.id === 'torch') {
      // 3D Torch with flaming ember held in hand
      const torchGroup = new THREE.Group();
      const torchShaft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.04), new THREE.MeshLambertMaterial({ color: 0x8d6e63 }));
      const torchHead = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.065), new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
      torchHead.position.y = 0.18;
      torchGroup.add(torchShaft);
      torchGroup.add(torchHead);
      torchGroup.position.set(0.06, 0.05, -0.26);
      torchGroup.rotation.set(0.2, 0.1, -0.1);
      armGroup.add(torchGroup);
      armGroup.rotation.set(0.18, -0.22, 0.08);
    } else if (activeItem.type === 'spawn_egg') {
      // 3D Voxel Mob Spawn Egg with spots held in hand
      const eggGroup = new THREE.Group();
      const baseMat = new THREE.MeshLambertMaterial({ color: activeItem.iconColor });
      const spotMat = new THREE.MeshLambertMaterial({ color: activeItem.eggSecondaryColor || '#ffffff' });

      const eggBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), baseMat);
      const eggTop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.11), baseMat);
      eggTop.position.y = 0.125;
      const eggBot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.12), baseMat);
      eggBot.position.y = -0.115;

      const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.02), spotMat);
      spot1.position.set(-0.03, 0.03, 0.08);
      const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.02), spotMat);
      spot2.position.set(0.04, -0.04, 0.08);
      const spot3 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.055), spotMat);
      spot3.position.set(-0.08, 0.01, -0.02);

      eggGroup.add(eggBody, eggTop, eggBot, spot1, spot2, spot3);
      eggGroup.position.set(0.04, 0.05, -0.26);
      eggGroup.rotation.set(0.15, 0.45, 0.08);
      armGroup.add(eggGroup);
      armGroup.rotation.set(0.20, -0.22, 0.08);
    } else if (activeItem.type === 'armor') {
      const armorMat = new THREE.MeshStandardMaterial({
        color: activeItem.iconColor,
        metalness: activeItem.armorMaterial === 'leather' ? 0.08 : 0.52,
        roughness: activeItem.armorMaterial === 'leather' ? 0.72 : 0.28
      });
      const armorGroup = new THREE.Group();
      if (activeItem.id === 'seraphim_halo_helmet') {
        const haloGoldMat = new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.78,
          metalness: 0.78,
          roughness: 0.2
        });
        const haloCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
        const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 22), haloGoldMat);
        outerRing.rotation.x = Math.PI / 2.6;
        const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.011, 6, 18), haloCoreMat);
        innerRing.rotation.x = Math.PI / 2.6;
        armorGroup.add(outerRing, innerRing);
      } else if (activeItem.armorSlot === 'helmet') {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), armorMat);
        armorGroup.add(cap);
      } else if (activeItem.armorSlot === 'chestplate') {
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.13), armorMat);
        const shoulderL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.13), armorMat);
        shoulderL.position.set(-0.13, 0.06, 0);
        const shoulderR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.13), armorMat);
        shoulderR.position.set(0.13, 0.06, 0);
        armorGroup.add(torso, shoulderL, shoulderR);
      } else if (activeItem.armorSlot === 'leggings') {
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.12), armorMat);
        belt.position.y = 0.09;
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.11), armorMat);
        legL.position.set(-0.055, -0.02, 0);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.11), armorMat);
        legR.position.set(0.055, -0.02, 0);
        armorGroup.add(belt, legL, legR);
      } else {
        const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.14), armorMat);
        bootL.position.set(-0.06, 0, 0);
        const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.14), armorMat);
        bootR.position.set(0.06, 0, 0);
        armorGroup.add(bootL, bootR);
      }
      armorGroup.position.set(0.03, 0.06, -0.27);
      armorGroup.rotation.set(0.25, 0.55, 0.06);
      armGroup.add(armorGroup);
      armGroup.rotation.set(0.20, -0.22, 0.08);
    } else if (activeItem.id === 'rainbow_lollipop') {
      const stick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.03), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
      const disc = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: 0xec4899 }));
      disc.position.y = 0.18;
      const lolli = new THREE.Group();
      lolli.add(stick, disc);
      lolli.position.set(0.05, 0.03, -0.26);
      lolli.rotation.set(0.2, 0.35, -0.1);
      armGroup.add(lolli);
      armGroup.rotation.set(0.20, -0.22, 0.08);
    } else if (activeItem.id === 'mana_potion') {
      const flask = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      flask.position.set(0.04, 0.04, -0.26);
      flask.rotation.set(0.15, 0.35, 0.08);
      armGroup.add(flask);
      armGroup.rotation.set(0.20, -0.22, 0.08);
    } else {
      // Food or item held in hand
      const itemMat = new THREE.MeshLambertMaterial({ color: activeItem.iconColor });
      const itemMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), itemMat);
      itemMesh.position.set(0.04, 0.04, -0.26);
      itemMesh.rotation.set(0.2, 0.4, 0.1);
      armGroup.add(itemMesh);
      armGroup.rotation.set(0.20, -0.22, 0.08);
    }

    this.heldItemAnchor.add(armGroup);
    this.heldItemMesh = armGroup;

    if (this.handLight) {
      const heldLightColors: Record<string, number> = {
        torch: 0xffb347,
        glowstone: 0xffe078,
        lantern: 0xffc05c,
        sea_lantern: 0x99f6ff,
        jack_o_lantern: 0xff9a33,
        festival_lantern_red: 0xff6e4a,
        magma_block: 0xff6e38,
        lava_bucket: 0xff5a22,
        crying_obsidian: 0xb96bff,
        enchanting_table: 0x80d8ff,
        neon_cyan_block: 0x22d3ee,
        cyber_core_block: 0xc084fc,
        cyber_blade: 0x38bdf8,
        blaze_forge_brick: 0xff6b2b,
        dragonfire_sword: 0xff5722,
        abyssal_coral_block: 0x2dd4bf,
        trident_altar_block: 0x67e8f9,
        buoy_beacon_block: 0xfbbf24,
        confetti_party_block: 0xfde047,
        starlight_prism_block: 0xc084fc,
        laser_saber: 0xe879f9,
        arcane_rune_block: 0xe879f9,
        healing_crystal_block: 0x34d399,
        arcane_staff: 0xc084fc,
        rainbow_sugar_block: 0xf472b6,
        clockwork_lantern: 0xfbbf24,
        glacial_crystal_lamp: 0x38bdf8,
        amber_resin_lamp: 0xf59e0b,
        emerald_coin_pile: 0xfde047,
        flintlock_blaster: 0xf59e0b,
        sun_disk_lantern: 0xfde047,
        anubis_khopesh: 0xfbbf24,
        paper_lantern_gold: 0xfef08a,
        soul_lantern_block: 0x38bdf8,
        reaper_scythe: 0x67e8f9,
        nectar_glow_block: 0xfbbf24,
        lightning_coil_block: 0x60a5fa,
        mjolnir_thunder_hammer: 0x38bdf8,
        prism_crystal_lamp: 0xf472b6,
        crystal_healing_tile: 0xf9a8d4,
        amethyst_greatsword: 0xc084fc
      };
      const heldKey = activeItem?.blockType || activeItem?.id || '';
      const heldLightColor = heldLightColors[heldKey];
      if (heldLightColor !== undefined) {
        this.handLight.color.setHex(heldLightColor);
        this.handLight.intensity = 3.8;
        this.handLight.distance = 6.2;
        this.handLight.decay = 1.05;
      } else {
        this.handLight.color.setHex(0xffeedd);
        this.handLight.intensity = 0.9;
        this.handLight.distance = 6;
        this.handLight.decay = 2;
      }
    }

    if (this.isBackgroundMode) {
      this.heldItemAnchor.visible = false;
      if (this.handLight) this.handLight.visible = false;
    }
  }

  public triggerSwing() {
    this.isSwinging = true;
    this.swingProgress = 0;
    soundManager.playArmSwing();
  }

  public takeDamage(amount: number, reason: string = translateText('被骷髏擊敗了')) {
    if (this.isPaused || this.stats.gameMode === 'creative' || this.isDead || this.spawnProtectionTimer > 0) return;
    const armorPts = this.getArmorDefense();
    const bypassArmor =
      reason === '掉入了虛空之中' ||
      reason === '飢餓過度體力透支' ||
      reason.includes('虛空') ||
      reason.includes('飢餓') ||
      reason === translateText('掉入了虛空之中') ||
      reason === translateText('飢餓過度體力透支');
    const hasHalo = this.hasSeraphimHalo();
    if (!bypassArmor && hasHalo && (reason.includes('岩漿') || reason === translateText('踩到熾熱的岩漿塊'))) {
      return;
    }
    const baseReduction = bypassArmor ? 0 : Math.min(0.8, armorPts * 0.04);
    const reduction = !bypassArmor && hasHalo ? Math.min(0.88, baseReduction + 0.3) : baseReduction;
    const effectiveDamage = reduction > 0 ? Math.max(1, Math.round(amount * (1 - reduction))) : amount;
    this.stats.health = Math.max(0, this.stats.health - effectiveDamage);
    this.hurtTimer = 0.4;
    soundManager.playPlayerHurt();

    if (this.stats.health <= 0) {
      this.isDead = true;
      this.deathReason = translateText(reason);
      this.velocity.set(0, 0, 0);
      this.touchMoveVector = { x: 0, y: 0 };
    }
  }

  public setSpawnPoint(x: number, y: number, z: number) {
    this.customSpawnPoint = { x, y, z };
  }

  public clearSpawnPoint() {
    this.customSpawnPoint = null;
  }

  public getBoatInput(): { forward: number; turn: number; wantsDismount: boolean } {
    let forward = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) forward += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) forward -= 0.7;
    if (Math.abs(this.touchMoveVector.y) > 0.05) forward += this.touchMoveVector.y;

    let turn = 0;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) turn += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) turn -= 1;
    if (Math.abs(this.touchMoveVector.x) > 0.05) turn += this.touchMoveVector.x;

    const wantsDismount = Boolean(
      this.keys['ShiftLeft'] ||
      this.keys['ShiftRight'] ||
      this.keys['KeyC'] ||
      this.touchSneakActive ||
      this.touchFlyDownActive
    );

    return {
      forward: Math.max(-1, Math.min(1, forward)),
      turn: Math.max(-1, Math.min(1, turn)),
      wantsDismount
    };
  }

  public respawn() {
    this.isDead = false;
    this.ridingBoatId = null;
    this.deathTilt = 0;
    this.camera.rotation.z = 0;

    let spawnPos: THREE.Vector3 | null = null;
    if (this.customSpawnPoint) {
      const { x, y, z } = this.customSpawnPoint;
      const bedBlock = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
      if (
        bedBlock === 'bed_red' ||
        bedBlock === 'bed_red_foot' ||
        bedBlock === 'bed_blue' ||
        bedBlock === 'bed_blue_foot' ||
        bedBlock === 'bed_white' ||
        bedBlock === 'bed_white_foot'
      ) {
        spawnPos = new THREE.Vector3(Math.floor(x) + 0.5, Math.floor(y) + 0.7, Math.floor(z) + 0.5);
      } else {
        this.customSpawnPoint = null;
      }
    }
    this.position = spawnPos || this.world.getSpawnPosition();
    this.velocity.set(0, 0, 0);
    this.stats.health = this.stats.maxHealth;
    this.stats.hunger = this.stats.maxHunger;
    this.touchMoveVector = { x: 0, y: 0 };
    this.touchJumpActive = false;
    this.touchSneakActive = false;
    this.keyboardSneakToggle = false;
    this.isSneaking = false;
    this.spawnProtectionTimer = 5.0; // 5 seconds of spawn invulnerability
    soundManager.playCraftSuccess();
  }

  public eatFood(item: InventoryItem): {
    ate: boolean;
    restoredHunger: number;
    restoredHealth: number;
    reason?: 'full';
  } {
    const canAlwaysEat =
      item.id === 'golden_apple' ||
      item.id === 'phoenix_apple' ||
      item.id === 'mana_potion' ||
      item.id === 'ambrosia_nectar' ||
      item.id === 'scarab_amulet_apple';
    if (
      this.stats.health < this.stats.maxHealth ||
      this.stats.hunger < this.stats.maxHunger ||
      canAlwaysEat
    ) {
      const healMap: Record<string, { hp: number; hunger: number }> = {
        apple: { hp: 4, hunger: 5 },
        bread: { hp: 5, hunger: 6 },
        porkchop: { hp: 6, hunger: 8 },
        steak: { hp: 8, hunger: 10 },
        melon_slice: { hp: 2, hunger: 3 },
        pumpkin_pie: { hp: 6, hunger: 8 },
        carrot: { hp: 3, hunger: 4 },
        potato: { hp: 2, hunger: 3 },
        golden_apple: { hp: 20, hunger: 20 },
        energy_cell: { hp: 4, hunger: 6 },
        matcha_tea: { hp: 6, hunger: 8 },
        kelp_roll: { hp: 8, hunger: 10 },
        phoenix_apple: { hp: 20, hunger: 20 },
        star_candy: { hp: 4, hunger: 8 },
        mana_potion: { hp: 12, hunger: 8 },
        rainbow_lollipop: { hp: 10, hunger: 12 },
        espresso_gear_brew: { hp: 5, hunger: 9 },
        viking_mead: { hp: 8, hunger: 10 },
        amber_drumstick: { hp: 12, hunger: 14 },
        pirate_grog: { hp: 7, hunger: 9 },
        scarab_amulet_apple: { hp: 14, hunger: 12 },
        panda_baozi: { hp: 8, hunger: 12 },
        honey_boba_tea: { hp: 10, hunger: 10 },
        pumpkin_latte: { hp: 7, hunger: 10 },
        vampire_candy_corn: { hp: 5, hunger: 7 },
        honey_jar_drink: { hp: 10, hunger: 10 },
        royal_jelly_bread: { hp: 12, hunger: 14 },
        ambrosia_nectar: { hp: 16, hunger: 16 },
        rock_candy_shard: { hp: 6, hunger: 9 }
      };
      const gain = healMap[item.id] || { hp: 4, hunger: 5 };
      const prevHealth = this.stats.health;
      const prevHunger = this.stats.hunger;
      this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + gain.hp);
      this.stats.hunger = Math.min(this.stats.maxHunger, this.stats.hunger + gain.hunger);
      const restoredHealth = Math.max(0, this.stats.health - prevHealth);
      const restoredHunger = Math.max(0, this.stats.hunger - prevHunger);

      this.hungerTimer = 0;
      this.triggerEatAnimation();
      soundManager.playEating();

      // Deduct 1 item in survival mode only (infinite in creative)
      if (this.stats.gameMode === 'survival') {
        item.count -= 1;
        if (item.count <= 0) {
          this.inventory[this.stats.activeHotbarIndex] = null;
        }
      }
      this.updateHeldItemMesh();
      return {
        ate: true,
        restoredHunger,
        restoredHealth
      };
    }

    return {
      ate: false,
      restoredHunger: 0,
      restoredHealth: 0,
      reason: 'full'
    };
  }

  public eatCakeSlice(): {
    ate: boolean;
    restoredHunger: number;
    restoredHealth: number;
    reason?: 'full';
  } {
    if (this.stats.health < this.stats.maxHealth || this.stats.hunger < this.stats.maxHunger) {
      const prevHealth = this.stats.health;
      const prevHunger = this.stats.hunger;
      this.stats.hunger = Math.min(this.stats.maxHunger, this.stats.hunger + 3);
      this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + 2);
      this.hungerTimer = 0;
      this.triggerEatAnimation();
      soundManager.playEating();
      return {
        ate: true,
        restoredHunger: Math.max(0, this.stats.hunger - prevHunger),
        restoredHealth: Math.max(0, this.stats.health - prevHealth)
      };
    }
    return {
      ate: false,
      restoredHunger: 0,
      restoredHealth: 0,
      reason: 'full'
    };
  }

  public addItemToInventory(itemId: string, count: number = 1): boolean {
    const def = ITEM_DEFINITIONS[itemId];
    if (!def) return false;

    let remaining = count;

    // 1. Stack into existing
    for (let i = 0; i < this.inventory.length; i++) {
      const slot = this.inventory[i];
      if (slot && slot.id === itemId && slot.count < slot.maxStack) {
        const space = slot.maxStack - slot.count;
        const add = Math.min(space, remaining);
        slot.count += add;
        remaining -= add;
        if (remaining <= 0) break;
      }
    }

    // 2. Put in first empty slot
    if (remaining > 0) {
      for (let i = 0; i < this.inventory.length; i++) {
        if (!this.inventory[i]) {
          this.inventory[i] = {
            ...def,
            count: remaining
          };
          remaining = 0;
          break;
        }
      }
    }

    this.updateHeldItemMesh();
    return remaining === 0;
  }

  public deductActiveItem(count: number = 1) {
    if (this.stats.gameMode === 'creative') return;
    const active = this.getActiveItem();
    if (!active) return;
    active.count -= count;
    if (active.count <= 0) {
      this.inventory[this.stats.activeHotbarIndex] = null;
    }
    this.updateHeldItemMesh();
  }

  public rotateLook(deltaX: number, deltaY: number, sensitivity: number = 0.0035) {
    this.yaw -= deltaX * sensitivity;
    this.pitch -= deltaY * sensitivity;
    const maxPitch = Math.PI / 2 - 0.05;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  }

  public update(delta: number) {
    if (this.isPaused || this.isBackgroundMode) {
      this.velocity.set(0, 0, 0);
      this.touchMoveVector = { x: 0, y: 0 };
      this.camera.position.set(this.position.x, this.position.y + 1.62, this.position.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;
      this.camera.rotation.z = 0;

      // Ensure hand & body visibility are hidden in background panorama mode
      if (this.isBackgroundMode) {
        this.wasBackgroundMode = true;
        this.heldItemAnchor.visible = false;
        if (this.handLight) this.handLight.visible = false;
        if (this.thirdPersonMesh) this.thirdPersonMesh.visible = false;
      }
      return;
    }

    // 10-second Bed Sleeping Camera Animation Pose
    if (this.sleepPose?.active) {
      this.velocity.set(0, 0, 0);
      this.touchMoveVector = { x: 0, y: 0 };
      this.heldItemAnchor.visible = false;
      if (this.handLight) this.handLight.visible = false;
      if (this.thirdPersonMesh) this.thirdPersonMesh.visible = false;
      this.camera.position.set(this.sleepPose.x, this.sleepPose.y, this.sleepPose.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.sleepPose.yaw;
      this.camera.rotation.x = this.sleepPose.pitch;
      this.camera.rotation.z = this.sleepPose.roll;
      return;
    }

    // Death state animation
    if (this.isDead) {
      this.deathTilt = Math.min(Math.PI / 3, this.deathTilt + delta * 2.5);
      this.velocity.x = 0;
      this.velocity.z = 0;
      if (!this.isGrounded && this.position.y > -18) {
        this.velocity.y -= 22 * delta;
        this.applyPlayerCollision(delta);
      } else {
        this.velocity.y = 0;
      }

      this.camera.position.set(this.position.x, this.position.y + 0.35, this.position.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;
      this.camera.rotation.z = this.deathTilt;
      return;
    }

    // Track continuous halo animation clock
    this.haloElapsed += delta;

    // Hurt timer countdown
    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
    }

    // Spawn protection timer countdown
    if (this.spawnProtectionTimer > 0) {
      this.spawnProtectionTimer = Math.max(0, this.spawnProtectionTimer - delta);
    }

    // Creative mode: stats always maxed out, no hunger or damage
    if (this.stats.gameMode === 'creative') {
      this.stats.health = this.stats.maxHealth;
      this.stats.hunger = this.stats.maxHunger;
      this.hungerTimer = 0;
      this.regenTimer = 0;
      this.starveTimer = 0;
    } else {
      // Survival mode: activity-aware hunger drain & regeneration
      const isHorizMoving = Math.abs(this.velocity.x) > 0.25 || Math.abs(this.velocity.z) > 0.25;
      let drainRate = 0.85;
      if (this.isSprinting && isHorizMoving && !this.isFlying) drainRate += 1.65;
      if (this.isInWater && isHorizMoving) drainRate += 0.85;
      if (this.isSwinging) drainRate += 0.75;
      this.hungerTimer += delta * drainRate;
      if (this.hungerTimer >= 20) {
        this.hungerTimer = 0;
        this.stats.hunger = Math.max(0, this.stats.hunger - 1);
      }

      // Natural regeneration when well fed (hunger >= 18)
      if (this.stats.hunger >= 18 && this.stats.health < this.stats.maxHealth) {
        this.regenTimer += delta;
        if (this.regenTimer >= 3.5) {
          this.regenTimer = 0;
          this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + 1);
          this.regenHealCount += 1;
          if (this.regenHealCount >= 2) {
            this.regenHealCount = 0;
            this.stats.hunger = Math.max(0, this.stats.hunger - 1);
          }
        }
      } else {
        this.regenTimer = 0;
      }

      // Starvation damage when hunger is 0
      if (this.stats.hunger === 0) {
        this.starveTimer += delta;
        if (this.starveTimer >= 4) {
          this.starveTimer = 0;
          this.takeDamage(1, translateText('飢餓過度體力透支'));
        }
      } else {
        this.starveTimer = 0;
      }
    }

    // Calculate movement vector based on camera yaw (zero allocations)
    const forward = this._forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const right = this._right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    const moveDir = this._moveDir.set(0, 0, 0);
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveDir.add(forward);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveDir.sub(forward);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveDir.add(right);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveDir.sub(right);

    // Add mobile touch virtual joystick vector
    if (this.touchMoveVector.y !== 0) {
      moveDir.addScaledVector(forward, this.touchMoveVector.y);
    }
    if (this.touchMoveVector.x !== 0) {
      moveDir.addScaledVector(right, this.touchMoveVector.x);
    }

    if (moveDir.lengthSq() > 1) {
      moveDir.normalize();
    }

    // Check water & ladder immersion
    const footBlockType = this.world.getBlock(this.position.x, this.position.y + 0.2, this.position.z);
    const waistBlockType = this.world.getBlock(this.position.x, this.position.y + 0.9, this.position.z);
    this.isInWater = footBlockType === 'water' || waistBlockType === 'water';
    const isOnLadder = footBlockType === 'ladder' || waistBlockType === 'ladder';
    const underfootBlock = this.getUnderfootBlockType();

    const keyboardSneakHeld = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);
    const effectiveSneak = keyboardSneakHeld || this.keyboardSneakToggle || this.touchSneakActive;
    const keyboardSprintHeld = Boolean(this.keys['ControlLeft'] || this.keys['ControlRight']);
    const effectiveSprint = !effectiveSneak && (keyboardSprintHeld || this.isSprinting || this.touchSprintActive);
    this.isSneaking = effectiveSneak;
    this.isSprinting = effectiveSprint;

    // Speed calculation + Soul Sand / Ice surface modifiers
    let baseSpeed = 4.5;
    if (this.isFlying) {
      baseSpeed = 12.0;
    } else if (this.isInWater) {
      baseSpeed = 2.6;
    } else if (effectiveSneak) {
      baseSpeed = 1.35;
    } else if (effectiveSprint && moveDir.lengthSq() > 0.1) {
      baseSpeed = 6.2;
    }

    if (!this.isFlying && !this.isInWater && this.isGrounded) {
      if (underfootBlock === 'soul_sand') {
        baseSpeed *= 0.55;
      } else if (underfootBlock === 'ice' || underfootBlock === 'packed_ice') {
        baseSpeed *= 1.28;
      } else if (underfootBlock === 'slippery_glacier_pad') {
        baseSpeed *= 1.85;
      } else if (underfootBlock === 'pollen_carpet_pad') {
        baseSpeed *= 1.75;
      } else if (underfootBlock === 'speed_boost_pad') {
        baseSpeed *= 2.3;
      }
    }

    if (this.stats.gameMode === 'survival' && this.hasSeraphimHalo() && this.stats.health < this.stats.maxHealth) {
      this.haloRegenTimer += delta;
      if (this.haloRegenTimer >= 2.2) {
        this.haloRegenTimer = 0;
        this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + 1);
      }
    } else {
      this.haloRegenTimer = 0;
    }

    if (this.hasSeraphimHalo() && !this.isFlying) {
      baseSpeed *= 1.22;
    }

    if (
      this.stats.gameMode === 'survival' &&
      this.stats.health < this.stats.maxHealth &&
      (underfootBlock === 'healing_crystal_block' ||
        footBlockType === 'healing_crystal_block' ||
        underfootBlock === 'crystal_healing_tile' ||
        footBlockType === 'crystal_healing_tile')
    ) {
      this.crystalHealTimer += delta;
      if (this.crystalHealTimer >= 1.8) {
        this.crystalHealTimer = 0;
        this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + 1);
      }
    } else {
      this.crystalHealTimer = 0;
    }

    if (this.magmaHurtCooldown > 0) {
      this.magmaHurtCooldown -= delta;
    }
    if (
      !this.hasSeraphimHalo() &&
      !this.isFlying &&
      this.isGrounded &&
      !effectiveSneak &&
      underfootBlock === 'magma_block' &&
      this.magmaHurtCooldown <= 0
    ) {
      this.magmaHurtCooldown = 0.9;
      this.takeDamage(1, translateText('踩到熾熱的岩漿塊'));
    }

    // Dynamic Camera FOV boost during sprint (classic warp effect)
    const targetFov = (effectiveSprint && moveDir.lengthSq() > 0.1 && !this.isFlying) ? 84 : 75;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, delta * 10);
      this.camera.updateProjectionMatrix();
    }

    const wantsJump = this.keys['Space'] || this.touchJumpActive;
    const wantsSneak = effectiveSneak || this.touchFlyDownActive;

    // Stand up or cancel active emote smoothly if player moves/jumps/mines
    if (this.isSitting && (moveDir.lengthSq() > 0.02 || wantsJump || wantsSneak || this.isSwinging || this.isFlying || this.isInWater)) {
      this.isSitting = false;
    }
    if (this.activeEmote && this.isSwinging) {
      this.activeEmote = null;
    }
    if (this.activeEmote) {
      this.activeEmote.elapsed += delta;
      if (
        this.activeEmote.id === 'jump_cheer' &&
        !this.activeEmote.didSecondHop &&
        this.activeEmote.elapsed >= 0.78 &&
        !this.ridingBoatId &&
        this.isGrounded &&
        !this.isFlying
      ) {
        this.activeEmote.didSecondHop = true;
        this.velocity.y = 7.4;
        this.isGrounded = false;
      }
      if (this.activeEmote.elapsed >= this.activeEmote.duration) {
        this.activeEmote = null;
      }
    }

    const prevPosX = this.position.x;
    const prevPosZ = this.position.z;
    const prevVelY = this.velocity.y;
    const prevGrounded = this.wasGrounded;
    const prevInWater = this.wasInWater;

    if (this.ridingBoatId) {
      // Mounted inside boat: boat controller handles horizontal & vertical placement
      this.velocity.set(0, 0, 0);
      this.isGrounded = true;
      this.isFlying = false;
    } else if (this.isFlying) {
      // Creative Fly Mode - zero phasing through blocks!
      this.velocity.x = moveDir.x * baseSpeed;
      this.velocity.z = moveDir.z * baseSpeed;
      this.velocity.y = 0;
      if (wantsJump || this.touchFlyUpActive) this.velocity.y = baseSpeed;
      if (wantsSneak) this.velocity.y = -baseSpeed;

      this.applyPlayerCollision(delta);
    } else if (isOnLadder) {
      // Ladder Climbing Physics
      this.velocity.x = moveDir.x * 2.8;
      this.velocity.z = moveDir.z * 2.8;
      if (wantsJump || moveDir.lengthSq() > 0.05) {
        this.velocity.y = 4.2;
      } else if (wantsSneak) {
        this.velocity.y = 0;
      } else {
        this.velocity.y = -2.2;
      }
      this.applyPlayerCollision(delta);
    } else if (this.isInWater) {
      // Water Physics: Buoyant floating & swimming
      this.velocity.x = moveDir.x * baseSpeed;
      this.velocity.z = moveDir.z * baseSpeed;

      if (wantsJump) {
        this.velocity.y = 4.0; // Swim upward
      } else if (wantsSneak) {
        this.velocity.y = -3.2; // Sink downward
      } else {
        // Slow water sink
        this.velocity.y = Math.max(-1.8, this.velocity.y - 6 * delta);
      }

      this.applyPlayerCollision(delta);
    } else {
      // Survival Gravity & Physics
      this.velocity.x = moveDir.x * baseSpeed;
      this.velocity.z = moveDir.z * baseSpeed;

      // Gravity (reduced on Moon, Cosmos, or while floating in lunar low-gravity jump)
      if (this.lowGravityTimer > 0) {
        this.lowGravityTimer = Math.max(0, this.lowGravityTimer - delta);
      }
      const curWorldType = this.world.currentWorldType;
      const isMoonDim = curWorldType === 'moon';
      const isCosmosDim = curWorldType === 'cosmos';
      const gravityAccel =
        this.lowGravityTimer > 0 && !this.isGrounded
          ? 10.5
          : isMoonDim
            ? 9.2
            : isCosmosDim
              ? 10.8
              : 22;
      this.velocity.y -= gravityAccel * delta;
      if ((this.hasSeraphimHalo() || isCosmosDim) && !this.isGrounded && this.velocity.y < -12.5) {
        this.velocity.y = -12.5;
      }

      // Jump (and special mod launch pads)
      if (!effectiveSneak && this.isGrounded && underfootBlock === 'bounce_pad_block') {
        this.velocity.y = 16.5;
        this.isGrounded = false;
        soundManager.playBlockPlace('slime_block');
      } else if (!effectiveSneak && this.isGrounded && underfootBlock === 'storm_cloud_pad') {
        this.velocity.y = 15.0;
        this.isGrounded = false;
        soundManager.playAetherChime();
      } else if (!effectiveSneak && this.isGrounded && underfootBlock === 'cobweb_trap_carpet') {
        this.velocity.y = 14.2;
        this.isGrounded = false;
        soundManager.playBlockPlace('wool_purple');
      } else if (!effectiveSneak && this.isGrounded && underfootBlock === 'steam_vent_pad') {
        this.velocity.y = 13.2;
        this.isGrounded = false;
        soundManager.playBlockPlace('iron_block');
      } else if (!effectiveSneak && this.isGrounded && underfootBlock === 'levitation_cloud_pad') {
        this.velocity.y = 11.5;
        this.isGrounded = false;
        soundManager.playAetherChime();
      } else if (wantsJump && this.isGrounded) {
        if (underfootBlock === 'moon_cheese_stone') {
          this.velocity.y = 12.2;
          this.lowGravityTimer = 2.6;
        } else if (isMoonDim || isCosmosDim) {
          this.velocity.y = this.hasSeraphimHalo() ? 11.6 : 10.4;
        } else {
          this.velocity.y = this.hasSeraphimHalo() ? 9.6 : 8.5;
        }
        if (this.stats.gameMode === 'survival') {
          this.hungerTimer += this.isSprinting ? 0.8 : 0.35;
        }
        if (this.isSprinting) {
          // Sprint-jump momentum boost
          this.velocity.addScaledVector(forward, 1.2);
        }
        this.isGrounded = false;
      }

      this.applyPlayerCollision(delta);

      if (this.isGrounded && this.velocity.y <= 0) {
        this.lowGravityTimer = 0;
      }

      // Slime / Marshmallow block bounce on landing
      const landedBlock = this.getUnderfootBlockType();
      if (!prevGrounded && this.isGrounded && !effectiveSneak && prevVelY < -3.0 && landedBlock === 'slime_block') {
        this.velocity.y = Math.min(13.5, Math.abs(prevVelY) * 0.88);
        this.isGrounded = false;
        soundManager.playBlockPlace('slime_block');
      } else if (!prevGrounded && this.isGrounded && !effectiveSneak && prevVelY < -2.5 && landedBlock === 'marshmallow_bounce_block') {
        this.velocity.y = Math.max(9.5, Math.min(14.5, Math.abs(prevVelY) * 0.92));
        this.isGrounded = false;
        soundManager.playBlockPlace('wool_white');
      }
    }

    // Footstep, landing & water splash sound effects
    if (this.wasBackgroundMode) {
      this.wasBackgroundMode = false;
      this.wasGrounded = this.isGrounded;
      this.wasInWater = this.isInWater;
      this.stepDistanceAccum = 0;
    } else if (delta > 0) {
      if (!prevInWater && this.isInWater) {
        soundManager.playWaterSplash(prevVelY < -4.0);
        this.stepDistanceAccum = 0;
      } else if (!prevGrounded && this.isGrounded && !this.isFlying && !this.isInWater && prevVelY < -3.2) {
        soundManager.playLanding(this.getUnderfootBlockType(), Math.abs(prevVelY));
        this.stepDistanceAccum = 0;
      }

      const movedHoriz = Math.hypot(this.position.x - prevPosX, this.position.z - prevPosZ);
      if (!this.isFlying && movedHoriz > 0.001) {
        if (this.isInWater) {
          this.stepDistanceAccum += movedHoriz;
          if (this.stepDistanceAccum >= 1.45) {
            this.stepDistanceAccum = 0;
            soundManager.playFootstep('water', {
              isSprinting: effectiveSprint,
              isSneaking: effectiveSneak
            });
          }
        } else if (this.isGrounded) {
          this.stepDistanceAccum += movedHoriz;
          const stepThreshold = effectiveSneak ? 1.85 : effectiveSprint ? 1.45 : 1.65;
          if (this.stepDistanceAccum >= stepThreshold) {
            this.stepDistanceAccum = 0;
            soundManager.playFootstep(this.getUnderfootBlockType(), {
              isSprinting: effectiveSprint,
              isSneaking: effectiveSneak
            });
          }
        }
      } else if (movedHoriz <= 0.001) {
        this.stepDistanceAccum = Math.min(this.stepDistanceAccum, 0.8);
      }

      this.wasGrounded = this.isGrounded;
      this.wasInWater = this.isInWater;
    }

    // Arm idle & walk bobbing calculations
    this.idleTimer += delta;
    const isMoving = Math.abs(this.velocity.x) > 0.1 || Math.abs(this.velocity.z) > 0.1;
    let bobX = 0;
    let bobY = 0;
    if (this.viewBobbing && this.isGrounded && isMoving) {
      this.walkDistance += delta * 9;
      bobX = Math.cos(this.walkDistance * 0.5) * 0.025;
      bobY = Math.abs(Math.sin(this.walkDistance)) * 0.025;
    }

    const idleY = Math.sin(this.idleTimer * 2.2) * 0.006;
    const baseAnchorX = 0.38;
    const baseAnchorY = -0.32;
    const baseAnchorZ = -0.6;

    let targetAnchorX = baseAnchorX + bobX;
    let targetAnchorY = baseAnchorY + bobY + idleY;
    let targetAnchorZ = baseAnchorZ;

    let rotX = 0;
    let rotY = 0;
    let rotZ = 0;

    // Place Recoil animation
    if (this.placeRecoilTimer > 0) {
      this.placeRecoilTimer -= delta;
      const recoilProg = Math.sin(Math.max(0, this.placeRecoilTimer / 0.12) * Math.PI);
      targetAnchorZ += recoilProg * 0.08;
      rotX += recoilProg * 0.25;
    }

    // Eating animation
    if (this.eatAnimationTimer > 0) {
      this.eatAnimationTimer -= delta;
      const eatProg = 1 - (this.eatAnimationTimer / 0.45);
      const eatSin = Math.sin(eatProg * Math.PI);
      targetAnchorX -= eatSin * 0.14;
      targetAnchorY += eatSin * 0.12 + Math.sin(eatProg * 30) * 0.015;
      targetAnchorZ += eatSin * 0.1;
      rotX -= eatSin * 0.2;
    }

    // Swinging / Mining animation arc
    if (this.isSwinging) {
      this.swingProgress += delta * 7.5;
      const swingSin = Math.sin(this.swingProgress * Math.PI);
      rotX -= swingSin * 0.95;
      rotY -= swingSin * 0.65;
      rotZ += swingSin * 0.35;
      targetAnchorZ += swingSin * 0.15;
      targetAnchorX -= swingSin * 0.08;
      if (this.swingProgress >= 1) {
        this.isSwinging = false;
        this.swingProgress = 0;
      }
    }

    // Emote 1st-person hand & camera offsets
    let camYawOffset = 0;
    let camPitchOffset = 0;
    let camRollOffset = 0;
    let camYOffset = 0;
    const emoteId = this.activeEmote?.id || (this.isSitting ? 'sit' : null);
    const emoteElapsed = this.activeEmote?.elapsed || 0;
    const emoteProgress = this.activeEmote ? Math.min(1, this.activeEmote.elapsed / Math.max(0.01, this.activeEmote.duration)) : 0;

    if (emoteId === 'wave') {
      const env = Math.sin(emoteProgress * Math.PI);
      const waveOsc = Math.sin(emoteElapsed * 11);
      targetAnchorX -= 0.12 * env - waveOsc * 0.13 * env;
      targetAnchorY += 0.20 * env + Math.abs(waveOsc) * 0.03 * env;
      targetAnchorZ += 0.06 * env;
      rotZ += waveOsc * 0.42 * env;
      rotX -= 0.25 * env;
    } else if (emoteId === 'clap') {
      const env = Math.sin(emoteProgress * Math.PI);
      const clapPulse = Math.abs(Math.sin(emoteElapsed * 10));
      targetAnchorX -= (0.15 + clapPulse * 0.12) * env;
      targetAnchorY += (0.05 + clapPulse * 0.04) * env;
      targetAnchorZ += 0.08 * env;
      rotY += 0.55 * env;
      rotZ -= clapPulse * 0.28 * env;
      camYOffset += clapPulse * 0.025 * env;
    } else if (emoteId === 'dance') {
      const env = Math.sin(Math.min(1, emoteProgress * 1.15) * Math.PI * 0.95);
      const beat = Math.sin(emoteElapsed * 8);
      const halfBeat = Math.sin(emoteElapsed * 4);
      targetAnchorX += Math.cos(emoteElapsed * 8) * 0.08;
      targetAnchorY += Math.abs(beat) * 0.14 + 0.04;
      rotX -= 0.35 + beat * 0.25;
      rotZ += halfBeat * 0.3;
      camYOffset += Math.abs(beat) * 0.075 * env;
      camRollOffset += halfBeat * 0.045 * env;
    } else if (emoteId === 'jump_cheer') {
      const env = Math.sin(emoteProgress * Math.PI);
      targetAnchorY += 0.24 * env;
      targetAnchorX -= 0.06 * env;
      rotX -= 0.65 * env;
      rotZ += 0.22 * env;
    } else if (emoteId === 'nod') {
      const env = Math.sin(emoteProgress * Math.PI);
      const nodWave = Math.abs(Math.sin(emoteElapsed * 6.5));
      camPitchOffset -= nodWave * 0.16 * env;
      targetAnchorY += 0.09 * env;
      targetAnchorZ += 0.05 * env;
      rotX -= 0.48 * env;
    } else if (emoteId === 'bow') {
      const env = Math.sin(emoteProgress * Math.PI);
      camPitchOffset -= 0.40 * env;
      camYOffset -= 0.25 * env;
      targetAnchorY -= 0.12 * env;
      rotX += 0.25 * env;
    } else if (emoteId === 'spin') {
      const eased = emoteProgress < 0.5
        ? 2 * emoteProgress * emoteProgress
        : 1 - Math.pow(-2 * emoteProgress + 2, 2) / 2;
      const env = Math.sin(emoteProgress * Math.PI);
      camYawOffset = eased * Math.PI * 2;
      targetAnchorX += 0.08 * env;
      targetAnchorY += 0.16 * env;
      rotZ -= 0.45 * env;
    }

    this.heldItemAnchor.position.set(targetAnchorX, targetAnchorY, targetAnchorZ);
    this.heldItemAnchor.rotation.set(rotX, rotY, rotZ);

    // Update Camera Orientation and Position
    const eyeOffset = this.isSitting ? 1.12 : this.isSneaking ? 1.28 : 1.62;
    let cameraY = this.position.y + eyeOffset + camYOffset;
    if (this.viewBobbing && this.isGrounded && isMoving && !this.isSneaking && !this.isSitting) {
      cameraY += Math.sin(this.walkDistance) * 0.04;
    }
    const eyePos = this._eyePos.set(this.position.x, cameraY, this.position.z);

    if (this.viewMode === 'first_person') {
      const showFirstPersonHand = !this.isBackgroundMode;
      this.heldItemAnchor.visible = showFirstPersonHand;
      if (this.handLight) this.handLight.visible = showFirstPersonHand && this.handLightEnabled;
      if (this.thirdPersonMesh) this.thirdPersonMesh.visible = false;

      this.camera.position.set(this.position.x, cameraY, this.position.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.yaw + camYawOffset;
      this.camera.rotation.x = Math.max(-Math.PI / 2 + 0.03, Math.min(Math.PI / 2 - 0.03, this.pitch + camPitchOffset));
      this.camera.rotation.z = camRollOffset;
    } else {
      this.heldItemAnchor.visible = false;
      if (this.handLight) this.handLight.visible = false;
      const isSeraphimBoss = Boolean(this.thirdPersonMesh?.userData?.isSeraphimBossSkin);
      if (this.thirdPersonMesh) {
        this.thirdPersonMesh.visible = !this.isBackgroundMode;
        this.thirdPersonMesh.position.copy(this.position);
        this.thirdPersonMesh.rotation.y = this.yaw;

        if (isSeraphimBoss) {
          animatePlayerVisualAccessories(this.thirdPersonMesh, this.haloElapsed);
          const bossHead = this.thirdPersonMesh.getObjectByName('head');
          if (bossHead) {
            bossHead.rotation.x = this.pitch * 0.55;
          }
          if (this.isSwinging) {
            const bladeArm = this.thirdPersonMesh.getObjectByName('blade_arm');
            if (bladeArm) {
              bladeArm.rotation.x -= Math.sin(this.swingProgress * Math.PI) * 1.15;
            }
          }
          if (emoteId === 'spin') {
            const eased = emoteProgress < 0.5
              ? 2 * emoteProgress * emoteProgress
              : 1 - Math.pow(-2 * emoteProgress + 2, 2) / 2;
            const env = Math.sin(emoteProgress * Math.PI);
            this.thirdPersonMesh.rotation.y = this.yaw + eased * Math.PI * 2;
            this.thirdPersonMesh.position.y += env * 0.16;
          } else if (emoteId === 'sit') {
            this.thirdPersonMesh.position.y = this.position.y - 0.25;
          }
        } else {
        const body = this.thirdPersonMesh.getObjectByName('player_body');
        const head = this.thirdPersonMesh.getObjectByName('player_head');
        const armL = this.thirdPersonMesh.getObjectByName('arm_l');
        const armR = this.thirdPersonMesh.getObjectByName('arm_r');
        const legL = this.thirdPersonMesh.getObjectByName('leg_l');
        const legR = this.thirdPersonMesh.getObjectByName('leg_r');

        // Reset resting transforms every frame before applying walk / emote poses
        if (body) {
          body.position.set(0, 1.04, 0);
          body.rotation.set(0, 0, 0);
        }
        if (head) {
          head.position.set(0, 1.65, 0);
          head.rotation.set(this.pitch, 0, 0);
        }
        const legSwing = isMoving ? Math.sin(this.walkDistance) * 0.65 : 0;
        if (legL) {
          legL.position.y = 0.34;
          legL.position.z = 0;
          legL.rotation.set(legSwing, 0, 0);
        }
        if (legR) {
          legR.position.y = 0.34;
          legR.position.z = 0;
          legR.rotation.set(-legSwing, 0, 0);
        }
        if (armL) {
          armL.rotation.set(-legSwing, 0, 0);
        }
        if (armR) {
          armR.rotation.set(this.isSwinging ? -Math.sin(this.swingProgress * Math.PI) * 1.3 : legSwing, 0, 0);
        }

        // Real 3rd-person full-body emote kinematics
        if (emoteId === 'wave') {
          const env = Math.sin(emoteProgress * Math.PI);
          const waveOsc = Math.sin(emoteElapsed * 11);
          if (armR) {
            armR.rotation.x = -0.35 * env;
            armR.rotation.z = (2.35 + waveOsc * 0.48) * env;
          }
          if (head) {
            head.rotation.z = waveOsc * 0.08 * env;
          }
        } else if (emoteId === 'clap') {
          const env = Math.sin(emoteProgress * Math.PI);
          const clapPulse = Math.abs(Math.sin(emoteElapsed * 10));
          if (armL) {
            armL.rotation.x = -1.15 * env;
            armL.rotation.z = (0.45 - clapPulse * 0.40) * env;
          }
          if (armR) {
            armR.rotation.x = -1.15 * env;
            armR.rotation.z = (-0.45 + clapPulse * 0.40) * env;
          }
          if (head) {
            head.rotation.x = this.pitch - clapPulse * 0.14 * env;
          }
        } else if (emoteId === 'dance') {
          const env = Math.sin(Math.min(1, emoteProgress * 1.15) * Math.PI * 0.95);
          const beat = Math.sin(emoteElapsed * 8);
          const halfBeat = Math.sin(emoteElapsed * 4);
          this.thirdPersonMesh.position.y += Math.abs(beat) * 0.08 * env;
          if (body) {
            body.rotation.z = halfBeat * 0.16 * env;
          }
          if (head) {
            head.rotation.y = halfBeat * 0.24 * env;
            head.rotation.z = -halfBeat * 0.10 * env;
          }
          if (armL) {
            armL.rotation.z = (-0.75 - beat * 0.85) * env;
            armL.rotation.x = Math.cos(emoteElapsed * 8) * 0.6 * env;
          }
          if (armR) {
            armR.rotation.z = (0.75 - beat * 0.85) * env;
            armR.rotation.x = -Math.cos(emoteElapsed * 8) * 0.6 * env;
          }
          if (legL && !isMoving) legL.rotation.x = beat * 0.55 * env;
          if (legR && !isMoving) legR.rotation.x = -beat * 0.55 * env;
        } else if (emoteId === 'jump_cheer') {
          const env = Math.sin(emoteProgress * Math.PI);
          if (armL) {
            armL.rotation.x = -2.65 * env;
            armL.rotation.z = -0.35 * env;
          }
          if (armR) {
            armR.rotation.x = -2.65 * env;
            armR.rotation.z = 0.35 * env;
          }
          if (!this.isGrounded) {
            if (legL) legL.rotation.x = 0.25;
            if (legR) legR.rotation.x = -0.25;
          }
        } else if (emoteId === 'nod') {
          const env = Math.sin(emoteProgress * Math.PI);
          const nodWave = Math.abs(Math.sin(emoteElapsed * 6.5));
          if (head) {
            head.rotation.x = this.pitch - nodWave * 0.45 * env;
          }
          if (armR) {
            armR.rotation.x = -1.25 * env;
            armR.rotation.z = 0.14 * env;
          }
        } else if (emoteId === 'bow') {
          const env = Math.sin(emoteProgress * Math.PI);
          if (body) {
            body.rotation.x = -0.58 * env;
            body.position.z = -0.10 * env;
          }
          if (head) {
            head.position.y = 1.65 - 0.18 * env;
            head.position.z = -0.28 * env;
            head.rotation.x = this.pitch - 0.50 * env;
          }
          if (armL) armL.rotation.x = -0.28 * env;
          if (armR) armR.rotation.x = -0.28 * env;
        } else if (emoteId === 'sit') {
          this.thirdPersonMesh.position.y = this.position.y - 0.42;
          if (legL) {
            legL.position.y = 0.48;
            legL.position.z = -0.22;
            legL.rotation.set(-Math.PI / 2.15, 0.08, 0);
          }
          if (legR) {
            legR.position.y = 0.48;
            legR.position.z = -0.22;
            legR.rotation.set(-Math.PI / 2.15, -0.08, 0);
          }
          if (armL) {
            armL.rotation.set(-0.48, 0, -0.12);
          }
          if (armR) {
            armR.rotation.set(-0.48, 0, 0.12);
          }
        } else if (emoteId === 'spin') {
          const eased = emoteProgress < 0.5
            ? 2 * emoteProgress * emoteProgress
            : 1 - Math.pow(-2 * emoteProgress + 2, 2) / 2;
          const env = Math.sin(emoteProgress * Math.PI);
          this.thirdPersonMesh.rotation.y = this.yaw + eased * Math.PI * 2;
          this.thirdPersonMesh.position.y += env * 0.12;
          if (armL) armL.rotation.z = -1.15 * env;
          if (armR) armR.rotation.z = 1.15 * env;
        }
        animatePlayerVisualAccessories(this.thirdPersonMesh, this.haloElapsed);
      }
      }

      // Camera third person positioning with anti-clipping voxel collision backoff
      const cosPitch = Math.cos(this.pitch);
      const lookDir = this._lookDir
        .set(
          -Math.sin(this.yaw) * cosPitch,
          Math.sin(this.pitch),
          -Math.cos(this.yaw) * cosPitch
        )
        .normalize();

      const backDist = isSeraphimBoss ? 4.8 : 3.6;
      const frontDist = isSeraphimBoss ? 3.8 : 2.8;

      if (this.viewMode === 'third_person_back') {
        const camPos = this.resolveThirdPersonCameraPos(
          eyePos,
          this._lookDirNeg.copy(lookDir).negate(),
          backDist
        );
        this.camera.position.copy(camPos);
        this.camera.lookAt(eyePos);
      } else {
        // third_person_front
        const camPos = this.resolveThirdPersonCameraPos(eyePos, lookDir, frontDist);
        this.camera.position.copy(camPos);
        this.camera.lookAt(eyePos);
      }
    }
  }

  private isCameraOccluderBlock(x: number, y: number, z: number): boolean {
    const b = this.world.getBlock(x, y, z);
    return (
      b !== 'air' &&
      b !== 'water' &&
      b !== 'heaven_portal' &&
      b !== 'tall_grass' &&
      b !== 'poppy' &&
      b !== 'dandelion' &&
      b !== 'sugar_cane' &&
      b !== 'wheat_crop' &&
      b !== 'pumpkin_crop' &&
      b !== 'melon_crop' &&
      b !== 'oak_sapling' &&
      b !== 'birch_sapling' &&
      b !== 'spruce_sapling' &&
      b !== 'sakura_sapling' &&
      b !== 'aether_sapling' &&
      b !== 'door_oak_open' &&
      b !== 'door_oak_top_open' &&
      b !== 'ladder' &&
      b !== 'torch' &&
      b !== 'cobweb'
    );
  }

  private resolveThirdPersonCameraPos(
    eyePos: THREE.Vector3,
    rayDir: THREE.Vector3,
    maxDist: number
  ): THREE.Vector3 {
    let safeDist = maxDist;
    const step = 0.08;
    const pad = 0.15;
    for (let d = 0.10; d <= maxDist; d += step) {
      const cx = eyePos.x + rayDir.x * d;
      const cy = eyePos.y + rayDir.y * d;
      const cz = eyePos.z + rayDir.z * d;
      const blocked =
        this.isCameraOccluderBlock(cx, cy, cz) ||
        this.isCameraOccluderBlock(cx + pad, cy, cz) ||
        this.isCameraOccluderBlock(cx - pad, cy, cz) ||
        this.isCameraOccluderBlock(cx, cy + pad, cz) ||
        this.isCameraOccluderBlock(cx, cy - pad, cz) ||
        this.isCameraOccluderBlock(cx, cy, cz + pad) ||
        this.isCameraOccluderBlock(cx, cy, cz - pad);
      if (blocked) {
        safeDist = Math.max(0.0, d - 0.22);
        break;
      }
    }
    return eyePos.clone().addScaledVector(rayDir, safeDist);
  }

  private isSolidBlock(x: number, y: number, z: number): boolean {
    const b = this.world.getBlock(x, y, z);
    return (
      b !== 'air' &&
      b !== 'water' &&
      b !== 'heaven_portal' &&
      b !== 'tall_grass' &&
      b !== 'poppy' &&
      b !== 'dandelion' &&
      b !== 'sugar_cane' &&
      b !== 'wheat_crop' &&
      b !== 'pumpkin_crop' &&
      b !== 'melon_crop' &&
      b !== 'oak_sapling' &&
      b !== 'birch_sapling' &&
      b !== 'spruce_sapling' &&
      b !== 'sakura_sapling' &&
      b !== 'aether_sapling' &&
      b !== 'door_oak_open' &&
      b !== 'door_oak_top_open' &&
      b !== 'ladder' &&
      b !== 'torch'
    );
  }

  // Check if an AABB intersects any solid voxel in the world
  private intersectsSolidVoxel(
    minX: number, maxX: number,
    minY: number, maxY: number,
    minZ: number, maxZ: number
  ): boolean {
    const x0 = Math.floor(minX);
    const x1 = Math.floor(maxX - 0.0001);
    const y0 = Math.floor(minY);
    const y1 = Math.floor(maxY - 0.0001);
    const z0 = Math.floor(minZ);
    const z1 = Math.floor(maxZ - 0.0001);

    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          if (this.isSolidBlock(x, y, z)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private hasGroundUnderfoot(px: number, pz: number, py: number): boolean {
    const checkY = Math.floor(py - 0.05);
    const r = 0.28;
    return (
      this.isSolidBlock(px, checkY, pz) ||
      this.isSolidBlock(px - r, checkY, pz - r) ||
      this.isSolidBlock(px + r, checkY, pz - r) ||
      this.isSolidBlock(px - r, checkY, pz + r) ||
      this.isSolidBlock(px + r, checkY, pz + r)
    );
  }

  private getUnderfootBlockType(): BlockType {
    const px = this.position.x;
    const pz = this.position.z;
    const checkY = Math.floor(this.position.y - 0.05);
    const r = 0.28;
    const points: [number, number][] = [
      [px, pz],
      [px - r, pz - r],
      [px + r, pz - r],
      [px - r, pz + r],
      [px + r, pz + r]
    ];
    for (const [x, z] of points) {
      const b = this.world.getBlock(x, checkY, z);
      if (b !== 'air' && b !== 'water') {
        return b;
      }
    }
    return 'stone';
  }

  private applyPlayerCollision(delta: number) {
    const r = 0.3; // player collision half-width (0.6x0.6 horizontal footprint)
    const h = this.isSneaking ? 1.5 : 1.8;

    // Void abyss damage
    if (this.position.y < -25) {
      if (!this.isDead) {
        this.takeDamage(100, translateText('掉入了虛空之中'));
      }
      this.velocity.set(0, 0, 0);
      this.position.y = -25;
      return;
    }

    // Anti-stuck safeguard: if player is ever embedded inside solid blocks, resolve to nearest air space
    if (this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, this.position.y + 0.05, this.position.y + h - 0.05, this.position.z - r, this.position.z + r)) {
      const candidates = [
        [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 2, 0]
      ];
      let resolved = false;
      for (const [ox, oy, oz] of candidates) {
        const testX = this.position.x + ox * 0.6;
        const testY = this.position.y + oy * 0.6;
        const testZ = this.position.z + oz * 0.6;
        if (!this.intersectsSolidVoxel(testX - r, testX + r, testY, testY + h, testZ - r, testZ + r)) {
          this.position.set(testX, testY, testZ);
          this.velocity.set(0, 0, 0);
          resolved = true;
          break;
        }
      }
      if (!resolved) {
        for (let oy = 1; oy <= 14; oy++) {
          const testY = Math.floor(this.position.y) + oy;
          if (!this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, testY, testY + h, this.position.z - r, this.position.z + r)) {
            this.position.set(this.position.x, testY, this.position.z);
            this.velocity.set(0, 0, 0);
            break;
          }
        }
      }
    }

    // Sub-stepping to completely prevent tunneling through walls at any speed (sprinting, flying, falling)
    const maxSpeed = Math.max(Math.abs(this.velocity.x), Math.abs(this.velocity.y), Math.abs(this.velocity.z));
    const maxDisp = maxSpeed * delta;
    const subSteps = Math.max(1, Math.min(6, Math.ceil(maxDisp / 0.12)));
    const subDelta = delta / subSteps;

    for (let step = 0; step < subSteps; step++) {
      this.resolveSingleSubStep(subDelta, r, h);
    }
  }

  private resolveSingleSubStep(subDelta: number, r: number, h: number) {
    const EPSILON = 0.001;

    // 1. Vertical Movement (Y-axis)
    const dy = this.velocity.y * subDelta;
    if (dy !== 0) {
      const targetY = this.position.y + dy;
      if (dy < 0) {
        // Falling down
        if (this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, targetY, targetY + h, this.position.z - r, this.position.z + r)) {
          // Find the highest solid block top that collided
          let highestTop = Math.floor(targetY) + 1.0;
          const x0 = Math.floor(this.position.x - r);
          const x1 = Math.floor(this.position.x + r - 0.0001);
          const z0 = Math.floor(this.position.z - r);
          const z1 = Math.floor(this.position.z + r - 0.0001);
          const checkY = Math.floor(targetY);
          for (let x = x0; x <= x1; x++) {
            for (let z = z0; z <= z1; z++) {
              if (this.isSolidBlock(x, checkY, z)) {
                highestTop = Math.max(highestTop, checkY + 1.0);
              }
            }
          }
          this.position.y = highestTop;
          this.velocity.y = 0;
          this.isGrounded = true;
        } else {
          this.position.y = targetY;
          this.isGrounded = false;
        }
      } else {
        // Jumping / Flying up (Ceiling check)
        if (this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, targetY, targetY + h, this.position.z - r, this.position.z + r)) {
          const ceilingY = Math.floor(targetY + h);
          this.position.y = ceilingY - h - EPSILON;
          this.velocity.y = 0;
        } else {
          this.position.y = targetY;
        }
      }
    } else {
      // Check if still grounded
      this.isGrounded = this.hasGroundUnderfoot(this.position.x, this.position.z, this.position.y);
    }

    // 2. Sneaking Ledge Safety Check (Cannot fall off edges while crouching)
    let moveX = this.velocity.x * subDelta;
    let moveZ = this.velocity.z * subDelta;

    if (this.isSneaking && this.isGrounded && !this.isInWater && !this.isFlying) {
      if (!this.hasGroundUnderfoot(this.position.x + moveX, this.position.z, this.position.y)) {
        moveX = 0;
        this.velocity.x = 0;
      }
      if (!this.hasGroundUnderfoot(this.position.x, this.position.z + moveZ, this.position.y)) {
        moveZ = 0;
        this.velocity.z = 0;
      }
    }

    // 3. Horizontal Movement (X-axis) - flush clamping against solid blocks + Auto-Jump
    let hitWall = false;
    if (moveX !== 0) {
      const targetX = this.position.x + moveX;
      // Slight vertical inset (0.05 to h - 0.05) to avoid floor/ceiling grazing issues
      if (!this.intersectsSolidVoxel(targetX - r, targetX + r, this.position.y + 0.05, this.position.y + h - 0.05, this.position.z - r, this.position.z + r)) {
        this.position.x = targetX;
      } else {
        hitWall = true;
        // Collided with wall on X
        if (moveX > 0) {
          const wallBlockX = Math.floor(targetX + r);
          this.position.x = wallBlockX - r - EPSILON;
        } else {
          const wallBlockX = Math.floor(targetX - r);
          this.position.x = wallBlockX + 1.0 + r + EPSILON;
        }
        this.velocity.x = 0;

        if (
          this.autoJumpEnabled &&
          this.isGrounded &&
          !this.isSneaking &&
          !this.isFlying &&
          !this.isInWater &&
          !this.intersectsSolidVoxel(targetX - r, targetX + r, this.position.y + 1.05, this.position.y + 1.05 + h, this.position.z - r, this.position.z + r) &&
          !this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, this.position.y + h, this.position.y + h + 0.95, this.position.z - r, this.position.z + r)
        ) {
          this.velocity.y = 8.4;
          this.isGrounded = false;
        }
      }
    }

    // 4. Horizontal Movement (Z-axis) - flush clamping against solid blocks + Auto-Jump
    if (moveZ !== 0) {
      const targetZ = this.position.z + moveZ;
      if (!this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, this.position.y + 0.05, this.position.y + h - 0.05, targetZ - r, targetZ + r)) {
        this.position.z = targetZ;
      } else {
        // Collided with wall on Z
        if (moveZ > 0) {
          const wallBlockZ = Math.floor(targetZ + r);
          this.position.z = wallBlockZ - r - EPSILON;
        } else {
          const wallBlockZ = Math.floor(targetZ - r);
          this.position.z = wallBlockZ + 1.0 + r + EPSILON;
        }
        this.velocity.z = 0;

        if (
          !hitWall &&
          this.autoJumpEnabled &&
          this.isGrounded &&
          !this.isSneaking &&
          !this.isFlying &&
          !this.isInWater &&
          !this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, this.position.y + 1.05, this.position.y + 1.05 + h, targetZ - r, targetZ + r) &&
          !this.intersectsSolidVoxel(this.position.x - r, this.position.x + r, this.position.y + h, this.position.y + h + 0.95, this.position.z - r, this.position.z + r)
        ) {
          this.velocity.y = 8.4;
          this.isGrounded = false;
        }
      }
    }
  }

  public getLookDirection(): THREE.Vector3 {
    this.camera.getWorldDirection(this._worldDirScratch);
    return this._worldDirScratch;
  }

  public getEyePosition(): THREE.Vector3 {
    return this._camPosScratch.copy(this.camera.position);
  }
}
