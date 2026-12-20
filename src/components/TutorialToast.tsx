import React, { useEffect, useRef, useState } from 'react';
import { Check, BookOpen, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { InventoryItem } from '../types';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';
import { TutorialGuideCharacter, GuideMood, GuidePointDir } from './TutorialGuideCharacter';

export const TUTORIAL_COMPLETED_KEY = 'rickie_tutorial_completed_v1';

interface TutorialStep {
  id: string;
  icon: string;
  title: string;
  desktopHint: string;
  mobileHint: string;
  targetSelector?: string;
  placement?: 'below' | 'above';
  mood?: GuideMood;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'btn_dimensions',
    icon: '🌌',
    title: '維度星門傳送按鈕',
    desktopHint: '點這裡可以隨時傳送去「主世界、天堂、太陽、月球與宇宙」，挑戰各位神明與觀看完整太陽系！',
    mobileHint: '點這裡可以隨時傳送去「主世界、天堂、太陽、月球與宇宙」，挑戰各位神明與觀看完整太陽系！',
    targetSelector: '#hud-btn-dimensions',
    placement: 'below',
    mood: 'point'
  },
  {
    id: 'btn_chat',
    icon: '💬',
    title: '聊天室按鈕',
    desktopHint: '點這裡或按 [T] 鍵開啟聊天室，可以輸入指令或和朋友即時聊天互動。',
    mobileHint: '點這裡開啟聊天室，可以輸入指令或和朋友即時聊天互動。',
    targetSelector: '#hud-btn-chat',
    placement: 'below',
    mood: 'point'
  },
  {
    id: 'btn_pause',
    icon: '⏸️',
    title: '暫停選單按鈕',
    desktopHint: '點這裡或按 [ESC] 暫停遊戲，可以調整設定、手動存檔、重新開啟教學或返回主選單。',
    mobileHint: '點這裡暫停遊戲，可以調整設定、手動存檔、重新開啟教學或返回主選單。',
    targetSelector: '#hud-btn-pause',
    placement: 'below',
    mood: 'point'
  },
  {
    id: 'btn_emote',
    icon: '💃',
    title: '表情動作按鈕',
    desktopHint: '點這裡可以讓你的角色揮手、跳舞、敬禮或做出各種生動可愛的表情動作！',
    mobileHint: '點這裡可以讓你的角色揮手、跳舞、敬禮或做出各種生動可愛的表情動作！',
    targetSelector: '#hud-btn-emote',
    placement: 'below',
    mood: 'point'
  },
  {
    id: 'btn_backpack',
    icon: '🎒',
    title: '背包 / 物品庫按鈕',
    desktopHint: '點這裡或按 [E] 鍵打開背包，可以整理物資、穿戴熾天使光環，或用 2×2 合成格做道具！',
    mobileHint: '點這裡打開隨身背包（創造模式為無限物品庫），穿戴裝備或進行合成！',
    targetSelector: '#hud-hotbar-top-backpack-btn',
    placement: 'above',
    mood: 'point'
  },
  {
    id: 'btn_hotbar',
    icon: '🧰',
    title: '快捷工具欄',
    desktopHint: '這裡放著常用的工具、方塊與食物；按數字鍵 [1~9]、滾輪或直接點擊就能切換手持物品。',
    mobileHint: '這裡放著常用的工具、方塊與食物；直接點擊格子就能快速切換手中物品！',
    targetSelector: '#hud-hotbar',
    placement: 'above',
    mood: 'point'
  },
  {
    id: 'move',
    icon: '🧭',
    title: '環顧四周並移動',
    desktopHint: '使用 [W][A][S][D] 鍵走動，並移動滑鼠觀察四周環境。',
    mobileHint: '拖動左下角虛擬搖桿走動，並滑動右側螢幕旋轉視角。',
    mood: 'wave'
  },
  {
    id: 'wood',
    icon: '🪵',
    title: '砍樹取得原木',
    desktopHint: '尋找附近的樹木，對準樹幹長按【滑鼠左鍵】採集原木！',
    mobileHint: '靠近樹木並對準樹幹，長按右側【挖掘】鈕採集原木！',
    mood: 'explain'
  },
  {
    id: 'craft_planks',
    icon: '🪓',
    title: '用 2×2 合成木板與工作台',
    desktopHint: '按 [E] 開啟背包，用 2×2 合成格將原木合成「橡木木板」與「工作台」！',
    mobileHint: '點擊【背包】，用 2×2 合成格將原木合成「橡木木板」與「工作台」！',
    targetSelector: '#hud-hotbar-top-backpack-btn',
    placement: 'above',
    mood: 'point'
  },
  {
    id: 'craft_tool',
    icon: '⛏️',
    title: '放置工作台製作木鎬',
    desktopHint: '把「工作台」放置到地面並右鍵開啟 3×3 合成，製作「木鎬」開採岩石！',
    mobileHint: '放置「工作台」並點擊開啟 3×3 合成，製作「木鎬」開採石頭與礦石！',
    mood: 'explain'
  },
  {
    id: 'build',
    icon: '🏠',
    title: '放置方塊建造庇護所',
    desktopHint: '切換快捷欄方塊並長按【滑鼠右鍵】搭起庇護所，準備迎接黑夜！',
    mobileHint: '選取下方快捷欄方塊，點擊【放置】鈕蓋出第一座庇護所！',
    targetSelector: '#hud-hotbar',
    placement: 'above',
    mood: 'happy'
  }
];

interface TargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface TutorialToastProps {
  isActive: boolean;
  isMobileMode: boolean;
  gameMode: 'survival' | 'creative';
  playerPos: { x: number; y: number; z: number };
  inventory: (InventoryItem | null)[];
  modifiedBlocksCount: number;
  hasOpenedCraftingOrInventory: boolean;
  onSkipTutorial: () => void;
  onOpenTutorialBook: () => void;
}

export const TutorialToast: React.FC<TutorialToastProps> = ({
  isActive,
  isMobileMode,
  gameMode,
  playerPos,
  inventory,
  modifiedBlocksCount,
  hasOpenedCraftingOrInventory,
  onSkipTutorial,
  onOpenTutorialBook
}) => {
  const { tr } = useTr();
  const [stepIndex, setStepIndex] = useState(0);
  const [justCompletedAll, setJustCompletedAll] = useState(false);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720
  });

  const originPosRef = useRef<{ x: number; z: number } | null>(null);
  const initialModCountRef = useRef<number | null>(null);

  // Reset baselines when tutorial activates
  useEffect(() => {
    if (isActive && !justCompletedAll) {
      if (!originPosRef.current) {
        originPosRef.current = { x: playerPos.x, z: playerPos.z };
      }
      if (initialModCountRef.current === null) {
        initialModCountRef.current = modifiedBlocksCount;
      }
    }
    if (!isActive) {
      originPosRef.current = null;
      initialModCountRef.current = null;
      setStepIndex(0);
      setTargetRect(null);
    }
  }, [isActive, justCompletedAll, playerPos.x, playerPos.z, modifiedBlocksCount]);

  // Continuously track the highlighted button's live position on screen
  useEffect(() => {
    if (!isActive || justCompletedAll) {
      setTargetRect(null);
      return;
    }

    const step = TUTORIAL_STEPS[stepIndex];
    const measure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      if (!step?.targetSelector) {
        setTargetRect(null);
        return;
      }
      const el = document.querySelector(step.targetSelector) as HTMLElement | null;
      if (!el) {
        setTargetRect(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        setTargetRect(null);
        return;
      }
      setTargetRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      });
    };

    measure();
    const interval = window.setInterval(measure, 180);
    window.addEventListener('resize', measure);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('resize', measure);
    };
  }, [isActive, justCompletedAll, stepIndex]);

  // Automatic real-time progression detection for gameplay steps
  useEffect(() => {
    if (!isActive || justCompletedAll) return;

    const currentStep = TUTORIAL_STEPS[stepIndex];
    if (!currentStep) return;

    const advanceStep = () => {
      soundManager.playCraftSuccess();
      if (stepIndex >= TUTORIAL_STEPS.length - 1) {
        setJustCompletedAll(true);
        try {
          localStorage.setItem(TUTORIAL_COMPLETED_KEY, 'true');
        } catch {}
        setTimeout(() => {
          setJustCompletedAll(false);
          onSkipTutorial();
        }, 3200);
      } else {
        setStepIndex((prev) => prev + 1);
      }
    };

    const items = inventory.filter((item): item is InventoryItem => Boolean(item));
    const hasWood = items.some((i) => i.id === 'wood' || i.id === 'aether_wood' || i.id === 'planks');
    const hasPlanksOrTable = items.some((i) => i.id === 'planks' || i.id === 'crafting_table');
    const hasTool = items.some((i) => i.type === 'tool' || i.id === 'cobblestone' || i.id === 'stone');

    if (currentStep.id === 'move' && originPosRef.current) {
      const dx = playerPos.x - originPosRef.current.x;
      const dz = playerPos.z - originPosRef.current.z;
      if (dx * dx + dz * dz >= 9) {
        advanceStep();
      }
    } else if (currentStep.id === 'wood') {
      if (hasWood || (gameMode === 'creative' && hasOpenedCraftingOrInventory)) {
        advanceStep();
      }
    } else if (currentStep.id === 'craft_planks') {
      if (hasPlanksOrTable || hasOpenedCraftingOrInventory) {
        advanceStep();
      }
    } else if (currentStep.id === 'craft_tool') {
      if (hasTool) {
        advanceStep();
      }
    } else if (currentStep.id === 'build' && initialModCountRef.current !== null) {
      if (modifiedBlocksCount > initialModCountRef.current) {
        advanceStep();
      }
    }
  }, [
    isActive,
    justCompletedAll,
    stepIndex,
    playerPos.x,
    playerPos.z,
    inventory,
    modifiedBlocksCount,
    hasOpenedCraftingOrInventory,
    gameMode,
    onSkipTutorial
  ]);

  if (!isActive && !justCompletedAll) return null;

  const handleManualNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager.playButtonClick();
    if (stepIndex >= TUTORIAL_STEPS.length - 1) {
      setJustCompletedAll(true);
      try {
        localStorage.setItem(TUTORIAL_COMPLETED_KEY, 'true');
      } catch {}
      setTimeout(() => {
        setJustCompletedAll(false);
        onSkipTutorial();
      }, 2800);
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  const handleManualPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager.playButtonClick();
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  if (justCompletedAll) {
    return (
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="pointer-events-auto fixed top-20 right-3 sm:right-5 z-[95] w-[calc(100vw-24px)] max-w-[340px] rounded-xl border-2 border-amber-300 bg-[#1a2e1a]/95 p-3 font-mono text-white shadow-[0_10px_28px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center gap-2">
          <TutorialGuideCharacter mood="happy" size="sm" talking={false} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#ffff55]">
              <Check className="h-4 w-4 text-emerald-300" />
              <span>{tr('教學進度達成！')}</span>
            </div>
            <div className="text-xs font-bold text-emerald-100 mt-0.5 leading-snug">
              {tr('太棒了！你已熟悉所有按鈕與基礎生存操作，祝你冒險愉快！')}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const step = TUTORIAL_STEPS[stepIndex];
  const progressPercent = ((stepIndex + 1) / TUTORIAL_STEPS.length) * 100;
  const isBelow = step.placement !== 'above';

  // Compute safe dialogue card position anchored near the highlighted button (or top-right fallback)
  const cardWidth = Math.min(365, viewport.w - 20);
  let cardStyle: React.CSSProperties;
  let guidePointDir: GuidePointDir = 'none';

  if (targetRect) {
    const centerX = targetRect.left + targetRect.width / 2;
    const clampedLeft = Math.max(10, Math.min(viewport.w - cardWidth - 10, centerX - cardWidth / 2));

    if (isBelow) {
      const safeTop = Math.min(viewport.h - 210, targetRect.top + targetRect.height + 34);
      cardStyle = {
        left: `${clampedLeft}px`,
        top: `${Math.max(12, safeTop)}px`,
        width: `${cardWidth}px`
      };
    } else {
      const bottomDist = Math.max(16, viewport.h - targetRect.top + 34);
      cardStyle = {
        left: `${clampedLeft}px`,
        bottom: `${Math.min(viewport.h - 200, bottomDist)}px`,
        width: `${cardWidth}px`
      };
    }
    guidePointDir = centerX < clampedLeft + cardWidth * 0.45 ? 'left' : 'right';
  } else {
    cardStyle = {
      right: '14px',
      top: '76px',
      width: `${Math.min(355, viewport.w - 24)}px`
    };
  }

  return (
    <>
      {/* 1. Pulsing Golden Button Spotlight Ring & Bouncing Pointer Arrow (non-blocking!) */}
      {targetRect && (
        <div className="pointer-events-none fixed inset-0 z-[90]">
          {/* Tight glowing frame directly around the target button */}
          <div
            className="fixed rounded-lg animate-guide-spotlight transition-all duration-200"
            style={{
              left: `${targetRect.left - 4}px`,
              top: `${targetRect.top - 4}px`,
              width: `${targetRect.width + 8}px`,
              height: `${targetRect.height + 8}px`
            }}
          />

          {/* Animated bouncing arrow pointing directly at the button */}
          <div
            className="fixed flex items-center justify-center animate-guide-arrow-y drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
            style={{
              left: `${targetRect.left + targetRect.width / 2 - 14}px`,
              top: isBelow ? `${targetRect.top + targetRect.height + 6}px` : `${targetRect.top - 32}px`,
              width: '28px',
              height: '28px'
            }}
          >
            <svg viewBox="0 0 28 28" className="h-7 w-7">
              {isBelow ? (
                <path
                  d="M14 2 L25 15 H18 V26 H10 V15 H3 Z"
                  fill="#fde047"
                  stroke="#713f12"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M14 26 L25 13 H18 V2 H10 V13 H3 Z"
                  fill="#fde047"
                  stroke="#713f12"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          </div>
        </div>
      )}

      {/* 2. Animated Guide Character + Speech Bubble Dialogue Card */}
      <div
        id="minecraft-tutorial-toast"
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        style={cardStyle}
        className="pointer-events-auto fixed z-[95] rounded-xl border-2 border-amber-300/90 bg-[#171b26]/95 p-3 font-mono text-white shadow-[0_12px_32px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md select-none transition-all duration-200"
      >
        <div className="flex items-start gap-2.5">
          {/* Animated Voxel Guide Character */}
          <TutorialGuideCharacter
            mood={step.mood || 'explain'}
            pointDirection={guidePointDir}
            size="md"
            talking
          />

          {/* Speech content */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-1.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-amber-500/25 border border-amber-400/50 px-1.5 py-0.2 text-[9px] font-black text-amber-300">
                    {tr('導覽 {cur}/{total}', { cur: stepIndex + 1, total: TUTORIAL_STEPS.length })}
                  </span>
                  {targetRect && (
                    <span className="rounded bg-emerald-500/20 border border-emerald-400/50 px-1.5 py-0.2 text-[9px] font-bold text-emerald-200">
                      {tr('按鈕說明')}
                    </span>
                  )}
                </div>
                <h4 className="mt-1 flex items-center gap-1 text-xs sm:text-sm font-black text-[#ffff55]">
                  <span>{step.icon}</span>
                  <span className="truncate">{tr(step.title)}</span>
                </h4>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundManager.playButtonClick();
                  try {
                    localStorage.setItem(TUTORIAL_COMPLETED_KEY, 'true');
                  } catch {}
                  onSkipTutorial();
                }}
                title={tr('關閉並跳過新手教學')}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/15 bg-white/10 text-stone-300 hover:bg-rose-600 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Speech bubble body */}
            <div className="mt-1.5 rounded-lg border border-white/15 bg-black/45 px-2.5 py-2 text-[11px] sm:text-xs leading-relaxed text-stone-100">
              {tr(isMobileMode ? step.mobileHint : step.desktopHint)}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full border border-white/15 bg-black/70">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-yellow-300 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Footer Buttons */}
        <div className="mt-2.5 flex items-center justify-between gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundManager.playButtonClick();
              onOpenTutorialBook();
            }}
            className="flex items-center gap-1 rounded border border-amber-400/50 bg-amber-950/70 px-2 py-1 font-bold text-amber-200 hover:bg-amber-800/80 cursor-pointer"
          >
            <BookOpen className="h-3 w-3" />
            <span>{tr('手冊')}</span>
          </button>

          <div className="flex items-center gap-1">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handleManualPrev}
                className="flex items-center gap-0.5 rounded border border-white/20 bg-white/10 px-2 py-1 font-bold text-stone-200 hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>{tr('上一個')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundManager.playButtonClick();
                try {
                  localStorage.setItem(TUTORIAL_COMPLETED_KEY, 'true');
                } catch {}
                onSkipTutorial();
              }}
              className="px-1.5 py-1 text-stone-400 hover:text-white cursor-pointer"
            >
              {tr('跳過')}
            </button>

            <button
              type="button"
              onClick={handleManualNext}
              className="flex items-center gap-0.5 rounded border border-amber-300 bg-[#3c8527] hover:bg-[#49a130] px-2.5 py-1 font-bold text-white shadow-[inset_1px_1px_0_#6bc349] cursor-pointer"
            >
              <span>{stepIndex >= TUTORIAL_STEPS.length - 1 ? tr('完成') : tr('下一個')}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
