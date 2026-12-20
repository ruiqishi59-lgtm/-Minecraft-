import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { InventoryItem, Recipe } from '../types';
import {
  RECIPES,
  ITEM_DEFINITIONS,
  canCraft,
  getAvailableCount,
  getMaxCraftableFromInventory,
  getRecipeGridTemplate
} from '../game/crafting';
import { isModEnabled } from '../game/mods';
import { soundManager } from '../game/audio';
import { ItemIcon } from './ItemIcon';
import { useTr } from '../i18nContext';
import {
  X,
  Search,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Hammer,
  Check,
  AlertCircle,
  RotateCcw
} from 'lucide-react';

export interface RecipeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory?: (InventoryItem | null)[];
  gameMode?: 'survival' | 'creative';
  educationMode?: boolean;
  initialItemId?: string;
}

type GuideCategory =
  | 'all'
  | 'tools'
  | 'armor'
  | 'materials'
  | 'blocks'
  | 'decor'
  | 'survival'
  | 'mods';

type StationFilter = 'all' | 'hand_2x2' | 'table_3x3';

function isRecipe2x2Compatible(recipe: Recipe): boolean {
  if (recipe.requiresTable) return false;
  if (!recipe.pattern) {
    return recipe.ingredients.length <= 4;
  }
  const pat = recipe.pattern;
  let minR = pat.length;
  let maxR = -1;
  let minC = 99;
  let maxC = -1;
  for (let r = 0; r < pat.length; r++) {
    for (let c = 0; c < pat[r].length; c++) {
      if (pat[r][c] !== ' ') {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }
  if (maxR === -1) return false;
  return maxR - minR + 1 <= 2 && maxC - minC + 1 <= 2;
}

function getGuideCategoryForRecipe(recipe: Recipe): GuideCategory {
  const def = ITEM_DEFINITIONS[recipe.result.id];
  if (def?.type === 'armor') return 'armor';
  return recipe.category;
}

export const RecipeGuideModal: React.FC<RecipeGuideModalProps> = ({
  isOpen,
  onClose,
  inventory = [],
  gameMode = 'survival',
  educationMode = false,
  initialItemId
}) => {
  const { tr } = useTr();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory>('all');
  const [stationFilter, setStationFilter] = useState<StationFilter>('all');
  const [onlyCraftable, setOnlyCraftable] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [historyStack, setHistoryStack] = useState<Recipe[]>([]);
  const [modRevision, setModRevision] = useState(0);

  const hasInventoryContext = inventory.length > 0;

  useEffect(() => {
    const bump = () => setModRevision((n) => n + 1);
    window.addEventListener('mods_updated', bump);
    return () => window.removeEventListener('mods_updated', bump);
  }, []);

  // All recipes currently active in this world / settings
  const availableRecipes = useMemo(() => {
    return RECIPES.filter((r) => {
      if (!educationMode && (r.result.id === 'chalkboard_black' || r.result.id === 'whiteboard_white')) {
        return false;
      }
      if (r.requiredMod && !isModEnabled(r.requiredMod)) {
        return false;
      }
      return true;
    });
  }, [educationMode, modRevision]);

  const hasEnabledModRecipes = useMemo(
    () => availableRecipes.some((r) => Boolean(r.requiredMod)),
    [availableRecipes]
  );

  // Map result itemId -> primary recipe for instant ingredient drill-down
  const recipeByResultId = useMemo(() => {
    const map = new Map<string, Recipe>();
    for (const r of availableRecipes) {
      if (!map.has(r.result.id)) {
        map.set(r.result.id, r);
      }
    }
    return map;
  }, [availableRecipes]);

  // Reverse lookup: ingredientId -> recipes that use it
  const usedInByIngredientId = useMemo(() => {
    const map = new Map<string, Recipe[]>();
    for (const r of availableRecipes) {
      for (const ing of r.ingredients) {
        const list = map.get(ing.id);
        if (list) {
          if (!list.some((existing) => existing.id === r.id)) {
            list.push(r);
          }
        } else {
          map.set(ing.id, [r]);
        }
      }
    }
    return map;
  }, [availableRecipes]);

  // Sync initial selection when opened
  useEffect(() => {
    if (!isOpen) return;
    setHistoryStack([]);
    if (initialItemId) {
      const target = availableRecipes.find((r) => r.result.id === initialItemId);
      if (target) {
        setSelectedRecipe(target);
        return;
      }
    }
    setSelectedRecipe((prev) => {
      if (prev && availableRecipes.some((r) => r.id === prev.id)) return prev;
      return availableRecipes[0] || null;
    });
  }, [isOpen, initialItemId, availableRecipes]);

  // Capture Escape key so closing the guide returns cleanly to whichever menu opened it
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundManager.playButtonClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  const craftableCount = useMemo(() => {
    if (!hasInventoryContext) return 0;
    let count = 0;
    for (const r of availableRecipes) {
      if (canCraft(r, inventory)) count++;
    }
    return count;
  }, [availableRecipes, inventory, hasInventoryContext]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availableRecipes.filter((r) => {
      if (selectedCategory === 'mods') {
        if (!r.requiredMod) return false;
      } else if (selectedCategory !== 'all') {
        if (getGuideCategoryForRecipe(r) !== selectedCategory) return false;
      }

      if (stationFilter === 'hand_2x2' && !isRecipe2x2Compatible(r)) return false;
      if (stationFilter === 'table_3x3' && isRecipe2x2Compatible(r)) return false;

      if (onlyCraftable && hasInventoryContext && !canCraft(r, inventory)) return false;

      if (q) {
        const resDef = ITEM_DEFINITIONS[r.result.id];
        const matchResult =
          r.name.toLowerCase().includes(q) ||
          tr(r.name).toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          tr(r.description).toLowerCase().includes(q) ||
          r.result.id.toLowerCase().includes(q) ||
          (resDef?.name.toLowerCase().includes(q) ?? false) ||
          (resDef ? tr(resDef.name).toLowerCase().includes(q) : false);
        const matchIng = r.ingredients.some((ing) => {
          const ingDef = ITEM_DEFINITIONS[ing.id];
          return (
            ing.id.toLowerCase().includes(q) ||
            (ingDef?.name.toLowerCase().includes(q) ?? false) ||
            (ingDef ? tr(ingDef.name).toLowerCase().includes(q) : false)
          );
        });
        if (!matchResult && !matchIng) return false;
      }

      return true;
    });
  }, [
    availableRecipes,
    selectedCategory,
    stationFilter,
    onlyCraftable,
    hasInventoryContext,
    inventory,
    searchQuery,
    tr
  ]);

  const navigateToRecipe = useCallback(
    (nextRecipe: Recipe, pushHistory: boolean) => {
      soundManager.playButtonClick();
      if (pushHistory && selectedRecipe && selectedRecipe.id !== nextRecipe.id) {
        setHistoryStack((prev) => [...prev.slice(-11), selectedRecipe]);
      } else if (!pushHistory) {
        setHistoryStack([]);
      }
      setSelectedRecipe(nextRecipe);
    },
    [selectedRecipe]
  );

  const handleGoBack = () => {
    if (historyStack.length === 0) return;
    soundManager.playButtonClick();
    const prevRecipe = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, -1));
    setSelectedRecipe(prevRecipe);
  };

  const resetFilters = () => {
    soundManager.playButtonClick();
    setSearchQuery('');
    setSelectedCategory('all');
    setStationFilter('all');
    setOnlyCraftable(false);
  };

  if (!isOpen) return null;

  const categories: { id: GuideCategory; label: string }[] = [
    { id: 'all', label: tr('全部配方') },
    { id: 'materials', label: tr('基礎材料') },
    { id: 'blocks', label: tr('建築方塊') },
    { id: 'tools', label: tr('工具武器') },
    { id: 'armor', label: tr('盔甲防具') },
    { id: 'decor', label: tr('裝飾照明') },
    { id: 'survival', label: tr('生存道具') },
    ...(hasEnabledModRecipes ? [{ id: 'mods' as GuideCategory, label: tr('已啟用模組') }] : [])
  ];

  const activeRecipe = selectedRecipe || filteredRecipes[0] || availableRecipes[0] || null;
  const activeResultDef = activeRecipe ? ITEM_DEFINITIONS[activeRecipe.result.id] : undefined;
  const activeGridTemplate = activeRecipe ? getRecipeGridTemplate(activeRecipe) : [];
  const activeIs2x2 = activeRecipe ? isRecipe2x2Compatible(activeRecipe) : false;
  const activeUsedIn = activeRecipe
    ? (usedInByIngredientId.get(activeRecipe.result.id) || []).filter(
        (r) => r.id !== activeRecipe.id
      )
    : [];

  const getCategoryLabel = (recipe: Recipe): string => {
    const cat = getGuideCategoryForRecipe(recipe);
    switch (cat) {
      case 'tools':
        return tr('工具與武器');
      case 'armor':
        return tr('盔甲防具');
      case 'materials':
        return tr('基礎材料');
      case 'blocks':
        return tr('建築方塊');
      case 'decor':
        return tr('裝飾照明');
      case 'survival':
        return tr('生存道具');
      default:
        return tr('綜合配方');
    }
  };

  return (
    <div
      id="recipe-guide-modal"
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-2 sm:p-4 pt-safe pb-safe backdrop-blur-sm font-mono select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="relative flex h-[90dvh] w-full max-w-5xl flex-col border border-stone-600 bg-[#14171d] text-stone-100 shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-700/80 bg-[#0e1116] px-4 py-3 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center border border-emerald-500/50 bg-emerald-950/60 text-emerald-300 shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-wide text-stone-100 truncate">
                {tr('方塊與道具合成表指南')}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-400 tabular-nums">
                <span>{tr('共 {n} 項可用配方', { n: availableRecipes.length })}</span>
                {hasInventoryContext && gameMode === 'survival' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300 font-bold">
                      {tr('目前背包可合成 {n} 項', { n: craftableCount })}
                    </span>
                  </>
                )}
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline">{tr('點擊格內材料可追溯上游配方')}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            aria-label={tr('關閉合成表指南')}
            className="h-9 w-9 border border-stone-600 bg-stone-800/90 flex items-center justify-center text-stone-300 hover:bg-rose-700 hover:border-rose-500 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Filter & Search Toolbar */}
        <div className="border-b border-stone-700/70 bg-[#181c24] px-4 py-2.5 sm:px-6 space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr('搜尋方塊、武器、盔甲或製作材料...')}
                className="w-full border border-stone-600 bg-[#0d1015] py-1.5 pr-8 pl-8 text-xs text-stone-100 placeholder:text-stone-500 focus:border-emerald-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={tr('清除搜尋')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-stone-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Station segmented filter */}
            <div className="flex items-center border border-stone-700 bg-[#0d1015] p-0.5">
              {(
                [
                  { id: 'all', label: tr('全部工作站') },
                  { id: 'hand_2x2', label: tr('2×2 隨身') },
                  { id: 'table_3x3', label: tr('3×3 工作台') }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setStationFilter(opt.id);
                  }}
                  className={`px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    stationFilter === opt.id
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {hasInventoryContext && gameMode === 'survival' && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setOnlyCraftable((prev) => !prev);
                }}
                className={`flex items-center gap-1.5 border px-3 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyCraftable
                    ? 'border-emerald-400 bg-emerald-700 text-white'
                    : 'border-stone-600 bg-stone-800 text-stone-300 hover:bg-stone-700'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{tr('只顯示可合成')}</span>
              </button>
            )}
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setSelectedCategory(cat.id);
                  }}
                  className={`border px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-stone-700 bg-[#101318] text-stone-300 hover:border-stone-500 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Body */}
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* LEFT: Master Recipe Index */}
          <div className="lg:col-span-5 flex flex-col border-b lg:border-b-0 lg:border-r border-stone-700/80 bg-[#12151b] min-h-[220px] max-h-[38vh] lg:max-h-none overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-800 px-3.5 py-2 text-[11px] text-stone-400 shrink-0 tabular-nums">
              <span>{tr('顯示 {n} 項結果', { n: filteredRecipes.length })}</span>
              {(searchQuery || selectedCategory !== 'all' || stationFilter !== 'all' || onlyCraftable) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex items-center gap-1 text-amber-300 hover:text-amber-200 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{tr('重設篩選')}</span>
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
              {filteredRecipes.length === 0 ? (
                <div className="flex h-full min-h-[160px] flex-col items-center justify-center border border-dashed border-stone-700 bg-[#0e1116] p-6 text-center text-xs text-stone-400">
                  <AlertCircle className="mb-2 h-6 w-6 text-stone-500" />
                  <p>{tr('找不到符合條件的合成配方')}</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 border border-stone-600 bg-stone-800 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-stone-700 cursor-pointer"
                  >
                    {tr('查看全部配方')}
                  </button>
                </div>
              ) : (
                filteredRecipes.map((recipe) => {
                  const resDef = ITEM_DEFINITIONS[recipe.result.id];
                  const isSelected = activeRecipe?.id === recipe.id;
                  const is2x2 = isRecipe2x2Compatible(recipe);
                  const craftable =
                    hasInventoryContext && gameMode === 'survival'
                      ? canCraft(recipe, inventory)
                      : false;
                  const maxCraftable =
                    hasInventoryContext && gameMode === 'survival' && craftable
                      ? getMaxCraftableFromInventory(recipe, inventory)
                      : 0;

                  return (
                    <button
                      key={recipe.id}
                      type="button"
                      onClick={() => navigateToRecipe(recipe, false)}
                      className={`w-full text-left flex items-center justify-between gap-2.5 border p-2.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-emerald-400 bg-[#1e2923]'
                          : 'border-stone-800 bg-[#181c23] hover:border-stone-600 hover:bg-[#1d222b]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center border border-stone-600 bg-[#0d1015]">
                          {resDef ? <ItemIcon item={resDef} size="md" /> : <span>📦</span>}
                          {recipe.result.count > 1 && (
                            <span className="absolute right-0.5 bottom-0 text-[9px] font-black text-amber-300 tabular-nums drop-shadow-[0_1px_1px_black]">
                              {recipe.result.count}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-stone-100 truncate">
                            {tr(recipe.name)}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-stone-400 tabular-nums">
                            <span>{getCategoryLabel(recipe)}</span>
                            <span aria-hidden="true">·</span>
                            <span className={is2x2 ? 'text-sky-300' : 'text-amber-300'}>
                              {is2x2 ? tr('2×2 隨身') : tr('3×3 工作台')}
                            </span>
                            {hasInventoryContext && gameMode === 'survival' && craftable && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-300 font-bold">
                                  {tr('可製 {n}', { n: maxCraftable })}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: Visual Recipe Blueprint Inspector */}
          <div className="lg:col-span-7 flex flex-col bg-[#171b22] overflow-y-auto p-4 sm:p-6">
            {activeRecipe && activeResultDef ? (
              <div className="space-y-5">
                {/* Optional Breadcrumb Back Action */}
                {historyStack.length > 0 && (
                  <div className="flex items-center justify-between border-b border-stone-700/70 pb-3">
                    <button
                      type="button"
                      onClick={handleGoBack}
                      className="flex items-center gap-1.5 border border-stone-600 bg-stone-800 px-3 py-1.5 text-xs font-bold text-stone-200 hover:bg-stone-700 hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>
                        {tr('返回：{name}', {
                          name: tr(historyStack[historyStack.length - 1].name)
                        })}
                      </span>
                    </button>
                    <span className="text-[11px] text-stone-400 tabular-nums">
                      {tr('探索路徑深度 {n}', { n: historyStack.length })}
                    </span>
                  </div>
                )}

                {/* Result Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-700/80 pb-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center border-2 border-stone-600 bg-[#0d1015]">
                      <ItemIcon item={activeResultDef} size="lg" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-black text-stone-100">
                        {tr(activeRecipe.name)}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-400 tabular-nums">
                        <span>{getCategoryLabel(activeRecipe)}</span>
                        <span aria-hidden="true">·</span>
                        <span className={activeIs2x2 ? 'text-sky-300 font-bold' : 'text-amber-300 font-bold'}>
                          {activeIs2x2 ? tr('隨身 2×2 即可合成') : tr('需於工作台 3×3 合成')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{tr('單組上限 {n}', { n: activeResultDef.maxStack })}</span>
                        {typeof activeResultDef.damage === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-rose-300 font-bold">
                              {tr('攻擊傷害 +{n}', { n: activeResultDef.damage })}
                            </span>
                          </>
                        )}
                        {typeof activeResultDef.defense === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-300 font-bold">
                              {tr('防禦盔甲 +{n}', { n: activeResultDef.defense })}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-2 text-xs sm:text-sm text-stone-300 leading-relaxed">
                        {tr(activeRecipe.description)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Visual Crafting Station Blueprint */}
                <div className="bg-[#11141a] border border-stone-700 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                      <Hammer className="h-4 w-4 shrink-0" />
                      <span>
                        {activeIs2x2
                          ? tr('合成擺放圖解（隨身背包 2×2 或工作台 3×3 皆可）')
                          : tr('合成擺放圖解（請放置工作台並右鍵開啟 3×3 格子）')}
                      </span>
                    </div>
                    <span className="text-[11px] text-stone-400">
                      {activeRecipe.pattern
                        ? tr('依圖示相對位置擺放')
                        : tr('無固定排列（材料齊全放入任一格即可）')}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-8 py-1">
                    {/* 3x3 Crafting Matrix */}
                    <div className="grid grid-cols-3 gap-1.5 border-2 border-stone-700 bg-[#0b0d12] p-2">
                      {Array.from({ length: 9 }).map((_, idx) => {
                        const ingId = activeGridTemplate[idx];
                        const ingDef = ingId ? ITEM_DEFINITIONS[ingId] : undefined;
                        const subRecipe = ingId ? recipeByResultId.get(ingId) : undefined;
                        const isInner2x2 = idx === 0 || idx === 1 || idx === 3 || idx === 4;

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={!subRecipe}
                            onClick={() => subRecipe && navigateToRecipe(subRecipe, true)}
                            title={
                              ingDef
                                ? subRecipe
                                  ? tr('{name} · 點擊查看如何合成', { name: tr(ingDef.name) })
                                  : tr('{name} · 天然採集或掉落材料', { name: tr(ingDef.name) })
                                : tr('空格')
                            }
                            className={`relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center border transition-colors ${
                              ingDef
                                ? subRecipe
                                  ? 'border-emerald-500/60 bg-[#1d2520] hover:border-emerald-300 hover:bg-[#24322a] cursor-pointer'
                                  : 'border-stone-500 bg-[#232730] cursor-default'
                                : activeIs2x2 && isInner2x2
                                ? 'border-stone-700 bg-[#151820] cursor-default'
                                : activeIs2x2
                                ? 'border-stone-800/70 bg-[#0e1015] opacity-45 cursor-default'
                                : 'border-stone-700 bg-[#151820] cursor-default'
                            }`}
                          >
                            {ingDef && <ItemIcon item={ingDef} size="md" />}
                            {subRecipe && (
                              <span
                                aria-hidden="true"
                                className="absolute top-0.5 right-1 text-[9px] font-black text-emerald-300"
                              >
                                ↗
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col items-center gap-1 text-stone-400">
                      <ArrowRight className="h-7 w-7 rotate-90 sm:rotate-0 text-emerald-400" />
                      <span className="text-[11px] font-bold text-stone-300">
                        {tr('產出')} x{activeRecipe.result.count}
                      </span>
                    </div>

                    {/* Result Output Slot */}
                    <div className="flex flex-col items-center gap-2">
                      <div className="relative flex h-20 w-20 items-center justify-center border-2 border-emerald-400/80 bg-[#132018]">
                        <ItemIcon item={activeResultDef} size="lg" />
                        <span className="absolute right-1.5 bottom-1 text-xs font-black text-amber-300 tabular-nums drop-shadow-[0_1px_2px_black]">
                          x{activeRecipe.result.count}
                        </span>
                      </div>

                      {hasInventoryContext && gameMode === 'survival' && (
                        <div className="text-center text-[11px] font-bold tabular-nums">
                          {canCraft(activeRecipe, inventory) ? (
                            <span className="text-emerald-300">
                              {tr('✓ 目前背包材料足夠（可製 {n} 次）', {
                                n: getMaxCraftableFromInventory(activeRecipe, inventory)
                              })}
                            </span>
                          ) : (
                            <span className="text-stone-400">{tr('背包材料尚未齊全')}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Required Materials Table */}
                <div>
                  <h4 className="mb-2.5 text-xs font-black text-stone-200 tracking-wide">
                    {tr('所需材料清單')}
                  </h4>
                  <div className="divide-y divide-stone-800 border border-stone-700/80 bg-[#11141a]">
                    {activeRecipe.ingredients.map((ing) => {
                      const ingDef = ITEM_DEFINITIONS[ing.id];
                      const subRecipe = recipeByResultId.get(ing.id);
                      const have = hasInventoryContext ? getAvailableCount(ing.id, inventory) : 0;
                      const enough = !hasInventoryContext || gameMode === 'creative' || have >= ing.count;

                      return (
                        <div
                          key={ing.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-stone-700 bg-[#0b0d12]">
                              {ingDef ? <ItemIcon item={ingDef} size="sm" /> : <span>📦</span>}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-stone-100 truncate">
                                {tr(ingDef?.name || ing.id)}
                              </div>
                              <div className="text-[11px] text-stone-400 tabular-nums">
                                <span>{tr('需求數量：x{n}', { n: ing.count })}</span>
                                {hasInventoryContext && gameMode === 'survival' && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className={enough ? 'text-emerald-300 font-bold' : 'text-rose-300'}>
                                      {tr('背包現有：{have}', { have })}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {subRecipe ? (
                            <button
                              type="button"
                              onClick={() => navigateToRecipe(subRecipe, true)}
                              className="border border-emerald-500/60 bg-emerald-950/60 px-3 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-800/70 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {tr('查看合成配方 →')}
                            </button>
                          ) : (
                            <span className="text-[11px] text-stone-500 whitespace-nowrap shrink-0">
                              {tr('世界採集 / 怪物掉落')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reverse Lookup: What can this crafted item make next? */}
                {activeUsedIn.length > 0 && (
                  <div>
                    <h4 className="mb-2.5 text-xs font-black text-stone-200 tracking-wide">
                      {tr('此物品可進一步用於合成 ({n})', { n: activeUsedIn.length })}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeUsedIn.slice(0, 12).map((nextRec) => {
                        const nextDef = ITEM_DEFINITIONS[nextRec.result.id];
                        return (
                          <button
                            key={nextRec.id}
                            type="button"
                            onClick={() => navigateToRecipe(nextRec, true)}
                            className="flex items-center justify-between gap-2 border border-stone-700/80 bg-[#11141a] p-2.5 text-left hover:border-amber-400/70 hover:bg-[#1a1f28] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-stone-700 bg-[#0b0d12]">
                                {nextDef ? <ItemIcon item={nextDef} size="sm" /> : <span>📦</span>}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-stone-100 truncate">
                                  {tr(nextRec.name)}
                                </div>
                                <div className="text-[10px] text-stone-400 truncate">
                                  {isRecipe2x2Compatible(nextRec) ? tr('2×2 隨身') : tr('3×3 工作台')}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-amber-300 shrink-0">→</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center text-xs text-stone-400">
                {tr('請從左側選擇任一合成配方檢視細節')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
