import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Users,
  Hand,
  Gift,
  Swords,
  Wifi,
  LogOut,
  Minimize2,
  Maximize2,
  UserPlus,
  Flag,
  ShieldCheck,
  EyeOff
} from 'lucide-react';
import {
  ServerChatMessage,
  RemotePlayer,
  PlayerInteractionAction
} from '../types';
import { useTr } from '../i18nContext';
import { sanitizeChatText } from '../utils/chatModeration';
import { ChatReportTarget } from './ChatReportModal';

interface MultiplayerChatProps {
  messages: ServerChatMessage[];
  onSendMessage: (text: string) => { hadProfanity: boolean } | void;
  serverName: string;
  isMobile: boolean;
  isConnected: boolean;
  remotePlayers: RemotePlayer[];
  webrtcStats: {
    peerCount: number;
    webrtcReadyCount: number;
    ping: number;
  };
  onInteractPlayer: (
    targetId: string | undefined,
    action: PlayerInteractionAction
  ) => void;
  onLeaveServer: () => void;
  disabled?: boolean;
  myPlayerId?: string;
  myFirebaseUid?: string;
  roomId?: string;
  knownFriendUids?: string[];
  onQuickAddFriend?: (target: { uid: string; name: string; skinId: string }) => void;
  externalToggleSignal?: number;
  onReportMessage?: (target: ChatReportTarget) => void;
  mutedSenderIds?: Set<string>;
  onClearMutedSenders?: () => void;
  onProfanityDetected?: () => void;
}

export const MultiplayerChat: React.FC<MultiplayerChatProps> = ({
  messages,
  onSendMessage,
  serverName,
  isConnected,
  remotePlayers,
  webrtcStats,
  onInteractPlayer,
  onLeaveServer,
  disabled = false,
  myPlayerId,
  myFirebaseUid,
  roomId,
  knownFriendUids = [],
  onQuickAddFriend,
  externalToggleSignal = 0,
  onReportMessage,
  mutedSenderIds,
  onClearMutedSenders,
  onProfanityDetected
}) => {
  const { tr } = useTr();
  const [isChatExpanded, setIsChatExpanded] = useState(true);
  const [showPeers, setShowPeers] = useState(false);
  const [inputText, setInputText] = useState('');
  const [profanityNotice, setProfanityNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const profanityTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (profanityTimerRef.current) window.clearTimeout(profanityTimerRef.current);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatExpanded]);

  useEffect(() => {
    if (externalToggleSignal > 0 && !disabled) {
      setIsChatExpanded((prev) => {
        const next = !prev;
        if (next) {
          setTimeout(() => inputRef.current?.focus(), 50);
        }
        return next;
      });
    }
  }, [externalToggleSignal, disabled]);

  // Shortcut [T] or [Enter] to focus the in-game chat window input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        if (e.code === 'Escape') {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        }
        return;
      }

      if (e.code === 'KeyT' || e.code === 'Enter') {
        e.preventDefault();
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        setIsChatExpanded(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled]);

  const showProfanityWarning = () => {
    setProfanityNotice(tr('🛡️ 偵測到不雅詞彙，系統已自動過濾為 ***，請保持友善對話！'));
    if (profanityTimerRef.current) window.clearTimeout(profanityTimerRef.current);
    profanityTimerRef.current = window.setTimeout(() => {
      setProfanityNotice(null);
    }, 4500);
    onProfanityDetected?.();
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = inputText.trim();
    if (!raw) return;

    const { cleanText, hadProfanity } = sanitizeChatText(raw);
    const res = onSendMessage(cleanText);
    if (hadProfanity || (res && res.hadProfanity)) {
      showProfanityWarning();
    }
    setInputText('');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const syncStatus = !isConnected
    ? {
        dot: 'bg-rose-500',
        badge: 'text-rose-300 border-rose-500/40 bg-rose-950/60',
        label: tr('連線中斷')
      }
    : webrtcStats.webrtcReadyCount > 0
    ? {
        dot: 'bg-emerald-400 animate-pulse',
        badge: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
        label: tr('WebRTC 即時同步中')
      }
    : webrtcStats.peerCount > 0
    ? {
        dot: 'bg-amber-400 animate-pulse',
        badge: 'text-amber-300 border-amber-500/40 bg-amber-950/60',
        label: tr('WebRTC 協商 / WS 同步中')
      }
    : {
        dot: 'bg-cyan-400 animate-pulse',
        badge: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/60',
        label: tr('已連線・即時同步待命')
      };

  return (
    <div
      id="multiplayer-hud-and-chat"
      className="fixed top-14 sm:top-16 left-2 sm:left-3 z-30 flex flex-col sm:flex-row items-start gap-2 pointer-events-none max-w-[calc(100vw-1rem)] font-mono select-none"
    >
      {/* Left Panel: 多人連線模式介面 (Live Sync Status & Peer Controls) */}
      <div className="pointer-events-auto flex flex-col gap-1.5 w-[245px] sm:w-[255px] rounded-xl bg-black/78 backdrop-blur-md border border-stone-600/80 p-2.5 shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`w-2 h-2 rounded-full shrink-0 ${syncStatus.dot}`} />
            <span className="text-[11px] font-black text-white truncate">
              {serverName}
            </span>
          </div>
          <button
            type="button"
            onClick={onLeaveServer}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/80 hover:bg-rose-800 text-rose-200 text-[10px] font-bold border border-rose-500/40 shrink-0 cursor-pointer"
            title={tr('離開多人房間')}
          >
            <LogOut className="h-3 w-3" />
            <span>{tr('離開')}</span>
          </button>
        </div>

        {/* Real-time Sync Status Readout */}
        <div className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-bold ${syncStatus.badge}`}>
          <span className="truncate">{syncStatus.label}</span>
          <span className="flex items-center gap-1 shrink-0 tabular-nums">
            <Wifi className="h-3 w-3" />
            {webrtcStats.webrtcReadyCount}/{webrtcStats.peerCount} P2P · {webrtcStats.ping}ms
          </span>
        </div>

        {/* Quick Multiplayer Action Buttons */}
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => onInteractPlayer(undefined, 'wave')}
            className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded bg-amber-950/80 hover:bg-amber-800/80 text-amber-200 text-[10px] font-bold border border-amber-500/35 cursor-pointer"
            title={tr('向房間玩家揮手打招呼 (快捷鍵 G)')}
          >
            <Hand className="h-3 w-3 text-amber-400 shrink-0" />
            <span>{tr('揮手')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              setShowPeers((prev) => !prev);
            }}
            className={`flex items-center justify-center gap-1 px-1.5 py-1.5 rounded text-[10px] font-bold border cursor-pointer ${
              showPeers
                ? 'bg-emerald-700/80 border-emerald-400 text-white'
                : 'bg-stone-800/90 hover:bg-stone-700 border-stone-600 text-emerald-300'
            }`}
          >
            <Users className="h-3 w-3 shrink-0" />
            <span>{tr('玩家 ({n})', { n: remotePlayers.length })}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              setIsChatExpanded((prev) => !prev);
            }}
            className={`flex items-center justify-center gap-1 px-1.5 py-1.5 rounded text-[10px] font-bold border cursor-pointer ${
              isChatExpanded
                ? 'bg-cyan-800/80 border-cyan-400 text-white'
                : 'bg-stone-800/90 hover:bg-stone-700 border-stone-600 text-cyan-300'
            }`}
          >
            <MessageSquare className="h-3 w-3 shrink-0" />
            <span>{tr('聊天室')}</span>
          </button>
        </div>

        {/* Expandable Online Peers List & Interactions */}
        {showPeers && (
          <div className="mt-0.5 pt-1.5 border-t border-white/10 space-y-1.5 max-h-44 overflow-y-auto">
            {remotePlayers.length === 0 ? (
              <div className="text-[10px] text-stone-400 py-1.5 text-center">
                {tr('等待其他玩家加入，將自動建立 WebRTC 即時同步。')}
              </div>
            ) : (
              remotePlayers.map((rp) => (
                <div
                  key={rp.id}
                  className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg bg-stone-900/90 border border-stone-700 text-[10px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          rp.rtcConnected ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                      <span className="font-bold text-white truncate">{rp.name}</span>
                      <span className="text-[9px] px-1 rounded bg-stone-800 text-stone-300">
                        {rp.rtcConnected ? 'P2P' : 'WS'}
                      </span>
                    </div>
                    <div className="text-[9px] text-stone-400">
                      HP {Math.round(rp.health)}/20 · ({Math.round(rp.x)},{Math.round(rp.y)},{Math.round(rp.z)})
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInteractPlayer(rp.id, 'wave')}
                      className="p-1 rounded bg-amber-600/80 hover:bg-amber-500 text-white cursor-pointer"
                      title={tr('揮手')}
                    >
                      <Hand className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractPlayer(rp.id, 'gift')}
                      className="p-1 rounded bg-emerald-600/80 hover:bg-emerald-500 text-white cursor-pointer"
                      title={tr('贈送手中物品')}
                    >
                      <Gift className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onInteractPlayer(rp.id, 'attack')}
                      className="p-1 rounded bg-rose-600/80 hover:bg-rose-500 text-white cursor-pointer"
                      title={tr('近戰切磋')}
                    >
                      <Swords className="h-3 w-3" />
                    </button>
                    {onQuickAddFriend &&
                      rp.firebaseUid &&
                      myFirebaseUid &&
                      rp.firebaseUid !== myFirebaseUid &&
                      !knownFriendUids.includes(rp.firebaseUid) && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickAddFriend({
                              uid: rp.firebaseUid!,
                              name: rp.name,
                              skinId: rp.skinId
                            })
                          }
                          className="p-1 rounded bg-cyan-600/80 hover:bg-cyan-500 text-white cursor-pointer"
                          title={tr('加為帳號好友')}
                        >
                          <UserPlus className="h-3 w-3" />
                        </button>
                      )}
                    {onReportMessage && (
                      <button
                        type="button"
                        onClick={() => {
                          if (document.pointerLockElement) document.exitPointerLock();
                          onReportMessage({
                            playerId: rp.id,
                            playerUid: rp.firebaseUid,
                            playerName: rp.name,
                            messageSnippet: tr('(玩家列表檢舉)'),
                            roomId,
                            mode: 'multiplayer'
                          });
                        }}
                        className="p-1 rounded bg-rose-900/90 hover:bg-rose-700 text-rose-200 border border-rose-500/40 cursor-pointer"
                        title={tr('檢舉此玩家')}
                      >
                        <Flag className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right Panel (Beside Multiplayer UI): 簡易遊戲內聊天視窗 */}
      {isChatExpanded ? (
        <div
          id="multiplayer-simple-chat-window"
          className="pointer-events-auto flex flex-col w-[265px] sm:w-[305px] rounded-xl bg-black/80 backdrop-blur-md border border-cyan-500/45 shadow-2xl overflow-hidden"
        >
          {/* Chat Header with Real-time Connection Sync Badge & Profanity Shield */}
          <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 bg-stone-900/90 border-b border-white/10 text-[10px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <MessageSquare className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span className="font-black text-white truncate">{tr('遊戲內聊天室')}</span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/35 text-[9px] text-emerald-300 font-bold"
                title={tr('系統已自動啟用不雅詞彙過濾與檢舉保護')}
              >
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span>{tr('過濾')}</span>
              </span>
              <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-[9px] text-emerald-300">
                <span className={`w-1.5 h-1.5 rounded-full ${syncStatus.dot}`} />
                <span>{isConnected ? `${webrtcStats.ping}ms` : tr('離線')}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsChatExpanded(false)}
                className="text-stone-400 hover:text-white p-0.5 cursor-pointer"
                title={tr('收合聊天視窗')}
              >
                <Minimize2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Muted Players Bar */}
          {mutedSenderIds && mutedSenderIds.size > 0 && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1 bg-amber-950/65 border-b border-amber-500/30 text-[10px] text-amber-200">
              <span className="flex items-center gap-1 truncate font-bold">
                <EyeOff className="h-3 w-3 shrink-0 text-amber-300" />
                {tr('已隱藏 {n} 位玩家發言', { n: mutedSenderIds.size })}
              </span>
              {onClearMutedSenders && (
                <button
                  type="button"
                  onClick={onClearMutedSenders}
                  className="shrink-0 rounded bg-amber-800/80 hover:bg-amber-700 px-1.5 py-0.5 text-[9px] font-bold text-white cursor-pointer"
                >
                  {tr('解除隱藏')}
                </button>
              )}
            </div>
          )}

          {/* Messages Feed */}
          <div className="p-2 h-36 sm:h-40 overflow-y-auto space-y-1 text-[11px]">
            {(() => {
              const visibleMessages = (mutedSenderIds?.size
                ? messages.filter((m) => m.isSystem || !mutedSenderIds.has(m.senderId))
                : messages
              ).slice(-40);

              if (visibleMessages.length === 0) {
                return (
                  <div className="h-full flex items-center justify-center text-center text-[10px] text-stone-400 px-2">
                    {tr('尚無聊天訊息，輸入訊息或按 [T] 即可與其他玩家即時對話！')}
                  </div>
                );
              }

              return visibleMessages.map((m) => {
                const safeText = m.isSystem
                  ? tr(m.message)
                  : sanitizeChatText(m.message).cleanText;
                const matchedPeer = !m.isSystem
                  ? remotePlayers.find((rp) => rp.id === m.senderId)
                  : undefined;
                const canReport =
                  !m.isSystem &&
                  Boolean(onReportMessage) &&
                  (!myPlayerId || m.senderId !== myPlayerId);

                return (
                  <div
                    key={m.id}
                    className={`flex items-start justify-between gap-1 leading-snug break-words px-1.5 py-0.5 rounded ${
                      m.isSystem
                        ? 'text-amber-300 font-bold bg-amber-950/35'
                        : 'text-stone-100 bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-[9px] text-stone-500 mr-1">{m.timestamp}</span>
                      {!m.isSystem && (
                        <span className="font-bold text-emerald-400 mr-1">
                          {m.senderName}:
                        </span>
                      )}
                      <span>{safeText}</span>
                    </div>
                    {canReport && onReportMessage && (
                      <button
                        type="button"
                        onClick={() => {
                          if (document.pointerLockElement) document.exitPointerLock();
                          onReportMessage({
                            playerId: m.senderId,
                            playerUid: matchedPeer?.firebaseUid,
                            playerName: m.senderName,
                            messageSnippet: safeText,
                            messageId: m.id,
                            roomId,
                            mode: 'multiplayer'
                          });
                        }}
                        className="shrink-0 rounded border border-rose-500/35 bg-rose-950/60 p-0.5 text-rose-300 hover:bg-rose-700 hover:text-white cursor-pointer"
                        title={tr('檢舉不當發言')}
                      >
                        <Flag className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </div>
                );
              });
            })()}
            <div ref={messagesEndRef} />
          </div>

          {profanityNotice && (
            <div className="px-2.5 py-1 bg-rose-950/80 border-t border-rose-500/40 text-[10px] font-bold text-rose-200">
              {profanityNotice}
            </div>
          )}

          {/* Direct Message Input Form */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-1 p-1.5 bg-stone-950/90 border-t border-white/10"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onFocus={() => {
                if (document.pointerLockElement) document.exitPointerLock();
              }}
              placeholder={tr('輸入訊息... (按 T 快捷聚焦)')}
              maxLength={120}
              className="flex-1 min-w-0 px-2 py-1.5 rounded bg-black/90 border border-stone-700 focus:border-cyan-400 text-white text-[11px] placeholder:text-stone-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || !isConnected}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[10px] font-bold shrink-0 cursor-pointer"
            >
              <Send className="h-3 w-3" />
              <span>{tr('發送')}</span>
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setIsChatExpanded(true);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/80 hover:bg-stone-900 border border-cyan-500/45 text-[11px] font-bold text-cyan-300 shadow-xl cursor-pointer"
        >
          <Maximize2 className="h-3 w-3" />
          <span>{tr('展開聊天視窗 ({n})', { n: messages.length })}</span>
        </button>
      )}
    </div>
  );
};
