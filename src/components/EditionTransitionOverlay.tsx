import React, { useEffect, useState } from 'react';
import { GraduationCap, Music, Sparkles, ShieldCheck } from 'lucide-react';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';

interface EditionTransitionOverlayProps {
  targetEdition: 'education' | 'original' | null;
  requiresAccountAuth: boolean;
  onComplete: () => void;
}

const TRANSITION_DURATION_MS = 15000;

export const EditionTransitionOverlay: React.FC<EditionTransitionOverlayProps> = ({
  targetEdition,
  requiresAccountAuth,
  onComplete
}) => {
  const { tr } = useTr();
  const [progress, setProgress] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!targetEdition) {
      setProgress(0);
      setPhaseIndex(0);
      return;
    }

    soundManager.playPortalAmbient();
    setProgress(0);
    setPhaseIndex(0);

    const startTime = performance.now();
    let playedDone = false;
    let finishTimer: number | null = null;

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const next = Math.min(100, Math.floor((elapsed / TRANSITION_DURATION_MS) * 100));
      setProgress((prev) => Math.max(prev, next));
      setPhaseIndex(next < 35 ? 0 : next < 75 ? 1 : 2);

      if (elapsed >= TRANSITION_DURATION_MS) {
        window.clearInterval(interval);
        setProgress(100);
        setPhaseIndex(2);
        if (!playedDone) {
          playedDone = true;
          soundManager.playCraftSuccess();
        }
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
  }, [targetEdition]);

  if (!targetEdition) return null;

  const isEdu = targetEdition === 'education';

  const statusSteps = isEdu
    ? [
        tr('正在啟動 盜版Rickie 教育版核心...'),
        tr('載入黑板/白板、化學實驗室與原版世界同步橋接...'),
        tr(
          requiresAccountAuth
            ? '即將前往教育版帳號驗證（僅限教育部帳號或管理員）...'
            : '帳號權限驗證通過！正在進入 教育版...'
        )
      ]
    : [
        tr('正在切回 盜版Rickie -2015 原版引擎...'),
        tr('整理原版冒險世界、方塊市集與原版介面...'),
        tr(
          requiresAccountAuth
            ? '即將前往一般 Google 帳號驗證以進入原版...'
            : '切換完成！正在回到 盜版Rickie -2015 原版...'
        )
      ];

  return (
    <div
      id="edition-transition-overlay"
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center p-6 select-none overflow-hidden font-mono transition-colors duration-500 ${
        isEdu
          ? 'bg-[radial-gradient(circle_at_center,#0f3557_0%,#081b2e_55%,#030912_100%)] text-sky-50'
          : 'bg-[radial-gradient(circle_at_center,#1b3d25_0%,#0d1f14_55%,#040906_100%)] text-emerald-50'
      }`}
    >
      {/* Ambient Animated Background Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: isEdu
            ? 'linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.22) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(52,211,153,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(52,211,153,0.22) 1px, transparent 1px)',
          backgroundSize: '36px 36px'
        }}
      />

      {/* Floating Accent Icons */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Music
          className={`animate-edition-float absolute top-[18%] left-[16%] h-7 w-7 opacity-60 ${
            isEdu ? 'text-cyan-300' : 'text-amber-300'
          }`}
        />
        <Sparkles
          className={`animate-edition-float absolute top-[22%] right-[18%] h-8 w-8 opacity-70 ${
            isEdu ? 'text-amber-300' : 'text-emerald-300'
          }`}
        />
        <Music
          className={`animate-edition-float absolute bottom-[22%] left-[22%] h-6 w-6 opacity-50 ${
            isEdu ? 'text-purple-300' : 'text-sky-300'
          }`}
        />
        <GraduationCap
          className={`animate-edition-float absolute bottom-[20%] right-[20%] h-8 w-8 opacity-65 ${
            isEdu ? 'text-sky-300' : 'text-amber-300'
          }`}
        />
      </div>

      {/* Central Animated Crest Card with User's Emblem */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full">
        <div className="relative flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60 mb-6">
          {/* Outer Rotating Aura Ring */}
          <div
            className={`animate-edition-spin absolute inset-0 rounded-full border-4 border-dashed ${
              isEdu
                ? 'border-cyan-400/70 shadow-[0_0_50px_rgba(34,211,238,0.35)]'
                : 'border-emerald-400/70 shadow-[0_0_50px_rgba(52,211,153,0.35)]'
            }`}
          />

          {/* Inner Counter-Rotating Accent Ring */}
          <div
            className={`animate-edition-spin-reverse absolute inset-3 rounded-full border-2 ${
              isEdu ? 'border-amber-400/80' : 'border-amber-300/75'
            }`}
          />

          {/* User Custom Crest Image */}
          <div className="animate-edition-emblem relative h-40 w-40 sm:h-44 sm:w-44 rounded-full overflow-hidden border-4 border-white/90 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
            <img
              src="/assets/aistudio/1794704025036_94eb1249.jpg"
              alt={tr('盜版Rickie 版本切換徽章')}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Edition Switch Badge */}
        <div
          className={`mb-2 inline-flex items-center gap-2 border-2 border-black px-3.5 py-1 text-xs font-black tracking-widest shadow-[0_4px_0_rgba(0,0,0,0.6)] ${
            isEdu
              ? 'bg-[#17558c] text-sky-100'
              : 'bg-[#2e6f40] text-emerald-100'
          }`}
        >
          {isEdu ? <GraduationCap className="h-4 w-4 text-amber-300" /> : <ShieldCheck className="h-4 w-4 text-emerald-300" />}
          <span>{tr(isEdu ? 'EDUCATION EDITION · 教育版切換動畫' : 'ORIGINAL EDITION · 原版切換動畫')}</span>
        </div>

        <h2
          className="text-2xl sm:text-3xl font-black tracking-wider text-white mb-2"
          style={{ textShadow: '0 3px 0 rgba(0,0,0,0.85)' }}
        >
          {tr(isEdu ? '正在前往 盜版Rickie 教育版' : '正在返回 盜版Rickie -2015 原版')}
        </h2>

        <p className="text-xs sm:text-sm font-bold text-slate-200 min-h-[40px] flex items-center justify-center px-2">
          {statusSteps[phaseIndex]}
        </p>

        {/* Smooth Progress Bar */}
        <div className="mt-4 w-full max-w-xs border-2 border-black bg-slate-950/90 p-1 shadow-[0_4px_0_rgba(0,0,0,0.65)]">
          <div className="relative h-4 w-full overflow-hidden bg-slate-800">
            <div
              className={`h-full transition-all duration-100 ease-linear relative overflow-hidden ${
                isEdu
                  ? 'bg-gradient-to-r from-cyan-500 via-sky-400 to-amber-300'
                  : 'bg-gradient-to-r from-emerald-500 via-green-400 to-amber-300'
              }`}
              style={{ width: `${progress}%` }}
            >
              <div className="animate-edition-shimmer absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] tabular-nums">
              {progress}%
            </div>
          </div>
        </div>

        <div className="mt-3 text-[11px] text-slate-400 tracking-wide">
          {tr(
            isEdu
              ? '教育版與原版帳號分開保護・切換驗證中'
              : '原版與教育版分開隔離・切換驗證中'
          )}
        </div>
      </div>
    </div>
  );
};
