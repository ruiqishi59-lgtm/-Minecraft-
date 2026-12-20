import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { applyFullscreenCanvasStyle, isMobileOrTabletGPU, isSoftwareWebGL } from '../utils/webgl';

const IMAGE_ASSET_URL = '/assets/aistudio/1000004765_15adc0ef.jpg';

export const WorldMenu3DBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = isSoftwareWebGL();
    const isCompactGpu = isMobileOrTabletGPU();

    const width = Math.max(1, container.clientWidth || window.innerWidth || 1);
    const height = Math.max(1, container.clientHeight || window.innerHeight || 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1122);
    scene.fog = new THREE.FogExp2(0x0c1122, 0.038);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.2, 100);
    camera.position.set(0, 0.35, 8.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !isCompactGpu,
      alpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false
    });
    renderer.setPixelRatio(isSoftwareGl || isCompactGpu ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    applyFullscreenCanvasStyle(renderer.domElement);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lightweight multi-point studio lighting (no PMREM cubemap target needed)
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e1b4b, 0.85);
    scene.add(hemi);

    const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const cyanRimLight = new THREE.PointLight(0x2ad4c9, 3.5, 22);
    cyanRimLight.position.set(-4.5, -2.5, 4);
    scene.add(cyanRimLight);

    const purpleRimLight = new THREE.PointLight(0x8b5cf6, 3.5, 22);
    purpleRimLight.position.set(4.5, 3.0, -3);
    scene.add(purpleRimLight);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Main rotating 3D Emblem Assembly
    const emblemGroup = new THREE.Group();
    scene.add(emblemGroup);

    // Procedural fallback emblem canvas so medallion never renders blank or corrupted while image loads
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 256;
    fallbackCanvas.height = 256;
    const fCtx = fallbackCanvas.getContext('2d');
    if (fCtx) {
      const grad = fCtx.createRadialGradient(128, 128, 16, 128, 128, 128);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.7, '#1e1b4b');
      grad.addColorStop(1, '#090d16');
      fCtx.fillStyle = grad;
      fCtx.fillRect(0, 0, 256, 256);
      fCtx.strokeStyle = '#2ad4c9';
      fCtx.lineWidth = 10;
      fCtx.beginPath();
      fCtx.arc(128, 128, 108, 0, Math.PI * 2);
      fCtx.stroke();
    }
    const fallbackTex = new THREE.CanvasTexture(fallbackCanvas);
    fallbackTex.colorSpace = THREE.SRGBColorSpace;
    textures.push(fallbackTex);

    const faceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: fallbackTex,
        roughness: 0.38,
        metalness: 0.08
      })
    );

    // 1. Load uploaded emblem image as 3D textured medallion faces
    const loader = new THREE.TextureLoader();
    const emblemTex = loader.load(
      IMAGE_ASSET_URL,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.generateMipmaps = true;
        loaded.minFilter = THREE.LinearMipmapLinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.anisotropy = isSoftwareGl ? 1 : Math.min(4, renderer.capabilities.getMaxAnisotropy());
        loaded.needsUpdate = true;
        faceMat.map = loaded;
        faceMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Keep clean procedural fallback emblem if asset fails to load
      }
    );
    textures.push(emblemTex);

    const discRadius = 2.32;
    const discThickness = 0.24;
    const rimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e222e,
        roughness: 0.3,
        metalness: 0.85
      })
    );
    const cyanMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2ad4c9,
        emissive: 0x106b65,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.72
      })
    );
    const goldMetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0x713f12,
        emissiveIntensity: 0.2,
        roughness: 0.22,
        metalness: 0.88
      })
    );
    const purpleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7c2ae8,
        emissive: 0x3b0764,
        emissiveIntensity: 0.3,
        roughness: 0.32,
        metalness: 0.6
      })
    );
    const darkInkMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1b1d24,
        roughness: 0.45,
        metalness: 0.65
      })
    );
    const blueOrbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.8
      })
    );

    // Front & Back circular faces displaying the uploaded emblem cleanly upright
    const faceGeo = trackGeo(new THREE.CircleGeometry(discRadius, 64));
    const frontFace = new THREE.Mesh(faceGeo, faceMat);
    frontFace.position.z = discThickness / 2 + 0.008;
    const backFace = new THREE.Mesh(faceGeo, faceMat);
    backFace.position.z = -discThickness / 2 - 0.008;
    backFace.rotation.y = Math.PI;

    // 3D beveled edge cylinder & metallic outer bezel
    const edgeGeo = trackGeo(new THREE.CylinderGeometry(discRadius, discRadius, discThickness, 64, 1, true));
    const edgeMesh = new THREE.Mesh(edgeGeo, rimMat);
    edgeMesh.rotation.x = Math.PI / 2;

    const bezelGeo = trackGeo(new THREE.TorusGeometry(discRadius + 0.02, 0.08, 16, 64));
    const frontBezel = new THREE.Mesh(bezelGeo, cyanMetalMat);
    frontBezel.position.z = discThickness / 2;
    const backBezel = new THREE.Mesh(bezelGeo, cyanMetalMat);
    backBezel.position.z = -discThickness / 2;

    emblemGroup.add(frontFace, backFace, edgeMesh, frontBezel, backBezel);

    // 2. Sculpted 3D Golden Crown mounted on top of the emblem
    const crownGroup = new THREE.Group();
    const crownShape = new THREE.Shape();
    crownShape.moveTo(-0.58, 0);
    crownShape.lineTo(-0.68, 0.56);
    crownShape.lineTo(-0.28, 0.28);
    crownShape.lineTo(0, 0.66);
    crownShape.lineTo(0.28, 0.28);
    crownShape.lineTo(0.68, 0.56);
    crownShape.lineTo(0.58, 0);
    crownShape.closePath();

    const crownGeo = trackGeo(
      new THREE.ExtrudeGeometry(crownShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2
      })
    );
    crownGeo.center();
    const crownMesh = new THREE.Mesh(crownGeo, goldMetalMat);
    crownGroup.add(crownMesh);

    // Crown jewel dots (purple, red, purple, cyan)
    const jewelGeo = trackGeo(new THREE.SphereGeometry(0.065, 16, 16));
    const jewelSpecs = [
      { x: -0.34, color: 0x7c2ae8 },
      { x: -0.1, color: 0xef4444 },
      { x: 0.14, color: 0x7c2ae8 },
      { x: 0.36, color: 0x2ad4c9 }
    ];
    for (const j of jewelSpecs) {
      const jMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: j.color,
          emissive: j.color,
          emissiveIntensity: 0.45,
          roughness: 0.15,
          metalness: 0.3
        })
      );
      const jMesh = new THREE.Mesh(jewelGeo, jMat);
      jMesh.position.set(j.x, -0.14, 0.14);
      const jMeshBack = new THREE.Mesh(jewelGeo, jMat);
      jMeshBack.position.set(j.x, -0.14, -0.14);
      crownGroup.add(jMesh, jMeshBack);
    }
    crownGroup.position.set(0.04, discRadius + 0.32, 0);
    emblemGroup.add(crownGroup);

    // 3. Layered 3D Orbiting Ink Arcs & Geometric Accents (mallets, pointers, orbs)
    const orbitLayer1 = new THREE.Group();
    const orbitLayer2 = new THREE.Group();
    const orbitLayer3 = new THREE.Group();
    emblemGroup.add(orbitLayer1, orbitLayer2, orbitLayer3);

    const createArcRing = (
      parent: THREE.Group,
      radius: number,
      tube: number,
      arcLen: number,
      startAngle: number,
      zPos: number,
      mat: THREE.Material
    ) => {
      const arcGeo = trackGeo(new THREE.TorusGeometry(radius, tube, 12, 48, arcLen));
      const mesh = new THREE.Mesh(arcGeo, mat);
      mesh.position.z = zPos;
      mesh.rotation.z = startAngle;
      parent.add(mesh);
    };

    createArcRing(orbitLayer1, 2.78, 0.045, Math.PI * 0.72, 0.2, 0.24, darkInkMat);
    createArcRing(orbitLayer1, 2.78, 0.045, Math.PI * 0.65, 2.8, -0.24, darkInkMat);
    createArcRing(orbitLayer2, 3.18, 0.04, Math.PI * 0.85, 1.1, 0.36, cyanMetalMat);
    createArcRing(orbitLayer2, 3.18, 0.04, Math.PI * 0.75, 4.1, -0.36, purpleMat);
    createArcRing(orbitLayer3, 3.58, 0.035, Math.PI * 0.6, 0.6, 0.16, darkInkMat);
    createArcRing(orbitLayer3, 3.58, 0.035, Math.PI * 0.65, 3.6, -0.16, goldMetalMat);

    // 3D Purple Mallets on left spokes
    const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 12));
    const hammerGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.36, 0.36));
    const malletAngles = [Math.PI * 0.76, Math.PI * 1.16];
    for (const ang of malletAngles) {
      const mallet = new THREE.Group();
      const shaft = new THREE.Mesh(shaftGeo, darkInkMat);
      shaft.position.y = 2.65;
      const head = new THREE.Mesh(hammerGeo, purpleMat);
      head.position.y = 3.15;
      mallet.add(shaft, head);
      mallet.rotation.z = ang - Math.PI / 2;
      mallet.position.z = 0.2;
      orbitLayer1.add(mallet);
    }

    // 3D Cyan Triangle Pointers + Blue Orb on right spokes
    const coneGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.56, 3));
    const orbGeo = trackGeo(new THREE.SphereGeometry(0.16, 16, 16));
    const pointerSpecs = [
      { ang: Math.PI * 0.1, hasOrb: false },
      { ang: -Math.PI * 0.34, hasOrb: true }
    ];
    for (const spec of pointerSpecs) {
      const ptr = new THREE.Group();
      const shaft = new THREE.Mesh(shaftGeo, darkInkMat);
      shaft.position.y = 2.65;
      const tip = new THREE.Mesh(coneGeo, cyanMetalMat);
      tip.position.y = 3.15;
      ptr.add(shaft, tip);
      if (spec.hasOrb) {
        const orb = new THREE.Mesh(orbGeo, blueOrbMat);
        orb.position.set(0, 2.42, 0.18);
        ptr.add(orb);
      }
      ptr.rotation.z = spec.ang - Math.PI / 2;
      ptr.position.z = -0.15;
      orbitLayer2.add(ptr);
    }

    // 4. Floating 3D Musical Note & Sparkle Field in the Outer Ambient Space
    const noteGroup = new THREE.Group();
    scene.add(noteGroup);

    const noteHeadGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 14));
    noteHeadGeo.scale(1.25, 0.85, 0.85);
    const noteStemGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8));
    const noteFlagGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.09, 0.04));

    const notePalette = [purpleMat, cyanMetalMat, goldMetalMat];
    const floatingNotes: { mesh: THREE.Group; baseY: number; phase: number; speed: number; orbitR: number; angle: number }[] = [];

    for (let i = 0; i < 16; i++) {
      const mat = notePalette[i % notePalette.length];
      const n = new THREE.Group();
      const head = new THREE.Mesh(noteHeadGeo, mat);
      const stem = new THREE.Mesh(noteStemGeo, mat);
      stem.position.set(0.09, 0.2, 0);
      const flag = new THREE.Mesh(noteFlagGeo, mat);
      flag.position.set(0.18, 0.37, 0);
      flag.rotation.z = -0.35;
      n.add(head, stem, flag);

      const angle = (i / 16) * Math.PI * 2;
      const orbitR = 4.1 + (i % 3) * 0.9;
      const baseY = ((i % 5) - 2) * 0.85;
      const z = -1.6 + (i % 4) * 0.7;
      n.position.set(Math.cos(angle) * orbitR, baseY, z);
      n.scale.setScalar(0.85 + (i % 3) * 0.18);
      noteGroup.add(n);
      floatingNotes.push({
        mesh: n,
        baseY,
        phase: i * 0.7,
        speed: 0.4 + (i % 4) * 0.12,
        orbitR,
        angle
      });
    }

    // Handle Resize cleanly with valid non-zero dimensions
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl || isCompactGpu ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    let contextLost = false;
    let restoreTimer: number | null = null;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      renderer.domElement.style.opacity = '0';
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      restoreTimer = window.setTimeout(() => {
        if (!isDisposed) {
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
      textures.forEach((t) => {
        t.needsUpdate = true;
      });
      materials.forEach((m) => {
        m.needsUpdate = true;
      });
      handleResize();
      lastTime = performance.now();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Animation Loop (paced safely on Software WebGL)
    let animId = 0;
    let isDisposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        animId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          animId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          animId = window.setTimeout(cb, 80);
        }
      };
      animId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (isDisposed) return;
      try {
        const now = performance.now();
        const delta = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        const glCtx = renderer.getContext();
        const isLost = contextLost || (glCtx && typeof glCtx.isContextLost === 'function' && glCtx.isContextLost());

        if (!isLost && !document.hidden) {
          elapsed += delta;

          // Rotate the entire 3D medallion in 3D space (turntable Y spin + gentle tilt + Z spin on rings)
          emblemGroup.rotation.y = elapsed * 0.55;
          emblemGroup.rotation.x = Math.sin(elapsed * 0.42) * 0.18;
          emblemGroup.rotation.z = Math.sin(elapsed * 0.28) * 0.08;

          // Independent counter-rotation on concentric 3D rings
          orbitLayer1.rotation.z = elapsed * 0.35;
          orbitLayer2.rotation.z = -elapsed * 0.48;
          orbitLayer3.rotation.z = elapsed * 0.25;

          // Subtle hover float on 3D crown
          crownGroup.position.y = discRadius + 0.32 + Math.sin(elapsed * 1.8) * 0.04;

          // Orbit & spin floating 3D notes
          for (const fn of floatingNotes) {
            const curA = fn.angle + elapsed * 0.22;
            fn.mesh.position.x = Math.cos(curA) * fn.orbitR;
            fn.mesh.position.y = fn.baseY + Math.sin(elapsed * fn.speed + fn.phase) * 0.35;
            fn.mesh.rotation.y = elapsed * 1.1 + fn.phase;
          }

          renderer.render(scene, camera);
          if (renderer.domElement.style.opacity !== '1') {
            renderer.domElement.style.opacity = '1';
          }
        }
      } catch {
        // Keep cosmic gradient backdrop visible if a transient WebGL frame fails
      } finally {
        if (!isDisposed) {
          if (isSoftwareGl) {
            afterDraw(tick);
          } else {
            animId = requestAnimationFrame(tick);
          }
        }
      }
    };

    tick();

    return () => {
      isDisposed = true;
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      if (isSoftwareGl) {
        window.clearTimeout(animId);
      } else {
        cancelAnimationFrame(animId);
      }
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#0b1020] via-[#131836] to-[#090d16]"
    />
  );
};
