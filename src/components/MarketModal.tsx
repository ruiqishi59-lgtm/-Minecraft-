import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Coins,
  Crown,
  CheckCircle2,
  Gift,
  X,
  UserCheck,
  Check,
  Search,
  Star,
  Palette,
  ExternalLink,
  CalendarHeart,
  ShoppingBag,
  Youtube,
  Blocks,
  Receipt,
  Puzzle,
  Wand2,
  WifiOff,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarketModBannerScene, MarketModIconBox } from './MarketModShowcaseArt';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { soundManager } from '../game/audio';
import { GAME_MODS, MAX_STACKED_MODS, getEnabledMods, setModEnabled, toggleModEnabled } from '../game/mods';
import { ModContentsPanel } from './ModContentsPanel';
import {
  getActivePoints,
  addPoints,
  spendPoints,
  getStoredUser,
  GoogleUserProfile,
  getVipStatus,
  VipSubscriptionInfo,
  getUnlockedSkins,
  unlockSkin
} from '../utils/googleAuth';
import { CHARACTER_SKINS, CUSTOM_SKIN_ID, getSkinById } from '../game/skins';
import { PlayerController } from '../game/player';
import { MARKETPLACE_ITEMS, TEXTURE_PACKS, getUnlockedMarketplaceItems, claimEventBlocks } from '../game/marketplaceCatalog';
import { MarketplaceItem, MarketplaceCategory, WorldType, BlockType } from '../types';
import {
  getCurrentFestivalInfo,
  hasClaimedFestivalEventGift,
  markFestivalEventGiftClaimed,
  queuePendingFestivalBlocks,
  getPendingFestivalBlocks
} from '../game/festivals';
import {
  OFFICIAL_YOUTUBE_URL,
  OFFICIAL_YOUTUBE_HANDLE,
  GOOGLE_PLAY_SKUS,
  detectPlayBillingEnvironment,
  executeGooglePlayPurchase,
  getGooglePlayReceipts,
  GooglePlayReceipt
} from '../game/googlePlayBilling';
import { CharacterCreatorPanel } from './CharacterCreatorPanel';
import { useTr } from '../i18nContext';

export type MarketTab =
  | 'festival'
  | 'marketplace'
  | 'mods'
  | 'character_creator'
  | 'vip'
  | 'deluxe_skins'
  | 'buy_points'
  | 'textures';

interface MarketModalProps {
  isOpen: boolean;
  onClose: () => void;
  player?: PlayerController | null;
  onOpenGoogleAccount: () => void;
  activeSkinId?: string;
  onSelectSkin?: (skinId: string) => void;
  initialTab?: MarketTab;
  onLoadAdventureWorld?: (
    worldType: WorldType,
    seed: number,
    name: string,
    gameMode: 'survival' | 'creative',
    customWorldId?: string,
    extra?: { skinId?: string; texturePackId?: string }
  ) => void;
  onApplyTexturePack?: (packId: string) => void;
  activeTexturePackId?: string;
  onInventoryUpdated?: () => void;
  onOpenEditWorldMods?: () => void;
}

interface PointTier {
  id: string;
  playProductKey: string;
  points: number;
  bonus: number;
  priceNT: number;
  label: string;
  badge?: string;
  isPopular?: boolean;
}

const POINT_TIERS: PointTier[] = [
  {
    id: 'tier_100',
    playProductKey: 'tier_100',
    points: 100,
    bonus: 0,
    priceNT: 100,
    label: '新手試玩包',
    badge: '入門首選'
  },
  {
    id: 'tier_500',
    playProductKey: 'tier_500',
    points: 500,
    bonus: 50,
    priceNT: 150,
    label: '冒險者特惠包',
    badge: '超值推薦'
  },
  {
    id: 'tier_1500',
    playProductKey: 'tier_1500',
    points: 1500,
    bonus: 200,
    priceNT: 200,
    label: '勇者探險包',
    isPopular: true,
    badge: '人氣最高 🔥'
  },
  {
    id: 'tier_3500',
    playProductKey: 'tier_3500',
    points: 3500,
    bonus: 500,
    priceNT: 280,
    label: '建築大師包',
    badge: '工匠必備'
  },
  {
    id: 'tier_6000',
    playProductKey: 'tier_6000',
    points: 6000,
    bonus: 1000,
    priceNT: 340,
    label: '以太天神包',
    badge: '尊榮特權'
  },
  {
    id: 'tier_10000',
    playProductKey: 'tier_10000',
    points: 10000,
    bonus: 2500,
    priceNT: 400,
    label: '終極傳奇包',
    badge: '最高性價比 👑'
  }
];

interface PlayCheckoutTarget {
  productKey: string;
  title: string;
  sku: string;
  priceNT: number;
  summary: string;
  overrideSkinId?: string;
}

// Authentic Minecraft Bedrock Artisan Emporium UI helpers
const MC_PANEL =
  'rounded-none bg-gradient-to-b from-[#272729] to-[#1d1e21] border-2 border-[#4f3e22] shadow-[inset_1px_1px_0_rgba(251,191,36,0.22),inset_-2px_-2px_0_#101113,0_8px_20px_rgba(0,0,0,0.45)]';
const MC_GILDED_PANEL =
  'rounded-none bg-gradient-to-b from-[#2a251d] via-[#221f19] to-[#181613] border-2 border-[#9d742b] shadow-[inset_1px_1px_0_rgba(253,224,71,0.38),inset_-2px_-2px_0_#110e09,0_12px_28px_rgba(0,0,0,0.55)]';
const MC_SUNKEN =
  'rounded-none bg-[#131417] border-2 border-[#0b0c0e] shadow-[inset_2px_2px_0_#070809,inset_-1px_-1px_0_rgba(251,191,36,0.16)]';
const MC_GREEN_BTN =
  'rounded-none bg-gradient-to-b from-[#45962e] to-[#327320] hover:from-[#52ae37] hover:to-[#3b8426] active:bg-[#2d661d] border-2 border-black shadow-[inset_2px_2px_0_#7fe05b,inset_-2px_-3px_0_#1b4210] text-white font-black transition-all cursor-pointer active:translate-y-[1px]';
const MC_GOLD_BTN =
  'rounded-none bg-gradient-to-b from-[#e0931b] to-[#b36c09] hover:from-[#f0a426] hover:to-[#c77b0e] active:bg-[#995f0a] border-2 border-[#2a1a03] shadow-[inset_2px_2px_0_#fde068,inset_-2px_-3px_0_#6b3f04,0_0_12px_rgba(251,191,36,0.2)] text-white font-black transition-all cursor-pointer active:translate-y-[1px]';
const MC_STONE_BTN =
  'rounded-none bg-gradient-to-b from-[#515357] to-[#3e4044] hover:from-[#62656a] hover:to-[#4a4c51] active:bg-[#38393b] border-2 border-black shadow-[inset_2px_2px_0_#85888e,inset_-2px_-3px_0_#202124] text-white font-bold transition-all cursor-pointer active:translate-y-[1px]';
const MC_CYAN_BTN =
  'rounded-none bg-gradient-to-b from-[#2580a2] to-[#1a5f7a] hover:from-[#2c96bd] hover:to-[#207292] active:bg-[#17546b] border-2 border-black shadow-[inset_2px_2px_0_#64c9ed,inset_-2px_-3px_0_#0d3849] text-white font-black transition-all cursor-pointer active:translate-y-[1px]';

const GildedCornerOrnaments: React.FC<{ color?: string }> = ({ color = '#fbbf24' }) => (
  <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
    {/* Top-Left */}
    <svg viewBox="0 0 18 18" className="absolute top-1 left-1 w-3.5 h-3.5 opacity-85" shapeRendering="crispEdges">
      <path d="M0 0 H14 V2 H2 V14 H0 Z" fill={color} />
      <rect x="4" y="4" width="3" height="3" fill="#fef08a" />
    </svg>
    {/* Top-Right */}
    <svg viewBox="0 0 18 18" className="absolute top-1 right-1 w-3.5 h-3.5 opacity-85" shapeRendering="crispEdges">
      <path d="M18 0 H4 V2 H16 V14 H18 Z" fill={color} />
      <rect x="11" y="4" width="3" height="3" fill="#fef08a" />
    </svg>
    {/* Bottom-Left */}
    <svg viewBox="0 0 18 18" className="absolute bottom-1 left-1 w-3.5 h-3.5 opacity-85" shapeRendering="crispEdges">
      <path d="M0 18 H14 V16 H2 V4 H0 Z" fill={color} />
      <rect x="4" y="11" width="3" height="3" fill="#fef08a" />
    </svg>
    {/* Bottom-Right */}
    <svg viewBox="0 0 18 18" className="absolute bottom-1 right-1 w-3.5 h-3.5 opacity-85" shapeRendering="crispEdges">
      <path d="M18 18 H4 V16 H16 V4 H18 Z" fill={color} />
      <rect x="11" y="11" width="3" height="3" fill="#fef08a" />
    </svg>
  </div>
);

interface WanderingTraderStallProps {
  mode?: 'offline' | 'storefront';
  className?: string;
}

const WanderingTraderStallIllustration: React.FC<WanderingTraderStallProps> = ({
  mode = 'offline',
  className = ''
}) => {
  const isStorefront = mode === 'storefront';
  return (
    <svg
      viewBox="0 0 280 180"
      className={
        className ||
        'w-64 sm:w-72 h-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]'
      }
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ground Platform */}
      <rect x="14" y="152" width="252" height="12" fill="#4f3721" stroke="#18120c" strokeWidth="2" />
      <rect x="14" y="146" width="252" height="8" fill="#4a8f34" stroke="#1b3a12" strokeWidth="2" />

      {/* Wooden Market Stall Frame */}
      <rect x="118" y="42" width="10" height="106" fill="#7c522c" stroke="#24160b" strokeWidth="2" />
      <rect x="236" y="42" width="10" height="106" fill="#7c522c" stroke="#24160b" strokeWidth="2" />
      <rect x="114" y="106" width="136" height="40" fill="#8d5d33" stroke="#24160b" strokeWidth="2" />
      <rect x="110" y="98" width="144" height="10" fill="#a8703f" stroke="#24160b" strokeWidth="2" />
      {/* Wooden Stall Sign Planks */}
      <rect x="128" y="114" width="108" height="22" fill="#5c3a1f" stroke="#24160b" strokeWidth="1.5" />
      <text
        x="182"
        y="129"
        textAnchor="middle"
        fill={isStorefront ? '#86efac' : '#fde68a'}
        fontSize="10"
        fontWeight="900"
        fontFamily="monospace"
      >
        {isStorefront ? 'TRADER STALL' : 'OFFLINE 404'}
      </text>

      {/* Striped Canopy Awning (Red & Cream Pixel Blocks + Gentle Breeze) */}
      <g className="animate-mkt-awning-breeze">
        <rect x="108" y="28" width="22" height="18" fill="#dc2626" stroke="#24160b" strokeWidth="1.8" />
        <rect x="130" y="28" width="22" height="18" fill="#fef3c7" stroke="#24160b" strokeWidth="1.8" />
        <rect x="152" y="28" width="22" height="18" fill="#dc2626" stroke="#24160b" strokeWidth="1.8" />
        <rect x="174" y="28" width="22" height="18" fill="#fef3c7" stroke="#24160b" strokeWidth="1.8" />
        <rect x="196" y="28" width="22" height="18" fill="#dc2626" stroke="#24160b" strokeWidth="1.8" />
        <rect x="218" y="28" width="22" height="18" fill="#fef3c7" stroke="#24160b" strokeWidth="1.8" />
        <rect x="240" y="28" width="18" height="18" fill="#dc2626" stroke="#24160b" strokeWidth="1.8" />
        {/* Canopy Valance */}
        <rect x="108" y="44" width="22" height="8" fill="#991b1b" stroke="#24160b" strokeWidth="1.5" />
        <rect x="130" y="44" width="22" height="8" fill="#fde68a" stroke="#24160b" strokeWidth="1.5" />
        <rect x="152" y="44" width="22" height="8" fill="#991b1b" stroke="#24160b" strokeWidth="1.5" />
        <rect x="174" y="44" width="22" height="8" fill="#fde68a" stroke="#24160b" strokeWidth="1.5" />
        <rect x="196" y="44" width="22" height="8" fill="#991b1b" stroke="#24160b" strokeWidth="1.5" />
        <rect x="218" y="44" width="22" height="8" fill="#fde68a" stroke="#24160b" strokeWidth="1.5" />
        <rect x="240" y="44" width="18" height="8" fill="#991b1b" stroke="#24160b" strokeWidth="1.5" />
      </g>

      {/* Swinging Hanging Lantern on Stall */}
      <g className="animate-mkt-lantern-swing">
        <line x1="138" y1="50" x2="138" y2="62" stroke="#1e293b" strokeWidth="2" />
        <rect x="128" y="59" width="20" height="20" fill="#fbbf24" opacity="0.22" className="animate-mkt-glow-pulse" />
        <rect x="132" y="62" width="12" height="14" fill="#1e293b" stroke="#090d14" strokeWidth="1.5" />
        <rect x="135" y="65" width="6" height="8" fill="#fde047" className="animate-mkt-glow-pulse" />
      </g>

      {/* Animated Wares on Stall Counter (Emerald, Bubbling Potion, Gleaming Chest Box) */}
      <g className="animate-mkt-float-slow">
        <polygon points="154,82 162,88 154,94 146,88" fill="#22c55e" stroke="#052e16" strokeWidth="1.5" />
        <rect x="152" y="85" width="3" height="3" fill="#bbf7d0" />
      </g>
      <g className="animate-mkt-bubble-rise">
        <rect x="176" y="72" width="3" height="3" fill="#7dd3fc" />
        <rect x="180" y="67" width="2" height="2" fill="#e0f2fe" />
      </g>
      <rect x="172" y="84" width="12" height="14" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" />
      <rect x="175" y="80" width="6" height="4" fill="#d97706" stroke="#18120c" strokeWidth="1" />
      <rect x="196" y="80" width="22" height="18" fill="#b45309" stroke="#24160b" strokeWidth="1.5" />
      <rect x="205" y="87" width="4" height="5" fill="#fde047" stroke="#0f172a" strokeWidth="1" className="animate-mkt-glow-pulse" />

      {/* Companion Trader Llama peeking & bobbing beside stall */}
      <g className="animate-mkt-llama-bob">
        <rect x="220" y="100" width="24" height="24" fill="#e7d7be" stroke="#2d2318" strokeWidth="1.5" />
        <rect x="224" y="76" width="14" height="28" fill="#e7d7be" stroke="#2d2318" strokeWidth="1.5" />
        <rect x="224" y="68" width="5" height="9" fill="#d4be9c" stroke="#2d2318" strokeWidth="1.2" />
        <rect x="233" y="68" width="5" height="9" fill="#d4be9c" stroke="#2d2318" strokeWidth="1.2" />
        <g className="animate-save-smiley-blink">
          <rect x="226" y="81" width="3" height="3" fill="#1e293b" />
          <rect x="233" y="81" width="3" height="3" fill="#1e293b" />
        </g>
        <rect x="226" y="85" width="10" height="6" fill="#c7b299" />
        {/* Llama Blue/Gold Rug */}
        <rect x="220" y="102" width="24" height="14" fill="#1d4ed8" stroke="#fbbf24" strokeWidth="1.5" />
        <rect x="221" y="124" width="6" height="22" fill="#d4be9c" stroke="#2d2318" strokeWidth="1.5" />
        <rect x="237" y="124" width="6" height="22" fill="#d4be9c" stroke="#2d2318" strokeWidth="1.5" />
      </g>

      {/* Animated Wandering Trader Character (Front Left) */}
      <g className="animate-mkt-trader-idle">
        {/* Robe & Lower Legs */}
        <rect x="44" y="122" width="16" height="24" fill="#173475" stroke="#0a1636" strokeWidth="1.6" />
        <rect x="60" y="122" width="16" height="24" fill="#142d66" stroke="#0a1636" strokeWidth="1.6" />
        <rect x="44" y="140" width="16" height="6" fill="#422006" stroke="#0a1636" strokeWidth="1.2" />
        <rect x="60" y="140" width="16" height="6" fill="#422006" stroke="#0a1636" strokeWidth="1.2" />
        {/* Royal Blue Robe Torso + Gold Trim */}
        <rect x="40" y="80" width="40" height="44" fill="#1e40af" stroke="#0a1636" strokeWidth="1.8" />
        <rect x="57" y="80" width="6" height="44" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
        <rect x="40" y="114" width="40" height="5" fill="#d97706" />
        {/* Animated Crossed Trader Sleeves + Held Emerald Sparkle */}
        <g className="animate-mkt-trader-arms">
          <rect x="34" y="92" width="52" height="16" rx="2" fill="#2563eb" stroke="#0a1636" strokeWidth="1.8" />
          <rect x="52" y="94" width="16" height="12" fill="#1d4ed8" stroke="#fbbf24" strokeWidth="1.2" />
          {isStorefront && (
            <polygon points="88,88 94,94 88,100 82,94" fill="#22c55e" stroke="#052e16" strokeWidth="1.4" />
          )}
        </g>
        {/* Hood & Head */}
        <rect x="41" y="34" width="38" height="44" fill="#1e3a8a" stroke="#0a1636" strokeWidth="1.8" />
        <rect x="43" y="34" width="34" height="5" fill="#fbbf24" />
        {/* Face */}
        <rect x="46" y="42" width="28" height="32" fill="#d69c77" stroke="#451a03" strokeWidth="1.2" />
        {/* Unibrow */}
        <rect x="48" y="47" width="24" height="4" fill="#3f2718" />
        {/* Blinking Emerald Eyes */}
        <g className="animate-save-smiley-blink">
          <rect x="50" y="52" width="5" height="5" fill="#ffffff" />
          <rect x="52" y="53" width="3" height="4" fill="#16a34a" />
          <rect x="65" y="52" width="5" height="5" fill="#ffffff" />
          <rect x="65" y="53" width="3" height="4" fill="#16a34a" />
        </g>
        {/* Villager Nose */}
        <rect x="56" y="56" width="8" height="14" fill="#bd825e" stroke="#6b3b1e" strokeWidth="1.2" />
      </g>

      {/* Floating Status Badge above Trader */}
      <g className="animate-mkt-float-slow">
        {isStorefront ? (
          <>
            <rect x="78" y="10" width="28" height="22" fill="#14532d" stroke="#18181b" strokeWidth="2" />
            <polygon points="92,14 98,21 92,28 86,21" fill="#4ade80" stroke="#052e16" strokeWidth="1.2" />
            <rect x="90" y="17" width="2" height="2" fill="#ffffff" />
          </>
        ) : (
          <>
            <rect x="78" y="12" width="28" height="22" fill="#7f1d1d" stroke="#18181b" strokeWidth="2" />
            <path d="M84 26 L100 18 M84 18 L100 26" stroke="#fca5a5" strokeWidth="2.8" strokeLinecap="square" />
          </>
        )}
      </g>
    </svg>
  );
};

export const MarketModal: React.FC<MarketModalProps> = ({
  isOpen,
  onClose,
  player,
  onOpenGoogleAccount,
  activeSkinId,
  onSelectSkin,
  initialTab = 'marketplace',
  onLoadAdventureWorld,
  onApplyTexturePack,
  activeTexturePackId = 'classic',
  onInventoryUpdated,
  onOpenEditWorldMods
}) => {
  const { tr } = useTr();
  const [activeTab, setActiveTab] = useState<MarketTab>(initialTab);
  const [selectedCategory, setSelectedCategory] = useState<MarketplaceCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [points, setPoints] = useState<number>(100);
  const [googleUser, setGoogleUser] = useState<GoogleUserProfile | null>(null);
  const [vipInfo, setVipInfo] = useState<VipSubscriptionInfo>(getVipStatus());
  const [unlockedSkins, setUnlockedSkins] = useState<string[]>(getUnlockedSkins());
  const [enabledMods, setEnabledMods] = useState<string[]>(() => getEnabledMods());
  const [unlockedItems, setUnlockedItems] = useState<string[]>(() => getUnlockedMarketplaceItems());

  const [detailItem, setDetailItem] = useState<MarketplaceItem | null>(null);
  const [claimedDailyGift, setClaimedDailyGift] = useState<boolean>(() => {
    const today = new Date().toDateString();
    return localStorage.getItem('minecraft_daily_gift_date') === today;
  });

  const festivalInfo = useMemo(() => getCurrentFestivalInfo(), [isOpen]);
  const [claimedFestivalGift, setClaimedFestivalGift] = useState<boolean>(() =>
    hasClaimedFestivalEventGift(festivalInfo.activeFestival.id)
  );
  const [pendingBlocksCount, setPendingBlocksCount] = useState<number>(() =>
    getPendingFestivalBlocks().reduce((acc, g) => acc + g.count, 0)
  );

  // Google Play Checkout State
  const [checkoutTarget, setCheckoutTarget] = useState<PlayCheckoutTarget | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'linepay' | 'gpay' | 'telecom'>('gpay');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [playEnvLabel, setPlayEnvLabel] = useState<string>('Google Play 商店結帳通道');
  const [playReceipts, setPlayReceipts] = useState<GooglePlayReceipt[]>(() => getGooglePlayReceipts());
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'warn'; text: string } | null>(null);

  const [isVipProcessing, setIsVipProcessing] = useState<boolean>(false);
  const [heroSlideIndex, setHeroSlideIndex] = useState<number>(0);
  const [isHeroPaused, setIsHeroPaused] = useState<boolean>(false);
  const isNavigatorOnline = useOnlineStatus();
  const [isHealthOffline, setIsHealthOffline] = useState<boolean>(false);
  const [isCheckingNet, setIsCheckingNet] = useState<boolean>(false);

  const featuredModItems = useMemo(
    () => MARKETPLACE_ITEMS.filter((item) => item.category === 'mods' && Boolean(item.modId)),
    []
  );

  const verifyNetwork = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsHealthOffline(true);
      return;
    }
    setIsCheckingNet(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(`/api/health?t=${Date.now()}`, {
        cache: 'no-store',
        signal: controller.signal
      });
      setIsHealthOffline(!res.ok);
    } catch {
      setIsHealthOffline(true);
    } finally {
      window.clearTimeout(timer);
      setIsCheckingNet(false);
    }
  }, []);

  const showBanner = (type: 'success' | 'warn', text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => {
      setStatusBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setUnlockedItems(getUnlockedMarketplaceItems());
      detectPlayBillingEnvironment().then((env) => setPlayEnvLabel(env.label));
      void verifyNetwork();
    }
  }, [isOpen, initialTab, verifyNetwork]);

  useEffect(() => {
    if (isOpen && isNavigatorOnline) {
      void verifyNetwork();
    }
  }, [isOpen, isNavigatorOnline, verifyNetwork]);

  useEffect(() => {
    const update = () => {
      setPoints(getActivePoints());
      setGoogleUser(getStoredUser());
      setVipInfo(getVipStatus());
      setUnlockedSkins(getUnlockedSkins());
      setClaimedFestivalGift(hasClaimedFestivalEventGift(festivalInfo.activeFestival.id));
      setPendingBlocksCount(getPendingFestivalBlocks().reduce((acc, g) => acc + g.count, 0));
      setPlayReceipts(getGooglePlayReceipts());
      setEnabledMods(getEnabledMods());
      setUnlockedItems(getUnlockedMarketplaceItems());
    };
    update();
    window.addEventListener('google_user_updated', update);
    window.addEventListener('vip_status_updated', update);
    window.addEventListener('skins_updated', update);
    window.addEventListener('festival_updated', update);
    window.addEventListener('marketplace_updated', update);
    window.addEventListener('google_play_receipts_updated', update);
    window.addEventListener('mods_updated', update);
    return () => {
      window.removeEventListener('google_user_updated', update);
      window.removeEventListener('vip_status_updated', update);
      window.removeEventListener('skins_updated', update);
      window.removeEventListener('festival_updated', update);
      window.removeEventListener('marketplace_updated', update);
      window.removeEventListener('google_play_receipts_updated', update);
      window.removeEventListener('mods_updated', update);
    };
  }, [isOpen, festivalInfo.activeFestival.id]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'marketplace' || isHeroPaused || featuredModItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % featuredModItems.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isOpen, activeTab, isHeroPaused, featuredModItems.length]);

  if (!isOpen) return null;

  const saveUnlockedItems = (items: string[]) => {
    const deduped = Array.from(new Set(items));
    setUnlockedItems(deduped);
    localStorage.setItem('minecraft_unlocked_marketplace_items', JSON.stringify(deduped));
    window.dispatchEvent(new CustomEvent('marketplace_updated'));
    window.dispatchEvent(new CustomEvent('mods_updated'));
  };

  const deliverBlocksToWorldOrQueue = (grants: { id: BlockType; count: number }[]): boolean => {
    if (player && !player.isBackgroundMode) {
      let grantedAny = false;
      for (const g of grants) {
        if (player.addItemToInventory(g.id, g.count)) {
          grantedAny = true;
        }
      }
      if (grantedAny) {
        player.updateHeldItemMesh();
        onInventoryUpdated?.();
        return true;
      }
    }
    queuePendingFestivalBlocks(grants);
    setPendingBlocksCount(getPendingFestivalBlocks().reduce((acc, g) => acc + g.count, 0));
    return false;
  };

  const handleConfirmGooglePlayPurchase = async () => {
    if (!checkoutTarget) return;
    setIsProcessing(true);
    soundManager.playButtonClick();

    const res = await executeGooglePlayPurchase({
      productKey: checkoutTarget.productKey,
      paymentMethod,
      overrideSkinId: checkoutTarget.overrideSkinId,
      onDeliverBlocksToPlayer: deliverBlocksToWorldOrQueue
    });

    setIsProcessing(false);
    if (!res.success) {
      showBanner('warn', tr(res.error || 'Google Play 結帳未完成。'));
      return;
    }

    setPoints(getActivePoints());
    setUnlockedSkins(getUnlockedSkins());
    setPlayReceipts(getGooglePlayReceipts());
    if (checkoutTarget.overrideSkinId && onSelectSkin) {
      onSelectSkin(checkoutTarget.overrideSkinId);
    }

    const receiptOrder = res.receipt?.orderId || 'GP-OK';
    setCheckoutTarget(null);
    confetti({ particleCount: 80, spread: 75, origin: { y: 0.6 } });
    soundManager.playCraftSuccess();
    showBanner('success', tr('🎉 Google Play 付款成功 ({order})！道具與點數已立即發放！', { order: receiptOrder }));
  };

  const handleSubscribeVipInMarket = async () => {
    setIsVipProcessing(true);
    soundManager.playButtonClick();

    const res = await executeGooglePlayPurchase({
      productKey: 'vip_monthly',
      paymentMethod: 'gpay'
    });

    setIsVipProcessing(false);
    if (res.success) {
      setVipInfo(getVipStatus());
      setPoints(getActivePoints());
      setPlayReceipts(getGooglePlayReceipts());
      soundManager.playCraftSuccess();
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      showBanner(
        'success',
        tr('👑 Google Play 訂閱成功 ({order})！已解鎖「萬界融合神域」並贈送 500 方塊幣！', {
          order: res.receipt?.orderId || ''
        })
      );
    } else if (res.error) {
      showBanner('warn', tr(res.error));
    }
  };

  const handleClaimDailyGift = () => {
    if (claimedDailyGift) return;
    const bonus = festivalInfo.activeFestival.dailyGiftMinecoins || 200;
    const newBalance = addPoints(bonus);
    setPoints(newBalance);
    setClaimedDailyGift(true);
    localStorage.setItem('minecraft_daily_gift_date', new Date().toDateString());

    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    soundManager.playCraftSuccess();
    showBanner('success', tr('🎁 領取今日節慶每日好禮！獲得 {bonus} 方塊幣！', { bonus }));
  };

  const handleClaimFestivalEventGift = () => {
    if (claimedFestivalGift) return;
    const active = festivalInfo.activeFestival;
    const newBalance = addPoints(active.eventFreeCoins);
    setPoints(newBalance);
    markFestivalEventGiftClaimed(active.id);
    setClaimedFestivalGift(true);
    claimEventBlocks(active.featuredBlocks.map((b) => b.id));
    const matchingFreePackIds = MARKETPLACE_ITEMS.filter(
      (it) => it.category === 'festival_blocks' && it.festivalId === active.id && it.isFree
    ).map((it) => it.id);
    if (matchingFreePackIds.length > 0) {
      saveUnlockedItems([...unlockedItems, ...matchingFreePackIds]);
    }

    const deliveredNow = deliverBlocksToWorldOrQueue(
      active.featuredBlocks.map((b) => ({ id: b.id, count: b.count }))
    );

    confetti({ particleCount: 95, spread: 85, origin: { y: 0.58 } });
    soundManager.playCraftSuccess();
    showBanner(
      'success',
      deliveredNow
        ? tr('{emoji} 已領取【{name}】好禮：{coins} 點 + 限定節日方塊已直接放入背包！', {
            emoji: active.emoji,
            name: tr(active.name),
            coins: active.eventFreeCoins
          })
        : tr('{emoji} 已領取【{name}】好禮：{coins} 點 + 限定方塊已存入待領箱（進入世界自動發放）！', {
            emoji: active.emoji,
            name: tr(active.name),
            coins: active.eventFreeCoins
          })
    );
  };

  const handleItemAction = (item: MarketplaceItem) => {
    const isOwned = unlockedItems.includes(item.id);
    const itemTitle = tr(item.title);
    const isFreeClaim = Boolean(item.isFree || item.priceMinecoins <= 0);

    if (!isOwned) {
      if (!isFreeClaim) {
        if (points < item.priceMinecoins) {
          soundManager.playButtonClick();
          showBanner(
            'warn',
            tr('方塊幣餘額不足！購買【{title}】需要 {price} 點，目前餘額 {cur} 點，請前往 Google Play 儲值。', {
              title: itemTitle,
              price: item.priceMinecoins,
              cur: points
            })
          );
          setActiveTab('buy_points');
          return;
        }

        const success = spendPoints(item.priceMinecoins, item.id);
        if (!success) return;
      }

      const next = [...unlockedItems, item.id];
      saveUnlockedItems(next);
      setPoints(getActivePoints());
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      soundManager.playCraftSuccess();

      if (item.skinId) {
        unlockSkin(item.skinId);
        setUnlockedSkins(getUnlockedSkins());
        onSelectSkin?.(item.skinId);
      }
      if (item.category === 'mods' && item.modId) {
        if (onOpenEditWorldMods) {
          showBanner(
            'success',
            isFreeClaim
              ? tr('🎁 已領取模組【{title}】！請至「編輯世界 → 行為模組」點擊「加入 +」或「取消」套用至世界！', {
                  title: itemTitle
                })
              : tr('🧩 已購買模組【{title}】！請至「編輯世界 → 行為模組」點擊「加入 +」或「取消」套用至世界！', {
                  title: itemTitle
                })
          );
          return;
        }
        const currentMods = getEnabledMods();
        if (currentMods.length >= MAX_STACKED_MODS && !currentMods.includes(item.modId)) {
          showBanner(
            'warn',
            tr('🎁 已領取【{title}】！目前已同時疊加 {max} 個模組，請先停用一個舊模組再啟用。', {
              title: itemTitle,
              max: MAX_STACKED_MODS
            })
          );
          return;
        }
        const activeList = setModEnabled(item.modId, true);
        setEnabledMods(activeList);
        showBanner(
          'success',
          isFreeClaim
            ? tr('🎁 已免費領取並啟用模組【{title}】！新方塊與合成配方已加入！', { title: itemTitle })
            : tr('🧩 已購買並啟用模組【{title}】！新方塊與合成配方已加入！', { title: itemTitle })
        );
        return;
      }
      if (item.blockGrants && item.blockGrants.length > 0) {
        claimEventBlocks(item.blockGrants.map((g) => g.id));
        const direct = deliverBlocksToWorldOrQueue(item.blockGrants);
        showBanner(
          'success',
          direct
            ? isFreeClaim
              ? tr('🎁 已免費領取【{title}】並直接發放節日方塊至背包！', { title: itemTitle })
              : tr('🎉 已購買【{title}】並直接發放節日方塊至背包！', { title: itemTitle })
            : isFreeClaim
            ? tr('🎁 已免費領取【{title}】！方塊將在進入世界後自動放入背包！', { title: itemTitle })
            : tr('🎉 已購買【{title}】！方塊將在進入世界後自動放入背包！', { title: itemTitle })
        );
        return;
      }

      showBanner(
        'success',
        isFreeClaim
          ? tr('🎁 已免費領取【{title}】！', { title: itemTitle })
          : tr('🎉 成功購買【{title}】！', { title: itemTitle })
      );
      return;
    }

    if (item.category === 'mods' && item.modId) {
      if (onOpenEditWorldMods) {
        soundManager.playButtonClick();
        onOpenEditWorldMods();
        return;
      }
      const res = toggleModEnabled(item.modId);
      setEnabledMods(res.activeMods);
      soundManager.playButtonClick();
      if (res.limitReached) {
        showBanner(
          'warn',
          tr('⚠️ 最多只能同時疊加 {max} 個模組！請先停用其中一個模組。', { max: MAX_STACKED_MODS })
        );
        return;
      }
      if (res.enabled) {
        soundManager.playCraftSuccess();
        showBanner(
          'success',
          tr('🧩 已啟用模組【{title}】！專屬方塊、道具與合成配方已載入！', { title: itemTitle })
        );
      } else {
        showBanner(
          'warn',
          tr('⏸️ 已停用模組【{title}】！該模組方塊與配方已從背包與合成台移除。', { title: itemTitle })
        );
      }
    } else if (item.category === 'worlds' || item.category === 'mashups' || item.worldType) {
      if (item.skinId) {
        unlockSkin(item.skinId);
        setUnlockedSkins(getUnlockedSkins());
        onSelectSkin?.(item.skinId);
      }
      if (item.texturePackId) {
        onApplyTexturePack?.(item.texturePackId);
      }
      if (onLoadAdventureWorld) {
        onClose();
        onLoadAdventureWorld(
          item.worldType || 'default',
          item.worldSeed || 88888,
          itemTitle,
          item.gameMode || 'survival',
          item.customWorldId || item.id,
          { skinId: item.skinId, texturePackId: item.texturePackId }
        );
      }
    } else if (item.category === 'skins' || item.skinId) {
      if (item.skinId) {
        unlockSkin(item.skinId);
        setUnlockedSkins(getUnlockedSkins());
        onSelectSkin?.(item.skinId);
        soundManager.playButtonClick();
        showBanner('success', tr('✨ 已切換造型為【{title}】！', { title: itemTitle }));
      }
    } else if (item.category === 'textures' || item.texturePackId) {
      if (onApplyTexturePack && item.texturePackId) {
        onApplyTexturePack(item.texturePackId);
        soundManager.playButtonClick();
        showBanner('success', tr('🎨 已套用材質包【{title}】！', { title: itemTitle }));
      }
    } else if (item.category === 'festival_blocks' || (item.blockGrants && item.blockGrants.length > 0)) {
      const grants = item.blockGrants || [];
      claimEventBlocks(grants.map((g) => g.id));
      const direct = deliverBlocksToWorldOrQueue(grants);
      soundManager.playCraftSuccess();
      showBanner(
        'success',
        direct
          ? tr('🎁 已將【{title}】限定節日方塊發放至您的背包！', { title: itemTitle })
          : tr('🎁 已排入領取隊列！進入任意世界時將自動獲得【{title}】方塊！', { title: itemTitle })
      );
    } else if (item.category === 'perks') {
      if (player && !player.isBackgroundMode) {
        if (item.id === 'perk_celestial_pickaxe') {
          player.addItemToInventory('diamond_pickaxe', 1);
        } else if (item.id === 'perk_angel_wings') {
          player.isFlying = true;
          player.addItemToInventory('cloud_block', 32);
        } else if (item.id === 'perk_ultimate_vault') {
          player.addItemToInventory('diamond_block', 64);
          player.addItemToInventory('emerald_block', 64);
          player.addItemToInventory('redstone_block', 64);
          player.addItemToInventory('obsidian', 64);
        }
        player.updateHeldItemMesh();
        onInventoryUpdated?.();
        soundManager.playCraftSuccess();
        showBanner('success', tr('📦 已將【{title}】道具發放至您的背包中！', { title: itemTitle }));
      } else {
        showBanner('warn', tr('請先進入一個遊戲世界後，再點擊領取特權道具至背包。'));
      }
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredItems = MARKETPLACE_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      tr(item.title).toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      tr(item.description).toLowerCase().includes(q) ||
      item.creator.toLowerCase().includes(q) ||
      tr(item.creator).toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const activeFest = festivalInfo.activeFestival;
  const activeFestSkin = getSkinById(activeFest.featuredSkinId);
  const isFestSkinUnlocked = unlockedSkins.includes(activeFestSkin.id);

  return (
    <div
      id="minecraft-marketplace-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 pt-safe pb-safe bg-[radial-gradient(circle_at_50%_35%,rgba(34,26,12,0.88),rgba(4,5,7,0.95))] select-none font-mono animate-in fade-in duration-150"
    >
      <div className="relative flex flex-col w-full max-w-6xl h-[93dvh] max-h-[820px] rounded-none bg-[#1b1c1f] border-2 border-[#8c6724] shadow-[inset_0_0_0_1px_rgba(251,191,36,0.32),inset_2px_2px_0_#595b5f,inset_-2px_-2px_0_#0e0f10,0_28px_80px_rgba(0,0,0,0.96)] text-white overflow-hidden">
        {/* Top gilded architectural filigree beam */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#593c11] via-[#fde047] to-[#593c11] shrink-0" />

        {/* ============================================================== */}
        {/* GILDED ARTISAN EMPORIUM TOP BAR                                */}
        {/* ============================================================== */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-gradient-to-b from-[#2f2b24] via-[#242322] to-[#1a1a1c] border-b-2 border-[#6a4c1b] shadow-[inset_0_1px_0_rgba(253,224,71,0.28)]">
          <div className="flex items-center gap-3 min-w-0">
            {/* Lantern-lit Wandering Trader & Striped Market Stall Crest */}
            <div
              className="relative w-16 h-11 rounded-none border-2 border-[#a57828] bg-gradient-to-b from-[#1a263c] to-[#0e1523] shadow-[0_0_16px_rgba(251,191,36,0.22),inset_1px_1px_0_#fde047,inset_-2px_-2px_0_#090e17] flex items-center justify-center overflow-hidden shrink-0"
              aria-hidden="true"
            >
              <WanderingTraderStallIllustration mode="storefront" className="w-full h-full" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  className="text-base sm:text-lg font-black tracking-wider truncate bg-gradient-to-r from-[#fef08a] via-[#fbbf24] to-[#f59e0b] bg-clip-text text-transparent"
                  style={{ filter: 'drop-shadow(1px 2px 0 rgba(0,0,0,0.9))' }}
                >
                  {tr('盜版Rickie -2015 市集')}
                </h2>
                <span className="px-1.5 py-0.5 bg-[#162b15] border border-[#4a9338] text-[10px] font-bold text-[#6ef76e]">
                  {tr('Google Play 內購支援')}
                </span>
                {vipInfo.isActive && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#31240a] border border-[#fbbf24]/70 text-[10px] font-black text-[#fef08a]">
                    <Crown className="h-3 w-3 text-[#fbbf24]" />
                    <span>{tr('創世 VIP')}</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-amber-100/75 truncate mt-0.5">
                {tr('自動節日限定活動 • 節日限定造型與方塊 • Google Play 儲值與 VIP')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Official YouTube Channel Link */}
            <a
              href={OFFICIAL_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] items-center gap-1.5 rounded-none border-2 border-[#420c0e] bg-gradient-to-b from-[#b4272c] to-[#871b1f] hover:from-[#ca2e34] hover:to-[#9b2025] shadow-[inset_1px_1px_0_#f2797d,inset_-2px_-2px_0_#4d0e10] px-3 py-1.5 text-xs font-bold text-white transition-all"
              title={tr('前往官方 YouTube 頻道')}
            >
              <Youtube className="h-4 w-4 text-white shrink-0" />
              <span className="hidden md:inline">
                {tr('官方頻道 {handle}', { handle: OFFICIAL_YOUTUBE_HANDLE })}
              </span>
              <span className="md:hidden">{tr('YT 官方')}</span>
              <ExternalLink className="h-3 w-3 opacity-85" />
            </a>

            {/* Daily Gift Button */}
            <button
              onClick={handleClaimDailyGift}
              disabled={claimedDailyGift}
              className={`hidden sm:flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs ${
                claimedDailyGift
                  ? 'rounded-none bg-[#232427] text-stone-400 border-2 border-[#121315] cursor-not-allowed'
                  : MC_GREEN_BTN
              }`}
            >
              <Gift className="h-4 w-4 shrink-0" />
              <span>
                {claimedDailyGift
                  ? tr('今日好禮已領')
                  : tr('領取每日 {n} 點', { n: activeFest.dailyGiftMinecoins })}
              </span>
            </button>

            {/* Jeweled Minecoins Vault Balance */}
            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                setActiveTab('buy_points');
              }}
              className="flex min-h-[40px] items-center gap-2 rounded-none border-2 border-[#9d742b] bg-gradient-to-b from-[#2a2213] to-[#161209] hover:from-[#362b18] hover:to-[#1d170c] shadow-[inset_1px_1px_0_#f7be4a,0_0_14px_rgba(251,191,36,0.16)] cursor-pointer px-3 py-1.5 text-xs font-black text-[#fde047] transition-all"
              title={tr('點擊使用 Google Play 儲值方塊幣')}
            >
              <Coins className="h-4 w-4 text-[#fbbf24] shrink-0" />
              <span className="tabular-nums">{tr('{n} 點', { n: points.toLocaleString() })}</span>
              <span className="px-1.5 py-0.5 bg-[#193b14] border border-[#4a9338] text-[10px] text-[#6ef76e]">
                {tr('+Play儲值')}
              </span>
            </button>

            <button
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
              }}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center ${MC_STONE_BTN}`}
              aria-label={tr('返回')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!isNavigatorOnline || isHealthOffline ? (
          <div
            id="market-offline-404"
            className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-[#191a1c] text-center overflow-y-auto"
          >
            <div className="max-w-md w-full bg-[#222326] border-2 border-black shadow-[inset_2px_2px_0_#46484d,inset_-2px_-2px_0_#111213,0_16px_40px_rgba(0,0,0,0.6)] p-6 sm:p-8 flex flex-col items-center gap-4">
              <WanderingTraderStallIllustration />

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#3f1616] border-2 border-black text-rose-300 text-xs font-black tracking-widest">
                  <WifiOff className="h-3.5 w-3.5 shrink-0" />
                  <span>404</span>
                </div>

                <h3
                  className="text-2xl sm:text-3xl font-black text-[#ffff55] tracking-widest"
                  style={{ textShadow: '2px 2px 0 #141414' }}
                >
                  404
                </h3>

                <p className="text-sm sm:text-base font-bold text-stone-100 leading-relaxed">
                  {tr('404很抱歉請您檢查一次網路連線狀況在是一次')}
                </p>
              </div>

              <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <button
                  id="market-offline-retry-btn"
                  type="button"
                  disabled={isCheckingNet}
                  onClick={() => {
                    soundManager.playButtonClick();
                    void verifyNetwork();
                  }}
                  className={`w-full sm:w-auto min-h-[44px] px-5 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm ${MC_GREEN_BTN}`}
                >
                  <RefreshCw className={`h-4 w-4 ${isCheckingNet ? 'animate-spin' : ''}`} />
                  <span>{isCheckingNet ? tr('連線檢查中...') : tr('重新檢查連線')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    onClose();
                  }}
                  className={`w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs sm:text-sm ${MC_STONE_BTN}`}
                >
                  {tr('返回')}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
        {/* Account & Pending Blocks Sub-header */}
        <div className="flex flex-wrap items-center justify-between border-b-2 border-[#4d3917] bg-[#151618] px-4 sm:px-5 py-2 text-xs gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            {googleUser ? (
              <div className="flex items-center gap-2 text-[#55ff55]">
                <img
                  src={googleUser.avatar}
                  alt={googleUser.name}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-none border border-[#9d742b] object-cover"
                />
                <span className="font-bold text-amber-50">{googleUser.name}</span>
                <span className="text-[10px] text-emerald-300 font-semibold">
                  ({googleUser.email})
                </span>
              </div>
            ) : (
              <button
                onClick={onOpenGoogleAccount}
                className="flex items-center gap-1.5 text-[11px] text-[#fde047] hover:text-[#fef08a] hover:underline cursor-pointer"
              >
                <UserCheck className="h-4 w-4 text-[#fbbf24]" />
                <span>{tr('登入 Google 帳號以連結 Google Play 儲值記錄')}</span>
              </button>
            )}

            {pendingBlocksCount > 0 && (
              <span className="px-2 py-0.5 bg-[#0f2331] border border-[#2c6e91] text-[11px] text-sky-300 font-bold">
                {tr('📦 待領箱內有 {n} 個節日方塊（進入世界後自動發放）', {
                  n: pendingBlocksCount
                })}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-stone-300">
            <span className="text-stone-400">{tr('今日：{date}', { date: festivalInfo.currentDateLabel })}</span>
            <span className="text-[#8b6320]">◆</span>
            {festivalInfo.isExactWindow ? (
              <span className="px-2 py-0.5 bg-[#292010] border border-[#75541c] text-[#fde047] font-bold">
                {activeFest.emoji} {tr(activeFest.name)} {tr('(活動進行中)')}
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-[#1b1c20] border border-[#3a3c42] text-stone-200 font-bold">
                {tr('一般日休整中・下次 {name} 倒數 {n} 天', {
                  name: tr(activeFest.name),
                  n: festivalInfo.daysUntilNext
                })}
              </span>
            )}
          </div>
        </div>

        {/* Status notification banner */}
        {statusBanner && (
          <div
            className={`flex items-center justify-between gap-2 border-b-2 border-black px-5 py-2.5 text-xs font-bold ${
              statusBanner.type === 'success'
                ? 'bg-gradient-to-r from-[#1a3717] via-[#22471e] to-[#1a3717] text-[#86efac]'
                : 'bg-gradient-to-r from-[#3d2a0d] via-[#4f3611] to-[#3d2a0d] text-[#fde68a]'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-stone-200 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ============================================================== */}
        {/* ARTISAN EMPORIUM STORE SHELL (GUILD RAIL + DAMASK VIEWPORT)    */}
        {/* ============================================================== */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <nav
            aria-label={tr('市集分類導覽')}
            className="flex flex-row md:flex-col md:w-56 lg:w-60 bg-gradient-to-b from-[#1e1f23] via-[#191a1d] to-[#141518] border-b-2 md:border-b-0 md:border-r-2 border-[#5b4218] p-2.5 gap-1.5 overflow-x-auto md:overflow-y-auto shrink-0"
          >
            <div className="hidden md:flex items-center justify-between px-2.5 py-2 text-[10px] font-black tracking-widest text-amber-200/80 uppercase border-b-2 border-[#4d3917] mb-1">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-[#fbbf24]" />
                <span>{tr('市集瀏覽選單')}</span>
              </span>
              <span className="text-[#fbbf24]">◆ VIP</span>
            </div>

            {[
              {
                id: 'marketplace' as MarketTab,
                label: tr('🌟 市集商城與世界'),
                icon: null
              },
              {
                id: 'mods' as MarketTab,
                label:
                  enabledMods.length > 0
                    ? tr('🧩 模組中心 ({n}/{max})', { n: enabledMods.length, max: MAX_STACKED_MODS })
                    : tr('🧩 模組中心'),
                icon: Puzzle
              },
              {
                id: 'character_creator' as MarketTab,
                label: tr('自訂人物'),
                icon: Wand2
              },
              {
                id: 'festival' as MarketTab,
                label: festivalInfo.isExactWindow
                  ? tr('{emoji} 節日限定活動', { emoji: activeFest.emoji })
                  : tr('節日活動行事曆'),
                icon: CalendarHeart
              },
              {
                id: 'deluxe_skins' as MarketTab,
                label: tr('👤 限定人物造型'),
                icon: null
              },
              {
                id: 'textures' as MarketTab,
                label: tr('材質包'),
                icon: Palette
              },
              {
                id: 'buy_points' as MarketTab,
                label: tr('Google Play 課金儲值'),
                icon: ShoppingBag
              },
              {
                id: 'vip' as MarketTab,
                label: tr('創世 VIP'),
                icon: Crown
              }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`market-tab-${tab.id}`}
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setActiveTab(tab.id);
                  }}
                  className={`min-h-[40px] flex items-center gap-2 py-2 px-3 text-xs font-black whitespace-nowrap md:whitespace-normal md:text-left border-2 cursor-pointer transition-all shrink-0 ${
                    isActive
                      ? 'border-[#8fd669] bg-gradient-to-r from-[#2e5d20] via-[#377525] to-[#244819] text-white shadow-[inset_3px_0_0_#fbbf24,inset_0_1px_0_#8fd669,0_0_16px_rgba(107,195,73,0.18)]'
                      : 'border-[#2d2f34] bg-[#25272b] hover:bg-[#313339] hover:border-[#785722] text-stone-200 shadow-[inset_1px_1px_0_#404248,inset_-1px_-2px_0_#16171a]'
                  }`}
                >
                  {Icon && <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#fde047]' : 'text-amber-200/80'}`} />}
                  <span className="leading-tight">{tab.label}</span>
                </button>
              );
            })}

            {/* Ornate Sidebar Coin Ledger & Segmented Mod Slot Gauge */}
            <div className="hidden md:flex flex-col gap-2 mt-auto pt-3 border-t-2 border-[#4d3917]">
              <div className="relative bg-gradient-to-b from-[#1f1c16] to-[#13120e] border-2 border-[#6e501d] shadow-[inset_1px_1px_0_rgba(251,191,36,0.22)] p-3 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-amber-200/80">
                  <span>{tr('市集方塊幣')}</span>
                  <Coins className="h-3.5 w-3.5 text-[#fbbf24]" />
                </div>
                <div className="text-base font-black text-[#fde047] tabular-nums">
                  {tr('{n} 點', { n: points.toLocaleString() })}
                </div>
                <div className="pt-2 border-t border-[#3b2d14] space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-cyan-300 font-bold">
                    <span>{tr('已啟用模組：{n} / {max}', { n: enabledMods.length, max: MAX_STACKED_MODS })}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {Array.from({ length: MAX_STACKED_MODS }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 border border-black ${
                          idx < enabledMods.length
                            ? 'bg-gradient-to-r from-[#22d3ee] to-[#fbbf24]'
                            : 'bg-[#1f2328]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <div className="flex-1 flex flex-col overflow-hidden market-damask-bg">

        {/* ============================================================== */}
        {/* TAB: CHARACTER CREATOR (MINECRAFT DRESSING ROOM)               */}
        {/* ============================================================== */}
        {activeTab === 'character_creator' && (
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto market-damask-bg">
            <CharacterCreatorPanel
              onApplyCustomSkin={(skinId) => {
                onSelectSkin?.(skinId);
              }}
              onNotify={(msg) => showBanner('success', msg)}
            />
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 0: AUTOMATIC HOLIDAY FESTIVAL HUB                          */}
        {/* ============================================================== */}
        {activeTab === 'festival' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5 market-damask-bg">
            {/* Hero Active Holiday Card */}
            <div className={`relative overflow-hidden border-2 border-[#c29132] bg-gradient-to-br ${activeFest.bannerGradient} p-5 sm:p-6 shadow-[inset_0_0_0_1px_rgba(254,240,138,0.35),0_14px_34px_rgba(0,0,0,0.65)]`}>
              <GildedCornerOrnaments color="#fde047" />
              <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-mkt-sheen-sweep" />
              <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap text-xs font-bold text-[#ffff55]">
                    <span>{tr('自動偵測節日 • {date}', { date: festivalInfo.currentDateLabel })}</span>
                    <span>◆</span>
                    <span className="px-1.5 py-0.5 bg-black/45 border border-[#55ff55]/40 text-[#55ff55]">
                      {festivalInfo.isExactWindow
                        ? tr('節日進行中・剩餘 {n} 天', { n: festivalInfo.daysRemainingInWindow })
                        : tr('即將迎來・倒數 {n} 天', { n: festivalInfo.daysUntilNext })}
                    </span>
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-black text-white tracking-wide"
                    style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.75)' }}
                  >
                    {activeFest.emoji} {tr(activeFest.name)}
                  </h3>
                  <p className="text-xs sm:text-sm font-bold text-amber-100">
                    {tr(activeFest.tagline)}
                  </p>
                  <p className="text-xs text-stone-100 leading-relaxed">
                    {tr(activeFest.description)}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleClaimFestivalEventGift}
                    disabled={claimedFestivalGift}
                    className={`min-h-[46px] px-5 py-3 text-xs sm:text-sm ${
                      claimedFestivalGift
                        ? 'rounded-none bg-[#2b2c2e] text-stone-400 border-2 border-black cursor-not-allowed font-black'
                        : MC_GOLD_BTN
                    }`}
                  >
                    {claimedFestivalGift
                      ? tr('✓ 已領取本季慶典免費好禮')
                      : tr('🎁 免費領取 {n} 點 + 限定方塊', { n: activeFest.eventFreeCoins })}
                  </button>

                  <a
                    href={OFFICIAL_YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-4 py-2 rounded-none bg-gradient-to-b from-[#b4272c] to-[#871b1f] hover:from-[#ca2e34] hover:to-[#9b2025] text-white font-bold text-xs flex items-center justify-center gap-2 border-2 border-black shadow-[inset_1px_1px_0_#f2797d]"
                  >
                    <Youtube className="h-4 w-4" />
                    <span>{tr('訂閱官方 YouTube ({handle})', { handle: OFFICIAL_YOUTUBE_HANDLE })}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Featured Skin + Featured Holiday Blocks + Google Play Bundle */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className={`relative ${MC_GILDED_PANEL} p-4 flex flex-col justify-between space-y-3`}>
                <div>
                  <div className="text-[11px] font-bold text-[#fde047] mb-1">
                    {tr('👤 本期節日限定人物造型')}
                  </div>
                  <h4 className="text-base font-black text-white">{tr(activeFestSkin.name)}</h4>
                  <p className="text-xs text-stone-300 mt-1 leading-relaxed">
                    {tr(activeFestSkin.description)}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#5b4218] flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#fbbf24]">
                    {isFestSkinUnlocked ? tr('已擁有') : tr('1,000 方塊幣')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (isFestSkinUnlocked) {
                        onSelectSkin?.(activeFestSkin.id);
                        showBanner('success', tr('✨ 已穿戴節日限定造型【{name}】！', { name: tr(activeFestSkin.name) }));
                      } else if (points >= 1000) {
                        spendPoints(1000, `skin_${activeFestSkin.id}`);
                        unlockSkin(activeFestSkin.id);
                        setPoints(getActivePoints());
                        setUnlockedSkins(getUnlockedSkins());
                        onSelectSkin?.(activeFestSkin.id);
                        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
                        showBanner('success', tr('🎉 已解鎖並穿戴【{name}】！', { name: tr(activeFestSkin.name) }));
                      } else {
                        showBanner('warn', tr('方塊幣不足 1,000 點，可使用 Google Play 儲值或購買節日奢華包！'));
                        setActiveTab('buy_points');
                      }
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs ${isFestSkinUnlocked ? MC_GREEN_BTN : MC_GOLD_BTN}`}
                  >
                    {isFestSkinUnlocked ? tr('立即換穿') : tr('1000點 解鎖')}
                  </button>
                </div>
              </div>

              <div className={`${MC_PANEL} p-4 flex flex-col justify-between space-y-3`}>
                <div>
                  <div className="text-[11px] font-bold text-sky-300 mb-1 flex items-center gap-1">
                    <Blocks className="h-3.5 w-3.5" />
                    <span>{tr('本期限定節日方塊')}</span>
                  </div>
                  <div className="space-y-2 mt-2">
                    {activeFest.featuredBlocks.map((blk) => (
                      <div
                        key={blk.id}
                        className={`flex items-center justify-between ${MC_SUNKEN} px-3 py-2 text-xs`}
                      >
                        <span className="font-bold text-white">{tr(blk.name)}</span>
                        <span className="text-[#fbbf24] font-black">× {blk.count}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-stone-400 mt-2">
                    {tr('任務建議：{hint}', { hint: tr(activeFest.missionHint) })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('marketplace');
                    setSelectedCategory('festival_blocks');
                  }}
                  className={`min-h-[38px] w-full px-3.5 py-2 text-xs ${MC_CYAN_BTN}`}
                >
                  {tr('前往市集查看全部 6 款節日方塊 →')}
                </button>
              </div>

              <div className="relative rounded-none border-2 border-[#4d9338] bg-gradient-to-b from-[#1e311a] to-[#121f10] shadow-[inset_1px_1px_0_rgba(110,247,110,0.32),inset_-2px_-2px_0_#0b1409] p-4 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[11px] font-bold text-[#6ef76e] mb-1 flex items-center gap-1">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>{tr('Google Play 節日限定直購')}</span>
                  </div>
                  <h4 className="text-base font-black text-white">
                    {tr('{emoji} 節日限定全套奢華包', { emoji: activeFest.emoji })}
                  </h4>
                  <p className="text-xs text-stone-200 mt-1 leading-relaxed">
                    {tr('立即解鎖「{skin}」+ 全季 6 款節日限定方塊各 32 顆 + 1,200 方塊幣！', {
                      skin: tr(activeFest.featuredSkinName)
                    })}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#315826] flex items-center justify-between gap-2">
                  <span className="text-base font-black text-[#6ef76e]">NT$ 120</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckoutTarget({
                        productKey: 'festival_grand_bundle',
                        title: tr('{name} 限定全套奢華包', { name: tr(activeFest.name) }),
                        sku: GOOGLE_PLAY_SKUS.festival_grand_bundle.sku,
                        priceNT: GOOGLE_PLAY_SKUS.festival_grand_bundle.priceNT,
                        summary: tr('含【{skin}】+ 全季 6 款節日限定方塊 + 1,200 方塊幣', {
                          skin: tr(activeFest.featuredSkinName)
                        }),
                        overrideSkinId: activeFest.featuredSkinId
                      })
                    }
                    className={`min-h-[40px] px-4 py-2 text-xs ${MC_GREEN_BTN}`}
                  >
                    {tr('Google Play 購買')}
                  </button>
                </div>
              </div>
            </div>

            {/* Annual Automatic Festival Schedule */}
            <div className={`${MC_PANEL} p-4 space-y-3`}>
              <div className="flex items-center justify-between border-b border-[#3a2d18] pb-2">
                <h4 className="text-xs sm:text-sm font-black text-amber-100">
                  {tr('📅 全年節日自動更新行事曆（系統依日期自動切換當期活動）')}
                </h4>
                <span className="text-[11px] text-amber-200/75">
                  {tr('共 {n} 大年度節慶', { n: festivalInfo.allFestivals.length })}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {festivalInfo.allFestivals.map((fest) => {
                  const isActive = festivalInfo.isExactWindow && fest.id === activeFest.id;
                  const isNextUp = !festivalInfo.isExactWindow && fest.id === activeFest.id;
                  return (
                    <div
                      key={fest.id}
                      className={`border-2 p-2.5 text-xs ${
                        isActive
                          ? 'border-[#fbbf24] bg-gradient-to-b from-[#332712] to-[#1f180b] text-white shadow-[inset_1px_1px_0_#fde047,0_0_14px_rgba(251,191,36,0.2)]'
                          : isNextUp
                          ? 'border-[#64748b] bg-[#1b1f26] text-stone-100'
                          : 'border-[#0e0f12] bg-[#151619] text-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base">{fest.emoji}</span>
                        <span className="text-[10px] text-stone-400">{tr(fest.dateHint)}</span>
                      </div>
                      <div className="font-bold mt-1 truncate">{tr(fest.name)}</div>
                      <div className="text-[10px] text-[#fbbf24] truncate mt-0.5">
                        {tr(fest.featuredSkinName)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 1: MAIN MINECRAFT MARKETPLACE EXPLORER                     */}
        {/* ============================================================== */}
        {activeTab === 'marketplace' && (
          <div className="flex-1 flex flex-col overflow-hidden market-damask-bg">
            {/* Search and Category Filter Toolbar */}
            <div className="p-3.5 sm:p-4 bg-gradient-to-b from-[#232428] to-[#1a1b1e] border-b-2 border-[#5b4218] flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                {[
                  { id: 'all', label: '全部商品', icon: '🌟' },
                  { id: 'worlds', label: '世界地圖', icon: '🗺️' },
                  { id: 'mods', label: '遊戲模組', icon: '🧩' },
                  { id: 'festival_blocks', label: '節日限定方塊', icon: '🎁' },
                  { id: 'skins', label: '人物造型', icon: '👤' },
                  { id: 'textures', label: '材質包', icon: '🎨' },
                  { id: 'mashups', label: '混搭包', icon: '📦' },
                  { id: 'perks', label: '神級特權', icon: '⚡' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      soundManager.playButtonClick();
                      setSelectedCategory(cat.id as MarketplaceCategory);
                    }}
                    className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer border-2 transition-all ${
                      selectedCategory === cat.id
                        ? 'border-[#fbbf24] bg-gradient-to-b from-[#3b7e26] to-[#295a1b] text-white font-black shadow-[inset_1px_1px_0_#9ce67d,0_0_12px_rgba(251,191,36,0.2)]'
                        : 'border-[#121316] bg-[#2a2c31] hover:bg-[#373a40] hover:border-[#7b581e] text-stone-200 font-bold shadow-[inset_1px_1px_0_#46484f]'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{tr(cat.label)}</span>
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-[#fbbf24]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr('搜尋節日方塊、造型、世界...')}
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-none bg-[#101114] border-2 border-[#4d3917] shadow-[inset_2px_2px_0_#070809] text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-[#fbbf24]"
                />
              </div>
            </div>

            {/* Catalog Grid */}
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-5">
              {/* Featured Minecraft Marketplace Animated Mod Spotlight Carousel */}
              {selectedCategory === 'all' && !q && featuredModItems.length > 0 && (() => {
                const heroItem = featuredModItems[heroSlideIndex % featuredModItems.length];
                const heroOwned = unlockedItems.includes(heroItem.id);
                const heroModOn = Boolean(heroItem.modId && enabledMods.includes(heroItem.modId));

                return (
                  <div
                    onMouseEnter={() => setIsHeroPaused(true)}
                    onMouseLeave={() => setIsHeroPaused(false)}
                    className="relative border-2 border-[#9d742b] bg-[#1a1b1f] shadow-[inset_0_0_0_1px_rgba(251,191,36,0.28),0_14px_34px_rgba(0,0,0,0.68)] overflow-hidden"
                  >
                    <GildedCornerOrnaments color="#fde047" />
                    <div className="relative overflow-hidden border-b-2 border-[#6a4c1b]">
                      <MarketModBannerScene modId={heroItem.modId!} variant="hero" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent pointer-events-none" />
                      <div className="pointer-events-none absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-amber-200/10 to-transparent animate-mkt-sheen-sweep" />

                      {/* Top Bar Overlay */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-20">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#16130d]/95 border border-[#c29132] text-[11px] font-black text-[#fde047] tracking-wider shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                          <Sparkles className="h-3 w-3 text-[#fbbf24]" />
                          <span>{tr('精選動態模組推薦')}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.playButtonClick();
                              setHeroSlideIndex(
                                (prev) => (prev - 1 + featuredModItems.length) % featuredModItems.length
                              );
                            }}
                            className={`w-8 h-8 flex items-center justify-center ${MC_STONE_BTN}`}
                            aria-label={tr('上一個')}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.playButtonClick();
                              setHeroSlideIndex((prev) => (prev + 1) % featuredModItems.length);
                            }}
                            className={`w-8 h-8 flex items-center justify-center ${MC_STONE_BTN}`}
                            aria-label={tr('下一個')}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Bottom Hero Details */}
                      <div className="absolute bottom-3 left-3 right-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3 z-20">
                        <div className="flex items-center gap-3 min-w-0">
                          <MarketModIconBox
                            modId={heroItem.modId!}
                            isActive={heroModOn}
                            className="w-14 h-14 hidden sm:block"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="text-[11px] font-bold text-stone-300 flex items-center gap-2 flex-wrap">
                              <span>{tr(heroItem.creator)}</span>
                              <span className="text-[#9d742b]">◆</span>
                              <span className="inline-flex items-center gap-1 text-[#fbbf24]">
                                <Star className="h-3 w-3 fill-[#fbbf24] text-[#fbbf24]" />
                                {heroItem.rating}
                              </span>
                              <span className="text-[#9d742b]">◆</span>
                              <span className={heroItem.isFree ? 'text-[#55ff55]' : 'text-[#fde047]'}>
                                {heroItem.isFree
                                  ? tr('免費領取')
                                  : tr('{n} 方塊幣', { n: heroItem.priceMinecoins })}
                              </span>
                            </div>
                            <h3
                              className="text-base sm:text-xl font-black text-white truncate"
                              style={{ textShadow: '2px 2px 0 #141414' }}
                            >
                              {tr(heroItem.title)}
                            </h3>
                            <p className="text-xs text-stone-200 line-clamp-1 max-w-xl">
                              {tr(heroItem.description)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleItemAction(heroItem)}
                            className={`min-h-[38px] px-4 py-2 text-xs ${
                              heroOwned ? (heroModOn ? MC_CYAN_BTN : MC_GREEN_BTN) : MC_GOLD_BTN
                            }`}
                          >
                            {heroOwned
                              ? heroModOn
                                ? tr('已啟用 ✓')
                                : tr('啟用模組 🧩')
                              : heroItem.isFree
                              ? tr('免費領取 🎁')
                              : tr('購買項目')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.playButtonClick();
                              setActiveTab('mods');
                            }}
                            className={`min-h-[38px] px-3 py-2 text-xs ${MC_STONE_BTN}`}
                          >
                            {tr('瀏覽模組中心')}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Strip of All Animated Mod Icons */}
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-gradient-to-b from-[#1a1b1f] to-[#131417] overflow-x-auto">
                      <div className="flex items-center gap-2">
                        {featuredModItems.map((m, idx) => {
                          const selected = idx === heroSlideIndex % featuredModItems.length;
                          const modActive = Boolean(m.modId && enabledMods.includes(m.modId));
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                soundManager.playButtonClick();
                                setHeroSlideIndex(idx);
                              }}
                              title={tr(m.title)}
                              className={`flex items-center gap-2 p-1 pr-2.5 border-2 cursor-pointer transition-all shrink-0 ${
                                selected
                                  ? 'bg-[#2a2518] border-[#fbbf24] text-[#fef08a] shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                                  : 'bg-[#222428] border-[#0e0f12] text-stone-300 hover:bg-[#2c2f35] hover:border-[#785722]'
                              }`}
                            >
                              <MarketModIconBox
                                modId={m.modId!}
                                isActive={modActive}
                                className="w-9 h-9"
                              />
                              <span className="text-[11px] font-black max-w-[96px] truncate hidden lg:inline">
                                {tr(m.title)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-bold text-amber-200/80 shrink-0 tabular-nums hidden sm:inline">
                        {(heroSlideIndex % featuredModItems.length) + 1} / {featuredModItems.length}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Inline Holiday Quick Banner (Active holiday vs calm everyday schedule bar) */}
              {festivalInfo.isExactWindow ? (
                <div
                  onClick={() => setActiveTab('festival')}
                  className={`relative overflow-hidden border-2 border-[#c29132] bg-gradient-to-r ${activeFest.bannerGradient} p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer shadow-[inset_1px_1px_0_rgba(254,240,138,0.3),0_8px_24px_rgba(0,0,0,0.45)] hover:brightness-110 transition-all`}
                >
                  <div className="pointer-events-none absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-mkt-sheen-sweep" />
                  <div className="relative flex items-center gap-3">
                    <span className="text-2xl drop-shadow">{activeFest.emoji}</span>
                    <div>
                      <div className="text-xs sm:text-sm font-black text-white">
                        {tr('{name} 活動進行中・免費領取 {coins} 點與節日方塊！', {
                          name: tr(activeFest.name),
                          coins: activeFest.eventFreeCoins
                        })}
                      </div>
                      <div className="text-[11px] text-amber-100">
                        {tr('限定造型：{skin} • 點擊查看完整節日活動專區', {
                          skin: tr(activeFest.featuredSkinName)
                        })}
                      </div>
                    </div>
                  </div>
                  <span className={`relative px-3.5 py-1.5 text-xs ${MC_GOLD_BTN}`}>
                    {tr('前往活動會場 →')}
                  </span>
                </div>
              ) : (
                <div
                  onClick={() => setActiveTab('festival')}
                  className="relative overflow-hidden border-2 border-[#2d2f34] bg-[#1a1c20] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[#23252a] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <CalendarHeart className="h-6 w-6 text-stone-300 shrink-0" />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-stone-100">
                        {tr('目前為平日休整期・距下次「{name}」還有 {n} 天', {
                          name: tr(activeFest.name),
                          n: festivalInfo.daysUntilNext
                        })}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {tr('活動結束後會休息數日再開啟下一檔節慶・點擊查看年度活動行事曆')}
                      </div>
                    </div>
                  </div>
                  <span className={`relative px-3.5 py-1.5 text-xs ${MC_STONE_BTN}`}>
                    {tr('查看活動行事曆 →')}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => {
                  const isOwned = unlockedItems.includes(item.id);
                  const isModActive = Boolean(item.modId && enabledMods.includes(item.modId));

                  return (
                    <div
                      key={item.id}
                      onClick={() => setDetailItem(item)}
                      style={{ contentVisibility: 'auto', containIntrinsicSize: '330px' }}
                      className={`group relative flex flex-col border-2 transition-all overflow-hidden cursor-pointer ${
                        isModActive
                          ? 'bg-gradient-to-b from-[#1a2b34] to-[#121e25] border-[#4eb8df] shadow-[inset_1px_1px_0_rgba(125,211,252,0.28),0_10px_24px_rgba(14,116,144,0.28)]'
                          : 'bg-gradient-to-b from-[#262629] to-[#1b1c1f] border-[#524022] hover:border-[#fbbf24] shadow-[inset_1px_1px_0_rgba(251,191,36,0.2),0_10px_22px_rgba(0,0,0,0.48)] hover:shadow-[inset_1px_1px_0_rgba(254,240,138,0.4),0_14px_30px_rgba(0,0,0,0.7)]'
                      }`}
                    >
                      {/* Top hairline gold glint */}
                      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#fbbf24]/60 to-transparent shrink-0" />

                      <div className="relative h-40 w-full overflow-hidden bg-[#121316] border-b-2 border-[#4d3917]">
                        {item.modId ? (
                          <MarketModBannerScene modId={item.modId} variant="card" />
                        ) : (
                          <img
                            src={item.thumbnail}
                            alt={tr(item.title)}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 to-transparent pointer-events-none" />
                        {item.modId && (
                          <div className="absolute bottom-2 right-2">
                            <MarketModIconBox
                              modId={item.modId}
                              isActive={isModActive}
                              className="w-10 h-10"
                            />
                          </div>
                        )}
                        {item.badge && (
                          <div className="absolute top-2 left-2 px-2 py-0.5 border border-[#fef08a]/70 text-[10px] font-black bg-gradient-to-r from-[#b86b0b] via-[#d98a18] to-[#b86b0b] text-white shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                            {tr(item.badge)}
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-stone-400">
                            <span className="truncate text-amber-100/70">
                              {tr(item.creator)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#fde047] shrink-0 tabular-nums">
                              <Star className="h-3 w-3 fill-[#fbbf24] text-[#fbbf24]" />
                              <span>{item.rating}</span>
                            </span>
                          </div>
                          <h3 className="text-sm font-black text-white group-hover:text-[#fde047] transition-colors mt-1 line-clamp-1">
                            {tr(item.title)}
                          </h3>
                          <p className="text-[11px] text-stone-300 mt-1 line-clamp-2 leading-relaxed">
                            {tr(item.description)}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#3b2d15] flex items-center justify-between gap-2">
                          <div>
                            {item.isFree ? (
                              <span className="text-xs font-black text-[#6ef76e]">
                                {tr('免費領取')}
                              </span>
                            ) : (
                              <div className="flex items-center gap-1 text-xs font-black text-[#fde047] tabular-nums">
                                <Coins className="h-3.5 w-3.5 text-[#fbbf24]" />
                                <span>{tr('{n} 點', { n: item.priceMinecoins })}</span>
                                {item.originalPrice && (
                                  <span className="text-[10px] text-stone-500 line-through">
                                    {item.originalPrice}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleItemAction(item);
                            }}
                            disabled={item.category === 'textures' && item.texturePackId === activeTexturePackId}
                            className={`min-h-[36px] px-3 py-1.5 text-xs ${
                              isOwned
                                ? item.category === 'mods' && item.modId && enabledMods.includes(item.modId)
                                  ? MC_CYAN_BTN
                                  : item.category === 'textures' && item.texturePackId === activeTexturePackId
                                  ? 'rounded-none bg-[#17181a] text-[#55ff55] border-2 border-[#325e28] cursor-default font-black'
                                  : MC_GREEN_BTN
                                : MC_GOLD_BTN
                            }`}
                          >
                            {isOwned
                              ? item.category === 'worlds' || item.category === 'mashups'
                                ? tr('立即遊玩 🚀')
                                : item.category === 'mods'
                                ? onOpenEditWorldMods
                                  ? item.modId && enabledMods.includes(item.modId)
                                    ? tr('編輯世界取消 ✓')
                                    : tr('去編輯世界加入')
                                  : item.modId && enabledMods.includes(item.modId)
                                  ? tr('已啟用 ✓')
                                  : tr('啟用模組 🧩')
                                : item.category === 'textures'
                                ? item.texturePackId === activeTexturePackId
                                  ? tr('正在使用中')
                                  : tr('套用材質 🎨')
                                : item.category === 'festival_blocks'
                                ? tr('領取方塊 📦')
                                : tr('立即裝備 ✨')
                              : item.isFree
                              ? tr('免費領取 🎁')
                              : tr('購買項目')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 1.5: GAMEPLAY MODS MANAGER                                 */}
        {/* ============================================================== */}
        {activeTab === 'mods' && (
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-5 market-damask-bg">
            <div className={`relative ${MC_GILDED_PANEL} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-black text-cyan-300">
                  <Puzzle className="h-4 w-4 text-cyan-400" />
                  <span>{tr('模組擴充管理中心 (Mods Loader)')}</span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {tr('啟用模組後，專屬方塊、神兵工具與全新合成配方會立即出現在背包與合成台；最多可同時疊加 {max} 個模組，未啟用的模組內容完全不會出現！', { max: MAX_STACKED_MODS })}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className={`text-xs font-black px-3 py-2 ${enabledMods.length >= MAX_STACKED_MODS ? 'text-[#fbbf24]' : 'text-cyan-200'} ${MC_SUNKEN}`}>
                  {tr('目前疊加：{n} / {max}', { n: enabledMods.length, max: MAX_STACKED_MODS })}
                </div>
                {onOpenEditWorldMods && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      onOpenEditWorldMods();
                    }}
                    className={`min-h-[36px] px-3 py-1.5 text-xs ${MC_GREEN_BTN}`}
                  >
                    {tr('前往「編輯世界」加入 / 取消')}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GAME_MODS.map((mod) => {
                const catalogMatch = MARKETPLACE_ITEMS.find((it) => it.modId === mod.id);
                const isOwned = catalogMatch ? unlockedItems.includes(catalogMatch.id) : false;
                const isOn = enabledMods.includes(mod.id);

                return (
                  <div
                    key={mod.id}
                    style={{ contentVisibility: 'auto', containIntrinsicSize: '420px' }}
                    className={`flex flex-col justify-between border-2 transition-all overflow-hidden ${
                      isOn
                        ? 'border-[#5ec8ee] bg-gradient-to-b from-[#172833] to-[#111c24] shadow-[inset_0_0_0_1px_rgba(251,191,36,0.28),0_10px_24px_rgba(14,116,144,0.26)]'
                        : MC_PANEL
                    }`}
                  >
                    <div>
                      <div className="relative border-b-2 border-black">
                        <MarketModBannerScene modId={mod.id} variant="mod_header" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                        <span
                          className={`absolute top-2 right-2 px-2 py-0.5 border border-black text-[10px] font-black ${
                            isOn
                              ? 'bg-[#224d18] text-[#55ff55]'
                              : isOwned
                              ? 'bg-[#1e2022] text-stone-300'
                              : mod.isFree
                              ? 'bg-[#1f4d2e] text-[#86efac]'
                              : 'bg-[#7c4d08] text-[#ffff55]'
                          }`}
                        >
                          {isOn
                            ? tr('已啟用')
                            : isOwned
                            ? tr('已停用')
                            : mod.isFree
                            ? tr('待免費領取')
                            : tr('{n} 點解鎖', { n: mod.priceMinecoins })}
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-center gap-3">
                          <MarketModIconBox modId={mod.id} isActive={isOn} className="w-14 h-14" />
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-black text-white">{tr(mod.name)}</h3>
                            <span className="text-[11px] text-stone-400 font-bold">
                              {tr('作者：{creator}', { creator: tr(mod.author) })} · v{mod.version}
                            </span>
                          </div>
                        </div>

                      <p className="text-xs text-stone-300 leading-relaxed">{tr(mod.description)}</p>

                      {mod.highlights.length > 0 && (
                        <div className="space-y-1 text-[11px] text-stone-300">
                          {mod.highlights.map((hl, idx) => (
                            <div key={idx} className="flex items-start gap-1.5">
                              <span className="text-[#55ff55] shrink-0">✔</span>
                              <span>{tr(hl)}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <ModContentsPanel modId={mod.id} compact />
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 py-3.5 border-t-2 border-black bg-[#1b1d20] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-black text-[#fbbf24]">
                        {mod.isFree ? tr('免費模組') : tr('{n} 方塊幣', { n: mod.priceMinecoins })}
                      </span>

                      <div className="flex items-center gap-2">
                        {catalogMatch && (
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.playButtonClick();
                              setDetailItem(catalogMatch);
                            }}
                            className={`min-h-[38px] px-3 py-2 text-xs ${MC_STONE_BTN}`}
                          >
                            {tr('完整內容一覽')}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (!isOwned && catalogMatch) {
                              handleItemAction(catalogMatch);
                              return;
                            }
                            if (onOpenEditWorldMods) {
                              soundManager.playButtonClick();
                              onOpenEditWorldMods();
                              return;
                            }
                            const res = toggleModEnabled(mod.id);
                            setEnabledMods(res.activeMods);
                            soundManager.playButtonClick();
                            if (res.limitReached) {
                              showBanner(
                                'warn',
                                tr('⚠️ 最多只能同時疊加 {max} 個模組！請先停用其中一個模組。', {
                                  max: MAX_STACKED_MODS
                                })
                              );
                              return;
                            }
                            if (res.enabled) {
                              soundManager.playCraftSuccess();
                              showBanner(
                                'success',
                                tr('🧩 已啟用模組【{title}】！新方塊、道具與配方已加入遊戲！', {
                                  title: tr(mod.name)
                                })
                              );
                            } else {
                              showBanner(
                                'warn',
                                tr('⏸️ 已停用模組【{title}】！該模組內容已完全隱藏。', {
                                  title: tr(mod.name)
                                })
                              );
                            }
                          }}
                          className={`min-h-[38px] px-4 py-2 text-xs ${
                            !isOwned
                              ? MC_GOLD_BTN
                              : onOpenEditWorldMods
                              ? isOn
                                ? MC_CYAN_BTN
                                : MC_GREEN_BTN
                              : isOn
                              ? 'rounded-none bg-[#8a2626] hover:bg-[#a62e2e] border-2 border-black shadow-[inset_2px_2px_0_#cf5f5f,inset_-2px_-3px_0_#4a1212] text-white font-black cursor-pointer'
                              : enabledMods.length >= MAX_STACKED_MODS
                              ? 'rounded-none bg-[#3a3a3c] border-2 border-black text-stone-400 font-bold cursor-not-allowed'
                              : MC_CYAN_BTN
                          }`}
                        >
                          {!isOwned
                            ? mod.isFree
                              ? tr('免費領取 🎁')
                              : tr('購買模組 ({n} 點)', { n: mod.priceMinecoins })
                            : onOpenEditWorldMods
                            ? isOn
                              ? tr('前往編輯世界（取消）')
                              : tr('前往編輯世界（加入 +）')
                            : isOn
                            ? tr('點擊停用模組')
                            : enabledMods.length >= MAX_STACKED_MODS
                            ? tr('已達上限 ({n}/{max})', { n: enabledMods.length, max: MAX_STACKED_MODS })
                            : tr('點擊啟用模組 🧩')}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: TEXTURE PACKS                                           */}
        {/* ============================================================== */}
        {activeTab === 'textures' && (
          <div className="flex-1 p-6 overflow-y-auto space-y-4 market-damask-bg">
            <div className={`${MC_GILDED_PANEL} p-4 text-xs text-sky-200`}>
              <span className="font-black text-sky-300">{tr('🎨 原版即時材質替換：')}</span>
              {tr('市集材質包能為所有方塊賦予全新視覺，無需重啟世界！')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TEXTURE_PACKS.map((pack) => {
                const isActive = activeTexturePackId === pack.id;

                return (
                  <div
                    key={pack.id}
                    className={`flex flex-col justify-between p-5 border-2 transition-all ${
                      isActive
                        ? 'border-[#5ec8ee] bg-gradient-to-b from-[#172833] to-[#111c24] shadow-[inset_0_0_0_1px_rgba(251,191,36,0.28),0_10px_24px_rgba(14,116,144,0.24)]'
                        : MC_PANEL
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{pack.icon}</span>
                          <div>
                            <h3 className="text-base font-black text-white">{tr(pack.name)}</h3>
                            <span className="text-[10px] text-stone-400 font-bold">
                              {tr('作者：{creator}', { creator: tr(pack.creator) })}
                            </span>
                          </div>
                        </div>
                        {isActive && (
                          <span className="text-[11px] font-black text-[#55ff55]">
                            {tr('正在使用中')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-300 mt-3 leading-relaxed">
                        {tr(pack.description)}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t-2 border-black flex justify-end">
                      <button
                        onClick={() => {
                          if (onApplyTexturePack) {
                            onApplyTexturePack(pack.id);
                            soundManager.playButtonClick();
                            showBanner('success', tr('🎨 已成功切換為【{name}】！', { name: tr(pack.name) }));
                          }
                        }}
                        disabled={isActive}
                        className={`min-h-[38px] px-5 py-2 text-xs ${
                          isActive
                            ? 'rounded-none bg-[#17181a] text-stone-500 border-2 border-black cursor-not-allowed font-bold'
                            : MC_GREEN_BTN
                        }`}
                      >
                        {isActive ? tr('目前套用中') : tr('套用此材質包')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: SKINS WARDROBE (Includes Seasonal Skins + Customizer CTA) */}
        {/* ============================================================== */}
        {activeTab === 'deluxe_skins' && (
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4 market-damask-bg">
            <div className="relative border-2 border-[#4d9338] bg-gradient-to-r from-[#1c3218] via-[#233e1e] to-[#1c3218] shadow-[inset_1px_1px_0_rgba(110,247,110,0.3)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-black text-[#ffff55]">
                  {tr('Minecraft 角色造型自訂工作室')}
                </div>
                <p className="text-xs text-stone-200 mt-0.5">
                  {tr('自由挑選身形、髮型、服裝剪裁、膚色髮色與披風光環配件！')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setActiveTab('character_creator');
                }}
                className={`min-h-[40px] px-4 py-2 text-xs flex items-center gap-1.5 ${MC_GREEN_BTN}`}
              >
                <Wand2 className="h-4 w-4 text-[#ffff55]" />
                <span>
                  {activeSkinId === CUSTOM_SKIN_ID
                    ? tr('編輯我的自訂角色')
                    : tr('開啟 Minecraft 自訂人物')}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {CHARACTER_SKINS.map((skin) => {
                const isOwned = unlockedSkins.includes(skin.id) || !skin.isDeluxe;
                const isCurrent = activeSkinId === skin.id;

                return (
                  <div
                    key={skin.id}
                    className={`flex flex-col justify-between p-4 border-2 transition-all ${
                      isCurrent
                        ? 'border-[#6ef76e] bg-gradient-to-b from-[#20361b] to-[#152412] shadow-[inset_0_0_0_1px_rgba(251,191,36,0.28),0_10px_22px_rgba(34,197,94,0.2)]'
                        : MC_PANEL
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-black text-white">{tr(skin.name)}</h3>
                        {skin.badge && (
                          <span className="text-[10px] font-bold text-[#fbbf24] shrink-0">
                            {tr(skin.badge)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-300 mt-1 line-clamp-2">
                        {tr(skin.description)}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t-2 border-black flex items-center justify-between">
                      <span className="text-xs font-bold text-[#fbbf24]">
                        {skin.isDeluxe
                          ? tr('{n} 方塊幣', { n: skin.costPoints || 1000 })
                          : tr('經典造型 (免費)')}
                      </span>
                      <button
                        onClick={() => {
                          if (isOwned) {
                            onSelectSkin?.(skin.id);
                            soundManager.playButtonClick();
                            showBanner('success', tr('✨ 已穿戴造型【{name}】！', { name: tr(skin.name) }));
                          } else {
                            const cost = skin.costPoints || 1000;
                            if (points < cost) {
                              showBanner(
                                'warn',
                                tr('方塊幣餘額不足！解鎖【{name}】需要 {cost} 點，請使用 Google Play 儲值！', {
                                  name: tr(skin.name),
                                  cost
                                })
                              );
                              setActiveTab('buy_points');
                              return;
                            }
                            spendPoints(cost, `skin_${skin.id}`);
                            unlockSkin(skin.id);
                            setPoints(getActivePoints());
                            setUnlockedSkins(getUnlockedSkins());
                            onSelectSkin?.(skin.id);
                            confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
                            soundManager.playCraftSuccess();
                            showBanner('success', tr('🎉 成功解鎖並裝備【{name}】！', { name: tr(skin.name) }));
                          }
                        }}
                        className={`min-h-[36px] px-3 py-1.5 text-xs ${
                          isCurrent
                            ? MC_GREEN_BTN
                            : isOwned
                            ? MC_STONE_BTN
                            : MC_GOLD_BTN
                        }`}
                      >
                        {isCurrent ? tr('目前裝備') : isOwned ? tr('換穿造型') : tr('1000點 解鎖')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: GOOGLE PLAY BILLING & MINECOINS TOP-UP                  */}
        {/* ============================================================== */}
        {activeTab === 'buy_points' && (
          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6 market-damask-bg">
            <div className={`${MC_GILDED_PANEL} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-black text-[#6ef76e]">
                  <ShoppingBag className="h-4 w-4 text-[#6ef76e]" />
                  <span>{tr('Google Play 商店課金結帳專區')}</span>
                </div>
                <p className="text-xs text-stone-200">{tr(playEnvLabel)}</p>
                <p className="text-[11px] text-stone-400">
                  {tr('結帳 Google 帳號：{email}', {
                    email: googleUser?.email || tr('未登入（建議於上方登入以同步保存訂單）')
                  })}
                </p>
              </div>
              <a
                href={OFFICIAL_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] shrink-0 px-3.5 py-2 rounded-none bg-gradient-to-b from-[#b4272c] to-[#871b1f] hover:from-[#ca2e34] hover:to-[#9b2025] border-2 border-black shadow-[inset_1px_1px_0_#f2797d] text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Youtube className="h-4 w-4" />
                <span>{tr('官方頻道 {handle}', { handle: OFFICIAL_YOUTUBE_HANDLE })}</span>
              </a>
            </div>

            {/* Direct Google Play Holiday Bundles */}
            <div className="space-y-3">
              <h3 className="text-sm font-black text-[#fde047]">
                {tr('🎁 Google Play 節日限定直購禮包')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`${MC_GILDED_PANEL} p-4 flex flex-col justify-between gap-3`}>
                  <div>
                    <div className="text-[10px] text-stone-400">
                      SKU: {GOOGLE_PLAY_SKUS.festival_blocks_bundle.sku}
                    </div>
                    <h4 className="text-base font-black text-white mt-0.5">
                      {tr('🧱 全季限定節日方塊典藏包')}
                    </h4>
                    <p className="text-xs text-stone-300 mt-1">
                      {tr(GOOGLE_PLAY_SKUS.festival_blocks_bundle.description)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t-2 border-black">
                    <span className="text-lg font-black text-[#55ff55]">NT$ 60</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckoutTarget({
                          productKey: 'festival_blocks_bundle',
                          title: tr(GOOGLE_PLAY_SKUS.festival_blocks_bundle.title),
                          sku: GOOGLE_PLAY_SKUS.festival_blocks_bundle.sku,
                          priceNT: GOOGLE_PLAY_SKUS.festival_blocks_bundle.priceNT,
                          summary: tr(GOOGLE_PLAY_SKUS.festival_blocks_bundle.description)
                        })
                      }
                      className={`min-h-[38px] px-4 py-1.5 text-xs ${MC_GREEN_BTN}`}
                    >
                      {tr('Google Play 購買')}
                    </button>
                  </div>
                </div>

                <div className={`${MC_PANEL} p-4 flex flex-col justify-between gap-3`}>
                  <div>
                    <div className="text-[10px] text-stone-400">
                      SKU: {GOOGLE_PLAY_SKUS.festival_grand_bundle.sku}
                    </div>
                    <h4 className="text-base font-black text-white mt-0.5">
                      {tr('{emoji} {name} 造型 + 方塊奢華包', {
                        emoji: activeFest.emoji,
                        name: tr(activeFest.name)
                      })}
                    </h4>
                    <p className="text-xs text-stone-300 mt-1">
                      {tr('包含「{skin}」限定造型 + 全季 6 款節日方塊 + 1,200 方塊幣！', {
                        skin: tr(activeFest.featuredSkinName)
                      })}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t-2 border-black">
                    <span className="text-lg font-black text-[#55ff55]">NT$ 120</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckoutTarget({
                          productKey: 'festival_grand_bundle',
                          title: tr('{name} 限定全套奢華包', { name: tr(activeFest.name) }),
                          sku: GOOGLE_PLAY_SKUS.festival_grand_bundle.sku,
                          priceNT: GOOGLE_PLAY_SKUS.festival_grand_bundle.priceNT,
                          summary: tr('含【{skin}】+ 全季 6 款節日限定方塊 + 1,200 方塊幣', {
                            skin: tr(activeFest.featuredSkinName)
                          }),
                          overrideSkinId: activeFest.featuredSkinId
                        })
                      }
                      className={`min-h-[38px] px-4 py-1.5 text-xs ${MC_GREEN_BTN}`}
                    >
                      {tr('Google Play 購買')}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Minecoins Top-Up Tiers */}
            <div className="space-y-3">
              <h3 className="text-sm font-black text-[#fbbf24]">
                {tr('🪙 方塊幣代幣儲值檔位 (NT$ 100 ～ 400)')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {POINT_TIERS.map((tier) => {
                  const spec = GOOGLE_PLAY_SKUS[tier.playProductKey];
                  const summaryText =
                    tier.bonus > 0
                      ? tr('{n} 方塊幣 + 贈送 {b} 點', {
                          n: tier.points.toLocaleString(),
                          b: tier.bonus
                        })
                      : tr('{n} 方塊幣', { n: tier.points.toLocaleString() });
                  return (
                    <div
                      key={tier.id}
                      onClick={() =>
                        setCheckoutTarget({
                          productKey: tier.playProductKey,
                          title: tr(tier.label),
                          sku: spec.sku,
                          priceNT: tier.priceNT,
                          summary: summaryText
                        })
                      }
                      className={`relative overflow-hidden flex flex-col justify-between p-5 border-2 cursor-pointer transition-all ${
                        tier.isPopular
                          ? 'border-[#fde047] bg-gradient-to-b from-[#362811] via-[#281e0d] to-[#1a1308] shadow-[inset_1px_1px_0_rgba(254,240,138,0.45),0_12px_28px_rgba(217,119,6,0.28)]'
                          : `${MC_PANEL} hover:border-[#fbbf24]`
                      }`}
                    >
                      {tier.isPopular && (
                        <>
                          <GildedCornerOrnaments color="#fde047" />
                          <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/10 to-transparent animate-mkt-sheen-sweep" />
                        </>
                      )}
                      {tier.badge && (
                        <div className="text-[10px] font-black text-[#ffff55] mb-1">
                          {tr(tier.badge)}
                        </div>
                      )}

                      <div>
                        <h4 className="text-sm font-black text-white">{tr(tier.label)}</h4>
                        <div className="text-[10px] text-stone-400 mt-0.5">{spec.sku}</div>
                        <div className="flex items-baseline gap-1 mt-2 text-2xl font-black text-[#fbbf24] tabular-nums">
                          <span>{tier.points.toLocaleString()}</span>
                          <span className="text-xs font-bold text-amber-200">{tr('方塊幣')}</span>
                        </div>
                        {tier.bonus > 0 && (
                          <span className="inline-block mt-1 text-[11px] font-bold text-[#55ff55]">
                            {tr('+ 額外贈送 {n} 點！', { n: tier.bonus.toLocaleString() })}
                          </span>
                        )}
                      </div>

                      <div className="mt-5 pt-3 border-t-2 border-black flex items-center justify-between">
                        <span className="text-base font-black text-white">NT$ {tier.priceNT}</span>
                        <span className={`px-3 py-1.5 text-xs ${MC_GREEN_BTN}`}>
                          {tr('Google Play 結帳')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {playReceipts.length > 0 && (
              <div className={`${MC_PANEL} p-4 space-y-2.5`}>
                <div className="flex items-center gap-2 text-xs font-black text-stone-200">
                  <Receipt className="h-4 w-4 text-[#55ff55]" />
                  <span>{tr('Google Play 最近交易收據 ({n})', { n: playReceipts.length })}</span>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {playReceipts.slice(0, 6).map((rc) => (
                    <div
                      key={rc.orderId}
                      className={`flex flex-wrap items-center justify-between gap-2 ${MC_SUNKEN} px-3 py-2 text-[11px]`}
                    >
                      <div>
                        <span className="font-bold text-white">{tr(rc.title)}</span>
                        <span className="text-stone-400 ml-2">{rc.orderId}</span>
                      </div>
                      <div className="text-[#55ff55] font-bold">
                        NT$ {rc.priceNT} · {rc.purchasedAt}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: VIP CLUB                                                */}
        {/* ============================================================== */}
        {activeTab === 'vip' && (
          <div className="flex-1 p-6 overflow-y-auto space-y-5 market-damask-bg">
            <div className="relative max-w-2xl mx-auto p-6 sm:p-8 border-2 border-[#c29132] bg-gradient-to-b from-[#2b2316] via-[#211c12] to-[#15120c] shadow-[inset_0_0_0_1px_rgba(254,240,138,0.38),0_20px_50px_rgba(0,0,0,0.75)] text-center overflow-hidden">
              <GildedCornerOrnaments color="#fde047" />
              <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/10 to-transparent animate-mkt-sheen-sweep" />
              <div className="relative inline-flex items-center justify-center w-16 h-16 border-2 border-[#c29132] bg-gradient-to-b from-[#3d2f14] to-[#1e170a] shadow-[0_0_24px_rgba(251,191,36,0.3)] mb-3">
                <Crown className="w-9 h-9 text-[#fde047]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#fef08a] tracking-wide">
                {tr('創世 VIP 尊榮會員')}
              </h3>
              <p className="text-xs text-amber-100/85 mt-1">
                {tr('Google Play 定期訂閱：每月只要 NT$ 10 ({sku})', {
                  sku: GOOGLE_PLAY_SKUS.vip_monthly.sku
                })}
              </p>

              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 text-left my-5 p-4 ${MC_SUNKEN} border-[#6e501d] text-xs`}>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#6ef76e] shrink-0" />
                  <span>{tr('解鎖「萬界融合神域」超大地貌')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#6ef76e] shrink-0" />
                  <span>{tr('全新世界動態系統')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#6ef76e] shrink-0" />
                  <span>{tr('每月贈送 500 點方塊幣')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#6ef76e] shrink-0" />
                  <span>{tr('專屬金色 VIP 皇冠徽章')}</span>
                </div>
              </div>

              <button
                onClick={handleSubscribeVipInMarket}
                disabled={isVipProcessing || vipInfo.isActive}
                className={`relative w-full min-h-[46px] py-3.5 text-sm tracking-wider ${
                  vipInfo.isActive ? MC_GREEN_BTN : MC_GOLD_BTN
                }`}
              >
                {vipInfo.isActive
                  ? tr('👑 您已是尊貴的創世 VIP 會員')
                  : isVipProcessing
                  ? tr('Google Play 訂閱開通中...')
                  : tr('透過 Google Play 立即訂閱 (NT$ 10/月)')}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* ITEM DETAIL MODAL (MINECRAFT DIALOG)                           */}
        {/* ============================================================== */}
        {detailItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 animate-in fade-in">
            <div
              className={`relative w-full ${
                detailItem.modId ? 'max-w-2xl' : 'max-w-lg'
              } max-h-[90vh] overflow-y-auto ${MC_GILDED_PANEL} p-5 sm:p-6 text-white space-y-4`}
            >
              <GildedCornerOrnaments color="#fde047" />
              <button
                onClick={() => setDetailItem(null)}
                className={`absolute top-4 right-4 z-20 p-2 ${MC_STONE_BTN}`}
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#141517] border-2 border-black">
                {detailItem.modId ? (
                  <>
                    <MarketModBannerScene modId={detailItem.modId} variant="detail" />
                    <div className="absolute bottom-2 left-2">
                      <MarketModIconBox
                        modId={detailItem.modId}
                        isActive={enabledMods.includes(detailItem.modId)}
                        className="w-12 h-12"
                      />
                    </div>
                  </>
                ) : (
                  <img
                    src={detailItem.thumbnail}
                    alt={tr(detailItem.title)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-black text-white">{tr(detailItem.title)}</h3>
                  <div className="flex items-center gap-1 text-xs font-bold text-[#fbbf24] shrink-0">
                    <Star className="h-4 w-4 fill-[#fbbf24]" />
                    <span>{detailItem.rating}</span>
                  </div>
                </div>
                <span className="text-xs text-stone-400">
                  {tr('創作者：{creator} • {count} 次領取', {
                    creator: tr(detailItem.creator),
                    count: detailItem.downloadCount
                  })}
                </span>
              </div>

              <p className="text-xs text-stone-200 leading-relaxed">{tr(detailItem.description)}</p>

              {detailItem.features && !detailItem.modId && (
                <div className={`p-3 ${MC_SUNKEN} text-xs space-y-1`}>
                  <span className="font-bold text-[#fbbf24]">{tr('特色內容：')}</span>
                  {detailItem.features.map((f, i) => (
                    <div key={i} className="text-stone-200 flex items-center gap-1.5">
                      <span className="text-[#55ff55]">✔</span>
                      <span>{tr(f)}</span>
                    </div>
                  ))}
                </div>
              )}

              {detailItem.modId && <ModContentsPanel modId={detailItem.modId} />}

              <div className="pt-3 border-t-2 border-black flex items-center justify-between">
                <div className="text-sm font-black text-[#fbbf24]">
                  {detailItem.isFree
                    ? tr('完全免費')
                    : tr('{n} 方塊幣', { n: detailItem.priceMinecoins })}
                </div>
                <button
                  onClick={() => {
                    handleItemAction(detailItem);
                    setDetailItem(null);
                  }}
                  className={`min-h-[42px] px-6 py-2.5 text-xs tracking-wider ${
                    unlockedItems.includes(detailItem.id)
                      ? MC_GREEN_BTN
                      : MC_GOLD_BTN
                  }`}
                >
                  {unlockedItems.includes(detailItem.id)
                    ? detailItem.category === 'worlds' || detailItem.category === 'mashups'
                      ? tr('立即生成並進入世界 🚀')
                      : detailItem.category === 'mods'
                      ? onOpenEditWorldMods
                        ? detailItem.modId && enabledMods.includes(detailItem.modId)
                          ? tr('前往編輯世界取消 ⏸️')
                          : tr('前往編輯世界加入 🧩')
                        : detailItem.modId && enabledMods.includes(detailItem.modId)
                        ? tr('停用此模組 ⏸️')
                        : tr('啟用此模組 🧩')
                      : detailItem.category === 'textures'
                      ? tr('立即套用此材質包 🎨')
                      : detailItem.category === 'festival_blocks'
                      ? tr('領取節日方塊 📦')
                      : tr('立即裝備此造型 ✨')
                    : detailItem.isFree
                    ? tr('免費領取 🎁')
                    : tr('確認購買')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* GOOGLE PLAY CHECKOUT MODAL                                     */}
        {/* ============================================================== */}
        {checkoutTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 animate-in fade-in">
            <div className={`relative w-full max-w-md ${MC_GILDED_PANEL} p-6 text-white space-y-4`}>
              <GildedCornerOrnaments color="#fde047" />
              <button
                onClick={() => setCheckoutTarget(null)}
                className={`absolute top-4 right-4 z-20 p-2 ${MC_STONE_BTN}`}
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center bg-[#3c8527] border-2 border-black shadow-[inset_2px_2px_0_#6bc349]">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">{tr('Google Play 商店安全結帳')}</h3>
                  <div className="text-[11px] text-[#55ff55]">{checkoutTarget.sku}</div>
                </div>
              </div>

              <div className={`p-4 ${MC_SUNKEN} space-y-1.5`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-white">{tr(checkoutTarget.title)}</span>
                  <span className="text-lg font-black text-[#55ff55]">NT$ {checkoutTarget.priceNT}</span>
                </div>
                <p className="text-xs text-stone-300">{tr(checkoutTarget.summary)}</p>
                <div className="text-[11px] text-stone-400 pt-1 border-t border-stone-800">
                  {tr('Google 帳號：{email}', { email: googleUser?.email || tr('訪客模式') })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-2">
                  {tr('選擇 Google Play 付款方式：')}
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['gpay', 'credit', 'linepay', 'telecom'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m as 'credit' | 'linepay' | 'gpay' | 'telecom')}
                      className={`min-h-[40px] p-2.5 border-2 border-black font-bold text-center cursor-pointer ${
                        paymentMethod === m
                          ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                          : 'bg-[#36373b] hover:bg-[#494b50] text-stone-300'
                      }`}
                    >
                      {m === 'gpay'
                        ? 'Google Play / GPay'
                        : m === 'credit'
                        ? tr('信用卡 / 簽帳卡')
                        : m === 'linepay'
                        ? 'LINE Pay'
                        : tr('電信帳單代收')}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleConfirmGooglePlayPurchase}
                disabled={isProcessing}
                className={`w-full min-h-[46px] py-3 text-sm ${MC_GREEN_BTN}`}
              >
                {isProcessing
                  ? tr('正在呼叫 Google Play 結帳...')
                  : tr('透過 Google Play 支付 NT$ {price}', { price: checkoutTarget.priceNT })}
              </button>
            </div>
          </div>
        )}
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
};
