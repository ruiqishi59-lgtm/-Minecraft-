import React, { useState, useEffect, useMemo } from 'react';
import { User } from 'firebase/auth';
import {
  Users,
  UserPlus,
  Search,
  Copy,
  Check,
  X,
  Send,
  LogIn,
  Trash2,
  Mail,
  Sparkles,
  Play,
  Globe,
  Clock
} from 'lucide-react';
import {
  AccountLookupResult,
  FriendshipDoc,
  PlayerProfileDoc,
  WorldInviteDoc,
  acceptFriendRequest,
  computeFriendCode,
  isVerifiedGoogleUser,
  lookupAccountForFriend,
  removeOrDeclineFriendship,
  respondToWorldInvite,
  sendFriendRequest
} from '../firebase';
import { RemotePlayer } from '../types';
import { getSkinById } from '../game/skins';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';

interface FriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  authUser: User | null;
  skinId: string;
  friendships: FriendshipDoc[];
  friendProfiles: Record<string, PlayerProfileDoc>;
  incomingInvites: WorldInviteDoc[];
  isInWorld: boolean;
  currentWorldName?: string;
  remotePlayers?: RemotePlayer[];
  onOpenLogin: () => void;
  onInviteFriendToWorld: (friendUid: string, friendName: string, friendshipId: string) => Promise<void>;
  onAcceptWorldInvite: (invite: WorldInviteDoc) => void;
  onJoinFriendRoom: (profile: PlayerProfileDoc) => void;
}

export function isFriendOnlineRecently(profile?: PlayerProfileDoc): boolean {
  if (!profile || !profile.isOnline) return false;
  return Date.now() - (profile.updatedAtMs || 0) < 180_000;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  isOpen,
  onClose,
  authUser,
  skinId,
  friendships,
  friendProfiles,
  incomingInvites,
  isInWorld,
  currentWorldName,
  remotePlayers = [],
  onOpenLogin,
  onInviteFriendToWorld,
  onAcceptWorldInvite,
  onJoinFriendRoom
}) => {
  const { tr } = useTr();
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'invites'>('friends');
  const [myFriendCode, setMyFriendCode] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<AccountLookupResult | null>(null);
  const [searchFeedback, setSearchFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [invitedFriendIds, setInvitedFriendIds] = useState<Record<string, boolean>>({});

  const isSignedIn = isVerifiedGoogleUser(authUser);

  useEffect(() => {
    if (!isOpen || !authUser || !isSignedIn) {
      setMyFriendCode('');
      return;
    }
    let mounted = true;
    computeFriendCode(authUser.uid).then((code) => {
      if (mounted) setMyFriendCode(code);
    });
    return () => {
      mounted = false;
    };
  }, [isOpen, authUser, isSignedIn]);

  useEffect(() => {
    if (isOpen && incomingInvites.length > 0) {
      setActiveTab('invites');
    }
  }, [isOpen, incomingInvites.length]);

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
          friendship: f,
          friendUid,
          name: profile?.displayName || fallbackName,
          skinId: profile?.skinId || fallbackSkin,
          profile,
          online: isFriendOnlineRecently(profile)
        };
      })
      .sort((a, b) => Number(b.online) - Number(a.online));
  }, [friendships, friendProfiles, authUser]);

  const incomingRequests = useMemo(() => {
    if (!authUser) return [];
    return friendships.filter((f) => f.status === 'pending' && f.recipientUid === authUser.uid);
  }, [friendships, authUser]);

  const outgoingRequests = useMemo(() => {
    if (!authUser) return [];
    return friendships.filter((f) => f.status === 'pending' && f.requesterUid === authUser.uid);
  }, [friendships, authUser]);

  const roomLoggedInCandidates = useMemo(() => {
    if (!authUser) return [];
    const knownUids = new Set<string>([authUser.uid]);
    friendships.forEach((f) => {
      knownUids.add(f.userA);
      knownUids.add(f.userB);
    });
    const seen = new Set<string>();
    return remotePlayers.filter((rp) => {
      if (!rp.firebaseUid || knownUids.has(rp.firebaseUid) || seen.has(rp.firebaseUid)) return false;
      seen.add(rp.firebaseUid);
      return true;
    });
  }, [remotePlayers, friendships, authUser]);

  if (!isOpen) return null;

  const handleCopyCode = async () => {
    if (!myFriendCode) return;
    soundManager.playButtonClick();
    try {
      await navigator.clipboard.writeText(myFriendCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setSearchFeedback({ type: 'ok', text: tr('您的好友代碼為：{code}', { code: myFriendCode }) });
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser || !isSignedIn || !searchInput.trim()) return;
    soundManager.playButtonClick();
    setIsSearching(true);
    setSearchResult(null);
    setSearchFeedback(null);

    try {
      const found = await lookupAccountForFriend(authUser, searchInput.trim());
      if (!found) {
        setSearchFeedback({
          type: 'err',
          text: tr('找不到符合此帳號 Email 或好友代碼的玩家（對方須先登入一次遊戲帳號）。')
        });
      } else if (found.uid === authUser.uid) {
        setSearchFeedback({ type: 'err', text: tr('這是您自己的帳號喔！') });
      } else {
        setSearchResult(found);
      }
    } catch (err) {
      setSearchFeedback({
        type: 'err',
        text: err instanceof Error ? tr(err.message) : tr('搜尋帳號時發生錯誤')
      });
    } finally {
      setIsSearching(false);
    }
  };

  const getExistingRelation = (targetUid: string): FriendshipDoc | undefined => {
    return friendships.find((f) => f.userA === targetUid || f.userB === targetUid);
  };

  const handleSendRequest = async (target: { uid: string; displayName: string; skinId?: string }) => {
    if (!authUser || !isSignedIn) return;
    soundManager.playButtonClick();
    setBusyId(target.uid);
    setSearchFeedback(null);

    try {
      await sendFriendRequest(authUser, target, skinId);
      setSearchFeedback({ type: 'ok', text: tr('已對「{name}」送出好友邀請！', { name: target.displayName }) });
      setSearchResult(null);
      setSearchInput('');
    } catch (err) {
      setSearchFeedback({
        type: 'err',
        text: err instanceof Error ? tr(err.message) : tr('無法送出好友邀請，請稍後再試')
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleAcceptRequest = async (f: FriendshipDoc) => {
    if (!authUser || !isSignedIn) return;
    soundManager.playCraftSuccess();
    setBusyId(f.id);
    try {
      await acceptFriendRequest(authUser, f.id, skinId);
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveFriendship = async (friendshipId: string) => {
    if (!authUser || !isSignedIn) return;
    soundManager.playButtonClick();
    setBusyId(friendshipId);
    try {
      await removeOrDeclineFriendship(authUser, friendshipId);
    } finally {
      setBusyId(null);
    }
  };

  const handleInviteFriend = async (friendUid: string, friendName: string, friendshipId: string) => {
    soundManager.playButtonClick();
    setBusyId(friendUid);
    try {
      await onInviteFriendToWorld(friendUid, friendName, friendshipId);
      setInvitedFriendIds((prev) => ({ ...prev, [friendUid]: true }));
      setSearchFeedback({ type: 'ok', text: tr('已邀請「{name}」進入您的世界！', { name: friendName }) });
    } catch (err) {
      setSearchFeedback({
        type: 'err',
        text: err instanceof Error ? tr(err.message) : tr('發送世界邀請失敗')
      });
    } finally {
      setBusyId(null);
    }
  };

  const searchRelation = searchResult ? getExistingRelation(searchResult.uid) : undefined;

  return (
    <div
      id="friends-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 sm:p-6 font-mono text-white"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-none border-4 border-black bg-[#262729] shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_2px_2px_0_#4a4c50]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-[#1b1c1e] border-b-2 border-black">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 flex items-center justify-center bg-[#2e6f40] border-2 border-black shadow-[inset_2px_2px_0_#59b372]">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-wider text-white truncate">
                {tr('帳號好友中心 & 世界邀請')}
              </h2>
              <p className="text-[11px] text-stone-400 truncate">
                {tr('與已登入 Google / 教育版帳號的玩家互加好友、查看上線狀態並邀請同遊')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="p-2 bg-[#4a4b4e] hover:bg-[#5c5e62] border-2 border-black text-stone-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {!isSignedIn || !authUser ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4">
            <div className="h-16 w-16 flex items-center justify-center bg-[#1f2937] border-2 border-black text-sky-300">
              <LogIn className="h-8 w-8" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h3 className="text-lg font-black text-white">{tr('需先登入帳號才能使用好友功能')}</h3>
              <p className="text-xs text-stone-300 leading-relaxed">
                {tr('好友系統會連結您的 Google 或教育部帳號，安全保存好友名單、顯示好友是否在線上，並讓您在世界暫停選單中即時邀請好友加入您的世界！')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
                onOpenLogin();
              }}
              className="px-6 py-3 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4612] text-sm font-black tracking-wider text-white cursor-pointer"
            >
              {tr('🔐 立即登入帳號')}
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* My Account & Shareable Friend Code Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[#1c1d1f] border-2 border-black">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 border-2 border-black shrink-0 flex items-center justify-center text-sm font-black"
                  style={{ backgroundColor: getSkinById(skinId).shirtColor }}
                >
                  {(authUser.displayName || tr('玩'))[0]}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black text-emerald-300 truncate">
                    {authUser.displayName || authUser.email?.split('@')[0]}
                  </div>
                  <div className="text-[11px] text-stone-400 truncate">{authUser.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="px-3 py-1.5 bg-black/70 border border-stone-600 text-xs">
                  <span className="text-stone-400 mr-1.5">{tr('我的好友代碼:')}</span>
                  <span className="font-black text-[#ffff55] tracking-wider">
                    {myFriendCode || tr('計算中...')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={!myFriendCode}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-[#4a4b4e] hover:bg-[#5c5e62] border-2 border-black text-xs font-bold cursor-pointer"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCode ? tr('已複製') : tr('複製')}</span>
                </button>
              </div>
            </div>

            {/* Add Friend Lookup Form */}
            <form onSubmit={handleSearch} className="p-3 bg-[#1e2022] border-2 border-black space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>{tr('新增好友（輸入對方的登入帳號 Email 或好友代碼）')}</span>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={tr('例如 friend@gmail.com 或 RK-1A2B3C')}
                    className="w-full pl-9 pr-3 py-2 bg-black border-2 border-stone-600 focus:border-cyan-400 text-xs sm:text-sm text-white placeholder:text-stone-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !searchInput.trim()}
                  className="px-4 py-2 bg-[#23698c] hover:bg-[#2b7ea8] disabled:opacity-45 border-2 border-black text-xs sm:text-sm font-black text-white shrink-0 cursor-pointer"
                >
                  {isSearching ? tr('搜尋中...') : tr('搜尋帳號')}
                </button>
              </div>

              {searchFeedback && (
                <div
                  className={`px-3 py-1.5 text-xs border ${
                    searchFeedback.type === 'ok'
                      ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
                  }`}
                >
                  {searchFeedback.text}
                </div>
              )}

              {searchResult && (
                <div className="flex items-center justify-between gap-3 p-2.5 bg-stone-900 border border-cyan-500/50">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="h-9 w-9 border-2 border-black shrink-0"
                      style={{ backgroundColor: getSkinById(searchResult.skinId).shirtColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white truncate">{searchResult.displayName}</div>
                      <div className="text-[11px] text-stone-400">
                        {tr('好友代碼:')} <span className="text-[#ffff55]">{searchResult.friendCode}</span> {tr('· 外觀:')} {tr(getSkinById(searchResult.skinId).name)}
                      </div>
                    </div>
                  </div>
                  {searchRelation ? (
                    <span className="px-3 py-1.5 bg-stone-800 border border-stone-600 text-xs text-stone-300 font-bold shrink-0">
                      {searchRelation.status === 'accepted' ? tr('✓ 已是好友') : tr('⏳ 申請待確認中')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === searchResult.uid}
                      onClick={() => handleSendRequest(searchResult)}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black text-xs font-black text-white shrink-0 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>{tr('送出好友邀請')}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Quick Add from Current Multiplayer Room */}
              {roomLoggedInCandidates.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <div className="text-[11px] text-amber-300 font-bold">
                    {tr('🎮 目前房間內的已登入玩家（可直接加好友）：')}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {roomLoggedInCandidates.map((rp) => (
                      <button
                        key={rp.firebaseUid}
                        type="button"
                        disabled={busyId === rp.firebaseUid}
                        onClick={() =>
                          handleSendRequest({
                            uid: rp.firebaseUid!,
                            displayName: rp.name,
                            skinId: rp.skinId
                          })
                        }
                        className="flex items-center gap-1.5 px-2.5 py-1 bg-stone-800 hover:bg-stone-700 border border-amber-500/40 text-xs text-amber-100 cursor-pointer"
                      >
                        <UserPlus className="h-3 w-3 text-emerald-400" />
                        <span>{rp.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>

            {/* Tabs */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setActiveTab('friends');
                }}
                className={`py-2 px-2 border-2 border-black text-xs font-black cursor-pointer ${
                  activeTab === 'friends'
                    ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                    : 'bg-[#3a3b3e] hover:bg-[#4a4c50] text-stone-300'
                }`}
              >
                {tr('我的好友 ({n})', { n: acceptedFriends.length })}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setActiveTab('requests');
                }}
                className={`py-2 px-2 border-2 border-black text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'requests'
                    ? 'bg-[#23698c] text-white shadow-[inset_2px_2px_0_#59b3df]'
                    : 'bg-[#3a3b3e] hover:bg-[#4a4c50] text-stone-300'
                }`}
              >
                <span>{tr('好友申請')}</span>
                {incomingRequests.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-rose-600 text-white text-[10px] border border-black">
                    {incomingRequests.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setActiveTab('invites');
                }}
                className={`py-2 px-2 border-2 border-black text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'invites'
                    ? 'bg-[#b87314] text-white shadow-[inset_2px_2px_0_#f2b441]'
                    : 'bg-[#3a3b3e] hover:bg-[#4a4c50] text-stone-300'
                }`}
              >
                <span>{tr('世界邀請')}</span>
                {incomingInvites.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-rose-600 text-white text-[10px] border border-black animate-pulse">
                    {incomingInvites.length}
                  </span>
                )}
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'friends' && (
              <div className="space-y-2">
                {acceptedFriends.length === 0 ? (
                  <div className="p-6 text-center bg-[#1c1d1f] border-2 border-black text-xs text-stone-400">
                    {tr('尚未新增任何好友。請在上方輸入好友的帳號 Email 或好友代碼傳送邀請！')}
                  </div>
                ) : (
                  acceptedFriends.map((item) => {
                    const joinableRoom =
                      item.online && item.profile && item.profile.activeRoomId.length > 0;
                    return (
                      <div
                        key={item.friendship.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[#1c1d1f] border-2 border-black"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <div
                              className="h-10 w-10 border-2 border-black"
                              style={{ backgroundColor: getSkinById(item.skinId).shirtColor }}
                            />
                            <span
                              className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-black ${
                                item.online ? 'bg-emerald-400' : 'bg-stone-500'
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-white truncate">{item.name}</span>
                              {item.profile?.friendCode && (
                                <span className="text-[10px] px-1.5 py-0.5 bg-stone-800 text-stone-300 border border-stone-700">
                                  {item.profile.friendCode}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-stone-400 truncate">
                              {item.online ? (
                                item.profile?.activeWorldName ? (
                                  <span className="text-emerald-300">
                                    {tr('● 線上中 · 正在遊玩「{name}」', { name: item.profile.activeWorldName })}
                                  </span>
                                ) : (
                                  <span className="text-emerald-300">{tr('● 線上中 · 位於主選單')}</span>
                                )
                              ) : (
                                tr('○ 離線')
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap shrink-0">
                          {isInWorld && (
                            <button
                              type="button"
                              disabled={busyId === item.friendUid}
                              onClick={() =>
                                handleInviteFriend(item.friendUid, item.name, item.friendship.id)
                              }
                              className={`flex items-center gap-1 px-3 py-1.5 border-2 border-black text-xs font-black cursor-pointer ${
                                invitedFriendIds[item.friendUid]
                                  ? 'bg-emerald-800 text-emerald-100'
                                  : 'bg-[#23698c] hover:bg-[#2b7ea8] text-white'
                              }`}
                              title={currentWorldName ? tr('邀請加入「{name}」', { name: currentWorldName }) : tr('邀請進我的世界')}
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>
                                {invitedFriendIds[item.friendUid] ? tr('已邀請') : tr('邀請進世界')}
                              </span>
                            </button>
                          )}

                          {joinableRoom && item.profile && (
                            <button
                              type="button"
                              onClick={() => {
                                soundManager.playButtonClick();
                                onClose();
                                onJoinFriendRoom(item.profile!);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black text-xs font-black text-white cursor-pointer"
                            >
                              <Play className="h-3.5 w-3.5 fill-white" />
                              <span>{tr('加入他的世界')}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busyId === item.friendship.id}
                            onClick={() => handleRemoveFriendship(item.friendship.id)}
                            className="p-1.5 bg-[#6b1b1b] hover:bg-[#8f2626] border-2 border-black text-rose-100 cursor-pointer"
                            title={tr('移除好友')}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'requests' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-cyan-300">
                    {tr('收到的好友申請 ({n})', { n: incomingRequests.length })}
                  </div>
                  {incomingRequests.length === 0 ? (
                    <div className="p-4 text-center bg-[#1c1d1f] border-2 border-black text-xs text-stone-400">
                      {tr('目前沒有待確認的好友申請。')}
                    </div>
                  ) : (
                    incomingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-3 p-3 bg-[#1c1d1f] border-2 border-black"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="h-9 w-9 border-2 border-black shrink-0"
                            style={{ backgroundColor: getSkinById(req.requesterSkinId).shirtColor }}
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-black text-white truncate">
                              {req.requesterName}
                            </div>
                            <div className="text-[11px] text-stone-400">{tr('想將您加入好友名單')}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => handleAcceptRequest(req)}
                            className="px-3 py-1.5 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black text-xs font-black text-white cursor-pointer"
                          >
                            {tr('接受')}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => handleRemoveFriendship(req.id)}
                            className="px-3 py-1.5 bg-[#6b1b1b] hover:bg-[#8f2626] border-2 border-black text-xs font-black text-white cursor-pointer"
                          >
                            {tr('婉拒')}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {outgoingRequests.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="text-xs font-bold text-stone-300">
                      {tr('已送出的申請 ({n})', { n: outgoingRequests.length })}
                    </div>
                    {outgoingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-3 p-2.5 bg-[#1c1d1f] border-2 border-black"
                      >
                        <div className="flex items-center gap-2 text-xs text-stone-300 min-w-0">
                          <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{tr('等待「{name}」接受邀請...', { name: req.recipientName })}</span>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={() => handleRemoveFriendship(req.id)}
                          className="px-2.5 py-1 bg-stone-700 hover:bg-stone-600 border border-black text-[11px] font-bold cursor-pointer shrink-0"
                        >
                          {tr('取消申請')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'invites' && (
              <div className="space-y-2">
                {incomingInvites.length === 0 ? (
                  <div className="p-6 text-center bg-[#1c1d1f] border-2 border-black text-xs text-stone-400">
                    {tr('目前沒有收到好友的世界邀請。當好友在世界暫停選單右上角點擊「邀請好友」時，邀請會即時出現在這裡！')}
                  </div>
                ) : (
                  incomingInvites.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#2a2214] border-2 border-amber-500/70"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 flex items-center justify-center bg-amber-700 border-2 border-black shrink-0">
                          <Sparkles className="h-5 w-5 text-amber-200" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-black text-amber-200 truncate">
                            {tr('{name} 邀請你進入他的世界！', { name: inv.fromName })}
                          </div>
                          <div className="text-[11px] text-stone-300 flex items-center gap-2 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Globe className="h-3 w-3 text-cyan-300" />
                              {inv.worldName}
                            </span>
                            <span>· {inv.gameMode === 'creative' ? tr('創造模式') : tr('生存模式')}</span>
                            {inv.roomCode && <span>{tr('· 房號 {code}', { code: inv.roomCode })}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            onClose();
                            onAcceptWorldInvite(inv);
                          }}
                          className="flex items-center gap-1 px-3.5 py-2 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black text-xs font-black text-white cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" />
                          <span>{tr('立即加入世界')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            void respondToWorldInvite(authUser, inv.id, 'declined');
                          }}
                          className="px-3 py-2 bg-[#6b1b1b] hover:bg-[#8f2626] border-2 border-black text-xs font-black text-white cursor-pointer"
                        >
                          {tr('婉拒')}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
