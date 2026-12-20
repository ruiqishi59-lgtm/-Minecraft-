import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';

export const DEFAULT_STUDIO_INTRO_COLOR = '#132a4a';

export const STUDIO_INTRO_COLOR_PRESETS: { id: string; label: string; hex: string }[] = [
  { id: 'navy', label: '深海藍', hex: '#132a4a' },
  { id: 'emerald', label: '翡翠青綠', hex: '#0f4c45' },
  { id: 'violet', label: '星空深紫', hex: '#2e1b4d' },
  { id: 'slate', label: '鋼鐵岩灰', hex: '#1e293b' },
  { id: 'obsidian', label: '黑曜夜幕', hex: '#14161f' },
  { id: 'amber', label: '琥珀赤棕', hex: '#7c2d12' },
  { id: 'crimson', label: '經典赤紅', hex: '#b91c1c' },
  { id: 'teal', label: '海洋青藍', hex: '#0e7490' }
];

interface StudioIntroSplashProps {
  backgroundColor?: string;
  audioEnabled?: boolean;
  onComplete: () => void;
}

interface GlyphSpec {
  char: string;
  tx: string;
  ty: string;
  rx: string;
  ry: string;
  rot: string;
}

const STUDIO_GLYPHS: GlyphSpec[] = [
  { char: 'R', tx: '-72px', ty: '-58px', rx: '75deg', ry: '-60deg', rot: '-32deg' },
  { char: 'i', tx: '-26px', ty: '64px', rx: '-65deg', ry: '45deg', rot: '22deg' },
  { char: 'c', tx: '0px', ty: '-68px', rx: '80deg', ry: '35deg', rot: '-20deg' },
  { char: 'k', tx: '28px', ty: '60px', rx: '-70deg', ry: '-50deg', rot: '26deg' },
  { char: 'i', tx: '-20px', ty: '-62px', rx: '65deg', ry: '55deg', rot: '-24deg' },
  { char: 'e', tx: '32px', ty: '56px', rx: '-60deg', ry: '-40deg', rot: '20deg' },
  { char: '-', tx: '0px', ty: '-48px', rx: '90deg', ry: '0deg', rot: '-38deg' },
  { char: '2', tx: '38px', ty: '-64px', rx: '70deg', ry: '55deg', rot: '26deg' },
  { char: '0', tx: '-34px', ty: '62px', rx: '-75deg', ry: '-50deg', rot: '-24deg' },
  { char: '1', tx: '28px', ty: '-60px', rx: '65deg', ry: '45deg', rot: '22deg' },
  { char: '5', tx: '76px', ty: '58px', rx: '-70deg', ry: '65deg', rot: '32deg' }
];

const BURST_OFFSETS = [
  { bx: '-24px', by: '-26px' },
  { bx: '26px', by: '-24px' },
  { bx: '-24px', by: '24px' },
  { bx: '26px', by: '26px' },
  { bx: '0px', by: '-34px' },
  { bx: '0px', by: '34px' },
  { bx: '-34px', by: '0px' },
  { bx: '34px', by: '0px' }
];

const AMBIENT_MOTES = [
  { left: '12%', top: '72%', size: 6, mx: '16px', dur: '4.2s', delay: '0s' },
  { left: '22%', top: '80%', size: 4, mx: '-14px', dur: '5.1s', delay: '0.6s' },
  { left: '34%', top: '76%', size: 5, mx: '18px', dur: '4.6s', delay: '1.2s' },
  { left: '50%', top: '84%', size: 7, mx: '-10px', dur: '4.0s', delay: '0.3s' },
  { left: '66%', top: '78%', size: 5, mx: '14px', dur: '4.9s', delay: '0.9s' },
  { left: '78%', top: '82%', size: 6, mx: '-18px', dur: '4.4s', delay: '1.5s' },
  { left: '88%', top: '70%', size: 4, mx: '12px', dur: '5.3s', delay: '0.4s' }
];

function sanitizeHexColor(hex?: string): string {
  if (!hex) return DEFAULT_STUDIO_INTRO_COLOR;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return DEFAULT_STUDIO_INTRO_COLOR;
}

function shadeHexColor(hex: string, factor: number): string {
  const clean = sanitizeHexColor(hex).slice(1);
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function isLightHexColor(hex: string): boolean {
  const clean = sanitizeHexColor(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.62;
}

const INTRO_DURATION_MS = 15000;
const PHASE_EMBLEM_AT_MS = 4500;
const PHASE_BLACK_BRAND_AT_MS = 8200;

export const StudioIntroSplash: React.FC<StudioIntroSplashProps> = ({
  backgroundColor,
  audioEnabled = true,
  onComplete
}) => {
  const { tr } = useTr();
  const [revealedCount, setRevealedCount] = useState(0);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [phase, setPhase] = useState<'spelling' | 'emblem' | 'black_brand'>('spelling');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [audioReady, setAudioReady] = useState<boolean>(() => soundManager.isAudioReady());
  const [replayCount, setReplayCount] = useState(0);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressPctRef = useRef<HTMLSpanElement | null>(null);

  const resolvedHex = useMemo(() => sanitizeHexColor(backgroundColor), [backgroundColor]);
  const isBlackPhase = phase === 'black_brand';
  const isLightBg = useMemo(
    () => (isBlackPhase ? false : isLightHexColor(resolvedHex)),
    [isBlackPhase, resolvedHex]
  );
  const centerHex = useMemo(() => shadeHexColor(resolvedHex, 1.08), [resolvedHex]);
  const edgeHex = useMemo(() => shadeHexColor(resolvedHex, 0.68), [resolvedHex]);
  const trackBgHex = useMemo(
    () => (isBlackPhase ? '#111111' : isLightBg ? '#1e293b' : shadeHexColor(resolvedHex, 0.56)),
    [isBlackPhase, isLightBg, resolvedHex]
  );

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  const audioEnabledRef = useRef(audioEnabled);
  audioEnabledRef.current = audioEnabled;

  const finishIntro = React.useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsFadingOut(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 420);
  }, []);

  // Unlock Web Audio cleanly on mount if permitted, or immediately on first user gesture
  useEffect(() => {
    if (!audioEnabled) return;
    let cancelled = false;

    const tryUnlock = () => {
      soundManager
        .unlockAudio()
        .then((ready) => {
          if (!cancelled && (ready || soundManager.isAudioReady())) {
            setAudioReady(true);
          }
        })
        .catch(() => {});
    };

    tryUnlock();

    const handleFirstGesture = () => {
      tryUnlock();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [audioEnabled]);

  useEffect(() => {
    completedRef.current = false;
    setIsFadingOut(false);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timers: number[] = [];
    const startTime = performance.now();
    let finishTimeout: number | null = null;

    if (prefersReduced) {
      setRevealedCount(STUDIO_GLYPHS.length);
      setShowSubtitle(true);
      setPhase('spelling');
      if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(0)';
      if (progressPctRef.current) progressPctRef.current.textContent = '0%';
      if (audioEnabledRef.current && soundManager.isAudioReady()) {
        soundManager.playStudioIntroSubtitleResolve();
      }
      timers.push(window.setTimeout(() => setPhase('emblem'), PHASE_EMBLEM_AT_MS));
      timers.push(window.setTimeout(() => setPhase('black_brand'), PHASE_BLACK_BRAND_AT_MS));
    } else {
      setRevealedCount(0);
      setShowSubtitle(false);
      setPhase('spelling');
      if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(0)';
      if (progressPctRef.current) progressPctRef.current.textContent = '0%';

      // Opening studio swell + 5 crest piece snaps
      if (audioEnabledRef.current) {
        timers.push(
          window.setTimeout(() => {
            if (audioEnabledRef.current && soundManager.isAudioReady()) {
              soundManager.playStudioIntroOpen();
            }
          }, 20)
        );
        [40, 130, 220, 310, 380].forEach((delay, tileIdx) => {
          timers.push(
            window.setTimeout(() => {
              if (audioEnabledRef.current && soundManager.isAudioReady()) {
                soundManager.playStudioIntroCrestTile(tileIdx);
              }
            }, delay)
          );
        });
      }

      // Phase 1: Unhurried block-by-block spelling of "Rickie-2015" with snap + marimba chime
      const startDelay = 480;
      const stepMs = 190;
      STUDIO_GLYPHS.forEach((glyph, idx) => {
        const t = window.setTimeout(() => {
          setRevealedCount((prev) => Math.max(prev, idx + 1));
          if (audioEnabledRef.current && soundManager.isAudioReady()) {
            soundManager.playStudioIntroLetterSnap(idx, glyph.char);
          }
        }, startDelay + idx * stepMs);
        timers.push(t);
      });

      const spelledAt = startDelay + STUDIO_GLYPHS.length * stepMs + 160;

      // Reveal horizontal divider + STUDIOS subtitle right after Rickie-2015 finishes spelling
      timers.push(
        window.setTimeout(() => {
          setShowSubtitle(true);
          if (audioEnabledRef.current && soundManager.isAudioReady()) {
            soundManager.playStudioIntroSubtitleResolve();
          }
        }, spelledAt)
      );

      // Phase 2: Switch to custom emblem image
      timers.push(
        window.setTimeout(() => {
          setPhase('emblem');
          if (audioEnabledRef.current && soundManager.isAudioReady()) {
            soundManager.playStudioIntroEmblemReveal();
          }
        }, PHASE_EMBLEM_AT_MS)
      );

      // Phase 3: Switch to pure black background 盜版Rickie-2015 screen
      timers.push(
        window.setTimeout(() => {
          setPhase('black_brand');
          if (audioEnabledRef.current && soundManager.isAudioReady()) {
            soundManager.playStudioIntroSubtitleResolve();
          }
        }, PHASE_BLACK_BRAND_AT_MS)
      );
    }

    // Smooth 60fps DOM-driven progress bar (zero React re-renders during animation)
    let rafId = 0;
    let lastShownPct = -1;
    const updateProgressFrame = () => {
      const elapsed = performance.now() - startTime;
      const ratio = Math.min(1, Math.max(0, elapsed / INTRO_DURATION_MS));
      const pct = Math.min(100, Math.floor(ratio * 100));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (pct !== lastShownPct && progressPctRef.current) {
        lastShownPct = pct;
        progressPctRef.current.textContent = `${pct}%`;
      }

      if (elapsed >= INTRO_DURATION_MS) {
        if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)';
        if (progressPctRef.current) progressPctRef.current.textContent = '100%';
        if (finishTimeout === null) {
          finishTimeout = window.setTimeout(() => {
            finishIntro();
          }, 120);
        }
        return;
      }
      rafId = window.requestAnimationFrame(updateProgressFrame);
    };
    rafId = window.requestAnimationFrame(updateProgressFrame);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      if (rafId) window.cancelAnimationFrame(rafId);
      if (finishTimeout !== null) window.clearTimeout(finishTimeout);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [finishIntro, replayCount]);

  const handleBackgroundTap = () => {
    if (!audioEnabled) return;
    soundManager
      .unlockAudio()
      .then((ready) => {
        if (ready || soundManager.isAudioReady()) {
          setAudioReady(true);
        }
      })
      .catch(() => {});
  };

  const handleEnableAndReplayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager
      .unlockAudio()
      .then((ready) => {
        if (ready || soundManager.isAudioReady()) {
          setAudioReady(true);
          setReplayCount((c) => c + 1);
        }
      })
      .catch(() => {});
  };

  const fgColor = isBlackPhase ? '#ffffff' : isLightBg ? '#0f172a' : '#ffffff';
  const subFgColor = isBlackPhase
    ? 'rgba(255,255,255,0.92)'
    : isLightBg
    ? 'rgba(15,23,42,0.88)'
    : 'rgba(255,255,255,0.94)';
  const shadowColor = isBlackPhase
    ? 'rgba(255,255,255,0.12)'
    : isLightBg
    ? 'rgba(255,255,255,0.45)'
    : 'rgba(0,0,0,0.45)';

  return (
    <div
      id="studio-intro-splash"
      onClick={handleBackgroundTap}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-between px-4 py-8 sm:p-10 select-none overflow-hidden transition-[opacity,background-color] duration-500 ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundColor: isBlackPhase ? '#000000' : resolvedHex,
        color: fgColor,
        fontFamily: '"Outfit", "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif'
      }}
      role="dialog"
      aria-label={tr('Rickie-2015 遊戲啟動畫面')}
    >
      {/* Separate Radial Gradient Layer (fades cleanly over opaque base color so MainMenu never flashes through) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isBlackPhase ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background: `radial-gradient(circle at 50% 45%, ${centerHex} 0%, ${resolvedHex} 55%, ${edgeHex} 100%)`
        }}
      />

      {/* Top Bar: Studio Brand & Audio/Skip Controls */}
      <div className="relative z-10 w-full max-w-4xl flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-2 text-xs font-bold tracking-widest"
          style={{ color: subFgColor }}
        >
          <span>{tr('盜版Rickie-2015')}</span>
        </div>

        <div className="flex items-center gap-2">
          {audioEnabled && !audioReady && (
            <button
              type="button"
              onClick={handleEnableAndReplayAudio}
              style={{
                borderColor: fgColor,
                backgroundColor: trackBgHex,
                color: '#ffffff'
              }}
              className="min-h-[44px] px-3.5 py-2 border-2 text-xs sm:text-sm font-bold tracking-wider transition-transform hover:scale-[1.02] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap shrink-0"
            >
              {tr('開啟音效重播')}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundManager.unlockAudio().catch(() => {});
              finishIntro();
            }}
            style={{
              borderColor: fgColor,
              backgroundColor: trackBgHex,
              color: '#ffffff'
            }}
            className="min-h-[44px] px-4 py-2 border-2 text-xs sm:text-sm font-bold tracking-wider transition-transform hover:scale-[1.02] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer whitespace-nowrap shrink-0"
          >
            {tr('略過動畫')}
          </button>
        </div>
      </div>

      {/* Background Atmospheric Perspective Grid & Floating Voxel Dust Motes */}
      {!isBlackPhase && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Subtle receding 3D voxel floor grid */}
          <div
            className="absolute inset-x-[-20%] bottom-[-18%] h-[58%] opacity-20"
            style={{
              backgroundImage: `linear-gradient(to right, ${fgColor}33 1px, transparent 1px), linear-gradient(to bottom, ${fgColor}33 1px, transparent 1px)`,
              backgroundSize: '42px 42px',
              transform: 'perspective(540px) rotateX(66deg)',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent 85%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent 85%)'
            }}
          />

          {/* Floating Voxel Dust Motes */}
          {AMBIENT_MOTES.map((mote, i) => (
            <span
              key={i}
              className="animate-studio-dust absolute"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                backgroundColor: fgColor,
                opacity: 0.45,
                ['--mx' as string]: mote.mx,
                ['--dur' as string]: mote.dur,
                animationDelay: mote.delay
              }}
            />
          ))}
        </div>
      )}

      {/* Center Stage: Phase 1 (3D Kinetic Spelled Company Name Rickie-2015) -> Phase 2 (Custom Crest Image) */}
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl my-auto text-center min-h-[300px] sm:min-h-[360px]">
        {phase === 'spelling' ? (
          <div className="relative flex flex-col items-center justify-center w-full">
            {/* Dual 3D Orbital Energy Halos Behind Crest */}
            <div
              className="pointer-events-none absolute -top-6 sm:-top-8 flex items-center justify-center"
              style={{ perspective: '700px' }}
              aria-hidden="true"
            >
              <div
                className="animate-studio-orbital h-40 w-40 sm:h-48 sm:w-48 rounded-full border-2 border-dashed opacity-35"
                style={{ borderColor: fgColor }}
              />
              <div
                className="animate-studio-orbital-reverse absolute h-52 w-52 sm:h-64 sm:w-64 rounded-full border opacity-20"
                style={{ borderColor: fgColor }}
              />
            </div>

            {/* 5-Piece Assembling 3D Voxel Emblem + Impact Shockwave */}
            <div className="relative mb-6 sm:mb-8 h-20 w-20 sm:h-24 sm:w-24 flex items-center justify-center">
              <div
                className="animate-studio-shockwave pointer-events-none absolute inset-0 rounded-xl border-2"
                style={{ borderColor: fgColor, animationDelay: '380ms' }}
                aria-hidden="true"
              />
              <svg
                viewBox="0 0 96 96"
                className="h-full w-full"
                style={{ filter: `drop-shadow(0 8px 0 ${shadowColor})` }}
                aria-hidden="true"
              >
                <g
                  className="animate-studio-crest"
                  style={{
                    ['--cx' as string]: '-38px',
                    ['--cy' as string]: '-36px',
                    ['--crot' as string]: '-32deg',
                    animationDelay: '40ms'
                  }}
                >
                  <rect x="8" y="8" width="36" height="36" rx="4" fill={fgColor} />
                  <rect x="16" y="16" width="14" height="14" rx="2" fill={resolvedHex} />
                </g>

                <g
                  className="animate-studio-crest"
                  style={{
                    ['--cx' as string]: '38px',
                    ['--cy' as string]: '-36px',
                    ['--crot' as string]: '32deg',
                    animationDelay: '130ms'
                  }}
                >
                  <rect x="52" y="8" width="36" height="36" rx="4" fill={fgColor} />
                  <rect x="62" y="18" width="16" height="16" rx="2" fill={resolvedHex} />
                </g>

                <g
                  className="animate-studio-crest"
                  style={{
                    ['--cx' as string]: '-38px',
                    ['--cy' as string]: '36px',
                    ['--crot' as string]: '28deg',
                    animationDelay: '220ms'
                  }}
                >
                  <rect x="8" y="52" width="36" height="36" rx="4" fill={fgColor} />
                  <rect x="18" y="62" width="16" height="16" rx="2" fill={resolvedHex} />
                </g>

                <g
                  className="animate-studio-crest"
                  style={{
                    ['--cx' as string]: '38px',
                    ['--cy' as string]: '36px',
                    ['--crot' as string]: '-28deg',
                    animationDelay: '310ms'
                  }}
                >
                  <rect x="52" y="52" width="36" height="36" rx="4" fill={fgColor} />
                  <rect x="62" y="62" width="14" height="14" rx="2" fill={resolvedHex} />
                </g>

                <g
                  className="animate-studio-crest"
                  style={{
                    ['--cx' as string]: '0px',
                    ['--cy' as string]: '-28px',
                    ['--crot' as string]: '60deg',
                    animationDelay: '380ms'
                  }}
                >
                  <rect x="34" y="34" width="28" height="28" rx="3" fill={fgColor} />
                  <rect x="42" y="42" width="12" height="12" rx="1.5" fill={resolvedHex} />
                </g>
              </svg>
            </div>

            {/* Spelled-Out Company Name: 3D Kinetic Slam + Shockwave + Specular Sweep */}
            <div className="relative px-3 py-2">
              {showSubtitle && (
                <>
                  <div
                    aria-hidden="true"
                    className="animate-studio-shockwave pointer-events-none absolute inset-0 rounded-2xl border-2"
                    style={{ borderColor: fgColor }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                  >
                    <div
                      className="animate-studio-word-sweep absolute inset-y-0 left-0 w-24 sm:w-32"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${fgColor}66, transparent)`
                      }}
                    />
                  </div>
                </>
              )}

              <h1
                className={`relative flex items-baseline justify-center whitespace-nowrap font-black tracking-[0.04em] sm:tracking-[0.06em] leading-none px-2 ${
                  showSubtitle ? 'animate-studio-word-impact' : ''
                }`}
                style={{
                  fontSize: 'clamp(2.2rem, 8vw, 5.2rem)',
                  color: fgColor,
                  textShadow: `0 2px 0 ${shadowColor}, 0 5px 0 ${shadowColor}, 0 10px 24px rgba(0,0,0,0.45)`
                }}
                aria-label="Rickie-2015"
              >
                {STUDIO_GLYPHS.map((glyph, idx) => {
                  const isRevealed = idx < revealedCount;
                  const isLatest = idx === revealedCount - 1 && !showSubtitle;
                  return (
                    <span
                      key={`${glyph.char}-${idx}`}
                      className="relative inline-flex items-center justify-center"
                    >
                      {isRevealed ? (
                        <>
                          <span
                            className="animate-studio-tile-epic inline-block will-change-transform"
                            style={{
                              ['--tx' as string]: glyph.tx,
                              ['--ty' as string]: glyph.ty,
                              ['--rx' as string]: glyph.rx,
                              ['--ry' as string]: glyph.ry,
                              ['--rot' as string]: glyph.rot
                            }}
                          >
                            {glyph.char}
                          </span>

                          {/* Expanding square voxel shockwave ring per letter */}
                          <span
                            aria-hidden="true"
                            className="animate-studio-ring-burst pointer-events-none absolute h-8 w-8 sm:h-12 sm:w-12 border-2"
                            style={{ borderColor: fgColor }}
                          />

                          {/* 8-way voxel spark burst */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 flex items-center justify-center"
                          >
                            {BURST_OFFSETS.map((b, bIdx) => (
                              <span
                                key={bIdx}
                                className="animate-studio-burst absolute h-1.5 w-1.5 sm:h-2 sm:w-2"
                                style={{
                                  backgroundColor: fgColor,
                                  ['--bx' as string]: b.bx,
                                  ['--by' as string]: b.by,
                                  animationDelay: `${bIdx * 18}ms`
                                }}
                              />
                            ))}
                          </span>

                          {/* Active kinetic scanner caret on the letter currently snapping in */}
                          {isLatest && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -right-1 top-0 bottom-0 w-[3px] animate-pulse"
                              style={{
                                backgroundColor: fgColor,
                                boxShadow: `0 0 12px ${fgColor}`
                              }}
                            />
                          )}
                        </>
                      ) : (
                        <span className="inline-block opacity-0" aria-hidden="true">
                          {glyph.char}
                        </span>
                      )}
                    </span>
                  );
                })}
              </h1>
            </div>

            {/* Horizontal Glowing Divider & 3D STUDIOS Subtitle */}
            <div className="mt-4 sm:mt-5 flex flex-col items-center min-h-[56px]">
              {showSubtitle && (
                <>
                  <div
                    className="animate-studio-line h-[3px] w-48 sm:w-72 origin-center mb-3"
                    style={{
                      backgroundColor: fgColor,
                      boxShadow: `0 0 14px ${fgColor}88`
                    }}
                  />
                  <div
                    className="animate-studio-sub-epic text-sm sm:text-lg font-black tracking-[0.52em] sm:tracking-[0.68em] pl-[0.52em] sm:pl-[0.68em]"
                    style={{ color: fgColor, textShadow: `0 3px 0 ${shadowColor}` }}
                  >
                    STUDIOS
                  </div>
                </>
              )}
            </div>
          </div>
        ) : phase === 'emblem' ? (
          /* Phase 2: Custom Emblem with 3D Orbital Halo */
          <div className="animate-studio-emblem-reveal relative flex flex-col items-center justify-center">
            <div
              className="pointer-events-none absolute -inset-8 flex items-center justify-center"
              style={{ perspective: '800px' }}
              aria-hidden="true"
            >
              <div
                className="animate-studio-orbital h-64 w-64 sm:h-72 sm:w-72 rounded-full border-2 border-dashed opacity-35"
                style={{ borderColor: fgColor }}
              />
            </div>

            <div
              className="relative h-44 w-44 sm:h-56 sm:w-56 rounded-full overflow-hidden border-4 bg-white shadow-[0_20px_56px_rgba(0,0,0,0.5)]"
              style={{ borderColor: fgColor }}
            >
              <img
                src="/assets/aistudio/1794704025036_94eb1249.jpg"
                alt={tr('Rickie-2015 官方標誌徽章')}
                className="h-full w-full object-cover"
              />
            </div>

            <div
              className="mt-5 text-xl sm:text-2xl font-black tracking-[0.22em]"
              style={{ color: fgColor, textShadow: `0 3px 0 ${shadowColor}` }}
            >
              Rickie-2015
            </div>
            <div
              className="mt-1 text-xs font-black tracking-[0.38em] pl-[0.38em]"
              style={{ color: subFgColor }}
            >
              STUDIOS
            </div>
          </div>
        ) : (
          /* Phase 3: Pure black background with 盜版Rickie-2015 brand + progress bar */
          <div className="animate-studio-emblem-reveal relative flex flex-col items-center justify-center w-full px-4">
            <div className="mb-5 flex items-center justify-center gap-2.5">
              <span className="h-3.5 w-3.5 bg-white inline-block" />
              <span className="h-3.5 w-3.5 bg-emerald-400 inline-block" />
              <span className="h-3.5 w-3.5 bg-white inline-block" />
            </div>

            <h2
              className="animate-studio-tile-epic font-black tracking-[0.06em] sm:tracking-[0.1em] text-white leading-tight whitespace-nowrap"
              style={{
                fontSize: 'clamp(2.1rem, 7.2vw, 4.5rem)',
                textShadow: '0 4px 0 rgba(255,255,255,0.16), 0 12px 28px rgba(0,0,0,0.8)',
                ['--tx' as string]: '0px',
                ['--ty' as string]: '-28px',
                ['--rx' as string]: '35deg',
                ['--ry' as string]: '0deg',
                ['--rot' as string]: '-4deg'
              }}
            >
              {tr('盜版Rickie-2015')}
            </h2>

            <div className="animate-studio-line mt-4 h-[2px] w-48 sm:w-64 bg-white/80 origin-center" />

            <p className="animate-studio-sub-epic mt-3 text-xs sm:text-sm font-bold tracking-[0.28em] text-white/80 uppercase">
              {tr('EDITION SANDBOX · 正在載入遊戲世界')}
            </p>
          </div>
        )}
      </div>

      {/* Bottom: Signature White-Bordered Loading Progress Bar */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-2.5">
        <div
          className="w-full h-4 sm:h-5 border-2 p-[3px] shadow-[0_3px_0_rgba(0,0,0,0.35)]"
          style={{ borderColor: fgColor, backgroundColor: trackBgHex }}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform"
            style={{
              backgroundColor: fgColor,
              transform: 'scaleX(0)'
            }}
          />
        </div>
        <div
          className="flex items-center gap-2 text-xs font-semibold tracking-wider tabular-nums"
          style={{ color: subFgColor }}
        >
          <span>
            {tr(
              phase === 'spelling'
                ? '正在拼出 Rickie-2015 標誌'
                : phase === 'emblem'
                ? '正在顯示工作室徽章'
                : '盜版Rickie-2015 載入中'
            )}
          </span>
          <span aria-hidden="true">·</span>
          <span ref={progressPctRef}>0%</span>
        </div>
      </div>
    </div>
  );
};
