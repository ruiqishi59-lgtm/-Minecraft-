import React, { useRef, useState, useEffect, useCallback } from 'react';
import { PlayerController } from '../game/player';
import { VoxelWorld } from '../game/world';
import { MobManager } from '../game/mobs';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Shield,
  Pickaxe,
  Box,
  Utensils
} from 'lucide-react';
import { EDIBLE_FOOD_IDS } from '../game/crafting';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';
import { useFullscreen } from '../utils/fullscreen';

export type TouchControlScheme = 'dpad' | 'joystick_aim' | 'joystick_tap';

interface MobileControlsProps {
  player: PlayerController | null;
  world: VoxelWorld | null;
  mobManager: MobManager | null;
  onMineOrAttack: () => void;
  onStartMining?: () => void;
  onStopMining?: () => void;
  onPlaceOrUse: () => void;
  onEatFood?: () => boolean | void;
  isFlying: boolean;
  onToggleFly: () => void;
  onOpenCrafting?: () => void;
  onOpenInventory?: () => void;
  onTogglePerspective?: () => void;
  onOpenTouchSettings?: () => void;
  gameMode?: 'survival' | 'creative';
  controlScheme?: TouchControlScheme;
  buttonSize?: number;
  swapJumpAndSneak?: boolean;
  splitControls?: boolean;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  player,
  world,
  mobManager,
  onMineOrAttack,
  onStartMining,
  onStopMining,
  onPlaceOrUse,
  onEatFood,
  isFlying,
  onToggleFly,
  gameMode = 'survival',
  controlScheme = 'dpad',
  buttonSize = 100,
  swapJumpAndSneak = false,
  splitControls = false
}) => {
  const { tr } = useTr();
  const { isFullscreenLike, fullscreenScale, userScaleFactor } = useFullscreen();
  // Virtual Joystick states
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const [joystickActive, setJoystickActive] = useState(false);
  const [stickPos, setStickPos] = useState({ x: 0, y: 0 });
  const joystickPointerIdRef = useRef<number | null>(null);

  // D-Pad states (supports smooth finger-sliding across directions)
  const dpadRef = useRef<HTMLDivElement>(null);
  const dpadPointerIdRef = useRef<number | null>(null);
  const [activeDpadDir, setActiveDpadDir] = useState<{
    up: boolean;
    down: boolean;
    left: boolean;
    right: boolean;
  }>({ up: false, down: false, left: false, right: false });
  const lastForwardTapRef = useRef<number>(0);
  const prevForwardActiveRef = useRef<boolean>(false);

  // Double-tap Jump to toggle Creative Flight
  const lastJumpTapRef = useRef<number>(0);

  // Sprint & Sneak toggle states
  const [sprintActive, setSprintActive] = useState(false);
  const [sneakToggle, setSneakToggle] = useState<boolean>(() => Boolean(player?.touchSneakActive));

  useEffect(() => {
    if (player) {
      setSneakToggle(Boolean(player.touchSneakActive));
    }
  }, [player, isFlying]);

  // Responsive check to lift controls above bottom hotbar on narrow viewports
  const [isNarrowLayout, setIsNarrowLayout] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 960 : false
  );

  useEffect(() => {
    const onResize = () => {
      setIsNarrowLayout(window.innerWidth < 960);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Look pointer drag & tap/hold interaction states
  const lookPointerIdRef = useRef<number | null>(null);
  const lastLookPosRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartTimeRef = useRef<number>(0);
  const pointerStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const holdMiningTriggeredRef = useRef<boolean>(false);
  const holdMineTimerRef = useRef<number | null>(null);
  const holdEatingTriggeredRef = useRef<boolean>(false);
  const holdEatTimerRef = useRef<number | null>(null);
  const eatProgressIntervalRef = useRef<number | null>(null);

  // Continuous mine & place intervals
  const mineIntervalRef = useRef<number | null>(null);
  const placeIntervalRef = useRef<number | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (holdMineTimerRef.current !== null) {
      window.clearTimeout(holdMineTimerRef.current);
      holdMineTimerRef.current = null;
    }
    if (holdEatTimerRef.current !== null) {
      window.clearTimeout(holdEatTimerRef.current);
      holdEatTimerRef.current = null;
    }
  }, []);

  const stopHoldingToEat = useCallback(() => {
    if (eatProgressIntervalRef.current !== null) {
      window.clearInterval(eatProgressIntervalRef.current);
      eatProgressIntervalRef.current = null;
    }
  }, []);

  const stopMining = useCallback(() => {
    if (onStopMining) {
      onStopMining();
    }
    if (mineIntervalRef.current !== null) {
      window.clearInterval(mineIntervalRef.current);
      mineIntervalRef.current = null;
    }
  }, [onStopMining]);

  const startMining = useCallback(() => {
    if (onStartMining) {
      onStartMining();
    } else {
      onMineOrAttack();
      if (mineIntervalRef.current === null) {
        mineIntervalRef.current = window.setInterval(() => {
          onMineOrAttack();
        }, 240);
      }
    }
  }, [onStartMining, onMineOrAttack]);

  const stopPlacing = useCallback(() => {
    if (placeIntervalRef.current !== null) {
      window.clearInterval(placeIntervalRef.current);
      placeIntervalRef.current = null;
    }
  }, []);

  const startPlacing = useCallback(() => {
    onPlaceOrUse();
    if (placeIntervalRef.current === null) {
      placeIntervalRef.current = window.setInterval(() => {
        onPlaceOrUse();
      }, 210);
    }
  }, [onPlaceOrUse]);

  // Clean up intervals and pointer states when unmounted or switching schemes
  useEffect(() => {
    return () => {
      clearHoldTimer();
      stopHoldingToEat();
      stopMining();
      stopPlacing();
      if (player) {
        player.touchMoveVector = { x: 0, y: 0 };
        player.touchJumpActive = false;
        player.touchFlyUpActive = false;
        player.touchFlyDownActive = false;
        player.touchSprintActive = false;
      }
    };
  }, [player, clearHoldTimer, stopHoldingToEat, stopMining, stopPlacing, controlScheme]);

  const isTapMode = (controlScheme === 'dpad' || controlScheme === 'joystick_tap') && !splitControls;

  // --- 1. Screen Look Surface + Tap to Place / Hold to Eat (Food) or Break (Blocks) ---
  const handleLookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('[data-touch-control="true"]')) return;
    if (lookPointerIdRef.current !== null) return;
    if (e.pointerId === joystickPointerIdRef.current || e.pointerId === dpadPointerIdRef.current) return;

    lookPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    lastLookPosRef.current = { x: e.clientX, y: e.clientY };
    pointerStartPosRef.current = { x: e.clientX, y: e.clientY };
    pointerStartTimeRef.current = Date.now();
    holdMiningTriggeredRef.current = false;
    holdEatingTriggeredRef.current = false;

    clearHoldTimer();
    stopHoldingToEat();

    const activeItem = player?.getActiveItem();
    const isHoldingFood = Boolean(activeItem && EDIBLE_FOOD_IDS.has(activeItem.id));

    if (isHoldingFood && activeItem) {
      holdEatTimerRef.current = window.setTimeout(() => {
        if (lookPointerIdRef.current !== e.pointerId || holdEatingTriggeredRef.current) return;
        holdEatingTriggeredRef.current = true;
        let elapsed = 0;
        let chewSoundAccum = 190;
        const durationMs = 520;
        const tickMs = 40;

        const currentFood = player?.getActiveItem();
        if (!currentFood || !EDIBLE_FOOD_IDS.has(currentFood.id)) {
          stopHoldingToEat();
          return;
        }

        eatProgressIntervalRef.current = window.setInterval(() => {
          if (lookPointerIdRef.current !== e.pointerId || !player) {
            stopHoldingToEat();
            return;
          }
          const heldNow = player.getActiveItem();
          if (!heldNow || !EDIBLE_FOOD_IDS.has(heldNow.id)) {
            stopHoldingToEat();
            return;
          }

          elapsed += tickMs;
          chewSoundAccum += tickMs;
          if (player.eatAnimationTimer <= 0.08) {
            player.triggerEatAnimation();
          }
          if (chewSoundAccum >= 190) {
            chewSoundAccum = 0;
            soundManager.playEating();
          }

          if (elapsed >= durationMs) {
            if (onEatFood) {
              onEatFood();
            } else {
              onPlaceOrUse();
            }
            const nextHeld = player.getActiveItem();
            const stillHungryOrHurt =
              player.stats.hunger < player.stats.maxHunger ||
              player.stats.health < player.stats.maxHealth;
            if (nextHeld && EDIBLE_FOOD_IDS.has(nextHeld.id) && stillHungryOrHurt) {
              elapsed = 0;
              chewSoundAccum = 0;
            } else {
              stopHoldingToEat();
            }
          }
        }, tickMs);
      }, 160);
    } else if (isTapMode) {
      holdMineTimerRef.current = window.setTimeout(() => {
        if (lookPointerIdRef.current === e.pointerId && !holdMiningTriggeredRef.current) {
          holdMiningTriggeredRef.current = true;
          startMining();
        }
      }, 220);
    }
  };

  const handleLookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== lookPointerIdRef.current || !lastLookPosRef.current || !player) return;

    const deltaX = e.clientX - lastLookPosRef.current.x;
    const deltaY = e.clientY - lastLookPosRef.current.y;

    if (pointerStartPosRef.current && !holdMiningTriggeredRef.current && !holdEatingTriggeredRef.current) {
      const totalDist = Math.hypot(
        e.clientX - pointerStartPosRef.current.x,
        e.clientY - pointerStartPosRef.current.y
      );
      if (totalDist > 14) {
        clearHoldTimer();
      }
    }

    const sensitivity = window.innerWidth >= 768 ? 0.0036 : 0.0044;
    player.rotateLook(deltaX, deltaY, sensitivity);
    lastLookPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== lookPointerIdRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    clearHoldTimer();
    stopHoldingToEat();
    if (holdEatingTriggeredRef.current) {
      // Completed or cancelled hold-to-eat cleanly without triggering block break/attack
    } else if (holdMiningTriggeredRef.current) {
      stopMining();
    } else if (pointerStartPosRef.current) {
      const duration = Date.now() - pointerStartTimeRef.current;
      const dist = Math.hypot(
        e.clientX - pointerStartPosRef.current.x,
        e.clientY - pointerStartPosRef.current.y
      );
      if (duration < 220 && dist < 14) {
        if (isTapMode) {
          // Tap screen: attack mob if in direct unobstructed line-of-sight, otherwise place block / interact / eat
          let hitUnobstructedMob = false;
          if (player && mobManager) {
            const eyePos = player.getEyePosition();
            const lookDir = player.getLookDirection();
            const mobRay = mobManager.checkPlayerAttackRay(eyePos, lookDir, 3.8);
            if (mobRay) {
              const blockRay = world ? world.raycastVoxel(eyePos, lookDir, 5.5) : null;
              const blockDist = blockRay?.hit
                ? Math.hypot(
                    blockRay.blockPos.x + 0.5 - eyePos.x,
                    blockRay.blockPos.y + 0.5 - eyePos.y,
                    blockRay.blockPos.z + 0.5 - eyePos.z
                  )
                : Infinity;
              if (mobRay.distance <= blockDist) {
                hitUnobstructedMob = true;
              }
            }
          }
          if (hitUnobstructedMob) {
            onMineOrAttack();
          } else {
            onPlaceOrUse();
          }
        } else {
          onMineOrAttack();
        }
      }
    }

    lookPointerIdRef.current = null;
    lastLookPosRef.current = null;
    pointerStartPosRef.current = null;
    holdMiningTriggeredRef.current = false;
    holdEatingTriggeredRef.current = false;
  };

  // --- 2A. Virtual Joystick Handlers ---
  const updateJoystickPos = (clientX: number, clientY: number) => {
    if (!joystickBaseRef.current || !player) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const maxRadius = rect.width / 2;
    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setStickPos({ x: dx, y: dy });

    if (dist < 6) {
      player.touchMoveVector = { x: 0, y: 0 };
      if (sprintActive) {
        setSprintActive(false);
        player.touchSprintActive = false;
      }
      return;
    }

    const nx = dx / maxRadius;
    const ny = -(dy / maxRadius);
    player.touchMoveVector = { x: nx, y: ny };

    const wantsSprint = !sneakToggle && ny > 0.88 && dist >= maxRadius * 0.9;
    if (wantsSprint !== sprintActive) {
      setSprintActive(wantsSprint);
      player.touchSprintActive = wantsSprint;
    }
  };

  const handleJoystickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joystickPointerIdRef.current !== null) return;
    joystickPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    setJoystickActive(true);
    updateJoystickPos(e.clientX, e.clientY);
  };

  const handleJoystickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joystickPointerIdRef.current) return;
    e.stopPropagation();
    updateJoystickPos(e.clientX, e.clientY);
  };

  const handleJoystickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joystickPointerIdRef.current) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    joystickPointerIdRef.current = null;
    setJoystickActive(false);
    setStickPos({ x: 0, y: 0 });
    setSprintActive(false);
    if (player) {
      player.touchMoveVector = { x: 0, y: 0 };
      player.touchSprintActive = false;
    }
  };

  // --- 2B. Classic 3x3 Slideable D-Pad Handlers ---
  const updateDpadFromPoint = (clientX: number, clientY: number, isInitialDown: boolean) => {
    if (!dpadRef.current || !player) return;
    const rect = dpadRef.current.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;

    const col = relX < 0.34 ? 0 : relX > 0.66 ? 2 : 1;
    const row = relY < 0.34 ? 0 : relY > 0.66 ? 2 : 1;

    // Center cell (row=1, col=1) acts as Sneak toggle on initial tap (tap once to crouch, tap again to restore)
    if (row === 1 && col === 1) {
      if (isInitialDown) {
        const nextSneak = !player.touchSneakActive;
        setSneakToggle(nextSneak);
        if (nextSneak && sprintActive) {
          setSprintActive(false);
          player.touchSprintActive = false;
        }
        player.touchSneakActive = nextSneak;
        player.isSneaking = nextSneak;
      }
      setActiveDpadDir({ up: false, down: false, left: false, right: false });
      player.touchMoveVector = { x: 0, y: 0 };
      prevForwardActiveRef.current = false;
      return;
    }

    const up = row === 0;
    const down = row === 2 && col === 1;
    const left = col === 0 && (row === 0 || row === 1);
    const right = col === 2 && (row === 0 || row === 1);

    // Double-tap Forward triggers Sprint just like classic PE/Bedrock
    if (up && !left && !right && (isInitialDown || !prevForwardActiveRef.current)) {
      const now = performance.now();
      if (now - lastForwardTapRef.current < 300 && !sneakToggle) {
        setSprintActive(true);
        player.touchSprintActive = true;
      }
      lastForwardTapRef.current = now;
    }
    if (!up && sprintActive) {
      setSprintActive(false);
      player.touchSprintActive = false;
    }
    prevForwardActiveRef.current = up;

    setActiveDpadDir({ up, down, left, right });

    let vx = (right ? 1 : 0) - (left ? 1 : 0);
    let vy = (up ? 1 : 0) - (down ? 1 : 0);
    if (vx !== 0 && vy !== 0) {
      const inv = 1 / Math.SQRT2;
      vx *= inv;
      vy *= inv;
    }
    player.touchMoveVector = { x: vx, y: vy };
  };

  const handleDpadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (dpadPointerIdRef.current !== null) return;
    dpadPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    updateDpadFromPoint(e.clientX, e.clientY, true);
  };

  const handleDpadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== dpadPointerIdRef.current) return;
    e.stopPropagation();
    updateDpadFromPoint(e.clientX, e.clientY, false);
  };

  const handleDpadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== dpadPointerIdRef.current) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    dpadPointerIdRef.current = null;
    prevForwardActiveRef.current = false;
    setActiveDpadDir({ up: false, down: false, left: false, right: false });
    setSprintActive(false);
    if (player) {
      player.touchMoveVector = { x: 0, y: 0 };
      player.touchSprintActive = false;
    }
  };

  // --- 3. Jump Button (Double-tap toggles Flight in Creative Mode ONLY) ---
  const handleJumpPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    const now = performance.now();
    if (gameMode === 'creative' && now - lastJumpTapRef.current < 360) {
      lastJumpTapRef.current = 0;
      if (!isFlying && sneakToggle) {
        setSneakToggle(false);
      }
      if (player) {
        player.touchJumpActive = false;
        player.touchFlyUpActive = false;
        player.touchFlyDownActive = false;
        if (!isFlying) {
          player.touchSneakActive = false;
          player.isSneaking = false;
        }
      }
      onToggleFly();
      return;
    }
    lastJumpTapRef.current = now;
    if (player) {
      player.touchJumpActive = true;
      if (gameMode === 'creative' && isFlying) {
        player.touchFlyUpActive = true;
      }
    }
  };

  const handleJumpPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    if (player) {
      player.touchJumpActive = false;
      player.touchFlyUpActive = false;
    }
  };

  const handleToggleSneak = (e: React.PointerEvent) => {
    e.stopPropagation();
    const next = player ? !player.touchSneakActive : !sneakToggle;
    setSneakToggle(next);
    if (next && sprintActive) {
      setSprintActive(false);
      if (player) player.touchSprintActive = false;
    }
    if (player) {
      player.touchSneakActive = next;
      player.isSneaking = next;
    }
  };

  const fsBoost = isFullscreenLike ? Math.min(1.26, Math.max(1.08, fullscreenScale * 0.94)) : 1;
  const uiBoost = Math.max(0.85, Math.min(1.25, userScaleFactor));
  const scale = Number(
    Math.max(0.78, Math.min(1.62, ((buttonSize || 100) / 100) * fsBoost * uiBoost)).toFixed(3)
  );
  const bottomOffsetClass = isNarrowLayout ? 'bottom-28 sm:bottom-32' : 'bottom-6 lg:bottom-8';

  const jumpButton = (
    <button
      key="jump"
      type="button"
      onPointerDown={handleJumpPointerDown}
      onPointerUp={handleJumpPointerUp}
      onPointerCancel={handleJumpPointerUp}
      onPointerLeave={(e) => {
        if (e.buttons === 0 && player) {
          player.touchJumpActive = false;
          player.touchFlyUpActive = false;
        }
      }}
      className={`flex h-16 w-16 md:h-[72px] md:w-[72px] items-center justify-center rounded border-2 shadow-2xl backdrop-blur-sm active:scale-95 transition-colors ${
        gameMode === 'creative' && isFlying
          ? 'border-amber-300 bg-amber-600/80 text-white active:bg-amber-500'
          : 'border-[#a8adb3]/85 bg-[#2d2f33]/75 text-white active:bg-[#3c8527]/85'
      }`}
      title={tr(gameMode === 'creative' ? '跳躍（連點兩下切換飛行）' : '跳躍')}
      aria-label={tr('跳躍')}
    >
      <ArrowUp className="h-7 w-7 stroke-[2.8]" />
    </button>
  );

  const sneakButton = (
    <button
      key="sneak"
      type="button"
      onPointerDown={handleToggleSneak}
      onPointerUp={(e) => e.stopPropagation()}
      onPointerCancel={(e) => e.stopPropagation()}
      className={`flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded border-2 shadow-lg backdrop-blur-sm active:scale-95 transition-colors ${
        sneakToggle
          ? 'border-sky-300 bg-sky-600/90 text-white'
          : 'border-[#a8adb3]/75 bg-[#2d2f33]/75 text-stone-100'
      }`}
      title={tr('按一下蹲下，再按一下恢復站立')}
      aria-label={tr('蹲下切換')}
    >
      <Shield className="h-5 w-5" />
    </button>
  );

  const showDedicatedActionButtons = controlScheme === 'joystick_aim' || splitControls;
  const showCreativeFlightControls = gameMode === 'creative' && isFlying;

  return (
    <div className="absolute inset-0 z-30 select-none overflow-hidden touch-none pointer-events-none">
      {/* 1. Full Screen Pointer Surface: Tap to Place/Use, Hold Food to Eat, Hold Block to Break, Drag to Look */}
      <div
        onPointerDown={handleLookPointerDown}
        onPointerMove={handleLookPointerMove}
        onPointerUp={handleLookPointerUp}
        onPointerCancel={handleLookPointerUp}
        className="pointer-events-auto absolute inset-0 z-0 touch-none"
      />

      {/* 2. Left Movement Cluster (Clean Classic D-Pad or Virtual Joystick) */}
      <div
        data-touch-control="true"
        style={{ transform: `scale(${scale})`, transformOrigin: 'bottom left' }}
        className={`pointer-events-auto absolute left-4 md:left-7 z-20 flex flex-col items-start gap-2 pb-safe ${bottomOffsetClass}`}
      >
        {controlScheme === 'dpad' ? (
          /* Classic Bedrock 3x3 Slideable D-Pad (Forward, Back, Left, Right, Center Sneak) */
          <div
            ref={dpadRef}
            onPointerDown={handleDpadPointerDown}
            onPointerMove={handleDpadPointerMove}
            onPointerUp={handleDpadPointerUp}
            onPointerCancel={handleDpadPointerUp}
            className="grid grid-cols-3 grid-rows-3 gap-1 w-[156px] h-[156px] sm:w-[168px] sm:h-[168px] touch-none select-none"
            aria-label={tr('十字方向移動鍵')}
          >
            {/* Top-Left Diagonal */}
            <div
              className={`flex items-center justify-center rounded border transition-colors ${
                activeDpadDir.up && activeDpadDir.left
                  ? 'border-white bg-white/35 text-white'
                  : 'border-white/20 bg-[#252629]/35 text-white/50'
              }`}
            >
              <span className="text-xs font-black">↖</span>
            </div>

            {/* Forward (Double-tap to Sprint) */}
            <div
              className={`flex items-center justify-center rounded border-2 transition-colors ${
                activeDpadDir.up && !activeDpadDir.left && !activeDpadDir.right
                  ? sprintActive
                    ? 'border-amber-300 bg-amber-500/60 text-white'
                    : 'border-white bg-white/40 text-white'
                  : 'border-white/55 bg-[#2b2d30]/75 text-white'
              }`}
            >
              <ArrowUp className="h-6 w-6 stroke-[2.6]" />
            </div>

            {/* Top-Right Diagonal */}
            <div
              className={`flex items-center justify-center rounded border transition-colors ${
                activeDpadDir.up && activeDpadDir.right
                  ? 'border-white bg-white/35 text-white'
                  : 'border-white/20 bg-[#252629]/35 text-white/50'
              }`}
            >
              <span className="text-xs font-black">↗</span>
            </div>

            {/* Left */}
            <div
              className={`flex items-center justify-center rounded border-2 transition-colors ${
                activeDpadDir.left && !activeDpadDir.up
                  ? 'border-white bg-white/40 text-white'
                  : 'border-white/55 bg-[#2b2d30]/75 text-white'
              }`}
            >
              <ArrowLeft className="h-6 w-6 stroke-[2.6]" />
            </div>

            {/* Center Sneak Button */}
            <div
              className={`flex items-center justify-center rounded border-2 transition-colors ${
                sneakToggle
                  ? 'border-sky-300 bg-sky-600/85 text-white'
                  : 'border-white/45 bg-[#1f2023]/80 text-white/90'
              }`}
              title={tr('點擊切換潛行')}
            >
              <div
                className={`h-4 w-4 rotate-45 border-2 ${
                  sneakToggle ? 'border-white bg-white' : 'border-white/80'
                }`}
              />
            </div>

            {/* Right */}
            <div
              className={`flex items-center justify-center rounded border-2 transition-colors ${
                activeDpadDir.right && !activeDpadDir.up
                  ? 'border-white bg-white/40 text-white'
                  : 'border-white/55 bg-[#2b2d30]/75 text-white'
              }`}
            >
              <ArrowRight className="h-6 w-6 stroke-[2.6]" />
            </div>

            <div aria-hidden="true" />

            {/* Backward */}
            <div
              className={`flex items-center justify-center rounded border-2 transition-colors ${
                activeDpadDir.down
                  ? 'border-white bg-white/40 text-white'
                  : 'border-white/55 bg-[#2b2d30]/75 text-white'
              }`}
            >
              <ArrowDown className="h-6 w-6 stroke-[2.6]" />
            </div>

            <div aria-hidden="true" />
          </div>
        ) : (
          /* Bedrock Virtual Analog Joystick */
          <div
            ref={joystickBaseRef}
            onPointerDown={handleJoystickPointerDown}
            onPointerMove={handleJoystickPointerMove}
            onPointerUp={handleJoystickPointerUp}
            onPointerCancel={handleJoystickPointerUp}
            className={`relative flex h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36 items-center justify-center rounded-full border-2 shadow-2xl backdrop-blur-sm transition-colors touch-none ${
              joystickActive
                ? 'border-white bg-[#252629]/70'
                : 'border-white/45 bg-[#252629]/50'
            }`}
          >
            <div className="h-5 w-5 rounded-full border border-white/30 bg-white/15" />
            <div
              className="absolute h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 rounded-full border-2 border-white/90 bg-white/75 shadow-lg transition-transform duration-75"
              style={{
                transform: `translate(${stickPos.x}px, ${stickPos.y}px)`
              }}
            />
          </div>
        )}
      </div>

      {/* 3. Right Action Cluster: Clean Jump Button (+ Creative Flight Up/Down only when Flying in Creative) */}
      <div
        data-touch-control="true"
        style={{ transform: `scale(${scale})`, transformOrigin: 'bottom right' }}
        className={`pointer-events-auto absolute right-4 md:right-7 z-20 flex flex-col items-end gap-2.5 pb-safe ${bottomOffsetClass}`}
      >
        {/* Dedicated Action Row (Only shown when player selects Joystick & Aim or Split Controls) */}
        {showDedicatedActionButtons && (() => {
          const held = player?.getActiveItem();
          const holdingFood = Boolean(held && EDIBLE_FOOD_IDS.has(held.id));
          return (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                startPlacing();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                stopPlacing();
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                stopPlacing();
              }}
              className={`flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded border-2 text-white shadow-xl backdrop-blur-sm active:scale-95 ${
                holdingFood
                  ? 'border-emerald-300/90 bg-emerald-700/85 active:bg-emerald-600'
                  : 'border-sky-300/80 bg-[#1e3a5f]/85 active:bg-sky-600'
              }`}
              title={holdingFood ? tr('進食補充飽食度') : tr('放置方塊 / 互動 / 使用道具')}
            >
              {holdingFood ? <Utensils className="h-6 w-6" /> : <Box className="h-6 w-6" />}
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                startMining();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                stopMining();
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                stopMining();
              }}
              className="flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded border-2 border-rose-400/80 bg-[#5c1c24]/85 text-white shadow-xl backdrop-blur-sm active:scale-95 active:bg-rose-600"
              title={tr('破壞方塊 / 攻擊怪物')}
            >
              <Pickaxe className="h-6 w-6" />
            </button>
          </div>
          );
        })()}

        {/* Creative Mode Flying Controls (shown ONLY when flying in Creative Mode) */}
        {showCreativeFlightControls ? (
          <div className="flex flex-col items-center gap-2">
            {jumpButton}
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {}
                if (player) player.touchFlyDownActive = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch {}
                if (player) player.touchFlyDownActive = false;
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                try {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                } catch {}
                if (player) player.touchFlyDownActive = false;
              }}
              className="flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded border-2 border-amber-300/80 bg-amber-700/85 text-white shadow-xl active:scale-95"
              title={tr('下降（連點上方跳躍鍵可取消飛行）')}
              aria-label={tr('下降')}
            >
              <ArrowDown className="h-6 w-6 stroke-[2.6]" />
            </button>
          </div>
        ) : showDedicatedActionButtons || swapJumpAndSneak || controlScheme !== 'dpad' ? (
          <div className="flex items-center gap-2.5">
            {swapJumpAndSneak ? (
              <>
                {jumpButton}
                {sneakButton}
              </>
            ) : (
              <>
                {controlScheme !== 'dpad' && sneakButton}
                {jumpButton}
              </>
            )}
          </div>
        ) : (
          /* Classic D-Pad / Tap layout: ONLY Jump button on the right (sneak toggle is D-pad center)! */
          jumpButton
        )}
      </div>
    </div>
  );
};
