import React from 'react';
import { Eye, Sparkles, X } from 'lucide-react';
import { PlayerEmoteId } from '../types';
import { useTr } from '../i18nContext';

export interface EmoteOption {
  id: PlayerEmoteId;
  icon: string;
  label: string;
  subtitle: string;
  accent: string;
}

export const PLAYER_EMOTE_OPTIONS: EmoteOption[] = [
  {
    id: 'wave',
    icon: '👋',
    label: '揮手打招呼',
    subtitle: '高舉右手左右揮舞',
    accent: 'border-amber-400/60 hover:bg-amber-900/40'
  },
  {
    id: 'clap',
    icon: '👏',
    label: '鼓掌歡呼',
    subtitle: '雙手合擊拍手喝采',
    accent: 'border-emerald-400/60 hover:bg-emerald-900/40'
  },
  {
    id: 'dance',
    icon: '🕺',
    label: '開心熱舞',
    subtitle: '全身律動擺臂踏步',
    accent: 'border-fuchsia-400/60 hover:bg-fuchsia-900/40'
  },
  {
    id: 'jump_cheer',
    icon: '🙌',
    label: '跳躍慶祝',
    subtitle: '舉起雙臂歡呼跳躍',
    accent: 'border-cyan-400/60 hover:bg-cyan-900/40'
  },
  {
    id: 'nod',
    icon: '👍',
    label: '點頭贊同',
    subtitle: '點頭並舉手致意',
    accent: 'border-lime-400/60 hover:bg-lime-900/40'
  },
  {
    id: 'bow',
    icon: '🙇',
    label: '鞠躬致意',
    subtitle: '彎腰俯身禮貌鞠躬',
    accent: 'border-sky-400/60 hover:bg-sky-900/40'
  },
  {
    id: 'sit',
    icon: '🪑',
    label: '原地坐下',
    subtitle: '曲膝坐在方塊上休息',
    accent: 'border-orange-400/60 hover:bg-orange-900/40'
  },
  {
    id: 'spin',
    icon: '🌀',
    label: '轉圈慶祝',
    subtitle: '展開雙臂旋轉 360°',
    accent: 'border-violet-400/60 hover:bg-violet-900/40'
  }
];

interface EmotePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmote: (emoteId: PlayerEmoteId) => void;
  activeEmoteId: PlayerEmoteId | null;
  isSitting: boolean;
  viewMode: 'first_person' | 'third_person_back' | 'third_person_front';
  onTogglePerspective: () => void;
}

export const EmotePickerModal: React.FC<EmotePickerModalProps> = ({
  isOpen,
  onClose,
  onSelectEmote,
  activeEmoteId,
  isSitting,
  viewMode,
  onTogglePerspective
}) => {
  const { tr } = useTr();

  if (!isOpen) return null;

  const viewModeLabel =
    viewMode === 'first_person'
      ? tr('第一人稱')
      : viewMode === 'third_person_back'
      ? tr('第三人稱（背面）')
      : tr('第三人稱（正面）');

  return (
    <div
      id="emote-picker-backdrop"
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 pt-16 sm:pt-20 px-3 font-mono backdrop-blur-[2px]"
    >
      <div
        id="emote-picker-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#a8adb3]/80 bg-stone-900/95 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-stone-950/85 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="text-sm font-black text-white truncate">
              {tr('角色動作與表情')}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-700 bg-stone-800 p-1 text-stone-300 hover:bg-stone-700 hover:text-white cursor-pointer"
            title={tr('關閉動作選單 [ESC]')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Perspective quick switcher */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-stone-800/60 px-3.5 py-2 text-[11px]">
          <span className="text-stone-300 truncate">
            {tr('目前視角：{mode}', { mode: viewModeLabel })}
          </span>
          <button
            type="button"
            onClick={onTogglePerspective}
            className="flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-2.5 py-1 font-bold text-cyan-200 hover:bg-cyan-800 hover:text-white cursor-pointer shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{tr('切換第三人稱 (F5)')}</span>
          </button>
        </div>

        {/* Emotes Grid */}
        <div className="grid grid-cols-2 gap-2 p-3">
          {PLAYER_EMOTE_OPTIONS.map((opt) => {
            const isSitActive = opt.id === 'sit' && isSitting;
            const isActive = activeEmoteId === opt.id || isSitActive;
            const displayLabel = isSitActive ? tr('站起身') : tr(opt.label);
            return (
              <button
                key={opt.id}
                id={`emote-btn-${opt.id}`}
                type="button"
                onClick={() => onSelectEmote(opt.id)}
                className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left transition-all active:scale-95 cursor-pointer ${
                  isActive
                    ? 'border-amber-300 bg-amber-900/60 shadow-inner'
                    : `border-stone-700 bg-stone-800/85 ${opt.accent}`
                }`}
              >
                <span className="text-2xl leading-none shrink-0">{opt.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-white truncate">
                    {displayLabel}
                  </div>
                  <div className="text-[10px] text-stone-400 truncate">
                    {isSitActive ? tr('點擊恢復站立') : tr(opt.subtitle)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer tip */}
        <div className="border-t border-white/10 bg-stone-950/75 px-3.5 py-2 text-center text-[10px] text-stone-400">
          {tr('第一人稱與第三人稱皆會觸發真實 3D 肢體與視角動作，快捷鍵 [B] 開啟選單')}
        </div>
      </div>
    </div>
  );
};
