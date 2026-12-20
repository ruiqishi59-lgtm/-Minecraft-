import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { VoxelWorld } from '../game/world';
import { WeatherManager } from '../game/weather';
import { MobManager } from '../game/mobs';
import { PlayerController } from '../game/player';
import { soundManager } from '../game/audio';
import { EDIBLE_FOOD_IDS } from '../game/crafting';
import { textureManager } from '../game/textures';
import { clearItemIconCache } from '../game/itemIconRenderer';
import { getCustomWorldSpawn } from '../game/customWorlds';
import { getEnabledMods, setEnabledMods } from '../game/mods';
import { CelestialReturnPortalFX } from '../game/celestialPortal';
import { SolarSystemSkyFX } from '../game/solarSystemSky';
import { isBossMobType } from '../game/celestialEntities';
import { DimensionTravelModal, PlayableDimension } from './DimensionTravelModal';
import { HUD } from './HUD';
import { MobileControls } from './MobileControls';
import { InventoryModal } from './InventoryModal';
import { CraftingModal } from './CraftingModal';
import { RecipeGuideModal } from './RecipeGuideModal';
import { ControlsModal } from './ControlsModal';
import { DriveModal } from './DriveModal';
import { MainMenu } from './MainMenu';
import { getTranslations } from '../i18n';
import {
  LanguageProvider,
  getDateLocaleCode,
  setCurrentAppLanguage,
  translateText
} from '../i18nContext';
import { DeathScreen } from './DeathScreen';
import { WorldSelectModal } from './WorldSelectModal';
import { PauseMenu } from './PauseMenu';
import { SettingsModal, SettingsTab } from './SettingsModal';
import { SkinSelectModal } from './SkinSelectModal';
import { VillagerTradeModal } from './VillagerTradeModal';
import { TerrainLoadingScreen } from './TerrainLoadingScreen';
import { BlockTransitionOverlay, BlockTransitionPhase } from './BlockTransitionOverlay';
import { SavingWorldOverlay } from './SavingWorldOverlay';
import { SavingSmileyBadge } from './SavingSmileyBadge';
import { MarketModal, MarketTab } from './MarketModal';
import { clearPendingFestivalBlocks, getPendingFestivalBlocks } from '../game/festivals';
import { VipModal } from './VipModal';
import { TutorialModal } from './TutorialModal';
import { TutorialToast, TUTORIAL_COMPLETED_KEY } from './TutorialToast';
import { AchievementsModal, AchievementToast, AchievementsViewMode } from './AchievementsModal';
import {
  AchievementDefinition,
  AchievementStatKey,
  achievementManager,
  mapCraftedItemToAchievementIds,
  mapMinedBlockToAchievementIds,
  mapPlacedBlockToAchievementIds
} from '../game/achievements';
import { EducationEditionModal, RelativeBlockPlacement } from './EducationEditionModal';
import { BoardEditorModal } from './BoardEditorModal';
import { GoogleAccountModal } from './GoogleAccountModal';
import { MailboxModal } from './MailboxModal';
import { LoginScreen, LoginPortalMode } from './LoginScreen';
import { EditionTransitionOverlay } from './EditionTransitionOverlay';
import { DEFAULT_STUDIO_INTRO_COLOR, StudioIntroSplash } from './StudioIntroSplash';
import { PreLoginConsentModal, hasAcceptedDisclaimer } from './PreLoginConsentModal';
import { SleepOverlay } from './SleepOverlay';
import { CreditsModal } from './CreditsModal';
import { hasPromptedNotifications, sendGameNotification } from '../utils/notifications';
import { worldStorage } from '../game/worldStorage';
import {
  WeatherType,
  WorldSaveData,
  PlayerStats,
  GameSettings,
  MobEntity,
  BiomeType,
  BlockType,
  InventoryItem,
  BoardColorMode,
  BoardMetadata,
  BoardSize,
  GameServerInfo,
  RemotePlayer,
  ServerChatMessage,
  PlayerInteractionAction,
  PlayerEmoteId
} from '../types';
import { calculateBlockMining, getBlockDisplayName } from '../game/mining';
import { DynamicWorldFXManager } from '../game/dynamicWorldFX';
import { BoatManager, VehicleKind, isLandVehicleKind } from '../game/boats';
import { MultiplayerClient } from '../game/multiplayer';
import { ServerBrowserModal, getMultiplayerDisplayName } from './ServerBrowserModal';
import { MultiplayerChat } from './MultiplayerChat';
import { SingleplayerChatPanel } from './SingleplayerChatPanel';
import { ChatReportModal, ChatReportTarget } from './ChatReportModal';
import {
  sanitizeChatText,
  getMutedSenders,
  muteSender,
  clearMutedSenders
} from '../utils/chatModeration';
import { EmotePickerModal, PLAYER_EMOTE_OPTIONS } from './EmotePickerModal';
import { FriendsModal } from './FriendsModal';
import { ChestModal, clearChestStorage } from './ChestModal';
import { ITEM_DEFINITIONS } from '../game/crafting';
import { getStoredUser, isVipActive, loginWithGoogleAccount, logoutGoogleAccount } from '../utils/googleAuth';
import {
  PLAYER_NAME_UPDATED_EVENT,
  getCustomPlayerName,
  resolveEffectivePlayerName
} from '../utils/playerName';
import { broadcastUiButtonScale } from '../utils/fullscreen';
import { GuestAgeProfile, getStoredGuestAgeProfile } from '../utils/guestVerification';
import { DEFAULT_EDUCATION_SKIN_ID, isEducationCourseSkin } from '../game/skins';
import { detectTouchOrTabletDevice, getDeviceCategory } from '../utils/device';
import { applyFullscreenCanvasStyle, isMobileOrTabletGPU, isSoftwareWebGL } from '../utils/webgl';
import {
  FriendshipDoc,
  PlayerProfileDoc,
  WorldInviteDoc,
  auth,
  canAccessEducationEdition,
  canAccessOriginalEdition,
  ensureUserSecurityProfile,
  getAccountEditionScope,
  getMoeInstitutionLabel,
  isVerifiedGoogleUser,
  logSecurityEvent,
  respondToWorldInvite,
  saveWorldToCloud,
  sendFriendRequest,
  sendWorldInvite,
  signInWithMoeEducationFirebase,
  subscribeAuthState,
  subscribeFriendProfiles,
  subscribeFriendships,
  subscribeIncomingWorldInvites,
  syncMyPlayerProfile
} from '../firebase';
import { User } from 'firebase/auth';
import { Play, Smartphone, Monitor, GraduationCap, Users, Check, X, Sparkles } from 'lucide-react';

export const GameCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [skyBackdrop, setSkyBackdrop] = useState<string>(
    'linear-gradient(180deg, #5d98eb 0%, #8bc2fc 62%, #c2e0ff 100%)'
  );
  const lastBackdropHexRef = useRef<string>('');

  // Engine references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const worldRef = useRef<VoxelWorld | null>(null);
  const weatherRef = useRef<WeatherManager | null>(null);
  const mobManagerRef = useRef<MobManager | null>(null);
  const boatManagerRef = useRef<BoatManager | null>(null);
  const multiplayerRef = useRef<MultiplayerClient | null>(null);
  const playerRef = useRef<PlayerController | null>(null);
  const eyeProjectilesRef = useRef<
    {
      mesh: THREE.Group;
      start: THREE.Vector3;
      target: THREE.Vector3;
      elapsed: number;
      duration: number;
    }[]
  >([]);
  const lastEyeThrowTimeRef = useRef<number>(0);

  // Tablet & Mobile touch mode detection (supports iPadOS, Android tablets, coarse pointers, & narrow screens)
  const [isMobileMode, setIsMobileMode] = useState<boolean>(() => detectTouchOrTabletDevice());
  const userToggledTouchRef = useRef(false);

  useEffect(() => {
    const handleFirstTouch = () => {
      if (!userToggledTouchRef.current) {
        setIsMobileMode(true);
      }
    };
    window.addEventListener('touchstart', handleFirstTouch, { once: true, passive: true });
    return () => window.removeEventListener('touchstart', handleFirstTouch);
  }, []);

  // Studio Intro Splash (Dungeons-style Rickie-2015 boot animation - enabled on entry by default, toggleable in Settings)
  const [showStudioIntro, setShowStudioIntro] = useState<boolean>(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('minecraft_settings') : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.studioIntroEnabled !== false;
      }
    } catch {}
    return true;
  });
  const showStudioIntroRef = useRef(showStudioIntro);
  showStudioIntroRef.current = showStudioIntro;

  // Pre-login Disclaimer & Notification Permission Gate + Education Edition Disclaimer Gate
  const [preLoginReady, setPreLoginReady] = useState<boolean>(
    () => hasAcceptedDisclaimer('original') && hasPromptedNotifications()
  );
  const [eduDisclaimerPending, setEduDisclaimerPending] = useState<boolean>(false);

  // Firebase Authentication & Login Screen State
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(() => auth.currentUser);
  const [showLoginScreen, setShowLoginScreen] = useState(true);
  const showLoginScreenRef = useRef(true);
  showLoginScreenRef.current = showLoginScreen;
  const [loginPortalMode, setLoginPortalMode] = useState<LoginPortalMode>('default');
  const [editionTransition, setEditionTransition] = useState<{
    target: 'education' | 'original';
    nextStep: 'enter_education' | 'education_login' | 'enter_original' | 'original_login';
  } | null>(null);
  const editionTransitionRef = useRef(editionTransition);
  editionTransitionRef.current = editionTransition;
  const guestDismissedRef = useRef(false);
  const [guestAgeProfile, setGuestAgeProfile] = useState<GuestAgeProfile | null>(() =>
    getStoredGuestAgeProfile()
  );
  const isGuestMode = !isVerifiedGoogleUser(authUser);

  // Keep verified Firebase Google Auth profile strictly synced in memory (clear on sign out)
  useEffect(() => {
    const unsub = subscribeAuthState((fbUser) => {
      setAuthReady(true);
      setAuthUser(fbUser);
      if (fbUser && isVerifiedGoogleUser(fbUser) && fbUser.email) {
        loginWithGoogleAccount({
          id: fbUser.uid,
          email: fbUser.email,
          name: fbUser.displayName || fbUser.email.split('@')[0] || translateText('冒險家'),
          avatar: fbUser.photoURL || undefined
        });
        ensureUserSecurityProfile(fbUser, getDeviceCategory()).catch(() => {});
        setShowLoginScreen(false);
        setLoginPortalMode('default');
      } else {
        logoutGoogleAccount();
        if (!guestDismissedRef.current) {
          setShowLoginScreen(true);
        }
      }
    });
    return unsub;
  }, []);

  // Flow screens: Main Menu & Death Screen
  const [isMainMenu, setIsMainMenu] = useState(true);
  const isMainMenuRef = useRef(true);
  useEffect(() => {
    isMainMenuRef.current = isMainMenu;
  }, [isMainMenu]);

  const [isDead, setIsDead] = useState(false);
  const isDeadRef = useRef(false);
  const [deathReason, setDeathReason] = useState('被骷髏擊敗了');

  // React UI States
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isCraftingOpen, setIsCraftingOpen] = useState(false);
  const [craftingOpenedViaTable, setCraftingOpenedViaTable] = useState(false);
  const [isRecipeGuideOpen, setIsRecipeGuideOpen] = useState(false);
  const [recipeGuideFocusItemId, setRecipeGuideFocusItemId] = useState<string | undefined>(undefined);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isDriveOpen, setIsDriveOpen] = useState(false);
  const [isWorldSelectOpen, setIsWorldSelectOpen] = useState(false);
  const [worldSelectDirectEditId, setWorldSelectDirectEditId] = useState<string | null>(null);
  const [worldSelectDirectEditSection, setWorldSelectDirectEditSection] = useState<'general' | 'textures' | 'mods' | null>(null);
  const [isPauseOpen, setIsPauseOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTab | undefined>(undefined);
  const settingsDirectInWorldRef = useRef(false);
  const [isSkinSelectOpen, setIsSkinSelectOpen] = useState(false);
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [marketInitialTab, setMarketInitialTab] = useState<MarketTab>('marketplace');
  const [activeTexturePackId, setActiveTexturePackId] = useState<string>(() => {
    try {
      return (typeof window !== 'undefined' && localStorage.getItem('minecraft_texture_pack_v1')) || 'classic';
    } catch {
      return 'classic';
    }
  });
  const [isVipOpen, setIsVipOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [achievementsInitialView, setAchievementsInitialView] = useState<AchievementsViewMode>('badges');
  const [achievementsProgress, setAchievementsProgress] = useState(() => achievementManager.getProgress());
  const [achievementToastQueue, setAchievementToastQueue] = useState<AchievementDefinition[]>([]);
  const [isLiveTutorialActive, setIsLiveTutorialActive] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem(TUTORIAL_COMPLETED_KEY) !== 'true';
    } catch {
      return true;
    }
  });
  const [hasOpenedCraftOrInv, setHasOpenedCraftOrInv] = useState(false);
  const [modifiedBlocksCount, setModifiedBlocksCount] = useState(0);
  const [isEducationOpen, setIsEducationOpen] = useState(false);
  const [editingBoardTarget, setEditingBoardTarget] = useState<{
    coords: { x: number; y: number; z: number };
    meta: BoardMetadata;
  } | null>(null);
  const [isSigningInMoe, setIsSigningInMoe] = useState(false);
  const [moeAuthError, setMoeAuthError] = useState<string | null>(null);
  const [isGoogleAccountOpen, setIsGoogleAccountOpen] = useState(false);
  const [isMailboxOpen, setIsMailboxOpen] = useState(false);
  const [mailboxUnreadCount, setMailboxUnreadCount] = useState(0);
  const [selectedVillager, setSelectedVillager] = useState<MobEntity | null>(null);
  const [isTerrainLoading, setIsTerrainLoading] = useState(false);
  const [isSavingExitOpen, setIsSavingExitOpen] = useState(false);
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);
  const [sleepUiState, setSleepUiState] = useState<{
    active: boolean;
    elapsed: number;
    duration: number;
    timeText: string;
  }>({
    active: false,
    elapsed: 0,
    duration: 10.0,
    timeText: '22:00'
  });
  const [terrainLoadingStage, setTerrainLoadingStage] = useState('building_terrain');
  const [currentDimension, setCurrentDimension] = useState<PlayableDimension>('heaven');
  const currentDimensionRef = useRef<PlayableDimension>('heaven');
  const [isDimensionModalOpen, setIsDimensionModalOpen] = useState(false);
  const [currentWorld, setCurrentWorld] = useState<WorldSaveData | null>(null);
  const currentWorldRef = useRef<WorldSaveData | null>(null);
  const activeTexturePackIdRef = useRef<string>(activeTexturePackId);
  const gameSettingsRef = useRef<GameSettings | null>(null);
  const lastLocalSaveSigRef = useRef<string>('');
  const lastCloudSyncAtRef = useRef<number>(0);
  const [saveIndicatorState, setSaveIndicatorState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const saveToSavedTimerRef = useRef<number | null>(null);
  const saveToIdleTimerRef = useRef<number | null>(null);
  const [blockTransitionPhase, setBlockTransitionPhase] = useState<BlockTransitionPhase>('idle');
  const [blockTransitionWorldName, setBlockTransitionWorldName] = useState<string>('');
  const blockTransitionTimersRef = useRef<number[]>([]);
  const clearBlockTransitionTimers = useCallback(() => {
    for (const id of blockTransitionTimersRef.current) {
      window.clearTimeout(id);
    }
    blockTransitionTimersRef.current = [];
  }, []);
  const [spawnProtectionTimer, setSpawnProtectionTimer] = useState(0);

  // Heaven & Celestial Boss state
  const [isSeraphimDefeated, setIsSeraphimDefeated] = useState(false);
  const [bossInfo, setBossInfo] = useState<{
    id: string;
    title: string;
    health: number;
    maxHealth: number;
    phase?: number;
    bossType?: string;
    remainingBossCount?: number;
    avatarUrl?: string;
  } | null>(null);
  const [portalLockedNotice, setPortalLockedNotice] = useState<string | null>(null);
  const portalLockedTimerRef = useRef<number | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const actionToastTimerRef = useRef<number | null>(null);
  const [chestTarget, setChestTarget] = useState<{ coords: { x: number; y: number; z: number } } | null>(null);

  // Synchronous refs for game loop state & pause checking
  const isPauseOpenRef = useRef(false);
  const isInventoryOpenRef = useRef(false);
  const isCraftingOpenRef = useRef(false);
  const isRecipeGuideOpenRef = useRef(false);
  const isHelpOpenRef = useRef(false);
  const isDriveOpenRef = useRef(false);
  const isWorldSelectOpenRef = useRef(false);
  const isSettingsOpenRef = useRef(false);
  const isSkinSelectOpenRef = useRef(false);
  const isTradeOpenRef = useRef(false);
  const isMarketOpenRef = useRef(false);
  const isVipOpenRef = useRef(false);
  const isTutorialOpenRef = useRef(false);
  const isAchievementsOpenRef = useRef(false);
  const isEducationOpenRef = useRef(false);
  const isBoardEditorOpenRef = useRef(false);
  const isChestOpenRef = useRef(false);
  const isMailboxOpenRef = useRef(false);
  const isFriendsOpenRef = useRef(false);
  const isServerBrowserOpenRef = useRef(false);
  const isSpChatOpenRef = useRef(false);
  const isEmotesOpenRef = useRef(false);
  const isChatReportOpenRef = useRef(false);
  const isMultiplayerActiveRef = useRef(false);
  const isTerrainLoadingRef = useRef(false);
  const isMobileModeRef = useRef(false);
  const isPausedRef = useRef(false);
  const isCreditsOpenRef = useRef(false);
  const creditsReturnToSettingsRef = useRef(false);
  const achievementsReturnToSettingsRef = useRef(false);
  const isSleepingRef = useRef(false);
  const shadowsEnabledRef = useRef(true);
  const showFpsRef = useRef(false);
  const sleepAnimRef = useRef<{
    active: boolean;
    elapsed: number;
    duration: number;
    startTimeOfDay: number;
    targetTimeOfDay: number;
    bedX: number;
    bedY: number;
    bedZ: number;
    startCamX: number;
    startCamY: number;
    startCamZ: number;
    startYaw: number;
    startPitch: number;
    targetYaw: number;
    lastUiSync: number;
  } | null>(null);
  const cancelSleepRef = useRef<(completed?: boolean) => void>(() => {});
  const unlockAchievementRef = useRef<(achievementId: string) => void>(() => {});
  const educationModeRef = useRef(false);

  // Friends & World Invites state
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [friendships, setFriendships] = useState<FriendshipDoc[]>([]);
  const [friendProfiles, setFriendProfiles] = useState<Record<string, PlayerProfileDoc>>({});
  const [incomingInvites, setIncomingInvites] = useState<WorldInviteDoc[]>([]);
  const seenInviteIdsRef = useRef<Set<string>>(new Set());

  // WebRTC Multiplayer state
  const [isServerBrowserOpen, setIsServerBrowserOpen] = useState(false);
  const [isMultiplayerActive, setIsMultiplayerActive] = useState(false);
  const [mpRoomId, setMpRoomId] = useState('');
  const [mpRoomCode, setMpRoomCode] = useState('');
  const mpRoomIdRef = useRef('');
  const mpRoomCodeRef = useRef('');
  const [mpServerName, setMpServerName] = useState('');
  const [mpPlayers, setMpPlayers] = useState<RemotePlayer[]>([]);
  const [mpChatMessages, setMpChatMessages] = useState<ServerChatMessage[]>([]);
  const [mpChatToggleSignal, setMpChatToggleSignal] = useState(0);
  const [isSpChatOpen, setIsSpChatOpen] = useState(false);
  const [spChatMessages, setSpChatMessages] = useState<ServerChatMessage[]>([]);
  const [reportTarget, setReportTarget] = useState<ChatReportTarget | null>(null);
  const [mutedChatSenders, setMutedChatSenders] = useState<Set<string>>(() => getMutedSenders());
  const [hiddenSpMessageIds, setHiddenSpMessageIds] = useState<Set<string>>(() => new Set());
  const [isEmotesOpen, setIsEmotesOpen] = useState(false);
  const [activeEmoteId, setActiveEmoteId] = useState<PlayerEmoteId | null>(null);
  const [isSittingState, setIsSittingState] = useState(false);
  const [mpStats, setMpStats] = useState<{
    isConnected: boolean;
    peerCount: number;
    webrtcReadyCount: number;
    ping: number;
  }>({
    isConnected: false,
    peerCount: 0,
    webrtcReadyCount: 0,
    ping: 20
  });

  const triggerActionToast = useCallback((msg: string) => {
    setActionToast(msg);
    if (actionToastTimerRef.current) window.clearTimeout(actionToastTimerRef.current);
    actionToastTimerRef.current = window.setTimeout(() => {
      setActionToast(null);
    }, 3200);
  }, []);

  // Keep refs and paused flags strictly in sync
  useEffect(() => {
    isPauseOpenRef.current = isPauseOpen;
    isInventoryOpenRef.current = isInventoryOpen;
    isCraftingOpenRef.current = isCraftingOpen;
    isRecipeGuideOpenRef.current = isRecipeGuideOpen;
    isHelpOpenRef.current = isHelpOpen;
    isDriveOpenRef.current = isDriveOpen;
    isWorldSelectOpenRef.current = isWorldSelectOpen;
    isSettingsOpenRef.current = isSettingsOpen;
    isSkinSelectOpenRef.current = isSkinSelectOpen;
    isTradeOpenRef.current = isTradeOpen;
    isMarketOpenRef.current = isMarketOpen;
    isVipOpenRef.current = isVipOpen;
    isTutorialOpenRef.current = isTutorialOpen;
    isAchievementsOpenRef.current = isAchievementsOpen;
    isEducationOpenRef.current = isEducationOpen;
    isBoardEditorOpenRef.current = Boolean(editingBoardTarget);
    isChestOpenRef.current = Boolean(chestTarget);
    isMailboxOpenRef.current = isMailboxOpen;
    isFriendsOpenRef.current = isFriendsOpen;
    isServerBrowserOpenRef.current = isServerBrowserOpen;
    isSpChatOpenRef.current = isSpChatOpen;
    isEmotesOpenRef.current = isEmotesOpen;
    isChatReportOpenRef.current = Boolean(reportTarget);
    isMultiplayerActiveRef.current = isMultiplayerActive;
    mpRoomIdRef.current = mpRoomId;
    mpRoomCodeRef.current = mpRoomCode;
    isTerrainLoadingRef.current = isTerrainLoading;
    isMobileModeRef.current = isMobileMode;
    isCreditsOpenRef.current = isCreditsOpen;
    isSleepingRef.current = sleepUiState.active;
    currentDimensionRef.current = currentDimension;
    currentWorldRef.current = currentWorld;
    activeTexturePackIdRef.current = activeTexturePackId;
    gameSettingsRef.current = gameSettings;

    const paused =
      isPauseOpen ||
      isCraftingOpen ||
      isRecipeGuideOpen ||
      isSettingsOpen ||
      isSkinSelectOpen ||
      isWorldSelectOpen ||
      isServerBrowserOpen ||
      isTradeOpen ||
      isHelpOpen ||
      isDriveOpen ||
      isMarketOpen ||
      isVipOpen ||
      isTutorialOpen ||
      isAchievementsOpen ||
      isEducationOpen ||
      Boolean(editingBoardTarget) ||
      Boolean(chestTarget) ||
      Boolean(reportTarget) ||
      isGoogleAccountOpen ||
      isMailboxOpen ||
      isFriendsOpen ||
      isCreditsOpen ||
      !preLoginReady ||
      eduDisclaimerPending ||
      showLoginScreen ||
      Boolean(editionTransition) ||
      isTerrainLoading ||
      isSavingExitOpen;
    isPausedRef.current = paused;

    if (playerRef.current) {
      playerRef.current.isPaused = paused;
    }
    if (mobManagerRef.current) {
      mobManagerRef.current.isPaused = paused;
    }
  }, [
    isPauseOpen,
    isInventoryOpen,
    isCraftingOpen,
    isRecipeGuideOpen,
    isHelpOpen,
    isDriveOpen,
    isWorldSelectOpen,
    isServerBrowserOpen,
    isMultiplayerActive,
    mpRoomId,
    mpRoomCode,
    isSettingsOpen,
    isSkinSelectOpen,
    isTradeOpen,
    isMarketOpen,
    isVipOpen,
    isTutorialOpen,
    isAchievementsOpen,
    isEducationOpen,
    editingBoardTarget,
    chestTarget,
    isGoogleAccountOpen,
    isMailboxOpen,
    isFriendsOpen,
    isSpChatOpen,
    isEmotesOpen,
    reportTarget,
    isCreditsOpen,
    sleepUiState.active,
    preLoginReady,
    eduDisclaimerPending,
    showLoginScreen,
    editionTransition,
    isTerrainLoading,
    isSavingExitOpen,
    isMobileMode
  ]);

  const handleCancelSleep = useCallback(
    (completed = false) => {
      const anim = sleepAnimRef.current;
      if (!anim) return;
      sleepAnimRef.current = null;
      isSleepingRef.current = false;

      if (playerRef.current) {
        playerRef.current.sleepPose = null;
        if (completed) {
          playerRef.current.stats.health = Math.min(
            playerRef.current.stats.maxHealth,
            playerRef.current.stats.health + 8
          );
          setPlayerStats({ ...playerRef.current.stats });
        }
        playerRef.current.camera.rotation.z = 0;
        playerRef.current.updateHeldItemMesh();
      }

      if (weatherRef.current && completed) {
        weatherRef.current.timeOfDay = 0.02;
        weatherRef.current.setWeather('clear');
        setCurrentWeather('clear');
      }

      setSleepUiState({
        active: false,
        elapsed: 0,
        duration: 10.0,
        timeText: weatherRef.current?.getTimeDisplay().text || '06:00'
      });

      if (completed) {
        soundManager.playAetherChime();
        unlockAchievementRef.current('night_survivor');
        triggerActionToast(translateText('☀️ 早安！睡了一頓好覺，迎接金色黎明並恢復體力'));
      } else {
        soundManager.playButtonClick();
        triggerActionToast(translateText('🛏️ 已離開床鋪（重生點仍已保存）'));
        if (!isMobileModeRef.current && rendererRef.current) {
          rendererRef.current.domElement.requestPointerLock();
        }
      }
    },
    [triggerActionToast]
  );

  cancelSleepRef.current = handleCancelSleep;

  useEffect(() => {
    if (isInventoryOpen || isCraftingOpen) {
      setHasOpenedCraftOrInv(true);
    }
  }, [isInventoryOpen, isCraftingOpen]);

  const [gameSettings, setGameSettings] = useState<GameSettings>(() => {
    const defaultSettings: GameSettings = {
      language: 'zh-TW',
      fov: 75,
      renderDistance: 5,
      masterVolume: 80,
      musicVolume: 60,
      musicEnabled: true,
      musicTrack: 'sakura_garden',
      playerName: getCustomPlayerName(),
      showClouds: true,
      skinId: (typeof window !== 'undefined' && localStorage.getItem('minecraft_player_skin')) || 'steve',
      mouseSensitivity: 100,
      difficulty: 'normal',
      showCoordinates: false,
      viewBobbing: true,
      isMobileMode: false,
      educationMode: false,
      studioIntroEnabled: true,
      studioIntroColor: DEFAULT_STUDIO_INTRO_COLOR,
      introAudioEnabled: true,
      touchControlScheme: 'dpad',
      touchButtonSize: 100,
      uiButtonScale: 100,
      autoJump: true,
      swapJumpAndSneak: false,
      splitControls: false,
      showFps: false
    };
    const saved = typeof window !== 'undefined' ? localStorage.getItem('minecraft_settings') : null;
    if (saved) {
      try {
        const parsed = { ...defaultSettings, ...JSON.parse(saved) };
        if (typeof window !== 'undefined' && !localStorage.getItem('minecraft_intro_audio_default_v3')) {
          parsed.introAudioEnabled = true;
          localStorage.setItem('minecraft_intro_audio_default_v3', '1');
        }
        if (typeof window !== 'undefined' && !localStorage.getItem('minecraft_render_dist_v2')) {
          parsed.renderDistance = Math.max(5, Number(parsed.renderDistance) || 5);
          localStorage.setItem('minecraft_render_dist_v2', '1');
        }
        return parsed;
      } catch {}
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('minecraft_intro_audio_default_v3', '1');
        localStorage.setItem('minecraft_render_dist_v2', '1');
      } catch {}
    }
    return defaultSettings;
  });

  setCurrentAppLanguage(gameSettings.language || 'zh-TW');

  const [currentFps, setCurrentFps] = useState<number>(60);

  useEffect(() => {
    educationModeRef.current = Boolean(gameSettings.educationMode);
    if (gameSettings.educationMode && preLoginReady && !hasAcceptedDisclaimer('education')) {
      setEduDisclaimerPending(true);
    }
    if (gameSettings.educationMode) {
      setIsMarketOpen(false);
      setIsVipOpen(false);
      if (!isEducationCourseSkin(gameSettings.skinId)) {
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem('minecraft_original_player_skin', gameSettings.skinId || 'steve');
          }
        } catch {}
        const savedEduSkin =
          typeof window !== 'undefined' ? localStorage.getItem('minecraft_edu_player_skin') : null;
        const nextEduSkin =
          savedEduSkin && isEducationCourseSkin(savedEduSkin) ? savedEduSkin : DEFAULT_EDUCATION_SKIN_ID;
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem('minecraft_player_skin', nextEduSkin);
          }
        } catch {}
        setGameSettings((prev) => ({ ...prev, skinId: nextEduSkin }));
        playerRef.current?.refreshSkin();
      }
    } else {
      setIsEducationOpen(false);
      if (isEducationCourseSkin(gameSettings.skinId)) {
        const savedOrigSkin =
          typeof window !== 'undefined' ? localStorage.getItem('minecraft_original_player_skin') : null;
        if (savedOrigSkin && !isEducationCourseSkin(savedOrigSkin)) {
          try {
            if (typeof window !== 'undefined') {
              localStorage.setItem('minecraft_player_skin', savedOrigSkin);
            }
          } catch {}
          setGameSettings((prev) => ({ ...prev, skinId: savedOrigSkin }));
          playerRef.current?.refreshSkin();
        }
      }
    }
  }, [gameSettings.educationMode, gameSettings.skinId, preLoginReady]);

  // Enforce strict Guest Mode locks on Marketplace & Multiplayer whenever not signed in
  useEffect(() => {
    if (isGuestMode) {
      setIsMarketOpen(false);
      setIsVipOpen(false);
      setIsServerBrowserOpen(false);
    }
  }, [isGuestMode]);

  // Enforce strict account & guest-age-based edition isolation (ruiqishi59@gmail.com exempt)
  const lastEnforcedUidRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!authReady || editionTransition) return;
    const scope = getAccountEditionScope(authUser, guestAgeProfile);
    const currentUid = authUser?.uid || null;
    const uidChanged =
      lastEnforcedUidRef.current !== undefined && lastEnforcedUidRef.current !== currentUid;
    lastEnforcedUidRef.current = currentUid;

    if ((scope === 'education_only' || scope === 'guest_education') && !gameSettings.educationMode) {
      if (uidChanged && !showLoginScreen) {
        setIsGoogleAccountOpen(false);
        setIsSettingsOpen(false);
        setEditionTransition({ target: 'education', nextStep: 'enter_education' });
      } else {
        setGameSettings((prev) => ({ ...prev, educationMode: true }));
      }
    } else if (
      (scope === 'original_only' || scope === 'guest_original') &&
      gameSettings.educationMode
    ) {
      if (uidChanged && !showLoginScreen) {
        setIsGoogleAccountOpen(false);
        setIsSettingsOpen(false);
        setIsEducationOpen(false);
        setEditionTransition({ target: 'original', nextStep: 'enter_original' });
      } else {
        setGameSettings((prev) => ({ ...prev, educationMode: false }));
        setIsEducationOpen(false);
      }
    }
  }, [authReady, authUser, guestAgeProfile, gameSettings.educationMode, editionTransition, showLoginScreen]);

  // Real-time Firestore subscriptions for Friends & Incoming World Invites
  useEffect(() => {
    if (!authReady || !authUser || !isVerifiedGoogleUser(authUser)) {
      setFriendships([]);
      setFriendProfiles({});
      setIncomingInvites([]);
      seenInviteIdsRef.current.clear();
      return;
    }

    const unsubFriends = subscribeFriendships(authUser, (list) => {
      setFriendships(list);
    });

    const unsubInvites = subscribeIncomingWorldInvites(authUser, (invites) => {
      setIncomingInvites(invites);
      invites.forEach((inv) => {
        if (!seenInviteIdsRef.current.has(inv.id)) {
          seenInviteIdsRef.current.add(inv.id);
          soundManager.playAetherChime();
          sendGameNotification(
            translateText('盜版Rickie-2015 · 好友世界邀請'),
            translateText('{from} 邀請你進入「{world}」', {
              from: inv.fromName,
              world: translateText(inv.worldName)
            })
          );
          triggerActionToast(
            translateText('📨 好友「{from}」邀請你加入「{world}」！', {
              from: inv.fromName,
              world: translateText(inv.worldName)
            })
          );
        }
      });
    });

    return () => {
      unsubFriends();
      unsubInvites();
    };
  }, [authReady, authUser, triggerActionToast]);

  const acceptedFriendUids = useMemo(() => {
    if (!authUser) return [];
    return friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => (f.requesterUid === authUser.uid ? f.recipientUid : f.requesterUid));
  }, [friendships, authUser]);

  const knownFriendUids = useMemo(() => {
    if (!authUser) return [];
    return friendships.map((f) => (f.requesterUid === authUser.uid ? f.recipientUid : f.requesterUid));
  }, [friendships, authUser]);

  const pendingFriendsBadgeCount = useMemo(() => {
    if (!authUser) return 0;
    const pendingReqs = friendships.filter(
      (f) => f.status === 'pending' && f.recipientUid === authUser.uid
    ).length;
    return pendingReqs + incomingInvites.length;
  }, [friendships, authUser, incomingInvites]);

  useEffect(() => {
    if (!authReady || !authUser || !isVerifiedGoogleUser(authUser) || acceptedFriendUids.length === 0) {
      setFriendProfiles({});
      return;
    }
    return subscribeFriendProfiles(acceptedFriendUids, setFriendProfiles);
  }, [authReady, authUser, acceptedFriendUids]);

  // Sync player profile & live presence/world/room info for friends
  useEffect(() => {
    if (!authReady || !authUser || !isVerifiedGoogleUser(authUser)) return;

    const pushPresence = (online: boolean) => {
      const inWorld = !isMainMenu;
      void syncMyPlayerProfile(authUser, {
        skinId: gameSettings.skinId || 'steve',
        isOnline: online,
        activeRoomId: inWorld && isMultiplayerActive ? mpRoomId : '',
        activeRoomCode: inWorld && isMultiplayerActive ? mpRoomCode : '',
        activeWorldName: inWorld
          ? currentWorld?.name ||
            mpServerName ||
            translateText(
              currentDimension === 'cosmos'
                ? '宇宙星域'
                : currentDimension === 'sun'
                  ? '太陽神域'
                  : currentDimension === 'moon'
                    ? '月球荒境'
                    : currentDimension === 'heaven'
                      ? '天堂以太世界'
                      : '我的世界'
            )
          : '',
        activeWorldType: inWorld
          ? (() => {
              const rawWt = currentWorld?.worldType || currentDimension;
              return rawWt === 'sun' || rawWt === 'moon' || rawWt === 'cosmos' ? 'heaven' : rawWt;
            })()
          : 'none',
        activeGameMode: inWorld ? currentWorld?.gameMode || 'survival' : 'none',
        activeSeed: inWorld ? currentWorld?.seed ?? worldRef.current?.currentSeed ?? 0 : 0
      });
    };

    pushPresence(true);
    const heartbeat = window.setInterval(() => {
      pushPresence(true);
    }, 45_000);

    return () => {
      window.clearInterval(heartbeat);
    };
  }, [
    authReady,
    authUser,
    gameSettings.skinId,
    isMainMenu,
    isMultiplayerActive,
    mpRoomId,
    mpRoomCode,
    mpServerName,
    currentWorld,
    currentDimension
  ]);

  // Sync settings with audio, camera, weather & difficulty
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('minecraft_settings', JSON.stringify(gameSettings));
    }
    broadcastUiButtonScale(gameSettings.uiButtonScale ?? 100);
    soundManager.setMasterVolume(gameSettings.masterVolume);
    soundManager.setMusicVolume(gameSettings.musicVolume);
    soundManager.setMusicEnabled(showStudioIntro ? false : gameSettings.musicEnabled);
    soundManager.setBgmTrack(gameSettings.musicTrack || 'sakura_garden');
    const shadowsOn = gameSettings.shadowsEnabled !== false;
    shadowsEnabledRef.current = shadowsOn;
    showFpsRef.current = Boolean(gameSettings.showFps);
    const softwareGl = isSoftwareWebGL();
    const compactGpu = isMobileOrTabletGPU();
    if (rendererRef.current) {
      rendererRef.current.shadowMap.enabled = !softwareGl && shadowsOn;
      rendererRef.current.shadowMap.needsUpdate = true;
    }
    if (weatherRef.current) {
      weatherRef.current.sunLight.castShadow = !softwareGl && shadowsOn;
      const desiredSize = compactGpu ? 1024 : 2048;
      if (weatherRef.current.sunLight.shadow.mapSize.width !== desiredSize) {
        weatherRef.current.sunLight.shadow.mapSize.set(desiredSize, desiredSize);
        weatherRef.current.sunLight.shadow.map?.dispose();
        weatherRef.current.sunLight.shadow.map = null;
      }
      weatherRef.current.setCloudsVisible(gameSettings.showClouds);
    }
    if (mobManagerRef.current) {
      mobManagerRef.current.difficulty = gameSettings.difficulty;
    }
    if (worldRef.current) {
      const safeRenderDist = Number.isFinite(gameSettings.renderDistance)
        ? Math.max(2, Math.min(6, gameSettings.renderDistance))
        : 5;
      worldRef.current.setRenderRadius(safeRenderDist, playerRef.current?.camera.position);
    }
    if (playerRef.current) {
      playerRef.current.mouseSensitivityMultiplier = Number.isFinite(gameSettings.mouseSensitivity)
        ? gameSettings.mouseSensitivity
        : 1.0;
      playerRef.current.viewBobbing = gameSettings.viewBobbing;
      playerRef.current.autoJumpEnabled = gameSettings.autoJump !== false;
      playerRef.current.handLightEnabled = gameSettings.handLightEnabled !== false;
      if (gameSettings.viewMode && playerRef.current.viewMode !== gameSettings.viewMode) {
        playerRef.current.viewMode = gameSettings.viewMode;
        playerRef.current.updateHeldItemMesh();
      }
      const safeFov =
        Number.isFinite(gameSettings.fov) && gameSettings.fov >= 40 && gameSettings.fov <= 120
          ? gameSettings.fov
          : 75;
      playerRef.current.camera.fov = safeFov;
      playerRef.current.camera.updateProjectionMatrix();
      playerRef.current.updateHeldItemMesh();
    }
  }, [gameSettings, showStudioIntro]);

  useEffect(() => {
    const syncPlayerName = () => {
      const updated = getCustomPlayerName();
      setGameSettings((prev) =>
        prev.playerName === updated ? prev : { ...prev, playerName: updated }
      );
    };
    window.addEventListener(PLAYER_NAME_UPDATED_EVENT, syncPlayerName);
    return () => window.removeEventListener(PLAYER_NAME_UPDATED_EVENT, syncPlayerName);
  }, []);

  // HUD sync states
  const [activeHotbarIndex, setActiveHotbarIndex] = useState(0);
  const [inventoryState, setInventoryState] = useState(playerRef.current?.inventory || []);
  const [armorState, setArmorState] = useState<(InventoryItem | null)[]>(
    playerRef.current?.armor || [null, null, null, null]
  );
  const [timeInfo, setTimeInfo] = useState({ hours: 12, minutes: 0, text: '12:00', icon: '☀️' });
  const [currentWeather, setCurrentWeather] = useState<WeatherType>('clear');
  const [isLightning, setIsLightning] = useState(false);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 10, z: 0 });
  const [currentBiome, setCurrentBiome] = useState<BiomeType>('plains');
  const [isFlying, setIsFlying] = useState(false);
  const [hurtTimer, setHurtTimer] = useState(0);
  const [viewMode, setViewMode] = useState<'first_person' | 'third_person_back' | 'third_person_front'>('first_person');
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    health: 20,
    maxHealth: 20,
    hunger: 20,
    maxHunger: 20,
    armor: 0,
    maxArmor: 20,
    score: 0,
    activeHotbarIndex: 0,
    gameMode: 'survival'
  });

  const clearMultiBlockPartner = useCallback(
    (world: VoxelWorld, bx: number, by: number, bz: number, brokenType: BlockType) => {
      const mp = multiplayerRef.current;
      // 2-block-tall Oak Door
      if (brokenType === 'door_oak' || brokenType === 'door_oak_open') {
        const above = world.getBlockDirect(bx, by + 1, bz);
        if (above === 'door_oak_top' || above === 'door_oak_top_open') {
          world.setBlock(bx, by + 1, bz, 'air', false);
          mp?.sendBlockChange(bx, by + 1, bz, 'air');
        }
      } else if (brokenType === 'door_oak_top' || brokenType === 'door_oak_top_open') {
        const below = world.getBlockDirect(bx, by - 1, bz);
        if (below === 'door_oak' || below === 'door_oak_open') {
          world.setBlock(bx, by - 1, bz, 'air', false);
          mp?.sendBlockChange(bx, by - 1, bz, 'air');
        }
      }

      // 2-block-long Bed
      if (brokenType === 'bed_red' || brokenType === 'bed_blue' || brokenType === 'bed_white') {
        const footType = `${brokenType}_foot` as BlockType;
        const offsets: [number, number][] = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ];
        for (const [dx, dz] of offsets) {
          if (world.getBlockDirect(bx + dx, by, bz + dz) === footType) {
            world.setBlock(bx + dx, by, bz + dz, 'air', false);
            mp?.sendBlockChange(bx + dx, by, bz + dz, 'air');
            break;
          }
        }
      } else if (
        brokenType === 'bed_red_foot' ||
        brokenType === 'bed_blue_foot' ||
        brokenType === 'bed_white_foot'
      ) {
        const headType = brokenType.slice(0, -5) as BlockType;
        const offsets: [number, number][] = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ];
        for (const [dx, dz] of offsets) {
          if (world.getBlockDirect(bx + dx, by, bz + dz) === headType) {
            world.setBlock(bx + dx, by, bz + dz, 'air', false);
            mp?.sendBlockChange(bx + dx, by, bz + dz, 'air');
            break;
          }
        }
      }
    },
    []
  );

  const handleTogglePerspective = useCallback(() => {
    if (playerRef.current) {
      const nextMode = playerRef.current.cycleViewMode();
      setViewMode(nextMode);
    }
  }, []);

  useEffect(() => {
    setAchievementsProgress(achievementManager.getProgress());
    return achievementManager.subscribe(() => {
      setAchievementsProgress(achievementManager.getProgress());
    });
  }, []);

  useEffect(() => {
    if (achievementToastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setAchievementToastQueue((prev) => prev.slice(1));
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [achievementToastQueue]);

  const unlockAchievement = useCallback((achievementId: string) => {
    const res = achievementManager.unlock(achievementId);
    if (res.newlyUnlocked && res.achievement) {
      soundManager.playPortalUnlock();
      setAchievementToastQueue((prev) => [...prev, res.achievement!]);
    }
  }, []);
  unlockAchievementRef.current = unlockAchievement;

  const recordAchievementStat = useCallback((statKey: AchievementStatKey, delta: number = 1) => {
    const newly = achievementManager.recordProgress(statKey, delta);
    if (newly.length > 0) {
      soundManager.playPortalUnlock();
      setAchievementToastQueue((prev) => [...prev, ...newly]);
    }
  }, []);

  const handleBlockBrokenAchievement = useCallback(
    (blockType: string, dropItemId?: string | null) => {
      recordAchievementStat('blocksMined', 1);
      const ids = mapMinedBlockToAchievementIds(blockType, dropItemId);
      ids.forEach((id) => unlockAchievement(id));
    },
    [unlockAchievement, recordAchievementStat]
  );

  const handleItemCrafted = useCallback(
    (itemId: string) => {
      recordAchievementStat('itemsCrafted', 1);
      const ids = mapCraftedItemToAchievementIds(itemId);
      ids.forEach((id) => unlockAchievement(id));
    },
    [unlockAchievement, recordAchievementStat]
  );

  // Minecraft-style Mining State
  const [miningProgress, setMiningProgress] = useState<number>(0);
  const [miningBlockName, setMiningBlockName] = useState<string>('');
  const [miningNotice, setMiningNotice] = useState<string>('');

  const miningStateRef = useRef<{
    isMining: boolean;
    targetPos: { x: number; y: number; z: number } | null;
    targetBlockType: string | null;
    elapsedTime: number;
    totalBreakTime: number;
    canHarvest: boolean;
    dropItemId: string | null;
    dropCount: number;
    harvestNotice?: string;
    swingTimer: number;
  }>({
    isMining: false,
    targetPos: null,
    targetBlockType: null,
    elapsedTime: 0,
    totalBreakTime: 1.0,
    canHarvest: true,
    dropItemId: null,
    dropCount: 1,
    harvestNotice: undefined,
    swingTimer: 0
  });

  // Minecraft-style Continuous Block Placing State (4-tick continuous placement)
  const placingStateRef = useRef<{
    isPlacing: boolean;
    cooldownTimer: number;
  }>({
    isPlacing: false,
    cooldownTimer: 0
  });

  const lastEatTimeRef = useRef<number>(0);

  const handleStopPlacing = useCallback(() => {
    placingStateRef.current.isPlacing = false;
  }, []);

  const eatActiveFoodItem = useCallback(
    (showFullToast: boolean = true) => {
      if (!playerRef.current) return false;
      const player = playerRef.current;
      if (player.isDead) return false;
      const activeItem = player.getActiveItem();
      if (!activeItem || !EDIBLE_FOOD_IDS.has(activeItem.id)) return false;

      const nowMs = performance.now();
      if (nowMs - lastEatTimeRef.current < 420) {
        placingStateRef.current.isPlacing = false;
        return false;
      }

      const itemName = translateText(activeItem.name);
      const res = player.eatFood(activeItem);
      placingStateRef.current.isPlacing = false;
      setInventoryState([...player.inventory]);
      setPlayerStats({ ...player.stats });

      if (res.ate) {
        lastEatTimeRef.current = nowMs;
        recordAchievementStat('mealsEaten', 1);
        if (res.restoredHunger > 0 && res.restoredHealth > 0) {
          triggerActionToast(
            translateText('🍎 已食用「{item}」！飽食度 +{hunger}、生命值 +{hp}', {
              item: itemName,
              hunger: res.restoredHunger,
              hp: res.restoredHealth
            })
          );
        } else if (res.restoredHunger > 0) {
          triggerActionToast(
            translateText('🍎 已食用「{item}」！飽食度 +{hunger}', {
              item: itemName,
              hunger: res.restoredHunger
            })
          );
        } else if (res.restoredHealth > 0) {
          triggerActionToast(
            translateText('❤️ 已食用「{item}」！生命值 +{hp}', {
              item: itemName,
              hp: res.restoredHealth
            })
          );
        } else {
          triggerActionToast(translateText('🍞 已食用「{item}」！', { item: itemName }));
        }
        return true;
      }

      if (showFullToast && res.reason === 'full') {
        lastEatTimeRef.current = nowMs;
        triggerActionToast(translateText('🍞 飽食度與生命值已滿！'));
      }
      return false;
    },
    [translateText, triggerActionToast, recordAchievementStat]
  );

  // Stop mining immediately
  const handleStopMining = useCallback(() => {
    miningStateRef.current.isMining = false;
    miningStateRef.current.targetPos = null;
    miningStateRef.current.elapsedTime = 0;
    setMiningProgress(0);
  }, []);

  // Core action: Mine block or Attack Mob
  const handleStartMiningOrAttack = useCallback(() => {
    if (!playerRef.current || !worldRef.current || !mobManagerRef.current) return;
    const player = playerRef.current;
    if (player.isDead) return;

    const world = worldRef.current;
    const mobManager = mobManagerRef.current;

    const eyePos = player.getEyePosition();
    const lookDir = player.getLookDirection();

    // 1. Check if remote multiplayer player in crosshair -> attack / spar!
    if (multiplayerRef.current?.isConnected) {
      const remoteHit = multiplayerRef.current.raycastRemotePlayer(eyePos, lookDir, 4.0);
      if (remoteHit) {
        player.triggerSwing();
        const activeItem = player.getActiveItem();
        const baseDmg = activeItem?.damage || 2;
        multiplayerRef.current.sendPlayerInteract('attack', remoteHit.player.id, {
          damage: baseDmg
        });
        soundManager.playDigHit('wood');
        triggerActionToast(
          translateText('⚔️ 與 {name} 切磋！造成 {dmg} 點傷害', {
            name: remoteHit.player.name,
            dmg: baseDmg
          })
        );
        return;
      }
    }

    // 1.1 Check if mob in crosshair -> attack immediately!
    const mobHit = mobManager.checkPlayerAttackRay(eyePos, lookDir, 3.8);
    if (mobHit) {
      player.triggerSwing();
      const activeItem = player.getActiveItem();
      const baseDmg = activeItem?.damage || 2;
      const result = mobManager.damageMob(mobHit.hitMob.id, baseDmg, lookDir);

      if (result.died) {
        recordAchievementStat('mobsDefeated', 1);
        if (mobHit.hitMob.type === 'seraphim') {
          unlockAchievement('slay_seraphim');
        }
        if (result.dropItem) {
          player.addItemToInventory(result.dropItem, result.dropCount || 1);
          player.stats.score += 50;
          setInventoryState([...player.inventory]);
          if (result.dropItem === 'seraphim_halo_helmet') {
            triggerActionToast(translateText('😇 擊敗熾天使！獲得「熾天使光環頭盔」（佩戴即享無限神聖加護）'));
          }
        }
      }
      return;
    }

    // 1.5 Check if punching a placed boat/car/ship to pick it up
    if (boatManagerRef.current) {
      const hitBoat = boatManagerRef.current.raycastBoat(eyePos, lookDir, 5.5);
      if (hitBoat && hitBoat.id !== player.ridingBoatId) {
        const removed = boatManagerRef.current.removeVehicle(hitBoat.id);
        player.triggerSwing();
        soundManager.playBlockBreak(isLandVehicleKind(hitBoat.vehicleKind) ? 'stone' : 'planks');
        if (removed && player.stats.gameMode === 'survival') {
          player.addItemToInventory(removed.itemId, 1);
          setInventoryState([...player.inventory]);
        }
        return;
      }
    }

    // 2. Otherwise start block mining
    const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
    if (hit && hit.hit) {
      // In creative mode: instant break, do not clutter inventory
      if (player.stats.gameMode === 'creative') {
        player.triggerSwing();
        if (hit.blockType === 'chest') {
          clearChestStorage(world.currentWorldId, hit.blockPos);
        }
        world.setBlock(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air', true);
        multiplayerRef.current?.sendBlockChange(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air');
        clearMultiBlockPartner(world, hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, hit.blockType);
        handleBlockBrokenAchievement(hit.blockType, null);
        miningStateRef.current = {
          isMining: true,
          targetPos: { ...hit.blockPos },
          targetBlockType: hit.blockType,
          elapsedTime: 0,
          totalBreakTime: 0.16,
          canHarvest: false,
          dropItemId: null,
          dropCount: 0,
          harvestNotice: undefined,
          swingTimer: 0
        };
        return;
      }

      // Survival mode: tool & breaking mechanics
      const calc = calculateBlockMining(hit.blockType, player.getActiveItem(), 'survival');
      miningStateRef.current = {
        isMining: true,
        targetPos: { ...hit.blockPos },
        targetBlockType: hit.blockType,
        elapsedTime: 0,
        totalBreakTime: calc.breakTime,
        canHarvest: calc.canHarvest,
        dropItemId: calc.dropItemId,
        dropCount: calc.dropCount,
        harvestNotice: calc.harvestNotice,
        swingTimer: 0
      };

      player.triggerSwing();
      soundManager.playDigHit(hit.blockType);
      setMiningBlockName(getBlockDisplayName(hit.blockType));
      setMiningNotice(calc.harvestNotice || '');
      setMiningProgress(0.01);
    } else {
      player.triggerSwing();
    }
  }, [unlockAchievement, recordAchievementStat, handleBlockBrokenAchievement, triggerActionToast, clearMultiBlockPartner]);

  // Backwards compatibility alias for components calling executeMineOrAttack
  const executeMineOrAttack = handleStartMiningOrAttack;

  // Core action: Place block, Use tool/boat/bed/chest/door, Plant seeds, Eat Food, or Interact with Villager
  const executePlaceOrUse = useCallback(() => {
    if (!playerRef.current || !worldRef.current) return;
    const player = playerRef.current;
    if (player.isDead) return;

    const eyePos = player.getEyePosition();
    const lookDir = player.getLookDirection();

    // 0. If currently riding a boat while sneaking, dismount cleanly
    if (player.ridingBoatId && player.isSneaking) {
      player.ridingBoatId = null;
      player.touchSneakActive = false;
      player.keyboardSneakToggle = false;
      player.isSneaking = false;
      player.position.y += 0.65;
      placingStateRef.current.isPlacing = false;
      return;
    }

    // 1. Check interaction with Villager first
    if (mobManagerRef.current) {
      const villager = mobManagerRef.current.checkPlayerInteractRay(eyePos, lookDir, 4.2);
      if (villager && villager.trades && villager.trades.length > 0) {
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        soundManager.playVillagerTrade();
        setSelectedVillager(villager);
        setIsTradeOpen(true);
        return;
      }
    }

    // 1.5 Check mounting a Boat / Car / Cruise Ship in the world
    if (boatManagerRef.current && !player.isSneaking) {
      const hitBoat = boatManagerRef.current.raycastBoat(eyePos, lookDir, 5.8);
      if (hitBoat && hitBoat.id !== player.ridingBoatId) {
        player.ridingBoatId = hitBoat.id;
        soundManager.playButtonClick();
        placingStateRef.current.isPlacing = false;
        const kind = hitBoat.vehicleKind;
        if (kind === 'red_sports_car' || kind === 'blue_police_car') {
          unlockAchievement('speed_racer');
          triggerActionToast(translateText('🚗 已駕駛跑車！使用移動鍵加速奔馳，按 Shift / 下蹲即可下車'));
        } else if (kind === 'bumper_kart') {
          unlockAchievement('speed_racer');
          triggerActionToast(translateText('🏎️ 已駕駛遊樂園碰碰車！使用移動鍵奔馳，按 Shift / 下蹲即可下車'));
        } else if (kind === 'moon_rover') {
          unlockAchievement('speed_racer');
          triggerActionToast(translateText('🛸 已駕駛六輪月球探測車！使用移動鍵探索，按 Shift / 下蹲即可下車'));
        } else if (kind === 'magic_broom') {
          unlockAchievement('sea_voyager');
          triggerActionToast(translateText('🧹 已乘上魔法飛天掃帚！可平穩掠過陸地與水面，按 Shift / 下蹲即可下騎'));
        } else if (kind === 'luxury_cruise_ship') {
          unlockAchievement('sea_voyager');
          triggerActionToast(translateText('🚢 已登艦駕馭豪華遊輪！使用移動鍵領航遠行，按 Shift / 下蹲即可離船'));
        } else if (kind === 'yacht_speedboat') {
          unlockAchievement('sea_voyager');
          triggerActionToast(translateText('🚤 已登上流線快艇！使用移動鍵高速破浪，按 Shift / 下蹲即可離船'));
        } else {
          unlockAchievement('sea_voyager');
          triggerActionToast(translateText('⛵ 已登船！使用移動鍵划船，按 Shift / 下蹲即可離船'));
        }
        return;
      }
    }

    // 1.6 Check direct interaction with another WebRTC multiplayer player (Gift held item or Wave)
    if (multiplayerRef.current?.isConnected) {
      const remoteHit = multiplayerRef.current.raycastRemotePlayer(eyePos, lookDir, 4.0);
      if (remoteHit) {
        const held = player.getActiveItem();
        if (held && held.count > 0) {
          multiplayerRef.current.sendPlayerInteract('gift', remoteHit.player.id, {
            itemId: held.id,
            itemName: held.name,
            count: 1
          });
          if (player.stats.gameMode === 'survival') {
            player.deductActiveItem(1);
            setInventoryState([...player.inventory]);
          }
          soundManager.playCraftSuccess();
          triggerActionToast(`🎁 已贈送 1 個「${held.name}」給 ${remoteHit.player.name}！`);
        } else {
          multiplayerRef.current.sendPlayerInteract('wave', remoteHit.player.id);
          soundManager.playButtonClick();
          triggerActionToast(`👋 向 ${remoteHit.player.name} 揮手打招呼！`);
        }
        player.triggerPlaceRecoil();
        placingStateRef.current.isPlacing = false;
        return;
      }
    }

    const world = worldRef.current;

    // 2. Check interaction with functional blocks in 3D world (unless sneaking)
    if (!player.isSneaking) {
      const interactHit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (interactHit && interactHit.hit) {
        const { x: hx, y: hy, z: hz } = interactHit.blockPos;
        const hitType = interactHit.blockType;

        if (hitType === 'crafting_table') {
          if (document.pointerLockElement) {
            document.exitPointerLock();
          }
          soundManager.playButtonClick();
          setCraftingOpenedViaTable(true);
          setIsInventoryOpen(false);
          setIsCraftingOpen(true);
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'chest') {
          if (document.pointerLockElement) {
            document.exitPointerLock();
          }
          soundManager.playButtonClick();
          placingStateRef.current.isPlacing = false;
          setChestTarget({ coords: { x: hx, y: hy, z: hz } });
          return;
        }
        if (
          hitType === 'door_oak' ||
          hitType === 'door_oak_open' ||
          hitType === 'door_oak_top' ||
          hitType === 'door_oak_top_open'
        ) {
          const isOpenNow = hitType === 'door_oak_open' || hitType === 'door_oak_top_open';
          const isTop = hitType === 'door_oak_top' || hitType === 'door_oak_top_open';
          const bottomY = isTop ? hy - 1 : hy;
          const topY = isTop ? hy : hy + 1;
          const nextBottom: BlockType = isOpenNow ? 'door_oak' : 'door_oak_open';
          const nextTop: BlockType = isOpenNow ? 'door_oak_top' : 'door_oak_top_open';

          if (!isTop) {
            world.setBlock(hx, bottomY, hz, nextBottom, true);
            multiplayerRef.current?.sendBlockChange(hx, bottomY, hz, nextBottom);
            const above = world.getBlockDirect(hx, topY, hz);
            if (above === 'door_oak_top' || above === 'door_oak_top_open') {
              world.setBlock(hx, topY, hz, nextTop, false);
              multiplayerRef.current?.sendBlockChange(hx, topY, hz, nextTop);
            }
          } else {
            world.setBlock(hx, topY, hz, nextTop, true);
            multiplayerRef.current?.sendBlockChange(hx, topY, hz, nextTop);
            const below = world.getBlockDirect(hx, bottomY, hz);
            if (below === 'door_oak' || below === 'door_oak_open') {
              world.setBlock(hx, bottomY, hz, nextBottom, false);
              multiplayerRef.current?.sendBlockChange(hx, bottomY, hz, nextBottom);
            }
          }
          soundManager.playButtonClick();
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (
          hitType === 'bed_red' ||
          hitType === 'bed_red_foot' ||
          hitType === 'bed_blue' ||
          hitType === 'bed_blue_foot' ||
          hitType === 'bed_white' ||
          hitType === 'bed_white_foot'
        ) {
          player.setSpawnPoint(hx, hy, hz);
          const w = weatherRef.current;
          const isSleepTime = Boolean(
            w && ((w.timeOfDay >= 0.44 && w.timeOfDay <= 0.97) || w.weather.current === 'thunder')
          );
          if (w && isSleepTime && !sleepAnimRef.current?.active) {
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
            miningStateRef.current.isMining = false;
            placingStateRef.current.isPlacing = false;
            const startTod = w.timeOfDay;
            const targetTod = startTod > 0.44 ? 1.02 : 1.02;
            sleepAnimRef.current = {
              active: true,
              elapsed: 0,
              duration: 10.0,
              startTimeOfDay: startTod,
              targetTimeOfDay: targetTod,
              bedX: hx,
              bedY: hy,
              bedZ: hz,
              startCamX: player.camera.position.x,
              startCamY: player.camera.position.y,
              startCamZ: player.camera.position.z,
              startYaw: player.yaw,
              startPitch: player.pitch,
              targetYaw: Math.atan2(hx + 0.5 - player.position.x, hz + 0.5 - player.position.z),
              lastUiSync: 0
            };
            isSleepingRef.current = true;
            setSleepUiState({
              active: true,
              elapsed: 0,
              duration: 10.0,
              timeText: w.getTimeDisplay().text
            });
            soundManager.playCraftSuccess();
          } else if (!sleepAnimRef.current?.active) {
            soundManager.playCraftSuccess();
            triggerActionToast(translateText('🛏️ 已設定床鋪重生點！（夜晚、黃昏或雷雨天才能入睡）'));
          }
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'jukebox') {
          placingStateRef.current.isPlacing = false;
          void soundManager.cycleJukeboxTrack().then((res) => {
            if (res.action === 'stopped') {
              triggerActionToast(translateText('⏹️ 唱片機已停止播放'));
            } else {
              triggerActionToast(translateText('💿 唱片機正在播放：{label}', { label: res.label || '' }));
            }
          });
          return;
        }
        if (hitType === 'tnt') {
          world.detonateTnt(hx, hy, hz);
          setModifiedBlocksCount(world.playerModifications.size);
          triggerActionToast(translateText('🧨 TNT 炸藥已引爆！'));
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'cake') {
          const cakeRes = player.eatCakeSlice();
          setPlayerStats({ ...player.stats });
          if (cakeRes.ate) {
            if (player.stats.gameMode === 'survival') {
              world.setBlock(hx, hy, hz, 'air', true);
              multiplayerRef.current?.sendBlockChange(hx, hy, hz, 'air');
              setModifiedBlocksCount(world.playerModifications.size);
            }
            if (cakeRes.restoredHunger > 0 || cakeRes.restoredHealth > 0) {
              triggerActionToast(
                translateText('🎂 享用了一塊「鮮奶油蛋糕」！飽食度 +{hunger}、生命值 +{hp}', {
                  hunger: cakeRes.restoredHunger,
                  hp: cakeRes.restoredHealth
                })
              );
            } else {
              triggerActionToast(translateText('🎂 享用了一塊「鮮奶油蛋糕」！'));
            }
          } else {
            triggerActionToast(translateText('🍞 飽食度與生命值已滿！'));
          }
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'confetti_party_block') {
          world.spawnColorBurst(
            hx + 0.5,
            hy + 1.15,
            hz + 0.5,
            [0xef4444, 0xfacc15, 0x3b82f6, 0xec4899, 0x22c55e, 0xa855f7],
            18
          );
          soundManager.playCraftSuccess();
          player.triggerPlaceRecoil();
          triggerActionToast(translateText('🎉 派對禮花齊放！祝你遊玩愉快！'));
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'ship_cannon_block') {
          world.spawnColorBurst(
            hx + 0.5,
            hy + 1.25,
            hz + 0.5,
            [0xf97316, 0xfacc15, 0xef4444, 0xf8fafc, 0x94a3b8],
            22
          );
          soundManager.playExplosion?.();
          player.triggerPlaceRecoil();
          triggerActionToast(translateText('💥 轟隆！黑火藥艦砲轟出金色禮砲火花！'));
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'enchanting_table') {
          const held = player.getActiveItem();
          if (held && held.type === 'tool') {
            const currentDmg = held.damage || 2;
            if (currentDmg < 28) {
              held.damage = currentDmg + 2;
              setInventoryState([...player.inventory]);
              soundManager.playAetherChime();
              triggerActionToast(
                translateText('✨ 附魔台祝福！{name} 威力提升至 {dmg}！', {
                  name: translateText(held.name),
                  dmg: held.damage
                })
              );
            } else {
              soundManager.playButtonClick();
              triggerActionToast(
                translateText('✨ {name} 已達最高附魔強化等級！', {
                  name: translateText(held.name)
                })
              );
            }
          } else {
            soundManager.playAetherChime();
            triggerActionToast(translateText('📖 請手持工具或武器右鍵點擊附魔台即可強化威力！'));
          }
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'chalkboard_black' || hitType === 'whiteboard_white') {
          if (document.pointerLockElement) {
            document.exitPointerLock();
          }
          soundManager.playButtonClick();
          placingStateRef.current.isPlacing = false;
          const meta = world.getBoardMetadata(hx, hy, hz);
          setEditingBoardTarget({
            coords: { x: hx, y: hy, z: hz },
            meta
          });
          return;
        }
        if (hitType === 'end_portal_frame') {
          const held = player.getActiveItem();
          if (held && held.id === 'heaven_eye') {
            world.setBlock(hx, hy, hz, 'heaven_portal_frame_eye', true);
            multiplayerRef.current?.sendBlockChange(hx, hy, hz, 'heaven_portal_frame_eye');
            if (player.stats.gameMode === 'survival') {
              player.deductActiveItem(1);
              setInventoryState([...player.inventory]);
            }
            player.triggerPlaceRecoil();
            setModifiedBlocksCount(world.playerModifications.size);

            const frameOffsets: [number, number][] = [
              [-1, -2], [0, -2], [1, -2],
              [2, -1], [2, 0], [2, 1],
              [1, 2], [0, 2], [-1, 2],
              [-2, 1], [-2, 0], [-2, -1]
            ];
            let activated = false;
            for (const [ox, oz] of frameOffsets) {
              const cx = hx - ox;
              const cz = hz - oz;
              const allFilled = frameOffsets.every(
                ([fx, fz]) => world.getBlock(cx + fx, hy, cz + fz) === 'heaven_portal_frame_eye'
              );
              if (allFilled) {
                for (let ix = -1; ix <= 1; ix++) {
                  for (let iz = -1; iz <= 1; iz++) {
                    world.setBlock(cx + ix, hy, cz + iz, 'heaven_portal', false);
                    multiplayerRef.current?.sendBlockChange(cx + ix, hy, cz + iz, 'heaven_portal');
                  }
                }
                setModifiedBlocksCount(world.playerModifications.size);
                activated = true;
                break;
              }
            }
            if (activated) {
              soundManager.playPortalUnlock();
              triggerActionToast(translateText('✨ 天界傳送之門已完全開啟！踏入光輝即可前往天界！'));
            } else {
              soundManager.playAetherChime();
              triggerActionToast(translateText('💠 已鑲嵌天界之眼！鑲滿整座天界傳送之門即可開啟前往天界！'));
            }
          } else {
            soundManager.playPortalLocked();
            triggerActionToast(translateText('⛩️ 請手持【天界之眼】右鍵點擊鑲嵌（鐵魔像生怪蛋＋蜘蛛眼合成）！'));
          }
          placingStateRef.current.isPlacing = false;
          return;
        }
        if (hitType === 'heaven_portal_frame_eye') {
          soundManager.playAetherChime();
          triggerActionToast(translateText('💠 此格已鑲嵌天界之眼！補齊剩餘門框即可開啟天界傳送門！'));
          placingStateRef.current.isPlacing = false;
          return;
        }
      }
    }

    const activeItem = player.getActiveItem();
    if (!activeItem) return;

    // 2.2 Eye of Heaven: Throw celestial guide orb toward Heaven Portal Sanctum Ruin
    if (activeItem.id === 'heaven_eye') {
      const nowMs = performance.now();
      if (nowMs - lastEyeThrowTimeRef.current < 900) {
        placingStateRef.current.isPlacing = false;
        return;
      }
      lastEyeThrowTimeRef.current = nowMs;

      if (currentDimensionRef.current === 'heaven') {
        soundManager.playAetherChime();
        triggerActionToast(translateText('✨ 你已身處天界！請擊敗天界熾天使以解除返回主世界的封印。'));
        placingStateRef.current.isPlacing = false;
        return;
      }

      const portalTarget = world.getHeavenPortalLocation();
      if (!portalTarget) {
        triggerActionToast(translateText('🌍 此世界類型沒有天界傳送門遺跡（請於標準/山脈/融合世界使用）。'));
        placingStateRef.current.isPlacing = false;
        return;
      }

      const dx = portalTarget.x + 0.5 - player.position.x;
      const dz = portalTarget.z + 0.5 - player.position.z;
      const dist = Math.round(Math.hypot(dx, dz));
      const angle = (Math.atan2(dx, -dz) * 180) / Math.PI;
      const normAngle = (angle + 360) % 360;
      const dirs = ['正北', '東北', '正東', '東南', '正南', '西南', '正西', '西北'];
      const dirLabel = translateText(dirs[Math.round(normAngle / 45) % 8]);

      if (sceneRef.current) {
        const orbGroup = new THREE.Group();
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x38f2eb })
        );
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.04, 8, 20),
          new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9 })
        );
        orbGroup.add(core);
        orbGroup.add(halo);
        const startPos = eyePos.clone().addScaledVector(lookDir, 0.8);
        const targetPos = new THREE.Vector3(portalTarget.x + 0.5, portalTarget.y + 1.5, portalTarget.z + 0.5);
        orbGroup.position.copy(startPos);
        sceneRef.current.add(orbGroup);
        eyeProjectilesRef.current.push({
          mesh: orbGroup,
          start: startPos,
          target: targetPos,
          elapsed: 0,
          duration: 1.85
        });
      }

      player.triggerSwing();
      soundManager.playAetherChime();
      triggerActionToast(
        dist <= 18
          ? translateText('💠 天界之眼潛入地底！宏偉的天界神殿就在腳下地底深處（從南側階梯下行或向下挖掘）！')
          : translateText('💠 天界之眼飛向【{dir}】方！距離地底天界神殿約 {dist} 格', {
              dir: dirLabel,
              dist
            })
      );
      placingStateRef.current.isPlacing = false;
      return;
    }

    // 2.5 Right-click holding Armor: Quick equip into matching armor slot!
    if (activeItem.type === 'armor') {
      const equipResult = player.equipArmorFromActiveSlot();
      if (equipResult?.equipped) {
        setArmorState([...player.armor]);
        setInventoryState([...player.inventory]);
        setPlayerStats({ ...player.stats });
        triggerActionToast(
          translateText('🛡️ 已裝備「{item}」（目前盔甲值 {armor}/20）', {
            item: translateText(equipResult.itemName),
            armor: equipResult.armorPoints
          })
        );
      }
      placingStateRef.current.isPlacing = false;
      return;
    }

    // 3. Hoes: Till Grass / Dirt into Farmland
    if (activeItem.toolType === 'hoe') {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (hit && hit.hit && (hit.blockType === 'grass' || hit.blockType === 'dirt')) {
        world.setBlock(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'farmland', true);
        multiplayerRef.current?.sendBlockChange(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'farmland');
        player.triggerSwing();
        setModifiedBlocksCount(world.playerModifications.size);
        placingStateRef.current.isPlacing = false;
      }
      return;
    }

    // 4. Boats & Mod Vehicles (Cars / Cruise Ships / Hover Broom): Spawn on Water or Land
    if (
      activeItem.id === 'oak_boat' ||
      activeItem.id === 'birch_boat' ||
      activeItem.id === 'spruce_boat' ||
      activeItem.id === 'red_sports_car' ||
      activeItem.id === 'blue_police_car' ||
      activeItem.id === 'bumper_kart' ||
      activeItem.id === 'moon_rover' ||
      activeItem.id === 'magic_broom' ||
      activeItem.id === 'luxury_cruise_ship' ||
      activeItem.id === 'yacht_speedboat'
    ) {
      if (boatManagerRef.current) {
        const hit = world.raycastVoxel(eyePos, lookDir, 6.5);
        const vehicleKind: VehicleKind =
          activeItem.id === 'birch_boat'
            ? 'birch'
            : activeItem.id === 'spruce_boat'
            ? 'spruce'
            : activeItem.id === 'oak_boat'
            ? 'oak'
            : (activeItem.id as VehicleKind);
        const isCar = isLandVehicleKind(vehicleKind);
        let bx: number;
        let by: number;
        let bz: number;
        if (hit && hit.hit) {
          if (hit.blockType === 'water') {
            bx = hit.blockPos.x + 0.5;
            by = hit.blockPos.y + (vehicleKind === 'luxury_cruise_ship' ? 0.92 : vehicleKind === 'magic_broom' ? 1.15 : 0.65);
            bz = hit.blockPos.z + 0.5;
          } else {
            bx = hit.blockPos.x + hit.faceNormal.x + 0.5;
            by = hit.blockPos.y + hit.faceNormal.y + (isCar ? 0.02 : vehicleKind === 'magic_broom' ? 0.28 : 0.1);
            bz = hit.blockPos.z + hit.faceNormal.z + 0.5;
          }
        } else {
          bx = player.position.x + lookDir.x * (vehicleKind === 'luxury_cruise_ship' ? 4.0 : 2.5);
          by = player.position.y + 0.2;
          bz = player.position.z + lookDir.z * (vehicleKind === 'luxury_cruise_ship' ? 4.0 : 2.5);
        }
        boatManagerRef.current.spawnVehicle(vehicleKind, bx, by, bz, player.yaw);
        player.triggerPlaceRecoil();
        soundManager.playBlockPlace(isCar ? 'stone' : 'planks');
        if (player.stats.gameMode === 'survival') {
          player.deductActiveItem(1);
          setInventoryState([...player.inventory]);
        }
        placingStateRef.current.isPlacing = false;
        if (vehicleKind === 'bumper_kart') {
          triggerActionToast(translateText('🏎️ 已停放遊樂園碰碰車！對準車身右鍵即可上車暢玩'));
        } else if (vehicleKind === 'moon_rover') {
          triggerActionToast(translateText('🛸 已停放月球探測車！對準車身右鍵即可上車探索'));
        } else if (vehicleKind === 'magic_broom') {
          triggerActionToast(translateText('🧹 已召喚魔法飛天掃帚！對準掃帚右鍵即可乘風飛行'));
        } else if (isCar) {
          triggerActionToast(translateText('🚗 已停放跑車！對準車身右鍵即可上車飆速'));
        } else if (vehicleKind === 'luxury_cruise_ship') {
          triggerActionToast(translateText('🚢 已下水豪華海洋大遊輪！對準船身右鍵即可登艦航行'));
        } else if (vehicleKind === 'yacht_speedboat') {
          triggerActionToast(translateText('🚤 已放下白色流線快艇！對準船身右鍵即可登船疾馳'));
        } else {
          triggerActionToast(translateText('⛵ 已放下小船！對準船身右鍵即可登船划行'));
        }
      }
      return;
    }

    // 5. Bone Meal: Instant growth on saplings, crops & sugar cane
    if (activeItem.id === 'bone_meal') {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (hit && hit.hit) {
        const grew = world.growCrop(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z);
        if (grew) {
          player.triggerPlaceRecoil();
          soundManager.playAetherChime();
          if (player.stats.gameMode === 'survival') {
            player.deductActiveItem(1);
            setInventoryState([...player.inventory]);
          }
          setModifiedBlocksCount(world.playerModifications.size);
          placingStateRef.current.isPlacing = false;
          triggerActionToast(translateText('✨ 骨粉催熟成功！'));
        }
      }
      return;
    }

    // 6. Buckets: Scoop or Pour Water & Lava
    if (activeItem.id === 'bucket') {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (hit && hit.hit && (hit.blockType === 'water' || hit.blockType === 'lava')) {
        const nextBucketId = hit.blockType === 'water' ? 'water_bucket' : 'lava_bucket';
        world.setBlock(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air', true);
        multiplayerRef.current?.sendBlockChange(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air');
        soundManager.playWaterSplash(false, 0.8);
        const nextDef = ITEM_DEFINITIONS[nextBucketId];
        if (nextDef) {
          if (player.stats.gameMode === 'survival') {
            player.inventory[player.stats.activeHotbarIndex] = { ...nextDef, count: 1 };
            player.updateHeldItemMesh();
          } else {
            player.addItemToInventory(nextBucketId, 1);
          }
          setInventoryState([...player.inventory]);
        }
        setModifiedBlocksCount(world.playerModifications.size);
        placingStateRef.current.isPlacing = false;
      }
      return;
    }
    if (activeItem.id === 'water_bucket' || activeItem.id === 'lava_bucket') {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (hit && hit.hit) {
        const placeX = hit.blockPos.x + hit.faceNormal.x;
        const placeY = hit.blockPos.y + hit.faceNormal.y;
        const placeZ = hit.blockPos.z + hit.faceNormal.z;
        const fluidBlock = activeItem.id === 'water_bucket' ? 'water' : 'lava';
        world.setBlock(placeX, placeY, placeZ, fluidBlock, true);
        multiplayerRef.current?.sendBlockChange(placeX, placeY, placeZ, fluidBlock);
        player.triggerPlaceRecoil();
        if (player.stats.gameMode === 'survival') {
          const emptyDef = ITEM_DEFINITIONS['bucket'];
          if (emptyDef) {
            player.inventory[player.stats.activeHotbarIndex] = { ...emptyDef, count: 1 };
            player.updateHeldItemMesh();
            setInventoryState([...player.inventory]);
          }
        }
        setModifiedBlocksCount(world.playerModifications.size);
        placingStateRef.current.isPlacing = false;
      }
      return;
    }

    // 7. Seeds & Plantable Crops (wheat_seeds, pumpkin_seeds, melon_seeds, carrot, potato on farmland)
    if (
      activeItem.id === 'wheat_seeds' ||
      activeItem.id === 'pumpkin_seeds' ||
      activeItem.id === 'melon_seeds'
    ) {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (hit && hit.hit && hit.faceNormal.y === 1) {
        const px = hit.blockPos.x;
        const py = hit.blockPos.y + 1;
        const pz = hit.blockPos.z;
        if (world.getBlock(px, py, pz) === 'air') {
          if (activeItem.id === 'wheat_seeds') {
            if (hit.blockType === 'farmland') {
              world.setBlock(px, py, pz, 'wheat_crop', true);
              multiplayerRef.current?.sendBlockChange(px, py, pz, 'wheat_crop');
              player.triggerPlaceRecoil();
              if (player.stats.gameMode === 'survival') {
                player.deductActiveItem(1);
                setInventoryState([...player.inventory]);
              }
            } else {
              triggerActionToast(translateText('🌱 小麥種子需種在【耕地】上！請先使用鋤頭翻土'));
            }
          } else {
            const validSoil =
              hit.blockType === 'farmland' || hit.blockType === 'grass' || hit.blockType === 'dirt';
            if (validSoil) {
              const cropBlock = activeItem.id === 'pumpkin_seeds' ? 'pumpkin_crop' : 'melon_crop';
              world.setBlock(px, py, pz, cropBlock, true);
              multiplayerRef.current?.sendBlockChange(px, py, pz, cropBlock);
              player.triggerPlaceRecoil();
              if (player.stats.gameMode === 'survival') {
                player.deductActiveItem(1);
                setInventoryState([...player.inventory]);
              }
            } else {
              triggerActionToast(translateText('🌱 種子需種在耕地、泥土或草地上！'));
            }
          }
        }
      }
      placingStateRef.current.isPlacing = false;
      return;
    }

    if (activeItem.id === 'carrot' || activeItem.id === 'potato') {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      if (
        hit &&
        hit.hit &&
        hit.faceNormal.y === 1 &&
        hit.blockType === 'farmland' &&
        world.getBlock(hit.blockPos.x, hit.blockPos.y + 1, hit.blockPos.z) === 'air'
      ) {
        world.setBlock(hit.blockPos.x, hit.blockPos.y + 1, hit.blockPos.z, 'wheat_crop', true);
        multiplayerRef.current?.sendBlockChange(hit.blockPos.x, hit.blockPos.y + 1, hit.blockPos.z, 'wheat_crop');
        player.triggerPlaceRecoil();
        if (player.stats.gameMode === 'survival') {
          player.deductActiveItem(1);
          setInventoryState([...player.inventory]);
        }
        placingStateRef.current.isPlacing = false;
        return;
      }
    }

    // 7.5 Mod Fun Gadgets: Party Popper & Arcane Staff
    if (activeItem.id === 'party_popper') {
      const burstPos = eyePos.clone().addScaledVector(lookDir, 2.0);
      world.spawnColorBurst(
        burstPos.x,
        burstPos.y,
        burstPos.z,
        [0xef4444, 0xfacc15, 0x3b82f6, 0xec4899, 0x22c55e, 0xa855f7],
        20
      );
      player.triggerPlaceRecoil();
      soundManager.playCraftSuccess();
      triggerActionToast(translateText('🎊 砰！射出繽紛派對彩花！'));
      placingStateRef.current.isPlacing = false;
      return;
    }

    if (
      activeItem.id === 'arcane_staff' ||
      activeItem.id === 'flintlock_blaster' ||
      activeItem.id === 'mjolnir_thunder_hammer'
    ) {
      const isBlaster = activeItem.id === 'flintlock_blaster';
      const isMjolnir = activeItem.id === 'mjolnir_thunder_hammer';
      const staffRange = isBlaster ? 20.0 : 22.0;
      const blockRay = world.raycastVoxel(eyePos, lookDir, staffRange);
      const blockDist = blockRay?.hit
        ? Math.hypot(
            blockRay.blockPos.x + 0.5 - eyePos.x,
            blockRay.blockPos.y + 0.5 - eyePos.y,
            blockRay.blockPos.z + 0.5 - eyePos.z
          )
        : Infinity;
      const mobRay = mobManagerRef.current
        ? mobManagerRef.current.checkPlayerAttackRay(eyePos, lookDir, staffRange)
        : null;
      const beamColors = isBlaster
        ? [0xf97316, 0xfde047, 0xfef9c3, 0x64748b]
        : isMjolnir
        ? [0x38bdf8, 0xfde047, 0xe0f2fe, 0x3b82f6]
        : [0xe879f9, 0xa855f7, 0x38bdf8, 0xfef08a];

      if (mobRay && mobRay.distance <= blockDist + 0.8 && mobManagerRef.current) {
        const hitPt = eyePos.clone().addScaledVector(lookDir, mobRay.distance);
        world.spawnColorBurst(hitPt.x, hitPt.y, hitPt.z, beamColors, 18);
        const weaponDmg = activeItem.damage || (isMjolnir ? 17 : isBlaster ? 14 : 16);
        const result = mobManagerRef.current.damageMob(mobRay.hitMob.id, weaponDmg, lookDir);
        if (result.died) {
          recordAchievementStat('mobsDefeated', 1);
          if (mobRay.hitMob.type === 'seraphim') {
            unlockAchievement('slay_seraphim');
          }
          if (result.dropItem) {
            player.addItemToInventory(result.dropItem, result.dropCount || 1);
            player.stats.score += 50;
            setInventoryState([...player.inventory]);
            if (result.dropItem === 'seraphim_halo_helmet') {
              triggerActionToast(translateText('😇 擊敗熾天使！獲得「熾天使光環頭盔」（佩戴即享無限神聖加護）'));
            }
          }
        }
      } else if (blockRay?.hit) {
        world.spawnColorBurst(
          blockRay.blockPos.x + 0.5 + blockRay.faceNormal.x * 0.6,
          blockRay.blockPos.y + 0.5 + blockRay.faceNormal.y * 0.6,
          blockRay.blockPos.z + 0.5 + blockRay.faceNormal.z * 0.6,
          beamColors,
          16
        );
      } else {
        const endPt = eyePos.clone().addScaledVector(lookDir, 10);
        world.spawnColorBurst(endPt.x, endPt.y, endPt.z, beamColors, 14);
      }
      player.triggerSwing();
      soundManager.playAetherChime();
      placingStateRef.current.isPlacing = false;
      return;
    }

    // 8. Eat Food (supports vanilla & mod foods)
    if (EDIBLE_FOOD_IDS.has(activeItem.id)) {
      eatActiveFoodItem(true);
      return;
    }

    // 9. Spawn Egg usage: Right-click to spawn the mob on target block or right ahead!
    if (activeItem.type === 'spawn_egg' && activeItem.spawnMobType && mobManagerRef.current) {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);
      let spawnX: number;
      let spawnY: number;
      let spawnZ: number;

      if (hit && hit.hit) {
        spawnX = hit.blockPos.x + hit.faceNormal.x + 0.5;
        spawnY = hit.blockPos.y + hit.faceNormal.y;
        spawnZ = hit.blockPos.z + hit.faceNormal.z + 0.5;
      } else {
        spawnX = player.position.x + lookDir.x * 2.8;
        spawnZ = player.position.z + lookDir.z * 2.8;
        spawnY = Math.max(player.position.y, 1);
      }

      mobManagerRef.current.createMob(activeItem.spawnMobType, spawnX, spawnY, spawnZ);
      player.triggerPlaceRecoil();
      soundManager.playCraftSuccess();
      if (player.stats.gameMode === 'survival') {
        player.deductActiveItem(1);
        setInventoryState([...player.inventory]);
      }
      placingStateRef.current.isPlacing = false;
      return;
    }

    // 10. Place Blocks (including Saplings, Sugar Cane, Beds, Chests, Sponge, etc.)
    if (activeItem.type === 'block' && activeItem.blockType) {
      const hit = world.raycastVoxel(eyePos, lookDir, 5.5);

      if (hit && hit.hit) {
        const placeX = hit.blockPos.x + hit.faceNormal.x;
        const placeY = hit.blockPos.y + hit.faceNormal.y;
        const placeZ = hit.blockPos.z + hit.faceNormal.z;
        const bType = activeItem.blockType;

        const isSapling =
          bType === 'oak_sapling' ||
          bType === 'birch_sapling' ||
          bType === 'spruce_sapling' ||
          bType === 'sakura_sapling' ||
          bType === 'aether_sapling';

        if (isSapling || bType === 'poppy' || bType === 'dandelion' || bType === 'tall_grass') {
          const below = world.getBlock(placeX, placeY - 1, placeZ);
          const validGround =
            below === 'grass' ||
            below === 'dirt' ||
            below === 'moss_block' ||
            below === 'aether_grass' ||
            below === 'aether_dirt' ||
            below === 'farmland';
          if (!validGround) {
            triggerActionToast(translateText('🌱 樹苗與花草只能種植在草地、泥土、青苔或耕地上！'));
            placingStateRef.current.isPlacing = false;
            return;
          }
        } else if (bType === 'sugar_cane') {
          const below = world.getBlock(placeX, placeY - 1, placeZ);
          if (
            below !== 'sand' &&
            below !== 'grass' &&
            below !== 'dirt' &&
            below !== 'mud' &&
            below !== 'sugar_cane'
          ) {
            triggerActionToast(translateText('🎋 甘蔗只能種植在沙子、泥土、草地或甘蔗頂端！'));
            placingStateRef.current.isPlacing = false;
            return;
          }
        } else if (bType === 'wheat_crop' || bType === 'pumpkin_crop' || bType === 'melon_crop') {
          const below = world.getBlock(placeX, placeY - 1, placeZ);
          if (below !== 'farmland' && below !== 'grass' && below !== 'dirt') {
            triggerActionToast(translateText('🌾 農作物幼苗只能種植在耕地、泥土或草地上！'));
            placingStateRef.current.isPlacing = false;
            return;
          }
        }

        const isNonBlockingPlantOrLadder =
          isSapling ||
          bType === 'tall_grass' ||
          bType === 'poppy' ||
          bType === 'dandelion' ||
          bType === 'sugar_cane' ||
          bType === 'wheat_crop' ||
          bType === 'pumpkin_crop' ||
          bType === 'melon_crop' ||
          bType === 'torch' ||
          bType === 'ladder';

        // Prevent placing solid blocks inside player body
        const playerBox = new THREE.Box3().setFromCenterAndSize(
          new THREE.Vector3(player.position.x, player.position.y + (player.isSneaking ? 0.75 : 0.9), player.position.z),
          new THREE.Vector3(0.65, player.isSneaking ? 1.5 : 1.8, 0.65)
        );
        const blockBox = new THREE.Box3().setFromCenterAndSize(
          new THREE.Vector3(placeX + 0.5, placeY + 0.5, placeZ + 0.5),
          new THREE.Vector3(0.99, 0.99, 0.99)
        );

        if (isNonBlockingPlantOrLadder || !playerBox.intersectsBox(blockBox)) {
          // 2-block-tall Oak Door placement
          if (bType === 'door_oak') {
            if (world.getBlock(placeX, placeY + 1, placeZ) !== 'air') {
              triggerActionToast(translateText('🚪 門高為 2 格，上方空間不足無法放置！'));
              placingStateRef.current.isPlacing = false;
              return;
            }
            const topDoorBox = new THREE.Box3().setFromCenterAndSize(
              new THREE.Vector3(placeX + 0.5, placeY + 1.5, placeZ + 0.5),
              new THREE.Vector3(0.99, 0.99, 0.99)
            );
            if (playerBox.intersectsBox(topDoorBox)) {
              placingStateRef.current.isPlacing = false;
              return;
            }
            const doorOrient = world.computePlacementDoorOrientation(
              placeX,
              placeY,
              placeZ,
              lookDir.x,
              lookDir.z
            );
            world.setDoorOrientation(placeX, placeY, placeZ, doorOrient);
            world.setBlock(placeX, placeY, placeZ, 'door_oak', true);
            world.setBlock(placeX, placeY + 1, placeZ, 'door_oak_top', false);
            multiplayerRef.current?.sendBlockChange(placeX, placeY, placeZ, 'door_oak');
            multiplayerRef.current?.sendBlockChange(placeX, placeY + 1, placeZ, 'door_oak_top');
          } else if (bType === 'bed_red' || bType === 'bed_blue' || bType === 'bed_white') {
            // 2-block-long Bed placement (foot at target, head extending away along player look direction)
            const dx = Math.abs(lookDir.x) >= Math.abs(lookDir.z) ? (lookDir.x >= 0 ? 1 : -1) : 0;
            const dz = dx === 0 ? (lookDir.z >= 0 ? 1 : -1) : 0;
            const headX = placeX + dx;
            const headY = placeY;
            const headZ = placeZ + dz;
            if (world.getBlock(headX, headY, headZ) !== 'air') {
              triggerActionToast(translateText('🛏️ 床鋪長為 2 格，前方空間不足無法放置！'));
              placingStateRef.current.isPlacing = false;
              return;
            }
            const headBox = new THREE.Box3().setFromCenterAndSize(
              new THREE.Vector3(headX + 0.5, headY + 0.5, headZ + 0.5),
              new THREE.Vector3(0.99, 0.99, 0.99)
            );
            if (playerBox.intersectsBox(headBox)) {
              placingStateRef.current.isPlacing = false;
              return;
            }
            const footType = `${bType}_foot` as BlockType;
            world.setBlock(placeX, placeY, placeZ, footType, true);
            world.setBlock(headX, headY, headZ, bType, false);
            multiplayerRef.current?.sendBlockChange(placeX, placeY, placeZ, footType);
            multiplayerRef.current?.sendBlockChange(headX, headY, headZ, bType);
          } else {
            world.setBlock(placeX, placeY, placeZ, bType, true);
            multiplayerRef.current?.sendBlockChange(placeX, placeY, placeZ, bType);
          }

          if (bType === 'sponge') {
            const absorbed = world.absorbWaterWithSponge(placeX, placeY, placeZ);
            if (absorbed > 0) {
              triggerActionToast(translateText('🧽 海綿已吸收周圍 {n} 格水源！', { n: absorbed }));
            }
          }
          player.triggerPlaceRecoil();
          recordAchievementStat('blocksPlaced', 1);
          mapPlacedBlockToAchievementIds(bType).forEach((id) => unlockAchievement(id));
          // In survival mode: consume 1 block
          // In creative mode: infinite block placement without deducting
          if (player.stats.gameMode === 'survival') {
            player.deductActiveItem(1);
            setInventoryState([...player.inventory]);
          }

          if (bType === 'chalkboard_black' || bType === 'whiteboard_white') {
            const facing: 0 | 1 | 2 | 3 =
              Math.abs(lookDir.x) >= Math.abs(lookDir.z)
                ? lookDir.x > 0
                  ? 3
                  : 1
                : lookDir.z > 0
                ? 2
                : 0;
            const isWhite = bType === 'whiteboard_white';
            const initialMeta: BoardMetadata = {
              text: translateText(
                isWhite ? '教育版白板\n請輸入課程重點或筆記' : '教育版黑板\n請輸入課堂粉筆重點'
              ),
              colorMode: isWhite ? 'white' : 'black',
              size: 'poster',
              facing
            };
            world.setBoardMetadata(placeX, placeY, placeZ, initialMeta);
            placingStateRef.current.isPlacing = false;
            if (document.pointerLockElement) {
              document.exitPointerLock();
            }
            setEditingBoardTarget({
              coords: { x: placeX, y: placeY, z: placeZ },
              meta: initialMeta
            });
          }
        }
      }
    }
  }, [unlockAchievement, recordAchievementStat, triggerActionToast]);

  // Setup Three.js Engine
  useEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasHostRef.current || container;
    if (!container || !canvasHost) return;

    const isSoftwareGl = isSoftwareWebGL();
    const isCompactGpu = isMobileOrTabletGPU();

    const getHostDimensions = () => {
      const w = Math.max(1, canvasHost.clientWidth || container.clientWidth || window.innerWidth || 1);
      const h = Math.max(1, canvasHost.clientHeight || container.clientHeight || window.innerHeight || 1);
      return { w, h };
    };

    const getTargetPixelRatio = () =>
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCompactGpu ? 1.0 : 1.35);

    const createEngineRenderer = () => {
      const { w, h } = getHostDimensions();
      const nextRenderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && !isCompactGpu,
        alpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false
      });
      nextRenderer.setPixelRatio(getTargetPixelRatio());
      nextRenderer.setSize(w, h, false);
      applyFullscreenCanvasStyle(nextRenderer.domElement);
      nextRenderer.outputColorSpace = THREE.SRGBColorSpace;
      nextRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      nextRenderer.toneMappingExposure = 1.12;
      // Enable real-time PCFSoftShadowMap on desktop GPUs and lighter PCFShadowMap on mobile/tablet GPUs
      nextRenderer.shadowMap.enabled = !isSoftwareGl && shadowsEnabledRef.current;
      nextRenderer.shadowMap.type = isCompactGpu ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
      nextRenderer.shadowMap.autoUpdate = false;
      nextRenderer.shadowMap.needsUpdate = true;
      canvasHost.innerHTML = '';
      canvasHost.appendChild(nextRenderer.domElement);
      return nextRenderer;
    };

    // 1. Scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x7ec0ee, 0.015);
    sceneRef.current = scene;

    // 2. High-Performance Graphics Renderer (mobile/tablet GPU safe)
    let renderer = createEngineRenderer();
    rendererRef.current = renderer;

    // 2.5 Studio-grade PBR Image-Based Lighting (RoomEnvironment IBL for water, gold, quartz & gems)
    let envPmremGenerator: THREE.PMREMGenerator | null = null;
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;
    if (!isSoftwareGl && !isCompactGpu) {
      try {
        envPmremGenerator = new THREE.PMREMGenerator(renderer);
        envRenderTarget = envPmremGenerator.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRenderTarget.texture;
        scene.environmentIntensity = 0.56;
      } catch {
        // Fallback gracefully if PMREM fails on restricted WebGL drivers
      }
    }

    // 2.9 Apply saved Texture Pack before constructing world meshes
    try {
      const savedPack = typeof window !== 'undefined' ? localStorage.getItem('minecraft_texture_pack_v1') : null;
      if (savedPack && savedPack !== 'classic') {
        textureManager.setTexturePack(savedPack);
      }
    } catch {}

    // 3. Voxel World
    const world = new VoxelWorld(scene);
    worldRef.current = world;

    // 3.5 Boat Manager
    const boatManager = new BoatManager(scene, world);
    boatManagerRef.current = boatManager;

    // 4. Weather & Day/Night Manager (Golden morning light for Shrine Panorama)
    const weather = new WeatherManager(scene);
    weather.isHeaven = false;
    weather.timeOfDay = 0.095;
    weather.isTimeFrozen = true;
    weatherRef.current = weather;

    // 4.5 Procedural 3D Solar System Skybox (visible in Cosmos dimension)
    const solarSystemSkyFX = new SolarSystemSkyFX(scene);

    // 5. Mob Manager
    const mobManager = new MobManager(scene, world);
    mobManagerRef.current = mobManager;

    // 5.5 WebRTC Multiplayer Client
    const multiplayer = new MultiplayerClient(scene, world);
    multiplayerRef.current = multiplayer;

    // 6. Player Controller
    const player = new PlayerController(renderer.domElement, world, mobManager);
    player.isBackgroundMode = isMainMenuRef.current || isTerrainLoadingRef.current;
    if (isMainMenuRef.current) {
      player.position.set(0, 16.0, 2.0);
      player.yaw = 0.2;
      player.pitch = -0.14;
    }
    playerRef.current = player;
    setInventoryState([...player.inventory]);

    // 7. VIP Dynamic World FX Manager & Heaven Return Portal 3D FX
    const dynamicWorldFX = new DynamicWorldFXManager(scene, player.camera);
    const celestialReturnPortalFX = new CelestialReturnPortalFX(scene);

    // 8. Minecraft 3D Block Breaking Crack Mesh (Stages 0 to 9)
    const crackTextures: THREE.CanvasTexture[] = [];
    for (let stage = 0; stage < 10; stage++) {
      const cCanvas = document.createElement('canvas');
      cCanvas.width = 16;
      cCanvas.height = 16;
      const cCtx = cCanvas.getContext('2d')!;
      cCtx.imageSmoothingEnabled = false;
      cCtx.clearRect(0, 0, 16, 16);
      cCtx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      const crackCount = (stage + 1) * 3;
      for (let i = 0; i < crackCount; i++) {
        const cx = Math.floor(Math.abs(Math.sin(i * 12.3 + stage * 2.7)) * 14) + 1;
        const cy = Math.floor(Math.abs(Math.cos(i * 9.1 + stage * 3.4)) * 14) + 1;
        const w = (i % 2 === 0 ? 2 : 1);
        const h = (i % 3 === 0 ? 2 : 1);
        cCtx.fillRect(cx, cy, w, h);
      }
      const cTex = new THREE.CanvasTexture(cCanvas);
      cTex.magFilter = THREE.NearestFilter;
      cTex.minFilter = THREE.NearestFilter;
      crackTextures.push(cTex);
    }

    const crackGeom = new THREE.BoxGeometry(1.004, 1.004, 1.004);
    const crackMat = new THREE.MeshBasicMaterial({
      map: crackTextures[0],
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const crackOverlayMesh = new THREE.Mesh(crackGeom, crackMat);
    crackOverlayMesh.renderOrder = 4;
    crackOverlayMesh.visible = false;
    scene.add(crackOverlayMesh);

    // Pointer lock change listeners
    const handlePointerLockChange = () => {
      const locked = Boolean(rendererRef.current && document.pointerLockElement === rendererRef.current.domElement);
      setIsPointerLocked(locked);
      // In desktop mode: if pointer lock is lost while in active gameplay, open pause menu!
      if (!locked && !isMainMenuRef.current && !isDeadRef.current && !isMobileModeRef.current) {
        if (
          !isInventoryOpenRef.current &&
          !isCraftingOpenRef.current &&
          !isRecipeGuideOpenRef.current &&
          !isTradeOpenRef.current &&
          !isSettingsOpenRef.current &&
          !isSkinSelectOpenRef.current &&
          !isHelpOpenRef.current &&
          !isDriveOpenRef.current &&
          !isWorldSelectOpenRef.current &&
          !isServerBrowserOpenRef.current &&
          !isMailboxOpenRef.current &&
          !isFriendsOpenRef.current &&
          !isMarketOpenRef.current &&
          !isTutorialOpenRef.current &&
          !isAchievementsOpenRef.current &&
          !isEducationOpenRef.current &&
          !isBoardEditorOpenRef.current &&
          !isChestOpenRef.current &&
          !isSpChatOpenRef.current &&
          !isEmotesOpenRef.current &&
          !isChatReportOpenRef.current &&
          !isTerrainLoadingRef.current &&
          !isCreditsOpenRef.current &&
          !isSleepingRef.current
        ) {
          setIsPauseOpen(true);
        }
      }
    };
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    // Window & Container resize handler (guards against 0x0 dimensions during keyboard/PWA resize)
    const handleResize = () => {
      if (!renderer || !player) return;
      const { w, h } = getHostDimensions();
      if (w <= 0 || h <= 0) return;
      player.camera.aspect = w / h;
      player.camera.updateProjectionMatrix();
      renderer.setPixelRatio(getTargetPixelRatio());
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(canvasHost);

    const refreshGpuResourcesAfterRestore = () => {
      world.markTexturesNeedUpdate();
      weather.markTexturesNeedUpdate();
      mobManager.markTexturesNeedUpdate();
      crackTextures.forEach((t) => {
        t.needsUpdate = true;
      });
      crackMat.needsUpdate = true;
      player.refreshSkin();
      player.updateHeldItemMesh();
      world.rebuildMeshes();
      handleResize();
    };

    let isContextLost = false;
    let contextLostSince = 0;
    let triedManualContextRestore = false;
    let lastRecreateAttempt = 0;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      canvasHost.style.opacity = '0';
      if (contextLostSince === 0) {
        contextLostSince = performance.now();
        triedManualContextRestore = false;
      }
    };
    const handleContextRestored = () => {
      isContextLost = false;
      contextLostSince = 0;
      triedManualContextRestore = false;
      refreshGpuResourcesAfterRestore();
      renderer.render(scene, player.camera);
      canvasHost.style.opacity = '1';
    };

    const bindRendererContextListeners = (targetRenderer: THREE.WebGLRenderer) => {
      targetRenderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      targetRenderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
    };

    const unbindRendererContextListeners = (targetRenderer: THREE.WebGLRenderer) => {
      targetRenderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      targetRenderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
    };

    const recreateRendererInPlace = () => {
      lastRecreateAttempt = performance.now();
      const oldRenderer = renderer;
      unbindRendererContextListeners(oldRenderer);
      try {
        oldRenderer.dispose();
      } catch {
        // Ignore errors disposing an already lost GL context
      }
      try {
        const nextRenderer = createEngineRenderer();
        renderer = nextRenderer;
        rendererRef.current = nextRenderer;
        bindRendererContextListeners(nextRenderer);
        player.rebindDomElement(nextRenderer.domElement);
        isContextLost = false;
        contextLostSince = 0;
        triedManualContextRestore = false;
        refreshGpuResourcesAfterRestore();
        nextRenderer.render(scene, player.camera);
        canvasHost.style.opacity = '1';
      } catch (err) {
        console.warn('WebGL renderer recreation deferred:', err);
        canvasHost.style.opacity = '0';
        isContextLost = true;
      }
    };

    bindRendererContextListeners(renderer);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        clock.getDelta();
        handleResize();
        if (renderer.getContext()?.isContextLost()) {
          isContextLost = true;
          if (contextLostSince === 0) {
            contextLostSince = performance.now();
            triedManualContextRestore = false;
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isMainMenuRef.current || isCreditsOpenRef.current || isSleepingRef.current) return;

      if (e.code === 'Escape') {
        e.preventDefault();
        soundManager.playButtonClick();
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }

        // Modal back-navigation stack
        if (isRecipeGuideOpenRef.current) {
          setIsRecipeGuideOpen(false);
          return;
        }
        if (isInventoryOpenRef.current) {
          setIsInventoryOpen(false);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }
        if (isTradeOpenRef.current) {
          setIsTradeOpen(false);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }
        if (isSettingsOpenRef.current) {
          setIsSettingsOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isSkinSelectOpenRef.current) {
          setIsSkinSelectOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isHelpOpenRef.current) {
          setIsHelpOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isDriveOpenRef.current) {
          setIsDriveOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isTutorialOpenRef.current) {
          setIsTutorialOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isMarketOpenRef.current) {
          setIsMarketOpen(false);
          if (!isMainMenuRef.current && !isDeadRef.current) {
            setIsPauseOpen(true);
          }
          return;
        }
        if (isWorldSelectOpenRef.current) {
          return;
        }
        if (isAchievementsOpenRef.current) {
          setIsAchievementsOpen(false);
          if (!isMainMenuRef.current && !isDeadRef.current) {
            setIsPauseOpen(true);
          }
          return;
        }
        if (isEducationOpenRef.current) {
          setIsEducationOpen(false);
          if (!isMainMenuRef.current) {
            setIsPauseOpen(true);
          }
          return;
        }
        if (isBoardEditorOpenRef.current) {
          setEditingBoardTarget(null);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }
        if (isChestOpenRef.current) {
          setChestTarget(null);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }
        if (isMailboxOpenRef.current) {
          setIsMailboxOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isFriendsOpenRef.current) {
          setIsFriendsOpen(false);
          setIsPauseOpen(true);
          return;
        }
        if (isChatReportOpenRef.current) {
          setReportTarget(null);
          if (!isMobileModeRef.current && !isSpChatOpenRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }
        if (isSpChatOpenRef.current) {
          setIsSpChatOpen(false);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }
        if (isEmotesOpenRef.current) {
          setIsEmotesOpen(false);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }

        // Toggle pause menu
        if (isPauseOpenRef.current) {
          setIsPauseOpen(false);
          if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return;
        }

        setIsPauseOpen(true);
        return;
      }

      const isTyping =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement;
      if (isTyping) return;

      if (e.code === 'KeyE') {
        if (isCraftingOpenRef.current || isRecipeGuideOpenRef.current || isSpChatOpenRef.current) return;
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        setIsInventoryOpen((prev) => !prev);
      } else if (e.code === 'KeyR') {
        if (isRecipeGuideOpenRef.current) return;
        if (playerRef.current?.stats.gameMode !== 'survival') return;
        triggerActionToast(
          translateText('🛠️ 生存模式無隨身 3×3 合成台，請先在背包 [E] 合成並放置「工作台」後右鍵開啟！')
        );
      } else if (e.code === 'KeyH') {
        if (isRecipeGuideOpenRef.current) return;
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        setIsHelpOpen((prev) => !prev);
      } else if (e.code === 'KeyB' && !e.repeat) {
        if (isPauseOpenRef.current || isInventoryOpenRef.current || isCraftingOpenRef.current || isRecipeGuideOpenRef.current || isSettingsOpenRef.current) return;
        setIsEmotesOpen((prev) => {
          const next = !prev;
          if (next) {
            if (document.pointerLockElement) document.exitPointerLock();
            playerRef.current?.clearHeldKeys();
          } else if (!isMobileModeRef.current && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
          return next;
        });
      } else if (
        !isMultiplayerActiveRef.current &&
        (e.code === 'KeyT' || e.code === 'Slash' || e.code === 'Enter') &&
        !e.repeat &&
        !isPauseOpenRef.current &&
        !isInventoryOpenRef.current &&
        !isCraftingOpenRef.current &&
        !isRecipeGuideOpenRef.current &&
        !isSettingsOpenRef.current &&
        !isTradeOpenRef.current
      ) {
        e.preventDefault();
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        playerRef.current?.clearHeldKeys();
        setIsEmotesOpen(false);
        setIsSpChatOpen(true);
      } else if (e.code === 'KeyL' && !e.repeat) {
        if (
          isMainMenuRef.current ||
          isDeadRef.current ||
          isPauseOpenRef.current ||
          isInventoryOpenRef.current ||
          isCraftingOpenRef.current ||
          isSettingsOpenRef.current ||
          isTradeOpenRef.current ||
          isSpChatOpenRef.current
        ) {
          return;
        }
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        playerRef.current?.clearHeldKeys();
        setAchievementsInitialView('badges');
        setIsAchievementsOpen((prev) => !prev);
      } else if (e.code === 'KeyG') {
        if (
          isMultiplayerActiveRef.current &&
          multiplayerRef.current?.isConnected
        ) {
          multiplayerRef.current.sendPlayerInteract('wave');
          playerRef.current?.triggerEmote('wave');
          soundManager.playButtonClick();
          triggerActionToast(translateText('👋 你向房間內的玩家揮手打招呼！'));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Animation loop (skips heavy render passes when hidden or occluded by another full-screen 3D modal)
    const clock = new THREE.Clock();
    let animId = 0;
    let isDisposed = false;
    let hudSyncCounter = 0;
    let menuPanoramaTime = 0;
    let hasRenderedInitialFrame = false;
    let wasOccluded = false;
    let lastMiningProg = -1;
    const lastHud = {
      timeText: '',
      timeIcon: '',
      weather: '' as string,
      isLightning: false,
      px: NaN,
      py: NaN,
      pz: NaN,
      biome: '' as string,
      isFlying: false,
      hurtBucket: -1,
      spawnProt: -1,
      hotbar: -1,
      health: -1,
      maxHealth: -1,
      hunger: -1,
      maxHunger: -1,
      armor: -1,
      score: -1,
      gameMode: '' as string,
      viewMode: '' as string,
      emoteId: null as PlayerEmoteId | null,
      isSitting: false,
      modCount: -1,
      bossId: '',
      bossHealth: -1,
      bossPhase: -1
    };

    const scheduleNextFrame = (cb: () => void) => {
      if (isDisposed) return;
      if (!isSoftwareGl) {
        animId = requestAnimationFrame(cb);
        return;
      }
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        animId = window.setTimeout(cb, 65);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          animId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          animId = window.setTimeout(cb, 50);
        }
      };
      animId = window.setTimeout(poll, 5);
    };

    let perfGovTier: 0 | 1 | 2 = 0;
    let perfGovFrames = 0;
    let perfGovTime = 0;
    let fpsFrames = 0;
    let fpsLastTime = performance.now();
    let lastReportedFps = -1;
    let lastShadowPosX = NaN;
    let lastShadowPosZ = NaN;
    let shadowSkipFrames = 0;
    let prevPortalLocked = true;
    let portalFxElapsed = 0;

    const animate = () => {
      if (isDisposed) return;
      try {
        const delta = Math.min(clock.getDelta(), 0.1);

        // Pause background 3D renderer during opening studio intro or full-screen 3D modals
        const isOccludedByModalWebGL =
          isWorldSelectOpenRef.current ||
          isSkinSelectOpenRef.current ||
          isCreditsOpenRef.current;

        if (
          document.hidden ||
          showStudioIntroRef.current ||
          (isOccludedByModalWebGL && hasRenderedInitialFrame)
        ) {
          wasOccluded = true;
          return;
        }

        if (wasOccluded) {
          wasOccluded = false;
          handleResize();
        }

        // Active WebGL Context Loss Detection & Self-Healing Recovery
        const glCtxLost = isContextLost || Boolean(renderer.getContext()?.isContextLost?.());
        if (glCtxLost) {
          // Hide lost canvas immediately so Chromium iframe never exposes a solid white/black dead buffer
          canvasHost.style.opacity = '0';
          const now = performance.now();
          if (contextLostSince === 0) {
            contextLostSince = now;
            triedManualContextRestore = false;
          }
          const lostElapsed = now - contextLostSince;
          if (!triedManualContextRestore) {
            triedManualContextRestore = true;
            renderer.getContext()?.getExtension('WEBGL_lose_context')?.restoreContext();
          } else if (lostElapsed >= 450 && now - lastRecreateAttempt >= 1400) {
            recreateRendererInPlace();
          }
          return;
        }

        if (!Number.isFinite(player.position.x) || !Number.isFinite(player.position.y) || !Number.isFinite(player.position.z)) {
          player.position.set(0.5, world.getSafeSurfaceY(0.5, 0.5, undefined), 0.5);
          player.velocity.set(0, 0, 0);
        }

      const isPaused = isPausedRef.current;

      // Sync background view state to player controller:
      // When in Main Menu or Terrain Loading, player is in background panorama mode (hand and player body are hidden)
      // When entering the world and playing, isBackgroundMode is false so the hands and character appear properly
      const isBackgroundView = isMainMenuRef.current || isTerrainLoadingRef.current;
      player.isBackgroundMode = isBackgroundView;

      // In main menu: glide smoothly over the exclusive 360° Shrine Panorama Showcase
      // During terrain loading: rotate 360 view over the chosen world terrain
      if (isMainMenuRef.current && !isTerrainLoadingRef.current) {
        menuPanoramaTime += delta;
        const orbitAngle = menuPanoramaTime * 0.14;
        player.position.set(
          Math.sin(orbitAngle) * 6.5,
          16.0 + Math.sin(orbitAngle * 1.3) * 0.8,
          1.5 + Math.cos(orbitAngle) * 6.5
        );
        player.yaw += delta * 0.12;
        player.pitch = -0.14 + Math.sin(orbitAngle * 0.8) * 0.03;
      } else if (isTerrainLoadingRef.current) {
        player.yaw += delta * 0.18;
      }

      // 0.8 10-Second Bed Sleeping Camera & Time-Lapse Dawn Progression
      const sleepAnim = sleepAnimRef.current;
      if (sleepAnim && sleepAnim.active && !isPaused) {
        sleepAnim.elapsed = Math.min(sleepAnim.duration, sleepAnim.elapsed + delta);
        const p = sleepAnim.elapsed / sleepAnim.duration;

        // Smooth camera lie-down (0..0.16) and sit-up wake (0.86..1.0)
        const lieRaw = Math.min(1, p / 0.16);
        const lieSmooth = lieRaw * lieRaw * (3 - 2 * lieRaw);
        const wakeRaw = p > 0.86 ? (p - 0.86) / 0.14 : 0;
        const wakeSmooth = wakeRaw * wakeRaw * (3 - 2 * wakeRaw);
        const poseBlend = lieSmooth * (1 - wakeSmooth * 0.45);

        const targetX = sleepAnim.bedX + 0.5;
        const targetY = sleepAnim.bedY + 0.82;
        const targetZ = sleepAnim.bedZ + 0.5;
        player.sleepPose = {
          active: true,
          x: THREE.MathUtils.lerp(sleepAnim.startCamX, targetX, poseBlend),
          y: THREE.MathUtils.lerp(sleepAnim.startCamY, targetY, poseBlend),
          z: THREE.MathUtils.lerp(sleepAnim.startCamZ, targetZ, poseBlend),
          yaw: THREE.MathUtils.lerp(sleepAnim.startYaw, sleepAnim.targetYaw, poseBlend),
          pitch: THREE.MathUtils.lerp(sleepAnim.startPitch, 0.54, poseBlend),
          roll: 0.22 * poseBlend
        };

        // Time-lapse night -> sunrise progression across middle of sleep
        if (p >= 0.14) {
          const skyProgress = Math.min(1, (p - 0.14) / 0.8);
          const skyEased = skyProgress * skyProgress * (3 - 2 * skyProgress);
          const todSpan = 1.02 - sleepAnim.startTimeOfDay;
          const nextTod = (sleepAnim.startTimeOfDay + Math.max(0.06, todSpan) * skyEased) % 1.0;
          weather.timeOfDay = nextTod;
        }

        if (sleepAnim.elapsed - sleepAnim.lastUiSync >= 0.08 || sleepAnim.elapsed >= sleepAnim.duration) {
          sleepAnim.lastUiSync = sleepAnim.elapsed;
          setSleepUiState({
            active: true,
            elapsed: sleepAnim.elapsed,
            duration: sleepAnim.duration,
            timeText: weather.getTimeDisplay().text
          });
        }

        if (sleepAnim.elapsed >= sleepAnim.duration) {
          cancelSleepRef.current(true);
        }
      } else if (!sleepAnim && player.sleepPose) {
        player.sleepPose = null;
      }

      // 1. Weather & Day/Night cycle update with dynamic environmental biome ambient lighting & fog
      const biomeAtPos = world.getBiome(player.position.x, player.position.z);
      const { skyColor, fogColor, fogDensity, isNight, mobSpawnMultiplier } = weather.update(
        isPaused || Boolean(sleepAnimRef.current?.active) ? 0 : delta,
        player.position,
        biomeAtPos
      );
      // Keep deep-space Solar System razor-sharp in Cosmos (no horizon fog haze)
      const isCosmosNow = biomeAtPos === 'cosmos' && !isMainMenuRef.current;
      solarSystemSkyFX.setVisible(isCosmosNow);
      if (isCosmosNow) {
        solarSystemSkyFX.update(isPaused ? 0 : delta, player.position);
      }

      scene.background = skyColor;
      if (scene.fog) {
        scene.fog.color.copy(fogColor);
        if ('density' in scene.fog) {
          if (biomeAtPos === 'cosmos') {
            (scene.fog as THREE.FogExp2).density = 0.0004;
          } else if (biomeAtPos === 'moon') {
            (scene.fog as THREE.FogExp2).density = 0.0042;
          } else if (biomeAtPos === 'sun') {
            (scene.fog as THREE.FogExp2).density = 0.0072;
          } else {
            const minHorizonFog =
              world.isMenuPanorama
                ? fogDensity
                : world.renderRadius <= 2
                ? 0.036
                : world.renderRadius === 3
                ? 0.025
                : world.renderRadius === 4
                ? 0.018
                : 0.0155;
            (scene.fog as THREE.FogExp2).density = Math.max(fogDensity, minHorizonFog);
          }
        }
      }
      const skyHex = skyColor.getHexString();
      if (lastBackdropHexRef.current !== skyHex && hudSyncCounter % 32 === 0) {
        lastBackdropHexRef.current = skyHex;
        const fogHex = fogColor.getHexString();
        setSkyBackdrop(`linear-gradient(180deg, #${skyHex} 0%, #${fogHex} 100%)`);
      }

      soundManager.updateAmbientEnvironment({
        active: !isMainMenuRef.current && !isTerrainLoadingRef.current && !player.isDead,
        paused: isPaused,
        biome: biomeAtPos,
        isNight,
        isInWater: player.isInWater,
        rainIntensity: weather.weather.rainIntensity,
        altitude: player.position.y
      });

      // 1.1 VIP Dynamic World FX update (Organic wind sway, ripples & particles)
      dynamicWorldFX.update(
        isPaused ? 0 : delta,
        player.position,
        !educationModeRef.current && isVipActive()
      );

      // 2. Mob AI & Physics update (only in singleplayer active game when not paused)
      if (!isMainMenuRef.current && !isPaused && !isTerrainLoadingRef.current) {
        mobManager.update(
          delta,
          player.position,
          (dmg) => {
            if (
              player.stats.gameMode !== 'creative' &&
              !isPausedRef.current &&
              !isMainMenuRef.current &&
              !isTerrainLoadingRef.current &&
              !isSleepingRef.current &&
              player.spawnProtectionTimer <= 0
            ) {
              player.takeDamage(dmg, '被骷髏擊敗了');
            }
          },
          isMultiplayerActiveRef.current ? 0 : mobSpawnMultiplier,
          player.stats.gameMode
        );
      }

      // 2.2 WebRTC Multiplayer Remote Player Interpolation & Position Sync
      if (multiplayer.isConnected) {
        multiplayer.update(isPaused ? 0 : delta);
        if (!isMainMenuRef.current && !isTerrainLoadingRef.current && !player.isDead) {
          multiplayer.sendPlayerMove(
            player.position,
            player.yaw,
            player.pitch,
            player.stats.health,
            player.isSwinging,
            player.isSneaking,
            player.isFlying,
            player.getActiveItem()?.id
          );
        }
      }

      // 2.5 Boat Physics & Player Riding Sync
      const boatInput = player.getBoatInput();
      boatManager.update(
        isPaused ? 0 : delta,
        player.ridingBoatId,
        player.yaw,
        boatInput.forward,
        boatInput.turn
      );
      if (player.ridingBoatId) {
        const mountedBoat = boatManager.getBoat(player.ridingBoatId);
        if (!mountedBoat || boatInput.wantsDismount) {
          player.ridingBoatId = null;
          player.touchSneakActive = false;
          player.keyboardSneakToggle = false;
          player.isSneaking = false;
          player.position.y += 0.65;
          player.velocity.y = 3.0;
        } else {
          player.position.set(
            mountedBoat.position.x,
            mountedBoat.position.y + mountedBoat.mountOffsetY,
            mountedBoat.position.z
          );
          player.velocity.set(0, 0, 0);
        }
      }

      // 3. Player Movement, Camera & Hand Visibility update
      player.update(isPaused ? 0 : delta);

      // 4. Voxel World particles & chunk update (frozen when paused)
      const prevVillageCount = world.villageLocations.length;
      world.update(isPaused ? 0 : delta, player.position, player.yaw);
      if (
        !isMainMenuRef.current &&
        !isTerrainLoadingRef.current &&
        currentDimensionRef.current !== 'heaven' &&
        world.villageLocations.length > prevVillageCount
      ) {
        mobManager.spawnVillageVillagers(world.villageLocations);
      }

      if (
        !isMainMenuRef.current &&
        !isTerrainLoadingRef.current &&
        currentDimensionRef.current !== 'heaven' &&
        !isSleepingRef.current &&
        world.shrineLocations.length > 0
      ) {
        let nearShrine = false;
        const px = player.position.x;
        const py = player.position.y;
        const pz = player.position.z;
        for (let i = 0; i < world.shrineLocations.length; i++) {
          const s = world.shrineLocations[i];
          const dx = px - s.x;
          const dz = pz - s.z;
          if (dx * dx + dz * dz <= 7.5 * 7.5 && Math.abs(py - s.y) <= 14) {
            nearShrine = true;
            break;
          }
        }
        soundManager.setNearShrine(nearShrine);
      } else {
        soundManager.setNearShrine(false);
      }

      // 4.2 Eye of Heaven guidance projectiles
      if (!isPaused && eyeProjectilesRef.current.length > 0) {
        for (let i = eyeProjectilesRef.current.length - 1; i >= 0; i--) {
          const ep = eyeProjectilesRef.current[i];
          ep.elapsed += delta;
          const t = Math.min(1, ep.elapsed / ep.duration);
          const horizDistXZ = Math.hypot(ep.target.x - ep.start.x, ep.target.z - ep.start.z);
          const travelRatio = Math.min(1, (14 * t) / Math.max(1, horizDistXZ));
          ep.mesh.position.lerpVectors(ep.start, ep.target, travelRatio);
          if (horizDistXZ <= 18) {
            const arcOffset = Math.sin(t * Math.PI) * 1.4;
            ep.mesh.position.y = THREE.MathUtils.lerp(ep.start.y, ep.target.y, t) + arcOffset;
          } else {
            ep.mesh.position.y = ep.start.y + Math.sin(t * Math.PI) * 3.8 + t * 2.2;
          }
          ep.mesh.rotation.y += delta * 6.5;
          ep.mesh.rotation.x += delta * 3.2;
          const scale = t > 0.75 ? Math.max(0.05, 1 - (t - 0.75) * 4) : 1;
          ep.mesh.scale.setScalar(scale);
          if (ep.elapsed >= ep.duration) {
            scene.remove(ep.mesh);
            ep.mesh.traverse((obj) => {
              if (obj instanceof THREE.Mesh) {
                obj.geometry.dispose();
                if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                else obj.material.dispose();
              }
            });
            eyeProjectilesRef.current.splice(i, 1);
          }
        }
      }

      // 4.0 Continuous block placing (4-tick continuous repeat)
      if (
        placingStateRef.current.isPlacing &&
        !isMainMenuRef.current &&
        !player.isDead &&
        !isPaused &&
        !isTerrainLoadingRef.current &&
        !isSleepingRef.current
      ) {
        placingStateRef.current.cooldownTimer -= delta;
        if (placingStateRef.current.cooldownTimer <= 0) {
          executePlaceOrUse();
          placingStateRef.current.cooldownTimer = 0.22;
        }
      }

      // 4.1 + 5. Single Voxel Raycast shared by Continuous Block Mining & Selection Highlight Box
      const canRaycastVoxel =
        !isMainMenuRef.current &&
        !player.isDead &&
        !isPaused &&
        !isTerrainLoadingRef.current &&
        !isSleepingRef.current;
      const frameVoxelHit = canRaycastVoxel
        ? world.raycastVoxel(player.getEyePosition(), player.getLookDirection(), 5.5)
        : null;

      if (miningStateRef.current.isMining && canRaycastVoxel) {
        const hit = frameVoxelHit;

        if (hit && hit.hit) {
          if (player.stats.gameMode === 'creative') {
            // Creative rapid continuous breaking
            miningStateRef.current.elapsedTime += delta;
            if (miningStateRef.current.elapsedTime >= 0.16) {
              player.triggerSwing();
              if (hit.blockType === 'chest') {
                clearChestStorage(world.currentWorldId, hit.blockPos);
              }
              world.setBlock(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air', true);
              multiplayer.sendBlockChange(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air');
              handleBlockBrokenAchievement(hit.blockType, null);
              miningStateRef.current.elapsedTime = 0;
            }
            crackOverlayMesh.visible = false;
          } else {
            // Survival mining with progressive damage cracks
            const curTarget = miningStateRef.current.targetPos;
            const isSameBlock = curTarget &&
              curTarget.x === hit.blockPos.x &&
              curTarget.y === hit.blockPos.y &&
              curTarget.z === hit.blockPos.z;

            if (!isSameBlock) {
              // Target block changed while holding click/touch
              const calc = calculateBlockMining(hit.blockType, player.getActiveItem(), player.stats.gameMode);
              miningStateRef.current.targetPos = { ...hit.blockPos };
              miningStateRef.current.targetBlockType = hit.blockType;
              miningStateRef.current.elapsedTime = 0;
              miningStateRef.current.totalBreakTime = calc.breakTime;
              miningStateRef.current.canHarvest = calc.canHarvest;
              miningStateRef.current.dropItemId = calc.dropItemId;
              miningStateRef.current.dropCount = calc.dropCount;
              miningStateRef.current.harvestNotice = calc.harvestNotice;
              miningStateRef.current.swingTimer = 0;

              setMiningBlockName(getBlockDisplayName(hit.blockType));
              setMiningNotice(calc.harvestNotice || '');
            }

            if (miningStateRef.current.totalBreakTime === Infinity) {
              // Unbreakable (Bedrock)
              miningStateRef.current.swingTimer += delta;
              if (miningStateRef.current.swingTimer >= 0.25) {
                player.triggerSwing();
                soundManager.playDigHit(hit.blockType);
                miningStateRef.current.swingTimer = 0;
              }
              crackOverlayMesh.visible = false;
              if (lastMiningProg !== 0) {
                lastMiningProg = 0;
                setMiningProgress(0);
              }
              setMiningNotice(translateText('🛡️ 基岩是無法被破壞的！'));
            } else {
              miningStateRef.current.elapsedTime += delta;
              miningStateRef.current.swingTimer += delta;

              if (miningStateRef.current.swingTimer >= 0.25) {
                player.triggerSwing();
                soundManager.playDigHit(hit.blockType);
                miningStateRef.current.swingTimer = 0;
              }

              const prog = Math.min(1.0, miningStateRef.current.elapsedTime / (miningStateRef.current.totalBreakTime || 1.0));
              if (Math.abs(prog - lastMiningProg) >= 0.04 || prog >= 1.0) {
                lastMiningProg = prog;
                setMiningProgress(prog);
              }

              // Update 3D Crack Overlay
              const crackStage = Math.min(9, Math.floor(prog * 10));
              crackMat.map = crackTextures[crackStage];
              crackMat.needsUpdate = true;
              crackOverlayMesh.position.set(hit.blockPos.x + 0.5, hit.blockPos.y + 0.5, hit.blockPos.z + 0.5);
              crackOverlayMesh.visible = true;

              if (prog >= 1.0) {
                // Block successfully broken!
                if (hit.blockType === 'chest') {
                  clearChestStorage(world.currentWorldId, hit.blockPos);
                }
                world.setBlock(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air', true);
                multiplayer.sendBlockChange(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 'air');
                clearMultiBlockPartner(world, hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, hit.blockType);
                crackOverlayMesh.visible = false;
                handleBlockBrokenAchievement(
                  hit.blockType,
                  miningStateRef.current.canHarvest ? miningStateRef.current.dropItemId : null
                );

                if (player.stats.gameMode === 'survival') {
                  if (miningStateRef.current.canHarvest && miningStateRef.current.dropItemId) {
                    player.addItemToInventory(miningStateRef.current.dropItemId, miningStateRef.current.dropCount);
                    player.stats.score += 5;
                    setInventoryState([...player.inventory]);
                  } else if (miningStateRef.current.harvestNotice) {
                    setMiningNotice(miningStateRef.current.harvestNotice);
                  }
                }

                // Reset target pos to allow seamless chaining on hold
                miningStateRef.current.targetPos = null;
                miningStateRef.current.elapsedTime = 0;
                lastMiningProg = 0;
                setMiningProgress(0);
              }
            }
          }
        } else {
          // Looking at air
          crackOverlayMesh.visible = false;
          miningStateRef.current.targetPos = null;
          miningStateRef.current.elapsedTime = 0;
          if (lastMiningProg !== 0) {
            lastMiningProg = 0;
            setMiningProgress(0);
          }
        }
      } else {
        crackOverlayMesh.visible = false;
      }

      // 5. Block Highlight Selection Box (reuses frameVoxelHit without second raycast)
      if (canRaycastVoxel && frameVoxelHit && frameVoxelHit.hit) {
        world.selectionBox.position.set(
          frameVoxelHit.blockPos.x + 0.5,
          frameVoxelHit.blockPos.y + 0.5,
          frameVoxelHit.blockPos.z + 0.5
        );
        world.selectionBox.visible = true;
      } else {
        world.selectionBox.visible = false;
      }

      // 5.5 Portal Checks:
      // In Overworld: Stepping into activated 'heaven_portal' teleports player into Heaven
      if (currentDimensionRef.current === 'default' && !isMainMenuRef.current && !player.isDead && !isPaused && !isTerrainLoadingRef.current) {
        const px = Math.floor(player.position.x);
        const pz = Math.floor(player.position.z);
        const pyFoot = Math.floor(player.position.y + 0.15);
        const pyBelow = Math.floor(player.position.y - 0.25);
        const bFoot = world.getBlockDirect(px, pyFoot, pz);
        const bBelow = world.getBlockDirect(px, pyBelow, pz);
        if (bFoot === 'heaven_portal' || bBelow === 'heaven_portal') {
          isTerrainLoadingRef.current = true;
          performDimensionSwitch('heaven');
        }
      }

      // In Heaven dimension: Update Celestial Return Portal 3D Monument & Check Return Entry
      if (currentDimensionRef.current === 'heaven' && !isMainMenuRef.current) {
        const isAetherTemple = world.currentCustomWorldId === 'world_aether_temple';
        const portalX = 0.5;
        const portalY = 17.0;
        const portalZ = isAetherTemple ? -5.5 : 8.5;
        const portalScale = isAetherTemple ? 0.92 : 1.0;

        const seraphimMob = mobManager.mobs.find((m) => m.type === 'seraphim');
        const seraphimAlive = Boolean(seraphimMob && seraphimMob.health > 0);
        const justUnlocked = prevPortalLocked && !seraphimAlive;
        prevPortalLocked = seraphimAlive;

        if (!isPaused) {
          portalFxElapsed += delta;
        }
        celestialReturnPortalFX.setVisible(true);
        celestialReturnPortalFX.setPosition(portalX, portalY, portalZ, portalScale);
        celestialReturnPortalFX.setLocked(seraphimAlive, justUnlocked);
        celestialReturnPortalFX.update(isPaused ? 0 : delta, portalFxElapsed);

        if (!player.isDead && !isPaused && !isTerrainLoadingRef.current) {
          const pDistToPortal = Math.hypot(player.position.x - portalX, player.position.z - portalZ);
          if (pDistToPortal < 1.9 && Math.abs(player.position.y - portalY) < 3.4) {
            if (seraphimAlive) {
              // Push player gently back away from locked barrier
              const pushDx = player.position.x - portalX;
              const pushDz = player.position.z - portalZ;
              const pushLen = Math.hypot(pushDx, pushDz) || 1;
              player.velocity.x = (pushDx / pushLen) * 3.2;
              player.velocity.z = (pushDz / pushLen) * 4.5;
              player.velocity.y = 2.0;
              triggerPortalLockedNotice(
                translateText('🔒 天界封印未解除！必須在天堂打完 Boss「天界熾天使」才能打開傳送門回主世界！')
              );
            } else {
              // Portal unlocked! Step in to return directly to Overworld
              if (!isTerrainLoadingRef.current) {
                isTerrainLoadingRef.current = true;
                performDimensionSwitch('default');
              }
            }
          }
        }
      } else {
        celestialReturnPortalFX.setVisible(false);
        prevPortalLocked = true;
      }

        // 6. Render with Responsive Shadow Refresh & Conservative Adaptive Governor
        if (renderer.shadowMap.enabled && !isPaused) {
          shadowSkipFrames++;
          const movedFar =
            Number.isNaN(lastShadowPosX) ||
            Math.abs(player.position.x - lastShadowPosX) >= 0.4 ||
            Math.abs(player.position.z - lastShadowPosZ) >= 0.4;
          if ((movedFar && shadowSkipFrames >= 2) || shadowSkipFrames >= 4) {
            shadowSkipFrames = 0;
            lastShadowPosX = player.position.x;
            lastShadowPosZ = player.position.z;
            renderer.shadowMap.needsUpdate = true;
          }
        }

        if (!isSoftwareGl && !isMainMenuRef.current && !isPaused && !isTerrainLoadingRef.current) {
          perfGovFrames += 1;
          perfGovTime += delta;
          if (perfGovTime >= 2.2) {
            const rollingFps = perfGovFrames / perfGovTime;
            if (rollingFps < 34 && perfGovTier < 2) {
              perfGovTier = (perfGovTier + 1) as 0 | 1 | 2;
              if (perfGovTier === 1) {
                // Step 1: reduce pixel ratio slightly while preserving daytime shadows
                renderer.setPixelRatio(Math.min(getTargetPixelRatio(), 1.1));
              } else if (perfGovTier === 2 && rollingFps < 24) {
                renderer.shadowMap.enabled = false;
                weather.sunLight.castShadow = false;
                renderer.setPixelRatio(1);
                weather.setCloudsVisible(false);
              }
              perfGovFrames = 0;
              perfGovTime = 0;
            } else if (rollingFps >= 45 && perfGovTier > 0 && perfGovTime >= 2.5) {
              perfGovTier = (perfGovTier - 1) as 0 | 1 | 2;
              if (perfGovTier === 0) {
                renderer.setPixelRatio(getTargetPixelRatio());
                const allowShadows = shadowsEnabledRef.current;
                renderer.shadowMap.enabled = allowShadows;
                weather.sunLight.castShadow = allowShadows;
                weather.setCloudsVisible(gameSettings.showClouds);
                renderer.shadowMap.needsUpdate = true;
              }
              perfGovFrames = 0;
              perfGovTime = 0;
            } else if (perfGovTime >= 2.8) {
              perfGovFrames = 0;
              perfGovTime = 0;
            }
          }
        }

        const isOccludedByFullscreenModal =
          hasRenderedInitialFrame &&
          (isMarketOpenRef.current ||
            isWorldSelectOpenRef.current ||
            isSkinSelectOpenRef.current ||
            isInventoryOpenRef.current ||
            isCraftingOpenRef.current ||
            isSettingsOpenRef.current ||
            isAchievementsOpenRef.current ||
            isCreditsOpenRef.current);

        const { w: hostW, h: hostH } = getHostDimensions();
        if (hostW > 0 && hostH > 0 && !isOccludedByFullscreenModal) {
          renderer.render(scene, player.camera);
          canvasHost.style.opacity = '1';
          hasRenderedInitialFrame = true;
        }

        if (showFpsRef.current) {
          fpsFrames += 1;
          const nowMs = performance.now();
          const fpsElapsed = nowMs - fpsLastTime;
          if (fpsElapsed >= 500) {
            const measured = Math.max(1, Math.round((fpsFrames * 1000) / fpsElapsed));
            fpsFrames = 0;
            fpsLastTime = nowMs;
            if (measured !== lastReportedFps) {
              lastReportedFps = measured;
              setCurrentFps(measured);
            }
          }
        }

        // 7. Diff-checked HUD sync (skips during main menu or pause, quantizes position to whole blocks)
        hudSyncCounter++;
        if (hudSyncCounter % 8 === 0 && !isMainMenuRef.current && !isPaused) {
          const tInfo = weather.getTimeDisplay();
          if (tInfo.text !== lastHud.timeText || tInfo.icon !== lastHud.timeIcon) {
            lastHud.timeText = tInfo.text;
            lastHud.timeIcon = tInfo.icon;
            setTimeInfo(tInfo);
          }

          if (weather.weather.current !== lastHud.weather) {
            lastHud.weather = weather.weather.current;
            setCurrentWeather(weather.weather.current);
          }
          if (weather.weather.isLightning !== lastHud.isLightning) {
            lastHud.isLightning = weather.weather.isLightning;
            setIsLightning(weather.weather.isLightning);
          }

          const rx = Math.floor(player.position.x);
          const ry = Math.floor(player.position.y);
          const rz = Math.floor(player.position.z);
          if (rx !== lastHud.px || ry !== lastHud.py || rz !== lastHud.pz) {
            lastHud.px = rx;
            lastHud.py = ry;
            lastHud.pz = rz;
            setPlayerPos({ x: rx, y: ry, z: rz });
          }

          if (biomeAtPos !== lastHud.biome) {
            lastHud.biome = biomeAtPos;
            setCurrentBiome(biomeAtPos);
          }
          if (player.isFlying !== lastHud.isFlying) {
            lastHud.isFlying = player.isFlying;
            setIsFlying(player.isFlying);
          }

          const hurtBucket = player.hurtTimer > 0 ? Math.ceil(player.hurtTimer * 10) : 0;
          if (hurtBucket !== lastHud.hurtBucket) {
            lastHud.hurtBucket = hurtBucket;
            setHurtTimer(player.hurtTimer);
          }

          const spawnProt = player.spawnProtectionTimer > 0 ? Math.ceil(player.spawnProtectionTimer) : 0;
          if (spawnProt !== lastHud.spawnProt) {
            lastHud.spawnProt = spawnProt;
            setSpawnProtectionTimer(player.spawnProtectionTimer);
          }

          if (player.stats.activeHotbarIndex !== lastHud.hotbar) {
            lastHud.hotbar = player.stats.activeHotbarIndex;
            setActiveHotbarIndex(player.stats.activeHotbarIndex);
          }

          const st = player.stats;
          if (
            st.health !== lastHud.health ||
            st.maxHealth !== lastHud.maxHealth ||
            st.hunger !== lastHud.hunger ||
            st.maxHunger !== lastHud.maxHunger ||
            (st.armor ?? 0) !== lastHud.armor ||
            st.score !== lastHud.score ||
            st.gameMode !== lastHud.gameMode
          ) {
            lastHud.health = st.health;
            lastHud.maxHealth = st.maxHealth;
            lastHud.hunger = st.hunger;
            lastHud.maxHunger = st.maxHunger;
            lastHud.armor = st.armor ?? 0;
            lastHud.score = st.score;
            lastHud.gameMode = st.gameMode;
            setPlayerStats({ ...st });
          }

          if (player.viewMode !== lastHud.viewMode) {
            lastHud.viewMode = player.viewMode;
            setViewMode(player.viewMode);
          }

          const curEmote = player.getActiveEmoteId();
          if (curEmote !== lastHud.emoteId) {
            lastHud.emoteId = curEmote;
            setActiveEmoteId(curEmote);
          }
          if (player.isSitting !== lastHud.isSitting) {
            lastHud.isSitting = player.isSitting;
            setIsSittingState(player.isSitting);
          }

          const modSz = world.playerModifications.size;
          if (modSz !== lastHud.modCount) {
            lastHud.modCount = modSz;
            setModifiedBlocksCount(modSz);
          }

          // Sync Boss Health Bar across all realm bosses (prioritize Cosmic God Supreme Ruler)
          const livingBosses = mobManager.mobs.filter((m) => isBossMobType(m.type) && m.health > 0);
          const activeBoss =
            livingBosses.find((m) => m.type === 'cosmic_god') ||
            livingBosses.sort(
              (a, b) =>
                Math.hypot(a.position.x - player.position.x, a.position.z - player.position.z) -
                Math.hypot(b.position.x - player.position.x, b.position.z - player.position.z)
            )[0];
          if (activeBoss) {
            const bPhase = activeBoss.bossPhase || 1;
            const bCount = livingBosses.length;
            if (
              activeBoss.id !== lastHud.bossId ||
              activeBoss.health !== lastHud.bossHealth ||
              bPhase !== lastHud.bossPhase
            ) {
              lastHud.bossId = activeBoss.id;
              lastHud.bossHealth = activeBoss.health;
              lastHud.bossPhase = bPhase;
              setBossInfo({
                id: activeBoss.id,
                title: activeBoss.bossTitle || '天界熾天使 · 塞拉芬 (Seraphim)',
                health: activeBoss.health,
                maxHealth: activeBoss.maxHealth,
                phase: bPhase,
                bossType: activeBoss.type,
                remainingBossCount: bCount
              });
            }
          } else if (lastHud.bossId !== '') {
            lastHud.bossId = '';
            lastHud.bossHealth = -1;
            lastHud.bossPhase = -1;
            setBossInfo(null);
          }

          // Only sync death state when actually in-game (NEVER in main menu or terrain loading!)
          if (!isMainMenuRef.current && !isTerrainLoadingRef.current) {
            if (player.isDead !== isDeadRef.current) {
              isDeadRef.current = player.isDead;
              setIsDead(player.isDead);
              if (player.isDead) {
                if (sleepAnimRef.current) {
                  sleepAnimRef.current = null;
                  isSleepingRef.current = false;
                  player.sleepPose = null;
                  setSleepUiState({
                    active: false,
                    elapsed: 0,
                    duration: 10.0,
                    timeText: weather.getTimeDisplay().text
                  });
                }
                setDeathReason(player.deathReason || '被骷髏擊敗了');
                if (document.pointerLockElement) {
                  document.exitPointerLock();
                }
              }
            }
          } else {
            isDeadRef.current = false;
          }
        }
      } catch (loopErr) {
        console.warn('Render frame recovered from error:', loopErr);
      } finally {
        scheduleNextFrame(animate);
      }
    };

    animate();

    // Global window mouseup to release mining or placing hold reliably
    const onWindowMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        miningStateRef.current.isMining = false;
        miningStateRef.current.targetPos = null;
        miningStateRef.current.elapsedTime = 0;
        crackOverlayMesh.visible = false;
        lastMiningProg = 0;
        setMiningProgress(0);
      }
      if (e.button === 2) {
        placingStateRef.current.isPlacing = false;
      }
    };
    window.addEventListener('mouseup', onWindowMouseUp);

    return () => {
      isDisposed = true;
      eyeProjectilesRef.current.forEach((ep) => {
        scene.remove(ep.mesh);
      });
      eyeProjectilesRef.current = [];
      cancelAnimationFrame(animId);
      window.clearTimeout(animId);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      unbindRendererContextListeners(renderer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mouseup', onWindowMouseUp);
      if (renderer.domElement && renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
      crackTextures.forEach((t) => t.dispose());
      crackGeom.dispose();
      crackMat.dispose();
      boatManager.clearAll();
      boatManagerRef.current = null;
      multiplayer.disconnect();
      multiplayerRef.current = null;
      if (actionToastTimerRef.current) window.clearTimeout(actionToastTimerRef.current);
      soundManager.stopJukebox();
      weather.dispose();
      solarSystemSkyFX.dispose();
      dynamicWorldFX.dispose();
      celestialReturnPortalFX.dispose();
      envRenderTarget?.dispose();
      envPmremGenerator?.dispose();
      renderer.dispose();
    };
  }, []);

  // Desktop Mouse Interaction
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // If user clicked any interactive element (buttons, modals, inputs, links), do not capture or lock pointer!
    const target = e.target as HTMLElement;
    if (target && target.closest('button, a, input, select, textarea, [data-interactive], [role="button"]')) {
      return;
    }

    if (isMainMenu || isDead || showLoginScreen || isSleepingRef.current || isCreditsOpenRef.current) return;

    // In mobile mode, physical mouse clicks don't force pointer lock
    if (isMobileMode) return;

    if (document.pointerLockElement !== rendererRef.current?.domElement) {
      rendererRef.current?.domElement.requestPointerLock();
      return;
    }

    if (e.button === 0) {
      handleStartMiningOrAttack();
    } else if (e.button === 2) {
      placingStateRef.current.isPlacing = true;
      placingStateRef.current.cooldownTimer = 0.22;
      executePlaceOrUse();
    }
  }, [isMainMenu, isDead, showLoginScreen, isMobileMode, handleStartMiningOrAttack, executePlaceOrUse]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      handleStopMining();
    } else if (e.button === 2) {
      handleStopPlacing();
    }
  }, [handleStopMining, handleStopPlacing]);

  const handleSelectHotbar = (idx: number) => {
    if (!playerRef.current) return;
    playerRef.current.stats.activeHotbarIndex = idx;
    playerRef.current.updateHeldItemMesh();
    setActiveHotbarIndex(idx);
  };

  const handleUpdateInventory = (newInv: (import('../types').InventoryItem | null)[]) => {
    if (!playerRef.current) return;
    playerRef.current.inventory = newInv;
    playerRef.current.updateHeldItemMesh();
    setInventoryState([...newInv]);
  };

  const handleUpdateArmor = (newArmor: (import('../types').InventoryItem | null)[]) => {
    if (!playerRef.current) return;
    playerRef.current.setArmor(newArmor);
    setArmorState([...playerRef.current.armor]);
    setPlayerStats({ ...playerRef.current.stats });
  };

  const handleCycleWeather = () => {
    if (!weatherRef.current) return;
    const current = weatherRef.current.weather.current;
    const next = current === 'clear' ? 'rain' : (current === 'rain' ? 'thunder' : 'clear');
    weatherRef.current.setWeather(next);
    setCurrentWeather(next);
  };

  const handleToggleFly = () => {
    if (!playerRef.current) return;
    // Flight only allowed in creative mode!
    if (playerRef.current.stats.gameMode !== 'creative') return;
    const nextFlying = !playerRef.current.isFlying;
    playerRef.current.isFlying = nextFlying;
    playerRef.current.velocity.set(0, 0, 0);
    if (nextFlying) {
      playerRef.current.isSneaking = false;
      playerRef.current.touchSneakActive = false;
    }
    setIsFlying(nextFlying);
  };

  const handleToggleGameMode = (newMode?: 'survival' | 'creative') => {
    if (!playerRef.current) return;
    const current = playerRef.current.stats.gameMode;
    const next = newMode || (current === 'survival' ? 'creative' : 'survival');
    playerRef.current.setGameMode(next);
    setPlayerStats({ ...playerRef.current.stats });
    setIsFlying(playerRef.current.isFlying);
    if (next === 'creative') {
      triggerActionToast(translateText('🎨 已切換至創造模式（怪物看不見你，可自由飛行）'));
    } else {
      triggerActionToast(translateText('⚔️ 已切換至生存模式'));
    }
  };

  const formatChatTime = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const pushSpChatEntry = useCallback((entry: Omit<ServerChatMessage, 'id' | 'timestamp'>) => {
    const nextMsg: ServerChatMessage = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatChatTime()
    };
    setSpChatMessages((prev) => [...prev.slice(-79), nextMsg]);
  }, []);

  const handleSendSingleplayerChat = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const senderName =
        resolveEffectivePlayerName(authUser) || getMultiplayerDisplayName() || translateText('冒險家');

      if (!trimmed.startsWith('/')) {
        const { cleanText, hadProfanity } = sanitizeChatText(trimmed);
        pushSpChatEntry({
          senderId: 'local-player',
          senderName,
          message: cleanText,
          isSystem: false
        });
        if (hadProfanity) {
          const warnMsg = '🛡️ 偵測到不雅詞彙，系統已自動過濾為 ***，請保持友善互動！';
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: warnMsg
          });
          triggerActionToast(translateText(warnMsg));
        }
        soundManager.playButtonClick();
        return;
      }

      const parts = trimmed.slice(1).trim().split(/\s+/);
      const cmd = (parts[0] || '').toLowerCase();
      const args = parts.slice(1);

      if (cmd === 'help' || cmd === '?') {
        pushSpChatEntry({
          senderId: 'system',
          senderName: 'System',
          isSystem: true,
          message: translateText(
            '可用指令：/time set day|night|noon|sunset、/weather clear|rain|thunder、/gamemode creative|survival、/heal、/give <物品ID> [數量]、/tp <x> <y> <z>、/clear'
          )
        });
        return;
      }

      if (cmd === 'clear') {
        setSpChatMessages([]);
        return;
      }

      if (cmd === 'time' && (args[0] || '').toLowerCase() === 'set') {
        const val = (args[1] || '').toLowerCase();
        const w = weatherRef.current;
        if (!w) return;
        const map: Record<string, number> = {
          sunrise: 0.0,
          dawn: 0.0,
          day: 0.08,
          morning: 0.08,
          noon: 0.25,
          sunset: 0.5,
          dusk: 0.5,
          night: 0.65,
          midnight: 0.75
        };
        if (val in map) {
          w.timeOfDay = map[val];
          const disp = w.getTimeDisplay();
          setTimeInfo(disp);
          soundManager.playAetherChime();
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('⏰ 時間已調整為 {time}', { time: disp.text })
          });
        } else {
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('用法：/time set day|noon|sunset|night|midnight')
          });
        }
        return;
      }

      if (cmd === 'weather') {
        const nextW = (args[0] || '').toLowerCase();
        if (nextW === 'clear' || nextW === 'rain' || nextW === 'thunder') {
          weatherRef.current?.setWeather(nextW);
          setCurrentWeather(nextW);
          soundManager.playButtonClick();
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('🌦️ 天氣已變更為 {weather}', { weather: nextW })
          });
        } else {
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('用法：/weather clear|rain|thunder')
          });
        }
        return;
      }

      if (cmd === 'gamemode' || cmd === 'gm') {
        const modeArg = (args[0] || '').toLowerCase();
        if (modeArg === 'creative' || modeArg === 'c' || modeArg === '1') {
          handleToggleGameMode('creative');
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('💎 遊戲模式已切換為創造模式')
          });
        } else if (modeArg === 'survival' || modeArg === 's' || modeArg === '0') {
          handleToggleGameMode('survival');
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('⛏️ 遊戲模式已切換為生存模式')
          });
        } else {
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('用法：/gamemode creative|survival')
          });
        }
        return;
      }

      if (cmd === 'heal' || cmd === 'feed') {
        if (!playerRef.current) return;
        playerRef.current.stats.health = playerRef.current.stats.maxHealth;
        playerRef.current.stats.hunger = playerRef.current.stats.maxHunger;
        setPlayerStats({ ...playerRef.current.stats });
        soundManager.playAetherChime();
        pushSpChatEntry({
          senderId: 'system',
          senderName: 'System',
          isSystem: true,
          message: translateText('❤️ 生命值與飽食度已完全恢復！')
        });
        return;
      }

      if (cmd === 'give') {
        const rawId = (args[0] || '').toLowerCase();
        const count = Math.max(1, Math.min(64, Number.parseInt(args[1] || '1', 10) || 1));
        if (!rawId || !ITEM_DEFINITIONS[rawId]) {
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('找不到物品「{id}」，例如：/give diamond 5 或 /give cooked_steak 4', { id: rawId || '?' })
          });
          return;
        }
        if (playerRef.current?.addItemToInventory(rawId, count)) {
          playerRef.current.updateHeldItemMesh();
          setInventoryState([...playerRef.current.inventory]);
          soundManager.playCraftSuccess();
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('🎁 已發放 {item} x{count}', {
              item: translateText(ITEM_DEFINITIONS[rawId].name),
              count
            })
          });
        } else {
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('背包已滿，無法加入物品。')
          });
        }
        return;
      }

      if (cmd === 'tp') {
        const tx = Number.parseFloat(args[0]);
        const ty = Number.parseFloat(args[1]);
        const tz = Number.parseFloat(args[2]);
        if (Number.isFinite(tx) && Number.isFinite(ty) && Number.isFinite(tz) && playerRef.current) {
          playerRef.current.position.set(tx, Math.max(-30, Math.min(220, ty)), tz);
          playerRef.current.velocity.set(0, 0, 0);
          soundManager.playAetherChime();
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('🧭 已傳送至 ({x}, {y}, {z})', {
              x: Math.round(tx),
              y: Math.round(ty),
              z: Math.round(tz)
            })
          });
        } else {
          pushSpChatEntry({
            senderId: 'system',
            senderName: 'System',
            isSystem: true,
            message: translateText('用法：/tp <x> <y> <z>')
          });
        }
        return;
      }

      pushSpChatEntry({
        senderId: 'system',
        senderName: 'System',
        isSystem: true,
        message: translateText('未知指令：{cmd}，輸入 /help 查看說明。', { cmd: `/${cmd}` })
      });
    },
    [authUser, pushSpChatEntry, triggerActionToast]
  );

  const handlePerformEmote = useCallback(
    (emoteId: PlayerEmoteId) => {
      const player = playerRef.current;
      if (!player) return;

      const res = player.triggerEmote(emoteId);
      setActiveEmoteId(player.getActiveEmoteId());
      setIsSittingState(player.isSitting);
      setIsEmotesOpen(false);

      if (!isMobileModeRef.current && rendererRef.current) {
        rendererRef.current.domElement.requestPointerLock();
      }

      if (emoteId === 'dance' || emoteId === 'jump_cheer' || emoteId === 'spin') {
        soundManager.playAetherChime();
      } else if (emoteId === 'clap' || emoteId === 'nod') {
        soundManager.playCraftSuccess();
      } else {
        soundManager.playButtonClick();
      }

      const option = PLAYER_EMOTE_OPTIONS.find((o) => o.id === emoteId);
      const actionMsg =
        emoteId === 'sit'
          ? res.isSitting
            ? translateText('🪑 已原地坐下休息（移動或跳躍即可站起）')
            : translateText('🧍 已站起身')
          : `${option?.icon || '🕺'} ${translateText(option?.label || '角色動作')}`;

      triggerActionToast(actionMsg);

      if (isMultiplayerActiveRef.current && multiplayerRef.current?.isConnected) {
        if (emoteId === 'wave') {
          multiplayerRef.current.sendPlayerInteract('wave');
        }
        multiplayerRef.current.sendChatMessage(actionMsg);
      } else {
        pushSpChatEntry({
          senderId: 'system',
          senderName: 'System',
          isSystem: true,
          message: actionMsg
        });
      }
    },
    [pushSpChatEntry, triggerActionToast]
  );

  // Respawn & Title screen navigation
  const handleRespawn = () => {
    if (!playerRef.current) return;
    isDeadRef.current = false;
    setIsDead(false);
    setDeathReason('');
    playerRef.current.respawn();
    playerRef.current.spawnProtectionTimer = 5.0; // 5s invulnerability
    if (mobManagerRef.current) {
      mobManagerRef.current.clearAllMobs();
    }
    setPlayerStats({ ...playerRef.current.stats });
    if (!isMobileMode && rendererRef.current) {
      rendererRef.current.domElement.requestPointerLock();
    }
  };

  const handleReturnToMainMenu = (skipSave?: boolean | unknown) => {
    const wasMp = isMultiplayerActiveRef.current;
    soundManager.stopJukebox();
    // Disconnect WebRTC multiplayer session cleanly
    multiplayerRef.current?.disconnect();
    isMultiplayerActiveRef.current = false;
    setIsMultiplayerActive(false);
    setMpRoomId('');
    setMpRoomCode('');
    mpRoomIdRef.current = '';
    mpRoomCodeRef.current = '';
    setMpPlayers([]);
    setMpChatMessages([]);
    setMpServerName('');
    setMpStats({ isConnected: false, peerCount: 0, webrtcReadyCount: 0, ping: 20 });

    // Auto-save active singleplayer world on exiting to main menu if alive
    if (!wasMp && skipSave !== true && worldRef.current && playerRef.current && weatherRef.current && !isDeadRef.current) {
      handleSaveWorld();
    }
    isDeadRef.current = false;
    setIsDead(false);
    setDeathReason('');

    sleepAnimRef.current = null;
    isSleepingRef.current = false;
    setSleepUiState({
      active: false,
      elapsed: 0,
      duration: 10.0,
      timeText: '06:00'
    });
    if (playerRef.current) {
      playerRef.current.sleepPose = null;
      playerRef.current.isDead = false;
      playerRef.current.ridingBoatId = null;
      playerRef.current.clearSpawnPoint();
      playerRef.current.stats.health = 20;
      playerRef.current.stats.hunger = 20;
      playerRef.current.spawnProtectionTimer = 60.0;
      playerRef.current.respawn();
    }

    if (mobManagerRef.current) {
      mobManagerRef.current.clearAllMobs();
    }
    if (boatManagerRef.current) {
      boatManagerRef.current.clearAll();
    }

    // Reset rotating panorama background to exclusive Main Menu Panorama Showcase
    if (worldRef.current && weatherRef.current) {
      worldRef.current.generateMenuPanorama();
      weatherRef.current.isHeaven = false;
      weatherRef.current.timeOfDay = 0.08;
      weatherRef.current.isTimeFrozen = true;
      weatherRef.current.setWeather('clear');
      setCurrentDimension('default');
    }
    if (playerRef.current) {
      playerRef.current.position.set(0, 16.5, 0);
      playerRef.current.yaw = 0.4;
      playerRef.current.pitch = -0.16;
    }

    setIsPauseOpen(false);
    setIsSettingsOpen(false);
    setIsSkinSelectOpen(false);
    setIsTradeOpen(false);
    setIsHelpOpen(false);
    setIsDriveOpen(false);
    setIsInventoryOpen(false);
    setIsCraftingOpen(false);
    setIsWorldSelectOpen(false);
    setIsServerBrowserOpen(false);
    setIsFriendsOpen(false);
    setChestTarget(null);
    setIsTerrainLoading(false);
    clearBlockTransitionTimers();
    setBlockTransitionPhase('idle');
    setIsSavingExitOpen(false);
    if (saveToSavedTimerRef.current !== null) {
      window.clearTimeout(saveToSavedTimerRef.current);
      saveToSavedTimerRef.current = null;
    }
    if (saveToIdleTimerRef.current !== null) {
      window.clearTimeout(saveToIdleTimerRef.current);
      saveToIdleTimerRef.current = null;
    }
    setSaveIndicatorState('idle');
    setIsMainMenu(true);
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  };

  const handleStartSaveAndExit = () => {
    if (isMultiplayerActiveRef.current) {
      handleReturnToMainMenu(true);
      return;
    }
    if (worldRef.current && playerRef.current && weatherRef.current && !isDeadRef.current) {
      handleSaveWorld();
    }
    setIsPauseOpen(false);
    setIsSettingsOpen(false);
    setIsSkinSelectOpen(false);
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    setIsSavingExitOpen(true);
  };

  const handleDeathReturnToMainMenu = () => {
    soundManager.playButtonClick();
    if (isMultiplayerActiveRef.current) {
      handleReturnToMainMenu(true);
      return;
    }
    isDeadRef.current = false;
    setIsDead(false);
    setDeathReason('');
    if (playerRef.current) {
      playerRef.current.respawn();
      setPlayerStats({ ...playerRef.current.stats });
    }
    handleStartSaveAndExit();
  };

  const handleSelectAndLoadWorld = (worldData: WorldSaveData) => {
    currentWorldRef.current = worldData;
    setCurrentWorld(worldData);
    setIsWorldSelectOpen(false);
    setWorldSelectDirectEditId(null);
    setWorldSelectDirectEditSection(null);
    setIsPauseOpen(false);
    isDeadRef.current = false;
    setIsDead(false);

    if (Array.isArray(worldData.enabledMods)) {
      setEnabledMods(worldData.enabledMods);
    }

    const executeWorldLoad = () => {
      const targetPackId = worldData.texturePackId || activeTexturePackId || 'classic';
      if (targetPackId !== activeTexturePackId) {
        textureManager.setTexturePack(targetPackId);
        clearItemIconCache();
        setActiveTexturePackId(targetPackId);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('minecraft_texture_pack_v1', targetPackId);
          } catch {}
        }
      }

      if (!worldRef.current || !playerRef.current || !weatherRef.current) return;
      const world = worldRef.current;
      const player = playerRef.current;
      const weather = weatherRef.current;
      const mobManager = mobManagerRef.current;

      void soundManager.unlockAudio();
      soundManager.startBgm();

      const customSpawn = getCustomWorldSpawn(worldData.customWorldId);
      const isHeaven = worldData.worldType === 'heaven';
      setCurrentDimension(isHeaven ? 'heaven' : 'default');

      // Synchronously generate/load world so scene state matches custom or procedural terrain!
      world.loadWorld(worldData);
      world.refreshMaterialsFromTextureManager();

      // Weather & lighting & difficulty
      weather.isHeaven = isHeaven;
      weather.isTimeFrozen = false;
      weather.timeOfDay =
        typeof worldData.timeOfDay === 'number'
          ? worldData.timeOfDay
          : customSpawn?.timeOfDay ?? 0.25;
      weather.setWeather(worldData.weather || 'clear');
      setCurrentWeather(worldData.weather || 'clear');
      if (worldData.difficulty) {
        const mappedDiff = worldData.difficulty === 'hard' ? 'normal' : worldData.difficulty;
        setGameSettings((prev) => ({ ...prev, difficulty: mappedDiff }));
      }

      // Clear hostile mobs & boats immediately to guarantee clean world load!
      if (boatManagerRef.current) {
        boatManagerRef.current.clearAll();
      }
      if (mobManager) {
        mobManager.clearAllMobs();
        if (!isHeaven) {
          if (!worldData.customWorldId) {
            mobManager.spawnVillageVillagers(world.villageLocations);
          }
        } else {
          setIsSeraphimDefeated(false);
          const bossZ = worldData.customWorldId === 'world_aether_temple' ? -25 : 10;
          mobManager.createMob('seraphim', 0, 22, bossZ);
          mobManager.onSeraphimDefeated = () => {
            setIsSeraphimDefeated(true);
            unlockAchievement('slay_seraphim');
            soundManager.playPortalUnlock();
            triggerPortalLockedNotice(
              translateText('✨ 熾天使已被擊敗！通往主世界的封印已解除，傳送門現已開啟！')
            );
          };
        }
      }

      // Player stats, inventory, and 6s spawn invulnerability
      player.setGameMode(worldData.gameMode || 'survival');
      player.isDead = false;
      player.ridingBoatId = null;
      player.clearSpawnPoint();
      player.stats.health =
        typeof worldData.player?.health === 'number' && worldData.player.health > 0
          ? worldData.player.health
          : 20;
      player.stats.hunger =
        typeof worldData.player?.hunger === 'number' && worldData.player.hunger > 0
          ? worldData.player.hunger
          : 20;
      player.spawnProtectionTimer = 6.0;

      const hasItems = worldData.player?.inventory && worldData.player.inventory.some((i) => i !== null);
      if (hasItems) {
        player.inventory = [...worldData.player.inventory];
      } else {
        player.initInventoryForMode(worldData.gameMode || 'survival');
      }
      const savedArmor = Array.isArray(worldData.player?.armor) ? worldData.player.armor : [null, null, null, null];
      player.setArmor(savedArmor);

      // Automatically deliver any pending festival/purchased blocks from Marketplace into backpack (disabled in Education Edition)
      if (!gameSettings.educationMode) {
        const pendingBlocks = getPendingFestivalBlocks();
        if (pendingBlocks.length > 0) {
          let deliveredAny = false;
          for (const grant of pendingBlocks) {
            if (player.addItemToInventory(grant.id, grant.count)) {
              deliveredAny = true;
            }
          }
          if (deliveredAny) {
            clearPendingFestivalBlocks();
          }
        }
      }

      player.updateHeldItemMesh();
      setInventoryState([...player.inventory]);
      setArmorState([...player.armor]);
      setPlayerStats({ ...player.stats });
      setIsFlying(player.isFlying);

      // Spawn coordinate & scenic angle for rotating view (always clamped out of solid blocks!)
      const targetX = worldData.player?.x ?? 0.5;
      const targetZ = worldData.player?.z ?? 0.5;
      const spawnY = world.getSafeSurfaceY(targetX, targetZ, worldData.player?.y);
      player.position.set(targetX, spawnY, targetZ);
      player.yaw = worldData.player?.yaw ?? 0;
      player.pitch = -0.12;
      player.velocity.set(0, 0, 0);

      // Switch out of main menu to begin loading film for the chosen world
      setIsMainMenu(false);
      setTerrainLoadingStage('loading_world');
      isTerrainLoadingRef.current = true;
      setIsTerrainLoading(true);
      unlockAchievement('enter_world');
      if (isHeaven) {
        unlockAchievement('visit_heaven');
      }
    };

    // Smooth blocky curtain fade-in from Main Menu -> Loading Screen -> blocky dissolve
    clearBlockTransitionTimers();
    setBlockTransitionWorldName(worldData.name || '');
    setBlockTransitionPhase('entering_loading');

    const enterTimer = window.setTimeout(() => {
      executeWorldLoad();
      setBlockTransitionPhase('revealing_loading');
      const revealTimer = window.setTimeout(() => {
        setBlockTransitionPhase('idle');
      }, 640);
      blockTransitionTimersRef.current.push(revealTimer);
    }, 430);
    blockTransitionTimersRef.current.push(enterTimer);
  };

  const handleInteractMultiplayerPlayer = useCallback(
    (targetId: string | undefined, action: PlayerInteractionAction) => {
      const mp = multiplayerRef.current;
      const player = playerRef.current;
      if (!mp || !mp.isConnected || !player) return;

      if (action === 'wave') {
        mp.sendPlayerInteract('wave', targetId);
        soundManager.playButtonClick();
        triggerActionToast(translateText('👋 已發送揮手打招呼！'));
        return;
      }

      if (action === 'attack') {
        const activeItem = player.getActiveItem();
        const dmg = activeItem?.damage || 2;
        mp.sendPlayerInteract('attack', targetId, { damage: dmg });
        player.triggerSwing();
        soundManager.playDigHit('wood');
        triggerActionToast(translateText('⚔️ 發動切磋攻擊！（{dmg} 點傷害）', { dmg }));
        return;
      }

      if (action === 'gift') {
        const held = player.getActiveItem();
        if (!held || held.count <= 0) {
          triggerActionToast(translateText('🎒 請先手持一個物品或方塊再贈禮！'));
          return;
        }
        mp.sendPlayerInteract('gift', targetId, {
          itemId: held.id,
          itemName: held.name,
          count: 1
        });
        if (player.stats.gameMode === 'survival') {
          player.deductActiveItem(1);
          setInventoryState([...player.inventory]);
        }
        soundManager.playCraftSuccess();
        triggerActionToast(
          translateText('🎁 已贈送 1 個「{item}」！', { item: translateText(held.name) })
        );
      }
    },
    [triggerActionToast]
  );

  const createMultiplayerCallbacks = useCallback(
    () => {
      const mp = multiplayerRef.current;
      const player = playerRef.current;
      return {
        onServerState: (st: { serverName: string }) => {
          setMpServerName(st.serverName);
          if (mp) setMpChatMessages([...mp.chatMessages]);
        },
        onPlayersUpdated: (players: RemotePlayer[]) => {
          setMpPlayers(players);
        },
        onChatMessage: () => {
          if (mp) setMpChatMessages([...mp.chatMessages]);
        },
        onConnectionStatsChanged: (stats: {
          isConnected: boolean;
          peerCount: number;
          webrtcReadyCount: number;
          ping: number;
        }) => {
          setMpStats({
            isConnected: stats.isConnected,
            peerCount: stats.peerCount,
            webrtcReadyCount: stats.webrtcReadyCount,
            ping: stats.ping
          });
        },
        onInteractionReceived: (evt: {
          action: PlayerInteractionAction;
          fromId: string;
          fromName: string;
          itemId?: string;
          itemName?: string;
          count?: number;
          damage?: number;
        }) => {
          if (!player) return;
          if (evt.action === 'wave') {
            soundManager.playAetherChime();
            triggerActionToast(translateText('👋 {from} 向你揮手打招呼！', { from: evt.fromName }));
          } else if (evt.action === 'gift' && evt.itemId) {
            const count = evt.count || 1;
            player.addItemToInventory(evt.itemId, count);
            player.updateHeldItemMesh();
            setInventoryState([...player.inventory]);
            soundManager.playCraftSuccess();
            triggerActionToast(
              translateText('🎁 收到 {from} 贈送的 {item} x{count}！', {
                from: evt.fromName,
                item: evt.itemName ? translateText(evt.itemName) : evt.itemId,
                count
              })
            );
          } else if (evt.action === 'attack') {
            const dmg = evt.damage || 2;
            if (player.stats.gameMode === 'survival' && player.spawnProtectionTimer <= 0) {
              player.takeDamage(
                dmg,
                translateText('在切磋中被 {from} 擊敗', { from: evt.fromName })
              );
            } else {
              soundManager.playDigHit('wood');
            }
            const attacker = mp?.remotePlayers.get(evt.fromId);
            if (attacker) {
              const pushDir = player.position.clone().sub(attacker.mesh.position);
              pushDir.y = 0;
              if (pushDir.lengthSq() > 0.001) {
                pushDir.normalize();
                player.velocity.x += pushDir.x * 5.5;
                player.velocity.z += pushDir.z * 5.5;
                player.velocity.y = Math.max(player.velocity.y, 2.8);
              }
            }
            triggerActionToast(
              translateText('⚔️ {from} 與你切磋造成 {dmg} 點衝擊！', {
                from: evt.fromName,
                dmg
              })
            );
          }
        },
        onDisconnected: (reason?: string) => {
          if (isMultiplayerActiveRef.current) {
            triggerActionToast(reason ? translateText(reason) : translateText('多人連線已中斷'));
          }
        }
      };
    },
    [triggerActionToast]
  );

  const handleJoinMultiplayerServer = useCallback(
    async (server: GameServerInfo) => {
      if (!authUser || !isVerifiedGoogleUser(authUser)) {
        triggerActionToast(translateText('🔒 訪客模式已鎖定多人連線！請登入 Google 或教育部帳號解鎖。'));
        setIsServerBrowserOpen(false);
        setShowLoginScreen(true);
        return;
      }
      if (!worldRef.current || !playerRef.current || !weatherRef.current || !multiplayerRef.current) {
        return;
      }

      const world = worldRef.current;
      const player = playerRef.current;
      const weather = weatherRef.current;
      const mp = multiplayerRef.current;

      mp.disconnect();
      setIsServerBrowserOpen(false);
      setIsWorldSelectOpen(false);
      setIsFriendsOpen(false);
      setIsPauseOpen(false);
      isDeadRef.current = false;
      setIsDead(false);

      const executeMultiplayerJoin = async () => {
        void soundManager.unlockAudio();
        soundManager.startBgm();

        const isHeaven = server.worldType === 'heaven';
        setCurrentDimension(isHeaven ? 'heaven' : 'default');

        const syntheticWorld: WorldSaveData = {
          id: `mp_${server.id}`,
          version: 1,
          name: server.name,
          gameMode: server.gameMode,
          difficulty: 'normal',
          worldType: server.worldType,
          seed: server.seed,
          createdAt: new Date().toISOString(),
          savedAt: new Date().toISOString(),
          timeOfDay: 0.25,
          weather: 'clear',
          player: {
            x: 0.5,
            y: 16,
            z: 0.5,
            yaw: 0,
            pitch: -0.1,
            health: 20,
            hunger: 20,
            inventory: []
          },
          modifiedBlocks: {}
        };

        setCurrentWorld(syntheticWorld);
        world.loadWorld(syntheticWorld);

        weather.isHeaven = isHeaven;
        weather.isTimeFrozen = false;
        weather.timeOfDay = 0.25;
        weather.setWeather('clear');
        setCurrentWeather('clear');

        if (boatManagerRef.current) {
          boatManagerRef.current.clearAll();
        }
        if (mobManagerRef.current) {
          mobManagerRef.current.clearAllMobs();
        }

        player.setGameMode(server.gameMode);
        player.isDead = false;
        player.ridingBoatId = null;
        player.clearSpawnPoint();
        player.stats.health = 20;
        player.stats.hunger = 20;
        player.spawnProtectionTimer = 5.0;
        player.initInventoryForMode(server.gameMode);
        player.updateHeldItemMesh();
        setInventoryState([...player.inventory]);
        setArmorState([...player.armor]);
        setPlayerStats({ ...player.stats });
        setIsFlying(player.isFlying);

        const spawnY = world.getSafeSurfaceY(0.5, 0.5, undefined);
        player.position.set(0.5, spawnY, 0.5);
        player.yaw = 0;
        player.pitch = -0.1;
        player.velocity.set(0, 0, 0);

        const playerName =
          resolveEffectivePlayerName(authUser) || getMultiplayerDisplayName();
        const firebaseUid = authUser && isVerifiedGoogleUser(authUser) ? authUser.uid : undefined;

        setIsMainMenu(false);
        setIsMultiplayerActive(true);
        isMultiplayerActiveRef.current = true;
        setMpRoomId(server.id);
        setMpRoomCode(server.roomCode || '');
        mpRoomIdRef.current = server.id;
        mpRoomCodeRef.current = server.roomCode || '';
        setMpServerName(server.name);
        setMpPlayers([]);
        setMpChatMessages([]);
        setTerrainLoadingStage('loading_world');
        isTerrainLoadingRef.current = true;
        setIsTerrainLoading(true);

        const connected = await mp.connect(
          server.id,
          {
            firebaseUid,
            name: playerName,
            skinId: gameSettings.skinId || 'steve',
            x: player.position.x,
            y: player.position.y,
            z: player.position.z,
            yaw: player.yaw,
            pitch: player.pitch,
            health: player.stats.health,
            gameMode: server.gameMode,
            worldType: server.worldType,
            seed: server.seed
          },
          createMultiplayerCallbacks()
        );

        if (!connected) {
          triggerActionToast(translateText('❌ 無法建立多人 WebRTC 伺服器連線，請稍後再試'));
        }
      };

      clearBlockTransitionTimers();
      setBlockTransitionWorldName(server.name || '');
      setBlockTransitionPhase('entering_loading');

      const enterTimer = window.setTimeout(() => {
        void executeMultiplayerJoin();
        setBlockTransitionPhase('revealing_loading');
        const revealTimer = window.setTimeout(() => {
          setBlockTransitionPhase('idle');
        }, 640);
        blockTransitionTimersRef.current.push(revealTimer);
      }, 430);
      blockTransitionTimersRef.current.push(enterTimer);
    },
    [authUser, gameSettings.skinId, triggerActionToast, createMultiplayerCallbacks, clearBlockTransitionTimers]
  );

  // Seamlessly promote active singleplayer world into a live hosted WebRTC room when inviting a friend
  const ensureHostedRoomForCurrentWorld = useCallback(async () => {
    const world = worldRef.current;
    const player = playerRef.current;
    const mp = multiplayerRef.current;
    if (!world || !player || !mp) {
      throw new Error(translateText('世界尚未載入完成，無法開啟好友連線房間。'));
    }

    const activeWorldType: WorldSaveData['worldType'] =
      currentWorld?.worldType || (currentDimensionRef.current === 'heaven' ? 'heaven' : 'default');
    const activeGameMode: 'survival' | 'creative' =
      player.stats.gameMode || currentWorld?.gameMode || 'survival';
    const activeSeed =
      typeof currentWorld?.seed === 'number' ? currentWorld.seed : world.currentSeed || 88888;
    const activeWorldName =
      currentWorld?.name || translateText(currentDimensionRef.current === 'heaven' ? '天堂以太世界' : '我的世界');

    if (isMultiplayerActiveRef.current && mp.isConnected && mpRoomIdRef.current) {
      return {
        roomId: mpRoomIdRef.current,
        roomCode: mpRoomCodeRef.current,
        worldName: mpServerName || activeWorldName,
        worldType: activeWorldType,
        gameMode: activeGameMode,
        seed: activeSeed
      };
    }

    const hostName =
      resolveEffectivePlayerName(authUser) || getMultiplayerDisplayName();
    const res = await fetch('/api/servers/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: translateText('{world} ({host} 的世界)', {
          world: translateText(activeWorldName),
          host: hostName
        }),
        creatorName: hostName,
        worldType: activeWorldType,
        gameMode: activeGameMode,
        seed: activeSeed,
        isPrivate: true
      })
    });
    const data = await res.json();
    if (!res.ok || !data?.server?.id) {
      throw new Error(data?.error || translateText('無法建立好友世界連線房間。'));
    }

    const createdServer: GameServerInfo = data.server;
    const firebaseUid = authUser && isVerifiedGoogleUser(authUser) ? authUser.uid : undefined;

    const connected = await mp.connect(
      createdServer.id,
      {
        firebaseUid,
        name: hostName,
        skinId: gameSettings.skinId || 'steve',
        x: player.position.x,
        y: player.position.y,
        z: player.position.z,
        yaw: player.yaw,
        pitch: player.pitch,
        health: player.stats.health,
        gameMode: activeGameMode,
        worldType: activeWorldType,
        seed: activeSeed
      },
      createMultiplayerCallbacks()
    );

    if (!connected) {
      throw new Error(translateText('建立 WebRTC 多人連線通道失敗，請稍後再試。'));
    }

    if (world.playerModifications.size > 0) {
      mp.sendHostWorldBlocks(world.playerModifications);
    }

    isMultiplayerActiveRef.current = true;
    setIsMultiplayerActive(true);
    setMpRoomId(createdServer.id);
    setMpRoomCode(createdServer.roomCode || '');
    mpRoomIdRef.current = createdServer.id;
    mpRoomCodeRef.current = createdServer.roomCode || '';
    setMpServerName(createdServer.name);

    if (authUser && isVerifiedGoogleUser(authUser)) {
      void syncMyPlayerProfile(authUser, {
        skinId: gameSettings.skinId || 'steve',
        isOnline: true,
        activeRoomId: createdServer.id,
        activeRoomCode: createdServer.roomCode || '',
        activeWorldName: createdServer.name,
        activeWorldType:
          activeWorldType === 'sun' || activeWorldType === 'moon' || activeWorldType === 'cosmos'
            ? 'heaven'
            : activeWorldType,
        activeGameMode,
        activeSeed
      });
    }

    return {
      roomId: createdServer.id,
      roomCode: createdServer.roomCode || '',
      worldName: createdServer.name,
      worldType: activeWorldType,
      gameMode: activeGameMode,
      seed: activeSeed
    };
  }, [authUser, currentWorld, gameSettings.skinId, mpServerName, createMultiplayerCallbacks]);

  const handleInviteFriendToWorld = useCallback(
    async (friendUid: string, friendName: string, friendshipId: string) => {
      if (!authUser || !isVerifiedGoogleUser(authUser)) {
        throw new Error(translateText('請先登入 Google / 教育版帳號才能邀請好友。'));
      }
      const roomInfo = await ensureHostedRoomForCurrentWorld();
      await sendWorldInvite(authUser, {
        friendshipId,
        toUid: friendUid,
        toName: friendName,
        fromSkinId: gameSettings.skinId || 'steve',
        ...roomInfo
      });
      soundManager.playAetherChime();
      triggerActionToast(translateText('📨 已邀請好友「{name}」進入世界！', { name: friendName }));
    },
    [authUser, ensureHostedRoomForCurrentWorld, gameSettings.skinId, triggerActionToast]
  );

  const handleAcceptWorldInvite = useCallback(
    (invite: WorldInviteDoc) => {
      if (!authUser || !isVerifiedGoogleUser(authUser)) return;
      void respondToWorldInvite(authUser, invite.id, 'accepted').catch(() => {});
      setIncomingInvites((prev) => prev.filter((item) => item.id !== invite.id));
      setIsFriendsOpen(false);
      setIsPauseOpen(false);
      void handleJoinMultiplayerServer({
        id: invite.roomId,
        name: invite.worldName,
        ip: `friend.rickie2015.net`,
        motd: translateText('來自好友「{name}」的世界邀請', { name: invite.fromName }),
        worldType: invite.worldType,
        gameMode: invite.gameMode,
        seed: invite.seed,
        maxPlayers: 20,
        onlineCount: 1,
        ping: 18,
        isPrivate: true,
        roomCode: invite.roomCode,
        creatorName: invite.fromName,
        icon: invite.worldType === 'heaven' ? '☁️' : '🌲',
        tags: [translateText('好友邀請'), translateText(invite.gameMode === 'creative' ? '創造' : '生存')]
      });
    },
    [authUser, handleJoinMultiplayerServer]
  );

  const handleJoinFriendRoom = useCallback(
    (profile: PlayerProfileDoc) => {
      if (!profile.activeRoomId) {
        triggerActionToast(
          translateText('這位好友目前在單人模式中，可請對方於「世界暫停選單右上角」發送邀請！')
        );
        return;
      }
      setIsFriendsOpen(false);
      setIsPauseOpen(false);
      void handleJoinMultiplayerServer({
        id: profile.activeRoomId,
        name:
          profile.activeWorldName ||
          translateText('{name} 的世界', { name: profile.displayName }),
        ip: `friend.rickie2015.net`,
        motd: translateText('好友「{name}」的多人冒險世界', { name: profile.displayName }),
        worldType: profile.activeWorldType === 'none' ? 'default' : profile.activeWorldType,
        gameMode: profile.activeGameMode === 'none' ? 'survival' : profile.activeGameMode,
        seed: profile.activeSeed || 88888,
        maxPlayers: 20,
        onlineCount: 1,
        ping: 18,
        isPrivate: true,
        roomCode: profile.activeRoomCode || '',
        creatorName: profile.displayName,
        icon: profile.activeWorldType === 'heaven' ? '☁️' : '🌲',
        tags: [translateText('好友同樂')]
      });
    },
    [handleJoinMultiplayerServer, triggerActionToast]
  );

  const handleQuickAddRoomFriend = useCallback(
    async (target: { uid: string; name: string; skinId: string }) => {
      if (!authUser || !isVerifiedGoogleUser(authUser)) {
        triggerActionToast(translateText('🔐 請先登入 Google / 教育版帳號才能加好友！'));
        setShowLoginScreen(true);
        return;
      }
      try {
        await sendFriendRequest(
          authUser,
          { uid: target.uid, displayName: target.name, skinId: target.skinId },
          gameSettings.skinId || 'steve'
        );
        soundManager.playAetherChime();
        triggerActionToast(translateText('🤝 已向「{name}」送出好友申請！', { name: target.name }));
      } catch (err) {
        triggerActionToast(
          err instanceof Error ? err.message : translateText('發送好友申請失敗')
        );
      }
    },
    [authUser, gameSettings.skinId, triggerActionToast]
  );

  const triggerPortalLockedNotice = useCallback((msg: string) => {
    soundManager.playPortalLocked();
    setPortalLockedNotice(msg);
    if (portalLockedTimerRef.current) window.clearTimeout(portalLockedTimerRef.current);
    portalLockedTimerRef.current = window.setTimeout(() => {
      setPortalLockedNotice(null);
    }, 4000);
  }, []);

  const performDimensionSwitch = useCallback((nextDim: PlayableDimension) => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    soundManager.playPortalAmbient();
    setTerrainLoadingStage(nextDim === 'default' ? 'loading_world' : 'building_terrain');
    setIsTerrainLoading(true);

    setTimeout(() => {
      setCurrentDimension(nextDim);
      currentDimensionRef.current = nextDim;
      const world = worldRef.current;
      const weather = weatherRef.current;
      const player = playerRef.current;
      const mobManager = mobManagerRef.current;

      if (world) {
        world.generateTerrain(world.currentSeed || 88888, nextDim);
      }
      if (weather) {
        weather.isHeaven = nextDim === 'heaven';
      }
      if (boatManagerRef.current) {
        boatManagerRef.current.clearAll();
      }
      if (sceneRef.current && eyeProjectilesRef.current.length > 0) {
        eyeProjectilesRef.current.forEach((ep) => {
          sceneRef.current?.remove(ep.mesh);
        });
        eyeProjectilesRef.current = [];
      }
      if (mobManager && world) {
        mobManager.clearAllMobs();
        if (nextDim === 'heaven') {
          setIsSeraphimDefeated(false);
          unlockAchievement('visit_heaven');
          mobManager.createMob('seraphim', 0, 22, 10);
          mobManager.onSeraphimDefeated = () => {
            setIsSeraphimDefeated(true);
            unlockAchievement('slay_seraphim');
            soundManager.playPortalUnlock();
            triggerPortalLockedNotice(
              translateText('✨ 熾天使已被擊敗！通往主世界的封印已解除，傳送門現已開啟！')
            );
          };
        } else if (nextDim === 'sun') {
          mobManager.createMob('sun_god', 0, 19, 14);
          mobManager.createMob('solar_sprite', -8, 19, 8);
          mobManager.createMob('solar_sprite', 9, 20, -6);
          mobManager.createMob('phoenix', -12, 22, -10);
          mobManager.createMob('phoenix', 11, 21, 9);
          triggerPortalLockedNotice(
            translateText('☀️ 已降臨太陽維度！太陽神與烈焰鳳凰正在前方等候！')
          );
        } else if (nextDim === 'moon') {
          mobManager.createMob('moon_god', 0, 16, 14);
          mobManager.createMob('moon_rabbit', -5, 14, 6);
          mobManager.createMob('moon_rabbit', 6, 14, -5);
          mobManager.createMob('lunar_wisp', -10, 17, -9);
          mobManager.createMob('lunar_wisp', 10, 16, 7);
          triggerPortalLockedNotice(
            translateText('🌙 已降臨月球維度！享受低重力跳躍，挑戰月球神與月宮玉兔！')
          );
        } else if (nextDim === 'cosmos') {
          // ALL World Bosses + Supreme Cosmic God Ruler of All Gods!
          mobManager.createMob('cosmic_god', 0, 23, 20);
          mobManager.createMob('seraphim', -14, 22, 12);
          mobManager.createMob('sun_god', 14, 22, 12);
          mobManager.createMob('moon_god', 0, 22, -16);
          mobManager.createMob('star_jelly', -18, 22, -12);
          mobManager.createMob('star_jelly', 18, 22, -8);
          mobManager.createMob('astral_sentinel', -9, 21, -18);
          mobManager.createMob('astral_sentinel', 11, 21, -18);
          triggerPortalLockedNotice(
            translateText('🌌 已降臨宇宙星域！抬頭可見完整太陽系行星與地球，萬神與宇宙之主齊聚於此！')
          );
        } else if (nextDim === 'default') {
          mobManager.spawnVillageVillagers(world.villageLocations);
        }
      }
      if (player) {
        player.ridingBoatId = null;
        const fallbackY = nextDim === 'cosmos' ? 20 : nextDim === 'sun' ? 18 : nextDim === 'moon' ? 15 : nextDim === 'heaven' ? 18 : 14;
        const spawnY = world ? world.getSafeSurfaceY(0.5, 0.5, undefined) : fallbackY;
        player.position.set(0.5, spawnY, 0.5);
        player.velocity.set(0, 0, 0);
      }
    }, 150);
  }, [triggerPortalLockedNotice, unlockAchievement]);

  const handleExecuteTrade = (
    tradeId: string,
    costItem: string,
    costCount: number,
    giveItem: string,
    giveCount: number
  ): boolean => {
    const player = playerRef.current;
    if (!player) return false;

    // Check count of costItem in player inventory
    let totalHave = 0;
    for (const slot of player.inventory) {
      if (slot && slot.id === costItem) {
        totalHave += slot.count;
      }
    }
    if (totalHave < costCount) return false;

    // Deduct costItem
    let toDeduct = costCount;
    for (let i = 0; i < player.inventory.length; i++) {
      const slot = player.inventory[i];
      if (slot && slot.id === costItem) {
        if (slot.count > toDeduct) {
          slot.count -= toDeduct;
          toDeduct = 0;
          break;
        } else {
          toDeduct -= slot.count;
          player.inventory[i] = null;
        }
      }
    }

    // Add giveItem
    player.addItemToInventory(giveItem, giveCount);
    player.updateHeldItemMesh();
    setInventoryState([...player.inventory]);
    soundManager.playVillagerTrade();
    recordAchievementStat('tradesCompleted', 1);
    return true;
  };

  const handleStartGame = (mode: 'survival' | 'creative' = 'survival') => {
    const list = worldStorage.listWorlds();
    let target = list.find((w) => w.gameMode === mode) || list[0];
    if (!target) {
      target = worldStorage.createWorld({
        name: translateText(mode === 'creative' ? '我的創造大作' : '我的生存冒險'),
        gameMode: mode,
        worldType: 'default'
      });
    }
    handleSelectAndLoadWorld(target);
  };

  const triggerSaveSmileyIndicator = useCallback(() => {
    if (saveToSavedTimerRef.current !== null) window.clearTimeout(saveToSavedTimerRef.current);
    if (saveToIdleTimerRef.current !== null) window.clearTimeout(saveToIdleTimerRef.current);
    setSaveIndicatorState('saving');
    saveToSavedTimerRef.current = window.setTimeout(() => {
      setSaveIndicatorState('saved');
      saveToSavedTimerRef.current = null;
      saveToIdleTimerRef.current = window.setTimeout(() => {
        setSaveIndicatorState('idle');
        saveToIdleTimerRef.current = null;
      }, 1500);
    }, 750);
  }, []);

  useEffect(() => {
    return () => {
      if (saveToSavedTimerRef.current !== null) window.clearTimeout(saveToSavedTimerRef.current);
      if (saveToIdleTimerRef.current !== null) window.clearTimeout(saveToIdleTimerRef.current);
      clearBlockTransitionTimers();
    };
  }, [clearBlockTransitionTimers]);

  // Continuous World Save & Load logic
  const saveCurrentWorldProgress = useCallback(
    (options?: { syncCloud?: boolean; updateReactState?: boolean; force?: boolean }): WorldSaveData | null => {
      if (
        !options?.force &&
        (isMainMenuRef.current ||
          isMultiplayerActiveRef.current ||
          isDeadRef.current ||
          isTerrainLoadingRef.current)
      ) {
        return null;
      }
      const world = worldRef.current;
      const player = playerRef.current;
      const weather = weatherRef.current;
      if (!world || !player || !weather) return null;

      const cw = currentWorldRef.current;
      const modifiedBlocks: Record<string, import('../types').BlockType> = {};
      world.playerModifications.forEach((val, key) => {
        modifiedBlocks[key] = val;
      });

      const activeId = cw?.id || world.currentWorldId || `world_${Date.now()}`;
      const activeName =
        cw?.name ||
        translateText(player.stats.gameMode === 'creative' ? '我的創造世界' : '我的生存世界');
      const activeSeed = cw?.seed ?? world.currentSeed ?? 88888;
      const activeType = cw?.worldType ?? world.currentWorldType ?? 'default';

      const saved: WorldSaveData = {
        id: activeId,
        version: 1,
        name: activeName,
        gameMode: player.stats.gameMode,
        difficulty: cw?.difficulty || gameSettingsRef.current?.difficulty || 'normal',
        worldType: activeType,
        customWorldId: cw?.customWorldId || world.currentCustomWorldId || undefined,
        enabledMods: getEnabledMods(),
        texturePackId: activeTexturePackIdRef.current || cw?.texturePackId || 'classic',
        seed: activeSeed,
        createdAt: cw?.createdAt || new Date().toLocaleString(getDateLocaleCode()),
        savedAt: new Date().toLocaleString(getDateLocaleCode()),
        timeOfDay: weather.timeOfDay,
        weather: weather.weather.current,
        player: {
          x: player.position.x,
          y: player.position.y,
          z: player.position.z,
          yaw: player.yaw,
          pitch: player.pitch,
          health: player.stats.health,
          hunger: player.stats.hunger,
          inventory: player.inventory,
          armor: player.armor,
          gameMode: player.stats.gameMode
        },
        modifiedBlocks
      };

      const sig = `${activeId}|${saved.name}|${saved.gameMode}|${saved.difficulty}|${saved.texturePackId}|${(saved.enabledMods || []).join(',')}|${world.playerModifications.size}|${Math.round(player.position.x * 2)},${Math.round(player.position.y * 2)},${Math.round(player.position.z * 2)}|${player.stats.health}|${player.stats.hunger}|${weather.weather.current}|${JSON.stringify(player.inventory)}|${JSON.stringify(player.armor)}`;

      world.currentWorldId = activeId;
      world.saveBoardsForWorld();
      world.saveDoorsForWorld();
      worldStorage.saveWorld(saved);
      currentWorldRef.current = saved;
      lastLocalSaveSigRef.current = sig;
      triggerSaveSmileyIndicator();

      if (options?.updateReactState !== false) {
        setCurrentWorld(saved);
      }

      const currentFbUser = auth.currentUser;
      const now = Date.now();
      if (
        options?.syncCloud &&
        currentFbUser &&
        isVerifiedGoogleUser(currentFbUser) &&
        (options?.force || now - lastCloudSyncAtRef.current >= 15000)
      ) {
        lastCloudSyncAtRef.current = now;
        saveWorldToCloud(currentFbUser, saved, getDeviceCategory())
          .then((syncedWorld) => {
            worldStorage.saveWorld(syncedWorld);
            if (currentWorldRef.current?.id === syncedWorld.id) {
              currentWorldRef.current = syncedWorld;
            }
            setCurrentWorld((prev) => (prev && prev.id === syncedWorld.id ? syncedWorld : prev));
          })
          .catch((err) => {
            console.warn('Cloud world auto-sync warning:', err);
          });
      }

      return saved;
    },
    [triggerSaveSmileyIndicator]
  );

  const handleSaveWorld = (): WorldSaveData => {
    return (
      saveCurrentWorldProgress({ syncCloud: true, updateReactState: true, force: true }) ||
      (currentWorldRef.current as WorldSaveData)
    );
  };

  // Continuous auto-save on world changes (blocks, inventory, armor, gameMode)
  useEffect(() => {
    if (isMainMenu || isMultiplayerActive || isDead || isTerrainLoading) return;
    const timer = window.setTimeout(() => {
      saveCurrentWorldProgress({ syncCloud: false, updateReactState: false });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [
    isMainMenu,
    isMultiplayerActive,
    isDead,
    isTerrainLoading,
    modifiedBlocksCount,
    inventoryState,
    armorState,
    playerStats.gameMode,
    saveCurrentWorldProgress
  ]);

  // Immediate save when opening Pause Menu + periodic dirty-checked auto-save + tab close/hide protection
  useEffect(() => {
    if (isMainMenu || isMultiplayerActive || isDead || isTerrainLoading) return;
    if (isPauseOpen) {
      saveCurrentWorldProgress({ syncCloud: true, updateReactState: true });
    }
  }, [isPauseOpen, isMainMenu, isMultiplayerActive, isDead, isTerrainLoading, saveCurrentWorldProgress]);

  useEffect(() => {
    if (isMainMenu || isMultiplayerActive) return;

    const handleQuickPersist = () => {
      saveCurrentWorldProgress({ syncCloud: document.hidden, updateReactState: false });
    };
    const handleVisibilityPersist = () => {
      if (document.hidden) {
        handleQuickPersist();
      }
    };

    const intervalId = window.setInterval(() => {
      if (isDeadRef.current || isTerrainLoadingRef.current) return;
      const world = worldRef.current;
      const player = playerRef.current;
      const weather = weatherRef.current;
      if (!world || !player || !weather) return;
      const cw = currentWorldRef.current;
      const sig = `${cw?.id || world.currentWorldId || ''}|${cw?.name || ''}|${player.stats.gameMode}|${cw?.difficulty || gameSettingsRef.current?.difficulty || 'normal'}|${activeTexturePackIdRef.current || ''}|${getEnabledMods().join(',')}|${world.playerModifications.size}|${Math.round(player.position.x * 2)},${Math.round(player.position.y * 2)},${Math.round(player.position.z * 2)}|${player.stats.health}|${player.stats.hunger}|${weather.weather.current}|${JSON.stringify(player.inventory)}|${JSON.stringify(player.armor)}`;
      if (sig !== lastLocalSaveSigRef.current) {
        saveCurrentWorldProgress({
          syncCloud: Date.now() - lastCloudSyncAtRef.current >= 45000,
          updateReactState: false
        });
      }
    }, 5000);

    window.addEventListener('beforeunload', handleQuickPersist);
    window.addEventListener('pagehide', handleQuickPersist);
    document.addEventListener('visibilitychange', handleVisibilityPersist);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('beforeunload', handleQuickPersist);
      window.removeEventListener('pagehide', handleQuickPersist);
      document.removeEventListener('visibilitychange', handleVisibilityPersist);
    };
  }, [isMainMenu, isMultiplayerActive, saveCurrentWorldProgress]);

  const handleLoadWorld = (data: WorldSaveData) => {
    handleSelectAndLoadWorld(data);
  };

  const handleTerrainLoadingComplete = useCallback(() => {
    clearBlockTransitionTimers();
    setBlockTransitionWorldName(currentWorldRef.current?.name || '');
    setBlockTransitionPhase('entering_world');

    const enterWorldTimer = window.setTimeout(() => {
      isTerrainLoadingRef.current = false;
      setIsTerrainLoading(false);
      saveCurrentWorldProgress({ syncCloud: false, updateReactState: true, force: true });
      if (!isMobileMode && rendererRef.current && !isPauseOpenRef.current && !isDeadRef.current) {
        rendererRef.current.domElement.requestPointerLock();
      }
      setBlockTransitionPhase('revealing_world');

      const revealDoneTimer = window.setTimeout(() => {
        setBlockTransitionPhase('idle');
      }, 640);
      blockTransitionTimersRef.current.push(revealDoneTimer);
    }, 360);
    blockTransitionTimersRef.current.push(enterWorldTimer);
  }, [isMobileMode, saveCurrentWorldProgress, clearBlockTransitionTimers]);

  const handleGrantEducationItems = useCallback(
    (items: { id: string; count: number }[]) => {
      if (isMainMenuRef.current || !playerRef.current) {
        return {
          success: false,
          message: translateText('請先從主選單進入任意一個原版世界後，即可把實驗產物傳送至原版背包！')
        };
      }
      const player = playerRef.current;
      let addedCount = 0;
      for (const entry of items) {
        const ok = player.addItemToInventory(entry.id, entry.count);
        if (ok) addedCount++;
      }
      if (addedCount === 0) {
        return {
          success: false,
          message: translateText('原版背包已滿，請先清理部分空格再匯入實驗產物。')
        };
      }
      player.updateHeldItemMesh();
      setInventoryState([...player.inventory]);
      return {
        success: true,
        message: translateText('已成功傳送至原版世界背包！')
      };
    },
    []
  );

  const handleExecuteEducationBuild = useCallback(
    (blocks: RelativeBlockPlacement[]) => {
      if (isMainMenuRef.current || !worldRef.current || !playerRef.current) {
        return {
          success: false,
          placedCount: 0,
          message: translateText('請先進入一個原版世界後，才能將程式與幾何結構建造到 3D 世界中！')
        };
      }
      const world = worldRef.current;
      const player = playerRef.current;

      // Determine cardinal forward & right vectors from player's yaw
      const look = player.getLookDirection();
      let fX = 0;
      let fZ = 1;
      if (Math.abs(look.x) >= Math.abs(look.z)) {
        fX = look.x >= 0 ? 1 : -1;
        fZ = 0;
      } else {
        fX = 0;
        fZ = look.z >= 0 ? 1 : -1;
      }
      // Right vector (clockwise 90 deg from forward in XZ plane)
      const rX = -fZ;
      const rZ = fX;

      const baseX = Math.floor(player.position.x + fX * 4);
      const baseY = Math.max(1, Math.floor(player.position.y));
      const baseZ = Math.floor(player.position.z + fZ * 4);

      let placedCount = 0;
      for (const b of blocks) {
        const wx = baseX + b.dx * rX + b.dz * fX;
        const wy = Math.max(1, Math.min(200, baseY + b.dy));
        const wz = baseZ + b.dx * rZ + b.dz * fZ;
        world.setBlock(wx, wy, wz, b.blockType, false);
        placedCount++;
      }
      soundManager.playBlockPlace();
      setModifiedBlocksCount(world.playerModifications.size);
      return {
        success: true,
        placedCount,
        message: translateText('已在原版世界前方 ({x}, {y}, {z}) 建造 {n} 個方塊！回到原版即可直接探索！', {
          x: baseX,
          y: baseY,
          z: baseZ,
          n: placedCount
        })
      };
    },
    []
  );

  const handleRequestSwitchToEducation = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    setIsSettingsOpen(false);
    setIsPauseOpen(false);
    setIsGoogleAccountOpen(false);
    setIsWorldSelectOpen(false);
    if (canAccessEducationEdition(authUser, guestAgeProfile)) {
      setEditionTransition({ target: 'education', nextStep: 'enter_education' });
    } else {
      setEditionTransition({ target: 'education', nextStep: 'education_login' });
    }
  }, [authUser, guestAgeProfile]);

  const handleRequestSwitchToOriginal = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    setIsSettingsOpen(false);
    setIsEducationOpen(false);
    setIsPauseOpen(false);
    setIsGoogleAccountOpen(false);
    if (canAccessOriginalEdition(authUser, guestAgeProfile)) {
      setEditionTransition({ target: 'original', nextStep: 'enter_original' });
    } else {
      setEditionTransition({ target: 'original', nextStep: 'original_login' });
    }
  }, [authUser, guestAgeProfile]);

  const handleTransitionComplete = useCallback(() => {
    const active = editionTransitionRef.current;
    if (!active) return;
    setEditionTransition(null);
    if (active.nextStep === 'enter_education') {
      setGameSettings((prev) => ({ ...prev, educationMode: true }));
    } else if (active.nextStep === 'education_login') {
      setLoginPortalMode('education_portal');
      setShowLoginScreen(true);
    } else if (active.nextStep === 'enter_original') {
      setGameSettings((prev) => ({ ...prev, educationMode: false }));
      setIsEducationOpen(false);
    } else if (active.nextStep === 'original_login') {
      setLoginPortalMode('original_portal');
      setShowLoginScreen(true);
    }
  }, []);

  const handleSignInMoeAccount = useCallback(async () => {
    setIsSigningInMoe(true);
    setMoeAuthError(null);
    try {
      const { user } = await signInWithMoeEducationFirebase();
      const deviceType = getDeviceCategory();
      loginWithGoogleAccount({
        id: user.uid,
        email: user.email || '',
        name: user.displayName || user.email?.split('@')[0] || translateText('教育版學生'),
        avatar: user.photoURL || undefined
      });
      await ensureUserSecurityProfile(user, deviceType);
      await logSecurityEvent(
        user,
        'sign_in',
        deviceType,
        translateText('透過{inst}登入教育版', { inst: getMoeInstitutionLabel(user.email) })
      );
      setIsSettingsOpen(false);
      setIsGoogleAccountOpen(false);
      setEditionTransition({ target: 'education', nextStep: 'enter_education' });
      soundManager.playCraftSuccess();
    } catch (err: unknown) {
      setMoeAuthError(
        err instanceof Error ? err.message : translateText('教育部教育帳號驗證失敗或已取消。')
      );
    } finally {
      setIsSigningInMoe(false);
    }
  }, []);

  const handleSpawnAndEditBoard = useCallback(
    (colorMode: BoardColorMode, size: BoardSize, text: string) => {
      if (isMainMenuRef.current || !worldRef.current || !playerRef.current) {
        return {
          success: false,
          message: translateText('請先進入一個原版世界後，即可直接把黑板或白板放置到 3D 世界前方！')
        };
      }
      const world = worldRef.current;
      const player = playerRef.current;
      const look = player.getLookDirection();
      const fX = Math.abs(look.x) >= Math.abs(look.z) ? (look.x >= 0 ? 1 : -1) : 0;
      const fZ = Math.abs(look.x) >= Math.abs(look.z) ? 0 : (look.z >= 0 ? 1 : -1);

      const bx = Math.floor(player.position.x + fX * 3);
      const by = Math.max(1, Math.floor(player.position.y));
      const bz = Math.floor(player.position.z + fZ * 3);
      const facing: 0 | 1 | 2 | 3 =
        Math.abs(look.x) >= Math.abs(look.z)
          ? look.x > 0
            ? 3
            : 1
          : look.z > 0
          ? 2
          : 0;

      const blockType = colorMode === 'white' ? 'whiteboard_white' : 'chalkboard_black';
      world.setBlock(bx, by, bz, blockType, true);
      world.setBoardMetadata(bx, by, bz, {
        text: text.trim() || translateText(colorMode === 'white' ? '教育版白板' : '教育版黑板'),
        colorMode,
        size,
        facing
      });
      setModifiedBlocksCount(world.playerModifications.size);
      return {
        success: true,
        message: translateText('已在原版世界 ({x}, {y}, {z}) 放置{board}！右鍵點擊板面即可隨時改寫。', {
          x: bx,
          y: by,
          z: bz,
          board: translateText(colorMode === 'white' ? '白板' : '黑板')
        })
      };
    },
    []
  );

  const handleApplyTexturePack = useCallback((packId: string) => {
    textureManager.setTexturePack(packId);
    worldRef.current?.refreshMaterialsFromTextureManager();
    playerRef.current?.updateHeldItemMesh();
    clearItemIconCache();
    setActiveTexturePackId(packId);
    setCurrentWorld((prev) => (prev ? { ...prev, texturePackId: packId } : prev));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('minecraft_texture_pack_v1', packId);
      } catch {}
    }
    if (playerRef.current) {
      setInventoryState([...playerRef.current.inventory]);
    }
  }, []);

  return (
    <LanguageProvider language={gameSettings.language || 'zh-TW'}>
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onContextMenu={(e) => e.preventDefault()}
      style={{ background: skyBackdrop }}
      className="relative h-[100dvh] w-screen overflow-hidden select-none touch-none"
    >
      {/* Dedicated WebGL Canvas Host isolated from React overlays */}
      <div
        ref={canvasHostRef}
        className="pointer-events-auto absolute inset-0 z-0 overflow-hidden"
      />

      {/* HUD Layer (visible in-game when not in main menu, sleep, or credits) */}
      {!isMainMenu && !sleepUiState.active && !isCreditsOpen && (
        <HUD
          currentBiome={currentBiome}
          worldName={
            currentWorld?.name ||
            translateText(currentDimension === 'heaven' ? '天堂世界 (Aether)' : '盜版主世界')
          }
          stats={playerStats}
          inventory={inventoryState}
          activeHotbarIndex={activeHotbarIndex}
          onSelectHotbar={handleSelectHotbar}
          timeInfo={timeInfo}
          weatherType={currentWeather}
          isLightning={isLightning}
          playerPos={playerPos}
          isFlying={isFlying}
          hurtTimer={hurtTimer}
          spawnProtectionTimer={spawnProtectionTimer}
          isPointerLocked={isPointerLocked}
          isMobileMode={isMobileMode}
          onToggleMobileMode={() => {
            userToggledTouchRef.current = true;
            setIsMobileMode((prev) => !prev);
          }}
          viewMode={viewMode}
          onTogglePerspective={handleTogglePerspective}
          miningProgress={miningProgress}
          miningBlockName={miningBlockName}
          miningNotice={miningNotice}
          bossInfo={bossInfo}
          portalLockedNotice={portalLockedNotice}
          hasSeraphimHalo={armorState[0]?.id === 'seraphim_halo_helmet'}
          onOpenInventory={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsCraftingOpen(false);
            setIsInventoryOpen(true);
          }}
          onOpenHelp={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsHelpOpen(true);
          }}
          onOpenDrive={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsDriveOpen(true);
          }}
          onCycleWeather={handleCycleWeather}
          onOpenMainMenu={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsMainMenu(true);
          }}
          onToggleGameMode={handleToggleGameMode}
          onEatActiveFood={() => eatActiveFoodItem(true)}
          dimension={currentDimension}
          onOpenDimensions={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsDimensionModalOpen(true);
          }}
          onOpenSettings={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsSettingsOpen(true);
          }}
          onOpenPause={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsPauseOpen(true);
          }}
          onOpenMarket={
            gameSettings.educationMode
              ? undefined
              : () => {
                  if (document.pointerLockElement) document.exitPointerLock();
                  setIsMarketOpen(true);
                }
          }
          onOpenTutorial={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsTutorialOpen(true);
          }}
          educationMode={Boolean(gameSettings.educationMode)}
          onOpenEducation={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsEducationOpen(true);
          }}
          onOpenGoogleAccount={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsGoogleAccountOpen(true);
          }}
          onOpenMailbox={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsMailboxOpen(true);
          }}
          mailboxUnreadCount={mailboxUnreadCount}
          showFps={Boolean(gameSettings.showFps)}
          fps={currentFps}
          isChatOpen={isMultiplayerActive ? false : isSpChatOpen}
          isEmotesOpen={isEmotesOpen}
          activeEmoteLabel={
            activeEmoteId
              ? PLAYER_EMOTE_OPTIONS.find((o) => o.id === activeEmoteId)?.label || null
              : null
          }
          onOpenChat={() => {
            if (isMultiplayerActive) {
              setIsEmotesOpen(false);
              setMpChatToggleSignal((n) => n + 1);
            } else {
              setIsEmotesOpen(false);
              setIsSpChatOpen((prev) => {
                const next = !prev;
                if (next) {
                  playerRef.current?.clearHeldKeys();
                } else if (!isMobileMode && rendererRef.current) {
                  rendererRef.current.domElement.requestPointerLock();
                }
                return next;
              });
            }
          }}
          onOpenEmotes={() => {
            setIsSpChatOpen(false);
            setIsEmotesOpen((prev) => {
              const next = !prev;
              if (next) {
                playerRef.current?.clearHeldKeys();
              } else if (!isMobileMode && rendererRef.current) {
                rendererRef.current.domElement.requestPointerLock();
              }
              return next;
            });
          }}
        />
      )}

      {/* Global Top-Right FPS Counter when on MainMenu or Pause overlay */}
      {Boolean(gameSettings.showFps) && (isMainMenu || isPauseOpen) && (
        <div
          id="global-fps-counter"
          title={translateText('即時幀率 (FPS)')}
          className="pointer-events-none fixed top-[68px] right-4 sm:top-[76px] sm:right-6 z-[65] flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/85 px-2.5 py-1.5 font-mono text-xs font-black tabular-nums shadow-lg"
        >
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              currentFps >= 50 ? 'bg-emerald-400' : currentFps >= 30 ? 'bg-amber-400' : 'bg-rose-500'
            }`}
          />
          <span
            className={
              currentFps >= 50 ? 'text-emerald-300' : currentFps >= 30 ? 'text-amber-300' : 'text-rose-400'
            }
          >
            {currentFps} FPS
          </span>
        </div>
      )}

      {/* Main Menu (Blocky Title Screen with Mailbox, Auth, 3D character on right) */}
      {isMainMenu && (
        <MainMenu
          onOpenWorldSelect={() => setIsWorldSelectOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSkins={() => setIsSkinSelectOpen(true)}
          onOpenMarket={() => {
            if (isGuestMode) {
              triggerActionToast(getTranslations(gameSettings.language).mainMenu.marketLockedToast);
              setShowLoginScreen(true);
              return;
            }
            if (!gameSettings.educationMode) {
              setMarketInitialTab('marketplace');
              setIsMarketOpen(true);
            }
          }}
          onOpenMailbox={() => setIsMailboxOpen(true)}
          educationMode={Boolean(gameSettings.educationMode)}
          onOpenEducation={() => setIsEducationOpen(true)}
          authUser={authUser}
          guestAgeProfile={guestAgeProfile}
          mailboxUnreadCount={mailboxUnreadCount}
          skinId={gameSettings.skinId}
          language={gameSettings.language || 'zh-TW'}
          musicEnabled={Boolean(gameSettings.musicEnabled)}
          musicVolume={gameSettings.musicVolume}
          musicTrack={gameSettings.musicTrack || 'sakura_garden'}
          onUpdateMusicSettings={(patch) =>
            setGameSettings((prev) => ({ ...prev, ...patch }))
          }
          hideCharacterPreview={
            isWorldSelectOpen ||
            isServerBrowserOpen ||
            isFriendsOpen ||
            isSkinSelectOpen ||
            isMarketOpen ||
            isSettingsOpen ||
            isAchievementsOpen ||
            isCreditsOpen ||
            showLoginScreen ||
            showStudioIntro ||
            !preLoginReady ||
            eduDisclaimerPending
          }
        />
      )}

      {/* Pre-login Disclaimer Agreement & Notification Permission Gate + Education Edition Disclaimer */}
      <PreLoginConsentModal
        isOpen={!showStudioIntro && (!preLoginReady || eduDisclaimerPending)}
        mode={!preLoginReady ? 'pre_login' : 'education_disclaimer'}
        initialEdition={gameSettings.educationMode ? 'education' : 'original'}
        language={gameSettings.language || 'zh-TW'}
        onChangeLanguage={(language) => {
          setGameSettings((prev) => {
            const next = { ...prev, language };
            try {
              localStorage.setItem('minecraft_settings', JSON.stringify(next));
            } catch {}
            return next;
          });
        }}
        onComplete={() => {
          if (!preLoginReady) {
            setPreLoginReady(true);
          } else {
            setEduDisclaimerPending(false);
          }
        }}
      />

      {/* Firebase Authentication Login Screen (Google OAuth + MOE Education + Guest fallback) */}
      {showLoginScreen && !showStudioIntro && preLoginReady && !eduDisclaimerPending && (
        <LoginScreen
          authReady={authReady}
          portalMode={loginPortalMode}
          language={gameSettings.language || 'zh-TW'}
          onChangeLanguage={(language) => {
            setGameSettings((prev) => {
              const next = { ...prev, language };
              try {
                localStorage.setItem('minecraft_settings', JSON.stringify(next));
              } catch {}
              return next;
            });
          }}
          onLoginSuccess={(_signedUser, targetEdition) => {
            const wasEduPortal = loginPortalMode === 'education_portal';
            guestDismissedRef.current = true;
            setShowLoginScreen(false);
            setLoginPortalMode('default');
            if (targetEdition === 'education') {
              if (wasEduPortal) {
                setGameSettings((prev) => ({ ...prev, educationMode: true }));
              } else if (!gameSettings.educationMode) {
                setEditionTransition({ target: 'education', nextStep: 'enter_education' });
              }
            } else {
              if (gameSettings.educationMode) {
                setEditionTransition({ target: 'original', nextStep: 'enter_original' });
              } else {
                setGameSettings((prev) => ({ ...prev, educationMode: false }));
              }
            }
          }}
          onEducationLoginSuccess={() => {
            const wasEduPortal = loginPortalMode === 'education_portal';
            guestDismissedRef.current = true;
            setShowLoginScreen(false);
            setLoginPortalMode('default');
            if (wasEduPortal) {
              setGameSettings((prev) => ({ ...prev, educationMode: true }));
            } else {
              setEditionTransition({ target: 'education', nextStep: 'enter_education' });
            }
          }}
          onContinueGuest={(verifiedProfile) => {
            setGuestAgeProfile(verifiedProfile);
            guestDismissedRef.current = true;
            setLoginPortalMode('default');
            setShowLoginScreen(false);
            if (verifiedProfile.assignedEdition === 'education') {
              setGameSettings((prev) => ({ ...prev, educationMode: true }));
              triggerActionToast(
                verifiedProfile.mismatchProtected
                  ? translateText('🎓 偵測年齡與就學階段不符，依未成年保護分配至【教育版】（市集／多人已鎖定）')
                  : translateText(
                      '🎓 已驗證未滿 18 歲（{age} 歲），自動分配至【教育版】！（訪客已鎖定市集與多人）',
                      { age: verifiedProfile.computedAge }
                    )
              );
            } else {
              setGameSettings((prev) => ({ ...prev, educationMode: false }));
              setIsEducationOpen(false);
              triggerActionToast(
                translateText(
                  '✅ 已驗證滿 18 歲（{age} 歲），分配至【原版】！（訪客已鎖定市集與多人）',
                  { age: verifiedProfile.computedAge }
                )
              );
            }
          }}
          onCancelPortal={() => {
            setShowLoginScreen(false);
            setLoginPortalMode('default');
          }}
        />
      )}

      {/* Animated Edition Switching Screen using custom emblem */}
      <EditionTransitionOverlay
        targetEdition={editionTransition?.target || null}
        requiresAccountAuth={
          editionTransition?.nextStep === 'education_login' ||
          editionTransition?.nextStep === 'original_login'
        }
        onComplete={handleTransitionComplete}
      />

      {/* Death Screen - only visible during active game, never on main menu */}
      {!isMainMenu && isDead && !isSavingExitOpen && (
        <DeathScreen
          score={playerStats.score}
          deathReason={deathReason}
          onRespawn={handleRespawn}
          onReturnToMainMenu={handleDeathReturnToMainMenu}
        />
      )}

      {/* Minecraft-style Real-Time Beginner Tutorial Toast */}
      {!isMainMenu && !isDead && !isTerrainLoading && !showLoginScreen && (
        <TutorialToast
          isActive={isLiveTutorialActive}
          isMobileMode={isMobileMode}
          gameMode={playerStats.gameMode}
          playerPos={playerPos}
          inventory={inventoryState}
          modifiedBlocksCount={modifiedBlocksCount}
          hasOpenedCraftingOrInventory={hasOpenedCraftOrInv}
          onSkipTutorial={() => setIsLiveTutorialActive(false)}
          onOpenTutorialBook={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsTutorialOpen(true);
          }}
        />
      )}

      {/* Mobile & Tablet Touch Virtual Joystick & Action Buttons Overlay */}
      {!isMainMenu && !isDead && isMobileMode && !showLoginScreen && !isInventoryOpen && !isCraftingOpen && !isRecipeGuideOpen && !isHelpOpen && !isDriveOpen && !isPauseOpen && !isSettingsOpen && !isSkinSelectOpen && !isTradeOpen && !isMarketOpen && !isVipOpen && !isTutorialOpen && !isAchievementsOpen && !isEducationOpen && !editingBoardTarget && !chestTarget && !reportTarget && !isGoogleAccountOpen && !isMailboxOpen && !isFriendsOpen && !isServerBrowserOpen && !isSpChatOpen && !isEmotesOpen && !isTerrainLoading && !isSavingExitOpen && !sleepUiState.active && !isCreditsOpen && (
        <MobileControls
          player={playerRef.current}
          world={worldRef.current}
          mobManager={mobManagerRef.current}
          onMineOrAttack={executeMineOrAttack}
          onStartMining={handleStartMiningOrAttack}
          onStopMining={handleStopMining}
          onPlaceOrUse={executePlaceOrUse}
          onEatFood={() => eatActiveFoodItem(true)}
          isFlying={isFlying}
          onToggleFly={handleToggleFly}
          onOpenInventory={() => {
            setIsCraftingOpen(false);
            setIsInventoryOpen(true);
          }}
          onTogglePerspective={handleTogglePerspective}
          onOpenTouchSettings={() => {
            settingsDirectInWorldRef.current = true;
            setSettingsInitialTab('touch');
            setIsSettingsOpen(true);
          }}
          gameMode={playerStats.gameMode}
          controlScheme={gameSettings.touchControlScheme || 'dpad'}
          buttonSize={gameSettings.touchButtonSize ?? 100}
          swapJumpAndSneak={Boolean(gameSettings.swapJumpAndSneak)}
          splitControls={Boolean(gameSettings.splitControls)}
        />
      )}

      {/* Start / Resume Click Overlay for Desktop mode when not locked (rendered at z-20 so HUD at z-40 remains clickable) */}
      {!isMainMenu && !isDead && !isMobileMode && !isPointerLocked && !showLoginScreen && !isInventoryOpen && !isCraftingOpen && !isRecipeGuideOpen && !isHelpOpen && !isDriveOpen && !isPauseOpen && !isSettingsOpen && !isSkinSelectOpen && !isTradeOpen && !isMarketOpen && !isVipOpen && !isTutorialOpen && !isAchievementsOpen && !isEducationOpen && !editingBoardTarget && !chestTarget && !reportTarget && !isGoogleAccountOpen && !isMailboxOpen && !isFriendsOpen && !isServerBrowserOpen && !isSpChatOpen && !isEmotesOpen && !isTerrainLoading && !isSavingExitOpen && !sleepUiState.active && !isCreditsOpen && (
        <div
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (target && target.closest('button, a, input, select, textarea, [data-interactive], [role="button"]')) {
              return;
            }
            rendererRef.current?.domElement.requestPointerLock();
          }}
          className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-black/65 font-mono transition-colors animate-block-world-reveal"
        >
          <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-emerald-500/40 bg-stone-900/95 p-8 text-center shadow-2xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
              <Play className="h-8 w-8 ml-1" />
            </div>

            <div>
              {gameSettings.educationMode && (
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-900/80 px-3 py-1 text-xs font-black text-sky-100">
                  <GraduationCap className="h-4 w-4 text-sky-300" />
                  <span>{translateText('EDUCATION EDITION · 教育版')}</span>
                </div>
              )}
              <h1 className="text-2xl font-black tracking-wider text-emerald-400">
                {translateText(gameSettings.educationMode ? '點擊進入 盜版 3D 世界 · 教育版' : '點擊進入 盜版 3D 世界')}
              </h1>
              <p className="mt-1 text-sm text-stone-300">
                {translateText('鎖定滑鼠指針以開啟第一人稱視野')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-stone-400">
              <span className="rounded bg-stone-800 px-2.5 py-1 border border-stone-700">
                {translateText('WASD 移動')}
              </span>
              <span className="rounded bg-stone-800 px-2.5 py-1 border border-stone-700">
                {translateText('左鍵挖掘/攻擊')}
              </span>
              <span className="rounded bg-stone-800 px-2.5 py-1 border border-stone-700">
                {translateText('右鍵放置/進食/村民交易')}
              </span>
              <span className="rounded bg-stone-800 px-2.5 py-1 border border-stone-700">
                {translateText('E 物品庫 / ESC 暫停選單')}
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                userToggledTouchRef.current = true;
                setIsMobileMode(true);
              }}
              className="mt-2 flex items-center gap-1.5 rounded-xl border border-amber-500/60 bg-amber-950/80 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-800 hover:text-white"
            >
              <Smartphone className="h-4 w-4" />
              <span>{translateText('切換為平板/手機觸控操作模式')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Cartoon Game Film Intro Screen -> Enters World on Completion */}
      <TerrainLoadingScreen
        isLoading={isTerrainLoading}
        worldName={
          currentWorld?.name ||
          translateText(currentDimension === 'heaven' ? '天堂以太世界' : '我的世界')
        }
        worldType={currentWorld?.worldType || (currentDimension === 'heaven' ? 'heaven' : 'default')}
        customWorldId={currentWorld?.customWorldId}
        stage={terrainLoadingStage as any}
        dimension={currentDimension}
        onComplete={handleTerrainLoadingComplete}
      />

      {/* Dimension Travel Star-Gate Modal */}
      <DimensionTravelModal
        isOpen={isDimensionModalOpen}
        currentDimension={currentDimension}
        onClose={() => setIsDimensionModalOpen(false)}
        onSelectDimension={(dim) => performDimensionSwitch(dim)}
      />

      {/* Smooth Blocky Fade-In / Fade-Out World Transition Cutscene */}
      <BlockTransitionOverlay
        phase={blockTransitionPhase}
        worldName={blockTransitionWorldName}
        educationMode={Boolean(gameSettings.educationMode)}
      />

      {/* Top-Left Animated Holiday/Normal Saving Smiley Indicator (in-game auto & manual saves) */}
      {!isMainMenu && !isSavingExitOpen && saveIndicatorState !== 'idle' && (
        <div
          className={`pointer-events-none fixed left-2 sm:left-3 pt-safe z-[60] transition-all duration-200 ${
            isPauseOpen ? 'top-3 sm:top-4' : 'top-12 sm:top-14'
          }`}
        >
          <SavingSmileyBadge status={saveIndicatorState} />
        </div>
      )}

      {/* Saving World Screen (Animated 2D Chest + Uploaded 2D Background) */}
      <SavingWorldOverlay
        isOpen={isSavingExitOpen}
        worldName={
          currentWorld?.name ||
          translateText(playerStats.gameMode === 'creative' ? '我的創造世界' : '我的生存世界')
        }
        educationMode={Boolean(gameSettings.educationMode)}
        onComplete={() => {
          sendGameNotification(
            translateText('盜版Rickie-2015 · 世界儲存完成'),
            translateText('「{name}」已安全儲存至本機與雲端存檔。', {
              name: currentWorld?.name || translateText('我的世界')
            })
          );
          setIsSavingExitOpen(false);
          handleReturnToMainMenu(true);
        }}
      />

      {/* Pause Game Menu (ESC) */}
      <PauseMenu
        isOpen={isPauseOpen && !isMainMenu && !isDead && !isSavingExitOpen}
        onResume={() => {
          setIsPauseOpen(false);
          if (!isMobileMode && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
        onOpenSettings={() => {
          setIsSettingsOpen(true);
        }}
        isGuestMode={isGuestMode}
        onOpenMarket={() => {
          if (isGuestMode) {
            triggerActionToast(getTranslations(gameSettings.language).mainMenu.marketLockedToast);
            setIsPauseOpen(false);
            setShowLoginScreen(true);
            return;
          }
          if (!gameSettings.educationMode) {
            setMarketInitialTab('marketplace');
            setIsPauseOpen(false);
            setIsMarketOpen(true);
          }
        }}
        onQuitToMainMenu={handleStartSaveAndExit}
        educationMode={Boolean(gameSettings.educationMode)}
        skinId={gameSettings.skinId}
        authUser={authUser}
        worldName={
          currentWorld?.name ||
          translateText(currentDimension === 'heaven' ? '天堂以太世界' : '我的世界')
        }
        isMultiplayerActive={isMultiplayerActive}
        friendships={friendships}
        friendProfiles={friendProfiles}
        onInviteFriend={handleInviteFriendToWorld}
        onOpenFriendsModal={() => setIsFriendsOpen(true)}
        onOpenLogin={() => {
          setIsPauseOpen(false);
          setShowLoginScreen(true);
        }}
        language={gameSettings.language || 'zh-TW'}
        hideCharacterPreview={
          isSettingsOpen ||
          isSkinSelectOpen ||
          isHelpOpen ||
          isDriveOpen ||
          isMarketOpen ||
          isEducationOpen ||
          isMailboxOpen ||
          isFriendsOpen ||
          isGoogleAccountOpen ||
          isAchievementsOpen ||
          isTutorialOpen ||
          isCreditsOpen ||
          showLoginScreen
        }
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        initialTab={settingsInitialTab}
        onClose={() => {
          const wasDirectInWorld = settingsDirectInWorldRef.current;
          settingsDirectInWorldRef.current = false;
          setSettingsInitialTab(undefined);
          setIsSettingsOpen(false);
          if (!isMainMenu && !isDead && !wasDirectInWorld) {
            setIsPauseOpen(true);
          }
        }}
        settings={gameSettings}
        onUpdateSettings={(newSettings) => setGameSettings((prev) => ({ ...prev, ...newSettings }))}
        onOpenSkinModal={() => setIsSkinSelectOpen(true)}
        isMobileMode={isMobileMode}
        onToggleMobileMode={() => {
          userToggledTouchRef.current = true;
          setIsMobileMode((prev) => !prev);
        }}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenDrive={() => setIsDriveOpen(true)}
        onOpenMarket={
          gameSettings.educationMode || isGuestMode ? undefined : () => setIsMarketOpen(true)
        }
        onOpenTutorial={() => setIsTutorialOpen(true)}
        onOpenGoogleAccount={() => {
          if (isVerifiedGoogleUser(authUser)) {
            setIsGoogleAccountOpen(true);
          } else {
            setShowLoginScreen(true);
          }
        }}
        onOpenMailbox={() => setIsMailboxOpen(true)}
        onOpenEducation={() => setIsEducationOpen(true)}
        linkedWorldName={
          currentWorld?.name ||
          (isMainMenu
            ? getTranslations(gameSettings.language).mainMenu.defaultLinkedWorldMainMenu
            : getTranslations(gameSettings.language).mainMenu.defaultLinkedWorldInGame)
        }
        authUser={authUser}
        onSignInMoeAccount={handleSignInMoeAccount}
        isSigningInMoe={isSigningInMoe}
        moeAuthError={moeAuthError}
        onRequestSwitchToEducation={handleRequestSwitchToEducation}
        onRequestSwitchToOriginal={handleRequestSwitchToOriginal}
        onPreviewStudioIntro={() => setShowStudioIntro(true)}
        isInWorld={!isMainMenu}
        gameMode={playerStats.gameMode}
        onToggleGameMode={() => handleToggleGameMode()}
        onSaveWorld={() => handleSaveWorld()}
        onQuitToMainMenu={handleStartSaveAndExit}
        onOpenAchievements={(view) => {
          achievementsReturnToSettingsRef.current = true;
          setAchievementsInitialView(view || 'badges');
          setIsAchievementsOpen(true);
        }}
        onOpenRecipeGuide={() => {
          setRecipeGuideFocusItemId(undefined);
          setIsRecipeGuideOpen(true);
        }}
        achievementsProgress={achievementsProgress}
        onOpenFriends={() => setIsFriendsOpen(true)}
        friendsBadgeCount={pendingFriendsBadgeCount}
        onOpenCredits={() => {
          creditsReturnToSettingsRef.current = true;
          setIsCreditsOpen(true);
        }}
        activeTexturePackId={activeTexturePackId}
        onApplyTexturePack={handleApplyTexturePack}
      />

      {/* Skin Select Modal */}
      <SkinSelectModal
        isOpen={isSkinSelectOpen}
        onClose={() => {
          setIsSkinSelectOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        activeSkinId={gameSettings.skinId}
        educationMode={Boolean(gameSettings.educationMode)}
        onSelectSkin={(skinId) => {
          setGameSettings((prev) => ({ ...prev, skinId }));
          if (typeof window !== 'undefined') {
            localStorage.setItem('minecraft_player_skin', skinId);
            if (gameSettings.educationMode && isEducationCourseSkin(skinId)) {
              localStorage.setItem('minecraft_edu_player_skin', skinId);
            } else if (!gameSettings.educationMode && !isEducationCourseSkin(skinId)) {
              localStorage.setItem('minecraft_original_player_skin', skinId);
            }
          }
          if (playerRef.current) {
            playerRef.current.refreshSkin();
          }
        }}
        onOpenMarket={
          gameSettings.educationMode || isGuestMode
            ? undefined
            : () => {
                setIsSkinSelectOpen(false);
                setIsMarketOpen(true);
              }
        }
      />

      {/* Villager Trade Modal */}
      {selectedVillager && (
        <VillagerTradeModal
          isOpen={isTradeOpen}
          onClose={() => {
            setIsTradeOpen(false);
            setSelectedVillager(null);
            if (!isMobileMode && rendererRef.current) {
              rendererRef.current.domElement.requestPointerLock();
            }
          }}
          villager={selectedVillager}
          playerInventory={inventoryState}
          onExecuteTrade={handleExecuteTrade}
        />
      )}

      {/* Other Existing Modals */}
      <WorldSelectModal
        isOpen={isWorldSelectOpen}
        onClose={() => {
          setIsWorldSelectOpen(false);
          setWorldSelectDirectEditId(null);
          setWorldSelectDirectEditSection(null);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        onSelectWorld={handleSelectAndLoadWorld}
        onOpenMultiplayer={() => {
          setWorldSelectDirectEditId(null);
          setWorldSelectDirectEditSection(null);
          setIsPauseOpen(false);
          if (isGuestMode) {
            triggerActionToast(translateText('🔒 訪客模式已鎖定多人連線！請登入 Google 或教育部帳號解鎖。'));
            setShowLoginScreen(true);
            return;
          }
          setIsServerBrowserOpen(true);
        }}
        onOpenFestival={() => {
          setWorldSelectDirectEditId(null);
          setWorldSelectDirectEditSection(null);
          setIsPauseOpen(false);
          if (isGuestMode) {
            triggerActionToast(translateText('🔒 訪客模式已鎖定方塊市集與節日活動！請登入帳號解鎖。'));
            setShowLoginScreen(true);
            return;
          }
          if (!gameSettings.educationMode) {
            setMarketInitialTab('festival');
            setIsMarketOpen(true);
          }
        }}
        onOpenMarket={() => {
          setWorldSelectDirectEditId(null);
          setWorldSelectDirectEditSection(null);
          setIsPauseOpen(false);
          if (isGuestMode) {
            triggerActionToast(translateText('🔒 訪客模式已鎖定方塊市集！請登入帳號解鎖。'));
            setShowLoginScreen(true);
            return;
          }
          if (!gameSettings.educationMode) {
            setMarketInitialTab('mods');
            setIsMarketOpen(true);
          }
        }}
        onOpenLogin={() => {
          setWorldSelectDirectEditId(null);
          setWorldSelectDirectEditSection(null);
          setIsPauseOpen(false);
          setShowLoginScreen(true);
        }}
        activeTexturePackId={activeTexturePackId}
        currentLoadedWorldId={currentWorld?.id || null}
        directEditWorldId={worldSelectDirectEditId}
        directEditSection={worldSelectDirectEditSection}
        onSyncActiveWorldPacks={(updated) => {
          currentWorldRef.current = updated;
          setCurrentWorld(updated);
          if (updated.texturePackId) {
            handleApplyTexturePack(updated.texturePackId);
          }
          if (Array.isArray(updated.enabledMods)) {
            setEnabledMods(updated.enabledMods);
          }
          if (playerRef.current && updated.gameMode && playerRef.current.stats.gameMode !== updated.gameMode) {
            playerRef.current.setGameMode(updated.gameMode);
            setPlayerStats({ ...playerRef.current.stats });
          }
          if (updated.difficulty) {
            const mappedDiff = updated.difficulty === 'hard' ? 'normal' : updated.difficulty;
            setGameSettings((prev) => ({ ...prev, difficulty: mappedDiff }));
          }
          if (playerRef.current) {
            playerRef.current.updateHeldItemMesh();
            setInventoryState([...playerRef.current.inventory]);
          }
          triggerActionToast(translateText('🧩 已套用世界編輯設定與模組變更！'));
        }}
        educationMode={Boolean(gameSettings.educationMode)}
      />

      {/* WebRTC 多人連線伺服器瀏覽器 (訪客模式已鎖定) */}
      <ServerBrowserModal
        isOpen={!isGuestMode && isServerBrowserOpen}
        onClose={() => setIsServerBrowserOpen(false)}
        onJoinServer={handleJoinMultiplayerServer}
        onSwitchToSingleplayer={() => setIsWorldSelectOpen(true)}
        onOpenFriends={() => setIsFriendsOpen(true)}
        friendsBadgeCount={pendingFriendsBadgeCount}
        onOpenLoginModal={() => {
          setIsServerBrowserOpen(false);
          setShowLoginScreen(true);
        }}
      />

      {/* WebRTC 多人遊戲即時聊天室與玩家互動面板 */}
      {!isMainMenu && isMultiplayerActive && !isDead && (
        <MultiplayerChat
          messages={mpChatMessages}
          onSendMessage={(text) => multiplayerRef.current?.sendChatMessage(text)}
          serverName={mpServerName || translateText('WebRTC 多人房間')}
          isMobile={isMobileMode}
          isConnected={mpStats.isConnected}
          remotePlayers={mpPlayers}
          webrtcStats={mpStats}
          onInteractPlayer={handleInteractMultiplayerPlayer}
          onLeaveServer={() => handleReturnToMainMenu(true)}
          myPlayerId={multiplayerRef.current?.myPlayerId || undefined}
          myFirebaseUid={authUser && isVerifiedGoogleUser(authUser) ? authUser.uid : undefined}
          roomId={mpRoomId || mpRoomCode || undefined}
          knownFriendUids={knownFriendUids}
          onQuickAddFriend={handleQuickAddRoomFriend}
          externalToggleSignal={mpChatToggleSignal}
          onReportMessage={(target) => {
            if (document.pointerLockElement) document.exitPointerLock();
            setReportTarget(target);
          }}
          mutedSenderIds={mutedChatSenders}
          onClearMutedSenders={() => {
            setMutedChatSenders(clearMutedSenders());
            triggerActionToast(translateText('🔊 已解除所有已隱藏玩家的發言'));
          }}
          onProfanityDetected={() =>
            triggerActionToast(translateText('🛡️ 偵測到不雅詞彙，系統已自動過濾為 ***，請保持友善對話！'))
          }
          disabled={
            isPauseOpen ||
            isInventoryOpen ||
            isCraftingOpen ||
            isRecipeGuideOpen ||
            isSettingsOpen ||
            isFriendsOpen ||
            isEmotesOpen ||
            Boolean(reportTarget) ||
            isTerrainLoading
          }
        />
      )}

      {/* Singleplayer Chat Room & Slash Command Drawer */}
      {!isMainMenu && !isMultiplayerActive && !isDead && !isTerrainLoading && !sleepUiState.active && !isCreditsOpen && (
        <SingleplayerChatPanel
          isOpen={isSpChatOpen}
          onClose={() => {
            setIsSpChatOpen(false);
            if (!isMobileMode && rendererRef.current) {
              rendererRef.current.domElement.requestPointerLock();
            }
          }}
          messages={spChatMessages}
          onSendMessage={handleSendSingleplayerChat}
          isMobileMode={isMobileMode}
          onReportMessage={(target) => {
            if (document.pointerLockElement) document.exitPointerLock();
            setReportTarget(target);
          }}
          hiddenMessageIds={hiddenSpMessageIds}
        />
      )}

      {/* Built-in Chat Moderation & Profanity Report Modal */}
      <ChatReportModal
        target={reportTarget}
        onClose={() => {
          setReportTarget(null);
          if (!isMobileMode && !isSpChatOpen && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
        onReported={({ target, muted, syncedToCloud }) => {
          if (muted && target.mode === 'multiplayer' && target.playerId) {
            setMutedChatSenders(muteSender(target.playerId));
          } else if (target.mode === 'singleplayer' && target.messageId) {
            if (muted) {
              setHiddenSpMessageIds((prev) => {
                const next = new Set(prev);
                next.add(target.messageId!);
                return next;
              });
            }
            pushSpChatEntry({
              senderId: 'system',
              senderName: 'System',
              isSystem: true,
              message: '🚩 已收到檢舉並記錄該則不當發言。'
            });
          }
          triggerActionToast(
            syncedToCloud
              ? translateText('🚩 已送出檢舉並上傳審核系統，感謝維護友善環境！')
              : translateText('🚩 已記錄檢舉並啟用過濾保護！')
          );
        }}
      />

      {/* Real 3D Character Actions / Emotes Picker Modal (Singleplayer & Multiplayer) */}
      {!isMainMenu && !isDead && !isTerrainLoading && !sleepUiState.active && !isCreditsOpen && (
        <EmotePickerModal
          isOpen={isEmotesOpen}
          onClose={() => {
            setIsEmotesOpen(false);
            if (!isMobileMode && rendererRef.current) {
              rendererRef.current.domElement.requestPointerLock();
            }
          }}
          onSelectEmote={handlePerformEmote}
          activeEmoteId={activeEmoteId}
          isSitting={isSittingState}
          viewMode={viewMode}
          onTogglePerspective={handleTogglePerspective}
        />
      )}

      <InventoryModal
        isOpen={isInventoryOpen}
        onClose={() => {
          setIsInventoryOpen(false);
          if (!isMobileMode && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
        inventory={inventoryState}
        onUpdateInventory={handleUpdateInventory}
        armor={armorState}
        onUpdateArmor={handleUpdateArmor}
        gameMode={playerStats.gameMode}
        skinId={gameSettings.skinId}
        educationMode={Boolean(gameSettings.educationMode)}
        onItemCrafted={handleItemCrafted}
        onOpenRecipeGuide={(itemId) => {
          setRecipeGuideFocusItemId(itemId);
          setIsRecipeGuideOpen(true);
        }}
      />

      <CraftingModal
        isOpen={isCraftingOpen}
        onClose={() => {
          setIsCraftingOpen(false);
          if (!isMobileMode && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
        inventory={inventoryState}
        onUpdateInventory={handleUpdateInventory}
        openedViaTable={craftingOpenedViaTable}
        gameMode={playerStats.gameMode}
        educationMode={Boolean(gameSettings.educationMode)}
        onItemCrafted={handleItemCrafted}
        onOpenRecipeGuide={(itemId) => {
          setRecipeGuideFocusItemId(itemId);
          setIsRecipeGuideOpen(true);
        }}
        onSwitchToInventory={() => {
          setIsCraftingOpen(false);
          setIsInventoryOpen(true);
        }}
      />

      <RecipeGuideModal
        isOpen={isRecipeGuideOpen}
        onClose={() => {
          setIsRecipeGuideOpen(false);
        }}
        inventory={inventoryState}
        gameMode={playerStats.gameMode}
        educationMode={Boolean(gameSettings.educationMode)}
        initialItemId={recipeGuideFocusItemId}
      />

      <ControlsModal
        isOpen={isHelpOpen}
        onClose={() => {
          setIsHelpOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
      />

      <DriveModal
        isOpen={isDriveOpen}
        onClose={() => {
          setIsDriveOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        onSaveWorld={handleSaveWorld}
        onLoadWorld={handleLoadWorld}
        onOpenGoogleAccount={() => setShowLoginScreen(true)}
      />

      {/* 方塊市集 (Marketplace: disabled in Education Edition & Guest Mode) */}
      <MarketModal
        isOpen={!gameSettings.educationMode && !isGuestMode && isMarketOpen}
        initialTab={marketInitialTab}
        onClose={() => {
          setIsMarketOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        player={playerRef.current}
        activeSkinId={gameSettings.skinId}
        activeTexturePackId={activeTexturePackId}
        onApplyTexturePack={handleApplyTexturePack}
        onLoadAdventureWorld={(worldType, seed, name, gameMode, customWorldId, extra) => {
          if (extra?.skinId) {
            setGameSettings((prev) => ({ ...prev, skinId: extra.skinId! }));
            if (typeof window !== 'undefined') {
              localStorage.setItem('minecraft_player_skin', extra.skinId);
            }
            playerRef.current?.refreshSkin();
          }
          if (extra?.texturePackId) {
            handleApplyTexturePack(extra.texturePackId);
          }
          const customSpawn = getCustomWorldSpawn(customWorldId);
          const created = worldStorage.createWorld({
            name,
            gameMode,
            worldType,
            seed,
            customWorldId,
            enabledMods: getEnabledMods(),
            texturePackId: extra?.texturePackId || activeTexturePackId || 'classic',
            spawnPos: customSpawn ? { x: customSpawn.x, y: customSpawn.y, z: customSpawn.z } : undefined
          });
          if (customSpawn?.timeOfDay !== undefined) {
            created.timeOfDay = customSpawn.timeOfDay;
            worldStorage.saveWorld(created);
          }
          setIsMarketOpen(false);
          setIsPauseOpen(false);
          handleSelectAndLoadWorld(created);
        }}
        onSelectSkin={(skinId) => {
          setGameSettings((prev) => ({ ...prev, skinId }));
          if (typeof window !== 'undefined') {
            localStorage.setItem('minecraft_player_skin', skinId);
          }
          if (playerRef.current) {
            playerRef.current.refreshSkin();
          }
        }}
        onInventoryUpdated={() => {
          if (playerRef.current) {
            setInventoryState([...playerRef.current.inventory]);
          }
        }}
        onOpenEditWorldMods={
          !gameSettings.educationMode
            ? () => {
                setIsMarketOpen(false);
                if (!isMainMenuRef.current && !isMultiplayerActiveRef.current) {
                  const saved = saveCurrentWorldProgress({
                    syncCloud: false,
                    updateReactState: true,
                    force: true
                  });
                  const editId = saved?.id || currentWorldRef.current?.id || null;
                  setWorldSelectDirectEditId(editId);
                  setWorldSelectDirectEditSection('mods');
                } else {
                  const fallbackId =
                    worldStorage.getLastActiveWorldId() || worldStorage.listWorlds()[0]?.id || null;
                  setWorldSelectDirectEditId(fallbackId);
                  setWorldSelectDirectEditSection('mods');
                }
                setIsWorldSelectOpen(true);
              }
            : undefined
        }
        onOpenGoogleAccount={() => {
          setIsMarketOpen(false);
          setIsGoogleAccountOpen(true);
        }}
      />

      {/* VIP 會員特權彈窗 (disabled in Education Edition & Guest Mode) */}
      <VipModal
        isOpen={!gameSettings.educationMode && !isGuestMode && isVipOpen}
        onClose={() => setIsVipOpen(false)}
      />

      {/* Minecraft 風格新手教學手冊與即時進度導引 */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => {
          setIsTutorialOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        onRestartLiveTutorial={() => {
          try {
            localStorage.removeItem(TUTORIAL_COMPLETED_KEY);
          } catch {}
          setHasOpenedCraftOrInv(false);
          setIsLiveTutorialActive(true);
          setIsTutorialOpen(false);
          setIsPauseOpen(false);
          window.setTimeout(() => setIsPauseOpen(false), 0);
        }}
        onOpenControls={() => setIsHelpOpen(true)}
      />

      {/* Minecraft 風格成就列表與解鎖徽章畫面 & 即時解鎖通知橫幅 */}
      <AchievementsModal
        isOpen={isAchievementsOpen}
        initialView={achievementsInitialView}
        onClose={() => {
          setIsAchievementsOpen(false);
          if (achievementsReturnToSettingsRef.current) {
            achievementsReturnToSettingsRef.current = false;
            setIsSettingsOpen(true);
          } else if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
      />

      {!isMainMenu && !isDead && !isTerrainLoading && !showLoginScreen && (
        <AchievementToast
          achievement={achievementToastQueue[0] || null}
          onOpenBadges={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            achievementsReturnToSettingsRef.current = false;
            setAchievementsInitialView('badges');
            setIsAchievementsOpen(true);
          }}
        />
      )}

      {/* 教育版實驗室 (直接連結原版世界與背包) */}
      <EducationEditionModal
        isOpen={isEducationOpen}
        educationMode={Boolean(gameSettings.educationMode)}
        isInWorld={!isMainMenu}
        linkedWorldName={
          currentWorld?.name ||
          translateText(isMainMenu ? '原版主選單' : '盜版Rickie -2015 原版世界')
        }
        playerPos={playerPos}
        currentBiome={currentBiome}
        authUser={authUser}
        onSignInMoeAccount={handleSignInMoeAccount}
        isSigningInMoe={isSigningInMoe}
        moeAuthError={moeAuthError}
        onClose={() => {
          setIsEducationOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        onSwitchToOriginal={handleRequestSwitchToOriginal}
        onEnableEducationMode={handleRequestSwitchToEducation}
        onOpenSettings={() => {
          setIsEducationOpen(false);
          setIsSettingsOpen(true);
        }}
        onGrantOriginalItems={handleGrantEducationItems}
        onExecuteBuildInOriginalWorld={handleExecuteEducationBuild}
        onSpawnAndEditBoard={handleSpawnAndEditBoard}
      />

      {/* 黑板 & 白板即時編輯器 */}
      <BoardEditorModal
        isOpen={Boolean(editingBoardTarget)}
        coords={editingBoardTarget?.coords || null}
        initialMetadata={editingBoardTarget?.meta || null}
        onSave={(coords, meta) => {
          if (worldRef.current) {
            worldRef.current.setBoardMetadata(coords.x, coords.y, coords.z, meta);
            setModifiedBlocksCount(worldRef.current.playerModifications.size);
          }
          setEditingBoardTarget(null);
          if (!isMobileMode && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
        onClose={() => {
          setEditingBoardTarget(null);
          if (!isMobileMode && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
      />

      {/* 儲物箱 (27格收納，遺跡寶箱會預載寶物) */}
      <ChestModal
        isOpen={Boolean(chestTarget)}
        worldId={currentWorld?.id || worldRef.current?.currentWorldId || 'default'}
        coords={chestTarget?.coords || null}
        initialLoot={
          chestTarget && worldRef.current
            ? worldRef.current.getTreasureChestLoot(
                chestTarget.coords.x,
                chestTarget.coords.y,
                chestTarget.coords.z
              )
            : null
        }
        playerInventory={inventoryState}
        onUpdatePlayerInventory={handleUpdateInventory}
        onClose={() => {
          setChestTarget(null);
          if (!isMobileMode && rendererRef.current) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
      />

      {/* 即時互動提示橫幅 (睡眠 / 登船 / 附魔 / 種植 / 唱片機 / 訪客驗證提示) */}
      {actionToast && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2 animate-bounce-once">
          <div className="rounded-xl border border-amber-400/60 bg-stone-950/90 px-4 py-2 text-xs sm:text-sm font-bold text-amber-200 shadow-2xl backdrop-blur-sm whitespace-nowrap">
            {actionToast}
          </div>
        </div>
      )}

      {/* Google 帳號中心 (帳號雲端綁定與世界備份) */}
      <GoogleAccountModal
        isOpen={isGoogleAccountOpen}
        educationMode={Boolean(gameSettings.educationMode)}
        onClose={() => {
          setIsGoogleAccountOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        onOpenMarket={
          gameSettings.educationMode
            ? undefined
            : () => {
                setIsGoogleAccountOpen(false);
                setIsMarketOpen(true);
              }
        }
        onOpenMailbox={() => {
          setIsGoogleAccountOpen(false);
          setIsMailboxOpen(true);
        }}
      />

      {/* 玩家信箱 & 意見箱 (寄送至 ruiqishi59@gmail.com 並授予該管理員發信與回覆權限) */}
      <MailboxModal
        isOpen={isMailboxOpen}
        onClose={() => {
          setIsMailboxOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        onUnreadCountChange={setMailboxUnreadCount}
      />

      {/* 好友系統 & 世界邀請中心 */}
      <FriendsModal
        isOpen={isFriendsOpen}
        onClose={() => {
          setIsFriendsOpen(false);
          if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        authUser={authUser}
        skinId={gameSettings.skinId}
        friendships={friendships}
        friendProfiles={friendProfiles}
        incomingInvites={incomingInvites}
        isInWorld={!isMainMenu && !isDead}
        currentWorldName={
          currentWorld?.name ||
          translateText(currentDimension === 'heaven' ? '天堂以太世界' : '我的世界')
        }
        remotePlayers={mpPlayers}
        onOpenLogin={() => {
          setIsFriendsOpen(false);
          setShowLoginScreen(true);
        }}
        onInviteFriendToWorld={handleInviteFriendToWorld}
        onAcceptWorldInvite={handleAcceptWorldInvite}
        onJoinFriendRoom={handleJoinFriendRoom}
      />

      {/* 即時好友世界邀請通知浮動卡片 */}
      {incomingInvites.length > 0 &&
        !isFriendsOpen &&
        !isTerrainLoading &&
        !isSavingExitOpen &&
        !showLoginScreen &&
        preLoginReady &&
        !eduDisclaimerPending && (
          <div
            id="world-invite-floating-toast"
            className="fixed bottom-24 right-4 z-50 w-[300px] sm:w-[340px] border-2 border-emerald-400 bg-[#1a1c1e]/95 text-white shadow-[0_12px_36px_rgba(0,0,0,0.85)] p-3 font-mono"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-8 w-8 shrink-0 flex items-center justify-center bg-emerald-700 border border-emerald-300">
                  <Sparkles className="h-4 w-4 text-yellow-200" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-emerald-300 truncate">
                    {translateText('好友世界邀請 · {name}', {
                      name: incomingInvites[0].fromName
                    })}
                  </div>
                  <div className="text-[11px] text-stone-200 truncate">
                    {translateText('邀請你加入「{world}」', {
                      world: translateText(incomingInvites[0].worldName)
                    })}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (authUser && isVerifiedGoogleUser(authUser)) {
                    void respondToWorldInvite(authUser, incomingInvites[0].id, 'declined').catch(() => {});
                  }
                  setIncomingInvites((prev) => prev.slice(1));
                }}
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
                aria-label={translateText('關閉邀請通知')}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAcceptWorldInvite(incomingInvites[0])}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black text-xs font-black text-white cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{translateText('接受並加入世界')}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFriendsOpen(true)}
                className="px-2.5 py-1.5 bg-[#3a3b3e] hover:bg-[#4c4d52] border-2 border-black text-[11px] font-bold text-stone-200 cursor-pointer flex items-center gap-1"
              >
                <Users className="h-3 w-3 text-cyan-300" />
                <span>{translateText('列表')}</span>
              </button>
            </div>
          </div>
        )}

      {/* 10-Second Bed Sleep Animation Overlay */}
      <SleepOverlay
        isOpen={!isMainMenu && !isDead && sleepUiState.active}
        elapsed={sleepUiState.elapsed}
        duration={sleepUiState.duration}
        inGameTimeText={sleepUiState.timeText}
        onCancelSleep={() => handleCancelSleep(false)}
        language={gameSettings.language || 'zh-TW'}
      />

      {/* Optimized Credits Roll Screen (launched from Settings) */}
      <CreditsModal
        isOpen={isCreditsOpen}
        onClose={() => {
          setIsCreditsOpen(false);
          if (creditsReturnToSettingsRef.current) {
            creditsReturnToSettingsRef.current = false;
            setIsSettingsOpen(true);
          } else if (!isMainMenu && !isDead) {
            setIsPauseOpen(true);
          }
        }}
        language={gameSettings.language || 'zh-TW'}
      />

      {/* Opening Splash Animation spelling out Rickie-2015 and switching to emblem */}
      {showStudioIntro && (
        <StudioIntroSplash
          backgroundColor={gameSettings.studioIntroColor || DEFAULT_STUDIO_INTRO_COLOR}
          audioEnabled={gameSettings.introAudioEnabled !== false}
          onComplete={() => setShowStudioIntro(false)}
        />
      )}
    </div>
    </LanguageProvider>
  );
};
