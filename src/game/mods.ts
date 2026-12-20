import { BlockType } from '../types';
import { MARKETPLACE_ITEMS, getUnlockedMarketplaceItems } from './marketplaceCatalog';

export interface GameModDefinition {
  id: string;
  name: string;
  description: string;
  author: string;
  version: string;
  icon: string;
  accentColor: string;
  isFree?: boolean;
  priceMinecoins: number;
  addedBlocks: BlockType[];
  addedItems: string[];
  highlights: string[];
}

export const ENABLED_MODS_STORAGE_KEY = 'minecraft_enabled_mods_v1';
export const MAX_STACKED_MODS = 4;

export const GAME_MODS: GameModDefinition[] = [
  {
    id: 'mod_cyber_tech',
    name: '⚡ 賽博霓虹科技模組 (Cyber Neon Tech)',
    description:
      '解鎖未來霓虹建築方塊與量子武裝！包含發光青藍霓虹磚、量子能量核心、電漿玻璃、電漿光劍、量子超導鎬與高能電池。',
    author: 'NeonCraft Labs',
    version: '1.2.0',
    icon: '⚡',
    accentColor: '#22d3ee',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['neon_cyan_block', 'cyber_core_block', 'plasma_glass'],
    addedItems: ['cyber_blade', 'quantum_pickaxe', 'energy_cell'],
    highlights: [
      '3 款科幻發光方塊：青藍霓虹磚、量子核心、電漿強化玻璃',
      '全新神兵「電漿光劍」(攻擊力 14) 與極速「量子超導鎬」',
      '完整生存合成配方 + 創造模式專屬道具列'
    ]
  },
  {
    id: 'mod_japanese_zen',
    name: '🎋 和風雅居工藝模組 (Japanese Zen Craft)',
    description:
      '專為日式庭院與神社建築打造的建築與武士裝備模組！新增和室榻榻米、障子格子窗、翠竹方塊、名刀村正與宇治抹茶。',
    author: 'Kyoto Voxel Studio',
    version: '1.1.0',
    icon: '🎋',
    accentColor: '#4ade80',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['tatami_mat', 'shoji_screen', 'bamboo_block'],
    addedItems: ['katana_blade', 'matcha_tea', 'shuriken_star'],
    highlights: [
      '3 款傳統和風方塊：和室榻榻米、和紙障子屏風、翠竹建築塊',
      '裝備「名刀・村正」(攻擊力 13) 與忍具手裏劍',
      '沖泡「宇治抹茶」快速恢復體力與飽食度'
    ]
  },
  {
    id: 'mod_dragon_flame',
    name: '🐉 遠古龍炎神兵模組 (Dragon Flame Arsenal)',
    description:
      '喚醒沉睡地底的紅寶石龍脈！啟用後地底將生成稀有紅寶石礦，並可鍛造黑曜龍鱗磚、烈焰鍛造磚、龍炎聖劍與鳳凰金蘋果。',
    author: 'Inferno Forge',
    version: '1.4.0',
    icon: '🐉',
    accentColor: '#f97316',
    isFree: false,
    priceMinecoins: 300,
    addedBlocks: ['dragon_scale_block', 'blaze_forge_brick', 'ruby_ore'],
    addedItems: ['ruby_gem', 'dragonfire_sword', 'phoenix_apple'],
    highlights: [
      '世界地底新增「深紅寶石礦」自然生成，挖掘掉落紅寶石',
      '最強近戰神武「龍炎聖劍」(攻擊力 18) 與「鳳凰不死蘋果」',
      '2 款龍族堡壘建材：黑曜龍鱗磚、烈焰鍛造磚'
    ]
  },
  {
    id: 'mod_atlantis_abyss',
    name: '🔱 深海亞特蘭提斯模組 (Atlantis Abyss)',
    description:
      '探索失落海底神殿的海洋奇觀！新增深海珊瑚晶磚、海神祭壇燈柱、人魚夜明珠、波塞頓三叉戟與海神壽司卷。',
    author: 'Oceanic Studio',
    version: '1.0.5',
    icon: '🔱',
    accentColor: '#38bdf8',
    isFree: false,
    priceMinecoins: 250,
    addedBlocks: ['abyssal_coral_block', 'trident_altar_block'],
    addedItems: ['mermaid_pearl', 'sea_trident', 'kelp_roll'],
    highlights: [
      '2 款發光海底方塊：深海珊瑚晶磚、海神祭壇燈柱',
      '神話武器「波塞頓三叉戟」(攻擊力 15) 與人魚夜明珠',
      '製作「海神壽司卷」大幅回復飽食與生命'
    ]
  },
  {
    id: 'mod_sports_car',
    name: '🚗 極速跑車與公路模組 (Sports Car & Highway)',
    description:
      '解鎖陸地極速飆車體驗！新增瀝青車道柏油塊（行駛加速）與公路反光護欄塊，並可合成橡膠鋁圈車輪、雙渦輪引擎，組裝駕駛紅色極速超跑與警用巡邏跑車！',
    author: 'Velocity Voxel Lab',
    version: '1.0.0',
    icon: '🚗',
    accentColor: '#ef4444',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['asphalt_road_block', 'road_guardrail_block'],
    addedItems: ['car_wheel_part', 'turbo_engine', 'red_sports_car', 'blue_police_car'],
    highlights: [
      '2 款公路方塊：瀝青車道柏油塊（加速行駛）、公路反光護欄塊',
      '2 款可駕駛 3D 跑車：紅色極速超跑、警用閃燈巡邏跑車',
      '輪胎高速轉動、支援 1 格道路爬坡，未領取與啟用時完全不顯示'
    ]
  },
  {
    id: 'mod_luxury_cruise',
    name: '🚢 豪華海洋遊輪模組 (Luxury Cruise Ship)',
    description:
      '建造專屬遠洋港口並登艦航海！新增港口防滑柚木甲板與航道發光浮標燈，並可建造駕駛多層甲板的豪華海洋大遊輪與白色流線快艇！',
    author: 'Oceanic Studio',
    version: '1.0.0',
    icon: '🚢',
    accentColor: '#0284c7',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['harbor_pier_wood', 'buoy_beacon_block'],
    addedItems: ['luxury_cruise_ship', 'yacht_speedboat'],
    highlights: [
      '2 款海港方塊：港口防滑柚木甲板、航道發光浮標燈',
      '2 款可駕駛 3D 船艦：豪華海洋大遊輪（雙煙囪與雷達）、白色流線快艇',
      '可站上艦橋甲板駕駛遠航，未領取與啟用時完全不顯示'
    ]
  },
  {
    id: 'mod_amusement_park',
    name: '🎡 歡樂彈跳遊樂園模組 (Fun Park & Contraptions)',
    description:
      '把體素世界改造成充滿機關的歡樂遊樂園！包含高飛彈跳跳床、2.3 倍極速加速板、派對發光磚、彩虹碰碰賽車與隨時噴發的派對彩花禮砲！',
    author: 'Carnival Voxel Studio',
    version: '1.0.0',
    icon: '🎡',
    accentColor: '#f472b6',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['bounce_pad_block', 'speed_boost_pad', 'confetti_party_block'],
    addedItems: ['bumper_kart', 'party_popper'],
    highlights: [
      '踩上霓虹彈跳跳床一飛沖天，走過渦輪加速板獲得 2.3 倍衝刺速度',
      '駕駛彩虹碰碰賽車在跑道疾馳，右鍵揮動派對彩花禮砲噴灑彩色紙花',
      '需於方塊市集領取並啟用後才會出現於背包與合成台'
    ]
  },
  {
    id: 'mod_space_galaxy',
    name: '🚀 太空星際漫遊模組 (Space Galaxy Mod)',
    description:
      '體驗太空漫步與銀河探險！踩在月球隕石方塊上享有高跳低重力效果，搭配星辰稜鏡、星雲透光晶窗、星際月球探測車與光能軍刀！',
    author: 'Orbital Craft Lab',
    version: '1.0.0',
    icon: '🚀',
    accentColor: '#a855f7',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['moon_cheese_stone', 'starlight_prism_block', 'nebula_crystal_glass'],
    addedItems: ['moon_rover', 'laser_saber', 'star_candy'],
    highlights: [
      '月球隕石方塊提供低重力超高跳躍感，打造太空基地超好玩',
      '可駕駛 6 輪星際月球探測車跨越山坡，揮舞星際光能軍刀 (傷15)',
      '品嚐星空跳跳糖補充飽食度與生命值'
    ]
  },
  {
    id: 'mod_arcane_magic',
    name: '🪄 奇幻魔法煉金模組 (Arcane Wizardry)',
    description:
      '化身魔法使掌握治愈與御風奇術！放置生命治癒水晶持續回血、漂浮魔毯雲磚升空、手持奧術魔導法杖遠距施法，並騎乘奇幻飛天掃帚！',
    author: 'Mystic Tower Guild',
    version: '1.0.0',
    icon: '🪄',
    accentColor: '#c084fc',
    isFree: false,
    priceMinecoins: 200,
    addedBlocks: ['arcane_rune_block', 'healing_crystal_block', 'levitation_cloud_pad'],
    addedItems: ['arcane_staff', 'mana_potion', 'magic_broom'],
    highlights: [
      '生命治癒水晶自動為周圍冒險家緩慢回血，漂浮魔毯雲磚輕盈躍升',
      '右鍵奧術魔導法杖可遠距離釋放奧術光彈重創敵人',
      '騎乘奇幻飛天掃帚於陸地與水面自由疾馳滑行'
    ]
  },
  {
    id: 'mod_candy_kingdom',
    name: '🍭 夢幻糖果樂園模組 (Candy Wonderland)',
    description:
      '香甜又富彈性的奇幻甜點世界！包含草莓威化餅方塊、彩虹糖果發光磚、吸震反彈的棉花糖彈跳軟塊、拐杖糖戰錘與可吃可敲的彩虹棒棒糖！',
    author: 'SugarPixel Bakery',
    version: '1.0.0',
    icon: '🍭',
    accentColor: '#fb7185',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['strawberry_wafer_block', 'rainbow_sugar_block', 'marshmallow_bounce_block'],
    addedItems: ['candy_cane_hammer', 'rainbow_lollipop'],
    highlights: [
      '棉花糖彈跳軟塊柔彈吸震，從高處跳下安全反彈不摔傷',
      '草莓威化餅與彩虹糖果發光磚打造粉嫩童話糖果屋',
      '手持彩虹巨無霸棒棒糖既可當武器敲擊也可右鍵甜蜜享用'
    ]
  },
  {
    id: 'mod_steampunk_clockwork',
    name: '⚙️ 蒸汽龐克齒輪工坊 (Steampunk Clockwork)',
    description:
      '打造黃銅與高壓蒸汽驅動的機械要塞！包含黃銅齒輪方塊、高壓蒸汽彈跳閥門、發條琥珀燈籠、黃銅發條大扳手、蒸汽鑽頭鎬與工匠特調黑咖啡。',
    author: 'BrassForge Studio',
    version: '1.0.0',
    icon: '⚙️',
    accentColor: '#d97706',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['brass_gear_block', 'steam_vent_pad', 'clockwork_lantern'],
    addedItems: ['brass_wrench_blade', 'steam_drill_pickaxe', 'espresso_gear_brew'],
    highlights: [
      '踩上高壓蒸汽彈跳閥門，依靠蒸汽氣柱推進高跳！',
      '發條琥珀燈籠散發溫暖復古機械光輝',
      '配備極速「蒸汽鑽頭鎬」與「黃銅發條大扳手」(傷害 13)'
    ]
  },
  {
    id: 'mod_frost_viking',
    name: '❄️ 霜雪維京冰宮模組 (Frost & Viking Citadel)',
    description:
      '建構北歐極光冰雪堡壘！包含寒冰雕紋石磚、極光冰晶燈塊、極速冰霜滑道，並可鍛造霜狼戰斧、寒霜維京角盔與北境蜂蜜麥酒！',
    author: 'Nordic Voxel Guild',
    version: '1.0.0',
    icon: '❄️',
    accentColor: '#38bdf8',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['frost_brick_block', 'glacial_crystal_lamp', 'slippery_glacier_pad'],
    addedItems: ['frostbite_battleaxe', 'glacier_helm', 'viking_mead'],
    highlights: [
      '踩在極速冰霜滑道上享有 1.85 倍滑行衝刺感！',
      '極光冰晶燈塊點亮冰藍極地光芒，配備「寒霜維京角盔」(防禦 +4)',
      '雙手揮舞「霜狼戰斧」(傷害 15) 與暢飲北境蜂蜜麥酒'
    ]
  },
  {
    id: 'mod_jurassic_dino',
    name: '🦕 侏羅紀恐龍遺跡模組 (Jurassic Dino Fossils)',
    description:
      '重返史前白堊紀探險！新增恐龍化石石灰岩、遠古琥珀發光磚、火山玄武岩磚，並可打造迅猛龍爪刃、考古化石開鑿鎬與炙烤恐龍巨腿排！',
    author: 'PaleoCraft Lab',
    version: '1.0.0',
    icon: '🦕',
    accentColor: '#eab308',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['fossil_limestone_block', 'amber_resin_lamp', 'volcanic_basalt_brick'],
    addedItems: ['dino_claw_blade', 'fossil_excavator_pick', 'amber_drumstick'],
    highlights: [
      '遠古琥珀發光磚封存史前蚊蟲輪廓並散發琥珀暖光',
      '裝備「迅猛龍爪刃」(傷害 14) 與極速「考古化石開鑿鎬」',
      '大口享用「炙烤恐龍巨腿排」大幅回復 +12 生命與 +14 飽食'
    ]
  },
  {
    id: 'mod_pirate_treasure',
    name: '🏴‍☠️ 黃金海盜寶藏模組 (Pirate Treasure Cove)',
    description:
      '揚帆尋找失落的七海秘寶！新增海盜黃金寶藏箱塊、黑火藥艦砲方塊、閃耀金幣寶石磚，還可手持遠距離「燧發火槍禮砲」與海盜船長彎刀！',
    author: 'SevenSeas Workshop',
    version: '1.0.0',
    icon: '🏴‍☠️',
    accentColor: '#f59e0b',
    isFree: false,
    priceMinecoins: 150,
    addedBlocks: ['pirate_treasure_chest_block', 'ship_cannon_block', 'emerald_coin_pile'],
    addedItems: ['cutlass_sabre', 'flintlock_blaster', 'pirate_grog'],
    highlights: [
      '右鍵「黑火藥艦砲方塊」擊發震天禮砲火花慶祝！',
      '手持「燧發火槍禮砲」右鍵遠距離射擊擊傷怪物（射程 20 格）',
      '閃耀金幣寶石磚散發奪目金光，揮舞海盜船長彎刀(傷 14)'
    ]
  },
  {
    id: 'mod_pharaoh_pyramid',
    name: '🏺 法老金字塔秘寶模組 (Pharaoh Pyramid)',
    description:
      '建造宏偉的古埃及沙漠聖殿！包含法老聖書體砂岩、太陽神拉聖輝磚、聖甲蟲青金琉璃磚，以及阿努比斯黃金鐮劍、太陽神黃金神鎬與聖甲蟲黃金蜜棗！',
    author: 'NileSand Studios',
    version: '1.0.0',
    icon: '🏺',
    accentColor: '#fbbf24',
    isFree: false,
    priceMinecoins: 200,
    addedBlocks: ['pharaoh_hieroglyph_stone', 'sun_disk_lantern', 'turquoise_scarab_tile'],
    addedItems: ['anubis_khopesh', 'sandstorm_pickaxe', 'scarab_amulet_apple'],
    highlights: [
      '太陽神拉聖輝磚照亮金字塔地宮，聖甲蟲青金琉璃磚華麗點綴',
      '傳說神兵「阿努比斯黃金鐮劍」(傷害 16) 與極速「太陽神黃金神鎬」',
      '品嚐「聖甲蟲黃金蜜棗」瞬間恢復 +14 生命與 +12 飽食'
    ]
  },
  {
    id: 'mod_bamboo_panda',
    name: '🐼 熊貓竹林茶屋模組 (Panda Bamboo Sanctuary)',
    description:
      '療癒滿點的東方竹林樂園！新增超萌呆呆熊貓抱枕方塊、暖光紙燈籠方塊、翡翠竹編地板磚，搭配翠竹武術長棍、熊貓鮮肉包與黑糖珍珠鮮奶茶！',
    author: 'BambooTea Collective',
    version: '1.0.0',
    icon: '🐼',
    accentColor: '#10b981',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['panda_plush_block', 'paper_lantern_gold', 'jade_bamboo_tile'],
    addedItems: ['bamboo_bo_staff', 'panda_baozi', 'honey_boba_tea'],
    highlights: [
      '呆萌熊貓抱枕方塊搭配暖光紙燈籠，打造治癒感十足的竹林茶屋',
      '美味點心雙享：「熊貓造型鮮肉包」與「黑糖珍珠鮮奶茶」',
      '揮舞輕巧俐落的「翠竹武術長棍」(傷害 12)'
    ]
  },
  {
    id: 'mod_spooky_halloween',
    name: '🎃 詭譎萬聖幽靈莊園模組 (Spooky Haunted Manor)',
    description:
      '為夜晚增添神秘刺激的哥德奇幻！包含幽靈紫磚壁壘、鬼火幽藍魂燈方塊、高彈力「女巫魔法彈力網墊」，還有死神幽藍鐮刀、肉桂南瓜拿鐵與德古拉怪味糖！',
    author: 'Moonlight Manor',
    version: '1.0.0',
    icon: '🎃',
    accentColor: '#9333ea',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['haunted_purple_brick', 'soul_lantern_block', 'cobweb_trap_carpet'],
    addedItems: ['reaper_scythe', 'pumpkin_latte', 'vampire_candy_corn'],
    highlights: [
      '鬼火幽藍魂燈散發詭魅藍紫光芒，女巫魔法彈力網墊可高空反彈！',
      '裝備帥氣「死神幽藍鐮刀」(傷害 16) 守護暗夜莊園',
      '飲用萬聖節肉桂南瓜拿鐵與德古拉雙色怪味糖回復體力'
    ]
  },
  {
    id: 'mod_honeybee_apiary',
    name: '🐝 黃金蜂蜜莊園模組 (Honeybee Apiary Craft)',
    description:
      '香甜金黃的森林蜂巢王國！新增六角黃金蜂巢磚、花蜜柔光結晶燈、芳香「蒲公英花蜜加速墊」，以及蜜蜂女王毒刺細劍、醇香蜂蜜罐與蜂王乳黃金吐司！',
    author: 'GoldenHive Studio',
    version: '1.0.0',
    icon: '🐝',
    accentColor: '#facc15',
    isFree: true,
    priceMinecoins: 0,
    addedBlocks: ['honeycomb_gold_block', 'nectar_glow_block', 'pollen_carpet_pad'],
    addedItems: ['stinger_rapier', 'honey_jar_drink', 'royal_jelly_bread'],
    highlights: [
      '踩在蒲公英花蜜加速墊獲得 1.75 倍輕盈跑酷加速！',
      '六角黃金蜂巢磚＋花蜜柔光結晶燈照亮溫暖小屋',
      '品嚐「蜂王乳黃金吐司」(+12 生命/+14 飽食) 與醇香蜂蜜罐'
    ]
  },
  {
    id: 'mod_thunder_storm',
    name: '⛈️ 雷神風暴奧林帕斯模組 (Thunder Storm Olympus)',
    description:
      '執掌天界雷霆之怒！建造奧林帕斯白玉神柱、特斯拉閃電線圈燈與彈跳雷雲踏板，並舉起右鍵可召喚遠距閃電光束的「雷神閃電戰錘」與眾神瓊漿！',
    author: 'Olympus Stormworks',
    version: '1.0.0',
    icon: '⛈️',
    accentColor: '#3b82f6',
    isFree: false,
    priceMinecoins: 250,
    addedBlocks: ['marble_olympus_pillar', 'lightning_coil_block', 'storm_cloud_pad'],
    addedItems: ['mjolnir_thunder_hammer', 'ambrosia_nectar'],
    highlights: [
      '「雷神閃電戰錘」(傷害 17) 右鍵可朝 22 格遠敵人劈落閃電光束！',
      '雷雲急躍踏板帶你一飛沖天，特斯拉線圈點亮電漿藍光',
      '喝下「眾神瓊漿仙露」瞬間回復 +16 生命與 +16 飽食'
    ]
  },
  {
    id: 'mod_crystal_geode',
    name: '💎 晶洞礦脈幻想模組 (Crystal Geode Cave)',
    description:
      '在地下洞穴綻放的紫晶奇蹟！新增紫水晶晶洞岩、虹彩水晶共鳴燈與「粉晶舒緩回血磚」，還有紫晶聖殿大劍、水晶共鳴神鎬與寶石結晶冰糖！',
    author: 'Geode Atelier',
    version: '1.0.0',
    icon: '💎',
    accentColor: '#ec4899',
    isFree: false,
    priceMinecoins: 180,
    addedBlocks: ['amethyst_geode_block', 'prism_crystal_lamp', 'crystal_healing_tile'],
    addedItems: ['amethyst_greatsword', 'crystal_resonance_pick', 'rock_candy_shard'],
    highlights: [
      '站在「粉晶舒緩回血磚」上自動治癒回復生命！',
      '虹彩水晶共鳴燈散發柔和粉紫寶石光芒',
      '裝備「紫晶聖殿大劍」(傷害 16) 與頂級「水晶共鳴神鎬」'
    ]
  }
];

export function getModById(modId: string): GameModDefinition | undefined {
  return GAME_MODS.find((m) => m.id === modId);
}

export function isModOwned(modId: string, unlockedIds?: string[]): boolean {
  const catalogItem = MARKETPLACE_ITEMS.find((it) => it.modId === modId);
  if (!catalogItem) return false;
  const list = unlockedIds || getUnlockedMarketplaceItems();
  return list.includes(catalogItem.id);
}

export function sanitizeEnabledModsList(modIds: string[]): string[] {
  const validIds = new Set(GAME_MODS.map((m) => m.id));
  const unlockedIds = getUnlockedMarketplaceItems();
  return Array.from(
    new Set(
      modIds.filter(
        (id) => typeof id === 'string' && validIds.has(id) && isModOwned(id, unlockedIds)
      )
    )
  ).slice(0, MAX_STACKED_MODS);
}

export function getEnabledMods(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ENABLED_MODS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sanitizeEnabledModsList(parsed);
  } catch {
    return [];
  }
}

export function isModEnabled(modId?: string | null): boolean {
  if (!modId) return true;
  return getEnabledMods().includes(modId);
}

export function setEnabledMods(modIds: string[]): string[] {
  const clean = sanitizeEnabledModsList(modIds);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ENABLED_MODS_STORAGE_KEY, JSON.stringify(clean));
      window.dispatchEvent(new CustomEvent('mods_updated', { detail: clean }));
    } catch {
      // ignore storage errors
    }
  }
  return clean;
}

export function setModEnabled(modId: string, enabled: boolean): string[] {
  const current = getEnabledMods();
  if (enabled) {
    if (!isModOwned(modId)) return current;
    if (current.includes(modId)) return current;
    if (current.length >= MAX_STACKED_MODS) return current;
    return setEnabledMods([...current, modId]);
  }
  return setEnabledMods(current.filter((id) => id !== modId));
}

export function toggleDraftModSelection(
  current: string[],
  modId: string
): { next: string[]; enabled: boolean; limitReached?: boolean } {
  const clean = sanitizeEnabledModsList(current);
  if (clean.includes(modId)) {
    return {
      next: clean.filter((id) => id !== modId),
      enabled: false
    };
  }
  if (!isModOwned(modId)) {
    return {
      next: clean,
      enabled: false
    };
  }
  if (clean.length >= MAX_STACKED_MODS) {
    return {
      next: clean,
      enabled: false,
      limitReached: true
    };
  }
  return {
    next: [...clean, modId],
    enabled: true
  };
}

export function toggleModEnabled(modId: string): {
  enabled: boolean;
  activeMods: string[];
  limitReached?: boolean;
  notOwned?: boolean;
} {
  const current = getEnabledMods();
  const currentlyOn = current.includes(modId);
  if (currentlyOn) {
    const next = setEnabledMods(current.filter((id) => id !== modId));
    return { enabled: false, activeMods: next };
  }
  if (!isModOwned(modId)) {
    return { enabled: false, activeMods: current, notOwned: true };
  }
  if (current.length >= MAX_STACKED_MODS) {
    return { enabled: false, activeMods: current, limitReached: true };
  }
  const next = setEnabledMods([...current, modId]);
  return { enabled: true, activeMods: next };
}
