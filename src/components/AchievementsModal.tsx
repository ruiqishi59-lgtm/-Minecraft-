import React, { useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_RARITY_META,
  AchievementCategory,
  AchievementDefinition,
  AchievementRarity,
  AchievementStorageState,
  achievementManager
} from '../game/achievements';
import { soundManager } from '../game/audio';
import { Award, Check, ListChecks, Lock, Pin, RotateCcw, Search, Shield, Trophy, X } from 'lucide-react';
import { useTr } from '../i18nContext';
import { AchievementBadgeEmblem } from './AchievementBadgeEmblem';

export type AchievementsViewMode = 'badges' | 'list';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialView?: AchievementsViewMode;
}

type StatusFilter = 'all' | 'unlocked' | 'locked';

const RARITY_ORDER: AchievementRarity[] = ['bronze', 'silver', 'gold', 'diamond', 'mythic'];

function formatUnlockedTime(iso: string, localeCode: string, fallback: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return fallback;
    return date.toLocaleString(localeCode, {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return fallback;
  }
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  initialView = 'badges'
}) => {
  const { tr, localeCode } = useTr();
  const [state, setState] = useState<AchievementStorageState>(() => achievementManager.getState());
  const [viewMode, setViewMode] = useState<AchievementsViewMode>(initialView);
  const [selectedCategory, setSelectedCategory] = useState<'all' | AchievementCategory>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>(ACHIEVEMENTS[0].id);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setState(achievementManager.getState());
    return achievementManager.subscribe((next) => {
      setState(next);
    });
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      return;
    }
    setViewMode(initialView);
    const current = achievementManager.getState();
    const firstUnlocked = ACHIEVEMENTS.find((a) => Boolean(current.unlockedAt[a.id]));
    if (firstUnlocked) {
      setSelectedBadgeId(firstUnlocked.id);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundManager.playButtonClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, initialView, onClose]);

  const unlockedCount = useMemo(
    () => ACHIEVEMENTS.filter((a) => Boolean(state.unlockedAt[a.id])).length,
    [state]
  );
  const totalCount = ACHIEVEMENTS.length;
  const progressPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const rarityCounts = useMemo(() => {
    const counts: Record<AchievementRarity, { unlocked: number; total: number }> = {
      bronze: { unlocked: 0, total: 0 },
      silver: { unlocked: 0, total: 0 },
      gold: { unlocked: 0, total: 0 },
      diamond: { unlocked: 0, total: 0 },
      mythic: { unlocked: 0, total: 0 }
    };
    for (const ach of ACHIEVEMENTS) {
      counts[ach.rarity].total += 1;
      if (state.unlockedAt[ach.id]) {
        counts[ach.rarity].unlocked += 1;
      }
    }
    return counts;
  }, [state]);

  const filteredAchievements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ACHIEVEMENTS.filter((ach) => {
      const unlocked = Boolean(state.unlockedAt[ach.id]);
      if (selectedCategory !== 'all' && ach.category !== selectedCategory) return false;
      if (statusFilter === 'unlocked' && !unlocked) return false;
      if (statusFilter === 'locked' && unlocked) return false;
      if (q) {
        const matchTitle = ach.title.toLowerCase().includes(q) || tr(ach.title).toLowerCase().includes(q);
        const matchBadge =
          ach.badgeTitle.toLowerCase().includes(q) || tr(ach.badgeTitle).toLowerCase().includes(q);
        const matchDesc =
          ach.description.toLowerCase().includes(q) || tr(ach.description).toLowerCase().includes(q);
        const matchHint = ach.hint.toLowerCase().includes(q) || tr(ach.hint).toLowerCase().includes(q);
        if (!matchTitle && !matchBadge && !matchDesc && !matchHint) return false;
      }
      return true;
    });
  }, [selectedCategory, statusFilter, searchQuery, state, tr]);

  const inspectedBadge = useMemo(
    () => ACHIEVEMENTS.find((a) => a.id === selectedBadgeId) || ACHIEVEMENTS[0],
    [selectedBadgeId]
  );

  const pinnedBadges = useMemo(
    () =>
      state.pinnedBadgeIds
        .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
        .filter((a): a is AchievementDefinition => Boolean(a && state.unlockedAt[a.id])),
    [state]
  );

  if (!isOpen) return null;

  const handleClose = () => {
    soundManager.playButtonClick();
    onClose();
  };

  const handleResetAll = () => {
    if (!confirmReset) {
      soundManager.playButtonClick();
      setConfirmReset(true);
      return;
    }
    soundManager.playBreak();
    achievementManager.resetAll();
    setConfirmReset(false);
  };

  const clearFilters = () => {
    soundManager.playButtonClick();
    setSelectedCategory('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const inspectedUnlockedAt = state.unlockedAt[inspectedBadge.id];
  const isInspectedUnlocked = Boolean(inspectedUnlockedAt);
  const isInspectedPinned = state.pinnedBadgeIds.includes(inspectedBadge.id);
  const inspectedStatProgress = achievementManager.getStatProgress(inspectedBadge);
  const inspectedRarityMeta = ACHIEVEMENT_RARITY_META[inspectedBadge.rarity];

  return (
    <div
      id="achievements-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-2.5 sm:p-5 pt-safe pb-safe backdrop-blur-sm font-mono select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        id="achievements-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievements-modal-title"
        className="flex h-[92dvh] max-h-[820px] w-full max-w-5xl flex-col border-2 border-black bg-[#242528] text-stone-100 shadow-[inset_2px_2px_0_#53555a,inset_-2px_-2px_0_#131416,0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black bg-[#1d1e20] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-black bg-[#3a2f15] shadow-[inset_2px_2px_0_#856b2e,inset_-2px_-2px_0_#1c1609]">
              <Trophy className="h-5 w-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2
                id="achievements-modal-title"
                className="text-base sm:text-xl font-black tracking-wider text-white truncate"
                style={{ textShadow: '2px 2px 0 #141414' }}
              >
                {tr('成就與解鎖徽章殿堂')}
              </h2>
              <p className="text-xs text-stone-300 truncate">
                {tr('記錄冒險、採礦、合成與建造里程碑並收藏榮耀徽章')}
              </p>
            </div>
          </div>

          {/* Primary Screen Switcher: Badges Wall vs Progress List */}
          <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center border-2 border-black bg-[#141517] p-0.5 gap-0.5">
              <button
                id="achievements-view-badges"
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setViewMode('badges');
                }}
                className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-black whitespace-nowrap cursor-pointer transition-colors ${
                  viewMode === 'badges'
                    ? 'bg-[#c67c10] text-white shadow-[inset_1px_1px_0_#f7be4a]'
                    : 'text-stone-300 hover:bg-[#2a2c30] hover:text-white'
                }`}
              >
                <Award className="h-4 w-4 shrink-0" />
                <span>{tr('解鎖徽章畫面')}</span>
              </button>
              <button
                id="achievements-view-list"
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setViewMode('list');
                }}
                className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 text-xs font-black whitespace-nowrap cursor-pointer transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#3c8527] text-white shadow-[inset_1px_1px_0_#6bc349]'
                    : 'text-stone-300 hover:bg-[#2a2c30] hover:text-white'
                }`}
              >
                <ListChecks className="h-4 w-4 shrink-0" />
                <span>{tr('冒險建造清單')}</span>
              </button>
            </div>

            <button
              type="button"
              id="achievements-close-top"
              onClick={handleClose}
              aria-label={tr('關閉成就列表')}
              className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center border-2 border-black bg-[#4a4a4a] hover:bg-[#5f5f5f] active:bg-[#383838] text-stone-100 shadow-[inset_2px_2px_0_#7c7c7c,inset_-2px_-2px_0_#242424] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Summary Progress & Adventure Telemetry Strip */}
        <div className="border-b-2 border-black bg-[#1b1c1f] px-4 py-3 sm:px-6 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-stone-200 tabular-nums">
              <span>{tr('徽章收集進度')}</span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span className="text-[#55ff55]">
                {tr('已解鎖 {n} / {total} 枚', { n: unlockedCount, total: totalCount })}
              </span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span className="text-[#fbbf24]">{progressPercent}%</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-stone-300 tabular-nums">
              <span>{tr('已建造 {n} 格', { n: state.stats.blocksPlaced })}</span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span>{tr('已採礦 {n} 格', { n: state.stats.blocksMined })}</span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span>{tr('擊敗生物 {n} 隻', { n: state.stats.mobsDefeated })}</span>
            </div>
          </div>

          {/* Segmented Minecraft XP-style Progress Bar */}
          <div className="relative h-3.5 w-full border-2 border-black bg-[#101113] p-0.5">
            <div
              className="h-full bg-[#3c8527] shadow-[inset_0_2px_0_#6bc349,inset_0_-2px_0_#214f14] transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
            <div className="pointer-events-none absolute inset-0 flex justify-between px-[10%]">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="h-full w-px bg-black/55" />
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter & Search Toolbar */}
        <div className="border-b-2 border-black bg-[#2a2b2f] px-4 py-2.5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0" role="tablist" aria-label={tr('成就分類')}>
            {ACHIEVEMENT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    soundManager.playButtonClick();
                    setSelectedCategory(cat.id);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-black whitespace-nowrap shrink-0 border-2 border-black transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-2px_0_#1e4d12]'
                      : 'bg-[#383a3f] text-stone-200 hover:bg-[#494b52] shadow-[inset_1px_1px_0_#595b62,inset_-1px_-2px_0_#222426]'
                  }`}
                >
                  {tr(cat.label)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter Buttons */}
            <div className="flex items-center gap-1 bg-[#161719] p-1 border-2 border-black shrink-0">
              {(
                [
                  { id: 'all', label: tr('全部') },
                  { id: 'unlocked', label: tr('已解鎖') },
                  { id: 'locked', label: tr('未解鎖') }
                ] as { id: StatusFilter; label: string }[]
              ).map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setStatusFilter(item.id);
                    }}
                    className={`min-h-[32px] px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#54565c] text-[#ffff55]'
                        : 'text-stone-400 hover:text-stone-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative flex-1 min-w-[180px] lg:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr('搜尋成就、徽章或提示...')}
                className="min-h-[38px] w-full border-2 border-black bg-[#141517] pl-8 pr-8 py-1.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={tr('清除搜尋')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* MAIN CONTENT: UNLOCKED BADGES HALL OR ACHIEVEMENTS PROGRESS LIST */}
        {/* ============================================================== */}
        {viewMode === 'badges' ? (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#191a1d]">
            {/* Left/Main Column: Pinned Showcase Banner + Badge Wall */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Showcase Shelf: 3 Pinned Badges + Rarity Breakdown */}
              <div className="border-2 border-black bg-[#212327] p-3.5 sm:p-4 shadow-[inset_2px_2px_0_#43464d,inset_-2px_-2px_0_#101113] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-[#ffff55]">
                    <Shield className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>{tr('我的榮耀徽章展示欄 (最多釘選 3 枚)')}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold tabular-nums">
                    {RARITY_ORDER.map((r) => {
                      const meta = ACHIEVEMENT_RARITY_META[r];
                      const rc = rarityCounts[r];
                      return (
                        <span key={r} className={meta.textClass}>
                          {tr(meta.label)} {rc.unlocked}/{rc.total}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[0, 1, 2].map((slotIdx) => {
                    const pinned = pinnedBadges[slotIdx];
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          if (pinned) setSelectedBadgeId(pinned.id);
                        }}
                        className={`flex items-center gap-2.5 p-2.5 border-2 border-black text-left transition-colors ${
                          pinned
                            ? 'bg-[#2a271c] hover:bg-[#343022] cursor-pointer shadow-[inset_1px_1px_0_#594d29]'
                            : 'bg-[#141517] cursor-default'
                        }`}
                      >
                        {pinned ? (
                          <>
                            <AchievementBadgeEmblem achievement={pinned} unlocked size="sm" />
                            <div className="min-w-0">
                              <div className="text-xs font-black text-amber-200 truncate">
                                {tr(pinned.badgeTitle)}
                              </div>
                              <div className="text-[10px] text-stone-400 truncate">
                                {tr(pinned.title)}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center gap-2 text-[11px] text-stone-500 py-1.5">
                            <Pin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{tr('空展示格 · 點擊已解鎖徽章釘選')}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Badges Collection Grid */}
              {filteredAchievements.length === 0 ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center border-2 border-black bg-[#212327] p-6">
                  <Award className="h-9 w-9 text-stone-500" />
                  <p className="text-sm font-bold text-stone-200">{tr('找不到符合條件的徽章')}</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[40px] px-4 py-2 border-2 border-black bg-[#4a4a4a] hover:bg-[#5e5e5e] text-xs font-bold text-white shadow-[inset_2px_2px_0_#7d7d7d,inset_-2px_-2px_0_#242424] cursor-pointer"
                  >
                    {tr('顯示全部成就')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {filteredAchievements.map((ach) => {
                    const isUnlocked = Boolean(state.unlockedAt[ach.id]);
                    const isSelected = selectedBadgeId === ach.id;
                    const isPinned = state.pinnedBadgeIds.includes(ach.id);
                    const rarityMeta = ACHIEVEMENT_RARITY_META[ach.rarity];
                    const statProg = achievementManager.getStatProgress(ach);

                    return (
                      <button
                        key={ach.id}
                        id={`badge-tile-${ach.id}`}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setSelectedBadgeId(ach.id);
                        }}
                        className={`relative flex flex-col items-center text-center p-3 border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#55ff55] bg-[#283327] shadow-[inset_2px_2px_0_#6bc349]'
                            : isUnlocked
                            ? 'border-black bg-[#25241e] hover:bg-[#2f2d24] shadow-[inset_1px_1px_0_#524a30]'
                            : 'border-black bg-[#1d1e21] hover:bg-[#24262a] opacity-80'
                        }`}
                      >
                        {isPinned && (
                          <span
                            className="absolute top-1.5 right-1.5 text-amber-300"
                            title={tr('已釘選至展示欄')}
                          >
                            <Pin className="h-3.5 w-3.5" />
                          </span>
                        )}

                        <AchievementBadgeEmblem
                          achievement={ach}
                          unlocked={isUnlocked}
                          size="md"
                          className="my-1"
                        />

                        <div
                          className={`mt-1.5 text-xs font-black line-clamp-1 ${
                            isUnlocked ? 'text-white' : 'text-stone-400'
                          }`}
                        >
                          {tr(ach.badgeTitle)}
                        </div>
                        <div className={`text-[10px] font-bold mt-0.5 ${isUnlocked ? rarityMeta.textClass : 'text-stone-500'}`}>
                          {tr(ach.rarityLabel)}
                        </div>

                        {statProg && !isUnlocked && (
                          <div className="mt-2 w-full">
                            <div className="h-1.5 w-full bg-[#111214] border border-black overflow-hidden">
                              <div
                                className="h-full bg-[#3c8527]"
                                style={{
                                  width: `${Math.min(100, Math.round((statProg.current / statProg.target) * 100))}%`
                                }}
                              />
                            </div>
                            <div className="text-[10px] text-stone-400 tabular-nums mt-0.5">
                              {statProg.current}/{statProg.target}
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Pedestal Inspector Panel */}
            <aside className="lg:w-80 xl:w-88 shrink-0 border-t-2 lg:border-t-0 lg:border-l-2 border-black bg-[#202226] p-4 sm:p-5 flex flex-col justify-between gap-4 overflow-y-auto">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="text-[11px] font-bold text-stone-400 tabular-nums">
                  {tr(inspectedBadge.categoryLabel)} · #{String(inspectedBadge.order).padStart(2, '0')}
                </div>

                <div className="relative p-4 border-2 border-black bg-[#141517] shadow-[inset_2px_2px_0_#0b0c0d,inset_-1px_-1px_0_#34363a]">
                  <AchievementBadgeEmblem
                    achievement={inspectedBadge}
                    unlocked={isInspectedUnlocked}
                    size="lg"
                  />
                </div>

                <div className="space-y-1">
                  <div className={`text-xs font-black ${isInspectedUnlocked ? inspectedRarityMeta.textClass : 'text-stone-400'}`}>
                    {tr(inspectedBadge.rarityLabel)}
                  </div>
                  <h3 className="text-lg font-black text-white">
                    {tr(inspectedBadge.badgeTitle)}
                  </h3>
                  <div className="text-xs font-bold text-amber-200">
                    {tr('對應成就：{title}', { title: tr(inspectedBadge.title) })}
                  </div>
                </div>

                <p className="text-xs text-stone-300 leading-relaxed">
                  {tr(inspectedBadge.description)}
                </p>

                {inspectedStatProgress && (
                  <div className="w-full border-2 border-black bg-[#141517] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
                      <span className="text-stone-300">{tr('累計目標進度')}</span>
                      <span className={isInspectedUnlocked ? 'text-[#55ff55]' : 'text-amber-300'}>
                        {inspectedStatProgress.current} / {inspectedStatProgress.target}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-[#0a0b0c] border border-black p-0.5">
                      <div
                        className="h-full bg-[#3c8527] transition-all duration-200"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((inspectedStatProgress.current / inspectedStatProgress.target) * 100)
                          )}%`
                        }}
                      />
                    </div>
                  </div>
                )}

                {!isInspectedUnlocked ? (
                  <div className="w-full border-2 border-black bg-[#16171a] p-3 text-left space-y-1">
                    <div className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>{tr('解鎖條件提示')}</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">{tr(inspectedBadge.hint)}</p>
                  </div>
                ) : (
                  <div className="w-full border-2 border-black bg-[#1c2b1a] p-3 text-xs font-bold text-[#86efac] flex items-center justify-center gap-1.5 tabular-nums">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>
                      {tr('已解鎖 · {time}', {
                        time: formatUnlockedTime(inspectedUnlockedAt, localeCode, tr('已紀錄'))
                      })}
                    </span>
                  </div>
                )}
              </div>

              {isInspectedUnlocked && (
                <button
                  id="badge-pin-toggle-btn"
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    achievementManager.togglePinBadge(inspectedBadge.id);
                  }}
                  className={`w-full min-h-[42px] px-4 py-2 border-2 border-black text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                    isInspectedPinned
                      ? 'bg-[#4a4b4e] hover:bg-[#5c5e62] text-stone-100 shadow-[inset_2px_2px_0_#76787c]'
                      : 'bg-[#c67c10] hover:bg-[#dd8c16] text-white shadow-[inset_2px_2px_0_#f7be4a]'
                  }`}
                >
                  <Pin className="h-3.5 w-3.5 shrink-0" />
                  <span>{isInspectedPinned ? tr('從展示欄取消釘選') : tr('釘選至我的榮耀展示欄')}</span>
                </button>
              )}
            </aside>
          </div>
        ) : (
          /* Detailed Progress List View */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#191a1d]">
            {filteredAchievements.length === 0 ? (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 text-center border-2 border-black bg-[#222428] p-6">
                <Trophy className="h-9 w-9 text-stone-500" />
                <p className="text-sm font-bold text-stone-200">{tr('找不到符合條件的成就項目')}</p>
                <p className="text-xs text-stone-400">{tr('請調整分類、狀態篩選或搜尋關鍵字。')}</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-[42px] px-4 py-2 border-2 border-black bg-[#4a4a4a] hover:bg-[#5e5e5e] text-xs font-bold text-white shadow-[inset_2px_2px_0_#7d7d7d,inset_-2px_-2px_0_#242424] cursor-pointer"
                >
                  {tr('顯示全部成就')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredAchievements.map((ach) => {
                  const unlockedAt = state.unlockedAt[ach.id];
                  const isUnlocked = Boolean(unlockedAt);
                  const statProg = achievementManager.getStatProgress(ach);
                  const rarityMeta = ACHIEVEMENT_RARITY_META[ach.rarity];

                  return (
                    <div
                      key={ach.id}
                      id={`achievement-card-${ach.id}`}
                      onClick={() => {
                        soundManager.playButtonClick();
                        setSelectedBadgeId(ach.id);
                        setViewMode('badges');
                      }}
                      className={`flex items-start gap-3.5 border-2 p-3.5 transition-colors cursor-pointer ${
                        isUnlocked
                          ? 'border-[#6b5824] bg-[#2a271c] hover:bg-[#332f21] shadow-[inset_1px_1px_0_#4f4424]'
                          : 'border-black bg-[#242528] hover:bg-[#2c2d31]'
                      }`}
                    >
                      <AchievementBadgeEmblem
                        achievement={ach}
                        unlocked={isUnlocked}
                        size="md"
                      />

                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3
                            className={`text-sm sm:text-base font-black tracking-wide leading-snug ${
                              isUnlocked ? 'text-amber-200' : 'text-stone-200'
                            }`}
                          >
                            {tr(ach.title)}
                          </h3>
                          <span className="text-xs font-bold text-stone-400 tabular-nums shrink-0">
                            #{String(ach.order).padStart(2, '0')}
                          </span>
                        </div>

                        <p className="text-xs text-stone-300 leading-relaxed">
                          {tr(ach.description)}
                        </p>

                        {statProg && (
                          <div className="mt-1 flex items-center gap-2">
                            <div className="flex-1 h-2 bg-[#111214] border border-black p-[1px]">
                              <div
                                className="h-full bg-[#3c8527]"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.round((statProg.current / statProg.target) * 100)
                                  )}%`
                                }}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-stone-300 tabular-nums shrink-0">
                              {statProg.current}/{statProg.target}
                            </span>
                          </div>
                        )}

                        {!isUnlocked && (
                          <p className="text-[11px] text-stone-400 leading-snug">
                            {tr('目標提示：{hint}', { hint: tr(ach.hint) })}
                          </p>
                        )}

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                          <span className="text-stone-400">{tr(ach.categoryLabel)}</span>
                          <span aria-hidden="true" className="text-stone-600">·</span>
                          <span className={isUnlocked ? rarityMeta.textClass : 'text-stone-400'}>
                            {tr(ach.badgeTitle)}
                          </span>
                          <span aria-hidden="true" className="text-stone-600">·</span>
                          {isUnlocked ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-300 tabular-nums">
                              <Check className="h-3.5 w-3.5 shrink-0" />
                              <span>
                                {tr('已解鎖 · {time}', {
                                  time: formatUnlockedTime(unlockedAt, localeCode, tr('已紀錄'))
                                })}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-stone-400">
                              <Lock className="h-3 w-3 shrink-0" />
                              <span>{tr('未解鎖 · 尚未達成')}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black bg-[#1d1e20] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            {(unlockedCount > 0 || state.stats.blocksPlaced > 0 || state.stats.blocksMined > 0) && (
              <button
                type="button"
                onClick={handleResetAll}
                className={`flex min-h-[42px] items-center gap-1.5 border-2 border-black px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  confirmReset
                    ? 'bg-[#8b2500] hover:bg-[#a32e03] text-white shadow-[inset_2px_2px_0_#cd5555,inset_-2px_-2px_0_#4a0e0e]'
                    : 'bg-[#363636] hover:bg-[#464646] text-stone-300 shadow-[inset_2px_2px_0_#595959,inset_-2px_-2px_0_#1e1e1e]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{confirmReset ? tr('再次點擊確認清除紀錄') : tr('重置成就紀錄')}</span>
              </button>
            )}
            {confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] px-3 py-2 text-xs font-bold text-stone-300 hover:text-white cursor-pointer"
              >
                {tr('取消')}
              </button>
            )}
          </div>

          <button
            type="button"
            id="achievements-close-bottom"
            onClick={handleClose}
            className="ml-auto min-h-[44px] border-2 border-black bg-[#3c8527] hover:bg-[#499e30] active:bg-[#2f6b1e] px-6 py-2 text-sm font-black tracking-wider text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4d12] cursor-pointer"
          >
            {tr('關閉')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface AchievementToastProps {
  achievement: AchievementDefinition | null;
  onOpenBadges?: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  achievement,
  onOpenBadges
}) => {
  const { tr } = useTr();
  if (!achievement) return null;

  const rarityMeta = ACHIEVEMENT_RARITY_META[achievement.rarity];

  return (
    <button
      id="achievement-unlock-toast"
      type="button"
      onClick={() => {
        if (onOpenBadges) {
          soundManager.playButtonClick();
          onOpenBadges();
        }
      }}
      role="status"
      aria-live="polite"
      className={`fixed top-16 right-4 z-50 flex items-center gap-3 border-2 border-black bg-[#1e1f22] px-3.5 py-2.5 shadow-[inset_2px_2px_0_#555555,inset_-2px_-2px_0_#0d0d0d,0_10px_24px_rgba(0,0,0,0.85)] font-mono max-w-xs sm:max-w-sm text-left transition-transform duration-200 hover:scale-[1.02] ${
        onOpenBadges ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <AchievementBadgeEmblem achievement={achievement} unlocked size="toast" />
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-black tracking-wider text-[#ffff55]">
          {tr('解鎖新徽章！· 成就達成')}
        </div>
        <div className="text-sm font-black text-white truncate">
          {tr(achievement.title)}
        </div>
        <div className={`text-[11px] font-bold truncate ${rarityMeta.textClass}`}>
          {tr(achievement.badgeTitle)} · {tr(achievement.rarityLabel)}
        </div>
      </div>
    </button>
  );
};
