import * as THREE from 'three';
import { CharacterSkin, InventoryItem } from '../types';
import { animateSeraphimBossModel, buildSeraphimBossModel } from './seraphimModel';

export const CHARACTER_SKINS: CharacterSkin[] = [
  {
    id: 'steve',
    name: '史蒂夫 (Steve)',
    description: '經典藍青色短袖上衣、牛仔褲與棕髮，原汁原味的方塊探險家。',
    hairColor: '#4a2f1b',
    skinColor: '#bd8b72',
    shirtColor: '#00a8aa',
    pantsColor: '#2b3982',
    shoesColor: '#5c5c5c',
    eyeColor: '#4141a0',
    accentColor: '#00838f'
  },
  {
    id: 'alex',
    name: '艾莉絲 (Alex)',
    description: '亮橙色側馬尾長髮、草綠色冒險 tunic 上衣與深褐長褲，敏捷靈巧的經典女冒險家。',
    gender: 'female',
    hairStyle: 'ponytail',
    bodyStyle: 'tunic',
    hairColor: '#cf6328',
    skinColor: '#f0c4aa',
    shirtColor: '#5b8731',
    pantsColor: '#4a3d38',
    shoesColor: '#5c5c5c',
    eyeColor: '#2e7d32',
    accentColor: '#7cb342',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#8bc34a'
    }
  },
  {
    id: 'miku',
    name: '雙馬尾歌姬少女 (Twin-Tail Singer)',
    description: '清新青綠色立體雙馬尾、純白舞台襯衫搭配百褶短裙與長襪，充滿活力的免費女性外觀！',
    gender: 'female',
    hairStyle: 'twintails',
    bodyStyle: 'skirt',
    hairColor: '#2dd4bf',
    skinColor: '#f8dcd2',
    shirtColor: '#f1f5f9',
    pantsColor: '#1e293b',
    shoesColor: '#0f172a',
    eyeColor: '#0891b2',
    accentColor: '#06b6d4',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#f43f5e',
      skirtColor: '#1e293b'
    }
  },
  {
    id: 'floral_maiden',
    name: '森林花冠少女 (Floral Maiden)',
    description: '溫柔栗色長髮配戴粉色花環、優雅薰衣草長裙與白色長襪，端莊清新的免費女性外觀！',
    gender: 'female',
    hairStyle: 'long',
    bodyStyle: 'dress',
    hairColor: '#6d4c3d',
    skinColor: '#f6d2c1',
    shirtColor: '#8b5cf6',
    pantsColor: '#f5f3ff',
    shoesColor: '#5d4037',
    eyeColor: '#6d28d9',
    accentColor: '#f472b6',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#f472b6',
      skirtColor: '#7c3aed'
    }
  },
  {
    id: 'kimono_female_hanabi',
    name: '和風花火振袖少女 (Yukata Maiden Rin)',
    description: '身著傳統日式緋紅振袖和服、華麗金織腰帶與白色足袋草履，優雅典雅的免費和風女性外觀！',
    gender: 'female',
    hairStyle: 'ponytail',
    bodyStyle: 'kimono_female',
    outerwearStyle: 'none',
    headwearStyle: 'flower_crown',
    headwearColor: '#f43f5e',
    eyeStyle: 'anime',
    hairColor: '#1e1b2e',
    skinColor: '#fce4d4',
    shirtColor: '#be123c',
    pantsColor: '#fff1f2',
    shoesColor: '#78350f',
    eyeColor: '#e11d48',
    accentColor: '#fbbf24',
    badge: '日式女和服 🌸',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#fbbf24',
      skirtColor: '#9f1239'
    }
  },
  {
    id: 'kimono_male_ronin',
    name: '和風紋付羽織武士 (Haori Samurai Soji)',
    description: '深靛藍紋付日式男和服搭配寬版羽織外套與武士髮髻，沉穩帥氣的免費和風男性外觀！',
    gender: 'male',
    hairStyle: 'samurai_bun',
    bodyStyle: 'kimono_male',
    outerwearStyle: 'haori',
    outerwearColor: '#0f172a',
    headwearStyle: 'none',
    eyeStyle: 'cool',
    hairColor: '#18181b',
    skinColor: '#f0c4aa',
    shirtColor: '#1e3a8a',
    pantsColor: '#1e293b',
    shoesColor: '#5c4033',
    eyeColor: '#334155',
    accentColor: '#cbd5e1',
    badge: '日式男和服 ⛩️',
    accessories: {
      skirtColor: '#1e293b'
    }
  },
  {
    id: 'diamond_knight',
    name: '鑽石裝甲騎士',
    description: '身穿閃耀天青光芒的整套鑽石厚重盔甲，堅不可摧的無畏勇者。',
    hairColor: '#1a237e',
    skinColor: '#c59b7d',
    shirtColor: '#26c6da',
    pantsColor: '#00acc1',
    shoesColor: '#00838f',
    eyeColor: '#00e5ff',
    accentColor: '#80deea'
  },
  {
    id: 'ender_hoodie',
    name: '終界黑衣衛',
    description: '身著神秘暗夜連帽風衣，雙眼閃爍終界紫芒的末影行者。',
    hairColor: '#121212',
    skinColor: '#ba8c73',
    shirtColor: '#1e1b2e',
    pantsColor: '#171520',
    shoesColor: '#100e17',
    eyeColor: '#d500f9',
    accentColor: '#aa00ff'
  },
  {
    id: 'creeper_camo',
    name: '苦力怕偽裝者',
    description: '身穿綠黑相間像素迷彩衛衣，巧妙混入怪物陣營的生存行家。',
    hairColor: '#2e5618',
    skinColor: '#c79c80',
    shirtColor: '#43a047',
    pantsColor: '#2e7d32',
    shoesColor: '#1b5e20',
    eyeColor: '#000000',
    accentColor: '#1b5e20'
  },
  {
    id: 'aether_angel',
    name: '天堂天使守衛',
    description: '來自天空浮島的聖光戰士，純白神聖戰袍鑲嵌璀璨金邊。',
    hairColor: '#fff9c4',
    skinColor: '#f5d6c6',
    shirtColor: '#ffffff',
    pantsColor: '#e0e0e0',
    shoesColor: '#ffd700',
    eyeColor: '#00b0ff',
    accentColor: '#ffb300'
  },
  {
    id: 'seraphim_avatar',
    name: '天界熾天使 (Seraphim)',
    description: '與遊戲內熾天使 Boss 完全相同的 3D 神聖本體！六翼多目羽翅、三重座天使旋轉輪、太陽之心聖甲、審判巨劍、浮游聖槍與雙重光環。',
    hairStyle: 'long',
    bodyStyle: 'armor',
    eyeStyle: 'cool',
    hairColor: '#fef9c3',
    skinColor: '#fff4e8',
    shirtColor: '#f8fafc',
    pantsColor: '#e2e8f0',
    shoesColor: '#f59e0b',
    eyeColor: '#fbbf24',
    accentColor: '#dc2626',
    isDeluxe: false,
    badge: '熾天使外觀 ✨',
    accessories: {
      hasCrown: true,
      hasSeraphWings: true,
      hasOphanimWheel: true,
      hasShoulderPads: true,
      capeColor: '#b91c1c',
      shoulderColor: '#fbbf24',
      glowColor: '#fde047'
    }
  },
  {
    id: 'cyber_steve',
    name: '賽博龐克探險家',
    description: '高科技螢光戰術服、全息面罩與霓虹線路，穿梭維度的數位遊俠。',
    hairColor: '#212121',
    skinColor: '#bcaaa4',
    shirtColor: '#263238',
    pantsColor: '#37474f',
    shoesColor: '#00e676',
    eyeColor: '#00e676',
    accentColor: '#00e5ff'
  },
  {
    id: 'zombie_costume',
    name: '殭屍裝扮',
    description: '偽裝成夜行殭屍的怪誕戲服，破舊青色襯衫與青苔綠膚色。',
    hairColor: '#1b4028',
    skinColor: '#568343',
    shirtColor: '#00796b',
    pantsColor: '#1a237e',
    shoesColor: '#212121',
    eyeColor: '#000000',
    accentColor: '#388e3c'
  },
  // ==========================================
  // 精緻人物系列 (Deluxe Characters) - 統一售價 1000 積分
  // ==========================================
  {
    id: 'seraph_paladin',
    name: '熾天使聖騎 (Seraph Paladin)',
    description: '【高階精緻造型】天界最高階熾天使戰士，身披聖光流金戰甲、懸浮光環與以太天界羽翼披風。',
    hairColor: '#fff8e1',
    skinColor: '#f4cab2',
    shirtColor: '#ffd54f',
    pantsColor: '#ffecb3',
    shoesColor: '#ffb300',
    eyeColor: '#00e5ff',
    accentColor: '#ffa000',
    isDeluxe: true,
    costPoints: 1000,
    badge: '精緻旗艦 👑',
    accessories: {
      hasCrown: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#fff9c4',
      shoulderColor: '#ffca28',
      glowColor: '#ffd700'
    }
  },
  {
    id: 'void_shadowblade',
    name: '虛空影武者 (Void Shadowblade)',
    description: '【高階精緻造型】穿梭於維度裂隙的末影幽影刺客，暗黑曜石編織披風與終界紫芒肩甲。',
    hairColor: '#0d0d12',
    skinColor: '#b39ddb',
    shirtColor: '#211a36',
    pantsColor: '#141124',
    shoesColor: '#0a0812',
    eyeColor: '#d500f9',
    accentColor: '#aa00ff',
    isDeluxe: true,
    costPoints: 1000,
    badge: '精緻旗艦 🗡️',
    accessories: {
      hasVisor: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#4a148c',
      shoulderColor: '#7b1fa2',
      visorColor: '#e040fb'
    }
  },
  {
    id: 'cyber_neon_hacker',
    name: '賽博霓虹駭客 (Cyber Neon Hacker)',
    description: '【高階精緻造型】掌握元宇宙底層代碼的科技遊俠，配備全息戰術發光護目鏡與霓虹能量披風。',
    hairColor: '#00e5ff',
    skinColor: '#cfd8dc',
    shirtColor: '#1a2332',
    pantsColor: '#0f172a',
    shoesColor: '#00e5ff',
    eyeColor: '#00ffcc',
    accentColor: '#00e5ff',
    isDeluxe: true,
    costPoints: 1000,
    badge: '精緻旗艦 ⚡',
    accessories: {
      hasVisor: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#00b0ff',
      shoulderColor: '#00e5ff',
      visorColor: '#00e5ff',
      glowColor: '#00e5ff'
    }
  },
  {
    id: 'draconic_overlord',
    name: '烈焰龍皇領主 (Draconic Overlord)',
    description: '【高階精緻造型】地底熔岩霸主，生有黑曜石威嚴龍角、滾燙熔岩胸甲與烈焰披風。',
    hairColor: '#212121',
    skinColor: '#ff8a80',
    shirtColor: '#b71c1c',
    pantsColor: '#260404',
    shoesColor: '#1a0000',
    eyeColor: '#ffeb3b',
    accentColor: '#ff5722',
    isDeluxe: true,
    costPoints: 1000,
    badge: '精緻旗艦 🔥',
    accessories: {
      hasHorns: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#d50000',
      shoulderColor: '#ff3d00',
      glowColor: '#ff6d00'
    }
  },
  {
    id: 'frost_valkyrie',
    name: '冰霜極光女武神 (Frost Valkyrie)',
    description: '【高階精緻造型】永凍雪原的極光女騎士，銀藍長髮、結晶頭冠、冰雪戰裙與極光羽袍。',
    gender: 'female',
    hairStyle: 'long',
    bodyStyle: 'dress',
    hairColor: '#dbeafe',
    skinColor: '#fce7f3',
    shirtColor: '#38bdf8',
    pantsColor: '#f0f9ff',
    shoesColor: '#0284c7',
    eyeColor: '#0284c7',
    accentColor: '#e0f2fe',
    isDeluxe: true,
    costPoints: 1000,
    badge: '精緻旗艦 ❄️',
    accessories: {
      hasCrown: true,
      hasShoulderPads: true,
      hasCape: true,
      skirtColor: '#0284c7',
      capeColor: '#bae6fd',
      shoulderColor: '#7dd3fc',
      glowColor: '#e0f2fe'
    }
  },
  {
    id: 'chrono_genesis_mech',
    name: '時空創世機神 (Chrono Genesis Mech)',
    description: '【高階精緻造型】穿梭宇宙的精密泰坦外骨骼機甲，擁有胸前量子核心反應爐、機械肩裝甲與光能矩陣。',
    hairColor: '#37474f',
    skinColor: '#b0bec5',
    shirtColor: '#455a64',
    pantsColor: '#263238',
    shoesColor: '#102027',
    eyeColor: '#76ff03',
    accentColor: '#64ffda',
    isDeluxe: true,
    costPoints: 1000,
    badge: '精緻旗艦 ⚙️',
    accessories: {
      hasVisor: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#37474f',
      shoulderColor: '#78909c',
      visorColor: '#76ff03',
      glowColor: '#64ffda'
    }
  },
  {
    id: 'realistic_heroine',
    name: '寫實女冒險家 · 芙蕾雅 (Realistic Lady)',
    description: '【市集 10000 點旗艦寫實外觀】高精細 64×64 平滑寫實五官與光影肌膚、絲滑長髮及立體剪裁紅色冒險外套與胸型立體輪廓。',
    gender: 'female',
    hairStyle: 'long',
    bodyStyle: 'tunic',
    hairColor: '#4a2511',
    skinColor: '#f6d2be',
    shirtColor: '#881337',
    pantsColor: '#1e293b',
    shoesColor: '#271a14',
    eyeColor: '#3b82f6',
    accentColor: '#fbbf24',
    isDeluxe: true,
    costPoints: 10000,
    badge: '超真實 10000 點 ✨',
    accessories: {
      hasRealisticBust: true,
      isRealisticStyle: true,
      hasHairRibbon: true,
      ribbonColor: '#fbbf24'
    }
  },
  // ==========================================
  // 節日限定人物造型 (Seasonal Holiday Limited Skins)
  // ==========================================
  {
    id: 'thanksgiving_harvest_chef',
    name: '感恩豐收金秋主廚 (Harvest Chef)',
    description: '【感恩節限定】金秋豐收慶典主廚造型，佩戴金色麥穗徽章圍裙、溫暖楓紅圍巾與金色廚師光環。',
    hairColor: '#5c3317',
    skinColor: '#e8b691',
    shirtColor: '#b45309',
    pantsColor: '#451a03',
    shoesColor: '#271306',
    eyeColor: '#2d6a4f',
    accentColor: '#fbbf24',
    isDeluxe: true,
    isSeasonal: true,
    festivalId: 'thanksgiving',
    costPoints: 1000,
    badge: '感恩限定 🦃',
    accessories: {
      hasCrown: true,
      hasCape: true,
      capeColor: '#92400e',
      glowColor: '#fbbf24'
    }
  },
  {
    id: 'christmas_santa_claus',
    name: '聖誕老人禮物使者 (Santa Envoy)',
    description: '【聖誕節限定】經典紅白毛邊聖誕禮服、雪白大鬍子、金色禮物腰帶與雪夜禮袋披風！',
    hairColor: '#dc2626',
    skinColor: '#fad7c0',
    shirtColor: '#dc2626',
    pantsColor: '#b91c1c',
    shoesColor: '#1c1917',
    eyeColor: '#1d4ed8',
    accentColor: '#f8fafc',
    isDeluxe: true,
    isSeasonal: true,
    festivalId: 'christmas',
    costPoints: 1000,
    badge: '聖誕限定 🎅',
    accessories: {
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#991b1b',
      shoulderColor: '#f8fafc',
      glowColor: '#fde047'
    }
  },
  {
    id: 'lunar_dragon_emperor',
    name: '新春金龍賀歲袍 (Dragon Emperor)',
    description: '【春節／跨年限定】大紅錦繡金龍長袍、黃金皇冠頭飾與祥雲金龍護肩，霸氣迎新年！',
    hairColor: '#1f1f1f',
    skinColor: '#f3caa6',
    shirtColor: '#b91c1c',
    pantsColor: '#7f1d1d',
    shoesColor: '#fbbf24',
    eyeColor: '#1c1917',
    accentColor: '#fbbf24',
    isDeluxe: true,
    isSeasonal: true,
    festivalId: 'lunar_new_year',
    costPoints: 1000,
    badge: '春節限定 🧧',
    accessories: {
      hasCrown: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#991b1b',
      shoulderColor: '#fbbf24',
      glowColor: '#fde047'
    }
  },
  {
    id: 'halloween_pumpkin_knight',
    name: '萬聖南瓜幽靈騎士 (Pumpkin Knight)',
    description: '【萬聖節限定】發光雕刻南瓜頭盔搭配暗夜紫黑騎士鎧甲，照亮驚魂萬聖夜！',
    hairColor: '#ea580c',
    skinColor: '#f97316',
    shirtColor: '#2e1065',
    pantsColor: '#1e1b4b',
    shoesColor: '#09090b',
    eyeColor: '#fef08a',
    accentColor: '#f97316',
    isDeluxe: true,
    isSeasonal: true,
    festivalId: 'halloween',
    costPoints: 1000,
    badge: '萬聖限定 🎃',
    accessories: {
      hasHorns: true,
      hasShoulderPads: true,
      hasCape: true,
      capeColor: '#4c1d95',
      shoulderColor: '#ea580c',
      glowColor: '#fbbf24'
    }
  },
  {
    id: 'sakura_kimono_spirit',
    name: '春櫻和服少女 (Sakura Maiden)',
    description: '【春櫻祭／七夕限定】柔順櫻粉長髮、經典白領和服與紅白腰帶蝴蝶結，優雅端莊又靈動。',
    gender: 'female',
    hairStyle: 'long',
    bodyStyle: 'kimono',
    hairColor: '#f472b6',
    skinColor: '#fce7f3',
    shirtColor: '#fbcfe8',
    pantsColor: '#f8fafc',
    shoesColor: '#831843',
    eyeColor: '#db2777',
    accentColor: '#be185d',
    isDeluxe: true,
    isSeasonal: true,
    festivalId: 'spring_sakura',
    costPoints: 1000,
    badge: '春櫻限定 🌸',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#f43f5e',
      skirtColor: '#be185d',
      hasCape: true,
      capeColor: '#f9a8d4',
      glowColor: '#fce7f3'
    }
  },
  {
    id: 'moon_rabbit_guardian',
    name: '中秋玉兔仙子 (Moon Rabbit Fairy)',
    description: '【中秋節限定】雪白長髮與粉白立體兔耳頭飾，身穿端莊藍銀月光仙裙守護月圓之夜！',
    gender: 'female',
    hairStyle: 'long',
    bodyStyle: 'dress',
    hairColor: '#f8fafc',
    skinColor: '#fde4d4',
    shirtColor: '#1e3a8a',
    pantsColor: '#f8fafc',
    shoesColor: '#3b82f6',
    eyeColor: '#e11d48',
    accentColor: '#bae6fd',
    isDeluxe: true,
    isSeasonal: true,
    festivalId: 'mid_autumn',
    costPoints: 1000,
    badge: '中秋限定 🌕',
    accessories: {
      hasCrown: true,
      hasRabbitEars: true,
      hasHairRibbon: true,
      ribbonColor: '#f472b6',
      skirtColor: '#1e40af',
      hasCape: true,
      capeColor: '#1d4ed8',
      glowColor: '#e0f2fe'
    }
  },
  // ==========================================
  // 教育版課程專屬人物造型 (Education Curriculum Skins - 免費開放)
  // ==========================================
  {
    id: 'edu_chemistry',
    name: '化學實驗研究員 (Chemistry Lab)',
    description: '【自然科學／化學課】潔白實驗袍搭配天藍護目鏡與元素徽章，安全進行元素合成與實驗室探索。',
    gender: 'female',
    hairStyle: 'ponytail',
    bodyStyle: 'tunic',
    hairColor: '#5c3a21',
    skinColor: '#f4cbb5',
    shirtColor: '#f8fafc',
    pantsColor: '#1e3a5f',
    shoesColor: '#334155',
    eyeColor: '#0284c7',
    accentColor: '#0ea5e9',
    curriculumRelated: true,
    courseSubject: '自然化學',
    badge: '化學課程 🧪',
    accessories: {
      hasVisor: true,
      visorColor: '#38bdf8',
      hasHairRibbon: true,
      ribbonColor: '#0ea5e9'
    }
  },
  {
    id: 'edu_coding',
    name: '程式邏輯工程師 (Coding Maker)',
    description: '【資訊科技／程式課】深藍科技創客帽T、全息程式視鏡與發光電路線條，專為方塊程式與紅石邏輯設計。',
    gender: 'male',
    hairColor: '#1e293b',
    skinColor: '#e2b89b',
    shirtColor: '#0f172a',
    pantsColor: '#1e293b',
    shoesColor: '#0284c7',
    eyeColor: '#22d3ee',
    accentColor: '#22d3ee',
    curriculumRelated: true,
    courseSubject: '程式設計',
    badge: '程式課程 💻',
    accessories: {
      hasVisor: true,
      visorColor: '#22d3ee'
    }
  },
  {
    id: 'edu_math',
    name: '幾何數學建築師 (Geometry Architect)',
    description: '【數學／立體幾何課】端莊琥珀學院西裝、深藍百褶長裙與幾何比例胸針，精準丈量三維體素建築。',
    gender: 'female',
    hairStyle: 'long',
    bodyStyle: 'skirt',
    hairColor: '#2d2a3e',
    skinColor: '#f6d4c2',
    shirtColor: '#b45309',
    pantsColor: '#1e293b',
    shoesColor: '#451a03',
    eyeColor: '#4f46e5',
    accentColor: '#fbbf24',
    curriculumRelated: true,
    courseSubject: '數學幾何',
    badge: '幾何數學 📐',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#f59e0b',
      skirtColor: '#1e293b'
    }
  },
  {
    id: 'edu_biology',
    name: '生態植物觀察員 (Ecology Ranger)',
    description: '【生物／環境教育課】森林系田野觀察背心與大地工裝褲，記錄生態群系、作物成長與動物棲息地。',
    gender: 'male',
    hairColor: '#4a3222',
    skinColor: '#d9a788',
    shirtColor: '#2e6f40',
    pantsColor: '#5c4d3c',
    shoesColor: '#3b2f24',
    eyeColor: '#15803d',
    accentColor: '#4ade80',
    curriculumRelated: true,
    courseSubject: '生態生物',
    badge: '生態生物 🌿'
  },
  {
    id: 'edu_astronomy',
    name: '天文地科觀測員 (Astronomy Scholar)',
    description: '【地球科學／天文課】深邃星空藍觀測大衣、星象金紋領結與優雅長裙，記錄日夜交替與天體運行。',
    gender: 'female',
    hairStyle: 'twintails',
    bodyStyle: 'dress',
    hairColor: '#6d3b2c',
    skinColor: '#f5d2c0',
    shirtColor: '#1e3a8a',
    pantsColor: '#172554',
    shoesColor: '#1e293b',
    eyeColor: '#2563eb',
    accentColor: '#fde047',
    curriculumRelated: true,
    courseSubject: '地科天文',
    badge: '地科天文 🔭',
    accessories: {
      hasHairRibbon: true,
      ribbonColor: '#fbbf24',
      skirtColor: '#172554'
    }
  },
  {
    id: 'edu_history',
    name: '人文史地導覽員 (History Curator)',
    description: '【歷史／社會人文課】經典暖褐學院風呢外套配米白背心與領帶，走訪聚落遺跡與文明歷史課程。',
    gender: 'male',
    hairColor: '#3b281c',
    skinColor: '#e6be9e',
    shirtColor: '#6d4c3d',
    pantsColor: '#292524',
    shoesColor: '#1c1917',
    eyeColor: '#4a3525',
    accentColor: '#f5efe6',
    curriculumRelated: true,
    courseSubject: '人文史地',
    badge: '人文史地 🏛️'
  }
];

export const DEFAULT_EDUCATION_SKIN_ID = 'edu_chemistry';
export const CUSTOM_SKIN_ID = 'custom_hero';
const CUSTOM_SKIN_STORAGE_KEY = 'minecraft_custom_skin_v1';

export interface CustomCharacterConfig {
  name: string;
  gender: 'male' | 'female';
  hairStyle: 'short' | 'spiky' | 'bob' | 'long' | 'ponytail' | 'twintails' | 'samurai_bun';
  bodyStyle:
    | 'standard'
    | 'tunic'
    | 'hoodie'
    | 'armor'
    | 'skirt'
    | 'dress'
    | 'kimono'
    | 'kimono_female'
    | 'kimono_male';
  outerwearStyle: 'none' | 'jacket' | 'trench' | 'haori' | 'cardigan';
  outerwearColor: string;
  headwearStyle:
    | 'none'
    | 'cap'
    | 'beanie'
    | 'wizard_hat'
    | 'kitsune_mask'
    | 'kasa'
    | 'flower_crown'
    | 'headphones'
    | 'cat_ears';
  headwearColor: string;
  eyeStyle: 'auto' | 'classic' | 'anime' | 'cool';
  facialHair: 'none' | 'goatee' | 'full_beard';
  skinColor: string;
  hairColor: string;
  eyeColor: string;
  shirtColor: string;
  pantsColor: string;
  shoesColor: string;
  accentColor: string;
  skirtColor: string;
  hasCape: boolean;
  capeColor: string;
  hasCrown: boolean;
  hasHorns: boolean;
  hasVisor: boolean;
  visorColor: string;
  hasShoulderPads: boolean;
  shoulderColor: string;
  hasHairRibbon: boolean;
  ribbonColor: string;
  hasRabbitEars: boolean;
  hasScarf: boolean;
  scarfColor: string;
  hasGlasses: boolean;
  hasBackpack: boolean;
  backpackColor: string;
  hasRealisticBust: boolean;
  glowColor: string;
}

export const DEFAULT_CUSTOM_CHARACTER_CONFIG: CustomCharacterConfig = {
  name: '自訂冒險家 (Custom Hero)',
  gender: 'male',
  hairStyle: 'short',
  bodyStyle: 'standard',
  outerwearStyle: 'none',
  outerwearColor: '#1e293b',
  headwearStyle: 'none',
  headwearColor: '#dc2626',
  eyeStyle: 'auto',
  facialHair: 'none',
  skinColor: '#e6b89c',
  hairColor: '#3b281c',
  eyeColor: '#2563eb',
  shirtColor: '#2d7a36',
  pantsColor: '#1e3a8a',
  shoesColor: '#3f3f46',
  accentColor: '#f59e0b',
  skirtColor: '#1e293b',
  hasCape: true,
  capeColor: '#3c8527',
  hasCrown: false,
  hasHorns: false,
  hasVisor: false,
  visorColor: '#38bdf8',
  hasShoulderPads: false,
  shoulderColor: '#f59e0b',
  hasHairRibbon: false,
  ribbonColor: '#f43f5e',
  hasRabbitEars: false,
  hasScarf: false,
  scarfColor: '#e11d48',
  hasGlasses: false,
  hasBackpack: false,
  backpackColor: '#854d0e',
  hasRealisticBust: false,
  glowColor: '#fbbf24'
};

export function customConfigToSkin(cfg: CustomCharacterConfig): CharacterSkin {
  return {
    id: CUSTOM_SKIN_ID,
    name: cfg.name?.trim() || '自訂冒險家 (Custom Hero)',
    description: '依 Minecraft 更衣室風格自由打造的專屬 3D 方塊角色外觀。',
    gender: cfg.gender,
    hairStyle: cfg.hairStyle,
    bodyStyle: cfg.bodyStyle,
    outerwearStyle: cfg.outerwearStyle,
    outerwearColor: cfg.outerwearColor,
    headwearStyle: cfg.headwearStyle,
    headwearColor: cfg.headwearColor,
    eyeStyle: cfg.eyeStyle,
    facialHair: cfg.facialHair,
    hairColor: cfg.hairColor,
    skinColor: cfg.skinColor,
    shirtColor: cfg.shirtColor,
    pantsColor: cfg.pantsColor,
    shoesColor: cfg.shoesColor,
    eyeColor: cfg.eyeColor,
    accentColor: cfg.accentColor,
    badge: '自訂造型 ✏️',
    accessories: {
      hasCape: cfg.hasCape,
      capeColor: cfg.capeColor,
      hasCrown: cfg.hasCrown,
      hasHorns: cfg.hasHorns,
      hasVisor: cfg.hasVisor,
      visorColor: cfg.visorColor,
      hasShoulderPads: cfg.hasShoulderPads,
      shoulderColor: cfg.shoulderColor,
      hasHairRibbon: cfg.hasHairRibbon,
      ribbonColor: cfg.ribbonColor,
      hasRabbitEars: cfg.hasRabbitEars,
      hasScarf: cfg.hasScarf,
      scarfColor: cfg.scarfColor,
      hasGlasses: cfg.hasGlasses,
      hasBackpack: cfg.hasBackpack,
      backpackColor: cfg.backpackColor,
      hasRealisticBust: cfg.hasRealisticBust,
      skirtColor: cfg.skirtColor,
      glowColor: cfg.hasCrown ? cfg.glowColor : undefined
    }
  };
}

export function getCustomSkinConfig(): CustomCharacterConfig {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_CUSTOM_CHARACTER_CONFIG };
  }
  try {
    const raw = localStorage.getItem(CUSTOM_SKIN_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CUSTOM_CHARACTER_CONFIG };
    const parsed = JSON.parse(raw) as Partial<CustomCharacterConfig>;
    return { ...DEFAULT_CUSTOM_CHARACTER_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CUSTOM_CHARACTER_CONFIG };
  }
}

export function saveCustomSkinConfig(config: CustomCharacterConfig): CharacterSkin {
  const normalized: CustomCharacterConfig = {
    ...DEFAULT_CUSTOM_CHARACTER_CONFIG,
    ...config
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_SKIN_STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new Event('custom_skin_updated'));
      window.dispatchEvent(new Event('skins_updated'));
    } catch {
      // Ignore storage quota errors
    }
  }
  return customConfigToSkin(normalized);
}

export function skinToCustomConfig(skin: CharacterSkin): CustomCharacterConfig {
  return {
    name: DEFAULT_CUSTOM_CHARACTER_CONFIG.name,
    gender: skin.gender === 'female' ? 'female' : 'male',
    hairStyle:
      skin.hairStyle && skin.hairStyle !== 'hood'
        ? skin.hairStyle
        : skin.gender === 'female'
        ? 'long'
        : 'short',
    bodyStyle: skin.bodyStyle || (skin.gender === 'female' ? 'tunic' : 'standard'),
    outerwearStyle: skin.outerwearStyle || 'none',
    outerwearColor: skin.outerwearColor || '#1e293b',
    headwearStyle: skin.headwearStyle || 'none',
    headwearColor: skin.headwearColor || skin.accentColor || '#dc2626',
    eyeStyle: skin.eyeStyle || 'auto',
    facialHair: skin.facialHair || 'none',
    skinColor: skin.skinColor,
    hairColor: skin.hairColor,
    eyeColor: skin.eyeColor,
    shirtColor: skin.shirtColor,
    pantsColor: skin.pantsColor,
    shoesColor: skin.shoesColor,
    accentColor: skin.accentColor || '#f59e0b',
    skirtColor: skin.accessories?.skirtColor || skin.pantsColor,
    hasCape: Boolean(skin.accessories?.hasCape),
    capeColor: skin.accessories?.capeColor || skin.accentColor || '#3c8527',
    hasCrown: Boolean(skin.accessories?.hasCrown),
    hasHorns: Boolean(skin.accessories?.hasHorns),
    hasVisor: Boolean(skin.accessories?.hasVisor),
    visorColor: skin.accessories?.visorColor || '#38bdf8',
    hasShoulderPads: Boolean(skin.accessories?.hasShoulderPads),
    shoulderColor: skin.accessories?.shoulderColor || skin.accentColor || '#f59e0b',
    hasHairRibbon: Boolean(skin.accessories?.hasHairRibbon),
    ribbonColor: skin.accessories?.ribbonColor || '#f43f5e',
    hasRabbitEars: Boolean(skin.accessories?.hasRabbitEars),
    hasScarf: Boolean(skin.accessories?.hasScarf),
    scarfColor: skin.accessories?.scarfColor || skin.accentColor || '#e11d48',
    hasGlasses: Boolean(skin.accessories?.hasGlasses),
    hasBackpack: Boolean(skin.accessories?.hasBackpack),
    backpackColor: skin.accessories?.backpackColor || '#854d0e',
    hasRealisticBust: Boolean(skin.accessories?.hasRealisticBust),
    glowColor: skin.accessories?.glowColor || '#fbbf24'
  };
}

export function isEducationCourseSkin(id?: string): boolean {
  if (!id) return false;
  return Boolean(CHARACTER_SKINS.find((s) => s.id === id)?.curriculumRelated);
}

export function getAvailableSkins(educationMode: boolean): CharacterSkin[] {
  if (educationMode) {
    return CHARACTER_SKINS.filter((s) => Boolean(s.curriculumRelated));
  }
  return CHARACTER_SKINS;
}

export function getSkinById(id: string): CharacterSkin {
  if (id === CUSTOM_SKIN_ID) {
    return customConfigToSkin(getCustomSkinConfig());
  }
  return CHARACTER_SKINS.find((s) => s.id === id) || CHARACTER_SKINS[0];
}

// ==========================================
// Pixel-Art Skin Texture Utilities
// ==========================================

function hashPx(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 91.3 + y * 247.1 + seed * 37.9) * 43758.5453;
  return n - Math.floor(n);
}

function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function createPixelCanvas(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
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
  return tex;
}

function fillShadedNoise(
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
      const n = (hashPx(x, y, seed) - 0.5) * 2 * variance;
      ctx.fillStyle = adjustHex(baseHex, Math.round(n));
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function createSmoothCanvas(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  draw(ctx);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function createSmoothMat(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  opts?: { transparent?: boolean; alphaTest?: number; roughness?: number; metalness?: number }
): THREE.Material {
  const map = createSmoothCanvas(w, h, draw);
  return new THREE.MeshStandardMaterial({
    map,
    roughness: opts?.roughness ?? 0.62,
    metalness: opts?.metalness ?? 0.04,
    transparent: Boolean(opts?.transparent),
    alphaTest: opts?.alphaTest ?? 0
  });
}

function createPixelMat(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  opts?: { transparent?: boolean; alphaTest?: number; emissive?: boolean }
): THREE.Material {
  const map = createPixelCanvas(w, h, draw);
  if (opts?.emissive) {
    return new THREE.MeshBasicMaterial({ map });
  }
  return new THREE.MeshLambertMaterial({
    map,
    transparent: Boolean(opts?.transparent),
    alphaTest: opts?.alphaTest ?? 0
  });
}

function buildRealisticFemaleHeadMaterials(skin: CharacterSkin): THREE.Material[] {
  const drawSilkyHair = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, adjustHex(skin.hairColor, 18));
    grad.addColorStop(0.5, skin.hairColor);
    grad.addColorStop(1, adjustHex(skin.hairColor, -22));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let x = 2; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 2 ? 'rgba(255, 232, 204, 0.14)' : 'rgba(20, 10, 5, 0.14)';
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.fillStyle = 'rgba(255, 240, 215, 0.16)';
    ctx.fillRect(0, Math.round(h * 0.25), w, Math.round(h * 0.12));
  };

  const topMat = createSmoothMat(64, 64, (ctx) => drawSilkyHair(ctx, 64, 64), { roughness: 0.48 });
  const backMat = createSmoothMat(64, 64, (ctx) => drawSilkyHair(ctx, 64, 64), { roughness: 0.48 });
  const bottomMat = createSmoothMat(64, 64, (ctx) => {
    ctx.fillStyle = adjustHex(skin.skinColor, -14);
    ctx.fillRect(0, 0, 64, 64);
    drawSilkyHair(ctx, 64, 24);
  });

  const makeSideMat = (isLeftSide: boolean) =>
    createSmoothMat(64, 64, (ctx) => {
      const skinGrad = ctx.createLinearGradient(0, 0, 64, 64);
      skinGrad.addColorStop(0, adjustHex(skin.skinColor, 8));
      skinGrad.addColorStop(1, adjustHex(skin.skinColor, -14));
      ctx.fillStyle = skinGrad;
      ctx.fillRect(0, 0, 64, 64);

      // Crown hair
      ctx.fillStyle = skin.hairColor;
      ctx.fillRect(0, 0, 64, 18);

      // Rear flowing hair curtain
      const hairX = isLeftSide ? 28 : 0;
      ctx.save();
      ctx.beginPath();
      ctx.rect(hairX, 16, 36, 48);
      ctx.clip();
      drawSilkyHair(ctx, 64, 64);
      ctx.restore();

      // Side framing lock
      const lockX = isLeftSide ? 20 : 36;
      ctx.fillStyle = adjustHex(skin.hairColor, -8);
      ctx.fillRect(lockX, 16, 8, 46);

      // Subtle shaded ear
      const earX = isLeftSide ? 24 : 33;
      ctx.fillStyle = adjustHex(skin.skinColor, -20);
      ctx.beginPath();
      ctx.ellipse(earX + 3, 36, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    });

  const frontMat = createSmoothMat(64, 64, (ctx) => {
    // Soft realistic skin gradient + subtle temple/jaw shading
    const bgGrad = ctx.createRadialGradient(32, 30, 8, 32, 34, 42);
    bgGrad.addColorStop(0, adjustHex(skin.skinColor, 10));
    bgGrad.addColorStop(0.65, skin.skinColor);
    bgGrad.addColorStop(1, adjustHex(skin.skinColor, -18));
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 64, 64);

    // Warm rose cheek blush
    for (const cx of [15, 49]) {
      const blush = ctx.createRadialGradient(cx, 41, 1, cx, 41, 8);
      blush.addColorStop(0, 'rgba(244, 114, 146, 0.36)');
      blush.addColorStop(1, 'rgba(244, 114, 146, 0)');
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(cx, 41, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered realistic bangs + side framing hair
    drawSilkyHair(ctx, 64, 16);
    ctx.fillStyle = adjustHex(skin.hairColor, 8);
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(18, 22, 32, 13);
    ctx.quadraticCurveTo(46, 22, 64, 14);
    ctx.lineTo(64, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = adjustHex(skin.hairColor, -8);
    ctx.fillRect(0, 14, 7, 50);
    ctx.fillRect(57, 14, 7, 50);

    // Delicate arched eyebrows
    ctx.strokeStyle = adjustHex(skin.hairColor, -24);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, 25);
    ctx.quadraticCurveTo(18, 22.5, 25, 25);
    ctx.moveTo(39, 25);
    ctx.quadraticCurveTo(46, 22.5, 52, 25);
    ctx.stroke();

    // Realistic eyes (sclera, shaded iris, dark pupil, upper/lower lash, catchlight)
    const drawEye = (cx: number) => {
      // Soft eyelid crease
      ctx.strokeStyle = adjustHex(skin.skinColor, -28);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, 32.5, 6.2, 4.4, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Sclera
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx, 34, 5.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris gradient
      const irisGrad = ctx.createRadialGradient(cx, 34, 0.5, cx, 34, 3.4);
      irisGrad.addColorStop(0, adjustHex(skin.eyeColor, 30));
      irisGrad.addColorStop(0.65, skin.eyeColor);
      irisGrad.addColorStop(1, adjustHex(skin.eyeColor, -42));
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(cx, 34, 3.3, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, 34, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Upper lash wing
      ctx.strokeStyle = '#1e1014';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, 33.8, 6.2, 3.8, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();

      // Crisp specular catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 1.3, 32.8, 1.1, 0, Math.PI * 2);
      ctx.fill();
    };
    drawEye(19);
    drawEye(45);

    // Subtle nose bridge highlight & soft tip shadow
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fillRect(31, 33, 2, 7);
    ctx.fillStyle = adjustHex(skin.skinColor, -22);
    ctx.beginPath();
    ctx.ellipse(32, 42, 3.2, 1.4, 0, 0, Math.PI);
    ctx.fill();

    // Soft shaded natural rose lips
    ctx.fillStyle = '#c95e78';
    ctx.beginPath();
    ctx.moveTo(25, 49);
    ctx.quadraticCurveTo(29, 47, 32, 48);
    ctx.quadraticCurveTo(35, 47, 39, 49);
    ctx.quadraticCurveTo(32, 53.5, 25, 49);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 235, 240, 0.45)';
    ctx.beginPath();
    ctx.ellipse(32, 50.2, 3, 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }, { roughness: 0.55 });

  return [makeSideMat(true), makeSideMat(false), topMat, bottomMat, frontMat, backMat];
}

function buildFemaleHeadMaterials(skin: CharacterSkin): THREE.Material[] {
  if (skin.accessories?.isRealisticStyle) {
    return buildRealisticFemaleHeadMaterials(skin);
  }
  const isFloral = skin.id === 'floral_maiden';
  const isFrost = skin.id === 'frost_valkyrie';
  const isSakura = skin.id === 'sakura_kimono_spirit';
  const isMoon = skin.id === 'moon_rabbit_guardian';

  const drawHairCap = (ctx: CanvasRenderingContext2D, seed: number) => {
    fillShadedNoise(ctx, 0, 0, 16, 16, skin.hairColor, 12, seed);
    // Subtle soft hair strand highlights
    ctx.fillStyle = adjustHex(skin.hairColor, 18);
    ctx.fillRect(3, 2, 2, 12);
    ctx.fillRect(10, 1, 2, 13);
    ctx.fillStyle = adjustHex(skin.hairColor, -14);
    ctx.fillRect(0, 13, 16, 3);
  };

  const topMat = createPixelMat(16, 16, (ctx) => drawHairCap(ctx, 201));
  const backMat = createPixelMat(16, 16, (ctx) => {
    drawHairCap(ctx, 202);
    if (skin.hairStyle === 'ponytail') {
      // Hair tie & upper ponytail knot
      ctx.fillStyle = skin.accessories?.ribbonColor || '#7cb342';
      ctx.fillRect(6, 9, 4, 2);
    }
  });
  const bottomMat = createPixelMat(16, 16, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 16, 16, adjustHex(skin.skinColor, -10), 6, 203);
    fillShadedNoise(ctx, 0, 0, 16, 6, skin.hairColor, 10, 204);
  });

  const makeSideMat = (isLeftSide: boolean) =>
    createPixelMat(16, 16, (ctx) => {
      fillShadedNoise(ctx, 0, 0, 16, 16, skin.skinColor, 7, isLeftSide ? 205 : 206);
      // Hair top crown
      fillShadedNoise(ctx, 0, 0, 16, 5, skin.hairColor, 12, isLeftSide ? 207 : 208);
      // Long flowing back/side hair curtain covering rear half & tapering forward
      const hairX = isLeftSide ? 7 : 0;
      fillShadedNoise(ctx, hairX, 5, 9, 11, skin.hairColor, 12, isLeftSide ? 209 : 210);
      // Side face-framing lock
      const lockX = isLeftSide ? 5 : 9;
      fillShadedNoise(ctx, lockX, 4, 2, 11, adjustHex(skin.hairColor, -6), 10, 211);
      // Soft floral/crown headband accent
      if (isFloral) {
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(3, 3, 2, 2);
        ctx.fillStyle = '#c4b5fd';
        ctx.fillRect(8, 3, 2, 2);
      } else if (isFrost) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(0, 3, 16, 1);
      }
      // Delicate ear
      const earX = isLeftSide ? 6 : 8;
      ctx.fillStyle = adjustHex(skin.skinColor, -14);
      ctx.fillRect(earX, 8, 2, 3);
    });

  // 16x16 Front Face: expressive feminine eyes with lashes & sparkle, soft bangs, gentle blush & rose smile
  const frontMat = createPixelMat(16, 16, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 16, 16, skin.skinColor, 6, 212);

    // Curved feminine bangs across forehead
    fillShadedNoise(ctx, 0, 0, 16, 4, skin.hairColor, 12, 213);
    ctx.fillStyle = adjustHex(skin.hairColor, 8);
    ctx.fillRect(1, 4, 4, 1);
    ctx.fillRect(6, 4, 4, 1);
    ctx.fillRect(11, 4, 4, 1);
    ctx.fillRect(2, 5, 2, 1);
    ctx.fillRect(12, 5, 2, 1);

    // Long side-hair framing locks down both cheeks
    fillShadedNoise(ctx, 0, 4, 2, 12, adjustHex(skin.hairColor, -6), 10, 214);
    fillShadedNoise(ctx, 14, 4, 2, 12, adjustHex(skin.hairColor, -6), 10, 215);

    // Headband / Crown accents
    if (isFloral) {
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(3, 1, 2, 2);
      ctx.fillRect(11, 1, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 1, 2, 2);
    } else if (isFrost) {
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(2, 2, 12, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7, 1, 2, 2);
    } else if (isSakura) {
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(11, 2, 2, 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(12, 2, 1, 1);
    } else if (isMoon) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(7, 1, 2, 2);
    }

    // Soft eyebrows
    ctx.fillStyle = adjustHex(skin.hairColor, -22);
    if (skin.eyeStyle === 'cool') {
      ctx.fillRect(3, 6, 3, 1);
      ctx.fillRect(10, 6, 3, 1);
      ctx.fillRect(5, 7, 1, 1);
      ctx.fillRect(10, 7, 1, 1);
    } else {
      ctx.fillRect(3, 6, 3, 1);
      ctx.fillRect(10, 6, 3, 1);
    }

    if (skin.eyeStyle === 'classic') {
      // Classic Minecraft blocky eyes (sharp 16x16 grid adaptation)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, 8, 2, 2);
      ctx.fillRect(12, 8, 2, 2);
      ctx.fillStyle = skin.eyeColor;
      ctx.fillRect(4, 8, 2, 2);
      ctx.fillRect(10, 8, 2, 2);
    } else if (skin.eyeStyle === 'cool') {
      // Sleek half-lidded sharp anime eyes
      ctx.fillStyle = '#1f161a';
      ctx.fillRect(2, 8, 4, 1);
      ctx.fillRect(10, 8, 4, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 9, 1, 1);
      ctx.fillRect(12, 9, 1, 1);
      ctx.fillStyle = skin.eyeColor;
      ctx.fillRect(4, 9, 2, 1);
      ctx.fillRect(10, 9, 2, 1);
    } else {
      // Expressive feminine eyes (rows 7..9) with upper eyelash line + outer lash wing
      ctx.fillStyle = '#26181c';
      ctx.fillRect(2, 7, 4, 1);
      ctx.fillRect(10, 7, 4, 1);

      // Sclera & rich iris
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(3, 8, 1, 2);
      ctx.fillRect(12, 8, 1, 2);
      ctx.fillStyle = skin.eyeColor;
      ctx.fillRect(4, 8, 2, 2);
      ctx.fillRect(10, 8, 2, 2);

      // Deep pupil & bright anime/Minecraft catchlight sparkle
      ctx.fillStyle = adjustHex(skin.eyeColor, -36);
      ctx.fillRect(4, 9, 2, 1);
      ctx.fillRect(10, 9, 2, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, 8, 1, 1);
      ctx.fillRect(10, 8, 1, 1);
    }

    // Soft rosy cheek blush (pinkish-rose, never yellow)
    ctx.fillStyle = '#f3a6b8';
    ctx.fillRect(2, 11, 2, 1);
    ctx.fillRect(12, 11, 2, 1);

    // Delicate nose shadow
    ctx.fillStyle = adjustHex(skin.skinColor, -18);
    ctx.fillRect(7, 10, 2, 1);

    // Gentle rose-pink smile
    ctx.fillStyle = '#d96b86';
    ctx.fillRect(6, 12, 4, 1);
    ctx.fillStyle = adjustHex(skin.skinColor, -12);
    ctx.fillRect(7, 13, 2, 1);
  });

  return [makeSideMat(true), makeSideMat(false), topMat, bottomMat, frontMat, backMat];
}

function buildHeadMaterials(skin: CharacterSkin): THREE.Material[] {
  if (skin.gender === 'female') {
    return buildFemaleHeadMaterials(skin);
  }

  const isZombie = skin.id === 'zombie_costume';
  const isCreeper = skin.id === 'creeper_camo';
  const isSteve = skin.id === 'steve';
  const isKnight = skin.id === 'diamond_knight';
  const isEnder = skin.id === 'ender_hoodie';
  const isCyber = skin.id === 'cyber_steve' || skin.id === 'cyber_neon_hacker';
  const isSanta = skin.id === 'christmas_santa_claus';
  const isPumpkin = skin.id === 'halloween_pumpkin_knight';

  const drawHair = (ctx: CanvasRenderingContext2D, seed: number) => {
    fillShadedNoise(ctx, 0, 0, 8, 8, skin.hairColor, 14, seed);
    if (isKnight) {
      // Diamond helmet visor frame
      ctx.fillStyle = adjustHex(skin.shirtColor, 12);
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillStyle = adjustHex(skin.shirtColor, 34);
      ctx.fillRect(1, 1, 6, 1);
    } else if (isSanta) {
      // White fluffy Santa hat trim on bottom of cap
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 6, 8, 2);
    } else if (isPumpkin) {
      // Pumpkin stem & carved ridges on top
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(2, 0, 1, 8);
      ctx.fillRect(5, 0, 1, 8);
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(3, 3, 2, 2);
    }
  };

  // Top (+Y) & Back (-Z)
  const topMat = createPixelMat(8, 8, (ctx) => drawHair(ctx, 1));
  const backMat = createPixelMat(8, 8, (ctx) => {
    drawHair(ctx, 2);
    if (!isKnight && !isEnder && !isPumpkin) {
      fillShadedNoise(ctx, 1, 7, 6, 1, skin.skinColor, 8, 3);
    }
  });
  const bottomMat = createPixelMat(8, 8, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 8, 8, adjustHex(skin.skinColor, -14), 8, 4);
  });

  // Left & Right side of head (+X, -X)
  const makeSideMat = (isLeftSide: boolean) =>
    createPixelMat(8, 8, (ctx) => {
      fillShadedNoise(ctx, 0, 0, 8, 8, skin.skinColor, 10, isLeftSide ? 5 : 6);
      fillShadedNoise(ctx, 0, 0, 8, 2, skin.hairColor, 14, isLeftSide ? 7 : 8);
      if (isSanta) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 2, 8, 1);
      }
      if (isEnder || isKnight) {
        fillShadedNoise(ctx, 0, 0, 8, 3, skin.hairColor, 14, 9);
      }
      const backCols = isLeftSide ? [5, 6, 7] : [0, 1, 2];
      backCols.forEach((bx) => {
        fillShadedNoise(ctx, bx, 2, 1, 5, skin.hairColor, 12, 10 + bx);
      });
      const burnX = isLeftSide ? 4 : 3;
      ctx.fillStyle = adjustHex(skin.hairColor, -10);
      ctx.fillRect(burnX, 2, 1, 2);
      const earX = isLeftSide ? 3 : 4;
      ctx.fillStyle = adjustHex(skin.skinColor, -16);
      ctx.fillRect(earX, 4, 1, 2);
    });

  // Front face (+Z) — authentic 8x8 Minecraft character face!
  const frontMat = createPixelMat(8, 8, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 8, 8, skin.skinColor, 9, 12);

    if (isPumpkin) {
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(0, 0, 1, 8);
      ctx.fillRect(7, 0, 1, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(1, 2, 2, 2);
      ctx.fillRect(5, 2, 2, 2);
      ctx.fillRect(3, 4, 2, 1);
      ctx.fillRect(1, 5, 6, 2);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(2, 5, 1, 1);
      ctx.fillRect(5, 5, 1, 1);
      return;
    }

    fillShadedNoise(ctx, 0, 0, 8, 2, skin.hairColor, 14, 13);
    if (isSanta) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 2, 8, 1);
    }
    ctx.fillStyle = adjustHex(skin.hairColor, -8);
    ctx.fillRect(0, 2, 1, 1);
    ctx.fillRect(7, 2, 1, 1);
    if (isKnight) {
      ctx.fillStyle = skin.shirtColor;
      ctx.fillRect(0, 0, 8, 2);
      ctx.fillRect(3, 1, 2, 2);
      ctx.fillRect(0, 2, 1, 5);
      ctx.fillRect(7, 2, 1, 5);
    } else if (isEnder) {
      ctx.fillStyle = skin.hairColor;
      ctx.fillRect(0, 0, 8, 2);
      ctx.fillRect(0, 2, 1, 6);
      ctx.fillRect(7, 2, 1, 6);
    } else if (skin.id === 'seraphim_avatar') {
      // Golden archangel circlet & glowing third-eye jewel on forehead
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 1, 8, 1);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(3, 1, 2, 1);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(3, 2, 2, 1);
    }

    if (isCreeper) {
      fillShadedNoise(ctx, 0, 0, 8, 8, '#43a047', 22, 19);
      ctx.fillStyle = '#111111';
      ctx.fillRect(1, 2, 2, 2);
      ctx.fillRect(5, 2, 2, 2);
      ctx.fillRect(3, 4, 2, 2);
      ctx.fillRect(2, 5, 1, 2);
      ctx.fillRect(5, 5, 1, 2);
      return;
    }

    if (isZombie) {
      ctx.fillStyle = '#12210d';
      ctx.fillRect(1, 4, 2, 1);
      ctx.fillRect(5, 4, 2, 1);
      ctx.fillStyle = '#3a662b';
      ctx.fillRect(3, 5, 2, 1);
      ctx.fillStyle = '#2d4d20';
      ctx.fillRect(2, 6, 4, 1);
      return;
    }

    if (skin.eyeStyle === 'cool') {
      ctx.fillStyle = adjustHex(skin.hairColor, -18);
      ctx.fillRect(1, 3, 2, 1);
      ctx.fillRect(5, 3, 2, 1);
    }

    ctx.fillStyle = isEnder ? adjustHex(skin.eyeColor, 40) : '#ffffff';
    ctx.fillRect(1, 4, 1, 1);
    ctx.fillStyle = skin.eyeColor;
    ctx.fillRect(2, 4, 1, 1);

    ctx.fillStyle = skin.eyeColor;
    ctx.fillRect(5, 4, 1, 1);
    ctx.fillStyle = isEnder ? adjustHex(skin.eyeColor, 40) : '#ffffff';
    ctx.fillRect(6, 4, 1, 1);

    if (skin.eyeStyle === 'anime') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(1, 3, 1, 1);
      ctx.fillRect(6, 3, 1, 1);
    }

    ctx.fillStyle = adjustHex(skin.skinColor, -24);
    ctx.fillRect(3, 5, 2, 1);

    if (skin.facialHair === 'goatee') {
      ctx.fillStyle = adjustHex(skin.hairColor, -10);
      ctx.fillRect(2, 6, 4, 1);
      ctx.fillRect(3, 7, 2, 1);
    } else if (skin.facialHair === 'full_beard') {
      ctx.fillStyle = adjustHex(skin.hairColor, -10);
      ctx.fillRect(1, 6, 6, 2);
      ctx.fillStyle = adjustHex(skin.skinColor, -16);
      ctx.fillRect(3, 6, 2, 1);
    } else if (isSteve) {
      ctx.fillStyle = '#5a3622';
      ctx.fillRect(2, 6, 4, 1);
      ctx.fillRect(2, 7, 1, 1);
      ctx.fillRect(5, 7, 1, 1);
      ctx.fillStyle = '#8d5841';
      ctx.fillRect(3, 7, 2, 1);
    } else if (isCyber) {
      ctx.fillStyle = skin.accentColor || '#00e5ff';
      ctx.fillRect(0, 4, 1, 1);
      ctx.fillRect(7, 4, 1, 1);
      ctx.fillStyle = adjustHex(skin.skinColor, -26);
      ctx.fillRect(3, 6, 2, 1);
    } else if (isSanta) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(1, 6, 6, 2);
      ctx.fillRect(2, 5, 1, 1);
      ctx.fillRect(5, 5, 1, 1);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(3, 7, 2, 1);
    } else {
      ctx.fillStyle = adjustHex(skin.skinColor, -28);
      ctx.fillRect(3, 6, 2, 1);
    }
  });

  // BoxGeometry face order: [+X, -X, +Y, -Y, +Z, -Z]
  return [makeSideMat(true), makeSideMat(false), topMat, bottomMat, frontMat, backMat];
}

function buildHairOverlayMaterial(skin: CharacterSkin): THREE.Material[] {
  const transparentEmpty = new THREE.MeshLambertMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false
  });

  if (skin.gender === 'female') {
    if (skin.accessories?.isRealisticStyle) {
      const frontSilk = createSmoothMat(
        64,
        64,
        (ctx) => {
          ctx.clearRect(0, 0, 64, 64);
          ctx.fillStyle = adjustHex(skin.hairColor, 14);
          ctx.fillRect(0, 0, 64, 9);
          ctx.fillRect(0, 8, 9, 34);
          ctx.fillRect(55, 8, 9, 34);
        },
        { transparent: true, alphaTest: 0.45, roughness: 0.45 }
      );
      return [
        transparentEmpty,
        transparentEmpty,
        transparentEmpty,
        transparentEmpty,
        frontSilk,
        transparentEmpty
      ];
    }

    const frontFemaleBangs = createPixelMat(
      16,
      16,
      (ctx) => {
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = adjustHex(skin.hairColor, 12);
        ctx.fillRect(0, 0, 16, 2);
        ctx.fillRect(0, 2, 4, 2);
        ctx.fillRect(12, 2, 4, 2);
        ctx.fillRect(6, 2, 3, 2);
        // Side curls
        ctx.fillRect(0, 4, 2, 9);
        ctx.fillRect(14, 4, 2, 9);
      },
      { transparent: true, alphaTest: 0.5 }
    );
    const sideFemaleHair = createPixelMat(
      16,
      16,
      (ctx) => {
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = adjustHex(skin.hairColor, 10);
        ctx.fillRect(0, 0, 16, 3);
      },
      { transparent: true, alphaTest: 0.5 }
    );
    const topFemaleHair = createPixelMat(
      16,
      16,
      (ctx) => {
        ctx.clearRect(0, 0, 16, 16);
        fillShadedNoise(ctx, 1, 1, 14, 14, adjustHex(skin.hairColor, 10), 10, 221);
      },
      { transparent: true, alphaTest: 0.5 }
    );
    return [
      sideFemaleHair,
      sideFemaleHair,
      topFemaleHair,
      transparentEmpty,
      frontFemaleBangs,
      transparentEmpty
    ];
  }

  // Only add 2nd-layer hair/hood bangs on front/sides/top for layered Minecraft depth
  const frontHairOverlay = createPixelMat(
    8,
    8,
    (ctx) => {
      ctx.clearRect(0, 0, 8, 8);
      ctx.fillStyle = adjustHex(skin.hairColor, 10);
      ctx.fillRect(0, 0, 8, 1);
      if (skin.hairStyle === 'spiky') {
        ctx.fillRect(0, 1, 1, 1);
        ctx.fillRect(3, 1, 2, 1);
        ctx.fillRect(7, 1, 1, 1);
      } else if (skin.hairStyle === 'bob') {
        ctx.fillRect(0, 1, 1, 5);
        ctx.fillRect(7, 1, 1, 5);
        ctx.fillRect(2, 1, 4, 1);
      } else if (skin.id === 'steve') {
        ctx.fillRect(1, 1, 2, 1);
        ctx.fillRect(5, 1, 2, 1);
      } else {
        ctx.fillRect(0, 1, 2, 1);
        ctx.fillRect(6, 1, 2, 1);
      }
    },
    { transparent: true, alphaTest: 0.5 }
  );

  const topHairOverlay = createPixelMat(
    8,
    8,
    (ctx) => {
      ctx.clearRect(0, 0, 8, 8);
      fillShadedNoise(ctx, 1, 1, 6, 6, adjustHex(skin.hairColor, 8), 10, 31);
    },
    { transparent: true, alphaTest: 0.5 }
  );

  return [
    transparentEmpty,
    transparentEmpty,
    topHairOverlay,
    transparentEmpty,
    frontHairOverlay,
    transparentEmpty
  ];
}

function buildRealisticFemaleTorsoMaterials(skin: CharacterSkin): THREE.Material[] {
  const drawJacketFace = (ctx: CanvasRenderingContext2D, isFront: boolean) => {
    const grad = ctx.createLinearGradient(0, 0, 0, 96);
    grad.addColorStop(0, adjustHex(skin.shirtColor, 14));
    grad.addColorStop(0.55, skin.shirtColor);
    grad.addColorStop(1, adjustHex(skin.shirtColor, -18));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 96);

    // Subtle tailored fabric seams & folds
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(16, 18, 2, 52);
    ctx.fillRect(46, 18, 2, 52);

    if (isFront) {
      // Modest neat neckline skin + cream adventurer shirt collar & tailored lapels
      ctx.fillStyle = skin.skinColor;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(42, 0);
      ctx.lineTo(32, 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(24, 0);
      ctx.lineTo(32, 16);
      ctx.lineTo(20, 12);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.lineTo(40, 0);
      ctx.lineTo(32, 16);
      ctx.lineTo(44, 12);
      ctx.closePath();
      ctx.fill();

      // Tailored front seam + subtle fabric highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(31, 16, 2, 56);
    }

    // Gold-buckled leather adventurer waist belt
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, 68, 64, 8);
    if (isFront) {
      ctx.fillStyle = skin.accentColor || '#fbbf24';
      ctx.fillRect(26, 68, 12, 8);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(29, 70, 6, 4);
    }
  };

  const frontMat = createSmoothMat(64, 96, (ctx) => drawJacketFace(ctx, true), { roughness: 0.65 });
  const backMat = createSmoothMat(64, 96, (ctx) => drawJacketFace(ctx, false), { roughness: 0.65 });
  const sideMat = createSmoothMat(32, 96, (ctx) => {
    ctx.fillStyle = adjustHex(skin.shirtColor, -10);
    ctx.fillRect(0, 0, 32, 96);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, 68, 32, 8);
  }, { roughness: 0.65 });
  const topMat = createSmoothMat(64, 32, (ctx) => {
    ctx.fillStyle = skin.shirtColor;
    ctx.fillRect(0, 0, 64, 32);
    ctx.fillStyle = skin.skinColor;
    ctx.fillRect(20, 8, 24, 16);
  }, { roughness: 0.65 });
  const bottomMat = createSmoothMat(64, 32, (ctx) => {
    ctx.fillStyle = skin.pantsColor;
    ctx.fillRect(0, 0, 64, 32);
  }, { roughness: 0.72 });

  return [sideMat, sideMat, topMat, bottomMat, frontMat, backMat];
}

function buildFemaleTorsoMaterials(skin: CharacterSkin): THREE.Material[] {
  if (skin.accessories?.hasRealisticBust) {
    return buildRealisticFemaleTorsoMaterials(skin);
  }
  const accent = skin.accentColor || skin.shirtColor;
  const skirtCol = skin.accessories?.skirtColor || skin.pantsColor;

  const drawFace = (ctx: CanvasRenderingContext2D, isFront: boolean, seed: number) => {
    fillShadedNoise(ctx, 0, 0, 16, 24, skin.shirtColor, 10, seed);

    // Soft shoulder highlights
    ctx.fillStyle = adjustHex(skin.shirtColor, 16);
    ctx.fillRect(0, 0, 16, 2);

    if (skin.id === 'sakura_kimono_spirit') {
      // Modest Japanese kimono collar (white eri crossing neatly)
      if (isFront) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(5, 0, 6, 2);
        ctx.fillRect(6, 2, 4, 2);
        ctx.fillRect(7, 4, 2, 2);
        // Subtle cherry blossom petals on kimono bodice
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 5, 2, 2);
        ctx.fillRect(12, 8, 2, 2);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(3, 6, 1, 1);
        ctx.fillRect(12, 8, 1, 1);
      }
      // Traditional crimson kimono obi waist sash
      ctx.fillStyle = '#be185d';
      ctx.fillRect(0, 15, 16, 5);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(0, 16, 16, 1);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(7, 17, 2, 2);
      // Lower kimono skirt transition
      fillShadedNoise(ctx, 0, 20, 16, 4, skirtCol, 8, seed + 5);
      return;
    }

    if (skin.id === 'miku') {
      // Crisp collared stage blouse + cyan tie + pleated dark skirt waist
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(4, 0, 2, 3);
        ctx.fillRect(10, 0, 2, 3);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(7, 3, 2, 9);
        ctx.fillRect(6, 11, 4, 2);
        // Modest pocket badge
        ctx.fillStyle = '#334155';
        ctx.fillRect(11, 6, 3, 2);
      }
      ctx.fillStyle = skirtCol;
      ctx.fillRect(0, 19, 16, 5);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(0, 20, 16, 1);
      return;
    }

    if (skin.id === 'floral_maiden') {
      // Lavender cottagecore dress with white Peter-Pan collar & rose sash
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, 0, 3, 3);
        ctx.fillRect(9, 0, 3, 3);
        ctx.fillRect(5, 3, 6, 1);
        // Soft lilac bodice embroidery
        ctx.fillStyle = '#ddd6fe';
        ctx.fillRect(7, 5, 2, 8);
      }
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(0, 16, 16, 2);
      if (isFront) {
        ctx.fillStyle = '#fbcfe8';
        ctx.fillRect(6, 16, 4, 2);
      }
      fillShadedNoise(ctx, 0, 18, 16, 6, skirtCol, 8, seed + 6);
      return;
    }

    if (skin.id === 'frost_valkyrie') {
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(4, 0, 8, 2);
        // Crystal snowflake emblem
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(7, 4, 2, 7);
        ctx.fillRect(5, 6, 6, 2);
      }
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(0, 16, 16, 2);
      fillShadedNoise(ctx, 0, 18, 16, 6, skirtCol, 8, seed + 7);
      return;
    }

    if (skin.id === 'moon_rabbit_guardian') {
      // Celestial Hanfu crossover neckline + silver moon sash
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(4, 0, 2, 4);
        ctx.fillRect(10, 0, 2, 4);
        ctx.fillRect(6, 3, 4, 2);
        // Crescent pearl ornament
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(7, 7, 2, 3);
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 15, 16, 2);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(7, 15, 2, 2);
      fillShadedNoise(ctx, 0, 17, 16, 7, skirtCol, 8, seed + 8);
      return;
    }

    if (skin.id === 'edu_chemistry') {
      // Crisp white lab coat over teal blouse + lab pocket & cyan test-tube pens
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(6, 2, 4, 15);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(4, 0, 2, 4);
        ctx.fillRect(10, 0, 2, 4);
        // Lab coat buttons & pocket badge
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(7, 5, 2, 1);
        ctx.fillRect(7, 9, 2, 1);
        ctx.fillRect(7, 13, 2, 1);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(11, 5, 3, 2);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(11, 7, 3, 2);
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 18, 16, 1);
      return;
    }

    if (skin.id === 'edu_math') {
      // Amber academic blazer + crisp white shirt + geometric gold brooch + pleated navy skirt waist
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, 2, 4, 10);
        ctx.fillStyle = '#4f46e5';
        ctx.fillRect(7, 3, 2, 7);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(11, 5, 2, 2);
      }
      ctx.fillStyle = skirtCol;
      ctx.fillRect(0, 18, 16, 6);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(0, 18, 16, 1);
      return;
    }

    if (skin.id === 'edu_astronomy') {
      // Midnight observatory coat + star emblem + golden ribbon tie
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(5, 0, 6, 3);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(7, 3, 2, 2);
        ctx.fillRect(7, 7, 2, 2);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(3, 5, 1, 1);
        ctx.fillRect(12, 9, 1, 1);
      }
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, 16, 16, 1);
      fillShadedNoise(ctx, 0, 17, 16, 7, skirtCol, 8, seed + 10);
      return;
    }

    const isKimono =
      skin.bodyStyle === 'kimono' ||
      skin.bodyStyle === 'kimono_female' ||
      skin.bodyStyle === 'kimono_male';

    if (isKimono) {
      const isMaleCut = skin.bodyStyle === 'kimono_male';
      if (isFront) {
        // Traditional left-over-right kimono crossover white eri/juban collar
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(5, 0, 6, 2);
        ctx.fillRect(6, 2, 4, 2);
        ctx.fillRect(7, 4, 2, 2);
        ctx.fillStyle = adjustHex(skin.shirtColor, -26);
        ctx.fillRect(5, 4, 2, 1);
        ctx.fillRect(7, 6, 2, 9);
        if (isMaleCut) {
          // Subtle crest (kamon) on male montsuki kimono chest
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(2, 4, 2, 2);
          ctx.fillRect(12, 4, 2, 2);
        } else {
          // Delicate floral accents on female furisode kimono
          ctx.fillStyle = adjustHex(accent, 25);
          ctx.fillRect(2, 5, 2, 2);
          ctx.fillRect(12, 9, 2, 2);
        }
      }
      // Traditional obi sash (sleek dark kaku-obi for male, ornate wide obi + cord for female)
      ctx.fillStyle = accent;
      ctx.fillRect(0, 15, 16, isMaleCut ? 4 : 5);
      ctx.fillStyle = adjustHex(accent, 24);
      ctx.fillRect(0, 16, 16, 1);
      if (!isMaleCut) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(7, 17, 2, 2);
      }
      fillShadedNoise(ctx, 0, isMaleCut ? 19 : 20, 16, isMaleCut ? 5 : 4, skirtCol, 8, seed + 11);
      return;
    }

    if (skin.bodyStyle === 'hoodie') {
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(5, 2, 1, 6);
        ctx.fillRect(10, 2, 1, 6);
        // Kangaroo pocket
        ctx.fillStyle = adjustHex(skin.shirtColor, -18);
        ctx.fillRect(3, 15, 10, 6);
        ctx.fillStyle = accent;
        ctx.fillRect(7, 7, 2, 2);
      }
      ctx.fillStyle = adjustHex(skin.shirtColor, -24);
      ctx.fillRect(0, 22, 16, 2);
      return;
    }

    if (skin.bodyStyle === 'armor') {
      if (isFront) {
        ctx.fillStyle = adjustHex(skin.shirtColor, 28);
        ctx.fillRect(2, 1, 12, 2);
        ctx.fillRect(2, 3, 2, 9);
        ctx.fillRect(12, 3, 2, 9);
        ctx.fillStyle = accent;
        ctx.fillRect(6, 5, 4, 4);
      }
      ctx.fillStyle = '#3e2723';
      ctx.fillRect(0, 17, 16, 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(6, 17, 4, 2);
      return;
    }

    if (skin.bodyStyle === 'dress' || skin.bodyStyle === 'skirt') {
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(6, 0, 4, 2);
        ctx.fillStyle = adjustHex(skin.shirtColor, 26);
        ctx.fillRect(4, 0, 2, 3);
        ctx.fillRect(10, 0, 2, 3);
      }
      ctx.fillStyle = accent;
      ctx.fillRect(0, 16, 16, 2);
      fillShadedNoise(ctx, 0, 18, 16, 6, skirtCol, 8, seed + 12);
      return;
    }

    // Default female tunic (Alex): modest collared tunic + leather belt
    if (isFront) {
      ctx.fillStyle = skin.skinColor;
      ctx.fillRect(5, 0, 6, 2);
      ctx.fillRect(6, 2, 4, 1);
      ctx.fillStyle = adjustHex(skin.shirtColor, 20);
      ctx.fillRect(4, 0, 1, 3);
      ctx.fillRect(11, 0, 1, 3);
    }
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(0, 17, 16, 2);
    if (isFront) {
      ctx.fillStyle = adjustHex(accent, 18);
      ctx.fillRect(7, 17, 2, 2);
    }
    fillShadedNoise(ctx, 0, 20, 16, 4, skin.shirtColor, 10, seed + 9);
  };

  const isKimonoOrSkirt =
    skin.bodyStyle === 'skirt' ||
    skin.bodyStyle === 'dress' ||
    skin.bodyStyle === 'kimono' ||
    skin.bodyStyle === 'kimono_female' ||
    skin.bodyStyle === 'kimono_male';

  const frontMat = createPixelMat(16, 24, (ctx) => drawFace(ctx, true, 241));
  const backMat = createPixelMat(16, 24, (ctx) => drawFace(ctx, false, 242));
  const sideMat = createPixelMat(8, 24, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 8, 24, adjustHex(skin.shirtColor, -8), 8, 243);
    if (isKimonoOrSkirt) {
      if (
        skin.bodyStyle === 'kimono' ||
        skin.bodyStyle === 'kimono_female' ||
        skin.bodyStyle === 'kimono_male'
      ) {
        ctx.fillStyle = accent;
        ctx.fillRect(0, 15, 8, 4);
      }
      fillShadedNoise(ctx, 0, 19, 8, 5, skirtCol, 8, 244);
    }
  });
  const topMat = createPixelMat(16, 8, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 16, 8, skin.shirtColor, 8, 245);
    ctx.fillStyle = skin.skinColor;
    ctx.fillRect(5, 2, 6, 4);
  });
  const bottomMat = createPixelMat(16, 8, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 16, 8, skirtCol, 8, 246);
  });

  return [sideMat, sideMat, topMat, bottomMat, frontMat, backMat];
}

function buildTorsoMaterials(skin: CharacterSkin): THREE.Material[] {
  if (skin.gender === 'female') {
    return buildFemaleTorsoMaterials(skin);
  }

  const isKnight = skin.id === 'diamond_knight' || skin.bodyStyle === 'armor';
  const isCreeper = skin.id === 'creeper_camo';
  const isCyber = skin.id === 'cyber_steve' || skin.id === 'cyber_neon_hacker';
  const isSeraphimAvatar = skin.id === 'seraphim_avatar';
  const isAngel = skin.id === 'aether_angel' || skin.id === 'seraph_paladin' || isSeraphimAvatar;
  const isSteve = skin.id === 'steve';
  const isKimono =
    skin.bodyStyle === 'kimono' ||
    skin.bodyStyle === 'kimono_male' ||
    skin.bodyStyle === 'kimono_female';
  const isHoodie = skin.bodyStyle === 'hoodie';
  const skirtCol = skin.accessories?.skirtColor || skin.pantsColor;

  const drawTorsoFace = (ctx: CanvasRenderingContext2D, isFront: boolean, seed: number) => {
    fillShadedNoise(ctx, 0, 0, 8, 12, skin.shirtColor, 12, seed);

    ctx.fillStyle = adjustHex(skin.shirtColor, 18);
    ctx.fillRect(0, 0, 8, 1);

    ctx.fillStyle = adjustHex(skin.pantsColor, -10);
    ctx.fillRect(0, 11, 8, 1);

    const accent = skin.accentColor || skin.shirtColor;

    if (isKimono) {
      if (isFront) {
        // White juban V-collar & crossover lapel seam
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, 0, 4, 1);
        ctx.fillRect(3, 1, 2, 2);
        ctx.fillStyle = adjustHex(skin.shirtColor, -26);
        ctx.fillRect(3, 3, 2, 5);
        // Subtle traditional kamon crests
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(1, 2, 1, 1);
        ctx.fillRect(6, 2, 1, 1);
      }
      // Traditional Japanese obi waist sash + hakama lower hem
      ctx.fillStyle = accent;
      ctx.fillRect(0, 7, 8, 2);
      ctx.fillStyle = adjustHex(accent, 20);
      ctx.fillRect(0, 7, 8, 1);
      fillShadedNoise(ctx, 0, 9, 8, 3, skirtCol, 8, seed + 14);
      return;
    }

    if (isHoodie) {
      if (isFront) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(3, 0, 2, 1);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(2, 1, 1, 4);
        ctx.fillRect(5, 1, 1, 4);
        ctx.fillStyle = adjustHex(skin.shirtColor, -20);
        ctx.fillRect(1, 7, 6, 3);
      }
      ctx.fillStyle = adjustHex(skin.shirtColor, -24);
      ctx.fillRect(0, 10, 8, 2);
      return;
    }

    if (isFront) {
      if (!isKnight) {
        ctx.fillStyle = skin.skinColor;
        ctx.fillRect(2, 0, 4, 1);
        ctx.fillRect(3, 1, 2, 1);
        ctx.fillStyle = adjustHex(skin.shirtColor, -22);
        ctx.fillRect(1, 0, 1, 1);
        ctx.fillRect(6, 0, 1, 1);
        ctx.fillRect(2, 1, 1, 1);
        ctx.fillRect(5, 1, 1, 1);
        ctx.fillRect(3, 2, 2, 1);
      }

      if (isSteve) {
        ctx.fillStyle = adjustHex(skin.shirtColor, -16);
        ctx.fillRect(0, 9, 8, 1);
        ctx.fillRect(1, 10, 4, 1);
        ctx.fillStyle = skin.pantsColor;
        ctx.fillRect(0, 10, 1, 2);
        ctx.fillRect(5, 10, 3, 2);
      } else if (isCreeper) {
        ctx.fillStyle = '#111111';
        ctx.fillRect(2, 4, 1, 1);
        ctx.fillRect(5, 4, 1, 1);
        ctx.fillRect(3, 5, 2, 2);
        ctx.fillRect(2, 6, 1, 2);
        ctx.fillRect(5, 6, 1, 2);
      } else if (isSeraphimAvatar) {
        // Pure ivory archangel breastplate with golden sunburst & crimson sacred sash
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(1, 0, 6, 2);
        ctx.fillRect(1, 2, 1, 7);
        ctx.fillRect(6, 2, 1, 7);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, 8, 8, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(3, 3, 2, 4);
        ctx.fillRect(2, 4, 4, 2);
      } else if (isKnight) {
        ctx.fillStyle = adjustHex(skin.shirtColor, 38);
        ctx.fillRect(1, 1, 6, 1);
        ctx.fillRect(1, 2, 1, 7);
        ctx.fillRect(6, 2, 1, 7);
        ctx.fillStyle = adjustHex(skin.shirtColor, -22);
        ctx.fillRect(2, 3, 4, 5);
        ctx.fillStyle = accent;
        ctx.fillRect(3, 4, 2, 3);
      } else if (isCyber) {
        ctx.fillStyle = accent;
        ctx.fillRect(1, 3, 1, 6);
        ctx.fillRect(6, 3, 1, 6);
        ctx.fillRect(2, 5, 4, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(3, 4, 2, 3);
      } else if (isAngel) {
        ctx.fillStyle = accent;
        ctx.fillRect(3, 2, 2, 8);
        ctx.fillRect(1, 4, 6, 2);
      } else if (skin.id === 'christmas_santa_claus') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(3, 2, 2, 7);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(0, 9, 8, 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(3, 9, 2, 2);
      } else if (skin.id === 'thanksgiving_harvest_chef') {
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(1, 3, 6, 7);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(3, 5, 2, 2);
      } else if (skin.id === 'lunar_dragon_emperor') {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(2, 3, 4, 4);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(3, 4, 2, 2);
      } else if (skin.id === 'edu_coding') {
        // Tech hoodie strings & glowing code emblem
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(1, 3, 1, 4);
        ctx.fillRect(6, 3, 1, 4);
        ctx.fillRect(3, 5, 2, 2);
      } else if (skin.id === 'edu_biology') {
        // Field biologist vest pockets & botanical leaf badge
        ctx.fillStyle = '#86efac';
        ctx.fillRect(1, 3, 2, 2);
        ctx.fillStyle = '#a16207';
        ctx.fillRect(1, 7, 2, 3);
        ctx.fillRect(5, 7, 2, 3);
      } else if (skin.id === 'edu_history') {
        // Classic scholar cream vest + tie
        ctx.fillStyle = '#f5efe6';
        ctx.fillRect(2, 2, 4, 8);
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(3, 2, 2, 6);
      } else {
        ctx.fillStyle = adjustHex(accent, 16);
        ctx.fillRect(0, 10, 8, 1);
        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(3, 10, 2, 1);
      }
    } else {
      ctx.fillStyle = adjustHex(skin.shirtColor, -14);
      ctx.fillRect(3, 2, 2, 8);
      ctx.fillStyle = adjustHex(accent, -8);
      ctx.fillRect(0, 10, 8, 1);
    }
  };

  const frontMat = createPixelMat(8, 12, (ctx) => drawTorsoFace(ctx, true, 41));
  const backMat = createPixelMat(8, 12, (ctx) => drawTorsoFace(ctx, false, 42));
  const sideMat = createPixelMat(4, 12, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 4, 12, adjustHex(skin.shirtColor, -10), 10, 43);
    if (isKimono) {
      ctx.fillStyle = skin.accentColor || '#cbd5e1';
      ctx.fillRect(0, 7, 4, 2);
      fillShadedNoise(ctx, 0, 9, 4, 3, skirtCol, 8, 46);
    } else {
      ctx.fillStyle = adjustHex(skin.pantsColor, -10);
      ctx.fillRect(0, 11, 4, 1);
    }
  });
  const topMat = createPixelMat(8, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 8, 4, skin.shirtColor, 8, 44);
    ctx.fillStyle = skin.skinColor;
    ctx.fillRect(2, 1, 4, 2);
  });
  const bottomMat = createPixelMat(8, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 8, 4, isKimono ? skirtCol : skin.pantsColor, 8, 45);
  });

  return [sideMat, sideMat, topMat, bottomMat, frontMat, backMat];
}

function buildArmMaterials(skin: CharacterSkin, seedOffset: number): THREE.Material[] {
  const isKnight = skin.id === 'diamond_knight' || skin.bodyStyle === 'armor';
  const isKimono =
    skin.bodyStyle === 'kimono' ||
    skin.bodyStyle === 'kimono_female' ||
    skin.bodyStyle === 'kimono_male';
  const hasOuterwear = Boolean(skin.outerwearStyle && skin.outerwearStyle !== 'none');
  const sleeveColor = hasOuterwear
    ? skin.outerwearColor || adjustHex(skin.shirtColor, -14)
    : skin.shirtColor;
  const isFullSleeve =
    isKnight ||
    skin.id === 'ender_hoodie' ||
    skin.id === 'creeper_camo' ||
    skin.id === 'aether_angel' ||
    Boolean(skin.curriculumRelated) ||
    isKimono ||
    skin.bodyStyle === 'dress' ||
    skin.bodyStyle === 'hoodie' ||
    hasOuterwear ||
    skin.isDeluxe;

  const sideMat = createPixelMat(4, 12, (ctx) => {
    const sleeveRows = isFullSleeve ? 9 : skin.id === 'miku' ? 3 : 4;
    fillShadedNoise(ctx, 0, 0, 4, sleeveRows, sleeveColor, 10, 50 + seedOffset);
    ctx.fillStyle = isKimono ? '#ffffff' : adjustHex(sleeveColor, -18);
    ctx.fillRect(0, sleeveRows - 1, 4, 1);
    if (skin.id === 'miku') {
      // Stylish stage sleeve cuffs (rows 6..10) over modest forearm
      fillShadedNoise(ctx, 0, sleeveRows, 4, 3, skin.skinColor, 6, 55 + seedOffset);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 6, 4, 4);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(0, 6, 4, 1);
      fillShadedNoise(ctx, 0, 10, 4, 2, skin.skinColor, 6, 56 + seedOffset);
    } else {
      fillShadedNoise(ctx, 0, sleeveRows, 4, 12 - sleeveRows, skin.skinColor, 8, 55 + seedOffset);
    }
    ctx.fillStyle = adjustHex(skin.skinColor, -14);
    ctx.fillRect(0, 11, 4, 1);
    if (isKnight) {
      ctx.fillStyle = adjustHex(sleeveColor, 34);
      ctx.fillRect(0, 0, 4, 1);
      ctx.fillRect(0, 8, 4, 1);
    }
  });

  const topMat = createPixelMat(4, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 4, 4, adjustHex(sleeveColor, 10), 10, 60 + seedOffset);
  });

  const bottomMat = createPixelMat(4, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 4, 4, adjustHex(skin.skinColor, -12), 8, 65 + seedOffset);
  });

  return [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
}

function buildLegMaterials(skin: CharacterSkin, seedOffset: number): THREE.Material[] {
  const isKimono =
    skin.bodyStyle === 'kimono' ||
    skin.bodyStyle === 'kimono_female' ||
    skin.bodyStyle === 'kimono_male';
  const isSkirtWearer =
    skin.bodyStyle === 'skirt' || skin.bodyStyle === 'dress' || isKimono;

  const sideMat = createPixelMat(4, 12, (ctx) => {
    if (isSkirtWearer) {
      const stockingColor = skin.id === 'miku' ? '#1e293b' : skin.pantsColor;
      fillShadedNoise(ctx, 0, 0, 4, 9, stockingColor, 8, 70 + seedOffset);
      if (skin.id === 'miku') {
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(0, 1, 4, 1);
      } else if (isKimono) {
        // Traditional white Japanese tabi socks + geta/zori sandal base
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 7, 4, 3);
      }
      fillShadedNoise(ctx, 0, 9, 4, 3, skin.shoesColor, 10, 75 + seedOffset);
      if (isKimono) {
        ctx.fillStyle = skin.accentColor || '#be185d';
        ctx.fillRect(1, 9, 2, 1);
      }
      ctx.fillStyle = adjustHex(skin.shoesColor, -24);
      ctx.fillRect(0, 11, 4, 1);
      return;
    }

    // Trousers / Jeans / Armor Greaves (rows 0..8)
    fillShadedNoise(ctx, 0, 0, 4, 9, skin.pantsColor, 12, 70 + seedOffset);
    ctx.fillStyle = adjustHex(skin.pantsColor, -16);
    ctx.fillRect(0, 4, 4, 1);
    ctx.fillStyle = adjustHex(skin.pantsColor, skin.bodyStyle === 'armor' ? 28 : 14);
    ctx.fillRect(1, 5, 2, 2);
    // Boots / Shoes (rows 9..11)
    fillShadedNoise(ctx, 0, 9, 4, 3, skin.shoesColor, 10, 75 + seedOffset);
    ctx.fillStyle = adjustHex(skin.shoesColor, -28);
    ctx.fillRect(0, 11, 4, 1);
  });

  const topMat = createPixelMat(4, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 4, 4, skin.pantsColor, 8, 80 + seedOffset);
  });

  const bottomMat = createPixelMat(4, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 4, 4, adjustHex(skin.shoesColor, -24), 8, 85 + seedOffset);
  });

  return [sideMat, sideMat, topMat, bottomMat, sideMat, sideMat];
}

function buildSkirtMaterials(skin: CharacterSkin): THREE.Material[] {
  const skirtCol = skin.accessories?.skirtColor || skin.pantsColor;
  const trimCol = skin.accentColor || '#ffffff';
  const isMaleKimono = skin.bodyStyle === 'kimono_male';

  const drawSkirtFace = (ctx: CanvasRenderingContext2D, w: number, seed: number) => {
    fillShadedNoise(ctx, 0, 0, w, 8, skirtCol, 8, seed);
    // Vertical pleated folds (wider bold hakama pleats for male kimono)
    ctx.fillStyle = adjustHex(skirtCol, isMaleKimono ? -24 : -18);
    for (let x = 2; x < w; x += isMaleKimono ? 4 : 3) {
      ctx.fillRect(x, 0, 1, 8);
    }
    ctx.fillStyle = adjustHex(skirtCol, 14);
    for (let x = 1; x < w; x += isMaleKimono ? 4 : 3) {
      ctx.fillRect(x, 1, 1, 6);
    }
    // Decorative bottom hem border (or top koshi-ita sash trim for hakama)
    ctx.fillStyle = trimCol;
    ctx.fillRect(0, isMaleKimono ? 0 : 6, w, 1);
  };

  const frontBack = createPixelMat(16, 8, (ctx) => drawSkirtFace(ctx, 16, 301));
  const sides = createPixelMat(8, 8, (ctx) => drawSkirtFace(ctx, 8, 302));
  const cap = createPixelMat(8, 8, (ctx) => fillShadedNoise(ctx, 0, 0, 8, 8, skirtCol, 6, 303));
  return [sides, sides, cap, cap, frontBack, frontBack];
}

/**
 * Creates Minecraft-style pixel textures for the 1st-person right arm
 */
export function createFirstPersonArmMaterials(skin: CharacterSkin): {
  sleeveMats: THREE.Material[];
  skinMats: THREE.Material[];
} {
  const armMats = buildArmMaterials(skin, 99);
  const sleeveMats = armMats;
  const skinMat = createPixelMat(4, 4, (ctx) => {
    fillShadedNoise(ctx, 0, 0, 4, 4, skin.skinColor, 10, 101);
  });
  return {
    sleeveMats,
    skinMats: [skinMat, skinMat, skinMat, skinMat, skinMat, skinMat]
  };
}

/**
 * Builds a 3D blocky Minecraft player figure with crisp pixel-art skin textures
 */
export function buildPlayerModel(skin: CharacterSkin): THREE.Group {
  if (skin.id === 'seraphim_avatar') {
    const root = new THREE.Group();
    root.userData.isSeraphimBossSkin = true;
    const bossInner = buildSeraphimBossModel();
    bossInner.name = 'seraphim_model_inner';
    bossInner.scale.setScalar(0.5);
    bossInner.position.set(0, 0.06, 0);
    root.add(bossInner);
    return root;
  }

  const root = new THREE.Group();
  const isFemale = skin.gender === 'female';
  const isKimono =
    skin.bodyStyle === 'kimono' ||
    skin.bodyStyle === 'kimono_female' ||
    skin.bodyStyle === 'kimono_male';
  const hasSkirt =
    skin.bodyStyle === 'skirt' || skin.bodyStyle === 'dress' || isKimono;

  // 1. Head (0.5 x 0.5 x 0.5) with pixel face + 2nd-layer hair bangs + 3D hair & headwear
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.65;
  headGroup.name = 'player_head';

  const headMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.5),
    buildHeadMaterials(skin)
  );
  headGroup.add(headMesh);

  const hairOverlayMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.535, 0.535, 0.535),
    buildHairOverlayMaterial(skin)
  );
  headGroup.add(hairOverlayMesh);

  // 3D Hair Geometries (Spiky, Bob, Long, Ponytail, Twin-Tails, Samurai Bun)
  const hasExtendedHair =
    skin.hairStyle === 'spiky' ||
    skin.hairStyle === 'bob' ||
    skin.hairStyle === 'long' ||
    skin.hairStyle === 'ponytail' ||
    skin.hairStyle === 'twintails' ||
    skin.hairStyle === 'samurai_bun';
  if (hasExtendedHair) {
    const hairMat = skin.accessories?.isRealisticStyle
      ? createSmoothMat(32, 48, (ctx) => {
          const g = ctx.createLinearGradient(0, 0, 0, 48);
          g.addColorStop(0, adjustHex(skin.hairColor, 16));
          g.addColorStop(1, adjustHex(skin.hairColor, -20));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 32, 48);
          for (let x = 2; x < 32; x += 4) {
            ctx.fillStyle = 'rgba(255, 232, 204, 0.14)';
            ctx.fillRect(x, 0, 1, 48);
          }
        }, { roughness: 0.45 })
      : createPixelMat(8, 12, (ctx) => {
          fillShadedNoise(ctx, 0, 0, 8, 12, skin.hairColor, 12, 310);
          ctx.fillStyle = adjustHex(skin.hairColor, 16);
          ctx.fillRect(2, 0, 1, 11);
          ctx.fillRect(5, 0, 1, 11);
          ctx.fillStyle = adjustHex(skin.hairColor, -14);
          ctx.fillRect(0, 10, 8, 2);
        });

    if (skin.hairStyle === 'spiky') {
      const spikePositions: [number, number, number, number][] = [
        [-0.14, 0.30, 0.08, 0.2],
        [0, 0.33, 0.02, -0.1],
        [0.14, 0.30, 0.08, -0.2],
        [-0.08, 0.31, -0.10, 0.15],
        [0.10, 0.31, -0.10, -0.15]
      ];
      spikePositions.forEach(([sx, sy, sz, rot]) => {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.11), hairMat);
        sp.position.set(sx, sy, sz);
        sp.rotation.z = rot;
        headGroup.add(sp);
      });
    } else if (skin.hairStyle === 'bob') {
      const bobBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.09), hairMat);
      bobBack.position.set(0, -0.12, -0.245);
      headGroup.add(bobBack);
      const bobL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.11), hairMat);
      bobL.position.set(-0.24, -0.13, 0.10);
      headGroup.add(bobL);
      const bobR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.11), hairMat);
      bobR.position.set(0.24, -0.13, 0.10);
      headGroup.add(bobR);
    } else if (skin.hairStyle === 'samurai_bun') {
      const bunBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.18), hairMat);
      bunBase.position.set(0, 0.31, -0.06);
      headGroup.add(bunBase);
      const bunTip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.20), hairMat);
      bunTip.position.set(0, 0.35, -0.11);
      headGroup.add(bunTip);
      const pinMat = new THREE.MeshLambertMaterial({ color: skin.accentColor || '#fbbf24' });
      const hairpin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.03), pinMat);
      hairpin.position.set(0, 0.32, -0.07);
      headGroup.add(hairpin);
    } else if (skin.hairStyle === 'long') {
      const backDrape = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.08), hairMat);
      backDrape.position.set(0, -0.22, -0.245);
      headGroup.add(backDrape);

      const lockL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.09), hairMat);
      lockL.position.set(-0.24, -0.22, 0.12);
      headGroup.add(lockL);

      const lockR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.09), hairMat);
      lockR.position.set(0.24, -0.22, 0.12);
      headGroup.add(lockR);
    } else if (skin.hairStyle === 'ponytail') {
      const ponytail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), hairMat);
      ponytail.position.set(0, -0.18, -0.31);
      ponytail.rotation.x = 0.18;
      headGroup.add(ponytail);
    } else if (skin.hairStyle === 'twintails') {
      const tieMat = new THREE.MeshLambertMaterial({
        color: skin.accessories?.ribbonColor || '#f43f5e'
      });
      const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.14), hairMat);
      tailL.position.set(-0.33, -0.15, -0.05);
      tailL.rotation.z = 0.14;
      headGroup.add(tailL);

      const tieL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.16), tieMat);
      tieL.position.set(-0.30, 0.09, -0.05);
      headGroup.add(tieL);

      const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.14), hairMat);
      tailR.position.set(0.33, -0.15, -0.05);
      tailR.rotation.z = -0.14;
      headGroup.add(tailR);

      const tieR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.16), tieMat);
      tieR.position.set(0.30, 0.09, -0.05);
      headGroup.add(tieR);
    }
  }

  // Headwear Layer (Minecraft Dressing Room Hats, Masks & Headphones)
  const hwStyle = skin.headwearStyle;
  if (hwStyle && hwStyle !== 'none') {
    const hwColor = skin.headwearColor || skin.accentColor || '#dc2626';
    const hwMat = new THREE.MeshLambertMaterial({ color: hwColor });
    const hwTrimMat = new THREE.MeshLambertMaterial({ color: adjustHex(hwColor, -26) });
    const hwLightMat = new THREE.MeshLambertMaterial({ color: adjustHex(hwColor, 32) });

    if (hwStyle === 'cap') {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.17, 0.55), hwMat);
      crown.position.set(0, 0.19, 0);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.24), hwTrimMat);
      brim.position.set(0, 0.12, 0.31);
      const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.03), hwLightMat);
      emblem.position.set(0, 0.20, 0.28);
      headGroup.add(crown, brim, emblem);
    } else if (hwStyle === 'beanie') {
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.555, 0.12, 0.555), hwTrimMat);
      cuff.position.set(0, 0.17, 0);
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), hwMat);
      dome.position.set(0, 0.26, 0);
      const pom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.14), hwLightMat);
      pom.position.set(0, 0.35, 0);
      headGroup.add(cuff, dome, pom);
    } else if (hwStyle === 'wizard_hat') {
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.84), hwMat);
      brim.position.set(0, 0.22, 0);
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.07, 0.54),
        new THREE.MeshLambertMaterial({ color: '#fbbf24' })
      );
      band.position.set(0, 0.27, 0);
      const midCone = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.42), hwMat);
      midCone.position.set(0, 0.41, -0.02);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), hwTrimMat);
      tip.position.set(0, 0.58, -0.08);
      tip.rotation.x = -0.25;
      headGroup.add(brim, band, midCone, tip);
    } else if (hwStyle === 'kitsune_mask') {
      const foxGroup = new THREE.Group();
      foxGroup.position.set(0.20, 0.22, 0.18);
      foxGroup.rotation.set(-0.22, 0.35, -0.18);
      const maskBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.24, 0.08),
        new THREE.MeshLambertMaterial({ color: '#f8fafc' })
      );
      const maskRed = new THREE.MeshLambertMaterial({ color: hwColor });
      const earL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.06), maskRed);
      earL.position.set(-0.10, 0.15, 0);
      const earR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.06), maskRed);
      earR.position.set(0.10, 0.15, 0);
      const eyeSlotL = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.03, 0.02),
        new THREE.MeshLambertMaterial({ color: '#111827' })
      );
      eyeSlotL.position.set(-0.07, 0.02, 0.04);
      const eyeSlotR = eyeSlotL.clone();
      eyeSlotR.position.set(0.07, 0.02, 0.04);
      const mark = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.02), maskRed);
      mark.position.set(0, 0.06, 0.04);
      foxGroup.add(maskBase, earL, earR, eyeSlotL, eyeSlotR, mark);
      headGroup.add(foxGroup);
    } else if (hwStyle === 'kasa') {
      const kasaCol = skin.headwearColor && skin.headwearColor !== '#dc2626' ? skin.headwearColor : '#d6b26f';
      const kasaMat = new THREE.MeshLambertMaterial({ color: kasaCol });
      const kasaRimMat = new THREE.MeshLambertMaterial({ color: adjustHex(kasaCol, -24) });
      const ring1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.92), kasaRimMat);
      ring1.position.set(0, 0.23, 0);
      const ring2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.68), kasaMat);
      ring2.position.set(0, 0.30, 0);
      const peak = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.36), kasaMat);
      peak.position.set(0, 0.38, 0);
      headGroup.add(ring1, ring2, peak);
    } else if (hwStyle === 'flower_crown') {
      const vineMat = new THREE.MeshLambertMaterial({ color: '#4ade80' });
      const flowerMat1 = new THREE.MeshLambertMaterial({ color: hwColor });
      const flowerMat2 = new THREE.MeshLambertMaterial({ color: '#fef08a' });
      const vine = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.55), vineMat);
      vine.position.set(0, 0.19, 0);
      headGroup.add(vine);
      const posList: [number, number][] = [
        [-0.20, 0.28],
        [0, 0.28],
        [0.20, 0.28],
        [-0.28, 0],
        [0.28, 0],
        [0, -0.28]
      ];
      posList.forEach(([fx, fz], idx) => {
        const fl = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.09, 0.09),
          idx % 2 === 0 ? flowerMat1 : flowerMat2
        );
        fl.position.set(fx, 0.22, fz);
        headGroup.add(fl);
      });
    } else if (hwStyle === 'headphones') {
      const bandTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.14), hwTrimMat);
      bandTop.position.set(0, 0.28, 0);
      const cupL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.22), hwMat);
      cupL.position.set(-0.29, 0.0, 0);
      const cupR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.22), hwMat);
      cupR.position.set(0.29, 0.0, 0);
      headGroup.add(bandTop, cupL, cupR);
    } else if (hwStyle === 'cat_ears') {
      const earInnerMat = new THREE.MeshLambertMaterial({ color: '#f9a8d4' });
      const earL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), hwMat);
      earL.position.set(-0.18, 0.30, 0.04);
      earL.rotation.z = 0.16;
      const inL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.02), earInnerMat);
      inL.position.set(-0.18, 0.29, 0.082);
      inL.rotation.z = 0.16;
      const earR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), hwMat);
      earR.position.set(0.18, 0.30, 0.04);
      earR.rotation.z = -0.16;
      const inR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.02), earInnerMat);
      inR.position.set(0.18, 0.29, 0.082);
      inR.rotation.z = -0.16;
      headGroup.add(earL, inL, earR, inR);
    }
  }

  root.add(headGroup);

  // 2. Torso (sleeker feminine cut for female characters)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 1.04;
  bodyGroup.name = 'player_body';

  const torsoW = isFemale ? 0.45 : 0.5;
  const torsoD = isFemale ? 0.25 : 0.28;
  const torsoMesh = new THREE.Mesh(
    new THREE.BoxGeometry(torsoW, 0.72, torsoD),
    buildTorsoMaterials(skin)
  );
  bodyGroup.add(torsoMesh);

  // Realistic clothed 3D chest contour only (jacket/tunic fabric)
  if (skin.accessories?.hasRealisticBust) {
    const bustMat = new THREE.MeshStandardMaterial({
      color: skin.shirtColor,
      roughness: 0.65,
      metalness: 0.05
    });
    const bustGeom = new THREE.SphereGeometry(0.105, 16, 12);

    const bustL = new THREE.Mesh(bustGeom, bustMat);
    bustL.scale.set(1.02, 0.92, 0.85);
    bustL.position.set(-0.105, 0.14, 0.105);
    bodyGroup.add(bustL);

    const bustR = new THREE.Mesh(bustGeom, bustMat);
    bustR.scale.set(1.02, 0.92, 0.85);
    bustR.position.set(0.105, 0.14, 0.105);
    bodyGroup.add(bustR);

    const sternumBridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), bustMat);
    sternumBridge.position.set(0, 0.14, 0.115);
    bodyGroup.add(sternumBridge);
  }

  // 3D Hoodie Hood folded behind collar
  if (skin.bodyStyle === 'hoodie') {
    const hoodMat = new THREE.MeshLambertMaterial({ color: adjustHex(skin.shirtColor, -14) });
    const hoodFold = new THREE.Mesh(new THREE.BoxGeometry(torsoW - 0.02, 0.14, 0.14), hoodMat);
    hoodFold.position.set(0, 0.30, -(torsoD / 2 + 0.05));
    bodyGroup.add(hoodFold);
  }

  // Modest flared skirt / dress / kimono / hakama lower hem
  if (hasSkirt) {
    const isMaleKimono = skin.bodyStyle === 'kimono_male';
    const skirtHeight = isKimono ? 0.36 : 0.27;
    const skirtY = isKimono ? -0.44 : -0.40;
    const skirtW = isMaleKimono ? torsoW + 0.06 : 0.50;
    const skirtMesh = new THREE.Mesh(
      new THREE.BoxGeometry(skirtW, skirtHeight, torsoD + 0.04),
      buildSkirtMaterials(skin)
    );
    skirtMesh.position.set(0, skirtY, 0);
    bodyGroup.add(skirtMesh);
  }

  // Kimono back obi bow (Taiko/butterfly obi bow for female kimono, sleek kaku-obi knot for male)
  if (isKimono) {
    const obiCol = skin.accentColor || '#be185d';
    const obiMat = new THREE.MeshLambertMaterial({ color: obiCol });
    const obiCordMat = new THREE.MeshLambertMaterial({ color: adjustHex(obiCol, 32) });
    if (skin.bodyStyle === 'kimono_male') {
      const knot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), obiMat);
      knot.position.set(0, -0.18, -(torsoD / 2 + 0.025));
      bodyGroup.add(knot);
    } else {
      const obiKnot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.08), obiMat);
      obiKnot.position.set(0, -0.18, -(torsoD / 2 + 0.035));
      const obiRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.09), obiCordMat);
      obiRibbon.position.set(0, -0.18, -(torsoD / 2 + 0.038));
      bodyGroup.add(obiKnot, obiRibbon);
    }
  }

  // 3D Outerwear Layer (Jacket, Trench Coat, Japanese Haori, Knit Cardigan)
  const owStyle = skin.outerwearStyle;
  if (owStyle && owStyle !== 'none') {
    const owCol = skin.outerwearColor || '#1e293b';
    const owMat = new THREE.MeshLambertMaterial({ color: owCol });
    const owTrimMat = new THREE.MeshLambertMaterial({ color: adjustHex(owCol, 28) });
    const isTrench = owStyle === 'trench';
    const isHaori = owStyle === 'haori';
    const isCardigan = owStyle === 'cardigan';
    const coatH = isTrench ? 0.94 : isHaori ? 0.78 : 0.73;
    const coatY = isTrench ? -0.11 : isHaori ? -0.04 : 0;
    const panelW = isHaori ? 0.15 : 0.135;
    const frontX = torsoW / 2 - panelW / 2 + 0.025;
    const coatZFront = torsoD / 2 + 0.015;
    const coatZBack = -(torsoD / 2 + 0.018);

    const panelL = new THREE.Mesh(new THREE.BoxGeometry(panelW, coatH, 0.045), owMat);
    panelL.position.set(-frontX, coatY, coatZFront);
    const panelR = new THREE.Mesh(new THREE.BoxGeometry(panelW, coatH, 0.045), owMat);
    panelR.position.set(frontX, coatY, coatZFront);
    const backCoat = new THREE.Mesh(new THREE.BoxGeometry(torsoW + 0.05, coatH, 0.04), owMat);
    backCoat.position.set(0, coatY, coatZBack);
    const sideCoatL = new THREE.Mesh(new THREE.BoxGeometry(0.04, coatH, torsoD + 0.04), owMat);
    sideCoatL.position.set(-(torsoW / 2 + 0.015), coatY, 0);
    const sideCoatR = new THREE.Mesh(new THREE.BoxGeometry(0.04, coatH, torsoD + 0.04), owMat);
    sideCoatR.position.set(torsoW / 2 + 0.015, coatY, 0);
    bodyGroup.add(panelL, panelR, backCoat, sideCoatL, sideCoatR);

    if (isHaori) {
      // Decorative traditional haori-himo front clasp cord
      const cord = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.045, 0.03),
        new THREE.MeshLambertMaterial({ color: '#f8fafc' })
      );
      cord.position.set(0, 0.14, coatZFront + 0.02);
      bodyGroup.add(cord);
    } else if (isCardigan) {
      // Cozy vertical rib trim + button dots
      const btnMat = new THREE.MeshLambertMaterial({ color: '#fef3c7' });
      [0.08, -0.04, -0.16].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), btnMat);
        btn.position.set(frontX - 0.03, by, coatZFront + 0.024);
        bodyGroup.add(btn);
      });
    } else {
      // Popped collar rim
      const collar = new THREE.Mesh(new THREE.BoxGeometry(torsoW + 0.06, 0.08, torsoD + 0.05), owTrimMat);
      collar.position.set(0, 0.34, -0.01);
      bodyGroup.add(collar);
    }
  }

  // Scarf Neck Accessory
  if (skin.accessories?.hasScarf) {
    const scMat = new THREE.MeshLambertMaterial({
      color: skin.accessories.scarfColor || skin.accentColor || '#e11d48'
    });
    const neckWrap = new THREE.Mesh(new THREE.BoxGeometry(torsoW + 0.07, 0.11, torsoD + 0.09), scMat);
    neckWrap.position.set(0, 0.34, 0.01);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.05), scMat);
    tail.position.set(0.10, 0.18, torsoD / 2 + 0.045);
    bodyGroup.add(neckWrap, tail);
  }

  // Explorer Backpack
  if (skin.accessories?.hasBackpack) {
    const bpCol = skin.accessories.backpackColor || '#854d0e';
    const bpMat = new THREE.MeshLambertMaterial({ color: bpCol });
    const bpTrim = new THREE.MeshLambertMaterial({ color: adjustHex(bpCol, 28) });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), bpMat);
    pack.position.set(0, 0.06, -(torsoD / 2 + 0.09));
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.04), bpTrim);
    pocket.position.set(0, -0.06, -(torsoD / 2 + 0.17));
    bodyGroup.add(pack, pocket);
  }

  // Deluxe Accessories for Torso and Back (Cape & Reactor / Emblem)
  if (skin.accessories?.hasCape) {
    const capeColor = skin.accessories.capeColor || skin.accentColor || '#ffd700';
    const capeMat = createPixelMat(8, 14, (ctx) => {
      fillShadedNoise(ctx, 0, 0, 8, 14, capeColor, 12, 120);
      ctx.fillStyle = adjustHex(capeColor, 32);
      ctx.fillRect(0, 0, 8, 1);
      ctx.fillRect(0, 13, 8, 1);
      ctx.fillStyle = skin.accentColor || '#ffd700';
      ctx.fillRect(3, 3, 2, 7);
      ctx.fillRect(2, 5, 4, 2);
    });
    const capeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.82, 0.03), capeMat);
    capeMesh.position.set(
      0,
      -0.05,
      (isFemale ? -0.175 : -0.16) - (skin.accessories?.hasBackpack ? 0.15 : 0)
    );
    capeMesh.rotation.x = 0.1;
    capeMesh.name = 'deluxe_cape';
    bodyGroup.add(capeMesh);
  }

  // Deluxe Chest Core / Reactor (skip bulky glowing cube on modest feminine dresses unless tech)
  if (skin.accessories?.glowColor && !isFemale) {
    const glowMat = new THREE.MeshBasicMaterial({ color: skin.accessories.glowColor });
    const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.02), glowMat);
    coreMesh.position.set(0, 0.1, 0.145);
    bodyGroup.add(coreMesh);
  }

  // Seraphim Six Feathered Wings & Spinning Ophanim Wheel (Pure 3D procedural voxels)
  if (skin.accessories?.hasSeraphWings) {
    const featherWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.25,
      roughness: 0.4
    });
    const featherCrimsonMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.28,
      roughness: 0.42
    });
    const wingGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.22
    });

    const buildSeraphWing = (side: -1 | 1, tier: 'top' | 'mid' | 'low') => {
      const wingPivot = new THREE.Group();
      wingPivot.name = `seraph_wing_${tier}_${side < 0 ? 'l' : 'r'}`;

      const scaleFactor = tier === 'top' ? 1.05 : tier === 'mid' ? 0.92 : 0.78;
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(0.62 * scaleFactor, 0.065, 0.05),
        wingGoldMat
      );
      spine.position.set(side * 0.31 * scaleFactor, 0, 0);
      wingPivot.add(spine);

      const featherCount = tier === 'top' ? 6 : 5;
      for (let i = 0; i < featherCount; i++) {
        const ratio = i / (featherCount - 1);
        const fHeight = (0.38 - ratio * 0.14) * scaleFactor;
        const feather = new THREE.Mesh(
          new THREE.BoxGeometry(0.11 * scaleFactor, fHeight, 0.032),
          i % 2 === 0 ? featherWhiteMat : featherCrimsonMat
        );
        feather.position.set(
          side * (0.14 + i * 0.105) * scaleFactor,
          -fHeight * 0.44,
          -0.015
        );
        feather.rotation.z = side * (0.12 + ratio * 0.22);
        wingPivot.add(feather);
      }

      if (tier === 'top') {
        wingPivot.position.set(side * 0.16, 0.25, -0.17);
        wingPivot.rotation.set(-0.18, side * -0.32, side * 0.42);
      } else if (tier === 'mid') {
        wingPivot.position.set(side * 0.16, 0.08, -0.185);
        wingPivot.rotation.set(-0.12, side * -0.38, side * 0.04);
      } else {
        wingPivot.position.set(side * 0.14, -0.09, -0.17);
        wingPivot.rotation.set(-0.08, side * -0.34, side * -0.36);
      }
      wingPivot.userData.baseRotY = wingPivot.rotation.y;
      wingPivot.userData.baseRotZ = wingPivot.rotation.z;
      return wingPivot;
    };

    bodyGroup.add(
      buildSeraphWing(-1, 'top'),
      buildSeraphWing(1, 'top'),
      buildSeraphWing(-1, 'mid'),
      buildSeraphWing(1, 'mid'),
      buildSeraphWing(-1, 'low'),
      buildSeraphWing(1, 'low')
    );
  }

  if (skin.accessories?.hasOphanimWheel) {
    const ophanimGroup = new THREE.Group();
    ophanimGroup.name = 'seraph_ophanim';
    ophanimGroup.position.set(0, 0.14, -0.25);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      metalness: 0.78,
      roughness: 0.2
    });
    const gemMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.024, 6, 24), ringMat);
    ophanimGroup.add(rimMesh);

    const jewelGeom = new THREE.OctahedronGeometry(0.046, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const jewel = new THREE.Mesh(jewelGeom, gemMat);
      jewel.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0);
      ophanimGroup.add(jewel);
    }
    bodyGroup.add(ophanimGroup);
  }

  root.add(bodyGroup);

  // Head Accessories (Halo/Tiara, Rabbit Ears, Hair Ribbon, Visor, Glasses, Horns)
  if (skin.accessories?.hasCrown) {
    const crownMat = new THREE.MeshLambertMaterial({
      color: skin.accessories.glowColor || '#e0f2fe'
    });
    const haloMesh = new THREE.Mesh(
      new THREE.TorusGeometry(isFemale ? 0.22 : 0.24, isFemale ? 0.024 : 0.035, 8, 16),
      crownMat
    );
    haloMesh.rotation.x = Math.PI / 2;
    haloMesh.position.set(0, 0.36, 0);
    haloMesh.name = 'deluxe_halo';
    headGroup.add(haloMesh);
  }

  if (skin.accessories?.hasRabbitEars) {
    const outerEarMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const innerEarMat = new THREE.MeshLambertMaterial({ color: 0xf9a8d4 });

    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.07), outerEarMat);
    earL.position.set(-0.13, 0.39, 0.02);
    earL.rotation.z = 0.12;
    headGroup.add(earL);

    const innerL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.24, 0.015), innerEarMat);
    innerL.position.set(-0.13, 0.38, 0.058);
    innerL.rotation.z = 0.12;
    headGroup.add(innerL);

    const earR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.07), outerEarMat);
    earR.position.set(0.13, 0.39, 0.02);
    earR.rotation.z = -0.12;
    headGroup.add(earR);

    const innerR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.24, 0.015), innerEarMat);
    innerR.position.set(0.13, 0.38, 0.058);
    innerR.rotation.z = -0.12;
    headGroup.add(innerR);
  }

  if (skin.accessories?.hasHairRibbon && skin.hairStyle !== 'twintails') {
    const ribMat = new THREE.MeshLambertMaterial({
      color: skin.accessories.ribbonColor || '#f472b6'
    });
    const bowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), ribMat);
    if (skin.hairStyle === 'ponytail') {
      bowMesh.position.set(0, 0.02, -0.28);
    } else {
      bowMesh.position.set(0.23, 0.18, 0.16);
      bowMesh.rotation.z = -0.25;
    }
    headGroup.add(bowMesh);
  }

  if (skin.accessories?.hasGlasses) {
    const frameMat = new THREE.MeshLambertMaterial({ color: '#111827' });
    const lensMat = new THREE.MeshLambertMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.45
    });
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.10, 0.03), frameMat);
    rimL.position.set(-0.12, -0.02, 0.26);
    const rimR = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.10, 0.03), frameMat);
    rimR.position.set(0.12, -0.02, 0.26);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.03), frameMat);
    bridge.position.set(0, -0.01, 0.26);
    const glassL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.015), lensMat);
    glassL.position.set(-0.12, -0.02, 0.27);
    const glassR = glassL.clone();
    glassR.position.set(0.12, -0.02, 0.27);
    headGroup.add(rimL, rimR, bridge, glassL, glassR);
  }

  if (skin.accessories?.hasVisor) {
    const visorMat = new THREE.MeshBasicMaterial({
      color: skin.accessories.visorColor || '#00e5ff'
    });
    const visorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.035), visorMat);
    visorMesh.position.set(0, 0.0, 0.258);
    visorMesh.name = 'deluxe_visor';
    headGroup.add(visorMesh);
  }

  if (skin.accessories?.hasHorns) {
    const hornMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
    const hornL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), hornMat);
    hornL.position.set(-0.25, 0.32, 0.05);
    hornL.rotation.z = 0.35;
    headGroup.add(hornL);

    const hornR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), hornMat);
    hornR.position.set(0.25, 0.32, 0.05);
    hornR.rotation.z = -0.35;
    headGroup.add(hornR);
  }

  // 3. Left & Right Arms (All feminine characters use slim 3-pixel-equivalent arms!)
  const armW = isFemale ? 0.165 : 0.21;
  const armD = isFemale ? 0.185 : 0.21;
  const armOffset = isFemale ? 0.325 : 0.36;
  const hasKimonoSleeves = isKimono || skin.outerwearStyle === 'haori';
  const kimonoSleeveColor =
    skin.outerwearStyle === 'haori'
      ? skin.outerwearColor || skin.shirtColor
      : skin.shirtColor;

  const armLGroup = new THREE.Group();
  armLGroup.position.set(-armOffset, 1.04, 0);
  armLGroup.name = 'arm_l';
  const armLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(armW, 0.72, armD),
    buildArmMaterials(skin, 1)
  );
  armLGroup.add(armLMesh);
  if (hasKimonoSleeves) {
    const sodeMat = new THREE.MeshLambertMaterial({ color: kimonoSleeveColor });
    const sodeL = new THREE.Mesh(
      new THREE.BoxGeometry(armW + 0.03, 0.44, armD + 0.11),
      sodeMat
    );
    sodeL.position.set(0, -0.02, -0.03);
    armLGroup.add(sodeL);
  }
  if (skin.accessories?.hasShoulderPads) {
    const padMat = new THREE.MeshLambertMaterial({
      color: skin.accessories.shoulderColor || skin.accentColor || '#ffd700'
    });
    const padL = new THREE.Mesh(
      new THREE.BoxGeometry(isFemale ? 0.21 : 0.26, 0.13, isFemale ? 0.22 : 0.26),
      padMat
    );
    padL.position.y = 0.32;
    armLGroup.add(padL);
  }
  root.add(armLGroup);

  const armRGroup = new THREE.Group();
  armRGroup.position.set(armOffset, 1.04, 0);
  armRGroup.name = 'arm_r';
  const armRMesh = new THREE.Mesh(
    new THREE.BoxGeometry(armW, 0.72, armD),
    buildArmMaterials(skin, 2)
  );
  armRGroup.add(armRMesh);
  if (hasKimonoSleeves) {
    const sodeMat = new THREE.MeshLambertMaterial({ color: kimonoSleeveColor });
    const sodeR = new THREE.Mesh(
      new THREE.BoxGeometry(armW + 0.03, 0.44, armD + 0.11),
      sodeMat
    );
    sodeR.position.set(0, -0.02, -0.03);
    armRGroup.add(sodeR);
  }
  if (skin.accessories?.hasShoulderPads) {
    const padMat = new THREE.MeshLambertMaterial({
      color: skin.accessories.shoulderColor || skin.accentColor || '#ffd700'
    });
    const padR = new THREE.Mesh(
      new THREE.BoxGeometry(isFemale ? 0.21 : 0.26, 0.13, isFemale ? 0.22 : 0.26),
      padMat
    );
    padR.position.y = 0.32;
    armRGroup.add(padR);
  }
  root.add(armRGroup);

  // 4. Left & Right Legs (Slimmer feminine cut for female skins)
  const legW = isFemale ? 0.215 : 0.24;
  const legOffset = isFemale ? 0.112 : 0.125;

  const legLGroup = new THREE.Group();
  legLGroup.position.set(-legOffset, 0.34, 0);
  legLGroup.name = 'leg_l';
  const legLMesh = new THREE.Mesh(
    new THREE.BoxGeometry(legW, 0.68, legW),
    buildLegMaterials(skin, 1)
  );
  legLGroup.add(legLMesh);
  root.add(legLGroup);

  const legRGroup = new THREE.Group();
  legRGroup.position.set(legOffset, 0.34, 0);
  legRGroup.name = 'leg_r';
  const legRMesh = new THREE.Mesh(
    new THREE.BoxGeometry(legW, 0.68, legW),
    buildLegMaterials(skin, 2)
  );
  legRGroup.add(legRMesh);
  root.add(legRGroup);

  return root;
}

function getArmorMaterialStyle(material?: string): { color: number; metalness: number; roughness: number; emissive: number; emissiveIntensity: number } {
  switch (material) {
    case 'diamond':
      return { color: 0x22d3ee, metalness: 0.45, roughness: 0.22, emissive: 0x06b6d4, emissiveIntensity: 0.16 };
    case 'iron':
      return { color: 0xd1d5db, metalness: 0.55, roughness: 0.32, emissive: 0x000000, emissiveIntensity: 0 };
    case 'gold':
      return { color: 0xfbbf24, metalness: 0.65, roughness: 0.25, emissive: 0x92400e, emissiveIntensity: 0.1 };
    case 'leather':
    default:
      return { color: 0x8d5524, metalness: 0.05, roughness: 0.78, emissive: 0x000000, emissiveIntensity: 0 };
  }
}

export function applyArmorToPlayerModel(
  root: THREE.Group,
  armorSlots?: (InventoryItem | null)[] | null
) {
  if (!root) return;

  // Dispose & remove existing armor overlay meshes
  const toRemove: { parent: THREE.Object3D; child: THREE.Object3D }[] = [];
  root.traverse((obj) => {
    if (obj.userData?.isArmorOverlay && obj.parent) {
      toRemove.push({ parent: obj.parent, child: obj });
    }
  });
  for (const { parent, child } of toRemove) {
    parent.remove(child);
    child.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry?.dispose();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => m?.dispose());
      }
    });
  }

  if (!armorSlots || armorSlots.length === 0) return;

  const [helmet, chestplate, leggings, boots] = armorSlots;

  const makeArmorMat = (item: InventoryItem, shadeOffset = 0) => {
    const style = getArmorMaterialStyle(item.armorMaterial);
    const baseCol = new THREE.Color(item.iconColor || style.color);
    if (shadeOffset !== 0) {
      baseCol.offsetHSL(0, 0, shadeOffset);
    }
    return new THREE.MeshStandardMaterial({
      color: baseCol,
      metalness: style.metalness,
      roughness: style.roughness,
      emissive: style.emissive,
      emissiveIntensity: style.emissiveIntensity
    });
  };

  const tagOverlay = (obj: THREE.Object3D) => {
    obj.userData.isArmorOverlay = true;
    obj.traverse((c) => {
      c.userData.isArmorOverlay = true;
    });
  };

  const isSeraphimBoss = Boolean(root.userData?.isSeraphimBossSkin);

  // 1. Helmet on player_head (or Boss 'head' when using Seraphim Boss skin)
  const headGroup = isSeraphimBoss
    ? root.getObjectByName('head')
    : root.getObjectByName('player_head');
  const existingDeluxeHalo = headGroup?.getObjectByName('deluxe_halo');
  if (existingDeluxeHalo) {
    existingDeluxeHalo.visible = true;
  }

  if (helmet && headGroup) {
    if (helmet.id === 'seraphim_halo_helmet') {
      // Hide skin-native halo while wearing the Seraphim Halo Helmet so rings don't overlap
      if (existingDeluxeHalo) {
        existingDeluxeHalo.visible = false;
      }

      const haloRoot = new THREE.Group();
      haloRoot.name = 'seraphim_helmet_halo';
      const baseY = isSeraphimBoss ? 0.88 : 0.42;
      haloRoot.position.set(0, baseY, 0);
      haloRoot.userData.baseY = baseY;
      if (isSeraphimBoss) {
        haloRoot.scale.setScalar(1.35);
      }

      const outerGoldMat = new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.82,
        metalness: 0.78,
        roughness: 0.18
      });
      const innerLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
      const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

      // Outer spiked celestial halo ring (rotates in local XY after X-tilt)
      const outerPivot = new THREE.Group();
      outerPivot.name = 'seraph_halo_outer';
      outerPivot.rotation.x = Math.PI / 2;

      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.024, 8, 28),
        outerGoldMat
      );
      outerPivot.add(outerRing);

      const rayGeom = new THREE.ConeGeometry(0.026, 0.11, 4);
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const ray = new THREE.Mesh(rayGeom, outerGoldMat);
        ray.position.set(Math.cos(angle) * 0.37, Math.sin(angle) * 0.37, 0);
        ray.rotation.z = angle - Math.PI / 2;
        outerPivot.add(ray);
      }
      haloRoot.add(outerPivot);

      // Inner counter-spinning pure radiance ring
      const innerPivot = new THREE.Group();
      innerPivot.name = 'seraph_halo_inner';
      innerPivot.rotation.x = Math.PI / 2;
      const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.015, 8, 24),
        innerLightMat
      );
      innerPivot.add(innerRing);
      haloRoot.add(innerPivot);

      // Orbiting faceted starlight motes around the halo
      const motesPivot = new THREE.Group();
      motesPivot.name = 'seraph_halo_motes';
      const moteGeom = new THREE.OctahedronGeometry(0.036, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const mote = new THREE.Mesh(moteGeom, i % 2 === 0 ? innerLightMat : sparkMat);
        mote.position.set(Math.cos(a) * 0.38, Math.sin(a * 2) * 0.035, Math.sin(a) * 0.38);
        motesPivot.add(mote);
      }
      haloRoot.add(motesPivot);

      tagOverlay(haloRoot);
      headGroup.add(haloRoot);
    } else if (!isSeraphimBoss) {
      const helmetGroup = new THREE.Group();
      const hMat = makeArmorMat(helmet, 0.02);
      const rimMat = makeArmorMat(helmet, -0.08);
      // Cap over top, back, left & right leaving face visible
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.55), hMat);
      crown.position.set(0, 0.21, 0);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.44, 0.08), rimMat);
      back.position.set(0, -0.02, -0.24);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.54), rimMat);
      sideL.position.set(-0.25, 0.02, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.54), rimMat);
      sideR.position.set(0.25, 0.02, 0);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.06), hMat);
      brow.position.set(0, 0.15, 0.245);
      const noseGuard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.10, 0.05), rimMat);
      noseGuard.position.set(0, 0.07, 0.255);
      helmetGroup.add(crown, back, sideL, sideR, brow, noseGuard);
      tagOverlay(helmetGroup);
      headGroup.add(helmetGroup);
    }
  }

  // Keep the sculpted 3D Seraphim Boss silhouette pure without boxy Steve armor plates
  if (isSeraphimBoss) return;

  // 2. Chestplate on player_body + upper shoulder caps on arm_l / arm_r
  const bodyGroup = root.getObjectByName('player_body');
  const armLGroup = root.getObjectByName('arm_l');
  const armRGroup = root.getObjectByName('arm_r');
  if (chestplate && bodyGroup) {
    const cMat = makeArmorMat(chestplate, 0);
    const trimMat = makeArmorMat(chestplate, -0.09);
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.33), cMat);
    chestPlate.position.set(0, 0, 0);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.10, 0.35), trimMat);
    trim.position.set(0, -0.28, 0);
    const chestGroup = new THREE.Group();
    chestGroup.add(chestPlate, trim);
    tagOverlay(chestGroup);
    bodyGroup.add(chestGroup);

    if (armLGroup) {
      const shoulderL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.25), cMat);
      shoulderL.position.set(0, 0.24, 0);
      tagOverlay(shoulderL);
      armLGroup.add(shoulderL);
    }
    if (armRGroup) {
      const shoulderR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.25), cMat);
      shoulderR.position.set(0, 0.24, 0);
      tagOverlay(shoulderR);
      armRGroup.add(shoulderR);
    }
  }

  // 3. Leggings on player_body lower waist + upper leg_l / leg_r
  const legLGroup = root.getObjectByName('leg_l');
  const legRGroup = root.getObjectByName('leg_r');
  if (leggings) {
    const lMat = makeArmorMat(leggings, -0.02);
    if (bodyGroup) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.31), lMat);
      belt.position.set(0, -0.34, 0);
      tagOverlay(belt);
      bodyGroup.add(belt);
    }
    if (legLGroup) {
      const legGuardL = new THREE.Mesh(new THREE.BoxGeometry(0.265, 0.44, 0.265), lMat);
      legGuardL.position.set(0, 0.12, 0);
      tagOverlay(legGuardL);
      legLGroup.add(legGuardL);
    }
    if (legRGroup) {
      const legGuardR = new THREE.Mesh(new THREE.BoxGeometry(0.265, 0.44, 0.265), lMat);
      legGuardR.position.set(0, 0.12, 0);
      tagOverlay(legGuardR);
      legRGroup.add(legGuardR);
    }
  }

  // 4. Boots on lower leg_l / leg_r
  if (boots) {
    const bMat = makeArmorMat(boots, -0.06);
    if (legLGroup) {
      const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.29), bMat);
      bootL.position.set(0, -0.24, 0.01);
      tagOverlay(bootL);
      legLGroup.add(bootL);
    }
    if (legRGroup) {
      const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.29), bMat);
      bootR.position.set(0, -0.24, 0.01);
      tagOverlay(bootR);
      legRGroup.add(bootR);
    }
  }
}

/**
 * Shared real-time animation loop for Seraphim Halo Helmet, skin halo, cape, six wings & Ophanim wheel.
 * Used both in 3rd-person gameplay and Character3DPreview showcase.
 */
export function animatePlayerVisualAccessories(root: THREE.Object3D | null | undefined, elapsed: number) {
  if (!root) return;

  const seraphimInner = root.getObjectByName('seraphim_model_inner');
  if (seraphimInner) {
    seraphimInner.position.y = 0.06 + Math.sin(elapsed * 2.4) * 0.045;
    animateSeraphimBossModel(seraphimInner, elapsed, false);
  }

  const cape = root.getObjectByName('deluxe_cape');
  if (cape) {
    cape.rotation.x = 0.12 + Math.sin(elapsed * 2.2) * 0.05;
  }

  const deluxeHalo = root.getObjectByName('deluxe_halo');
  if (deluxeHalo && deluxeHalo.visible) {
    deluxeHalo.rotation.z = elapsed * 0.85;
    deluxeHalo.position.y = 0.38 + Math.sin(elapsed * 2.5) * 0.025;
  }

  const seraphimHalo = root.getObjectByName('seraphim_helmet_halo');
  if (seraphimHalo) {
    const baseY = typeof seraphimHalo.userData?.baseY === 'number' ? seraphimHalo.userData.baseY : 0.42;
    seraphimHalo.position.y = baseY + Math.sin(elapsed * 2.8) * 0.032;
    seraphimHalo.rotation.z = Math.sin(elapsed * 1.45) * 0.06;
    seraphimHalo.rotation.x = Math.cos(elapsed * 1.15) * 0.05;

    const outer = seraphimHalo.getObjectByName('seraph_halo_outer');
    if (outer) {
      outer.rotation.z = elapsed * 1.35;
    }
    const inner = seraphimHalo.getObjectByName('seraph_halo_inner');
    if (inner) {
      inner.rotation.z = -elapsed * 2.05;
    }
    const motes = seraphimHalo.getObjectByName('seraph_halo_motes');
    if (motes) {
      motes.rotation.y = elapsed * 2.4;
      motes.position.y = Math.sin(elapsed * 3.6) * 0.015;
    }
  }

  const ophanim = root.getObjectByName('seraph_ophanim');
  if (ophanim) {
    ophanim.rotation.z = elapsed * 1.15;
    const pulse = 0.98 + Math.sin(elapsed * 2.6) * 0.04;
    ophanim.scale.set(pulse, pulse, 1);
  }

  const wingSpecs: Array<{ name: string; side: -1 | 1; phaseOffset: number; ampY: number; ampZ: number }> = [
    { name: 'seraph_wing_top_l', side: -1, phaseOffset: 0, ampY: 0.14, ampZ: 0.08 },
    { name: 'seraph_wing_top_r', side: 1, phaseOffset: 0, ampY: 0.14, ampZ: 0.08 },
    { name: 'seraph_wing_mid_l', side: -1, phaseOffset: 0.65, ampY: 0.12, ampZ: 0.07 },
    { name: 'seraph_wing_mid_r', side: 1, phaseOffset: 0.65, ampY: 0.12, ampZ: 0.07 },
    { name: 'seraph_wing_low_l', side: -1, phaseOffset: 1.3, ampY: 0.10, ampZ: 0.06 },
    { name: 'seraph_wing_low_r', side: 1, phaseOffset: 1.3, ampY: 0.10, ampZ: 0.06 }
  ];
  for (const w of wingSpecs) {
    const obj = root.getObjectByName(w.name);
    if (!obj) continue;
    const baseY = typeof obj.userData.baseRotY === 'number' ? obj.userData.baseRotY : w.side * -0.34;
    const baseZ = typeof obj.userData.baseRotZ === 'number' ? obj.userData.baseRotZ : 0;
    const wave = Math.sin(elapsed * 3.1 + w.phaseOffset);
    obj.rotation.y = baseY + w.side * wave * w.ampY;
    obj.rotation.z = baseZ + w.side * wave * w.ampZ;
  }
}


