import React, { useState, useEffect } from 'react';
import { Flag, ShieldAlert, X, CheckCircle2, EyeOff } from 'lucide-react';
import {
  CHAT_REPORT_REASONS,
  ChatReportReason,
  sanitizeChatText
} from '../utils/chatModeration';
import { auth, isVerifiedGoogleUser, submitChatReport } from '../firebase';
import { getDeviceCategory } from '../utils/device';
import { useTr } from '../i18nContext';

export interface ChatReportTarget {
  playerId: string;
  playerUid?: string;
  playerName: string;
  messageSnippet: string;
  messageId?: string;
  roomId?: string;
  mode: 'multiplayer' | 'singleplayer';
}

interface ChatReportModalProps {
  target: ChatReportTarget | null;
  onClose: () => void;
  onReported?: (result: {
    target: ChatReportTarget;
    reason: ChatReportReason;
    muted: boolean;
    syncedToCloud: boolean;
  }) => void;
}

export const ChatReportModal: React.FC<ChatReportModalProps> = ({
  target,
  onClose,
  onReported
}) => {
  const { tr } = useTr();
  const [reason, setReason] = useState<ChatReportReason>('profanity');
  const [details, setDetails] = useState('');
  const [mutePlayer, setMutePlayer] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedCloud, setSubmittedCloud] = useState<boolean | null>(null);

  useEffect(() => {
    if (target) {
      setReason('profanity');
      setDetails('');
      setMutePlayer(target.mode === 'multiplayer');
      setIsSubmitting(false);
      setErrorMsg(null);
      setSubmittedCloud(null);
    }
  }, [target]);

  if (!target) return null;

  const { cleanText: safeSnippet } = sanitizeChatText(target.messageSnippet || '-');
  const isVerified = isVerifiedGoogleUser(auth.currentUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await submitChatReport(
        auth.currentUser,
        {
          reportedPlayerId: target.playerId,
          reportedUid: target.playerUid,
          reportedName: target.playerName,
          roomId: target.roomId,
          mode: target.mode,
          reason,
          messageSnippet: target.messageSnippet,
          details: details.trim()
        },
        getDeviceCategory()
      );
      setSubmittedCloud(res.syncedToCloud);
      onReported?.({
        target,
        reason,
        muted: mutePlayer,
        syncedToCloud: res.syncedToCloud
      });
      window.setTimeout(() => {
        onClose();
      }, 950);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : tr('檢舉送出失敗，請稍後再試')
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="chat-report-modal-backdrop"
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-3 font-mono backdrop-blur-sm"
    >
      <div
        id="chat-report-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-rose-500/75 bg-stone-900 text-stone-100 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-rose-950/55 px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Flag className="h-4 w-4 text-rose-400 shrink-0" />
            <h3 className="text-sm font-black text-white truncate">
              {tr('檢舉不當發言與玩家')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-700 bg-stone-800 p-1 text-stone-300 hover:bg-stone-700 hover:text-white cursor-pointer"
            title={tr('關閉')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submittedCloud !== null ? (
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-950/70 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="text-sm font-black text-emerald-300">
              {tr('已成功送出檢舉！')}
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              {submittedCloud
                ? tr('檢舉紀錄已安全上傳至雲端審核系統，感謝您一同維護友善的聊天環境。')
                : tr('已記錄本次違規檢舉並於本機立即啟用過濾保護。')}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 p-4">
            {/* Reported Message Preview */}
            <div className="rounded-xl border border-stone-700 bg-stone-950/90 p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-rose-300 truncate">
                  {tr('檢舉對象：{name}', { name: target.playerName })}
                </span>
                <span className="rounded bg-stone-800 px-1.5 py-0.5 text-[10px] text-stone-400 shrink-0">
                  {target.mode === 'multiplayer' ? tr('多人房間') : tr('單人聊天')}
                </span>
              </div>
              <div className="rounded bg-black/60 px-2 py-1.5 text-[11px] text-stone-200 break-words border border-white/5">
                「{safeSnippet}」
              </div>
            </div>

            {/* Reason Picker */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-stone-300">
                {tr('請選擇檢舉原因')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {CHAT_REPORT_REASONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReason(opt.id)}
                    className={`flex items-start gap-2 rounded-xl border p-2 text-left transition-all cursor-pointer ${
                      reason === opt.id
                        ? 'border-rose-400 bg-rose-950/60 text-white'
                        : 'border-stone-700 bg-stone-800/70 text-stone-300 hover:border-stone-500'
                    }`}
                  >
                    <span className="text-base leading-none mt-0.5 shrink-0">{opt.icon}</span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-black leading-tight">{tr(opt.label)}</div>
                      <div className="text-[9px] text-stone-400 leading-snug mt-0.5">
                        {tr(opt.description)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <label className="block text-[11px] font-bold text-stone-300 mb-1">
                {tr('補充說明（選填）')}
              </label>
              <textarea
                rows={2}
                maxLength={280}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder={tr('可簡述當時情況，例如多次辱罵或持續洗頻...')}
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs text-white placeholder:text-stone-500 focus:border-rose-400 focus:outline-none"
              />
            </div>

            {/* Mute Toggle */}
            <label className="flex items-center gap-2 rounded-xl border border-stone-700/80 bg-stone-800/60 px-3 py-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={mutePlayer}
                onChange={(e) => setMutePlayer(e.target.checked)}
                className="h-4 w-4 accent-rose-500"
              />
              <EyeOff className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span className="text-stone-200 font-bold">
                {tr('同時隱藏該玩家後續所有發言')}
              </span>
            </label>

            {/* Cloud status hint */}
            <div className="flex items-center gap-1.5 text-[10px] text-stone-400">
              <ShieldAlert className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <span>
                {isVerified
                  ? tr('將同步提交至雲端管理審核系統（嚴禁惡意誣告）')
                  : tr('訪客／離線模式將儲存於本機並立即屏蔽不當內容')}
              </span>
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-rose-500/50 bg-rose-950/60 px-3 py-2 text-[11px] text-rose-200">
                {errorMsg}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-stone-600 bg-stone-800 px-4 py-2 text-xs font-bold text-stone-200 hover:bg-stone-700 cursor-pointer"
              >
                {tr('取消')}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-black text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer shadow-lg"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{isSubmitting ? tr('送出中...') : tr('送出檢舉')}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
