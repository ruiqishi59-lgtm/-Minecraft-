import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../types';
import { ITEM_DEFINITIONS } from '../game/crafting';
import { soundManager } from '../game/audio';
import { X, Archive, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { ItemIcon } from './ItemIcon';
import { useTr } from '../i18nContext';

interface ChestModalProps {
  isOpen: boolean;
  worldId: string;
  coords: { x: number; y: number; z: number } | null;
  initialLoot?: (InventoryItem | null)[] | null;
  playerInventory: (InventoryItem | null)[];
  onUpdatePlayerInventory: (newInv: (InventoryItem | null)[]) => void;
  onClose: () => void;
}

const CHEST_SLOT_COUNT = 27;

function getChestStorageKey(worldId: string, coords: { x: number; y: number; z: number }): string {
  return `pirate_chest_v1_${worldId || 'default'}_${coords.x}_${coords.y}_${coords.z}`;
}

export function clearChestStorage(worldId: string, coords: { x: number; y: number; z: number }) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(getChestStorageKey(worldId, coords));
  } catch {}
}

export const ChestModal: React.FC<ChestModalProps> = ({
  isOpen,
  worldId,
  coords,
  initialLoot,
  playerInventory,
  onUpdatePlayerInventory,
  onClose
}) => {
  const { tr } = useTr();
  const [chestSlots, setChestSlots] = useState<(InventoryItem | null)[]>(() =>
    new Array(CHEST_SLOT_COUNT).fill(null)
  );

  useEffect(() => {
    if (!isOpen || !coords) return;
    try {
      const raw = localStorage.getItem(getChestStorageKey(worldId, coords));
      if (raw) {
        const parsed = JSON.parse(raw) as (InventoryItem | null)[];
        const next = new Array(CHEST_SLOT_COUNT).fill(null);
        for (let i = 0; i < Math.min(CHEST_SLOT_COUNT, parsed.length); i++) {
          const item = parsed[i];
          if (item && item.id && item.count > 0) {
            const def = ITEM_DEFINITIONS[item.id];
            next[i] = def ? { ...def, count: item.count } : item;
          }
        }
        setChestSlots(next);
        return;
      }
    } catch {}
    if (initialLoot && initialLoot.length > 0) {
      const seeded = new Array(CHEST_SLOT_COUNT).fill(null);
      for (let i = 0; i < Math.min(CHEST_SLOT_COUNT, initialLoot.length); i++) {
        const item = initialLoot[i];
        if (item && item.id && item.count > 0) {
          const def = ITEM_DEFINITIONS[item.id];
          seeded[i] = def ? { ...def, count: item.count } : { ...item };
        }
      }
      setChestSlots(seeded);
      try {
        localStorage.setItem(getChestStorageKey(worldId, coords), JSON.stringify(seeded));
      } catch {}
      return;
    }
    setChestSlots(new Array(CHEST_SLOT_COUNT).fill(null));
  }, [isOpen, worldId, coords, initialLoot]);

  if (!isOpen || !coords) return null;

  const persistChest = (nextChest: (InventoryItem | null)[]) => {
    setChestSlots(nextChest);
    try {
      localStorage.setItem(getChestStorageKey(worldId, coords), JSON.stringify(nextChest));
    } catch {}
  };

  const insertIntoArray = (
    arr: (InventoryItem | null)[],
    item: InventoryItem
  ): { ok: boolean; next: (InventoryItem | null)[] } => {
    const next = arr.map((s) => (s ? { ...s } : null));
    let remaining = item.count;
    const maxStack = item.maxStack || 64;

    for (let i = 0; i < next.length; i++) {
      const slot = next[i];
      if (slot && slot.id === item.id && slot.count < maxStack) {
        const add = Math.min(maxStack - slot.count, remaining);
        slot.count += add;
        remaining -= add;
        if (remaining <= 0) break;
      }
    }

    while (remaining > 0) {
      const emptyIdx = next.findIndex((s) => s === null);
      if (emptyIdx === -1) break;
      const put = Math.min(maxStack, remaining);
      next[emptyIdx] = { ...item, count: put };
      remaining -= put;
    }

    if (remaining === item.count) {
      return { ok: false, next: arr };
    }
    return { ok: true, next };
  };

  const handleChestSlotClick = (idx: number) => {
    const item = chestSlots[idx];
    if (!item) return;

    const res = insertIntoArray(playerInventory, item);
    if (!res.ok) return;

    const nextChest = chestSlots.map((s) => (s ? { ...s } : null));
    nextChest[idx] = null;
    persistChest(nextChest);
    onUpdatePlayerInventory(res.next);
    soundManager.playButtonClick();
  };

  const handlePlayerSlotClick = (idx: number) => {
    const item = playerInventory[idx];
    if (!item) return;

    const res = insertIntoArray(chestSlots, item);
    if (!res.ok) return;

    const nextInv = playerInventory.map((s) => (s ? { ...s } : null));
    nextInv[idx] = null;
    persistChest(res.next);
    onUpdatePlayerInventory(nextInv);
    soundManager.playButtonClick();
  };

  const handleTakeAll = () => {
    let curInv = playerInventory.map((s) => (s ? { ...s } : null));
    const nextChest = chestSlots.map((s) => (s ? { ...s } : null));
    let movedAny = false;

    for (let i = 0; i < nextChest.length; i++) {
      const item = nextChest[i];
      if (!item) continue;
      const res = insertIntoArray(curInv, item);
      if (res.ok) {
        curInv = res.next;
        nextChest[i] = null;
        movedAny = true;
      }
    }

    if (movedAny) {
      persistChest(nextChest);
      onUpdatePlayerInventory(curInv);
      soundManager.playCraftSuccess();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-sm font-mono select-none">
      <div className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-2xl border-2 border-amber-700/80 bg-stone-900 text-stone-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-700 bg-stone-950 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Archive className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-black text-amber-300">{tr('儲物箱 (Chest)')}</h2>
              <p className="text-[10px] text-stone-400">
                {tr('座標 ({x}, {y}, {z}) · 點擊物品即可存入或取出', { x: coords.x, y: coords.y, z: coords.z })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleTakeAll}
              className="flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-950/70 px-2.5 py-1 text-xs font-bold text-emerald-300 hover:bg-emerald-700 hover:text-white transition-colors"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              <span>{tr('全部取出')}</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {/* Chest 27 Slots (9x3) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-amber-300">
              <span>{tr('儲物箱空間 (27 格)')}</span>
              <span className="text-[10px] text-stone-400">{tr('點擊取出到背包')}</span>
            </div>
            <div className="grid grid-cols-9 gap-1.5 rounded-xl border border-amber-800/50 bg-stone-950/80 p-2.5">
              {chestSlots.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChestSlotClick(idx)}
                  title={item ? `${tr(item.name)} x${item.count}` : tr('空儲物格')}
                  className="relative flex aspect-square items-center justify-center rounded-lg border border-stone-700 bg-stone-900 hover:border-amber-400 transition-colors"
                >
                  {item ? (
                    <>
                      <ItemIcon item={item} size="md" />
                      {item.count > 1 && (
                        <span className="absolute right-1 bottom-0.5 text-[9px] font-black text-white drop-shadow-[0_1px_2px_black]">
                          {item.count}
                        </span>
                      )}
                    </>
                  ) : (
                    <div className="h-1.5 w-1.5 rounded-full bg-stone-800" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Player 36 Slots (9x4) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-stone-300">
              <span className="flex items-center gap-1">
                <ArrowUpFromLine className="h-3.5 w-3.5 text-sky-400" />
                {tr('玩家背包 (點擊存入箱子)')}
              </span>
              <span className="text-[10px] text-stone-500">{tr('前 9 格為快捷欄')}</span>
            </div>
            <div className="grid grid-cols-9 gap-1.5 rounded-xl border border-stone-800 bg-stone-950/60 p-2.5">
              {playerInventory.map((item, idx) => {
                const isHotbar = idx < 9;
                return (
                  <button
                    key={idx}
                    onClick={() => handlePlayerSlotClick(idx)}
                    title={item ? `${tr(item.name)} x${item.count}` : tr('空背包格')}
                    className={`relative flex aspect-square items-center justify-center rounded-lg border transition-colors ${
                      isHotbar
                        ? 'border-amber-600/60 bg-stone-900 hover:border-amber-400'
                        : 'border-stone-700 bg-stone-900/70 hover:border-sky-400'
                    }`}
                  >
                    {item ? (
                      <>
                        <ItemIcon item={item} size="md" />
                        {item.count > 1 && (
                          <span className="absolute right-1 bottom-0.5 text-[9px] font-black text-white drop-shadow-[0_1px_2px_black]">
                            {item.count}
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="h-1.5 w-1.5 rounded-full bg-stone-800" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
