export type BlockType =
  | 'air'
  | 'grass'
  | 'dirt'
  | 'stone'
  | 'cobblestone'
  | 'mossy_cobblestone'
  | 'deepslate'
  | 'wood'
  | 'planks'
  | 'leaves'
  | 'birch_wood'
  | 'birch_planks'
  | 'birch_leaves'
  | 'spruce_wood'
  | 'spruce_planks'
  | 'spruce_leaves'
  | 'oak_sapling'
  | 'birch_sapling'
  | 'spruce_sapling'
  | 'sakura_sapling'
  | 'aether_sapling'
  | 'tall_grass'
  | 'poppy'
  | 'dandelion'
  | 'sugar_cane'
  | 'sand'
  | 'gravel'
  | 'clay'
  | 'ice'
  | 'packed_ice'
  | 'moss_block'
  | 'coal_ore'
  | 'coal_block'
  | 'iron_ore'
  | 'iron_block'
  | 'gold_ore'
  | 'gold_block'
  | 'lapis_ore'
  | 'lapis_block'
  | 'emerald_ore'
  | 'diamond_ore'
  | 'diamond_block'
  | 'redstone_ore'
  | 'redstone_block'
  | 'obsidian'
  | 'crying_obsidian'
  | 'netherrack'
  | 'nether_brick'
  | 'soul_sand'
  | 'magma_block'
  | 'end_stone'
  | 'prismarine'
  | 'sea_lantern'
  | 'bone_block'
  | 'slime_block'
  | 'sponge'
  | 'tnt'
  | 'crafting_table'
  | 'furnace'
  | 'chest'
  | 'door_oak'
  | 'door_oak_top'
  | 'door_oak_open'
  | 'door_oak_top_open'
  | 'fence_oak'
  | 'iron_bars'
  | 'ladder'
  | 'bed_red'
  | 'bed_red_foot'
  | 'bed_blue'
  | 'bed_blue_foot'
  | 'bed_white'
  | 'bed_white_foot'
  | 'jukebox'
  | 'enchanting_table'
  | 'anvil'
  | 'water'
  | 'lava'
  | 'brick'
  | 'glass'
  | 'torch'
  | 'glowstone'
  | 'hay_block'
  | 'bookshelf'
  | 'farmland'
  | 'wheat_crop'
  | 'pumpkin'
  | 'melon_block'
  | 'pumpkin_crop'
  | 'melon_crop'
  | 'wool_white'
  | 'wool_red'
  | 'wool_blue'
  | 'wool_yellow'
  | 'wool_green'
  | 'aether_grass'
  | 'aether_dirt'
  | 'aether_wood'
  | 'golden_leaves'
  | 'cloud_block'
  | 'emerald_block'
  | 'snow_block'
  | 'cactus'
  | 'sandstone'
  | 'mud'
  | 'stone_bricks'
  | 'chiseled_stone'
  | 'lantern'
  | 'quartz_block'
  | 'terracotta'
  | 'oak_pillar'
  | 'tinted_glass'
  | 'chalkboard_black'
  | 'whiteboard_white'
  | 'globe_block'
  | 'microscope_block'
  | 'telescope_block'
  | 'chemistry_table'
  | 'periodic_chart_block'
  | 'dna_model_block'
  | 'solar_model_block'
  | 'abacus_block'
  | 'robot_kit_block'
  | 'easel_block'
  | 'compass_table'
  | 'music_metronome_block'
  | 'festival_lantern_red'
  | 'sakura_blossom_block'
  | 'jack_o_lantern'
  | 'turkey_feast_block'
  | 'christmas_gift_block'
  | 'festive_tree_leaves'
  | 'bedrock'
  | 'granite'
  | 'diorite'
  | 'andesite'
  | 'smooth_stone'
  | 'mossy_stone_bricks'
  | 'cracked_stone_bricks'
  | 'mycelium'
  | 'podzol'
  | 'red_sand'
  | 'red_sandstone'
  | 'cobweb'
  | 'jungle_wood'
  | 'jungle_planks'
  | 'jungle_leaves'
  | 'acacia_wood'
  | 'acacia_planks'
  | 'acacia_leaves'
  | 'dark_oak_wood'
  | 'dark_oak_planks'
  | 'dark_oak_leaves'
  | 'wool_orange'
  | 'wool_magenta'
  | 'wool_light_blue'
  | 'wool_lime'
  | 'wool_pink'
  | 'wool_gray'
  | 'wool_light_gray'
  | 'wool_cyan'
  | 'wool_purple'
  | 'wool_brown'
  | 'wool_black'
  | 'dispenser'
  | 'note_block'
  | 'piston'
  | 'sticky_piston'
  | 'redstone_lamp'
  | 'ender_chest'
  | 'beacon'
  | 'mob_spawner'
  | 'end_portal_frame'
  | 'heaven_portal_frame_eye'
  | 'heaven_portal'
  | 'purpur_block'
  | 'purpur_pillar'
  | 'nether_quartz_ore'
  | 'red_nether_brick'
  | 'nether_wart_block'
  | 'prismarine_bricks'
  | 'dark_prismarine'
  | 'brown_mushroom_block'
  | 'red_mushroom_block'
  | 'cake'
  | 'command_block'
  | 'observer'
  | 'hopper'
  | 'dropper'
  | 'neon_cyan_block'
  | 'cyber_core_block'
  | 'plasma_glass'
  | 'tatami_mat'
  | 'shoji_screen'
  | 'bamboo_block'
  | 'dragon_scale_block'
  | 'blaze_forge_brick'
  | 'ruby_ore'
  | 'abyssal_coral_block'
  | 'trident_altar_block'
  | 'asphalt_road_block'
  | 'road_guardrail_block'
  | 'harbor_pier_wood'
  | 'buoy_beacon_block'
  | 'bounce_pad_block'
  | 'speed_boost_pad'
  | 'confetti_party_block'
  | 'moon_cheese_stone'
  | 'starlight_prism_block'
  | 'nebula_crystal_glass'
  | 'arcane_rune_block'
  | 'healing_crystal_block'
  | 'levitation_cloud_pad'
  | 'strawberry_wafer_block'
  | 'rainbow_sugar_block'
  | 'marshmallow_bounce_block'
  | 'brass_gear_block'
  | 'steam_vent_pad'
  | 'clockwork_lantern'
  | 'frost_brick_block'
  | 'glacial_crystal_lamp'
  | 'slippery_glacier_pad'
  | 'fossil_limestone_block'
  | 'amber_resin_lamp'
  | 'volcanic_basalt_brick'
  | 'pirate_treasure_chest_block'
  | 'ship_cannon_block'
  | 'emerald_coin_pile'
  | 'pharaoh_hieroglyph_stone'
  | 'sun_disk_lantern'
  | 'turquoise_scarab_tile'
  | 'panda_plush_block'
  | 'paper_lantern_gold'
  | 'jade_bamboo_tile'
  | 'haunted_purple_brick'
  | 'soul_lantern_block'
  | 'cobweb_trap_carpet'
  | 'honeycomb_gold_block'
  | 'nectar_glow_block'
  | 'pollen_carpet_pad'
  | 'marble_olympus_pillar'
  | 'lightning_coil_block'
  | 'storm_cloud_pad'
  | 'amethyst_geode_block'
  | 'prism_crystal_lamp'
  | 'crystal_healing_tile';

export type BoardColorMode = 'black' | 'white';
export type BoardSize = 'slate' | 'poster' | 'board';

export interface BoardMetadata {
  text: string;
  colorMode: BoardColorMode;
  size: BoardSize;
  facing: 0 | 1 | 2 | 3; // 0: +Z, 1: +X, 2: -Z, 3: -X
  locked?: boolean;
}

export type BiomeType =
  | 'plains'
  | 'forest'
  | 'desert'
  | 'snow'
  | 'swamp'
  | 'mountains'
  | 'heaven'
  | 'sun'
  | 'moon'
  | 'cosmos';

export interface BlockDefinition {
  id: BlockType;
  name: string;
  hardness: number;
  transparent?: boolean;
  emissive?: boolean;
  dropItem: string;
  dropCount: number;
}

export type MobType =
  | 'skeleton'
  | 'rabbit'
  | 'villager'
  | 'creeper'
  | 'zombie'
  | 'cow'
  | 'pig'
  | 'sheep'
  | 'chicken'
  | 'wolf'
  | 'spider'
  | 'enderman'
  | 'iron_golem'
  | 'seraphim'
  | 'sun_god'
  | 'moon_god'
  | 'cosmic_god'
  | 'solar_sprite'
  | 'phoenix'
  | 'moon_rabbit'
  | 'lunar_wisp'
  | 'star_jelly'
  | 'astral_sentinel';

export interface InventoryItem {
  id: string;
  name: string;
  count: number;
  maxStack: number;
  type: 'block' | 'tool' | 'material' | 'spawn_egg' | 'armor';
  blockType?: BlockType;
  toolType?: 'pickaxe' | 'axe' | 'sword' | 'shovel' | 'hoe';
  toolTier?: 'wood' | 'stone' | 'iron' | 'diamond' | 'obsidian';
  damage?: number;
  armorSlot?: 'helmet' | 'chestplate' | 'leggings' | 'boots';
  armorMaterial?: 'leather' | 'iron' | 'gold' | 'diamond';
  defense?: number;
  spawnMobType?: MobType;
  eggSecondaryColor?: string;
  iconColor: string;
  iconSymbol?: string;
  requiredMod?: string;
}

export interface Recipe {
  id: string;
  name: string;
  result: {
    id: string;
    count: number;
  };
  ingredients: {
    id: string;
    count: number;
  }[];
  pattern?: string[];
  key?: Record<string, string>;
  requiresTable?: boolean;
  category: 'tools' | 'decor' | 'blocks' | 'materials' | 'survival';
  description: string;
  requiredMod?: string;
}

export type WeatherType = 'clear' | 'rain' | 'thunder';

export interface WeatherState {
  current: WeatherType;
  durationLeft: number;
  rainIntensity: number; // 0 to 1
  isLightning: boolean;
}

export interface MobEntity {
  id: string;
  type: MobType;
  profession?: 'farmer' | 'librarian' | 'weaponsmith' | 'cleric';
  trades?: {
    id: string;
    inputItem: string;
    inputCount: number;
    outputItem: string;
    outputCount: number;
  }[];
  position: { x: number; y: number; z: number };
  rotationY: number;
  velocity: { x: number; y: number; z: number };
  health: number;
  maxHealth: number;
  state: 'idle' | 'wander' | 'chase' | 'flee' | 'attack' | 'hurt';
  stateTimer: number;
  target?: { x: number; y: number; z: number };
  attackCooldown: number;
  hurtCooldown: number;
  isGrounded: boolean;
  bossTitle?: string;
  bossPhase?: number;
  bossAttackTimer?: number;
  bossAuraAngle?: number;
}

export interface VillagerTrade {
  id: string;
  costItem: string;
  costCount: number;
  giveItem: string;
  giveCount: number;
  description: string;
}

export interface CharacterSkin {
  id: string;
  name: string;
  description: string;
  gender?: 'female' | 'male' | 'neutral';
  hairStyle?: 'short' | 'spiky' | 'bob' | 'long' | 'ponytail' | 'twintails' | 'samurai_bun' | 'hood';
  bodyStyle?:
    | 'standard'
    | 'tunic'
    | 'hoodie'
    | 'armor'
    | 'dress'
    | 'skirt'
    | 'kimono'
    | 'kimono_female'
    | 'kimono_male';
  outerwearStyle?: 'none' | 'jacket' | 'trench' | 'haori' | 'cardigan';
  outerwearColor?: string;
  headwearStyle?:
    | 'none'
    | 'cap'
    | 'beanie'
    | 'wizard_hat'
    | 'kitsune_mask'
    | 'kasa'
    | 'flower_crown'
    | 'headphones'
    | 'cat_ears';
  headwearColor?: string;
  eyeStyle?: 'auto' | 'classic' | 'anime' | 'cool';
  facialHair?: 'none' | 'goatee' | 'full_beard';
  hairColor: string;
  skinColor: string;
  shirtColor: string;
  pantsColor: string;
  shoesColor: string;
  eyeColor: string;
  accentColor?: string;
  isDeluxe?: boolean;
  isSeasonal?: boolean;
  festivalId?: string;
  curriculumRelated?: boolean;
  courseSubject?: string;
  costPoints?: number;
  badge?: string;
  accessories?: {
    hasCrown?: boolean;
    hasSeraphWings?: boolean;
    hasOphanimWheel?: boolean;
    hasShoulderPads?: boolean;
    hasCape?: boolean;
    hasVisor?: boolean;
    hasHorns?: boolean;
    hasRabbitEars?: boolean;
    hasHairRibbon?: boolean;
    hasScarf?: boolean;
    hasGlasses?: boolean;
    hasBackpack?: boolean;
    hasRealisticBust?: boolean;
    isRealisticStyle?: boolean;
    ribbonColor?: string;
    skirtColor?: string;
    capeColor?: string;
    shoulderColor?: string;
    visorColor?: string;
    scarfColor?: string;
    backpackColor?: string;
    glowColor?: string;
  };
}

export interface PlayerStats {
  health: number;
  maxHealth: number;
  hunger: number;
  maxHunger: number;
  armor?: number;
  maxArmor?: number;
  score: number;
  activeHotbarIndex: number;
  gameMode: 'survival' | 'creative';
}

export type WorldType = 'default' | 'flat' | 'mountains' | 'heaven' | 'fusion' | 'sun' | 'moon' | 'cosmos';

export interface WorldSaveData {
  id: string;
  version: number;
  name: string;
  gameMode: 'survival' | 'creative';
  difficulty?: 'peaceful' | 'easy' | 'normal' | 'hard';
  worldType: WorldType;
  seed: number;
  createdAt: string;
  savedAt: string;
  timeOfDay: number; // 0.0 to 1.0 (0=dawn, 0.25=noon, 0.5=dusk, 0.75=midnight)
  weather: WeatherType;
  player: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
    health: number;
    hunger?: number;
    inventory: (InventoryItem | null)[];
    armor?: (InventoryItem | null)[];
    gameMode?: 'survival' | 'creative';
  };
  modifiedBlocks: { [coordKey: string]: BlockType };
  customWorldId?: string;
  enabledMods?: string[];
  texturePackId?: string;
  cloudSynced?: boolean;
}

export type AppLanguage = 'zh-TW' | 'zh-CN' | 'en' | 'ja' | 'ko' | 'es' | 'fr' | 'de';

export type MusicTrackId =
  | 'sakura_garden'
  | 'calm_piano'
  | 'adventure_sky'
  | 'starlight_ambient'
  | 'retro_chiptune'
  | 'midnight_needle';

export interface GameSettings {
  language?: AppLanguage;
  playerName?: string;
  fov: number; // 60 to 105, default 75
  renderDistance: number; // 2 to 6 chunks, default 5
  masterVolume: number; // 0 to 100, default 80
  musicVolume: number; // 0 to 100, default 60
  musicEnabled: boolean; // default true
  musicTrack?: MusicTrackId; // selected BGM track
  showClouds: boolean; // default true
  skinId: string; // default 'steve'
  texturePackId?: string; // active texture pack
  mouseSensitivity: number; // 50 to 200, default 100
  difficulty: 'peaceful' | 'easy' | 'normal';
  showCoordinates: boolean;
  viewBobbing: boolean;
  isMobileMode: boolean;
  dynamicFXEnabled?: boolean;
  graphicsPreset?: 'fancy' | 'fast';
  shadowsEnabled?: boolean;
  handLightEnabled?: boolean;
  viewMode?: 'first_person' | 'third_person_back' | 'third_person_front';
  educationMode?: boolean;
  studioIntroEnabled?: boolean; // default true
  studioIntroColor?: string;
  introAudioEnabled?: boolean; // default true
  touchControlScheme?: 'dpad' | 'joystick_aim' | 'joystick_tap'; // default 'dpad'
  touchButtonSize?: number; // 80 to 140, default 100
  uiButtonScale?: number; // 80 to 150, default 100
  autoJump?: boolean; // default true
  swapJumpAndSneak?: boolean; // default false
  splitControls?: boolean; // default false
  showFps?: boolean; // default false
}

// ==========================================
// Minecraft Marketplace (市集) Types
// ==========================================
export type MarketplaceCategory =
  | 'all'
  | 'mods'
  | 'festival_blocks'
  | 'worlds'
  | 'skins'
  | 'textures'
  | 'mashups'
  | 'perks';

export interface MarketplaceItem {
  id: string;
  title: string;
  category: MarketplaceCategory;
  priceMinecoins: number;
  originalPrice?: number;
  isFree?: boolean;
  creator: string;
  rating: number; // e.g. 4.9
  downloadCount: string; // e.g. '1.2M'
  thumbnail: string;
  badge?: string;
  description: string;
  features: string[];
  worldType?: WorldType;
  customWorldId?: string;
  worldSeed?: number;
  gameMode?: 'survival' | 'creative';
  skinId?: string;
  texturePackId?: string;
  festivalId?: string;
  modId?: string;
  blockGrants?: { id: BlockType; count: number }[];
  googlePlaySku?: string;
  priceNT?: number;
}

export interface TexturePackDefinition {
  id: string;
  name: string;
  description: string;
  creator: string;
  icon: string;
  style: 'classic' | 'retro8bit' | 'celestial' | 'gothic' | 'cartoon_anime';
}

// ==========================================
// Multiplayer Server Types (伺服器與多人連線)
// ==========================================
export interface GameServerInfo {
  id: string;
  name: string;
  ip: string;
  motd: string;
  worldType: WorldType;
  gameMode: 'survival' | 'creative';
  seed: number;
  maxPlayers: number;
  onlineCount: number;
  ping: number;
  isOfficial?: boolean;
  isPrivate?: boolean;
  roomCode?: string;
  creatorName?: string;
  icon: string;
  tags: string[];
}

export interface RemotePlayer {
  id: string;
  firebaseUid?: string;
  name: string;
  skinId: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  health: number;
  isSwinging?: boolean;
  isSneaking?: boolean;
  isFlying?: boolean;
  rtcConnected?: boolean;
  heldItemId?: string;
  ping?: number;
  score?: number;
}

export type PlayerInteractionAction = 'wave' | 'attack' | 'gift';

export type PlayerEmoteId =
  | 'wave'
  | 'clap'
  | 'dance'
  | 'jump_cheer'
  | 'nod'
  | 'bow'
  | 'sit'
  | 'spin';

export interface ServerChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  isSystem?: boolean;
}
