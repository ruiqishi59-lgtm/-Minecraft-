import * as THREE from 'three';
import { WeatherType, WeatherState, BiomeType } from '../types';
import { soundManager } from './audio';
import { setWorldEnvironmentState } from './textures';

interface MeteorSlot {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  active: boolean;
  age: number;
  duration: number;
  startPos: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  length: number;
  thickness: number;
  color: THREE.Color;
}

interface CloudCluster {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  isHigh: boolean;
}

interface SkyBirdSlot {
  root: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  orbitRadius: number;
  orbitSpeed: number;
  baseAngle: number;
  flockOffsetX: number;
  flockOffsetY: number;
  flockOffsetZ: number;
  altitudeOffset: number;
  flapPhase: number;
  flapSpeed: number;
  soarBias: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  hasPrev: boolean;
}

// Deterministic hash & fractal value noise for ultra-realistic lunar surface & cloud textures
function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number, octaves: number): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * valueNoise2D(x * frequency, y * frequency);
    frequency *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

export class WeatherManager {
  // 0.0 = Sunrise (06:00), 0.25 = Noon (12:00), 0.5 = Sunset (18:00), 0.75 = Midnight (00:00)
  public timeOfDay: number = 0.18; // Default morning light
  public timeSpeed: number = 0.0035; // ~280s for a complete day-night cycle
  public isTimeFrozen: boolean = false;
  public isHeaven: boolean = false; // Only true when explicitly traveling to Aether Heaven
  public currentBiome: BiomeType = 'plains';

  // Environmental Biome-adaptive lighting & fog blending
  private biomeSkyTint = new THREE.Color(0x73a8f5);
  private biomeFogTint = new THREE.Color(0xa8ccff);
  private biomeSunTint = new THREE.Color(0xfffae8);
  private biomeAmbientTint = new THREE.Color(0xb0cbef);
  private biomeSunIntensityMult: number = 1.0;
  private biomeAmbientIntensityMult: number = 1.0;
  public biomeFogDensity: number = 0.015;

  public weather: WeatherState = {
    current: 'clear',
    durationLeft: 160,
    rainIntensity: 0,
    isLightning: false
  };

  private lightningTimer: number = 0;
  private lightningDuration: number = 0;
  private elapsedTime: number = 0;

  // Three.js celestial and environmental objects
  public sunMesh: THREE.Mesh;
  public sunHaloMesh: THREE.Mesh;
  public moonMesh: THREE.Mesh;
  public moonHaloMesh: THREE.Mesh;
  public sunLight: THREE.DirectionalLight;
  public ambientLight: THREE.AmbientLight;
  public hemiLight: THREE.HemisphereLight;
  public starsParticles: THREE.Points;
  public rainParticles: THREE.Points;
  private rainGeometry: THREE.BufferGeometry;
  private rainCount: number = 1050;
  private biomeGroundTint = new THREE.Color(0x4a583e);
  private _targetGroundColor = new THREE.Color();

  // Shooting Star / Meteor pool
  private meteors: MeteorSlot[] = [];
  private meteorSpawnTimer: number = 0.9;
  private meteorGeometry: THREE.PlaneGeometry;

  // Authentic Sky Colors (Pitch-black night sky!)
  private skyColorNight = new THREE.Color(0x010204);
  private skyColorDawn = new THREE.Color(0xef7a43);
  private skyColorDay = new THREE.Color(0x73a8f5);
  private skyColorSunset = new THREE.Color(0xcb483c);
  private skyColorDusk = new THREE.Color(0x160f26);
  private skyColorRain = new THREE.Color(0x3e4953);
  private skyColorThunder = new THREE.Color(0x191e25);
  private skyColorNightStorm = new THREE.Color(0x05070c);

  // Fog Colors (matches horizon glow)
  private fogColorNight = new THREE.Color(0x030408);
  private fogColorDawn = new THREE.Color(0xf69c73);
  private fogColorDay = new THREE.Color(0xa8ccff);
  private fogColorSunset = new THREE.Color(0xd9674c);

  // Volumetric Multi-Layer Clouds
  public cloudsMesh: THREE.InstancedMesh | null = null;
  public cloudHighMesh: THREE.InstancedMesh | null = null;
  private cloudLowClusters: CloudCluster[] = [];
  private cloudHighClusters: CloudCluster[] = [];
  public showClouds: boolean = true;
  private cloudWindOffset: number = 0;
  private cloudLowMaterial: THREE.MeshLambertMaterial;
  private cloudHighMaterial: THREE.MeshBasicMaterial;
  private cloudDummy = new THREE.Object3D();
  private heavenSkyTint = new THREE.Color(0xfff1d6);
  private cloudUploadAccum: number = 1;
  private cloudsUploadedOnce: boolean = false;

  // Morning Sky Bird Flocks
  private birdGroup: THREE.Group = new THREE.Group();
  private birds: SkyBirdSlot[] = [];
  private birdGeometries: THREE.BufferGeometry[] = [];
  private birdMaterials: THREE.Material[] = [];

  // Reusable scratch objects (zero per-frame allocations)
  private _safePlayerPos = new THREE.Vector3();
  private _targetSky = new THREE.Color();
  private _targetFog = new THREE.Color();
  private _targetSunColor = new THREE.Color();
  private _targetAmbientColor = new THREE.Color();
  private _currentSky = new THREE.Color();
  private _currentFog = new THREE.Color();
  private _stormSkyColor = new THREE.Color();
  private _sunPosRel = new THREE.Vector3();
  private _moonPosRel = new THREE.Vector3();
  private _moonSunDir = new THREE.Vector3();
  private _meteorPos = new THREE.Vector3();
  private _meteorToCam = new THREE.Vector3();
  private _meteorSide = new THREE.Vector3();
  private _meteorNormal = new THREE.Vector3();
  private _meteorMat4 = new THREE.Matrix4();
  private _meteorTangentA = new THREE.Vector3();
  private _meteorTangentB = new THREE.Vector3();
  private _upAxis = new THREE.Vector3(0, 1, 0);
  private _cloudTargetColor = new THREE.Color();

  constructor(private scene: THREE.Scene) {
    // 1. Ultra-Realistic Sun (GLSL solar photosphere with limb darkening, animated granulation & corona)
    const sunGeom = new THREE.PlaneGeometry(36, 36);
    const sunMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWarmth: { value: 0 },
        uOpacity: { value: 1 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uWarmth;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p = p * 2.1 + vec2(1.7, 9.2);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float dist = length(centered);
          if (dist > 1.0) discard;

          float discRadius = 0.43;
          float angle = atan(centered.y, centered.x);

          // Inner solar photosphere with astrophysical limb darkening + convection granulation
          if (dist <= discRadius) {
            float rNorm = dist / discRadius;
            float mu = sqrt(max(0.0, 1.0 - rNorm * rNorm));
            vec3 sphereN = vec3(centered / discRadius, mu);

            // Slowly churning solar plasma convection cells
            vec2 plasmaUv = sphereN.xy * 7.5 + vec2(uTime * 0.04, -uTime * 0.03);
            float gran1 = fbm(plasmaUv);
            float gran2 = fbm(plasmaUv * 2.4 - vec2(uTime * 0.06, uTime * 0.05));
            float plasma = gran1 * 0.65 + gran2 * 0.35;

            // Subtle sunspot darkening patches
            float spotNoise = fbm(sphereN.xy * 3.2 + vec2(3.1, 7.4));
            float sunspots = smoothstep(0.27, 0.34, spotNoise);

            // Realistic solar limb darkening law
            float limb = pow(mu, 0.48);
            vec3 coreColor = mix(vec3(1.0, 0.98, 0.90), vec3(1.0, 0.84, 0.58), uWarmth * 0.65);
            vec3 limbColor = mix(vec3(1.0, 0.62, 0.18), vec3(0.96, 0.28, 0.06), uWarmth);

            vec3 photosphere = mix(limbColor, coreColor, limb);
            photosphere *= 0.88 + plasma * 0.24;
            photosphere *= mix(0.68, 1.0, sunspots);

            // Crisp bright chromosphere edge shimmer
            float rimGlow = smoothstep(0.86, 1.0, rNorm) * 0.28;
            photosphere += limbColor * rimGlow;

            gl_FragColor = vec4(photosphere, uOpacity);
            return;
          }

          // Smooth inner atmospheric corona + subtle dynamic solar prominences
          float outerT = clamp((dist - discRadius) / (1.0 - discRadius), 0.0, 1.0);
          float rayNoise = noise(vec2(angle * 4.0 + uTime * 0.08, dist * 3.5 - uTime * 0.12));
          float coronaFalloff = exp(-outerT * 5.2) * (0.82 + rayNoise * 0.28);
          float softEdge = smoothstep(1.0, 0.55, outerT);
          float alpha = coronaFalloff * softEdge * uOpacity * 0.92;

          vec3 coronaColor = mix(vec3(1.0, 0.84, 0.46), vec3(1.0, 0.48, 0.18), uWarmth);
          gl_FragColor = vec4(coronaColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      fog: false
    });
    this.sunMesh = new THREE.Mesh(sunGeom, sunMat);
    this.sunMesh.renderOrder = -9;
    this.sunMesh.frustumCulled = false;
    this.scene.add(this.sunMesh);

    // 1.5 Radiant Additive Outer Sun Corona Halo + Atmospheric Mie Glow
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128;
    haloCanvas.height = 128;
    const hCtx = haloCanvas.getContext('2d')!;
    const hGrad = hCtx.createRadialGradient(64, 64, 4, 64, 64, 63);
    hGrad.addColorStop(0.0, 'rgba(255, 252, 224, 0.92)');
    hGrad.addColorStop(0.22, 'rgba(255, 228, 150, 0.55)');
    hGrad.addColorStop(0.52, 'rgba(255, 186, 98, 0.20)');
    hGrad.addColorStop(0.8, 'rgba(255, 140, 62, 0.05)');
    hGrad.addColorStop(1.0, 'rgba(255, 120, 48, 0.0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 128, 128);

    // Subtle 6-point optical diffraction flare streaks
    hCtx.save();
    hCtx.translate(64, 64);
    for (let r = 0; r < 3; r++) {
      hCtx.save();
      hCtx.rotate((r * Math.PI) / 3 + 0.22);
      const rayGrad = hCtx.createLinearGradient(-56, 0, 56, 0);
      rayGrad.addColorStop(0, 'rgba(255, 240, 190, 0)');
      rayGrad.addColorStop(0.5, 'rgba(255, 245, 210, 0.16)');
      rayGrad.addColorStop(1, 'rgba(255, 240, 190, 0)');
      hCtx.fillStyle = rayGrad;
      hCtx.fillRect(-56, -1.6, 112, 3.2);
      hCtx.restore();
    }
    hCtx.restore();

    const haloTexture = new THREE.CanvasTexture(haloCanvas);
    haloTexture.colorSpace = THREE.SRGBColorSpace;
    const haloGeom = new THREE.PlaneGeometry(86, 86);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTexture,
      color: 0xffefc2,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    this.sunHaloMesh = new THREE.Mesh(haloGeom, haloMat);
    this.sunHaloMesh.renderOrder = -9;
    this.sunHaloMesh.frustumCulled = false;
    this.scene.add(this.sunHaloMesh);

    // 2. Ultra-Realistic 3D Moon (High-detail procedural lunar maria, craters & ejecta rays + 3D terminator lighting)
    const moonTexture = this.createRealisticMoonTexture();
    const moonGeom = new THREE.SphereGeometry(10.8, 48, 36);
    const moonMat = new THREE.ShaderMaterial({
      uniforms: {
        uMoonMap: { value: moonTexture },
        uSunDir: { value: new THREE.Vector3(0.45, 0.22, 0.86).normalize() },
        uOpacity: { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMoonMap;
        uniform vec3 uSunDir;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vWorldNormal;

        void main() {
          vec3 albedo = texture2D(uMoonMap, vUv).rgb;

          // Estimate micro-relief slope from high-res lunar map gradients for crisp crater rim lighting
          float epsU = 0.0022;
          float epsV = 0.0044;
          float hL = dot(texture2D(uMoonMap, vUv - vec2(epsU, 0.0)).rgb, vec3(0.333));
          float hR = dot(texture2D(uMoonMap, vUv + vec2(epsU, 0.0)).rgb, vec3(0.333));
          float hD = dot(texture2D(uMoonMap, vUv - vec2(0.0, epsV)).rgb, vec3(0.333));
          float hU = dot(texture2D(uMoonMap, vUv + vec2(0.0, epsV)).rgb, vec3(0.333));

          vec3 n = normalize(vWorldNormal);
          vec3 upRef = abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tangent = normalize(cross(upRef, n));
          vec3 bitangent = cross(n, tangent);
          vec3 reliefN = normalize(n + tangent * ((hL - hR) * 3.4) + bitangent * ((hD - hU) * 3.4));

          // Lunar regolith diffuse scattering (bright toward sunlit limb, sharp shadows at terminator)
          float ndotl = dot(reliefN, normalize(uSunDir));
          float geomNdotL = dot(n, normalize(uSunDir));
          float terminatorMask = smoothstep(-0.08, 0.08, geomNdotL);
          float regolithShade = pow(clamp(ndotl * 0.85 + 0.15, 0.0, 1.0), 0.52) * terminatorMask;

          // Subtle cool-blue Earthshine on the unlit lunar crescent
          vec3 earthshine = albedo * vec3(0.075, 0.095, 0.145);
          vec3 sunlit = albedo * vec3(1.04, 1.03, 0.99) * (0.28 + 0.98 * regolithShade);
          vec3 finalColor = mix(earthshine, sunlit, terminatorMask);

          // Subtle atmospheric silver rim scatter
          float rim = pow(clamp(1.0 - max(0.0, geomNdotL), 0.0, 1.0), 2.5);
          finalColor += vec3(0.03, 0.04, 0.06) * (1.0 - rim) * terminatorMask;

          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
      depthWrite: true,
      fog: false
    });
    this.moonMesh = new THREE.Mesh(moonGeom, moonMat);
    this.moonMesh.renderOrder = -9;
    this.moonMesh.frustumCulled = false;
    this.scene.add(this.moonMesh);

    // 2.5 Soft Silver-Blue Atmospheric Moon Halo
    const moonHaloCanvas = document.createElement('canvas');
    moonHaloCanvas.width = 128;
    moonHaloCanvas.height = 128;
    const mhCtx = moonHaloCanvas.getContext('2d')!;
    const mhGrad = mhCtx.createRadialGradient(64, 64, 12, 64, 64, 63);
    mhGrad.addColorStop(0.0, 'rgba(220, 234, 255, 0.42)');
    mhGrad.addColorStop(0.32, 'rgba(162, 194, 245, 0.20)');
    mhGrad.addColorStop(0.68, 'rgba(110, 148, 212, 0.06)');
    mhGrad.addColorStop(1.0, 'rgba(80, 120, 190, 0.0)');
    mhCtx.fillStyle = mhGrad;
    mhCtx.fillRect(0, 0, 128, 128);

    const moonHaloTex = new THREE.CanvasTexture(moonHaloCanvas);
    moonHaloTex.colorSpace = THREE.SRGBColorSpace;
    const moonHaloGeom = new THREE.PlaneGeometry(54, 54);
    const moonHaloMat = new THREE.MeshBasicMaterial({
      map: moonHaloTex,
      color: 0xcfe2ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    this.moonHaloMesh = new THREE.Mesh(moonHaloGeom, moonHaloMat);
    this.moonHaloMesh.renderOrder = -10;
    this.moonHaloMesh.frustumCulled = false;
    this.scene.add(this.moonHaloMesh);

    // 3. Directional Sun/Moon Light with Crisp Daytime Shadows (2048x2048 target-centered frustum)
    this.sunLight = new THREE.DirectionalLight(0xfffaea, 1.55);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.radius = 2.0;
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 175;
    const shadowD = 38;
    this.sunLight.shadow.camera.left = -shadowD;
    this.sunLight.shadow.camera.right = shadowD;
    this.sunLight.shadow.camera.top = shadowD;
    this.sunLight.shadow.camera.bottom = -shadowD;
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.032;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 4. Ambient & Hemisphere Environmental Light
    this.ambientLight = new THREE.AmbientLight(0xb0c8ea, 0.34);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xd4e8ff, 0x4a583e, 0.42);
    this.scene.add(this.hemiLight);

    // 5. Twinkling Multi-Temperature Starfield + Inclined Milky Way Galactic Band
    this.starsParticles = this.createStarfield();
    this.scene.add(this.starsParticles);

    // 6. Shooting Star / Meteor Pool (active on clear nights)
    this.meteorGeometry = new THREE.PlaneGeometry(1, 1);
    this.initMeteors();

    // 7. Rain particles
    this.rainGeometry = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 60;
      rainPositions[i * 3 + 1] = Math.random() * 35;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    this.rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0x90caf9,
      size: 0.25,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.rainParticles = new THREE.Points(this.rainGeometry, rainMat);
    this.rainParticles.renderOrder = 3;
    this.rainParticles.frustumCulled = false;
    this.scene.add(this.rainParticles);

    // 8. Volumetric Multi-Layer Clouds (cumulus puffs + high-altitude wispy veil)
    this.cloudLowMaterial = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      fog: false
    });
    this.cloudHighMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      fog: false
    });
    this.createClouds();

    // 9. Morning Sky Bird Flocks (animated gliding & flapping silhouettes)
    this.createMorningBirds();
  }

  private createMorningBirds() {
    this.birdGroup.name = 'morning-sky-birds';
    this.birdGroup.frustumCulled = false;
    this.scene.add(this.birdGroup);

    const bodyGeo = new THREE.BoxGeometry(0.24, 0.17, 0.62);
    const chestGeo = new THREE.BoxGeometry(0.20, 0.14, 0.24);
    const beakGeo = new THREE.BoxGeometry(0.06, 0.05, 0.18);
    const tailGeo = new THREE.BoxGeometry(0.26, 0.04, 0.34);
    const wingInnerGeo = new THREE.BoxGeometry(0.46, 0.035, 0.22);
    const wingTipGeo = new THREE.BoxGeometry(0.38, 0.028, 0.15);

    this.birdGeometries.push(bodyGeo, chestGeo, beakGeo, tailGeo, wingInnerGeo, wingTipGeo);

    const matSets = [
      {
        upper: new THREE.MeshLambertMaterial({ color: 0x3b4d63 }),
        belly: new THREE.MeshLambertMaterial({ color: 0xf4f7fb }),
        beak: new THREE.MeshLambertMaterial({ color: 0xf59e0b })
      },
      {
        upper: new THREE.MeshLambertMaterial({ color: 0x5c4738 }),
        belly: new THREE.MeshLambertMaterial({ color: 0xeae2d6 }),
        beak: new THREE.MeshLambertMaterial({ color: 0xfbb040 })
      },
      {
        upper: new THREE.MeshLambertMaterial({ color: 0x263242 }),
        belly: new THREE.MeshLambertMaterial({ color: 0xdbe6f2 }),
        beak: new THREE.MeshLambertMaterial({ color: 0xe58a1f })
      }
    ];
    for (const s of matSets) {
      this.birdMaterials.push(s.upper, s.belly, s.beak);
    }

    const flocks = [
      { count: 5, radius: 38, speed: 0.11, angle: 0.2, alt: 22 },
      { count: 4, radius: 52, speed: -0.09, angle: 1.7, alt: 30 },
      { count: 5, radius: 64, speed: 0.075, angle: 3.1, alt: 36 },
      { count: 4, radius: 45, speed: 0.10, angle: 4.5, alt: 26 },
      { count: 4, radius: 74, speed: -0.068, angle: 5.4, alt: 42 }
    ];

    let birdIdx = 0;
    for (const flock of flocks) {
      const palette = matSets[birdIdx % matSets.length];
      for (let i = 0; i < flock.count; i++) {
        const root = new THREE.Group();
        const scale = 0.85 + ((birdIdx * 37) % 10) * 0.035;
        root.scale.setScalar(scale);

        const body = new THREE.Mesh(bodyGeo, palette.upper);
        body.frustumCulled = false;
        root.add(body);

        const chest = new THREE.Mesh(chestGeo, palette.belly);
        chest.position.set(0, -0.04, 0.08);
        chest.frustumCulled = false;
        root.add(chest);

        const beak = new THREE.Mesh(beakGeo, palette.beak);
        beak.position.set(0, 0.01, 0.38);
        beak.frustumCulled = false;
        root.add(beak);

        const tail = new THREE.Mesh(tailGeo, palette.upper);
        tail.position.set(0, 0.02, -0.44);
        tail.rotation.x = 0.12;
        tail.frustumCulled = false;
        root.add(tail);

        const leftWingPivot = new THREE.Group();
        leftWingPivot.position.set(0.11, 0.05, 0.04);
        const lInner = new THREE.Mesh(wingInnerGeo, palette.upper);
        lInner.position.set(0.23, 0, -0.02);
        lInner.frustumCulled = false;
        const lTip = new THREE.Mesh(wingTipGeo, palette.belly);
        lTip.position.set(0.60, 0.01, -0.07);
        lTip.rotation.y = -0.18;
        lTip.frustumCulled = false;
        leftWingPivot.add(lInner, lTip);
        root.add(leftWingPivot);

        const rightWingPivot = new THREE.Group();
        rightWingPivot.position.set(-0.11, 0.05, 0.04);
        const rInner = new THREE.Mesh(wingInnerGeo, palette.upper);
        rInner.position.set(-0.23, 0, -0.02);
        rInner.frustumCulled = false;
        const rTip = new THREE.Mesh(wingTipGeo, palette.belly);
        rTip.position.set(-0.60, 0.01, -0.07);
        rTip.rotation.y = 0.18;
        rTip.frustumCulled = false;
        rightWingPivot.add(rInner, rTip);
        root.add(rightWingPivot);

        // V-formation stagger within flock
        const rank = Math.ceil(i / 2);
        const side = i % 2 === 0 ? 1 : -1;
        const flockOffsetX = i === 0 ? 0 : side * rank * 2.4;
        const flockOffsetZ = i === 0 ? 0 : -rank * 2.1;
        const flockOffsetY = (i % 3 - 1) * 1.1;

        this.birdGroup.add(root);
        this.birds.push({
          root,
          leftWingPivot,
          rightWingPivot,
          orbitRadius: flock.radius + (i % 2) * 1.8,
          orbitSpeed: flock.speed,
          baseAngle: flock.angle + flockOffsetZ * 0.018,
          flockOffsetX,
          flockOffsetY,
          flockOffsetZ,
          altitudeOffset: flock.alt + flockOffsetY,
          flapPhase: birdIdx * 1.37,
          flapSpeed: 8.4 + (birdIdx % 4) * 0.85,
          soarBias: (birdIdx % 5) * 0.9,
          prevX: 0,
          prevY: 0,
          prevZ: 0,
          hasPrev: false
        });
        birdIdx++;
      }
    }
  }

  private createRealisticMoonTexture(): THREE.CanvasTexture {
    const width = 512;
    const height = 256;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(width, height);
    const data = img.data;

    // 1. Base lunar regolith & basalt maria using seamless spherical horizontal wrap
    for (let y = 0; y < height; y++) {
      const v = y / height;
      const lat = (v - 0.5) * Math.PI;
      const cosLat = Math.cos(lat);
      const sinLat = Math.sin(lat);

      for (let x = 0; x < width; x++) {
        const u = x / width;
        const lon = u * Math.PI * 2;
        const nx = Math.cos(lon) * cosLat;
        const ny = sinLat;
        const nz = Math.sin(lon) * cosLat;

        // Large-scale lunar maria (dark basaltic plains)
        const mariaNoise = fbm2D(nx * 2.1 + 4.2, ny * 2.1 + nz * 1.9 + 8.7, 5);
        const mariaSecondary = fbm2D(nz * 3.4 - 1.5, ny * 3.1 + nx * 2.2 + 3.1, 4);
        const mariaMask = Math.max(0, Math.min(1, (mariaNoise * 0.72 + mariaSecondary * 0.28 - 0.41) * 4.2));

        // Highland fine regolith grain
        const micro = fbm2D(nx * 16.0 + nz * 7.0, ny * 16.0 + nx * 5.0, 4);
        const highlandBase = 0.76 + micro * 0.24;
        const mariaBase = 0.36 + micro * 0.17;
        const lum = mariaBase + (highlandBase - mariaBase) * mariaMask;

        // Subtle realistic mineral tint (maria slightly cooler slate-blue, highlands warm silver-grey)
        const r = Math.min(255, Math.max(0, Math.round((lum * 238) + mariaMask * 6)));
        const g = Math.min(255, Math.max(0, Math.round((lum * 240) + mariaMask * 4)));
        const b = Math.min(255, Math.max(0, Math.round((lum * 247) - mariaMask * 2)));

        const idx = (y * width + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 2. Impact craters & bright ejecta ray systems (Tycho/Copernicus style)
    const drawWrapped = (cx: number, cy: number, drawFn: (ox: number, oy: number) => void) => {
      drawFn(cx, cy);
      if (cx < 60) drawFn(cx + width, cy);
      if (cx > width - 60) drawFn(cx - width, cy);
    };

    // Major ray craters
    const rayCraters = [
      { x: 190, y: 168, r: 13 },
      { x: 315, y: 98, r: 11 },
      { x: 120, y: 92, r: 9 }
    ];
    for (const rc of rayCraters) {
      drawWrapped(rc.x, rc.y, (ox, oy) => {
        ctx.save();
        ctx.translate(ox, oy);
        for (let k = 0; k < 14; k++) {
          const ang = (k / 14) * Math.PI * 2 + hash2D(ox + k, oy) * 0.35;
          const rayLen = rc.r * (2.6 + hash2D(k, ox) * 3.2);
          ctx.save();
          ctx.rotate(ang);
          const rayGrad = ctx.createLinearGradient(rc.r * 0.7, 0, rayLen, 0);
          rayGrad.addColorStop(0, 'rgba(248, 250, 255, 0.42)');
          rayGrad.addColorStop(1, 'rgba(248, 250, 255, 0.0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(rc.r * 0.65, -1.5);
          ctx.lineTo(rayLen, -0.4);
          ctx.lineTo(rayLen, 0.4);
          ctx.lineTo(rc.r * 0.65, 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      });
    }

    // 75 deterministic multi-scale craters (dark interior basin + bright raised rim)
    for (let i = 0; i < 75; i++) {
      const cx = hash2D(i * 1.7, 3.1) * width;
      const cy = 22 + hash2D(5.3, i * 2.3) * (height - 44);
      const radius = 2.2 + Math.pow(hash2D(i * 4.1, 9.7), 2.1) * 14.5;

      drawWrapped(cx, cy, (ox, oy) => {
        const floorGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        floorGrad.addColorStop(0.0, 'rgba(62, 68, 78, 0.46)');
        floorGrad.addColorStop(0.68, 'rgba(84, 90, 102, 0.34)');
        floorGrad.addColorStop(0.88, 'rgba(236, 240, 248, 0.48)');
        floorGrad.addColorStop(1.0, 'rgba(220, 224, 232, 0.0)');
        ctx.fillStyle = floorGrad;
        ctx.beginPath();
        ctx.arc(ox, oy, radius, 0, Math.PI * 2);
        ctx.fill();

        if (radius > 8.5) {
          ctx.fillStyle = 'rgba(240, 244, 252, 0.45)';
          ctx.beginPath();
          ctx.arc(ox, oy, radius * 0.14, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }

  private createStarfield(): THREE.Points {
    const starCount = 1850;
    const starGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    const speeds = new Float32Array(starCount);

    const palette = [
      new THREE.Color(0xcce0ff), // hot blue-white (Rigel / Sirius)
      new THREE.Color(0xffffff), // pure white
      new THREE.Color(0xfff4de), // warm white
      new THREE.Color(0xffd7a6)  // golden amber (Betelgeuse / Aldebaran)
    ];

    // Inclined galactic plane axis for Milky Way star cluster band
    const galNormal = new THREE.Vector3(0.42, 0.56, 0.71).normalize();
    const tmpVec = new THREE.Vector3();
    const tangentU = new THREE.Vector3(1, 0, 0).cross(galNormal).normalize();
    const tangentV = new THREE.Vector3().crossVectors(galNormal, tangentU).normalize();

    for (let i = 0; i < starCount; i++) {
      const inMilkyWay = i >= 1250;
      const r = 225 + Math.random() * 28;

      if (inMilkyWay) {
        // Dense band tilted across the sky dome
        const angle = Math.random() * Math.PI * 2;
        const spread = (Math.random() - 0.5) * 0.28 + (Math.random() - 0.5) * 0.14;
        tmpVec
          .set(0, 0, 0)
          .addScaledVector(tangentU, Math.cos(angle))
          .addScaledVector(tangentV, Math.sin(angle))
          .addScaledVector(galNormal, spread)
          .normalize();
        if (tmpVec.y < 0.04) tmpVec.y = Math.abs(tmpVec.y) + 0.04;
        tmpVec.normalize();
        positions[i * 3] = tmpVec.x * r;
        positions[i * 3 + 1] = tmpVec.y * r;
        positions[i * 3 + 2] = tmpVec.z * r;
      } else {
        const theta = Math.random() * Math.PI * 2;
        const u = Math.random() * 0.96 + 0.04; // Always above horizon
        const sinPhi = Math.sqrt(1 - u * u);
        positions[i * 3] = r * sinPhi * Math.cos(theta);
        positions[i * 3 + 1] = r * u;
        positions[i * 3 + 2] = r * sinPhi * Math.sin(theta);
      }

      const roll = Math.random();
      const col = roll < 0.26 ? palette[0] : roll < 0.72 ? palette[1] : roll < 0.90 ? palette[2] : palette[3];
      const brightness = inMilkyWay ? 0.58 + Math.random() * 0.42 : 0.65 + Math.random() * 0.35;
      colors[i * 3] = col.r * brightness;
      colors[i * 3 + 1] = col.g * brightness;
      colors[i * 3 + 2] = col.b * brightness;

      // Mix faint pinpricks with occasional prominent anchor stars
      const magnitude = Math.random();
      sizes[i] = magnitude > 0.94 ? 3.8 + Math.random() * 1.8 : inMilkyWay ? 1.4 + Math.random() * 1.5 : 1.7 + Math.random() * 2.1;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 1.1 + Math.random() * 2.8;
    }

    starGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    starGeom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starGeom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    const starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 }
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;
        uniform float uTime;
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vColor = aColor;
          vTwinkle = 0.64 + 0.36 * sin(uTime * aSpeed + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (250.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c) * 2.0;
          if (d > 1.0) discard;

          float core = exp(-d * d * 5.2);
          float alpha = core * vTwinkle * uOpacity;
          gl_FragColor = vec4(vColor * (0.95 + core * 0.45), alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });

    const points = new THREE.Points(starGeom, starMat);
    points.renderOrder = -12;
    points.frustumCulled = false;
    return points;
  }

  private initMeteors() {
    const poolSize = 5;
    for (let i = 0; i < poolSize; i++) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(0xdcf2ff) },
          uAlpha: { value: 0.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uAlpha;
          varying vec2 vUv;

          void main() {
            // vUv.x = 0 (fading tail) -> 1 (blazing meteoroid head)
            float along = clamp(vUv.x, 0.0, 1.0);
            float across = abs(vUv.y - 0.5) * 2.0;

            float tailFade = pow(along, 2.3);
            float headHotspot = smoothstep(0.86, 0.99, along) * (1.0 - smoothstep(0.99, 1.0, along));
            float widthEnvelope = mix(0.28, 1.0, pow(along, 1.5));
            float crossCore = exp(-pow(across / max(0.08, widthEnvelope), 2.0) * 5.0);

            float intensity = (tailFade * 0.85 + headHotspot * 1.4) * crossCore;
            vec3 finalColor = mix(uColor, vec3(1.0, 1.0, 1.0), clamp(headHotspot * 1.15, 0.0, 1.0));
            gl_FragColor = vec4(finalColor, intensity * uAlpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false
      });

      const mesh = new THREE.Mesh(this.meteorGeometry, mat);
      mesh.visible = false;
      mesh.renderOrder = -11;
      mesh.frustumCulled = false;
      this.scene.add(mesh);

      this.meteors.push({
        mesh,
        material: mat,
        active: false,
        age: 0,
        duration: 1.0,
        startPos: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 95,
        length: 28,
        thickness: 1.35,
        color: new THREE.Color(0xdcf2ff)
      });
    }
  }

  private spawnMeteor() {
    const slot = this.meteors.find((m) => !m.active);
    if (!slot) return;

    const theta = Math.random() * Math.PI * 2;
    const elev = 0.48 + Math.random() * 0.72; // High across upper sky dome
    const radius = 202 + Math.random() * 14;

    const cosE = Math.cos(elev);
    slot.startPos.set(
      radius * cosE * Math.cos(theta),
      radius * Math.sin(elev),
      radius * cosE * Math.sin(theta)
    );

    // Build tangent vectors on the sky dome and choose a downward diagonal streak
    const radial = this._meteorPos.copy(slot.startPos).normalize();
    this._meteorTangentA.crossVectors(this._upAxis, radial);
    if (this._meteorTangentA.lengthSq() < 0.001) {
      this._meteorTangentA.set(1, 0, 0);
    } else {
      this._meteorTangentA.normalize();
    }
    this._meteorTangentB.crossVectors(radial, this._meteorTangentA).normalize();
    // Ensure tangentB points roughly downward along the dome
    if (this._meteorTangentB.y > 0) this._meteorTangentB.negate();

    const horizBias = (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.75);
    const downBias = 0.45 + Math.random() * 0.55;
    slot.dir
      .set(0, 0, 0)
      .addScaledVector(this._meteorTangentA, horizBias)
      .addScaledVector(this._meteorTangentB, downBias)
      .normalize();

    slot.active = true;
    slot.age = 0;
    slot.duration = 0.85 + Math.random() * 0.65;
    slot.speed = 115 + Math.random() * 75;
    slot.length = 24 + Math.random() * 18;
    slot.thickness = 1.1 + Math.random() * 0.65;

    const tintRoll = Math.random();
    if (tintRoll < 0.55) {
      slot.color.setHex(0xd4f1ff); // icy meteoroid cyan-white
    } else if (tintRoll < 0.82) {
      slot.color.setHex(0xffffff); // pure white
    } else {
      slot.color.setHex(0xffe4b3); // warm Perseid gold-amber
    }
    slot.material.uniforms.uColor.value.copy(slot.color);
    slot.material.uniforms.uAlpha.value = 0;
    slot.mesh.visible = true;
  }

  private createClouds() {
    // Low-altitude sculpted volumetric cumulus banks (multi-puff clusters)
    const lowGeom = new THREE.SphereGeometry(1, 10, 8);
    const bankCount = 42;
    for (let b = 0; b < bankCount; b++) {
      const cx = (Math.random() - 0.5) * 390;
      const cz = (Math.random() - 0.5) * 390;
      const baseY = 76 + Math.random() * 8;
      const puffs = 5 + Math.floor(Math.random() * 4);
      const bankScale = 0.85 + Math.random() * 0.7;

      for (let p = 0; p < puffs; p++) {
        const isCore = p === 0;
        const spreadX = isCore ? 0 : (Math.random() - 0.5) * 22 * bankScale;
        const spreadZ = isCore ? 0 : (Math.random() - 0.5) * 16 * bankScale;
        const spreadY = isCore ? 0.6 : Math.random() * 3.4 * bankScale;
        const sx = (isCore ? 14 : 7.5 + Math.random() * 8.5) * bankScale;
        const sy = (isCore ? 4.4 : 2.6 + Math.random() * 3.0) * bankScale;
        const sz = (isCore ? 11.5 : 6.5 + Math.random() * 7.5) * bankScale;

        this.cloudLowClusters.push({
          x: cx + spreadX,
          y: baseY + spreadY,
          z: cz + spreadZ,
          sx,
          sy,
          sz,
          isHigh: false
        });
      }
    }

    this.cloudsMesh = new THREE.InstancedMesh(lowGeom, this.cloudLowMaterial, this.cloudLowClusters.length);
    this.cloudsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.cloudsMesh.renderOrder = -5;
    this.cloudsMesh.frustumCulled = false;

    for (let i = 0; i < this.cloudLowClusters.length; i++) {
      const c = this.cloudLowClusters[i];
      this.cloudDummy.position.set(c.x, c.y, c.z);
      this.cloudDummy.scale.set(c.sx, c.sy, c.sz);
      this.cloudDummy.updateMatrix();
      this.cloudsMesh.setMatrixAt(i, this.cloudDummy.matrix);
    }
    this.cloudsMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.cloudsMesh);

    // High-altitude wispy cirrus veil clouds
    const highGeom = new THREE.SphereGeometry(1, 8, 6);
    const highCount = 65;
    for (let i = 0; i < highCount; i++) {
      this.cloudHighClusters.push({
        x: (Math.random() - 0.5) * 410,
        y: 96 + Math.random() * 9,
        z: (Math.random() - 0.5) * 410,
        sx: 18 + Math.random() * 26,
        sy: 1.1 + Math.random() * 0.9,
        sz: 6 + Math.random() * 10,
        isHigh: true
      });
    }

    this.cloudHighMesh = new THREE.InstancedMesh(highGeom, this.cloudHighMaterial, this.cloudHighClusters.length);
    this.cloudHighMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.cloudHighMesh.renderOrder = -6;
    this.cloudHighMesh.frustumCulled = false;

    for (let i = 0; i < this.cloudHighClusters.length; i++) {
      const c = this.cloudHighClusters[i];
      this.cloudDummy.position.set(c.x, c.y, c.z);
      this.cloudDummy.scale.set(c.sx, c.sy, c.sz);
      this.cloudDummy.updateMatrix();
      this.cloudHighMesh.setMatrixAt(i, this.cloudDummy.matrix);
    }
    this.cloudHighMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.cloudHighMesh);
  }

  public setCloudsVisible(visible: boolean) {
    this.showClouds = visible;
    if (this.cloudsMesh) {
      this.cloudsMesh.visible = visible;
    }
    if (this.cloudHighMesh) {
      this.cloudHighMesh.visible = visible;
    }
  }

  public setWeather(type: WeatherType) {
    this.weather.current = type;
    this.weather.durationLeft = type === 'clear' ? 160 : 90;
  }

  public markTexturesNeedUpdate() {
    const sunMat = this.sunMesh.material as THREE.Material & { map?: THREE.Texture | null };
    if (sunMat.map) sunMat.map.needsUpdate = true;
    sunMat.needsUpdate = true;

    const haloMat = this.sunHaloMesh.material as THREE.MeshBasicMaterial;
    if (haloMat.map) haloMat.map.needsUpdate = true;
    haloMat.needsUpdate = true;

    const moonMat = this.moonMesh.material as THREE.ShaderMaterial;
    const moonMap = moonMat.uniforms?.uMoonMap?.value as THREE.Texture | undefined;
    if (moonMap) moonMap.needsUpdate = true;
    moonMat.needsUpdate = true;

    const moonHaloMat = this.moonHaloMesh.material as THREE.MeshBasicMaterial;
    if (moonHaloMat.map) moonHaloMat.map.needsUpdate = true;
    moonHaloMat.needsUpdate = true;
  }

  public update(
    delta: number,
    playerPos: THREE.Vector3,
    currentBiome: BiomeType = 'plains'
  ): {
    skyColor: THREE.Color;
    fogColor: THREE.Color;
    fogDensity: number;
    isNight: boolean;
    mobSpawnMultiplier: number;
  } {
    const safePosX = Number.isFinite(playerPos.x) ? playerPos.x : 0;
    const safePosY = Number.isFinite(playerPos.y) ? playerPos.y : 14;
    const safePosZ = Number.isFinite(playerPos.z) ? playerPos.z : 0;
    const safePlayerPos = this._safePlayerPos.set(safePosX, safePosY, safePosZ);

    if (delta > 0) {
      this.elapsedTime = (this.elapsedTime + delta) % 10000;
    }

    // 1. Advance Time of Day
    if (!this.isTimeFrozen && delta > 0) {
      this.timeOfDay = (this.timeOfDay + this.timeSpeed * delta) % 1.0;
    }

    // 2. Weather state transitions
    if (delta > 0) {
      this.weather.durationLeft -= delta;
      if (this.weather.durationLeft <= 0) {
        const roll = Math.random();
        if (this.weather.current === 'clear') {
          this.setWeather(roll > 0.4 ? 'rain' : 'thunder');
        } else {
          this.setWeather(roll > 0.35 ? 'clear' : 'rain');
        }
      }
    }

    // Rain intensity easing
    const targetRain = this.weather.current === 'clear' ? 0 : this.weather.current === 'thunder' ? 1.0 : 0.7;
    if (delta > 0) {
      this.weather.rainIntensity += (targetRain - this.weather.rainIntensity) * Math.min(1, delta * 1.5);
    }
    soundManager.updateRainSound(this.weather.rainIntensity);

    // Lightning in thunderstorm — clear when paused
    this.weather.isLightning = false;
    if (delta <= 0) {
      this.lightningDuration = 0;
    } else if (this.weather.current === 'thunder') {
      this.lightningTimer -= delta;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 6 + Math.random() * 12;
        this.lightningDuration = 0.14 + Math.random() * 0.12;
        this.weather.isLightning = true;
        soundManager.playThunder();
      } else if (this.lightningDuration > 0) {
        this.lightningDuration -= delta;
        this.weather.isLightning = true;
      }
    }

    // 2.1 Environmental Biome Adaptive Parameter Targets
    this.currentBiome = currentBiome;
    const targetSky = this._targetSky;
    const targetFog = this._targetFog;
    const targetSunColor = this._targetSunColor;
    const targetAmbientColor = this._targetAmbientColor;
    let targetSunMult = 1.0;
    let targetAmbientMult = 1.0;
    let targetFogDensity = 0.015;

    const targetGround = this._targetGroundColor;
    if (currentBiome === 'cosmos') {
      targetSky.setHex(0x020410);
      targetFog.setHex(0x030514);
      targetSunColor.setHex(0xe8f0ff);
      targetAmbientColor.setHex(0x9ab0ff);
      targetGround.setHex(0x2a2448);
      targetSunMult = 1.25;
      targetAmbientMult = 1.45;
      targetFogDensity = 0.0004;
    } else if (currentBiome === 'moon') {
      targetSky.setHex(0x050818);
      targetFog.setHex(0x0e1428);
      targetSunColor.setHex(0xdce8ff);
      targetAmbientColor.setHex(0x7c8db8);
      targetGround.setHex(0x3a4052);
      targetSunMult = 1.1;
      targetAmbientMult = 1.25;
      targetFogDensity = 0.0042;
    } else if (currentBiome === 'sun') {
      targetSky.setHex(0xd95814);
      targetFog.setHex(0xf59e0b);
      targetSunColor.setHex(0xfff0c2);
      targetAmbientColor.setHex(0xffb86c);
      targetGround.setHex(0x9a3412);
      targetSunMult = 1.65;
      targetAmbientMult = 1.38;
      targetFogDensity = 0.0072;
    } else if (this.isHeaven || currentBiome === 'heaven') {
      targetSky.setHex(0xafe1ff);
      targetFog.setHex(0xb8e6ff);
      targetSunColor.setHex(0xfffaee);
      targetAmbientColor.setHex(0xfff8ee);
      targetGround.setHex(0x88b4c8);
      targetSunMult = 1.42;
      targetAmbientMult = 1.3;
      targetFogDensity = 0.013;
    } else if (currentBiome === 'desert') {
      targetSky.setHex(0x8ac7f0);
      targetFog.setHex(0xe8cba2);
      targetSunColor.setHex(0xfff4d2);
      targetAmbientColor.setHex(0xe8d0a8);
      targetGround.setHex(0x9b7a4f);
      targetSunMult = 1.32;
      targetAmbientMult = 1.1;
      targetFogDensity = 0.012;
    } else if (currentBiome === 'swamp') {
      targetSky.setHex(0x5e7364);
      targetFog.setHex(0x485c4a);
      targetSunColor.setHex(0xd4deb8);
      targetAmbientColor.setHex(0x3c503e);
      targetGround.setHex(0x2c3b2d);
      targetSunMult = 0.88;
      targetAmbientMult = 0.78;
      targetFogDensity = 0.024;
    } else if (currentBiome === 'snow') {
      targetSky.setHex(0x92bde8);
      targetFog.setHex(0xd2e5f8);
      targetSunColor.setHex(0xf4f8ff);
      targetAmbientColor.setHex(0xd5ebff);
      targetGround.setHex(0x7c97b0);
      targetSunMult = 1.18;
      targetAmbientMult = 1.18;
      targetFogDensity = 0.017;
    } else if (currentBiome === 'mountains') {
      targetSky.setHex(0x5d96ea);
      targetFog.setHex(0x9ec5f6);
      targetSunColor.setHex(0xfffaee);
      targetAmbientColor.setHex(0xb4d3f8);
      targetGround.setHex(0x56606b);
      targetSunMult = 1.24;
      targetAmbientMult = 1.02;
      targetFogDensity = 0.012;
    } else if (currentBiome === 'forest') {
      targetSky.setHex(0x71a5f5);
      targetFog.setHex(0xa2cbf2);
      targetSunColor.setHex(0xfffae8);
      targetAmbientColor.setHex(0xadc9ec);
      targetGround.setHex(0x425638);
      targetSunMult = 1.12;
      targetAmbientMult = 0.96;
      targetFogDensity = 0.014;
    } else {
      targetSky.setHex(0x73a8f5);
      targetFog.setHex(0xa8ccff);
      targetSunColor.setHex(0xfffae8);
      targetAmbientColor.setHex(0xb0cbef);
      targetGround.setHex(0x4a5a3c);
      targetSunMult = 1.14;
      targetAmbientMult = 0.96;
      targetFogDensity = 0.014;
    }

    const blendRate = Math.min(1.0, (delta || 0.016) * 2.5);
    this.biomeSkyTint.lerp(targetSky, blendRate);
    this.biomeFogTint.lerp(targetFog, blendRate);
    this.biomeSunTint.lerp(targetSunColor, blendRate);
    this.biomeAmbientTint.lerp(targetAmbientColor, blendRate);
    this.biomeGroundTint.lerp(targetGround, blendRate);
    this.biomeSunIntensityMult += (targetSunMult - this.biomeSunIntensityMult) * blendRate;
    this.biomeAmbientIntensityMult += (targetAmbientMult - this.biomeAmbientIntensityMult) * blendRate;
    this.biomeFogDensity += (targetFogDensity - this.biomeFogDensity) * blendRate;

    // 3. Sun and Moon orbital physics
    const sunAngle = this.timeOfDay * Math.PI * 2;
    const orbitRadius = 188;

    const sunRelX = Math.cos(sunAngle) * orbitRadius;
    const sunRelY = Math.sin(sunAngle) * orbitRadius;
    const sunRelZ = orbitRadius * 0.36;

    const sunX = safePlayerPos.x + sunRelX;
    const sunY = sunRelY;
    const sunZ = safePlayerPos.z + sunRelZ;

    this.sunMesh.position.set(sunX, sunY, sunZ);
    this.sunMesh.lookAt(safePlayerPos);

    this.sunHaloMesh.position.set(
      safePlayerPos.x + sunRelX * 1.02,
      sunRelY * 1.02,
      safePlayerPos.z + sunRelZ * 1.02
    );
    this.sunHaloMesh.lookAt(safePlayerPos);

    const moonRelX = -Math.cos(sunAngle) * orbitRadius;
    const moonRelY = -Math.sin(sunAngle) * orbitRadius;
    const moonRelZ = -orbitRadius * 0.36;

    const moonX = safePlayerPos.x + moonRelX;
    const moonY = moonRelY;
    const moonZ = safePlayerPos.z + moonRelZ;

    this.moonMesh.position.set(moonX, moonY, moonZ);
    // Keep lunar maria oriented consistently toward the player as it arcs across the dome
    this.moonMesh.lookAt(safePlayerPos);

    this.moonHaloMesh.position.set(
      safePlayerPos.x + moonRelX * 1.03,
      moonRelY * 1.03,
      safePlayerPos.z + moonRelZ * 1.03
    );
    this.moonHaloMesh.lookAt(safePlayerPos);

    // Update Sun Shader uniforms
    const sunElevation = Math.max(0, Math.sin(sunAngle));
    const moonElevation = Math.max(0, -Math.sin(sunAngle));
    const sunHorizonWarmth = Math.max(0, Math.min(1, 1 - sunElevation / 0.3));
    const sunVisibleFactor = Math.max(0, Math.min(1, (Math.sin(sunAngle) + 0.14) / 0.22));
    const sunShaderMat = this.sunMesh.material as THREE.ShaderMaterial;
    sunShaderMat.uniforms.uTime.value = this.elapsedTime;
    sunShaderMat.uniforms.uWarmth.value = sunHorizonWarmth;
    sunShaderMat.uniforms.uOpacity.value = sunVisibleFactor * (1 - this.weather.rainIntensity * 0.72);
    this.sunMesh.visible = sunShaderMat.uniforms.uOpacity.value > 0.02;

    // Update Moon Shader uniforms (realistic 82% waxing-gibbous terminator relief + slow libration)
    const moonToPlayer = this._moonPosRel.set(-moonRelX, -moonRelY, -moonRelZ).normalize();
    // Slight angular offset from opposite-sun gives crisp 3D crater relief shadows along the lunar terminator
    this._sunPosRel.set(sunRelX, sunRelY, sunRelZ).normalize();
    this._moonSunDir
      .copy(moonToPlayer)
      .multiplyScalar(0.86)
      .addScaledVector(this._meteorTangentA.set(0.45, 0.28, 0.18).normalize(), 0.52)
      .normalize();
    const moonVisibleFactor = Math.max(0, Math.min(1, (-Math.sin(sunAngle) + 0.16) / 0.22));
    const moonMat = this.moonMesh.material as THREE.ShaderMaterial;
    moonMat.uniforms.uSunDir.value.copy(this._moonSunDir);
    moonMat.uniforms.uOpacity.value = moonVisibleFactor * (1 - this.weather.rainIntensity * 0.75);
    this.moonMesh.visible = moonMat.uniforms.uOpacity.value > 0.02;

    const moonHaloMat = this.moonHaloMesh.material as THREE.MeshBasicMaterial;
    moonHaloMat.opacity = 0.72 * moonVisibleFactor * (1 - this.weather.rainIntensity * 0.85);
    this.moonHaloMesh.visible = moonHaloMat.opacity > 0.01;

    // 4. Directional & Ambient Lighting calculation (target-centered shadow frustum prevents far-clipping)
    const isSunUp = sunY > -5;
    const snapStep = 0.25;
    const snappedX = Math.round(safePlayerPos.x / snapStep) * snapStep;
    const snappedY = Math.round(safePlayerPos.y / snapStep) * snapStep;
    const snappedZ = Math.round(safePlayerPos.z / snapStep) * snapStep;
    this.sunLight.target.position.set(snappedX, snappedY, snappedZ);
    this.sunLight.target.updateMatrixWorld();

    const shadowLightDist = 76;

    if (isSunUp) {
      const ldx = Math.cos(sunAngle);
      const ldy = Math.max(0.24, Math.sin(sunAngle));
      const ldz = 0.42;
      const dLen = Math.hypot(ldx, ldy, ldz) || 1;
      this.sunLight.position.set(
        snappedX + (ldx / dLen) * shadowLightDist,
        snappedY + (ldy / dLen) * shadowLightDist,
        snappedZ + (ldz / dLen) * shadowLightDist
      );

      const isDawnOrDusk = sunElevation < 0.28;
      if (isDawnOrDusk) {
        this.sunLight.color.setHex(0xffab62).lerp(this.biomeSunTint, Math.max(0.15, sunElevation / 0.28));
      } else {
        this.sunLight.color.copy(this.biomeSunTint);
      }
      const rawIntensity = 0.68 + sunElevation * 1.24;
      this.sunLight.intensity = rawIntensity * (1 - this.weather.rainIntensity * 0.65) * this.biomeSunIntensityMult;

      const baseAmbient = 0.20 + sunElevation * 0.09;
      this.ambientLight.intensity = baseAmbient * (1 - this.weather.rainIntensity * 0.38) * this.biomeAmbientIntensityMult;
      this.ambientLight.color.copy(this.biomeAmbientTint);

      this.hemiLight.intensity = (0.34 + sunElevation * 0.09) * (1 - this.weather.rainIntensity * 0.45);
      this.hemiLight.color.copy(this.biomeSkyTint);
      this.hemiLight.groundColor.copy(this.biomeGroundTint);

      const haloMat = this.sunHaloMesh.material as THREE.MeshBasicMaterial;
      haloMat.opacity = (0.52 + (isDawnOrDusk ? 0.36 : 0.16)) * sunVisibleFactor * (1 - this.weather.rainIntensity * 0.85);
      haloMat.color.setHex(isDawnOrDusk ? 0xffa860 : 0xffefc2);
    } else {
      // Night Moon Light
      const ldx = -Math.cos(sunAngle);
      const ldy = Math.max(0.28, -Math.sin(sunAngle));
      const ldz = -0.42;
      const dLen = Math.hypot(ldx, ldy, ldz) || 1;
      this.sunLight.position.set(
        snappedX + (ldx / dLen) * shadowLightDist,
        snappedY + (ldy / dLen) * shadowLightDist,
        snappedZ + (ldz / dLen) * shadowLightDist
      );
      this.sunLight.color.setHex(0xb2ccf5);
      this.sunLight.intensity = (0.26 + moonElevation * 0.34) * (1 - this.weather.rainIntensity * 0.35);

      this.ambientLight.intensity = (0.28 + moonElevation * 0.10) * (1 - this.weather.rainIntensity * 0.25);
      this.ambientLight.color.setHex(0x2a3a5c).lerp(this.biomeAmbientTint, 0.18);
      this.hemiLight.intensity = (0.30 + moonElevation * 0.08) * (1 - this.weather.rainIntensity * 0.25);
      this.hemiLight.color.setHex(0x3a4f78);
      this.hemiLight.groundColor.setHex(0x162033);

      (this.sunHaloMesh.material as THREE.MeshBasicMaterial).opacity = 0;
    }

    // Lightning Flash Override
    if (this.weather.isLightning) {
      this.sunLight.intensity = 1.85;
      this.sunLight.color.setHex(0xffffff);
      this.ambientLight.intensity = 1.15;
      this.ambientLight.color.setHex(0xdbe8ff);
    }

    // 5. Dynamic Sky & Fog Color Gradient Interpolation
    const currentSky = this._currentSky;
    const currentFog = this._currentFog;
    const isNight = this.timeOfDay > 0.48 && this.timeOfDay < 0.98;

    // Smooth nightFactor (0 = day, 1 = deep night) so night sky becomes pitch black
    let nightFactor = 0;
    if (this.timeOfDay >= 0.62 && this.timeOfDay <= 0.92) {
      nightFactor = 1;
    } else if (this.timeOfDay > 0.5 && this.timeOfDay < 0.62) {
      nightFactor = (this.timeOfDay - 0.5) / 0.12;
    } else if (this.timeOfDay > 0.92 && this.timeOfDay < 0.99) {
      nightFactor = 1 - (this.timeOfDay - 0.92) / 0.07;
    }

    // Sync world shader environment (wind strength & night lamp radiance)
    setWorldEnvironmentState(nightFactor, 1 + this.weather.rainIntensity * 0.65);

    if (this.timeOfDay < 0.12) {
      const t = this.timeOfDay / 0.12;
      currentSky.lerpColors(this.skyColorDawn, this.skyColorDay, t);
      currentFog.lerpColors(this.fogColorDawn, this.fogColorDay, t);
    } else if (this.timeOfDay < 0.42) {
      currentSky.copy(this.skyColorDay);
      currentFog.copy(this.fogColorDay);
    } else if (this.timeOfDay < 0.54) {
      const t = (this.timeOfDay - 0.42) / 0.12;
      currentSky.lerpColors(this.skyColorDay, this.skyColorSunset, t);
      currentFog.lerpColors(this.fogColorDay, this.fogColorSunset, t);
    } else if (this.timeOfDay < 0.62) {
      const t = (this.timeOfDay - 0.54) / 0.08;
      currentSky.lerpColors(this.skyColorSunset, this.skyColorNight, Math.pow(t, 0.85));
      currentFog.lerpColors(this.fogColorSunset, this.fogColorNight, Math.pow(t, 0.85));
    } else if (this.timeOfDay < 0.92) {
      // Deep Night (0.62 to 0.92): Pitch-black starry night sky
      currentSky.copy(this.skyColorNight);
      currentFog.copy(this.fogColorNight);
    } else {
      const t = (this.timeOfDay - 0.92) / 0.08;
      currentSky.lerpColors(this.skyColorNight, this.skyColorDawn, t * t);
      currentFog.lerpColors(this.fogColorNight, this.fogColorDawn, t * t);
    }

    // Biome sky and fog tinting only when not deep night (preserves pure black night sky)
    const daytimeBiomeWeight = 1 - nightFactor;
    if (daytimeBiomeWeight > 0.01) {
      currentSky.lerp(this.biomeSkyTint, 0.5 * daytimeBiomeWeight);
      currentFog.lerp(this.biomeFogTint, 0.55 * daytimeBiomeWeight);
    }

    // Weather Storm tinting (keep night storms dark rather than lightening the black sky)
    if (this.weather.rainIntensity > 0) {
      const baseStorm = this.weather.current === 'thunder' ? this.skyColorThunder : this.skyColorRain;
      this._stormSkyColor.lerpColors(baseStorm, this.skyColorNightStorm, nightFactor * 0.92);
      currentSky.lerp(this._stormSkyColor, this.weather.rainIntensity * 0.85);
      currentFog.lerp(this._stormSkyColor, this.weather.rainIntensity * 0.85);
    }

    // Flash sky during lightning
    if (this.weather.isLightning) {
      currentSky.setHex(0xc8dcff);
      currentFog.setHex(0xb8cff5);
    }

    const isCosmos = currentBiome === 'cosmos';
    const isMoon = currentBiome === 'moon';
    const isSunDim = currentBiome === 'sun';

    // Aether Heaven & Celestial Dimension Overrides
    if (isCosmos) {
      currentSky.setHex(0x020410);
      currentFog.setHex(0x030514);
      this.ambientLight.intensity = 0.78;
      this.ambientLight.color.setHex(0xb8c6ff);
      this.sunLight.intensity = 1.45;
      this.sunLight.color.setHex(0xf2f6ff);
      this.hemiLight.intensity = 0.55;
      this.hemiLight.color.setHex(0x8899ff);
      this.hemiLight.groundColor.setHex(0x281e40);
      this.sunMesh.visible = false;
      this.sunHaloMesh.visible = false;
      this.moonMesh.visible = false;
      this.moonHaloMesh.visible = false;
      if (this.cloudsMesh) this.cloudsMesh.visible = false;
      if (this.cloudHighMesh) this.cloudHighMesh.visible = false;
      this.birdGroup.visible = false;
      this.rainParticles.visible = false;
    } else if (isMoon) {
      currentSky.setHex(0x050818);
      currentFog.setHex(0x0e1428);
      this.ambientLight.intensity = 0.62;
      this.ambientLight.color.setHex(0x9fb2d8);
      this.sunLight.intensity = 1.25;
      this.sunLight.color.setHex(0xe8f0ff);
      this.hemiLight.intensity = 0.45;
      this.hemiLight.color.setHex(0x6c80ad);
      this.hemiLight.groundColor.setHex(0x3a404f);
      this.sunMesh.visible = false;
      this.sunHaloMesh.visible = false;
      if (this.cloudsMesh) this.cloudsMesh.visible = false;
      if (this.cloudHighMesh) this.cloudHighMesh.visible = false;
      this.birdGroup.visible = false;
      this.rainParticles.visible = false;
    } else if (isSunDim) {
      currentSky.setHex(0xb4380c);
      currentFog.setHex(0xef851d);
      this.ambientLight.intensity = 0.88;
      this.ambientLight.color.setHex(0xffc985);
      this.sunLight.intensity = 1.75;
      this.sunLight.color.setHex(0xfff1c9);
      this.hemiLight.intensity = 0.58;
      this.hemiLight.color.setHex(0xffd27d);
      this.hemiLight.groundColor.setHex(0x7c2d12);
      if (this.cloudsMesh) this.cloudsMesh.visible = false;
      if (this.cloudHighMesh) this.cloudHighMesh.visible = false;
      this.birdGroup.visible = false;
      this.rainParticles.visible = false;
    } else if (this.isHeaven) {
      currentSky.setHex(0xafe1ff);
      currentSky.lerp(this.heavenSkyTint, 0.22);
      currentFog.setHex(0xb8e6ff);
      this.ambientLight.intensity = 0.7;
      this.ambientLight.color.setHex(0xfff8ee);
      this.sunLight.intensity = 1.35;
      this.sunLight.color.setHex(0xfffae8);
      if (this.cloudsMesh) this.cloudsMesh.visible = this.showClouds;
      if (this.cloudHighMesh) this.cloudHighMesh.visible = this.showClouds;
    } else {
      if (this.cloudsMesh) this.cloudsMesh.visible = this.showClouds;
      if (this.cloudHighMesh) this.cloudHighMesh.visible = this.showClouds;
    }

    // 6. Twinkling Starfield & Shooting Meteors
    const clearNightOpacity = isCosmos
      ? 0
      : isMoon
        ? 0.96
        : isSunDim
          ? 0
          : !this.isHeaven
            ? Math.min(1, nightFactor * 1.15) * (1 - this.weather.rainIntensity * 0.95)
            : 0;
    this.starsParticles.visible = clearNightOpacity > 0.01;
    const starShaderMat = this.starsParticles.material as THREE.ShaderMaterial;
    if (this.starsParticles.visible) {
      starShaderMat.uniforms.uTime.value = this.elapsedTime;
      starShaderMat.uniforms.uOpacity.value = clearNightOpacity;
      this.starsParticles.position.copy(safePlayerPos);
    } else {
      starShaderMat.uniforms.uOpacity.value = 0;
    }

    // Update Shooting Meteors
    if (clearNightOpacity > 0.28 && delta > 0) {
      this.meteorSpawnTimer -= delta;
      if (this.meteorSpawnTimer <= 0) {
        this.spawnMeteor();
        this.meteorSpawnTimer = 1.35 + Math.random() * 2.4;
      }
    }

    for (let i = 0; i < this.meteors.length; i++) {
      const m = this.meteors[i];
      if (!m.active) continue;

      if (delta > 0) {
        m.age += delta;
      }
      if (m.age >= m.duration || clearNightOpacity <= 0.05) {
        m.active = false;
        m.mesh.visible = false;
        continue;
      }

      const lifeT = m.age / m.duration;
      const fadeEnvelope = Math.sin(Math.min(1, lifeT) * Math.PI);
      const alpha = Math.pow(fadeEnvelope, 0.7) * clearNightOpacity;

      this._meteorPos.copy(m.startPos).addScaledVector(m.dir, m.speed * m.age);
      m.mesh.position.set(
        safePlayerPos.x + this._meteorPos.x,
        safePlayerPos.y + this._meteorPos.y,
        safePlayerPos.z + this._meteorPos.z
      );

      // Billboard the streak ribbon to face the player while strictly aligned along m.dir
      this._meteorToCam.copy(this._meteorPos).negate().normalize();
      this._meteorSide.crossVectors(m.dir, this._meteorToCam);
      if (this._meteorSide.lengthSq() < 0.0001) {
        this._meteorSide.set(0, 1, 0);
      } else {
        this._meteorSide.normalize();
      }
      this._meteorNormal.crossVectors(m.dir, this._meteorSide).normalize();

      this._meteorMat4.makeBasis(m.dir, this._meteorSide, this._meteorNormal);
      m.mesh.quaternion.setFromRotationMatrix(this._meteorMat4);
      m.mesh.scale.set(m.length * (0.7 + lifeT * 0.45), m.thickness, 1);
      m.material.uniforms.uAlpha.value = alpha;
    }

    // 7. Rain & Snow particles animation
    const rainMat = this.rainParticles.material as THREE.PointsMaterial;
    const showRain =
      !isCosmos && !isMoon && !isSunDim && this.weather.rainIntensity > 0.02 && currentBiome !== 'desert';
    this.rainParticles.visible = showRain;
    if (showRain) {
      if (currentBiome === 'snow') {
        rainMat.color.setHex(0xffffff);
        rainMat.size = 0.45;
        rainMat.opacity = this.weather.rainIntensity * 0.9;
      } else {
        rainMat.color.setHex(currentBiome === 'swamp' ? 0x78909c : 0x90caf9);
        rainMat.size = 0.25;
        rainMat.opacity = this.weather.rainIntensity * 0.75;
      }
      this.rainParticles.position.set(safePlayerPos.x, safePlayerPos.y, safePlayerPos.z);
    } else {
      rainMat.opacity = 0;
    }

    if (this.weather.rainIntensity > 0.05 && currentBiome !== 'desert' && delta > 0) {
      const positions = this.rainGeometry.attributes.position.array as Float32Array;
      const isSnow = currentBiome === 'snow';
      const speed = isSnow ? (this.weather.current === 'thunder' ? 12 : 8) : this.weather.current === 'thunder' ? 38 : 28;
      for (let i = 0; i < this.rainCount; i++) {
        positions[i * 3 + 1] -= speed * delta;
        if (isSnow) {
          positions[i * 3] += Math.sin((positions[i * 3 + 1] + i * 0.7) * 0.2) * delta * 2.2;
        }
        if (positions[i * 3 + 1] < -10) {
          positions[i * 3 + 1] = 25 + Math.random() * 10;
          positions[i * 3] = (Math.random() - 0.5) * 50;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
        }
      }
      this.rainGeometry.attributes.position.needsUpdate = true;
    }

    // 8. Volumetric Multi-Layer Clouds movement & lighting tint
    if (this.cloudsMesh && this.showClouds && !isCosmos && !isMoon && !isSunDim) {
      if (delta > 0) {
        this.cloudWindOffset += delta * 2.2;
        this.cloudUploadAccum += delta;
      }
      if (this.cloudUploadAccum >= 0.042 || !this.cloudsUploadedOnce) {
        this.cloudUploadAccum = 0;
        this.cloudsUploadedOnce = true;
        const wrapRange = 400;
        const halfWrap = wrapRange / 2;
        const dummy = this.cloudDummy;

        for (let i = 0; i < this.cloudLowClusters.length; i++) {
          const c = this.cloudLowClusters[i];
          const rawDx = (c.x + this.cloudWindOffset - safePlayerPos.x) % wrapRange;
          let dx = rawDx < -halfWrap ? rawDx + wrapRange : rawDx > halfWrap ? rawDx - wrapRange : rawDx;
          if (dx > halfWrap) dx -= wrapRange;
          if (dx < -halfWrap) dx += wrapRange;

          const rawDz = (c.z - safePlayerPos.z) % wrapRange;
          let dz = rawDz < -halfWrap ? rawDz + wrapRange : rawDz > halfWrap ? rawDz - wrapRange : rawDz;
          if (dz > halfWrap) dz -= wrapRange;
          if (dz < -halfWrap) dz += wrapRange;

          // Edge shrink prevents clouds from popping sharply at wrap boundary
          const edgeDist = Math.max(Math.abs(dx), Math.abs(dz));
          const edgeScale = edgeDist > 165 ? Math.max(0.01, 1 - (edgeDist - 165) / 35) : 1;

          dummy.position.set(safePlayerPos.x + dx, c.y, safePlayerPos.z + dz);
          dummy.scale.set(c.sx * edgeScale, c.sy * edgeScale, c.sz * edgeScale);
          dummy.updateMatrix();
          this.cloudsMesh.setMatrixAt(i, dummy.matrix);
        }
        this.cloudsMesh.instanceMatrix.needsUpdate = true;

        if (this.cloudHighMesh) {
          for (let i = 0; i < this.cloudHighClusters.length; i++) {
            const c = this.cloudHighClusters[i];
            const rawDx = (c.x + this.cloudWindOffset * 1.45 - safePlayerPos.x) % wrapRange;
            let dx = rawDx < -halfWrap ? rawDx + wrapRange : rawDx > halfWrap ? rawDx - wrapRange : rawDx;
            if (dx > halfWrap) dx -= wrapRange;
            if (dx < -halfWrap) dx += wrapRange;

            const rawDz = (c.z - safePlayerPos.z) % wrapRange;
            let dz = rawDz < -halfWrap ? rawDz + wrapRange : rawDz > halfWrap ? rawDz - wrapRange : rawDz;
            if (dz > halfWrap) dz -= wrapRange;
            if (dz < -halfWrap) dz += wrapRange;

            const edgeDist = Math.max(Math.abs(dx), Math.abs(dz));
            const edgeScale = edgeDist > 165 ? Math.max(0.01, 1 - (edgeDist - 165) / 35) : 1;

            dummy.position.set(safePlayerPos.x + dx, c.y, safePlayerPos.z + dz);
            dummy.scale.set(c.sx * edgeScale, c.sy * edgeScale, c.sz * edgeScale);
            dummy.updateMatrix();
            this.cloudHighMesh.setMatrixAt(i, dummy.matrix);
          }
          this.cloudHighMesh.instanceMatrix.needsUpdate = true;
        }
      }

      // Dynamic cloud color & transparency across day/dusk/night/storm
      const stormDarken = this.weather.rainIntensity;
      if (nightFactor > 0.5) {
        this._cloudTargetColor.setHex(0x141a26);
        this.cloudLowMaterial.color.setHex(0x28334a).lerp(this._cloudTargetColor, stormDarken);
        this.cloudLowMaterial.opacity = 0.44 + stormDarken * 0.25;
        this.cloudHighMaterial.color.setHex(0x1e283b);
        this.cloudHighMaterial.opacity = 0.22 * (1 - stormDarken * 0.5);
      } else if (sunElevation < 0.24) {
        this._cloudTargetColor.setHex(0x6e6270);
        this.cloudLowMaterial.color.setHex(0xffb78a).lerp(this._cloudTargetColor, stormDarken * 0.75);
        this.cloudLowMaterial.opacity = 0.86;
        this.cloudHighMaterial.color.setHex(0xffd0b0);
        this.cloudHighMaterial.opacity = 0.34;
      } else {
        this._cloudTargetColor.setHex(0x6c7785);
        this.cloudLowMaterial.color.setHex(0xffffff).lerp(this._cloudTargetColor, stormDarken * 0.78);
        this.cloudLowMaterial.opacity = 0.88;
        this.cloudHighMaterial.color.setHex(0xf4f9ff);
        this.cloudHighMaterial.opacity = 0.30 * (1 - stormDarken * 0.4);
      }
    }

    // 8b. Morning Sky Bird Flocks (most active at dawn & morning 0.96..0.34, roosting at night & storms)
    const morningPeak =
      this.timeOfDay >= 0.95
        ? (this.timeOfDay - 0.95) / 0.05
        : this.timeOfDay <= 0.34
          ? 1.0
          : this.timeOfDay <= 0.46
            ? 1 - (this.timeOfDay - 0.34) / 0.12
            : 0;
    const birdVisibility = morningPeak * (1 - this.weather.rainIntensity * 0.9);
    const showBirds = !isCosmos && !isMoon && !isSunDim && (birdVisibility > 0.05 || this.isHeaven);
    this.birdGroup.visible = showBirds;
    if (showBirds) {
      const t = this.elapsedTime;
      for (let i = 0; i < this.birds.length; i++) {
        const b = this.birds[i];
        const ang = b.baseAngle + t * b.orbitSpeed;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);

        const rWave = b.orbitRadius + Math.sin(t * 0.25 + b.soarBias) * 5.0;
        const bx = safePlayerPos.x + cosA * rWave + b.flockOffsetX;
        const bz = safePlayerPos.z + sinA * rWave + b.flockOffsetZ;
        const by = Math.max(safePlayerPos.y + b.altitudeOffset, 34) + Math.sin(t * 0.55 + b.soarBias) * 2.2;

        b.root.position.set(bx, by, bz);

        if (b.hasPrev) {
          const vx = bx - b.prevX;
          const vy = by - b.prevY;
          const vz = bz - b.prevZ;
          const horizSq = vx * vx + vz * vz;
          if (horizSq > 1e-6) {
            b.root.rotation.y = Math.atan2(vx, vz);
            b.root.rotation.x = -Math.atan2(vy, Math.sqrt(horizSq)) * 0.65;
            b.root.rotation.z = Math.sin(ang * 2 + b.soarBias) * 0.16 * (b.orbitSpeed >= 0 ? -1 : 1);
          }
        } else {
          const tanSign = b.orbitSpeed >= 0 ? 1 : -1;
          b.root.rotation.y = Math.atan2(-sinA * tanSign, cosA * tanSign);
          b.hasPrev = true;
        }
        b.prevX = bx;
        b.prevY = by;
        b.prevZ = bz;

        // Alternate graceful wingbeats with serene thermal gliding
        const cycle = (Math.sin(t * 0.42 + b.soarBias) + 1) * 0.5;
        const flapAmp = cycle > 0.34 ? 0.62 : 0.10;
        const wingAngle = Math.sin(t * b.flapSpeed + b.flapPhase) * flapAmp + (cycle <= 0.34 ? 0.12 : 0);
        b.leftWingPivot.rotation.z = wingAngle;
        b.rightWingPivot.rotation.z = -wingAngle;
      }
    }

    // 9. Mob spawn rate multiplier
    let mobSpawnMultiplier = isNight ? 1.0 : 0.1;
    if (this.weather.current === 'thunder') {
      mobSpawnMultiplier += 0.8;
    }

    return {
      skyColor: currentSky,
      fogColor: currentFog,
      fogDensity: this.biomeFogDensity,
      isNight,
      mobSpawnMultiplier
    };
  }

  public dispose() {
    this.sunMesh.geometry.dispose();
    (this.sunMesh.material as THREE.Material).dispose();

    this.sunHaloMesh.geometry.dispose();
    const haloMat = this.sunHaloMesh.material as THREE.MeshBasicMaterial;
    haloMat.map?.dispose();
    haloMat.dispose();

    this.moonMesh.geometry.dispose();
    const moonMat = this.moonMesh.material as THREE.ShaderMaterial;
    (moonMat.uniforms?.uMoonMap?.value as THREE.Texture | undefined)?.dispose();
    moonMat.dispose();

    this.moonHaloMesh.geometry.dispose();
    const moonHaloMat = this.moonHaloMesh.material as THREE.MeshBasicMaterial;
    moonHaloMat.map?.dispose();
    moonHaloMat.dispose();

    this.starsParticles.geometry.dispose();
    (this.starsParticles.material as THREE.Material).dispose();

    this.meteorGeometry.dispose();
    for (const m of this.meteors) {
      m.material.dispose();
    }

    this.rainGeometry.dispose();
    (this.rainParticles.material as THREE.Material).dispose();

    if (this.cloudsMesh) {
      this.cloudsMesh.geometry.dispose();
      this.cloudsMesh.dispose();
    }
    this.cloudLowMaterial.dispose();

    if (this.cloudHighMesh) {
      this.cloudHighMesh.geometry.dispose();
      this.cloudHighMesh.dispose();
    }
    this.cloudHighMaterial.dispose();

    for (const geo of this.birdGeometries) {
      geo.dispose();
    }
    for (const mat of this.birdMaterials) {
      mat.dispose();
    }
    this.birds = [];
  }

  public getTimeDisplay(): { hours: number; minutes: number; text: string; icon: string } {
    const totalMinutes = Math.floor(this.timeOfDay * 24 * 60 + 6 * 60) % (24 * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
    const paddedH = hours.toString().padStart(2, '0');
    const paddedM = minutes.toString().padStart(2, '0');
    const isNight = hours < 6 || hours >= 19;
    return {
      hours,
      minutes,
      text: `${paddedH}:${paddedM}`,
      icon: isNight ? '🌙' : '☀️'
    };
  }
}
