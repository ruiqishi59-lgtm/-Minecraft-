import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  FastForward,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Youtube,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Compass
} from 'lucide-react';
import { soundManager } from '../game/audio';
import { OFFICIAL_YOUTUBE_HANDLE, OFFICIAL_YOUTUBE_URL } from '../game/googlePlayBilling';
import { AppLanguage } from '../types';
import { getTranslations } from '../i18n';
import { useTr } from '../i18nContext';

import imgShintoShrine from '../assets/images/ruin_shinto_shrine_1796532513354.jpg';
import imgDesertSanctum from '../assets/images/ruin_desert_sanctum_1796532512196.jpg';
import imgMossyForest from '../assets/images/ruin_mossy_forest_1796532512289.jpg';
import imgFrostMountain from '../assets/images/ruin_frost_mountain_1796532513867.jpg';
import imgUndergroundTemple from '../assets/images/ruin_underground_temple_1796532513283.jpg';
import imgHeavenVillage from '../assets/images/ruin_heaven_village_1796532514212.jpg';

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: AppLanguage;
}

interface CreditSection {
  category: string;
  accent: string;
  entries: { role: string; name: string }[];
}

interface RuinShowcaseItem {
  id: string;
  image: string;
  title: string;
  category: string;
  biome: string;
  description: string;
}

const RUIN_SHOWCASE_ITEMS: RuinShowcaseItem[] = [
  {
    id: 'shinto_shrine',
    image: imgShintoShrine,
    title: '和風古剎神社',
    category: '神社遺跡',
    biome: '草原・森林・山脈・櫻花林',
    description: '朱紅鳥居、狛犬石像、石燈籠與流造拜殿坐落櫻林之間，靠近時櫻花瓣隨風紛飛並奏響神樂雅樂。'
  },
  {
    id: 'desert_sanctum',
    image: imgDesertSanctum,
    title: '沙漠砂岩黃金古蹟',
    category: '沙漠遺跡',
    biome: '廣袤沙漠群系',
    description: '以砂岩、紅陶牆與雕紋石柱築成的古代聖壇，火把照映中央純金方塊與秘寶箱。'
  },
  {
    id: 'mossy_forest',
    image: imgMossyForest,
    title: '苔石森林古遺跡',
    category: '森林遺跡',
    biome: '森林與平原群系',
    description: '歷經歲月侵蝕的苔石磚與鵝卵石殘垣隱於林間，中央石壇封存著冒險戰利品寶箱。'
  },
  {
    id: 'frost_mountain',
    image: imgFrostMountain,
    title: '極地冰封雪山遺跡',
    category: '雪山遺跡',
    biome: '雪原與高山群系',
    description: '裂紋石磚與剔透浮冰石柱佇立於白雪高峰，暖色鐵燈籠指引著藏有珍稀礦物的古代寶箱。'
  },
  {
    id: 'underground_temple',
    image: imgUndergroundTemple,
    title: '地底 27×27 宏偉天界神殿',
    category: '地底聖殿',
    biome: '深層岩脈地下聖域',
    description: '雙區塊地下石英金柱殿堂與海晶燈穹頂，中央閃耀著通往「天堂以太世界」的翠藍傳送之門。'
  },
  {
    id: 'grand_village',
    image: imgHeavenVillage,
    title: '大型聚落村莊與風車農莊',
    category: '世界聚落',
    biome: '平原・森林・沙漠・雪地',
    description: '2×2 多區塊聚落包含市集大廳、風車麥田、石造水井與木橋水道，由村民與鐵魔像共同守護。'
  }
];

const CREDIT_SECTIONS: CreditSection[] = [
  {
    category: '核心創作與遊戲導演 · CREATOR & LEAD PRODUCER',
    accent: 'text-amber-300',
    entries: [
      { role: '作品原創設計與總監', name: 'Rickie-2015' },
      { role: '工作室品牌與發行', name: 'Rickie -2015 STUDOS' },
      { role: '官方 YouTube 頻道', name: OFFICIAL_YOUTUBE_HANDLE }
    ]
  },
  {
    category: '3D 體素引擎與 60 FPS 圖形架構 · ENGINE & GRAPHICS',
    accent: 'text-emerald-300',
    entries: [
      { role: 'WebGL / Three.js 體素渲染管線', name: 'InstancedMesh 零配置合批架構' },
      { role: '穩幀效能調控核心', name: '60 FPS 動態自適應渲染引擎' },
      { role: '經典像素材質工藝', name: '16×16 經典復古方塊紋理圖集' },
      { role: '立體角色與第一人稱系統', name: '3D 雙層皮膚、手持光源與動作回饋' }
    ]
  },
  {
    category: '世界生成與宏偉神殿 · WORLD & ARCHITECTURE',
    accent: 'text-sky-300',
    entries: [
      { role: '多元生態群系演化', name: '草原・森林・沙漠・雪地・沼澤・山脈' },
      { role: '大型多區塊村莊與市集', name: 'Minecraft 標準機率・2×2 聚落、大市集廳與風車農莊' },
      { role: '群系遺跡與古剎神社系統', name: '神廟、朱紅鳥居神社、金字塔、冰屋、沼澤小屋與寶藏戰利品' },
      { role: '地底宏偉天界神殿', name: '27×27 地下拱頂聖殿、石英金柱廊與天界傳送之門' },
      { role: '浮空仙境「天堂以太世界」', name: '天界雲海島嶼、聖光樹林與凱旋祭壇' }
    ]
  },
  {
    category: '生物生態與首領戰 · MOBS & BOSS ENCOUNTER',
    accent: 'text-rose-300',
    entries: [
      { role: '天堂守護首領 (Boss)', name: '天界熾天使 · 塞拉芬 (Seraphim)' },
      { role: '村莊守護者與商隊', name: '多職業村民市集交易 & 巡邏鐵魔像' },
      { role: '生態生物群落', name: '蜘蛛、終界使者、苦力怕、骷髏、殭屍與溫馴動物' }
    ]
  },
  {
    category: '原創音效與唱片機配樂 · AUDIO & SOUNDTRACK',
    accent: 'text-violet-300',
    entries: [
      { role: '即時程式化音效合成引擎', name: 'Web Audio API 多聲道立體音效系統' },
      { role: '主畫面與世界背景輕音樂', name: '和風古箏篠笛輕音樂（進入神社切換宏偉雅樂）' },
      { role: '製作名單主題曲', name: '《真夜中の針》— 施睿騏' },
      { role: '唱片機收錄曲目', name: '《真夜中の針》、350ml / 3:50 & Rickie-2015 組曲' },
      { role: '環境音場與互動擬音', name: '晝夜蟲鳴、海浪風雨、方塊敲擊與睡覺安眠韻律' }
    ]
  },
  {
    category: '多國語言、雲端與教育版 · SYSTEMS & LOCALIZATION',
    accent: 'text-cyan-300',
    entries: [
      { role: '多國語系即時切換', name: '繁中 / 簡中 / EN / 日本語 / 한국어 / ES / FR / DE' },
      { role: '雲端存檔與帳號安全中心', name: 'Firebase Authentication & Cloud Firestore' },
      { role: '多人即時連線與好友邀請', name: 'WebRTC P2P 世界同遊房間與即時聊天' },
      { role: '教育版實驗室', name: '化學合成、方塊程式、立體幾何與 3D 黑板/白板' },
      { role: '跨平台 PWA 與行動觸控', name: 'Android WebAPK 離線安裝 & 平板多模式搖桿' }
    ]
  }
];

const POETIC_LINES = [
  { speaker: 'cosmos', text: '我看到你正在仰望那片由方塊與星辰構成的宇宙。' },
  { speaker: 'dream', text: '是的。這位旅人剛剛穿過地底二十七格深的石英聖殿，點亮了天界傳送之門。' },
  { speaker: 'cosmos', text: '從第一塊木板與工作台開始，他們在村莊的市集傾聽唱片機，在暮色降臨時安穩沉睡十秒，等待金色黎明。' },
  { speaker: 'dream', text: '每一個被放下的方塊、每一條走過的路，都是屬於他們親手寫下的記憶。' },
  { speaker: 'cosmos', text: '醒來吧，冒險者。太陽正從像素地平線緩緩升起——去創造下一個奇蹟！' }
];

export const CreditsModal: React.FC<CreditsModalProps> = ({
  isOpen,
  onClose,
  language = 'zh-TW'
}) => {
  const { tr } = useTr();
  const t = getTranslations(language);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [spaceBoost, setSpaceBoost] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeRuinIdx, setActiveRuinIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetYRef = useRef<number>(0);
  const speedRef = useRef<number>(1);
  const pausedRef = useRef<boolean>(false);
  const boostRef = useRef<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  speedRef.current = speedMultiplier;
  pausedRef.current = isPaused;
  boostRef.current = spaceBoost;

  // Start "真夜中の針" Credits BGM on open, restore quiet BGM gracefully on close
  useEffect(() => {
    if (!isOpen) return;
    setIsPaused(false);
    setSpeedMultiplier(1);
    setIsMusicMuted(false);
    setActiveRuinIdx(0);

    void soundManager.playCreditsMusic(true);

    return () => {
      soundManager.stopCreditsMusic();
    };
  }, [isOpen]);

  // Auto-cycle ruins showcase on the right side (syncs smoothly with credits playback)
  useEffect(() => {
    if (!isOpen || isPaused) return;
    const intervalMs = Math.max(2400, Math.round(6200 / speedMultiplier));
    const timer = window.setInterval(() => {
      setActiveRuinIdx((prev) => (prev + 1) % RUIN_SHOWCASE_ITEMS.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isOpen, isPaused, speedMultiplier]);

  // Keyboard shortcuts: ESC close, Space boost, ArrowLeft/ArrowRight switch ruin
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        soundManager.playButtonClick();
        onClose();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setSpaceBoost(true);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setActiveRuinIdx((prev) => (prev + 1) % RUIN_SHOWCASE_ITEMS.length);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setActiveRuinIdx((prev) => (prev - 1 + RUIN_SHOWCASE_ITEMS.length) % RUIN_SHOWCASE_ITEMS.length);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpaceBoost(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isOpen, onClose]);

  // Lightweight 60 FPS twinkling starfield canvas
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 120 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
      speed: 0.012 + Math.random() * 0.03,
      phase: Math.random() * Math.PI * 2,
      tint: i % 9 === 0 ? '#fde68a' : i % 5 === 0 ? '#bae6fd' : '#ffffff'
    }));

    let rafId = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.y -= s.speed * dt * (boostRef.current ? 3 : 1);
        if (s.y < -0.02) s.y = 1.02;
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.0022 + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.fillRect(Math.floor(s.x * w), Math.floor(s.y * h), s.size, s.size);
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen]);

  // GPU-accelerated 60 FPS smooth transform scrolling on the left credits column
  useEffect(() => {
    if (!isOpen) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    offsetYRef.current = viewport.clientHeight * 0.68;
    let rafId = 0;
    let last = performance.now();
    let frameBadgeCounter = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const vh = viewport.clientHeight || 560;
      const th = track.scrollHeight || 1800;

      if (!pausedRef.current) {
        const pxPerSec = 44 * speedRef.current * (boostRef.current ? 3.2 : 1);
        offsetYRef.current -= pxPerSec * dt;
        if (offsetYRef.current < -th - 80) {
          offsetYRef.current = vh * 0.85;
        }
      }

      track.style.transform = `translate3d(0, ${offsetYRef.current.toFixed(1)}px, 0)`;

      frameBadgeCounter++;
      if (frameBadgeCounter % 10 === 0) {
        const totalTravel = vh * 0.68 + th + 80;
        const done = Math.max(
          0,
          Math.min(100, Math.round(((vh * 0.68 - offsetYRef.current) / totalTravel) * 100))
        );
        setScrollPercent(done);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  if (!isOpen) return null;

  const activeRuin = RUIN_SHOWCASE_ITEMS[activeRuinIdx] || RUIN_SHOWCASE_ITEMS[0];

  const handleToggleMute = () => {
    soundManager.playButtonClick();
    if (isMusicMuted) {
      setIsMusicMuted(false);
      void soundManager.playCreditsMusic(false);
    } else {
      setIsMusicMuted(true);
      soundManager.stopCreditsMusic();
    }
  };

  const handleRestartScroll = () => {
    soundManager.playButtonClick();
    const vh = viewportRef.current?.clientHeight || 560;
    offsetYRef.current = vh * 0.72;
    setScrollPercent(0);
    setActiveRuinIdx(0);
    setIsPaused(false);
  };

  const handleWheelScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    const vh = viewportRef.current?.clientHeight || 560;
    const th = trackRef.current?.scrollHeight || 1800;
    offsetYRef.current = Math.max(
      -th - 60,
      Math.min(vh * 0.9, offsetYRef.current - e.deltaY * 0.9)
    );
  };

  const handleSelectRuin = (idx: number) => {
    soundManager.playButtonClick();
    setActiveRuinIdx(idx);
  };

  const handlePrevRuin = () => {
    soundManager.playButtonClick();
    setActiveRuinIdx((prev) => (prev - 1 + RUIN_SHOWCASE_ITEMS.length) % RUIN_SHOWCASE_ITEMS.length);
  };

  const handleNextRuin = () => {
    soundManager.playButtonClick();
    setActiveRuinIdx((prev) => (prev + 1) % RUIN_SHOWCASE_ITEMS.length);
  };

  return (
    <div
      id="credits-modal-screen"
      className="fixed inset-0 z-[75] flex flex-col bg-gradient-to-b from-[#060811] via-[#0b1020] to-[#060811] text-white select-none overflow-hidden"
    >
      {/* Subtle 60 FPS Starfield Backdrop */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 opacity-75" />

      {/* Top Controls Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-black/75 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
          <span className="text-xs sm:text-sm font-bold tracking-wider text-amber-200 truncate">
            {t.credits.headerTitle}
          </span>
          <span className="hidden sm:inline text-xs text-stone-400 tabular-nums whitespace-nowrap">
            · {scrollPercent}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setIsPaused((p) => !p);
            }}
            className="min-h-[40px] px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 rounded-md text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5 text-emerald-300" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span>{isPaused ? t.credits.resume : t.credits.pause}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setSpeedMultiplier((s) => (s === 1 ? 2 : s === 2 ? 3 : 1));
            }}
            className="min-h-[40px] px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 rounded-md text-xs font-semibold text-sky-200 flex items-center gap-1.5 cursor-pointer tabular-nums transition-colors"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{speedMultiplier}×</span>
          </button>

          <button
            type="button"
            onClick={handleRestartScroll}
            className="min-h-[40px] px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 rounded-md text-xs font-semibold text-stone-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            title={t.credits.restart}
            aria-label={t.credits.restart}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            className="min-h-[40px] px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 rounded-md text-xs font-semibold text-violet-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            title={tr('《真夜中の針》— 施睿騏')}
          >
            {isMusicMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-rose-300" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-violet-300" />
            )}
            <span className="hidden sm:inline">
              {isMusicMuted ? t.credits.muted : tr('真夜中の針')}
            </span>
          </button>

          <button
            id="credits-btn-close"
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="min-h-[40px] px-3.5 py-1.5 bg-[#8f261b] hover:bg-[#ad3124] border border-red-400/30 rounded-md text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            <span>{t.credits.close}</span>
          </button>
        </div>
      </div>

      {/* Boonie Bears-Style Split-Screen Stage: Left Credits Roll + Right World Ruins Showcase */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT COLUMN: Scrolling Ending Credits */}
        <div
          ref={viewportRef}
          onWheel={handleWheelScroll}
          onMouseDown={() => setSpaceBoost(true)}
          onMouseUp={() => setSpaceBoost(false)}
          onMouseLeave={() => setSpaceBoost(false)}
          onTouchStart={() => setSpaceBoost(true)}
          onTouchEnd={() => setSpaceBoost(false)}
          className="relative flex-1 lg:flex-none lg:w-[44%] min-h-[260px] overflow-hidden px-5 sm:px-8 cursor-ns-resize border-b lg:border-b-0 lg:border-r border-white/10"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#060811] to-transparent z-20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060811] to-transparent z-20" />

          <div ref={trackRef} className="mx-auto max-w-xl will-change-transform pb-24 space-y-10">
            {/* Studio Title Plaque */}
            <div className="flex flex-col items-center text-center pt-4 space-y-2.5">
              <div
                className="text-xl sm:text-3xl font-black tracking-wider text-[#f3f4f6] px-5 py-3 bg-[#262a34]/95 border border-white/15 rounded-lg shadow-xl"
                style={{ textShadow: '0 3px 0 #111319' }}
              >
                {t.mainMenu.logoTitle}
              </div>
              <div className="text-xs font-semibold tracking-[0.2em] text-amber-300">
                {t.credits.subtitleBadge}
              </div>
            </div>

            {/* Poetic Story Opening */}
            <div className="space-y-3.5 border-y border-white/10 py-6 px-3 sm:px-5 bg-white/[0.02] rounded-md">
              <div className="text-center text-xs font-bold tracking-[0.22em] text-amber-300/90">
                {t.credits.poemTitle}
              </div>
              {POETIC_LINES.map((line, idx) => (
                <p
                  key={idx}
                  className={`text-xs sm:text-sm leading-relaxed font-medium ${
                    line.speaker === 'cosmos' ? 'text-emerald-300' : 'text-sky-300'
                  }`}
                >
                  {tr(line.text)}
                </p>
              ))}
            </div>

            {/* Structured Credits Sections */}
            <div className="space-y-8">
              {CREDIT_SECTIONS.map((sec) => (
                <div key={sec.category} className="space-y-3">
                  <h3 className={`text-xs font-bold tracking-wider text-center ${sec.accent}`}>
                    {tr(sec.category)}
                  </h3>
                  <div className="h-px w-36 mx-auto bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <div className="divide-y divide-white/10 border border-white/10 rounded-md bg-white/[0.02]">
                    {sec.entries.map((entry) => (
                      <div
                        key={entry.role}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4 px-4 py-2.5 text-xs"
                      >
                        <span className="text-stone-400">{tr(entry.role)}</span>
                        <span className="font-semibold text-stone-100 sm:text-right">
                          {tr(entry.name)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Special Thanks & Official Channel */}
            <div className="border border-amber-400/30 bg-gradient-to-b from-amber-950/30 to-black/60 rounded-lg p-5 text-center space-y-3.5">
              <div className="text-sm font-bold text-amber-300 tracking-wide">
                {t.credits.specialThanksTitle}
              </div>
              <p className="text-xs text-stone-200 leading-relaxed">
                {t.credits.specialThanksBody}
              </p>
              <div className="flex justify-center pt-1">
                <a
                  href={OFFICIAL_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#b91c1c] hover:bg-[#dc2626] rounded-md text-xs font-bold text-white shadow-md transition-colors"
                >
                  <Youtube className="h-4 w-4" />
                  <span>YouTube {OFFICIAL_YOUTUBE_HANDLE}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </a>
              </div>
              <div className="pt-2 text-xs font-semibold tracking-[0.2em] text-stone-400">
                Rickie -2015 STUDOS · 2015 — 2026
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Cinematic Showcase of All In-Game Ruins & Landmarks */}
        <div className="relative lg:w-[56%] flex flex-col justify-between gap-3 p-4 sm:p-6 bg-black/35 min-h-[280px] shrink-0 lg:shrink">
          {/* Gallery Section Heading (clean unboxed typography) */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {tr('世界遺跡與建築實景巡禮')}
              </h2>
              <p className="text-xs text-stone-400 truncate">
                {tr('收錄遊戲內全部群系遺跡、和風神社、地下聖殿與聚落村莊')}
              </p>
            </div>
            <div className="text-xs font-semibold text-amber-300 tabular-nums whitespace-nowrap">
              0{activeRuinIdx + 1} / 0{RUIN_SHOWCASE_ITEMS.length}
            </div>
          </div>

          {/* Featured Ruin Stage Frame */}
          <div className="relative flex-1 min-h-[190px] sm:min-h-[260px] rounded-xl overflow-hidden border border-white/15 bg-[#0c111e] shadow-2xl group">
            {RUIN_SHOWCASE_ITEMS.map((item, idx) => {
              const isActive = idx === activeRuinIdx;
              const isBroken = Boolean(failedImages[item.id]);
              return (
                <div
                  key={item.id}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {isBroken ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-800 via-slate-900 to-black p-6 text-center">
                      <Compass className="h-10 w-10 text-amber-300/80" />
                      <div className="text-base font-bold text-white">{tr(item.title)}</div>
                      <div className="text-xs text-stone-400 max-w-md">{tr(item.description)}</div>
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={tr(item.title)}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                      className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out motion-reduce:transition-none ${
                        isActive && !isPaused ? 'scale-105' : 'scale-100'
                      }`}
                    />
                  )}
                </div>
              );
            })}

            {/* Contrast Scrim & Editorial Caption */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 sm:p-6 pt-14">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-medium mb-1">
                <span className="tabular-nums">0{activeRuinIdx + 1}</span>
                <span aria-hidden="true">·</span>
                <span>{tr(activeRuin.category)}</span>
                <span aria-hidden="true">·</span>
                <span className="text-stone-300">{tr(activeRuin.biome)}</span>
              </div>
              <h3 className="text-base sm:text-xl font-bold text-white tracking-wide">
                {tr(activeRuin.title)}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-stone-200 leading-relaxed max-w-2xl">
                {tr(activeRuin.description)}
              </p>
            </div>

            {/* Prev / Next Showcase Controls */}
            <button
              type="button"
              onClick={handlePrevRuin}
              aria-label={tr('上一個遺跡')}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-opacity sm:opacity-75 group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNextRuin}
              aria-label={tr('下一個遺跡')}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-opacity sm:opacity-75 group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* All 6 In-Game Ruins Thumbnail Gallery Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 shrink-0">
            {RUIN_SHOWCASE_ITEMS.map((item, idx) => {
              const active = idx === activeRuinIdx;
              const isBroken = Boolean(failedImages[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectRuin(idx)}
                  className={`relative rounded-lg overflow-hidden text-left border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    active
                      ? 'border-amber-400 ring-1 ring-amber-400/50 brightness-110'
                      : 'border-white/15 opacity-70 hover:opacity-100 hover:border-white/40'
                  }`}
                >
                  <div className="aspect-video w-full bg-slate-900 overflow-hidden">
                    {isBroken ? (
                      <div className="w-full h-full flex items-center justify-center bg-slate-800">
                        <Compass className="h-4 w-4 text-amber-300" />
                      </div>
                    ) : (
                      <img
                        src={item.image}
                        alt={tr(item.title)}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="px-1.5 py-1 bg-black/85">
                    <div className="text-[11px] font-semibold text-white truncate">
                      {tr(item.title)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Footer Hint */}
      <div className="relative z-20 px-4 py-2 bg-black/75 border-t border-white/10 text-center text-xs text-stone-400 shrink-0">
        {t.credits.footerHint}
      </div>
    </div>
  );
};
