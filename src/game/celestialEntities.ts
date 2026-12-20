import * as THREE from 'three';
import type { MobType } from '../types';

export type CelestialMobType =
  | 'sun_god'
  | 'moon_god'
  | 'cosmic_god'
  | 'solar_sprite'
  | 'phoenix'
  | 'moon_rabbit'
  | 'lunar_wisp'
  | 'star_jelly'
  | 'astral_sentinel';

function makeStd(
  color: number,
  opts?: { emissive?: number; emissiveIntensity?: number; metalness?: number; roughness?: number; transparent?: boolean; opacity?: number }
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: opts?.emissive ?? 0x000000,
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
    metalness: opts?.metalness ?? 0.35,
    roughness: opts?.roughness ?? 0.35,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1
  });
}

function makeGlow(color: number, opacity = 1): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide
  });
}

function buildSunGod(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'sun_god';

  const gold = makeStd(0xffb703, { emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.18 });
  const armorRed = makeStd(0x9a1b1b, { emissive: 0x7f1d1d, emissiveIntensity: 0.25, metalness: 0.55, roughness: 0.32 });
  const coreGlow = makeGlow(0xfff5b0);
  const flameGlow = makeGlow(0xff6b00, 0.92);
  const brightFlame = makeGlow(0xffd000, 0.9);

  // Hovering solar body rig
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 2.6;
  root.add(body);

  // Torso (broad regal armored chest)
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 0.9), gold);
  chest.position.y = 0.5;
  chest.castShadow = true;
  body.add(chest);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 0.82), armorRed);
  belt.position.y = -0.35;
  body.add(belt);

  // Lower flame robe tail
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 6), armorRed);
  skirt.rotation.x = Math.PI;
  skirt.position.y = -1.35;
  body.add(skirt);

  // Glowing solar core embedded in chest
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), coreGlow);
  core.name = 'solar_core';
  core.position.set(0, 0.62, 0.48);
  body.add(core);

  // Broad spiked shoulder pauldrons
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.58, 0.92), armorRed);
    pauldron.position.set(side * 1.12, 1.05, 0);
    pauldron.rotation.z = side * -0.25;
    body.add(pauldron);

    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 5), gold);
    spike.position.set(side * 1.32, 1.48, 0);
    spike.rotation.z = side * -0.45;
    body.add(spike);
  }

  // Head & blazing solar crown
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.88, 0.84), gold);
  head.position.set(0, 1.72, 0);
  body.add(head);

  const maskVisor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.08), coreGlow);
  maskVisor.position.set(0, 1.75, 0.42);
  body.add(maskVisor);

  // 7-ray sun crown
  const crown = new THREE.Group();
  crown.position.set(0, 2.22, 0);
  for (let i = -3; i <= 3; i++) {
    const h = 0.72 - Math.abs(i) * 0.1;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.1, h, 4), i % 2 === 0 ? coreGlow : brightFlame);
    ray.position.set(i * 0.18, h * 0.35, 0.22 - Math.abs(i) * 0.05);
    ray.rotation.z = -i * 0.22;
    crown.add(ray);
  }
  body.add(crown);

  // Giant spinning solar halo disk with 12 spikes behind shoulders
  const halo = new THREE.Group();
  halo.name = 'sun_halo';
  halo.position.set(0, 1.45, -0.78);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.14, 8, 32), gold);
  halo.add(ring);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.07, 6, 28), coreGlow);
  halo.add(innerRing);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const flare = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 4), i % 2 === 0 ? flameGlow : brightFlame);
    flare.position.set(Math.cos(a) * 2.28, Math.sin(a) * 2.28, 0);
    flare.rotation.z = a - Math.PI / 2;
    halo.add(flare);
  }
  body.add(halo);

  // Twin sweeping fiery wings
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.name = side < 0 ? 'wing_left' : 'wing_right';
    wing.position.set(side * 0.85, 0.95, -0.45);
    for (let f = 0; f < 5; f++) {
      const len = 2.6 - f * 0.36;
      const feather = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, 0.08), f % 2 === 0 ? flameGlow : brightFlame);
      feather.position.set(side * (len * 0.5 + 0.18), 0.72 - f * 0.42, -f * 0.04);
      feather.rotation.z = side * (0.45 - f * 0.22);
      wing.add(feather);
    }
    body.add(wing);
  }

  // Arms + Solar Halberd Spear
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), gold);
  leftArm.position.set(-1.18, 0.35, 0.15);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.name = 'weapon_arm';
  rightArm.position.set(1.18, 0.85, 0.15);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), gold);
  rArmMesh.position.y = -0.5;
  rightArm.add(rArmMesh);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.4, 8), armorRed);
  shaft.position.set(0.1, -0.2, 0.55);
  shaft.rotation.x = Math.PI * 0.42;
  rightArm.add(shaft);
  const spearHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), coreGlow);
  spearHead.scale.set(0.65, 1.75, 0.35);
  spearHead.position.set(0.1, 0.38, 2.5);
  spearHead.rotation.x = Math.PI * 0.42;
  rightArm.add(spearHead);
  body.add(rightArm);

  // Orbiting twin mini-suns
  const orbitGroup = new THREE.Group();
  orbitGroup.name = 'orbit_group';
  for (let i = 0; i < 2; i++) {
    const miniSun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), i === 0 ? coreGlow : flameGlow);
    const a = i * Math.PI;
    miniSun.position.set(Math.cos(a) * 2.55, 0.4, Math.sin(a) * 2.55);
    orbitGroup.add(miniSun);
  }
  body.add(orbitGroup);

  root.scale.setScalar(1.25);
  return root;
}

function buildMoonGod(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'moon_god';

  const silver = makeStd(0xe2e8f0, { emissive: 0x64748b, emissiveIntensity: 0.3, metalness: 0.85, roughness: 0.16 });
  const indigo = makeStd(0x1e1b4b, { emissive: 0x312e81, emissiveIntensity: 0.32, metalness: 0.25, roughness: 0.55 });
  const cyanGlow = makeGlow(0x7dd3fc);
  const pearlGlow = makeGlow(0xf0f9ff);

  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 2.65;
  root.add(body);

  // Flowing royal lunar robe
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.52, 1.35, 8), indigo);
  chest.position.y = 0.45;
  body.add(chest);

  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.25, 8), indigo);
  robe.position.y = -1.25;
  body.add(robe);

  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.6, 0.12), silver);
  chestTrim.position.set(0, 0.2, 0.56);
  body.add(chestTrim);

  // Glowing lunar core
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), pearlGlow);
  core.name = 'moon_core';
  core.position.set(0, 0.58, 0.58);
  body.add(core);

  // Head & serene crescent mask
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.84, 0.76), silver);
  head.position.set(0, 1.6, 0);
  body.add(head);

  const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.08), cyanGlow);
  eyes.position.set(0, 1.64, 0.39);
  body.add(eyes);

  // Luminous crescent moon crown hovering above head
  const crownCrescent = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.1, 8, 24, Math.PI * 1.35), pearlGlow);
  crownCrescent.position.set(0, 2.48, 0);
  crownCrescent.rotation.z = Math.PI * 0.82;
  body.add(crownCrescent);

  // Dual interlocking orbital silver rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.07, 8, 36), cyanGlow);
  ringA.name = 'moon_ring_a';
  ringA.position.set(0, 1.0, -0.55);
  ringA.rotation.x = 0.35;
  body.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.055, 8, 32), silver);
  ringB.name = 'moon_ring_b';
  ringB.position.set(0, 1.0, -0.55);
  ringB.rotation.y = 0.75;
  body.add(ringB);

  // Ethereal veil wings made of silver shards
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.name = side < 0 ? 'wing_left' : 'wing_right';
    wing.position.set(side * 0.72, 0.85, -0.45);
    for (let f = 0; f < 4; f++) {
      const shard = new THREE.Mesh(new THREE.BoxGeometry(2.1 - f * 0.32, 0.22, 0.06), f % 2 === 0 ? cyanGlow : pearlGlow);
      shard.position.set(side * (0.95 - f * 0.14), 0.65 - f * 0.48, -f * 0.05);
      shard.rotation.z = side * (0.38 - f * 0.24);
      wing.add(shard);
    }
    body.add(wing);
  }

  // Arms + Crescent Starlight Scythe
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 1.3, 8), silver);
  leftArm.position.set(-0.98, 0.35, 0.18);
  body.add(leftArm);

  const weaponArm = new THREE.Group();
  weaponArm.name = 'weapon_arm';
  weaponArm.position.set(0.98, 0.78, 0.18);
  const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 1.3, 8), silver);
  rArm.position.y = -0.45;
  weaponArm.add(rArm);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), silver);
  staff.position.set(0.08, -0.1, 0.52);
  staff.rotation.x = Math.PI * 0.42;
  weaponArm.add(staff);
  const scytheBlade = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.11, 8, 22, Math.PI * 1.15), cyanGlow);
  scytheBlade.position.set(0.08, 0.5, 2.35);
  scytheBlade.rotation.y = Math.PI / 2;
  scytheBlade.rotation.z = -0.5;
  weaponArm.add(scytheBlade);
  body.add(weaponArm);

  // Orbiting frost moon shards
  const orbitGroup = new THREE.Group();
  orbitGroup.name = 'orbit_group';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), i % 2 === 0 ? cyanGlow : pearlGlow);
    shard.position.set(Math.cos(a) * 2.3, 0.3 + (i % 2) * 0.5, Math.sin(a) * 2.3);
    orbitGroup.add(shard);
  }
  body.add(orbitGroup);

  root.scale.setScalar(1.22);
  return root;
}

function buildCosmicGod(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'cosmic_god';

  const voidArmor = makeStd(0x111022, { emissive: 0x3b0764, emissiveIntensity: 0.42, metalness: 0.88, roughness: 0.14 });
  const astralGold = makeStd(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.5, metalness: 0.92, roughness: 0.12 });
  const violetGlow = makeGlow(0xc084fc);
  const cyanGlow = makeGlow(0x38bdf8);
  const sunGoldGlow = makeGlow(0xfde047);
  const whiteCore = makeGlow(0xffffff);

  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 3.6;
  root.add(body);

  // Colossal armored sovereign torso
  const chest = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.0, 1.25), voidArmor);
  chest.position.y = 0.65;
  chest.castShadow = true;
  body.add(chest);

  // Golden cross-frame armor trim
  const trimV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.1, 1.32), astralGold);
  trimV.position.y = 0.65;
  body.add(trimV);
  const trimH = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.28, 1.32), astralGold);
  trimH.position.y = 1.05;
  body.add(trimH);

  // Swirling Black-Hole / Supernova Chest Core
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 14), makeGlow(0x05020d));
  core.position.set(0, 0.72, 0.66);
  body.add(core);
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 8, 28), violetGlow);
  coreRing.name = 'cosmic_core_ring';
  coreRing.position.set(0, 0.72, 0.68);
  body.add(coreRing);

  // Lower astral mantle
  const mantle = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.65, 8), voidArmor);
  mantle.rotation.x = Math.PI;
  mantle.position.y = -1.6;
  body.add(mantle);

  // Massive shoulder plates
  for (const side of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.78, 1.22), voidArmor);
    sh.position.set(side * 1.55, 1.42, 0);
    sh.rotation.z = side * -0.22;
    body.add(sh);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), side < 0 ? cyanGlow : sunGoldGlow);
    orb.position.set(side * 1.75, 2.02, 0);
    body.add(orb);
  }

  // Head & Four-God Supreme Crown (Sun + Moon + Heaven + Void!)
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.12, 1.08), voidArmor);
  head.position.set(0, 2.38, 0);
  body.add(head);

  const eyeBand = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.2, 0.08), whiteCore);
  eyeBand.position.set(0, 2.42, 0.56);
  body.add(eyeBand);

  const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.25, 5), violetGlow);
  crownSpire.position.set(0, 3.45, 0);
  body.add(crownSpire);
  const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 28), astralGold);
  crownHalo.position.set(0, 3.05, 0);
  crownHalo.rotation.x = Math.PI / 2;
  body.add(crownHalo);
  const crownSunHorn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.9, 4), sunGoldGlow);
  crownSunHorn.position.set(0.68, 3.15, 0);
  crownSunHorn.rotation.z = -0.45;
  body.add(crownSunHorn);
  const crownMoonHorn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.9, 4), cyanGlow);
  crownMoonHorn.position.set(-0.68, 3.15, 0);
  crownMoonHorn.rotation.z = 0.45;
  body.add(crownMoonHorn);

  // 6 Prismatic Astral Crystal Wings
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.name = side < 0 ? 'wing_left' : 'wing_right';
    wing.position.set(side * 1.1, 1.2, -0.68);
    const wingColors = [sunGoldGlow, violetGlow, cyanGlow, whiteCore, violetGlow, cyanGlow];
    for (let f = 0; f < 6; f++) {
      const len = 3.8 - f * 0.44;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(len, 0.34, 0.09), wingColors[f]);
      blade.position.set(side * (len * 0.5 + 0.25), 1.35 - f * 0.58, -f * 0.06);
      blade.rotation.z = side * (0.58 - f * 0.22);
      wing.add(blade);
    }
    body.add(wing);
  }

  // 3 Colossal Interlocking Galactic Rings with Orbiting Mini-Planets!
  const galaxy = new THREE.Group();
  galaxy.name = 'galaxy_rings';
  galaxy.position.set(0, 0.85, 0);
  const gRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.09, 8, 48), astralGold);
  gRing1.rotation.x = 1.15;
  galaxy.add(gRing1);
  const gRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.075, 8, 48), cyanGlow);
  gRing2.rotation.y = 0.8;
  gRing2.rotation.x = 0.5;
  galaxy.add(gRing2);
  const gRing3 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.07, 8, 52), violetGlow);
  gRing3.rotation.z = 0.6;
  gRing3.rotation.y = -0.7;
  galaxy.add(gRing3);

  const miniColors = [0xffb703, 0x38bdf8, 0xc084fc, 0xef4444, 0xfef08a, 0x22d3ee];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 2) * 0.1, 10, 8), makeGlow(miniColors[i]));
    p.position.set(Math.cos(a) * 3.85, Math.sin(a * 2) * 0.9, Math.sin(a) * 3.85);
    galaxy.add(p);
  }
  body.add(galaxy);

  // Arms + Omniversal Scepter
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.8, 0.58), voidArmor);
  leftArm.position.set(-1.55, 0.35, 0.2);
  body.add(leftArm);

  const weaponArm = new THREE.Group();
  weaponArm.name = 'weapon_arm';
  weaponArm.position.set(1.55, 1.0, 0.2);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.8, 0.58), voidArmor);
  rArm.position.y = -0.65;
  weaponArm.add(rArm);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.2, 8), astralGold);
  rod.position.set(0.15, 0.1, 0.65);
  rod.rotation.x = Math.PI * 0.4;
  weaponArm.add(rod);
  const universeOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 1), whiteCore);
  universeOrb.position.set(0.15, 0.88, 3.0);
  weaponArm.add(universeOrb);
  const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 6, 20), violetGlow);
  orbRing.position.set(0.15, 0.88, 3.0);
  orbRing.rotation.x = Math.PI / 3;
  weaponArm.add(orbRing);
  body.add(weaponArm);

  root.scale.setScalar(1.48);
  return root;
}

function buildSolarSprite(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'solar_sprite';
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 1.45;
  root.add(body);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), makeGlow(0xfff08a));
  body.add(core);
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 6, 20), makeGlow(0xff6d00));
  r1.name = 'orbit_group';
  body.add(r1);
  return root;
}

function buildPhoenix(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'phoenix';
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 2.0;
  root.add(body);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.95), makeStd(0xdc2626, { emissive: 0xea580c, emissiveIntensity: 0.45 }));
  body.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.38), makeStd(0xf59e0b, { emissive: 0xf97316, emissiveIntensity: 0.5 }));
  head.position.set(0, 0.25, 0.58);
  body.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), makeGlow(0xfef08a));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.22, 0.85);
  body.add(beak);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 1.35), makeGlow(0xff9900));
  tail.position.set(0, -0.1, -1.05);
  tail.rotation.x = -0.2;
  body.add(tail);

  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.name = side < 0 ? 'wing_left' : 'wing_right';
    wing.position.set(side * 0.28, 0.08, 0.05);
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.09, 0.58), makeGlow(side < 0 ? 0xff7b00 : 0xffaa00));
    wMesh.position.set(side * 0.68, 0, 0);
    wing.add(wMesh);
    body.add(wing);
  }
  return root;
}

function buildMoonRabbit(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'moon_rabbit';
  const fur = makeStd(0xf1f5f9, { emissive: 0xbae6fd, emissiveIntensity: 0.24, roughness: 0.7 });
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 0.42;
  root.add(body);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.46, 0.74), fur);
  body.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), fur);
  head.position.set(0, 0.34, 0.35);
  body.add(head);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.1), makeGlow(0xe0f2fe));
    ear.position.set(side * 0.12, 0.72, 0.28);
    body.add(ear);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.04), makeGlow(0x38bdf8));
    eye.position.set(side * 0.1, 0.38, 0.57);
    body.add(eye);
  }
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), makeGlow(0xffffff));
  tail.position.set(0, 0.08, -0.44);
  body.add(tail);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 18), makeGlow(0x7dd3fc));
  halo.name = 'orbit_group';
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.92;
  body.add(halo);
  return root;
}

function buildLunarWisp(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'lunar_wisp';
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 1.5;
  root.add(body);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), makeGlow(0xbae6fd));
  body.add(orb);
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 18, Math.PI * 1.3), makeGlow(0x38bdf8));
  crescent.name = 'orbit_group';
  body.add(crescent);
  return root;
}

function buildStarJelly(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'star_jelly';
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 2.0;
  root.add(body);

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    makeStd(0xa855f7, { emissive: 0x38bdf8, emissiveIntensity: 0.65, transparent: true, opacity: 0.78 })
  );
  body.add(bell);
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), makeGlow(0xf0abfc));
  nucleus.position.y = 0.1;
  body.add(nucleus);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const tentacle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.02, 1.35, 5), makeGlow(i % 2 === 0 ? 0x67e8f9 : 0xe879f9));
    tentacle.name = `tentacle_${i}`;
    tentacle.position.set(Math.cos(a) * 0.42, -0.68, Math.sin(a) * 0.42);
    body.add(tentacle);
  }
  return root;
}

function buildAstralSentinel(): THREE.Group {
  const root = new THREE.Group();
  root.userData.mobKind = 'astral_sentinel';
  const body = new THREE.Group();
  body.name = 'body';
  body.position.y = 1.9;
  root.add(body);

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.95, 0.95),
    makeStd(0x1e1b4b, { emissive: 0x4c1d95, emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.2 })
  );
  body.add(cube);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), makeGlow(0x38bdf8));
  eye.position.set(0, 0, 0.48);
  body.add(eye);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.055, 6, 28), makeGlow(0xfacc15));
  ring.name = 'orbit_group';
  ring.rotation.x = 0.8;
  body.add(ring);
  return root;
}

export function isCelestialMobType(type: MobType): type is CelestialMobType {
  return (
    type === 'sun_god' ||
    type === 'moon_god' ||
    type === 'cosmic_god' ||
    type === 'solar_sprite' ||
    type === 'phoenix' ||
    type === 'moon_rabbit' ||
    type === 'lunar_wisp' ||
    type === 'star_jelly' ||
    type === 'astral_sentinel'
  );
}

export function isBossMobType(type: MobType): boolean {
  return type === 'seraphim' || type === 'sun_god' || type === 'moon_god' || type === 'cosmic_god';
}

export function buildCelestialEntityMesh(type: CelestialMobType): THREE.Group {
  switch (type) {
    case 'sun_god':
      return buildSunGod();
    case 'moon_god':
      return buildMoonGod();
    case 'cosmic_god':
      return buildCosmicGod();
    case 'solar_sprite':
      return buildSolarSprite();
    case 'phoenix':
      return buildPhoenix();
    case 'moon_rabbit':
      return buildMoonRabbit();
    case 'lunar_wisp':
      return buildLunarWisp();
    case 'star_jelly':
      return buildStarJelly();
    case 'astral_sentinel':
      return buildAstralSentinel();
  }
}

export function animateCelestialEntity(mesh: THREE.Group, type: CelestialMobType, time: number, isPhase2 = false): void {
  const body = mesh.getObjectByName('body');
  const speedMult = isPhase2 ? 1.55 : 1.0;

  if (body) {
    if (type === 'cosmic_god') {
      body.position.y = 3.6 + Math.sin(time * 1.4) * 0.35;
    } else if (type === 'sun_god' || type === 'moon_god') {
      body.position.y = 2.6 + Math.sin(time * 1.9 * speedMult) * 0.28;
    } else if (type === 'moon_rabbit') {
      body.position.y = 0.42 + Math.abs(Math.sin(time * 4.2)) * 0.28;
    } else {
      body.position.y = 1.65 + Math.sin(time * 2.4) * 0.25;
    }
  }

  const wingL = mesh.getObjectByName('wing_left');
  const wingR = mesh.getObjectByName('wing_right');
  if (wingL && wingR) {
    const flapSpeed = type === 'phoenix' ? 7.2 : 2.3 * speedMult;
    const flapAmp = type === 'phoenix' ? 0.58 : 0.28;
    const angle = Math.sin(time * flapSpeed) * flapAmp;
    wingL.rotation.y = angle;
    wingR.rotation.y = -angle;
    if (type === 'phoenix') {
      wingL.rotation.z = angle * 0.9;
      wingR.rotation.z = -angle * 0.9;
    }
  }

  const halo = mesh.getObjectByName('sun_halo');
  if (halo) halo.rotation.z = time * 0.9 * speedMult;

  const moonRingA = mesh.getObjectByName('moon_ring_a');
  const moonRingB = mesh.getObjectByName('moon_ring_b');
  if (moonRingA) moonRingA.rotation.z = time * 0.85 * speedMult;
  if (moonRingB) moonRingB.rotation.x = -time * 1.1 * speedMult;

  const galaxy = mesh.getObjectByName('galaxy_rings');
  if (galaxy) {
    galaxy.rotation.y = time * 0.48 * speedMult;
    galaxy.rotation.z = Math.sin(time * 0.35) * 0.14;
  }

  const coreRing = mesh.getObjectByName('cosmic_core_ring');
  if (coreRing) coreRing.rotation.z = -time * 2.6;

  const orbit = mesh.getObjectByName('orbit_group');
  if (orbit) {
    orbit.rotation.y = time * 1.8 * speedMult;
    if (type === 'solar_sprite' || type === 'lunar_wisp' || type === 'astral_sentinel') {
      orbit.rotation.x = time * 1.2;
    }
  }

  const weaponArm = mesh.getObjectByName('weapon_arm');
  if (weaponArm) {
    weaponArm.rotation.x = Math.sin(time * 1.8 * speedMult) * 0.18;
  }

  if (type === 'star_jelly') {
    for (let i = 0; i < 6; i++) {
      const t = mesh.getObjectByName(`tentacle_${i}`);
      if (t) {
        t.rotation.x = Math.sin(time * 2.8 + i * 0.9) * 0.28;
        t.rotation.z = Math.cos(time * 2.4 + i * 1.1) * 0.22;
      }
    }
  }
}
