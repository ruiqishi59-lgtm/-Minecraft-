import React, { useMemo, useState } from 'react';
import { Hammer, Sparkles, ChevronDown, ChevronUp, ShieldAlert, Blocks, Package } from 'lucide-react';
import { RECIPES, ITEM_DEFINITIONS } from '../game/crafting';
import { getModById } from '../game/mods';
import { ItemIcon } from './ItemIcon';
import { useTr } from '../i18nContext';
import { Recipe } from '../types';

interface ModContentsPanelProps {
  modId: string;
  compact?: boolean;
  defaultExpanded?: boolean;
}

const SPECIAL_OBTAIN_DESCRIPTIONS: Record<string, string> = {
  ruby_ore: '於地下深處自然生成的稀有發光礦脈，開採後可獲得紅寶石（需鐵鎬以上）。',
  ruby_gem: '開採地下「深紅寶石礦」必定掉落的熾熱寶石，用來鍛造龍炎聖劍與鳳凰蘋果。'
};

const VEHICLE_ITEM_IDS = new Set([
  'red_sports_car',
  'blue_police_car',
  'yacht_speedboat',
  'luxury_cruise_ship',
  'bumper_kart',
  'moon_rover',
  'magic_broom'
]);

const FOOD_OR_HEAL_IDS = new Set([
  'matcha_tea',
  'phoenix_apple',
  'kelp_roll',
  'star_candy',
  'mana_potion',
  'rainbow_lollipop',
  'energy_cell',
  'espresso_gear_brew',
  'viking_mead',
  'amber_drumstick',
  'pirate_grog',
  'scarab_amulet_apple',
  'panda_baozi',
  'honey_boba_tea',
  'pumpkin_latte',
  'vampire_candy_corn',
  'honey_jar_drink',
  'royal_jelly_bread',
  'ambrosia_nectar',
  'rock_candy_shard'
]);

function getEntryKindBadge(
  id: string,
  isBlock: boolean
): { label: string; colorClass: string } {
  const def = ITEM_DEFINITIONS[id];
  if (isBlock) {
    return { label: '方塊', colorClass: 'bg-[#1f3b26] text-[#86efac] border-[#3c8527]' };
  }
  if (VEHICLE_ITEM_IDS.has(id)) {
    return { label: '載具', colorClass: 'bg-[#17364d] text-[#7dd3fc] border-[#0284c7]' };
  }
  if (def?.type === 'armor') {
    return { label: '防具裝備', colorClass: 'bg-[#1e3a5f] text-[#93c5fd] border-[#3b82f6]' };
  }
  if (def?.toolType === 'pickaxe') {
    return { label: '工具', colorClass: 'bg-[#36264d] text-[#d8b4fe] border-[#9333ea]' };
  }
  if (def?.damage && def.damage > 0 && (def?.toolType === 'sword' || def?.toolType === 'axe')) {
    return { label: '神兵武器', colorClass: 'bg-[#4d1e1e] text-[#fca5a5] border-[#dc2626]' };
  }
  if (FOOD_OR_HEAL_IDS.has(id)) {
    return { label: '補給食物', colorClass: 'bg-[#423212] text-[#fde68a] border-[#d97706]' };
  }
  return { label: '素材零件', colorClass: 'bg-[#2a2d34] text-stone-200 border-[#525661]' };
}

function getEntryStatText(id: string): string | null {
  const def = ITEM_DEFINITIONS[id];
  if (!def) return null;
  if (id === 'arcane_staff') return '⚔️ 傷害 16 · 遠距光彈';
  if (id === 'flintlock_blaster') return '🔫 傷害 14 · 遠距砲擊';
  if (id === 'mjolnir_thunder_hammer') return '⚡ 傷害 17 · 閃電神錘';
  if (def.type === 'armor' && def.defense) return `🛡️ 防禦 +${def.defense}`;
  if (def.damage && def.damage > 0) return `⚔️ 攻擊力 +${def.damage}`;
  if (def.toolType === 'pickaxe') return '⛏️ 極速採礦';
  if (VEHICLE_ITEM_IDS.has(id)) return '🕹️ 右鍵放置駕駛';
  if (id === 'party_popper') return '🎊 右鍵噴射彩花';
  if (id === 'ship_cannon_block') return '💥 右鍵擊發禮砲';
  if (id === 'phoenix_apple') return '❤️ +20 生命 / 飽食';
  if (id === 'ambrosia_nectar') return '❤️ +16 生命 / +16 飽食';
  if (id === 'scarab_amulet_apple') return '❤️ +14 生命 / +12 飽食';
  if (id === 'amber_drumstick' || id === 'royal_jelly_bread') return '❤️ +12 生命 / +14 飽食';
  if (id === 'mana_potion') return '❤️ +12 生命 / +8 飽食';
  if (id === 'honey_boba_tea' || id === 'honey_jar_drink') return '❤️ +10 生命 / +10 飽食';
  if (id === 'panda_baozi') return '❤️ +8 生命 / +12 飽食';
  if (id === 'kelp_roll' || id === 'viking_mead') return '❤️ +8 生命 / +10 飽食';
  if (id === 'pumpkin_latte') return '❤️ +7 生命 / +10 飽食';
  if (id === 'pirate_grog') return '❤️ +7 生命 / +9 飽食';
  if (id === 'matcha_tea') return '❤️ +6 生命 / +8 飽食';
  if (id === 'rock_candy_shard') return '❤️ +6 生命 / +9 飽食';
  if (id === 'espresso_gear_brew') return '❤️ +5 生命 / +9 飽食';
  if (id === 'vampire_candy_corn') return '❤️ +5 生命 / +7 飽食';
  if (id === 'star_candy') return '❤️ +5 生命 / +6 飽食';
  if (id === 'asphalt_road_block') return '⚡ 跑車行駛加速';
  if (id === 'bounce_pad_block') return '🦘 高空彈跳';
  if (id === 'steam_vent_pad') return '💨 蒸汽氣柱高跳';
  if (id === 'cobweb_trap_carpet') return '🕸️ 魔法網高空反彈';
  if (id === 'storm_cloud_pad') return '⛈️ 雷雲急躍衝空';
  if (id === 'speed_boost_pad') return '💨 2.3x 衝刺';
  if (id === 'slippery_glacier_pad') return '❄️ 1.85x 冰霜滑行';
  if (id === 'pollen_carpet_pad') return '🌼 1.75x 花蜜輕步';
  if (id === 'moon_cheese_stone') return '🌙 低重力高跳';
  if (id === 'healing_crystal_block' || id === 'crystal_healing_tile') return '💚 範圍自動回血';
  if (id === 'levitation_cloud_pad') return '☁️ 踩踏浮空升起';
  if (id === 'marshmallow_bounce_block') return '🍡 吸震防摔回彈';
  return null;
}

export const ModContentsPanel: React.FC<ModContentsPanelProps> = ({
  modId,
  compact = false,
  defaultExpanded = false
}) => {
  const { tr } = useTr();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const mod = useMemo(() => getModById(modId), [modId]);

  const recipesByResultId = useMemo(() => {
    const map = new Map<string, Recipe>();
    for (const r of RECIPES) {
      if (r.requiredMod === modId) {
        map.set(r.result.id, r);
      }
    }
    return map;
  }, [modId]);

  if (!mod) return null;

  const allEntries = [
    ...mod.addedBlocks.map((id) => ({ id, isBlock: true })),
    ...mod.addedItems.map((id) => ({ id, isBlock: false }))
  ];

  const activeDetailId = selectedItemId || allEntries[0]?.id || null;
  const activeEntry = allEntries.find((e) => e.id === activeDetailId) || allEntries[0];

  const renderEntryRecipeStrip = (entryId: string) => {
    const recipe = recipesByResultId.get(entryId);
    if (!recipe) {
      const special = SPECIAL_OBTAIN_DESCRIPTIONS[entryId];
      if (!special) return null;
      return (
        <div className="mt-2 border border-amber-500/40 bg-[#21180b] px-2.5 py-1.5 text-[11px] text-amber-200 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>{tr(special)}</span>
        </div>
      );
    }

    const resDef = ITEM_DEFINITIONS[recipe.result.id];
    return (
      <div className="mt-2 border border-[#3a3d45] bg-[#121316] p-2 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
          <span className="font-black text-[#fbbf24] flex items-center gap-1">
            <Hammer className="h-3 w-3 shrink-0" />
            <span>{tr('合成配方')}</span>
          </span>
          <span
            className={`px-1.5 py-0.5 border text-[10px] font-bold ${
              recipe.requiresTable
                ? 'border-amber-600/60 bg-amber-950/70 text-amber-200'
                : 'border-emerald-600/60 bg-emerald-950/70 text-emerald-200'
            }`}
          >
            {recipe.requiresTable ? tr('需使用工作台') : tr('背包可直接合成')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {recipe.ingredients.map((ing, idx) => {
            const ingDef = ITEM_DEFINITIONS[ing.id];
            return (
              <React.Fragment key={`${ing.id}_${idx}`}>
                <div
                  className="inline-flex items-center gap-1 border border-black bg-[#23252a] px-1.5 py-1 text-[10px] text-stone-200 shadow-[inset_1px_1px_0_#3f434d]"
                  title={ingDef ? tr(ingDef.name) : ing.id}
                >
                  {ingDef && <ItemIcon item={ingDef} size="xs" />}
                  <span className="max-w-[76px] truncate">{ingDef ? tr(ingDef.name) : ing.id}</span>
                  <span className="font-black text-[#ffff55] tabular-nums">×{ing.count}</span>
                </div>
                {idx < recipe.ingredients.length - 1 && (
                  <span className="text-stone-400 font-black text-xs">+</span>
                )}
              </React.Fragment>
            );
          })}
          <span className="text-[#55ff55] font-black text-xs px-0.5">→</span>
          <div className="inline-flex items-center gap-1 border border-[#3c8527] bg-[#192b1d] px-1.5 py-1 text-[10px] text-white font-bold">
            {resDef && <ItemIcon item={resDef} size="xs" />}
            <span>{resDef ? tr(resDef.name) : recipe.result.id}</span>
            <span className="font-black text-[#55ff55] tabular-nums">×{recipe.result.count}</span>
          </div>
        </div>
      </div>
    );
  };

  if (compact) {
    return (
      <div className="mt-2 space-y-2">
        {/* Visual Pack Contents Icon Strip */}
        <div className="border border-black bg-[#17181b] p-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-black text-[#55ff55]">
              <Package className="h-3.5 w-3.5 text-[#fbbf24] shrink-0" />
              <span>
                {tr('模組內容物 ({blocks} 方塊 · {items} 道具)', {
                  blocks: mod.addedBlocks.length,
                  items: mod.addedItems.length
                })}
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 border border-[#4f535d] bg-[#2a2d33] hover:bg-[#383c44] px-2 py-0.5 text-[10px] font-bold text-amber-200 cursor-pointer"
            >
              <span>{expanded ? tr('收合詳情') : tr('貼出內容物與配方')}</span>
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          </div>

          {/* All Included Item/Block Icon Badges */}
          <div className="flex flex-wrap gap-1.5">
            {allEntries.map(({ id, isBlock }) => {
              const def = ITEM_DEFINITIONS[id];
              if (!def) return null;
              const stat = getEntryStatText(id);
              const isSelected = expanded && activeEntry?.id === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedItemId(id);
                    if (!expanded) setExpanded(true);
                  }}
                  title={`${tr(def.name)}${stat ? ` · ${tr(stat)}` : ''}`}
                  className={`inline-flex items-center gap-1.5 border px-1.5 py-1 text-[10px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#55ff55] bg-[#223526] text-white'
                      : 'border-black bg-[#23252a] hover:bg-[#2f3239] text-stone-200'
                  }`}
                >
                  <ItemIcon item={def} size="xs" />
                  <span className="font-bold max-w-[96px] truncate">{tr(def.name)}</span>
                  <span
                    className={`px-1 py-0.2 text-[9px] font-bold ${
                      isBlock ? 'text-[#86efac]' : 'text-[#fde68a]'
                    }`}
                  >
                    {isBlock ? tr('方塊') : VEHICLE_ITEM_IDS.has(id) ? tr('載具') : tr('道具')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Expanded Detailed Inspector */}
        {expanded && activeEntry && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="border-2 border-black bg-[#141619] p-3 space-y-2.5 shadow-[inset_2px_2px_0_#0b0c0d]"
          >
            {(() => {
              const def = ITEM_DEFINITIONS[activeEntry.id];
              if (!def) return null;
              const badge = getEntryKindBadge(activeEntry.id, activeEntry.isBlock);
              const stat = getEntryStatText(activeEntry.id);
              const recipe = recipesByResultId.get(activeEntry.id);
              const desc =
                recipe?.description ||
                SPECIAL_OBTAIN_DESCRIPTIONS[activeEntry.id] ||
                mod.description;

              return (
                <>
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 shrink-0 border-2 border-black bg-[#23252a] shadow-[inset_2px_2px_0_#101113,inset_-1px_-1px_0_#43464c] flex items-center justify-center">
                      <ItemIcon item={def} size="md" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-black text-white">
                          {tr(def.name)}
                        </span>
                        <span className={`border px-1.5 py-0.5 text-[9px] font-black ${badge.colorClass}`}>
                          {tr(badge.label)}
                        </span>
                        {stat && (
                          <span className="border border-cyan-500/40 bg-cyan-950/70 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                            {tr(stat)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-300 leading-snug">{tr(desc)}</p>
                    </div>
                  </div>
                  {renderEntryRecipeStrip(activeEntry.id)}
                </>
              );
            })()}
          </div>
        )}
      </div>
    );
  }

  // Full Minecraft Marketplace-style Pack Contents Board (for Mod Detail Modal)
  return (
    <div className="space-y-3 font-mono">
      {/* Pack Metadata Summary Strip */}
      <div className="grid grid-cols-3 gap-2 border-2 border-black bg-[#17181a] p-2.5 text-center shadow-[inset_2px_2px_0_#0b0c0d]">
        <div className="border border-[#2e3138] bg-[#202226] py-1.5 px-2">
          <div className="text-[10px] text-stone-400 font-bold">{tr('新增方塊')}</div>
          <div className="text-sm font-black text-[#55ff55] tabular-nums">
            {mod.addedBlocks.length} {tr('種')}
          </div>
        </div>
        <div className="border border-[#2e3138] bg-[#202226] py-1.5 px-2">
          <div className="text-[10px] text-stone-400 font-bold">{tr('道具 / 神兵 / 載具')}</div>
          <div className="text-sm font-black text-[#fbbf24] tabular-nums">
            {mod.addedItems.length} {tr('種')}
          </div>
        </div>
        <div className="border border-[#2e3138] bg-[#202226] py-1.5 px-2">
          <div className="text-[10px] text-stone-400 font-bold">{tr('專屬配方')}</div>
          <div className="text-sm font-black text-cyan-300 tabular-nums">
            {recipesByResultId.size} {tr('條')} · v{mod.version}
          </div>
        </div>
      </div>

      {/* Minecraft Pack Highlights */}
      {mod.highlights.length > 0 && (
        <div className="border-2 border-black bg-[#17181a] p-3 space-y-1.5 shadow-[inset_2px_2px_0_#0b0c0d]">
          <div className="text-xs font-black text-[#fbbf24] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" />
            <span>{tr('模組特色與玩法說明')}</span>
          </div>
          {mod.highlights.map((h, idx) => (
            <div key={idx} className="text-xs text-stone-200 flex items-start gap-1.5">
              <span className="text-[#55ff55] shrink-0">✔</span>
              <span>{tr(h)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Pack Contents Visual Cards Grid (Blocks + Items + Stats + Recipes) */}
      <div className="border-2 border-black bg-[#17181a] p-3 space-y-2.5 shadow-[inset_2px_2px_0_#0b0c0d]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-black text-white flex items-center gap-1.5">
            <Blocks className="h-4 w-4 text-[#55ff55]" />
            <span>{tr('📦 模組內容物清單（共 {n} 項）', { n: allEntries.length })}</span>
          </div>
          <span className="text-[10px] text-stone-400">
            {tr('啟用模組後可於背包、創造模式與工作台查看')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {allEntries.map(({ id, isBlock }) => {
            const def = ITEM_DEFINITIONS[id];
            if (!def) return null;
            const badge = getEntryKindBadge(id, isBlock);
            const stat = getEntryStatText(id);
            const recipe = recipesByResultId.get(id);
            const desc =
              recipe?.description ||
              SPECIAL_OBTAIN_DESCRIPTIONS[id] ||
              mod.description;

            return (
              <div
                key={id}
                className="border-2 border-black bg-[#232529] p-2.5 flex flex-col justify-between shadow-[inset_1px_1px_0_#3f424a]"
              >
                <div className="flex items-start gap-2.5">
                  <div className="h-12 w-12 shrink-0 border-2 border-black bg-[#16171a] shadow-[inset_2px_2px_0_#0a0b0c,inset_-1px_-1px_0_#3d4047] flex items-center justify-center">
                    <ItemIcon item={def} size="md" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-black text-white">{tr(def.name)}</span>
                      <span className={`border px-1.5 py-0.2 text-[9px] font-black ${badge.colorClass}`}>
                        {tr(badge.label)}
                      </span>
                    </div>
                    {stat && (
                      <div className="text-[10px] font-bold text-cyan-300">{tr(stat)}</div>
                    )}
                    <p className="text-[11px] text-stone-300 leading-snug">{tr(desc)}</p>
                  </div>
                </div>

                {renderEntryRecipeStrip(id)}
              </div>
            );
          })}
        </div>

        <div className="border border-stone-700/80 bg-[#121315] px-2.5 py-1.5 text-[10px] text-stone-400 flex items-center gap-1.5">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-300 shrink-0" />
          <span>
            {tr('提示：領取或解鎖模組後，需於「編輯世界 → 行為模組」按下「加入 +」套用至該世界。')}
          </span>
        </div>
      </div>
    </div>
  );
};
