import { Recipe, InventoryItem } from '../types';
import { isModEnabled } from './mods';

export const EDIBLE_FOOD_IDS = new Set([
  'apple',
  'bread',
  'steak',
  'porkchop',
  'golden_apple',
  'melon_slice',
  'pumpkin_pie',
  'carrot',
  'potato',
  'energy_cell',
  'matcha_tea',
  'phoenix_apple',
  'kelp_roll',
  'star_candy',
  'mana_potion',
  'rainbow_lollipop',
  'espresso_gear_brew',
  'viking_mead',
  'amber_drumstick',
  'pirate_grog',
  'scarab_amulet_apple',
  'panda_baozi',
  'honey_boba_tea',
  'pumpkin_latte',
  'vampire_candy_corn',
  'honey_jar_drink',
  'royal_jelly_bread',
  'ambrosia_nectar',
  'rock_candy_shard'
]);

export const RECIPES: Recipe[] = [
  // ==========================================
  // 基礎材料 (Materials)
  // ==========================================
  {
    id: 'craft_planks',
    name: '橡木木板 (x4)',
    category: 'materials',
    description: '基礎建材，可用於製作工具與各類建築。',
    pattern: ['W'],
    key: { W: 'wood' },
    ingredients: [{ id: 'wood', count: 1 }],
    result: { id: 'planks', count: 4 }
  },
  {
    id: 'craft_birch_planks',
    name: '白樺木板 (x4)',
    category: 'materials',
    description: '明亮淺色系的白樺木板，適合建造溫馨木屋。',
    pattern: ['W'],
    key: { W: 'birch_wood' },
    ingredients: [{ id: 'birch_wood', count: 1 }],
    result: { id: 'birch_planks', count: 4 }
  },
  {
    id: 'craft_spruce_planks',
    name: '杉木木板 (x4)',
    category: 'materials',
    description: '深色穩重的杉木木板，打造北歐林間小屋與船隻。',
    pattern: ['W'],
    key: { W: 'spruce_wood' },
    ingredients: [{ id: 'spruce_wood', count: 1 }],
    result: { id: 'spruce_planks', count: 4 }
  },
  {
    id: 'craft_sticks',
    name: '木棍 (x4)',
    category: 'materials',
    description: '製作各類工具與火把的握柄。',
    pattern: ['P', 'P'],
    key: { P: 'planks' },
    ingredients: [{ id: 'planks', count: 2 }],
    result: { id: 'stick', count: 4 }
  },
  {
    id: 'craft_crafting_table',
    name: '工作台',
    category: 'blocks',
    description: '核心 3×3 合成工作台，放置於地面後右鍵即可開啟高級合成介面！',
    pattern: ['PP', 'PP'],
    key: { P: 'planks' },
    ingredients: [{ id: 'planks', count: 4 }],
    result: { id: 'crafting_table', count: 1 }
  },
  {
    id: 'craft_furnace',
    name: '石質熔爐',
    category: 'blocks',
    description: '以鵝卵石砌成的耐火熔爐，適合基地佈置與工坊裝飾。',
    pattern: ['CCC', 'C C', 'CCC'],
    key: { C: 'cobblestone' },
    requiresTable: true,
    ingredients: [{ id: 'cobblestone', count: 8 }],
    result: { id: 'furnace', count: 1 }
  },
  {
    id: 'craft_chest',
    name: '儲物箱',
    category: 'blocks',
    description: '27 格大容量儲物箱，放置後右鍵可存放或拿取物品！',
    pattern: ['PPP', 'P P', 'PPP'],
    key: { P: 'planks' },
    requiresTable: true,
    ingredients: [{ id: 'planks', count: 8 }],
    result: { id: 'chest', count: 1 }
  },
  {
    id: 'craft_bone_meal',
    name: '骨粉 (x3)',
    category: 'materials',
    description: '強效有機肥料！對準樹苗、小麥、南瓜/西瓜幼苗或甘蔗右鍵可瞬間催熟。',
    pattern: ['B'],
    key: { B: 'bone' },
    ingredients: [{ id: 'bone', count: 1 }],
    result: { id: 'bone_meal', count: 3 }
  },
  {
    id: 'craft_iron_ingot',
    name: '鐵錠 (x2)',
    category: 'materials',
    description: '以煤炭精煉鐵礦石製成的閃亮鐵錠。',
    pattern: ['IC'],
    key: { I: 'iron_ore', C: 'coal_ore' },
    ingredients: [
      { id: 'iron_ore', count: 1 },
      { id: 'coal_ore', count: 1 }
    ],
    result: { id: 'iron_ingot', count: 2 }
  },
  {
    id: 'craft_gold_ingot',
    name: '金錠 (x2)',
    category: 'materials',
    description: '以煤炭提煉金礦石獲得的純金錠。',
    pattern: ['GC'],
    key: { G: 'gold_ore', C: 'coal_ore' },
    ingredients: [
      { id: 'gold_ore', count: 1 },
      { id: 'coal_ore', count: 1 }
    ],
    result: { id: 'gold_ingot', count: 2 }
  },
  {
    id: 'craft_slime_ball',
    name: '史萊姆球 (x4)',
    category: 'materials',
    description: '充滿彈性的黏液球，可用於合成高彈力史萊姆方塊。',
    pattern: ['MS', 'LL'],
    key: { M: 'moss_block', S: 'sugar_cane', L: 'leaves' },
    ingredients: [
      { id: 'moss_block', count: 1 },
      { id: 'sugar_cane', count: 1 },
      { id: 'leaves', count: 2 }
    ],
    result: { id: 'slime_ball', count: 4 }
  },

  // ==========================================
  // 工具與高級武器 (Tools & Advanced Gear)
  // ==========================================
  {
    id: 'craft_wood_pickaxe',
    name: '木鎬',
    category: 'tools',
    description: '挖掘石頭與煤炭礦石的基礎工具。',
    pattern: ['PPP', ' S ', ' S '],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'wood_pickaxe', count: 1 }
  },
  {
    id: 'craft_wood_axe',
    name: '木斧',
    category: 'tools',
    description: '加速砍伐樹木與木質方塊。',
    pattern: ['PP', 'PS', ' S'],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'wood_axe', count: 1 }
  },
  {
    id: 'craft_wood_shovel',
    name: '木鏟',
    category: 'tools',
    description: '快速挖掘泥土、沙子、雪塊與沼澤泥巴。',
    pattern: ['P', 'S', 'S'],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'wood_shovel', count: 1 }
  },
  {
    id: 'craft_wood_sword',
    name: '木劍',
    category: 'tools',
    description: '對抗夜間骷髏與野獸的防身武器 (傷害: 4)。',
    pattern: ['P', 'P', 'S'],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 2 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'wood_sword', count: 1 }
  },
  {
    id: 'craft_stone_pickaxe',
    name: '石鎬',
    category: 'tools',
    description: '更堅硬耐用的鎬，能高效採集鐵礦石與岩石。',
    pattern: ['CCC', ' S ', ' S '],
    key: { C: 'cobblestone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'cobblestone', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'stone_pickaxe', count: 1 }
  },
  {
    id: 'craft_stone_axe',
    name: '石斧',
    category: 'tools',
    description: '鋒利的石製斧頭，砍樹速度大幅提升。',
    pattern: ['CC', 'CS', ' S'],
    key: { C: 'cobblestone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'cobblestone', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'stone_axe', count: 1 }
  },
  {
    id: 'craft_stone_shovel',
    name: '石鏟',
    category: 'tools',
    description: '耐用的石製工兵鏟，迅速整地開墾。',
    pattern: ['C', 'S', 'S'],
    key: { C: 'cobblestone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'cobblestone', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'stone_shovel', count: 1 }
  },
  {
    id: 'craft_stone_sword',
    name: '石劍',
    category: 'tools',
    description: '強力的石製長劍，有效擊退追擊的怪物 (傷害: 6)。',
    pattern: ['C', 'C', 'S'],
    key: { C: 'cobblestone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'cobblestone', count: 2 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'stone_sword', count: 1 }
  },
  {
    id: 'craft_iron_pickaxe',
    name: '精煉鐵鎬',
    category: 'tools',
    description: '堅硬的鐵鎬，可挖掘鑽石礦石、紅石礦石與綠寶石塊。',
    pattern: ['III', ' S ', ' S '],
    key: { I: 'iron_ore', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'iron_pickaxe', count: 1 }
  },
  {
    id: 'craft_iron_axe',
    name: '精煉鐵斧',
    category: 'tools',
    description: '高強度鐵製戰斧，極速劈砍木頭與書架 (傷害: 7)。',
    pattern: ['II', 'IS', ' S'],
    key: { I: 'iron_ore', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'iron_axe', count: 1 }
  },
  {
    id: 'craft_iron_shovel',
    name: '精煉鐵鏟',
    category: 'tools',
    description: '高效率開鑿砂岩、泥巴與沙地的高級工具。',
    pattern: ['I', 'S', 'S'],
    key: { I: 'iron_ore', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'iron_shovel', count: 1 }
  },
  {
    id: 'craft_iron_sword',
    name: '鐵劍',
    category: 'tools',
    description: '精製鐵劍，一擊重創敵人 (傷害: 9)。',
    pattern: ['I', 'I', 'S'],
    key: { I: 'iron_ore', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 2 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'iron_sword', count: 1 }
  },
  {
    id: 'craft_diamond_pickaxe',
    name: '鑽石鎬',
    category: 'tools',
    description: '傳奇挖掘工具！具備高採掘速度，能開採堅硬的黑曜石。',
    pattern: ['DDD', ' S ', ' S '],
    key: { D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'diamond_pickaxe', count: 1 }
  },
  {
    id: 'craft_diamond_axe',
    name: '鑽石斧',
    category: 'tools',
    description: '極致鋒利的鑽石巨斧，光速伐木或劈擊敵人 (傷害: 10)。',
    pattern: ['DD', 'DS', ' S'],
    key: { D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'diamond_axe', count: 1 }
  },
  {
    id: 'craft_diamond_shovel',
    name: '鑽石鏟',
    category: 'tools',
    description: '瞬間挖穿泥土、雪地與砂礫的頂級工兵鏟。',
    pattern: ['D', 'S', 'S'],
    key: { D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'diamond_shovel', count: 1 }
  },
  {
    id: 'craft_diamond_sword',
    name: '鑽石長劍',
    category: 'tools',
    description: '以璀璨翡翠寶石鍛造的高階利刃 (傷害: 12)。',
    pattern: ['E', 'E', 'S'],
    key: { E: 'emerald', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'emerald', count: 2 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'diamond_sword', count: 1 }
  },
  {
    id: 'craft_obsidian_pickaxe',
    name: '黑曜石神鎬',
    category: 'tools',
    description: '融合黑曜石與鑽石鍛造的終極神鎬，採礦速度提升至 12 倍！',
    pattern: ['ODO', ' S ', ' S '],
    key: { O: 'obsidian', D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'obsidian', count: 2 },
      { id: 'diamond', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'obsidian_pickaxe', count: 1 }
  },
  {
    id: 'craft_obsidian_axe',
    name: '黑曜石戰斧',
    category: 'tools',
    description: '蘊含紫晶能量的重型神斧，斬木如泥並具高爆發傷害 (傷害: 12)。',
    pattern: ['OD', 'OS', ' S'],
    key: { O: 'obsidian', D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'obsidian', count: 2 },
      { id: 'diamond', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'obsidian_axe', count: 1 }
  },
  {
    id: 'craft_obsidian_sword',
    name: '黑曜石魔劍',
    category: 'tools',
    description: '終極紫晶鍛造神劍，對抗天界熾天使與終界使者的最強武器 (傷害: 16)！',
    pattern: ['O', 'D', 'S'],
    key: { O: 'obsidian', D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'obsidian', count: 1 },
      { id: 'diamond', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'obsidian_sword', count: 1 }
  },
  {
    id: 'craft_bow',
    name: '探險長弓',
    category: 'tools',
    description: '遠距離精準射擊武器，對抗怪物安全又致命。',
    pattern: [' SW', 'S W', ' SW'],
    key: { S: 'stick', W: 'wheat' },
    requiresTable: true,
    ingredients: [
      { id: 'stick', count: 3 },
      { id: 'wheat', count: 3 }
    ],
    result: { id: 'bow', count: 1 }
  },
  {
    id: 'craft_wood_hoe',
    name: '木鋤頭',
    category: 'tools',
    description: '農耕專用工具！右鍵點擊草地或泥土即可翻土成耕地。',
    pattern: ['PP', ' S', ' S'],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 2 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'wood_hoe', count: 1 }
  },
  {
    id: 'craft_stone_hoe',
    name: '石鋤頭',
    category: 'tools',
    description: '堅固的石製農鋤，開墾農田更輕鬆。',
    pattern: ['CC', ' S', ' S'],
    key: { C: 'cobblestone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'cobblestone', count: 2 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'stone_hoe', count: 1 }
  },
  {
    id: 'craft_iron_hoe',
    name: '鐵鋤頭',
    category: 'tools',
    description: '精煉鐵農鋤，快速開墾大片作物農田。',
    pattern: ['II', ' S', ' S'],
    key: { I: 'iron_ore', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 2 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'iron_hoe', count: 1 }
  },
  {
    id: 'craft_diamond_hoe',
    name: '鑽石鋤頭',
    category: 'tools',
    description: '農夫的夢幻鑽石農鋤，耕地效率頂尖。',
    pattern: ['DD', ' S', ' S'],
    key: { D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'diamond_hoe', count: 1 }
  },
  {
    id: 'craft_bucket',
    name: '鐵水桶',
    category: 'tools',
    description: '可裝盛水或岩漿！對準水源或岩漿右鍵即可舀起與倒出。',
    pattern: ['I I', ' I '],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 3 }],
    result: { id: 'bucket', count: 1 }
  },
  {
    id: 'craft_flint_and_steel',
    name: '打火石',
    category: 'tools',
    description: '點火引爆工具！對準 TNT 右鍵即可立即引爆。',
    pattern: ['I ', ' F'],
    key: { I: 'iron_ore', F: 'flint' },
    ingredients: [
      { id: 'iron_ore', count: 1 },
      { id: 'flint', count: 1 }
    ],
    result: { id: 'flint_and_steel', count: 1 }
  },
  {
    id: 'craft_oak_boat',
    name: '橡木小船',
    category: 'tools',
    description: '渡海必備船隻！對準水面右鍵放下，再右鍵登船划行 (下蹲離船)。',
    pattern: ['P P', 'PPP'],
    key: { P: 'planks' },
    requiresTable: true,
    ingredients: [{ id: 'planks', count: 5 }],
    result: { id: 'oak_boat', count: 1 }
  },
  {
    id: 'craft_birch_boat',
    name: '白樺木小船',
    category: 'tools',
    description: '淺色典雅的白樺木小船，在河川與湖泊高速航行。',
    pattern: ['P P', 'PPP'],
    key: { P: 'birch_planks' },
    requiresTable: true,
    ingredients: [{ id: 'birch_planks', count: 5 }],
    result: { id: 'birch_boat', count: 1 }
  },
  {
    id: 'craft_spruce_boat',
    name: '杉木小船',
    category: 'tools',
    description: '深色耐用的杉木遠征小船，支援水面快速划槳。',
    pattern: ['P P', 'PPP'],
    key: { P: 'spruce_planks' },
    requiresTable: true,
    ingredients: [{ id: 'spruce_planks', count: 5 }],
    result: { id: 'spruce_boat', count: 1 }
  },

  // ==========================================
  // 裝飾方塊 (Decorative Blocks)
  // ==========================================
  {
    id: 'craft_stone_bricks',
    name: '裝飾石磚 (x4)',
    category: 'decor',
    description: '精密雕琢的灰色石磚，適合打造城堡、神殿與石造莊園。',
    pattern: ['CC', 'CC'],
    key: { C: 'cobblestone' },
    ingredients: [{ id: 'cobblestone', count: 4 }],
    result: { id: 'stone_bricks', count: 4 }
  },
  {
    id: 'craft_chiseled_stone',
    name: '浮雕石磚 (x2)',
    category: 'decor',
    description: '雕刻精美同心紋理的遺跡浮雕石磚，用於柱頭與祭壇裝飾。',
    pattern: ['B', 'C'],
    key: { B: 'stone_bricks', C: 'cobblestone' },
    ingredients: [
      { id: 'stone_bricks', count: 1 },
      { id: 'cobblestone', count: 1 }
    ],
    result: { id: 'chiseled_stone', count: 2 }
  },
  {
    id: 'craft_lantern',
    name: '照明燈籠 (x2)',
    category: 'decor',
    description: '精緻鐵框包覆暖光玻璃的懸掛式裝飾燈籠，建築照明首選！',
    pattern: [' I ', 'ITI', ' I '],
    key: { I: 'iron_ore', T: 'torch' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 4 },
      { id: 'torch', count: 1 }
    ],
    result: { id: 'lantern', count: 2 }
  },
  {
    id: 'craft_quartz_block',
    name: '平滑石英塊 (x4)',
    category: 'decor',
    description: '純白細膩的建築大理石石英磚，現代別墅與神聖殿堂必備建材。',
    pattern: ['SS', 'SD'],
    key: { S: 'sand', D: 'diamond' },
    ingredients: [
      { id: 'sand', count: 3 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'quartz_block', count: 4 }
  },
  {
    id: 'craft_terracotta',
    name: '紅陶磚瓦 (x4)',
    category: 'decor',
    description: '窯燒赤陶釉面裝飾磚，呈現溫暖典雅的地中海建築質感。',
    pattern: ['MB', 'BM'],
    key: { M: 'mud', B: 'brick' },
    ingredients: [
      { id: 'mud', count: 2 },
      { id: 'brick', count: 2 }
    ],
    result: { id: 'terracotta', count: 4 }
  },
  {
    id: 'craft_oak_pillar',
    name: '雕紋木柱 (x4)',
    category: 'decor',
    description: '帶有金邊裝飾條紋與直槽木紋的古典建築立柱。',
    pattern: ['W', 'P', 'W'],
    key: { W: 'wood', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'wood', count: 2 },
      { id: 'planks', count: 1 }
    ],
    result: { id: 'oak_pillar', count: 4 }
  },
  {
    id: 'craft_tinted_glass',
    name: '彩繪玻璃 (x4)',
    category: 'decor',
    description: '鑲嵌金邊與翡翠菱格花紋的半透明彩繪玻璃窗（拆下可完整回收）。',
    pattern: [' G ', 'GEG', ' G '],
    key: { G: 'glass', E: 'emerald' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 4 },
      { id: 'emerald', count: 1 }
    ],
    result: { id: 'tinted_glass', count: 4 }
  },
  {
    id: 'craft_bookshelf',
    name: '書架方塊',
    category: 'decor',
    description: '裝飾典雅的學者書架，散發濃厚的智慧氣息。',
    pattern: ['PPP', 'WWW', 'PPP'],
    key: { P: 'planks', W: 'wheat' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 6 },
      { id: 'wheat', count: 3 }
    ],
    result: { id: 'bookshelf', count: 1 }
  },
  {
    id: 'craft_glowstone',
    name: '螢光石 (x2)',
    category: 'decor',
    description: '高亮度發光晶體裝飾方塊，打造夢幻燈光天花板與水下照明。',
    pattern: ['GR', 'RT'],
    key: { G: 'glass', R: 'redstone', T: 'torch' },
    ingredients: [
      { id: 'glass', count: 1 },
      { id: 'redstone', count: 2 },
      { id: 'torch', count: 1 }
    ],
    result: { id: 'glowstone', count: 2 }
  },
  {
    id: 'craft_diamond_block',
    name: '鑽石塊',
    category: 'decor',
    description: '純粹由 9 顆璀璨鑽石凝聚壓縮的奢華紀念方塊。',
    pattern: ['DDD', 'DDD', 'DDD'],
    key: { D: 'diamond' },
    requiresTable: true,
    ingredients: [{ id: 'diamond', count: 9 }],
    result: { id: 'diamond_block', count: 1 }
  },
  {
    id: 'craft_emerald_block',
    name: '綠寶石方塊',
    category: 'decor',
    description: '以 9 顆閃耀綠寶石壓鑄的寶庫裝飾方塊。',
    pattern: ['EEE', 'EEE', 'EEE'],
    key: { E: 'emerald' },
    requiresTable: true,
    ingredients: [{ id: 'emerald', count: 9 }],
    result: { id: 'emerald_block', count: 1 }
  },
  {
    id: 'craft_redstone_block',
    name: '紅石塊',
    category: 'decor',
    description: '充沛蘊藏能量的紅石方塊，持續散發深邃紅芒。',
    pattern: ['RRR', 'RRR', 'RRR'],
    key: { R: 'redstone' },
    requiresTable: true,
    ingredients: [{ id: 'redstone', count: 9 }],
    result: { id: 'redstone_block', count: 1 }
  },
  {
    id: 'craft_chalkboard_black',
    name: '教育版黑板 (Blackboard)',
    category: 'decor',
    description: '可自由編輯粉筆文字的黑底白字教學黑板，右鍵點擊即可書寫並切換 1×1 / 2×1 / 2×3 尺寸！',
    pattern: ['PPP', 'PCP', 'PPP'],
    key: { P: 'planks', C: 'coal_ore' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 6 },
      { id: 'coal_ore', count: 1 }
    ],
    result: { id: 'chalkboard_black', count: 1 }
  },
  {
    id: 'craft_whiteboard_white',
    name: '教育版白板 (Whiteboard)',
    category: 'decor',
    description: '可自由編輯白板筆筆記的白底黑字教學白板，右鍵點擊即可書寫並切換黑白風格與尺寸！',
    pattern: ['PPP', 'PQP', 'PPP'],
    key: { P: 'planks', Q: 'quartz_block' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 6 },
      { id: 'quartz_block', count: 1 }
    ],
    result: { id: 'whiteboard_white', count: 1 }
  },
  {
    id: 'craft_globe_block',
    name: '地球儀 (Globe)',
    category: 'decor',
    description: '地理與地球科學教具：展示七大洲、五大洋與經緯度座標。',
    pattern: [' G ', 'ILI', ' P '],
    key: { G: 'grass', I: 'iron_ore', L: 'lapis_block', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'grass', count: 1 },
      { id: 'iron_ore', count: 2 },
      { id: 'lapis_block', count: 1 },
      { id: 'planks', count: 1 }
    ],
    result: { id: 'globe_block', count: 1 }
  },
  {
    id: 'craft_microscope_block',
    name: '光學顯微鏡 (Microscope)',
    category: 'decor',
    description: '生物實驗必備儀器：觀察細胞膜、葉綠體與微觀生態！',
    pattern: [' G ', ' I ', 'PPP'],
    key: { G: 'glass', I: 'iron_ore', P: 'quartz_block' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 1 },
      { id: 'iron_ore', count: 1 },
      { id: 'quartz_block', count: 3 }
    ],
    result: { id: 'microscope_block', count: 1 }
  },
  {
    id: 'craft_telescope_block',
    name: '天文望遠鏡 (Telescope)',
    category: 'decor',
    description: '觀測月球環形山、土星光環與遙遠恆星的天文儀器！',
    pattern: ['  G', ' II', 'P P'],
    key: { G: 'glass', I: 'iron_ore', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 1 },
      { id: 'iron_ore', count: 2 },
      { id: 'planks', count: 2 }
    ],
    result: { id: 'telescope_block', count: 1 }
  },
  {
    id: 'craft_chemistry_table',
    name: '元素實驗桌 (Chemistry Table)',
    category: 'decor',
    description: '科學教室專用實驗桌，搭配玻璃燒杯進行化學元素調配！',
    pattern: ['GGG', 'PPP', 'I I'],
    key: { G: 'glass', P: 'planks', I: 'iron_ore' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 3 },
      { id: 'planks', count: 3 },
      { id: 'iron_ore', count: 2 }
    ],
    result: { id: 'chemistry_table', count: 1 }
  },
  {
    id: 'craft_periodic_chart_block',
    name: '元素週期表 (Periodic Table)',
    category: 'decor',
    description: '彩繪元素分類牆面掛圖，清楚呈現原子序與金屬非金屬分組。',
    pattern: ['PPP', 'GLR', 'PPP'],
    key: { P: 'planks', G: 'gold_block', L: 'lapis_block', R: 'redstone' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 6 },
      { id: 'gold_block', count: 1 },
      { id: 'lapis_block', count: 1 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'periodic_chart_block', count: 1 }
  },
  {
    id: 'craft_dna_model_block',
    name: 'DNA 雙螺旋模型 (DNA Helix)',
    category: 'decor',
    description: '分子生物教具：展示去氧核糖核酸雙股螺旋與鹼基配對構造。',
    pattern: ['R G', ' B ', 'G R'],
    key: { R: 'redstone', G: 'glass', B: 'lapis_block' },
    requiresTable: true,
    ingredients: [
      { id: 'redstone', count: 2 },
      { id: 'glass', count: 2 },
      { id: 'lapis_block', count: 1 }
    ],
    result: { id: 'dna_model_block', count: 1 }
  },
  {
    id: 'craft_solar_model_block',
    name: '太陽系儀 (Solar Orrery)',
    category: 'decor',
    description: '天文教具：立體呈現太陽、地球與各大行星繞日運行的軌道關係。',
    pattern: [' G ', 'DLD', 'III'],
    key: { G: 'glowstone', D: 'diamond', L: 'lapis_block', I: 'iron_ore' },
    requiresTable: true,
    ingredients: [
      { id: 'glowstone', count: 1 },
      { id: 'diamond', count: 2 },
      { id: 'lapis_block', count: 1 },
      { id: 'iron_ore', count: 3 }
    ],
    result: { id: 'solar_model_block', count: 1 }
  },
  {
    id: 'craft_abacus_block',
    name: '算盤計算台 (Abacus)',
    category: 'decor',
    description: '數學計算教具：用進位算珠輕鬆理解加減乘除與數感！',
    pattern: ['PPP', 'SSS', 'PPP'],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 6 },
      { id: 'stick', count: 3 }
    ],
    result: { id: 'abacus_block', count: 1 }
  },
  {
    id: 'craft_robot_kit_block',
    name: '程式機器人模組 (Coding Bot)',
    category: 'decor',
    description: '資訊科學教具：學習演算法、迴圈控制與自動化邏輯思維。',
    pattern: ['IGI', 'IRI', 'PPP'],
    key: { I: 'iron_ore', G: 'glowstone', R: 'redstone', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ore', count: 4 },
      { id: 'glowstone', count: 1 },
      { id: 'redstone', count: 1 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'robot_kit_block', count: 1 }
  },
  {
    id: 'craft_easel_block',
    name: '美術畫架 (Art Easel)',
    category: 'decor',
    description: '藝術與設計教具：探索色彩搭配、構圖比例與創意寫生！',
    pattern: [' Q ', 'PQP', 'S S'],
    key: { Q: 'quartz_block', P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'quartz_block', count: 2 },
      { id: 'planks', count: 2 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'easel_block', count: 1 }
  },
  {
    id: 'craft_compass_table',
    name: '羅盤測繪台 (Cartography Table)',
    category: 'decor',
    description: '地理與導航教具：辨識方位、地形等高線與地圖比例尺。',
    pattern: [' Q ', 'IRI', 'PPP'],
    key: { Q: 'quartz_block', I: 'iron_ore', R: 'redstone', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'quartz_block', count: 1 },
      { id: 'iron_ore', count: 2 },
      { id: 'redstone', count: 1 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'compass_table', count: 1 }
  },
  {
    id: 'craft_music_metronome_block',
    name: '節拍器音樂台 (Metronome)',
    category: 'decor',
    description: '音樂與聲學教具：練習節拍律動、BPM 速度與聲波共振原理。',
    pattern: [' S ', 'PMP', 'PPP'],
    key: { S: 'stick', P: 'planks', M: 'redstone' },
    requiresTable: true,
    ingredients: [
      { id: 'stick', count: 1 },
      { id: 'planks', count: 5 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'music_metronome_block', count: 1 }
  },
  {
    id: 'craft_notebook',
    name: '實驗紀錄本 (Lab Notebook)',
    category: 'materials',
    description: '科學探究必備筆記本，記錄觀察、假設、變因與實驗結果。',
    pattern: ['PQ', 'PQ'],
    key: { P: 'planks', Q: 'quartz_block' },
    requiresTable: false,
    ingredients: [
      { id: 'planks', count: 2 },
      { id: 'quartz_block', count: 2 }
    ],
    result: { id: 'notebook', count: 1 }
  },
  {
    id: 'craft_magnifying_glass',
    name: '自然放大鏡 (Magnifier)',
    category: 'materials',
    description: '戶外生態觀察工具：細看葉脈紋理、岩石礦物結晶與昆蟲結構。',
    pattern: [' G', 'S '],
    key: { G: 'glass', S: 'stick' },
    requiresTable: false,
    ingredients: [
      { id: 'glass', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'magnifying_glass', count: 1 }
  },
  {
    id: 'craft_diploma_scroll',
    name: '榮譽學習證書 (Diploma)',
    category: 'materials',
    description: '表揚完成科學專題、程式挑戰或團隊合作的專屬榮譽獎狀！',
    pattern: ['RQ', 'QR'],
    key: { R: 'redstone', Q: 'quartz_block' },
    requiresTable: false,
    ingredients: [
      { id: 'redstone', count: 2 },
      { id: 'quartz_block', count: 2 }
    ],
    result: { id: 'diploma_scroll', count: 1 }
  },

  // ==========================================
  // 建築方塊 (Building Blocks)
  // ==========================================
  {
    id: 'craft_brick',
    name: '紅磚方塊 (x4)',
    category: 'blocks',
    description: '堅固優雅的房屋建築材料，防禦風雨。',
    pattern: ['DS', 'SD'],
    key: { D: 'dirt', S: 'sand' },
    ingredients: [
      { id: 'dirt', count: 2 },
      { id: 'sand', count: 2 }
    ],
    result: { id: 'brick', count: 4 }
  },
  {
    id: 'craft_glass',
    name: '玻璃方塊 (x2)',
    category: 'blocks',
    description: '透明採光建材，適合製作房屋窗戶與溫室。',
    pattern: ['SS', 'C '],
    key: { S: 'sand', C: 'coal_ore' },
    ingredients: [
      { id: 'sand', count: 2 },
      { id: 'coal_ore', count: 1 }
    ],
    result: { id: 'glass', count: 2 }
  },
  {
    id: 'craft_hay_block',
    name: '乾草捆 (x1)',
    category: 'blocks',
    description: '打包小麥儲存的農家乾草捆，村莊重要物資。',
    pattern: ['WWW', 'WWW', 'WWW'],
    key: { W: 'wheat' },
    requiresTable: true,
    ingredients: [{ id: 'wheat', count: 9 }],
    result: { id: 'hay_block', count: 1 }
  },
  {
    id: 'unpack_hay_block',
    name: '拆解乾草捆 (小麥 x9)',
    category: 'materials',
    description: '將乾草捆還原為 9 捆新鮮小麥。',
    pattern: ['H'],
    key: { H: 'hay_block' },
    ingredients: [{ id: 'hay_block', count: 1 }],
    result: { id: 'wheat', count: 9 }
  },
  {
    id: 'craft_door_oak',
    name: '橡木門 (x3)',
    category: 'blocks',
    description: '可開關的建築木門！右鍵點擊門即可開關通行。',
    pattern: ['PP', 'PP', 'PP'],
    key: { P: 'planks' },
    requiresTable: true,
    ingredients: [{ id: 'planks', count: 6 }],
    result: { id: 'door_oak', count: 3 }
  },
  {
    id: 'craft_fence_oak',
    name: '橡木柵欄 (x3)',
    category: 'blocks',
    description: '用於圍欄牧場、農田與陽台護欄的木柵欄。',
    pattern: ['PSP', 'PSP'],
    key: { P: 'planks', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 4 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'fence_oak', count: 3 }
  },
  {
    id: 'craft_ladder',
    name: '梯子 (x3)',
    category: 'blocks',
    description: '貼牆攀爬方塊！靠近梯子按前進或跳躍即可垂直向上攀登。',
    pattern: ['S S', 'SSS', 'S S'],
    key: { S: 'stick' },
    requiresTable: true,
    ingredients: [{ id: 'stick', count: 7 }],
    result: { id: 'ladder', count: 3 }
  },
  {
    id: 'craft_iron_bars',
    name: '鐵欄杆 (x6)',
    category: 'blocks',
    description: '堅固的金屬鐵柵欄窗戶，防禦夜行怪物。',
    pattern: ['III', 'III'],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 6 }],
    result: { id: 'iron_bars', count: 6 }
  },
  {
    id: 'craft_wool_white',
    name: '白色羊毛 (x2)',
    category: 'decor',
    description: '柔軟的編織羊毛，可用於染色裝飾或製作舒適床鋪。',
    pattern: ['WW', 'WW'],
    key: { W: 'wheat' },
    ingredients: [{ id: 'wheat', count: 4 }],
    result: { id: 'wool_white', count: 2 }
  },
  {
    id: 'craft_wool_red',
    name: '紅色羊毛',
    category: 'decor',
    description: '以罌粟花染紅的亮麗紅羊毛。',
    pattern: ['WP'],
    key: { W: 'wool_white', P: 'poppy' },
    ingredients: [
      { id: 'wool_white', count: 1 },
      { id: 'poppy', count: 1 }
    ],
    result: { id: 'wool_red', count: 1 }
  },
  {
    id: 'craft_wool_blue',
    name: '藍色羊毛',
    category: 'decor',
    description: '以青金石染藍的深邃藍羊毛。',
    pattern: ['WL'],
    key: { W: 'wool_white', L: 'lapis_lazuli' },
    ingredients: [
      { id: 'wool_white', count: 1 },
      { id: 'lapis_lazuli', count: 1 }
    ],
    result: { id: 'wool_blue', count: 1 }
  },
  {
    id: 'craft_wool_yellow',
    name: '黃色羊毛',
    category: 'decor',
    description: '以蒲公英染黃的陽光黃羊毛。',
    pattern: ['WD'],
    key: { W: 'wool_white', D: 'dandelion' },
    ingredients: [
      { id: 'wool_white', count: 1 },
      { id: 'dandelion', count: 1 }
    ],
    result: { id: 'wool_yellow', count: 1 }
  },
  {
    id: 'craft_wool_green',
    name: '綠色羊毛',
    category: 'decor',
    description: '以仙人掌萃取染綠的森林綠羊毛。',
    pattern: ['WC'],
    key: { W: 'wool_white', C: 'cactus' },
    ingredients: [
      { id: 'wool_white', count: 1 },
      { id: 'cactus', count: 1 }
    ],
    result: { id: 'wool_green', count: 1 }
  },
  {
    id: 'craft_bed_red',
    name: '紅色床鋪',
    category: 'blocks',
    description: '經典紅床！放置後右鍵可設定重生點，夜晚還能直接睡到黎明並回復生命！',
    pattern: ['WWW', 'PPP'],
    key: { W: 'wool_red', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'wool_red', count: 3 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'bed_red', count: 1 }
  },
  {
    id: 'craft_bed_blue',
    name: '藍色床鋪',
    category: 'blocks',
    description: '海洋藍床鋪！放置後右鍵設定重生點並在夜晚快速入眠。',
    pattern: ['WWW', 'PPP'],
    key: { W: 'wool_blue', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'wool_blue', count: 3 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'bed_blue', count: 1 }
  },
  {
    id: 'craft_bed_white',
    name: '白色床鋪',
    category: 'blocks',
    description: '純白舒適床鋪！放置後右鍵設定重生點並在夜晚睡覺跳至天亮。',
    pattern: ['WWW', 'PPP'],
    key: { W: 'wool_white', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'wool_white', count: 3 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'bed_white', count: 1 }
  },
  {
    id: 'craft_coal_block',
    name: '煤炭方塊',
    category: 'blocks',
    description: '由 9 顆煤炭壓縮的黑色建材與儲煤塊。',
    pattern: ['CCC', 'CCC', 'CCC'],
    key: { C: 'coal_ore' },
    requiresTable: true,
    ingredients: [{ id: 'coal_ore', count: 9 }],
    result: { id: 'coal_block', count: 1 }
  },
  {
    id: 'craft_iron_block',
    name: '鐵方塊',
    category: 'blocks',
    description: '由 9 份鐵礦精鑄的銀白金屬實心塊。',
    pattern: ['III', 'III', 'III'],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 9 }],
    result: { id: 'iron_block', count: 1 }
  },
  {
    id: 'craft_gold_block',
    name: '金方塊',
    category: 'decor',
    description: '耀眼奪目的黃金建築方塊。',
    pattern: ['GGG', 'GGG', 'GGG'],
    key: { G: 'gold_ore' },
    requiresTable: true,
    ingredients: [{ id: 'gold_ore', count: 9 }],
    result: { id: 'gold_block', count: 1 }
  },
  {
    id: 'craft_lapis_block',
    name: '青金石方塊',
    category: 'decor',
    description: '深邃湛藍的高雅寶石裝飾方塊。',
    pattern: ['LLL', 'LLL', 'LLL'],
    key: { L: 'lapis_lazuli' },
    requiresTable: true,
    ingredients: [{ id: 'lapis_lazuli', count: 9 }],
    result: { id: 'lapis_block', count: 1 }
  },
  {
    id: 'craft_mossy_cobblestone',
    name: '青苔鵝卵石 (x2)',
    category: 'decor',
    description: '爬滿青苔的古老遺跡石塊。',
    pattern: ['CL'],
    key: { C: 'cobblestone', L: 'leaves' },
    ingredients: [
      { id: 'cobblestone', count: 1 },
      { id: 'leaves', count: 1 }
    ],
    result: { id: 'mossy_cobblestone', count: 2 }
  },
  {
    id: 'craft_nether_brick',
    name: '地獄磚塊 (x4)',
    category: 'blocks',
    description: '由地獄石燒製的深紅暗色堡壘磚塊。',
    pattern: ['NN', 'NN'],
    key: { N: 'netherrack' },
    ingredients: [{ id: 'netherrack', count: 4 }],
    result: { id: 'nether_brick', count: 4 }
  },
  {
    id: 'craft_sea_lantern',
    name: '海燈籠',
    category: 'decor',
    description: '閃耀碧藍冷光的海底神殿照明方塊。',
    pattern: ['PGP', 'GGG', 'PGP'],
    key: { P: 'prismarine', G: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'prismarine', count: 4 },
      { id: 'glowstone', count: 5 }
    ],
    result: { id: 'sea_lantern', count: 1 }
  },
  {
    id: 'craft_slime_block',
    name: '史萊姆方塊',
    category: 'blocks',
    description: '踩上去會高高彈起的彈力果凍方塊！',
    pattern: ['SSS', 'SSS', 'SSS'],
    key: { S: 'slime_ball' },
    requiresTable: true,
    ingredients: [{ id: 'slime_ball', count: 9 }],
    result: { id: 'slime_block', count: 1 }
  },
  {
    id: 'craft_bone_block',
    name: '骨頭方塊',
    category: 'decor',
    description: '由骸骨壓縮而成的化石裝飾方塊。',
    pattern: ['BBB', 'BBB', 'BBB'],
    key: { B: 'bone' },
    requiresTable: true,
    ingredients: [{ id: 'bone', count: 9 }],
    result: { id: 'bone_block', count: 1 }
  },
  {
    id: 'craft_jukebox',
    name: '唱片機',
    category: 'decor',
    description: '鑲嵌鑽石唱針的木質唱片機！放置後右鍵可演奏快樂旋律。',
    pattern: ['PPP', 'PDP', 'PPP'],
    key: { P: 'planks', D: 'diamond' },
    requiresTable: true,
    ingredients: [
      { id: 'planks', count: 8 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'jukebox', count: 1 }
  },
  {
    id: 'craft_enchanting_table',
    name: '附魔台',
    category: 'blocks',
    description: '神聖魔法工作台！拿著武器或工具右鍵點擊即可賦予強化祝福！',
    pattern: [' W ', 'DOD', 'OOO'],
    key: { W: 'wheat', D: 'diamond', O: 'obsidian' },
    requiresTable: true,
    ingredients: [
      { id: 'wheat', count: 1 },
      { id: 'diamond', count: 2 },
      { id: 'obsidian', count: 4 }
    ],
    result: { id: 'enchanting_table', count: 1 }
  },
  {
    id: 'craft_anvil',
    name: '鐵砧',
    category: 'blocks',
    description: '厚重實心的鍛造鐵砧，基地工坊必備設施。',
    pattern: ['BBB', ' I ', 'III'],
    key: { B: 'iron_block', I: 'iron_ore' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_block', count: 3 },
      { id: 'iron_ore', count: 4 }
    ],
    result: { id: 'anvil', count: 1 }
  },

  // ==========================================
  // 盔甲與防具 (Armor & Defense Gear)
  // ==========================================
  {
    id: 'craft_leather_helmet',
    name: '皮革頭盔',
    category: 'tools',
    description: '輕便的皮革護頭裝備，提供 +1 盔甲值防禦。',
    pattern: ['WWW', 'W W'],
    key: { W: 'wool_white' },
    requiresTable: true,
    ingredients: [{ id: 'wool_white', count: 5 }],
    result: { id: 'leather_helmet', count: 1 }
  },
  {
    id: 'craft_leather_chestplate',
    name: '皮革胸甲',
    category: 'tools',
    description: '堅韌的皮革護胸戰衣，提供 +3 盔甲值防禦。',
    pattern: ['W W', 'WWW', 'WWW'],
    key: { W: 'wool_white' },
    requiresTable: true,
    ingredients: [{ id: 'wool_white', count: 8 }],
    result: { id: 'leather_chestplate', count: 1 }
  },
  {
    id: 'craft_leather_leggings',
    name: '皮革護腿',
    category: 'tools',
    description: '柔軟靈活的皮革護腿，提供 +2 盔甲值防禦。',
    pattern: ['WWW', 'W W', 'W W'],
    key: { W: 'wool_white' },
    requiresTable: true,
    ingredients: [{ id: 'wool_white', count: 7 }],
    result: { id: 'leather_leggings', count: 1 }
  },
  {
    id: 'craft_leather_boots',
    name: '皮革靴子',
    category: 'tools',
    description: '輕巧耐磨的冒險長靴，提供 +1 盔甲值防禦。',
    pattern: ['W W', 'W W'],
    key: { W: 'wool_white' },
    requiresTable: true,
    ingredients: [{ id: 'wool_white', count: 4 }],
    result: { id: 'leather_boots', count: 1 }
  },
  {
    id: 'craft_gold_helmet',
    name: '黃金頭盔',
    category: 'tools',
    description: '閃耀金色光澤的皇家頭盔，提供 +2 盔甲值防禦。',
    pattern: ['GGG', 'G G'],
    key: { G: 'gold_ore' },
    requiresTable: true,
    ingredients: [{ id: 'gold_ore', count: 5 }],
    result: { id: 'gold_helmet', count: 1 }
  },
  {
    id: 'craft_gold_chestplate',
    name: '黃金胸甲',
    category: 'tools',
    description: '純金鍛造的華麗胸甲，提供 +5 盔甲值防禦。',
    pattern: ['G G', 'GGG', 'GGG'],
    key: { G: 'gold_ore' },
    requiresTable: true,
    ingredients: [{ id: 'gold_ore', count: 8 }],
    result: { id: 'gold_chestplate', count: 1 }
  },
  {
    id: 'craft_gold_leggings',
    name: '黃金護腿',
    category: 'tools',
    description: '耀眼黃金腿甲，提供 +3 盔甲值防禦。',
    pattern: ['GGG', 'G G', 'G G'],
    key: { G: 'gold_ore' },
    requiresTable: true,
    ingredients: [{ id: 'gold_ore', count: 7 }],
    result: { id: 'gold_leggings', count: 1 }
  },
  {
    id: 'craft_gold_boots',
    name: '黃金戰靴',
    category: 'tools',
    description: '金光閃閃的騎士長靴，提供 +1 盔甲值防禦。',
    pattern: ['G G', 'G G'],
    key: { G: 'gold_ore' },
    requiresTable: true,
    ingredients: [{ id: 'gold_ore', count: 4 }],
    result: { id: 'gold_boots', count: 1 }
  },
  {
    id: 'craft_iron_helmet',
    name: '鐵製頭盔',
    category: 'tools',
    description: '堅固實用的精鐵頭盔，提供 +2 盔甲值防禦。',
    pattern: ['III', 'I I'],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 5 }],
    result: { id: 'iron_helmet', count: 1 }
  },
  {
    id: 'craft_iron_chestplate',
    name: '鐵製胸甲',
    category: 'tools',
    description: '厚實可靠的鐵甲護胸，大幅降低怪物攻擊傷害 (+6 盔甲值)。',
    pattern: ['I I', 'III', 'III'],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 8 }],
    result: { id: 'iron_chestplate', count: 1 }
  },
  {
    id: 'craft_iron_leggings',
    name: '鐵製護腿',
    category: 'tools',
    description: '重裝鐵製腿甲，穩固保護下肢 (+5 盔甲值)。',
    pattern: ['III', 'I I', 'I I'],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 7 }],
    result: { id: 'iron_leggings', count: 1 }
  },
  {
    id: 'craft_iron_boots',
    name: '鐵製戰靴',
    category: 'tools',
    description: '包鐵防護戰靴，提供 +2 盔甲值防禦。',
    pattern: ['I I', 'I I'],
    key: { I: 'iron_ore' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ore', count: 4 }],
    result: { id: 'iron_boots', count: 1 }
  },
  {
    id: 'craft_diamond_helmet',
    name: '鑽石頭盔',
    category: 'tools',
    description: '頂級璀璨鑽石頭盔，提供 +3 盔甲值防禦。',
    pattern: ['DDD', 'D D'],
    key: { D: 'diamond' },
    requiresTable: true,
    ingredients: [{ id: 'diamond', count: 5 }],
    result: { id: 'diamond_helmet', count: 1 }
  },
  {
    id: 'craft_diamond_chestplate',
    name: '鑽石胸甲',
    category: 'tools',
    description: '堅不可摧的鑽石胸甲！單件提供高達 +8 盔甲值防禦。',
    pattern: ['D D', 'DDD', 'DDD'],
    key: { D: 'diamond' },
    requiresTable: true,
    ingredients: [{ id: 'diamond', count: 8 }],
    result: { id: 'diamond_chestplate', count: 1 }
  },
  {
    id: 'craft_diamond_leggings',
    name: '鑽石護腿',
    category: 'tools',
    description: '傳說級鑽石腿甲，提供 +6 盔甲值防禦。',
    pattern: ['DDD', 'D D', 'D D'],
    key: { D: 'diamond' },
    requiresTable: true,
    ingredients: [{ id: 'diamond', count: 7 }],
    result: { id: 'diamond_leggings', count: 1 }
  },
  {
    id: 'craft_diamond_boots',
    name: '鑽石戰靴',
    category: 'tools',
    description: '閃耀天藍光芒的鑽石戰靴，提供 +3 盔甲值防禦。',
    pattern: ['D D', 'D D'],
    key: { D: 'diamond' },
    requiresTable: true,
    ingredients: [{ id: 'diamond', count: 4 }],
    result: { id: 'diamond_boots', count: 1 }
  },
  {
    id: 'craft_seraphim_halo_helmet',
    name: '熾天使光環頭盔',
    category: 'tools',
    description: '神聖熾天使降臨的純金浮空光環！戴上即獲得生命回復、神聖抗性、天界迅捷與天使輕盈無限加護，脫下即消散。',
    pattern: ['GDG', 'G G', ' L '],
    key: { G: 'gold_block', D: 'diamond', L: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_block', count: 4 },
      { id: 'diamond', count: 1 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'seraphim_halo_helmet', count: 1 }
  },

  // ==========================================
  // 生存道具與生怪蛋 (Survival & Spawn Eggs)
  // ==========================================
  {
    id: 'craft_torch',
    name: '火把 (x4)',
    category: 'survival',
    description: '照亮周圍黑暗，防止夜間怪物在附近生成。',
    pattern: ['C', 'S'],
    key: { C: 'coal_ore', S: 'stick' },
    ingredients: [
      { id: 'coal_ore', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'torch', count: 4 }
  },
  {
    id: 'craft_arrow',
    name: '羽箭 (x4)',
    category: 'survival',
    description: '長弓專用箭矢，射程遠且具擊退穿透力。',
    pattern: ['C', 'S', 'S'],
    key: { C: 'coal_ore', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'stick', count: 2 },
      { id: 'coal_ore', count: 1 }
    ],
    result: { id: 'arrow', count: 4 }
  },
  {
    id: 'craft_tnt',
    name: 'TNT 炸藥 (x2)',
    category: 'survival',
    description: '高爆炸性方塊！適合大範圍開山破石採礦。',
    pattern: ['CSC', 'SCS', 'CSC'],
    key: { S: 'sand', C: 'coal_ore' },
    requiresTable: true,
    ingredients: [
      { id: 'sand', count: 4 },
      { id: 'coal_ore', count: 4 }
    ],
    result: { id: 'tnt', count: 2 }
  },
  {
    id: 'craft_apple_snack',
    name: '採集野果乾糧',
    category: 'survival',
    description: '食用可恢復 4 點生命值與 5 點飽食度。',
    pattern: ['LL', 'LL'],
    key: { L: 'leaves' },
    ingredients: [{ id: 'leaves', count: 4 }],
    result: { id: 'apple', count: 1 }
  },
  {
    id: 'craft_bread',
    name: '手工烘焙麵包 (x1)',
    category: 'survival',
    description: '利用收割的小麥烘焙香噴噴的麵包，恢復 6 點飽食度與 5 點生命。',
    pattern: ['WWW'],
    key: { W: 'wheat' },
    requiresTable: true,
    ingredients: [{ id: 'wheat', count: 3 }],
    result: { id: 'bread', count: 1 }
  },
  {
    id: 'craft_golden_apple',
    name: '神聖金蘋果',
    category: 'survival',
    description: '包裹金屬聖光的奇蹟蘋果，食用立即補滿全部生命值與飽食度！',
    pattern: ['III', 'IAI', 'III'],
    key: { I: 'iron_ore', A: 'apple' },
    requiresTable: true,
    ingredients: [
      { id: 'apple', count: 1 },
      { id: 'iron_ore', count: 8 }
    ],
    result: { id: 'golden_apple', count: 1 }
  },
  {
    id: 'craft_pumpkin_seeds',
    name: '南瓜種子 (x4)',
    category: 'survival',
    description: '從整顆南瓜取出的種子，可播種在耕地或草地上等待結果！',
    pattern: ['P'],
    key: { P: 'pumpkin' },
    ingredients: [{ id: 'pumpkin', count: 1 }],
    result: { id: 'pumpkin_seeds', count: 4 }
  },
  {
    id: 'craft_melon_seeds',
    name: '西瓜種子 (x2)',
    category: 'survival',
    description: '從西瓜片取出的種子，種在耕地上可長出大西瓜方塊！',
    pattern: ['M'],
    key: { M: 'melon_slice' },
    ingredients: [{ id: 'melon_slice', count: 1 }],
    result: { id: 'melon_seeds', count: 2 }
  },
  {
    id: 'craft_pumpkin_pie',
    name: '香甜南瓜派 (x2)',
    category: 'survival',
    description: '以南瓜、甘蔗糖與小麥烘焙的甜點，恢復 6 生命與 8 飽食度！',
    pattern: ['PSW'],
    key: { P: 'pumpkin', S: 'sugar_cane', W: 'wheat' },
    ingredients: [
      { id: 'pumpkin', count: 1 },
      { id: 'sugar_cane', count: 1 },
      { id: 'wheat', count: 1 }
    ],
    result: { id: 'pumpkin_pie', count: 2 }
  },
  {
    id: 'craft_spawn_egg_pig',
    name: '豬生怪蛋',
    category: 'survival',
    description: '召喚一隻可愛的小豬，右鍵點擊地面使用。',
    ingredients: [
      { id: 'wheat', count: 4 },
      { id: 'apple', count: 2 }
    ],
    result: { id: 'spawn_egg_pig', count: 1 }
  },
  {
    id: 'craft_spawn_egg_sheep',
    name: '綿羊生怪蛋',
    category: 'survival',
    description: '召喚一隻蓬鬆綿羊，右鍵點擊地面使用。',
    ingredients: [
      { id: 'wheat', count: 6 },
      { id: 'bone', count: 1 }
    ],
    result: { id: 'spawn_egg_sheep', count: 1 }
  },
  {
    id: 'craft_spawn_egg_wolf',
    name: '狼生怪蛋',
    category: 'survival',
    description: '召喚一隻森林狼，右鍵點擊地面使用。',
    ingredients: [
      { id: 'bone', count: 4 },
      { id: 'porkchop', count: 1 }
    ],
    result: { id: 'spawn_egg_wolf', count: 1 }
  },
  {
    id: 'craft_spawn_egg_iron_golem',
    name: '鐵魔像生怪蛋',
    category: 'survival',
    description: '召喚強大的鐵魔像守護者，會自動擊退周圍怪物！',
    ingredients: [
      { id: 'iron_ore', count: 6 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'spawn_egg_iron_golem', count: 1 }
  },
  {
    id: 'craft_heaven_eye',
    name: '天界之眼',
    category: 'survival',
    description: '以鐵魔像生怪蛋與蜘蛛眼合成！右鍵投擲可指引天界傳送門遺跡方向，也能鑲嵌開啟天界傳送之門。',
    ingredients: [
      { id: 'spawn_egg_iron_golem', count: 1 },
      { id: 'spider_eye', count: 1 }
    ],
    result: { id: 'heaven_eye', count: 1 }
  },
  // Classic Blocks & Redstone / Decor Recipes
  {
    id: 'craft_jungle_planks',
    name: '叢林木板',
    category: 'blocks',
    description: '將叢林原木分解為 4 塊叢林木板。',
    pattern: ['#'],
    key: { '#': 'jungle_wood' },
    ingredients: [{ id: 'jungle_wood', count: 1 }],
    result: { id: 'jungle_planks', count: 4 }
  },
  {
    id: 'craft_acacia_planks',
    name: '相思木板',
    category: 'blocks',
    description: '將相思原木分解為 4 塊相思木板。',
    pattern: ['#'],
    key: { '#': 'acacia_wood' },
    ingredients: [{ id: 'acacia_wood', count: 1 }],
    result: { id: 'acacia_planks', count: 4 }
  },
  {
    id: 'craft_dark_oak_planks',
    name: '黑橡木板',
    category: 'blocks',
    description: '將黑橡原木分解為 4 塊黑橡木板。',
    pattern: ['#'],
    key: { '#': 'dark_oak_wood' },
    ingredients: [{ id: 'dark_oak_wood', count: 1 }],
    result: { id: 'dark_oak_planks', count: 4 }
  },
  {
    id: 'craft_smooth_stone',
    name: '平滑石塊',
    category: 'blocks',
    description: '使用石頭打磨成整潔的平滑石塊。',
    pattern: ['SS', 'SS'],
    key: { S: 'stone' },
    ingredients: [{ id: 'stone', count: 4 }],
    result: { id: 'smooth_stone', count: 4 }
  },
  {
    id: 'craft_mossy_stone_bricks',
    name: '青苔石磚',
    category: 'blocks',
    description: '石磚與草叢/青苔合成的古老青苔石磚。',
    ingredients: [
      { id: 'stone_bricks', count: 1 },
      { id: 'leaves', count: 1 }
    ],
    result: { id: 'mossy_stone_bricks', count: 1 }
  },
  {
    id: 'craft_cracked_stone_bricks',
    name: '裂紋石磚',
    category: 'blocks',
    description: '帶有歲月裂痕的遺跡石磚。',
    ingredients: [
      { id: 'stone_bricks', count: 1 },
      { id: 'flint', count: 1 }
    ],
    result: { id: 'cracked_stone_bricks', count: 1 }
  },
  {
    id: 'craft_red_sandstone',
    name: '紅砂岩',
    category: 'blocks',
    description: '紅沙壓縮而成的赤褐色砂岩方塊。',
    pattern: ['SS', 'SS'],
    key: { S: 'red_sand' },
    ingredients: [{ id: 'red_sand', count: 4 }],
    result: { id: 'red_sandstone', count: 1 }
  },
  {
    id: 'craft_note_block',
    name: '音符盒',
    category: 'decor',
    requiresTable: true,
    description: '木板圍繞紅石粉打造的經典音樂方塊。',
    pattern: ['PPP', 'PRP', 'PPP'],
    key: { P: 'planks', R: 'redstone' },
    ingredients: [
      { id: 'planks', count: 8 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'note_block', count: 1 }
  },
  {
    id: 'craft_dispenser',
    name: '發射器',
    category: 'decor',
    requiresTable: true,
    description: '鵝卵石、長弓與紅石打造的經典機關發射器。',
    pattern: ['CCC', 'CBC', 'CRC'],
    key: { C: 'cobblestone', B: 'bow', R: 'redstone' },
    ingredients: [
      { id: 'cobblestone', count: 7 },
      { id: 'bow', count: 1 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'dispenser', count: 1 }
  },
  {
    id: 'craft_dropper',
    name: '投擲器',
    category: 'decor',
    requiresTable: true,
    description: '以鵝卵石與紅石製作的投擲機關。',
    pattern: ['CCC', 'C C', 'CRC'],
    key: { C: 'cobblestone', R: 'redstone' },
    ingredients: [
      { id: 'cobblestone', count: 7 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'dropper', count: 1 }
  },
  {
    id: 'craft_piston',
    name: '活塞',
    category: 'decor',
    requiresTable: true,
    description: '木板、鵝卵石、鐵錠與紅石合成的機械活塞。',
    pattern: ['PPP', 'CIC', 'CRC'],
    key: { P: 'planks', C: 'cobblestone', I: 'iron_ingot', R: 'redstone' },
    ingredients: [
      { id: 'planks', count: 3 },
      { id: 'cobblestone', count: 4 },
      { id: 'iron_ingot', count: 1 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'piston', count: 1 }
  },
  {
    id: 'craft_sticky_piston',
    name: '黏性活塞',
    category: 'decor',
    description: '活塞加上史萊姆球製成的黏性活塞。',
    pattern: ['S', 'P'],
    key: { S: 'slime_ball', P: 'piston' },
    ingredients: [
      { id: 'slime_ball', count: 1 },
      { id: 'piston', count: 1 }
    ],
    result: { id: 'sticky_piston', count: 1 }
  },
  {
    id: 'craft_redstone_lamp',
    name: '紅石燈',
    category: 'decor',
    requiresTable: true,
    description: '紅石粉與螢石合成的溫暖照明燈塊。',
    pattern: [' R ', 'RGR', ' R '],
    key: { R: 'redstone', G: 'glowstone' },
    ingredients: [
      { id: 'redstone', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'redstone_lamp', count: 1 }
  },
  {
    id: 'craft_ender_chest',
    name: '終界箱',
    category: 'decor',
    requiresTable: true,
    description: '黑曜石圍繞發光核心鍛造的神秘終界箱。',
    pattern: ['OOO', 'ODO', 'OOO'],
    key: { O: 'obsidian', D: 'diamond' },
    ingredients: [
      { id: 'obsidian', count: 8 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'ender_chest', count: 1 }
  },
  {
    id: 'craft_beacon',
    name: '烽火台',
    category: 'decor',
    requiresTable: true,
    description: '玻璃、黑曜石與鑽石鍛造的耀眼燈塔方塊。',
    pattern: ['GGG', 'GDG', 'OOO'],
    key: { G: 'glass', D: 'diamond', O: 'obsidian' },
    ingredients: [
      { id: 'glass', count: 5 },
      { id: 'diamond', count: 1 },
      { id: 'obsidian', count: 3 }
    ],
    result: { id: 'beacon', count: 1 }
  },
  {
    id: 'craft_cake',
    name: '鮮奶油蛋糕',
    category: 'survival',
    requiresTable: true,
    description: '小麥、甜蘋果與牛奶桶風味烘焙而成的慶祝蛋糕。',
    pattern: ['AAA', 'WWW', 'PPP'],
    key: { A: 'apple', W: 'wheat', P: 'pumpkin_pie' },
    ingredients: [
      { id: 'wheat', count: 3 },
      { id: 'apple', count: 2 }
    ],
    result: { id: 'cake', count: 1 }
  },
  {
    id: 'craft_hopper',
    name: '漏斗',
    category: 'decor',
    requiresTable: true,
    description: '鐵錠與儲物箱製成的經典漏斗方塊。',
    pattern: ['I I', 'ICI', ' I '],
    key: { I: 'iron_ingot', C: 'chest' },
    ingredients: [
      { id: 'iron_ingot', count: 5 },
      { id: 'chest', count: 1 }
    ],
    result: { id: 'hopper', count: 1 }
  },

  // ==========================================
  // 模組專屬合成配方 (Mod Recipes - Gated by requiredMod)
  // ==========================================
  // 1. Cyber Neon Tech Mod
  {
    id: 'mod_craft_energy_cell',
    name: '高能量子電池 (x2)',
    category: 'materials',
    description: '由紅石與青金石精煉而成的清潔量子能量核心，亦可應急充能。',
    pattern: [' L ', 'RIR', ' R '],
    key: { L: 'lapis_lazuli', R: 'redstone', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'lapis_lazuli', count: 1 },
      { id: 'redstone', count: 3 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'energy_cell', count: 2 },
    requiredMod: 'mod_cyber_tech'
  },
  {
    id: 'mod_craft_neon_cyan_block',
    name: '青藍霓虹磚 (x4)',
    category: 'blocks',
    description: '科技感十足的自發光青藍霓虹裝甲磚。',
    pattern: ['GEG', 'ECE', 'GEG'],
    key: { G: 'glass', E: 'energy_cell', C: 'stone_bricks' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 4 },
      { id: 'energy_cell', count: 4 },
      { id: 'stone_bricks', count: 1 }
    ],
    result: { id: 'neon_cyan_block', count: 4 },
    requiredMod: 'mod_cyber_tech'
  },
  {
    id: 'mod_craft_cyber_core_block',
    name: '量子能量核心方塊',
    category: 'decor',
    description: '閃耀電漿紫青脈衝光環的高科技核心樞紐。',
    pattern: ['RER', 'EDE', 'RER'],
    key: { R: 'redstone', E: 'energy_cell', D: 'diamond' },
    requiresTable: true,
    ingredients: [
      { id: 'redstone', count: 4 },
      { id: 'energy_cell', count: 4 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'cyber_core_block', count: 1 },
    requiredMod: 'mod_cyber_tech'
  },
  {
    id: 'mod_craft_plasma_glass',
    name: '電漿強化玻璃 (x4)',
    category: 'decor',
    description: '封裝青藍離子護欄的科幻透明玻璃帷幕。',
    pattern: [' G ', 'GEG', ' G '],
    key: { G: 'glass', E: 'energy_cell' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 4 },
      { id: 'energy_cell', count: 1 }
    ],
    result: { id: 'plasma_glass', count: 4 },
    requiredMod: 'mod_cyber_tech'
  },
  {
    id: 'mod_craft_cyber_blade',
    name: '電漿光劍',
    category: 'tools',
    description: '高頻電漿聚焦而成的光刃，攻擊力高達 14 點！',
    pattern: ['E', 'D', 'S'],
    key: { E: 'energy_cell', D: 'diamond', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'energy_cell', count: 1 },
      { id: 'diamond', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'cyber_blade', count: 1 },
    requiredMod: 'mod_cyber_tech'
  },
  {
    id: 'mod_craft_quantum_pickaxe',
    name: '量子超導鎬',
    category: 'tools',
    description: '超高速量子諧振礦鎬，可瞬間開採黑曜石與一切稀有礦脈！',
    pattern: ['DED', ' S ', ' S '],
    key: { D: 'diamond', E: 'energy_cell', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'energy_cell', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'quantum_pickaxe', count: 1 },
    requiredMod: 'mod_cyber_tech'
  },

  // 2. Japanese Zen Craft Mod
  {
    id: 'mod_craft_bamboo_block',
    name: '翠竹建築塊 (x4)',
    category: 'blocks',
    description: '以天然青綠植物纖維編紮而成的和風翠竹建築方塊。',
    pattern: ['SS', 'PP'],
    key: { S: 'sugar_cane', P: 'planks' },
    ingredients: [
      { id: 'sugar_cane', count: 2 },
      { id: 'planks', count: 2 }
    ],
    result: { id: 'bamboo_block', count: 4 },
    requiredMod: 'mod_japanese_zen'
  },
  {
    id: 'mod_craft_tatami_mat',
    name: '和室榻榻米 (x4)',
    category: 'decor',
    description: '編織細膩、附帶深青錦緞收邊的傳統和室榻榻米。',
    pattern: ['WW', 'PP'],
    key: { W: 'wheat', P: 'planks' },
    ingredients: [
      { id: 'wheat', count: 2 },
      { id: 'planks', count: 2 }
    ],
    result: { id: 'tatami_mat', count: 4 },
    requiredMod: 'mod_japanese_zen'
  },
  {
    id: 'mod_craft_shoji_screen',
    name: '和紙障子屏風 (x4)',
    category: 'decor',
    description: '透光和紙搭配杉木格子，營造柔和安寧的和室採光。',
    pattern: ['S S', 'SWS', 'S S'],
    key: { S: 'stick', W: 'wool_white' },
    requiresTable: true,
    ingredients: [
      { id: 'stick', count: 6 },
      { id: 'wool_white', count: 1 }
    ],
    result: { id: 'shoji_screen', count: 4 },
    requiredMod: 'mod_japanese_zen'
  },
  {
    id: 'mod_craft_matcha_tea',
    name: '宇治抹茶 (x2)',
    category: 'survival',
    description: '清香回甘的石磨宇治抹茶，飲用可恢復 6 點生命與 8 點飽食度。',
    pattern: ['L', 'W'],
    key: { L: 'leaves', W: 'sugar_cane' },
    ingredients: [
      { id: 'leaves', count: 1 },
      { id: 'sugar_cane', count: 1 }
    ],
    result: { id: 'matcha_tea', count: 2 },
    requiredMod: 'mod_japanese_zen'
  },
  {
    id: 'mod_craft_shuriken_star',
    name: '忍具・手裏劍 (x4)',
    category: 'tools',
    description: '鍛鐵淬火的四刃手裏劍，忍術工藝之象徵。',
    pattern: [' I ', 'I I', ' I '],
    key: { I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [{ id: 'iron_ingot', count: 4 }],
    result: { id: 'shuriken_star', count: 4 },
    requiredMod: 'mod_japanese_zen'
  },
  {
    id: 'mod_craft_katana_blade',
    name: '名刀・村正武士刀',
    category: 'tools',
    description: '千錘百鍊的和風長刃武士刀，攻擊力 13 點！',
    pattern: ['  I', ' I ', 'S  '],
    key: { I: 'iron_ingot', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 2 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'katana_blade', count: 1 },
    requiredMod: 'mod_japanese_zen'
  },

  // 3. Ancient Dragon Flame Mod
  {
    id: 'mod_craft_dragon_scale_block',
    name: '黑曜龍鱗磚 (x4)',
    category: 'blocks',
    description: '熔鑄黑曜石與深紅寶石而成的古代龍族鱗甲重磚。',
    pattern: ['OR', 'RO'],
    key: { O: 'obsidian', R: 'ruby_gem' },
    ingredients: [
      { id: 'obsidian', count: 2 },
      { id: 'ruby_gem', count: 2 }
    ],
    result: { id: 'dragon_scale_block', count: 4 },
    requiredMod: 'mod_dragon_flame'
  },
  {
    id: 'mod_craft_blaze_forge_brick',
    name: '烈焰鍛造磚 (x4)',
    category: 'decor',
    description: '內嵌流淌熾熱熔岩脈絡的鍛造工坊神磚。',
    pattern: ['NR', 'RN'],
    key: { N: 'netherrack', R: 'ruby_gem' },
    ingredients: [
      { id: 'netherrack', count: 2 },
      { id: 'ruby_gem', count: 2 }
    ],
    result: { id: 'blaze_forge_brick', count: 4 },
    requiredMod: 'mod_dragon_flame'
  },
  {
    id: 'mod_craft_dragonfire_sword',
    name: '龍炎聖劍',
    category: 'tools',
    description: '蘊含遠古紅龍之怒的最強神劍！造成高達 18 點毀滅傷害！',
    pattern: ['R', 'R', 'S'],
    key: { R: 'ruby_gem', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'ruby_gem', count: 2 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'dragonfire_sword', count: 1 },
    requiredMod: 'mod_dragon_flame'
  },
  {
    id: 'mod_craft_phoenix_apple',
    name: '鳳凰不死蘋果',
    category: 'survival',
    description: '浴火重生的奇蹟果實！一口補滿 20 點生命與 20 點飽食度！',
    pattern: ['RRR', 'RAR', 'RRR'],
    key: { R: 'ruby_gem', A: 'apple' },
    requiresTable: true,
    ingredients: [
      { id: 'ruby_gem', count: 8 },
      { id: 'apple', count: 1 }
    ],
    result: { id: 'phoenix_apple', count: 1 },
    requiredMod: 'mod_dragon_flame'
  },

  // 4. Atlantis Abyss Mod
  {
    id: 'mod_craft_mermaid_pearl',
    name: '人魚夜明珠 (x2)',
    category: 'materials',
    description: '凝聚深海瑩光與鑽石折射的水藍靈珠。',
    pattern: ['L', 'D'],
    key: { L: 'lapis_lazuli', D: 'diamond' },
    ingredients: [
      { id: 'lapis_lazuli', count: 1 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'mermaid_pearl', count: 2 },
    requiredMod: 'mod_atlantis_abyss'
  },
  {
    id: 'mod_craft_abyssal_coral_block',
    name: '深海珊瑚晶磚 (x4)',
    category: 'blocks',
    description: '在海底宮殿閃耀粉藍星光的活體珊瑚方塊。',
    pattern: ['PP', 'MM'],
    key: { P: 'prismarine', M: 'mermaid_pearl' },
    ingredients: [
      { id: 'prismarine', count: 2 },
      { id: 'mermaid_pearl', count: 2 }
    ],
    result: { id: 'abyssal_coral_block', count: 4 },
    requiredMod: 'mod_atlantis_abyss'
  },
  {
    id: 'mod_craft_trident_altar_block',
    name: '海神祭壇燈柱',
    category: 'decor',
    description: '雕刻黃金邊框與波塞頓三叉戟聖徽的水下燈柱。',
    pattern: [' G ', 'GMG', ' P '],
    key: { G: 'gold_ingot', M: 'mermaid_pearl', P: 'prismarine' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 3 },
      { id: 'mermaid_pearl', count: 1 },
      { id: 'prismarine', count: 1 }
    ],
    result: { id: 'trident_altar_block', count: 1 },
    requiredMod: 'mod_atlantis_abyss'
  },
  {
    id: 'mod_craft_sea_trident',
    name: '波塞頓三叉戟',
    category: 'tools',
    description: '海神親授的三叉戟神器！攻擊力 15 點！',
    pattern: ['MMM', ' S ', ' S '],
    key: { M: 'mermaid_pearl', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'mermaid_pearl', count: 3 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'sea_trident', count: 1 },
    requiredMod: 'mod_atlantis_abyss'
  },
  {
    id: 'mod_craft_kelp_roll',
    name: '海神壽司卷 (x2)',
    category: 'survival',
    description: '鮮美海苔捲入甜脆鮮穀與鮭魚餡料，回復 8 點生命與 10 點飽食度。',
    pattern: ['K', 'W'],
    key: { K: 'sugar_cane', W: 'wheat' },
    ingredients: [
      { id: 'sugar_cane', count: 1 },
      { id: 'wheat', count: 1 }
    ],
    result: { id: 'kelp_roll', count: 2 },
    requiredMod: 'mod_atlantis_abyss'
  },

  // 5. Sports Car & Highway Mod
  {
    id: 'mod_craft_asphalt_road_block',
    name: '瀝青車道柏油塊 (x4)',
    category: 'blocks',
    description: '附帶白色路肩與黃色虛線的高速公路柏油路面，跑車行駛於上方可獲得極速加成！',
    pattern: ['CC', 'SS'],
    key: { C: 'coal_ore', S: 'cobblestone' },
    ingredients: [
      { id: 'coal_ore', count: 2 },
      { id: 'cobblestone', count: 2 }
    ],
    result: { id: 'asphalt_road_block', count: 4 },
    requiredMod: 'mod_sports_car'
  },
  {
    id: 'mod_craft_road_guardrail_block',
    name: '公路反光護欄塊 (x4)',
    category: 'decor',
    description: '鋼製波紋車道護欄搭配高亮度反光標誌，完美守護賽道邊界。',
    pattern: ['II', 'RR'],
    key: { I: 'iron_ingot', R: 'redstone' },
    ingredients: [
      { id: 'iron_ingot', count: 2 },
      { id: 'redstone', count: 2 }
    ],
    result: { id: 'road_guardrail_block', count: 4 },
    requiredMod: 'mod_sports_car'
  },
  {
    id: 'mod_craft_car_wheel_part',
    name: '橡膠鋁圈車輪 (x2)',
    category: 'materials',
    description: '高性能防滑橡膠胎搭配鍛造鋁合金輪框，組裝跑車必備核心零件。',
    pattern: [' C ', 'CIC', ' C '],
    key: { C: 'coal_ore', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'coal_ore', count: 4 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'car_wheel_part', count: 2 },
    requiredMod: 'mod_sports_car'
  },
  {
    id: 'mod_craft_turbo_engine',
    name: '雙渦輪增壓引擎',
    category: 'materials',
    description: '結合鑽石軸承、黃金導管與紅石點火系統的超強跑車心臟。',
    pattern: ['IRI', 'GDG', 'IRI'],
    key: { I: 'iron_ingot', R: 'redstone', G: 'gold_ingot', D: 'diamond' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 4 },
      { id: 'redstone', count: 2 },
      { id: 'gold_ingot', count: 2 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'turbo_engine', count: 1 },
    requiredMod: 'mod_sports_car'
  },
  {
    id: 'mod_craft_red_sports_car',
    name: '紅色極速超跑',
    category: 'tools',
    description: '流線雙門超跑與尾翼設計！放置於地面或公路後右鍵登車飆速，支援爬坡行駛！',
    pattern: [' G ', 'RER', 'W W'],
    key: { G: 'glass', R: 'wool_red', E: 'turbo_engine', W: 'car_wheel_part' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 1 },
      { id: 'wool_red', count: 2 },
      { id: 'turbo_engine', count: 1 },
      { id: 'car_wheel_part', count: 2 }
    ],
    result: { id: 'red_sports_car', count: 1 },
    requiredMod: 'mod_sports_car'
  },
  {
    id: 'mod_craft_blue_police_car',
    name: '警用巡邏跑車',
    category: 'tools',
    description: '配備頂部紅藍閃爍爆閃警燈的高速截擊警車，維護方塊高速公路治安！',
    pattern: [' L ', 'BEB', 'W W'],
    key: { L: 'lapis_lazuli', B: 'wool_blue', E: 'turbo_engine', W: 'car_wheel_part' },
    requiresTable: true,
    ingredients: [
      { id: 'lapis_lazuli', count: 1 },
      { id: 'wool_blue', count: 2 },
      { id: 'turbo_engine', count: 1 },
      { id: 'car_wheel_part', count: 2 }
    ],
    result: { id: 'blue_police_car', count: 1 },
    requiredMod: 'mod_sports_car'
  },

  // 6. Luxury Cruise Ship Mod
  {
    id: 'mod_craft_harbor_pier_wood',
    name: '港口防滑柚木甲板 (x4)',
    category: 'blocks',
    description: '嵌有黃銅船釘的防水海港柚木碼頭地板，打造氣派遊輪停泊港灣。',
    pattern: ['PP', 'II'],
    key: { P: 'planks', I: 'iron_ingot' },
    ingredients: [
      { id: 'planks', count: 2 },
      { id: 'iron_ingot', count: 2 }
    ],
    result: { id: 'harbor_pier_wood', count: 4 },
    requiredMod: 'mod_luxury_cruise'
  },
  {
    id: 'mod_craft_buoy_beacon_block',
    name: '航道發光浮標燈 (x2)',
    category: 'decor',
    description: '紅白條紋海上助航燈塔浮標，在夜晚為豪華遊輪照亮安全進港航線！',
    pattern: [' T ', 'IRI', ' I '],
    key: { T: 'torch', I: 'iron_ingot', R: 'wool_red' },
    requiresTable: true,
    ingredients: [
      { id: 'torch', count: 1 },
      { id: 'iron_ingot', count: 3 },
      { id: 'wool_red', count: 1 }
    ],
    result: { id: 'buoy_beacon_block', count: 2 },
    requiredMod: 'mod_luxury_cruise'
  },
  {
    id: 'mod_craft_yacht_speedboat',
    name: '白色流線快艇',
    category: 'tools',
    description: '搭載雙外掛引擎與桃花心木日光甲板的海上快艇！放置水面後右鍵登船疾馳！',
    pattern: [' G ', 'IBI', 'PPP'],
    key: { G: 'glass', I: 'iron_ingot', B: 'oak_boat', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 1 },
      { id: 'iron_ingot', count: 2 },
      { id: 'oak_boat', count: 1 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'yacht_speedboat', count: 1 },
    requiredMod: 'mod_luxury_cruise'
  },
  {
    id: 'mod_craft_luxury_cruise_ship',
    name: '豪華海洋大遊輪',
    category: 'tools',
    description: '擁有雙層上層建築、救生艇、旋轉雷達與雙冒煙煙囪的海上宮殿大遊輪！對準水面放下即可登艦領航！',
    pattern: ['GGG', 'IQI', 'BBB'],
    key: { G: 'gold_ingot', I: 'iron_ingot', Q: 'quartz_block', B: 'oak_boat' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 3 },
      { id: 'iron_ingot', count: 2 },
      { id: 'quartz_block', count: 1 },
      { id: 'oak_boat', count: 3 }
    ],
    result: { id: 'luxury_cruise_ship', count: 1 },
    requiredMod: 'mod_luxury_cruise'
  },
  // Mod: Amusement Park (mod_amusement_park)
  {
    id: 'mod_craft_bounce_pad_block',
    name: '彈跳彈簧墊 (x2)',
    category: 'blocks',
    description: '踩上去瞬間將玩家高高彈向空中並減緩墜落衝擊的遊樂園彈簧墊！',
    pattern: ['III', 'ISI', 'RRR'],
    key: { I: 'iron_ingot', S: 'slime_block', R: 'redstone' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 5 },
      { id: 'slime_block', count: 1 },
      { id: 'redstone', count: 3 }
    ],
    result: { id: 'bounce_pad_block', count: 2 },
    requiredMod: 'mod_amusement_park'
  },
  {
    id: 'mod_craft_speed_boost_pad',
    name: '極速衝刺跑道 (x4)',
    category: 'blocks',
    description: '讓步行玩家與陸地載具瞬間獲得極速衝刺加成的發光加速跑道！',
    pattern: ['GGG', 'RIR', 'SSS'],
    key: { G: 'gold_ingot', R: 'redstone', I: 'iron_ingot', S: 'stone' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 3 },
      { id: 'redstone', count: 2 },
      { id: 'iron_ingot', count: 1 },
      { id: 'stone', count: 3 }
    ],
    result: { id: 'speed_boost_pad', count: 4 },
    requiredMod: 'mod_amusement_park'
  },
  {
    id: 'mod_craft_confetti_party_block',
    name: '彩色派對禮花箱 (x2)',
    category: 'blocks',
    description: '右鍵點擊即可噴發繽紛彩紙煙火並奏響派對慶祝音效的快樂方塊！',
    pattern: [' G ', 'WPW', ' R '],
    key: { G: 'gold_ingot', W: 'wool_white', P: 'planks', R: 'redstone' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 1 },
      { id: 'wool_white', count: 2 },
      { id: 'planks', count: 1 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'confetti_party_block', count: 2 },
    requiredMod: 'mod_amusement_park'
  },
  {
    id: 'mod_craft_bumper_kart',
    name: '遊樂園碰碰車',
    category: 'tools',
    description: '造型可愛的粉黃條紋碰碰車！放上地面右鍵即可乘駕，駛過加速跑道更能極速狂飆！',
    pattern: ['I I', 'WGW', 'III'],
    key: { I: 'iron_ingot', W: 'wool_red', G: 'gold_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 5 },
      { id: 'wool_red', count: 2 },
      { id: 'gold_ingot', count: 1 }
    ],
    result: { id: 'bumper_kart', count: 1 },
    requiredMod: 'mod_amusement_park'
  },
  {
    id: 'mod_craft_party_popper',
    name: '手持派對彩花筒',
    category: 'tools',
    description: '可重複使用的派對彩花砲！右鍵朝前方噴射七彩禮花與歡樂音效！',
    pattern: ['G', 'R', 'P'],
    key: { G: 'gold_ingot', R: 'wool_red', P: 'planks' },
    ingredients: [
      { id: 'gold_ingot', count: 1 },
      { id: 'wool_red', count: 1 },
      { id: 'planks', count: 1 }
    ],
    result: { id: 'party_popper', count: 1 },
    requiredMod: 'mod_amusement_park'
  },
  // Mod: Space Galaxy (mod_space_galaxy)
  {
    id: 'mod_craft_moon_cheese_stone',
    name: '月球起司低重力岩 (x4)',
    category: 'blocks',
    description: '踩在上面跳躍會進入低重力漫步狀態，躍上高空並輕盈緩降！',
    pattern: ['SG', 'GS'],
    key: { S: 'stone', G: 'glowstone' },
    ingredients: [
      { id: 'stone', count: 2 },
      { id: 'glowstone', count: 2 }
    ],
    result: { id: 'moon_cheese_stone', count: 4 },
    requiredMod: 'mod_space_galaxy'
  },
  {
    id: 'mod_craft_starlight_prism_block',
    name: '星光稜鏡能源塊 (x2)',
    category: 'blocks',
    description: '散發紫藍星輝的宇宙能源稜鏡方塊，能照亮廣大星際基地！',
    pattern: [' G ', 'GDG', ' G '],
    key: { G: 'glass', D: 'diamond' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 4 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'starlight_prism_block', count: 2 },
    requiredMod: 'mod_space_galaxy'
  },
  {
    id: 'mod_craft_nebula_crystal_glass',
    name: '星雲水晶玻璃 (x4)',
    category: 'blocks',
    description: '閃爍星塵的半透明宇宙紫晶觀景窗！',
    pattern: ['GLG', 'LGL'],
    key: { G: 'glass', L: 'lapis_lazuli' },
    ingredients: [
      { id: 'glass', count: 3 },
      { id: 'lapis_lazuli', count: 2 }
    ],
    result: { id: 'nebula_crystal_glass', count: 4 },
    requiredMod: 'mod_space_galaxy'
  },
  {
    id: 'mod_craft_moon_rover',
    name: '六輪月球探測車',
    category: 'tools',
    description: '配備金箔太陽能板與雷達天線的六輪太空探測車！右鍵置於地表即可駕駛探索！',
    pattern: ['GDG', 'III', 'C C'],
    key: { G: 'gold_ingot', D: 'diamond', I: 'iron_ingot', C: 'coal' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 2 },
      { id: 'diamond', count: 1 },
      { id: 'iron_ingot', count: 3 },
      { id: 'coal', count: 2 }
    ],
    result: { id: 'moon_rover', count: 1 },
    requiredMod: 'mod_space_galaxy'
  },
  {
    id: 'mod_craft_laser_saber',
    name: '星際雷射光劍',
    category: 'tools',
    description: '手持時會發出紫紅星光的超強宇宙雷射劍（傷害 15）！',
    pattern: ['D', 'G', 'I'],
    key: { D: 'diamond', G: 'glowstone', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 1 },
      { id: 'glowstone', count: 1 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'laser_saber', count: 1 },
    requiredMod: 'mod_space_galaxy'
  },
  {
    id: 'mod_craft_star_candy',
    name: '金平糖星星太空糧 (x4)',
    category: 'survival',
    description: '閃亮酥脆的星光糖果，右鍵食用可迅速恢復生命與飽食度！',
    pattern: [' G ', 'GSG', ' G '],
    key: { G: 'gold_ingot', S: 'sugar' },
    ingredients: [
      { id: 'gold_ingot', count: 4 },
      { id: 'sugar', count: 1 }
    ],
    result: { id: 'star_candy', count: 4 },
    requiredMod: 'mod_space_galaxy'
  },
  // Mod: Arcane Magic (mod_arcane_magic)
  {
    id: 'mod_craft_arcane_rune_block',
    name: '秘法符文石碑 (x2)',
    category: 'blocks',
    description: '刻有閃爍紫光古代魔法陣的奧術石碑方塊！',
    pattern: ['OLO', 'LGL', 'OLO'],
    key: { O: 'obsidian', L: 'lapis_lazuli', G: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'obsidian', count: 4 },
      { id: 'lapis_lazuli', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'arcane_rune_block', count: 2 },
    requiredMod: 'mod_arcane_magic'
  },
  {
    id: 'mod_craft_healing_crystal_block',
    name: '翡翠治癒水晶 (x2)',
    category: 'blocks',
    description: '站在上方或附近在生存模式中會持續為玩家回復生命值！',
    pattern: [' G ', 'GEG', ' G '],
    key: { G: 'glass', E: 'emerald' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 4 },
      { id: 'emerald', count: 1 }
    ],
    result: { id: 'healing_crystal_block', count: 2 },
    requiredMod: 'mod_arcane_magic'
  },
  {
    id: 'mod_craft_levitation_cloud_pad',
    name: '懸浮魔法雲墊 (x2)',
    category: 'blocks',
    description: '踩上即可乘風飄浮升空的奇幻雲朵踏墊！',
    pattern: ['FFF', 'CCC'],
    key: { F: 'feather', C: 'cloud_block' },
    requiresTable: true,
    ingredients: [
      { id: 'feather', count: 3 },
      { id: 'cloud_block', count: 3 }
    ],
    result: { id: 'levitation_cloud_pad', count: 2 },
    requiredMod: 'mod_arcane_magic'
  },
  {
    id: 'mod_craft_arcane_staff',
    name: '大魔導師星辰法杖',
    category: 'tools',
    description: '右鍵朝遠方發射秘法光束（射程 22 格、傷害 16），近戰也能揮擊！',
    pattern: [' D ', ' E ', ' S '],
    key: { D: 'diamond', E: 'emerald', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 1 },
      { id: 'emerald', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'arcane_staff', count: 1 },
    requiredMod: 'mod_arcane_magic'
  },
  {
    id: 'mod_craft_mana_potion',
    name: '魔法恢復魔藥 (x2)',
    category: 'survival',
    description: '隨時皆可飲用，瞬間回復 12 點生命與 8 點飽食度！',
    pattern: [' L ', 'GEG', ' G '],
    key: { L: 'lapis_lazuli', G: 'glass', E: 'emerald' },
    ingredients: [
      { id: 'lapis_lazuli', count: 1 },
      { id: 'glass', count: 3 },
      { id: 'emerald', count: 1 }
    ],
    result: { id: 'mana_potion', count: 2 },
    requiredMod: 'mod_arcane_magic'
  },
  {
    id: 'mod_craft_magic_broom',
    name: '魔法飛天掃帚',
    category: 'tools',
    description: '能同時在陸地與水面上空平穩漂浮疾馳的奇幻魔法掃帚！',
    pattern: ['  S', ' FS', 'HH '],
    key: { S: 'stick', F: 'feather', H: 'hay_block' },
    requiresTable: true,
    ingredients: [
      { id: 'stick', count: 2 },
      { id: 'feather', count: 1 },
      { id: 'hay_block', count: 2 }
    ],
    result: { id: 'magic_broom', count: 1 },
    requiredMod: 'mod_arcane_magic'
  },
  // Mod: Candy Kingdom (mod_candy_kingdom)
  {
    id: 'mod_craft_strawberry_wafer_block',
    name: '草莓夾心威化磚 (x4)',
    category: 'blocks',
    description: '層層香甜粉紅草莓與香草奶油夾心的夢幻糖果建築方塊！',
    pattern: ['SW', 'WS'],
    key: { S: 'sugar', W: 'wheat' },
    ingredients: [
      { id: 'sugar', count: 2 },
      { id: 'wheat', count: 2 }
    ],
    result: { id: 'strawberry_wafer_block', count: 4 },
    requiredMod: 'mod_candy_kingdom'
  },
  {
    id: 'mod_craft_rainbow_sugar_block',
    name: '彩虹方糖燈塊 (x2)',
    category: 'blocks',
    description: '散發柔和糖果色光芒的七彩方糖照明塊！',
    pattern: ['SGS', 'GSG'],
    key: { S: 'sugar', G: 'glowstone' },
    ingredients: [
      { id: 'sugar', count: 2 },
      { id: 'glowstone', count: 2 }
    ],
    result: { id: 'rainbow_sugar_block', count: 2 },
    requiredMod: 'mod_candy_kingdom'
  },
  {
    id: 'mod_craft_marshmallow_bounce_block',
    name: '棉花糖彈跳軟墊 (x2)',
    category: 'blocks',
    description: '軟綿綿的雲朵棉花糖方塊，高處落下時能溫柔回彈緩衝！',
    pattern: ['SW', 'WW'],
    key: { S: 'sugar', W: 'wool_white' },
    ingredients: [
      { id: 'sugar', count: 1 },
      { id: 'wool_white', count: 3 }
    ],
    result: { id: 'marshmallow_bounce_block', count: 2 },
    requiredMod: 'mod_candy_kingdom'
  },
  {
    id: 'mod_craft_candy_cane_hammer',
    name: '拐杖糖重擊戰錘',
    category: 'tools',
    description: '擁有鑽石鎬採礦效率與強力擊打手感的紅白拐杖糖戰錘！',
    pattern: ['SSS', 'ISI', ' I '],
    key: { S: 'sugar', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'sugar', count: 4 },
      { id: 'iron_ingot', count: 3 }
    ],
    result: { id: 'candy_cane_hammer', count: 1 },
    requiredMod: 'mod_candy_kingdom'
  },
  {
    id: 'mod_craft_rainbow_lollipop',
    name: '七彩巨大棒棒糖',
    category: 'survival',
    description: '既能揮舞攻擊怪物（傷害 9），也能直接右鍵品嘗回復體力的巨大棒棒糖！',
    pattern: [' SS', ' SS', ' T '],
    key: { S: 'sugar', T: 'stick' },
    ingredients: [
      { id: 'sugar', count: 4 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'rainbow_lollipop', count: 1 },
    requiredMod: 'mod_candy_kingdom'
  },

  // Mod: Steampunk Clockwork (mod_steampunk_clockwork)
  {
    id: 'mod_craft_brass_gear_block',
    name: '黃銅齒輪方塊 (x4)',
    category: 'blocks',
    description: '鑲嵌精密齒輪與黃銅鉚釘的復古機械建材！',
    pattern: ['IGI', 'GIG', 'IGI'],
    key: { I: 'iron_ingot', G: 'gold_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 5 },
      { id: 'gold_ingot', count: 4 }
    ],
    result: { id: 'brass_gear_block', count: 4 },
    requiredMod: 'mod_steampunk_clockwork'
  },
  {
    id: 'mod_craft_steam_vent_pad',
    name: '高壓蒸汽彈跳閥門 (x2)',
    category: 'blocks',
    description: '踩上去借助高壓蒸汽噴射高跳的機械機關！',
    pattern: ['III', 'GRG', 'CCC'],
    key: { I: 'iron_ingot', G: 'gold_ingot', R: 'redstone', C: 'coal_ore' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 3 },
      { id: 'gold_ingot', count: 2 },
      { id: 'redstone', count: 1 },
      { id: 'coal_ore', count: 3 }
    ],
    result: { id: 'steam_vent_pad', count: 2 },
    requiredMod: 'mod_steampunk_clockwork'
  },
  {
    id: 'mod_craft_clockwork_lantern',
    name: '發條琥珀燈籠 (x2)',
    category: 'blocks',
    description: '散發復古暖黃光芒的黃銅發條照明燈籠！',
    pattern: [' G ', 'GTG', ' G '],
    key: { G: 'gold_ingot', T: 'glowstone' },
    ingredients: [
      { id: 'gold_ingot', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'clockwork_lantern', count: 2 },
    requiredMod: 'mod_steampunk_clockwork'
  },
  {
    id: 'mod_craft_brass_wrench_blade',
    name: '黃銅發條大扳手',
    category: 'tools',
    description: '強大可靠的工業重武器，揮擊造成 13 點傷害！',
    pattern: ['G G', ' G ', ' I '],
    key: { G: 'gold_ingot', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 3 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'brass_wrench_blade', count: 1 },
    requiredMod: 'mod_steampunk_clockwork'
  },
  {
    id: 'mod_craft_steam_drill_pickaxe',
    name: '蒸汽鑽頭鎬',
    category: 'tools',
    description: '黑曜石等級高速采礦工具，能輕鬆鑿開各類硬岩與黑曜石！',
    pattern: ['DGD', ' R ', ' I '],
    key: { D: 'diamond', G: 'gold_ingot', R: 'redstone', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'gold_ingot', count: 1 },
      { id: 'redstone', count: 1 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'steam_drill_pickaxe', count: 1 },
    requiredMod: 'mod_steampunk_clockwork'
  },
  {
    id: 'mod_craft_espresso_gear_brew',
    name: '工匠特調黑咖啡 (x2)',
    category: 'survival',
    description: '香濃提神的蒸汽咖啡，飲用回復 +5 生命與 +9 飽食度！',
    pattern: [' C ', 'GSG'],
    key: { C: 'coal_ore', G: 'glass', S: 'sugar_cane' },
    ingredients: [
      { id: 'coal_ore', count: 1 },
      { id: 'glass', count: 2 },
      { id: 'sugar_cane', count: 1 }
    ],
    result: { id: 'espresso_gear_brew', count: 2 },
    requiredMod: 'mod_steampunk_clockwork'
  },

  // Mod: Frost & Viking Citadel (mod_frost_viking)
  {
    id: 'mod_craft_frost_brick_block',
    name: '寒冰雕紋石磚 (x4)',
    category: 'blocks',
    description: '剔透堅固的北歐冰宮建築石磚！',
    pattern: ['IS', 'SI'],
    key: { I: 'ice', S: 'stone_bricks' },
    ingredients: [
      { id: 'ice', count: 2 },
      { id: 'stone_bricks', count: 2 }
    ],
    result: { id: 'frost_brick_block', count: 4 },
    requiredMod: 'mod_frost_viking'
  },
  {
    id: 'mod_craft_glacial_crystal_lamp',
    name: '極光冰晶燈塊 (x2)',
    category: 'blocks',
    description: '散發清澈冰藍極光的冰雪城堡照明方塊！',
    pattern: [' I ', 'IGI', ' I '],
    key: { I: 'ice', G: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'ice', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'glacial_crystal_lamp', count: 2 },
    requiredMod: 'mod_frost_viking'
  },
  {
    id: 'mod_craft_slippery_glacier_pad',
    name: '極速冰霜滑道 (x4)',
    category: 'blocks',
    description: '踩上去猶如踩上溜冰鞋般高速滑行（1.85 倍速度）！',
    pattern: ['III', 'SGS'],
    key: { I: 'packed_ice', S: 'snow_block', G: 'diamond' },
    requiresTable: true,
    ingredients: [
      { id: 'packed_ice', count: 3 },
      { id: 'snow_block', count: 2 },
      { id: 'diamond', count: 1 }
    ],
    result: { id: 'slippery_glacier_pad', count: 4 },
    requiredMod: 'mod_frost_viking'
  },
  {
    id: 'mod_craft_frostbite_battleaxe',
    name: '霜狼戰斧',
    category: 'tools',
    description: '沉重鋒利的北境戰斧，可劈開木材並造成 15 點強大傷害！',
    pattern: ['DD ', 'DI ', ' S '],
    key: { D: 'diamond', I: 'ice', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 3 },
      { id: 'ice', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'frostbite_battleaxe', count: 1 },
    requiredMod: 'mod_frost_viking'
  },
  {
    id: 'mod_craft_glacier_helm',
    name: '寒霜維京角盔',
    category: 'tools',
    description: '堅固的冰鐵維京頭盔，提供 +4 防禦力！',
    pattern: ['DID', 'I I'],
    key: { D: 'diamond', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'iron_ingot', count: 3 }
    ],
    result: { id: 'glacier_helm', count: 1 },
    requiredMod: 'mod_frost_viking'
  },
  {
    id: 'mod_craft_viking_mead',
    name: '北境蜂蜜麥酒 (x2)',
    category: 'survival',
    description: '維京勇士暢飲的溫熱甜飲，回復 +8 生命與 +10 飽食度！',
    pattern: [' W ', 'GSG'],
    key: { W: 'wheat', G: 'glass', S: 'apple' },
    ingredients: [
      { id: 'wheat', count: 1 },
      { id: 'glass', count: 2 },
      { id: 'apple', count: 1 }
    ],
    result: { id: 'viking_mead', count: 2 },
    requiredMod: 'mod_frost_viking'
  },

  // Mod: Jurassic Dino Fossils (mod_jurassic_dino)
  {
    id: 'mod_craft_fossil_limestone_block',
    name: '恐龍化石石灰岩 (x4)',
    category: 'blocks',
    description: '保存史前菊石與骨骸印記的古生物展示岩塊！',
    pattern: ['SB', 'BS'],
    key: { S: 'sandstone', B: 'bone' },
    ingredients: [
      { id: 'sandstone', count: 2 },
      { id: 'bone', count: 2 }
    ],
    result: { id: 'fossil_limestone_block', count: 4 },
    requiredMod: 'mod_jurassic_dino'
  },
  {
    id: 'mod_craft_amber_resin_lamp',
    name: '遠古琥珀發光磚 (x2)',
    category: 'blocks',
    description: '封存著遠古飛蟲輪廓的發光金色琥珀磚！',
    pattern: [' G ', 'GSG', ' G '],
    key: { G: 'gold_ingot', S: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'amber_resin_lamp', count: 2 },
    requiredMod: 'mod_jurassic_dino'
  },
  {
    id: 'mod_craft_volcanic_basalt_brick',
    name: '火山玄武岩磚 (x4)',
    category: 'blocks',
    description: '夾帶微弱火山熔岩紋理的史前深色石磚！',
    pattern: ['CS', 'SC'],
    key: { C: 'cobblestone', S: 'magma_block' },
    ingredients: [
      { id: 'cobblestone', count: 2 },
      { id: 'magma_block', count: 2 }
    ],
    result: { id: 'volcanic_basalt_brick', count: 4 },
    requiredMod: 'mod_jurassic_dino'
  },
  {
    id: 'mod_craft_dino_claw_blade',
    name: '迅猛龍爪刃',
    category: 'tools',
    description: '宛如恐龍利爪般鋒利無比，攻擊力 14！',
    pattern: [' D ', ' B ', ' S '],
    key: { D: 'diamond', B: 'bone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 1 },
      { id: 'bone', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'dino_claw_blade', count: 1 },
    requiredMod: 'mod_jurassic_dino'
  },
  {
    id: 'mod_craft_fossil_excavator_pick',
    name: '考古化石開鑿鎬',
    category: 'tools',
    description: '考古學者專用的鑽石級精準採掘鎬！',
    pattern: ['DBD', ' S ', ' S '],
    key: { D: 'diamond', B: 'bone', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'bone', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'fossil_excavator_pick', count: 1 },
    requiredMod: 'mod_jurassic_dino'
  },
  {
    id: 'mod_craft_amber_drumstick',
    name: '炙烤恐龍巨腿排 (x2)',
    category: 'survival',
    description: '香噴噴的史前巨大烤肉排，回復 +12 生命與 +14 飽食度！',
    pattern: [' P ', ' S ', ' B '],
    key: { P: 'porkchop', S: 'steak', B: 'bone' },
    requiresTable: true,
    ingredients: [
      { id: 'porkchop', count: 1 },
      { id: 'steak', count: 1 },
      { id: 'bone', count: 1 }
    ],
    result: { id: 'amber_drumstick', count: 2 },
    requiredMod: 'mod_jurassic_dino'
  },

  // Mod: Pirate Treasure Cove (mod_pirate_treasure)
  {
    id: 'mod_craft_pirate_treasure_chest_block',
    name: '海盜黃金寶藏箱塊 (x2)',
    category: 'blocks',
    description: '鑲滿黃金包邊的七海海盜裝飾藏寶箱塊！',
    pattern: ['GGG', 'GCG', 'GGG'],
    key: { G: 'gold_ingot', C: 'chest' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 8 },
      { id: 'chest', count: 1 }
    ],
    result: { id: 'pirate_treasure_chest_block', count: 2 },
    requiredMod: 'mod_pirate_treasure'
  },
  {
    id: 'mod_craft_ship_cannon_block',
    name: '黑火藥艦砲方塊',
    category: 'blocks',
    description: '放置後對準右鍵即可發射璀璨禮砲火花的互動海盜艦砲！',
    pattern: ['III', 'ICI', 'PPP'],
    key: { I: 'iron_ingot', C: 'coal_ore', P: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 5 },
      { id: 'coal_ore', count: 1 },
      { id: 'planks', count: 3 }
    ],
    result: { id: 'ship_cannon_block', count: 1 },
    requiredMod: 'mod_pirate_treasure'
  },
  {
    id: 'mod_craft_emerald_coin_pile',
    name: '閃耀金幣寶石磚 (x2)',
    category: 'blocks',
    description: '散發耀眼金光的金幣與翡翠珠寶堆方塊！',
    pattern: ['GEG', 'GGG'],
    key: { G: 'gold_ingot', E: 'emerald' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 5 },
      { id: 'emerald', count: 1 }
    ],
    result: { id: 'emerald_coin_pile', count: 2 },
    requiredMod: 'mod_pirate_treasure'
  },
  {
    id: 'mod_craft_cutlass_sabre',
    name: '海盜船長彎刀',
    category: 'tools',
    description: '銀亮彎曲的船長佩刀，造成 14 點揮砍傷害！',
    pattern: [' D ', ' I ', ' G '],
    key: { D: 'diamond', I: 'iron_ingot', G: 'gold_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 1 },
      { id: 'iron_ingot', count: 1 },
      { id: 'gold_ingot', count: 1 }
    ],
    result: { id: 'cutlass_sabre', count: 1 },
    requiredMod: 'mod_pirate_treasure'
  },
  {
    id: 'mod_craft_flintlock_blaster',
    name: '燧發火槍禮砲',
    category: 'tools',
    description: '右鍵遠距射出 20 格金焰砲彈重創怪物（傷害 14）！',
    pattern: ['IIF', ' G '],
    key: { I: 'iron_ingot', F: 'flint', G: 'gold_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 2 },
      { id: 'flint', count: 1 },
      { id: 'gold_ingot', count: 1 }
    ],
    result: { id: 'flintlock_blaster', count: 1 },
    requiredMod: 'mod_pirate_treasure'
  },
  {
    id: 'mod_craft_pirate_grog',
    name: '船長萊姆果汁酒 (x2)',
    category: 'survival',
    description: '航海必備維他命飲品，飲用回復 +7 生命與 +9 飽食！',
    pattern: [' A ', 'GSG'],
    key: { A: 'apple', G: 'glass', S: 'sugar_cane' },
    ingredients: [
      { id: 'apple', count: 1 },
      { id: 'glass', count: 2 },
      { id: 'sugar_cane', count: 1 }
    ],
    result: { id: 'pirate_grog', count: 2 },
    requiredMod: 'mod_pirate_treasure'
  },

  // Mod: Pharaoh Pyramid (mod_pharaoh_pyramid)
  {
    id: 'mod_craft_pharaoh_hieroglyph_stone',
    name: '法老聖書體砂岩 (x4)',
    category: 'blocks',
    description: '刻有青金石與黃金浮雕的法老沙漠神廟壁石！',
    pattern: ['SG', 'LS'],
    key: { S: 'sandstone', G: 'gold_ingot', L: 'lapis_lazuli' },
    ingredients: [
      { id: 'sandstone', count: 2 },
      { id: 'gold_ingot', count: 1 },
      { id: 'lapis_lazuli', count: 1 }
    ],
    result: { id: 'pharaoh_hieroglyph_stone', count: 4 },
    requiredMod: 'mod_pharaoh_pyramid'
  },
  {
    id: 'mod_craft_sun_disk_lantern',
    name: '太陽神拉聖輝磚 (x2)',
    category: 'blocks',
    description: '照亮幽暗金字塔長廊的太陽神拉黃金光源方塊！',
    pattern: [' G ', 'GLG', ' G '],
    key: { G: 'gold_ingot', L: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'sun_disk_lantern', count: 2 },
    requiredMod: 'mod_pharaoh_pyramid'
  },
  {
    id: 'mod_craft_turquoise_scarab_tile',
    name: '聖甲蟲青金琉璃磚 (x4)',
    category: 'blocks',
    description: '法老宮廷御用的藍綠寶石琉璃地磚！',
    pattern: ['LG', 'EL'],
    key: { L: 'lapis_lazuli', G: 'gold_ingot', E: 'emerald' },
    ingredients: [
      { id: 'lapis_lazuli', count: 2 },
      { id: 'gold_ingot', count: 1 },
      { id: 'emerald', count: 1 }
    ],
    result: { id: 'turquoise_scarab_tile', count: 4 },
    requiredMod: 'mod_pharaoh_pyramid'
  },
  {
    id: 'mod_craft_anubis_khopesh',
    name: '阿努比斯黃金鐮劍',
    category: 'tools',
    description: '神殿守護者的神話彎鐮聖劍，攻擊力高達 16！',
    pattern: [' GG', ' DG', ' S '],
    key: { G: 'gold_ingot', D: 'diamond', S: 'obsidian' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 3 },
      { id: 'diamond', count: 1 },
      { id: 'obsidian', count: 1 }
    ],
    result: { id: 'anubis_khopesh', count: 1 },
    requiredMod: 'mod_pharaoh_pyramid'
  },
  {
    id: 'mod_craft_sandstorm_pickaxe',
    name: '太陽神黃金神鎬',
    category: 'tools',
    description: '融合黑曜石強度與黃金神力的終極挖掘神鎬！',
    pattern: ['GDG', ' O ', ' S '],
    key: { G: 'gold_ingot', D: 'diamond', O: 'obsidian', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 2 },
      { id: 'diamond', count: 1 },
      { id: 'obsidian', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'sandstorm_pickaxe', count: 1 },
    requiredMod: 'mod_pharaoh_pyramid'
  },
  {
    id: 'mod_craft_scarab_amulet_apple',
    name: '聖甲蟲黃金蜜棗 (x2)',
    category: 'survival',
    description: '閃耀神聖光芒的沙漠珍饈，回復 +14 生命與 +12 飽食度！',
    pattern: [' G ', 'GAG'],
    key: { G: 'gold_ingot', A: 'apple' },
    ingredients: [
      { id: 'gold_ingot', count: 3 },
      { id: 'apple', count: 1 }
    ],
    result: { id: 'scarab_amulet_apple', count: 2 },
    requiredMod: 'mod_pharaoh_pyramid'
  },

  // Mod: Panda Bamboo Sanctuary (mod_bamboo_panda)
  {
    id: 'mod_craft_panda_plush_block',
    name: '呆萌熊貓抱枕方塊 (x2)',
    category: 'blocks',
    description: '圓滾滾黑白配色、超可愛又柔軟的像素熊貓方塊！',
    pattern: ['BW', 'WB'],
    key: { B: 'wool_black', W: 'wool_white' },
    ingredients: [
      { id: 'wool_black', count: 2 },
      { id: 'wool_white', count: 2 }
    ],
    result: { id: 'panda_plush_block', count: 2 },
    requiredMod: 'mod_bamboo_panda'
  },
  {
    id: 'mod_craft_paper_lantern_gold',
    name: '暖光紙燈籠方塊 (x2)',
    category: 'blocks',
    description: '懸掛於竹林庭院廊下的溫馨和紙燈籠！',
    pattern: [' S ', 'GTG', ' S '],
    key: { S: 'stick', G: 'glowstone', T: 'planks' },
    requiresTable: true,
    ingredients: [
      { id: 'stick', count: 2 },
      { id: 'glowstone', count: 1 },
      { id: 'planks', count: 2 }
    ],
    result: { id: 'paper_lantern_gold', count: 2 },
    requiredMod: 'mod_bamboo_panda'
  },
  {
    id: 'mod_craft_jade_bamboo_tile',
    name: '翡翠竹編地板磚 (x4)',
    category: 'blocks',
    description: '清新翠綠的交錯編織竹林地板磚！',
    pattern: ['SW', 'WS'],
    key: { S: 'sugar_cane', W: 'planks' },
    ingredients: [
      { id: 'sugar_cane', count: 2 },
      { id: 'planks', count: 2 }
    ],
    result: { id: 'jade_bamboo_tile', count: 4 },
    requiredMod: 'mod_bamboo_panda'
  },
  {
    id: 'mod_craft_bamboo_bo_staff',
    name: '翠竹武術長棍',
    category: 'tools',
    description: '輕快俐落的東方武術長棍（傷害 12）！',
    pattern: ['S', 'I', 'S'],
    key: { S: 'sugar_cane', I: 'iron_ingot' },
    ingredients: [
      { id: 'sugar_cane', count: 2 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'bamboo_bo_staff', count: 1 },
    requiredMod: 'mod_bamboo_panda'
  },
  {
    id: 'mod_craft_panda_baozi',
    name: '熊貓造型鮮肉包 (x2)',
    category: 'survival',
    description: '熱騰騰可愛滿分的熊貓肉包，回復 +8 生命與 +12 飽食！',
    pattern: [' W ', 'WPW'],
    key: { W: 'wheat', P: 'porkchop' },
    ingredients: [
      { id: 'wheat', count: 3 },
      { id: 'porkchop', count: 1 }
    ],
    result: { id: 'panda_baozi', count: 2 },
    requiredMod: 'mod_bamboo_panda'
  },
  {
    id: 'mod_craft_honey_boba_tea',
    name: '黑糖珍珠鮮奶茶 (x2)',
    category: 'survival',
    description: '甜滋滋 Q 彈波霸鮮奶茶，飲用回復 +10 生命與 +10 飽食！',
    pattern: [' S ', 'GCG'],
    key: { S: 'sugar_cane', G: 'glass', C: 'coal_ore' },
    ingredients: [
      { id: 'sugar_cane', count: 1 },
      { id: 'glass', count: 2 },
      { id: 'coal_ore', count: 1 }
    ],
    result: { id: 'honey_boba_tea', count: 2 },
    requiredMod: 'mod_bamboo_panda'
  },

  // Mod: Spooky Haunted Manor (mod_spooky_halloween)
  {
    id: 'mod_craft_haunted_purple_brick',
    name: '幽靈紫磚壁壘 (x4)',
    category: 'blocks',
    description: '充滿哥德幽暗氣息的紫色石縫城堡磚塊！',
    pattern: ['SP', 'PS'],
    key: { S: 'stone_bricks', P: 'wool_purple' },
    ingredients: [
      { id: 'stone_bricks', count: 2 },
      { id: 'wool_purple', count: 2 }
    ],
    result: { id: 'haunted_purple_brick', count: 4 },
    requiredMod: 'mod_spooky_halloween'
  },
  {
    id: 'mod_craft_soul_lantern_block',
    name: '鬼火幽藍魂燈方塊 (x2)',
    category: 'blocks',
    description: '點綴萬聖莊園的幽藍鬼火照明燈！',
    pattern: [' I ', 'ILI', ' I '],
    key: { I: 'iron_ingot', L: 'lapis_lazuli' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 4 },
      { id: 'lapis_lazuli', count: 1 }
    ],
    result: { id: 'soul_lantern_block', count: 2 },
    requiredMod: 'mod_spooky_halloween'
  },
  {
    id: 'mod_craft_cobweb_trap_carpet',
    name: '女巫魔法彈力網墊 (x2)',
    category: 'blocks',
    description: '踩上將你彈上高空的紫光女巫魔法網墊！',
    pattern: ['WPW', 'PBP'],
    key: { W: 'wool_white', P: 'wool_purple', B: 'slime_ball' },
    requiresTable: true,
    ingredients: [
      { id: 'wool_white', count: 2 },
      { id: 'wool_purple', count: 3 },
      { id: 'slime_ball', count: 1 }
    ],
    result: { id: 'cobweb_trap_carpet', count: 2 },
    requiredMod: 'mod_spooky_halloween'
  },
  {
    id: 'mod_craft_reaper_scythe',
    name: '死神幽藍鐮刀',
    category: 'tools',
    description: '散發幽藍月光的威武月牙大鐮刀（攻擊力 16）！',
    pattern: ['DDO', ' S ', ' S '],
    key: { D: 'diamond', O: 'obsidian', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'obsidian', count: 1 },
      { id: 'stick', count: 2 }
    ],
    result: { id: 'reaper_scythe', count: 1 },
    requiredMod: 'mod_spooky_halloween'
  },
  {
    id: 'mod_craft_pumpkin_latte',
    name: '萬聖節肉桂南瓜拿鐵 (x2)',
    category: 'survival',
    description: '溫暖香濃的秋季限定南瓜拿鐵，回復 +7 生命與 +10 飽食！',
    pattern: [' P ', 'GSG'],
    key: { P: 'pumpkin', G: 'glass', S: 'sugar_cane' },
    ingredients: [
      { id: 'pumpkin', count: 1 },
      { id: 'glass', count: 2 },
      { id: 'sugar_cane', count: 1 }
    ],
    result: { id: 'pumpkin_latte', count: 2 },
    requiredMod: 'mod_spooky_halloween'
  },
  {
    id: 'mod_craft_vampire_candy_corn',
    name: '德古拉雙色怪味糖 (x4)',
    category: 'survival',
    description: '萬聖節討糖必備零食，隨時吃下回復 +5 生命與 +7 飽食！',
    pattern: ['SP', 'PS'],
    key: { S: 'sugar_cane', P: 'pumpkin' },
    ingredients: [
      { id: 'sugar_cane', count: 2 },
      { id: 'pumpkin', count: 2 }
    ],
    result: { id: 'vampire_candy_corn', count: 4 },
    requiredMod: 'mod_spooky_halloween'
  },

  // Mod: Honeybee Apiary Craft (mod_honeybee_apiary)
  {
    id: 'mod_craft_honeycomb_gold_block',
    name: '六角黃金蜂巢磚 (x4)',
    category: 'blocks',
    description: '金黃透亮的蜂蜜蜂巢建築方塊！',
    pattern: ['DY', 'YD'],
    key: { D: 'dandelion', Y: 'wool_yellow' },
    ingredients: [
      { id: 'dandelion', count: 2 },
      { id: 'wool_yellow', count: 2 }
    ],
    result: { id: 'honeycomb_gold_block', count: 4 },
    requiredMod: 'mod_honeybee_apiary'
  },
  {
    id: 'mod_craft_nectar_glow_block',
    name: '花蜜柔光結晶燈 (x2)',
    category: 'blocks',
    description: '流淌著金黃花蜜溫柔光暈的照明燈塊！',
    pattern: [' D ', 'DGD', ' D '],
    key: { D: 'dandelion', G: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'dandelion', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'nectar_glow_block', count: 2 },
    requiredMod: 'mod_honeybee_apiary'
  },
  {
    id: 'mod_craft_pollen_carpet_pad',
    name: '蒲公英花蜜加速墊 (x4)',
    category: 'blocks',
    description: '踩上去猶如御風採蜜般輕快加速（1.75 倍移動速度）！',
    pattern: ['DDD', 'SRS'],
    key: { D: 'dandelion', S: 'sugar_cane', R: 'redstone' },
    requiresTable: true,
    ingredients: [
      { id: 'dandelion', count: 3 },
      { id: 'sugar_cane', count: 2 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'pollen_carpet_pad', count: 4 },
    requiredMod: 'mod_honeybee_apiary'
  },
  {
    id: 'mod_craft_stinger_rapier',
    name: '蜜蜂女王毒刺細劍',
    category: 'tools',
    description: '黃金流光打造的高速細劍，傷害高達 13！',
    pattern: [' D ', ' G ', ' S '],
    key: { D: 'diamond', G: 'gold_ingot', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 1 },
      { id: 'gold_ingot', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'stinger_rapier', count: 1 },
    requiredMod: 'mod_honeybee_apiary'
  },
  {
    id: 'mod_craft_honey_jar_drink',
    name: '醇香百花蜂蜜罐 (x2)',
    category: 'survival',
    description: '甜美濃郁的天然百花蜜，飲用回復 +10 生命與 +10 飽食！',
    pattern: [' D ', 'GSG'],
    key: { D: 'dandelion', G: 'glass', S: 'sugar_cane' },
    ingredients: [
      { id: 'dandelion', count: 1 },
      { id: 'glass', count: 2 },
      { id: 'sugar_cane', count: 1 }
    ],
    result: { id: 'honey_jar_drink', count: 2 },
    requiredMod: 'mod_honeybee_apiary'
  },
  {
    id: 'mod_craft_royal_jelly_bread',
    name: '蜂王乳黃金吐司 (x2)',
    category: 'survival',
    description: '金黃酥脆的蜂王乳豪華吐司，回復 +12 生命與 +14 飽食！',
    pattern: [' D ', 'SBS'],
    key: { D: 'dandelion', S: 'sugar_cane', B: 'bread' },
    ingredients: [
      { id: 'dandelion', count: 1 },
      { id: 'sugar_cane', count: 2 },
      { id: 'bread', count: 1 }
    ],
    result: { id: 'royal_jelly_bread', count: 2 },
    requiredMod: 'mod_honeybee_apiary'
  },

  // Mod: Thunder Storm Olympus (mod_thunder_storm)
  {
    id: 'mod_craft_marble_olympus_pillar',
    name: '奧林帕斯白玉神柱 (x4)',
    category: 'blocks',
    description: '刻有黃金柱頭與直紋的白玉神殿石柱！',
    pattern: [' G ', ' Q ', ' G '],
    key: { G: 'gold_ingot', Q: 'quartz_block' },
    requiresTable: true,
    ingredients: [
      { id: 'gold_ingot', count: 2 },
      { id: 'quartz_block', count: 1 }
    ],
    result: { id: 'marble_olympus_pillar', count: 4 },
    requiredMod: 'mod_thunder_storm'
  },
  {
    id: 'mod_craft_lightning_coil_block',
    name: '特斯拉閃電線圈燈 (x2)',
    category: 'blocks',
    description: '高壓藍金閃電持續流竄的奧林帕斯發光方塊！',
    pattern: [' G ', 'DRD', ' I '],
    key: { G: 'glowstone', D: 'diamond', R: 'redstone', I: 'iron_ingot' },
    requiresTable: true,
    ingredients: [
      { id: 'glowstone', count: 1 },
      { id: 'diamond', count: 2 },
      { id: 'redstone', count: 1 },
      { id: 'iron_ingot', count: 1 }
    ],
    result: { id: 'lightning_coil_block', count: 2 },
    requiredMod: 'mod_thunder_storm'
  },
  {
    id: 'mod_craft_storm_cloud_pad',
    name: '雷雲急躍踏板 (x2)',
    category: 'blocks',
    description: '踩上去伴隨雷鳴彈射飛上高空的風暴雲墊！',
    pattern: ['CCC', 'GRG'],
    key: { C: 'cloud_block', G: 'gold_ingot', R: 'redstone' },
    requiresTable: true,
    ingredients: [
      { id: 'cloud_block', count: 3 },
      { id: 'gold_ingot', count: 2 },
      { id: 'redstone', count: 1 }
    ],
    result: { id: 'storm_cloud_pad', count: 2 },
    requiredMod: 'mod_thunder_storm'
  },
  {
    id: 'mod_craft_mjolnir_thunder_hammer',
    name: '雷神閃電戰錘',
    category: 'tools',
    description: '右鍵召喚 22 格閃電天雷打擊怪物（傷 17），亦可充當高速黑曜石鎬！',
    pattern: ['IDI', 'IGI', ' S '],
    key: { I: 'iron_ingot', D: 'diamond', G: 'gold_ingot', S: 'obsidian' },
    requiresTable: true,
    ingredients: [
      { id: 'iron_ingot', count: 4 },
      { id: 'diamond', count: 1 },
      { id: 'gold_ingot', count: 1 },
      { id: 'obsidian', count: 1 }
    ],
    result: { id: 'mjolnir_thunder_hammer', count: 1 },
    requiredMod: 'mod_thunder_storm'
  },
  {
    id: 'mod_craft_ambrosia_nectar',
    name: '眾神瓊漿仙露 (x2)',
    category: 'survival',
    description: '奧林帕斯眾神享用的神聖飲品，一口回復 +16 生命與 +16 飽食！',
    pattern: [' G ', 'EAE'],
    key: { G: 'gold_ingot', E: 'emerald', A: 'apple' },
    ingredients: [
      { id: 'gold_ingot', count: 1 },
      { id: 'emerald', count: 2 },
      { id: 'apple', count: 1 }
    ],
    result: { id: 'ambrosia_nectar', count: 2 },
    requiredMod: 'mod_thunder_storm'
  },

  // Mod: Crystal Geode Cave (mod_crystal_geode)
  {
    id: 'mod_craft_amethyst_geode_block',
    name: '紫水晶晶洞岩 (x4)',
    category: 'blocks',
    description: '玄武岩外殼包覆閃耀紫水晶簇的夢幻礦洞磚！',
    pattern: ['SL', 'DS'],
    key: { S: 'stone', L: 'lapis_lazuli', D: 'obsidian' },
    ingredients: [
      { id: 'stone', count: 2 },
      { id: 'lapis_lazuli', count: 1 },
      { id: 'obsidian', count: 1 }
    ],
    result: { id: 'amethyst_geode_block', count: 4 },
    requiredMod: 'mod_crystal_geode'
  },
  {
    id: 'mod_craft_prism_crystal_lamp',
    name: '虹彩水晶共鳴燈 (x2)',
    category: 'blocks',
    description: '散發柔和紫粉色光暈的水晶共鳴燈塊！',
    pattern: [' G ', 'GLG', ' G '],
    key: { G: 'glass', L: 'glowstone' },
    requiresTable: true,
    ingredients: [
      { id: 'glass', count: 4 },
      { id: 'glowstone', count: 1 }
    ],
    result: { id: 'prism_crystal_lamp', count: 2 },
    requiredMod: 'mod_crystal_geode'
  },
  {
    id: 'mod_craft_crystal_healing_tile',
    name: '粉晶舒緩回血磚 (x2)',
    category: 'blocks',
    description: '站立於上方時在生存模式會持續恢復生命值的治癒粉晶地磚！',
    pattern: [' P ', 'PEP', ' P '],
    key: { P: 'wool_pink', E: 'emerald' },
    requiresTable: true,
    ingredients: [
      { id: 'wool_pink', count: 4 },
      { id: 'emerald', count: 1 }
    ],
    result: { id: 'crystal_healing_tile', count: 2 },
    requiredMod: 'mod_crystal_geode'
  },
  {
    id: 'mod_craft_amethyst_greatsword',
    name: '紫晶聖殿大劍',
    category: 'tools',
    description: '鑲嵌深紫晶石的王者巨劍，造成 16 點強大傷害！',
    pattern: [' O ', ' D ', ' L '],
    key: { O: 'obsidian', D: 'diamond', L: 'lapis_lazuli' },
    requiresTable: true,
    ingredients: [
      { id: 'obsidian', count: 1 },
      { id: 'diamond', count: 1 },
      { id: 'lapis_lazuli', count: 1 }
    ],
    result: { id: 'amethyst_greatsword', count: 1 },
    requiredMod: 'mod_crystal_geode'
  },
  {
    id: 'mod_craft_crystal_resonance_pick',
    name: '水晶共鳴神鎬',
    category: 'tools',
    description: '共鳴水晶製成的頂級黑曜石級極速採礦鎬！',
    pattern: ['DOD', ' G ', ' S '],
    key: { D: 'diamond', O: 'obsidian', G: 'glass', S: 'stick' },
    requiresTable: true,
    ingredients: [
      { id: 'diamond', count: 2 },
      { id: 'obsidian', count: 1 },
      { id: 'glass', count: 1 },
      { id: 'stick', count: 1 }
    ],
    result: { id: 'crystal_resonance_pick', count: 1 },
    requiredMod: 'mod_crystal_geode'
  },
  {
    id: 'mod_craft_rock_candy_shard',
    name: '寶石結晶冰糖 (x4)',
    category: 'survival',
    description: '晶瑩清脆的結晶冰糖果，食用回復 +6 生命與 +9 飽食！',
    pattern: ['SL', 'LS'],
    key: { S: 'sugar_cane', L: 'lapis_lazuli' },
    ingredients: [
      { id: 'sugar_cane', count: 2 },
      { id: 'lapis_lazuli', count: 2 }
    ],
    result: { id: 'rock_candy_shard', count: 4 },
    requiredMod: 'mod_crystal_geode'
  }
];

export const ITEM_DEFINITIONS: Record<string, Omit<InventoryItem, 'count'>> = {
  dirt: { id: 'dirt', name: '泥土', maxStack: 64, type: 'block', blockType: 'dirt', iconColor: '#866043', iconSymbol: '⬛' },
  grass: { id: 'grass', name: '草方塊', maxStack: 64, type: 'block', blockType: 'grass', iconColor: '#5b8f32', iconSymbol: '🟩' },
  stone: { id: 'stone', name: '石頭', maxStack: 64, type: 'block', blockType: 'stone', iconColor: '#7c7c7c', iconSymbol: '⬜' },
  cobblestone: { id: 'cobblestone', name: '鵝卵石', maxStack: 64, type: 'block', blockType: 'cobblestone', iconColor: '#656565', iconSymbol: '🪨' },
  wood: { id: 'wood', name: '原木', maxStack: 64, type: 'block', blockType: 'wood', iconColor: '#675231', iconSymbol: '🪵' },
  planks: { id: 'planks', name: '木板', maxStack: 64, type: 'block', blockType: 'planks', iconColor: '#b8945f', iconSymbol: '📦' },
  leaves: { id: 'leaves', name: '樹葉', maxStack: 64, type: 'block', blockType: 'leaves', iconColor: '#38761d', iconSymbol: '🍃' },
  sand: { id: 'sand', name: '沙子', maxStack: 64, type: 'block', blockType: 'sand', iconColor: '#dfd59e', iconSymbol: '⏳' },
  coal_ore: { id: 'coal_ore', name: '煤炭', maxStack: 64, type: 'material', blockType: 'coal_ore', iconColor: '#2b2b2b', iconSymbol: '⚫' },
  iron_ore: { id: 'iron_ore', name: '鐵礦石', maxStack: 64, type: 'material', blockType: 'iron_ore', iconColor: '#d8af93', iconSymbol: '⚙️' },
  diamond_ore: { id: 'diamond_ore', name: '鑽石礦石', maxStack: 64, type: 'block', blockType: 'diamond_ore', iconColor: '#00e5ff', iconSymbol: '💎' },
  diamond_block: { id: 'diamond_block', name: '鑽石塊', maxStack: 64, type: 'block', blockType: 'diamond_block', iconColor: '#00e5ff', iconSymbol: '🔷' },
  redstone_ore: { id: 'redstone_ore', name: '紅石礦石', maxStack: 64, type: 'block', blockType: 'redstone_ore', iconColor: '#d50000', iconSymbol: '🔴' },
  redstone_block: { id: 'redstone_block', name: '紅石塊', maxStack: 64, type: 'block', blockType: 'redstone_block', iconColor: '#ff1744', iconSymbol: '🟥' },
  obsidian: { id: 'obsidian', name: '黑曜石', maxStack: 64, type: 'block', blockType: 'obsidian', iconColor: '#1e1430', iconSymbol: '🟣' },
  tnt: { id: 'tnt', name: 'TNT 炸藥', maxStack: 64, type: 'block', blockType: 'tnt', iconColor: '#d32f2f', iconSymbol: '🧨' },
  crafting_table: { id: 'crafting_table', name: '工作台', maxStack: 64, type: 'block', blockType: 'crafting_table', iconColor: '#b8864b', iconSymbol: '🛠️' },
  furnace: { id: 'furnace', name: '熔爐', maxStack: 64, type: 'block', blockType: 'furnace', iconColor: '#757575', iconSymbol: '🔥' },
  water: { id: 'water', name: '水方塊', maxStack: 64, type: 'block', blockType: 'water', iconColor: '#2196f3', iconSymbol: '💧' },
  lava: { id: 'lava', name: '岩漿方塊', maxStack: 64, type: 'block', blockType: 'lava', iconColor: '#ff5722', iconSymbol: '🌋' },
  brick: { id: 'brick', name: '紅磚方塊', maxStack: 64, type: 'block', blockType: 'brick', iconColor: '#9c4939', iconSymbol: '🧱' },
  glass: { id: 'glass', name: '玻璃', maxStack: 64, type: 'block', blockType: 'glass', iconColor: '#bce0fd', iconSymbol: '🪟' },
  torch: { id: 'torch', name: '火把', maxStack: 64, type: 'block', blockType: 'torch', iconColor: '#ffaa00', iconSymbol: '🔥' },
  glowstone: { id: 'glowstone', name: '螢石', maxStack: 64, type: 'block', blockType: 'glowstone', iconColor: '#ffd966', iconSymbol: '✨' },
  hay_block: { id: 'hay_block', name: '乾草捆', maxStack: 64, type: 'block', blockType: 'hay_block', iconColor: '#e6c855', iconSymbol: '🌾' },
  bookshelf: { id: 'bookshelf', name: '書架', maxStack: 64, type: 'block', blockType: 'bookshelf', iconColor: '#a6804a', iconSymbol: '📚' },
  farmland: { id: 'farmland', name: '耕地土', maxStack: 64, type: 'block', blockType: 'farmland', iconColor: '#4a2f16', iconSymbol: '🌱' },
  wheat_crop: { id: 'wheat_crop', name: '作物小麥', maxStack: 64, type: 'block', blockType: 'wheat_crop', iconColor: '#fbc02d', iconSymbol: '🌾' },
  aether_grass: { id: 'aether_grass', name: '天堂草方塊', maxStack: 64, type: 'block', blockType: 'aether_grass', iconColor: '#26c6da', iconSymbol: '🪽' },
  aether_dirt: { id: 'aether_dirt', name: '天堂聖土', maxStack: 64, type: 'block', blockType: 'aether_dirt', iconColor: '#5e548e', iconSymbol: '🟣' },
  aether_wood: { id: 'aether_wood', name: '天界金木', maxStack: 64, type: 'block', blockType: 'aether_wood', iconColor: '#b0bec5', iconSymbol: '🪵' },
  golden_leaves: { id: 'golden_leaves', name: '金色聖葉', maxStack: 64, type: 'block', blockType: 'golden_leaves', iconColor: '#ffc107', iconSymbol: '🌟' },
  cloud_block: { id: 'cloud_block', name: '白雲方塊', maxStack: 64, type: 'block', blockType: 'cloud_block', iconColor: '#e3f2fd', iconSymbol: '☁️' },
  emerald_block: { id: 'emerald_block', name: '綠寶石方塊', maxStack: 64, type: 'block', blockType: 'emerald_block', iconColor: '#00c853', iconSymbol: '🟩' },
  stone_bricks: { id: 'stone_bricks', name: '裝飾石磚', maxStack: 64, type: 'block', blockType: 'stone_bricks', iconColor: '#828282', iconSymbol: '🏛️' },
  chiseled_stone: { id: 'chiseled_stone', name: '浮雕石磚', maxStack: 64, type: 'block', blockType: 'chiseled_stone', iconColor: '#909090', iconSymbol: '💠' },
  lantern: { id: 'lantern', name: '照明燈籠', maxStack: 64, type: 'block', blockType: 'lantern', iconColor: '#ffca28', iconSymbol: '🏮' },
  quartz_block: { id: 'quartz_block', name: '平滑石英塊', maxStack: 64, type: 'block', blockType: 'quartz_block', iconColor: '#f4f0e8', iconSymbol: '🤍' },
  terracotta: { id: 'terracotta', name: '紅陶磚瓦', maxStack: 64, type: 'block', blockType: 'terracotta', iconColor: '#9e5138', iconSymbol: '🏺' },
  oak_pillar: { id: 'oak_pillar', name: '雕紋木柱', maxStack: 64, type: 'block', blockType: 'oak_pillar', iconColor: '#9c7846', iconSymbol: '🪵' },
  tinted_glass: { id: 'tinted_glass', name: '彩繪玻璃', maxStack: 64, type: 'block', blockType: 'tinted_glass', iconColor: '#14b8a6', iconSymbol: '💠' },
  chalkboard_black: { id: 'chalkboard_black', name: '教育版黑板', maxStack: 64, type: 'block', blockType: 'chalkboard_black', iconColor: '#181c20', iconSymbol: '⬛' },
  whiteboard_white: { id: 'whiteboard_white', name: '教育版白板', maxStack: 64, type: 'block', blockType: 'whiteboard_white', iconColor: '#f8fafc', iconSymbol: '⬜' },
  globe_block: { id: 'globe_block', name: '地球儀', maxStack: 64, type: 'block', blockType: 'globe_block', iconColor: '#0ea5e9', iconSymbol: '🌍' },
  microscope_block: { id: 'microscope_block', name: '光學顯微鏡', maxStack: 64, type: 'block', blockType: 'microscope_block', iconColor: '#cbd5e1', iconSymbol: '🔬' },
  telescope_block: { id: 'telescope_block', name: '天文望遠鏡', maxStack: 64, type: 'block', blockType: 'telescope_block', iconColor: '#1e3a8a', iconSymbol: '🔭' },
  chemistry_table: { id: 'chemistry_table', name: '元素實驗桌', maxStack: 64, type: 'block', blockType: 'chemistry_table', iconColor: '#14b8a6', iconSymbol: '🧪' },
  periodic_chart_block: { id: 'periodic_chart_block', name: '元素週期表', maxStack: 64, type: 'block', blockType: 'periodic_chart_block', iconColor: '#6366f1', iconSymbol: '🧬' },
  dna_model_block: { id: 'dna_model_block', name: 'DNA 雙螺旋模型', maxStack: 64, type: 'block', blockType: 'dna_model_block', iconColor: '#ec4899', iconSymbol: '🧬' },
  solar_model_block: { id: 'solar_model_block', name: '太陽系儀', maxStack: 64, type: 'block', blockType: 'solar_model_block', iconColor: '#f59e0b', iconSymbol: '🪐' },
  abacus_block: { id: 'abacus_block', name: '算盤計算台', maxStack: 64, type: 'block', blockType: 'abacus_block', iconColor: '#d97706', iconSymbol: '🧮' },
  robot_kit_block: { id: 'robot_kit_block', name: '程式機器人模組', maxStack: 64, type: 'block', blockType: 'robot_kit_block', iconColor: '#10b981', iconSymbol: '🤖' },
  easel_block: { id: 'easel_block', name: '美術畫架', maxStack: 64, type: 'block', blockType: 'easel_block', iconColor: '#f43f5e', iconSymbol: '🎨' },
  compass_table: { id: 'compass_table', name: '羅盤測繪台', maxStack: 64, type: 'block', blockType: 'compass_table', iconColor: '#a16207', iconSymbol: '🧭' },
  music_metronome_block: { id: 'music_metronome_block', name: '節拍器音樂台', maxStack: 64, type: 'block', blockType: 'music_metronome_block', iconColor: '#8b5cf6', iconSymbol: '🎵' },
  notebook: { id: 'notebook', name: '實驗紀錄本', maxStack: 16, type: 'material', iconColor: '#3b82f6', iconSymbol: '📓' },
  magnifying_glass: { id: 'magnifying_glass', name: '自然放大鏡', maxStack: 16, type: 'material', iconColor: '#38bdf8', iconSymbol: '🔎' },
  diploma_scroll: { id: 'diploma_scroll', name: '榮譽學習證書', maxStack: 16, type: 'material', iconColor: '#fde047', iconSymbol: '📜' },
  festival_lantern_red: { id: 'festival_lantern_red', name: '新春大紅燈籠', maxStack: 64, type: 'block', blockType: 'festival_lantern_red', iconColor: '#dc2626', iconSymbol: '🏮' },
  sakura_blossom_block: { id: 'sakura_blossom_block', name: '春櫻落花方塊', maxStack: 64, type: 'block', blockType: 'sakura_blossom_block', iconColor: '#f472b6', iconSymbol: '🌸' },
  jack_o_lantern: { id: 'jack_o_lantern', name: '萬聖南瓜燈', maxStack: 64, type: 'block', blockType: 'jack_o_lantern', iconColor: '#ea580c', iconSymbol: '🎃' },
  turkey_feast_block: { id: 'turkey_feast_block', name: '感恩豐收金秋禮箱', maxStack: 64, type: 'block', blockType: 'turkey_feast_block', iconColor: '#d97706', iconSymbol: '🦃' },
  christmas_gift_block: { id: 'christmas_gift_block', name: '聖誕驚喜禮物盒', maxStack: 64, type: 'block', blockType: 'christmas_gift_block', iconColor: '#dc2626', iconSymbol: '🎁' },
  festive_tree_leaves: { id: 'festive_tree_leaves', name: '冬青彩燈雪杉', maxStack: 64, type: 'block', blockType: 'festive_tree_leaves', iconColor: '#15803d', iconSymbol: '🎄' },
  stick: { id: 'stick', name: '木棍', maxStack: 64, type: 'material', iconColor: '#7e5835', iconSymbol: '🥢' },
  wheat: { id: 'wheat', name: '農家小麥', maxStack: 64, type: 'material', iconColor: '#fbc02d', iconSymbol: '🌾' },
  bread: { id: 'bread', name: '烘焙麵包', maxStack: 16, type: 'material', iconColor: '#d7a15c', iconSymbol: '🥖' },
  steak: { id: 'steak', name: '熟牛排', maxStack: 16, type: 'material', iconColor: '#8d4925', iconSymbol: '🥩' },
  porkchop: { id: 'porkchop', name: '香烤豬排', maxStack: 16, type: 'material', iconColor: '#e57373', iconSymbol: '🥓' },
  emerald: { id: 'emerald', name: '綠寶石', maxStack: 64, type: 'material', iconColor: '#00e676', iconSymbol: '💎' },
  diamond: { id: 'diamond', name: '鑽石', maxStack: 64, type: 'material', iconColor: '#00e5ff', iconSymbol: '💎' },
  redstone: { id: 'redstone', name: '紅石粉', maxStack: 64, type: 'material', iconColor: '#ff1744', iconSymbol: '🔴' },
  spider_eye: { id: 'spider_eye', name: '蜘蛛眼', maxStack: 64, type: 'material', iconColor: '#8b1e3f', iconSymbol: '👁️' },
  heaven_eye: { id: 'heaven_eye', name: '天界之眼', maxStack: 64, type: 'material', iconColor: '#38f2eb', iconSymbol: '💠' },
  golden_apple: { id: 'golden_apple', name: '神聖金蘋果', maxStack: 16, type: 'material', iconColor: '#ffd700', iconSymbol: '🍏' },
  wood_pickaxe: { id: 'wood_pickaxe', name: '木鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'wood', damage: 2, iconColor: '#b8945f', iconSymbol: '⛏️' },
  wood_axe: { id: 'wood_axe', name: '木斧', maxStack: 1, type: 'tool', toolType: 'axe', toolTier: 'wood', damage: 3, iconColor: '#b8945f', iconSymbol: '🪓' },
  wood_shovel: { id: 'wood_shovel', name: '木鏟', maxStack: 1, type: 'tool', toolType: 'shovel', toolTier: 'wood', damage: 2, iconColor: '#b8945f', iconSymbol: '🪏' },
  wood_sword: { id: 'wood_sword', name: '木劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'wood', damage: 4, iconColor: '#b8945f', iconSymbol: '🗡️' },
  stone_pickaxe: { id: 'stone_pickaxe', name: '石鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'stone', damage: 3, iconColor: '#8a8a8a', iconSymbol: '⛏️' },
  stone_axe: { id: 'stone_axe', name: '石斧', maxStack: 1, type: 'tool', toolType: 'axe', toolTier: 'stone', damage: 4, iconColor: '#8a8a8a', iconSymbol: '🪓' },
  stone_shovel: { id: 'stone_shovel', name: '石鏟', maxStack: 1, type: 'tool', toolType: 'shovel', toolTier: 'stone', damage: 3, iconColor: '#8a8a8a', iconSymbol: '🪏' },
  stone_sword: { id: 'stone_sword', name: '石劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'stone', damage: 6, iconColor: '#8a8a8a', iconSymbol: '🗡️' },
  iron_pickaxe: { id: 'iron_pickaxe', name: '鐵鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'iron', damage: 5, iconColor: '#d8af93', iconSymbol: '⛏️' },
  iron_axe: { id: 'iron_axe', name: '鐵斧', maxStack: 1, type: 'tool', toolType: 'axe', toolTier: 'iron', damage: 7, iconColor: '#d8af93', iconSymbol: '🪓' },
  iron_shovel: { id: 'iron_shovel', name: '鐵鏟', maxStack: 1, type: 'tool', toolType: 'shovel', toolTier: 'iron', damage: 4, iconColor: '#d8af93', iconSymbol: '🪏' },
  iron_sword: { id: 'iron_sword', name: '鐵劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'iron', damage: 9, iconColor: '#e0e0e0', iconSymbol: '⚔️' },
  diamond_sword: { id: 'diamond_sword', name: '鑽石長劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 12, iconColor: '#00e5ff', iconSymbol: '🗡️' },
  diamond_pickaxe: { id: 'diamond_pickaxe', name: '鑽石鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'diamond', damage: 8, iconColor: '#00e5ff', iconSymbol: '⛏️' },
  diamond_axe: { id: 'diamond_axe', name: '鑽石斧', maxStack: 1, type: 'tool', toolType: 'axe', toolTier: 'diamond', damage: 10, iconColor: '#00e5ff', iconSymbol: '🪓' },
  diamond_shovel: { id: 'diamond_shovel', name: '鑽石鏟', maxStack: 1, type: 'tool', toolType: 'shovel', toolTier: 'diamond', damage: 6, iconColor: '#00e5ff', iconSymbol: '🪏' },
  obsidian_pickaxe: { id: 'obsidian_pickaxe', name: '黑曜石神鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'obsidian', damage: 10, iconColor: '#ab47bc', iconSymbol: '⛏️' },
  obsidian_axe: { id: 'obsidian_axe', name: '黑曜石戰斧', maxStack: 1, type: 'tool', toolType: 'axe', toolTier: 'obsidian', damage: 12, iconColor: '#ab47bc', iconSymbol: '🪓' },
  obsidian_sword: { id: 'obsidian_sword', name: '黑曜石魔劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'obsidian', damage: 16, iconColor: '#ab47bc', iconSymbol: '⚔️' },
  bow: { id: 'bow', name: '探險長弓', maxStack: 1, type: 'tool', damage: 8, iconColor: '#8d6e63', iconSymbol: '🏹' },
  arrow: { id: 'arrow', name: '羽箭', maxStack: 64, type: 'material', iconColor: '#b0bec5', iconSymbol: '🎯' },
  apple: { id: 'apple', name: '野果糧食', maxStack: 16, type: 'material', iconColor: '#d63031', iconSymbol: '🍎' },
  bone: { id: 'bone', name: '骷髏骨頭', maxStack: 64, type: 'material', iconColor: '#eeeeee', iconSymbol: '🦴' },
  snow_block: { id: 'snow_block', name: '雪方塊', maxStack: 64, type: 'block', blockType: 'snow_block', iconColor: '#ffffff', iconSymbol: '❄️' },
  cactus: { id: 'cactus', name: '仙人掌', maxStack: 64, type: 'block', blockType: 'cactus', iconColor: '#457c26', iconSymbol: '🌵' },
  sandstone: { id: 'sandstone', name: '砂岩', maxStack: 64, type: 'block', blockType: 'sandstone', iconColor: '#dfd6a3', iconSymbol: '🧱' },
  mud: { id: 'mud', name: '泥巴', maxStack: 64, type: 'block', blockType: 'mud', iconColor: '#3e2f20', iconSymbol: '🟤' },
  // 經典木種・植物・樹苗・農作物 (Woods, Flora, Saplings & Crops)
  birch_wood: { id: 'birch_wood', name: '白樺原木', maxStack: 64, type: 'block', blockType: 'birch_wood', iconColor: '#e5e2d5', iconSymbol: '🪵' },
  birch_planks: { id: 'birch_planks', name: '白樺木板', maxStack: 64, type: 'block', blockType: 'birch_planks', iconColor: '#d7c78a', iconSymbol: '🟨' },
  birch_leaves: { id: 'birch_leaves', name: '白樺樹葉', maxStack: 64, type: 'block', blockType: 'birch_leaves', iconColor: '#729e4c', iconSymbol: '🍃' },
  spruce_wood: { id: 'spruce_wood', name: '杉木原木', maxStack: 64, type: 'block', blockType: 'spruce_wood', iconColor: '#4a321b', iconSymbol: '🪵' },
  spruce_planks: { id: 'spruce_planks', name: '杉木木板', maxStack: 64, type: 'block', blockType: 'spruce_planks', iconColor: '#704d2c', iconSymbol: '🟫' },
  spruce_leaves: { id: 'spruce_leaves', name: '杉木樹葉', maxStack: 64, type: 'block', blockType: 'spruce_leaves', iconColor: '#2d532d', iconSymbol: '🌲' },
  oak_sapling: { id: 'oak_sapling', name: '橡木樹苗', maxStack: 64, type: 'block', blockType: 'oak_sapling', iconColor: '#4caf50', iconSymbol: '🌱' },
  birch_sapling: { id: 'birch_sapling', name: '白樺樹苗', maxStack: 64, type: 'block', blockType: 'birch_sapling', iconColor: '#aed581', iconSymbol: '🌿' },
  spruce_sapling: { id: 'spruce_sapling', name: '杉木樹苗', maxStack: 64, type: 'block', blockType: 'spruce_sapling', iconColor: '#2e7d32', iconSymbol: '🌲' },
  sakura_sapling: { id: 'sakura_sapling', name: '櫻花樹苗', maxStack: 64, type: 'block', blockType: 'sakura_sapling', iconColor: '#f48fb1', iconSymbol: '🌸' },
  aether_sapling: { id: 'aether_sapling', name: '天界樹苗', maxStack: 64, type: 'block', blockType: 'aether_sapling', iconColor: '#ffd54f', iconSymbol: '🌟' },
  tall_grass: { id: 'tall_grass', name: '草叢', maxStack: 64, type: 'block', blockType: 'tall_grass', iconColor: '#558b2f', iconSymbol: '🌾' },
  poppy: { id: 'poppy', name: '罌粟花', maxStack: 64, type: 'block', blockType: 'poppy', iconColor: '#e53935', iconSymbol: '🌹' },
  dandelion: { id: 'dandelion', name: '蒲公英', maxStack: 64, type: 'block', blockType: 'dandelion', iconColor: '#fdd835', iconSymbol: '🌼' },
  sugar_cane: { id: 'sugar_cane', name: '甘蔗', maxStack: 64, type: 'block', blockType: 'sugar_cane', iconColor: '#8bc34a', iconSymbol: '🎋' },
  pumpkin: { id: 'pumpkin', name: '南瓜', maxStack: 64, type: 'block', blockType: 'pumpkin', iconColor: '#ef6c00', iconSymbol: '🎃' },
  melon_block: { id: 'melon_block', name: '西瓜方塊', maxStack: 64, type: 'block', blockType: 'melon_block', iconColor: '#7cb342', iconSymbol: '🍉' },
  pumpkin_crop: { id: 'pumpkin_crop', name: '南瓜幼苗', maxStack: 64, type: 'block', blockType: 'pumpkin_crop', iconColor: '#f57c00', iconSymbol: '🌱' },
  melon_crop: { id: 'melon_crop', name: '西瓜幼苗', maxStack: 64, type: 'block', blockType: 'melon_crop', iconColor: '#8bc34a', iconSymbol: '🌱' },
  // 經典羊毛 (Classic Wool)
  wool_white: { id: 'wool_white', name: '白色羊毛', maxStack: 64, type: 'block', blockType: 'wool_white', iconColor: '#f5f5f5', iconSymbol: '⬜' },
  wool_red: { id: 'wool_red', name: '紅色羊毛', maxStack: 64, type: 'block', blockType: 'wool_red', iconColor: '#c62828', iconSymbol: '🟥' },
  wool_blue: { id: 'wool_blue', name: '藍色羊毛', maxStack: 64, type: 'block', blockType: 'wool_blue', iconColor: '#283593', iconSymbol: '🟦' },
  wool_yellow: { id: 'wool_yellow', name: '黃色羊毛', maxStack: 64, type: 'block', blockType: 'wool_yellow', iconColor: '#f9a825', iconSymbol: '🟨' },
  wool_green: { id: 'wool_green', name: '綠色羊毛', maxStack: 64, type: 'block', blockType: 'wool_green', iconColor: '#2e7d32', iconSymbol: '🟩' },
  // 經典石材・礦塊・地獄・終界・海洋 (Classic Terrain, Ores & Dimensions)
  mossy_cobblestone: { id: 'mossy_cobblestone', name: '青苔鵝卵石', maxStack: 64, type: 'block', blockType: 'mossy_cobblestone', iconColor: '#55704a', iconSymbol: '🪨' },
  deepslate: { id: 'deepslate', name: '深板岩', maxStack: 64, type: 'block', blockType: 'deepslate', iconColor: '#48484f', iconSymbol: '🪨' },
  gravel: { id: 'gravel', name: '砂礫', maxStack: 64, type: 'block', blockType: 'gravel', iconColor: '#878380', iconSymbol: '🪨' },
  clay: { id: 'clay', name: '黏土方塊', maxStack: 64, type: 'block', blockType: 'clay', iconColor: '#9ea5b0', iconSymbol: '🩶' },
  ice: { id: 'ice', name: '冰塊', maxStack: 64, type: 'block', blockType: 'ice', iconColor: '#8ac6ff', iconSymbol: '🧊' },
  packed_ice: { id: 'packed_ice', name: '藍冰磚', maxStack: 64, type: 'block', blockType: 'packed_ice', iconColor: '#6ab0f3', iconSymbol: '❄️' },
  moss_block: { id: 'moss_block', name: '青苔方塊', maxStack: 64, type: 'block', blockType: 'moss_block', iconColor: '#557d32', iconSymbol: '🟩' },
  coal_block: { id: 'coal_block', name: '煤炭方塊', maxStack: 64, type: 'block', blockType: 'coal_block', iconColor: '#1f1f1f', iconSymbol: '⬛' },
  iron_block: { id: 'iron_block', name: '鐵方塊', maxStack: 64, type: 'block', blockType: 'iron_block', iconColor: '#dcdcdc', iconSymbol: '⬜' },
  gold_ore: { id: 'gold_ore', name: '金礦石', maxStack: 64, type: 'block', blockType: 'gold_ore', iconColor: '#fbc02d', iconSymbol: '🪙' },
  gold_block: { id: 'gold_block', name: '金方塊', maxStack: 64, type: 'block', blockType: 'gold_block', iconColor: '#ffd600', iconSymbol: '🟨' },
  lapis_ore: { id: 'lapis_ore', name: '青金石礦石', maxStack: 64, type: 'block', blockType: 'lapis_ore', iconColor: '#1e4fa8', iconSymbol: '🔵' },
  lapis_block: { id: 'lapis_block', name: '青金石方塊', maxStack: 64, type: 'block', blockType: 'lapis_block', iconColor: '#1e4fa8', iconSymbol: '🟦' },
  emerald_ore: { id: 'emerald_ore', name: '綠寶石礦石', maxStack: 64, type: 'block', blockType: 'emerald_ore', iconColor: '#17dd62', iconSymbol: '💚' },
  crying_obsidian: { id: 'crying_obsidian', name: '哭泣的黑曜石', maxStack: 64, type: 'block', blockType: 'crying_obsidian', iconColor: '#5d198a', iconSymbol: '🟪' },
  netherrack: { id: 'netherrack', name: '地獄石', maxStack: 64, type: 'block', blockType: 'netherrack', iconColor: '#6f3232', iconSymbol: '🟥' },
  nether_brick: { id: 'nether_brick', name: '地獄磚塊', maxStack: 64, type: 'block', blockType: 'nether_brick', iconColor: '#3d1e24', iconSymbol: '🧱' },
  soul_sand: { id: 'soul_sand', name: '靈魂沙', maxStack: 64, type: 'block', blockType: 'soul_sand', iconColor: '#4e3c2f', iconSymbol: '🟫' },
  magma_block: { id: 'magma_block', name: '岩漿塊', maxStack: 64, type: 'block', blockType: 'magma_block', iconColor: '#e65100', iconSymbol: '🔥' },
  end_stone: { id: 'end_stone', name: '終界石', maxStack: 64, type: 'block', blockType: 'end_stone', iconColor: '#e2e0a8', iconSymbol: '🟡' },
  prismarine: { id: 'prismarine', name: '海磷石', maxStack: 64, type: 'block', blockType: 'prismarine', iconColor: '#5c9c8e', iconSymbol: '🩵' },
  sea_lantern: { id: 'sea_lantern', name: '海燈籠', maxStack: 64, type: 'block', blockType: 'sea_lantern', iconColor: '#b7ebe2', iconSymbol: '💠' },
  bone_block: { id: 'bone_block', name: '骨頭方塊', maxStack: 64, type: 'block', blockType: 'bone_block', iconColor: '#dedacf', iconSymbol: '🦴' },
  slime_block: { id: 'slime_block', name: '史萊姆方塊', maxStack: 64, type: 'block', blockType: 'slime_block', iconColor: '#6cc349', iconSymbol: '🟢' },
  sponge: { id: 'sponge', name: '吸水海綿', maxStack: 64, type: 'block', blockType: 'sponge', iconColor: '#d9c53b', iconSymbol: '🧽' },
  // 功能性方塊：箱子、門、柵欄、欄杆、梯子、床、唱片機、附魔台、鐵砧
  chest: { id: 'chest', name: '儲物箱', maxStack: 64, type: 'block', blockType: 'chest', iconColor: '#b6833c', iconSymbol: '🧰' },
  door_oak: { id: 'door_oak', name: '橡木門', maxStack: 64, type: 'block', blockType: 'door_oak', iconColor: '#9e743c', iconSymbol: '🚪' },
  fence_oak: { id: 'fence_oak', name: '橡木柵欄', maxStack: 64, type: 'block', blockType: 'fence_oak', iconColor: '#a87d44', iconSymbol: '🚧' },
  iron_bars: { id: 'iron_bars', name: '鐵欄杆', maxStack: 64, type: 'block', blockType: 'iron_bars', iconColor: '#9ea8b0', iconSymbol: '⛓️' },
  ladder: { id: 'ladder', name: '梯子', maxStack: 64, type: 'block', blockType: 'ladder', iconColor: '#9e743c', iconSymbol: '🪜' },
  bed_red: { id: 'bed_red', name: '紅色床鋪', maxStack: 1, type: 'block', blockType: 'bed_red', iconColor: '#d32f2f', iconSymbol: '🛏️' },
  bed_blue: { id: 'bed_blue', name: '藍色床鋪', maxStack: 1, type: 'block', blockType: 'bed_blue', iconColor: '#1976d2', iconSymbol: '🛏️' },
  bed_white: { id: 'bed_white', name: '白色床鋪', maxStack: 1, type: 'block', blockType: 'bed_white', iconColor: '#eeeeee', iconSymbol: '🛏️' },
  jukebox: { id: 'jukebox', name: '唱片機', maxStack: 64, type: 'block', blockType: 'jukebox', iconColor: '#6d4c41', iconSymbol: '🎵' },
  enchanting_table: { id: 'enchanting_table', name: '附魔台', maxStack: 64, type: 'block', blockType: 'enchanting_table', iconColor: '#7b1fa2', iconSymbol: '📖' },
  anvil: { id: 'anvil', name: '鐵砧', maxStack: 64, type: 'block', blockType: 'anvil', iconColor: '#455a64', iconSymbol: '🔨' },
  // 種子・農作食材・材料 (Seeds, Crops, Food & Materials)
  wheat_seeds: { id: 'wheat_seeds', name: '小麥種子', maxStack: 64, type: 'material', iconColor: '#8bc34a', iconSymbol: '🌱' },
  pumpkin_seeds: { id: 'pumpkin_seeds', name: '南瓜種子', maxStack: 64, type: 'material', iconColor: '#ffb74d', iconSymbol: '🌱' },
  melon_seeds: { id: 'melon_seeds', name: '西瓜種子', maxStack: 64, type: 'material', iconColor: '#aed581', iconSymbol: '🌱' },
  bone_meal: { id: 'bone_meal', name: '骨粉肥料', maxStack: 64, type: 'material', iconColor: '#f5f5f5', iconSymbol: '🦴' },
  carrot: { id: 'carrot', name: '胡蘿蔔', maxStack: 64, type: 'material', iconColor: '#fb8c00', iconSymbol: '🥕' },
  potato: { id: 'potato', name: '馬鈴薯', maxStack: 64, type: 'material', iconColor: '#d7a968', iconSymbol: '🥔' },
  melon_slice: { id: 'melon_slice', name: '西瓜片', maxStack: 64, type: 'material', iconColor: '#ef5350', iconSymbol: '🍉' },
  pumpkin_pie: { id: 'pumpkin_pie', name: '南瓜派', maxStack: 16, type: 'material', iconColor: '#e67e22', iconSymbol: '🥧' },
  flint: { id: 'flint', name: '燧石', maxStack: 64, type: 'material', iconColor: '#37474f', iconSymbol: '🪨' },
  iron_ingot: { id: 'iron_ingot', name: '鐵錠', maxStack: 64, type: 'material', iconColor: '#e0e0e0', iconSymbol: '🪙' },
  gold_ingot: { id: 'gold_ingot', name: '金錠', maxStack: 64, type: 'material', iconColor: '#ffd700', iconSymbol: '🪙' },
  lapis_lazuli: { id: 'lapis_lazuli', name: '青金石', maxStack: 64, type: 'material', iconColor: '#1e88e5', iconSymbol: '🔵' },
  slime_ball: { id: 'slime_ball', name: '史萊姆球', maxStack: 64, type: 'material', iconColor: '#76ff03', iconSymbol: '🟢' },
  // 鋤頭・船・桶子・打火石 (Hoes, Boats, Buckets & Flint and Steel)
  wood_hoe: { id: 'wood_hoe', name: '木鋤頭', maxStack: 1, type: 'tool', toolType: 'hoe', toolTier: 'wood', damage: 2, iconColor: '#b8945f', iconSymbol: '🪴' },
  stone_hoe: { id: 'stone_hoe', name: '石鋤頭', maxStack: 1, type: 'tool', toolType: 'hoe', toolTier: 'stone', damage: 2, iconColor: '#8a8a8a', iconSymbol: '🪴' },
  iron_hoe: { id: 'iron_hoe', name: '鐵鋤頭', maxStack: 1, type: 'tool', toolType: 'hoe', toolTier: 'iron', damage: 3, iconColor: '#d8af93', iconSymbol: '🪴' },
  diamond_hoe: { id: 'diamond_hoe', name: '鑽石鋤頭', maxStack: 1, type: 'tool', toolType: 'hoe', toolTier: 'diamond', damage: 4, iconColor: '#00e5ff', iconSymbol: '🪴' },
  oak_boat: { id: 'oak_boat', name: '橡木船', maxStack: 1, type: 'tool', iconColor: '#a67c47', iconSymbol: '⛵' },
  birch_boat: { id: 'birch_boat', name: '白樺木船', maxStack: 1, type: 'tool', iconColor: '#d4c595', iconSymbol: '⛵' },
  spruce_boat: { id: 'spruce_boat', name: '杉木船', maxStack: 1, type: 'tool', iconColor: '#6e4e2d', iconSymbol: '⛵' },
  bucket: { id: 'bucket', name: '空鐵桶', maxStack: 1, type: 'tool', iconColor: '#cfd8dc', iconSymbol: '🪣' },
  water_bucket: { id: 'water_bucket', name: '水桶', maxStack: 1, type: 'tool', iconColor: '#29b6f6', iconSymbol: '💧' },
  lava_bucket: { id: 'lava_bucket', name: '岩漿桶', maxStack: 1, type: 'tool', iconColor: '#ff7043', iconSymbol: '🌋' },
  flint_and_steel: { id: 'flint_and_steel', name: '打火石', maxStack: 1, type: 'tool', iconColor: '#ffb300', iconSymbol: '🔥' },
  // 盔甲防具 (Armor - Leather / Gold / Iron / Diamond)
  leather_helmet: { id: 'leather_helmet', name: '皮革頭盔', maxStack: 1, type: 'armor', armorSlot: 'helmet', armorMaterial: 'leather', defense: 1, iconColor: '#8d5524', iconSymbol: '🪖' },
  leather_chestplate: { id: 'leather_chestplate', name: '皮革胸甲', maxStack: 1, type: 'armor', armorSlot: 'chestplate', armorMaterial: 'leather', defense: 3, iconColor: '#9c6130', iconSymbol: '🦺' },
  leather_leggings: { id: 'leather_leggings', name: '皮革護腿', maxStack: 1, type: 'armor', armorSlot: 'leggings', armorMaterial: 'leather', defense: 2, iconColor: '#7d4a20', iconSymbol: '👖' },
  leather_boots: { id: 'leather_boots', name: '皮革靴子', maxStack: 1, type: 'armor', armorSlot: 'boots', armorMaterial: 'leather', defense: 1, iconColor: '#6b3e1b', iconSymbol: '🥾' },
  gold_helmet: { id: 'gold_helmet', name: '黃金頭盔', maxStack: 1, type: 'armor', armorSlot: 'helmet', armorMaterial: 'gold', defense: 2, iconColor: '#fbbf24', iconSymbol: '👑' },
  gold_chestplate: { id: 'gold_chestplate', name: '黃金胸甲', maxStack: 1, type: 'armor', armorSlot: 'chestplate', armorMaterial: 'gold', defense: 5, iconColor: '#f59e0b', iconSymbol: '🛡️' },
  gold_leggings: { id: 'gold_leggings', name: '黃金護腿', maxStack: 1, type: 'armor', armorSlot: 'leggings', armorMaterial: 'gold', defense: 3, iconColor: '#d97706', iconSymbol: '👖' },
  gold_boots: { id: 'gold_boots', name: '黃金戰靴', maxStack: 1, type: 'armor', armorSlot: 'boots', armorMaterial: 'gold', defense: 1, iconColor: '#eab308', iconSymbol: '🥾' },
  iron_helmet: { id: 'iron_helmet', name: '鐵製頭盔', maxStack: 1, type: 'armor', armorSlot: 'helmet', armorMaterial: 'iron', defense: 2, iconColor: '#d1d5db', iconSymbol: '⛑️' },
  iron_chestplate: { id: 'iron_chestplate', name: '鐵製胸甲', maxStack: 1, type: 'armor', armorSlot: 'chestplate', armorMaterial: 'iron', defense: 6, iconColor: '#e5e7eb', iconSymbol: '🛡️' },
  iron_leggings: { id: 'iron_leggings', name: '鐵製護腿', maxStack: 1, type: 'armor', armorSlot: 'leggings', armorMaterial: 'iron', defense: 5, iconColor: '#cbd5e1', iconSymbol: '👖' },
  iron_boots: { id: 'iron_boots', name: '鐵製戰靴', maxStack: 1, type: 'armor', armorSlot: 'boots', armorMaterial: 'iron', defense: 2, iconColor: '#94a3b8', iconSymbol: '🥾' },
  diamond_helmet: { id: 'diamond_helmet', name: '鑽石頭盔', maxStack: 1, type: 'armor', armorSlot: 'helmet', armorMaterial: 'diamond', defense: 3, iconColor: '#22d3ee', iconSymbol: '💎' },
  diamond_chestplate: { id: 'diamond_chestplate', name: '鑽石胸甲', maxStack: 1, type: 'armor', armorSlot: 'chestplate', armorMaterial: 'diamond', defense: 8, iconColor: '#06b6d4', iconSymbol: '🛡️' },
  diamond_leggings: { id: 'diamond_leggings', name: '鑽石護腿', maxStack: 1, type: 'armor', armorSlot: 'leggings', armorMaterial: 'diamond', defense: 6, iconColor: '#0891b2', iconSymbol: '👖' },
  diamond_boots: { id: 'diamond_boots', name: '鑽石戰靴', maxStack: 1, type: 'armor', armorSlot: 'boots', armorMaterial: 'diamond', defense: 3, iconColor: '#38bdf8', iconSymbol: '🥾' },
  seraphim_halo_helmet: { id: 'seraphim_halo_helmet', name: '熾天使光環頭盔', maxStack: 1, type: 'armor', armorSlot: 'helmet', armorMaterial: 'gold', defense: 4, iconColor: '#fde047', iconSymbol: '😇' },
  // Mob Spawn Eggs (生怪蛋)
  spawn_egg_pig: { id: 'spawn_egg_pig', name: '豬生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'pig', iconColor: '#f0a5a2', eggSecondaryColor: '#db635f', iconSymbol: '🐷' },
  spawn_egg_cow: { id: 'spawn_egg_cow', name: '牛生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'cow', iconColor: '#443626', eggSecondaryColor: '#a1a1a1', iconSymbol: '🐮' },
  spawn_egg_sheep: { id: 'spawn_egg_sheep', name: '綿羊生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'sheep', iconColor: '#e7e7e7', eggSecondaryColor: '#ffb5b5', iconSymbol: '🐑' },
  spawn_egg_chicken: { id: 'spawn_egg_chicken', name: '雞生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'chicken', iconColor: '#a1a1a1', eggSecondaryColor: '#ff0000', iconSymbol: '🐔' },
  spawn_egg_rabbit: { id: 'spawn_egg_rabbit', name: '兔子生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'rabbit', iconColor: '#995f40', eggSecondaryColor: '#734831', iconSymbol: '🐰' },
  spawn_egg_wolf: { id: 'spawn_egg_wolf', name: '狼生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'wolf', iconColor: '#d7d3d3', eggSecondaryColor: '#ceaf96', iconSymbol: '🐺' },
  spawn_egg_villager: { id: 'spawn_egg_villager', name: '村民生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'villager', iconColor: '#563c33', eggSecondaryColor: '#bd8b72', iconSymbol: '🧑' },
  spawn_egg_iron_golem: { id: 'spawn_egg_iron_golem', name: '鐵魔像生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'iron_golem', iconColor: '#dbcebe', eggSecondaryColor: '#69945b', iconSymbol: '🗿' },
  spawn_egg_zombie: { id: 'spawn_egg_zombie', name: '殭屍生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'zombie', iconColor: '#00afaf', eggSecondaryColor: '#799c65', iconSymbol: '🧟' },
  spawn_egg_skeleton: { id: 'spawn_egg_skeleton', name: '骷髏生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'skeleton', iconColor: '#c1c1c1', eggSecondaryColor: '#494949', iconSymbol: '💀' },
  spawn_egg_creeper: { id: 'spawn_egg_creeper', name: '苦力怕生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'creeper', iconColor: '#0da70b', eggSecondaryColor: '#000000', iconSymbol: '💣' },
  spawn_egg_spider: { id: 'spawn_egg_spider', name: '蜘蛛生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'spider', iconColor: '#342d27', eggSecondaryColor: '#a80e0e', iconSymbol: '🕷️' },
  spawn_egg_enderman: { id: 'spawn_egg_enderman', name: '終界使者生怪蛋', maxStack: 64, type: 'spawn_egg', spawnMobType: 'enderman', iconColor: '#161616', eggSecondaryColor: '#cc00fa', iconSymbol: '👾' },
  spawn_egg_seraphim: { id: 'spawn_egg_seraphim', name: '熾天使生怪蛋', maxStack: 16, type: 'spawn_egg', spawnMobType: 'seraphim', iconColor: '#ffd700', eggSecondaryColor: '#ff3d00', iconSymbol: '👼' },
  // Classic Chart Blocks (經典全套方塊圖鑑)
  bedrock: { id: 'bedrock', name: '基岩', maxStack: 64, type: 'block', blockType: 'bedrock', iconColor: '#545454', iconSymbol: '🪨' },
  granite: { id: 'granite', name: '花崗岩', maxStack: 64, type: 'block', blockType: 'granite', iconColor: '#9f6b58', iconSymbol: '🪨' },
  diorite: { id: 'diorite', name: '閃長岩', maxStack: 64, type: 'block', blockType: 'diorite', iconColor: '#d7d7d9', iconSymbol: '⬜' },
  andesite: { id: 'andesite', name: '安山岩', maxStack: 64, type: 'block', blockType: 'andesite', iconColor: '#88898b', iconSymbol: '🪨' },
  smooth_stone: { id: 'smooth_stone', name: '平滑石塊', maxStack: 64, type: 'block', blockType: 'smooth_stone', iconColor: '#9f9f9f', iconSymbol: '⬜' },
  mossy_stone_bricks: { id: 'mossy_stone_bricks', name: '青苔石磚', maxStack: 64, type: 'block', blockType: 'mossy_stone_bricks', iconColor: '#6d8163', iconSymbol: '🧱' },
  cracked_stone_bricks: { id: 'cracked_stone_bricks', name: '裂紋石磚', maxStack: 64, type: 'block', blockType: 'cracked_stone_bricks', iconColor: '#767676', iconSymbol: '🧱' },
  mycelium: { id: 'mycelium', name: '菌絲土', maxStack: 64, type: 'block', blockType: 'mycelium', iconColor: '#6f636a', iconSymbol: '🍄' },
  podzol: { id: 'podzol', name: '灰化土', maxStack: 64, type: 'block', blockType: 'podzol', iconColor: '#5b3f1e', iconSymbol: '🟫' },
  red_sand: { id: 'red_sand', name: '紅沙', maxStack: 64, type: 'block', blockType: 'red_sand', iconColor: '#be6621', iconSymbol: '🟧' },
  red_sandstone: { id: 'red_sandstone', name: '紅砂岩', maxStack: 64, type: 'block', blockType: 'red_sandstone', iconColor: '#ba631e', iconSymbol: '🟧' },
  cobweb: { id: 'cobweb', name: '蜘蛛網', maxStack: 64, type: 'block', blockType: 'cobweb', iconColor: '#e8ecee', iconSymbol: '🕸️' },
  jungle_wood: { id: 'jungle_wood', name: '叢林原木', maxStack: 64, type: 'block', blockType: 'jungle_wood', iconColor: '#55441a', iconSymbol: '🪵' },
  jungle_planks: { id: 'jungle_planks', name: '叢林木板', maxStack: 64, type: 'block', blockType: 'jungle_planks', iconColor: '#a07351', iconSymbol: '🟫' },
  jungle_leaves: { id: 'jungle_leaves', name: '叢林樹葉', maxStack: 64, type: 'block', blockType: 'jungle_leaves', iconColor: '#2e7d19', iconSymbol: '🍃' },
  acacia_wood: { id: 'acacia_wood', name: '相思原木', maxStack: 64, type: 'block', blockType: 'acacia_wood', iconColor: '#676157', iconSymbol: '🪵' },
  acacia_planks: { id: 'acacia_planks', name: '相思木板', maxStack: 64, type: 'block', blockType: 'acacia_planks', iconColor: '#a85a32', iconSymbol: '🟧' },
  acacia_leaves: { id: 'acacia_leaves', name: '相思樹葉', maxStack: 64, type: 'block', blockType: 'acacia_leaves', iconColor: '#5d7f24', iconSymbol: '🍃' },
  dark_oak_wood: { id: 'dark_oak_wood', name: '黑橡原木', maxStack: 64, type: 'block', blockType: 'dark_oak_wood', iconColor: '#3c2e1c', iconSymbol: '🪵' },
  dark_oak_planks: { id: 'dark_oak_planks', name: '黑橡木板', maxStack: 64, type: 'block', blockType: 'dark_oak_planks', iconColor: '#422b15', iconSymbol: '🟫' },
  dark_oak_leaves: { id: 'dark_oak_leaves', name: '黑橡樹葉', maxStack: 64, type: 'block', blockType: 'dark_oak_leaves', iconColor: '#274f1c', iconSymbol: '🍃' },
  wool_orange: { id: 'wool_orange', name: '橙色羊毛', maxStack: 64, type: 'block', blockType: 'wool_orange', iconColor: '#f07613', iconSymbol: '🟧' },
  wool_magenta: { id: 'wool_magenta', name: '洋紅羊毛', maxStack: 64, type: 'block', blockType: 'wool_magenta', iconColor: '#bd44b3', iconSymbol: '🟪' },
  wool_light_blue: { id: 'wool_light_blue', name: '淺藍羊毛', maxStack: 64, type: 'block', blockType: 'wool_light_blue', iconColor: '#3aafd9', iconSymbol: '🟦' },
  wool_lime: { id: 'wool_lime', name: '萊姆羊毛', maxStack: 64, type: 'block', blockType: 'wool_lime', iconColor: '#70b919', iconSymbol: '🟩' },
  wool_pink: { id: 'wool_pink', name: '粉紅羊毛', maxStack: 64, type: 'block', blockType: 'wool_pink', iconColor: '#ed8dac', iconSymbol: '🩷' },
  wool_gray: { id: 'wool_gray', name: '灰色羊毛', maxStack: 64, type: 'block', blockType: 'wool_gray', iconColor: '#3e4447', iconSymbol: '⬛' },
  wool_light_gray: { id: 'wool_light_gray', name: '淺灰羊毛', maxStack: 64, type: 'block', blockType: 'wool_light_gray', iconColor: '#8e8e86', iconSymbol: '⬜' },
  wool_cyan: { id: 'wool_cyan', name: '青色羊毛', maxStack: 64, type: 'block', blockType: 'wool_cyan', iconColor: '#158991', iconSymbol: '🩵' },
  wool_purple: { id: 'wool_purple', name: '紫色羊毛', maxStack: 64, type: 'block', blockType: 'wool_purple', iconColor: '#792aac', iconSymbol: '🟪' },
  wool_brown: { id: 'wool_brown', name: '棕色羊毛', maxStack: 64, type: 'block', blockType: 'wool_brown', iconColor: '#724728', iconSymbol: '🟫' },
  wool_black: { id: 'wool_black', name: '黑色羊毛', maxStack: 64, type: 'block', blockType: 'wool_black', iconColor: '#141519', iconSymbol: '⬛' },
  dispenser: { id: 'dispenser', name: '發射器', maxStack: 64, type: 'block', blockType: 'dispenser', iconColor: '#7c7c7c', iconSymbol: '🪨' },
  note_block: { id: 'note_block', name: '音符盒', maxStack: 64, type: 'block', blockType: 'note_block', iconColor: '#69442e', iconSymbol: '🎵' },
  piston: { id: 'piston', name: '活塞', maxStack: 64, type: 'block', blockType: 'piston', iconColor: '#b4905a', iconSymbol: '⚙️' },
  sticky_piston: { id: 'sticky_piston', name: '黏性活塞', maxStack: 64, type: 'block', blockType: 'sticky_piston', iconColor: '#76c84d', iconSymbol: '⚙️' },
  redstone_lamp: { id: 'redstone_lamp', name: '紅石燈', maxStack: 64, type: 'block', blockType: 'redstone_lamp', iconColor: '#e6a64d', iconSymbol: '💡' },
  ender_chest: { id: 'ender_chest', name: '終界箱', maxStack: 64, type: 'block', blockType: 'ender_chest', iconColor: '#1c2d2d', iconSymbol: '🧰' },
  beacon: { id: 'beacon', name: '烽火台', maxStack: 64, type: 'block', blockType: 'beacon', iconColor: '#36c9c2', iconSymbol: '💎' },
  mob_spawner: { id: 'mob_spawner', name: '生怪磚', maxStack: 64, type: 'block', blockType: 'mob_spawner', iconColor: '#223244', iconSymbol: '🔥' },
  end_portal_frame: { id: 'end_portal_frame', name: '天界傳送之門', maxStack: 64, type: 'block', blockType: 'end_portal_frame', iconColor: '#36c9c2', iconSymbol: '⛩️' },
  heaven_portal_frame_eye: { id: 'heaven_portal_frame_eye', name: '天界傳送之門（已鑲眼）', maxStack: 64, type: 'block', blockType: 'heaven_portal_frame_eye', iconColor: '#38f2eb', iconSymbol: '💠' },
  heaven_portal: { id: 'heaven_portal', name: '天界傳送門', maxStack: 64, type: 'block', blockType: 'heaven_portal', iconColor: '#88f7ff', iconSymbol: '✨' },
  purpur_block: { id: 'purpur_block', name: '紫珀方塊', maxStack: 64, type: 'block', blockType: 'purpur_block', iconColor: '#a97da9', iconSymbol: '🟪' },
  purpur_pillar: { id: 'purpur_pillar', name: '紫珀柱', maxStack: 64, type: 'block', blockType: 'purpur_pillar', iconColor: '#a97da9', iconSymbol: '🟪' },
  nether_quartz_ore: { id: 'nether_quartz_ore', name: '地獄石英礦', maxStack: 64, type: 'block', blockType: 'nether_quartz_ore', iconColor: '#723232', iconSymbol: '⬜' },
  red_nether_brick: { id: 'red_nether_brick', name: '紅地獄磚', maxStack: 64, type: 'block', blockType: 'red_nether_brick', iconColor: '#470709', iconSymbol: '🧱' },
  nether_wart_block: { id: 'nether_wart_block', name: '地獄疙瘩塊', maxStack: 64, type: 'block', blockType: 'nether_wart_block', iconColor: '#720303', iconSymbol: '🟥' },
  prismarine_bricks: { id: 'prismarine_bricks', name: '海磷磚', maxStack: 64, type: 'block', blockType: 'prismarine_bricks', iconColor: '#5fa394', iconSymbol: '🩵' },
  dark_prismarine: { id: 'dark_prismarine', name: '暗海磷石', maxStack: 64, type: 'block', blockType: 'dark_prismarine', iconColor: '#33584c', iconSymbol: '🟩' },
  brown_mushroom_block: { id: 'brown_mushroom_block', name: '棕色蘑菇方塊', maxStack: 64, type: 'block', blockType: 'brown_mushroom_block', iconColor: '#957050', iconSymbol: '🍄' },
  red_mushroom_block: { id: 'red_mushroom_block', name: '紅色蘑菇方塊', maxStack: 64, type: 'block', blockType: 'red_mushroom_block', iconColor: '#c52828', iconSymbol: '🍄' },
  cake: { id: 'cake', name: '鮮奶油蛋糕', maxStack: 1, type: 'block', blockType: 'cake', iconColor: '#f8f6f0', iconSymbol: '🎂' },
  command_block: { id: 'command_block', name: '指令方塊', maxStack: 64, type: 'block', blockType: 'command_block', iconColor: '#c47b4a', iconSymbol: '🟧' },
  observer: { id: 'observer', name: '偵測器', maxStack: 64, type: 'block', blockType: 'observer', iconColor: '#565656', iconSymbol: '👁️' },
  hopper: { id: 'hopper', name: '漏斗', maxStack: 64, type: 'block', blockType: 'hopper', iconColor: '#47474b', iconSymbol: '🪨' },
  dropper: { id: 'dropper', name: '投擲器', maxStack: 64, type: 'block', blockType: 'dropper', iconColor: '#7c7c7c', iconSymbol: '🪨' },

  // Mod: Cyber Neon Tech (mod_cyber_tech)
  neon_cyan_block: { id: 'neon_cyan_block', name: '青藍霓虹磚', maxStack: 64, type: 'block', blockType: 'neon_cyan_block', iconColor: '#22d3ee', iconSymbol: '🟦', requiredMod: 'mod_cyber_tech' },
  cyber_core_block: { id: 'cyber_core_block', name: '量子能量核心', maxStack: 64, type: 'block', blockType: 'cyber_core_block', iconColor: '#a855f7', iconSymbol: '⚛️', requiredMod: 'mod_cyber_tech' },
  plasma_glass: { id: 'plasma_glass', name: '電漿強化玻璃', maxStack: 64, type: 'block', blockType: 'plasma_glass', iconColor: '#67e8f9', iconSymbol: '💠', requiredMod: 'mod_cyber_tech' },
  cyber_blade: { id: 'cyber_blade', name: '電漿光劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 14, iconColor: '#22d3ee', iconSymbol: '⚡', requiredMod: 'mod_cyber_tech' },
  quantum_pickaxe: { id: 'quantum_pickaxe', name: '量子超導鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'obsidian', damage: 6, iconColor: '#a855f7', iconSymbol: '⛏️', requiredMod: 'mod_cyber_tech' },
  energy_cell: { id: 'energy_cell', name: '高能量子電池', maxStack: 64, type: 'material', iconColor: '#38bdf8', iconSymbol: '🔋', requiredMod: 'mod_cyber_tech' },

  // Mod: Japanese Zen Craft (mod_japanese_zen)
  tatami_mat: { id: 'tatami_mat', name: '和室榻榻米', maxStack: 64, type: 'block', blockType: 'tatami_mat', iconColor: '#a3b15e', iconSymbol: '🟩', requiredMod: 'mod_japanese_zen' },
  shoji_screen: { id: 'shoji_screen', name: '和紙障子屏風', maxStack: 64, type: 'block', blockType: 'shoji_screen', iconColor: '#f5ead6', iconSymbol: '🪟', requiredMod: 'mod_japanese_zen' },
  bamboo_block: { id: 'bamboo_block', name: '翠竹建築塊', maxStack: 64, type: 'block', blockType: 'bamboo_block', iconColor: '#65a30d', iconSymbol: '🎋', requiredMod: 'mod_japanese_zen' },
  katana_blade: { id: 'katana_blade', name: '名刀・村正武士刀', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'iron', damage: 13, iconColor: '#e2e8f0', iconSymbol: '⚔️', requiredMod: 'mod_japanese_zen' },
  matcha_tea: { id: 'matcha_tea', name: '宇治抹茶', maxStack: 16, type: 'material', iconColor: '#4ade80', iconSymbol: '🍵', requiredMod: 'mod_japanese_zen' },
  shuriken_star: { id: 'shuriken_star', name: '忍具・手裏劍', maxStack: 64, type: 'material', iconColor: '#94a3b8', iconSymbol: '✴️', requiredMod: 'mod_japanese_zen' },

  // Mod: Dragon Flame Arsenal (mod_dragon_flame)
  dragon_scale_block: { id: 'dragon_scale_block', name: '黑曜龍鱗磚', maxStack: 64, type: 'block', blockType: 'dragon_scale_block', iconColor: '#7f1d1d', iconSymbol: '🐉', requiredMod: 'mod_dragon_flame' },
  blaze_forge_brick: { id: 'blaze_forge_brick', name: '烈焰鍛造磚', maxStack: 64, type: 'block', blockType: 'blaze_forge_brick', iconColor: '#ea580c', iconSymbol: '🔥', requiredMod: 'mod_dragon_flame' },
  ruby_ore: { id: 'ruby_ore', name: '深紅寶石礦', maxStack: 64, type: 'block', blockType: 'ruby_ore', iconColor: '#ef4444', iconSymbol: '♦️', requiredMod: 'mod_dragon_flame' },
  ruby_gem: { id: 'ruby_gem', name: '紅寶石', maxStack: 64, type: 'material', iconColor: '#ef4444', iconSymbol: '♦️', requiredMod: 'mod_dragon_flame' },
  dragonfire_sword: { id: 'dragonfire_sword', name: '龍炎聖劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'obsidian', damage: 18, iconColor: '#f97316', iconSymbol: '🔥', requiredMod: 'mod_dragon_flame' },
  phoenix_apple: { id: 'phoenix_apple', name: '鳳凰不死蘋果', maxStack: 16, type: 'material', iconColor: '#fb7185', iconSymbol: '🍎', requiredMod: 'mod_dragon_flame' },

  // Mod: Atlantis Abyss (mod_atlantis_abyss)
  abyssal_coral_block: { id: 'abyssal_coral_block', name: '深海珊瑚晶磚', maxStack: 64, type: 'block', blockType: 'abyssal_coral_block', iconColor: '#fb7185', iconSymbol: '🪸', requiredMod: 'mod_atlantis_abyss' },
  trident_altar_block: { id: 'trident_altar_block', name: '海神祭壇燈柱', maxStack: 64, type: 'block', blockType: 'trident_altar_block', iconColor: '#0ea5e9', iconSymbol: '🔱', requiredMod: 'mod_atlantis_abyss' },
  mermaid_pearl: { id: 'mermaid_pearl', name: '人魚夜明珠', maxStack: 64, type: 'material', iconColor: '#67e8f9', iconSymbol: '🫧', requiredMod: 'mod_atlantis_abyss' },
  sea_trident: { id: 'sea_trident', name: '波塞頓三叉戟', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 15, iconColor: '#38bdf8', iconSymbol: '🔱', requiredMod: 'mod_atlantis_abyss' },
  kelp_roll: { id: 'kelp_roll', name: '海神壽司卷', maxStack: 16, type: 'material', iconColor: '#22c55e', iconSymbol: '🍣', requiredMod: 'mod_atlantis_abyss' },

  // Mod: Sports Car & Highway (mod_sports_car)
  asphalt_road_block: { id: 'asphalt_road_block', name: '瀝青車道柏油塊', maxStack: 64, type: 'block', blockType: 'asphalt_road_block', iconColor: '#262930', iconSymbol: '🛣️', requiredMod: 'mod_sports_car' },
  road_guardrail_block: { id: 'road_guardrail_block', name: '公路反光護欄塊', maxStack: 64, type: 'block', blockType: 'road_guardrail_block', iconColor: '#64748b', iconSymbol: '🚧', requiredMod: 'mod_sports_car' },
  car_wheel_part: { id: 'car_wheel_part', name: '橡膠鋁圈車輪', maxStack: 64, type: 'material', iconColor: '#1f2937', iconSymbol: '🛞', requiredMod: 'mod_sports_car' },
  turbo_engine: { id: 'turbo_engine', name: '雙渦輪增壓引擎', maxStack: 16, type: 'material', iconColor: '#dc2626', iconSymbol: '⚙️', requiredMod: 'mod_sports_car' },
  red_sports_car: { id: 'red_sports_car', name: '紅色極速超跑', maxStack: 1, type: 'tool', iconColor: '#ef4444', iconSymbol: '🏎️', requiredMod: 'mod_sports_car' },
  blue_police_car: { id: 'blue_police_car', name: '警用巡邏跑車', maxStack: 1, type: 'tool', iconColor: '#1d4ed8', iconSymbol: '🚓', requiredMod: 'mod_sports_car' },

  // Mod: Luxury Cruise Ship (mod_luxury_cruise)
  harbor_pier_wood: { id: 'harbor_pier_wood', name: '港口防滑柚木甲板', maxStack: 64, type: 'block', blockType: 'harbor_pier_wood', iconColor: '#a16207', iconSymbol: '🪵', requiredMod: 'mod_luxury_cruise' },
  buoy_beacon_block: { id: 'buoy_beacon_block', name: '航道發光浮標燈', maxStack: 64, type: 'block', blockType: 'buoy_beacon_block', iconColor: '#f59e0b', iconSymbol: '🚨', requiredMod: 'mod_luxury_cruise' },
  yacht_speedboat: { id: 'yacht_speedboat', name: '白色流線快艇', maxStack: 1, type: 'tool', iconColor: '#06b6d4', iconSymbol: '🚤', requiredMod: 'mod_luxury_cruise' },
  luxury_cruise_ship: { id: 'luxury_cruise_ship', name: '豪華海洋大遊輪', maxStack: 1, type: 'tool', iconColor: '#1e3a8a', iconSymbol: '🚢', requiredMod: 'mod_luxury_cruise' },

  // Mod: Amusement Park (mod_amusement_park)
  bounce_pad_block: { id: 'bounce_pad_block', name: '彈跳彈簧墊', maxStack: 64, type: 'block', blockType: 'bounce_pad_block', iconColor: '#f97316', iconSymbol: '🟡', requiredMod: 'mod_amusement_park' },
  speed_boost_pad: { id: 'speed_boost_pad', name: '極速衝刺跑道', maxStack: 64, type: 'block', blockType: 'speed_boost_pad', iconColor: '#22d3ee', iconSymbol: '⚡', requiredMod: 'mod_amusement_park' },
  confetti_party_block: { id: 'confetti_party_block', name: '彩色派對禮花箱', maxStack: 64, type: 'block', blockType: 'confetti_party_block', iconColor: '#facc15', iconSymbol: '🎉', requiredMod: 'mod_amusement_park' },
  bumper_kart: { id: 'bumper_kart', name: '遊樂園碰碰車', maxStack: 1, type: 'tool', iconColor: '#ec4899', iconSymbol: '🏎️', requiredMod: 'mod_amusement_park' },
  party_popper: { id: 'party_popper', name: '手持派對彩花筒', maxStack: 1, type: 'tool', iconColor: '#f97316', iconSymbol: '🎊', requiredMod: 'mod_amusement_park' },

  // Mod: Space Galaxy (mod_space_galaxy)
  moon_cheese_stone: { id: 'moon_cheese_stone', name: '月球起司低重力岩', maxStack: 64, type: 'block', blockType: 'moon_cheese_stone', iconColor: '#e5d388', iconSymbol: '🧀', requiredMod: 'mod_space_galaxy' },
  starlight_prism_block: { id: 'starlight_prism_block', name: '星光稜鏡能源塊', maxStack: 64, type: 'block', blockType: 'starlight_prism_block', iconColor: '#c084fc', iconSymbol: '💠', requiredMod: 'mod_space_galaxy' },
  nebula_crystal_glass: { id: 'nebula_crystal_glass', name: '星雲水晶玻璃', maxStack: 64, type: 'block', blockType: 'nebula_crystal_glass', iconColor: '#8b5cf6', iconSymbol: '🌌', requiredMod: 'mod_space_galaxy' },
  moon_rover: { id: 'moon_rover', name: '六輪月球探測車', maxStack: 1, type: 'tool', iconColor: '#cbd5e1', iconSymbol: '🛸', requiredMod: 'mod_space_galaxy' },
  laser_saber: { id: 'laser_saber', name: '星際雷射光劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 15, iconColor: '#e879f9', iconSymbol: '⚔️', requiredMod: 'mod_space_galaxy' },
  star_candy: { id: 'star_candy', name: '金平糖星星太空糧', maxStack: 64, type: 'material', iconColor: '#facc15', iconSymbol: '⭐', requiredMod: 'mod_space_galaxy' },

  // Mod: Arcane Magic (mod_arcane_magic)
  arcane_rune_block: { id: 'arcane_rune_block', name: '秘法符文石碑', maxStack: 64, type: 'block', blockType: 'arcane_rune_block', iconColor: '#9333ea', iconSymbol: '🔮', requiredMod: 'mod_arcane_magic' },
  healing_crystal_block: { id: 'healing_crystal_block', name: '翡翠治癒水晶', maxStack: 64, type: 'block', blockType: 'healing_crystal_block', iconColor: '#10b981', iconSymbol: '💚', requiredMod: 'mod_arcane_magic' },
  levitation_cloud_pad: { id: 'levitation_cloud_pad', name: '懸浮魔法雲墊', maxStack: 64, type: 'block', blockType: 'levitation_cloud_pad', iconColor: '#7dd3fc', iconSymbol: '☁️', requiredMod: 'mod_arcane_magic' },
  arcane_staff: { id: 'arcane_staff', name: '大魔導師星辰法杖', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'obsidian', damage: 16, iconColor: '#c084fc', iconSymbol: '🪄', requiredMod: 'mod_arcane_magic' },
  mana_potion: { id: 'mana_potion', name: '魔法恢復魔藥', maxStack: 16, type: 'material', iconColor: '#38bdf8', iconSymbol: '🧪', requiredMod: 'mod_arcane_magic' },
  magic_broom: { id: 'magic_broom', name: '魔法飛天掃帚', maxStack: 1, type: 'tool', iconColor: '#a855f7', iconSymbol: '🧹', requiredMod: 'mod_arcane_magic' },

  // Mod: Candy Kingdom (mod_candy_kingdom)
  strawberry_wafer_block: { id: 'strawberry_wafer_block', name: '草莓夾心威化磚', maxStack: 64, type: 'block', blockType: 'strawberry_wafer_block', iconColor: '#f472b6', iconSymbol: '🍓', requiredMod: 'mod_candy_kingdom' },
  rainbow_sugar_block: { id: 'rainbow_sugar_block', name: '彩虹方糖燈塊', maxStack: 64, type: 'block', blockType: 'rainbow_sugar_block', iconColor: '#fb7185', iconSymbol: '🌈', requiredMod: 'mod_candy_kingdom' },
  marshmallow_bounce_block: { id: 'marshmallow_bounce_block', name: '棉花糖彈跳軟墊', maxStack: 64, type: 'block', blockType: 'marshmallow_bounce_block', iconColor: '#ffe4e6', iconSymbol: '🍡', requiredMod: 'mod_candy_kingdom' },
  candy_cane_hammer: { id: 'candy_cane_hammer', name: '拐杖糖重擊戰錘', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'diamond', damage: 13, iconColor: '#f43f5e', iconSymbol: '🔨', requiredMod: 'mod_candy_kingdom' },
  rainbow_lollipop: { id: 'rainbow_lollipop', name: '七彩巨大棒棒糖', maxStack: 16, type: 'material', damage: 9, iconColor: '#ec4899', iconSymbol: '🍭', requiredMod: 'mod_candy_kingdom' },

  // Mod: Steampunk Clockwork (mod_steampunk_clockwork)
  brass_gear_block: { id: 'brass_gear_block', name: '黃銅齒輪方塊', maxStack: 64, type: 'block', blockType: 'brass_gear_block', iconColor: '#d97706', iconSymbol: '⚙️', requiredMod: 'mod_steampunk_clockwork' },
  steam_vent_pad: { id: 'steam_vent_pad', name: '高壓蒸汽彈跳閥門', maxStack: 64, type: 'block', blockType: 'steam_vent_pad', iconColor: '#f59e0b', iconSymbol: '💨', requiredMod: 'mod_steampunk_clockwork' },
  clockwork_lantern: { id: 'clockwork_lantern', name: '發條琥珀燈籠', maxStack: 64, type: 'block', blockType: 'clockwork_lantern', iconColor: '#fde047', iconSymbol: '🏮', requiredMod: 'mod_steampunk_clockwork' },
  brass_wrench_blade: { id: 'brass_wrench_blade', name: '黃銅發條大扳手', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 13, iconColor: '#f59e0b', iconSymbol: '🔧', requiredMod: 'mod_steampunk_clockwork' },
  steam_drill_pickaxe: { id: 'steam_drill_pickaxe', name: '蒸汽鑽頭鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'obsidian', damage: 6, iconColor: '#38bdf8', iconSymbol: '⛏️', requiredMod: 'mod_steampunk_clockwork' },
  espresso_gear_brew: { id: 'espresso_gear_brew', name: '工匠特調黑咖啡', maxStack: 16, type: 'material', iconColor: '#78350f', iconSymbol: '☕', requiredMod: 'mod_steampunk_clockwork' },

  // Mod: Frost & Viking Citadel (mod_frost_viking)
  frost_brick_block: { id: 'frost_brick_block', name: '寒冰雕紋石磚', maxStack: 64, type: 'block', blockType: 'frost_brick_block', iconColor: '#7dd3fc', iconSymbol: '🧊', requiredMod: 'mod_frost_viking' },
  glacial_crystal_lamp: { id: 'glacial_crystal_lamp', name: '極光冰晶燈塊', maxStack: 64, type: 'block', blockType: 'glacial_crystal_lamp', iconColor: '#22d3ee', iconSymbol: '💠', requiredMod: 'mod_frost_viking' },
  slippery_glacier_pad: { id: 'slippery_glacier_pad', name: '極速冰霜滑道', maxStack: 64, type: 'block', blockType: 'slippery_glacier_pad', iconColor: '#38bdf8', iconSymbol: '❄️', requiredMod: 'mod_frost_viking' },
  frostbite_battleaxe: { id: 'frostbite_battleaxe', name: '霜狼戰斧', maxStack: 1, type: 'tool', toolType: 'axe', toolTier: 'diamond', damage: 15, iconColor: '#38bdf8', iconSymbol: '🪓', requiredMod: 'mod_frost_viking' },
  glacier_helm: { id: 'glacier_helm', name: '寒霜維京角盔', maxStack: 1, type: 'armor', armorSlot: 'helmet', armorMaterial: 'diamond', defense: 4, iconColor: '#7dd3fc', iconSymbol: '⛑️', requiredMod: 'mod_frost_viking' },
  viking_mead: { id: 'viking_mead', name: '北境蜂蜜麥酒', maxStack: 16, type: 'material', iconColor: '#fbbf24', iconSymbol: '🍺', requiredMod: 'mod_frost_viking' },

  // Mod: Jurassic Dino Fossils (mod_jurassic_dino)
  fossil_limestone_block: { id: 'fossil_limestone_block', name: '恐龍化石石灰岩', maxStack: 64, type: 'block', blockType: 'fossil_limestone_block', iconColor: '#d6c69c', iconSymbol: '🦴', requiredMod: 'mod_jurassic_dino' },
  amber_resin_lamp: { id: 'amber_resin_lamp', name: '遠古琥珀發光磚', maxStack: 64, type: 'block', blockType: 'amber_resin_lamp', iconColor: '#f59e0b', iconSymbol: '🟠', requiredMod: 'mod_jurassic_dino' },
  volcanic_basalt_brick: { id: 'volcanic_basalt_brick', name: '火山玄武岩磚', maxStack: 64, type: 'block', blockType: 'volcanic_basalt_brick', iconColor: '#44403c', iconSymbol: '🌋', requiredMod: 'mod_jurassic_dino' },
  dino_claw_blade: { id: 'dino_claw_blade', name: '迅猛龍爪刃', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 14, iconColor: '#facc15', iconSymbol: '🗡️', requiredMod: 'mod_jurassic_dino' },
  fossil_excavator_pick: { id: 'fossil_excavator_pick', name: '考古化石開鑿鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'diamond', damage: 6, iconColor: '#d6c69c', iconSymbol: '⛏️', requiredMod: 'mod_jurassic_dino' },
  amber_drumstick: { id: 'amber_drumstick', name: '炙烤恐龍巨腿排', maxStack: 16, type: 'material', iconColor: '#ea580c', iconSymbol: '🍖', requiredMod: 'mod_jurassic_dino' },

  // Mod: Pirate Treasure Cove (mod_pirate_treasure)
  pirate_treasure_chest_block: { id: 'pirate_treasure_chest_block', name: '海盜黃金寶藏箱塊', maxStack: 64, type: 'block', blockType: 'pirate_treasure_chest_block', iconColor: '#b45309', iconSymbol: '🧰', requiredMod: 'mod_pirate_treasure' },
  ship_cannon_block: { id: 'ship_cannon_block', name: '黑火藥艦砲方塊', maxStack: 64, type: 'block', blockType: 'ship_cannon_block', iconColor: '#334155', iconSymbol: '💣', requiredMod: 'mod_pirate_treasure' },
  emerald_coin_pile: { id: 'emerald_coin_pile', name: '閃耀金幣寶石磚', maxStack: 64, type: 'block', blockType: 'emerald_coin_pile', iconColor: '#fbbf24', iconSymbol: '💰', requiredMod: 'mod_pirate_treasure' },
  cutlass_sabre: { id: 'cutlass_sabre', name: '海盜船長彎刀', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 14, iconColor: '#cbd5e1', iconSymbol: '⚔️', requiredMod: 'mod_pirate_treasure' },
  flintlock_blaster: { id: 'flintlock_blaster', name: '燧發火槍禮砲', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 14, iconColor: '#f59e0b', iconSymbol: '🔫', requiredMod: 'mod_pirate_treasure' },
  pirate_grog: { id: 'pirate_grog', name: '船長萊姆果汁酒', maxStack: 16, type: 'material', iconColor: '#84cc16', iconSymbol: '🍹', requiredMod: 'mod_pirate_treasure' },

  // Mod: Pharaoh Pyramid (mod_pharaoh_pyramid)
  pharaoh_hieroglyph_stone: { id: 'pharaoh_hieroglyph_stone', name: '法老聖書體砂岩', maxStack: 64, type: 'block', blockType: 'pharaoh_hieroglyph_stone', iconColor: '#e6cc8f', iconSymbol: '🏺', requiredMod: 'mod_pharaoh_pyramid' },
  sun_disk_lantern: { id: 'sun_disk_lantern', name: '太陽神拉聖輝磚', maxStack: 64, type: 'block', blockType: 'sun_disk_lantern', iconColor: '#fde047', iconSymbol: '☀️', requiredMod: 'mod_pharaoh_pyramid' },
  turquoise_scarab_tile: { id: 'turquoise_scarab_tile', name: '聖甲蟲青金琉璃磚', maxStack: 64, type: 'block', blockType: 'turquoise_scarab_tile', iconColor: '#14b8a6', iconSymbol: '🪲', requiredMod: 'mod_pharaoh_pyramid' },
  anubis_khopesh: { id: 'anubis_khopesh', name: '阿努比斯黃金鐮劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'obsidian', damage: 16, iconColor: '#fbbf24', iconSymbol: '⚔️', requiredMod: 'mod_pharaoh_pyramid' },
  sandstorm_pickaxe: { id: 'sandstorm_pickaxe', name: '太陽神黃金神鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'obsidian', damage: 7, iconColor: '#fde047', iconSymbol: '⛏️', requiredMod: 'mod_pharaoh_pyramid' },
  scarab_amulet_apple: { id: 'scarab_amulet_apple', name: '聖甲蟲黃金蜜棗', maxStack: 16, type: 'material', iconColor: '#f59e0b', iconSymbol: '🍎', requiredMod: 'mod_pharaoh_pyramid' },

  // Mod: Panda Bamboo Sanctuary (mod_bamboo_panda)
  panda_plush_block: { id: 'panda_plush_block', name: '呆萌熊貓抱枕方塊', maxStack: 64, type: 'block', blockType: 'panda_plush_block', iconColor: '#f8fafc', iconSymbol: '🐼', requiredMod: 'mod_bamboo_panda' },
  paper_lantern_gold: { id: 'paper_lantern_gold', name: '暖光紙燈籠方塊', maxStack: 64, type: 'block', blockType: 'paper_lantern_gold', iconColor: '#fef08a', iconSymbol: '🏮', requiredMod: 'mod_bamboo_panda' },
  jade_bamboo_tile: { id: 'jade_bamboo_tile', name: '翡翠竹編地板磚', maxStack: 64, type: 'block', blockType: 'jade_bamboo_tile', iconColor: '#4ade80', iconSymbol: '🎋', requiredMod: 'mod_bamboo_panda' },
  bamboo_bo_staff: { id: 'bamboo_bo_staff', name: '翠竹武術長棍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'iron', damage: 12, iconColor: '#22c55e', iconSymbol: '🥢', requiredMod: 'mod_bamboo_panda' },
  panda_baozi: { id: 'panda_baozi', name: '熊貓造型鮮肉包', maxStack: 16, type: 'material', iconColor: '#f8fafc', iconSymbol: '🥟', requiredMod: 'mod_bamboo_panda' },
  honey_boba_tea: { id: 'honey_boba_tea', name: '黑糖珍珠鮮奶茶', maxStack: 16, type: 'material', iconColor: '#d97706', iconSymbol: '🧋', requiredMod: 'mod_bamboo_panda' },

  // Mod: Spooky Haunted Manor (mod_spooky_halloween)
  haunted_purple_brick: { id: 'haunted_purple_brick', name: '幽靈紫磚壁壘', maxStack: 64, type: 'block', blockType: 'haunted_purple_brick', iconColor: '#4c1d95', iconSymbol: '🏰', requiredMod: 'mod_spooky_halloween' },
  soul_lantern_block: { id: 'soul_lantern_block', name: '鬼火幽藍魂燈方塊', maxStack: 64, type: 'block', blockType: 'soul_lantern_block', iconColor: '#38bdf8', iconSymbol: '👻', requiredMod: 'mod_spooky_halloween' },
  cobweb_trap_carpet: { id: 'cobweb_trap_carpet', name: '女巫魔法彈力網墊', maxStack: 64, type: 'block', blockType: 'cobweb_trap_carpet', iconColor: '#a855f7', iconSymbol: '🕸️', requiredMod: 'mod_spooky_halloween' },
  reaper_scythe: { id: 'reaper_scythe', name: '死神幽藍鐮刀', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'obsidian', damage: 16, iconColor: '#67e8f9', iconSymbol: '⚔️', requiredMod: 'mod_spooky_halloween' },
  pumpkin_latte: { id: 'pumpkin_latte', name: '萬聖節肉桂南瓜拿鐵', maxStack: 16, type: 'material', iconColor: '#fb923c', iconSymbol: '🎃', requiredMod: 'mod_spooky_halloween' },
  vampire_candy_corn: { id: 'vampire_candy_corn', name: '德古拉雙色怪味糖', maxStack: 64, type: 'material', iconColor: '#f59e0b', iconSymbol: '🍬', requiredMod: 'mod_spooky_halloween' },

  // Mod: Honeybee Apiary Craft (mod_honeybee_apiary)
  honeycomb_gold_block: { id: 'honeycomb_gold_block', name: '六角黃金蜂巢磚', maxStack: 64, type: 'block', blockType: 'honeycomb_gold_block', iconColor: '#fbbf24', iconSymbol: '🍯', requiredMod: 'mod_honeybee_apiary' },
  nectar_glow_block: { id: 'nectar_glow_block', name: '花蜜柔光結晶燈', maxStack: 64, type: 'block', blockType: 'nectar_glow_block', iconColor: '#fde047', iconSymbol: '✨', requiredMod: 'mod_honeybee_apiary' },
  pollen_carpet_pad: { id: 'pollen_carpet_pad', name: '蒲公英花蜜加速墊', maxStack: 64, type: 'block', blockType: 'pollen_carpet_pad', iconColor: '#eab308', iconSymbol: '🌼', requiredMod: 'mod_honeybee_apiary' },
  stinger_rapier: { id: 'stinger_rapier', name: '蜜蜂女王毒刺細劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'diamond', damage: 13, iconColor: '#facc15', iconSymbol: '🗡️', requiredMod: 'mod_honeybee_apiary' },
  honey_jar_drink: { id: 'honey_jar_drink', name: '醇香百花蜂蜜罐', maxStack: 16, type: 'material', iconColor: '#f59e0b', iconSymbol: '🍯', requiredMod: 'mod_honeybee_apiary' },
  royal_jelly_bread: { id: 'royal_jelly_bread', name: '蜂王乳黃金吐司', maxStack: 16, type: 'material', iconColor: '#fbbf24', iconSymbol: '🍞', requiredMod: 'mod_honeybee_apiary' },

  // Mod: Thunder Storm Olympus (mod_thunder_storm)
  marble_olympus_pillar: { id: 'marble_olympus_pillar', name: '奧林帕斯白玉神柱', maxStack: 64, type: 'block', blockType: 'marble_olympus_pillar', iconColor: '#f8fafc', iconSymbol: '🏛️', requiredMod: 'mod_thunder_storm' },
  lightning_coil_block: { id: 'lightning_coil_block', name: '特斯拉閃電線圈燈', maxStack: 64, type: 'block', blockType: 'lightning_coil_block', iconColor: '#38bdf8', iconSymbol: '⚡', requiredMod: 'mod_thunder_storm' },
  storm_cloud_pad: { id: 'storm_cloud_pad', name: '雷雲急躍踏板', maxStack: 64, type: 'block', blockType: 'storm_cloud_pad', iconColor: '#64748b', iconSymbol: '⛈️', requiredMod: 'mod_thunder_storm' },
  mjolnir_thunder_hammer: { id: 'mjolnir_thunder_hammer', name: '雷神閃電戰錘', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'obsidian', damage: 17, iconColor: '#38bdf8', iconSymbol: '🔨', requiredMod: 'mod_thunder_storm' },
  ambrosia_nectar: { id: 'ambrosia_nectar', name: '眾神瓊漿仙露', maxStack: 16, type: 'material', iconColor: '#fde047', iconSymbol: '🍷', requiredMod: 'mod_thunder_storm' },

  // Mod: Crystal Geode Cave (mod_crystal_geode)
  amethyst_geode_block: { id: 'amethyst_geode_block', name: '紫水晶晶洞岩', maxStack: 64, type: 'block', blockType: 'amethyst_geode_block', iconColor: '#a855f7', iconSymbol: '🔮', requiredMod: 'mod_crystal_geode' },
  prism_crystal_lamp: { id: 'prism_crystal_lamp', name: '虹彩水晶共鳴燈', maxStack: 64, type: 'block', blockType: 'prism_crystal_lamp', iconColor: '#f472b6', iconSymbol: '💎', requiredMod: 'mod_crystal_geode' },
  crystal_healing_tile: { id: 'crystal_healing_tile', name: '粉晶舒緩回血磚', maxStack: 64, type: 'block', blockType: 'crystal_healing_tile', iconColor: '#fbcfe8', iconSymbol: '💖', requiredMod: 'mod_crystal_geode' },
  amethyst_greatsword: { id: 'amethyst_greatsword', name: '紫晶聖殿大劍', maxStack: 1, type: 'tool', toolType: 'sword', toolTier: 'obsidian', damage: 16, iconColor: '#c084fc', iconSymbol: '⚔️', requiredMod: 'mod_crystal_geode' },
  crystal_resonance_pick: { id: 'crystal_resonance_pick', name: '水晶共鳴神鎬', maxStack: 1, type: 'tool', toolType: 'pickaxe', toolTier: 'obsidian', damage: 7, iconColor: '#f472b6', iconSymbol: '⛏️', requiredMod: 'mod_crystal_geode' },
  rock_candy_shard: { id: 'rock_candy_shard', name: '寶石結晶冰糖', maxStack: 64, type: 'material', iconColor: '#f0abfc', iconSymbol: '🍬', requiredMod: 'mod_crystal_geode' }
};

export function getAvailableCount(itemId: string, inventory: (InventoryItem | null)[]): number {
  let total = 0;
  for (const slot of inventory) {
    if (slot && slot.id === itemId) {
      total += slot.count;
    }
  }
  return total;
}

export function canCraft(recipe: Recipe, inventory: (InventoryItem | null)[]): boolean {
  for (const ing of recipe.ingredients) {
    if (getAvailableCount(ing.id, inventory) < ing.count) {
      return false;
    }
  }
  return true;
}

export function getMaxCraftableFromInventory(recipe: Recipe, inventory: (InventoryItem | null)[]): number {
  let maxCrafts = Infinity;
  for (const ing of recipe.ingredients) {
    const have = getAvailableCount(ing.id, inventory);
    maxCrafts = Math.min(maxCrafts, Math.floor(have / ing.count));
  }
  return maxCrafts === Infinity ? 0 : maxCrafts;
}

export function addItemToInventoryArray(
  inventory: (InventoryItem | null)[],
  itemId: string,
  count: number
): { success: boolean; inventory: (InventoryItem | null)[] } {
  const def = ITEM_DEFINITIONS[itemId];
  if (!def || count <= 0) return { success: false, inventory };

  const newInv = inventory.map((slot) => (slot ? { ...slot } : null));
  let remaining = count;

  // 1. Stack with existing
  for (let i = 0; i < newInv.length; i++) {
    const slot = newInv[i];
    if (slot && slot.id === itemId && slot.count < slot.maxStack) {
      const space = slot.maxStack - slot.count;
      const add = Math.min(space, remaining);
      slot.count += add;
      remaining -= add;
      if (remaining <= 0) break;
    }
  }

  // 2. Fill empty slots (split across multiple stacks if needed)
  while (remaining > 0) {
    const emptyIdx = newInv.findIndex((s) => s === null);
    if (emptyIdx === -1) {
      return { success: false, inventory };
    }
    const put = Math.min(def.maxStack, remaining);
    newInv[emptyIdx] = {
      ...def,
      count: put
    };
    remaining -= put;
  }

  return { success: true, inventory: newInv };
}

export function craftRecipe(
  recipe: Recipe,
  inventory: (InventoryItem | null)[]
): (InventoryItem | null)[] {
  if (!canCraft(recipe, inventory)) return inventory;

  const newInv = inventory.map((slot) => (slot ? { ...slot } : null));

  // Deduct ingredients
  for (const ing of recipe.ingredients) {
    let needed = ing.count;
    for (let i = 0; i < newInv.length; i++) {
      const slot = newInv[i];
      if (slot && slot.id === ing.id) {
        if (slot.count > needed) {
          slot.count -= needed;
          needed = 0;
          break;
        } else {
          needed -= slot.count;
          newInv[i] = null;
          if (needed <= 0) break;
        }
      }
    }
  }

  const added = addItemToInventoryArray(newInv, recipe.result.id, recipe.result.count);
  return added.success ? added.inventory : inventory;
}

// ==========================================
// 3x3 Crafting Grid Pattern Matching Engine
// ==========================================
function trimPattern(pattern: string[]): { rows: string[]; height: number; width: number } {
  let minR = pattern.length;
  let maxR = -1;
  let minC = 99;
  let maxC = -1;

  for (let r = 0; r < pattern.length; r++) {
    for (let c = 0; c < pattern[r].length; c++) {
      if (pattern[r][c] !== ' ') {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  if (maxR === -1) return { rows: [], height: 0, width: 0 };

  const rows: string[] = [];
  for (let r = minR; r <= maxR; r++) {
    let rowStr = '';
    for (let c = minC; c <= maxC; c++) {
      rowStr += pattern[r][c] || ' ';
    }
    rows.push(rowStr);
  }
  return { rows, height: maxR - minR + 1, width: maxC - minC + 1 };
}

function matchShapedPattern(
  gridIds: (string | null)[],
  minR: number,
  maxR: number,
  minC: number,
  maxC: number,
  recipe: Recipe
): boolean {
  if (!recipe.pattern || !recipe.key) return false;
  const trimmed = trimPattern(recipe.pattern);
  const gridH = maxR - minR + 1;
  const gridW = maxC - minC + 1;
  if (trimmed.height !== gridH || trimmed.width !== gridW) return false;

  for (let r = 0; r < gridH; r++) {
    for (let c = 0; c < gridW; c++) {
      const symbol = trimmed.rows[r][c];
      const actualId = gridIds[(minR + r) * 3 + (minC + c)];
      if (symbol === ' ') {
        if (actualId !== null) return false;
      } else {
        const expectedId = recipe.key[symbol];
        if (!expectedId || actualId !== expectedId) return false;
      }
    }
  }
  return true;
}

export function matchCraftingGrid(grid: (InventoryItem | null)[]): Recipe | null {
  const gridIds = grid.map((slot) => (slot && slot.count > 0 ? slot.id : null));

  let minR = 3;
  let maxR = -1;
  let minC = 3;
  let maxC = -1;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (gridIds[r * 3 + c] !== null) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  if (maxR === -1) return null;

  // 1. Exact shaped pattern match (allows shifting pattern anywhere inside the 3x3 grid)
  for (const recipe of RECIPES) {
    if (recipe.requiredMod && !isModEnabled(recipe.requiredMod)) continue;
    if (recipe.pattern && recipe.key) {
      if (matchShapedPattern(gridIds, minR, maxR, minC, maxC, recipe)) {
        return recipe;
      }
    }
  }

  // 2. Shapeless fallback for recipes without a shaped pattern (e.g. spawn eggs)
  // For shapeless recipes in the 3x3 grid, match summed slot counts >= required ingredients or 1 item per slot
  const slotCounts: Record<string, number> = {};
  let nonEmptyCount = 0;
  for (let i = 0; i < 9; i++) {
    const slot = grid[i];
    if (slot && slot.count > 0) {
      nonEmptyCount++;
      slotCounts[slot.id] = (slotCounts[slot.id] || 0) + slot.count;
    }
  }

  for (const recipe of RECIPES) {
    if (recipe.requiredMod && !isModEnabled(recipe.requiredMod)) continue;
    if (!recipe.pattern) {
      const reqIds = recipe.ingredients.map((i) => i.id);
      const presentIds = Object.keys(slotCounts);
      if (presentIds.length === reqIds.length && nonEmptyCount > 0) {
        const allSatisfied = recipe.ingredients.every((ing) => (slotCounts[ing.id] || 0) >= ing.count);
        if (allSatisfied) {
          return recipe;
        }
      }
    }
  }

  return null;
}

/**
 * Expands a shaped or shapeless Recipe into a 9-slot (3x3) preview array of item IDs.
 */
export function getRecipeGridTemplate(recipe: Recipe): (string | null)[] {
  const slots: (string | null)[] = new Array(9).fill(null);
  if (recipe.pattern && recipe.key) {
    const keyMap = recipe.key;
    for (let r = 0; r < Math.min(3, recipe.pattern.length); r++) {
      const patternRow: string = recipe.pattern[r] || '';
      for (let c = 0; c < Math.min(3, patternRow.length); c++) {
        const ch = patternRow[c];
        if (ch !== ' ' && keyMap[ch]) {
          slots[r * 3 + c] = keyMap[ch];
        }
      }
    }
    return slots;
  }

  // Shapeless: distribute ingredient IDs across first slots
  let idx = 0;
  for (const ing of recipe.ingredients) {
    for (let c = 0; c < ing.count && idx < 9; c++) {
      slots[idx++] = ing.id;
    }
  }
  return slots;
}

export const EDUCATION_ITEM_IDS = new Set<string>([
  'chalkboard_black',
  'whiteboard_white',
  'globe_block',
  'microscope_block',
  'telescope_block',
  'chemistry_table',
  'periodic_chart_block',
  'dna_model_block',
  'solar_model_block',
  'abacus_block',
  'robot_kit_block',
  'easel_block',
  'compass_table',
  'music_metronome_block',
  'notebook',
  'magnifying_glass',
  'diploma_scroll'
]);
