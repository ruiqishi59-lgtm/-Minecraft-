import * as THREE from 'three';
import { isVipActive } from '../utils/googleAuth';
import { sharedWorldEnvUniforms } from './textures';

/**
 * 世界動態環境與風場粒子系統 (World Dynamic Wind Leaves & VIP Aura FX)
 * - 實體自然微風吹拂落葉與氣流微塵：所有玩家皆可見，隨風勢強度自動增減飄散速度與傾斜方向
 * - 創世金光環境微粒光環：VIP 專屬
 */
export class DynamicWorldFXManager {
  private scene: THREE.Scene;
  private camera: THREE.Camera;
  public isEnabled: boolean = true;
  private elapsedTime: number = 0;

  // Ambient celestial particles (VIP)
  private auraParticles: THREE.Points | null = null;
  private particlePositions: Float32Array | null = null;
  private particleCount: number = 80;
  private uploadAccum: number = 0;

  // Natural wind-borne leaves & air wisps (Always active for all players)
  private windLeavesPoints: THREE.Points | null = null;
  private windLeafPositions: Float32Array | null = null;
  private windLeafSeeds: Float32Array | null = null;
  private windLeafCount: number = 96;
  private windLeafTexture: THREE.CanvasTexture | null = null;

  // Wind direction and speed
  public windDirection: THREE.Vector2 = new THREE.Vector2(0.82, 0.57).normalize();
  public windStrength: number = 1.0;

  constructor(scene: THREE.Scene, camera: THREE.Camera) {
    this.scene = scene;
    this.camera = camera;
    this.initAuraParticles();
    this.initWindLeaves();
  }

  private initAuraParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);

    for (let i = 0; i < this.particleCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 36;
      positions[i * 3 + 1] = Math.random() * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particlePositions = positions;

    const material = new THREE.PointsMaterial({
      color: 0xffe082,
      size: 0.18,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.auraParticles = new THREE.Points(geometry, material);
    this.auraParticles.visible = false;
    this.auraParticles.frustumCulled = false;
    this.scene.add(this.auraParticles);
  }

  private createLeafSpriteTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 32, 32);

    // Organic leaf silhouette so airborne leaves read clearly against sky & trees
    ctx.save();
    ctx.translate(16, 16);
    ctx.rotate(-0.45);
    const grad = ctx.createLinearGradient(-10, -6, 10, 6);
    grad.addColorStop(0, 'rgba(178, 232, 134, 0.95)');
    grad.addColorStop(0.55, 'rgba(124, 196, 86, 0.92)');
    grad.addColorStop(1, 'rgba(84, 152, 58, 0.85)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(0, -8, 11, 0);
    ctx.quadraticCurveTo(0, 8, -11, 0);
    ctx.fill();

    ctx.strokeStyle = 'rgba(220, 248, 185, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  private initWindLeaves() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.windLeafCount * 3);
    const seeds = new Float32Array(this.windLeafCount * 2);

    for (let i = 0; i < this.windLeafCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
      seeds[i * 2 + 0] = Math.random() * Math.PI * 2;
      seeds[i * 2 + 1] = 0.75 + Math.random() * 0.75;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.windLeafPositions = positions;
    this.windLeafSeeds = seeds;
    this.windLeafTexture = this.createLeafSpriteTexture();

    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      map: this.windLeafTexture,
      size: 0.36,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      alphaTest: 0.08
    });

    this.windLeavesPoints = new THREE.Points(geometry, material);
    this.windLeavesPoints.frustumCulled = false;
    this.windLeavesPoints.renderOrder = 2;
    this.scene.add(this.windLeavesPoints);
  }

  /**
   * Update the dynamic world system.
   * Wind-carried leaves animate for all players; celestial golden aura operates when VIP is active.
   */
  public update(delta: number, playerPos: THREE.Vector3, isVip: boolean = isVipActive()) {
    if (!this.isEnabled) {
      if (this.auraParticles) this.auraParticles.visible = false;
      if (this.windLeavesPoints) this.windLeavesPoints.visible = false;
      return;
    }

    if (this.windLeavesPoints) {
      this.windLeavesPoints.visible = true;
    }

    if (this.auraParticles) {
      this.auraParticles.visible = isVip;
    }

    if (delta <= 0) {
      return;
    }

    this.elapsedTime += delta;
    this.uploadAccum += delta;
    if (this.uploadAccum < 0.033) {
      return;
    }
    const stepDt = this.uploadAccum;
    this.uploadAccum = 0;
    const time = this.elapsedTime;

    // Sync local wind vector & gust strength with shared foliage shader uniforms
    const envDir = sharedWorldEnvUniforms.uWindDir.value;
    this.windDirection.set(envDir.x, envDir.y);
    const gustStrength = sharedWorldEnvUniforms.uWindStrength.value;
    this.windStrength = gustStrength;

    // 1. Natural Wind-Borne Leaves (Always active for every player)
    if (this.windLeavesPoints && this.windLeafPositions && this.windLeafSeeds) {
      const positions = this.windLeafPositions;
      const seeds = this.windLeafSeeds;
      const attr = this.windLeavesPoints.geometry.attributes.position as THREE.BufferAttribute;
      const mat = this.windLeavesPoints.material as THREE.PointsMaterial;
      mat.opacity = 0.28 + Math.min(0.62, gustStrength * 0.26);

      const baseY = Math.max(0, playerPos.y - 4);
      this.windLeavesPoints.position.set(playerPos.x, baseY, playerPos.z);

      const speedHoriz = 1.6 + gustStrength * 2.8;
      for (let i = 0; i < this.windLeafCount; i++) {
        const idx = i * 3;
        const phase = seeds[i * 2 + 0];
        const spdMult = seeds[i * 2 + 1];

        const flutter = Math.sin(time * 2.6 + phase) * 0.65 * stepDt;
        positions[idx + 0] += (this.windDirection.x * speedHoriz * spdMult + flutter) * stepDt;
        positions[idx + 1] += (-0.55 * spdMult + Math.sin(time * 3.1 + phase) * 0.55) * stepDt;
        positions[idx + 2] += (this.windDirection.y * speedHoriz * spdMult + Math.cos(time * 2.3 + phase) * 0.55 * stepDt) * stepDt;

        if (positions[idx + 0] > 22) positions[idx + 0] = -22;
        if (positions[idx + 0] < -22) positions[idx + 0] = 22;
        if (positions[idx + 1] < 0) positions[idx + 1] = 20;
        if (positions[idx + 1] > 20) positions[idx + 1] = 0;
        if (positions[idx + 2] > 22) positions[idx + 2] = -22;
        if (positions[idx + 2] < -22) positions[idx + 2] = 22;
      }
      attr.needsUpdate = true;
    }

    // 2. Update Ambient Aura Particles (VIP Special)
    if (isVip && this.auraParticles && this.particlePositions) {
      const positions = this.particlePositions;
      const geo = this.auraParticles.geometry;
      const attr = geo.attributes.position as THREE.BufferAttribute;

      this.auraParticles.position.set(playerPos.x, 0, playerPos.z);

      for (let i = 0; i < this.particleCount; i++) {
        const idx = i * 3;
        positions[idx + 0] += Math.sin(time * 0.8 + i) * 0.4 * stepDt + this.windDirection.x * 0.6 * stepDt;
        positions[idx + 1] += Math.cos(time * 0.6 + i) * 0.3 * stepDt + Math.sin(time + i * 2) * 0.1 * stepDt;
        positions[idx + 2] += Math.cos(time * 0.8 + i) * 0.4 * stepDt + this.windDirection.y * 0.6 * stepDt;

        if (positions[idx + 0] > 18) positions[idx + 0] = -18;
        if (positions[idx + 0] < -18) positions[idx + 0] = 18;
        if (positions[idx + 1] > 24) positions[idx + 1] = 0;
        if (positions[idx + 1] < 0) positions[idx + 1] = 24;
        if (positions[idx + 2] > 18) positions[idx + 2] = -18;
        if (positions[idx + 2] < -18) positions[idx + 2] = 18;
      }
      attr.needsUpdate = true;
    }
  }

  /**
   * Returns whether the VIP dynamic world feature is fully active
   */
  public isDynamicSystemActive(): boolean {
    return this.isEnabled && isVipActive();
  }

  public dispose() {
    if (this.auraParticles) {
      this.scene.remove(this.auraParticles);
      this.auraParticles.geometry.dispose();
      if (Array.isArray(this.auraParticles.material)) {
        this.auraParticles.material.forEach((m) => m.dispose());
      } else {
        this.auraParticles.material.dispose();
      }
      this.auraParticles = null;
    }

    if (this.windLeavesPoints) {
      this.scene.remove(this.windLeavesPoints);
      this.windLeavesPoints.geometry.dispose();
      if (Array.isArray(this.windLeavesPoints.material)) {
        this.windLeavesPoints.material.forEach((m) => m.dispose());
      } else {
        this.windLeavesPoints.material.dispose();
      }
      this.windLeavesPoints = null;
    }

    if (this.windLeafTexture) {
      this.windLeafTexture.dispose();
      this.windLeafTexture = null;
    }
  }
}
