import React, { useEffect } from 'react';
import { Moon, Sunrise, Sparkles } from 'lucide-react';
import { AppLanguage } from '../types';
import { getTranslations } from '../i18n';

interface SleepOverlayProps {
  isOpen: boolean;
  elapsed: number; // 0 to duration (10 seconds)
  duration: number; // 10 seconds
  inGameTimeText: string;
  onCancelSleep: () => void;
  language?: AppLanguage;
}

export const SleepOverlay: React.FC<SleepOverlayProps> = ({
  isOpen,
  elapsed,
  duration,
  inGameTimeText,
  onCancelSleep,
  language = 'zh-TW'
}) => {
  const t = getTranslations(language);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onCancelSleep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancelSleep]);

  if (!isOpen) return null;

  const progress = Math.max(0, Math.min(1, elapsed / Math.max(0.1, duration)));
  const remainingSec = Math.max(0, duration - elapsed);

  // Eyelid shutter curve:
  // 0.00 -> 0.22: closing eyes slowly
  // 0.22 -> 0.78: deep dream darkness with soft glow
  // 0.78 -> 1.00: opening eyes to warm golden morning light
  let eyelidClose = 0;
  if (progress < 0.22) {
    const k = progress / 0.22;
    eyelidClose = k * k * (3 - 2 * k);
  } else if (progress < 0.78) {
    eyelidClose = 1;
  } else {
    const k = (progress - 0.78) / 0.22;
    eyelidClose = 1 - k * k * (3 - 2 * k);
  }

  const vignetteOpacity =
    progress < 0.22
      ? (progress / 0.22) * 0.86
      : progress < 0.78
      ? 0.86 + Math.sin(progress * Math.PI * 6) * 0.04
      : Math.max(0, (1 - (progress - 0.78) / 0.22) * 0.86);

  const dawnWarmth = progress > 0.68 ? Math.min(1, (progress - 0.68) / 0.32) : 0;
  const dreamVisible = progress >= 0.14 && progress <= 0.86;

  let phaseLabel = t.sleep.phaseFallingAsleep;
  if (progress >= 0.22 && progress < 0.72) {
    phaseLabel = t.sleep.phaseDreaming;
  } else if (progress >= 0.72 && progress < 0.92) {
    phaseLabel = t.sleep.phaseDawnComing;
  } else if (progress >= 0.92) {
    phaseLabel = t.sleep.phaseWakingUp;
  }

  return (
    <div
      id="sleep-animation-overlay"
      className="fixed inset-0 z-50 pointer-events-auto select-none overflow-hidden font-mono"
    >
      {/* Dreamy Night-to-Dawn Vignette Tint */}
      <div
        className="absolute inset-0 transition-colors duration-200"
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(${Math.round(
            18 + dawnWarmth * 120
          )}, ${Math.round(24 + dawnWarmth * 72)}, ${Math.round(
            52 - dawnWarmth * 24
          )}, ${(vignetteOpacity * 0.68).toFixed(3)}) 0%, rgba(4, 6, 16, ${Math.min(
            0.96,
            vignetteOpacity
          ).toFixed(3)}) 78%)`
        }}
      />

      {/* Top & Bottom Eyelids */}
      <div
        className="absolute inset-x-0 top-0 bg-gradient-to-b from-black via-[#04060e] to-transparent pointer-events-none"
        style={{
          height: `${(eyelidClose * 48).toFixed(2)}%`,
          opacity: 0.96
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-[#04060e] to-transparent pointer-events-none"
        style={{
          height: `${(eyelidClose * 48).toFixed(2)}%`,
          opacity: 0.96
        }}
      />

      {/* Floating Dream Stars & Zzz Motes */}
      {dreamVisible && (
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          style={{
            opacity:
              progress < 0.25
                ? (progress - 0.14) / 0.11
                : progress > 0.75
                ? (0.86 - progress) / 0.11
                : 1
          }}
        >
          <div className="relative w-72 h-48">
            <span
              className="absolute left-6 top-16 text-2xl font-black text-indigo-200/85 animate-bounce"
              style={{ animationDuration: '2.2s', textShadow: '0 0 12px rgba(129,140,248,0.6)' }}
            >
              Z
            </span>
            <span
              className="absolute left-16 top-8 text-3xl font-black text-sky-200/90 animate-bounce"
              style={{ animationDuration: '2.6s', animationDelay: '0.35s', textShadow: '0 0 14px rgba(125,211,252,0.7)' }}
            >
              z
            </span>
            <span
              className="absolute left-28 top-2 text-xl font-black text-amber-200/90 animate-bounce"
              style={{ animationDuration: '2.9s', animationDelay: '0.7s', textShadow: '0 0 12px rgba(253,224,71,0.7)' }}
            >
              z
            </span>
            <Sparkles className="absolute right-8 top-6 h-5 w-5 text-amber-200/80 animate-pulse" />
            <Sparkles className="absolute right-20 bottom-12 h-4 w-4 text-sky-300/75 animate-pulse" />
          </div>
        </div>
      )}

      {/* Center-Bottom Sleep Progress & Wake Up Controls */}
      <div className="relative z-10 h-full w-full flex flex-col items-center justify-end pb-10 sm:pb-14 px-4">
        <div className="w-full max-w-md bg-[#161925]/90 border-2 border-indigo-400/50 shadow-[0_14px_40px_rgba(0,0,0,0.85),inset_1px_1px_0_rgba(255,255,255,0.12)] p-4 sm:p-5 text-white space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {dawnWarmth > 0.4 ? (
                <Sunrise className="h-5 w-5 text-amber-300 animate-pulse shrink-0" />
              ) : (
                <Moon className="h-5 w-5 text-indigo-300 animate-pulse shrink-0" />
              )}
              <span className="text-sm sm:text-base font-black tracking-wide text-amber-100">
                {phaseLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
              <span className="px-2 py-0.5 bg-black/60 border border-indigo-400/40 text-sky-200">
                {inGameTimeText}
              </span>
              <span className="text-amber-300">
                {remainingSec.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* 10s Progress Bar */}
          <div className="w-full h-3 bg-black/80 border border-indigo-300/35 overflow-hidden">
            <div
              className="h-full transition-[width] duration-75"
              style={{
                width: `${(progress * 100).toFixed(1)}%`,
                background:
                  dawnWarmth > 0.35
                    ? 'linear-gradient(90deg, #6366f1 0%, #f59e0b 65%, #fde047 100%)'
                    : 'linear-gradient(90deg, #312e81 0%, #6366f1 65%, #38bdf8 100%)'
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-stone-300">
              {t.sleep.spawnSetHint}
            </span>
            <button
              id="sleep-btn-leave-bed"
              type="button"
              onClick={onCancelSleep}
              className="px-3.5 py-2 bg-[#4a4b4e] hover:bg-[#5c5e62] active:bg-[#38393b] border-2 border-black shadow-[inset_2px_2px_0_#76787c,inset_-2px_-2px_0_#1b1c1e] text-xs font-black text-white cursor-pointer shrink-0"
            >
              {t.sleep.leaveBedBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
