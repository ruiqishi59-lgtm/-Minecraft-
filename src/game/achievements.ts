export type AchievementCategory = 'basics' | 'building' | 'mining' | 'crafting' | 'adventure';

export type AchievementRarity = 'bronze' | 'silver' | 'gold' | 'diamond' | 'mythic';

export interface AchievementProgressStats {
  blocksPlaced: number;
  blocksMined: number;
  mobsDefeated: number;
  itemsCrafted: number;
  mealsEaten: number;
  tradesCompleted: number;
}

export type AchievementStatKey = keyof AchievementProgressStats;

export interface AchievementDefinition {
  id: string;
  order: number;
  title: string;
  badgeTitle: string;
  description: string;
  hint: string;
  icon: string;
  category: AchievementCategory;
  categoryLabel: string;
  rarity: AchievementRarity;
  rarityLabel: string;
  statKey?: AchievementStatKey;
  targetValue?: number;
}

export interface AchievementStorageState {
  unlockedAt: Record<string, string>;
  stats: AchievementProgressStats;
  pinnedBadgeIds: string[];
}

export const ACHIEVEMENTS_STORAGE_KEY = 'pirate_minecraft_achievements_v1';

export const DEFAULT_ACHIEVEMENT_STATS: AchievementProgressStats = {
  blocksPlaced: 0,
  blocksMined: 0,
  mobsDefeated: 0,
  itemsCrafted: 0,
  mealsEaten: 0,
  tradesCompleted: 0
};

export const ACHIEVEMENT_CATEGORIES: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: '全部成就' },
  { id: 'basics', label: '基礎生存' },
  { id: 'building', label: '建造工程' },
  { id: 'mining', label: '採礦挖掘' },
  { id: 'crafting', label: '合成鍛造' },
  { id: 'adventure', label: '冒險戰鬥' }
];

export const ACHIEVEMENT_RARITY_META: Record<
  AchievementRarity,
  {
    label: string;
    frameHex: string;
    highlightHex: string;
    bgHex: string;
    textClass: string;
    borderClass: string;
  }
> = {
  bronze: {
    label: '青銅徽章',
    frameHex: '#b46938',
    highlightHex: '#e29e68',
    bgHex: '#2f1e12',
    textClass: 'text-amber-400',
    borderClass: 'border-[#92562d]'
  },
  silver: {
    label: '白銀徽章',
    frameHex: '#94a3b8',
    highlightHex: '#e2e8f0',
    bgHex: '#1f252d',
    textClass: 'text-slate-200',
    borderClass: 'border-[#64748b]'
  },
  gold: {
    label: '黃金徽章',
    frameHex: '#eab308',
    highlightHex: '#fef08a',
    bgHex: '#33280c',
    textClass: 'text-amber-300',
    borderClass: 'border-[#a16207]'
  },
  diamond: {
    label: '鑽石徽章',
    frameHex: '#22d3ee',
    highlightHex: '#cffafe',
    bgHex: '#0d2b36',
    textClass: 'text-cyan-300',
    borderClass: 'border-[#0891b2]'
  },
  mythic: {
    label: '神話徽章',
    frameHex: '#c084fc',
    highlightHex: '#f5d0fe',
    bgHex: '#2b153d',
    textClass: 'text-purple-300',
    borderClass: 'border-[#9333ea]'
  }
};

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'enter_world',
    order: 1,
    title: '冒險啟程',
    badgeTitle: '初踏方塊徽章',
    description: '進入任意一個方塊世界並開始探索。',
    hint: '從世界選單選擇或建立一個世界並進入遊玩',
    icon: '🧭',
    category: 'basics',
    categoryLabel: '基礎生存',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'get_wood',
    order: 2,
    title: '採集木材',
    badgeTitle: '林間伐木徽章',
    description: '砍伐橡木或蒼穹原木，取得第一批木材。',
    hint: '對準樹木原木長按左鍵（或觸控挖掘鍵）砍伐',
    icon: '🪵',
    category: 'basics',
    categoryLabel: '基礎生存',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'craft_planks',
    order: 3,
    title: '原木加工',
    badgeTitle: '木工職人徽章',
    description: '將採集到的原木加工合成為橡木木板。',
    hint: '按 E 開啟背包合成介面製作橡木木板',
    icon: '🪚',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'craft_table',
    order: 4,
    title: '製作工作台',
    badgeTitle: '工匠台階徽章',
    description: '用 4 個木板合成工作台，解鎖 3×3 進階合成。',
    hint: '在合成介面使用 4 個橡木木板合成工作台',
    icon: '🛠️',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'first_build',
    order: 5,
    title: '小小建築師',
    badgeTitle: '首磚見習徽章',
    description: '在 3D 世界中親手放置第一個方塊。',
    hint: '選取快捷欄方塊並點擊右鍵（或觸控放置鍵）',
    icon: '🧱',
    category: 'building',
    categoryLabel: '建造工程',
    rarity: 'bronze',
    rarityLabel: '青銅徽章',
    statKey: 'blocksPlaced',
    targetValue: 1
  },
  {
    id: 'light_bearer',
    order: 6,
    title: '點亮微光',
    badgeTitle: '守夜提燈徽章',
    description: '放置火把或燈籠，在黑暗中點亮安全光源。',
    hint: '在世界放置一根火把、燈籠或海晶燈',
    icon: '🏮',
    category: 'building',
    categoryLabel: '建造工程',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'home_sweet_home',
    order: 7,
    title: '溫暖家園',
    badgeTitle: '避風港灣徽章',
    description: '為自己的據點安放木門或床鋪，打造溫馨小屋。',
    hint: '親手放置橡木門或任意顏色的床鋪',
    icon: '🏠',
    category: 'building',
    categoryLabel: '建造工程',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'builder_apprentice',
    order: 8,
    title: '巧手工匠',
    badgeTitle: '銀匠構築徽章',
    description: '在冒險與創造中累計親手建造放置 25 個方塊。',
    hint: '持續建造建築、牆面或橋樑達 25 格方塊',
    icon: '🏗️',
    category: 'building',
    categoryLabel: '建造工程',
    rarity: 'silver',
    rarityLabel: '白銀徽章',
    statKey: 'blocksPlaced',
    targetValue: 25
  },
  {
    id: 'master_architect',
    order: 9,
    title: '建築宗師',
    badgeTitle: '黃金天工徽章',
    description: '累計放置 100 個方塊，樹立屬於你的地標奇觀！',
    hint: '在任意世界累計放置達 100 個方塊',
    icon: '🏰',
    category: 'building',
    categoryLabel: '建造工程',
    rarity: 'gold',
    rarityLabel: '黃金徽章',
    statKey: 'blocksPlaced',
    targetValue: 100
  },
  {
    id: 'eat_first_meal',
    order: 10,
    title: '美味補給',
    badgeTitle: '旅人餐食徽章',
    description: '享用第一份美味食物，補充冒險所需的飽食度。',
    hint: '手持蘋果、麵包或熟肉並長按進食補充飽食度',
    icon: '🍎',
    category: 'basics',
    categoryLabel: '基礎生存',
    rarity: 'bronze',
    rarityLabel: '青銅徽章',
    statKey: 'mealsEaten',
    targetValue: 1
  },
  {
    id: 'gourmet_explorer',
    order: 11,
    title: '美食探險家',
    badgeTitle: '饕餮遠征徽章',
    description: '在漫長旅途中累計享用 5 次食物保持最佳體力。',
    hint: '在生存冒險中累計進食 5 次任意食物',
    icon: '🍗',
    category: 'basics',
    categoryLabel: '基礎生存',
    rarity: 'silver',
    rarityLabel: '白銀徽章',
    statKey: 'mealsEaten',
    targetValue: 5
  },
  {
    id: 'craft_wood_pickaxe',
    order: 12,
    title: '開採時間到！',
    badgeTitle: '木鎬先鋒徽章',
    description: '利用木板與木棍製作出第一把木鎬。',
    hint: '先合成木棍，再以 3 個木板與 2 根木棍合成木鎬',
    icon: '⛏️',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'mine_stone',
    order: 13,
    title: '石器時代',
    badgeTitle: '采石學徒徽章',
    description: '使用鎬開採石頭或鵝卵石，收集石材資源。',
    hint: '手持木鎬或更高級的鎬挖掘岩石方塊',
    icon: '🪨',
    category: 'mining',
    categoryLabel: '採礦挖掘',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'craft_stone_pickaxe',
    order: 14,
    title: '升級工具',
    badgeTitle: '石鑿銀章',
    description: '用鵝卵石製作更堅固高效的石鎬。',
    hint: '在工作台使用 3 個鵝卵石與 2 根木棍製作石鎬',
    icon: '⚒️',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'craft_furnace',
    order: 15,
    title: '熾熱熔爐',
    badgeTitle: '煉金爐火徽章',
    description: '使用 8 個鵝卵石築造出耐火石質熔爐。',
    hint: '在工作台周圍擺滿 8 個鵝卵石合成石質熔爐',
    icon: '🔥',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'craft_chest',
    order: 16,
    title: '儲物大師',
    badgeTitle: '珍寶木箱徽章',
    description: '合成儲物箱，將戰利品與建材井然有序地收納。',
    hint: '在工作台以 8 個橡木木板合成一個儲物木箱',
    icon: '🧰',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'craft_sword',
    order: 17,
    title: '出擊時刻！',
    badgeTitle: '劍鋒出鞘徽章',
    description: '鍛造任意一把近戰長劍（木劍、石劍、鐵劍或鑽石劍）。',
    hint: '使用 2 個對應材料與 1 根木棍合成一把劍',
    icon: '⚔️',
    category: 'crafting',
    categoryLabel: '合成鍛造',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'mine_coal',
    order: 18,
    title: '黑暗中的光芒',
    badgeTitle: '煤脈探礦徽章',
    description: '深入岩層開採煤炭礦石，儲備燃料與火把原料。',
    hint: '使用木鎬以上工具挖掘帶有黑色斑點的煤炭礦石',
    icon: '🪨',
    category: 'mining',
    categoryLabel: '採礦挖掘',
    rarity: 'bronze',
    rarityLabel: '青銅徽章'
  },
  {
    id: 'mine_iron',
    order: 19,
    title: '獲得鐵礦',
    badgeTitle: '鋼鐵脈動徽章',
    description: '使用石鎬以上工具開採出珍貴的鐵礦石。',
    hint: '持有石鎬挖掘帶有橘褐色斑紋的鐵礦石',
    icon: '🪙',
    category: 'mining',
    categoryLabel: '採礦挖掘',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'mine_diamond',
    order: 20,
    title: '閃耀鑽石！',
    badgeTitle: '璀璨鑽石徽章',
    description: '挖掘稀有的晶藍鑽石礦石，邁向頂級裝備。',
    hint: '使用精煉鐵鎬以上工具深入地下開採鑽石礦石',
    icon: '💎',
    category: 'mining',
    categoryLabel: '採礦挖掘',
    rarity: 'diamond',
    rarityLabel: '鑽石徽章'
  },
  {
    id: 'mine_obsidian',
    order: 21,
    title: '黑曜石大師',
    badgeTitle: '紫晶堅壁徽章',
    description: '以鑽石鎬劈開極度堅硬的深紫黑曜石。',
    hint: '必須裝備鑽石鎬才能成功採收黑曜石',
    icon: '🟪',
    category: 'mining',
    categoryLabel: '採礦挖掘',
    rarity: 'diamond',
    rarityLabel: '鑽石徽章'
  },
  {
    id: 'monster_hunter',
    order: 22,
    title: '怪物獵人',
    badgeTitle: '破曉獵手徽章',
    description: '在戰鬥中擊敗第一隻生物或夜間怪物。',
    hint: '瞄準怪物並按左鍵揮劍或攻擊將其擊敗',
    icon: '🏹',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'silver',
    rarityLabel: '白銀徽章',
    statKey: 'mobsDefeated',
    targetValue: 1
  },
  {
    id: 'veteran_slayer',
    order: 23,
    title: '百戰勇者',
    badgeTitle: '鑽石戰魂徽章',
    description: '累計擊敗 10 隻怪物，成為守護世界和平的勇者！',
    hint: '持續在冒險中擊敗總計 10 隻生物或怪物',
    icon: '🛡️',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'diamond',
    rarityLabel: '鑽石徽章',
    statKey: 'mobsDefeated',
    targetValue: 10
  },
  {
    id: 'night_survivor',
    order: 24,
    title: '黎明守望',
    badgeTitle: '破曉榮耀金章',
    description: '安穩躺床熟睡至天亮，平安迎來全新清晨陽光。',
    hint: '在夜晚對著床鋪點擊右鍵睡覺直到天亮',
    icon: '🌅',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'gold',
    rarityLabel: '黃金徽章'
  },
  {
    id: 'sea_voyager',
    order: 25,
    title: '乘風破浪',
    badgeTitle: '遠洋舵手徽章',
    description: '親手駕駛小船、遊艇或豪華遊輪展開海上航行！',
    hint: '放置並右鍵登上任意木船、快艇或豪華海洋遊輪',
    icon: '⛵',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'silver',
    rarityLabel: '白銀徽章'
  },
  {
    id: 'speed_racer',
    order: 26,
    title: '極速狂飆',
    badgeTitle: '飆風渦輪金章',
    description: '坐進駕駛座發動極速超跑或警用跑車馳騁大地！',
    hint: '啟用跑車模組後放置並右鍵駕馭跑車',
    icon: '🏎️',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'gold',
    rarityLabel: '黃金徽章'
  },
  {
    id: 'villager_trade',
    order: 27,
    title: '精明商人',
    badgeTitle: '綠寶石商會徽章',
    description: '在村莊找到村民並完成一次物品交易。',
    hint: '對準村莊中的村民點擊右鍵開啟交易介面並兌換物品',
    icon: '💚',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'gold',
    rarityLabel: '黃金徽章',
    statKey: 'tradesCompleted',
    targetValue: 1
  },
  {
    id: 'visit_heaven',
    order: 28,
    title: '飛向天堂',
    badgeTitle: '蒼穹雲翼徽章',
    description: '穿越雲端維度，親身踏入以太天堂世界。',
    hint: '選擇天堂維度世界或從選單切換前往天堂世界',
    icon: '☁️',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'diamond',
    rarityLabel: '鑽石徽章'
  },
  {
    id: 'slay_seraphim',
    order: 29,
    title: '天界征服者',
    badgeTitle: '熾天使神話徽章',
    description: '戰勝天堂守護 Boss「天界熾天使」，解除歸途封印。',
    hint: '在天堂世界擊敗天界熾天使 Boss',
    icon: '👑',
    category: 'adventure',
    categoryLabel: '冒險戰鬥',
    rarity: 'mythic',
    rarityLabel: '神話徽章'
  }
];

const ACHIEVEMENT_MAP = new Map<string, AchievementDefinition>(
  ACHIEVEMENTS.map((a) => [a.id, a])
);

export function getAchievementById(id: string): AchievementDefinition | undefined {
  return ACHIEVEMENT_MAP.get(id);
}

function sanitizeStats(rawStats?: Partial<AchievementProgressStats> | null): AchievementProgressStats {
  return {
    blocksPlaced: Math.max(0, Math.floor(Number(rawStats?.blocksPlaced) || 0)),
    blocksMined: Math.max(0, Math.floor(Number(rawStats?.blocksMined) || 0)),
    mobsDefeated: Math.max(0, Math.floor(Number(rawStats?.mobsDefeated) || 0)),
    itemsCrafted: Math.max(0, Math.floor(Number(rawStats?.itemsCrafted) || 0)),
    mealsEaten: Math.max(0, Math.floor(Number(rawStats?.mealsEaten) || 0)),
    tradesCompleted: Math.max(0, Math.floor(Number(rawStats?.tradesCompleted) || 0))
  };
}

function readStorageState(): AchievementStorageState {
  if (typeof window === 'undefined') {
    return { unlockedAt: {}, stats: { ...DEFAULT_ACHIEVEMENT_STATS }, pinnedBadgeIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) {
      return { unlockedAt: {}, stats: { ...DEFAULT_ACHIEVEMENT_STATS }, pinnedBadgeIds: [] };
    }
    const parsed = JSON.parse(raw) as Partial<AchievementStorageState>;
    if (!parsed || typeof parsed !== 'object') {
      return { unlockedAt: {}, stats: { ...DEFAULT_ACHIEVEMENT_STATS }, pinnedBadgeIds: [] };
    }
    const cleanUnlocked: Record<string, string> = {};
    if (parsed.unlockedAt && typeof parsed.unlockedAt === 'object') {
      for (const [k, v] of Object.entries(parsed.unlockedAt)) {
        if (ACHIEVEMENT_MAP.has(k) && typeof v === 'string') {
          cleanUnlocked[k] = v;
        }
      }
    }
    const cleanStats = sanitizeStats(parsed.stats);
    // Backfill milestone stats if previously unlocked before stats tracking existed
    if (cleanUnlocked['first_build'] && cleanStats.blocksPlaced < 1) {
      cleanStats.blocksPlaced = 1;
    }
    if (cleanUnlocked['monster_hunter'] && cleanStats.mobsDefeated < 1) {
      cleanStats.mobsDefeated = 1;
    }
    if (cleanUnlocked['villager_trade'] && cleanStats.tradesCompleted < 1) {
      cleanStats.tradesCompleted = 1;
    }

    const cleanPinned = Array.isArray(parsed.pinnedBadgeIds)
      ? Array.from(
          new Set(
            parsed.pinnedBadgeIds.filter(
              (id): id is string => typeof id === 'string' && Boolean(cleanUnlocked[id])
            )
          )
        ).slice(0, 3)
      : [];

    return {
      unlockedAt: cleanUnlocked,
      stats: cleanStats,
      pinnedBadgeIds: cleanPinned
    };
  } catch {
    return { unlockedAt: {}, stats: { ...DEFAULT_ACHIEVEMENT_STATS }, pinnedBadgeIds: [] };
  }
}

function writeStorageState(state: AchievementStorageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

type Listener = (state: AchievementStorageState) => void;

class AchievementManager {
  private state: AchievementStorageState = readStorageState();
  private listeners = new Set<Listener>();

  getState(): AchievementStorageState {
    return {
      unlockedAt: { ...this.state.unlockedAt },
      stats: { ...this.state.stats },
      pinnedBadgeIds: [...this.state.pinnedBadgeIds]
    };
  }

  getProgress(): { unlocked: number; total: number } {
    return {
      unlocked: Object.keys(this.state.unlockedAt).length,
      total: ACHIEVEMENTS.length
    };
  }

  getStatProgress(ach: AchievementDefinition): { current: number; target: number } | null {
    if (!ach.statKey || !ach.targetValue) return null;
    const isUnlocked = Boolean(this.state.unlockedAt[ach.id]);
    const rawVal = this.state.stats[ach.statKey] || 0;
    const current = isUnlocked ? Math.max(rawVal, ach.targetValue) : Math.min(rawVal, ach.targetValue);
    return { current, target: ach.targetValue };
  }

  isUnlocked(id: string): boolean {
    return Boolean(this.state.unlockedAt[id]);
  }

  getUnlockedAt(id: string): string | null {
    return this.state.unlockedAt[id] || null;
  }

  unlock(id: string): { newlyUnlocked: boolean; achievement: AchievementDefinition | null } {
    const def = ACHIEVEMENT_MAP.get(id) || null;
    if (!def) {
      return { newlyUnlocked: false, achievement: null };
    }
    if (this.state.unlockedAt[id]) {
      return { newlyUnlocked: false, achievement: def };
    }
    const nextPinned = [...this.state.pinnedBadgeIds];
    if (nextPinned.length < 3 && !nextPinned.includes(id)) {
      nextPinned.push(id);
    }
    this.state = {
      unlockedAt: {
        ...this.state.unlockedAt,
        [id]: new Date().toISOString()
      },
      stats: { ...this.state.stats },
      pinnedBadgeIds: nextPinned
    };
    writeStorageState(this.state);
    this.notify();
    return { newlyUnlocked: true, achievement: def };
  }

  recordProgress(statKey: AchievementStatKey, delta: number = 1): AchievementDefinition[] {
    if (delta <= 0) return [];
    const nextValue = (this.state.stats[statKey] || 0) + delta;
    const nextStats: AchievementProgressStats = {
      ...this.state.stats,
      [statKey]: nextValue
    };
    const nowIso = new Date().toISOString();
    const nextUnlocked = { ...this.state.unlockedAt };
    const nextPinned = [...this.state.pinnedBadgeIds];
    const newlyUnlockedList: AchievementDefinition[] = [];

    for (const ach of ACHIEVEMENTS) {
      if (ach.statKey === statKey && ach.targetValue && nextValue >= ach.targetValue && !nextUnlocked[ach.id]) {
        nextUnlocked[ach.id] = nowIso;
        newlyUnlockedList.push(ach);
        if (nextPinned.length < 3 && !nextPinned.includes(ach.id)) {
          nextPinned.push(ach.id);
        }
      }
    }

    this.state = {
      unlockedAt: nextUnlocked,
      stats: nextStats,
      pinnedBadgeIds: nextPinned
    };
    writeStorageState(this.state);
    this.notify();
    return newlyUnlockedList;
  }

  togglePinBadge(id: string): boolean {
    if (!this.state.unlockedAt[id]) return false;
    const exists = this.state.pinnedBadgeIds.includes(id);
    let nextPinned: string[];
    if (exists) {
      nextPinned = this.state.pinnedBadgeIds.filter((b) => b !== id);
    } else if (this.state.pinnedBadgeIds.length >= 3) {
      nextPinned = [...this.state.pinnedBadgeIds.slice(1), id];
    } else {
      nextPinned = [...this.state.pinnedBadgeIds, id];
    }
    this.state = {
      ...this.state,
      pinnedBadgeIds: nextPinned
    };
    writeStorageState(this.state);
    this.notify();
    return !exists;
  }

  resetAll(): void {
    this.state = {
      unlockedAt: {},
      stats: { ...DEFAULT_ACHIEVEMENT_STATS },
      pinnedBadgeIds: []
    };
    writeStorageState(this.state);
    this.notify();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }
}

export const achievementManager = new AchievementManager();

export function mapMinedBlockToAchievementIds(blockType: string, dropItemId?: string | null): string[] {
  const ids: string[] = [];
  if (blockType === 'wood' || blockType === 'aether_wood' || dropItemId === 'wood') {
    ids.push('get_wood');
  }
  if (blockType === 'stone' || blockType === 'cobblestone' || dropItemId === 'cobblestone') {
    ids.push('mine_stone');
  }
  if (blockType === 'coal_ore' || dropItemId === 'coal') {
    ids.push('mine_coal');
  }
  if (blockType === 'iron_ore' || dropItemId === 'iron_ore') {
    ids.push('mine_iron');
  }
  if (blockType === 'diamond_ore' || dropItemId === 'diamond') {
    ids.push('mine_diamond');
  }
  if (blockType === 'obsidian' || dropItemId === 'obsidian') {
    ids.push('mine_obsidian');
  }
  return ids;
}

export function mapPlacedBlockToAchievementIds(blockType: string): string[] {
  const ids: string[] = [];
  if (
    blockType === 'torch' ||
    blockType === 'lantern' ||
    blockType === 'jack_o_lantern' ||
    blockType === 'sea_lantern'
  ) {
    ids.push('light_bearer');
  }
  if (
    blockType === 'door_oak' ||
    blockType === 'bed_red' ||
    blockType === 'bed_blue' ||
    blockType === 'bed_white'
  ) {
    ids.push('home_sweet_home');
  }
  return ids;
}

export function mapCraftedItemToAchievementIds(itemId: string): string[] {
  const ids: string[] = [];
  if (itemId === 'planks') ids.push('craft_planks');
  if (itemId === 'crafting_table') ids.push('craft_table');
  if (itemId === 'wood_pickaxe') ids.push('craft_wood_pickaxe');
  if (itemId === 'stone_pickaxe') ids.push('craft_stone_pickaxe');
  if (itemId === 'furnace') ids.push('craft_furnace');
  if (itemId === 'chest') ids.push('craft_chest');
  if (
    itemId === 'wood_sword' ||
    itemId === 'stone_sword' ||
    itemId === 'iron_sword' ||
    itemId === 'diamond_sword'
  ) {
    ids.push('craft_sword');
  }
  return ids;
}
