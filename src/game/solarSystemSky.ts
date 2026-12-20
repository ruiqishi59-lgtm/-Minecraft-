import * as THREE from 'three';

interface PlanetConfig {
  id: string;
  label: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  spinSpeed: number;
  initialAngle: number;
  tiltZ: number;
  labelColor: string;
  hasRing?: 'saturn' | 'uranus';
  hasClouds?: boolean;
  hasAtmosphere?: number;
  isSun?: boolean;
  isEarth?: boolean;
}

const PLANET_CONFIGS: PlanetConfig[] = [
  {
    id: 'sun',
    label: '太陽',
    radius: 17.5,
    orbitRadius: 0,
    orbitSpeed: 0,
    spinSpeed: 0.06,
    initialAngle: 0,
    tiltZ: 0.12,
    labelColor: '#ffcf6b',
    isSun: true
  },
  {
    id: 'mercury',
    label: '水星',
    radius: 2.8,
    orbitRadius: 34,
    orbitSpeed: 0.065,
    spinSpeed: 0.12,
    initialAngle: 0.9,
    tiltZ: 0.03,
    labelColor: '#cbd5e1'
  },
  {
    id: 'venus',
    label: '金星',
    radius: 4.5,
    orbitRadius: 48,
    orbitSpeed: 0.048,
    spinSpeed: -0.08,
    initialAngle: 2.1,
    tiltZ: 0.05,
    labelColor: '#fde68a',
    hasAtmosphere: 0xf5c16c
  },
  {
    id: 'earth',
    label: '地球（主世界）',
    radius: 5.8,
    orbitRadius: 66,
    orbitSpeed: 0.036,
    spinSpeed: 0.22,
    initialAngle: 0.35,
    tiltZ: 0.41,
    labelColor: '#67e8f9',
    hasClouds: true,
    hasAtmosphere: 0x38bdf8,
    isEarth: true
  },
  {
    id: 'mars',
    label: '火星',
    radius: 3.9,
    orbitRadius: 84,
    orbitSpeed: 0.028,
    spinSpeed: 0.2,
    initialAngle: 5.15,
    tiltZ: 0.43,
    labelColor: '#fb923c',
    hasAtmosphere: 0xea580c
  },
  {
    id: 'jupiter',
    label: '木星',
    radius: 12.2,
    orbitRadius: 112,
    orbitSpeed: 0.019,
    spinSpeed: 0.35,
    initialAngle: 1.55,
    tiltZ: 0.05,
    labelColor: '#fdba74'
  },
  {
    id: 'saturn',
    label: '土星',
    radius: 10.0,
    orbitRadius: 146,
    orbitSpeed: 0.014,
    spinSpeed: 0.32,
    initialAngle: 3.65,
    tiltZ: 0.46,
    labelColor: '#f5d08a',
    hasRing: 'saturn'
  },
  {
    id: 'uranus',
    label: '天王星',
    radius: 6.8,
    orbitRadius: 176,
    orbitSpeed: 0.01,
    spinSpeed: -0.24,
    initialAngle: 4.55,
    tiltZ: 1.38,
    labelColor: '#99f6e4',
    hasRing: 'uranus'
  },
  {
    id: 'neptune',
    label: '海王星',
    radius: 6.6,
    orbitRadius: 204,
    orbitSpeed: 0.008,
    spinSpeed: 0.26,
    initialAngle: 2.85,
    tiltZ: 0.49,
    labelColor: '#60a5fa',
    hasAtmosphere: 0x3b82f6
  }
];

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createPlanetCanvasTexture(id: string): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17));

  if (id === 'sun') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ff8c00');
    grad.addColorStop(0.5, '#ffdf4d');
    grad.addColorStop(1, '#ff6d00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 4 + rand() * 24;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const hot = rand() > 0.35;
      g.addColorStop(0, hot ? 'rgba(255, 250, 190, 0.72)' : 'rgba(217, 56, 12, 0.55)');
      g.addColorStop(1, 'rgba(255, 140, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'mercury') {
    ctx.fillStyle = '#8b857e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 2 + rand() * 14;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(110,104,98,0.65)' : 'rgba(165,158,150,0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (r > 6) {
        ctx.strokeStyle = 'rgba(205,198,190,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  } else if (id === 'venus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c89b54');
    grad.addColorStop(0.25, '#eed292');
    grad.addColorStop(0.5, '#d9a75c');
    grad.addColorStop(0.75, '#f2d99a');
    grad.addColorStop(1, '#ba8843');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = `rgba(255, 240, 200, ${0.08 + rand() * 0.16})`;
      ctx.fillRect(0, y + Math.sin(y * 0.1) * 3, w, 3 + rand() * 6);
    }
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = `rgba(180, 120, 48, ${0.15 + rand() * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 18 + rand() * 50, 4 + rand() * 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'earth') {
    // Rich deep-to-shallow ocean base
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#1e4e8c');
    ocean.addColorStop(0.25, '#1d68b8');
    ocean.addColorStop(0.5, '#1357a4');
    ocean.addColorStop(0.75, '#1b6bb6');
    ocean.addColorStop(1, '#1c4478');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Stylized Overworld continents (Americas, Eurasia/Africa, Australia, islands)
    const continents: Array<{ cx: number; cy: number; rx: number; ry: number; color: string }> = [
      { cx: 118, cy: 86, rx: 40, ry: 28, color: '#3b8c4c' },
      { cx: 145, cy: 142, rx: 24, ry: 34, color: '#2f8240' },
      { cx: 265, cy: 78, rx: 78, ry: 32, color: '#459450' },
      { cx: 278, cy: 132, rx: 32, ry: 36, color: '#c9aa63' },
      { cx: 275, cy: 148, rx: 24, ry: 24, color: '#3f8a42' },
      { cx: 342, cy: 96, rx: 36, ry: 20, color: '#b99d59' },
      { cx: 402, cy: 162, rx: 28, ry: 18, color: '#c78c52' }
    ];
    for (const c of continents) {
      for (let i = 0; i < 16; i++) {
        const ox = (rand() - 0.5) * c.rx * 0.9;
        const oy = (rand() - 0.5) * c.ry * 0.85;
        const rx = c.rx * (0.28 + rand() * 0.35);
        const ry = c.ry * (0.28 + rand() * 0.35);
        ctx.fillStyle = i % 3 === 0 ? '#68a653' : c.color;
        ctx.beginPath();
        ctx.ellipse(c.cx + ox, c.cy + oy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Mountain specks & shallow coastal turquoise
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(220, 232, 224, 0.25)';
      ctx.beginPath();
      ctx.arc(240 + rand() * 110, 68 + rand() * 44, 2 + rand() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Crisp polar ice caps
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(0, 0, w, 19);
    ctx.fillRect(0, h - 22, w, 22);
    for (let x = 0; x < w; x += 12) {
      ctx.beginPath();
      ctx.arc(x, 19, 6 + rand() * 7, 0, Math.PI * 2);
      ctx.arc(x, h - 22, 6 + rand() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'mars') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c25934');
    grad.addColorStop(0.5, '#d96b38');
    grad.addColorStop(1, '#a34424');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(130, 44, 22, 0.45)' : 'rgba(240, 145, 92, 0.35)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 6 + rand() * 26, 4 + rand() * 14, rand() * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Valles Marineris scar
    ctx.strokeStyle = 'rgba(78, 22, 12, 0.65)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(150, 132);
    ctx.quadraticCurveTo(220, 142, 290, 126);
    ctx.stroke();
    // Polar caps
    ctx.fillStyle = 'rgba(248, 240, 236, 0.9)';
    ctx.fillRect(0, 0, w, 12);
    ctx.fillRect(0, h - 10, w, 10);
  } else if (id === 'jupiter') {
    const bands = [
      '#9c7a5b', '#e6d3b3', '#b86c42', '#f0e2c7', '#c48356', '#d8b992',
      '#a85a38', '#f5e8d0', '#cc8e5a', '#e9d6b8', '#b0754f', '#8e6b4f'
    ];
    let y = 0;
    let bi = 0;
    while (y < h) {
      const bh = 14 + rand() * 18;
      ctx.fillStyle = bands[bi % bands.length];
      ctx.fillRect(0, y, w, bh + 2);
      y += bh;
      bi++;
    }
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = `rgba(255,244,224,${0.12 + rand() * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 20 + rand() * 48, 2 + rand() * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Great Red Spot
    ctx.fillStyle = '#c44b2c';
    ctx.beginPath();
    ctx.ellipse(320, 152, 28, 15, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2c89c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#e07b4a';
    ctx.beginPath();
    ctx.ellipse(320, 152, 16, 8, -0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'saturn') {
    const bands = ['#c7b07b', '#efe1b4', '#d8be85', '#f7ecc7', '#cfb377', '#e7d4a2', '#b89f69'];
    let y = 0;
    let bi = 0;
    while (y < h) {
      const bh = 16 + rand() * 20;
      ctx.fillStyle = bands[bi % bands.length];
      ctx.fillRect(0, y, w, bh + 2);
      y += bh;
      bi++;
    }
  } else if (id === 'uranus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#7de0ea');
    grad.addColorStop(0.5, '#aef2f6');
    grad.addColorStop(1, '#6ccad8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fillRect(0, y, w, 6);
    }
  } else if (id === 'neptune') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(0.35, '#2563eb');
    grad.addColorStop(0.5, '#1d4ed8');
    grad.addColorStop(0.7, '#3b82f6');
    grad.addColorStop(1, '#172554');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = `rgba(147, 197, 253, ${0.14 + rand() * 0.22})`;
      ctx.fillRect(0, rand() * h, w, 2 + rand() * 5);
    }
    // Great Dark Spot
    ctx.fillStyle = 'rgba(15, 23, 82, 0.72)';
    ctx.beginPath();
    ctx.ellipse(190, 138, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createEarthCloudsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(90210);
  ctx.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 130; i++) {
    const x = rand() * 512;
    const y = 16 + rand() * 224;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.22 + rand() * 0.42})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 12 + rand() * 34, 4 + rand() * 11, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createRingTexture(type: 'saturn' | 'uranus'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < 256; x++) {
    const t = x / 255;
    if (type === 'saturn') {
      const cassini = t > 0.58 && t < 0.65;
      const alpha =
        t < 0.08 || t > 0.96 ? 0 : cassini ? 0.08 : 0.42 + Math.sin(t * 48) * 0.18 + Math.sin(t * 17) * 0.12;
      const r = Math.floor(215 + Math.sin(t * 22) * 24);
      const g = Math.floor(194 + Math.sin(t * 19) * 22);
      const b = Math.floor(148 + Math.cos(t * 25) * 18);
      ctx.fillStyle = `rgba(${r},${g},${b},${Math.max(0, Math.min(0.92, alpha))})`;
    } else {
      const band = t > 0.15 && t < 0.85 ? Math.max(0, 0.35 * Math.sin(t * 18)) : 0;
      ctx.fillStyle = `rgba(175, 240, 248, ${band})`;
    }
    ctx.fillRect(x, 0, 1, 32);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPlanetLabelSprite(text: string, colorHex: string, isEarth?: boolean): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 76;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isEarth ? 'rgba(6, 28, 48, 0.82)' : 'rgba(8, 10, 24, 0.7)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = isEarth ? 4 : 3;
  const pad = 8;
  const radius = 16;
  const x = pad;
  const y = pad;
  const w = canvas.width - pad * 2;
  const h = canvas.height - pad * 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colorHex;
  ctx.font = `bold ${isEarth ? 28 : 26}px "Microsoft JhengHei", "PingFang TC", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(isEarth ? 28 : 21, isEarth ? 6.6 : 5.0, 1);
  sprite.renderOrder = 2;
  return sprite;
}

interface PlanetInstance {
  config: PlanetConfig;
  pivot: THREE.Group;
  sphere: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  coronaMesh?: THREE.Mesh;
  angle: number;
}

export class SolarSystemSkyFX {
  public readonly root = new THREE.Group();
  private readonly systemPlane = new THREE.Group();
  private readonly planets: PlanetInstance[] = [];
  private readonly stars: THREE.Points;
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private elapsed = 0;

  constructor(scene: THREE.Scene) {
    this.root.name = 'solar_system_sky_fx';
    this.root.visible = false;

    // Tilt the ecliptic plane dramatically across the forward horizon so ALL planets & Earth stand out cleanly!
    this.systemPlane.position.set(0, 62, -118);
    this.systemPlane.rotation.set(0.32, 0.12, -0.14);
    this.root.add(this.systemPlane);

    // 1. Deep-space 360° starfield
    const starCount = 3400;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const rand = seededRand(424242);
    const colorPool = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xcbe8ff),
      new THREE.Color(0xffe9b5),
      new THREE.Color(0xf5d0fe),
      new THREE.Color(0xa5f3fc)
    ];
    for (let i = 0; i < starCount; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 240 + rand() * 140;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = colorPool[Math.floor(rand() * colorPool.length)];
      const brightness = 0.55 + rand() * 0.45;
      starColors[i * 3] = c.r * brightness;
      starColors[i * 3 + 1] = c.g * brightness;
      starColors[i * 3 + 2] = c.b * brightness;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 1.55,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      sizeAttenuation: true
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.stars.frustumCulled = false;
    this.root.add(this.stars);
    this.disposables.push(starGeo, starMat);

    // 2. Subtle cosmic nebula halo dome
    const nebulaCanvas = document.createElement('canvas');
    nebulaCanvas.width = 512;
    nebulaCanvas.height = 256;
    const nctx = nebulaCanvas.getContext('2d')!;
    nctx.fillStyle = '#030514';
    nctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 45; i++) {
      const gx = rand() * 512;
      const gy = 80 + rand() * 96;
      const gr = 35 + rand() * 85;
      const ng = nctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      const hue = rand() > 0.5 ? 'rgba(99, 102, 241, 0.14)' : rand() > 0.5 ? 'rgba(192, 132, 252, 0.12)' : 'rgba(56, 189, 248, 0.11)';
      ng.addColorStop(0, hue);
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      nctx.fillStyle = ng;
      nctx.beginPath();
      nctx.arc(gx, gy, gr, 0, Math.PI * 2);
      nctx.fill();
    }
    const nebulaTex = new THREE.CanvasTexture(nebulaCanvas);
    nebulaTex.colorSpace = THREE.SRGBColorSpace;
    const nebulaGeo = new THREE.SphereGeometry(360, 28, 18);
    const nebulaMat = new THREE.MeshBasicMaterial({
      map: nebulaTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    const nebulaDome = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebulaDome.renderOrder = -12;
    this.root.add(nebulaDome);
    this.disposables.push(nebulaTex, nebulaGeo, nebulaMat);

    // 3. Build Sun + all 8 Solar System planets + orbital paths + name labels
    const sphereGeoShared = new THREE.SphereGeometry(1, 32, 24);
    this.disposables.push(sphereGeoShared);

    for (const cfg of PLANET_CONFIGS) {
      if (cfg.orbitRadius > 0) {
        const orbitGeo = new THREE.RingGeometry(cfg.orbitRadius - 0.18, cfg.orbitRadius + 0.18, 128);
        orbitGeo.rotateX(-Math.PI / 2);
        const orbitMat = new THREE.MeshBasicMaterial({
          color: cfg.isEarth ? 0x38bdf8 : 0x94a3b8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: cfg.isEarth ? 0.55 : 0.22,
          depthWrite: false,
          fog: false
        });
        const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
        this.systemPlane.add(orbitRing);
        this.disposables.push(orbitGeo, orbitMat);
      }

      const pivot = new THREE.Group();
      pivot.rotation.z = cfg.tiltZ;

      const tex = createPlanetCanvasTexture(cfg.id);
      this.disposables.push(tex);

      const mat = cfg.isSun
        ? new THREE.MeshBasicMaterial({ map: tex, fog: false })
        : new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.72,
            metalness: 0.06,
            emissive: new THREE.Color(cfg.isEarth ? 0x0b2a4a : cfg.hasAtmosphere ?? 0x111827),
            emissiveIntensity: cfg.isEarth ? 0.48 : 0.24,
            fog: false
          });
      this.disposables.push(mat);

      const sphere = new THREE.Mesh(sphereGeoShared, mat);
      sphere.scale.setScalar(cfg.radius);
      sphere.castShadow = false;
      sphere.receiveShadow = false;
      pivot.add(sphere);

      let coronaMesh: THREE.Mesh | undefined;
      if (cfg.isSun) {
        const coronaGeo = new THREE.SphereGeometry(cfg.radius * 1.42, 24, 18);
        const coronaMat = new THREE.MeshBasicMaterial({
          color: 0xffaa33,
          transparent: true,
          opacity: 0.26,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
          depthWrite: false,
          fog: false
        });
        coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
        pivot.add(coronaMesh);
        this.disposables.push(coronaGeo, coronaMat);

        const outerGlowGeo = new THREE.SphereGeometry(cfg.radius * 1.85, 20, 14);
        const outerGlowMat = new THREE.MeshBasicMaterial({
          color: 0xff6b00,
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
          depthWrite: false,
          fog: false
        });
        const outerGlow = new THREE.Mesh(outerGlowGeo, outerGlowMat);
        pivot.add(outerGlow);
        this.disposables.push(outerGlowGeo, outerGlowMat);
      }

      let cloudMesh: THREE.Mesh | undefined;
      if (cfg.hasClouds) {
        const cloudTex = createEarthCloudsTexture();
        const cloudMat = new THREE.MeshBasicMaterial({
          map: cloudTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          fog: false
        });
        cloudMesh = new THREE.Mesh(sphereGeoShared, cloudMat);
        cloudMesh.scale.setScalar(cfg.radius * 1.03);
        pivot.add(cloudMesh);
        this.disposables.push(cloudTex, cloudMat);
      }

      if (cfg.hasAtmosphere) {
        const atmoGeo = new THREE.SphereGeometry(cfg.radius * 1.12, 24, 18);
        const atmoMat = new THREE.MeshBasicMaterial({
          color: cfg.hasAtmosphere,
          transparent: true,
          opacity: cfg.isEarth ? 0.26 : 0.18,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
          depthWrite: false,
          fog: false
        });
        const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
        pivot.add(atmoMesh);
        this.disposables.push(atmoGeo, atmoMat);
      }

      if (cfg.hasRing) {
        const inner = cfg.hasRing === 'saturn' ? cfg.radius * 1.28 : cfg.radius * 1.48;
        const outer = cfg.hasRing === 'saturn' ? cfg.radius * 2.38 : cfg.radius * 1.72;
        const ringGeo = new THREE.RingGeometry(inner, outer, 72);
        // Radial UVs for concentric stripes
        const pos = ringGeo.attributes.position as THREE.BufferAttribute;
        const uv = ringGeo.attributes.uv as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
          const px = pos.getX(i);
          const py = pos.getY(i);
          const dist = Math.hypot(px, py);
          const u = (dist - inner) / (outer - inner);
          uv.setXY(i, u, 0.5);
        }
        ringGeo.rotateX(-Math.PI / 2);
        const ringTex = createRingTexture(cfg.hasRing);
        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: cfg.hasRing === 'saturn' ? 0.92 : 0.55,
          depthWrite: false,
          fog: false
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        pivot.add(ringMesh);
        this.disposables.push(ringGeo, ringTex, ringMat);
      }

      const label = createPlanetLabelSprite(cfg.label, cfg.labelColor, cfg.isEarth);
      label.position.set(0, cfg.radius + (cfg.isSun ? 6.5 : 4.2), 0);
      pivot.add(label);
      this.disposables.push(label.material, (label.material as THREE.SpriteMaterial).map!);

      // Position at initial orbital angle
      pivot.position.set(
        Math.cos(cfg.initialAngle) * cfg.orbitRadius,
        0,
        Math.sin(cfg.initialAngle) * cfg.orbitRadius
      );
      this.systemPlane.add(pivot);

      this.planets.push({
        config: cfg,
        pivot,
        sphere,
        cloudMesh,
        coronaMesh,
        angle: cfg.initialAngle
      });
    }

    // Subtle internal warm sunlight so the Solar System planets have crisp lit/shadow crescents
    const solarCoreLight = new THREE.PointLight(0xffebb0, 2.2, 460, 0.4);
    solarCoreLight.position.set(0, 0, 0);
    this.systemPlane.add(solarCoreLight);

    scene.add(this.root);
  }

  public setVisible(visible: boolean) {
    this.root.visible = visible;
  }

  public update(delta: number, playerPos: THREE.Vector3) {
    if (!this.root.visible) return;
    this.elapsed += delta;

    // Keep the grand starfield & Solar System gently anchored around the player so every planet stays visible
    this.root.position.set(playerPos.x, playerPos.y - 16, playerPos.z);
    this.stars.rotation.y = this.elapsed * 0.004;

    for (const p of this.planets) {
      p.angle += p.config.orbitSpeed * delta;
      if (p.config.orbitRadius > 0) {
        p.pivot.position.set(
          Math.cos(p.angle) * p.config.orbitRadius,
          Math.sin(p.angle * 2) * (p.config.isEarth ? 1.8 : 0.8),
          Math.sin(p.angle) * p.config.orbitRadius
        );
      }
      p.sphere.rotation.y += p.config.spinSpeed * delta;
      if (p.cloudMesh) {
        p.cloudMesh.rotation.y += p.config.spinSpeed * 1.38 * delta;
      }
      if (p.coronaMesh) {
        const pulse = 1 + Math.sin(this.elapsed * 2.2) * 0.06;
        p.coronaMesh.scale.setScalar(pulse);
      }
    }
  }

  public dispose() {
    this.root.removeFromParent();
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables.length = 0;
  }
}
