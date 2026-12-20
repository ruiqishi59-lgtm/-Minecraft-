import React, { useState, useEffect } from 'react';
import {
  Globe,
  Wifi,
  Users,
  Plus,
  Server,
  Play,
  RotateCw,
  User,
  ArrowRight,
  X,
  Compass,
  LogIn
} from 'lucide-react';
import { GameServerInfo } from '../types';
import { getStoredUser, GoogleUserProfile } from '../utils/googleAuth';
import { getCustomPlayerName, GUEST_NAME_KEY } from '../utils/playerName';
import { soundManager } from '../game/audio';
import { translateText, useTr } from '../i18nContext';

export function getMultiplayerDisplayName(): string {
  const custom = getCustomPlayerName();
  if (custom) return custom;
  const user = getStoredUser();
  if (user?.name) return user.name;
  try {
    const existing = localStorage.getItem(GUEST_NAME_KEY);
    if (existing && existing.trim()) return existing;
    const generated = translateText('冒險家_{n}', { n: Math.floor(1000 + Math.random() * 9000) });
    localStorage.setItem(GUEST_NAME_KEY, generated);
    return generated;
  } catch {
    return translateText('冒險家_{n}', { n: Math.floor(1000 + Math.random() * 9000) });
  }
}

interface ServerBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoinServer: (server: GameServerInfo) => void;
  onOpenLoginModal: () => void;
  onSwitchToSingleplayer?: () => void;
  onOpenFriends?: () => void;
  friendsBadgeCount?: number;
}

export const ServerBrowserModal: React.FC<ServerBrowserModalProps> = ({
  isOpen,
  onClose,
  onJoinServer,
  onOpenLoginModal,
  onSwitchToSingleplayer,
  onOpenFriends,
  friendsBadgeCount = 0
}) => {
  const { tr } = useTr();
  const [activeTab, setActiveTab] = useState<'servers' | 'custom' | 'direct'>('servers');
  const [servers, setServers] = useState<GameServerInfo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [googleUser, setGoogleUser] = useState<GoogleUserProfile | null>(getStoredUser());
  const [guestName, setGuestName] = useState<string>(() => getMultiplayerDisplayName());
  const [directCode, setDirectCode] = useState<string>('');
  const [isJoining, setIsJoining] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Custom room form
  const [customName, setCustomName] = useState('');
  const [customDimension, setCustomDimension] = useState<'default' | 'heaven' | 'flat' | 'mountains'>('default');
  const [customGameMode, setCustomGameMode] = useState<'survival' | 'creative'>('survival');
  const [customIsPrivate, setCustomIsPrivate] = useState(false);

  const fetchServers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/servers');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.servers)) {
          setServers(data.servers);
        }
      }
    } catch (e) {
      console.warn('Failed to fetch servers list', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const user = getStoredUser();
    setGoogleUser(user);
    setGuestName(getMultiplayerDisplayName());
    fetchServers();

    const interval = setInterval(fetchServers, 6000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const isLoggedIn = Boolean(googleUser);
  const playerName = googleUser?.name || guestName;

  const handleGuestNameChange = (val: string) => {
    const cleaned = val.slice(0, 20);
    setGuestName(cleaned);
    try {
      if (cleaned.trim()) {
        localStorage.setItem(GUEST_NAME_KEY, cleaned.trim());
      }
    } catch {}
  };

  const handleJoin = (server: GameServerInfo) => {
    soundManager.playButtonClick();
    setIsJoining(true);
    setStatusMessage(tr('正在建立 WebRTC P2P 連線至 {name}...', { name: tr(server.name) }));

    setTimeout(() => {
      setIsJoining(false);
      setStatusMessage(null);
      onJoinServer(server);
    }, 300);
  };

  const handleDirectConnect = () => {
    if (!directCode.trim()) return;

    const code = directCode.trim().toUpperCase();
    const targetServer =
      servers.find(
        (s) => s.roomCode?.toUpperCase() === code || s.id.toLowerCase() === code.toLowerCase()
      ) ||
      ({
        id: code,
        name: tr('連線至房間 [{code}]', { code }),
        ip: `custom.rickie2015.net:25565`,
        motd: tr('私人 WebRTC 多人連線房間'),
        worldType: 'default',
        gameMode: 'survival',
        seed: 88888,
        maxPlayers: 20,
        onlineCount: 1,
        ping: 20,
        roomCode: code,
        icon: '🎮',
        tags: [tr('自訂房間'), 'WebRTC']
      } as GameServerInfo);

    handleJoin(targetServer);
  };

  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('/api/servers/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: customName || tr('{name} 的多人世界', { name: playerName }),
          worldType: customDimension,
          gameMode: customGameMode,
          isPrivate: customIsPrivate,
          creatorName: playerName
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.server) {
          fetchServers();
          handleJoin(data.server);
        }
      }
    } catch (err) {
      console.error('Failed to create server', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md select-none font-mono animate-in fade-in duration-200">
      <div className="relative flex flex-col w-full max-w-4xl h-[92vh] max-h-[720px] rounded-2xl bg-[#1e1e1e] border-2 border-stone-600 shadow-[0_20px_60px_rgba(0,0,0,0.9)] text-white overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#2b2b2b] border-b-2 border-stone-700 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/60 text-emerald-400">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black text-white tracking-wide">
                  {tr('多人連線大廳 (WebRTC P2P)')}
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {tr('WebRTC P2P + WS 信令')}
                </span>
              </div>
              <p className="text-xs text-stone-400">
                {tr('使用 WebRTC 點對點即時同步玩家座標、肢體動作、方塊建造與互動！')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isLoggedIn ? (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-400/40 text-xs text-emerald-200">
                {googleUser?.avatar && (
                  <img
                    src={googleUser.avatar}
                    alt={googleUser.name}
                    className="w-5 h-5 rounded-full object-cover border border-emerald-300"
                  />
                )}
                <span className="font-bold truncate max-w-[120px]">{googleUser?.name}</span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-800 border border-stone-600 text-xs">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => handleGuestNameChange(e.target.value)}
                    placeholder={tr('輸入連線暱稱')}
                    maxLength={20}
                    className="w-24 bg-transparent text-cyan-200 font-bold focus:outline-none"
                  />
                </div>
                <button
                  onClick={onOpenLoginModal}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-xs text-stone-300"
                  title={tr('登入帳號')}
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{tr('登入')}</span>
                </button>
              </div>
            )}

            {onOpenFriends && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  onClose();
                  onOpenFriends();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#23698c] hover:bg-[#2b7ea8] border border-cyan-400/50 text-xs font-bold text-white transition-all cursor-pointer"
              >
                <Users className="h-3.5 w-3.5 text-cyan-200" />
                <span>{tr('好友')}</span>
                {friendsBadgeCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-600 text-[10px] font-black text-white">
                    {friendsBadgeCount}
                  </span>
                )}
              </button>
            )}

            {onSwitchToSingleplayer && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  onClose();
                  onSwitchToSingleplayer();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-600 text-xs font-bold text-stone-200 transition-all cursor-pointer"
              >
                <span>{tr('🌍 切換單人世界')}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-white hover:bg-stone-700 transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#252525] border-b border-stone-700 overflow-x-auto">
          <button
            onClick={() => setActiveTab('servers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all shrink-0 ${
              activeTab === 'servers'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            <Server className="h-4 w-4" />
            <span>{tr('官方伺服器 ({n})', { n: servers.length })}</span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all shrink-0 ${
              activeTab === 'custom'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            <Plus className="h-4 w-4 text-amber-300" />
            <span>{tr('建立多人房間')}</span>
          </button>

          <button
            onClick={() => setActiveTab('direct')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all shrink-0 ${
              activeTab === 'direct'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            <Compass className="h-4 w-4 text-sky-400" />
            <span>{tr('輸入房號加入')}</span>
          </button>

          <div className="ml-auto flex items-center gap-2 shrink-0">
            <button
              onClick={fetchServers}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition-all"
              title={tr('重新整理伺服器狀態')}
            >
              <RotateCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">{tr('刷新')}</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Servers List */}
        {activeTab === 'servers' && (
          <div className="flex-1 p-5 overflow-y-auto space-y-3">
            {servers.map((server) => (
              <div
                key={server.id}
                className="group relative flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-xl bg-stone-900/90 border border-stone-700 hover:border-emerald-500/70 transition-all shadow-md gap-4"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-stone-800 border-2 border-stone-600 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform shadow-inner">
                    {server.icon || '🌲'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-black text-white group-hover:text-emerald-300 transition-colors">
                        {tr(server.name)}
                      </h3>
                      {server.isOfficial && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {tr('官方房間')}
                        </span>
                      )}
                      {server.roomCode && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                          {tr('房號: {code}', { code: server.roomCode })}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700">
                        {server.gameMode === 'creative' ? tr('創造模式') : tr('生存模式')}
                      </span>
                    </div>

                    <p className="text-xs text-stone-300 mt-1 line-clamp-1">
                      {tr(server.motd)}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-stone-400">
                      <span className="font-mono text-stone-500">{server.ip}</span>
                      <span className="flex items-center gap-1 text-emerald-400 font-bold">
                        <Users className="h-3 w-3" />
                        <span>{tr('{cur} / {max} 人在線', { cur: server.onlineCount, max: server.maxPlayers })}</span>
                      </span>
                      <span className="flex items-center gap-1 text-cyan-400">
                        <Wifi className="h-3 w-3" />
                        <span>{server.ping} ms</span>
                      </span>
                      {server.tags &&
                        server.tags.map((tag, i) => (
                          <span key={i} className="text-stone-500 hidden sm:inline">
                            #{tr(tag)}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-auto flex items-center justify-end shrink-0">
                  <button
                    onClick={() => handleJoin(server)}
                    disabled={isJoining}
                    className="flex items-center justify-center gap-2 w-full md:w-auto px-5 py-2.5 rounded-lg font-bold text-xs tracking-wider transition-all shadow-lg active:scale-95 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current text-white" />
                    <span>{tr('進入房間')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Create Custom Room */}
        {activeTab === 'custom' && (
          <form onSubmit={handleCreateServer} className="flex-1 p-6 overflow-y-auto space-y-5">
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200">
              <span className="font-bold text-emerald-300">{tr('💡 即時開房：')}</span>
              {tr('建立專屬多人冒險房間並產生房間代碼（如 ROOM-8888），把房號分享給朋友即可透過 WebRTC 點對點即時同步位置與互動！')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  {tr('房間名稱 (Room Name)')}
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={tr('例如：我們的秘密空島家園')}
                  className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  {tr('世界維度 (World Dimension)')}
                </label>
                <select
                  value={customDimension}
                  onChange={(e) => setCustomDimension(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  <option value="default">{tr('🌲 預設主世界 (森林/村落/礦洞)')}</option>
                  <option value="heaven">{tr('☁️ 天堂以太世界 (浮島/水晶雲海)')}</option>
                  <option value="mountains">{tr('🏔️ 高聳山脈 (懸崖峭壁/綠寶石)')}</option>
                  <option value="flat">{tr('🟩 超平坦平原 (純淨建築畫布)')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  {tr('遊戲模式 (Game Mode)')}
                </label>
                <select
                  value={customGameMode}
                  onChange={(e) => setCustomGameMode(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  <option value="survival">{tr('⛏️ 生存模式 (血量飢餓、挖礦互動、切磋競技)')}</option>
                  <option value="creative">{tr('💎 創造模式 (無限方塊、自由飛行、共建奇蹟)')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">
                  {tr('公開權限 (Privacy)')}
                </label>
                <select
                  value={customIsPrivate ? 'private' : 'public'}
                  onChange={(e) => setCustomIsPrivate(e.target.value === 'private')}
                  className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  <option value="public">{tr('🌐 公開大廳 (所有人皆可見)')}</option>
                  <option value="private">{tr('🔒 私人房間 (僅限持有房間碼的好友加入)')}</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-700 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm tracking-wider shadow-xl transition-all bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{tr('立即建立並進入房間')}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Direct Connect / Room Code */}
        {activeTab === 'direct' && (
          <div className="flex-1 p-6 flex flex-col items-center justify-center max-w-md mx-auto text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-cyan-950/80 border-2 border-cyan-400 flex items-center justify-center text-3xl shadow-xl">
              🎯
            </div>

            <div>
              <h3 className="text-base font-black text-white">{tr('輸入房間代碼加入')}</h3>
              <p className="text-xs text-stone-400 mt-1">
                {tr('請輸入朋友發送給您的房間代碼（例如：ROOM-8888 或自訂代號）')}
              </p>
            </div>

            <div className="w-full">
              <input
                type="text"
                value={directCode}
                onChange={(e) => setDirectCode(e.target.value)}
                placeholder={tr('輸入房間代碼 (如 ROOM-1010)')}
                className="w-full px-4 py-3 text-center tracking-widest text-lg font-black uppercase rounded-xl bg-stone-900 border-2 border-stone-700 text-emerald-400 placeholder:text-stone-600 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              onClick={handleDirectConnect}
              disabled={!directCode.trim()}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-xs tracking-wider transition-all shadow-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>{tr('立即連線加入房間')}</span>
            </button>
          </div>
        )}

        {/* Bottom Footer Notice */}
        <div className="px-5 py-3 bg-[#181818] border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>{tr('WebRTC DataChannel 即時位置同步 • 支援對戰切磋、揮手打招呼與贈送物品')}</span>
          </div>
          {statusMessage && (
            <span className="text-emerald-400 font-bold animate-pulse">
              {statusMessage}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
