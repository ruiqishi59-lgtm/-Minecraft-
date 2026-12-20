import React, { useState } from 'react';
import { BookOpen, Hammer, Gamepad2, Globe2, X, Play, CheckCircle2, Sparkles } from 'lucide-react';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';
import { TutorialGuideCharacter, GuideMood } from './TutorialGuideCharacter';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestartLiveTutorial?: () => void;
  onOpenControls?: () => void;
}

type TutorialTab = 'day1' | 'crafting' | 'controls' | 'world';

interface RecipeGuideCard {
  name: string;
  output: string;
  tip: string;
  grid: (string | null)[];
  legend: Record<string, { label: string; color: string }>;
}

const BEGINNER_RECIPES: RecipeGuideCard[] = [
  {
    name: '橡木木板',
    output: '× 4',
    tip: '所有工具與木屋的起點，放 1 塊原木即可合成。',
    grid: [null, null, null, null, 'W', null, null, null, null],
    legend: { W: { label: '木', color: 'bg-amber-900 border-amber-700 text-amber-200' } }
  },
  {
    name: '木棍',
    output: '× 4',
    tip: '上下擺放 2 塊木板，是鎬、劍與火把的握柄。',
    grid: [null, 'P', null, null, 'P', null, null, null, null],
    legend: { P: { label: '板', color: 'bg-amber-600 border-amber-400 text-stone-950' } }
  },
  {
    name: '工作台',
    output: '× 1',
    tip: '4 塊木板排成 2×2，放置後右鍵開啟 3×3 高級合成！',
    grid: ['P', 'P', null, 'P', 'P', null, null, null, null],
    legend: { P: { label: '板', color: 'bg-amber-600 border-amber-400 text-stone-950' } }
  },
  {
    name: '木鎬',
    output: '× 1',
    tip: '3 木板 + 2 木棍，用於挖掘地下鵝卵石與煤炭！',
    grid: ['P', 'P', 'P', null, 'S', null, null, 'S', null],
    legend: {
      P: { label: '板', color: 'bg-amber-600 border-amber-400 text-stone-950' },
      S: { label: '棍', color: 'bg-amber-800 border-amber-600 text-amber-100' }
    }
  },
  {
    name: '石鎬',
    output: '× 1',
    tip: '3 鵝卵石 + 2 木棍，耐久更快且能採集鐵礦！',
    grid: ['C', 'C', 'C', null, 'S', null, null, 'S', null],
    legend: {
      C: { label: '石', color: 'bg-stone-500 border-stone-300 text-white' },
      S: { label: '棍', color: 'bg-amber-800 border-amber-600 text-amber-100' }
    }
  },
  {
    name: '石劍',
    output: '× 1',
    tip: '2 鵝卵石 + 1 木棍，夜晚保護自己對抗怪物。',
    grid: [null, 'C', null, null, 'C', null, null, 'S', null],
    legend: {
      C: { label: '石', color: 'bg-stone-500 border-stone-300 text-white' },
      S: { label: '棍', color: 'bg-amber-800 border-amber-600 text-amber-100' }
    }
  },
  {
    name: '火把',
    output: '× 4',
    tip: '煤炭放在木棍上方，插在庇護所與礦洞中照明！',
    grid: [null, 'K', null, null, 'S', null, null, null, null],
    legend: {
      K: { label: '煤', color: 'bg-zinc-800 border-zinc-500 text-zinc-200' },
      S: { label: '棍', color: 'bg-amber-800 border-amber-600 text-amber-100' }
    }
  },
  {
    name: '熔爐',
    output: '× 1',
    tip: '8 塊鵝卵石圍成一圈，打造專屬生存基地工坊。',
    grid: ['C', 'C', 'C', 'C', null, 'C', 'C', 'C', 'C'],
    legend: {
      C: { label: '石', color: 'bg-stone-500 border-stone-300 text-white' }
    }
  }
];

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
  onRestartLiveTutorial,
  onOpenControls
}) => {
  const { tr } = useTr();
  const [activeTab, setActiveTab] = useState<TutorialTab>('day1');

  if (!isOpen) return null;

  const switchTab = (tab: TutorialTab) => {
    soundManager.playButtonClick();
    setActiveTab(tab);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 pt-safe pb-safe backdrop-blur-sm font-mono select-none">
      <div className="relative flex h-[88dvh] max-h-[680px] w-full max-w-3xl flex-col rounded-none border-4 border-black bg-[#262626] text-stone-100 shadow-[inset_2px_2px_0_#606060,inset_-3px_-4px_0_#101010,0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b-4 border-black bg-[#1b1b1b] px-4 sm:px-6 py-3.5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#ffff55] tracking-wider">
                {tr('冒險家新手教學 (How to Play)')}
              </h2>
              <p className="text-[11px] text-stone-400">
                {tr('經典方塊生存指南 • 第一天流程、合成表、操作與生物圖鑑')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center border-2 border-black bg-[#4a4a4a] hover:bg-rose-700 text-stone-200 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Classic Blocky Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-b-4 border-black bg-[#1f1f1f] shrink-0">
          <button
            type="button"
            onClick={() => switchTab('day1')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 border-r border-black px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'day1'
                ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                : 'text-stone-300 hover:bg-[#323232]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{tr('第一天生存')}</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('crafting')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 border-r border-black px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'crafting'
                ? 'bg-[#b87314] text-white shadow-[inset_2px_2px_0_#f2b441]'
                : 'text-stone-300 hover:bg-[#323232]'
            }`}
          >
            <Hammer className="h-3.5 w-3.5" />
            <span>{tr('基礎合成表')}</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('controls')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 border-r border-black px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'controls'
                ? 'bg-[#3b6998] text-white shadow-[inset_2px_2px_0_#6ca3db]'
                : 'text-stone-300 hover:bg-[#323232]'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>{tr('操作與按鍵')}</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('world')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'world'
                ? 'bg-[#6b4c9a] text-white shadow-[inset_2px_2px_0_#9b77cf]'
                : 'text-stone-300 hover:bg-[#323232]'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>{tr('生態與生物')}</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 touch-pan-y">
          {/* Animated Guide Character Greeting Banner */}
          <div className="flex items-center gap-3 border-2 border-black bg-[#172133] p-3 shadow-[inset_1px_1px_0_#40587a]">
            <TutorialGuideCharacter
              mood={
                (activeTab === 'day1'
                  ? 'wave'
                  : activeTab === 'crafting'
                    ? 'explain'
                    : activeTab === 'controls'
                      ? 'point'
                      : 'happy') as GuideMood
              }
              pointDirection={activeTab === 'controls' ? 'right' : 'none'}
              size="md"
              talking
            />
            <div className="min-w-0 flex-1 rounded-lg border border-amber-400/40 bg-black/45 px-3 py-2">
              <div className="text-[10px] font-black text-amber-300 tracking-wide">
                {tr('小導覽員說：')}
              </div>
              <p className="mt-0.5 text-xs text-stone-100 leading-relaxed">
                {activeTab === 'day1'
                  ? tr('嗨！按右邊「啟動按鈕導覽」我就會親自跑出來，用光圈指著每個按鈕告訴你是做什麼的喔！')
                  : activeTab === 'crafting'
                    ? tr('記住喔，先做 4 塊木板就能合出工作台，擺在地上再打開 3×3 合成介面！')
                    : activeTab === 'controls'
                      ? tr('這裡有電腦與手機所有按鍵說明，如果想直接看畫面上的按鈕指示，也可以點「第一天生存」啟動即時導覽！')
                      : tr('點左上角的群系標籤就能傳送去天堂、太陽、月球和宇宙！宇宙還看得到完整太陽系和萬神之主！')}
              </p>
            </div>
          </div>

          {/* TAB 1: DAY 1 SURVIVAL */}
          {activeTab === 'day1' && (
            <div className="space-y-4">
              {onRestartLiveTutorial && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-black bg-[#1d2e1b] p-3.5 shadow-[inset_1px_1px_0_#4c8244]">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-emerald-300">
                      {tr('🎯 遊戲內即時導引提示條')}
                    </div>
                    <p className="text-[11px] text-stone-300 mt-0.5">
                      {tr('會在右上角逐步偵測你的動作（移動 → 砍樹 → 合成 → 蓋房），跟經典版一樣！')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playCraftSuccess();
                      onRestartLiveTutorial();
                    }}
                    className="flex min-h-[42px] items-center gap-1.5 border-2 border-black bg-[#3c8527] hover:bg-[#499e30] px-4 py-2 text-xs font-bold text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4d12] cursor-pointer"
                  >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      <span>{tr('啟動按鈕導覽')}</span>
                    </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    step: '步驟 1',
                    icon: '🪵',
                    title: '先去砍樹！(Punch Trees)',
                    desc: '生存模式開局赤手空拳，先尋找橡樹或樺樹，長按左鍵（或觸控挖掘鈕）砍下 4~6 塊原木。'
                  },
                  {
                    step: '步驟 2',
                    icon: '📦',
                    title: '在背包合成木板與工作台',
                    desc: '按 [E] 打開背包，用 2×2 合成格先把原木拆成「橡木木板」，再用 4 塊木板做「工作台」。'
                  },
                  {
                    step: '步驟 3',
                    icon: '⛏️',
                    title: '放置工作台做出第一把木鎬',
                    desc: '把工作台放在地上右鍵打開 3×3 合成介面，用 3 塊木板 + 2 根木棍合成「木鎬」，就能開採地下岩石！'
                  },
                  {
                    step: '步驟 4',
                    icon: '🪨',
                    title: '進入石器與鐵器時代',
                    desc: '向下挖出「鵝卵石」與「煤炭」，升級為更堅固耐用的「石鎬」與「石劍」，效率立刻翻倍！'
                  },
                  {
                    step: '步驟 5',
                    icon: '🏠',
                    title: '天黑前蓋好避難所',
                    desc: '太陽西下後殭屍、骷髏與苦力怕就會現身。趁天黑前用泥土或木頭蓋出小屋，並插上「火把」照明。'
                  },
                  {
                    step: '步驟 6',
                    icon: '🍖',
                    title: '維持飽食度與 5 秒保護',
                    desc: '奔跑跳躍與回血都會消耗飢餓值。記得收集食物並手持右鍵進食；每次進入世界皆享有 5 秒無敵保護！'
                  }
                ].map((card) => (
                  <div
                    key={card.step}
                    className="border-2 border-black bg-[#1b1b1b] p-3.5 shadow-[inset_1px_1px_0_#3f3f3f]"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-lg">{card.icon}</span>
                      <span className="bg-[#3c8527] border border-black px-1.5 py-0.5 text-[10px] font-black text-white">
                        {tr(card.step)}
                      </span>
                      <h3 className="text-xs sm:text-sm font-black text-amber-300">
                        {tr(card.title)}
                      </h3>
                    </div>
                    <p className="text-[11px] sm:text-xs text-stone-300 leading-relaxed">
                      {tr(card.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: CRAFTING RECIPES */}
          {activeTab === 'crafting' && (
            <div className="space-y-3">
              <div className="border-2 border-black bg-[#1d1d1d] p-3 text-xs text-stone-300 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" />
                <span>
                  {tr('先在背包 [E] 用 2×2 合成並放置「工作台」，再右鍵點擊地面上的工作台即可開啟 3×3 合成介面；以下是最重要的開荒配方：')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BEGINNER_RECIPES.map((recipe) => (
                  <div
                    key={recipe.name}
                    className="flex items-center gap-3.5 border-2 border-black bg-[#1b1b1b] p-3 shadow-[inset_1px_1px_0_#3d3d3d]"
                  >
                    {/* Mini 3x3 Crafting Grid */}
                    <div className="grid grid-cols-3 gap-1 bg-[#111111] p-1.5 border-2 border-black shrink-0">
                      {recipe.grid.map((cell, idx) => {
                        const info = cell ? recipe.legend[cell] : null;
                        return (
                          <div
                            key={idx}
                            className={`h-6 w-6 flex items-center justify-center border text-[10px] font-black ${
                              info
                                ? info.color
                                : 'bg-[#2a2a2a] border-[#3a3a3a] text-transparent'
                            }`}
                          >
                            {info ? tr(info.label) : '.'}
                          </div>
                        );
                      })}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-black text-amber-300">
                          {tr(recipe.name)}
                        </span>
                        <span className="bg-stone-800 border border-stone-600 px-1.5 py-0.2 text-[10px] font-bold text-emerald-300">
                          {recipe.output}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-stone-300 leading-relaxed">
                        {tr(recipe.tip)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CONTROLS */}
          {activeTab === 'controls' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border-2 border-black bg-[#1b1b1b] p-4 space-y-2">
                  <h3 className="text-sm font-black text-emerald-300 border-b border-stone-700 pb-1.5">
                    {tr('💻 電腦鍵盤與滑鼠')}
                  </h3>
                  <ul className="space-y-1.5 text-xs text-stone-300">
                    <li><strong className="text-amber-300">W A S D</strong>{tr('：前後左右移動（雙擊 W 疾跑）')}</li>
                    <li><strong className="text-amber-300">{tr('空白鍵 (Space)')}</strong>{tr('：跳躍 / 水中上浮')}</li>
                    <li><strong className="text-amber-300">Shift / C</strong>{tr('：潛行蹲下（防跌落懸崖）')}</li>
                    <li><strong className="text-amber-300">{tr('左鍵 (長按)')}</strong>{tr('：挖掘方塊 / 攻擊生物')}</li>
                    <li><strong className="text-amber-300">{tr('右鍵 (長按)')}</strong>{tr('：放置方塊 / 進食 / 村民交易')}</li>
                    <li><strong className="text-amber-300">{tr('E 鍵 / R 鍵')}</strong>{tr('：開啟背包 / 3×3 合成台')}</li>
                    <li><strong className="text-amber-300">{tr('1~9 或滾輪')}</strong>{tr('：切換快捷欄手持物品')}</li>
                    <li><strong className="text-amber-300">{tr('F5 / F / ESC')}</strong>{tr('：切換視角 / 創造飛行 / 暫停')}</li>
                  </ul>
                </div>

                <div className="border-2 border-black bg-[#1b1b1b] p-4 space-y-2">
                  <h3 className="text-sm font-black text-sky-300 border-b border-stone-700 pb-1.5">
                    {tr('📱 平板與手機觸控')}
                  </h3>
                  <ul className="space-y-1.5 text-xs text-stone-300">
                    <li><strong className="text-amber-300">{tr('左下角搖桿')}</strong>{tr('：360° 流暢移動')}</li>
                    <li><strong className="text-amber-300">{tr('⚡ 疾跑 / 🛡️ 潛行')}</strong>{tr('：搖桿上方一鍵切換')}</li>
                    <li><strong className="text-amber-300">{tr('滑動右側畫面')}</strong>{tr('：多指同時調整 3D 視角')}</li>
                    <li><strong className="text-amber-300">{tr('⛏️ 挖掘鈕 (長按)')}</strong>{tr('：連續採掘或揮劍攻擊')}</li>
                    <li><strong className="text-amber-300">{tr('🧱 放置鈕 (長按)')}</strong>{tr('：連續搭建或使用/互動')}</li>
                    <li><strong className="text-amber-300">{tr('🪽 飛行鈕')}</strong>{tr('：創造模式專屬空中升降')}</li>
                    <li><strong className="text-amber-300">{tr('🛠️ 合成 / 🎒 背包')}</strong>{tr('：右側按鈕直接開啟')}</li>
                    <li><strong className="text-amber-300">{tr('點擊快捷欄')}</strong>{tr('：快速切換手中道具')}</li>
                  </ul>
                </div>
              </div>

              {onOpenControls && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      onClose();
                      onOpenControls();
                    }}
                    className="border-2 border-black bg-[#4a4a4a] hover:bg-[#5e5e5e] px-4 py-2 text-xs font-bold text-amber-200 cursor-pointer"
                  >
                    {tr('查看進階完整操作說明 →')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: WORLD & MOBS */}
          {activeTab === 'world' && (
            <div className="space-y-3">
              <div className="border-2 border-black bg-[#1b1b1b] p-4 space-y-2">
                <h3 className="text-sm font-black text-amber-300">{tr('🌍 生態群系與五大維度')}</h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {tr('主世界包含草原、森林、沙漠、雪地、沼澤與山脈；點擊左上角群系標籤即可開啟「維度星門」，前往 天堂神域（熾天使）、太陽維度（太陽神・太陽精靈・烈焰鳳凰）、月球維度（月球神・月宮玉兔・月靈）與 宇宙維度（完整太陽系與地球、全部神明 Boss 與宇宙萬神之主）！')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border-2 border-black bg-[#1b1b1b] p-4 space-y-1.5">
                  <h4 className="text-xs sm:text-sm font-black text-emerald-300">{tr('🐇 友好與中立生物')}</h4>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    • <strong>{tr('村民')}</strong>{tr('：對準右鍵可交換綠寶石與稀有物資。')}<br />
                    • <strong>{tr('牛、豬、羊、雞、野兔')}</strong>{tr('：漫步草原的動物夥伴。')}<br />
                    • <strong>{tr('鐵魔像 & 狼')}</strong>{tr('：守護村莊與對抗夜晚怪物的強大戰友。')}<br />
                    • <strong>{tr('生怪蛋')}</strong>{tr('：可在創造物品庫或市集取得並召喚生物！')}
                  </p>
                </div>

                <div className="border-2 border-black bg-[#1b1b1b] p-4 space-y-1.5">
                  <h4 className="text-xs sm:text-sm font-black text-rose-300">{tr('💀 夜間敵對生物')}</h4>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    • <strong>{tr('殭屍 & 蜘蛛')}</strong>{tr('：天黑後逼近玩家，用劍擊退！')}<br />
                    • <strong>{tr('骷髏射手')}</strong>{tr('：遠距離射箭攻擊，善用掩體閃避。')}<br />
                    • <strong>{tr('苦力怕')}</strong>{tr('：接近後會嘶嘶作響自爆，記得拉開距離！')}<br />
                    • <strong>{tr('終界使者')}</strong>{tr('：小心對視！擊敗可取得珍貴資源。')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t-4 border-black bg-[#1b1b1b] px-5 py-3 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] text-stone-400">
            {tr('隨時可從上方「📖 新手教學」或 [ESC] 選單開啟')}
          </span>
          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="min-h-[40px] border-2 border-black bg-[#3c8527] hover:bg-[#499e30] px-5 py-1.5 font-bold text-white shadow-[inset_2px_2px_0_#6bc349] cursor-pointer"
          >
            {tr('回到遊戲繼續冒險')}
          </button>
        </div>
      </div>
    </div>
  );
};
