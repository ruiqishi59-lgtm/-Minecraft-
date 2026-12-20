import { BlockType, MarketplaceItem, TexturePackDefinition } from '../types';

function svgThumb(bg1: string, bg2: string, accent: string, emoji: string, label: string): string {
  const safeLabel = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240" viewBox="0 0 480 240">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="240" fill="url(#g)"/>
    <g opacity="0.18">
      <rect x="24" y="24" width="48" height="48" fill="${accent}"/>
      <rect x="84" y="24" width="48" height="48" fill="#ffffff"/>
      <rect x="348" y="156" width="48" height="48" fill="${accent}"/>
      <rect x="408" y="156" width="48" height="48" fill="#ffffff"/>
      <rect x="408" y="96" width="48" height="48" fill="${accent}"/>
    </g>
    <rect x="14" y="14" width="452" height="212" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity="0.5"/>
    <text x="240" y="114" text-anchor="middle" font-size="68">${emoji}</text>
    <text x="240" y="182" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-weight="bold" font-size="22">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const TEXTURE_PACKS: TexturePackDefinition[] = [
  {
    id: 'classic',
    name: '原版經典 (Classic Default)',
    description: '原汁原味的 盜版Rickie -2015 經典體素像素風格。',
    creator: 'Rickie-2015 Studio',
    icon: '🟩',
    style: 'classic'
  },
  {
    id: 'cartoon_anime',
    name: '動畫卡通幻想包 (Cartoon Anime Animated)',
    description: '將全體素方塊全面轉為平滑賽璐璐卡通描邊畫風，並為水流、岩漿、礦石星芒、櫻花與傳送門注入即時逐幀動畫！',
    creator: 'Anime Craft Studio',
    icon: '🎬',
    style: 'cartoon_anime'
  },
  {
    id: 'retro8bit',
    name: '復古 8-Bit (Retro 8-Bit Arcade)',
    description: '懷舊街機風格，鮮明的對比度與純淨的像素幾何。',
    creator: 'PixelCraft Studio',
    icon: '🕹️',
    style: 'retro8bit'
  },
  {
    id: 'celestial',
    name: '以太仙境光澤 (Celestial Glow HD)',
    description: '專為天堂以太世界設計，發光水晶、閃耀金葉與高彩雲海。',
    creator: 'Aether Team',
    icon: '✨',
    style: 'celestial'
  },
  {
    id: 'gothic',
    name: '暗黑中世紀 (Dark Gothic Medieval)',
    description: '沈穩厚重的黑石、厚重鵝卵石與神秘符文質感。',
    creator: 'Norse Craft Works',
    icon: '🛡️',
    style: 'gothic'
  }
];

export const UNLOCKED_MARKETPLACE_ITEMS_KEY = 'minecraft_unlocked_marketplace_items';

export const DEFAULT_UNLOCKED_MARKETPLACE_ITEMS: string[] = [
  'world_skyblock',
  'world_sakura_edo_castle',
  'skin_kawaii_neko'
];

export const EVENT_BLOCK_IDS: readonly BlockType[] = [
  'festival_lantern_red',
  'sakura_blossom_block',
  'jack_o_lantern',
  'turkey_feast_block',
  'christmas_gift_block',
  'festive_tree_leaves'
];

const EVENT_BLOCK_ID_SET = new Set<string>(EVENT_BLOCK_IDS);
export const CLAIMED_EVENT_BLOCKS_KEY = 'pirate_minecraft_claimed_event_blocks_v1';

export function isEventBlockId(blockId: string): boolean {
  return EVENT_BLOCK_ID_SET.has(blockId);
}

export function getUnlockedMarketplaceItems(): string[] {
  if (typeof window === 'undefined') return [...DEFAULT_UNLOCKED_MARKETPLACE_ITEMS];
  try {
    const saved = localStorage.getItem(UNLOCKED_MARKETPLACE_ITEMS_KEY);
    if (!saved) return [...DEFAULT_UNLOCKED_MARKETPLACE_ITEMS];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [...DEFAULT_UNLOCKED_MARKETPLACE_ITEMS];
  } catch {
    return [...DEFAULT_UNLOCKED_MARKETPLACE_ITEMS];
  }
}

export function getClaimedEventBlocks(): BlockType[] {
  if (typeof window === 'undefined') return [];
  const claimed = new Set<BlockType>();
  try {
    const raw = localStorage.getItem(CLAIMED_EVENT_BLOCKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === 'string' && EVENT_BLOCK_ID_SET.has(id)) {
            claimed.add(id as BlockType);
          }
        }
      }
    }
    const unlockedIds = new Set(getUnlockedMarketplaceItems());
    for (const item of MARKETPLACE_ITEMS) {
      if (unlockedIds.has(item.id) && item.blockGrants) {
        for (const grant of item.blockGrants) {
          if (EVENT_BLOCK_ID_SET.has(grant.id)) {
            claimed.add(grant.id);
          }
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  return Array.from(claimed);
}

export function isEventBlockClaimed(blockId: string): boolean {
  if (!EVENT_BLOCK_ID_SET.has(blockId)) return true;
  return getClaimedEventBlocks().includes(blockId as BlockType);
}

export function claimEventBlocks(blockIds: BlockType[]): BlockType[] {
  const next = new Set<BlockType>(getClaimedEventBlocks());
  for (const id of blockIds) {
    if (EVENT_BLOCK_ID_SET.has(id)) {
      next.add(id);
    }
  }
  const result = Array.from(next);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CLAIMED_EVENT_BLOCKS_KEY, JSON.stringify(result));
      window.dispatchEvent(new CustomEvent('festival_updated'));
      window.dispatchEvent(new CustomEvent('marketplace_updated'));
    } catch {
      // ignore storage errors
    }
  }
  return result;
}

export const MARKETPLACE_ITEMS: MarketplaceItem[] = [
  // ==========================================
  // 0. 節日限定方塊 (Holiday Limited Blocks)
  // ==========================================
  {
    id: 'block_thanksgiving_feast',
    title: '🦃 感恩豐收金秋禮箱 (x16) + 南瓜燈 (x8)',
    category: 'festival_blocks',
    priceMinecoins: 0,
    isFree: true,
    festivalId: 'thanksgiving',
    creator: 'Rickie-2015 節日工坊',
    rating: 5.0,
    downloadCount: '640k',
    thumbnail: svgThumb('#451a03', '#b45309', '#fbbf24', '🦃', 'THANKSGIVING FEAST'),
    badge: '當期節日免費 🎁',
    description: '感恩豐收節期間限定裝飾方塊！金秋麥穗木箱與溫暖紅楓徽章，購買或領取後直接放入世界背包！',
    features: [
      '感恩豐收金秋禮箱 × 16 顆（支援放置與挖掘回收）',
      '加贈萬聖／秋收發光南瓜燈 × 8 顆',
      '與好友建造金秋豐收農莊最佳建材'
    ],
    blockGrants: [
      { id: 'turkey_feast_block', count: 16 },
      { id: 'jack_o_lantern', count: 8 }
    ]
  },
  {
    id: 'block_christmas_pack',
    title: '🎄 聖誕雪夜禮物盒 (x16) + 彩燈雪杉 (x16)',
    category: 'festival_blocks',
    priceMinecoins: 200,
    originalPrice: 400,
    festivalId: 'christmas',
    creator: 'Rickie-2015 節日工坊',
    rating: 5.0,
    downloadCount: '920k',
    thumbnail: svgThumb('#064e3b', '#991b1b', '#fde047', '🎄', 'CHRISTMAS BLOCKS'),
    badge: '聖誕限定 🎅',
    description: '在你的方塊世界堆起閃閃發亮的聖誕樹！包含紅金鍛帶禮物盒與夜間會發光的彩色燈泡雪杉木！',
    features: [
      '聖誕驚喜禮物盒 × 16 顆',
      '冬青彩燈雪杉（夜間自發光）× 16 顆',
      '所有世界皆可自由擺放與採集'
    ],
    blockGrants: [
      { id: 'christmas_gift_block', count: 16 },
      { id: 'festive_tree_leaves', count: 16 }
    ]
  },
  {
    id: 'block_lunar_lanterns',
    title: '🏮 新春大紅燈籠 (x16) 發光建築組',
    category: 'festival_blocks',
    priceMinecoins: 150,
    festivalId: 'lunar_new_year',
    creator: 'Rickie-2015 節日工坊',
    rating: 4.9,
    downloadCount: '780k',
    thumbnail: svgThumb('#450a0a', '#b91c1c', '#fde047', '🏮', 'FESTIVAL LANTERN'),
    badge: '春節／元宵限定 🧧',
    description: '高亮度喜氣紅金燈籠方塊！吊掛於屋簷、廣場與街燈上，為農曆春節與元宵燈會增添濃厚年味。',
    features: [
      '新春大紅燈籠（高亮度發光）× 16 顆',
      '精緻金邊鏤空方塊貼圖',
      '可反覆拆卸回收、永久擺設'
    ],
    blockGrants: [{ id: 'festival_lantern_red', count: 16 }]
  },
  {
    id: 'block_halloween_pumpkins',
    title: '🎃 萬聖發光南瓜燈 (x20)',
    category: 'festival_blocks',
    priceMinecoins: 150,
    festivalId: 'halloween',
    creator: 'Rickie-2015 節日工坊',
    rating: 4.9,
    downloadCount: '710k',
    thumbnail: svgThumb('#2e1065', '#c2410c', '#fb923c', '🎃', 'JACK O LANTERN'),
    badge: '萬聖限定 👻',
    description: '經典萬聖節雕刻發光南瓜燈！擁有生動的發光鬼臉正面貼圖，夜間探險與城堡佈置最搶眼。',
    features: [
      '萬聖南瓜燈 × 20 顆',
      '夜間發光雙眼與鋸齒鬼臉',
      '適合地城、南瓜田與鬼屋建築'
    ],
    blockGrants: [{ id: 'jack_o_lantern', count: 20 }]
  },
  {
    id: 'block_sakura_blossoms',
    title: '🌸 春櫻落花方塊組 (x24)',
    category: 'festival_blocks',
    priceMinecoins: 180,
    festivalId: 'spring_sakura',
    creator: 'Rickie-2015 節日工坊',
    rating: 5.0,
    downloadCount: '850k',
    thumbnail: svgThumb('#500724', '#be185d', '#f9a8d4', '🌸', 'SAKURA BLOSSOM'),
    badge: '春櫻限定 🌸',
    description: '柔美粉紅櫻花樹冠方塊！用來搭建日式庭院、櫻花隧道與浪漫樹屋最夢幻。',
    features: [
      '春櫻落花方塊 × 24 顆',
      '細緻 16×16 像素粉白花瓣質感',
      '春櫻祭與七夕佳節推薦建材'
    ],
    blockGrants: [{ id: 'sakura_blossom_block', count: 24 }]
  },

  // ==========================================
  // 1. Seasonal Character Skins (節日限定人物造型)
  // ==========================================
  {
    id: 'skin_item_thanksgiving_chef',
    title: '🦃 感恩豐收金秋主廚 (節日限定)',
    category: 'skins',
    priceMinecoins: 1000,
    festivalId: 'thanksgiving',
    creator: 'Rickie-2015 造型殿堂',
    rating: 5.0,
    downloadCount: '420k',
    thumbnail: svgThumb('#451a03', '#d97706', '#fef08a', '🦃', 'HARVEST CHEF'),
    badge: '感恩節限定 🔥',
    description: '感恩豐收節專屬限定角色造型！金色頭頂光環、暖白主廚圍裙與楓紅披風，在感恩月展現最高廚藝與榮耀！',
    features: ['限定金色光環 3D 配件', '金秋楓紅披風', '感恩主廚圍裙像素質感'],
    skinId: 'thanksgiving_harvest_chef'
  },
  {
    id: 'skin_item_christmas_santa',
    title: '🎅 聖誕老人禮物使者 (節日限定)',
    category: 'skins',
    priceMinecoins: 1000,
    festivalId: 'christmas',
    creator: 'Rickie-2015 造型殿堂',
    rating: 5.0,
    downloadCount: '980k',
    thumbnail: svgThumb('#7f1d1d', '#14532d', '#f8fafc', '🎅', 'SANTA CLAUS'),
    badge: '聖誕限定 🎄',
    description: '紅帽白鬍鬚的經典聖誕老人！身披雪白毛邊肩甲與聖誕紅禮袋披風，為每一位朋友送上禮物！',
    features: ['3D 雪白毛領肩甲', '雪白大鬍子像素臉孔', '紅金禮袋披風'],
    skinId: 'christmas_santa_claus'
  },
  {
    id: 'skin_item_lunar_emperor',
    title: '🧧 新春金龍賀歲袍 (節日限定)',
    category: 'skins',
    priceMinecoins: 1000,
    festivalId: 'lunar_new_year',
    creator: 'Rickie-2015 造型殿堂',
    rating: 4.9,
    downloadCount: '730k',
    thumbnail: svgThumb('#450a0a', '#b91c1c', '#fbbf24', '🧧', 'DRAGON EMPEROR'),
    badge: '春節限定 🏮',
    description: '東方龍袍賀歲外觀！搭配皇冠頭飾、黃金龍紋護肩與赤紅祥雲披風！',
    features: ['黃金皇冠與肩甲', '胸前金龍紋章', '喜氣大紅披風'],
    skinId: 'lunar_dragon_emperor'
  },
  {
    id: 'skin_item_halloween_knight',
    title: '🎃 萬聖南瓜幽靈騎士 (節日限定)',
    category: 'skins',
    priceMinecoins: 1000,
    festivalId: 'halloween',
    creator: 'Rickie-2015 造型殿堂',
    rating: 4.9,
    downloadCount: '690k',
    thumbnail: svgThumb('#1e1b4b', '#9a3412', '#fbbf24', '🎃', 'PUMPKIN KNIGHT'),
    badge: '萬聖限定 🎃',
    description: '夜晚自帶詭譎南瓜光芒的幽靈騎士！頭戴惡魔雙角與發光南瓜面具。',
    features: ['發光南瓜像素面罩', '幽靈雙角 3D 頭飾', '暗紫重甲護肩'],
    skinId: 'halloween_pumpkin_knight'
  },
  {
    id: 'skin_item_sakura_spirit',
    title: '🌸 春櫻和服少女 (節日限定)',
    category: 'skins',
    priceMinecoins: 1000,
    festivalId: 'spring_sakura',
    creator: 'Rickie-2015 造型殿堂',
    rating: 5.0,
    downloadCount: '610k',
    thumbnail: svgThumb('#500724', '#9d174d', '#fbcfe8', '🌸', 'SAKURA MAIDEN'),
    badge: '春櫻限定 🌸',
    description: '粉櫻翩翩飛舞的和風少女造型！長髮搭配櫻花髮飾、優雅端莊和服與花瓣披風。',
    features: ['3D 柔順長髮與櫻花髮飾', '傳統白領和服與腰帶蝴蝶結', '粉櫻柔美花瓣披風'],
    skinId: 'sakura_kimono_spirit'
  },
  {
    id: 'skin_item_moon_rabbit',
    title: '🌕 中秋玉兔仙子 (節日限定)',
    category: 'skins',
    priceMinecoins: 1000,
    festivalId: 'mid_autumn',
    creator: 'Rickie-2015 造型殿堂',
    rating: 4.9,
    downloadCount: '540k',
    thumbnail: svgThumb('#172554', '#1e3a8a', '#fef08a', '🌕', 'MOON RABBIT'),
    badge: '中秋限定 🌕',
    description: '陪伴嫦娥賞月的玉兔仙子！立體粉白兔耳、雪白長髮與典雅藍銀漢服長裙。',
    features: ['3D 立體粉白玉兔長耳', '清雅長髮與月神頭飾', '端莊典雅藍銀月光仙裙'],
    skinId: 'moon_rabbit_guardian'
  },
  {
    id: 'skin_item_realistic_heroine',
    title: '✨ 寫實女冒險家 · 芙蕾雅 (Realistic Lady)',
    category: 'skins',
    priceMinecoins: 10000,
    creator: 'Rickie-2015 高階寫實工坊',
    rating: 5.0,
    downloadCount: '128k',
    thumbnail: svgThumb('#450a0a', '#881337', '#fbbf24', '👩', 'REALISTIC LADY'),
    badge: '超真實 10000 點 ✨',
    description: '高精細平滑寫實女性冒險家造型！具備 64×64 寫實柔光五官與眼眸、絲滑棕色長髮，以及立體剪裁紅色冒險外套與胸型立體輪廓。',
    features: ['64×64 寫實五官與眼睫高光紋理', '3D 衣著立體胸型剪裁輪廓', '絲滑棕色長髮與金扣冒險服飾'],
    skinId: 'realistic_heroine'
  },

  // ==========================================
  // 2. Worlds & Adventure Maps (世界與冒險地圖)
  // ==========================================
  {
    id: 'world_skyblock',
    title: '🏝️ 空島極限生存 (Skyblock Pro)',
    category: 'worlds',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Skyblock Masters',
    rating: 4.9,
    downloadCount: '3.8M',
    thumbnail: svgThumb('#0c4a6e', '#0369a1', '#38bdf8', '🏝️', 'SKYBLOCK PRO'),
    badge: '限時免費 🔥',
    description: '經典空島開局！你將出生在懸浮於萬米高空的小孤島上，只有一棵橡木、一桶岩漿與一塊冰。運用你的智慧建立刷石機與無限水源！',
    features: [
      '經典 L 型浮空初始小島',
      '一桶岩漿 + 冰塊自製無限刷石機',
      '沙島與下界傳送門迷你浮島',
      '無盡虛空掉落挑戰'
    ],
    worldType: 'flat',
    worldSeed: 10101,
    gameMode: 'survival',
    customWorldId: 'world_skyblock'
  },
  {
    id: 'world_sakura_edo_castle',
    title: '🏯 櫻花江戶幕府名城 (Sakura Edo Castle)',
    category: 'worlds',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Kyoto Craft Studio',
    rating: 5.0,
    downloadCount: '2.4M',
    thumbnail: svgThumb('#4a044e', '#9d174d', '#f9a8d4', '🏯', 'SAKURA EDO CASTLE'),
    badge: '全新獨家世界 🌸',
    description: '完全不同於原版的唯美和風名城！朱紅鳥居大道、護城錦鯉水池、三層飛簷天守閣與飄落花瓣的春櫻庭園等你探險！',
    features: [
      '三層白色灰泥天守閣與黃金鴟吻屋脊',
      '護城錦鯉水域、朱紅太鼓橋與參道鳥居',
      '全區環繞動態飄落櫻花瓣的櫻木公園',
      '殿堂密室藏有幕府黃金寶箱'
    ],
    worldType: 'default',
    worldSeed: 202604,
    gameMode: 'survival',
    customWorldId: 'world_sakura_edo_castle'
  },
  {
    id: 'world_cyber_neon_city',
    title: '🌃 賽博未來霓虹都會 (Cyber Neon City)',
    category: 'worlds',
    priceMinecoins: 100,
    creator: 'NeonCraft Labs',
    rating: 4.9,
    downloadCount: '1.6M',
    thumbnail: svgThumb('#020617', '#0f172a', '#22d3ee', '🌃', 'CYBER NEON CITY'),
    badge: '科幻大都會 ⚡',
    description: '深藍夜幕下的未來賽博城市！發光黑曜石十字大道、玻璃幕牆摩天大樓、空中霓虹天橋與中央烽火台反應爐核心廣場！',
    features: [
      '四象限六棟發光科技摩天大樓與天際天橋',
      '海晶燈與紅石燈編織的賽博十字街道',
      '搭配「賽博霓虹科技模組」可呈現電漿玻璃特效',
      '中央反應爐補給寶箱與自由改造建築'
    ],
    worldType: 'flat',
    worldSeed: 990077,
    gameMode: 'creative',
    customWorldId: 'world_cyber_neon_city'
  },
  {
    id: 'world_medieval_citadel',
    title: '🏰 中世紀王國城堡 (Medieval Citadel)',
    category: 'worlds',
    priceMinecoins: 350,
    originalPrice: 600,
    creator: 'Crown Stone Studios',
    rating: 4.8,
    downloadCount: '1.2M',
    thumbnail: svgThumb('#1c1917', '#44403c', '#f59e0b', '🏰', 'MEDIEVAL CITADEL'),
    badge: '熱門精選 ⭐',
    description: '雄偉壯觀的石造巨型要塞王國！包含護城河、木造吊橋、四角防禦塔樓、皇家王座大廳與中庭市集攤位。',
    features: [
      '完整石磚城垛城牆與四角防禦箭塔',
      '深度護城水池與木造吊橋南門城關',
      '黃金王座大廳、附魔書庫與皇家寶庫箱',
      '城內熱鬧中庭市集攤位與裝備補給'
    ],
    worldType: 'default',
    worldSeed: 554433,
    gameMode: 'survival',
    customWorldId: 'world_medieval_citadel'
  },
  {
    id: 'world_modern_mansion',
    title: '🏙️ 現代紅石豪華別墅 (Modern Villa)',
    category: 'worlds',
    priceMinecoins: 450,
    creator: 'Architect Labs',
    rating: 4.9,
    downloadCount: '890k',
    thumbnail: svgThumb('#0f172a', '#1e293b', '#38bdf8', '🏙️', 'MODERN VILLA'),
    badge: '建築大師 🏆',
    description: '極致現代主義海濱豪宅！挑高染色玻璃帷幕牆、雙層純白石英別墅、海晶燈發光無邊際泳池與屋頂花園天台！',
    features: [
      '純白石英、黑橡木與遮光玻璃雙層現代別墅',
      '面向碧海沙灘的發光海晶燈無邊際泳池',
      '頂樓櫻花空中花園、唱片機視聽廳與終界箱',
      '直接進入創造模式自由擴建'
    ],
    worldType: 'flat',
    worldSeed: 777123,
    gameMode: 'creative',
    customWorldId: 'world_modern_mansion'
  },
  {
    id: 'world_aether_temple',
    title: '☁️ 天堂以太失落神廟 (Aether Temple)',
    category: 'worlds',
    priceMinecoins: 500,
    originalPrice: 800,
    creator: 'Celestial Forge',
    rating: 5.0,
    downloadCount: '1.5M',
    thumbnail: svgThumb('#164e63', '#0e7490', '#fde047', '☁️', 'AETHER TEMPLE'),
    badge: '天神傳奇 👑',
    description: '漂浮在金色雲海最上層的神聖柱廊神殿！石英金柱環繞、白雲天橋相連金色浮島群與神級以太裝備祭壇寶箱。',
    features: [
      '白玉石英與黃金巨柱打造的空中聖殿',
      '白雲方塊天橋連接四周黃金聖樹浮島',
      '中央天界傳送門祭壇與神級裝備寶箱',
      '高空神域無邊雲海視野'
    ],
    worldType: 'heaven',
    worldSeed: 88888,
    gameMode: 'survival',
    customWorldId: 'world_aether_temple'
  },

  // ==========================================
  // 2.5 Gameplay Mods (可裝卸擴充模組)
  // ==========================================
  {
    id: 'mod_item_cyber_tech',
    title: '⚡ 賽博霓虹科技模組 (Cyber Neon Tech Mod)',
    category: 'mods',
    modId: 'mod_cyber_tech',
    priceMinecoins: 0,
    isFree: true,
    creator: 'NeonCraft Labs',
    rating: 5.0,
    downloadCount: '2.9M',
    thumbnail: svgThumb('#082f49', '#0f172a', '#22d3ee', '⚡', 'CYBER TECH MOD'),
    badge: '免費模組 🧩',
    description: '新增發光青藍霓虹磚、量子能量核心、電漿玻璃，並可合成電漿光劍、量子超導鎬與高能電池！未啟用時不會出現於遊戲中。',
    features: [
      '新增方塊：青藍霓虹磚、量子核心、電漿強化玻璃',
      '新增道具：電漿光劍 (傷14)、量子超導鎬、高能電池',
      '啟用後方於創造背包與生存合成台登場'
    ]
  },
  {
    id: 'mod_item_japanese_zen',
    title: '🎋 和風雅居工藝模組 (Japanese Zen Mod)',
    category: 'mods',
    modId: 'mod_japanese_zen',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Kyoto Voxel Studio',
    rating: 4.9,
    downloadCount: '2.1M',
    thumbnail: svgThumb('#052e16', '#14532d', '#86efac', '🎋', 'JAPANESE ZEN MOD'),
    badge: '免費模組 🏯',
    description: '為喜愛神社與江戶建築的玩家設計！新增和室榻榻米、障子格子窗、翠竹方塊，以及名刀村正、手裏劍與宇治抹茶。',
    features: [
      '新增方塊：和室榻榻米、和紙障子屏風、翠竹建築塊',
      '新增道具：名刀・村正 (傷13)、忍者手裏劍、宇治抹茶',
      '隨時於模組中心一鍵開啟或關閉'
    ]
  },
  {
    id: 'mod_item_dragon_flame',
    title: '🐉 遠古龍炎神兵模組 (Dragon Flame Mod)',
    category: 'mods',
    modId: 'mod_dragon_flame',
    priceMinecoins: 300,
    creator: 'Inferno Forge',
    rating: 5.0,
    downloadCount: '1.7M',
    thumbnail: svgThumb('#450a0a', '#9a3412', '#fb923c', '🐉', 'DRAGON FLAME MOD'),
    badge: '新礦脈＋神劍 🔥',
    description: '開啟後主世界地底將額外生成稀有「深紅寶石礦」！挖掘紅寶石即可鍛造最強「龍炎聖劍」、鳳凰不死蘋果與龍族建材。',
    features: [
      '地底自然生成深紅寶石礦（關閉模組則不生成）',
      '新增方塊：黑曜龍鱗磚、烈焰鍛造磚',
      '新增神武：龍炎聖劍 (傷18) 與鳳凰不死蘋果'
    ]
  },
  {
    id: 'mod_item_atlantis_abyss',
    title: '🔱 深海亞特蘭提斯模組 (Atlantis Abyss Mod)',
    category: 'mods',
    modId: 'mod_atlantis_abyss',
    priceMinecoins: 250,
    creator: 'Oceanic Studio',
    rating: 4.9,
    downloadCount: '1.4M',
    thumbnail: svgThumb('#0c4a6e', '#134e4a', '#5eead4', '🔱', 'ATLANTIS ABYSS MOD'),
    badge: '海底奇觀 🌊',
    description: '新增會散發藍綠海洋微光的深海珊瑚晶磚與海神祭壇燈柱，並開放合成波塞頓三叉戟、人魚夜明珠與海神壽司卷！',
    features: [
      '新增方塊：深海珊瑚晶磚、海神祭壇燈柱',
      '新增物品：波塞頓三叉戟 (傷15)、人魚夜明珠、海神壽司卷',
      '嚴格隔離機制：未啟用模組完全不會混入原版物品'
    ]
  },
  {
    id: 'mod_item_sports_car',
    title: '🚗 極速超跑與公路模組 (Sports Car & Highway Mod)',
    category: 'mods',
    modId: 'mod_sports_car',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Velocity Voxel Lab',
    rating: 5.0,
    downloadCount: '3.2M',
    thumbnail: svgThumb('#7f1d1d', '#1e293b', '#f87171', '🚗', 'SPORTS CAR MOD'),
    badge: '免費載具模組 🏎️',
    description: '在方塊世界飆速奔馳！新增瀝青車道柏油塊、公路反光護欄，並可駕駛紅色極速超跑與警用巡邏跑車，輪胎高速轉動且能爬坡！',
    features: [
      '新增方塊：瀝青車道柏油塊（行駛加速）、公路反光護欄塊',
      '新增可駕駛載具：紅色極速超跑、警用巡邏跑車',
      '可從工作台合成輪胎與渦輪引擎組裝跑車（未啟用不顯示）'
    ]
  },
  {
    id: 'mod_item_luxury_cruise',
    title: '🚢 豪華海洋遊輪模組 (Luxury Cruise Ship Mod)',
    category: 'mods',
    modId: 'mod_luxury_cruise',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Oceanic Studio',
    rating: 5.0,
    downloadCount: '2.8M',
    thumbnail: svgThumb('#0f172a', '#0369a1', '#fbbf24', '🚢', 'LUXURY CRUISE MOD'),
    badge: '免費海洋模組 ⚓',
    description: '駕馭氣派的多層甲板大遊輪遠航！新增港口柚木甲板與航道浮標燈，並可建造與駕駛豪華海洋大遊輪及白色流線快艇！',
    features: [
      '新增方塊：港口防滑柚木甲板、航道發光浮標燈',
      '新增可駕駛船艦：豪華海洋大遊輪、白色流線快艇',
      '站在甲板艦橋駕駛乘風破浪（未啟用不顯示）'
    ]
  },
  {
    id: 'mod_item_amusement_park',
    title: '🎡 歡樂彈跳遊樂園模組 (Fun Park & Contraptions)',
    category: 'mods',
    modId: 'mod_amusement_park',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Carnival Voxel Studio',
    rating: 5.0,
    downloadCount: '3.6M',
    thumbnail: svgThumb('#4c1d95', '#be185d', '#facc15', '🎡', 'FUN PARK MOD'),
    badge: '免費歡樂模組 🎪',
    description: '把整個世界變成遊樂園！新增踩踏高飛的「霓虹彈跳跳床」、2.3 倍速「極速渦輪加速板」、派對發光磚，還能駕駛碰碰賽車與施放彩花禮砲！',
    features: [
      '互動機關：霓虹彈跳跳床（高空彈射免摔傷）、極速渦輪加速板',
      '派對玩法：派對彩帶發光磚＋右鍵噴發彩花禮砲 🎉',
      '可駕駛 3D 載具：彩虹碰碰賽車（支援加速板極速衝刺）'
    ]
  },
  {
    id: 'mod_item_space_galaxy',
    title: '🚀 太空星際漫遊模組 (Space Galaxy Mod)',
    category: 'mods',
    modId: 'mod_space_galaxy',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Orbital Craft Lab',
    rating: 5.0,
    downloadCount: '2.7M',
    thumbnail: svgThumb('#090d24', '#312e81', '#fde047', '🚀', 'SPACE GALAXY MOD'),
    badge: '免費低重力模組 🛸',
    description: '踏上月球低重力冒險！新增月球隕石方塊（跳躍高飛低重力感）、星辰稜鏡發光磚、星雲晶窗，並可駕駛 6 輪月球探測車與揮舞光能軍刀！',
    features: [
      '低重力物理：月球隕石方塊提供飄浮月球跳躍體驗',
      '6 輪可駕駛載具：星際月球探測車（配備雷達天線與太陽能板）',
      '新武裝與太空零食：星際光能軍刀 (傷15) 與星空跳跳糖'
    ]
  },
  {
    id: 'mod_item_arcane_magic',
    title: '🪄 奇幻魔法煉金模組 (Arcane Wizardry Mod)',
    category: 'mods',
    modId: 'mod_arcane_magic',
    priceMinecoins: 200,
    creator: 'Mystic Tower Guild',
    rating: 5.0,
    downloadCount: '1.9M',
    thumbnail: svgThumb('#2e1065', '#4c1d95', '#34d399', '🪄', 'ARCANE MAGIC MOD'),
    badge: '施法＋回血水晶 ✨',
    description: '掌握元素奧術！放置「生命治癒水晶」站立自動回血、「漂浮魔毯雲磚」御風升空，並揮舞奧術魔導法杖施放衝擊法術與騎乘飛天掃帚！',
    features: [
      '回血＆浮空方塊：生命治癒水晶自動恢復血量、漂浮魔毯雲磚騰空',
      '奧術魔導法杖：右鍵遠距離施放奧術衝擊波擊傷怪物！',
      '可騎乘載具：奇幻飛天掃帚（水陸暢行快速滑翔）'
    ]
  },
  {
    id: 'mod_item_candy_kingdom',
    title: '🍭 夢幻糖果樂園模組 (Candy Wonderland Mod)',
    category: 'mods',
    modId: 'mod_candy_kingdom',
    priceMinecoins: 0,
    isFree: true,
    creator: 'SugarPixel Bakery',
    rating: 4.9,
    downloadCount: '2.5M',
    thumbnail: svgThumb('#831843', '#db2777', '#fbcfe8', '🍭', 'CANDY KINGDOM MOD'),
    badge: '免費甜點模組 🍬',
    description: '用甜點蓋城堡！新增草莓威化餅方塊、彩虹糖果發光磚、軟綿綿「棉花糖彈跳軟塊」（高空落地安全反彈），還可製作拐杖糖戰錘與巨無霸棒棒糖！',
    features: [
      '棉花糖彈跳軟塊：高處摔落自動柔彈吸震，建造糖果跳跳屋！',
      '繽紛甜點建材：草莓威化餅方塊、彩虹糖果發光磚',
      '可愛武裝：拐杖糖戰錘 (傷13) 與可食可打的彩虹巨無霸棒棒糖'
    ]
  },
  {
    id: 'mod_item_steampunk_clockwork',
    title: '⚙️ 蒸汽龐克齒輪工坊 (Steampunk Clockwork)',
    category: 'mods',
    modId: 'mod_steampunk_clockwork',
    priceMinecoins: 0,
    isFree: true,
    creator: 'BrassForge Studio',
    rating: 4.9,
    downloadCount: '1.9M',
    thumbnail: svgThumb('#451a03', '#b45309', '#fbbf24', '⚙️', 'STEAMPUNK MOD'),
    badge: '免費蒸汽機關 ⚙️',
    description: '用黃銅齒輪、蒸汽彈跳閥門與發條琥珀燈籠打造復古機械工坊！還能打造超快蒸汽鑽頭鎬與黃銅大扳手！',
    features: [
      '高壓蒸汽彈跳閥門：踩上借助蒸汽氣柱一躍沖天',
      '發條琥珀燈籠與黃銅齒輪磚，夜晚散發溫暖機械光暈',
      '配備極速「蒸汽鑽頭鎬」與「黃銅發條大扳手」(傷13)'
    ]
  },
  {
    id: 'mod_item_frost_viking',
    title: '❄️ 霜雪維京冰宮模組 (Frost & Viking Citadel)',
    category: 'mods',
    modId: 'mod_frost_viking',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Nordic Voxel Guild',
    rating: 4.9,
    downloadCount: '2.2M',
    thumbnail: svgThumb('#0c4a6e', '#0284c7', '#bae6fd', '❄️', 'FROST VIKING MOD'),
    badge: '免費極地冰宮 ❄️',
    description: '建造發光極光冰宮與高速滑道！搭配北歐霜狼戰斧、寒霜維京角盔與溫暖身心的北境蜂蜜麥酒！',
    features: [
      '極速冰霜滑道：踩上享有 1.85 倍極地滑行增速',
      '極光冰晶燈塊＆寒冰雕紋石磚，打造夢幻冰雪城堡',
      '配備「寒霜維京角盔」(防禦+4) 與「霜狼戰斧」(傷15)'
    ]
  },
  {
    id: 'mod_item_jurassic_dino',
    title: '🦕 侏羅紀恐龍遺跡模組 (Jurassic Dino Fossils)',
    category: 'mods',
    modId: 'mod_jurassic_dino',
    priceMinecoins: 0,
    isFree: true,
    creator: 'PaleoCraft Lab',
    rating: 5.0,
    downloadCount: '2.6M',
    thumbnail: svgThumb('#422006', '#a16207', '#facc15', '🦕', 'JURASSIC DINO MOD'),
    badge: '免費恐龍化石 🦕',
    description: '打造史前博物展覽館！包含恐龍化石石灰岩、遠古琥珀發光磚、火山玄武岩磚，還有迅猛龍爪刃與恐龍巨腿排！',
    features: [
      '遠古琥珀發光磚：封存史前奇蹟並點亮暖黃燈光',
      '武器與挖礦：迅猛龍爪刃 (傷14) ＋ 考古化石開鑿鎬',
      '特大份「炙烤恐龍巨腿排」(生命+12 / 飽食+14)'
    ]
  },
  {
    id: 'mod_item_pirate_treasure',
    title: '🏴‍☠️ 黃金海盜寶藏模組 (Pirate Treasure Cove)',
    category: 'mods',
    modId: 'mod_pirate_treasure',
    priceMinecoins: 150,
    creator: 'SevenSeas Workshop',
    rating: 4.9,
    downloadCount: '1.6M',
    thumbnail: svgThumb('#451a03', '#78350f', '#fde047', '🏴‍☠️', 'PIRATE COVE MOD'),
    badge: '遠距火槍＋禮砲 💥',
    description: '打造專屬海盜藏寶島！右鍵點擊黑火藥艦砲方塊即可炸裂禮砲火花，並能手持「燧發火槍禮砲」遠距離狙擊敵人！',
    features: [
      '互動方塊：黑火藥艦砲方塊右鍵擊發震撼禮砲火花',
      '遠距熱兵器：「燧發火槍禮砲」射程 20 格、傷害 14',
      '閃耀金幣寶石磚點亮寶庫，還有海盜船長彎刀'
    ]
  },
  {
    id: 'mod_item_pharaoh_pyramid',
    title: '🏺 法老金字塔秘寶模組 (Pharaoh Pyramid Mod)',
    category: 'mods',
    modId: 'mod_pharaoh_pyramid',
    priceMinecoins: 200,
    creator: 'NileSand Studios',
    rating: 5.0,
    downloadCount: '1.5M',
    thumbnail: svgThumb('#451a03', '#ca8a04', '#38bdf8', '🏺', 'PHARAOH PYRAMID'),
    badge: '沙漠神殿傳說 ☀️',
    description: '古埃及法老神廟全套建築與神兵！包含法老聖書體砂岩、太陽神拉聖輝磚、聖甲蟲青金琉璃磚，與阿努比斯黃金鐮劍！',
    features: [
      '太陽神拉聖輝磚＆法老聖書體砂岩打造黃金金字塔',
      '神話神器：阿努比斯黃金鐮劍 (傷16) ＋ 太陽神黃金神鎬',
      '滋補「聖甲蟲黃金蜜棗」回復 +14 生命與 +12 飽食'
    ]
  },
  {
    id: 'mod_item_bamboo_panda',
    title: '🐼 熊貓竹林茶屋模組 (Panda Bamboo Sanctuary)',
    category: 'mods',
    modId: 'mod_bamboo_panda',
    priceMinecoins: 0,
    isFree: true,
    creator: 'BambooTea Collective',
    rating: 5.0,
    downloadCount: '3.1M',
    thumbnail: svgThumb('#064e3b', '#15803d', '#f8fafc', '🐼', 'PANDA SANCTUARY'),
    badge: '免費超萌熊貓 🐼',
    description: '可愛爆表的呆萌熊貓方塊與竹林茶屋！包含熊貓抱枕方塊、暖光紙燈籠、翡翠竹編地板，還可製作熊貓肉包與黑糖珍奶！',
    features: [
      '療癒建材：呆萌熊貓抱枕方塊、暖光紙燈籠、翡翠竹編地板',
      '元氣美食：熊貓造型鮮肉包 ＋ 黑糖珍珠鮮奶茶',
      '武術裝備：輕巧敏捷的「翠竹武術長棍」(傷12)'
    ]
  },
  {
    id: 'mod_item_spooky_halloween',
    title: '🎃 詭譎萬聖幽靈莊園模組 (Spooky Haunted Manor)',
    category: 'mods',
    modId: 'mod_spooky_halloween',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Moonlight Manor',
    rating: 4.9,
    downloadCount: '2.4M',
    thumbnail: svgThumb('#1e1b4b', '#581c87', '#fb923c', '🎃', 'SPOOKY MANOR MOD'),
    badge: '免費萬聖奇幻 🎃',
    description: '蓋出陰森又好玩的萬聖幽靈城堡！包含幽靈紫磚、鬼火幽藍魂燈、女巫魔法彈力網墊，搭配帥氣死神幽藍鐮刀與南瓜拿鐵！',
    features: [
      '彈跳機關：踩上女巫魔法彈力網墊高高躍起！',
      '暗夜神兵：「死神幽藍鐮刀」(傷16) ＋ 鬼火幽藍魂燈',
      '節慶飲品：萬聖節肉桂南瓜拿鐵 ＋ 德古拉雙色怪味糖'
    ]
  },
  {
    id: 'mod_item_honeybee_apiary',
    title: '🐝 黃金蜂蜜莊園模組 (Honeybee Apiary Craft)',
    category: 'mods',
    modId: 'mod_honeybee_apiary',
    priceMinecoins: 0,
    isFree: true,
    creator: 'GoldenHive Studio',
    rating: 4.9,
    downloadCount: '2.0M',
    thumbnail: svgThumb('#713f12', '#ca8a04', '#fef08a', '🐝', 'HONEYBEE APIARY'),
    badge: '免費黃金蜂巢 🍯',
    description: '建造香甜金黃的蜂蜜小鎮！包含六角黃金蜂巢磚、花蜜柔光結晶燈、蒲公英花蜜加速墊，與蜂王乳黃金吐司及蜂蜜罐！',
    features: [
      '花蜜柔光結晶燈散發溫暖蜜金光源',
      '蒲公英花蜜加速墊提供 1.75 倍輕快移動速度',
      '蜜蜂女王毒刺細劍 (傷13) ＋ 蜂王乳黃金吐司雙補食糧'
    ]
  },
  {
    id: 'mod_item_thunder_storm',
    title: '⛈️ 雷神風暴奧林帕斯模組 (Thunder Storm Olympus)',
    category: 'mods',
    modId: 'mod_thunder_storm',
    priceMinecoins: 250,
    creator: 'Olympus Stormworks',
    rating: 5.0,
    downloadCount: '2.3M',
    thumbnail: svgThumb('#0f172a', '#1d4ed8', '#fef08a', '⛈️', 'THUNDER OLYMPUS'),
    badge: '召喚閃電神錘 ⚡',
    description: '掌控希臘眾神閃電力量！建造白玉神柱與特斯拉線圈燈，更可右鍵舉起「雷神閃電戰錘」對 22 格內怪物降下天雷打擊！',
    features: [
      '神話神器：「雷神閃電戰錘」(傷17) 支援遠距閃電轟擊＋極速採礦',
      '雷雲急躍踏板：踏上猶如乘風雷躍飛上雲端',
      '眾神瓊漿仙露：一口大幅回復 +16 生命與 +16 飽食'
    ]
  },
  {
    id: 'mod_item_crystal_geode',
    title: '💎 晶洞礦脈幻想模組 (Crystal Geode Cave)',
    category: 'mods',
    modId: 'mod_crystal_geode',
    priceMinecoins: 180,
    creator: 'Geode Atelier',
    rating: 5.0,
    downloadCount: '1.8M',
    thumbnail: svgThumb('#3b0764', '#9d174d', '#f0abfc', '💎', 'CRYSTAL GEODE MOD'),
    badge: '發光晶洞＋回血磚 💜',
    description: '深入閃耀迷人的水晶礦洞！包含紫水晶晶洞岩、虹彩水晶共鳴燈與能替冒險家緩慢回血的「粉晶舒緩回血磚」！',
    features: [
      '粉晶舒緩回血磚：站立於上方時自動回復生命值',
      '紫水晶晶洞岩＆虹彩水晶共鳴燈打造璀璨地下宮殿',
      '裝備「紫晶聖殿大劍」(傷16) 與頂級「水晶共鳴神鎬」'
    ]
  },

  // ==========================================
  // 3. Classic Skins (經典旗艦造型)
  // ==========================================
  {
    id: 'skin_cyber_ninja',
    title: '🥷 賽博龐克霓虹忍者 (Cyber Shinobi)',
    category: 'skins',
    priceMinecoins: 1000,
    creator: 'Future Craft',
    rating: 4.8,
    downloadCount: '810k',
    thumbnail: svgThumb('#09090b', '#1e1b4b', '#22d3ee', '🥷', 'CYBER SHINOBI'),
    badge: '極致酷炫 🕶️',
    description: '穿梭於未來暗夜的黑科技隱形刺客，配備青色霓虹面罩與機械護肩。',
    features: ['發光青色夜視鏡面罩', '碳纖維戰鬥護肩', '高科技戰術服'],
    skinId: 'cyber_ninja'
  },
  {
    id: 'skin_hellfire_demon',
    title: '🔥 熾焰地獄龍魔 (Hellfire Dragon Lord)',
    category: 'skins',
    priceMinecoins: 1000,
    creator: 'Inferno Forge',
    rating: 5.0,
    downloadCount: '1.1M',
    thumbnail: svgThumb('#450a0a', '#7c2d12', '#f97316', '🔥', 'LAVA DEMON'),
    badge: '狂暴霸氣 🌋',
    description: '自深淵熔岩中甦醒的霸主，頭生雙角、身披烈焰熔岩戰甲，震撼全場！',
    features: ['惡魔龍角 3D 模型', '熔岩流動胸甲質感', '深紅烈焰披風'],
    skinId: 'lava_demon'
  },
  {
    id: 'skin_kawaii_neko',
    title: '🎵 雙馬尾歌姬少女 (Twin-Tail Singer)',
    category: 'skins',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Anime Craft',
    rating: 4.9,
    downloadCount: '2.4M',
    thumbnail: svgThumb('#0f172a', '#134e4a', '#2dd4bf', '🎵', 'SINGER SKIN'),
    badge: '免費領取 🎁',
    description: '超人氣青綠雙馬尾造型！清新可愛的像素歌姬服飾，所有玩家免費換裝！',
    features: ['青綠雙馬尾像素造型', '舞台打歌服', '新手登入即免費可用'],
    skinId: 'miku'
  },

  // ==========================================
  // 4. Texture Packs (材質包 / 資源包)
  // ==========================================
  {
    id: 'tex_classic_default',
    title: '🟩 原版經典材質包 (Classic Default)',
    category: 'textures',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Rickie-2015 Studio',
    rating: 5.0,
    downloadCount: '5.0M',
    thumbnail: svgThumb('#14532d', '#166534', '#4ade80', '🟩', 'CLASSIC DEFAULT'),
    badge: '官方原版免費 🟩',
    description: '原汁原味的 16x16 經典體素像素方塊材質！切換任何特效或動畫材質包後，隨時可一鍵恢復為最初的經典原版質感。',
    features: ['原版 16x16 經典像素方塊', '切換其他材質包後隨時一鍵還原', '極致輕量順暢、原味建築光影'],
    texturePackId: 'classic'
  },
  {
    id: 'tex_cartoon_anime',
    title: '🎬 動畫卡通幻想材質包 (Cartoon Anime Animated)',
    category: 'textures',
    priceMinecoins: 0,
    isFree: true,
    creator: 'Anime Craft Studio',
    rating: 5.0,
    downloadCount: '2.4M',
    thumbnail: svgThumb('#0284c7', '#db2777', '#fde047', '🎬', 'CARTOON ANIME'),
    badge: '動畫新品免費 🎬',
    description: '全方塊 64x64 卡通動漫賽璐璐描邊重繪，水流、岩漿、發光礦石、燈籠、櫻花與以太傳送門全程即時動畫流動！',
    features: ['全方塊平滑卡通描邊重繪', '水流波紋・岩漿冒泡・傳送門漩渦動畫', '礦石星芒閃爍・櫻花枝葉搖曳', '免費領取並一鍵套用，無需重啟世界'],
    texturePackId: 'cartoon_anime'
  },
  {
    id: 'tex_retro_8bit',
    title: '🕹️ 復古 8-Bit 像素街機包 (Retro 8-Bit)',
    category: 'textures',
    priceMinecoins: 400,
    creator: 'PixelCraft Studio',
    rating: 4.8,
    downloadCount: '780k',
    thumbnail: svgThumb('#1e1b4b', '#312e81', '#a78bfa', '🕹️', 'RETRO 8-BIT'),
    badge: '復古懷舊 👾',
    description: '將全世界方塊化為紅白機時代的點陣像素風格，高對比、鮮明原色，極致復古視覺！',
    features: ['8-Bit 高對比方塊像素', '極速載入、超高 FPS 幀率', '一鍵切換，全地圖即時套用'],
    texturePackId: 'retro8bit'
  },
  {
    id: 'tex_celestial_glow',
    title: '✨ 以太仙境光澤 HD (Celestial Glow HD)',
    category: 'textures',
    priceMinecoins: 550,
    originalPrice: 850,
    creator: 'Aether Team',
    rating: 4.9,
    downloadCount: '1.3M',
    thumbnail: svgThumb('#0c4a6e', '#155e75', '#fde047', '✨', 'CELESTIAL GLOW'),
    badge: '仙境極致 🌟',
    description: '為鑽石、水晶、發光石與天堂草地注入純淨寶石折射感，夜晚如同星海般璀璨！',
    features: ['水晶寶石折射高彩質感', '草地樹葉微風晨曦光澤', '通透水質與天空天穹優化'],
    texturePackId: 'celestial'
  },
  {
    id: 'tex_dark_gothic',
    title: '🛡️ 暗黑中世紀哥德風 (Dark Gothic)',
    category: 'textures',
    priceMinecoins: 450,
    creator: 'Norse Craft Works',
    rating: 4.7,
    downloadCount: '590k',
    thumbnail: svgThumb('#09090b', '#27272a', '#94a3b8', '🛡️', 'DARK GOTHIC'),
    badge: '硬派寫實 ⚔️',
    description: '厚重沈穩的黑曜石紋路、磨損石頭與生鐵鉚釘，營造黑暗史詩的地下城與要塞氛圍。',
    features: ['寫實黑石與鵝卵石青苔紋理', '鍛造鐵器重金屬光澤', '深邃暗夜火把燃燒質感'],
    texturePackId: 'gothic'
  },

  // ==========================================
  // 5. Mash-up Packs (大型混搭整合包)
  // ==========================================
  {
    id: 'mashup_aether_divine',
    title: '🌌 以太天神傳奇混搭包 (Aether Divine Mashup)',
    category: 'mashups',
    priceMinecoins: 850,
    originalPrice: 1500,
    creator: 'Aether Studios',
    rating: 5.0,
    downloadCount: '2.1M',
    thumbnail: svgThumb('#1e1b4b', '#0e7490', '#fbbf24', '🌌', 'AETHER MASHUP'),
    badge: '終極超值混搭 👑',
    description: '全方位旗艦組合包！內含【天堂以太失落神廟】專屬世界 + 【以太天神外觀】 + 【以太仙境光澤 HD】材質包！',
    features: [
      '包含專屬天堂浮島神廟冒險地圖',
      '解鎖天神光環與披風外觀',
      '全面套用以太仙境高畫質發光材質'
    ],
    worldType: 'heaven',
    worldSeed: 88888,
    customWorldId: 'world_aether_temple',
    skinId: 'aether_angel',
    texturePackId: 'celestial'
  },

  // ==========================================
  // 6. Perks & Boosters (神級道具與特權)
  // ==========================================
  {
    id: 'perk_celestial_pickaxe',
    title: '⛏️ 天堂水晶神鎬 (Celestial Pickaxe)',
    category: 'perks',
    priceMinecoins: 300,
    creator: 'God Tools Lab',
    rating: 4.9,
    downloadCount: '3.1M',
    thumbnail: svgThumb('#0f172a', '#0369a1', '#38bdf8', '⛏️', 'DIAMOND PICKAXE'),
    badge: '挖礦神器 ⚡',
    description: '注入以太聖光的強力鑽石鎬！挖掘速度倍增，開採石頭如削泥，探險必備神器。',
    features: ['直接獲得頂級鑽石鎬 × 1', '可直接開採黑曜石與鑽石礦', '購買後立即放入背包'],
    blockGrants: []
  },
  {
    id: 'perk_angel_wings',
    title: '🪽 天使以太羽翼 (Angel Wings)',
    category: 'perks',
    priceMinecoins: 800,
    creator: 'Celestial Forge',
    rating: 5.0,
    downloadCount: '2.8M',
    thumbnail: svgThumb('#1e293b', '#0e7490', '#e0f2fe', '🪽', 'ANGEL WINGS'),
    badge: '飛行神技 🕊️',
    description: '立即啟用天際飛行能力並獲贈白雲方塊 × 32，自由探索空島與高山！',
    features: ['立即進入飛行狀態', '附贈白雲方塊 × 32', '高空探索無阻礙'],
    blockGrants: [{ id: 'cloud_block', count: 32 }]
  },
  {
    id: 'perk_ultimate_vault',
    title: '💎 終極建造資源箱 (Ultimate Vault)',
    category: 'perks',
    priceMinecoins: 600,
    creator: 'Bank of Rickie',
    rating: 4.8,
    downloadCount: '1.9M',
    thumbnail: svgThumb('#064e3b', '#047857', '#6ee7b7', '💎', 'ULTIMATE VAULT'),
    badge: '資源拉滿 💰',
    description: '滿滿的頂級礦產與建築建材！內含鑽石塊x64、綠寶石方塊x64、紅石塊x64、黑曜石x64！',
    features: ['鑽石方塊、綠寶石塊、紅石塊、黑曜石各 64 顆', '免去數小時挖礦時間', '立即發放至世界背包']
  }
];
