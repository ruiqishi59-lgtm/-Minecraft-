import React, { useState, useEffect, useMemo } from 'react';
import { User } from 'firebase/auth';
import { WorldSaveData, WorldType, WeatherType } from '../types';
import { worldStorage } from '../game/worldStorage';
import { soundManager } from '../game/audio';
import {
  Play,
  Plus,
  Trash2,
  Edit3,
  TreePine,
  Mountain,
  Layers,
  ArrowLeft,
  Sparkles,
  AlertTriangle,
  Crown,
  Cloud,
  UploadCloud,
  Lock,
  Copy,
  Check,
  Download,
  RotateCcw,
  Compass,
  Eraser,
  Search,
  Sun,
  Sunset,
  Moon,
  CloudRain,
  CloudLightning,
  Save,
  GraduationCap,
  Globe,
  CalendarHeart,
  Palette,
  Puzzle,
  Sliders,
  Store
} from 'lucide-react';
import { VipModal } from './VipModal';
import { isVipActive } from '../utils/googleAuth';
import {
  auth,
  deleteWorldFromCloud,
  isVerifiedGoogleUser,
  saveWorldToCloud,
  subscribeAuthState,
  subscribeCloudWorlds
} from '../firebase';
import { getDeviceCategory } from '../utils/device';
import { WorldMenu3DBackground } from './WorldMenu3DBackground';
import { getCurrentFestivalInfo } from '../game/festivals';
import {
  TEXTURE_PACKS,
  getUnlockedMarketplaceItems
} from '../game/marketplaceCatalog';
import {
  GAME_MODS,
  MAX_STACKED_MODS,
  getEnabledMods,
  isModOwned,
  sanitizeEnabledModsList,
  toggleDraftModSelection
} from '../game/mods';
import { ModContentsPanel } from './ModContentsPanel';
import { useTr } from '../i18nContext';

interface WorldSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWorld: (world: WorldSaveData) => void;
  onOpenMultiplayer?: () => void;
  onOpenFestival?: () => void;
  onOpenMarket?: () => void;
  onOpenLogin?: () => void;
  activeTexturePackId?: string;
  currentLoadedWorldId?: string | null;
  directEditWorldId?: string | null;
  directEditSection?: WorldFormSection | null;
  onSyncActiveWorldPacks?: (world: WorldSaveData) => void;
  educationMode?: boolean;
}

type ModalView = 'list' | 'create' | 'edit';
type WorldFormSection = 'general' | 'textures' | 'mods';
type WorldDifficulty = 'peaceful' | 'easy' | 'normal' | 'hard';

const MC_STONE_BTN =
  'rounded-none bg-[#6e6e6e] hover:bg-[#7d7d7d] active:bg-[#555555] text-white font-bold border-2 border-black shadow-[inset_2px_2px_0_#a0a0a0,inset_-2px_-3px_0_#383838] active:translate-y-[1px] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer';

const MC_GREEN_BTN =
  'rounded-none bg-[#3c8527] hover:bg-[#499e30] active:bg-[#2f6b1e] text-white font-bold border-2 border-black shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4d12] active:translate-y-[1px] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer';

const MC_DANGER_BTN =
  'rounded-none bg-[#8f2626] hover:bg-[#ab3030] active:bg-[#6b1b1b] text-white font-bold border-2 border-black shadow-[inset_2px_2px_0_#d15858,inset_-2px_-3px_0_#4a1010] active:translate-y-[1px] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer';

const WORLD_TYPE_LABELS: Record<WorldType, string> = {
  default: '預設地貌',
  flat: '超平坦',
  mountains: '高聳山脈',
  heaven: '天堂世界',
  fusion: '萬界融合',
  sun: '太陽神域',
  moon: '月球荒境',
  cosmos: '宇宙星域'
};

const DIFFICULTY_LABELS: Record<WorldDifficulty, string> = {
  peaceful: '和平',
  easy: '簡單',
  normal: '普通',
  hard: '困難'
};

const WorldPixelIcon: React.FC<{
  worldType: WorldType;
  isSelected?: boolean;
  showPlayOverlay?: boolean;
  onPlayClick?: (e: React.MouseEvent) => void;
  size?: 'md' | 'lg';
}> = ({ worldType, isSelected = false, showPlayOverlay = false, onPlayClick, size = 'md' }) => {
  const { tr } = useTr();
  const sizeClass = size === 'lg' ? 'h-16 w-16' : 'h-14 w-14 sm:h-16 sm:w-16';

  const renderBiomeArt = () => {
    if (worldType === 'flat') {
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#78a7ff]">
          <div className="absolute inset-x-0 bottom-0 h-[48%] bg-[#5c3d24] border-t-4 border-[#5d9e32]" />
          <div className="absolute top-2 left-2 h-2 w-5 bg-white/85" />
          <div className="absolute top-3 right-2 h-1.5 w-3 bg-white/75" />
        </div>
      );
    }
    if (worldType === 'mountains') {
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#5f8ad4]">
          <div className="absolute bottom-0 left-0 right-0 h-[30%] bg-[#5c5c5c]" />
          <div className="absolute bottom-[25%] left-1 w-7 h-7 bg-[#7a7a7a] border-t-4 border-[#f2f5f7]" />
          <div className="absolute bottom-[25%] right-1 w-6 h-5 bg-[#636363] border-t-2 border-[#e2e8f0]" />
          <div className="absolute bottom-0 inset-x-0 h-[18%] bg-[#4e8a2f]" />
        </div>
      );
    }
    if (worldType === 'heaven') {
      return (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#bae6fd] to-[#fef08a]">
          <div className="absolute top-2 right-2 h-3 w-3 bg-[#fde047] border border-[#eab308]" />
          <div className="absolute bottom-2 inset-x-2 h-5 bg-[#e5e7eb] border-t-4 border-[#facc15]" />
          <div className="absolute bottom-1 left-1 h-2 w-4 bg-white" />
        </div>
      );
    }
    if (worldType === 'fusion') {
      return (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#311042] via-[#1d4ed8] to-[#0f172a]">
          <div className="absolute top-2 left-2 h-2 w-2 bg-[#f59e0b]" />
          <div className="absolute top-3 right-2 h-1.5 w-1.5 bg-[#38bdf8]" />
          <div className="absolute bottom-0 inset-x-0 h-[36%] bg-[#4c1d95] border-t-4 border-[#a855f7]" />
        </div>
      );
    }
    // default grass & oak tree pixel scene
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#7eb2ff]">
        <div className="absolute top-1.5 left-2 h-2 w-4 bg-white/90" />
        <div className="absolute bottom-[36%] right-2.5 w-2.5 h-5 bg-[#6b4626]" />
        <div className="absolute bottom-[54%] right-1 w-6 h-4 bg-[#2e7d22] border-t-2 border-[#4ea83b]" />
        <div className="absolute inset-x-0 bottom-0 h-[36%] bg-[#724e31] border-t-4 border-[#5da632]" />
      </div>
    );
  };

  return (
    <div
      onClick={onPlayClick}
      className={`group/icon relative ${sizeClass} shrink-0 border-2 border-black bg-[#1b1b1b] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] ${
        onPlayClick ? 'cursor-pointer' : ''
      }`}
      title={onPlayClick ? tr('點擊直接進入此世界') : undefined}
    >
      {renderBiomeArt()}
      {showPlayOverlay && (
        <div
          className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity ${
            isSelected ? 'opacity-100' : 'opacity-0 group-hover/icon:opacity-100'
          }`}
        >
          <Play className="h-7 w-7 text-white fill-white drop-shadow-[2px_2px_0_#000]" />
        </div>
      )}
    </div>
  );
};

export const WorldSelectModal: React.FC<WorldSelectModalProps> = ({
  isOpen,
  onClose,
  onSelectWorld,
  onOpenMultiplayer,
  onOpenFestival,
  onOpenMarket,
  onOpenLogin,
  activeTexturePackId = 'classic',
  currentLoadedWorldId = null,
  directEditWorldId = null,
  directEditSection = null,
  onSyncActiveWorldPacks,
  educationMode = false
}) => {
  const { tr, localeCode } = useTr();
  const festivalInfo = useMemo(() => getCurrentFestivalInfo(), []);
  const activeFest = festivalInfo.activeFestival;
  const [fbUser, setFbUser] = useState<User | null>(() => auth.currentUser);
  const [localWorlds, setLocalWorlds] = useState<WorldSaveData[]>([]);
  const [cloudWorlds, setCloudWorlds] = useState<WorldSaveData[]>([]);
  const [cloudSyncingId, setCloudSyncingId] = useState<string | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<{ text: string; tone: 'info' | 'success' | 'warn' } | null>(null);

  const [selectedWorldId, setSelectedWorldId] = useState<string | null>(null);
  const [view, setView] = useState<ModalView>('list');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [unlockedMarketItems, setUnlockedMarketItems] = useState<string[]>(() =>
    getUnlockedMarketplaceItems()
  );

  // Create World Form States
  const [createSection, setCreateSection] = useState<WorldFormSection>('general');
  const [newWorldName, setNewWorldName] = useState<string>(() => tr('新的世界'));
  const [newGameMode, setNewGameMode] = useState<'survival' | 'creative'>('survival');
  const [newDifficulty, setNewDifficulty] = useState<WorldDifficulty>('normal');
  const [newWorldType, setNewWorldType] = useState<WorldType>('default');
  const [newSeed, setNewSeed] = useState<string>('');
  const [newTexturePackId, setNewTexturePackId] = useState<string>(activeTexturePackId || 'classic');
  const [newEnabledMods, setNewEnabledMods] = useState<string[]>([]);
  const [isRecreatingSourceName, setIsRecreatingSourceName] = useState<string | null>(null);

  // Full Minecraft Edit World Draft States
  const [editingWorld, setEditingWorld] = useState<WorldSaveData | null>(null);
  const [editSection, setEditSection] = useState<WorldFormSection>('general');
  const [editName, setEditName] = useState<string>('');
  const [editGameMode, setEditGameMode] = useState<'survival' | 'creative'>('survival');
  const [editDifficulty, setEditDifficulty] = useState<WorldDifficulty>('normal');
  const [editTimeOfDay, setEditTimeOfDay] = useState<number>(0.25);
  const [editWeather, setEditWeather] = useState<WeatherType>('clear');
  const [editTexturePackId, setEditTexturePackId] = useState<string>('classic');
  const [editEnabledMods, setEditEnabledMods] = useState<string[]>([]);
  const [editResetSpawn, setEditResetSpawn] = useState<boolean>(false);
  const [editClearBlocks, setEditClearBlocks] = useState<boolean>(false);
  const [confirmClearBlocks, setConfirmClearBlocks] = useState<boolean>(false);
  const [confirmEditDelete, setConfirmEditDelete] = useState<boolean>(false);
  const [seedCopied, setSeedCopied] = useState<boolean>(false);
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);

  // List Delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isVipModalOpen, setIsVipModalOpen] = useState<boolean>(false);

  const isCloudVerified = isVerifiedGoogleUser(fbUser);

  const showNotice = (text: string, tone: 'info' | 'success' | 'warn' = 'info') => {
    setNoticeBanner({ text, tone });
    window.setTimeout(() => {
      setNoticeBanner((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  // Merge cloud worlds and local worlds cleanly (prefer cloud-synced copies)
  const worlds = useMemo(() => {
    const mergedMap = new Map<string, WorldSaveData>();
    localWorlds.forEach((w) => {
      mergedMap.set(w.id, { ...w, cloudSynced: false });
    });
    if (isCloudVerified) {
      cloudWorlds.forEach((cw) => {
        mergedMap.set(cw.id, { ...cw, cloudSynced: true });
      });
    }
    return Array.from(mergedMap.values());
  }, [localWorlds, cloudWorlds, isCloudVerified]);

  const filteredWorlds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return worlds;
    return worlds.filter((w) => {
      const typeKey = WORLD_TYPE_LABELS[w.worldType] || '';
      return (
        w.name.toLowerCase().includes(q) ||
        tr(w.name).toLowerCase().includes(q) ||
        String(w.seed).toLowerCase().includes(q) ||
        typeKey.toLowerCase().includes(q) ||
        tr(typeKey).toLowerCase().includes(q)
      );
    });
  }, [worlds, searchQuery, tr]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = subscribeAuthState((u) => {
      setFbUser(u);
      if (!u) setCloudWorlds([]);
    });
    return unsub;
  }, []);

  // Load local worlds
  const refreshWorlds = () => {
    const list = worldStorage.listWorlds();
    setLocalWorlds(list);
    const lastActive = worldStorage.getLastActiveWorldId();
    if (lastActive && list.some((w) => w.id === lastActive)) {
      setSelectedWorldId((prev) => prev || lastActive);
    } else if (list.length > 0) {
      setSelectedWorldId((prev) => prev || list[0].id);
    } else {
      setSelectedWorldId(null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshWorlds();
      setUnlockedMarketItems(getUnlockedMarketplaceItems());
      setSearchQuery('');
      setConfirmDeleteId(null);
      setNoticeBanner(null);
      setIsRecreatingSourceName(null);

      if (directEditWorldId) {
        const localMatch = worldStorage.listWorlds().find((w) => w.id === directEditWorldId);
        const cloudMatch = cloudWorlds.find((w) => w.id === directEditWorldId);
        const target = cloudMatch || localMatch;
        if (target) {
          handleOpenEditWorld(target);
          if (directEditSection) {
            setEditSection(directEditSection);
          }
          return;
        }
      }

      setView('list');
      setEditingWorld(null);
    }
  }, [isOpen, directEditWorldId, directEditSection]);

  // Escape key navigation matching Minecraft UI
  useEffect(() => {
    if (!isOpen || isVipModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (directEditWorldId && view === 'edit') {
          onClose();
        } else if (view !== 'list') {
          setView('list');
          setEditingWorld(null);
        } else if (confirmDeleteId) {
          setConfirmDeleteId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isVipModalOpen, view, confirmDeleteId, directEditWorldId, onClose]);

  // Subscribe to Firestore cloud worlds when authenticated & modal is open
  useEffect(() => {
    if (!isOpen || !fbUser || !isVerifiedGoogleUser(fbUser)) {
      return;
    }
    const unsub = subscribeCloudWorlds(
      fbUser,
      (cwList) => {
        setCloudWorlds(cwList);
        if (cwList.length > 0) {
          setSelectedWorldId((prev) => prev || cwList[0].id);
        }
      },
      (err) => {
        console.warn('Cloud worlds listener warning:', err);
      }
    );
    return unsub;
  }, [isOpen, fbUser]);

  if (!isOpen) return null;

  const selectedWorld = worlds.find((w) => w.id === selectedWorldId) || null;

  // Upload a local-only world to Firestore Cloud
  const handleUploadWorldToCloud = async (w: WorldSaveData, e?: React.MouseEvent) => {
    e?.stopPropagation();
    soundManager.playButtonClick();
    if (!fbUser || !isCloudVerified) {
      onOpenLogin?.();
      return;
    }
    setCloudSyncingId(w.id);
    try {
      const synced = await saveWorldToCloud(fbUser, w, getDeviceCategory());
      worldStorage.saveWorld(synced);
      refreshWorlds();
      showNotice(tr('「{name}」已安全上傳並同步至雲端', { name: tr(synced.name) }), 'success');
    } catch (err) {
      showNotice(err instanceof Error ? tr(err.message) : tr('上傳至雲端失敗'), 'warn');
    } finally {
      setCloudSyncingId(null);
    }
  };

  // Start Create New World (or Re-Create from existing world)
  const openCreateView = (sourceWorld?: WorldSaveData) => {
    soundManager.playButtonClick();
    setCreateSection('general');
    setUnlockedMarketItems(getUnlockedMarketplaceItems());
    if (sourceWorld) {
      const allowedType =
        educationMode && sourceWorld.worldType === 'fusion' ? 'default' : sourceWorld.worldType;
      setNewWorldName(`${tr(sourceWorld.name)} (${tr('重建')})`);
      setNewGameMode(sourceWorld.gameMode);
      setNewDifficulty(sourceWorld.difficulty || 'normal');
      setNewWorldType(allowedType);
      setNewSeed(String(sourceWorld.seed));
      setNewTexturePackId(sourceWorld.texturePackId || activeTexturePackId || 'classic');
      setNewEnabledMods(sanitizeEnabledModsList(sourceWorld.enabledMods || []));
      setIsRecreatingSourceName(sourceWorld.name);
    } else {
      setNewWorldName(tr('新的世界 ({n})', { n: worlds.length + 1 }));
      setNewGameMode('survival');
      setNewDifficulty('normal');
      setNewWorldType('default');
      setNewSeed('');
      setNewTexturePackId(activeTexturePackId || 'classic');
      setNewEnabledMods(sanitizeEnabledModsList(getEnabledMods()));
      setIsRecreatingSourceName(null);
    }
    setView('create');
  };

  // Handle Create Submit
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playButtonClick();
    if (newWorldType === 'fusion' && (educationMode || !isVipActive())) {
      if (!educationMode) setIsVipModalOpen(true);
      return;
    }

    const safeCreateName =
      newWorldName.trim().slice(0, 64) || tr('新的世界 ({n})', { n: worlds.length + 1 });

    let created = worldStorage.createWorld({
      name: safeCreateName,
      gameMode: newGameMode,
      difficulty: newDifficulty,
      worldType: newWorldType,
      seed: newSeed,
      texturePackId: newTexturePackId || 'classic',
      enabledMods: sanitizeEnabledModsList(newEnabledMods)
    });

    if (fbUser && isCloudVerified) {
      try {
        created = await saveWorldToCloud(fbUser, created, getDeviceCategory());
        worldStorage.saveWorld(created);
      } catch (err) {
        console.warn('Initial cloud save failed:', err);
      }
    }

    refreshWorlds();
    setSelectedWorldId(created.id);
    setView('list');
    onSelectWorld(created);
  };

  // Handle Play
  const handlePlayWorld = (worldToPlay: WorldSaveData) => {
    soundManager.playButtonClick();
    if (worldToPlay.worldType === 'fusion' && !educationMode && !isVipActive()) {
      setIsVipModalOpen(true);
      return;
    }
    onSelectWorld(worldToPlay);
  };

  // Handle Delete
  const handleDeleteWorld = async (id: string) => {
    soundManager.playButtonClick();
    const removedName = worlds.find((w) => w.id === id)?.name || tr('世界');
    worldStorage.deleteWorld(id);
    if (fbUser && isCloudVerified) {
      try {
        await deleteWorldFromCloud(fbUser, id, getDeviceCategory());
      } catch (err) {
        console.warn('Cloud world delete failed:', err);
      }
    }
    setConfirmDeleteId(null);
    setConfirmEditDelete(false);
    setEditingWorld(null);
    setView('list');
    setSelectedWorldId((prev) => (prev === id ? null : prev));
    refreshWorlds();
    showNotice(tr('已刪除世界「{name}」', { name: tr(removedName) }), 'info');
  };

  // Open Full Minecraft Edit World Screen
  const handleOpenEditWorld = (worldToEdit: WorldSaveData) => {
    soundManager.playButtonClick();
    setUnlockedMarketItems(getUnlockedMarketplaceItems());
    setEditingWorld(worldToEdit);
    setEditSection('general');
    setEditName(worldToEdit.name);
    setEditGameMode(worldToEdit.gameMode);
    setEditDifficulty(worldToEdit.difficulty || 'normal');
    setEditTimeOfDay(typeof worldToEdit.timeOfDay === 'number' ? worldToEdit.timeOfDay : 0.25);
    setEditWeather(worldToEdit.weather || 'clear');
    setEditTexturePackId(worldToEdit.texturePackId || 'classic');
    setEditEnabledMods(sanitizeEnabledModsList(worldToEdit.enabledMods || []));
    setEditResetSpawn(false);
    setEditClearBlocks(false);
    setConfirmClearBlocks(false);
    setConfirmEditDelete(false);
    setSeedCopied(false);
    setView('edit');
  };

  // Export World JSON Backup (safe Blob download)
  const handleExportBackup = (targetWorld: WorldSaveData) => {
    soundManager.playButtonClick();
    try {
      const payload: WorldSaveData = {
        ...targetWorld,
        name: editName.trim() || targetWorld.name,
        gameMode: editGameMode,
        difficulty: editDifficulty
      };
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeFile = (payload.name || 'world').replace(/[^\w\u4e00-\u9fa5_-]+/g, '_');
      a.href = url;
      a.download = `${safeFile}_${payload.seed}_backup.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotice(tr('已匯出「{name}」世界備份 (.json)', { name: tr(payload.name) }), 'success');
    } catch {
      showNotice(tr('建立世界備份失敗，請稍後再試'), 'warn');
    }
  };

  // Copy World Seed
  const handleCopySeed = async (seedValue: number) => {
    soundManager.playButtonClick();
    try {
      await navigator.clipboard.writeText(String(seedValue));
      setSeedCopied(true);
      window.setTimeout(() => setSeedCopied(false), 2000);
    } catch {
      showNotice(tr('種子碼為：{seed}', { seed: seedValue }), 'info');
    }
  };

  // Save Full Edit World Changes
  const handleSaveEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorld || isSavingEdit) return;
    soundManager.playButtonClick();

    const cleanName = editName.trim().slice(0, 64) || editingWorld.name;
    const safeSpawnY =
      editingWorld.worldType === 'flat' ? 6 : editingWorld.worldType === 'heaven' ? 18 : 14;

    const updatedWorld: WorldSaveData = {
      ...editingWorld,
      name: cleanName,
      gameMode: editGameMode,
      difficulty: editDifficulty,
      timeOfDay: editTimeOfDay,
      weather: editWeather,
      texturePackId: editTexturePackId || 'classic',
      enabledMods: sanitizeEnabledModsList(editEnabledMods),
      savedAt: new Date().toLocaleString(localeCode),
      player: {
        ...editingWorld.player,
        gameMode: editGameMode,
        ...(editResetSpawn
          ? {
              x: 0,
              y: safeSpawnY,
              z: 0,
              yaw: 0,
              pitch: -0.1,
              health: 20,
              hunger: 20
            }
          : {})
      },
      modifiedBlocks: editClearBlocks ? {} : { ...(editingWorld.modifiedBlocks || {}) }
    };

    if (editClearBlocks && typeof window !== 'undefined') {
      try {
        localStorage.removeItem(`rickie_minecraft_boards_v1_${updatedWorld.id}`);
      } catch {
        // ignore storage error
      }
    }

    setIsSavingEdit(true);
    try {
      // Save locally (ensure worldStorage contains cloud-only world too)
      worldStorage.saveWorld(updatedWorld);

      let finalSavedWorld = updatedWorld;
      if (fbUser && isCloudVerified) {
        try {
          finalSavedWorld = await saveWorldToCloud(fbUser, updatedWorld, getDeviceCategory());
          worldStorage.saveWorld(finalSavedWorld);
        } catch (err) {
          console.warn('Cloud world edit save warning:', err);
          showNotice(tr('本機已儲存變更，雲端同步稍後重試'), 'warn');
        }
      }

      if (currentLoadedWorldId && currentLoadedWorldId === finalSavedWorld.id) {
        onSyncActiveWorldPacks?.(finalSavedWorld);
      }

      refreshWorlds();
      setSelectedWorldId(finalSavedWorld.id);
      setEditingWorld(null);
      if (directEditWorldId) {
        onClose();
      } else {
        setView('list');
        showNotice(tr('已儲存世界「{name}」的設定變更', { name: tr(cleanName) }), 'success');
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  const modifiedBlockCount = (w: WorldSaveData) =>
    w.modifiedBlocks ? Object.keys(w.modifiedBlocks).length : 0;

  const renderSectionTabBar = (
    activeSection: WorldFormSection,
    onChangeSection: (section: WorldFormSection) => void,
    selectedPackId: string,
    selectedModIds: string[]
  ) => {
    const packObj = TEXTURE_PACKS.find((p) => p.id === selectedPackId) || TEXTURE_PACKS[0];
    return (
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => {
            soundManager.playButtonClick();
            onChangeSection('general');
          }}
          className={`flex items-center justify-center gap-1.5 min-h-[40px] px-2 py-1.5 text-xs font-bold border-2 cursor-pointer transition-colors ${
            activeSection === 'general'
              ? 'border-white bg-[#2c5e1e] text-white shadow-[inset_2px_2px_0_#59b342,inset_-2px_-3px_0_#1a3b11]'
              : 'border-black bg-[#3a3a3a] text-[#c8c8c8] hover:bg-[#4a4a4a]'
          }`}
        >
          <Sliders className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{tr('世界設定')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playButtonClick();
            onChangeSection('textures');
          }}
          className={`flex items-center justify-center gap-1.5 min-h-[40px] px-2 py-1.5 text-xs font-bold border-2 cursor-pointer transition-colors ${
            activeSection === 'textures'
              ? 'border-white bg-[#1f6e8c] text-white shadow-[inset_2px_2px_0_#4eb8df,inset_-2px_-3px_0_#0f3e50]'
              : 'border-black bg-[#3a3a3a] text-[#c8c8c8] hover:bg-[#4a4a4a]'
          }`}
        >
          <Palette className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {tr('材質包')} ({packObj.icon})
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playButtonClick();
            onChangeSection('mods');
          }}
          className={`flex items-center justify-center gap-1.5 min-h-[40px] px-2 py-1.5 text-xs font-bold border-2 cursor-pointer transition-colors ${
            activeSection === 'mods'
              ? 'border-white bg-[#7c4d12] text-white shadow-[inset_2px_2px_0_#f5b942,inset_-2px_-3px_0_#4a2c08]'
              : 'border-black bg-[#3a3a3a] text-[#c8c8c8] hover:bg-[#4a4a4a]'
          }`}
        >
          <Puzzle className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {tr('行為模組 ({n}/{max})', { n: selectedModIds.length, max: MAX_STACKED_MODS })}
          </span>
        </button>
      </div>
    );
  };

  const renderTexturePackSelector = (
    selectedPackId: string,
    onSelectPack: (packId: string) => void
  ) => {
    const activePack = TEXTURE_PACKS.find((p) => p.id === selectedPackId) || TEXTURE_PACKS[0];
    return (
      <div className="space-y-3">
        <div className="border-2 border-[#4a4a4a] bg-black/70 p-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-bold text-[#7dd3fc]">
              {tr('資源包 / 材質包設定 (Resource Packs)')}
            </div>
            <div className="text-[11px] text-[#bcbcbc] mt-0.5">
              {tr('為此世界挑選專屬視覺材質包，進入世界時將自動套用。')}
            </div>
          </div>
          <div className="border border-[#4a4a4a] bg-[#1a1a1a] px-2.5 py-1 text-xs font-bold text-[#55ff55]">
            {activePack.icon} {tr(activePack.name)}
          </div>
        </div>

        <div className="space-y-2">
          {TEXTURE_PACKS.map((pack) => {
            const isSelected = (selectedPackId || 'classic') === pack.id;
            return (
              <div
                key={pack.id}
                onClick={() => {
                  soundManager.playButtonClick();
                  onSelectPack(pack.id);
                }}
                className={`flex items-center justify-between gap-3 p-3 border-2 cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-white bg-[#173620] shadow-[inset_2px_2px_0_#4d8540]'
                    : 'border-black bg-[#2a2a2c] hover:bg-[#363638]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="h-11 w-11 shrink-0 border-2 border-black bg-[#171717] flex items-center justify-center text-2xl">
                    {pack.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-white truncate">
                        {tr(pack.name)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#9e9e9e]">
                      {tr('作者：{creator}', { creator: tr(pack.creator) })}
                    </div>
                    <p className="text-[11px] text-[#cccccc] mt-1 leading-snug">
                      {tr(pack.description)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundManager.playButtonClick();
                    onSelectPack(pack.id);
                  }}
                  className={`shrink-0 min-h-[36px] px-3 py-1.5 text-xs ${
                    isSelected ? MC_GREEN_BTN : MC_STONE_BTN
                  }`}
                >
                  {isSelected ? tr('使用中 ✓') : tr('啟用')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderModStackSelector = (
    selectedMods: string[],
    onToggleMod: (modId: string) => void
  ) => {
    const atLimit = selectedMods.length >= MAX_STACKED_MODS;
    return (
      <div className="space-y-3">
        <div className="border-2 border-[#4a4a4a] bg-black/70 p-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-bold text-[#fbbf24]">
              {tr('行為模組設定 (Behavior Packs · 最多疊加 {max} 個)', { max: MAX_STACKED_MODS })}
            </div>
            <div className="text-[11px] text-[#bcbcbc] mt-0.5">
              {tr('選取的模組方塊、合成配方與載具會套用至此世界；可在「編輯世界」隨時加入或取消模組。')}
            </div>
          </div>
          <div
            className={`border border-[#4a4a4a] bg-[#1a1a1a] px-2.5 py-1 text-xs font-bold tabular-nums ${
              atLimit ? 'text-[#fbbf24]' : 'text-[#55ff55]'
            }`}
          >
            {tr('已疊加：{n} / {max}', { n: selectedMods.length, max: MAX_STACKED_MODS })}
          </div>
        </div>

        {atLimit && (
          <div className="border-2 border-[#b45309] bg-[#2e1a09] px-3 py-2 text-xs font-bold text-[#fde68a]">
            {tr('⚠️ 模組已達上限 ({max} 個)！若要更換其他模組，請先停用其中一個已啟用模組。', {
              max: MAX_STACKED_MODS
            })}
          </div>
        )}

        <div className="space-y-2">
          {GAME_MODS.map((mod) => {
            const isOwned = isModOwned(mod.id, unlockedMarketItems);
            const isOn = selectedMods.includes(mod.id);
            const blockedByCap = !isOn && isOwned && atLimit;
            const slotIndex = selectedMods.indexOf(mod.id);

            return (
              <div
                key={mod.id}
                className={`p-3 border-2 transition-colors ${
                  isOn
                    ? 'border-white bg-[#1a2e22] shadow-[inset_2px_2px_0_#4d8540]'
                    : 'border-black bg-[#2a2a2c]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="h-11 w-11 shrink-0 border-2 border-black flex items-center justify-center text-2xl"
                      style={{ backgroundColor: `${mod.accentColor}26` }}
                    >
                      {mod.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-white">
                          {tr(mod.name)}
                        </span>
                        {isOn && (
                          <span className="text-[11px] font-bold text-[#55ff55]">
                            {tr('插槽 #{slot}', { slot: slotIndex + 1 })}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#9e9e9e]">
                        {tr('作者：{creator}', { creator: tr(mod.author) })} · v{mod.version}
                      </div>
                      <p className="text-[11px] text-[#cccccc] mt-1 leading-snug">
                        {tr(mod.description)}
                      </p>
                      <ModContentsPanel modId={mod.id} compact />
                    </div>
                  </div>

                  {!isOwned ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        if (!educationMode && onOpenMarket) {
                          onClose();
                          onOpenMarket();
                        } else {
                          showNotice(
                            mod.isFree
                              ? tr('🔒 此免費模組尚未領取！請先前往方塊市集領取後即可啟用。')
                              : tr('🔒 請先前往方塊市集以 {n} 方塊幣解鎖此模組！', {
                                  n: mod.priceMinecoins
                                }),
                            'warn'
                          );
                        }
                      }}
                      className="shrink-0 min-h-[36px] px-3 py-1.5 text-xs font-bold border-2 border-black bg-[#8c5e17] hover:bg-[#a6701c] text-white cursor-pointer flex items-center gap-1"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>
                        {mod.isFree ? tr('前往市集領取') : tr('{n} 點解鎖', { n: mod.priceMinecoins })}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        onToggleMod(mod.id);
                      }}
                      className={`shrink-0 min-h-[36px] px-3 py-1.5 text-xs ${
                        isOn
                          ? 'rounded-none bg-[#8a2626] hover:bg-[#a62e2e] border-2 border-black shadow-[inset_2px_2px_0_#cf5f5f,inset_-2px_-3px_0_#4a1212] text-white font-bold cursor-pointer'
                          : blockedByCap
                          ? 'rounded-none bg-[#3a3a3c] border-2 border-black text-[#9e9e9e] font-bold cursor-not-allowed'
                          : MC_GREEN_BTN
                      }`}
                    >
                      {isOn
                        ? tr('取消')
                        : blockedByCap
                        ? tr('已達上限 ({n}/{max})', { n: selectedMods.length, max: MAX_STACKED_MODS })
                        : tr('加入 +')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!educationMode && onOpenMarket && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
                onOpenMarket();
              }}
              className={`${MC_STONE_BTN} flex items-center gap-1.5 px-3 min-h-[36px] text-xs`}
            >
              <Store className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span>{tr('前往方塊市集解鎖更多模組')}</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-2 sm:p-5 font-mono select-none text-white">
      {/* 3D Rotating Emblem Background */}
      <WorldMenu3DBackground />

      {/* Main Classic Minecraft Frame */}
      <div className="relative z-10 flex flex-col h-full max-h-[690px] w-full max-w-3xl border-2 border-black bg-[#161210]/90 shadow-[0_16px_48px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* TOP HEADER BAR */}
        <div className="shrink-0 border-b-2 border-black bg-[#201914]/85 px-4 sm:px-6 pt-3.5 pb-3">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                if (directEditWorldId) {
                  onClose();
                } else if (view !== 'list') {
                  setView('list');
                  setEditingWorld(null);
                } else {
                  onClose();
                }
              }}
              className={`${MC_STONE_BTN} flex items-center gap-1.5 px-3 min-h-[38px] text-xs`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{tr('返回')}</span>
            </button>

            <div className="text-center flex-1 min-w-0">
              <h2
                className="text-lg sm:text-xl font-black tracking-wider text-white truncate"
                style={{ textShadow: '2px 2px 0 #1a1a1a' }}
              >
                {view === 'create'
                  ? isRecreatingSourceName
                    ? tr('重建世界')
                    : tr('建立新世界')
                  : view === 'edit'
                  ? tr('編輯世界')
                  : tr('選擇世界')}
              </h2>
            </div>

            <div className="shrink-0 flex items-center justify-end min-w-[72px]">
              {educationMode && (
                <span className="inline-flex items-center gap-1 border border-sky-400 bg-[#17558c] px-2 py-1 text-[10px] font-bold text-sky-100">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tr('教育版已連結')}</span>
                </span>
              )}
            </div>
          </div>

          {/* Top Mode Switcher Bar inside 開始遊戲 (Singleplayer Worlds | Multiplayer WebRTC | Festival Event) */}
          {view === 'list' && (onOpenMultiplayer || onOpenFestival) && (
            <div className="mt-3 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div
                className="flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 border-2 border-white bg-[#2c5e1e] text-white font-black text-xs sm:text-sm tracking-wider shadow-[inset_2px_2px_0_#59b342,inset_-2px_-3px_0_#1a3b11] whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 fill-white shrink-0" />
                <span>{tr('單人世界 ({n})', { n: worlds.length })}</span>
              </div>

              {onOpenMultiplayer && (
                isCloudVerified ? (
                  <button
                    id="world-select-btn-multiplayer-top"
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      onClose();
                      onOpenMultiplayer();
                    }}
                    className="flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 border-2 border-black bg-[#23698c] hover:bg-[#2b7ea8] active:bg-[#1a506b] text-cyan-50 font-black text-xs sm:text-sm tracking-wider shadow-[inset_2px_2px_0_#59b3df,inset_-2px_-3px_0_#10374a] active:translate-y-[1px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Globe className="h-4 w-4 text-cyan-200 shrink-0" />
                    <span>{tr('多人連線 (WebRTC)')}</span>
                  </button>
                ) : (
                  <button
                    id="world-select-btn-multiplayer-top"
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      showNotice(tr('🔒 訪客模式已鎖定多人連線！請登入 Google 或教育部帳號即可解鎖 WebRTC 多人遊戲。'), 'warn');
                    }}
                    className="flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 border-2 border-black bg-[#3a3a3d] hover:bg-[#49494d] text-stone-300 font-black text-xs sm:text-sm tracking-wider shadow-[inset_2px_2px_0_#666669,inset_-2px_-3px_0_#1f1f21] cursor-pointer whitespace-nowrap"
                    title={tr('訪客模式已鎖定多人連線，請登入帳號解鎖')}
                  >
                    <Lock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span>{tr('多人連線 (已鎖定)')}</span>
                  </button>
                )
              )}

              {onOpenFestival && !educationMode ? (
                <button
                  id="world-select-btn-festival-top"
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    if (!isCloudVerified) {
                      showNotice(tr('🔒 訪客模式已鎖定節日活動市集！請登入帳號即可免費領取節日禮物。'), 'warn');
                      return;
                    }
                    onClose();
                    onOpenFestival();
                  }}
                  className={`flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 border-2 border-black font-black text-xs sm:text-sm tracking-wider active:translate-y-[1px] transition-colors cursor-pointer whitespace-nowrap ${
                    !isCloudVerified
                      ? 'bg-[#3a3a3d] hover:bg-[#49494d] text-stone-300 shadow-[inset_2px_2px_0_#666669,inset_-2px_-3px_0_#1f1f21]'
                      : festivalInfo.isExactWindow
                      ? 'bg-[#7c2d12] hover:bg-[#9a3412] active:bg-[#5c200d] text-amber-100 shadow-[inset_2px_2px_0_#fb923c,inset_-2px_-3px_0_#431407]'
                      : 'bg-[#4f5259] hover:bg-[#61656d] active:bg-[#3c3f45] text-stone-100 shadow-[inset_2px_2px_0_#8d929c,inset_-2px_-3px_0_#2b2d31]'
                  }`}
                  title={
                    !isCloudVerified
                      ? tr('訪客模式已鎖定節日活動，請登入帳號解鎖')
                      : festivalInfo.isExactWindow
                      ? tr('{name}・領節日方塊與限定造型', { name: tr(activeFest.name) })
                      : tr('查看節日活動行事曆（距下次活動還有 {n} 天）', {
                          n: festivalInfo.daysUntilNext
                        })
                  }
                >
                  {isCloudVerified ? (
                    <CalendarHeart
                      className={`h-4 w-4 shrink-0 ${
                        festivalInfo.isExactWindow ? 'text-amber-300' : 'text-stone-200'
                      }`}
                    />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  )}
                  <span className="truncate">
                    {festivalInfo.isExactWindow
                      ? tr('{emoji} {name}活動', { emoji: activeFest.emoji, name: tr(activeFest.name) })
                      : tr('節日活動行事曆')}
                  </span>
                </button>
              ) : educationMode ? (
                <div className="flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-1.5 border-2 border-black bg-[#1e293b] text-sky-100 font-bold text-xs whitespace-nowrap">
                  {festivalInfo.isExactWindow ? (
                    <>
                      <span>{activeFest.emoji}</span>
                      <span className="truncate">{tr('{name}快樂', { name: tr(activeFest.name) })}</span>
                    </>
                  ) : (
                    <>
                      <GraduationCap className="h-4 w-4 text-sky-300 shrink-0" />
                      <span className="truncate">{tr('教育版世界管理')}</span>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {/* Search Bar & Account Sync Strip (Only in Select World list view) */}
          {view === 'list' && (
            <div className="mt-3 space-y-2 max-w-xl mx-auto">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8c8c8c]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr('搜尋世界名稱、地貌或種子碼...')}
                  className="w-full rounded-none border-2 border-[#a0a0a0] bg-black pl-9 pr-8 py-1.5 text-sm text-white placeholder-[#6d6d6d] focus:border-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#a0a0a0] hover:text-white px-1 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#c8c8c8]">
                <div className="flex items-center gap-1.5 min-w-0">
                  {isCloudVerified ? (
                    <>
                      <Cloud className="h-3.5 w-3.5 text-[#55ff55] shrink-0" />
                      <span className="truncate">
                        {tr('已登入 {user} · 雲端同步開啟中', { user: fbUser?.displayName || fbUser?.email || '' })}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[#ffff55] shrink-0" />
                      <span className="truncate">
                        {tr('訪客本機存檔模式 · 登入 Google 即可跨裝置雲端保存')}
                      </span>
                    </>
                  )}
                </div>
                {!isCloudVerified && onOpenLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      onClose();
                      onOpenLogin();
                    }}
                    className={`${MC_STONE_BTN} px-2.5 py-1 text-[11px]`}
                  >
                    {tr('登入雲端帳號')}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* MIDDLE SCROLLABLE WELL (Recessed Translucent List / Form Area) */}
        <div className="flex-1 overflow-y-auto bg-black/48 px-3 sm:px-6 py-4 shadow-[inset_0_4px_14px_rgba(0,0,0,0.85)]">
          {noticeBanner && (
            <div
              className={`mb-3 border-2 px-3 py-2 text-xs font-bold ${
                noticeBanner.tone === 'success'
                  ? 'border-[#3c8527] bg-[#162d11] text-[#a7f3d0]'
                  : noticeBanner.tone === 'warn'
                  ? 'border-[#b45309] bg-[#2e1a09] text-[#fde68a]'
                  : 'border-[#3b6998] bg-[#112233] text-[#bae6fd]'
              }`}
            >
              {noticeBanner.text}
            </div>
          )}

          {/* ==================== VIEW 1: SELECT WORLD LIST ==================== */}
          {view === 'list' && (
            <div className="max-w-2xl mx-auto space-y-1.5">
              {filteredWorlds.map((w) => {
                const isSelected = w.id === selectedWorldId;
                const modeLabel = tr(w.gameMode === 'creative' ? '創造模式' : '生存模式');
                const diffLabel = tr(DIFFICULTY_LABELS[w.difficulty || 'normal'] || '普通');
                const typeLabel = tr(WORLD_TYPE_LABELS[w.worldType] || '預設地貌');
                const blockEdits = modifiedBlockCount(w);

                return (
                  <div
                    key={w.id}
                    onClick={() => {
                      soundManager.playButtonClick();
                      setSelectedWorldId(w.id);
                      setConfirmDeleteId(null);
                    }}
                    onDoubleClick={() => handlePlayWorld(w)}
                    className={`flex items-center justify-between gap-3 p-2.5 border-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-white bg-black/80'
                        : 'border-transparent bg-black/35 hover:bg-black/60 hover:border-[#6e6e6e]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Left 64x64 Minecraft World Icon with Play overlay */}
                      <WorldPixelIcon
                        worldType={w.worldType}
                        isSelected={isSelected}
                        showPlayOverlay={true}
                        onPlayClick={(e) => {
                          e.stopPropagation();
                          handlePlayWorld(w);
                        }}
                      />

                      {/* Classic 3-Line Minecraft Metadata Stack (No static pill clutter) */}
                      <div className="flex flex-col text-left min-w-0 leading-snug">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm sm:text-base font-bold truncate ${
                              isSelected ? 'text-[#ffff55]' : 'text-white'
                            }`}
                            style={{ textShadow: '1px 1px 0 #1f1f1f' }}
                          >
                            {tr(w.name)}
                          </span>
                          {!educationMode && w.worldType === 'fusion' && (
                            <span className="text-[11px] font-bold text-[#fbbf24]">★ VIP</span>
                          )}
                        </div>

                        <span className="text-xs text-[#9e9e9e] truncate mt-0.5">
                          {tr('上次遊玩: {date}', { date: w.savedAt || w.createdAt })}
                          {blockEdits > 0 ? tr(' · 建築改動 {n} 格', { n: blockEdits }) : ''}
                        </span>

                        <span className="text-xs text-[#808080] truncate mt-0.5">
                          {modeLabel} ({diffLabel}) · {typeLabel} · {tr('種子碼:')} {w.seed}
                          {w.texturePackId && w.texturePackId !== 'classic'
                            ? ` · ${TEXTURE_PACKS.find((p) => p.id === w.texturePackId)?.icon || '🎨'}`
                            : ''}
                          {w.enabledMods && w.enabledMods.length > 0
                            ? ` · 🧩 ${Math.min(MAX_STACKED_MODS, w.enabledMods.length)}/${MAX_STACKED_MODS}`
                            : ''}{' '}
                          · {w.cloudSynced ? tr('☁️ 雲端同步') : tr('本機存檔')}
                        </span>
                      </div>
                    </div>

                    {/* Right actions: quick edit or upload */}
                    <div className="flex items-center gap-2 shrink-0">
                      {isCloudVerified && !w.cloudSynced && (
                        <button
                          type="button"
                          disabled={cloudSyncingId === w.id}
                          onClick={(e) => handleUploadWorldToCloud(w, e)}
                          className={`${MC_STONE_BTN} flex items-center gap-1 px-2.5 py-1.5 text-[11px]`}
                          title={tr('同步至 Firebase 雲端')}
                        >
                          <UploadCloud className="h-3.5 w-3.5 text-[#7dd3fc]" />
                          <span className="hidden sm:inline">
                            {cloudSyncingId === w.id ? tr('同步中') : tr('上傳雲端')}
                          </span>
                        </button>
                      )}
                      {isSelected && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditWorld(w);
                          }}
                          className={`${MC_STONE_BTN} hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-[11px]`}
                          title={tr('編輯此世界設定')}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{tr('編輯')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredWorlds.length === 0 && (
                <div className="py-12 text-center text-sm text-[#a0a0a0]">
                  {searchQuery
                    ? tr('找不到符合「{q}」的世界存檔', { q: searchQuery })
                    : tr('尚無儲存的世界，請點擊下方「建立新世界」')}
                </div>
              )}
            </div>
          )}

          {/* ==================== VIEW 2: EDIT WORLD (MINECRAFT STYLE) ==================== */}
          {view === 'edit' && editingWorld && (
            <form
              id="minecraft-edit-world-form"
              onSubmit={handleSaveEditSubmit}
              className="max-w-xl mx-auto space-y-4"
            >
              {/* Top World Summary Header */}
              <div className="flex items-center gap-4 border-2 border-[#4a4a4a] bg-black/70 p-3">
                <WorldPixelIcon worldType={editingWorld.worldType} size="lg" />
                <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                  <div className="text-sm sm:text-base font-bold text-[#ffff55] truncate">
                    {tr(editName || editingWorld.name)}
                  </div>
                  <div className="text-[#a0a0a0] truncate">
                    {tr('地形: {type} · 建立於 {date}', {
                      type: tr(WORLD_TYPE_LABELS[editingWorld.worldType]),
                      date: editingWorld.createdAt
                    })}
                  </div>
                  <div className="text-[#888888] truncate">
                    {tr('已改動方塊: {n} 個 · ', { n: editClearBlocks ? 0 : modifiedBlockCount(editingWorld) })}
                    {(TEXTURE_PACKS.find((p) => p.id === editTexturePackId) || TEXTURE_PACKS[0]).icon}{' '}
                    · 🧩 {editEnabledMods.length}/{MAX_STACKED_MODS} ·{' '}
                    {editingWorld.cloudSynced ? tr('☁️ 雲端已同步') : tr('僅儲存於本機')}
                  </div>
                </div>
              </div>

              {/* Minecraft Bedrock Edit World Section Switcher: General | Texture Packs | Mods */}
              {renderSectionTabBar(editSection, setEditSection, editTexturePackId, editEnabledMods)}

              {editSection === 'textures' &&
                renderTexturePackSelector(editTexturePackId, (packId) => {
                  setEditTexturePackId(packId);
                })}

              {editSection === 'mods' &&
                renderModStackSelector(editEnabledMods, (modId) => {
                  const res = toggleDraftModSelection(editEnabledMods, modId);
                  if (res.limitReached) {
                    showNotice(
                      tr('⚠️ 最多只能同時疊加 {max} 個模組！請先停用其中一個模組。', {
                        max: MAX_STACKED_MODS
                      }),
                      'warn'
                    );
                    return;
                  }
                  setEditEnabledMods(res.next);
                })}

              {editSection === 'general' && (
                <>
                  {/* World Name Input */}
                  <div>
                    <label className="block text-xs font-bold text-[#dcdcdc] mb-1">
                      {tr('世界名稱 (World Name)')}
                    </label>
                    <input
                      type="text"
                      maxLength={64}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-none border-2 border-[#a0a0a0] bg-black px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
                    />
                  </div>

              {/* Game Mode Selector */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                  {tr('預設遊戲模式 (Game Mode)')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setEditGameMode('survival');
                    }}
                    className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm text-left border-2 cursor-pointer transition-colors ${
                      editGameMode === 'survival'
                        ? 'border-white bg-[#2c5e1e] text-white shadow-[inset_2px_2px_0_#59b342,inset_-2px_-3px_0_#1a3b11]'
                        : 'border-black bg-[#4a4a4a] text-[#c8c8c8] hover:bg-[#5a5a5a] shadow-[inset_2px_2px_0_#6d6d6d,inset_-2px_-3px_0_#2b2b2b]'
                    }`}
                  >
                    <div className="font-bold">{tr('⚔️ 生存模式 (Survival)')}</div>
                    <div className="text-[11px] text-[#d4d4d4] mt-0.5">{tr('探索採集、飢餓值與怪物戰鬥')}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setEditGameMode('creative');
                    }}
                    className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm text-left border-2 cursor-pointer transition-colors ${
                      editGameMode === 'creative'
                        ? 'border-white bg-[#8c5e17] text-white shadow-[inset_2px_2px_0_#e09f3e,inset_-2px_-3px_0_#523509]'
                        : 'border-black bg-[#4a4a4a] text-[#c8c8c8] hover:bg-[#5a5a5a] shadow-[inset_2px_2px_0_#6d6d6d,inset_-2px_-3px_0_#2b2b2b]'
                    }`}
                  >
                    <div className="font-bold">{tr('🎨 創造模式 (Creative)')}</div>
                    <div className="text-[11px] text-[#d4d4d4] mt-0.5">{tr('無限方塊、自由飛行、秒破方塊')}</div>
                  </button>
                </div>
              </div>

              {/* Difficulty Selector */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                  {tr('遊戲難度 (Difficulty)')}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['peaceful', 'easy', 'normal', 'hard'] as WorldDifficulty[]).map((diff) => {
                    const active = editDifficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setEditDifficulty(diff);
                        }}
                        className={`min-h-[40px] px-2 py-1.5 text-xs font-bold border-2 cursor-pointer ${
                          active
                            ? 'border-white bg-[#3b6998] text-white shadow-[inset_2px_2px_0_#6ca3db,inset_-2px_-3px_0_#1e3a57]'
                            : 'border-black bg-[#4a4a4a] text-[#c8c8c8] hover:bg-[#5a5a5a] shadow-[inset_2px_2px_0_#6d6d6d,inset_-2px_-3px_0_#2b2b2b]'
                        }`}
                      >
                        {tr(DIFFICULTY_LABELS[diff])}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time of Day & Weather Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                    {tr('世界時間 (Time of Day)')}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: '白天', val: 0.25, icon: Sun },
                      { label: '黃昏', val: 0.52, icon: Sunset },
                      { label: '夜晚', val: 0.78, icon: Moon }
                    ].map(({ label, val, icon: Icon }) => {
                      const active = Math.abs(editTimeOfDay - val) < 0.14;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            setEditTimeOfDay(val);
                          }}
                          className={`flex items-center justify-center gap-1 min-h-[38px] text-xs font-bold border-2 cursor-pointer ${
                            active
                              ? 'border-white bg-[#57534e] text-[#ffff55]'
                              : 'border-black bg-[#3a3a3a] text-[#bcbcbc] hover:bg-[#4a4a4a]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{tr(label)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                    {tr('天氣狀態 (Weather)')}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: '晴朗', val: 'clear' as WeatherType, icon: Sun },
                      { label: '下雨', val: 'rain' as WeatherType, icon: CloudRain },
                      { label: '雷雨', val: 'thunder' as WeatherType, icon: CloudLightning }
                    ].map(({ label, val, icon: Icon }) => {
                      const active = editWeather === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            setEditWeather(val);
                          }}
                          className={`flex items-center justify-center gap-1 min-h-[38px] text-xs font-bold border-2 cursor-pointer ${
                            active
                              ? 'border-white bg-[#3b6998] text-white'
                              : 'border-black bg-[#3a3a3a] text-[#bcbcbc] hover:bg-[#4a4a4a]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{tr(label)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* World Seed Readout & Copy */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1">
                  {tr('世界種子碼 (Seed)')}
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 border-2 border-[#5c5c5c] bg-black/80 px-3 py-2 text-sm text-[#a0a0a0] select-all">
                    {editingWorld.seed}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopySeed(editingWorld.seed)}
                    className={`${MC_STONE_BTN} flex items-center gap-1.5 px-3 min-h-[40px] text-xs`}
                  >
                    {seedCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#55ff55]" />
                        <span>{tr('已複製')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{tr('複製種子碼')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Minecraft Edit World Utility Actions (Make Backup, Re-Create, Reset Spawn, Clear Edits, Cloud Sync, Delete) */}
              <div className="pt-1">
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                  {tr('世界維護與進階工具 (World Tools)')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportBackup(editingWorld)}
                    className={`${MC_STONE_BTN} flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs`}
                  >
                    <Download className="h-4 w-4 text-[#fde047]" />
                    <span>{tr('建立世界備份 (.json)')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openCreateView(editingWorld)}
                    className={`${MC_STONE_BTN} flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs`}
                  >
                    <RotateCcw className="h-4 w-4 text-[#7dd3fc]" />
                    <span>{tr('以此種子重建新世界')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setEditResetSpawn((prev) => !prev);
                    }}
                    className={`flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs font-bold border-2 cursor-pointer ${
                      editResetSpawn
                        ? 'border-white bg-[#2c5e1e] text-white'
                        : 'border-black bg-[#5a5a5a] hover:bg-[#6d6d6d] text-white shadow-[inset_2px_2px_0_#8a8a8a,inset_-2px_-3px_0_#2d2d2d]'
                    }`}
                  >
                    <Compass className="h-4 w-4 text-[#55ff55]" />
                    <span>{editResetSpawn ? tr('✓ 儲存時傳送回出生點') : tr('重置玩家位置回出生點')}</span>
                  </button>

                  {!confirmClearBlocks ? (
                    <button
                      type="button"
                      disabled={modifiedBlockCount(editingWorld) === 0 && !editClearBlocks}
                      onClick={() => {
                        soundManager.playButtonClick();
                        if (editClearBlocks) {
                          setEditClearBlocks(false);
                        } else {
                          setConfirmClearBlocks(true);
                        }
                      }}
                      className={`${MC_STONE_BTN} flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs`}
                    >
                      <Eraser className="h-4 w-4 text-[#fca5a5]" />
                      <span>
                        {editClearBlocks
                          ? tr('✓ 儲存時清空地形改動 (點擊復原)')
                          : tr('重置地形改動 ({n} 格)', { n: modifiedBlockCount(editingWorld) })}
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 border-2 border-[#dc2626] bg-[#3b1212] px-2 py-1 min-h-[42px]">
                      <span className="text-[11px] text-[#fecaca] flex-1">{tr('確定重置所有建築？')}</span>
                      <button
                        type="button"
                        onClick={() => setConfirmClearBlocks(false)}
                        className="px-2 py-1 bg-[#4a4a4a] text-[11px] border border-black cursor-pointer"
                      >
                        {tr('取消')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditClearBlocks(true);
                          setConfirmClearBlocks(false);
                        }}
                        className="px-2 py-1 bg-[#b91c1c] text-white font-bold text-[11px] border border-black cursor-pointer"
                      >
                        {tr('確認')}
                      </button>
                    </div>
                  )}

                  {isCloudVerified ? (
                    <button
                      type="button"
                      disabled={cloudSyncingId === editingWorld.id}
                      onClick={() => handleUploadWorldToCloud(editingWorld)}
                      className={`${MC_STONE_BTN} flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs`}
                    >
                      <UploadCloud className="h-4 w-4 text-[#38bdf8]" />
                      <span>
                        {cloudSyncingId === editingWorld.id ? tr('同步中...') : tr('立即同步至雲端')}
                      </span>
                    </button>
                  ) : (
                    onOpenLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          onClose();
                          onOpenLogin();
                        }}
                        className={`${MC_STONE_BTN} flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs`}
                      >
                        <Cloud className="h-4 w-4 text-[#fde047]" />
                        <span>{tr('登入 Google 開啟雲端備份')}</span>
                      </button>
                    )
                  )}

                  {!confirmEditDelete ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setConfirmEditDelete(true);
                      }}
                      className={`${MC_DANGER_BTN} flex items-center justify-center gap-2 min-h-[42px] px-3 text-xs`}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{tr('刪除此世界')}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 border-2 border-[#ef4444] bg-[#450a0a] px-2 py-1 min-h-[42px]">
                      <span className="text-[11px] text-[#fecaca] flex-1 font-bold">{tr('永久刪除？')}</span>
                      <button
                        type="button"
                        onClick={() => setConfirmEditDelete(false)}
                        className="px-2 py-1 bg-[#4a4a4a] text-[11px] border border-black cursor-pointer"
                      >
                        {tr('取消')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWorld(editingWorld.id)}
                        className="px-2.5 py-1 bg-[#dc2626] text-white font-bold text-[11px] border border-black cursor-pointer"
                      >
                        {tr('確認刪除')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
                </>
              )}
            </form>
          )}

          {/* ==================== VIEW 3: CREATE NEW WORLD / RE-CREATE ==================== */}
          {view === 'create' && (
            <form
              id="minecraft-create-world-form"
              onSubmit={handleCreateSubmit}
              className="space-y-4 max-w-xl mx-auto"
            >
              {isRecreatingSourceName && (
                <div className="border-2 border-[#3b6998] bg-[#102235] px-3 py-2 text-xs text-[#bae6fd]">
                  {tr('正在使用「{name}」的種子與地形設定建立全新世界副本', { name: tr(isRecreatingSourceName) })}
                </div>
              )}

              {/* Minecraft Bedrock Create World Section Switcher: General | Texture Packs | Mods */}
              {renderSectionTabBar(createSection, setCreateSection, newTexturePackId, newEnabledMods)}

              {createSection === 'textures' &&
                renderTexturePackSelector(newTexturePackId, (packId) => {
                  setNewTexturePackId(packId);
                })}

              {createSection === 'mods' &&
                renderModStackSelector(newEnabledMods, (modId) => {
                  const res = toggleDraftModSelection(newEnabledMods, modId);
                  if (res.limitReached) {
                    showNotice(
                      tr('⚠️ 最多只能同時疊加 {max} 個模組！請先停用其中一個模組。', {
                        max: MAX_STACKED_MODS
                      }),
                      'warn'
                    );
                    return;
                  }
                  setNewEnabledMods(res.next);
                })}

              {createSection === 'general' && (
                <>
                  {/* World Name */}
                  <div>
                    <label className="block text-xs font-bold text-[#dcdcdc] mb-1">
                      {tr('世界名稱 (World Name)')}
                    </label>
                    <input
                      type="text"
                      maxLength={64}
                      value={newWorldName}
                      onChange={(e) => setNewWorldName(e.target.value)}
                      placeholder={tr('例如：我的盜版生存世界')}
                      className="w-full rounded-none border-2 border-[#a0a0a0] bg-black px-3 py-2 text-sm text-white placeholder-[#6d6d6d] focus:border-white focus:outline-none"
                    />
                  </div>

              {/* Game Mode */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                  {tr('遊戲模式 (Game Mode)')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setNewGameMode('survival');
                    }}
                    className={`min-h-[44px] p-2.5 text-left border-2 cursor-pointer ${
                      newGameMode === 'survival'
                        ? 'border-white bg-[#2c5e1e] text-white shadow-[inset_2px_2px_0_#59b342,inset_-2px_-3px_0_#1a3b11]'
                        : 'border-black bg-[#4a4a4a] text-[#c8c8c8] hover:bg-[#5a5a5a] shadow-[inset_2px_2px_0_#6d6d6d,inset_-2px_-3px_0_#2b2b2b]'
                    }`}
                  >
                    <div className="font-bold text-xs sm:text-sm">{tr('⚔️ 生存模式 (Survival)')}</div>
                    <span className="mt-0.5 block text-[11px] text-[#d4d4d4]">
                      {tr('採集資源、合成工具、飢餓值與怪物挑戰')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setNewGameMode('creative');
                    }}
                    className={`min-h-[44px] p-2.5 text-left border-2 cursor-pointer ${
                      newGameMode === 'creative'
                        ? 'border-white bg-[#8c5e17] text-white shadow-[inset_2px_2px_0_#e09f3e,inset_-2px_-3px_0_#523509]'
                        : 'border-black bg-[#4a4a4a] text-[#c8c8c8] hover:bg-[#5a5a5a] shadow-[inset_2px_2px_0_#6d6d6d,inset_-2px_-3px_0_#2b2b2b]'
                    }`}
                  >
                    <div className="font-bold text-xs sm:text-sm">{tr('🎨 創造模式 (Creative)')}</div>
                    <span className="mt-0.5 block text-[11px] text-[#d4d4d4]">
                      {tr('無限方塊庫、自由飛行、秒破方塊與無敵')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                  {tr('難度 (Difficulty)')}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['peaceful', 'easy', 'normal', 'hard'] as WorldDifficulty[]).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setNewDifficulty(diff);
                      }}
                      className={`min-h-[38px] px-2 py-1 text-xs font-bold border-2 cursor-pointer ${
                        newDifficulty === diff
                          ? 'border-white bg-[#3b6998] text-white'
                          : 'border-black bg-[#4a4a4a] text-[#c8c8c8] hover:bg-[#5a5a5a]'
                      }`}
                    >
                      {tr(DIFFICULTY_LABELS[diff])}
                    </button>
                  ))}
                </div>
              </div>

              {/* World Type */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1.5">
                  {tr('世界地形類型 (World Type)')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'default' as WorldType, name: '預設地貌', sub: '丘陵與村莊', icon: TreePine, color: 'text-emerald-400' },
                    { id: 'heaven' as WorldType, name: '天堂世界', sub: '浮空以太天島', icon: Sparkles, color: 'text-amber-300' },
                    { id: 'flat' as WorldType, name: '超平坦', sub: '平坦建築基地', icon: Layers, color: 'text-lime-400' },
                    { id: 'mountains' as WorldType, name: '高聳山脈', sub: '險峻雪峰峽谷', icon: Mountain, color: 'text-stone-300' }
                  ].map(({ id, name, sub, icon: Icon, color }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setNewWorldType(id);
                      }}
                      className={`flex flex-col items-center justify-center p-2.5 border-2 text-center cursor-pointer ${
                        newWorldType === id
                          ? 'border-white bg-[#3b6998] text-white'
                          : 'border-black bg-[#3a3a3a] text-[#c8c8c8] hover:bg-[#4a4a4a]'
                      }`}
                    >
                      <Icon className={`h-5 w-5 mb-1 ${color}`} />
                      <span className="font-bold text-xs">{tr(name)}</span>
                      <span className="text-[10px] text-[#bdbdbd] mt-0.5">{tr(sub)}</span>
                    </button>
                  ))}

                  {!educationMode && (
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        if (!isVipActive()) {
                          setIsVipModalOpen(true);
                        } else {
                          setNewWorldType('fusion');
                        }
                      }}
                      className={`col-span-2 sm:col-span-4 flex items-center justify-between p-2.5 border-2 text-left cursor-pointer ${
                        newWorldType === 'fusion'
                          ? 'border-white bg-[#4c1d95] text-white'
                          : 'border-black bg-[#2d1e38] text-[#e9d5ff] hover:bg-[#3b264a]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Crown className="h-5 w-5 text-[#fbbf24] shrink-0" />
                        <div>
                          <div className="font-bold text-xs sm:text-sm text-[#fde047]">
                            {tr('🌌 萬界融合新地形 (Fusion World) · VIP 專屬')}
                          </div>
                          <span className="text-[11px] text-[#d8b4fe] block">
                            {tr('融合丘陵、高山、超平坦與浮空以太天島的複合世界')}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#fde047] shrink-0 ml-2">
                        {isVipActive() ? tr('已解鎖') : tr('NT$ 10/月')}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Seed */}
              <div>
                <label className="block text-xs font-bold text-[#dcdcdc] mb-1">
                  {tr('世界種子碼 (Seed · 留空將自動隨機產生)')}
                </label>
                <input
                  type="text"
                  value={newSeed}
                  onChange={(e) => setNewSeed(e.target.value)}
                  placeholder={tr('例如：88888, diamond, 或任意文字')}
                  className="w-full rounded-none border-2 border-[#a0a0a0] bg-black px-3 py-2 text-sm text-white placeholder-[#6d6d6d] focus:border-white focus:outline-none"
                />
              </div>
                </>
              )}
            </form>
          )}
        </div>

        {/* BOTTOM FOOTER DECK (Classic Minecraft 2-Row Button Bar) */}
        <div className="shrink-0 border-t-2 border-black bg-[#201914]/85 px-4 sm:px-6 py-3">
          {view === 'list' && confirmDeleteId ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#ef4444] bg-[#3f1111] px-3 py-2 text-xs">
              <div className="flex items-center gap-2 text-[#fecaca]">
                <AlertTriangle className="h-4 w-4 text-[#f87171] shrink-0" />
                <span>
                  {tr('確定要永久刪除「{name}」嗎？刪除後無法復原！', {
                    name: tr(worlds.find((w) => w.id === confirmDeleteId)?.name || '')
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setConfirmDeleteId(null);
                  }}
                  className={`${MC_STONE_BTN} px-3 min-h-[38px] text-xs`}
                >
                  {tr('取消')}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteWorld(confirmDeleteId)}
                  className={`${MC_DANGER_BTN} px-3.5 min-h-[38px] text-xs`}
                >
                  {tr('確認刪除')}
                </button>
              </div>
            </div>
          ) : view === 'list' ? (
            <div className="max-w-2xl mx-auto space-y-2">
              {/* Row 1: Play Selected World | Create New World */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!selectedWorld}
                  onClick={() => selectedWorld && handlePlayWorld(selectedWorld)}
                  className={`${MC_GREEN_BTN} flex items-center justify-center gap-2 min-h-[44px] px-4 text-sm tracking-wide`}
                  style={{ textShadow: '1px 1px 0 #1b3d11' }}
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>{tr('進入選定世界')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openCreateView()}
                  className={`${MC_STONE_BTN} flex items-center justify-center gap-2 min-h-[44px] px-4 text-sm tracking-wide`}
                  style={{ textShadow: '1px 1px 0 #2b2b2b' }}
                >
                  <Plus className="h-4 w-4 text-[#fde047]" />
                  <span>{tr('建立新世界')}</span>
                </button>
              </div>

              {/* Row 2: Edit | Delete | Re-Create | Cancel (Exact Minecraft Java Edition layout) */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  disabled={!selectedWorld}
                  onClick={() => selectedWorld && handleOpenEditWorld(selectedWorld)}
                  className={`${MC_STONE_BTN} flex items-center justify-center gap-1.5 min-h-[40px] px-2 text-xs`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{tr('編輯')}</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedWorld}
                  onClick={() => {
                    soundManager.playButtonClick();
                    if (selectedWorld) setConfirmDeleteId(selectedWorld.id);
                  }}
                  className={`${MC_STONE_BTN} flex items-center justify-center gap-1.5 min-h-[40px] px-2 text-xs`}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#fca5a5]" />
                  <span>{tr('刪除')}</span>
                </button>

                <button
                  type="button"
                  disabled={!selectedWorld}
                  onClick={() => selectedWorld && openCreateView(selectedWorld)}
                  className={`${MC_STONE_BTN} flex items-center justify-center gap-1.5 min-h-[40px] px-2 text-xs`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{tr('重建')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    onClose();
                  }}
                  className={`${MC_STONE_BTN} flex items-center justify-center min-h-[40px] px-2 text-xs`}
                >
                  <span>{tr('取消')}</span>
                </button>
              </div>
            </div>
          ) : view === 'edit' ? (
            <div className="max-w-xl mx-auto grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setEditingWorld(null);
                  if (directEditWorldId) {
                    onClose();
                  } else {
                    setView('list');
                  }
                }}
                className={`${MC_STONE_BTN} min-h-[44px] text-sm`}
              >
                {tr('取消')}
              </button>
              <button
                type="submit"
                form="minecraft-edit-world-form"
                disabled={isSavingEdit}
                className={`${MC_GREEN_BTN} flex items-center justify-center gap-2 min-h-[44px] text-sm`}
                style={{ textShadow: '1px 1px 0 #1b3d11' }}
              >
                <Save className="h-4 w-4" />
                <span>{isSavingEdit ? tr('儲存中...') : tr('儲存變更')}</span>
              </button>
            </div>
          ) : (
            <div className="max-w-xl mx-auto grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setView('list');
                }}
                className={`${MC_STONE_BTN} min-h-[44px] text-sm`}
              >
                {tr('取消')}
              </button>
              <button
                type="submit"
                form="minecraft-create-world-form"
                className={`${MC_GREEN_BTN} flex items-center justify-center gap-2 min-h-[44px] text-sm`}
                style={{ textShadow: '1px 1px 0 #1b3d11' }}
              >
                <Plus className="h-4 w-4" />
                <span>{isRecreatingSourceName ? tr('建立重建世界') : tr('建立新世界')}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* VIP Modal for World Creation/Access Restriction (hidden in Education Mode) */}
      {!educationMode && (
        <VipModal
          isOpen={isVipModalOpen}
          onClose={() => setIsVipModalOpen(false)}
          requiredForWorld={true}
          onSuccess={() => {
            setIsVipModalOpen(false);
            setNewWorldType('fusion');
          }}
        />
      )}
    </div>
  );
};
