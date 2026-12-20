import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CharacterSkin, InventoryItem } from '../types';
import { getSkinById, buildPlayerModel, applyArmorToPlayerModel, animatePlayerVisualAccessories } from '../game/skins';
import { isMobileOrTabletGPU, isSoftwareWebGL } from '../utils/webgl';
import { useTr } from '../i18nContext';

interface Character3DPreviewProps {
  skinId: string;
  skinOverride?: CharacterSkin;
  variant?: 'showcase' | 'inventory';
  armor?: (InventoryItem | null)[];
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m && 'map' in m && m.map instanceof THREE.Texture) {
          m.map.dispose();
        }
        m?.dispose();
      });
    }
  });
}

export const Character3DPreview: React.FC<Character3DPreviewProps> = ({
  skinId,
  skinOverride,
  variant = 'showcase',
  armor
}) => {
  const { tr } = useTr();
  const mountRef = useRef<HTMLDivElement>(null);
  const showcaseGroupRef = useRef<THREE.Group | null>(null);
  const playerModelRef = useRef<THREE.Group | null>(null);
  const armorRef = useRef<(InventoryItem | null)[] | undefined>(armor);
  armorRef.current = armor;

  const [customVersion, setCustomVersion] = useState(0);

  useEffect(() => {
    const onCustomUpdated = () => setCustomVersion((v) => v + 1);
    window.addEventListener('custom_skin_updated', onCustomUpdated);
    return () => window.removeEventListener('custom_skin_updated', onCustomUpdated);
  }, []);

  const skin = skinOverride || getSkinById(skinId);
  const skinRef = useRef<CharacterSkin>(skin);
  skinRef.current = skin;
  const isInventoryVariant = variant === 'inventory';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const fallbackW = isInventoryVariant ? 104 : 256;
    const fallbackH = isInventoryVariant ? 144 : 260;
    const width = Math.max(1, container.clientWidth || fallbackW);
    const height = Math.max(1, container.clientHeight || fallbackH);
    const isSoftwareGl = isSoftwareWebGL();
    const isCompactGpu = isMobileOrTabletGPU();

    const scene = new THREE.Scene();
    const isSeraphimPreview = skinRef.current.id === 'seraphim_avatar';
    const camera = new THREE.PerspectiveCamera(
      isSeraphimPreview ? 40 : isInventoryVariant ? 33 : 36,
      width / height,
      0.1,
      50
    );
    if (isSeraphimPreview) {
      if (isInventoryVariant) {
        camera.position.set(0, 1.15, 6.2);
        camera.lookAt(0, 1.05, 0);
      } else {
        camera.position.set(0, 1.28, 5.4);
        camera.lookAt(0, 1.12, 0);
      }
    } else if (isInventoryVariant) {
      camera.position.set(0, 0.96, 3.35);
      camera.lookAt(0, 0.92, 0);
    } else {
      camera.position.set(0, 1.05, 3.45);
      camera.lookAt(0, 0.85, 0);
    }

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl && !isCompactGpu,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl || isCompactGpu ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3b3128, isInventoryVariant ? 1.3 : 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e0, isInventoryVariant ? 1.4 : 1.35);
    keyLight.position.set(2.5, 4.0, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rimLight.position.set(-2.5, 2.2, -2.5);
    scene.add(rimLight);

    const showcaseGroup = new THREE.Group();
    showcaseGroupRef.current = showcaseGroup;
    scene.add(showcaseGroup);

    const playerModel = buildPlayerModel(skinRef.current);
    playerModel.position.set(0, 0, 0);
    applyArmorToPlayerModel(playerModel, armorRef.current);
    playerModelRef.current = playerModel;
    showcaseGroup.add(playerModel);

    let shadowTex: THREE.CanvasTexture | null = null;
    let shadowPlaneMat: THREE.MeshBasicMaterial | null = null;

    if (!isInventoryVariant) {
      const plinthGroup = new THREE.Group();
      const plinthTopGeom = new THREE.BoxGeometry(1.15, 0.12, 1.15);
      const plinthTopMat = new THREE.MeshStandardMaterial({
        color: 0x4e8226,
        roughness: 0.85,
        metalness: 0.05
      });
      const plinthTop = new THREE.Mesh(plinthTopGeom, plinthTopMat);
      plinthTop.position.set(0, -0.06, 0);
      plinthGroup.add(plinthTop);

      const plinthBaseGeom = new THREE.BoxGeometry(1.1, 0.16, 1.1);
      const plinthBaseMat = new THREE.MeshStandardMaterial({
        color: 0x5c4632,
        roughness: 0.9,
        metalness: 0.05
      });
      const plinthBase = new THREE.Mesh(plinthBaseGeom, plinthBaseMat);
      plinthBase.position.set(0, -0.2, 0);
      plinthGroup.add(plinthBase);

      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 64;
      shadowCanvas.height = 64;
      const sCtx = shadowCanvas.getContext('2d');
      if (sCtx) {
        const grad = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(0,0,0,0.55)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, 64, 64);
      }
      shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowPlaneGeom = new THREE.PlaneGeometry(1.05, 1.05);
      shadowPlaneMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false
      });
      const shadowPlane = new THREE.Mesh(shadowPlaneGeom, shadowPlaneMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(0, 0.005, 0);
      plinthGroup.add(shadowPlane);

      showcaseGroup.add(plinthGroup);
    }

    let isDragging = false;
    let lastPointerX = 0;
    let targetYaw = isInventoryVariant ? 0.18 : -0.35;
    let currentYaw = targetYaw;
    let lookOffsetX = 0;
    let lookOffsetY = 0;
    let manualSpinOffset = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        lastPointerX = e.clientX;
        if (isInventoryVariant) {
          manualSpinOffset += dx * 0.015;
        } else {
          targetYaw += dx * 0.012;
        }
        return;
      }

      if (isInventoryVariant) {
        const rect = container.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.35;
        lookOffsetX = THREE.MathUtils.clamp((e.clientX - cx) / 240, -1, 1);
        lookOffsetY = THREE.MathUtils.clamp((e.clientY - cy) / 240, -1, 1);
      }
    };
    const handlePointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || fallbackW;
      const h = container.clientHeight || fallbackH;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        isSoftwareGl || isCompactGpu ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    let contextLost = false;
    let restoreTimer: number | null = null;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      renderer.domElement.style.opacity = '0';
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      restoreTimer = window.setTimeout(() => {
        if (!disposed) {
          renderer.getContext()?.getExtension('WEBGL_lose_context')?.restoreContext();
        }
      }, 450);
    };
    const handleContextRestored = () => {
      contextLost = false;
      if (restoreTimer !== null) {
        window.clearTimeout(restoreTimer);
        restoreTimer = null;
      }
      if (shadowTex) shadowTex.needsUpdate = true;
      if (shadowPlaneMat) shadowPlaneMat.needsUpdate = true;
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && 'map' in m && m.map instanceof THREE.Texture) {
              m.map.needsUpdate = true;
            }
            if (m) m.needsUpdate = true;
          });
        }
      });
      handleResize();
      renderer.domElement.style.opacity = '1';
      lastTime = performance.now();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      try {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        const isLost = contextLost || Boolean(renderer.getContext()?.isContextLost?.());
        if (!isLost && !document.hidden) {
          elapsed += delta;

          if (isInventoryVariant) {
            targetYaw = manualSpinOffset + lookOffsetX * 0.35;
          } else if (!isDragging) {
            targetYaw += delta * 0.35;
          }
          currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 10, delta);
          showcaseGroup.rotation.y = currentYaw;

          const activeModel = playerModelRef.current;
          if (activeModel) {
            if (activeModel.userData?.isSeraphimBossSkin) {
              const bossHead = activeModel.getObjectByName('head');
              if (bossHead) {
                if (isInventoryVariant) {
                  bossHead.rotation.y = THREE.MathUtils.damp(bossHead.rotation.y, lookOffsetX * 0.4, 10, delta);
                  bossHead.rotation.x = THREE.MathUtils.damp(bossHead.rotation.x, lookOffsetY * 0.25, 10, delta);
                } else {
                  bossHead.rotation.y = Math.sin(elapsed * 1.1) * 0.14;
                  bossHead.rotation.x = Math.sin(elapsed * 0.8) * 0.05;
                }
              }
            } else {
              const head = activeModel.getObjectByName('player_head');
              const armL = activeModel.getObjectByName('arm_l');
              const armR = activeModel.getObjectByName('arm_r');

              if (head) {
                if (isInventoryVariant) {
                  const targetHeadY = lookOffsetX * 0.45;
                  const targetHeadX = lookOffsetY * 0.32;
                  head.rotation.y = THREE.MathUtils.damp(head.rotation.y, targetHeadY, 12, delta);
                  head.rotation.x = THREE.MathUtils.damp(head.rotation.x, targetHeadX, 12, delta);
                } else {
                  head.rotation.y = Math.sin(elapsed * 1.1) * 0.14;
                  head.rotation.x = Math.sin(elapsed * 0.8) * 0.05;
                }
              }
              if (armL && armR) {
                armL.rotation.x = Math.sin(elapsed * 1.6) * 0.06;
                armR.rotation.x = -Math.sin(elapsed * 1.6) * 0.06;
              }
            }
            animatePlayerVisualAccessories(activeModel, elapsed);
          }

          renderer.render(scene, camera);
          renderer.domElement.style.opacity = '1';
        }
      } finally {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };

    tick();

    return () => {
      disposed = true;
      showcaseGroupRef.current = null;
      playerModelRef.current = null;
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();

      disposeObjectTree(scene);
      shadowTex?.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [isInventoryVariant]);

  // Swap 3D character mesh without recreating WebGL context when skin or custom traits change
  useEffect(() => {
    const group = showcaseGroupRef.current;
    if (!group) return;
    const prev = playerModelRef.current;
    if (prev) {
      group.remove(prev);
      disposeObjectTree(prev);
    }
    const nextModel = buildPlayerModel(skin);
    nextModel.position.set(0, 0, 0);
    applyArmorToPlayerModel(nextModel, armorRef.current);
    playerModelRef.current = nextModel;
    group.add(nextModel);
  }, [skinId, customVersion, skinOverride]);

  useEffect(() => {
    if (playerModelRef.current) {
      applyArmorToPlayerModel(playerModelRef.current, armor);
    }
  }, [armor]);

  if (isInventoryVariant) {
    return (
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        title={tr('拖曳旋轉角色')}
      />
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[300px] sm:max-w-[340px] select-none font-mono">
      {/* Classic Nametag Header */}
      <div className="mb-1 px-3.5 py-1 rounded-none bg-[#1e1e1e]/85 border-2 border-black shadow-[inset_1px_1px_0_#4a4a4a] text-center">
        <div
          className="text-xs sm:text-sm font-black text-[#ffff55] tracking-wider"
          style={{ textShadow: '2px 2px 0 #3f3f00' }}
        >
          {tr(skin.name)}
        </div>
        {skin.badge && (
          <div className="text-[10px] font-bold text-[#55ff55]">{tr(skin.badge)}</div>
        )}
      </div>

      {/* Dedicated Empty WebGL Mount Container */}
      <div
        ref={mountRef}
        className="w-[216px] h-[224px] sm:w-[256px] sm:h-[260px] cursor-grab active:cursor-grabbing touch-none"
        title={tr('拖曳旋轉 3D 人物')}
      />

      {/* Rotation Hint */}
      <span
        className="mt-1 text-[11px] text-stone-200 tracking-wide"
        style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.9)' }}
      >
        {tr('↔ 拖曳可 360° 旋轉 3D 人物')}
      </span>
    </div>
  );
};
