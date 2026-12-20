import React, { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { GameSettings } from '../types';
import { MUSIC_TRACKS, soundManager } from '../game/audio';
import { getSkinById } from '../game/skins';
import {
  PLAYER_NAME_UPDATED_EVENT,
  resolveEffectivePlayerName,
  setCustomPlayerName
} from '../utils/playerName';
import { TEXTURE_PACKS } from '../game/marketplaceCatalog';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_RARITY_META,
  AchievementDefinition,
  AchievementRarity,
  AchievementStorageState,
  achievementManager
} from '../game/achievements';
import { AchievementBadgeEmblem } from './AchievementBadgeEmblem';
import type { AchievementsViewMode } from './AchievementsModal';
import {
  ADMIN_EMAIL,
  canAccessEducationEdition,
  canAccessOriginalEdition,
  getAccountEditionScope,
  getMoeInstitutionLabel,
  isAdminUser,
  isVerifiedGoogleUser,
  isVerifiedMoeEduUser
} from '../firebase';
import {
  Volume2,
  Music,
  User,
  Smartphone,
  Monitor,
  BookOpen,
  Coins,
  HardDrive,
  Mail,
  GraduationCap,
  Link2,
  Palette,
  Play,
  Gamepad2,
  Sliders,
  Eye,
  Keyboard,
  ChevronLeft,
  X,
  Check,
  Swords,
  Globe,
  Languages,
  Save,
  LogOut,
  Trophy,
  Lock,
  Users,
  Copy,
  ExternalLink,
  Terminal,
  Sparkles,
  Download,
  Pencil,
  Disc3,
  RotateCcw,
  Award,
  ListChecks,
  Maximize2,
  Youtube
} from 'lucide-react';
import { DEFAULT_STUDIO_INTRO_COLOR, STUDIO_INTRO_COLOR_PRESETS } from './StudioIntroSplash';
import { TouchControlScheme } from './MobileControls';
import { PWAInstallButton } from './PWAInstallButton';
import { OFFICIAL_YOUTUBE_HANDLE, OFFICIAL_YOUTUBE_URL } from '../game/googlePlayBilling';
import { fitScaleToViewport, useFullscreen } from '../utils/fullscreen';
import { getTranslations, LANGUAGE_OPTIONS } from '../i18n';
import { useTr } from '../i18nContext';

export type SettingsTab =
  | 'touch'
  | 'controls'
  | 'game'
  | 'achievements'
  | 'profile'
  | 'video'
  | 'audio'
  | 'language'
  | 'developer';

interface SettingsModalProps {
  isOpen?: boolean;
  initialTab?: SettingsTab;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onClose: () => void;
  onOpenSkinModal?: () => void;
  isMobileMode?: boolean;
  onToggleMobileMode?: () => void;
  onOpenHelp?: () => void;
  onOpenDrive?: () => void;
  onOpenMarket?: () => void;
  onOpenTutorial?: () => void;
  onOpenGoogleAccount?: () => void;
  onOpenMailbox?: () => void;
  onOpenEducation?: () => void;
  linkedWorldName?: string;
  authUser?: FirebaseUser | null;
  onSignInMoeAccount?: () => Promise<void> | void;
  isSigningInMoe?: boolean;
  moeAuthError?: string | null;
  onRequestSwitchToEducation?: () => void;
  onRequestSwitchToOriginal?: () => void;
  onPreviewStudioIntro?: () => void;
  isInWorld?: boolean;
  gameMode?: 'survival' | 'creative';
  onToggleGameMode?: () => void;
  onSaveWorld?: () => void;
  onQuitToMainMenu?: () => void;
  onOpenAchievements?: (view?: AchievementsViewMode) => void;
  achievementsProgress?: { unlocked: number; total: number };
  onOpenFriends?: () => void;
  friendsBadgeCount?: number;
  onOpenCredits?: () => void;
  onOpenRecipeGuide?: () => void;
  activeTexturePackId?: string;
  onApplyTexturePack?: (packId: string) => void;
}

const BedrockToggle: React.FC<{
  id?: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
  onText?: string;
  offText?: string;
}> = ({ id, checked, onChange, label, description, onText, offText }) => {
  const { tr } = useTr();
  const resolvedOn = onText ?? tr('開');
  const resolvedOff = offText ?? tr('關');
  return (
  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
    <div className="min-w-0 flex-1">
      <div className="text-xs sm:text-sm font-bold text-white leading-snug">{label}</div>
      {description && (
        <div className="text-[11px] text-stone-300 mt-0.5 leading-snug">{description}</div>
      )}
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative inline-flex h-8 w-16 shrink-0 items-center border-2 transition-colors cursor-pointer ${
        checked
          ? 'bg-[#3c8527] border-t-[#225115] border-l-[#225115] border-b-[#60a84a] border-r-[#60a84a]'
          : 'bg-[#4f5053] border-t-[#28292b] border-l-[#28292b] border-b-[#6c6e72] border-r-[#6c6e72]'
      }`}
    >
      <span
        className={`absolute text-[10px] font-black tracking-wider ${
          checked ? 'left-2 text-white' : 'right-2 text-stone-200'
        }`}
      >
        {checked ? resolvedOn : resolvedOff}
      </span>
      <span
        className={`inline-block h-6 w-6 bg-[#d6d7da] border-t-2 border-l-2 border-white border-b-2 border-r-2 border-[#6b6d70] transition-transform duration-150 ${
          checked ? 'translate-x-[34px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  </div>
  );
};

const ControlSchemeDiagram: React.FC<{ scheme: TouchControlScheme; active: boolean }> = ({
  scheme,
  active
}) => {
  const stroke = active ? '#86efac' : '#cbd5e1';
  const fill = active ? 'rgba(60, 133, 39, 0.35)' : 'rgba(148, 163, 184, 0.22)';
  return (
    <svg viewBox="0 0 120 68" className="w-full h-16 bg-[#18191b] border border-[#3e4044] p-1" aria-hidden="true">
      {/* Left movement indicator */}
      {scheme === 'dpad' ? (
        <g transform="translate(10, 14)">
          <rect x="13" y="0" width="12" height="12" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <rect x="0" y="13" width="12" height="12" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <rect x="13" y="13" width="12" height="12" fill="rgba(255,255,255,0.1)" stroke={stroke} strokeWidth="1" />
          <rect x="26" y="13" width="12" height="12" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <rect x="13" y="26" width="12" height="12" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </g>
      ) : (
        <g transform="translate(12, 16)">
          <circle cx="18" cy="18" r="16" fill="none" stroke={stroke} strokeWidth="1.5" />
          <circle cx="18" cy="18" r="7" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {/* Center screen indicator */}
      {scheme === 'joystick_aim' ? (
        <g transform="translate(56, 26)">
          <line x1="0" y1="5" x2="10" y2="5" stroke={stroke} strokeWidth="1.5" />
          <line x1="5" y1="0" x2="5" y2="10" stroke={stroke} strokeWidth="1.5" />
        </g>
      ) : (
        <g transform="translate(52, 22)">
          <circle cx="8" cy="10" r="6" fill="none" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 2" />
        </g>
      )}

      {/* Right buttons */}
      {scheme === 'joystick_aim' ? (
        <g transform="translate(76, 14)">
          <rect x="0" y="2" width="14" height="14" rx="2" fill={fill} stroke="#93c5fd" strokeWidth="1.5" />
          <rect x="18" y="2" width="14" height="14" rx="2" fill={fill} stroke="#fda4af" strokeWidth="1.5" />
          <rect x="0" y="22" width="12" height="12" rx="2" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <rect x="16" y="20" width="16" height="16" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </g>
      ) : (
        <g transform="translate(82, 22)">
          <rect x="0" y="10" width="11" height="11" rx="2" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <rect x="14" y="6" width="16" height="16" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  initialTab,
  settings,
  onUpdateSettings,
  onClose,
  onOpenSkinModal,
  isMobileMode,
  onToggleMobileMode,
  onOpenHelp,
  onOpenDrive,
  onOpenMarket,
  onOpenTutorial,
  onOpenGoogleAccount,
  onOpenMailbox,
  onOpenEducation,
  linkedWorldName,
  authUser,
  onSignInMoeAccount,
  isSigningInMoe = false,
  moeAuthError = null,
  onRequestSwitchToEducation,
  onRequestSwitchToOriginal,
  onPreviewStudioIntro,
  isInWorld = false,
  gameMode = 'survival',
  onToggleGameMode,
  onSaveWorld,
  onQuitToMainMenu,
  onOpenAchievements,
  achievementsProgress,
  onOpenFriends,
  friendsBadgeCount = 0,
  onOpenCredits,
  onOpenRecipeGuide,
  activeTexturePackId,
  onApplyTexturePack
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(() =>
    initialTab || (isMobileMode ? 'touch' : 'game')
  );
  const [saveDone, setSaveDone] = useState(false);
  const [copiedPublicUrl, setCopiedPublicUrl] = useState(false);
  const [playerNameDraft, setPlayerNameDraft] = useState<string>(() =>
    resolveEffectivePlayerName(authUser)
  );
  const [nameSavedHint, setNameSavedHint] = useState<string | null>(null);
  const [achState, setAchState] = useState<AchievementStorageState>(() =>
    achievementManager.getState()
  );

  const publicWebUrl = 'https://ais-pre-4sktivaexdlfh5pjkpm4y2-858324016659.asia-east1.run.app';
  const { tr } = useTr();
  const {
    isFullscreen,
    isStandalone,
    isFullscreenLike,
    fullscreenScale,
    uiScale,
    viewport,
    toggle: toggleFullscreen,
    errorNoticeKey: fullscreenErrorKey,
    clearErrorNotice: clearFullscreenError
  } = useFullscreen();
  const activeLanguage = settings.language || 'zh-TW';
  const t = getTranslations(activeLanguage);
  const resolvedLinkedWorld = linkedWorldName ? tr(linkedWorldName) : t.mainMenu.defaultLinkedWorldInGame;

  useEffect(() => {
    if (isOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      }
      setPlayerNameDraft(resolveEffectivePlayerName(authUser));
      setNameSavedHint(null);
      setAchState(achievementManager.getState());
    }
  }, [isOpen, initialTab, authUser]);

  useEffect(() => {
    const syncName = () => {
      setPlayerNameDraft(resolveEffectivePlayerName(authUser));
    };
    window.addEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
    return () => window.removeEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
  }, [authUser]);

  useEffect(() => {
    return achievementManager.subscribe((next) => setAchState(next));
  }, []);

  // Listen for Escape to return
  useEffect(() => {
    if (isOpen === false) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        soundManager.playButtonClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (isOpen !== undefined && !isOpen) return null;

  const handleButtonClick = (action: () => void) => {
    soundManager.playButtonClick();
    action();
  };

  const currentSkin = getSkinById(settings.skinId || 'steve');
  const touchScheme: TouchControlScheme = settings.touchControlScheme || 'dpad';
  const touchSize = settings.touchButtonSize ?? 100;
  const autoJump = settings.autoJump !== false;
  const swapJumpAndSneak = Boolean(settings.swapJumpAndSneak);
  const splitControls = Boolean(settings.splitControls);
  const studioIntroEnabled = settings.studioIntroEnabled !== false;
  const introAudioEnabled = settings.introAudioEnabled !== false;
  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.id === activeLanguage) || LANGUAGE_OPTIONS[0];

  const navItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'touch', label: t.settings.tabs.touch, icon: <Gamepad2 className="h-4 w-4 shrink-0" /> },
    { id: 'controls', label: t.settings.tabs.controls, icon: <Keyboard className="h-4 w-4 shrink-0" /> },
    { id: 'game', label: t.settings.tabs.game, icon: <Sliders className="h-4 w-4 shrink-0" /> },
    { id: 'achievements', label: tr('成就與徽章'), icon: <Trophy className="h-4 w-4 text-[#fbbf24] shrink-0" /> },
    { id: 'profile', label: t.settings.tabs.profile, icon: <User className="h-4 w-4 shrink-0" /> },
    { id: 'video', label: t.settings.tabs.video, icon: <Eye className="h-4 w-4 shrink-0" /> },
    { id: 'audio', label: t.settings.tabs.audio, icon: <Volume2 className="h-4 w-4 shrink-0" /> },
    { id: 'language', label: t.settings.tabs.language, icon: <Languages className="h-4 w-4 shrink-0" /> },
    { id: 'developer', label: t.settings.tabs.developer, icon: <Terminal className="h-4 w-4 shrink-0" /> }
  ];

  const schemeOptions: {
    id: TouchControlScheme;
    title: string;
    subtitle: string;
  }[] = [
    {
      id: 'dpad',
      title: t.settings.touch.schemes.dpad.title,
      subtitle: t.settings.touch.schemes.dpad.subtitle
    },
    {
      id: 'joystick_aim',
      title: t.settings.touch.schemes.joystick_aim.title,
      subtitle: t.settings.touch.schemes.joystick_aim.subtitle
    },
    {
      id: 'joystick_tap',
      title: t.settings.touch.schemes.joystick_tap.title,
      subtitle: t.settings.touch.schemes.joystick_tap.subtitle
    }
  ];

  const difficultyOptions: { id: 'peaceful' | 'easy' | 'normal'; label: string }[] = [
    { id: 'peaceful', label: t.settings.game.difficulties.peaceful },
    { id: 'easy', label: t.settings.game.difficulties.easy },
    { id: 'normal', label: t.settings.game.difficulties.normal }
  ];

  const viewModeOptions: { id: 'first_person' | 'third_person_back' | 'third_person_front'; label: string }[] = [
    { id: 'first_person', label: t.settings.video.viewModes.first_person },
    { id: 'third_person_back', label: t.settings.video.viewModes.third_person_back },
    { id: 'third_person_front', label: t.settings.video.viewModes.third_person_front }
  ];

  const uiButtonScale = settings.uiButtonScale ?? 100;
  const modalScale = fitScaleToViewport(
    Math.min(uiScale, 1.32),
    viewport.width,
    viewport.height,
    900,
    640,
    24,
    24
  );

  return (
    <div
      id="game-settings-screen"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center select-none p-2 sm:p-4 font-mono"
    >
      {/* Bedrock-style Two-Column Settings Frame */}
      <div
        className="w-full max-w-4xl h-[90dvh] max-h-[680px] flex flex-col bg-[#2b2c2e] border-t-2 border-l-2 border-[#6a6c70] border-b-2 border-r-2 border-[#121314] shadow-2xl overflow-hidden"
        style={
          modalScale !== 1
            ? { transform: `scale(${modalScale})`, transformOrigin: 'center' }
            : undefined
        }
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-[#37383b] border-b-2 border-[#161719] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => handleButtonClick(onClose)}
              className="flex items-center gap-1 min-h-[40px] px-3 py-1.5 bg-[#4a4b4e] hover:bg-[#5b5d61] active:bg-[#38393b] border-t-2 border-l-2 border-[#76787c] border-b-2 border-r-2 border-[#1b1c1e] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{t.common.back}</span>
            </button>
            <h1
              id="settings-title"
              className="text-base sm:text-lg font-black text-white tracking-wider truncate pl-1"
            >
              {settings.educationMode ? t.settings.titleEdu : t.settings.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => handleButtonClick(onClose)}
            aria-label={t.settings.closeAria}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center bg-[#4a4b4e] hover:bg-[#6a2c2c] border-t-2 border-l-2 border-[#76787c] border-b-2 border-r-2 border-[#1b1c1e] text-white cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Split Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left Category Sidebar */}
          <nav
            aria-label={t.settings.navAria}
            className="w-[126px] sm:w-[208px] shrink-0 bg-[#232426] border-r-2 border-[#141517] overflow-y-auto p-2 space-y-1.5"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`settings-tab-${item.id}`}
                  type="button"
                  onClick={() => handleButtonClick(() => setActiveTab(item.id))}
                  className={`w-full min-h-[44px] px-2.5 sm:px-3.5 py-2.5 flex items-center gap-2 text-left text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#3c8527] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                      : 'bg-[#353639] hover:bg-[#434549] text-stone-200 border-t-2 border-l-2 border-[#525458] border-b-2 border-r-2 border-[#191a1c]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Settings Content Panel */}
          <div className="flex-1 min-w-0 bg-[#1e1f21] overflow-y-auto p-3 sm:p-5 space-y-3">
            {/* TAB 1: TOUCH CONTROLS (Selectable Movement Buttons) */}
            {activeTab === 'touch' && (
              <div className="space-y-3.5">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white">{t.settings.touch.heading}</h2>
                  <p className="text-xs text-stone-300 mt-0.5">{t.settings.touch.subheading}</p>
                </div>

                {/* 3 Selectable Movement Control Modes */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {schemeOptions.map((opt) => {
                    const isSelected = touchScheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        id={`setting-touch-scheme-${opt.id}`}
                        type="button"
                        onClick={() =>
                          handleButtonClick(() => {
                            onUpdateSettings({ touchControlScheme: opt.id });
                          })
                        }
                        className={`flex flex-col text-left p-2.5 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2c4f22] border-2 border-[#63b349]'
                            : 'bg-[#313234] hover:bg-[#3c3e41] border-2 border-[#4d4f52]'
                        }`}
                      >
                        <ControlSchemeDiagram scheme={opt.id} active={isSelected} />
                        <div className="mt-2 flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-black text-white">{opt.title}</span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-300 shrink-0">
                              <Check className="h-3.5 w-3.5" />
                              <span>{t.common.selected}</span>
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-stone-300 leading-snug">
                          {opt.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Operating Mode (Touch vs Keyboard/Mouse) */}
                {onToggleMobileMode && (
                  <BedrockToggle
                    id="setting-btn-controls-mode"
                    checked={Boolean(isMobileMode)}
                    onChange={() => handleButtonClick(onToggleMobileMode)}
                    label={t.settings.touch.touchModeLabel}
                    description={
                      isMobileMode
                        ? t.settings.touch.touchModeDescOn
                        : t.settings.touch.touchModeDescOff
                    }
                    onText={t.common.on}
                    offText={t.common.off}
                  />
                )}

                {/* Button Size Slider */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white mb-2">
                    <span>{t.settings.touch.buttonSize}</span>
                    <span className="text-emerald-300 tabular-nums">{touchSize}%</span>
                  </div>
                  <input
                    type="range"
                    min="80"
                    max="140"
                    step="5"
                    value={touchSize}
                    onChange={(e) => onUpdateSettings({ touchButtonSize: Number(e.target.value) })}
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                </div>

                <BedrockToggle
                  id="setting-btn-auto-jump"
                  checked={autoJump}
                  onChange={() =>
                    handleButtonClick(() => onUpdateSettings({ autoJump: !autoJump }))
                  }
                  label={t.settings.touch.autoJump}
                  description={t.settings.touch.autoJumpDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <BedrockToggle
                  id="setting-btn-swap-jump-sneak"
                  checked={swapJumpAndSneak}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ swapJumpAndSneak: !swapJumpAndSneak })
                    )
                  }
                  label={t.settings.touch.swapJumpSneak}
                  description={t.settings.touch.swapJumpSneakDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <BedrockToggle
                  id="setting-btn-split-controls"
                  checked={splitControls}
                  onChange={() =>
                    handleButtonClick(() => onUpdateSettings({ splitControls: !splitControls }))
                  }
                  label={t.settings.touch.splitControls}
                  description={t.settings.touch.splitControlsDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                {/* Download App Card inside Touch Settings */}
                <div className="w-full px-4 py-3 bg-[#1e2d24] border-t-2 border-l-2 border-[#4ea168] border-b-2 border-r-2 border-[#0e1c14] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <Download className="h-4 w-4 text-emerald-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white">{t.settings.profile.installAppTitle}</div>
                      <div className="text-[11px] text-emerald-100/80">{tr('支援 Android APK、桌面獨立軟體與離線單人模式')}</div>
                    </div>
                  </div>
                  <PWAInstallButton language={activeLanguage} label={tr('下載 App')} />
                </div>
              </div>
            )}

            {/* TAB 2: KEYBOARD & MOUSE */}
            {activeTab === 'controls' && (
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white">{t.settings.controls.heading}</h2>

                {onToggleMobileMode && (
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                      {isMobileMode ? (
                        <Smartphone className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <Monitor className="h-4 w-4 text-sky-300" />
                      )}
                      <span>{t.settings.controls.currentMode}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleButtonClick(onToggleMobileMode)}
                      className="min-h-[38px] px-3 py-1.5 bg-[#4a4b4e] hover:bg-[#5c5e62] border-t-2 border-l-2 border-[#76787c] border-b-2 border-r-2 border-[#1b1c1e] text-xs font-bold text-white cursor-pointer"
                    >
                      {isMobileMode ? t.settings.controls.modeTouch : t.settings.controls.modeDesktop}
                    </button>
                  </div>
                )}

                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white mb-2">
                    <span>{t.settings.controls.mouseSensitivity}</span>
                    <span className="text-emerald-300 tabular-nums">{settings.mouseSensitivity}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="200"
                    step="5"
                    value={settings.mouseSensitivity}
                    onChange={(e) =>
                      onUpdateSettings({ mouseSensitivity: Number(e.target.value) })
                    }
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                </div>

                {onOpenHelp && (
                  <button
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenHelp();
                      })
                    }
                    className="w-full min-h-[44px] px-4 py-2.5 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-xs sm:text-sm font-bold text-white flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-amber-300" />
                      <span>{t.settings.controls.viewHelp}</span>
                    </span>
                    <span className="text-stone-300">{t.common.open}</span>
                  </button>
                )}
              </div>
            )}

            {/* TAB 3: GAME SETTINGS */}
            {activeTab === 'game' && (
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white">{t.settings.game.heading}</h2>

                {/* In-World Quick Management (Game Mode, Save & Quit) */}
                {isInWorld && (
                  <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2.5">
                    <div className="text-xs sm:text-sm font-bold text-white">{t.settings.game.worldActions}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {onToggleGameMode && (
                        <button
                          id="setting-btn-gamemode"
                          type="button"
                          onClick={() => {
                            soundManager.playCraftSuccess();
                            onToggleGameMode();
                          }}
                          className="min-h-[42px] px-3 py-2 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-xs font-bold text-white flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5">
                            {gameMode === 'creative' ? (
                              <Palette className="h-4 w-4 text-amber-300 shrink-0" />
                            ) : (
                              <Swords className="h-4 w-4 text-emerald-300 shrink-0" />
                            )}
                            <span>{t.settings.game.defaultGameMode}</span>
                          </span>
                          <span className={gameMode === 'creative' ? 'text-amber-300' : 'text-emerald-300'}>
                            {gameMode === 'creative' ? t.settings.game.creative : t.settings.game.survival}
                          </span>
                        </button>
                      )}

                      {onSaveWorld && (
                        <button
                          id="setting-btn-save-world"
                          type="button"
                          onClick={() => {
                            soundManager.playCraftSuccess();
                            onSaveWorld();
                            setSaveDone(true);
                            setTimeout(() => setSaveDone(false), 2200);
                          }}
                          className={`min-h-[42px] px-3 py-2 border-t-2 border-l-2 border-b-2 border-r-2 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer ${
                            saveDone
                              ? 'bg-[#3c8527] border-t-[#63b349] border-l-[#63b349] border-b-[#1e4612] border-r-[#1e4612]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] border-t-[#737578] border-l-[#737578] border-b-[#1b1c1d] border-r-[#1b1c1d]'
                          }`}
                        >
                          {saveDone ? (
                            <>
                              <Check className="h-4 w-4 text-white shrink-0" />
                              <span>{t.settings.game.savedWorld}</span>
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 text-stone-200 shrink-0" />
                              <span>{t.settings.game.saveWorld}</span>
                            </>
                          )}
                        </button>
                      )}

                      {onOpenRecipeGuide && (
                        <button
                          id="setting-btn-recipe-guide"
                          type="button"
                          onClick={() =>
                            handleButtonClick(() => {
                              onClose();
                              onOpenRecipeGuide();
                            })
                          }
                          className="min-h-[42px] px-3 py-2 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="h-4 w-4 text-emerald-300 shrink-0" />
                          <span>{tr('合成表指南')}</span>
                        </button>
                      )}

                      {onQuitToMainMenu && (
                        <button
                          id="setting-btn-quit-world"
                          type="button"
                          onClick={() =>
                            handleButtonClick(() => {
                              onClose();
                              onQuitToMainMenu();
                            })
                          }
                          className="min-h-[42px] px-3 py-2 bg-[#7a261c] hover:bg-[#933024] border-t-2 border-l-2 border-[#b55548] border-b-2 border-r-2 border-[#2a0a06] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4 text-rose-200 shrink-0" />
                          <span>{t.settings.game.quitWorld}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Difficulty Selector */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2">
                  <div className="text-xs sm:text-sm font-bold text-white">{t.settings.game.difficulty}</div>
                  <div className="grid grid-cols-3 gap-2">
                    {difficultyOptions.map((diff) => {
                      const active = settings.difficulty === diff.id;
                      return (
                        <button
                          key={diff.id}
                          type="button"
                          onClick={() =>
                            handleButtonClick(() => onUpdateSettings({ difficulty: diff.id }))
                          }
                          className={`min-h-[40px] px-2 py-2 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#3c8527] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-200 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                          }`}
                        >
                          {diff.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <BedrockToggle
                  id="setting-btn-show-coords"
                  checked={Boolean(settings.showCoordinates)}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ showCoordinates: !settings.showCoordinates })
                    )
                  }
                  label={t.settings.game.showCoords}
                  description={t.settings.game.showCoordsDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <BedrockToggle
                  checked={autoJump}
                  onChange={() =>
                    handleButtonClick(() => onUpdateSettings({ autoJump: !autoJump }))
                  }
                  label={t.settings.game.autoJump}
                  description={t.settings.game.autoJumpDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                {onOpenTutorial && (
                  <button
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenTutorial();
                      })
                    }
                    className="w-full min-h-[44px] px-4 py-2.5 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-xs sm:text-sm font-bold text-white flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-emerald-300" />
                      <span>{t.settings.game.tutorialManual}</span>
                    </span>
                    <span className="text-emerald-300">{t.common.open}</span>
                  </button>
                )}

                {onOpenCredits && (
                  <button
                    id="setting-btn-credits"
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenCredits();
                      })
                    }
                    className="w-full min-h-[44px] px-4 py-2.5 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-xs sm:text-sm font-bold text-white flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-300" />
                      <span className="text-amber-100">{t.mainMenu.creditsBtn}</span>
                    </span>
                    <span className="text-amber-300">{t.common.open}</span>
                  </button>
                )}

                {/* Download App Card inside Game Settings */}
                <div className="w-full px-4 py-3 bg-[#1e2d24] border-t-2 border-l-2 border-[#4ea168] border-b-2 border-r-2 border-[#0e1c14] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <Download className="h-4 w-4 text-emerald-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white">{t.settings.profile.installAppTitle}</div>
                      <div className="text-[11px] text-emerald-100/80">{tr('支援 Android APK、桌面獨立軟體與離線單人模式')}</div>
                    </div>
                  </div>
                  <PWAInstallButton language={activeLanguage} label={tr('下載 App')} />
                </div>

                {/* Education Edition & Original Version Link Panel */}
                <div className="border-2 border-sky-500/40 bg-[#182230] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-sky-400 shrink-0" />
                      <span className="text-xs sm:text-sm font-bold text-white">
                        {settings.educationMode ? t.settings.game.eduActive : t.settings.game.eduSwitch}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-emerald-300">
                      <Link2 className="h-3 w-3" />
                      <span>{t.settings.game.linkedWorldPrefix}{resolvedLinkedWorld}</span>
                    </span>
                  </div>

                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    {isAdminUser(authUser)
                      ? t.settings.game.scopeAdmin.replace('{email}', ADMIN_EMAIL)
                      : getAccountEditionScope(authUser) === 'education_only'
                      ? t.settings.game.scopeEduOnly
                      : getAccountEditionScope(authUser) === 'guest_education'
                      ? t.settings.game.scopeGuestEdu
                      : !isVerifiedGoogleUser(authUser)
                      ? t.settings.game.scopeGuestAdult
                      : t.settings.game.scopeAdult}
                  </p>

                  <div className="border border-sky-500/30 bg-[#121a24] p-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px]">
                      {isAdminUser(authUser) ? (
                        <div className="text-amber-300 font-bold">
                          {t.settings.game.adminChannel}{authUser?.email}
                        </div>
                      ) : isVerifiedMoeEduUser(authUser) ? (
                        <div className="text-emerald-300 font-bold">
                          {t.settings.game.verifiedEduAccount}{authUser?.email} ({getMoeInstitutionLabel(authUser?.email)})
                        </div>
                      ) : (
                        <div className="text-amber-300 font-bold">
                          {t.settings.game.requireEduDomain}
                        </div>
                      )}
                      {moeAuthError && (
                        <div className="mt-1 text-rose-300 font-semibold">{moeAuthError}</div>
                      )}
                    </div>

                    {onSignInMoeAccount && (
                      <button
                        id="setting-btn-moe-signin"
                        type="button"
                        disabled={isSigningInMoe}
                        onClick={() => handleButtonClick(() => onSignInMoeAccount())}
                        className="min-h-[38px] border border-sky-400/70 bg-sky-800 hover:bg-sky-700 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-60"
                      >
                        {isSigningInMoe
                          ? t.settings.game.verifying
                          : isVerifiedMoeEduUser(authUser)
                          ? t.settings.game.switchEduAccount
                          : t.settings.game.signInEduAccount}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      id="setting-btn-edition-original"
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          if (onRequestSwitchToOriginal) {
                            onClose();
                            onRequestSwitchToOriginal();
                          } else if (canAccessOriginalEdition(authUser)) {
                            onUpdateSettings({ educationMode: false });
                          }
                        })
                      }
                      className={`min-h-[42px] px-3 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                        !settings.educationMode
                          ? 'border-emerald-400 bg-emerald-900/70 text-emerald-100'
                          : canAccessOriginalEdition(authUser)
                          ? 'border-stone-600 bg-[#3a3a3a] text-stone-200 hover:bg-[#4a4a4a]'
                          : 'border-amber-500/50 bg-[#3a2f1d] text-amber-200 hover:bg-[#4a3b22]'
                      }`}
                    >
                      {!settings.educationMode
                        ? t.settings.game.originalActive
                        : canAccessOriginalEdition(authUser)
                        ? t.settings.game.switchToOriginal
                        : t.settings.game.unlockOriginalWithAccount}
                    </button>

                    <button
                      id="setting-btn-edition-education"
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          if (onRequestSwitchToEducation) {
                            onClose();
                            onRequestSwitchToEducation();
                          } else if (canAccessEducationEdition(authUser)) {
                            onUpdateSettings({ educationMode: true });
                          }
                        })
                      }
                      className={`min-h-[42px] px-3 py-2 text-xs font-bold border transition-colors cursor-pointer ${
                        settings.educationMode
                          ? 'border-sky-400 bg-sky-800/80 text-white'
                          : 'border-sky-500/70 bg-[#143d63] text-sky-100 hover:bg-[#1a5285]'
                      }`}
                    >
                      {settings.educationMode
                        ? t.settings.game.eduModeActive
                        : canAccessEducationEdition(authUser)
                        ? t.settings.game.switchToEdu
                        : t.settings.game.switchToEduVerify}
                    </button>
                  </div>

                  {settings.educationMode && canAccessEducationEdition(authUser) && onOpenEducation && (
                    <button
                      id="setting-btn-open-education"
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          onClose();
                          onOpenEducation();
                        })
                      }
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 border-t-2 border-l-2 border-sky-400 border-b-2 border-r-2 border-black bg-[#174670] hover:bg-[#1e5a8f] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      <GraduationCap className="h-4 w-4 text-sky-200" />
                      <span>{t.settings.game.openEduLab}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3.5: ACHIEVEMENTS & UNLOCKED BADGES INSIDE SETTINGS */}
            {activeTab === 'achievements' && (() => {
              const unlockedTotal = ACHIEVEMENTS.filter((a) => Boolean(achState.unlockedAt[a.id])).length;
              const totalCount = ACHIEVEMENTS.length;
              const pct = totalCount > 0 ? Math.round((unlockedTotal / totalCount) * 100) : 0;
              const pinnedList = achState.pinnedBadgeIds
                .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
                .filter((a): a is AchievementDefinition => Boolean(a && achState.unlockedAt[a.id]));
              const previewBadges = [
                ...ACHIEVEMENTS.filter((a) => Boolean(achState.unlockedAt[a.id])),
                ...ACHIEVEMENTS.filter((a) => !achState.unlockedAt[a.id])
              ].slice(0, 6);
              const rarityKeys: AchievementRarity[] = ['bronze', 'silver', 'gold', 'diamond', 'mythic'];

              return (
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                        <Trophy className="h-4 w-4 text-[#fbbf24] shrink-0" />
                        <span>{tr('成就與解鎖徽章殿堂')}</span>
                      </h2>
                      <p className="text-xs text-stone-300 mt-0.5">
                        {tr('記錄冒險、採礦、合成與建造里程碑並收藏榮耀徽章')}
                      </p>
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tabular-nums">
                      <span className="text-stone-200">
                        {tr('徽章收集進度')} ·{' '}
                        <span className="text-[#55ff55]">
                          {tr('已解鎖 {n} / {total} 枚', { n: unlockedTotal, total: totalCount })}
                        </span>
                      </span>
                      <span className="text-[#fbbf24]">{pct}%</span>
                    </div>

                    <div className="h-3 w-full bg-[#111214] border border-black p-0.5">
                      <div
                        className="h-full bg-[#3c8527] transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-stone-300 tabular-nums">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{tr('已建造 {n} 格', { n: achState.stats.blocksPlaced })}</span>
                        <span aria-hidden="true" className="text-stone-500">·</span>
                        <span>{tr('已採礦 {n} 格', { n: achState.stats.blocksMined })}</span>
                        <span aria-hidden="true" className="text-stone-500">·</span>
                        <span>{tr('擊敗生物 {n} 隻', { n: achState.stats.mobsDefeated })}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 border-t border-white/10 text-[11px] font-bold tabular-nums">
                      {rarityKeys.map((r) => {
                        const meta = ACHIEVEMENT_RARITY_META[r];
                        const totalR = ACHIEVEMENTS.filter((a) => a.rarity === r).length;
                        const unlockedR = ACHIEVEMENTS.filter(
                          (a) => a.rarity === r && Boolean(achState.unlockedAt[a.id])
                        ).length;
                        return (
                          <span key={r} className={meta.textClass}>
                            {tr(meta.label)} {unlockedR}/{totalR}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Primary Action Buttons to Open Full Badges Showcase / Milestones List */}
                  {onOpenAchievements && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        id="setting-tab-btn-open-badges"
                        type="button"
                        onClick={() =>
                          handleButtonClick(() => {
                            onClose();
                            onOpenAchievements('badges');
                          })
                        }
                        className="min-h-[46px] px-4 py-2.5 bg-[#c67c10] hover:bg-[#dd8c16] border-t-2 border-l-2 border-[#f7be4a] border-b-2 border-r-2 border-[#5c3602] text-xs sm:text-sm font-black text-white flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Award className="h-4 w-4 shrink-0" />
                        <span>{tr('開啟解鎖徽章畫面')}</span>
                      </button>

                      <button
                        id="setting-tab-btn-open-list"
                        type="button"
                        onClick={() =>
                          handleButtonClick(() => {
                            onClose();
                            onOpenAchievements('list');
                          })
                        }
                        className="min-h-[46px] px-4 py-2.5 bg-[#3c8527] hover:bg-[#499f30] border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612] text-xs sm:text-sm font-black text-white flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ListChecks className="h-4 w-4 shrink-0" />
                        <span>{tr('冒險建造清單')}</span>
                      </button>
                    </div>
                  )}

                  {/* Pinned Badges Preview */}
                  {pinnedList.length > 0 && (
                    <div className="px-3.5 py-3 bg-[#26272a] border border-black space-y-2">
                      <div className="text-xs font-black text-[#ffff55]">
                        {tr('我的榮耀徽章展示欄 (最多釘選 3 枚)')}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {pinnedList.map((badge) => (
                          <div
                            key={badge.id}
                            className="flex items-center gap-2.5 p-2 bg-[#1c1d20] border border-black"
                          >
                            <AchievementBadgeEmblem achievement={badge} unlocked size="xs" />
                            <div className="min-w-0">
                              <div className="text-xs font-black text-amber-200 truncate">
                                {tr(badge.badgeTitle)}
                              </div>
                              <div className="text-[10px] text-stone-400 truncate">
                                {tr(badge.title)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Preview Grid inside Settings */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {previewBadges.map((ach) => {
                      const unlocked = Boolean(achState.unlockedAt[ach.id]);
                      const statProg = achievementManager.getStatProgress(ach);
                      return (
                        <button
                          key={ach.id}
                          type="button"
                          onClick={() =>
                            handleButtonClick(() => {
                              if (onOpenAchievements) {
                                onClose();
                                onOpenAchievements('badges');
                              }
                            })
                          }
                          className={`p-2.5 border-2 text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                            unlocked
                              ? 'border-[#6b5824] bg-[#2a271c] hover:bg-[#332f21]'
                              : 'border-black bg-[#26272a] hover:bg-[#2f3034]'
                          }`}
                        >
                          <AchievementBadgeEmblem achievement={ach} unlocked={unlocked} size="xs" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-black text-white truncate">
                              {tr(ach.badgeTitle)}
                            </div>
                            <div className="text-[10px] text-stone-300 truncate">
                              {unlocked ? (
                                tr(ach.title)
                              ) : statProg ? (
                                <span className="tabular-nums">
                                  {statProg.current}/{statProg.target}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-stone-400">
                                  <Lock className="h-2.5 w-2.5 shrink-0" />
                                  <span>{tr('未解鎖')}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* TAB 4: PROFILE & WORLD BACKUP */}
            {activeTab === 'profile' && (
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white">{t.settings.profile.heading}</h2>

                {/* Editable Player Character Name */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                      <Pencil className="h-4 w-4 text-[#ffff55] shrink-0" />
                      <span>{tr('人物名稱')}</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-300 truncate max-w-[160px]">
                      {resolveEffectivePlayerName(authUser)}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300">
                    {tr('自訂你在單人聊天室、主選單與多人世界顯示的人物名稱（最多 20 字元）')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      id="setting-player-name-input"
                      type="text"
                      maxLength={20}
                      value={playerNameDraft}
                      onChange={(e) => setPlayerNameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          soundManager.playButtonClick();
                          const saved = setCustomPlayerName(playerNameDraft);
                          const effective = resolveEffectivePlayerName(authUser);
                          setPlayerNameDraft(effective);
                          onUpdateSettings({ playerName: saved });
                          setNameSavedHint(
                            saved
                              ? tr('✓ 已更新人物名稱：{name}', { name: saved })
                              : tr('已還原預設人物名稱')
                          );
                        }
                      }}
                      placeholder={tr('輸入你的人物名稱')}
                      className="flex-1 min-w-[160px] min-h-[40px] px-3 py-1.5 bg-[#18191b] border-2 border-black text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-[#63b349]"
                    />
                    <button
                      id="setting-player-name-save"
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          const saved = setCustomPlayerName(playerNameDraft);
                          const effective = resolveEffectivePlayerName(authUser);
                          setPlayerNameDraft(effective);
                          onUpdateSettings({ playerName: saved });
                          setNameSavedHint(
                            saved
                              ? tr('✓ 已更新人物名稱：{name}', { name: saved })
                              : tr('已還原預設人物名稱')
                          );
                        })
                      }
                      className="min-h-[40px] px-3.5 py-2 bg-[#3c8527] hover:bg-[#499f30] border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612] text-xs font-black text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{tr('儲存名稱')}</span>
                    </button>
                    <button
                      id="setting-player-name-reset"
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          setCustomPlayerName('');
                          const fallback = resolveEffectivePlayerName(authUser);
                          setPlayerNameDraft(fallback);
                          onUpdateSettings({ playerName: '' });
                          setNameSavedHint(tr('已還原預設人物名稱'));
                        })
                      }
                      className="min-h-[40px] px-3 py-2 bg-[#4a4b4e] hover:bg-[#5b5d61] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-xs font-bold text-stone-200 flex items-center gap-1 cursor-pointer"
                      title={tr('還原預設')}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{tr('還原預設')}</span>
                    </button>
                  </div>
                  {nameSavedHint && (
                    <div className="text-[11px] font-bold text-emerald-300">{nameSavedHint}</div>
                  )}
                </div>

                {onOpenSkinModal && (
                  <button
                    id="setting-btn-skin"
                    type="button"
                    onClick={() => handleButtonClick(onOpenSkinModal)}
                    className="w-full min-h-[48px] px-4 py-3 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-white font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <User className="h-4 w-4 text-amber-300" />
                      <span>{t.settings.profile.skinPrefix}{tr(currentSkin.name)}</span>
                    </span>
                    <span className="text-emerald-300">{t.settings.profile.changeSkin}</span>
                  </button>
                )}

                {onOpenAchievements && (
                  <button
                    id="setting-btn-achievements"
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenAchievements('badges');
                      })
                    }
                    className="w-full min-h-[48px] px-4 py-3 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-white font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-amber-300" />
                      <span>
                        {t.settings.profile.achievements}
                        {achievementsProgress
                          ? ` (${achievementsProgress.unlocked}/${achievementsProgress.total})`
                          : ''}
                      </span>
                    </span>
                    <span className="text-amber-300">{t.settings.profile.view}</span>
                  </button>
                )}

                {onOpenGoogleAccount && (
                  <button
                    id="setting-btn-google-account"
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenGoogleAccount();
                      })
                    }
                    className={`w-full min-h-[48px] px-4 py-3 border-t-2 border-l-2 border-b-2 border-r-2 text-white font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer ${
                      isVerifiedGoogleUser(authUser)
                        ? 'bg-[#264d32] hover:bg-[#316341] border-[#59b372] border-b-[#132919] border-r-[#132919]'
                        : 'bg-[#48494b] hover:bg-[#585a5c] border-[#737578] border-b-[#1b1c1d] border-r-[#1b1c1d]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <User className="h-4 w-4 text-sky-300" />
                      <span>
                        {isVerifiedGoogleUser(authUser)
                          ? `${t.settings.profile.accountCenterPrefix} (${authUser?.displayName || authUser?.email?.split('@')[0] || t.settings.profile.loggedInFallback})`
                          : settings.educationMode
                          ? t.settings.profile.eduSignInCenter
                          : t.settings.profile.googleSignInCenter}
                      </span>
                    </span>
                    <span className="text-sky-300">
                      {isVerifiedGoogleUser(authUser) ? t.settings.profile.manage : t.settings.profile.signIn}
                    </span>
                  </button>
                )}

                {onOpenFriends && (
                  <button
                    id="setting-btn-friends"
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenFriends();
                      })
                    }
                    className="w-full min-h-[48px] px-4 py-3 bg-[#244e4a] hover:bg-[#2d615c] border-t-2 border-l-2 border-[#4ea199] border-b-2 border-r-2 border-[#122624] text-white font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-cyan-300" />
                      <span>{t.settings.profile.friendsSystem}</span>
                      {friendsBadgeCount > 0 && (
                        <span className="bg-rose-600 border border-black px-1.5 py-0.5 text-[10px] font-black text-white tabular-nums">
                          {friendsBadgeCount}
                        </span>
                      )}
                    </span>
                    <span className="text-cyan-200">{t.common.open}</span>
                  </button>
                )}

                {onOpenDrive && (
                  <button
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenDrive();
                      })
                    }
                    className="w-full min-h-[48px] px-4 py-3 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-white font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <HardDrive className="h-4 w-4 text-emerald-300" />
                      <span>{t.settings.profile.cloudDrive}</span>
                    </span>
                    <span className="text-stone-300">{t.common.open}</span>
                  </button>
                )}

                {onOpenMailbox && (
                  <button
                    type="button"
                    onClick={() =>
                      handleButtonClick(() => {
                        onClose();
                        onOpenMailbox();
                      })
                    }
                    className="w-full min-h-[48px] px-4 py-3 bg-[#48494b] hover:bg-[#585a5c] border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d] text-white font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-sky-300" />
                      <span>{t.settings.profile.mailbox}</span>
                    </span>
                    <span className="text-stone-300">{t.common.open}</span>
                  </button>
                )}

                <div className="w-full px-4 py-3 bg-[#1e2d24] border-t-2 border-l-2 border-[#4ea168] border-b-2 border-r-2 border-[#0e1c14] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex items-center gap-2.5">
                    <Download className="h-4 w-4 text-emerald-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white">{t.settings.profile.installAppTitle}</div>
                      <div className="text-[11px] text-emerald-100/80">{t.settings.profile.installAppDesc}</div>
                    </div>
                  </div>
                  <PWAInstallButton language={activeLanguage} label={tr('下載 App')} />
                </div>

                <a
                  id="setting-link-youtube-official"
                  href={OFFICIAL_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundManager.playButtonClick()}
                  title={t.mainMenu.youtubeTitle}
                  className="w-full min-h-[48px] px-4 py-3 bg-[#7f1d1d] hover:bg-[#991b1b] active:bg-[#661414] border-t-2 border-l-2 border-[#f87171] border-b-2 border-r-2 border-[#2a0707] text-white font-bold text-xs sm:text-sm flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Youtube className="h-4 w-4 text-white shrink-0" />
                    <span className="truncate">
                      {t.mainMenu.youtubeBtnPrefix} {OFFICIAL_YOUTUBE_HANDLE}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-rose-100 shrink-0">
                    <span>{t.common.open}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </a>

                <div className="w-full px-4 py-3 bg-[#1f2c38] border-t-2 border-l-2 border-[#3d5b76] border-b-2 border-r-2 border-black space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-sky-200 flex items-center gap-1.5">
                        <Globe className="h-4 w-4 text-sky-300 shrink-0" />
                        <span>{t.settings.profile.publicUrlTitle}</span>
                      </div>
                      <div className="text-[11px] text-sky-100/80 break-all mt-0.5 select-text">
                        {publicWebUrl}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      id="setting-btn-copy-public-url"
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          if (typeof navigator !== 'undefined' && navigator.clipboard) {
                            void navigator.clipboard.writeText(publicWebUrl).then(() => {
                              setCopiedPublicUrl(true);
                              window.setTimeout(() => setCopiedPublicUrl(false), 2200);
                            });
                          }
                        })
                      }
                      className="min-h-[38px] px-3 py-1.5 bg-[#2563eb] hover:bg-[#3b82f6] border-2 border-black text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedPublicUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedPublicUrl ? t.settings.profile.copiedPublicUrl : t.settings.profile.copyPublicUrl}</span>
                    </button>
                    <a
                      href={publicWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3 py-1.5 bg-[#4a4b4e] hover:bg-[#5b5d61] border-2 border-black text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>{t.settings.profile.openPublicUrl}</span>
                    </a>
                  </div>
                </div>

                {!settings.educationMode && (onOpenMarket || !isVerifiedGoogleUser(authUser)) && (
                  !isVerifiedGoogleUser(authUser) ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          onClose();
                          onOpenGoogleAccount?.();
                        })
                      }
                      className="w-full min-h-[48px] px-4 py-3 bg-[#323336] hover:bg-[#3f4044] border-t-2 border-l-2 border-stone-500/70 border-b-2 border-r-2 border-black text-stone-300 font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-amber-300" />
                        <span>{t.settings.profile.marketLocked}</span>
                      </span>
                      <span className="text-amber-300">{t.settings.profile.loginUnlock}</span>
                    </button>
                  ) : onOpenMarket ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleButtonClick(() => {
                          onClose();
                          onOpenMarket();
                        })
                      }
                      className="w-full min-h-[48px] px-4 py-3 bg-[#423315] hover:bg-[#54411b] border-t-2 border-l-2 border-amber-400/70 border-b-2 border-r-2 border-black text-amber-200 font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Coins className="h-4 w-4 text-amber-400" />
                        <span>{t.settings.profile.market}</span>
                      </span>
                      <span className="text-amber-300">{t.settings.profile.go}</span>
                    </button>
                  ) : null
                )}
              </div>
            )}

            {/* TAB 5: VIDEO */}
            {activeTab === 'video' && (
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white">{t.settings.video.heading}</h2>

                {/* Fullscreen Software Mode */}
                <div className="space-y-2">
                  {isStandalone ? (
                    <div className="px-3.5 py-3 bg-[#243d2d] border-t-2 border-l-2 border-[#4ea86d] border-b-2 border-r-2 border-[#122619] flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-xs sm:text-sm font-bold text-emerald-100 flex items-center gap-1.5">
                          <Maximize2 className="h-4 w-4 text-emerald-300 shrink-0" />
                          <span>{tr('全螢幕軟體模式')}</span>
                        </div>
                        <p className="text-[11px] text-emerald-200/80 leading-snug">
                          {tr('目前已以獨立軟體全螢幕視窗執行。')}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 bg-[#3c8527] border border-black text-[11px] font-black text-white shrink-0">
                        {t.common.on}
                      </span>
                    </div>
                  ) : (
                    <BedrockToggle
                      id="setting-btn-fullscreen"
                      checked={isFullscreen}
                      onChange={() => handleButtonClick(() => void toggleFullscreen())}
                      label={tr('全螢幕軟體模式 [F11]')}
                      description={tr('隱藏上方瀏覽器分頁與下方系統工作列，享有獨立應用程式般的沉浸全螢幕體驗。')}
                      onText={t.common.on}
                      offText={t.common.off}
                    />
                  )}

                  {fullscreenErrorKey && (
                    <div className="px-3 py-2 bg-[#3d2e17] border-2 border-amber-400 text-[11px] font-bold text-amber-100 flex items-center justify-between gap-2">
                      <span>{tr(fullscreenErrorKey)}</span>
                      <button
                        type="button"
                        onClick={clearFullscreenError}
                        className="px-2 py-0.5 bg-black/40 hover:bg-black/60 border border-white/25 text-white cursor-pointer shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                {/* Global UI & Button Scale Setting */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {tr('介面按鍵大小縮放 (Button Size)')}
                    </span>
                    <div className="flex items-center gap-2">
                      {isFullscreenLike && (
                        <span className="px-2 py-0.5 bg-[#203d32] border border-emerald-400/60 text-[10px] font-bold text-emerald-200 tabular-nums">
                          {tr('全螢幕等比例 +{pct}%', {
                            pct: Math.round((fullscreenScale - 1) * 100)
                          })}
                        </span>
                      )}
                      <span className="text-xs sm:text-sm font-black text-emerald-300 tabular-nums">
                        {uiButtonScale}%
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-snug">
                    {tr('可自由調整選單、暫停畫面與快捷欄按鍵的整體大小；進入全螢幕時也會自動等比例放大。')}
                  </p>
                  <input
                    id="setting-slider-ui-button-scale"
                    type="range"
                    min="80"
                    max="150"
                    step="5"
                    value={uiButtonScale}
                    onChange={(e) =>
                      onUpdateSettings({ uiButtonScale: Number(e.target.value) })
                    }
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { val: 90, label: tr('小 90%') },
                      { val: 100, label: tr('標準 100%') },
                      { val: 120, label: tr('加大 120%') },
                      { val: 140, label: tr('特大 140%') }
                    ].map((preset) => {
                      const active = uiButtonScale === preset.val;
                      return (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() =>
                            handleButtonClick(() =>
                              onUpdateSettings({ uiButtonScale: preset.val })
                            )
                          }
                          className={`min-h-[38px] px-2 py-1.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#3c8527] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-200 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Camera Perspective */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2">
                  <div className="text-xs sm:text-sm font-bold text-white">{t.settings.video.cameraPerspective}</div>
                  <div className="grid grid-cols-3 gap-2">
                    {viewModeOptions.map((vm) => {
                      const active = (settings.viewMode || 'first_person') === vm.id;
                      return (
                        <button
                          key={vm.id}
                          type="button"
                          onClick={() =>
                            handleButtonClick(() => onUpdateSettings({ viewMode: vm.id }))
                          }
                          className={`min-h-[40px] px-2 py-2 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#3c8527] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-200 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                          }`}
                        >
                          {vm.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Texture Pack Style Selector */}
                {onApplyTexturePack && (
                  <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-white">
                        {tr('方塊材質包樣式 (Texture Pack)')}
                      </span>
                      <span className="text-[11px] font-bold text-amber-300">
                        {TEXTURE_PACKS.find((p) => p.id === (activeTexturePackId || 'classic'))
                          ? tr(TEXTURE_PACKS.find((p) => p.id === (activeTexturePackId || 'classic'))!.name)
                          : 'Classic'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-300 leading-snug">
                      {tr('可即時將全場方塊切換為經典像素、動態卡通動畫版或其他主題材質，無需重啟世界。')}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {TEXTURE_PACKS.map((pack) => {
                        const active = (activeTexturePackId || 'classic') === pack.id;
                        return (
                          <button
                            key={pack.id}
                            type="button"
                            onClick={() => handleButtonClick(() => onApplyTexturePack(pack.id))}
                            className={`min-h-[42px] px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                              active
                                ? 'bg-[#3c8527] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                                : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-200 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                            }`}
                          >
                            <span>{pack.icon}</span>
                            <span className="truncate">{tr(pack.name)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* FOV Slider */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white mb-2">
                    <span>{t.settings.video.fov}</span>
                    <span className="text-emerald-300 tabular-nums">
                      {settings.fov === 75 ? t.settings.video.fovStandard : `${settings.fov}°`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="60"
                    max="105"
                    step="1"
                    value={settings.fov}
                    onChange={(e) => onUpdateSettings({ fov: Number(e.target.value) })}
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                </div>

                {/* Render Distance Selector */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white">
                    <span>{t.settings.video.renderDistance}</span>
                    <span className="text-emerald-300 tabular-nums">
                      {settings.renderDistance} {t.settings.video.chunkUnit}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { dist: 2, label: t.settings.video.renderOptions.d2 },
                      { dist: 3, label: t.settings.video.renderOptions.d3 },
                      { dist: 4, label: t.settings.video.renderOptions.d4 },
                      { dist: 5, label: t.settings.video.renderOptions.d5 },
                      { dist: 6, label: t.settings.video.renderOptions.d6 }
                    ].map((opt) => {
                      const active = settings.renderDistance === opt.dist;
                      return (
                        <button
                          key={opt.dist}
                          type="button"
                          onClick={() =>
                            handleButtonClick(() => onUpdateSettings({ renderDistance: opt.dist }))
                          }
                          className={`min-h-[40px] px-2 py-2 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#3c8527] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-200 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <BedrockToggle
                  checked={settings.viewBobbing !== false}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ viewBobbing: !settings.viewBobbing })
                    )
                  }
                  label={t.settings.video.viewBobbing}
                  description={t.settings.video.viewBobbingDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <BedrockToggle
                  id="setting-btn-clouds"
                  checked={settings.showClouds !== false}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ showClouds: !settings.showClouds })
                    )
                  }
                  label={t.settings.video.clouds}
                  description={t.settings.video.cloudsDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <BedrockToggle
                  checked={settings.shadowsEnabled !== false}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ shadowsEnabled: settings.shadowsEnabled === false })
                    )
                  }
                  label={t.settings.video.shadows}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <BedrockToggle
                  checked={settings.handLightEnabled !== false}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ handLightEnabled: settings.handLightEnabled === false })
                    )
                  }
                  label={t.settings.video.handLight}
                  onText={t.common.on}
                  offText={t.common.off}
                />
              </div>
            )}

            {/* TAB 6: AUDIO & OPENING INTRO */}
            {activeTab === 'audio' && (
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white">{t.settings.audio.heading}</h2>

                {/* Master Volume Slider */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white mb-2">
                    <span className="flex items-center gap-1.5">
                      <Volume2 className="h-4 w-4 text-amber-300" />
                      <span>{t.settings.audio.masterVolume}</span>
                    </span>
                    <span className="text-emerald-300 tabular-nums">
                      {settings.masterVolume === 0 ? t.settings.audio.mute : `${settings.masterVolume}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={settings.masterVolume}
                    onChange={(e) => {
                      const vol = Number(e.target.value);
                      onUpdateSettings({ masterVolume: vol });
                      soundManager.setMasterVolume(vol);
                    }}
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                </div>

                {/* Background Music Toggle */}
                <BedrockToggle
                  id="setting-btn-music-toggle"
                  checked={Boolean(settings.musicEnabled)}
                  onChange={() =>
                    handleButtonClick(() => {
                      const nextState = !settings.musicEnabled;
                      onUpdateSettings({ musicEnabled: nextState });
                      soundManager.setMusicEnabled(nextState);
                    })
                  }
                  label={t.settings.audio.bgm}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                {/* Background Music Volume */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white mb-2">
                    <span className="flex items-center gap-1.5">
                      <Music className="h-4 w-4 text-sky-300" />
                      <span>{t.settings.audio.bgmVolume}</span>
                    </span>
                    <span className="text-emerald-300 tabular-nums">
                      {!settings.musicEnabled || settings.musicVolume === 0
                        ? t.common.off
                        : `${settings.musicVolume}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={settings.musicEnabled ? settings.musicVolume : 0}
                    onChange={(e) => {
                      const vol = Number(e.target.value);
                      const enabled = vol > 0;
                      onUpdateSettings({ musicVolume: vol, musicEnabled: enabled });
                      soundManager.setMusicVolume(vol);
                      soundManager.setMusicEnabled(enabled);
                    }}
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                </div>

                {/* Background Music Track Selector */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                      <Disc3 className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>{tr('背景音樂曲目')}</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-300">
                      {tr(
                        MUSIC_TRACKS.find(
                          (track) => track.id === (settings.musicTrack || 'sakura_garden')
                        )?.title || '和風櫻庭輕音樂'
                      )}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300">
                    {tr('點擊即可試聽並切換背景配樂')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {MUSIC_TRACKS.map((track) => {
                      const isSelected = (settings.musicTrack || 'sakura_garden') === track.id;
                      const isActiveNow = isSelected && Boolean(settings.musicEnabled);
                      return (
                        <button
                          key={track.id}
                          id={`setting-bgm-track-${track.id}`}
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            void soundManager.unlockAudio();
                            soundManager.setMusicEnabled(true);
                            soundManager.setBgmTrack(track.id);
                            onUpdateSettings({ musicTrack: track.id, musicEnabled: true });
                          }}
                          className={`min-h-[54px] px-3 py-2 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#2a5e1c] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#183810]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-100 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black truncate">{tr(track.title)}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-black/40 border border-black/60 text-amber-200 shrink-0">
                                {tr(track.badge)}
                              </span>
                            </div>
                            <div className="text-[10px] text-stone-300 truncate mt-0.5">
                              {tr(track.subtitle)}
                            </div>
                          </div>
                          {isActiveNow && (
                            <span className="text-[10px] font-black text-[#86efac] shrink-0">
                              {tr('播放中')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Studio Intro Enabled Toggle (Default ON) */}
                <BedrockToggle
                  id="setting-btn-studio-intro-enabled"
                  checked={studioIntroEnabled}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ studioIntroEnabled: !studioIntroEnabled })
                    )
                  }
                  label={t.settings.audio.studioIntro}
                  description={t.settings.audio.studioIntroDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                {/* Studio Intro Audio Toggle (Default ON) */}
                <BedrockToggle
                  id="setting-btn-intro-audio"
                  checked={introAudioEnabled}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ introAudioEnabled: !introAudioEnabled })
                    )
                  }
                  label={t.settings.audio.introAudio}
                  description={t.settings.audio.introAudioDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                {/* Opening Studio Intro Color Picker */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs sm:text-sm text-white font-bold">
                      <Palette className="h-4 w-4 text-sky-400" />
                      <span>{t.settings.audio.introColor}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-stone-200 cursor-pointer">
                        <span>{t.settings.audio.customColor}</span>
                        <input
                          type="color"
                          aria-label={t.settings.audio.introColor}
                          value={settings.studioIntroColor || DEFAULT_STUDIO_INTRO_COLOR}
                          onChange={(e) => onUpdateSettings({ studioIntroColor: e.target.value })}
                          className="h-7 w-9 cursor-pointer border border-stone-500 bg-transparent p-0"
                        />
                      </label>
                      {onPreviewStudioIntro && (
                        <button
                          type="button"
                          id="setting-btn-preview-intro"
                          onClick={() =>
                            handleButtonClick(() => {
                              onClose();
                              onPreviewStudioIntro();
                            })
                          }
                          className="flex min-h-[36px] items-center gap-1.5 border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612] bg-[#3c8527] hover:bg-[#499f30] px-3 py-1 text-xs font-bold text-white cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" />
                          <span>{t.settings.audio.previewIntro}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {STUDIO_INTRO_COLOR_PRESETS.map((preset) => {
                      const activeHex = (
                        settings.studioIntroColor || DEFAULT_STUDIO_INTRO_COLOR
                      ).toLowerCase();
                      const isSelected = activeHex === preset.hex.toLowerCase();
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            handleButtonClick(() =>
                              onUpdateSettings({ studioIntroColor: preset.hex })
                            )
                          }
                          className={`flex min-h-[34px] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-emerald-400 bg-[#2c4f22] text-white'
                              : 'border-stone-600 bg-[#252629] text-stone-200 hover:border-stone-400'
                          }`}
                        >
                          <span
                            className="inline-block h-3.5 w-3.5 border border-white/60 shrink-0"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: LANGUAGE SELECTION */}
            {activeTab === 'language' && (
              <div className="space-y-3.5">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <Languages className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>{t.settings.language.heading}</span>
                  </h2>
                  <p className="text-xs text-stone-300 mt-0.5">{t.settings.language.subheading}</p>
                </div>

                {/* Active Language Banner */}
                <div className="px-3.5 py-2.5 bg-[#233820] border-2 border-[#4ea139] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl leading-none" aria-hidden="true">
                      {currentLangOption.flag}
                    </span>
                    <div>
                      <div className="text-[11px] text-emerald-300 font-bold">
                        {t.settings.language.currentLabel}
                      </div>
                      <div className="text-xs sm:text-sm font-black text-white">
                        {currentLangOption.nativeName} · {currentLangOption.region}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-[#3c8527] border border-black text-[11px] font-black text-white">
                    {t.settings.language.liveSyncTip}
                  </span>
                </div>

                {/* Multi-Language Selection Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const isSelected = activeLanguage === lang.id;
                    return (
                      <button
                        key={lang.id}
                        id={`setting-lang-${lang.id}`}
                        type="button"
                        onClick={() =>
                          handleButtonClick(() => onUpdateSettings({ language: lang.id }))
                        }
                        className={`flex items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2c4f22] border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612]'
                            : 'bg-[#313234] hover:bg-[#3c3e41] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                            {lang.flag}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-black text-white truncate">
                                {lang.nativeName}
                              </span>
                              <span className="px-1.5 py-0.5 bg-[#1b1c1e] border border-[#4a4c50] text-[10px] font-bold text-stone-300 shrink-0">
                                {lang.code}
                              </span>
                            </div>
                            <div className="text-[11px] text-stone-300 truncate mt-0.5">
                              {lang.englishName} · {lang.region}
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#3c8527] border border-black text-[11px] font-black text-white shrink-0">
                            <Check className="h-3.5 w-3.5" />
                            <span>{t.settings.language.activeBadge}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 8: DEVELOPER SETTINGS */}
            {activeTab === 'developer' && (
              <div className="space-y-3">
                <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <span>{t.settings.developer.heading}</span>
                </h2>

                <BedrockToggle
                  id="setting-btn-developer-fps"
                  checked={Boolean(settings.showFps)}
                  onChange={() =>
                    handleButtonClick(() =>
                      onUpdateSettings({ showFps: !settings.showFps })
                    )
                  }
                  label={t.settings.developer.showFps}
                  description={t.settings.developer.showFpsDesc}
                  onText={t.common.on}
                  offText={t.common.off}
                />

                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b] space-y-1.5">
                  <div className="text-xs font-bold text-stone-200 flex items-center justify-between">
                    <span>{t.settings.developer.fpsStatusTitle}</span>
                    <span
                      className={`px-2 py-0.5 border border-black text-[11px] font-black ${
                        settings.showFps
                          ? 'bg-[#264d32] text-emerald-300'
                          : 'bg-[#252629] text-stone-400'
                      }`}
                    >
                      {settings.showFps ? t.settings.developer.fpsOn : t.settings.developer.fpsOff}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    {t.settings.developer.fpsLegendPrefix}
                    <span className="text-emerald-300 font-bold">{t.settings.developer.fpsGood}</span> ·{' '}
                    <span className="text-amber-300 font-bold">{t.settings.developer.fpsMid}</span> ·{' '}
                    <span className="text-rose-400 font-bold">{t.settings.developer.fpsHighLoad}</span>.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#37383b] border-t-2 border-[#161719] shrink-0">
          <div>
            {isInWorld && onQuitToMainMenu && (
              <button
                id="settings-btn-footer-quit"
                type="button"
                onClick={() =>
                  handleButtonClick(() => {
                    onClose();
                    onQuitToMainMenu();
                  })
                }
                className="min-h-[42px] px-4 py-2 bg-[#7a261c] hover:bg-[#933024] active:bg-[#5c1b13] border-t-2 border-l-2 border-[#b55548] border-b-2 border-r-2 border-[#2a0a06] text-white font-bold text-xs sm:text-sm tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <LogOut className="h-4 w-4 text-rose-200 shrink-0" />
                <span>{t.settings.saveAndQuit}</span>
              </button>
            )}
          </div>
          <button
            id="settings-btn-done"
            type="button"
            onClick={() => handleButtonClick(onClose)}
            className="min-h-[42px] px-8 py-2 bg-[#3c8527] hover:bg-[#499f30] active:bg-[#2d661d] border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#1e4612] text-white font-bold text-sm tracking-wider transition-colors cursor-pointer"
          >
            {t.common.done}
          </button>
        </div>
      </div>
    </div>
  );
};
