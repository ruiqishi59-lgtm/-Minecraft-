import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { InventoryItem, Recipe } from '../types';
import {
  RECIPES,
  ITEM_DEFINITIONS,
  canCraft,
  matchCraftingGrid,
  getAvailableCount,
  getRecipeGridTemplate,
  addItemToInventoryArray,
  EDUCATION_ITEM_IDS
} from '../game/crafting';
import { soundManager } from '../game/audio';
import { Character3DPreview } from './Character3DPreview';
import { ItemIcon } from './ItemIcon';
import { X, Search, Trash2, ArrowRight, BookOpen, Columns2, Backpack, BookMarked } from 'lucide-react';
import { useTr } from '../i18nContext';
import { isModEnabled } from '../game/mods';
import { isEventBlockClaimed } from '../game/marketplaceCatalog';

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: (InventoryItem | null)[];
  onUpdateInventory: (newInv: (InventoryItem | null)[]) => void;
  armor?: (InventoryItem | null)[];
  onUpdateArmor?: (newArmor: (InventoryItem | null)[]) => void;
  gameMode: 'survival' | 'creative';
  skinId?: string;
  onItemCrafted?: (itemId: string, count: number) => void;
  onOpenRecipeGuide?: (initialItemId?: string) => void;
  educationMode?: boolean;
}

const EMPTY_ARMOR_SLOTS: (InventoryItem | null)[] = [null, null, null, null];

function getArmorSlotIndex(item: InventoryItem | null | undefined): number {
  if (!item || item.type !== 'armor') return -1;
  switch (item.armorSlot) {
    case 'helmet':
      return 0;
    case 'chestplate':
      return 1;
    case 'leggings':
      return 2;
    case 'boots':
      return 3;
    default:
      return -1;
  }
}

// Bedrock Edition unified 4-pillar + sub-filter tabs
type BedrockTabId =
  | 'construction'
  | 'equipment'
  | 'nature'
  | 'items'
  | 'education'
  | 'all';

type BedrockLayoutMode = 'split' | 'catalog_only' | 'inventory_only';

const CONSTRUCTION_IDS = new Set([
  'grass',
  'dirt',
  'stone',
  'cobblestone',
  'planks',
  'oak_log',
  'birch_log',
  'brick',
  'glass',
  'sand',
  'gravel',
  'wool_white',
  'wool_red',
  'wool_blue',
  'iron_block',
  'gold_block',
  'diamond_block',
  'emerald_block',
  'coal_ore',
  'iron_ore',
  'gold_ore',
  'diamond_ore',
  'emerald_ore',
  'bedrock',
  'obsidian',
  'door_oak',
  'fence_oak',
  'iron_bars',
  'ladder',
  'bookshelf',
  'netherrack',
  'glowstone',
  'moon_cheese_stone',
  'starlight_prism_block',
  'nebula_crystal_glass',
  'arcane_rune_block',
  'strawberry_wafer_block',
  'rainbow_sugar_block',
  'brass_gear_block',
  'clockwork_lantern',
  'frost_brick_block',
  'glacial_crystal_lamp',
  'fossil_limestone_block',
  'amber_resin_lamp',
  'volcanic_basalt_brick',
  'pirate_treasure_chest_block',
  'emerald_coin_pile',
  'pharaoh_hieroglyph_stone',
  'sun_disk_lantern',
  'turquoise_scarab_tile',
  'panda_plush_block',
  'paper_lantern_gold',
  'jade_bamboo_tile',
  'haunted_purple_brick',
  'soul_lantern_block',
  'honeycomb_gold_block',
  'nectar_glow_block',
  'marble_olympus_pillar',
  'lightning_coil_block',
  'amethyst_geode_block',
  'prism_crystal_lamp'
]);

const NATURE_IDS = new Set([
  'leaves',
  'birch_leaves',
  'spruce_leaves',
  'jungle_leaves',
  'acacia_leaves',
  'dark_oak_leaves',
  'golden_leaves',
  'festive_tree_leaves',
  'oak_sapling',
  'birch_sapling',
  'spruce_sapling',
  'sakura_sapling',
  'aether_sapling',
  'wheat_seeds',
  'pumpkin_seeds',
  'melon_seeds',
  'bone_meal',
  'carrot',
  'potato',
  'tall_grass',
  'poppy',
  'dandelion',
  'sugar_cane',
  'pumpkin',
  'melon_block',
  'farmland',
  'cactus',
  'mycelium',
  'podzol',
  'red_sand',
  'cobweb',
  'brown_mushroom_block',
  'red_mushroom_block',
  'water_bucket',
  'lava_bucket'
]);

const FUNCTIONAL_AND_SPAWN_IDS = new Set([
  'bed_red',
  'bed_blue',
  'bed_white',
  'chest',
  'ender_chest',
  'crafting_table',
  'furnace',
  'dispenser',
  'dropper',
  'hopper',
  'observer',
  'piston',
  'sticky_piston',
  'note_block',
  'redstone_lamp',
  'beacon',
  'mob_spawner',
  'end_portal_frame',
  'command_block',
  'cake',
  'jukebox',
  'enchanting_table',
  'anvil',
  'tnt',
  'torch',
  'bucket',
  'flint_and_steel',
  'sponge',
  'slime_block',
  'oak_boat',
  'birch_boat',
  'spruce_boat',
  'red_sports_car',
  'blue_police_car',
  'luxury_cruise_ship',
  'yacht_speedboat',
  'buoy_beacon_block',
  'bounce_pad_block',
  'speed_boost_pad',
  'confetti_party_block',
  'bumper_kart',
  'party_popper',
  'moon_rover',
  'healing_crystal_block',
  'levitation_cloud_pad',
  'magic_broom',
  'marshmallow_bounce_block',
  'steam_vent_pad',
  'slippery_glacier_pad',
  'ship_cannon_block',
  'cobweb_trap_carpet',
  'pollen_carpet_pad',
  'storm_cloud_pad',
  'crystal_healing_tile'
]);

// Authentic Bedrock Classic Stone UI Bevel Tokens
const BEDROCK_PANEL_STYLE: React.CSSProperties = {
  boxShadow: 'inset 2px 2px 0 #ffffff, inset -2px -2px 0 #555555'
};

const BEDROCK_HEADER_BTN_STYLE: React.CSSProperties = {
  boxShadow: 'inset 1.5px 1.5px 0 #ffffff, inset -1.5px -1.5px 0 #555555'
};

const BEDROCK_SLOT_STYLE: React.CSSProperties = {
  boxShadow: 'inset 2px 2px 0 #373737, inset -2px -2px 0 #ffffff'
};

const BEDROCK_WELL_STYLE: React.CSSProperties = {
  boxShadow: 'inset 2px 2px 0 #373737, inset -2px -2px 0 #dcdcdc'
};

const BEDROCK_VIEWPORT_STYLE: React.CSSProperties = {
  boxShadow: 'inset 2px 2px 0 #1b1b1b, inset -2px -2px 0 #ffffff'
};

// Check whether a recipe fits cleanly inside a 2x2 grid and does not require a 3x3 bench
function fitsIn2x2Grid(recipe: Recipe): boolean {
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

// Expand a 2x2-compatible recipe into a 4-slot [0,1,2,3] template
function get2x2Template(recipe: Recipe): (string | null)[] {
  const out: (string | null)[] = [null, null, null, null];
  if (recipe.pattern && recipe.key) {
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
    if (maxR !== -1 && maxR - minR + 1 <= 2 && maxC - minC + 1 <= 2) {
      for (let r = 0; r <= maxR - minR; r++) {
        for (let c = 0; c <= maxC - minC; c++) {
          const ch = pat[minR + r]?.[minC + c] || ' ';
          if (ch !== ' ' && recipe.key[ch]) {
            out[r * 2 + c] = recipe.key[ch];
          }
        }
      }
      return out;
    }
  }
  let idx = 0;
  for (const ing of recipe.ingredients) {
    if (idx < 4) {
      out[idx++] = ing.id;
    }
  }
  return out;
}

// Armor / Offhand pixel silhouettes
const ArmorSilhouette: React.FC<{ slotType: 'helmet' | 'chest' | 'leggings' | 'boots' | 'shield' }> = ({
  slotType
}) => {
  if (slotType === 'helmet') {
    return (
      <svg viewBox="0 0 16 16" className="h-6 w-6 opacity-45 pointer-events-none" shapeRendering="crispEdges">
        <path fill="#4a4a4a" d="M4 3h8v1h1v7h-2V7H5v4H3V4h1V3zm2 2h4v1H6V5z" />
      </svg>
    );
  }
  if (slotType === 'chest') {
    return (
      <svg viewBox="0 0 16 16" className="h-6 w-6 opacity-45 pointer-events-none" shapeRendering="crispEdges">
        <path fill="#4a4a4a" d="M2 3h4v1h4V3h4v5h-2v5H4V8H2V3zm4 2v2h4V5H6z" />
      </svg>
    );
  }
  if (slotType === 'leggings') {
    return (
      <svg viewBox="0 0 16 16" className="h-6 w-6 opacity-45 pointer-events-none" shapeRendering="crispEdges">
        <path fill="#4a4a4a" d="M3 2h10v4h-1v7H9V7H7v6H4V6H3V2z" />
      </svg>
    );
  }
  if (slotType === 'boots') {
    return (
      <svg viewBox="0 0 16 16" className="h-6 w-6 opacity-45 pointer-events-none" shapeRendering="crispEdges">
        <path fill="#4a4a4a" d="M3 5h3v4h1v3H2v-2h1V5zm7 0h3v5h1v2H9V9h1V5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="h-6 w-6 opacity-45 pointer-events-none" shapeRendering="crispEdges">
      <path fill="#4a4a4a" d="M3 2h10v6h-1v3h-1v2H9v1H7v-1H5v-2H4V8H3V2zm2 2v4h1v2h4V8h1V4H5z" />
    </svg>
  );
};

// Classic Pixel Switch matching Bedrock Edition green toggle switches
const BedrockToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    className="flex items-center gap-1.5 text-[11px] font-bold text-[#353535] whitespace-nowrap shrink-0"
  >
    <span>{label}</span>
    <span
      className={`relative inline-flex h-5 w-9 items-center border border-black transition-colors ${
        checked ? 'bg-[#3c8527]' : 'bg-[#6b6b6b]'
      }`}
      style={{
        boxShadow: 'inset 1px 1px 0 rgba(0,0,0,0.45), inset -1px -1px 0 rgba(255,255,255,0.2)'
      }}
    >
      <span
        className={`inline-block h-3.5 w-3.5 bg-[#e6e6e6] border border-black transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0.5'
        }`}
        style={{
          boxShadow: 'inset 1px 1px 0 #ffffff, inset -1px -1px 0 #777777'
        }}
      />
    </span>
  </button>
);

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  onClose,
  inventory,
  onUpdateInventory,
  armor = EMPTY_ARMOR_SLOTS,
  onUpdateArmor,
  gameMode,
  skinId = 'steve',
  onItemCrafted,
  onOpenRecipeGuide,
  educationMode = false
}) => {
  const { tr } = useTr();
  // Interactive cursor-held stack
  const [heldItem, setHeldItem] = useState<InventoryItem | null>(null);

  // 2x2 Survival Crafting Grid [0,1,2,3]
  const [craftGrid, setCraftGrid] = useState<(InventoryItem | null)[]>([null, null, null, null]);

  // Offhand Slot (temporary helper slot returned to backpack on close)
  const [offhandSlot, setOffhandSlot] = useState<InventoryItem | null>(null);

  // Bedrock Dual-Pane / Layout Mode
  const [layoutMode, setLayoutMode] = useState<BedrockLayoutMode>('split');
  const [bedrockTab, setBedrockTab] = useState<BedrockTabId>('all');

  // Filter / Search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyCraftable, setOnlyCraftable] = useState<boolean>(false);
  const [quickDirectSend, setQuickDirectSend] = useState<boolean>(true);
  const [previewRecipe, setPreviewRecipe] = useState<Recipe | null>(null);

  // Hover Tooltip + Floating Cursor coordinates
  const [hoveredInfo, setHoveredInfo] = useState<{
    item: Omit<InventoryItem, 'count'> & { count?: number };
    subtitle?: string;
  } | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: -999, y: -999 });
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [modRevision, setModRevision] = useState<number>(0);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const bump = () => setModRevision((n) => n + 1);
    window.addEventListener('mods_updated', bump);
    window.addEventListener('festival_updated', bump);
    window.addEventListener('marketplace_updated', bump);
    return () => {
      window.removeEventListener('mods_updated', bump);
      window.removeEventListener('festival_updated', bump);
      window.removeEventListener('marketplace_updated', bump);
    };
  }, []);

  const totalArmorDefense = useMemo(() => {
    let sum = 0;
    for (const s of armor) {
      if (s && typeof s.defense === 'number') sum += s.defense;
    }
    return Math.min(20, sum);
  }, [armor]);

  // Reset layout default cleanly when modal opens or mode switches
  useEffect(() => {
    if (isOpen) {
      setLayoutMode('split');
    }
  }, [isOpen, gameMode]);

  // Map 2x2 craftGrid into 3x3 array to reuse matchCraftingGrid accurately
  const matched2x2Recipe = useMemo(() => {
    const padded: (InventoryItem | null)[] = [
      craftGrid[0],
      craftGrid[1],
      null,
      craftGrid[2],
      craftGrid[3],
      null,
      null,
      null,
      null
    ];
    const match = matchCraftingGrid(padded);
    if (!match || match.requiresTable) return null;
    return match;
  }, [craftGrid]);

  const ghost2x2Template = useMemo(() => {
    if (!previewRecipe || matched2x2Recipe) return [null, null, null, null] as (string | null)[];
    if (!fitsIn2x2Grid(previewRecipe)) return [null, null, null, null] as (string | null)[];
    return get2x2Template(previewRecipe);
  }, [previewRecipe, matched2x2Recipe]);

  const combinedSurvivalPool = useMemo(() => {
    return [...inventory, ...craftGrid];
  }, [inventory, craftGrid]);

  // Helper to safely return temporary items (heldItem, craftGrid, offhand) back into inventory
  const restoreTemporaryItems = useCallback(
    (baseInv: (InventoryItem | null)[]) => {
      let nextInv = baseInv.map((s) => (s ? { ...s } : null));
      const extras: (InventoryItem | null)[] = [
        ...(gameMode === 'survival' ? [heldItem] : []),
        ...craftGrid,
        offhandSlot
      ];
      for (const ex of extras) {
        if (ex && ex.count > 0) {
          const added = addItemToInventoryArray(nextInv, ex.id, ex.count);
          if (added.success) {
            nextInv = added.inventory;
          }
        }
      }
      return nextInv;
    },
    [gameMode, heldItem, craftGrid, offhandSlot]
  );

  const handleSafeClose = useCallback(() => {
    const hasTemp =
      (gameMode === 'survival' && heldItem !== null) ||
      craftGrid.some((s) => s !== null && s.count > 0) ||
      offhandSlot !== null;

    if (hasTemp) {
      const restored = restoreTemporaryItems(inventory);
      onUpdateInventory(restored);
    }
    setHeldItem(null);
    setCraftGrid([null, null, null, null]);
    setOffhandSlot(null);
    setHoveredInfo(null);
    setPreviewRecipe(null);
    onClose();
  }, [
    gameMode,
    heldItem,
    craftGrid,
    offhandSlot,
    restoreTemporaryItems,
    inventory,
    onUpdateInventory,
    onClose
  ]);

  useEffect(() => {
    if (!statusNotice) return;
    const t = window.setTimeout(() => setStatusNotice(null), 2200);
    return () => window.clearTimeout(t);
  }, [statusNotice]);

  useEffect(() => {
    if (!isOpen) {
      setHeldItem(null);
      setHoveredInfo(null);
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundManager.playButtonClick();
        handleSafeClose();
        return;
      }
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      if (e.code === 'KeyE') {
        e.preventDefault();
        e.stopPropagation();
        soundManager.playButtonClick();
        handleSafeClose();
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isOpen, handleSafeClose]);

  // Map Bedrock tab to creative items
  const filteredCreativeItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allItems = Object.values(ITEM_DEFINITIONS).filter(
      (item) =>
        (educationMode || !EDUCATION_ITEM_IDS.has(item.id)) &&
        (!item.requiredMod || isModEnabled(item.requiredMod)) &&
        isEventBlockClaimed(item.id)
    );

    return allItems.filter((item) => {
      if (q) {
        const matchText =
          item.name.toLowerCase().includes(q) ||
          tr(item.name).toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q);
        if (!matchText) return false;
      }
      if (bedrockTab === 'all') return true;
      if (bedrockTab === 'education') {
        return educationMode && EDUCATION_ITEM_IDS.has(item.id);
      }
      if (bedrockTab === 'construction') {
        return CONSTRUCTION_IDS.has(item.id) || (item.type === 'block' && !NATURE_IDS.has(item.id) && !FUNCTIONAL_AND_SPAWN_IDS.has(item.id));
      }
      if (bedrockTab === 'equipment') {
        return item.type === 'tool' || item.type === 'armor';
      }
      if (bedrockTab === 'nature') {
        return NATURE_IDS.has(item.id) || item.id.endsWith('_sapling') || item.type === 'spawn_egg';
      }
      if (bedrockTab === 'items') {
        return (
          item.type === 'material' ||
          FUNCTIONAL_AND_SPAWN_IDS.has(item.id) ||
          item.id.endsWith('_boat') ||
          item.id === 'red_sports_car' ||
          item.id === 'blue_police_car' ||
          item.id === 'luxury_cruise_ship' ||
          item.id === 'yacht_speedboat' ||
          item.id === 'bumper_kart' ||
          item.id === 'moon_rover' ||
          item.id === 'magic_broom'
        );
      }
      return true;
    });
  }, [bedrockTab, searchQuery, educationMode, tr, modRevision]);

  // Map Bedrock tab to Survival recipes
  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (!educationMode && EDUCATION_ITEM_IDS.has(r.result.id)) {
        return false;
      }
      if (r.requiredMod && !isModEnabled(r.requiredMod)) {
        return false;
      }
      if (onlyCraftable && !canCraft(r, combinedSurvivalPool)) return false;

      if (bedrockTab === 'construction') {
        if (r.category !== 'blocks' && r.category !== 'decor') return false;
      } else if (bedrockTab === 'equipment') {
        if (r.category !== 'tools') return false;
      } else if (bedrockTab === 'nature') {
        if (r.category !== 'survival' && !NATURE_IDS.has(r.result.id)) return false;
      } else if (bedrockTab === 'items') {
        if (r.category !== 'materials' && r.category !== 'survival') return false;
      } else if (bedrockTab === 'education') {
        if (!EDUCATION_ITEM_IDS.has(r.result.id)) return false;
      }

      if (q) {
        const matchName =
          r.name.toLowerCase().includes(q) ||
          tr(r.name).toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          tr(r.description).toLowerCase().includes(q);
        const matchIng = r.ingredients.some((ing) => {
          const rawName = ITEM_DEFINITIONS[ing.id]?.name || ing.id;
          return rawName.toLowerCase().includes(q) || tr(rawName).toLowerCase().includes(q);
        });
        if (!matchName && !matchIng) return false;
      }
      return true;
    });
  }, [bedrockTab, onlyCraftable, searchQuery, combinedSurvivalPool, educationMode, tr, modRevision]);

  if (!isOpen) return null;

  // Render crisp isometric block / 16x16 pixel item icon
  const renderItemBadge = (
    item: Omit<InventoryItem, 'count'> & { count?: number },
    size: 'sm' | 'md' = 'md'
  ) => {
    return <ItemIcon item={item} size={size} />;
  };

  // Generic stack interaction logic
  const interactWithMutableSlot = (
    e: React.MouseEvent,
    currentSlot: InventoryItem | null,
    commitSlot: (next: InventoryItem | null) => void,
    options?: { isShiftMoveHandler?: () => boolean }
  ) => {
    if (e.button === 2) return;

    if (e.shiftKey && currentSlot && options?.isShiftMoveHandler) {
      if (options.isShiftMoveHandler()) {
        soundManager.playButtonClick();
        return;
      }
    }

    if (!heldItem) {
      if (!currentSlot) return;
      setHeldItem({ ...currentSlot });
      commitSlot(null);
      soundManager.playButtonClick();
      return;
    }

    if (!currentSlot) {
      commitSlot({ ...heldItem });
      setHeldItem(null);
      soundManager.playButtonClick();
      return;
    }

    if (currentSlot.id === heldItem.id && currentSlot.count < currentSlot.maxStack) {
      const space = currentSlot.maxStack - currentSlot.count;
      const transfer = Math.min(space, heldItem.count);
      commitSlot({ ...currentSlot, count: currentSlot.count + transfer });
      if (heldItem.count - transfer <= 0) {
        setHeldItem(null);
      } else {
        setHeldItem({ ...heldItem, count: heldItem.count - transfer });
      }
      soundManager.playButtonClick();
      return;
    }

    const prev = { ...currentSlot };
    commitSlot({ ...heldItem });
    setHeldItem(prev);
    soundManager.playButtonClick();
  };

  const rightClickMutableSlot = (
    e: React.MouseEvent,
    currentSlot: InventoryItem | null,
    commitSlot: (next: InventoryItem | null) => void
  ) => {
    e.preventDefault();
    if (!heldItem) {
      if (!currentSlot) return;
      if (currentSlot.count === 1) {
        setHeldItem({ ...currentSlot });
        commitSlot(null);
      } else {
        const take = Math.ceil(currentSlot.count / 2);
        const remain = currentSlot.count - take;
        setHeldItem({ ...currentSlot, count: take });
        commitSlot({ ...currentSlot, count: remain });
      }
      soundManager.playButtonClick();
      return;
    }

    if (!currentSlot) {
      commitSlot({ ...heldItem, count: 1 });
      if (heldItem.count <= 1) {
        setHeldItem(null);
      } else {
        setHeldItem({ ...heldItem, count: heldItem.count - 1 });
      }
      soundManager.playButtonClick();
    } else if (currentSlot.id === heldItem.id && currentSlot.count < currentSlot.maxStack) {
      commitSlot({ ...currentSlot, count: currentSlot.count + 1 });
      if (heldItem.count <= 1) {
        setHeldItem(null);
      } else {
        setHeldItem({ ...heldItem, count: heldItem.count - 1 });
      }
      soundManager.playButtonClick();
    }
  };

  const quickTransferInventorySlot = (slotIdx: number): boolean => {
    const src = inventory[slotIdx];
    if (!src) return false;

    const targetArmorIdx = getArmorSlotIndex(src);
    if (targetArmorIdx >= 0 && onUpdateArmor) {
      const nextArmor = armor.map((s) => (s ? { ...s } : null));
      const nextInv = inventory.map((s) => (s ? { ...s } : null));
      const existingArmor = nextArmor[targetArmorIdx];
      nextArmor[targetArmorIdx] = { ...src, count: 1 };
      nextInv[slotIdx] = existingArmor ? { ...existingArmor } : null;
      onUpdateArmor(nextArmor);
      onUpdateInventory(nextInv);
      return true;
    }

    const nextInv = inventory.map((s) => (s ? { ...s } : null));
    let remaining = src.count;
    const targetStart = slotIdx < 9 ? 9 : 0;
    const targetEnd = slotIdx < 9 ? 36 : 9;

    for (let i = targetStart; i < targetEnd && remaining > 0; i++) {
      const target = nextInv[i];
      if (target && target.id === src.id && target.count < target.maxStack) {
        const add = Math.min(target.maxStack - target.count, remaining);
        target.count += add;
        remaining -= add;
      }
    }

    for (let i = targetStart; i < targetEnd && remaining > 0; i++) {
      if (!nextInv[i]) {
        nextInv[i] = { ...src, count: remaining };
        remaining = 0;
        break;
      }
    }

    if (remaining === src.count) return false;
    if (remaining <= 0) {
      nextInv[slotIdx] = null;
    } else {
      nextInv[slotIdx] = { ...src, count: remaining };
    }
    onUpdateInventory(nextInv);
    return true;
  };

  const handleArmorSlotClick = (e: React.MouseEvent, armorIdx: number) => {
    if (e.button === 2) return;
    const currentSlot = armor[armorIdx] || null;

    if (e.shiftKey && currentSlot) {
      const added = addItemToInventoryArray(inventory, currentSlot.id, currentSlot.count);
      if (!added.success) {
        setStatusNotice(tr('背包空間不足，無法卸下盔甲'));
        return;
      }
      const nextArmor = armor.map((s) => (s ? { ...s } : null));
      nextArmor[armorIdx] = null;
      onUpdateInventory(added.inventory);
      onUpdateArmor?.(nextArmor);
      soundManager.playButtonClick();
      return;
    }

    if (heldItem && getArmorSlotIndex(heldItem) !== armorIdx) {
      const slotNames = [tr('頭盔'), tr('胸甲'), tr('護腿'), tr('靴子')];
      setStatusNotice(tr('此欄位僅能裝備【{slot}】', { slot: slotNames[armorIdx] }));
      return;
    }

    interactWithMutableSlot(e, currentSlot, (nextSlot) => {
      const nextArmor = armor.map((s) => (s ? { ...s } : null));
      nextArmor[armorIdx] = nextSlot;
      onUpdateArmor?.(nextArmor);
    });
  };

  const handleArmorSlotRightClick = (e: React.MouseEvent, armorIdx: number) => {
    e.preventDefault();
    if (heldItem && getArmorSlotIndex(heldItem) !== armorIdx) {
      const slotNames = [tr('頭盔'), tr('胸甲'), tr('護腿'), tr('靴子')];
      setStatusNotice(tr('此欄位僅能裝備【{slot}】', { slot: slotNames[armorIdx] }));
      return;
    }
    rightClickMutableSlot(e, armor[armorIdx] || null, (nextSlot) => {
      const nextArmor = armor.map((s) => (s ? { ...s } : null));
      nextArmor[armorIdx] = nextSlot;
      onUpdateArmor?.(nextArmor);
    });
  };

  const handleInventorySlotClick = (e: React.MouseEvent, actualIdx: number) => {
    interactWithMutableSlot(
      e,
      inventory[actualIdx],
      (nextSlot) => {
        const nextInv = inventory.map((s) => (s ? { ...s } : null));
        nextInv[actualIdx] = nextSlot;
        onUpdateInventory(nextInv);
      },
      { isShiftMoveHandler: () => quickTransferInventorySlot(actualIdx) }
    );
  };

  const handleInventorySlotRightClick = (e: React.MouseEvent, actualIdx: number) => {
    rightClickMutableSlot(e, inventory[actualIdx], (nextSlot) => {
      const nextInv = inventory.map((s) => (s ? { ...s } : null));
      nextInv[actualIdx] = nextSlot;
      onUpdateInventory(nextInv);
    });
  };

  const handleCraftSlotClick = (e: React.MouseEvent, idx: number) => {
    interactWithMutableSlot(e, craftGrid[idx], (nextSlot) => {
      const next = craftGrid.map((s) => (s ? { ...s } : null));
      next[idx] = nextSlot;
      setCraftGrid(next);
    });
  };

  const handleCraftSlotRightClick = (e: React.MouseEvent, idx: number) => {
    rightClickMutableSlot(e, craftGrid[idx], (nextSlot) => {
      const next = craftGrid.map((s) => (s ? { ...s } : null));
      next[idx] = nextSlot;
      setCraftGrid(next);
    });
  };

  const handleCraftOutputClick = (e: React.MouseEvent) => {
    if (!matched2x2Recipe) return;
    const resDef = ITEM_DEFINITIONS[matched2x2Recipe.result.id];
    if (!resDef) return;

    const consumeOneCraft = (gridState: (InventoryItem | null)[]): (InventoryItem | null)[] => {
      const next = gridState.map((s) => (s ? { ...s } : null));
      if (matched2x2Recipe.pattern) {
        for (let i = 0; i < 4; i++) {
          if (next[i]) {
            next[i]!.count -= 1;
            if (next[i]!.count <= 0) next[i] = null;
          }
        }
      } else {
        for (const ing of matched2x2Recipe.ingredients) {
          let need = ing.count;
          for (let i = 0; i < 4 && need > 0; i++) {
            const slot = next[i];
            if (slot && slot.id === ing.id) {
              const take = Math.min(slot.count, need);
              slot.count -= take;
              need -= take;
              if (slot.count <= 0) next[i] = null;
            }
          }
        }
      }
      return next;
    };

    if (e.shiftKey) {
      let currentGrid = craftGrid.map((s) => (s ? { ...s } : null));
      let currentInv = inventory.map((s) => (s ? { ...s } : null));
      let craftedBatches = 0;

      while (craftedBatches < 64) {
        const padded: (InventoryItem | null)[] = [
          currentGrid[0],
          currentGrid[1],
          null,
          currentGrid[2],
          currentGrid[3],
          null,
          null,
          null,
          null
        ];
        const m = matchCraftingGrid(padded);
        if (!m || m.id !== matched2x2Recipe.id) break;
        const added = addItemToInventoryArray(
          currentInv,
          matched2x2Recipe.result.id,
          matched2x2Recipe.result.count
        );
        if (!added.success) break;
        currentInv = added.inventory;
        currentGrid = consumeOneCraft(currentGrid);
        craftedBatches++;
      }

      if (craftedBatches > 0) {
        setCraftGrid(currentGrid);
        onUpdateInventory(currentInv);
        onItemCrafted?.(
          matched2x2Recipe.result.id,
          matched2x2Recipe.result.count * craftedBatches
        );
        soundManager.playCraftSuccess();
      } else {
        setStatusNotice(tr('背包空間不足'));
      }
      return;
    }

    const yieldCount = matched2x2Recipe.result.count;
    if (!heldItem) {
      setHeldItem({ ...resDef, count: yieldCount });
      setCraftGrid(consumeOneCraft(craftGrid));
      onItemCrafted?.(matched2x2Recipe.result.id, yieldCount);
      soundManager.playCraftSuccess();
    } else if (
      heldItem.id === matched2x2Recipe.result.id &&
      heldItem.count + yieldCount <= heldItem.maxStack
    ) {
      setHeldItem({ ...heldItem, count: heldItem.count + yieldCount });
      setCraftGrid(consumeOneCraft(craftGrid));
      onItemCrafted?.(matched2x2Recipe.result.id, yieldCount);
      soundManager.playCraftSuccess();
    }
  };

  // Fill 2x2 crafting grid when user clicks a recipe in the Bedrock Recipe Book
  const handleSelectBookRecipe = (recipe: Recipe) => {
    setPreviewRecipe(recipe);

    if (!fitsIn2x2Grid(recipe)) {
      soundManager.playButtonClick();
      setStatusNotice(tr('「{name}」需先放置【工作台】，右鍵點擊開啟 3×3 合成', { name: tr(recipe.name) }));
      return;
    }

    let workingInv = inventory.map((s) => (s ? { ...s } : null));
    for (let i = 0; i < 4; i++) {
      const g = craftGrid[i];
      if (g && g.count > 0) {
        const added = addItemToInventoryArray(workingInv, g.id, g.count);
        if (added.success) workingInv = added.inventory;
      }
    }

    const nextGrid: (InventoryItem | null)[] = [null, null, null, null];
    if (!canCraft(recipe, workingInv)) {
      setCraftGrid(nextGrid);
      onUpdateInventory(workingInv);
      soundManager.playButtonClick();
      return;
    }

    const template = get2x2Template(recipe);
    if (recipe.pattern && recipe.key) {
      for (let i = 0; i < 4; i++) {
        const reqId = template[i];
        if (!reqId) continue;
        for (let s = 0; s < workingInv.length; s++) {
          const slot = workingInv[s];
          if (slot && slot.id === reqId && slot.count > 0) {
            slot.count -= 1;
            if (slot.count <= 0) workingInv[s] = null;
            const def = ITEM_DEFINITIONS[reqId];
            nextGrid[i] = { ...def, count: 1 };
            break;
          }
        }
      }
    } else {
      let ptr = 0;
      for (const ing of recipe.ingredients) {
        let rem = ing.count;
        const def = ITEM_DEFINITIONS[ing.id];
        if (!def || ptr >= 4) continue;
        for (let s = 0; s < workingInv.length && rem > 0; s++) {
          const slot = workingInv[s];
          if (slot && slot.id === ing.id && slot.count > 0) {
            const take = Math.min(slot.count, rem);
            slot.count -= take;
            rem -= take;
            if (slot.count <= 0) workingInv[s] = null;
            if (nextGrid[ptr]) nextGrid[ptr]!.count += take;
            else nextGrid[ptr] = { ...def, count: take };
          }
        }
        ptr++;
      }
    }

    setCraftGrid(nextGrid);
    onUpdateInventory(workingInv);
    soundManager.playButtonClick();
  };

  // Creative catalog item click
  const handleCreativeCatalogClick = (e: React.MouseEvent, itemId: string) => {
    const def = ITEM_DEFINITIONS[itemId];
    if (!def) return;
    const countToGive = def.maxStack > 1 ? 64 : 1;

    if (e.shiftKey || quickDirectSend) {
      const added = addItemToInventoryArray(inventory, itemId, countToGive);
      if (added.success) {
        onUpdateInventory(added.inventory);
        soundManager.playCraftSuccess();
      } else {
        setStatusNotice(tr('快捷欄與背包已滿'));
      }
      return;
    }

    if (heldItem && heldItem.id === itemId) {
      setHeldItem({ ...heldItem, count: Math.min(heldItem.maxStack, heldItem.count + 1) });
    } else {
      setHeldItem({ ...def, count: countToGive });
    }
    soundManager.playButtonClick();
  };

  const handleCreativeCatalogDoubleClick = (itemId: string) => {
    const def = ITEM_DEFINITIONS[itemId];
    if (!def) return;
    const countToGive = def.maxStack > 1 ? 64 : 1;
    const added = addItemToInventoryArray(inventory, itemId, countToGive);
    if (added.success) {
      setHeldItem(null);
      onUpdateInventory(added.inventory);
      soundManager.playCraftSuccess();
    }
  };

  const handleTrashSlotClick = (e: React.MouseEvent) => {
    if (gameMode !== 'creative') return;
    if (e.shiftKey) {
      onUpdateInventory(new Array(36).fill(null));
      setHeldItem(null);
      soundManager.playButtonClick();
      setStatusNotice(tr('已清空所有物品欄'));
      return;
    }
    if (heldItem) {
      setHeldItem(null);
      soundManager.playButtonClick();
    }
  };

  const handleClearInventory = () => {
    if (gameMode !== 'creative') return;
    onUpdateInventory(new Array(36).fill(null));
    setHeldItem(null);
    onUpdateArmor?.([null, null, null, null]);
    setOffhandSlot(null);
    soundManager.playButtonClick();
    setStatusNotice(tr('已清空背包'));
  };

  const mainSlots = inventory.slice(9, 36).map((item, offset) => ({ item, actualIdx: 9 + offset }));
  const hotbarSlots = inventory.slice(0, 9).map((item, offset) => ({ item, actualIdx: offset }));

  const bedrockTabs: { id: BedrockTabId; icon: string; label: string }[] = [
    { id: 'construction', icon: '🧱', label: tr('建築') },
    { id: 'equipment', icon: '⚔️', label: tr('裝備') },
    { id: 'items', icon: '🍎', label: tr('物品') },
    { id: 'nature', icon: '🌿', label: tr('自然') },
    ...(educationMode ? [{ id: 'education' as BedrockTabId, icon: '🎓', label: tr('教育') }] : []),
    { id: 'all', icon: '🔍', label: tr('全部') }
  ];

  const showLeftCatalog = layoutMode !== 'inventory_only';
  const showRightBackpack = layoutMode !== 'catalog_only';

  const tooltipX = Math.min(
    cursorPos.x + 14,
    (typeof window !== 'undefined' ? window.innerWidth : 1024) - 220
  );
  const tooltipY = Math.max(8, cursorPos.y - 36);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 pt-safe pb-safe font-mono select-none overflow-y-auto"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* BEDROCK OUTER CONTAINER (Left Protruding Tabs + Main Stone Frame) */}
      <div className="relative flex flex-col md:flex-row items-center md:items-stretch justify-center max-w-full my-auto">
        {/* ============================================================
            BEDROCK DESKTOP OUTER LEFT CATEGORY TABS
            ============================================================ */}
        {showLeftCatalog && (
          <div className="hidden md:flex flex-col gap-1 -mr-[2px] pt-11 relative z-10 shrink-0">
            {bedrockTabs.map((tab) => {
              const active = bedrockTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={tab.label}
                  onClick={() => {
                    soundManager.playButtonClick();
                    setBedrockTab(tab.id);
                  }}
                  className={`flex items-center justify-center gap-1.5 border-2 border-r-0 border-[#1b1b1b] transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#c6c6c6] w-[66px] h-11 pr-1 text-[#222222] font-black'
                      : 'bg-[#8b8b8b] w-[58px] ml-2 h-10 text-stone-100 hover:bg-[#a0a0a0]'
                  }`}
                  style={{
                    boxShadow: active
                      ? 'inset 2px 2px 0 #ffffff, inset 0 -2px 0 #555555'
                      : 'inset 2px 2px 0 #b0b0b0, inset 0 -2px 0 #555555'
                  }}
                >
                  <span className="text-base leading-none">{tab.icon}</span>
                  <span className="text-[10px] tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* ============================================================
            BEDROCK CLASSIC #c6c6c6 UNIFIED WINDOW FRAME
            ============================================================ */}
        <div
          className={`bg-[#c6c6c6] border-2 border-[#1b1b1b] text-[#353535] flex flex-col max-h-[92vh] ${
            layoutMode === 'split'
              ? 'w-full max-w-[880px]'
              : 'w-full max-w-[460px]'
          }`}
          style={BEDROCK_PANEL_STYLE}
        >
          {/* BEDROCK TOP HEADER BAR */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b-2 border-[#8b8b8b] bg-[#d0d0d0]">
            {/* Left: Bedrock 3-Mode Layout Switcher */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setLayoutMode('catalog_only');
                }}
                title={gameMode === 'creative' ? tr('僅顯示創造目錄') : tr('僅顯示合成配方書')}
                className={`h-7 px-2 border border-[#1b1b1b] flex items-center gap-1 text-[11px] font-black whitespace-nowrap shrink-0 transition-colors ${
                  layoutMode === 'catalog_only'
                    ? 'bg-[#3c8527] text-white'
                    : 'bg-[#c6c6c6] text-[#353535] hover:bg-[#dcdcdc]'
                }`}
                style={layoutMode === 'catalog_only' ? undefined : BEDROCK_HEADER_BTN_STYLE}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {gameMode === 'creative' ? tr('目錄') : tr('配方書')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setLayoutMode('split');
                }}
                title={tr('基岩版雙欄檢視')}
                className={`h-7 px-2 border border-[#1b1b1b] flex items-center gap-1 text-[11px] font-black whitespace-nowrap shrink-0 transition-colors ${
                  layoutMode === 'split'
                    ? 'bg-[#3c8527] text-white'
                    : 'bg-[#c6c6c6] text-[#353535] hover:bg-[#dcdcdc]'
                }`}
                style={layoutMode === 'split' ? undefined : BEDROCK_HEADER_BTN_STYLE}
              >
                <Columns2 className="h-3.5 w-3.5" />
                <span>{tr('雙欄')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setLayoutMode('inventory_only');
                }}
                title={tr('僅顯示裝備與背包')}
                className={`h-7 px-2 border border-[#1b1b1b] flex items-center gap-1 text-[11px] font-black whitespace-nowrap shrink-0 transition-colors ${
                  layoutMode === 'inventory_only'
                    ? 'bg-[#3c8527] text-white'
                    : 'bg-[#c6c6c6] text-[#353535] hover:bg-[#dcdcdc]'
                }`}
                style={layoutMode === 'inventory_only' ? undefined : BEDROCK_HEADER_BTN_STYLE}
              >
                <Backpack className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tr('背包')}</span>
              </button>
            </div>

            {/* Center Title + Live Unboxed Armor Defense Readout */}
            <div className="flex items-center gap-2 text-xs font-black text-[#2d2d2d]">
              <span>{gameMode === 'creative' ? tr('創造物品欄') : tr('物品欄')}</span>
              <span aria-hidden="true" className="text-[#777777]">·</span>
              <span className="tabular-nums text-[#1e3a8a]">
                🛡️ {totalArmorDefense}/20
              </span>
            </div>

            {/* Right: Recipe Guide Button + Close Button */}
            <div className="flex items-center gap-1.5 shrink-0">
              {onOpenRecipeGuide && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    onOpenRecipeGuide(previewRecipe?.result.id);
                  }}
                  title={tr('開啟完整方塊與道具合成表指南')}
                  className="h-7 px-2 bg-[#c6c6c6] border border-[#1b1b1b] flex items-center gap-1 text-[11px] font-black text-[#222222] hover:bg-[#3c8527] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={BEDROCK_HEADER_BTN_STYLE}
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>{tr('合成表指南')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  handleSafeClose();
                }}
                aria-label={tr('關閉物品欄')}
                className="h-7 w-7 bg-[#c6c6c6] border border-[#1b1b1b] flex items-center justify-center text-[#353535] hover:bg-[#c83737] hover:text-white transition-colors shrink-0"
                style={BEDROCK_HEADER_BTN_STYLE}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* MOBILE HORIZONTAL CATEGORY TABS (< md) */}
          {showLeftCatalog && (
            <div className="flex md:hidden items-center gap-1 px-2.5 pt-2 overflow-x-auto no-scrollbar">
              {bedrockTabs.map((tab) => {
                const active = bedrockTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setBedrockTab(tab.id);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 border border-[#1b1b1b] text-[11px] font-black whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#e2e2e2] text-[#222222]'
                        : 'bg-[#999999] text-stone-100'
                    }`}
                    style={BEDROCK_HEADER_BTN_STYLE}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* STATUS NOTICE / MOBILE HELD ITEM STRIP */}
          {(statusNotice || heldItem) && (
            <div className="mx-2.5 mt-2 flex items-center justify-between gap-2 bg-[#2b2b2b] border border-black px-2.5 py-1 text-[11px] text-white">
              {heldItem ? (
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-amber-300 font-bold shrink-0">{tr('手中拿取:')}</span>
                  {renderItemBadge(heldItem, 'sm')}
                  <span className="font-bold truncate">{tr(heldItem.name)}</span>
                  <span className="text-amber-300 font-black tabular-nums">x{heldItem.count}</span>
                </div>
              ) : (
                <span className="text-amber-300 font-bold">{statusNotice}</span>
              )}
              {heldItem && (
                <span className="text-[10px] text-stone-300 shrink-0">{tr('點擊欄位放下')}</span>
              )}
            </div>
          )}

          {/* ============================================================
              BEDROCK SPLIT BODY: LEFT CATALOG/RECIPE PANE + RIGHT INVENTORY PANE
              ============================================================ */}
          <div
            className={`p-2.5 sm:p-3 grid gap-3 overflow-y-auto ${
              layoutMode === 'split'
                ? 'grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]'
                : 'grid-cols-1'
            }`}
          >
            {/* ============================================================
                LEFT PANE: BEDROCK RECIPE BOOK (Survival) / CATALOG (Creative)
                ============================================================ */}
            {showLeftCatalog && (
              <div className="flex flex-col min-w-0 bg-[#b8b8b8] border border-[#6e6e6e] p-2">
                {/* Search Row + Bedrock Green Toggle Switch */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="pointer-events-none absolute top-1/2 left-2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        gameMode === 'creative' ? tr('搜尋方塊與裝備...') : tr('搜尋合成配方...')
                      }
                      className="w-full bg-[#1d1d1d] border border-[#373737] py-1 pr-2 pl-7 text-[11px] text-white placeholder:text-stone-500 focus:outline-none focus:border-white"
                    />
                  </div>

                  {gameMode === 'survival' ? (
                    <BedrockToggleSwitch
                      checked={onlyCraftable}
                      onChange={() => {
                        soundManager.playButtonClick();
                        setOnlyCraftable((prev) => !prev);
                      }}
                      label={tr('可合成')}
                    />
                  ) : (
                    <BedrockToggleSwitch
                      checked={quickDirectSend}
                      onChange={() => {
                        soundManager.playButtonClick();
                        setQuickDirectSend((prev) => !prev);
                      }}
                      label={tr('直入欄')}
                    />
                  )}
                </div>

                {/* Bedrock Sunken Catalog Grid */}
                <div
                  className="flex-1 bg-[#8b8b8b] border border-[#373737] p-1.5 min-h-[220px] max-h-[300px] md:max-h-[340px] overflow-y-auto"
                  style={BEDROCK_WELL_STYLE}
                >
                  {gameMode === 'creative' ? (
                    filteredCreativeItems.length > 0 ? (
                      <div className="grid grid-cols-6 sm:grid-cols-7 md:grid-cols-6 gap-[3px]">
                        {filteredCreativeItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={(e) => handleCreativeCatalogClick(e, item.id)}
                            onDoubleClick={() => handleCreativeCatalogDoubleClick(item.id)}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              const added = addItemToInventoryArray(
                                inventory,
                                item.id,
                                item.maxStack > 1 ? 64 : 1
                              );
                              if (added.success) {
                                onUpdateInventory(added.inventory);
                                soundManager.playCraftSuccess();
                              }
                            }}
                            onMouseEnter={() =>
                              setHoveredInfo({
                                item,
                                subtitle: `${
                                  item.defense ? `${tr('+{n} 盔甲值', { n: item.defense })} · ` : ''
                                }${
                                  quickDirectSend ? tr('左鍵直入背包') : tr('左鍵拿取')
                                } (${item.maxStack > 1 ? 'x64' : 'x1'}) · ${tr('右鍵直入')}`
                              })
                            }
                            onMouseLeave={() => setHoveredInfo(null)}
                            className="relative aspect-square bg-[#8b8b8b] hover:bg-[#a6a6a6] hover:ring-2 hover:ring-inset hover:ring-white/85 flex items-center justify-center transition-colors"
                            style={BEDROCK_SLOT_STYLE}
                          >
                            {renderItemBadge(item, 'md')}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-xs font-bold text-white/80">
                        {tr('找不到符合「{q}」的物品', { q: searchQuery })}
                      </div>
                    )
                  ) : filteredRecipes.length > 0 ? (
                    <div className="grid grid-cols-6 sm:grid-cols-7 md:grid-cols-6 gap-[3px]">
                      {filteredRecipes.map((recipe) => {
                        const resDef = ITEM_DEFINITIONS[recipe.result.id];
                        const craftable = canCraft(recipe, combinedSurvivalPool);
                        const is2x2 = fitsIn2x2Grid(recipe);
                        const isSelected = previewRecipe?.id === recipe.id;

                        return (
                          <button
                            key={recipe.id}
                            type="button"
                            onClick={() => handleSelectBookRecipe(recipe)}
                            onMouseEnter={() => {
                              if (resDef) {
                                setHoveredInfo({
                                  item: resDef,
                                  subtitle: `${recipe.ingredients
                                    .map(
                                      (ing) =>
                                        `${tr(ITEM_DEFINITIONS[ing.id]?.name || ing.id)} x${ing.count}`
                                    )
                                    .join(' · ')}${recipe.requiresTable ? tr(' (需 3×3 工作台)') : ''}`
                                });
                              }
                            }}
                            onMouseLeave={() => setHoveredInfo(null)}
                            className={`relative aspect-square flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'bg-[#6f9c5f] ring-2 ring-inset ring-white'
                                : craftable
                                ? 'bg-[#8b8b8b] hover:bg-[#a6a6a6] hover:ring-2 hover:ring-inset hover:ring-[#b6f2a6]'
                                : 'bg-[#855a5a] opacity-90 hover:bg-[#9c6969]'
                            }`}
                            style={BEDROCK_SLOT_STYLE}
                          >
                            {resDef && renderItemBadge(resDef, 'md')}
                            {!is2x2 && (
                              <span className="absolute top-0 left-0.5 text-[7px] font-black text-amber-200 drop-shadow-[0_1px_1px_black]">
                                3×3
                              </span>
                            )}
                            {recipe.result.count > 1 && (
                              <span className="absolute right-0.5 bottom-0 text-[9px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                                {recipe.result.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs font-bold text-white/80">
                      {tr('目前沒有符合條件的合成配方')}
                    </div>
                  )}
                </div>

                {/* Selected Recipe Ingredient & 3x3 Mini Blueprint Footer (Survival) */}
                {gameMode === 'survival' && previewRecipe && (
                  <div className="mt-2 bg-[#2b2b2b] border border-black px-2 py-1.5 text-[10px] text-stone-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {/* Mini 3x3 pattern matrix preview */}
                      <div className="grid grid-cols-3 gap-[1px] bg-[#1a1a1a] border border-stone-600 p-0.5 shrink-0">
                        {getRecipeGridTemplate(previewRecipe).map((ingId, cellIdx) => {
                          const ingDef = ingId ? ITEM_DEFINITIONS[ingId] : undefined;
                          return (
                            <div
                              key={cellIdx}
                              className="h-4 w-4 bg-[#6e6e6e] flex items-center justify-center overflow-hidden"
                            >
                              {ingDef && <ItemIcon item={ingDef} size="sm" />}
                            </div>
                          );
                        })}
                      </div>

                      <div className="min-w-0">
                        <div className="font-bold text-amber-300 truncate">{tr(previewRecipe.name)}</div>
                        <div className="text-[9px] text-stone-300 truncate tabular-nums">
                          {previewRecipe.ingredients
                            .map(
                              (ing) =>
                                `${tr(ITEM_DEFINITIONS[ing.id]?.name || ing.id)} ${getAvailableCount(
                                  ing.id,
                                  combinedSurvivalPool
                                )}/${ing.count}`
                            )
                            .join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!fitsIn2x2Grid(previewRecipe) && (
                        <span className="bg-[#444444] border border-black px-1.5 py-0.5 text-[9px] font-black text-amber-200 whitespace-nowrap">
                          {tr('需工作台')}
                        </span>
                      )}
                      {onOpenRecipeGuide && (
                        <button
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            onOpenRecipeGuide(previewRecipe.result.id);
                          }}
                          className="bg-[#3c8527] hover:bg-[#499e30] border border-black px-1.5 py-0.5 text-[9px] font-black text-white whitespace-nowrap cursor-pointer"
                        >
                          {tr('詳情')}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================
                RIGHT PANE: PLAYER EQUIPMENT + CRAFTING / TRASH + 36 SLOTS
                ============================================================ */}
            {showRightBackpack && (
              <div className="flex flex-col min-w-0">
                {/* Top Equipment + Crafting Row */}
                <div className="flex items-start justify-between gap-2 sm:gap-3 mb-2.5">
                  {/* Armor 4 Slots + Dark Character Viewport + Offhand */}
                  <div className="flex items-end gap-1.5">
                    <div className="flex flex-col gap-[2px]">
                      {(['helmet', 'chest', 'leggings', 'boots'] as const).map((slotType, aIdx) => {
                        const eqItem = armor[aIdx] || null;
                        const labels = [tr('頭盔欄'), tr('胸甲欄'), tr('護腿欄'), tr('靴子欄')];
                        return (
                          <button
                            key={slotType}
                            type="button"
                            onClick={(e) => handleArmorSlotClick(e, aIdx)}
                            onContextMenu={(e) => handleArmorSlotRightClick(e, aIdx)}
                            onMouseEnter={() =>
                              setHoveredInfo({
                                item: eqItem || {
                                  id: slotType,
                                  name: labels[aIdx],
                                  type: 'material',
                                  maxStack: 1,
                                  iconColor: '#8b8b8b'
                                },
                                subtitle: eqItem
                                  ? tr('+{n} 盔甲值 · 點擊取下 / Shift+點擊卸下', { n: eqItem.defense || 0 })
                                  : tr('裝備對應部位防具')
                              })
                            }
                            onMouseLeave={() => setHoveredInfo(null)}
                            className="relative h-9 w-9 sm:h-10 sm:w-10 bg-[#8b8b8b] hover:bg-[#a2a2a2] hover:ring-2 hover:ring-inset hover:ring-white/80 flex items-center justify-center transition-colors"
                            style={BEDROCK_SLOT_STYLE}
                          >
                            {eqItem ? (
                              <>
                                {renderItemBadge(eqItem, 'md')}
                                {eqItem.count > 1 && (
                                  <span className="absolute right-0.5 bottom-0 text-[10px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                                    {eqItem.count}
                                  </span>
                                )}
                              </>
                            ) : (
                              <ArmorSilhouette slotType={slotType} />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Black 3D Character Viewport */}
                    <div
                      className="relative w-[84px] h-[150px] sm:w-[100px] sm:h-[166px] bg-black border-2 border-[#373737] overflow-hidden shrink-0"
                      style={BEDROCK_VIEWPORT_STYLE}
                    >
                      <Character3DPreview skinId={skinId} variant="inventory" armor={armor} />
                      <div className="pointer-events-none absolute bottom-1 left-1 right-1 flex items-center justify-center">
                        <span className="bg-black/80 px-1.5 py-0.5 text-[9px] font-black text-[#e2e8f0] tabular-nums">
                          🛡️ {totalArmorDefense}/20
                        </span>
                      </div>
                    </div>

                    {/* Offhand Slot */}
                    <button
                      type="button"
                      onClick={(e) =>
                        interactWithMutableSlot(e, offhandSlot, (nextSlot) =>
                          setOffhandSlot(nextSlot)
                        )
                      }
                      onContextMenu={(e) =>
                        rightClickMutableSlot(e, offhandSlot, (nextSlot) =>
                          setOffhandSlot(nextSlot)
                        )
                      }
                      onMouseEnter={() =>
                        setHoveredInfo({
                          item: offhandSlot || {
                            id: 'offhand',
                            name: tr('副手欄'),
                            type: 'material',
                            maxStack: 64,
                            iconColor: '#8b8b8b'
                          },
                          subtitle: offhandSlot ? tr('左鍵拿取 · 右鍵放1個') : tr('可暫存盾牌或火把')
                        })
                      }
                      onMouseLeave={() => setHoveredInfo(null)}
                      className="relative h-9 w-9 sm:h-10 sm:w-10 bg-[#8b8b8b] hover:bg-[#a2a2a2] hover:ring-2 hover:ring-inset hover:ring-white/80 flex items-center justify-center transition-colors shrink-0"
                      style={BEDROCK_SLOT_STYLE}
                    >
                      {offhandSlot ? (
                        <>
                          {renderItemBadge(offhandSlot, 'md')}
                          {offhandSlot.count > 1 && (
                            <span className="absolute right-0.5 bottom-0 text-[10px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                              {offhandSlot.count}
                            </span>
                          )}
                        </>
                      ) : (
                        <ArmorSilhouette slotType="shield" />
                      )}
                    </button>
                  </div>

                  {/* Right Side Top: Survival 2x2 Crafting OR Creative Trash/Clear */}
                  <div className="flex-1 flex flex-col justify-between self-stretch min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-black text-[#404040]">
                        {gameMode === 'creative' ? tr('清除管理') : tr('合成')}
                      </span>
                    </div>

                    {gameMode === 'survival' ? (
                      <>
                        <div className="flex items-center justify-between gap-1 my-auto">
                          <div className="grid grid-cols-2 gap-[2px]">
                            {[0, 1, 2, 3].map((idx) => {
                              const gItem = craftGrid[idx];
                              const ghostId = ghost2x2Template[idx];
                              const ghostDef = !gItem && ghostId ? ITEM_DEFINITIONS[ghostId] : null;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={(e) => handleCraftSlotClick(e, idx)}
                                  onContextMenu={(e) => handleCraftSlotRightClick(e, idx)}
                                  onMouseEnter={() => {
                                    if (gItem) {
                                      setHoveredInfo({
                                        item: gItem,
                                        subtitle: tr('左鍵拿取 · 右鍵放 1 個')
                                      });
                                    } else if (ghostDef) {
                                      setHoveredInfo({
                                        item: ghostDef,
                                        subtitle: tr('配方材料提示')
                                      });
                                    }
                                  }}
                                  onMouseLeave={() => setHoveredInfo(null)}
                                  className="relative h-9 w-9 sm:h-10 sm:w-10 bg-[#8b8b8b] hover:bg-[#a2a2a2] hover:ring-2 hover:ring-inset hover:ring-white/80 flex items-center justify-center transition-colors"
                                  style={BEDROCK_SLOT_STYLE}
                                >
                                  {gItem ? (
                                    <>
                                      {renderItemBadge(gItem, 'md')}
                                      {gItem.count > 1 && (
                                        <span className="absolute right-0.5 bottom-0 text-[10px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                                          {gItem.count}
                                        </span>
                                      )}
                                    </>
                                  ) : ghostDef ? (
                                    <div className="opacity-35">{renderItemBadge(ghostDef, 'md')}</div>
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>

                          <ArrowRight
                            className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 ${
                              matched2x2Recipe ? 'text-[#2e7d32] scale-110' : 'text-[#6e6e6e]'
                            }`}
                          />

                          <button
                            type="button"
                            onClick={handleCraftOutputClick}
                            onMouseEnter={() => {
                              if (matched2x2Recipe) {
                                const def = ITEM_DEFINITIONS[matched2x2Recipe.result.id];
                                if (def) {
                                  setHoveredInfo({
                                    item: { ...def, count: matched2x2Recipe.result.count },
                                    subtitle: tr('點擊合成 · Shift+點擊全部合成')
                                  });
                                }
                              }
                            }}
                            onMouseLeave={() => setHoveredInfo(null)}
                            className={`relative h-10 w-10 sm:h-11 sm:w-11 flex items-center justify-center transition-colors ${
                              matched2x2Recipe
                                ? 'bg-[#8b8b8b] ring-2 ring-[#3c8527] hover:bg-[#a6a6a6] cursor-pointer'
                                : 'bg-[#8b8b8b]'
                            }`}
                            style={BEDROCK_SLOT_STYLE}
                          >
                            {matched2x2Recipe && ITEM_DEFINITIONS[matched2x2Recipe.result.id] && (
                              <>
                                {renderItemBadge(
                                  ITEM_DEFINITIONS[matched2x2Recipe.result.id],
                                  'md'
                                )}
                                {matched2x2Recipe.result.count > 1 && (
                                  <span className="absolute right-0.5 bottom-0 text-[10px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                                    {matched2x2Recipe.result.count}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        </div>

                        <div className="mt-2 text-center text-[10px] font-bold text-[#4f4f4f]">
                          {tr('2×2 隨身合成 · 進階配方需放置工作台')}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-end justify-center gap-2 my-auto">
                        <button
                          type="button"
                          onClick={handleTrashSlotClick}
                          onMouseEnter={() =>
                            setHoveredInfo({
                              item: {
                                id: 'trash',
                                name: tr('毀滅物品'),
                                type: 'material',
                                maxStack: 1,
                                iconColor: '#a84444'
                              },
                              subtitle: heldItem
                                ? tr('點擊銷毀手中物品')
                                : tr('Shift+點擊清空全部背包')
                            })
                          }
                          onMouseLeave={() => setHoveredInfo(null)}
                          className="h-11 w-11 bg-[#a84444] hover:bg-[#c04f4f] flex items-center justify-center text-white transition-colors"
                          style={BEDROCK_SLOT_STYLE}
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>

                        <button
                          type="button"
                          onClick={handleClearInventory}
                          className="w-full h-8 bg-[#c6c6c6] border border-[#1b1b1b] px-2 text-[10px] font-black text-[#333333] hover:bg-[#c83737] hover:text-white transition-colors whitespace-nowrap"
                          style={BEDROCK_HEADER_BTN_STYLE}
                        >
                          {tr('清空背包')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Main Inventory Header */}
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-black text-[#404040]">{tr('物品欄 (27+9)')}</span>
                  <span className="text-[10px] text-[#5c5c5c] truncate">
                    {tr('左鍵移動 · 右鍵拆分 · Shift+點擊穿甲/快移')}
                  </span>
                </div>

                {/* 3x9 Main Storage Grid (slots 9..35) */}
                <div className="grid grid-cols-9 gap-[2px]">
                  {mainSlots.map(({ item, actualIdx }) => (
                    <button
                      key={actualIdx}
                      type="button"
                      onClick={(e) => handleInventorySlotClick(e, actualIdx)}
                      onContextMenu={(e) => handleInventorySlotRightClick(e, actualIdx)}
                      onMouseEnter={() => {
                        if (item) {
                          setHoveredInfo({
                            item,
                            subtitle:
                              item.type === 'armor' && item.defense
                                ? tr('+{n} 盔甲值 · Shift+點擊快速穿戴', { n: item.defense })
                                : item.type === 'tool' && item.damage
                                ? tr('傷害: {n}', { n: item.damage })
                                : item.type === 'spawn_egg'
                                ? tr('右鍵地面召喚生物')
                                : undefined
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredInfo(null)}
                      className="relative aspect-square bg-[#8b8b8b] hover:bg-[#a6a6a6] hover:ring-2 hover:ring-inset hover:ring-white/80 flex items-center justify-center transition-colors"
                      style={BEDROCK_SLOT_STYLE}
                    >
                      {item && (
                        <>
                          {renderItemBadge(item, 'md')}
                          {item.count > 1 && (
                            <span className="absolute right-0.5 bottom-0 text-[10px] sm:text-[11px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                              {item.count}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  ))}
                </div>

                {/* 1x9 Hotbar Row (slots 0..8) separated by Bedrock spacing */}
                <div className="mt-2 pt-2 border-t border-[#999999] grid grid-cols-9 gap-[2px]">
                  {hotbarSlots.map(({ item, actualIdx }) => (
                    <button
                      key={actualIdx}
                      type="button"
                      onClick={(e) => handleInventorySlotClick(e, actualIdx)}
                      onContextMenu={(e) => handleInventorySlotRightClick(e, actualIdx)}
                      onMouseEnter={() => {
                        if (item) {
                          setHoveredInfo({
                            item,
                            subtitle: `${tr('快捷欄 {n}', { n: actualIdx + 1 })}${
                              item.defense ? ` · ${tr('+{n} 盔甲值', { n: item.defense })}` : ''
                            }${item.damage ? ` · ${tr('傷害: {n}', { n: item.damage })}` : ''}`
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredInfo(null)}
                      className="relative aspect-square bg-[#8b8b8b] hover:bg-[#a6a6a6] hover:ring-2 hover:ring-inset hover:ring-white/80 flex items-center justify-center transition-colors"
                      style={BEDROCK_SLOT_STYLE}
                    >
                      <span className="pointer-events-none absolute top-0 left-0.5 text-[8px] font-bold text-[#3a3a3a] opacity-75">
                        {actualIdx + 1}
                      </span>
                      {item && (
                        <>
                          {renderItemBadge(item, 'md')}
                          {item.count > 1 && (
                            <span className="absolute right-0.5 bottom-0 text-[10px] sm:text-[11px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                              {item.count}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================
          FLOATING CURSOR HELD ITEM (Desktop Mouse)
          ============================================================ */}
      {heldItem && cursorPos.x >= 0 && (
        <div
          className="pointer-events-none fixed z-[75] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: cursorPos.x, top: cursorPos.y }}
        >
          <div className="relative flex h-9 w-9 items-center justify-center">
            {renderItemBadge(heldItem, 'md')}
            {heldItem.count > 1 && (
              <span className="absolute right-0 bottom-0 text-[11px] font-black text-white tabular-nums drop-shadow-[1px_1px_0_black]">
                {heldItem.count}
              </span>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          CLASSIC DARK-PURPLE HOVER TOOLTIP
          ============================================================ */}
      {hoveredInfo && !heldItem && cursorPos.x >= 0 && (
        <div
          className="pointer-events-none fixed z-[70] bg-[#100010]/95 border-2 border-[#3b0082] px-2.5 py-1.5 text-left shadow-[0_0_0_2px_#100010] max-w-[240px]"
          style={{ left: tooltipX, top: tooltipY }}
        >
          <div className="text-xs font-bold text-white leading-tight">
            {tr(hoveredInfo.item.name)}
          </div>
          {hoveredInfo.subtitle && (
            <div className="mt-0.5 text-[10px] text-[#aaaaaa] leading-tight">
              {hoveredInfo.subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
