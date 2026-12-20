import React from 'react';
import { InventoryItem, PlayerStats, WeatherType, BiomeType } from '../types';
import {
  CloudRain,
  Zap,
  Sun,
  Shield,
  Compass,
  Backpack,
  GraduationCap,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { ItemIcon } from './ItemIcon';
import { EDIBLE_FOOD_IDS } from '../game/crafting';
import { useTr } from '../i18nContext';
import { fitScaleToViewport, useFullscreen } from '../utils/fullscreen';

interface HUDProps {
  currentBiome?: BiomeType;
  worldName?: string;
  stats: PlayerStats;
  inventory: (InventoryItem | null)[];
  activeHotbarIndex: number;
  onSelectHotbar: (index: number) => void;
  timeInfo: { hours: number; minutes: number; text: string; icon: string };
  weatherType: WeatherType;
  isLightning: boolean;
  playerPos: { x: number; y: number; z: number };
  isFlying: boolean;
  hurtTimer: number;
  isPointerLocked: boolean;
  spawnProtectionTimer?: number;
  isMobileMode: boolean;
  onToggleMobileMode: () => void;
  onOpenInventory: () => void;
  onOpenHelp: () => void;
  onOpenDrive: () => void;
  onCycleWeather: () => void;
  onOpenMainMenu: () => void;
  onToggleGameMode: () => void;
  onEatActiveFood?: () => void;
  onOpenSettings?: () => void;
  onOpenPause?: () => void;
  onOpenMarket?: () => void;
  onOpenTutorial?: () => void;
  onOpenAchievements?: () => void;
  achievementsProgress?: { unlocked: number; total: number };
  onOpenEducation?: () => void;
  educationMode?: boolean;
  onOpenGoogleAccount?: () => void;
  onOpenMailbox?: () => void;
  mailboxUnreadCount?: number;
  viewMode?: 'first_person' | 'third_person_back' | 'third_person_front';
  onTogglePerspective?: () => void;
  currentDimension?: 'default' | 'heaven' | 'sun' | 'moon' | 'cosmos';
  dimension?: 'default' | 'heaven' | 'sun' | 'moon' | 'cosmos';
  onOpenDimensions?: () => void;
  miningProgress?: number;
  miningBlockName?: string;
  miningNotice?: string;
  bossInfo?: {
    id: string;
    title: string;
    health: number;
    maxHealth: number;
    phase?: number;
    bossType?: string;
    remainingBossCount?: number;
    avatarUrl?: string;
  } | null;
  portalLockedNotice?: string | null;
  showFps?: boolean;
  fps?: number;
  onOpenChat?: () => void;
  onOpenEmotes?: () => void;
  isChatOpen?: boolean;
  isEmotesOpen?: boolean;
  activeEmoteLabel?: string | null;
  hasSeraphimHalo?: boolean;
}

export const HUD: React.FC<HUDProps> = ({
  currentBiome,
  worldName,
  stats,
  inventory,
  activeHotbarIndex,
  onSelectHotbar,
  timeInfo,
  weatherType,
  isLightning,
  playerPos,
  isFlying,
  hurtTimer,
  isPointerLocked,
  spawnProtectionTimer = 0,
  isMobileMode,
  onOpenInventory,
  onOpenMainMenu,
  onEatActiveFood,
  onOpenPause,
  educationMode = false,
  miningProgress = 0,
  miningBlockName = '',
  miningNotice = '',
  bossInfo = null,
  portalLockedNotice = null,
  showFps = false,
  fps = 60,
  onOpenChat,
  onOpenEmotes,
  isChatOpen = false,
  isEmotesOpen = false,
  activeEmoteLabel = null,
  hasSeraphimHalo = false,
  onOpenDimensions
}) => {
  const { tr } = useTr();
  const {
    isFullscreen,
    isStandalone,
    uiScale,
    viewport,
    toggle: toggleFullscreen,
    errorNoticeKey: fullscreenErrorKey,
    clearErrorNotice: clearFullscreenError
  } = useFullscreen();

  const hudTopScale =
    viewport.width >= 960
      ? fitScaleToViewport(Math.min(uiScale, 1.35), viewport.width, viewport.height, 1080, 120, 24, 0)
      : Math.min(1.12, Math.max(0.85, uiScale));

  const hudBottomScale = fitScaleToViewport(
    Math.min(uiScale, 1.42),
    viewport.width,
    viewport.height,
    560,
    150,
    24,
    24
  );

  // Safe action click helper: exits pointer lock and stops bubbling so buttons ALWAYS respond on first click
  const safeAction = (e: React.MouseEvent | React.TouchEvent, handler?: () => void) => {
    e.stopPropagation();
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    handler?.();
  };

  // Hotbar items are the first 9 slots
  const hotbarItems = inventory.slice(0, 9);
  const activeItem = hotbarItems[activeHotbarIndex];
  const gameMode = stats.gameMode;

  const biomeTooltipLabel =
    currentBiome === 'desert'
      ? tr('沙漠 (Desert)')
      : currentBiome === 'snow'
      ? tr('雪地 (Snow / Tundra)')
      : currentBiome === 'swamp'
      ? tr('沼澤 (Swamp)')
      : currentBiome === 'mountains'
      ? tr('山地 (Mountains)')
      : currentBiome === 'forest'
      ? tr('森林 (Forest)')
      : currentBiome === 'heaven'
      ? tr('天堂神域 (Heaven)')
      : currentBiome === 'sun'
      ? tr('太陽神域 (Sun)')
      : currentBiome === 'moon'
      ? tr('月球荒境 (Moon)')
      : currentBiome === 'cosmos'
      ? tr('宇宙星域 (Cosmos)')
      : tr('平原 (Plains)');

  const biomeShortLabel =
    currentBiome === 'desert'
      ? tr('沙漠')
      : currentBiome === 'snow'
      ? tr('雪地')
      : currentBiome === 'swamp'
      ? tr('沼澤')
      : currentBiome === 'mountains'
      ? tr('山地')
      : currentBiome === 'forest'
      ? tr('森林')
      : currentBiome === 'heaven'
      ? tr('天堂')
      : currentBiome === 'sun'
      ? tr('太陽')
      : currentBiome === 'moon'
      ? tr('月球')
      : currentBiome === 'cosmos'
      ? tr('宇宙')
      : tr('平原');

  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden font-mono z-40">
      {/* 1. Red Hurt Screen Flash Overlay */}
      {hurtTimer > 0 && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.45)',
            boxShadow: 'inset 0 0 100px rgba(185, 28, 28, 0.9)'
          }}
        />
      )}

      {/* 2. Lightning Flash Full-screen */}
      {isLightning && (
        <div className="pointer-events-none absolute inset-0 z-10 bg-white/25 transition-opacity duration-75" />
      )}

      {/* 3. Center Crosshair & Mining Progress */}
      {(isPointerLocked || isMobileMode) && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="relative h-6 w-6 flex items-center justify-center">
            <div className="absolute top-2.5 left-0 h-1 w-6 bg-white/90 shadow-[0_0_2px_black]" />
            <div className="absolute top-0 left-2.5 h-6 w-1 bg-white/90 shadow-[0_0_2px_black]" />
            <div className="absolute top-2.5 left-2.5 h-1 w-1 bg-black/90" />

            {/* Circular SVG Mining Progress Ring */}
            {miningProgress > 0 && (
              <svg className="absolute -inset-3 h-12 w-12 -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="17"
                  fill="none"
                  stroke="rgba(0,0,0,0.5)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="17"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                  strokeDasharray={106.8}
                  strokeDashoffset={106.8 * (1 - miningProgress)}
                  strokeLinecap="round"
                  className="transition-all duration-75"
                />
              </svg>
            )}
          </div>

          {/* Mining Progress label badge */}
          {miningProgress > 0 && (
            <div className="mt-4 flex items-center gap-1.5 rounded-full border border-amber-400/80 bg-black/90 px-3 py-1 text-xs font-bold text-amber-300 shadow-xl backdrop-blur-md animate-pulse">
              <span>{tr('⛏️ 正在挖掘 {name}', { name: miningBlockName ? tr(miningBlockName) : tr('方塊') })}</span>
              <span className="text-white font-mono">{Math.round(miningProgress * 100)}%</span>
            </div>
          )}

          {/* Mining notice warning */}
          {miningNotice && (
            <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-rose-500/80 bg-rose-950/95 px-3 py-1 text-xs font-black text-rose-200 shadow-2xl backdrop-blur-md animate-bounce">
              <span>{tr(miningNotice)}</span>
            </div>
          )}
        </div>
      )}

      {/* Spawn Protection Active Banner */}
      {spawnProtectionTimer > 0 && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/90 border border-amber-400 text-amber-200 text-xs font-bold shadow-xl animate-pulse pointer-events-none">
          <Shield className="h-3.5 w-3.5 text-amber-400" />
          <span>{tr('🛡️ 重生無敵保護 ({sec}s)', { sec: spawnProtectionTimer.toFixed(1) })}</span>
        </div>
      )}

      {/* 3.5 Boss Health Bar */}
      {bossInfo && bossInfo.health > 0 && (
        <div className="pointer-events-none absolute top-12 sm:top-14 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center w-[92%] max-w-lg transition-all">
          <div className="flex items-center gap-2 mb-1 drop-shadow-[0_2px_4px_black]">
            <div
              className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 overflow-hidden shrink-0 ${
                (bossInfo.phase || 1) === 2
                  ? 'border-rose-400 bg-rose-950/90 shadow-[0_0_12px_rgba(244,63,94,0.85)]'
                  : 'border-amber-400 bg-amber-950/90 shadow-[0_0_10px_rgba(251,191,36,0.8)]'
              }`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 32 32" className="h-5 w-5">
                <circle cx="16" cy="9" r="5" fill="none" stroke="#fde047" strokeWidth="1.6" />
                <path d="M5 10 L13 15 L7 18 Z" fill="#fef08a" opacity="0.95" />
                <path d="M27 10 L19 15 L25 18 Z" fill="#fef08a" opacity="0.95" />
                <path d="M4 17 L13 18 L8 24 Z" fill="#fb923c" opacity="0.9" />
                <path d="M28 17 L19 18 L24 24 Z" fill="#fb923c" opacity="0.9" />
                <polygon points="16,11 19,17 16,25 13,17" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.2" />
                <circle cx="16" cy="17" r="1.8" fill="#ef4444" />
              </svg>
            </div>
            <span className="text-xs sm:text-sm font-black tracking-wider text-amber-300 drop-shadow-[0_1px_3px_black]">
              {tr(bossInfo.title)}
            </span>
            <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-200/90 bg-amber-950/80 border border-amber-500/50 px-1.5 py-0.5 rounded">
              {Math.max(0, Math.ceil(bossInfo.health))} / {bossInfo.maxHealth} HP
            </span>
            {typeof bossInfo.remainingBossCount === 'number' && bossInfo.remainingBossCount > 1 && (
              <span className="text-[10px] font-bold text-fuchsia-200 bg-fuchsia-950/90 border border-fuchsia-400/60 px-1.5 py-0.5 rounded">
                {tr('共 {n} 位神明', { n: bossInfo.remainingBossCount })}
              </span>
            )}
          </div>

          <div className="relative w-full h-4 sm:h-5 rounded-sm border-2 border-[#1a1a1a] bg-stone-950/90 shadow-[0_0_12px_rgba(0,0,0,0.8)] overflow-hidden p-0.5">
            <div className="relative h-full w-full bg-stone-900 rounded-xs overflow-hidden">
              <div
                className={`h-full transition-all duration-150 rounded-xs ${
                  bossInfo.bossType === 'cosmic_god'
                    ? 'bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-amber-300 shadow-[0_0_14px_rgba(192,132,252,0.9)]'
                    : bossInfo.bossType === 'sun_god'
                      ? 'bg-gradient-to-r from-red-600 via-orange-500 to-yellow-300 shadow-[0_0_14px_rgba(249,115,22,0.9)]'
                      : bossInfo.bossType === 'moon_god'
                        ? 'bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-100 shadow-[0_0_14px_rgba(125,211,252,0.9)]'
                        : (bossInfo.phase || 1) === 2
                          ? 'bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 shadow-[0_0_12px_rgba(244,63,94,0.8)]'
                          : 'bg-gradient-to-r from-purple-600 via-violet-500 to-amber-400 shadow-[0_0_12px_rgba(168,85,247,0.8)]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, (bossInfo.health / bossInfo.maxHealth) * 100))}%` }}
              />

              <div className="absolute inset-0 flex justify-between pointer-events-none">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="h-full w-0.5 bg-black/60 shadow-[0_0_1px_black]" />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Portal Locked Alert Toast */}
      {portalLockedNotice && (
        <div className="pointer-events-none absolute top-24 sm:top-28 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-xl border-2 border-rose-500 bg-rose-950/95 px-4 py-2 text-xs sm:text-sm font-black text-rose-200 shadow-2xl backdrop-blur-md animate-bounce">
          <span>{tr(portalLockedNotice)}</span>
        </div>
      )}

      {/* 4. Top Header Status Bar */}
      <div className="pointer-events-none absolute top-2 right-2 left-2 z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 pt-safe sm:top-3 sm:right-3 sm:left-3 sm:gap-2">
        {/* Left: Education Edition Tag, World Name & Coordinates */}
        <div
          className="pointer-events-auto justify-self-start min-w-0 max-w-full flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/75 px-2 py-1 sm:gap-2 sm:px-3.5 sm:py-1.5 overflow-hidden"
          style={
            hudTopScale !== 1
              ? { transform: `scale(${hudTopScale})`, transformOrigin: 'top left' }
              : undefined
          }
        >
          {educationMode && (
            <>
              <span className="inline-flex items-center gap-1 rounded bg-sky-700/90 border border-sky-400/70 px-1.5 py-0.5 text-[10px] font-black text-sky-100 sm:text-[11px] shrink-0">
                <GraduationCap className="h-3 w-3 text-sky-200" />
                <span>{tr('教育版')}</span>
              </span>
              <div className="h-3 w-px bg-white/20 shrink-0" />
            </>
          )}
          {worldName && (
            <span className="text-[11px] font-bold text-amber-300 sm:text-xs max-w-[85px] sm:max-w-[170px] truncate">
              {tr(worldName)}
            </span>
          )}
          {worldName && <div className="h-3 w-px bg-white/20 shrink-0" />}
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 sm:text-xs shrink-0">
            <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden md:inline">POS:</span>
          </div>
          <span className="text-[11px] text-gray-200 sm:text-xs tabular-nums shrink-0">
            {Math.floor(playerPos.x)},{Math.floor(playerPos.y)},{Math.floor(playerPos.z)}
          </span>
          {currentBiome && (
            <>
              <div className="hidden sm:block h-3 w-px bg-white/20 shrink-0" />
              <button
                id="hud-btn-dimensions"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDimensions?.();
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-bold shrink-0 cursor-pointer transition-transform hover:scale-105 ${
                  currentBiome === 'desert'
                    ? 'bg-amber-600/70 text-amber-100 border-amber-400/40'
                    : currentBiome === 'snow'
                    ? 'bg-sky-600/70 text-sky-100 border-sky-300/40'
                    : currentBiome === 'swamp'
                    ? 'bg-teal-800/80 text-teal-100 border-teal-400/30'
                    : currentBiome === 'mountains'
                    ? 'bg-slate-600/70 text-slate-100 border-slate-400/40'
                    : currentBiome === 'forest'
                    ? 'bg-emerald-700/70 text-emerald-100 border-emerald-400/40'
                    : currentBiome === 'heaven'
                    ? 'bg-indigo-600/80 text-amber-200 border-yellow-300/40'
                    : currentBiome === 'sun'
                    ? 'bg-orange-600/90 text-amber-100 border-yellow-300/70'
                    : currentBiome === 'moon'
                    ? 'bg-slate-700/90 text-cyan-200 border-cyan-300/60'
                    : currentBiome === 'cosmos'
                    ? 'bg-fuchsia-800/90 text-fuchsia-100 border-amber-300/70'
                    : 'bg-green-600/70 text-green-100 border-green-400/40'
                }`}
                title={tr('點擊傳送維度（當前：{biome}）', { biome: biomeTooltipLabel })}
              >
                <span>
                  {currentBiome === 'desert'
                    ? '🏜️'
                    : currentBiome === 'snow'
                    ? '❄️'
                    : currentBiome === 'swamp'
                    ? '🌿'
                    : currentBiome === 'mountains'
                    ? '🏔️'
                    : currentBiome === 'forest'
                    ? '🌲'
                    : currentBiome === 'heaven'
                    ? '☁️'
                    : currentBiome === 'sun'
                    ? '☀️'
                    : currentBiome === 'moon'
                    ? '🌙'
                    : currentBiome === 'cosmos'
                    ? '🌌'
                    : '🌾'}
                </span>
                <span>{biomeShortLabel}</span>
                {onOpenDimensions && <span className="opacity-80 text-[8px]">⇄</span>}
              </button>
            </>
          )}
          {isFlying && gameMode === 'creative' && (
            <span className="rounded bg-amber-500/80 px-1 py-0.2 text-[9px] font-bold text-black uppercase shrink-0">
              {tr('飛行')}
            </span>
          )}
        </div>

        {/* Center: Top-Center Bedrock Cluster [Chat] [Pause] [Actions] */}
        <div
          className="pointer-events-auto justify-self-center flex items-center gap-1 sm:gap-1.5 shrink-0"
          style={
            hudTopScale !== 1
              ? { transform: `scale(${hudTopScale})`, transformOrigin: 'top center' }
              : undefined
          }
        >
          {/* Left of Pause: Chat Room Button */}
          <button
            id="hud-btn-chat"
            type="button"
            onClick={(e) => safeAction(e, onOpenChat)}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            title={tr('開啟遊戲內聊天室 [T]')}
            className={`flex min-h-[42px] items-center justify-center gap-1 rounded-lg border-2 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-black shadow-lg transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
              isChatOpen
                ? 'border-cyan-300 bg-cyan-800/95 text-white'
                : 'border-[#a8adb3]/85 bg-[#2d2f33]/95 text-white hover:bg-[#42454a] hover:border-white'
            }`}
          >
            <span>💬</span>
            <span>{tr('聊天室')}</span>
          </button>

          {/* Center: Classic Top-Center Pause Button */}
          <button
            id="hud-btn-pause"
            type="button"
            onClick={(e) => safeAction(e, onOpenPause ? onOpenPause : onOpenMainMenu)}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            title={tr('開啟遊戲暫停選單 [ESC]')}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border-2 border-[#a8adb3]/85 bg-[#2d2f33]/95 px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-black text-white shadow-lg transition-all hover:bg-[#42454a] hover:border-white active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{tr('⏸️ 暫停')}</span>
          </button>

          {/* Right of Pause: Real Character Actions / Emotes Button */}
          <button
            id="hud-btn-emote"
            type="button"
            onClick={(e) => safeAction(e, onOpenEmotes)}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            title={tr('角色動作與表情 [B]')}
            className={`flex min-h-[42px] items-center justify-center gap-1 rounded-lg border-2 px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-black shadow-lg transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
              isEmotesOpen || activeEmoteLabel
                ? 'border-amber-300 bg-amber-800/95 text-white'
                : 'border-[#a8adb3]/85 bg-[#2d2f33]/95 text-white hover:bg-[#42454a] hover:border-white'
            }`}
          >
            <span>🕺</span>
            <span>{activeEmoteLabel ? tr(activeEmoteLabel) : tr('動作')}</span>
          </button>
        </div>

        {/* Right: Day/Night Time & Weather Display + Optional Top-Right FPS Counter */}
        <div
          className="pointer-events-auto justify-self-end flex flex-col-reverse items-end gap-1 sm:flex-row sm:items-center sm:gap-2 shrink-0"
          style={
            hudTopScale !== 1
              ? { transform: `scale(${hudTopScale})`, transformOrigin: 'top right' }
              : undefined
          }
        >
          <div className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/75 px-2.5 py-1.5 sm:gap-2 sm:px-3 shrink-0">
            <div className="flex items-center gap-1 text-[11px] font-medium text-amber-300 sm:text-xs">
              <span className="text-xs sm:text-sm">{timeInfo.icon}</span>
              <span>{timeInfo.text}</span>
            </div>

            <div className="hidden xs:block h-3 w-px bg-white/20" />

            <div className="hidden xs:flex items-center gap-1 text-[11px] text-blue-300 sm:text-xs">
              {weatherType === 'clear' && (
                <>
                  <Sun className="h-3 w-3 text-amber-400 sm:h-3.5 sm:w-3.5" />
                  <span>{tr('晴天')}</span>
                </>
              )}
              {weatherType === 'rain' && (
                <>
                  <CloudRain className="h-3 w-3 text-blue-400 sm:h-3.5 sm:w-3.5" />
                  <span>{tr('雨天')}</span>
                </>
              )}
              {weatherType === 'thunder' && (
                <>
                  <Zap className="h-3 w-3 text-amber-300 sm:h-3.5 sm:w-3.5" />
                  <span className="font-bold text-amber-300">{tr('雷暴')}</span>
                </>
              )}
            </div>
          </div>

          {showFps && (
            <div
              id="hud-fps-counter"
              title={tr('即時幀率 (FPS)')}
              className="flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/85 px-2.5 py-1.5 font-mono text-[11px] sm:text-xs font-black tabular-nums shadow-md shrink-0"
            >
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  fps >= 50 ? 'bg-emerald-400' : fps >= 30 ? 'bg-amber-400' : 'bg-rose-500'
                }`}
              />
              <span
                className={
                  fps >= 50 ? 'text-emerald-300' : fps >= 30 ? 'text-amber-300' : 'text-rose-400'
                }
              >
                {fps} FPS
              </span>
            </div>
          )}

          {!isStandalone && (
            <button
              id="hud-btn-fullscreen"
              type="button"
              onClick={(e) => safeAction(e, () => void toggleFullscreen())}
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              title={tr('全螢幕軟體模式（隱藏上方分頁與下方工作列）[F11]')}
              className={`flex min-h-[38px] items-center justify-center gap-1 rounded-lg border-2 px-2.5 py-1.5 text-xs font-black shadow-lg transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
                isFullscreen
                  ? 'border-emerald-400/90 bg-emerald-900/90 text-emerald-100 hover:bg-emerald-800'
                  : 'border-[#a8adb3]/85 bg-[#2d2f33]/95 text-white hover:bg-[#42454a] hover:border-white'
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-emerald-200 shrink-0" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-amber-200 shrink-0" />
              )}
              <span className="hidden lg:inline">
                {isFullscreen ? tr('退出全螢幕') : tr('全螢幕')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Top-Right Infinite Positive Potion Effects (Seraphim Halo Blessing — vanishes immediately on unequip) */}
      {hasSeraphimHalo && (
        <div
          id="hud-seraphim-effects"
          className="pointer-events-none absolute top-14 sm:top-16 right-2 sm:right-3 z-20 flex flex-col items-end gap-1.5"
        >
          {[
            {
              key: 'regen',
              icon: '❤️',
              label: tr('生命回復'),
              border: 'border-emerald-400/75 bg-emerald-950/85 text-emerald-100',
              infBadge: 'bg-emerald-500/30 text-emerald-200 border-emerald-300/60'
            },
            {
              key: 'resist',
              icon: '🛡️',
              label: tr('神聖抗性'),
              border: 'border-amber-400/75 bg-amber-950/85 text-amber-100',
              infBadge: 'bg-amber-500/30 text-amber-200 border-amber-300/60'
            },
            {
              key: 'swift',
              icon: '⚡',
              label: tr('天界迅捷'),
              border: 'border-sky-400/75 bg-sky-950/85 text-sky-100',
              infBadge: 'bg-sky-500/30 text-sky-200 border-sky-300/60'
            },
            {
              key: 'feather',
              icon: '🪶',
              label: tr('天使輕盈'),
              border: 'border-yellow-300/75 bg-yellow-950/85 text-yellow-100',
              infBadge: 'bg-yellow-500/30 text-yellow-200 border-yellow-300/60'
            }
          ].map((eff) => (
            <div
              key={eff.key}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1 text-[11px] sm:text-xs font-bold shadow-[0_2px_10px_rgba(0,0,0,0.45)] backdrop-blur-sm ${eff.border}`}
            >
              <span className="text-sm leading-none">{eff.icon}</span>
              <span className="whitespace-nowrap">{eff.label}</span>
              <span
                className={`rounded border px-1.5 py-0.2 font-mono text-[11px] font-black leading-tight ${eff.infBadge}`}
              >
                ∞
              </span>
            </div>
          ))}
        </div>
      )}

      {fullscreenErrorKey && (
        <div className="pointer-events-auto absolute top-20 left-1/2 -translate-x-1/2 z-40 flex max-w-md items-center gap-2 rounded-lg border-2 border-amber-400 bg-black/90 px-3 py-2 text-xs font-bold text-amber-100 shadow-2xl">
          <span>{tr(fullscreenErrorKey)}</span>
          <button
            type="button"
            onClick={(e) => safeAction(e, clearFullscreenError)}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 text-white hover:bg-white/20 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* 5. Bottom Center: Health, Hunger, Active Item Name, Hotbar & Backpack Button */}
      <div
        className={`pointer-events-auto absolute left-1/2 z-20 -translate-x-1/2 pb-safe transition-all ${
          isMobileMode ? 'bottom-2 sm:bottom-3' : 'bottom-4'
        }`}
      >
        <div
          className="flex flex-col items-center gap-1"
          style={
            hudBottomScale !== 1
              ? { transform: `scale(${hudBottomScale})`, transformOrigin: 'bottom center' }
              : undefined
          }
        >
        {/* Armor Bar + Hearts & Food Bars OR Creative Mode Pill */}
        {stats.gameMode === 'survival' ? (
          <div className="flex w-full flex-col gap-0.5 px-1">
            {(stats.armor ?? 0) > 0 && (
              <div className="flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-0.5 drop-shadow-[0_1px_2px_black]"
                  title={tr('盔甲防禦值 {armor} / {max}', {
                    armor: stats.armor ?? 0,
                    max: stats.maxArmor ?? 20
                  })}
                >
                  {Array.from({ length: 10 }).map((_, i) => {
                    const armorPoints = stats.armor ?? 0;
                    const threshold = (i + 1) * 2;
                    const isFull = armorPoints >= threshold;
                    const isHalf = armorPoints === threshold - 1;
                    return (
                      <svg
                        key={i}
                        viewBox="0 0 9 9"
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                        shapeRendering="crispEdges"
                      >
                        <path fill="#1c1917" d="M1 1h3v1h1V1h3v3H7v4H2V4H1V1z" />
                        {isFull && <path fill="#cbd5e1" d="M2 2h1v1h3V2h1v2H6v3H3V4H2V2z" />}
                        {isHalf && (
                          <>
                            <path fill="#cbd5e1" d="M2 2h1v1h1.5v4H3V4H2V2z" />
                            <path fill="#475569" d="M4.5 3H6V2h1v2H6v3H4.5V3z" />
                          </>
                        )}
                        {!isFull && !isHalf && (
                          <path fill="#334155" d="M2 2h1v1h3V2h1v2H6v3H3V4H2V2z" />
                        )}
                      </svg>
                    );
                  })}
                </div>
                <span className="font-mono text-[10px] font-bold text-cyan-200 drop-shadow-[0_1px_2px_black]">
                  {tr('🛡️ 盔甲值 {armor}/{max}', {
                    armor: stats.armor ?? 0,
                    max: stats.maxArmor ?? 20
                  })}
                </span>
              </div>
            )}

            <div className="flex w-full items-center justify-between">
              {/* Health Hearts */}
              <div className="flex gap-0.5 drop-shadow-[0_1px_2px_black]">
                {Array.from({ length: 10 }).map((_, i) => {
                  const heartValue = (i + 1) * 2;
                  const isFull = stats.health >= heartValue;
                  const isHalf = stats.health >= heartValue - 1 && !isFull;
                  return (
                    <span
                      key={i}
                      className={`text-xs sm:text-sm ${
                        isFull ? 'text-red-500' : isHalf ? 'text-red-400' : 'text-gray-600'
                      }`}
                    >
                      {isFull ? '❤️' : isHalf ? '💔' : '🖤'}
                    </span>
                  );
                })}
              </div>

              {/* Hunger Bar */}
              <div className="flex gap-0.5 drop-shadow-[0_1px_2px_black]">
                {Array.from({ length: 10 }).map((_, i) => {
                  const hungerValue = (i + 1) * 2;
                  const isFull = stats.hunger >= hungerValue;
                  const isHalf = stats.hunger >= hungerValue - 1 && !isFull;
                  return (
                    <span
                      key={i}
                      className={`text-xs sm:text-sm ${
                        isFull || isHalf ? 'opacity-100' : 'opacity-30 grayscale'
                      }`}
                    >
                      🍖
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full border border-amber-500/50 bg-black/85 px-3.5 py-0.5 text-xs text-amber-300 shadow-md">
            <span className="font-bold">{tr('🎨 創造模式')}</span>
            <span className="text-[10px] text-stone-300">{tr('• 無限方塊 • 自由飛行 • 怪物看不見你')}</span>
          </div>
        )}

        {/* Top of Hotbar: Backpack button + Eat Food quick button + Active Item Label */}
        <div className="flex w-full items-end justify-between px-1 -mb-1 z-10 gap-1.5">
          <div className="flex items-end gap-1">
            <button
              id="hud-hotbar-top-backpack-btn"
              onClick={(e) => safeAction(e, onOpenInventory)}
              onMouseDown={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              title={gameMode === 'creative' ? tr('點擊開啟創造模式無限物品庫 [鍵盤 E 鍵]') : tr('點擊開啟隨身背包 [鍵盤 E 鍵]')}
              className="flex items-center gap-1.5 rounded-t-lg border-2 border-b-0 border-amber-400 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 px-3 py-1 text-xs font-black text-white shadow-xl active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Backpack className="h-4 w-4 text-amber-200" />
              <span>{gameMode === 'creative' ? tr('🎨 物品庫 [E]') : tr('🎒 背包 [E]')}</span>
            </button>
            {activeItem && EDIBLE_FOOD_IDS.has(activeItem.id) && onEatActiveFood && (
              <button
                id="hud-eat-food-btn"
                onClick={(e) => safeAction(e, onEatActiveFood)}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                title={tr('進食補充飽食度 [滑鼠右鍵]')}
                className="flex items-center gap-1 rounded-t-lg border-2 border-b-0 border-emerald-400 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-500 hover:to-green-600 px-2.5 py-1 text-xs font-black text-white shadow-xl active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{activeItem.iconSymbol || '🍎'}</span>
                <span>{tr('進食')}</span>
              </button>
            )}
          </div>

          {activeItem ? (
            <div className="rounded-t-lg bg-black/90 border border-b-0 border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 shadow-md sm:text-xs">
              {tr(activeItem.name)} {gameMode === 'creative' ? '∞' : (activeItem.count > 1 ? `x${activeItem.count}` : '')}
            </div>
          ) : (
            <div />
          )}
        </div>

        {/* Hotbar */}
        <div
          id="hud-hotbar"
          className="flex items-center gap-0.5 rounded-xl rounded-tl-none border-2 border-[#3b3b3b] bg-[#1e1e1e]/95 p-1 shadow-2xl sm:gap-1 sm:p-1.5"
        >
          {hotbarItems.map((item, idx) => {
            const isSelected = idx === activeHotbarIndex;
            return (
              <div
                key={idx}
                onClick={(e) => safeAction(e, () => onSelectHotbar(idx))}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-all active:scale-95 xs:h-10 xs:w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 ${
                  isSelected
                    ? 'scale-105 border-2 border-white bg-white/25 shadow-[0_0_10px_rgba(255,255,255,0.7)]'
                    : 'border border-gray-700 bg-black/40 hover:bg-white/10'
                }`}
              >
                <span className="absolute top-0.5 left-1 text-[8px] font-bold text-gray-400 hidden sm:inline">
                  {idx + 1}
                </span>

                {item ? (
                  <div className="flex flex-col items-center justify-center">
                    <ItemIcon item={item} size="md" />
                    {gameMode === 'creative' ? (
                      <span className="absolute right-0.5 bottom-0 text-[9px] font-extrabold text-amber-300 drop-shadow-[0_1px_2px_black] sm:right-1 sm:text-[11px]">
                        ∞
                      </span>
                    ) : (
                      item.count > 1 && (
                        <span className="absolute right-0.5 bottom-0 text-[8px] font-extrabold text-white drop-shadow-[0_1px_2px_black] sm:right-1 sm:text-[10px]">
                          {item.count}
                        </span>
                      )
                    )}
                  </div>
                ) : (
                  <div className="h-1.5 w-1.5 rounded-full bg-gray-800" />
                )}
              </div>
            );
          })}

          <div
            id="hud-hotbar-slot-backpack"
            onClick={(e) => safeAction(e, onOpenInventory)}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            title={gameMode === 'creative' ? tr('開啟創造模式物品庫 [E 鍵]') : tr('開啟隨身背包與合成配方 [E 鍵]')}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-2 border-amber-400 bg-gradient-to-b from-amber-900/90 to-amber-950/90 hover:from-amber-800 hover:to-amber-900 text-amber-200 shadow-md transition-all active:scale-95 xs:h-10 xs:w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 ml-0.5"
          >
            <div className="flex flex-col items-center justify-center">
              <span className="text-base select-none sm:text-xl">{gameMode === 'creative' ? '🎨' : '🎒'}</span>
              <span className="hidden sm:inline text-[7px] md:text-[8px] font-black text-amber-300 -mt-0.5">
                {gameMode === 'creative' ? tr('物品庫') : tr('背包')}
              </span>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

