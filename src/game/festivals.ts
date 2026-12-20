import { BlockType } from '../types';

export type FestivalId =
  | 'new_year'
  | 'lunar_new_year'
  | 'lantern_valentine'
  | 'spring_sakura'
  | 'dragon_boat'
  | 'qixi'
  | 'mid_autumn'
  | 'halloween'
  | 'thanksgiving'
  | 'christmas';

export interface FestivalBlockReward {
  id: BlockType;
  name: string;
  count: number;
}

export interface FestivalDefinition {
  id: FestivalId;
  name: string;
  englishName: string;
  emoji: string;
  tagline: string;
  description: string;
  bannerGradient: string;
  accentHex: string;
  borderClass: string;
  featuredSkinId: string;
  featuredSkinName: string;
  featuredBlocks: FestivalBlockReward[];
  dailyGiftMinecoins: number;
  eventFreeCoins: number;
  missionHint: string;
  dateHint: string;
}

export interface FestivalResolution {
  activeFestival: FestivalDefinition;
  isExactWindow: boolean;
  daysRemainingInWindow: number;
  nextFestival: FestivalDefinition;
  daysUntilNext: number;
  currentDateLabel: string;
  allFestivals: FestivalDefinition[];
}

export const FESTIVALS: FestivalDefinition[] = [
  {
    id: 'new_year',
    name: '元旦跨年慶典',
    englishName: 'New Year Celebration',
    emoji: '🎆',
    tagline: '新年新氣象・煙火與慶典積木登場',
    description: '跨年煙火照亮盜版體素天際！登入即可領取跨年免費方塊幣與冬季禮物方塊。',
    bannerGradient: 'from-indigo-950 via-amber-950 to-stone-900',
    accentHex: '#fbbf24',
    borderClass: 'border-amber-400',
    featuredSkinId: 'lunar_dragon_emperor',
    featuredSkinName: '新春金龍賀歲袍',
    featuredBlocks: [
      { id: 'festival_lantern_red', name: '新春大紅燈籠', count: 8 },
      { id: 'christmas_gift_block', name: '驚喜禮物盒', count: 8 }
    ],
    dailyGiftMinecoins: 300,
    eventFreeCoins: 500,
    missionHint: '於跨年期間進入世界並放置節日燈籠方塊慶祝新年！',
    dateHint: '12/31 – 01/04'
  },
  {
    id: 'lunar_new_year',
    name: '農曆春節・新春納福',
    englishName: 'Lunar New Year',
    emoji: '🧧',
    tagline: '龍騰盛世・大紅燈籠高高掛',
    description: '喜氣洋洋的東方新春慶典！市集限時推出「新春金龍賀歲袍」與會發光的「新春大紅燈籠」方塊。',
    bannerGradient: 'from-red-950 via-amber-950 to-stone-900',
    accentHex: '#ef4444',
    borderClass: 'border-red-400',
    featuredSkinId: 'lunar_dragon_emperor',
    featuredSkinName: '新春金龍賀歲袍',
    featuredBlocks: [
      { id: 'festival_lantern_red', name: '新春大紅燈籠', count: 16 },
      { id: 'turkey_feast_block', name: '金秋賀歲禮箱', count: 6 }
    ],
    dailyGiftMinecoins: 388,
    eventFreeCoins: 688,
    missionHint: '點亮村莊與家園的新春大紅燈籠，迎來一整年的好運！',
    dateHint: '農曆正月初一前後'
  },
  {
    id: 'lantern_valentine',
    name: '元宵燈會・浪漫佳節',
    englishName: 'Lantern & Valentine',
    emoji: '🏮',
    tagline: '花燈如晝・粉櫻與暖燈點亮夜空',
    description: '元宵節與情人節雙節同慶！融合紅燈籠與春櫻花瓣建材，打造最浪漫的方塊街景。',
    bannerGradient: 'from-rose-950 via-pink-950 to-stone-900',
    accentHex: '#f472b6',
    borderClass: 'border-pink-400',
    featuredSkinId: 'sakura_kimono_spirit',
    featuredSkinName: '春櫻和服少女',
    featuredBlocks: [
      { id: 'festival_lantern_red', name: '節慶紅燈籠', count: 12 },
      { id: 'sakura_blossom_block', name: '春櫻落花方塊', count: 12 }
    ],
    dailyGiftMinecoins: 300,
    eventFreeCoins: 520,
    missionHint: '用紅燈籠與櫻花方塊建造浪漫燈會長廊！',
    dateHint: '02/12 – 02/16'
  },
  {
    id: 'spring_sakura',
    name: '春櫻踏青・春日花祭',
    englishName: 'Spring Sakura Festival',
    emoji: '🌸',
    tagline: '櫻吹雪降臨・限定春櫻方塊與和服造型',
    description: '春季限定櫻花盛開！在方塊市集領取粉嫩的「春櫻落花方塊」與「春櫻和服少女」造型。',
    bannerGradient: 'from-pink-950 via-rose-900 to-stone-900',
    accentHex: '#f9a8d4',
    borderClass: 'border-pink-400',
    featuredSkinId: 'sakura_kimono_spirit',
    featuredSkinName: '春櫻和服少女',
    featuredBlocks: [
      { id: 'sakura_blossom_block', name: '春櫻落花方塊', count: 24 }
    ],
    dailyGiftMinecoins: 280,
    eventFreeCoins: 450,
    missionHint: '於世界山丘種下春櫻方塊，打造夢幻和風庭園！',
    dateHint: '04/01 – 04/08'
  },
  {
    id: 'dragon_boat',
    name: '端午龍舟慶典',
    englishName: 'Dragon Boat Festival',
    emoji: '🐉',
    tagline: '競渡破浪・金龍賀歲袍限時返場',
    description: '熱血端午佳節！探索海洋河川，並以金龍賀歲造型與紅燈籠點綴你的水上基地。',
    bannerGradient: 'from-emerald-950 via-teal-950 to-stone-900',
    accentHex: '#34d399',
    borderClass: 'border-emerald-400',
    featuredSkinId: 'lunar_dragon_emperor',
    featuredSkinName: '新春金龍賀歲袍',
    featuredBlocks: [
      { id: 'festival_lantern_red', name: '慶典大紅燈籠', count: 10 },
      { id: 'turkey_feast_block', name: '節日豐收禮箱', count: 10 }
    ],
    dailyGiftMinecoins: 300,
    eventFreeCoins: 500,
    missionHint: '在水域旁搭建屬於你的端午龍舟碼頭！',
    dateHint: '農曆五月初五前後'
  },
  {
    id: 'qixi',
    name: '七夕星語・銀河夜',
    englishName: 'Qixi Starlight Night',
    emoji: '🌌',
    tagline: '星空與櫻花・浪漫節慶方塊組登場',
    description: '七夕星河橫跨方塊世界夜空！解鎖限定月兔仙使、春櫻方塊與暖光燈籠。',
    bannerGradient: 'from-violet-950 via-indigo-950 to-stone-900',
    accentHex: '#a78bfa',
    borderClass: 'border-violet-400',
    featuredSkinId: 'sakura_kimono_spirit',
    featuredSkinName: '春櫻和服少女',
    featuredBlocks: [
      { id: 'sakura_blossom_block', name: '春櫻落花方塊', count: 16 },
      { id: 'festival_lantern_red', name: '星夜祈願燈籠', count: 8 }
    ],
    dailyGiftMinecoins: 300,
    eventFreeCoins: 520,
    missionHint: '在高處雲端蓋一座觀星台迎接七夕夜色！',
    dateHint: '農曆七月初七前後'
  },
  {
    id: 'mid_autumn',
    name: '中秋月圓・玉兔賞月夜',
    englishName: 'Mid-Autumn Moon Festival',
    emoji: '🌕',
    tagline: '皓月當空・中秋玉兔仙子降臨',
    description: '花好月圓人團圓！推出限定「中秋玉兔仙子」造型與節慶紅燈籠、豐收禮箱方塊。',
    bannerGradient: 'from-amber-950 via-indigo-950 to-stone-900',
    accentHex: '#fde047',
    borderClass: 'border-yellow-400',
    featuredSkinId: 'moon_rabbit_guardian',
    featuredSkinName: '中秋玉兔仙子',
    featuredBlocks: [
      { id: 'festival_lantern_red', name: '中秋團圓燈籠', count: 12 },
      { id: 'turkey_feast_block', name: '月餅豐收禮箱', count: 8 }
    ],
    dailyGiftMinecoins: 350,
    eventFreeCoins: 600,
    missionHint: '換上玉兔月神使造型並在夜色下點亮團圓紅燈籠！',
    dateHint: '農曆八月十五前後'
  },
  {
    id: 'halloween',
    name: '萬聖節驚魂夜',
    englishName: 'Halloween Spookfest',
    emoji: '🎃',
    tagline: '不給糖就搗蛋・南瓜燈與幽靈騎士來襲',
    description: '夜幕降臨！萬聖限定發光「萬聖南瓜燈」方塊與「萬聖南瓜幽靈騎士」限定造型震撼登場！',
    bannerGradient: 'from-orange-950 via-purple-950 to-stone-950',
    accentHex: '#f97316',
    borderClass: 'border-orange-500',
    featuredSkinId: 'halloween_pumpkin_knight',
    featuredSkinName: '萬聖南瓜幽靈騎士',
    featuredBlocks: [
      { id: 'jack_o_lantern', name: '萬聖發光南瓜燈', count: 16 }
    ],
    dailyGiftMinecoins: 350,
    eventFreeCoins: 666,
    missionHint: '於夜晚安置發光南瓜燈照亮冒險路徑並對抗怪物！',
    dateHint: '10/24 – 11/01'
  },
  {
    id: 'thanksgiving',
    name: '感恩豐收節',
    englishName: 'Thanksgiving Harvest',
    emoji: '🦃',
    tagline: '金秋收成・感恩豐收禮箱與主廚造型限時開放',
    description: '感謝每一位喜愛 盜版Rickie -2015 與 @Rickie-2015 的冒險家！立即領取感恩豐收主廚專屬優惠與「感恩豐收金秋禮箱」節日方塊！',
    bannerGradient: 'from-amber-950 via-orange-950 to-stone-900',
    accentHex: '#f59e0b',
    borderClass: 'border-amber-400',
    featuredSkinId: 'thanksgiving_harvest_chef',
    featuredSkinName: '感恩豐收金秋主廚',
    featuredBlocks: [
      { id: 'turkey_feast_block', name: '感恩豐收金秋禮箱', count: 16 },
      { id: 'jack_o_lantern', name: '秋收南瓜燈', count: 8 }
    ],
    dailyGiftMinecoins: 400,
    eventFreeCoins: 600,
    missionHint: '領取免費感恩豐收禮箱方塊，建造溫馨金秋農莊與宴會廳！',
    dateHint: '11/21 – 11/29'
  },
  {
    id: 'christmas',
    name: '聖誕雪夜奇蹟',
    englishName: 'Winter Christmas Miracle',
    emoji: '🎄',
    tagline: '鈴聲響起・聖誕老人造型與彩燈聖誕樹方塊',
    description: '銀白雪夜降臨體素世界！限時推出「聖誕老人禮物使者」造型、「聖誕驚喜禮物盒」與發光「冬青彩燈雪杉」方塊！',
    bannerGradient: 'from-emerald-950 via-red-950 to-stone-900',
    accentHex: '#22c55e',
    borderClass: 'border-emerald-400',
    featuredSkinId: 'christmas_santa_claus',
    featuredSkinName: '聖誕老人禮物使者',
    featuredBlocks: [
      { id: 'christmas_gift_block', name: '聖誕驚喜禮物盒', count: 16 },
      { id: 'festive_tree_leaves', name: '冬青彩燈雪杉', count: 16 }
    ],
    dailyGiftMinecoins: 500,
    eventFreeCoins: 800,
    missionHint: '用冬青彩燈雪杉與禮物盒方塊堆出閃閃發亮的聖誕樹！',
    dateHint: '12/15 – 12/25'
  }
];

// Minimum full rest days required after one event ends before the next begins
export const POST_EVENT_COOLDOWN_DAYS = 5;

interface FestivalWindowSpec {
  festivalId: FestivalId;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  year?: number;
}

interface ResolvedFestivalWindow {
  festivalId: FestivalId;
  start: Date;
  end: Date;
}

// Accurate annual festival calendar covering 2025-2030 (solar + lunar conversions)
const YEARLY_MOVABLE_WINDOWS: FestivalWindowSpec[] = [
  // Lunar New Year
  { festivalId: 'lunar_new_year', year: 2025, startMonth: 1, startDay: 26, endMonth: 2, endDay: 5 },
  { festivalId: 'lunar_new_year', year: 2026, startMonth: 2, startDay: 14, endMonth: 2, endDay: 22 },
  { festivalId: 'lunar_new_year', year: 2027, startMonth: 2, startDay: 3, endMonth: 2, endDay: 11 },
  { festivalId: 'lunar_new_year', year: 2028, startMonth: 1, startDay: 23, endMonth: 2, endDay: 1 },
  { festivalId: 'lunar_new_year', year: 2029, startMonth: 2, startDay: 10, endMonth: 2, endDay: 18 },
  { festivalId: 'lunar_new_year', year: 2030, startMonth: 1, startDay: 31, endMonth: 2, endDay: 8 },
  // Dragon Boat
  { festivalId: 'dragon_boat', year: 2025, startMonth: 5, startDay: 29, endMonth: 6, endDay: 2 },
  { festivalId: 'dragon_boat', year: 2026, startMonth: 6, startDay: 16, endMonth: 6, endDay: 22 },
  { festivalId: 'dragon_boat', year: 2027, startMonth: 6, startDay: 6, endMonth: 6, endDay: 12 },
  { festivalId: 'dragon_boat', year: 2028, startMonth: 5, startDay: 25, endMonth: 5, endDay: 31 },
  { festivalId: 'dragon_boat', year: 2029, startMonth: 6, startDay: 13, endMonth: 6, endDay: 19 },
  { festivalId: 'dragon_boat', year: 2030, startMonth: 6, startDay: 2, endMonth: 6, endDay: 8 },
  // Qixi
  { festivalId: 'qixi', year: 2025, startMonth: 8, startDay: 26, endMonth: 8, endDay: 31 },
  { festivalId: 'qixi', year: 2026, startMonth: 8, startDay: 16, endMonth: 8, endDay: 22 },
  { festivalId: 'qixi', year: 2027, startMonth: 8, startDay: 6, endMonth: 8, endDay: 11 },
  { festivalId: 'qixi', year: 2028, startMonth: 8, startDay: 24, endMonth: 8, endDay: 29 },
  { festivalId: 'qixi', year: 2029, startMonth: 8, startDay: 13, endMonth: 8, endDay: 18 },
  { festivalId: 'qixi', year: 2030, startMonth: 8, startDay: 3, endMonth: 8, endDay: 8 },
  // Mid-Autumn
  { festivalId: 'mid_autumn', year: 2025, startMonth: 10, startDay: 3, endMonth: 10, endDay: 9 },
  { festivalId: 'mid_autumn', year: 2026, startMonth: 9, startDay: 22, endMonth: 9, endDay: 28 },
  { festivalId: 'mid_autumn', year: 2027, startMonth: 9, startDay: 12, endMonth: 9, endDay: 18 },
  { festivalId: 'mid_autumn', year: 2028, startMonth: 9, startDay: 30, endMonth: 10, endDay: 6 },
  { festivalId: 'mid_autumn', year: 2029, startMonth: 9, startDay: 19, endMonth: 9, endDay: 25 },
  { festivalId: 'mid_autumn', year: 2030, startMonth: 9, startDay: 9, endMonth: 9, endDay: 15 }
];

function getThanksgivingDateForYear(year: number): Date {
  // 4th Thursday of November
  const nov1 = new Date(year, 10, 1);
  const dayOfWeek = nov1.getDay(); // 0=Sun..4=Thu
  const firstThursday = 1 + ((4 - dayOfWeek + 7) % 7);
  const fourthThursday = firstThursday + 21;
  return new Date(year, 10, fourthThursday);
}

function getRawWindowsForYear(year: number): ResolvedFestivalWindow[] {
  const tg = getThanksgivingDateForYear(year);
  const tgStart = new Date(tg.getFullYear(), tg.getMonth(), tg.getDate() - 4);
  const tgEnd = new Date(tg.getFullYear(), tg.getMonth(), tg.getDate() + 4, 23, 59, 59);

  const list: ResolvedFestivalWindow[] = [
    {
      festivalId: 'new_year',
      start: new Date(year, 11, 31),
      end: new Date(year + 1, 0, 4, 23, 59, 59)
    },
    {
      festivalId: 'lantern_valentine',
      start: new Date(year, 1, 12),
      end: new Date(year, 1, 16, 23, 59, 59)
    },
    {
      festivalId: 'spring_sakura',
      start: new Date(year, 3, 1),
      end: new Date(year, 3, 8, 23, 59, 59)
    },
    {
      festivalId: 'halloween',
      start: new Date(year, 9, 24),
      end: new Date(year, 10, 1, 23, 59, 59)
    },
    {
      festivalId: 'thanksgiving',
      start: tgStart,
      end: tgEnd
    },
    {
      festivalId: 'christmas',
      start: new Date(year, 11, 15),
      end: new Date(year, 11, 25, 23, 59, 59)
    }
  ];

  for (const w of YEARLY_MOVABLE_WINDOWS) {
    if (w.year === year) {
      list.push({
        festivalId: w.festivalId,
        start: new Date(year, w.startMonth - 1, w.startDay),
        end: new Date(year, w.endMonth - 1, w.endDay, 23, 59, 59)
      });
    }
  }

  return list;
}

/**
 * Ensures at least POST_EVENT_COOLDOWN_DAYS full calendar days separate
 * the end of one festival and the start of the next (prevents back-to-back
 * or overlapping events, such as Christmas->New Year or Lunar New Year->Lantern).
 */
function buildCooldownSeparatedWindows(centerYear: number): ResolvedFestivalWindow[] {
  const raw = [
    ...getRawWindowsForYear(centerYear - 1),
    ...getRawWindowsForYear(centerYear),
    ...getRawWindowsForYear(centerYear + 1)
  ].sort((a, b) => a.start.getTime() - b.start.getTime());

  const spaced: ResolvedFestivalWindow[] = [];

  for (const w of raw) {
    const startMid = new Date(w.start.getFullYear(), w.start.getMonth(), w.start.getDate());
    const endMid = new Date(w.end.getFullYear(), w.end.getMonth(), w.end.getDate());
    const durationDays = Math.max(
      1,
      Math.round((endMid.getTime() - startMid.getTime()) / (1000 * 60 * 60 * 24))
    );

    if (spaced.length > 0) {
      const prev = spaced[spaced.length - 1];
      const earliestStart = new Date(
        prev.end.getFullYear(),
        prev.end.getMonth(),
        prev.end.getDate() + 1 + POST_EVENT_COOLDOWN_DAYS
      );

      if (startMid.getTime() < earliestStart.getTime()) {
        const shiftedStart = earliestStart;
        const shiftedEnd = new Date(
          shiftedStart.getFullYear(),
          shiftedStart.getMonth(),
          shiftedStart.getDate() + durationDays,
          23,
          59,
          59
        );
        spaced.push({
          festivalId: w.festivalId,
          start: shiftedStart,
          end: shiftedEnd
        });
        continue;
      }
    }

    spaced.push({
      festivalId: w.festivalId,
      start: startMid,
      end: new Date(endMid.getFullYear(), endMid.getMonth(), endMid.getDate(), 23, 59, 59)
    });
  }

  return spaced;
}

export function getFestivalById(id: string): FestivalDefinition {
  return FESTIVALS.find((f) => f.id === id) || FESTIVALS[FESTIVALS.length - 2];
}

export function getCurrentFestivalInfo(nowInput?: Date): FestivalResolution {
  const now = nowInput ? new Date(nowInput.getTime()) : new Date();
  const year = now.getFullYear();
  const todayMidnight = new Date(year, now.getMonth(), now.getDate());

  const windows = buildCooldownSeparatedWindows(year);

  const activeWindow = windows.find(
    (w) => now.getTime() >= w.start.getTime() && now.getTime() <= w.end.getTime()
  );

  // Upcoming window strictly after now
  const nextWindow =
    windows.find((w) => w.start.getTime() > now.getTime()) ||
    windows[windows.length - 1];

  const msPerDay = 1000 * 60 * 60 * 24;
  const nextStartMid = new Date(
    nextWindow.start.getFullYear(),
    nextWindow.start.getMonth(),
    nextWindow.start.getDate()
  );
  const daysUntilNext = Math.max(
    1,
    Math.ceil((nextStartMid.getTime() - todayMidnight.getTime()) / msPerDay)
  );

  let activeFestival: FestivalDefinition;
  let isExactWindow = false;
  let daysRemainingInWindow = 0;

  if (activeWindow) {
    activeFestival = getFestivalById(activeWindow.festivalId);
    isExactWindow = true;
    daysRemainingInWindow = Math.max(
      1,
      Math.ceil((activeWindow.end.getTime() - now.getTime()) / msPerDay)
    );
  } else {
    // Between holidays (cooldown/off-season): keep reference to next upcoming festival metadata only
    activeFestival = getFestivalById(nextWindow.festivalId);
    isExactWindow = false;
    daysRemainingInWindow = daysUntilNext;
  }

  const nextFestival = getFestivalById(nextWindow.festivalId);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');

  return {
    activeFestival,
    isExactWindow,
    daysRemainingInWindow,
    nextFestival,
    daysUntilNext,
    currentDateLabel: `${y}/${m}/${d}`,
    allFestivals: FESTIVALS
  };
}

// ==========================================
// Persistent Festival Gift & Block Delivery
// ==========================================
const FESTIVAL_CLAIMS_KEY = 'pirate_minecraft_festival_claims_v1';
const FESTIVAL_BLOCKS_QUEUE_KEY = 'pirate_minecraft_festival_blocks_v1';

export function hasClaimedFestivalEventGift(festivalId: FestivalId, date = new Date()): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(FESTIVAL_CLAIMS_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, boolean>;
    const key = `${date.getFullYear()}_${festivalId}`;
    return Boolean(map[key]);
  } catch {
    return false;
  }
}

export function markFestivalEventGiftClaimed(festivalId: FestivalId, date = new Date()): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(FESTIVAL_CLAIMS_KEY);
    const map: Record<string, boolean> = raw ? JSON.parse(raw) : {};
    const key = `${date.getFullYear()}_${festivalId}`;
    map[key] = true;
    localStorage.setItem(FESTIVAL_CLAIMS_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent('festival_updated'));
  } catch {}
}

export interface PendingBlockGrant {
  id: BlockType;
  count: number;
}

export function getPendingFestivalBlocks(): PendingBlockGrant[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FESTIVAL_BLOCKS_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function queuePendingFestivalBlocks(grants: PendingBlockGrant[]): void {
  if (typeof window === 'undefined' || grants.length === 0) return;
  try {
    const current = getPendingFestivalBlocks();
    const merged = [...current];
    for (const grant of grants) {
      const existing = merged.find((item) => item.id === grant.id);
      if (existing) {
        existing.count += grant.count;
      } else {
        merged.push({ ...grant });
      }
    }
    localStorage.setItem(FESTIVAL_BLOCKS_QUEUE_KEY, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent('festival_updated'));
  } catch {}
}

export function clearPendingFestivalBlocks(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(FESTIVAL_BLOCKS_QUEUE_KEY);
    window.dispatchEvent(new CustomEvent('festival_updated'));
  } catch {}
}
