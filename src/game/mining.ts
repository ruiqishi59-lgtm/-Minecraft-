import { BlockType, InventoryItem } from '../types';

export interface MiningCalculation {
  breakTime: number; // in seconds
  canHarvest: boolean; // whether the block drops item / resource
  dropItemId: string | null;
  dropCount: number;
  harvestNotice?: string;
}

/**
 * Calculates breaking time and harvestability based on Minecraft rules.
 * Hand mining vs Tool mining (pickaxe, axe, shovel, etc.)
 */
export function getBlockDisplayName(blockType: BlockType): string {
  const map: Record<string, string> = {
    grass: '草地方塊',
    dirt: '泥土',
    stone: '石頭',
    cobblestone: '鵝卵石',
    mossy_cobblestone: '青苔鵝卵石',
    deepslate: '深板岩',
    wood: '橡木原木',
    leaves: '橡木樹葉',
    planks: '橡木木板',
    birch_wood: '白樺原木',
    birch_planks: '白樺木板',
    birch_leaves: '白樺樹葉',
    spruce_wood: '杉木原木',
    spruce_planks: '杉木木板',
    spruce_leaves: '杉木樹葉',
    oak_sapling: '橡木樹苗',
    birch_sapling: '白樺樹苗',
    spruce_sapling: '杉木樹苗',
    sakura_sapling: '櫻花樹苗',
    aether_sapling: '天界樹苗',
    tall_grass: '草叢',
    poppy: '罌粟花',
    dandelion: '蒲公英',
    sugar_cane: '甘蔗',
    golden_leaves: '黃金樹葉',
    sand: '沙子',
    gravel: '砂礫',
    clay: '黏土方塊',
    ice: '冰塊',
    packed_ice: '藍冰磚',
    moss_block: '青苔方塊',
    glass: '玻璃',
    brick: '紅磚塊',
    coal_ore: '煤炭礦石',
    coal_block: '煤炭方塊',
    iron_ore: '鐵礦石',
    iron_block: '鐵方塊',
    gold_ore: '金礦石',
    gold_block: '金方塊',
    lapis_ore: '青金石礦石',
    lapis_block: '青金石方塊',
    emerald_ore: '綠寶石礦石',
    emerald_block: '綠寶石方塊',
    diamond_ore: '鑽石礦石',
    diamond_block: '鑽石方塊',
    redstone_ore: '紅石礦石',
    redstone_block: '紅石方塊',
    obsidian: '黑曜石',
    crying_obsidian: '哭泣的黑曜石',
    netherrack: '地獄石',
    nether_brick: '地獄磚塊',
    soul_sand: '靈魂沙',
    magma_block: '岩漿塊',
    end_stone: '終界石',
    prismarine: '海磷石',
    sea_lantern: '海燈籠',
    bone_block: '骨頭方塊',
    slime_block: '史萊姆方塊',
    sponge: '吸水海綿',
    tnt: 'TNT 炸藥',
    crafting_table: '工作台',
    furnace: '石質熔爐',
    chest: '儲物箱',
    door_oak: '橡木門',
    door_oak_top: '橡木門',
    door_oak_open: '橡木門',
    door_oak_top_open: '橡木門',
    fence_oak: '橡木柵欄',
    iron_bars: '鐵欄杆',
    ladder: '梯子',
    bed_red: '紅色床鋪',
    bed_red_foot: '紅色床鋪',
    bed_blue: '藍色床鋪',
    bed_blue_foot: '藍色床鋪',
    bed_white: '白色床鋪',
    bed_white_foot: '白色床鋪',
    jukebox: '唱片機',
    enchanting_table: '附魔台',
    anvil: '鐵砧',
    bedrock: '基岩',
    bookshelf: '書架',
    torch: '火把',
    farmland: '耕地',
    wheat_crop: '小麥農作物',
    pumpkin: '南瓜',
    melon_block: '西瓜方塊',
    pumpkin_crop: '南瓜幼苗',
    melon_crop: '西瓜幼苗',
    wool_white: '白色羊毛',
    wool_red: '紅色羊毛',
    wool_blue: '藍色羊毛',
    wool_yellow: '黃色羊毛',
    wool_green: '綠色羊毛',
    hay_block: '乾草捆',
    glowstone: '螢光石',
    cloud_block: '雲朵方塊',
    aether_grass: '天堂草地',
    aether_dirt: '天堂泥土',
    aether_wood: '天堂神木',
    snow_block: '雪方塊',
    cactus: '仙人掌',
    sandstone: '砂岩',
    mud: '泥巴',
    stone_bricks: '裝飾石磚',
    chiseled_stone: '浮雕石磚',
    lantern: '照明燈籠',
    quartz_block: '平滑石英塊',
    terracotta: '紅陶磚瓦',
    oak_pillar: '雕紋木柱',
    globe_block: '地球儀',
    microscope_block: '光學顯微鏡',
    telescope_block: '天文望遠鏡',
    chemistry_table: '元素實驗桌',
    periodic_chart_block: '元素週期表',
    dna_model_block: 'DNA 雙螺旋模型',
    solar_model_block: '太陽系儀',
    abacus_block: '算盤計算台',
    robot_kit_block: '程式機器人模組',
    easel_block: '美術畫架',
    compass_table: '羅盤測繪台',
    music_metronome_block: '節拍器音樂台',
    tinted_glass: '彩繪玻璃',
    chalkboard_black: '教育版黑板',
    whiteboard_white: '教育版白板',
    festival_lantern_red: '新春大紅燈籠',
    sakura_blossom_block: '春櫻落花方塊',
    jack_o_lantern: '萬聖南瓜燈',
    turkey_feast_block: '感恩豐收金秋禮箱',
    christmas_gift_block: '聖誕驚喜禮物盒',
    festive_tree_leaves: '冬青彩燈雪杉',
    granite: '花崗岩',
    diorite: '閃長岩',
    andesite: '安山岩',
    smooth_stone: '平滑石塊',
    mossy_stone_bricks: '青苔石磚',
    cracked_stone_bricks: '裂紋石磚',
    mycelium: '菌絲土',
    podzol: '灰化土',
    red_sand: '紅沙',
    red_sandstone: '紅砂岩',
    cobweb: '蜘蛛網',
    jungle_wood: '叢林原木',
    jungle_planks: '叢林木板',
    jungle_leaves: '叢林樹葉',
    acacia_wood: '相思原木',
    acacia_planks: '相思木板',
    acacia_leaves: '相思樹葉',
    dark_oak_wood: '黑橡原木',
    dark_oak_planks: '黑橡木板',
    dark_oak_leaves: '黑橡樹葉',
    wool_orange: '橙色羊毛',
    wool_magenta: '洋紅羊毛',
    wool_light_blue: '淺藍羊毛',
    wool_lime: '萊姆羊毛',
    wool_pink: '粉紅羊毛',
    wool_gray: '灰色羊毛',
    wool_light_gray: '淺灰羊毛',
    wool_cyan: '青色羊毛',
    wool_purple: '紫色羊毛',
    wool_brown: '棕色羊毛',
    wool_black: '黑色羊毛',
    dispenser: '發射器',
    note_block: '音符盒',
    piston: '活塞',
    sticky_piston: '黏性活塞',
    redstone_lamp: '紅石燈',
    ender_chest: '終界箱',
    beacon: '烽火台',
    mob_spawner: '生怪磚',
    end_portal_frame: '天界傳送之門',
    heaven_portal_frame_eye: '天界傳送之門（已鑲眼）',
    heaven_portal: '天界傳送門',
    purpur_block: '紫珀方塊',
    purpur_pillar: '紫珀柱',
    nether_quartz_ore: '地獄石英礦',
    red_nether_brick: '紅地獄磚',
    nether_wart_block: '地獄疙瘩塊',
    prismarine_bricks: '海磷磚',
    dark_prismarine: '暗海磷石',
    brown_mushroom_block: '棕色蘑菇方塊',
    red_mushroom_block: '紅色蘑菇方塊',
    cake: '鮮奶油蛋糕',
    command_block: '指令方塊',
    observer: '偵測器',
    hopper: '漏斗',
    dropper: '投擲器',
    neon_cyan_block: '青藍霓虹磚',
    cyber_core_block: '量子能量核心',
    plasma_glass: '電漿強化玻璃',
    tatami_mat: '和室榻榻米',
    shoji_screen: '和紙障子屏風',
    bamboo_block: '翠竹建築塊',
    dragon_scale_block: '黑曜龍鱗磚',
    blaze_forge_brick: '烈焰鍛造磚',
    ruby_ore: '深紅寶石礦',
    abyssal_coral_block: '深海珊瑚晶磚',
    trident_altar_block: '海神祭壇燈柱',
    asphalt_road_block: '瀝青車道柏油塊',
    road_guardrail_block: '公路反光護欄塊',
    harbor_pier_wood: '港口防滑柚木甲板',
    buoy_beacon_block: '航道發光浮標燈',
    bounce_pad_block: '彈跳彈簧墊',
    speed_boost_pad: '極速衝刺跑道',
    confetti_party_block: '彩色派對禮花箱',
    moon_cheese_stone: '月球起司低重力岩',
    starlight_prism_block: '星光稜鏡能源塊',
    nebula_crystal_glass: '星雲水晶玻璃',
    arcane_rune_block: '秘法符文石碑',
    healing_crystal_block: '翡翠治癒水晶',
    levitation_cloud_pad: '懸浮魔法雲墊',
    strawberry_wafer_block: '草莓夾心威化磚',
    rainbow_sugar_block: '彩虹方糖燈塊',
    marshmallow_bounce_block: '棉花糖彈跳軟墊',
    brass_gear_block: '黃銅齒輪方塊',
    steam_vent_pad: '高壓蒸汽彈跳閥門',
    clockwork_lantern: '發條琥珀燈籠',
    frost_brick_block: '寒冰雕紋石磚',
    glacial_crystal_lamp: '極光冰晶燈塊',
    slippery_glacier_pad: '極速冰霜滑道',
    fossil_limestone_block: '恐龍化石石灰岩',
    amber_resin_lamp: '遠古琥珀發光磚',
    volcanic_basalt_brick: '火山玄武岩磚',
    pirate_treasure_chest_block: '海盜黃金寶藏箱塊',
    ship_cannon_block: '黑火藥艦砲方塊',
    emerald_coin_pile: '閃耀金幣寶石磚',
    pharaoh_hieroglyph_stone: '法老聖書體砂岩',
    sun_disk_lantern: '太陽神拉聖輝磚',
    turquoise_scarab_tile: '聖甲蟲青金琉璃磚',
    panda_plush_block: '呆萌熊貓抱枕方塊',
    paper_lantern_gold: '暖光紙燈籠方塊',
    jade_bamboo_tile: '翡翠竹編地板磚',
    haunted_purple_brick: '幽靈紫磚壁壘',
    soul_lantern_block: '鬼火幽藍魂燈方塊',
    cobweb_trap_carpet: '女巫魔法彈力網墊',
    honeycomb_gold_block: '六角黃金蜂巢磚',
    nectar_glow_block: '花蜜柔光結晶燈',
    pollen_carpet_pad: '蒲公英花蜜加速墊',
    marble_olympus_pillar: '奧林帕斯白玉神柱',
    lightning_coil_block: '特斯拉閃電線圈燈',
    storm_cloud_pad: '雷雲急躍踏板',
    amethyst_geode_block: '紫水晶晶洞岩',
    prism_crystal_lamp: '虹彩水晶共鳴燈',
    crystal_healing_tile: '粉晶舒緩回血磚'
  };
  return map[blockType] || '方塊';
}

export function calculateBlockMining(
  blockType: BlockType,
  heldItem: InventoryItem | null,
  gameMode: 'survival' | 'creative'
): MiningCalculation {
  // Creative mode: instant break, no drops
  if (gameMode === 'creative') {
    return {
      breakTime: 0,
      canHarvest: false,
      dropItemId: null,
      dropCount: 0
    };
  }

  const toolType = heldItem?.toolType;
  const toolTier = heldItem?.toolTier || 'wood';
  const toolId = heldItem?.id || '';

  // Multipliers based on tool tier
  const tierSpeedMultiplier =
    toolTier === 'obsidian' || toolId.includes('obsidian')
      ? 12.0
      : toolTier === 'diamond' || toolId.includes('diamond')
      ? 8.0
      : toolTier === 'iron' || toolId.includes('iron')
      ? 6.0
      : toolTier === 'stone' || toolId.includes('stone')
      ? 4.0
      : 2.0;

  switch (blockType) {
    // 1. Instantly/rapidly hand-breakable blocks & leaves & plants
    case 'leaves': {
      const r = Math.random();
      const drop = r < 0.2 ? 'oak_sapling' : r < 0.35 ? 'apple' : 'leaves';
      return {
        breakTime: 0.25,
        canHarvest: true,
        dropItemId: drop,
        dropCount: 1
      };
    }

    case 'birch_leaves': {
      const drop = Math.random() < 0.25 ? 'birch_sapling' : 'birch_leaves';
      return {
        breakTime: 0.25,
        canHarvest: true,
        dropItemId: drop,
        dropCount: 1
      };
    }

    case 'spruce_leaves':
    case 'jungle_leaves':
    case 'acacia_leaves':
    case 'dark_oak_leaves': {
      const sapling = blockType === 'spruce_leaves' ? 'spruce_sapling' : 'oak_sapling';
      const drop = Math.random() < 0.25 ? sapling : blockType;
      return {
        breakTime: 0.25,
        canHarvest: true,
        dropItemId: drop,
        dropCount: 1
      };
    }

    case 'golden_leaves': {
      const r = Math.random();
      const drop = r < 0.2 ? 'aether_sapling' : r < 0.32 ? 'apple' : 'golden_leaves';
      return {
        breakTime: 0.25,
        canHarvest: true,
        dropItemId: drop,
        dropCount: 1
      };
    }

    case 'tall_grass': {
      const dropSeed = Math.random() < 0.45;
      return {
        breakTime: 0.08,
        canHarvest: dropSeed,
        dropItemId: dropSeed ? 'wheat_seeds' : null,
        dropCount: 1
      };
    }

    case 'poppy':
    case 'dandelion':
    case 'sugar_cane':
    case 'oak_sapling':
    case 'birch_sapling':
    case 'spruce_sapling':
    case 'sakura_sapling':
    case 'aether_sapling':
      return {
        breakTime: 0.08,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };

    case 'wheat_crop':
      return {
        breakTime: 0.1,
        canHarvest: true,
        dropItemId: Math.random() < 0.35 ? 'wheat_seeds' : 'wheat',
        dropCount: Math.floor(Math.random() * 2) + 1
      };

    case 'pumpkin_crop':
      return {
        breakTime: 0.1,
        canHarvest: true,
        dropItemId: 'pumpkin_seeds',
        dropCount: 1
      };

    case 'melon_crop':
      return {
        breakTime: 0.1,
        canHarvest: true,
        dropItemId: 'melon_seeds',
        dropCount: 1
      };

    case 'slime_block':
      return {
        breakTime: 0.12,
        canHarvest: true,
        dropItemId: 'slime_block',
        dropCount: 1
      };

    case 'torch':
      return {
        breakTime: 0.05,
        canHarvest: true,
        dropItemId: 'torch',
        dropCount: 1
      };

    case 'cloud_block':
      return {
        breakTime: 0.35,
        canHarvest: true,
        dropItemId: 'cloud_block',
        dropCount: 1
      };

    case 'festival_lantern_red':
    case 'sakura_blossom_block':
    case 'jack_o_lantern':
    case 'turkey_feast_block':
    case 'christmas_gift_block':
    case 'festive_tree_leaves':
      return {
        breakTime: 0.35,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };

    // 2. Soft blocks (Dirt, Grass, Sand, Gravel, Clay, Soul Sand, Moss, Sponge)
    case 'dirt':
    case 'grass':
    case 'sand':
    case 'gravel':
    case 'clay':
    case 'soul_sand':
    case 'moss_block':
    case 'sponge':
    case 'farmland':
    case 'aether_dirt':
    case 'aether_grass':
    case 'snow_block':
    case 'cactus':
    case 'sandstone':
    case 'red_sand':
    case 'red_sandstone':
    case 'mycelium':
    case 'podzol':
    case 'mud': {
      const isShovel = toolType === 'shovel' || toolId.includes('shovel');
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      let breakTime = 0.75;
      if (blockType === 'snow_block') {
        breakTime = isShovel ? 0.1 : 0.35;
      } else if (blockType === 'cactus') {
        breakTime = 0.25;
      } else if (blockType === 'sandstone' || blockType === 'red_sandstone') {
        breakTime = isPickaxe ? Math.max(0.2, 1.6 / tierSpeedMultiplier) : 2.5;
      } else {
        breakTime = isShovel ? Math.max(0.12, 0.75 / tierSpeedMultiplier) : 0.75;
      }
      let dropId: string = blockType;
      if (blockType === 'grass' || blockType === 'mycelium' || blockType === 'podzol') dropId = 'dirt';
      if (blockType === 'aether_grass') dropId = 'aether_dirt';
      if (blockType === 'farmland') dropId = 'dirt';
      if (blockType === 'gravel' && Math.random() < 0.25) dropId = 'flint';

      return {
        breakTime,
        canHarvest: true,
        dropItemId: dropId,
        dropCount: 1
      };
    }

    // Pumpkins & Melons & Wool & Beds
    case 'pumpkin':
      return {
        breakTime: toolType === 'axe' ? 0.35 : 0.9,
        canHarvest: true,
        dropItemId: 'pumpkin',
        dropCount: 1
      };

    case 'melon_block':
      return {
        breakTime: toolType === 'axe' ? 0.35 : 0.9,
        canHarvest: true,
        dropItemId: 'melon_slice',
        dropCount: 3 + Math.floor(Math.random() * 3)
      };

    case 'wool_white':
    case 'wool_red':
    case 'wool_blue':
    case 'wool_yellow':
    case 'wool_green':
    case 'wool_orange':
    case 'wool_magenta':
    case 'wool_light_blue':
    case 'wool_lime':
    case 'wool_pink':
    case 'wool_gray':
    case 'wool_light_gray':
    case 'wool_cyan':
    case 'wool_purple':
    case 'wool_brown':
    case 'wool_black':
    case 'nether_wart_block':
    case 'cobweb':
    case 'cake':
      return {
        breakTime: blockType === 'cobweb' ? 1.2 : 0.55,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };

    case 'bed_red':
    case 'bed_red_foot':
    case 'bed_blue':
    case 'bed_blue_foot':
    case 'bed_white':
    case 'bed_white_foot':
      return {
        breakTime: 0.4,
        canHarvest: true,
        dropItemId: blockType.endsWith('_foot') ? blockType.slice(0, -5) : blockType,
        dropCount: 1
      };

    // 3. Wooden blocks (Logs, Planks, Doors, Chests, Fences, Ladders, Bookshelves)
    case 'wood':
    case 'birch_wood':
    case 'spruce_wood':
    case 'jungle_wood':
    case 'acacia_wood':
    case 'dark_oak_wood':
    case 'aether_wood':
    case 'planks':
    case 'birch_planks':
    case 'spruce_planks':
    case 'jungle_planks':
    case 'acacia_planks':
    case 'dark_oak_planks':
    case 'bookshelf':
    case 'oak_pillar':
    case 'chest':
    case 'door_oak':
    case 'door_oak_top':
    case 'door_oak_open':
    case 'door_oak_top_open':
    case 'fence_oak':
    case 'ladder':
    case 'jukebox':
    case 'note_block':
    case 'brown_mushroom_block':
    case 'red_mushroom_block':
    case 'chalkboard_black':
    case 'whiteboard_white':
    case 'globe_block':
    case 'microscope_block':
    case 'telescope_block':
    case 'chemistry_table':
    case 'periodic_chart_block':
    case 'dna_model_block':
    case 'solar_model_block':
    case 'abacus_block':
    case 'robot_kit_block':
    case 'easel_block':
    case 'compass_table':
    case 'music_metronome_block': {
      const isAxe = toolType === 'axe' || toolId.includes('axe');
      const isBoard = blockType === 'chalkboard_black' || blockType === 'whiteboard_white';
      const breakTime = isBoard
        ? isAxe
          ? 0.25
          : 0.65
        : isAxe
        ? Math.max(0.28, 2.2 / tierSpeedMultiplier)
        : 2.0;
      let dropId: string = blockType;
      if (blockType === 'bookshelf' && !isAxe) dropId = 'planks';
      if (blockType === 'door_oak_open' || blockType === 'door_oak_top' || blockType === 'door_oak_top_open') {
        dropId = 'door_oak';
      }

      return {
        breakTime,
        canHarvest: true,
        dropItemId: dropId,
        dropCount: 1
      };
    }

    case 'hay_block': {
      const isAxe = toolType === 'axe' || toolId.includes('axe');
      return {
        breakTime: isAxe ? 0.4 : 1.2,
        canHarvest: true,
        dropItemId: 'hay_block',
        dropCount: 1
      };
    }

    case 'glass':
    case 'ice':
      return {
        breakTime: 0.35,
        canHarvest: false,
        dropItemId: null,
        dropCount: 0
      };

    case 'packed_ice':
      return {
        breakTime: toolType === 'pickaxe' ? Math.max(0.2, 0.8 / tierSpeedMultiplier) : 0.7,
        canHarvest: true,
        dropItemId: 'packed_ice',
        dropCount: 1
      };

    case 'tinted_glass':
    case 'plasma_glass':
    case 'nebula_crystal_glass':
    case 'levitation_cloud_pad':
      return {
        breakTime: 0.38,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };

    case 'marshmallow_bounce_block':
    case 'strawberry_wafer_block':
    case 'confetti_party_block':
      return {
        breakTime: 0.32,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };

    case 'tatami_mat':
    case 'shoji_screen':
    case 'bamboo_block':
    case 'harbor_pier_wood':
    case 'pirate_treasure_chest_block':
    case 'panda_plush_block':
    case 'jade_bamboo_tile':
    case 'honeycomb_gold_block':
    case 'pollen_carpet_pad':
    case 'cobweb_trap_carpet': {
      const isAxe = toolType === 'axe' || toolId.includes('axe');
      return {
        breakTime: isAxe ? 0.25 : 0.65,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };
    }

    case 'lantern':
    case 'sea_lantern':
    case 'neon_cyan_block':
    case 'cyber_core_block':
    case 'abyssal_coral_block':
    case 'trident_altar_block':
    case 'asphalt_road_block':
    case 'road_guardrail_block':
    case 'buoy_beacon_block':
    case 'bounce_pad_block':
    case 'speed_boost_pad':
    case 'moon_cheese_stone':
    case 'starlight_prism_block':
    case 'arcane_rune_block':
    case 'healing_crystal_block':
    case 'rainbow_sugar_block':
    case 'brass_gear_block':
    case 'steam_vent_pad':
    case 'clockwork_lantern':
    case 'frost_brick_block':
    case 'glacial_crystal_lamp':
    case 'slippery_glacier_pad':
    case 'fossil_limestone_block':
    case 'amber_resin_lamp':
    case 'volcanic_basalt_brick':
    case 'ship_cannon_block':
    case 'emerald_coin_pile':
    case 'pharaoh_hieroglyph_stone':
    case 'sun_disk_lantern':
    case 'turquoise_scarab_tile':
    case 'paper_lantern_gold':
    case 'haunted_purple_brick':
    case 'soul_lantern_block':
    case 'nectar_glow_block':
    case 'marble_olympus_pillar':
    case 'lightning_coil_block':
    case 'storm_cloud_pad':
    case 'amethyst_geode_block':
    case 'prism_crystal_lamp':
    case 'crystal_healing_tile': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      return {
        breakTime: isPickaxe ? Math.max(0.18, 0.9 / tierSpeedMultiplier) : 0.8,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };
    }

    // 4. Stone & Decorative Masonry blocks
    case 'stone':
    case 'granite':
    case 'diorite':
    case 'andesite':
    case 'smooth_stone':
    case 'cobblestone':
    case 'mossy_cobblestone':
    case 'deepslate':
    case 'brick':
    case 'stone_bricks':
    case 'mossy_stone_bricks':
    case 'cracked_stone_bricks':
    case 'chiseled_stone':
    case 'quartz_block':
    case 'terracotta':
    case 'netherrack':
    case 'nether_brick':
    case 'red_nether_brick':
    case 'nether_quartz_ore':
    case 'magma_block':
    case 'end_stone':
    case 'purpur_block':
    case 'purpur_pillar':
    case 'prismarine':
    case 'prismarine_bricks':
    case 'dark_prismarine':
    case 'bone_block':
    case 'coal_block':
    case 'iron_bars':
    case 'dispenser':
    case 'dropper':
    case 'observer':
    case 'piston':
    case 'sticky_piston':
    case 'hopper':
    case 'beacon':
    case 'redstone_lamp':
    case 'mob_spawner':
    case 'ender_chest': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      if (isPickaxe) {
        const base = blockType === 'netherrack' ? 0.6 : blockType === 'deepslate' ? 2.2 : 1.5;
        const breakTime = Math.max(0.18, base / tierSpeedMultiplier);
        return {
          breakTime,
          canHarvest: true,
          dropItemId: blockType === 'stone' ? 'cobblestone' : blockType,
          dropCount: 1
        };
      } else {
        return {
          breakTime: 5.5,
          canHarvest: false,
          dropItemId: null,
          dropCount: 0,
          harvestNotice: '⚠️ 需使用【鎬子】挖掘才能採集石材方塊！'
        };
      }
    }

    // 5. Ores & Metal Blocks
    case 'coal_ore': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      if (isPickaxe) {
        const breakTime = Math.max(0.35, 2.0 / tierSpeedMultiplier);
        return {
          breakTime,
          canHarvest: true,
          dropItemId: 'coal_ore',
          dropCount: 1
        };
      } else {
        return {
          breakTime: 8.0,
          canHarvest: false,
          dropItemId: null,
          dropCount: 0,
          harvestNotice: '⚠️ 煤炭礦石需使用【木鎬】以上才能開採！'
        };
      }
    }

    case 'iron_ore':
    case 'iron_block':
    case 'lapis_ore':
    case 'lapis_block':
    case 'anvil': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      const isStoneOrBetter =
        isPickaxe &&
        (toolTier === 'stone' ||
          toolTier === 'iron' ||
          toolTier === 'diamond' ||
          toolTier === 'obsidian' ||
          toolId.includes('stone') ||
          toolId.includes('iron') ||
          toolId.includes('diamond') ||
          toolId.includes('obsidian'));

      if (isStoneOrBetter) {
        const breakTime = Math.max(0.3, 2.5 / tierSpeedMultiplier);
        return {
          breakTime,
          canHarvest: true,
          dropItemId: blockType === 'lapis_ore' ? 'lapis_lazuli' : blockType,
          dropCount: blockType === 'lapis_ore' ? 4 : 1
        };
      } else {
        return {
          breakTime: isPickaxe ? 3.5 : 10.0,
          canHarvest: false,
          dropItemId: null,
          dropCount: 0,
          harvestNotice: '⚠️ 需使用【石鎬】或更高級鎬子開採！'
        };
      }
    }

    case 'gold_ore':
    case 'gold_block':
    case 'emerald_ore':
    case 'diamond_ore':
    case 'diamond_block':
    case 'redstone_ore':
    case 'emerald_block':
    case 'ruby_ore':
    case 'dragon_scale_block':
    case 'blaze_forge_brick': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      const isIronOrDiamond =
        isPickaxe &&
        (toolTier === 'iron' ||
          toolTier === 'diamond' ||
          toolTier === 'obsidian' ||
          toolId.includes('iron') ||
          toolId.includes('diamond') ||
          toolId.includes('quantum') ||
          toolId.includes('obsidian'));

      if (isIronOrDiamond) {
        let dropId: string = blockType;
        let dropCount = 1;
        if (blockType === 'diamond_ore') dropId = 'diamond';
        else if (blockType === 'ruby_ore') dropId = 'ruby_gem';
        else if (blockType === 'emerald_ore' || blockType === 'emerald_block') dropId = 'emerald';
        else if (blockType === 'redstone_ore') {
          dropId = 'redstone';
          dropCount = Math.floor(Math.random() * 2) + 4;
        }
        return {
          breakTime: Math.max(0.28, 2.8 / tierSpeedMultiplier),
          canHarvest: true,
          dropItemId: dropId,
          dropCount
        };
      } else {
        return {
          breakTime: 11.0,
          canHarvest: false,
          dropItemId: null,
          dropCount: 0,
          harvestNotice: '⚠️ 稀有礦石需使用【鐵鎬】或更高級鎬子才能開採！'
        };
      }
    }

    case 'redstone_block': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      return {
        breakTime: isPickaxe ? Math.max(0.3, 1.2 / tierSpeedMultiplier) : 3.0,
        canHarvest: isPickaxe,
        dropItemId: isPickaxe ? 'redstone_block' : null,
        dropCount: 1
      };
    }

    case 'obsidian':
    case 'crying_obsidian':
    case 'enchanting_table': {
      const isDiamondOrObsidianPickaxe =
        (toolType === 'pickaxe' || toolId.includes('pickaxe')) &&
        (toolTier === 'diamond' ||
          toolTier === 'obsidian' ||
          toolId.includes('diamond') ||
          toolId.includes('obsidian'));

      if (isDiamondOrObsidianPickaxe) {
        const isObsidianTier = toolTier === 'obsidian' || toolId.includes('obsidian');
        return {
          breakTime: isObsidianTier ? 2.2 : 4.2,
          canHarvest: true,
          dropItemId: blockType,
          dropCount: 1
        };
      } else {
        return {
          breakTime: 25.0,
          canHarvest: false,
          dropItemId: null,
          dropCount: 0,
          harvestNotice: '⚠️ 唯有【鑽石鎬】或【黑曜石神鎬】才能挖掘此方塊！'
        };
      }
    }

    case 'tnt':
      return {
        breakTime: 0.1,
        canHarvest: true,
        dropItemId: 'tnt',
        dropCount: 1
      };

    case 'crafting_table': {
      const isAxe = toolType === 'axe' || toolId.includes('axe');
      return {
        breakTime: isAxe ? 0.4 : 1.2,
        canHarvest: true,
        dropItemId: 'crafting_table',
        dropCount: 1
      };
    }

    case 'furnace': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      return {
        breakTime: isPickaxe ? 0.8 : 3.5,
        canHarvest: isPickaxe,
        dropItemId: isPickaxe ? 'furnace' : null,
        dropCount: 1,
        harvestNotice: isPickaxe ? undefined : '⚠️ 熔爐需使用鎬子開採！'
      };
    }

    case 'glowstone': {
      const isPickaxe = toolType === 'pickaxe' || toolId.includes('pickaxe');
      return {
        breakTime: isPickaxe ? 0.35 : 0.8,
        canHarvest: true,
        dropItemId: 'glowstone',
        dropCount: 1
      };
    }

    case 'bedrock':
    case 'end_portal_frame':
    case 'heaven_portal_frame_eye':
    case 'heaven_portal':
    case 'command_block':
      return {
        breakTime: Infinity,
        canHarvest: false,
        dropItemId: null,
        dropCount: 0,
        harvestNotice: '🛡️ 此方塊在生存模式無法被破壞！'
      };

    default:
      return {
        breakTime: 1.0,
        canHarvest: true,
        dropItemId: blockType,
        dropCount: 1
      };
  }
}
