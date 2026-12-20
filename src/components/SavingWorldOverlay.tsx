import React, { useEffect, useRef, useState } from 'react';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';
import { SavingSmileyBadge } from './SavingSmileyBadge';

interface SavingWorldOverlayProps {
  isOpen: boolean;
  worldName?: string;
  educationMode?: boolean;
  onComplete: () => void;
}

const SAVE_BG_IMAGE_SRC = '/assets/aistudio/1000004765_15adc0ef.jpg';

const PixelChest2D: React.FC<{ isLidOpen: boolean; isDone: boolean }> = ({
  isLidOpen,
  isDone
}) => (
  <div className="relative flex flex-col items-center justify-center w-36 h-36 select-none">
    {/* Falling 2D Voxel Blocks being stored into the chest while lid is open */}
    {isLidOpen && (
      <div className="pointer-events-none absolute inset-x-0 -top-2 flex items-center justify-center">
        <span
          className="animate-save-chest-drop absolute h-4 w-4 border border-black bg-[#4e8a2c] shadow-[inset_0_4px_0_#72ba43]"
          style={{ ['--dx' as string]: '-20px', animationDelay: '0ms' }}
        />
        <span
          className="animate-save-chest-drop absolute h-4 w-4 border border-black bg-[#eab308] shadow-[inset_2px_2px_0_#fef08a]"
          style={{ ['--dx' as string]: '2px', animationDelay: '280ms' }}
        />
        <span
          className="animate-save-chest-drop absolute h-4 w-4 border border-black bg-[#38bdf8] shadow-[inset_2px_2px_0_#bae6fd]"
          style={{ ['--dx' as string]: '22px', animationDelay: '560ms' }}
        />
      </div>
    )}

    {/* 2D Pixel-Art Chest SVG */}
    <svg
      viewBox="0 0 64 64"
      className={`w-28 h-28 drop-shadow-[0_8px_10px_rgba(0,0,0,0.65)] ${
        isDone ? '' : 'animate-save-chest-pulse'
      }`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ground Contact Shadow */}
      <rect x="8" y="54" width="48" height="4" fill="rgba(0,0,0,0.45)" />

      {/* Warm Interior Glow (visible when lid opens) */}
      {isLidOpen && (
        <>
          <rect x="12" y="22" width="40" height="8" fill="#1e1309" />
          <rect x="14" y="23" width="36" height="6" fill="#facc15" opacity="0.55" />
        </>
      )}

      {/* Chest Base Box (Oak Planks + Dark Oak Border) */}
      <rect x="8" y="28" width="48" height="27" fill="#3a210d" />
      <rect x="10" y="30" width="44" height="23" fill="#a8682d" />
      {/* Vertical Wood Plank Highlights */}
      <rect x="12" y="31" width="12" height="21" fill="#b87638" />
      <rect x="26" y="31" width="12" height="21" fill="#9c5e25" />
      <rect x="40" y="31" width="12" height="21" fill="#b87638" />
      {/* Base Dark Seam */}
      <rect x="10" y="28" width="44" height="3" fill="#2b1707" />
      <rect x="10" y="51" width="44" height="2" fill="#7a4618" />

      {/* Animated Hinged 2D Lid */}
      <g
        style={{
          transformOrigin: '10px 28px',
          transform: isLidOpen ? 'translateY(-7px) rotate(-14deg)' : 'translateY(0px) rotate(0deg)',
          transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        <rect x="8" y="13" width="48" height="16" fill="#3a210d" />
        <rect x="10" y="15" width="44" height="12" fill="#ba7939" />
        <rect x="10" y="15" width="44" height="3" fill="#cf8f4a" />
        <rect x="12" y="19" width="12" height="7" fill="#a8682d" />
        <rect x="26" y="19" width="12" height="7" fill="#c78340" />
        <rect x="40" y="19" width="12" height="7" fill="#a8682d" />
        {/* Iron/Silver Latch */}
        <rect x="28" y="24" width="8" height="9" fill="#2b2d31" />
        <rect x="29" y="25" width="6" height="7" fill="#e5e7eb" />
        <rect x="30" y="26" width="4" height="3" fill="#ffffff" />
        <rect x="31" y="29" width="2" height="2" fill="#4b5563" />
      </g>

      {/* Sealed Gold Sparkle when done */}
      {isDone && (
        <>
          <rect x="4" y="14" width="4" height="4" fill="#fde047" />
          <rect x="56" y="12" width="4" height="4" fill="#fde047" />
          <rect x="54" y="42" width="4" height="4" fill="#86efac" />
        </>
      )}
    </svg>
  </div>
);

const SAVING_DURATION_MS = 15000;

export const SavingWorldOverlay: React.FC<SavingWorldOverlayProps> = ({
  isOpen,
  worldName = '我的世界',
  educationMode = false,
  onComplete
}) => {
  const { tr } = useTr();
  const [progress, setProgress] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      return;
    }

    setProgress(0);
    const startTime = performance.now();
    let playedSeal = false;
    let finishTimer: number | null = null;

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const next = Math.min(100, Math.floor((elapsed / SAVING_DURATION_MS) * 100));
      setProgress((prev) => Math.max(prev, next));

      if (next >= 86 && !playedSeal) {
        playedSeal = true;
        soundManager.playCraftSuccess();
      }

      if (elapsed >= SAVING_DURATION_MS) {
        window.clearInterval(interval);
        setProgress(100);
        if (finishTimer === null) {
          finishTimer = window.setTimeout(() => {
            onCompleteRef.current();
          }, 150);
        }
      }
    }, 50);

    return () => {
      window.clearInterval(interval);
      if (finishTimer !== null) window.clearTimeout(finishTimer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isLidOpen = progress < 86;
  const isDone = progress >= 100;

  const statusText = tr(
    progress < 45
      ? '正在封存世界方塊與建築進度...'
      : progress < 86
      ? '正在將背包與冒險資料收入箱子...'
      : '儲存完成！即將返回主畫面...'
  );

  return (
    <div
      id="saving-world-screen"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-white select-none overflow-hidden font-mono p-4"
    >
      {/* Top-Left Animated Holiday/Normal Saving Smiley */}
      <div className="pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-5 pt-safe z-20">
        <SavingSmileyBadge status={isDone ? 'saved' : 'saving'} />
      </div>

      {/* 2D Animated Background Layer 1: Slow Rotating Echo of User Artwork */}
      {!imgFailed && (
        <img
          src={SAVE_BG_IMAGE_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="animate-save-bg-ring pointer-events-none absolute inset-0 m-auto h-[135vmax] w-[135vmax] object-contain opacity-20"
        />
      )}

      {/* 2D Animated Background Layer 2: Rhythmic Orbiting & Breathing Main 2D Artwork */}
      {!imgFailed ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <img
            src={SAVE_BG_IMAGE_SRC}
            alt={tr('儲存世界背景動畫')}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="animate-save-bg-orbit h-[88vmin] w-[88vmin] sm:h-[94vmin] sm:w-[94vmin] max-w-[920px] max-h-[920px] object-contain opacity-90"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,#ecfeff_0%,#f8fafc_60%,#e2e8f0_100%)]"
        />
      )}

      {/* Center 2D Chest Saving Plaque */}
      <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center bg-stone-950/88 border-t-2 border-l-2 border-[#6a6c70] border-b-4 border-r-4 border-black px-6 py-6 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
        <PixelChest2D isLidOpen={isLidOpen} isDone={isDone} />

        <h2
          id="saving-world-title"
          className="mt-2 text-lg sm:text-xl font-black text-white tracking-widest"
        >
          {tr(educationMode ? '正在儲存世界 · 教育版' : '正在儲存世界')}
        </h2>

        <div className="mt-1 text-xs font-bold text-amber-300 truncate max-w-full">
          {tr(worldName)}
        </div>

        <p className="mt-2 text-xs text-stone-200 min-h-[20px]">
          {statusText}
        </p>

        {/* Bedrock Segmented Progress Bar */}
        <div className="mt-4 w-full h-6 bg-[#141517] border-2 border-[#4d4f52] p-1 relative">
          <div className="w-full h-full bg-[#232426] overflow-hidden">
            <div
              className="h-full bg-[#3c8527] border-r-2 border-[#86efac] transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center text-[11px] font-black text-white tabular-nums">
            {progress}%
          </div>
        </div>
      </div>
    </div>
  );
};
