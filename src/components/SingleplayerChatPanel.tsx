import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Terminal, Flag, ShieldCheck } from 'lucide-react';
import { ServerChatMessage } from '../types';
import { useTr } from '../i18nContext';
import { sanitizeChatText } from '../utils/chatModeration';
import { ChatReportTarget } from './ChatReportModal';

interface SingleplayerChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ServerChatMessage[];
  onSendMessage: (text: string) => void;
  isMobileMode: boolean;
  onReportMessage?: (target: ChatReportTarget) => void;
  hiddenMessageIds?: Set<string>;
}

const QUICK_COMMANDS: { label: string; cmd: string }[] = [
  { label: '/help', cmd: '/help' },
  { label: '☀️ 白天', cmd: '/time set day' },
  { label: '🌙 夜晚', cmd: '/time set night' },
  { label: '🌤️ 放晴', cmd: '/weather clear' },
  { label: '❤️ 補滿狀態', cmd: '/heal' },
  { label: '💎 創造', cmd: '/gamemode creative' },
  { label: '⛏️ 生存', cmd: '/gamemode survival' }
];

export const SingleplayerChatPanel: React.FC<SingleplayerChatPanelProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  isMobileMode,
  onReportMessage,
  hiddenMessageIds
}) => {
  const { tr } = useTr();
  const [inputText, setInputText] = useState('');
  const [recentCutoffMs, setRecentCutoffMs] = useState<number>(() => Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Periodically prune faded ambient chat lines when chat drawer is closed
  useEffect(() => {
    if (isOpen || messages.length === 0) return;
    const interval = window.setInterval(() => {
      setRecentCutoffMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen, messages.length]);

  const visibleMessages = hiddenMessageIds?.size
    ? messages.filter((m) => !hiddenMessageIds.has(m.id))
    : messages;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setInputText('');
    setRecentCutoffMs(Date.now());
    if (!isMobileMode) {
      onClose();
    } else {
      inputRef.current?.focus();
    }
  };

  // Ambient recent messages preview (last 5 messages within ~7 seconds) when closed
  const recentAmbient = !isOpen
    ? visibleMessages.slice(-5).filter((m) => {
        const parsedTime = Number(m.id.split('-')[0]);
        if (!Number.isFinite(parsedTime)) return false;
        return recentCutoffMs - parsedTime < 7500;
      })
    : [];

  if (!isOpen) {
    if (recentAmbient.length === 0) return null;
    return (
      <div
        id="singleplayer-chat-ambient"
        className="pointer-events-none fixed bottom-28 sm:bottom-32 left-3 z-30 flex w-[min(340px,calc(100vw-1.5rem))] flex-col gap-1 font-mono select-none"
      >
        {recentAmbient.map((m) => {
          const safeText = m.isSystem ? tr(m.message) : sanitizeChatText(m.message).cleanText;
          return (
            <div
              key={m.id}
              className={`rounded-md px-2.5 py-1 text-xs shadow backdrop-blur-sm ${
                m.isSystem
                  ? 'bg-black/65 text-amber-300 font-bold border-l-2 border-amber-400'
                  : 'bg-black/65 text-white border-l-2 border-cyan-400'
              }`}
            >
              {!m.isSystem && (
                <span className="font-black text-emerald-400 mr-1.5">&lt;{m.senderName}&gt;</span>
              )}
              <span className="break-words">{safeText}</span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      id="singleplayer-chat-panel"
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed bottom-24 sm:bottom-28 left-2.5 sm:left-4 z-50 flex w-[min(440px,calc(100vw-1.25rem))] flex-col overflow-hidden rounded-xl border-2 border-stone-500/80 bg-stone-950/92 font-mono shadow-2xl backdrop-blur-md"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-stone-900/95 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="h-4 w-4 text-cyan-400 shrink-0" />
          <span className="text-xs sm:text-sm font-black text-white truncate">
            {tr('單人世界聊天室 & 指令')}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/60 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300"
            title={tr('系統已自動啟用不雅詞彙過濾與檢舉保護')}
          >
            <ShieldCheck className="h-3 w-3 shrink-0" />
            <span>{tr('髒話過濾')}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-700 bg-stone-800 p-1 text-stone-300 hover:bg-stone-700 hover:text-white cursor-pointer"
            title={tr('關閉聊天室 [ESC]')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Chat Log */}
      <div className="max-h-48 sm:max-h-56 min-h-[128px] overflow-y-auto p-2.5 space-y-1.5 text-xs">
        {visibleMessages.length === 0 ? (
          <div className="flex h-28 flex-col items-center justify-center gap-1 text-center text-[11px] text-stone-400 px-2">
            <span>{tr('歡迎來到單人世界聊天室！可直接聊天或輸入 / 指令。')}</span>
            <span className="text-cyan-300/90">
              {tr('試試看：/help、/time set day、/weather clear、/heal、/gamemode creative')}
            </span>
          </div>
        ) : (
          visibleMessages.slice(-50).map((m) => {
            const safeText = m.isSystem ? tr(m.message) : sanitizeChatText(m.message).cleanText;
            return (
              <div
                key={m.id}
                className={`group flex items-start justify-between gap-1.5 rounded-lg px-2 py-1 leading-snug break-words ${
                  m.isSystem
                    ? 'bg-amber-950/45 text-amber-200 border border-amber-500/25 font-bold'
                    : 'bg-white/5 text-stone-100 border border-white/5'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-stone-500 mr-1.5">{m.timestamp}</span>
                  {!m.isSystem && (
                    <span className="font-black text-emerald-400 mr-1.5">&lt;{m.senderName}&gt;</span>
                  )}
                  <span>{safeText}</span>
                </div>
                {!m.isSystem && onReportMessage && (
                  <button
                    type="button"
                    onClick={() => {
                      if (document.pointerLockElement) document.exitPointerLock();
                      onReportMessage({
                        playerId: m.senderId,
                        playerName: m.senderName,
                        messageSnippet: safeText,
                        messageId: m.id,
                        roomId: 'singleplayer',
                        mode: 'singleplayer'
                      });
                    }}
                    className="shrink-0 rounded border border-rose-500/35 bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 hover:bg-rose-800 hover:text-white cursor-pointer"
                    title={tr('檢舉此則不當發言')}
                  >
                    <Flag className="h-3 w-3 inline" />
                  </button>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Slash Commands Bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-white/10 bg-stone-900/75 px-2 py-1.5">
        <Terminal className="h-3.5 w-3.5 text-cyan-400 shrink-0 mr-0.5" />
        {QUICK_COMMANDS.map((item) => (
          <button
            key={item.cmd}
            type="button"
            onClick={() => {
              onSendMessage(item.cmd);
              setRecentCutoffMs(Date.now());
            }}
            className="shrink-0 rounded border border-stone-600/80 bg-stone-800 px-2 py-0.5 text-[10px] font-bold text-stone-200 hover:border-cyan-400 hover:bg-stone-700 hover:text-white cursor-pointer"
          >
            {tr(item.label)}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 border-t border-white/10 bg-black/80 p-2"
      >
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              onClose();
            }
          }}
          placeholder={tr('輸入訊息或 /指令（例如 /help）...')}
          maxLength={140}
          className="flex-1 min-w-0 rounded-lg border border-stone-700 bg-stone-900 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{tr('發送')}</span>
        </button>
      </form>
    </div>
  );
};
