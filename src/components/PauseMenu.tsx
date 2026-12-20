import React, { useEffect, useState, useMemo } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  GraduationCap,
  LogOut,
  Settings as SettingsIcon,
  User,
  UserPlus,
  Send,
  Check,
  Users,
  LogIn,
  Globe,
  Crown,
  Play,
  Lock
} from 'lucide-react';
import { MarketModIconBox, MARKET_MOD_REEL } from './MarketModShowcaseArt';
import { soundManager } from '../game/audio';
import { getSkinById } from '../game/skins';
import { Character3DPreview } from './Character3DPreview';
import {
  FriendshipDoc,
  PlayerProfileDoc,
  isVerifiedGoogleUser
} from '../firebase';
import { isFriendOnlineRecently } from './FriendsModal';
import { PLAYER_NAME_UPDATED_EVENT, resolveEffectivePlayerName } from '../utils/playerName';
import { fitScaleToViewport, useFullscreen } from '../utils/fullscreen';
import { AppLanguage } from '../types';
import { getTranslations } from '../i18n';
import { useTr } from '../i18nContext';

interface PauseMenuProps {
  isOpen?: boolean;
  onResume: () => void;
  onOpenSettings: () => void;
  onOpenMarket?: () => void;
  isGuestMode?: boolean;
  onQuitToMainMenu?: () => void;
  educationMode?: boolean;
  skinId?: string;
  hideCharacterPreview?: boolean;
  authUser?: FirebaseUser | null;
  worldName?: string;
  isMultiplayerActive?: boolean;
  friendships?: FriendshipDoc[];
  friendProfiles?: Record<string, PlayerProfileDoc>;
  onInviteFriend?: (
    friendUid: string,
    friendName: string,
    friendshipId: string
  ) => Promise<void>;
  onOpenFriendsModal?: () => void;
  onOpenLogin?: () => void;
  language?: AppLanguage;
}

const TECH_PRIMARY_BTN =
  'relative overflow-hidden bg-gradient-to-r from-[#059669] via-[#0d9488] to-[#0891b2] hover:from-[#10b981] hover:via-[#14b8a6] hover:to-[#06b6d4] active:brightness-95 border border-emerald-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_0_24px_rgba(16,185,129,0.28)] text-white font-black transition-all duration-150 cursor-pointer active:scale-[0.98]';

const TECH_PANEL_BTN =
  'relative overflow-hidden bg-[#0e1729]/95 hover:bg-[#162540] active:bg-[#0a111f] border border-cyan-400/40 hover:border-cyan-300/85 shadow-[inset_0_1px_0_rgba(103,232,249,0.16),0_6px_18px_rgba(0,0,0,0.45)] text-cyan-50 hover:text-white font-bold transition-all duration-150 cursor-pointer active:scale-[0.98]';

const TECH_QUIT_BTN =
  'relative overflow-hidden bg-[#191321]/95 hover:bg-[#5c1627] active:bg-[#3f0e1a] border border-rose-400/35 hover:border-rose-300/85 shadow-[inset_0_1px_0_rgba(251,113,133,0.14),0_6px_18px_rgba(0,0,0,0.45)] text-rose-100 hover:text-white font-bold transition-all duration-150 cursor-pointer active:scale-[0.98]';

const TechCornerBrackets: React.FC<{ accent?: string }> = ({ accent = 'border-cyan-300' }) => (
  <>
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 ${accent}`}
    />
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 ${accent}`}
    />
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 ${accent}`}
    />
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 ${accent}`}
    />
  </>
);

export const PauseMenu: React.FC<PauseMenuProps> = ({
  isOpen,
  onResume,
  onOpenSettings,
  onOpenMarket,
  isGuestMode = false,
  onQuitToMainMenu,
  educationMode = false,
  skinId = 'steve',
  hideCharacterPreview = false,
  authUser = null,
  worldName = '我的世界',
  isMultiplayerActive = false,
  friendships = [],
  friendProfiles = {},
  onInviteFriend,
  onOpenFriendsModal,
  onOpenLogin,
  language = 'zh-TW'
}) => {
  const { tr } = useTr();
  getTranslations(language);
  const [inviteListExpanded, setInviteListExpanded] = useState(false);
  const [sendingUid, setSendingUid] = useState<string | null>(null);
  const [invitedMap, setInvitedMap] = useState<Record<string, boolean>>({});
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState<string>(() => resolveEffectivePlayerName(authUser));
  const [modReelIndex, setModReelIndex] = useState(0);
  const [marketAnimPhase, setMarketAnimPhase] = useState(false);

  useEffect(() => {
    setPlayerName(resolveEffectivePlayerName(authUser));
  }, [authUser, isOpen]);

  useEffect(() => {
    const syncName = () => setPlayerName(resolveEffectivePlayerName(authUser));
    window.addEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
    window.addEventListener('google_user_updated', syncName);
    return () => {
      window.removeEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
      window.removeEventListener('google_user_updated', syncName);
    };
  }, [authUser]);

  useEffect(() => {
    if (!isOpen) {
      setInviteListExpanded(false);
      setInviteError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen === false || educationMode) return;
    const motionTimer = window.setInterval(() => {
      setMarketAnimPhase((prev) => !prev);
    }, 850);
    const reelTimer = window.setInterval(() => {
      setModReelIndex((prev) => (prev + 1) % MARKET_MOD_REEL.length);
    }, 2400);
    return () => {
      window.clearInterval(motionTimer);
      window.clearInterval(reelTimer);
    };
  }, [isOpen, educationMode]);

  useEffect(() => {
    if (isOpen === false) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        soundManager.playButtonClick();
        onResume();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onResume]);

  const isSignedIn = isVerifiedGoogleUser(authUser);

  const acceptedFriends = useMemo(() => {
    if (!authUser) return [];
    return friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => {
        const isRequester = f.requesterUid === authUser.uid;
        const friendUid = isRequester ? f.recipientUid : f.requesterUid;
        const fallbackName = isRequester ? f.recipientName : f.requesterName;
        const fallbackSkin = isRequester ? f.recipientSkinId : f.requesterSkinId;
        const profile = friendProfiles[friendUid];
        return {
          friendshipId: f.id,
          friendUid,
          name: profile?.displayName || fallbackName,
          skinId: profile?.skinId || fallbackSkin,
          online: isFriendOnlineRecently(profile),
          worldLabel: profile?.activeWorldName || ''
        };
      })
      .sort((a, b) => Number(b.online) - Number(a.online));
  }, [friendships, friendProfiles, authUser]);

  const onlineFriendsCount = useMemo(
    () => acceptedFriends.filter((f) => f.online).length,
    [acceptedFriends]
  );

  const { uiScale, viewport } = useFullscreen();

  if (isOpen !== undefined && !isOpen) return null;

  const handleAction = (cb?: () => void) => {
    if (!cb) return;
    soundManager.playButtonClick();
    cb();
  };

  const handleSendInvite = async (
    friendUid: string,
    friendName: string,
    friendshipId: string
  ) => {
    if (!onInviteFriend) return;
    soundManager.playButtonClick();
    setSendingUid(friendUid);
    setInviteError(null);
    try {
      await onInviteFriend(friendUid, friendName, friendshipId);
      setInvitedMap((prev) => ({ ...prev, [friendUid]: true }));
    } catch (err) {
      setInviteError(err instanceof Error ? tr(err.message) : tr('邀請失敗，請稍後再試'));
    } finally {
      setSendingUid(null);
    }
  };

  const currentSkin = getSkinById(skinId);
  const isWideLayout = viewport.width >= 768;
  const headerScale = fitScaleToViewport(
    Math.min(uiScale, 1.3),
    viewport.width,
    viewport.height,
    920,
    90,
    32,
    0
  );
  const centerScale = isWideLayout
    ? fitScaleToViewport(uiScale, viewport.width, viewport.height, 920, 520, 40, 150)
    : Math.min(1.14, Math.max(0.84, uiScale));

  return (
    <div
      id="game-pause-screen"
      className="fixed inset-0 z-50 bg-[#050912]/86 pause-tech-grid backdrop-blur-md flex flex-col justify-between select-none p-4 sm:p-6 pt-safe pb-safe overflow-y-auto font-mono text-cyan-50"
    >
      {/* Holographic Ambient Layers */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 pause-tech-radial" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 pause-tech-scanline" />

      {/* Top Sci-Fi Header Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 bg-[#09101f]/90 border border-cyan-400/35 px-4 py-2.5 shadow-[0_0_24px_rgba(6,182,212,0.14)] shrink-0">
        <TechCornerBrackets />
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0"
          style={
            headerScale !== 1
              ? { transform: `scale(${headerScale})`, transformOrigin: 'left center' }
              : undefined
          }
        >
          <h1
            id="pause-menu-title"
            className="text-lg sm:text-xl font-black text-cyan-100 tracking-widest drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]"
          >
            {educationMode ? tr('遊戲選單 · 教育版') : tr('遊戲選單')}
          </h1>
          <span aria-hidden="true" className="text-cyan-500/60 hidden sm:inline">·</span>
          <span className="text-xs sm:text-sm font-bold text-amber-300 truncate max-w-[260px]">
            {tr(worldName)}
          </span>
          {educationMode && (
            <>
              <span aria-hidden="true" className="text-cyan-500/60">·</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-200">
                <GraduationCap className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                <span>Education Edition</span>
              </span>
            </>
          )}
        </div>

        <div
          className="flex items-center gap-3 shrink-0"
          style={
            headerScale !== 1
              ? { transform: `scale(${headerScale})`, transformOrigin: 'right center' }
              : undefined
          }
        >
          <div className="text-xs font-bold text-cyan-200/80 whitespace-nowrap">
            {tr('按 [ESC] 繼續遊戲')}
          </div>
        </div>
      </header>

      {/* Centered Sci-Fi Tactical Cluster: Left = Squad, Center = Core Action Buttons, Right = 3D Character */}
      <div
        className="relative z-10 w-full md:w-fit max-w-[980px] mx-auto mt-auto mb-2 sm:mb-5 pt-6 sm:pt-12 pb-2 flex flex-col md:flex-row items-center md:items-end justify-center gap-4 md:gap-6 lg:gap-7"
        style={
          isWideLayout && centerScale !== 1
            ? { transform: `scale(${centerScale})`, transformOrigin: 'bottom center' }
            : undefined
        }
      >
        {/* Left Column: World & Squad Console */}
        <aside className="order-2 md:order-1 relative w-full max-w-[320px] md:w-[276px] bg-[#0a1220]/92 border border-cyan-400/35 backdrop-blur-md shadow-[0_0_28px_rgba(6,182,212,0.12)] p-4 flex flex-col gap-3 shrink-0">
          <TechCornerBrackets />

          {/* World Info Header */}
          <div className="border-b border-cyan-400/20 pb-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-black text-cyan-100 flex items-center gap-1.5 min-w-0">
                <Globe className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="truncate">{tr(worldName)}</span>
              </span>
              <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                {isMultiplayerActive ? tr('多人房間中') : tr('單人世界')}
              </span>
            </div>
            <div className="text-[11px] text-cyan-200/70 truncate">
              {tr('目前外觀：{skin}', { skin: tr(currentSkin.name) })}
            </div>
          </div>

          {/* Active Players List (Host / Local Player) */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-cyan-200/85">
              {tr('目前在世界中的玩家')}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#060c18] border border-cyan-400/25">
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="text-xs font-bold text-white truncate">{playerName}</span>
              </div>
              <span className="text-[10px] font-bold text-amber-300 shrink-0">
                {tr('房主')}
              </span>
            </div>
          </div>

          {/* Invite Action & Friends Drawer */}
          <div className="space-y-2 pt-2 border-t border-cyan-400/20">
            <button
              id="pause-btn-invite-friends"
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                setInviteListExpanded((prev) => !prev);
              }}
              className="relative overflow-hidden w-full min-h-[58px] flex items-center justify-between gap-2 px-4 py-3.5 bg-gradient-to-r from-[#0e4a6e] to-[#0b6884] hover:from-[#13608f] hover:to-[#0f81a3] active:brightness-95 border border-cyan-300/70 text-xs sm:text-sm font-black text-white shadow-[0_0_16px_rgba(6,182,212,0.2)] cursor-pointer transition-all"
            >
              <TechCornerBrackets accent="border-cyan-200" />
              <span className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-cyan-200 shrink-0" />
                <span>{tr('邀請加入遊戲')}</span>
              </span>
              {isSignedIn && acceptedFriends.length > 0 && (
                <span className="px-2 py-0.5 bg-[#050b16]/85 border border-cyan-300/50 text-[11px] text-emerald-300 tabular-nums shrink-0">
                  {onlineFriendsCount}/{acceptedFriends.length}
                </span>
              )}
            </button>

            {inviteListExpanded && (
              <div
                id="pause-invite-popover"
                className="bg-[#060b16] border border-cyan-400/30 p-2.5 space-y-2"
              >
                {!isSignedIn ? (
                  <div className="text-center space-y-2 py-1">
                    <div className="text-[11px] text-cyan-100/80 leading-relaxed">
                      {tr('需先登入 Google 或教育部帳號，才能新增好友與發送世界邀請。')}
                    </div>
                    {onOpenLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          onOpenLogin();
                        }}
                        className="w-full min-h-[42px] flex items-center justify-center gap-1.5 py-2 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/70 text-xs font-black text-white cursor-pointer"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        <span>{tr('立即登入帳號')}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    {inviteError && (
                      <div className="px-2 py-1.5 bg-rose-950/80 border border-rose-500/50 text-[10px] text-rose-200">
                        {inviteError}
                      </div>
                    )}

                    <div className="max-h-40 overflow-y-auto space-y-1.5">
                      {acceptedFriends.length === 0 ? (
                        <div className="p-2.5 text-center text-[11px] text-cyan-200/70 bg-[#091122] border border-cyan-500/20">
                          {tr('目前還沒有好友，點下方即可輸入帳號新增好友！')}
                        </div>
                      ) : (
                        acceptedFriends.map((f) => {
                          const isSent = Boolean(invitedMap[f.friendUid]);
                          const isSending = sendingUid === f.friendUid;
                          return (
                            <div
                              key={f.friendshipId}
                              className="flex items-center justify-between gap-2 p-2 bg-[#0c162b] border border-cyan-400/25"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">
                                  {f.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate ${
                                    f.online ? 'text-emerald-300' : 'text-cyan-200/55'
                                  }`}
                                >
                                  {f.online
                                    ? f.worldLabel
                                      ? tr('線上 · {label}', { label: tr(f.worldLabel) })
                                      : tr('線上中')
                                    : tr('離線（上線後可看到邀請）')}
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={isSending}
                                onClick={() =>
                                  handleSendInvite(f.friendUid, f.name, f.friendshipId)
                                }
                                className={`flex items-center gap-1 min-h-[36px] px-2.5 py-1 border text-[11px] font-black shrink-0 cursor-pointer ${
                                  isSent
                                    ? 'bg-emerald-800 border-emerald-400 text-emerald-100'
                                    : 'bg-cyan-700 hover:bg-cyan-600 border-cyan-300/70 text-white'
                                }`}
                              >
                                {isSent ? (
                                  <>
                                    <Check className="h-3 w-3" />
                                    <span>{tr('已邀請')}</span>
                                  </>
                                ) : (
                                  <>
                                    <Send className="h-3 w-3" />
                                    <span>{isSending ? tr('發送中') : tr('邀請')}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {onOpenFriendsModal && (
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          onOpenFriendsModal();
                        }}
                        className="w-full min-h-[40px] flex items-center justify-center gap-1.5 py-2 bg-[#111c33] hover:bg-[#1a2b4d] border border-cyan-400/40 text-xs font-bold text-cyan-100 cursor-pointer"
                      >
                        <Users className="h-3.5 w-3.5 text-cyan-300" />
                        <span>{tr('新增 / 管理好友名單')}</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Center Column: Primary Action Buttons Strictly Centered */}
        <div
          className="order-1 md:order-2 w-full max-w-[340px] md:w-[310px] flex flex-col gap-3.5 shrink-0"
          style={
            !isWideLayout && centerScale !== 1
              ? { transform: `scale(${centerScale})`, transformOrigin: 'top center' }
              : undefined
          }
        >
          <button
            id="pause-btn-resume"
            type="button"
            onClick={() => handleAction(onResume)}
            className={`w-full min-h-[72px] sm:min-h-[76px] py-4 px-6 flex items-center justify-center gap-3 text-base sm:text-lg tracking-widest whitespace-nowrap ${TECH_PRIMARY_BTN}`}
          >
            <TechCornerBrackets accent="border-emerald-200" />
            <Play className="h-5 w-5 fill-current shrink-0" />
            <span>{tr('回到遊戲')}</span>
          </button>

          <button
            id="pause-btn-settings"
            type="button"
            onClick={() => handleAction(onOpenSettings)}
            className={`w-full min-h-[68px] sm:min-h-[72px] py-4 px-6 flex items-center justify-center gap-3 text-base sm:text-lg tracking-widest whitespace-nowrap ${TECH_PANEL_BTN}`}
          >
            <TechCornerBrackets />
            <SettingsIcon className="h-5 w-5 text-cyan-300 shrink-0" />
            <span>{tr('設定')}</span>
          </button>

          {!educationMode && onOpenMarket && (() => {
            const currentModSlide = MARKET_MOD_REEL[modReelIndex % MARKET_MOD_REEL.length];
            return (
              <button
                id="pause-btn-market"
                type="button"
                onClick={() => handleAction(onOpenMarket)}
                className={`group w-full min-h-[74px] sm:min-h-[78px] py-3 px-3.5 flex items-center justify-between gap-2.5 tracking-wider relative overflow-hidden transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                  isGuestMode
                    ? 'bg-[#1a1d24]/95 hover:bg-[#232833] border border-amber-400/40 text-stone-300 font-bold'
                    : 'bg-gradient-to-r from-[#784408]/95 via-[#a66310]/95 to-[#b87314]/95 hover:from-[#8f520a] hover:via-[#bc7114] hover:to-[#cf861f] border border-amber-300/85 shadow-[inset_0_1px_0_rgba(255,244,179,0.38),0_0_22px_rgba(245,158,11,0.28)] text-[#fff6cc] font-black'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${currentModSlide.tintClass} opacity-65 transition-opacity duration-500`}
                />
                {!isGuestMode && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-100/20 to-transparent animate-mkt-sheen-sweep"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] border border-amber-200/20"
                />
                <TechCornerBrackets accent={isGuestMode ? 'border-amber-300/60' : 'border-amber-200'} />

                {/* Left Framed Mod Pedestal */}
                <span
                  className={`relative z-10 flex h-12 w-12 items-center justify-center shrink-0 overflow-hidden bg-[#0c0e14]/90 p-0.5 border border-amber-300/55 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)] ${
                    marketAnimPhase ? 'scale-[1.03]' : 'scale-100'
                  } transition-transform duration-500 ease-out`}
                >
                  <MarketModIconBox
                    modId={currentModSlide.modId}
                    isActive={!isGuestMode}
                    className="w-full h-full"
                  />
                </span>

                {/* Center Label + Recessed Mod Showcase Ticker */}
                <span className="relative z-10 flex-1 min-w-0 flex flex-col items-start text-left">
                  <span className="flex items-center gap-1.5 w-full">
                    {isGuestMode ? (
                      <Lock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    ) : (
                      <span className="inline-block h-2 w-2 bg-emerald-400 border border-emerald-100/80 rotate-45 shrink-0" />
                    )}
                    <span
                      className={`truncate ${
                        isGuestMode
                          ? 'text-xs sm:text-sm tracking-wide'
                          : 'text-sm sm:text-base tracking-widest'
                      }`}
                    >
                      {isGuestMode ? tr('方塊市集（需登入）') : tr('方塊市集')}
                    </span>
                  </span>

                  <span className="mt-1 h-5 w-full overflow-hidden block bg-black/40 border border-black/50 px-1.5">
                    <span
                      className="flex flex-col transition-transform duration-500 ease-in-out"
                      style={{ transform: `translateY(-${modReelIndex * 18}px)` }}
                    >
                      {MARKET_MOD_REEL.map((mod) => (
                        <span
                          key={mod.modId}
                          className="h-[18px] leading-[18px] flex items-center gap-1.5 text-[10px] font-bold tracking-normal text-[#fef08a] truncate"
                        >
                          <span
                            className="inline-block h-1.5 w-1.5 shrink-0 border border-black/60"
                            style={{ backgroundColor: mod.accentHex }}
                          />
                          <span className="truncate">{tr(mod.labelKey)}</span>
                        </span>
                      ))}
                    </span>
                  </span>
                </span>

                {/* Right Slide Indicator */}
                <span className="relative z-10 flex flex-col items-end justify-center gap-1 shrink-0 pl-1">
                  <span className="text-[10px] font-black text-[#fef08a]/95 tabular-nums leading-none">
                    {modReelIndex + 1}/{MARKET_MOD_REEL.length}
                  </span>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, dotIdx) => {
                      const activeDot = dotIdx === modReelIndex % 5;
                      return (
                        <span
                          key={dotIdx}
                          className={`h-1 transition-all duration-300 ${
                            activeDot
                              ? 'w-2.5 bg-[#fef08a]'
                              : 'w-1 bg-white/35'
                          }`}
                        />
                      );
                    })}
                  </span>
                </span>
              </button>
            );
          })()}

          {onQuitToMainMenu && (
            <button
              id="pause-btn-quit"
              type="button"
              onClick={() => handleAction(onQuitToMainMenu)}
              className={`w-full min-h-[68px] sm:min-h-[72px] py-4 px-6 flex items-center justify-center gap-3 text-base sm:text-lg tracking-widest whitespace-nowrap ${TECH_QUIT_BTN}`}
            >
              <TechCornerBrackets accent="border-rose-300/80" />
              <LogOut className="h-5 w-5 text-rose-200 shrink-0" />
              <span>{tr('儲存並退出')}</span>
            </button>
          )}
        </div>

        {/* Right Column: Holographic 3D Character Bay on the Right */}
        <div className="order-3 md:translate-y-2 relative flex flex-col items-center justify-center shrink-0 gap-3 px-4 py-3.5 bg-[#08101f]/75 border border-cyan-400/35 shadow-[0_0_32px_rgba(6,182,212,0.16)] backdrop-blur-sm">
          <TechCornerBrackets />

          <div className="border border-cyan-400/55 bg-[#050b16]/95 px-4 py-1 text-xs sm:text-sm font-black text-cyan-200 tracking-wider max-w-[260px] truncate shadow-[0_0_12px_rgba(6,182,212,0.2)]">
            {playerName}
          </div>

          <div className="relative flex items-center justify-center">
            {!hideCharacterPreview ? (
              <Character3DPreview skinId={skinId} />
            ) : (
              <div className="w-[240px] h-[280px] sm:w-[270px] sm:h-[310px] flex flex-col items-center justify-center border border-cyan-400/25 bg-[#0a1324]/85 text-center px-4">
                <User className="h-10 w-10 text-cyan-300 mb-2" />
                <div className="text-sm font-black text-cyan-200">{tr(currentSkin.name)}</div>
                <div className="text-xs text-cyan-200/70 mt-1">{tr('人物外觀預覽中')}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Quiet Footer Hint */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-center pt-2.5 border-t border-cyan-400/20 shrink-0">
        <div className="text-xs text-cyan-200/75 tracking-wide text-center pb-1">
          {tr('遊戲已暫停 · 更衣室、成就、信箱、全螢幕與合成表可於「設定」或背包開啟')}
        </div>
      </footer>
    </div>
  );
};
