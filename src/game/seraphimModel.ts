import * as THREE from 'three';

export interface SeraphimMaterialSet {
  robeMat: THREE.MeshStandardMaterial;
  crimsonMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  wingMat: THREE.MeshStandardMaterial;
  fieryWingMat: THREE.MeshStandardMaterial;
  fireMat: THREE.MeshBasicMaterial;
  solarHeartMat: THREE.MeshBasicMaterial;
  eyeMat: THREE.MeshBasicMaterial;
  eyeWhiteMat: THREE.MeshBasicMaterial;
  wheelMat: THREE.MeshStandardMaterial;
  haloMat: THREE.MeshBasicMaterial;
  bladeMat: THREE.MeshStandardMaterial;
  bladeCoreMat: THREE.MeshBasicMaterial;
  eyeFrameGeom: THREE.BoxGeometry;
  eyeScleraGeom: THREE.BoxGeometry;
  eyePupilGeom: THREE.OctahedronGeometry;
}

/**
 * Pure 3D procedural PBR/emissive materials matching the in-game Seraphim Boss (zero pasted images).
 */
export function createSeraphimAssets(): SeraphimMaterialSet {
  return {
    robeMat: new THREE.MeshStandardMaterial({
      color: 0xfbf7ea,
      roughness: 0.28,
      metalness: 0.22,
      emissive: 0xffe4a0,
      emissiveIntensity: 0.18
    }),
    crimsonMat: new THREE.MeshStandardMaterial({
      color: 0xb71c1c,
      roughness: 0.42,
      metalness: 0.18,
      emissive: 0x7f0000,
      emissiveIntensity: 0.28
    }),
    goldMat: new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      roughness: 0.18,
      metalness: 0.88,
      emissive: 0xff9800,
      emissiveIntensity: 0.32
    }),
    wingMat: new THREE.MeshStandardMaterial({
      color: 0xfff8e1,
      roughness: 0.3,
      metalness: 0.18,
      emissive: 0xffecb3,
      emissiveIntensity: 0.26,
      side: THREE.DoubleSide
    }),
    fieryWingMat: new THREE.MeshStandardMaterial({
      color: 0xff6d00,
      roughness: 0.26,
      metalness: 0.24,
      emissive: 0xff3d00,
      emissiveIntensity: 0.56,
      side: THREE.DoubleSide
    }),
    fireMat: new THREE.MeshBasicMaterial({ color: 0xff5722 }),
    solarHeartMat: new THREE.MeshBasicMaterial({ color: 0xfff176 }),
    eyeMat: new THREE.MeshBasicMaterial({ color: 0xff1744 }),
    eyeWhiteMat: new THREE.MeshBasicMaterial({ color: 0xfff9c4 }),
    wheelMat: new THREE.MeshStandardMaterial({
      color: 0xffb300,
      metalness: 0.9,
      roughness: 0.18,
      emissive: 0xff6f00,
      emissiveIntensity: 0.45
    }),
    haloMat: new THREE.MeshBasicMaterial({ color: 0xffe066 }),
    bladeMat: new THREE.MeshStandardMaterial({
      color: 0x40f8ff,
      roughness: 0.12,
      metalness: 0.72,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.85
    }),
    bladeCoreMat: new THREE.MeshBasicMaterial({ color: 0xe0ffff }),
    eyeFrameGeom: new THREE.BoxGeometry(0.22, 0.13, 0.05),
    eyeScleraGeom: new THREE.BoxGeometry(0.16, 0.09, 0.06),
    eyePupilGeom: new THREE.OctahedronGeometry(0.05, 0)
  };
}

function createBiblicalEye(assets: SeraphimMaterialSet, scale: number = 1.0): THREE.Group {
  const eyeGroup = new THREE.Group();

  const frame = new THREE.Mesh(assets.eyeFrameGeom, assets.goldMat);
  eyeGroup.add(frame);

  const sclera = new THREE.Mesh(assets.eyeScleraGeom, assets.eyeWhiteMat);
  sclera.position.z = 0.01;
  eyeGroup.add(sclera);

  const pupil = new THREE.Mesh(assets.eyePupilGeom, assets.eyeMat);
  pupil.position.z = 0.032;
  eyeGroup.add(pupil);

  if (scale !== 1.0) {
    eyeGroup.scale.setScalar(scale);
  }
  return eyeGroup;
}

/**
 * Builds the exact iconic pure-3D Seraphim Boss model shared by both the Heaven Boss entity
 * and the playable Seraphim character appearance.
 */
export function buildSeraphimBossModel(sharedAssets?: SeraphimMaterialSet): THREE.Group {
  const assets = sharedAssets || createSeraphimAssets();
  const group = new THREE.Group();
  group.name = 'seraphim_root';

  // =========================================================
  // 1. ARCHANGEL ARMORED TORSO & INCANDESCENT SOLAR HEART
  // =========================================================
  const coreGroup = new THREE.Group();
  coreGroup.name = 'fire_core';
  coreGroup.position.set(0, 2.05, 0);

  // Blazing Faceted Solar Heart Crystal inside open chest reliquary
  const solarHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), assets.solarHeartMat);
  solarHeart.position.set(0, 0.06, 0.08);
  coreGroup.add(solarHeart);

  const fireShell = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), assets.fireMat);
  fireShell.scale.set(0.95, 1.25, 0.72);
  coreGroup.add(fireShell);

  // Sculpted Ivory & Gold Cuirass Breastplate (left/right angled plates + central sternum crest)
  const breastplateGeom = new THREE.BoxGeometry(0.52, 0.92, 0.52);
  const breastL = new THREE.Mesh(breastplateGeom, assets.robeMat);
  breastL.position.set(-0.28, 0.06, 0.06);
  breastL.rotation.z = 0.1;
  breastL.rotation.y = 0.16;
  coreGroup.add(breastL);

  const breastR = new THREE.Mesh(breastplateGeom, assets.robeMat);
  breastR.position.set(0.28, 0.06, 0.06);
  breastR.rotation.z = -0.1;
  breastR.rotation.y = -0.16;
  coreGroup.add(breastR);

  // Golden Sternum Crest & Collar Gorget
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.98, 0.6), assets.goldMat);
  sternum.position.set(0, 0.04, 0.04);
  coreGroup.add(sternum);

  const gorget = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.24, 8), assets.goldMat);
  gorget.position.set(0, 0.56, 0);
  coreGroup.add(gorget);

  // Crimson Imperial Waist Belt & Gold Buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 0.64), assets.crimsonMat);
  belt.position.set(0, -0.44, 0);
  coreGroup.add(belt);

  const beltBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), assets.goldMat);
  beltBuckle.position.set(0, -0.44, 0.34);
  coreGroup.add(beltBuckle);

  // Armored Crimson-Trimmed Waist Tassets (front & side plates)
  const tassetGeom = new THREE.BoxGeometry(0.32, 0.68, 0.1);
  const tassetTrimGeom = new THREE.BoxGeometry(0.36, 0.1, 0.12);
  [-0.36, 0.36].forEach((tx) => {
    const tasset = new THREE.Mesh(tassetGeom, assets.crimsonMat);
    tasset.position.set(tx, -0.82, 0.28);
    tasset.rotation.z = tx < 0 ? 0.14 : -0.14;
    tasset.rotation.x = -0.12;
    const trim = new THREE.Mesh(tassetTrimGeom, assets.goldMat);
    trim.position.set(0, -0.3, 0);
    tasset.add(trim);
    coreGroup.add(tasset);
  });

  // Broad Winged Shoulder Pauldrons
  const pauldronMainGeom = new THREE.BoxGeometry(0.56, 0.38, 0.66);
  const pauldronCrestGeom = new THREE.ConeGeometry(0.14, 0.58, 4);
  [-1, 1].forEach((side) => {
    const pauldron = new THREE.Group();
    pauldron.position.set(side * 0.74, 0.44, 0);
    pauldron.rotation.z = side * -0.22;

    const plate = new THREE.Mesh(pauldronMainGeom, assets.goldMat);
    pauldron.add(plate);

    const innerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.54), assets.crimsonMat);
    innerPlate.position.set(side * 0.04, -0.1, 0);
    pauldron.add(innerPlate);

    const spike1 = new THREE.Mesh(pauldronCrestGeom, assets.goldMat);
    spike1.position.set(side * 0.16, 0.38, 0);
    spike1.rotation.z = side * -0.35;
    pauldron.add(spike1);

    const spike2 = new THREE.Mesh(pauldronCrestGeom, assets.solarHeartMat);
    spike2.scale.set(0.7, 0.72, 0.7);
    spike2.position.set(side * 0.32, 0.22, -0.08);
    spike2.rotation.z = side * -0.68;
    pauldron.add(spike2);

    coreGroup.add(pauldron);
  });

  // =========================================================
  // 2. SCULPTED ARCHANGEL HELM, SPIKED SUN CROWN & DUAL HALOS
  // =========================================================
  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 1.0, 0.04);

  // Armored Helm Cranium & Cheek Guards
  const helmCore = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.58), assets.robeMat);
  head.add(helmCore);

  const visorMask = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.12), assets.goldMat);
  visorMask.position.set(0, -0.06, 0.28);
  head.add(visorMask);

  const helmCrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.68), assets.goldMat);
  helmCrest.position.set(0, 0.08, -0.02);
  head.add(helmCrest);

  // Swept Temple Wing-Fins on Helm Sides
  const templeFinGeom = new THREE.BoxGeometry(0.08, 0.42, 0.36);
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(templeFinGeom, assets.goldMat);
    fin.position.set(side * 0.34, 0.14, -0.08);
    fin.rotation.x = 0.45;
    fin.rotation.y = side * -0.25;
    head.add(fin);
  });

  // Blazing Twin Seraph Eyes & All-Seeing Forehead Eye
  const eyeFaceL = createBiblicalEye(assets, 0.95);
  eyeFaceL.position.set(-0.14, 0.03, 0.34);
  head.add(eyeFaceL);

  const eyeFaceR = createBiblicalEye(assets, 0.95);
  eyeFaceR.position.set(0.14, 0.03, 0.34);
  head.add(eyeFaceR);

  const eyeThird = createBiblicalEye(assets, 1.1);
  eyeThird.position.set(0, 0.22, 0.33);
  head.add(eyeThird);

  // 8-Ray Spiked Celestial Sun Crown
  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.35, 0.14, 8), assets.goldMat);
  crownBand.position.set(0, 0.34, 0);
  head.add(crownBand);

  const crownSpikeGeom = new THREE.ConeGeometry(0.07, 0.42, 4);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const spike = new THREE.Mesh(crownSpikeGeom, i % 2 === 0 ? assets.goldMat : assets.solarHeartMat);
    spike.position.set(Math.cos(ang) * 0.34, 0.56, Math.sin(ang) * 0.34);
    spike.rotation.z = -Math.cos(ang) * 0.28;
    spike.rotation.x = Math.sin(ang) * 0.28;
    head.add(spike);
  }

  // Majestic Dual Concentric Sacred Halo behind Head
  const halo = new THREE.Group();
  halo.name = 'halo';
  halo.position.set(0, 0.22, -0.45);

  const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.055, 8, 28), assets.haloMat);
  halo.add(haloInner);

  const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.04, 8, 32), assets.goldMat);
  halo.add(haloOuter);

  const haloRayGeom = new THREE.ConeGeometry(0.055, 0.36, 4);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const ray = new THREE.Mesh(haloRayGeom, i % 2 === 0 ? assets.haloMat : assets.goldMat);
    ray.position.set(Math.cos(ang) * 1.18, Math.sin(ang) * 1.18, 0);
    ray.rotation.z = ang - Math.PI / 2;
    halo.add(ray);
  }
  head.add(halo);

  coreGroup.add(head);
  group.add(coreGroup);

  // =========================================================
  // 2B. FLOWING CRIMSON-GOLD ROBE TAIL DRAPES
  // =========================================================
  const robeTailGroup = new THREE.Group();
  robeTailGroup.name = 'robe_tail';
  robeTailGroup.position.set(0, 1.52, -0.24);
  const tailSpecs = [
    { name: 'robe_tail_c', x: 0, w: 0.52, h: 1.35, zOff: -0.05, rz: 0 },
    { name: 'robe_tail_l', x: -0.42, w: 0.36, h: 1.18, zOff: 0, rz: 0.14 },
    { name: 'robe_tail_r', x: 0.42, w: 0.36, h: 1.18, zOff: 0, rz: -0.14 }
  ];
  tailSpecs.forEach((spec) => {
    const ribbonPivot = new THREE.Group();
    ribbonPivot.name = spec.name;
    ribbonPivot.position.set(spec.x, 0, spec.zOff);
    ribbonPivot.rotation.z = spec.rz;

    const cloth = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, 0.06), assets.crimsonMat);
    cloth.position.set(0, -spec.h * 0.5, 0);
    ribbonPivot.add(cloth);

    const goldTip = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 0.05, 0.16, 0.07),
      assets.goldMat
    );
    goldTip.position.set(0, -spec.h + 0.08, 0);
    ribbonPivot.add(goldTip);

    robeTailGroup.add(ribbonPivot);
  });
  group.add(robeTailGroup);

  // =========================================================
  // 3. TRIPLE OPHANIM GYROSCOPIC WAR-WHEELS
  // =========================================================
  const ophanimGroup = new THREE.Group();
  ophanimGroup.position.set(0, 2.1, -0.2);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.085, 8, 36), assets.wheelMat);
  ringOuter.name = 'ophanim_ring_outer';
  const runeToothGeom = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const eye = createBiblicalEye(assets, 0.92);
    eye.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 2.05, 0);
    eye.rotation.z = angle;
    ringOuter.add(eye);

    const tooth = new THREE.Mesh(runeToothGeom, assets.solarHeartMat);
    tooth.position.set(
      Math.cos(angle + Math.PI / 8) * 2.2,
      Math.sin(angle + Math.PI / 8) * 2.2,
      0
    );
    ringOuter.add(tooth);
  }
  ophanimGroup.add(ringOuter);

  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.07, 8, 32), assets.goldMat);
  ringMid.name = 'ophanim_ring_mid';
  ringMid.rotation.set(0.65, 0.45, 0);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const eye = createBiblicalEye(assets, 0.82);
    eye.position.set(Math.cos(angle) * 1.68, Math.sin(angle) * 1.68, 0);
    eye.rotation.z = angle;
    ringMid.add(eye);
  }
  ophanimGroup.add(ringMid);

  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.06, 8, 28), assets.wheelMat);
  ringInner.rotation.x = Math.PI / 2;
  ringInner.name = 'ophanim_ring_inner';
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const gem = new THREE.Mesh(runeToothGeom, i % 2 === 0 ? assets.bladeMat : assets.eyeMat);
    gem.position.set(Math.cos(angle) * 1.34, Math.sin(angle) * 1.34, 0);
    ringInner.add(gem);
  }
  ophanimGroup.add(ringInner);

  group.add(ophanimGroup);

  // =========================================================
  // 4. SIX TRUE 3D MULTI-FEATHER BIBLICAL WINGS
  // =========================================================
  const buildFeatherFan = (
    side: -1 | 1,
    bladeCount: number,
    baseLen: number,
    lenStep: number,
    bladeW: number,
    spreadArc: number,
    startAngle: number,
    primaryMat: THREE.Material,
    secondaryMat: THREE.Material,
    eyeCount: number
  ): THREE.Group => {
    const wing = new THREE.Group();

    const sparLen = bladeW * bladeCount * 0.65 + 0.65;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(sparLen, 0.12, 0.12), assets.goldMat);
    spar.position.set(side * (sparLen * 0.44), 0.18, 0);
    spar.rotation.z = side * 0.24;
    wing.add(spar);

    const featherGeom = new THREE.BoxGeometry(bladeW, 1.0, 0.06);
    const quillGeom = new THREE.BoxGeometry(bladeW * 0.22, 0.94, 0.08);
    const emberFeatherGeom = new THREE.BoxGeometry(bladeW * 0.78, 0.66, 0.05);

    for (let i = 0; i < bladeCount; i++) {
      const t = bladeCount > 1 ? i / (bladeCount - 1) : 0.5;
      const len = baseLen + (1 - Math.abs(t - 0.35)) * lenStep;
      const ang = startAngle + side * t * spreadArc;
      const pivotX = side * (0.28 + i * bladeW * 0.46);
      const pivotY = 0.18 - i * 0.06;

      const featherPivot = new THREE.Group();
      featherPivot.position.set(pivotX, pivotY, i % 2 === 0 ? 0.02 : -0.02);
      featherPivot.rotation.z = ang;

      const vane = new THREE.Mesh(featherGeom, primaryMat);
      vane.scale.set(1, len, 1);
      vane.position.y = len * 0.5;
      featherPivot.add(vane);

      const quill = new THREE.Mesh(quillGeom, assets.goldMat);
      quill.scale.set(1, len, 1);
      quill.position.set(0, len * 0.48, 0.01);
      featherPivot.add(quill);

      const emberPlume = new THREE.Mesh(emberFeatherGeom, secondaryMat);
      emberPlume.scale.set(1, len, 1);
      emberPlume.position.set(0, len * 0.32, 0.045);
      featherPivot.add(emberPlume);

      wing.add(featherPivot);
    }

    for (let e = 0; e < eyeCount; e++) {
      const eye = createBiblicalEye(assets, 0.78);
      eye.position.set(side * (0.45 + e * 0.52), 0.25 - e * 0.04, 0.12);
      wing.add(eye);
    }

    return wing;
  };

  // PAIR 1: UPPER FACE-FRAME WINGS
  const wingFaceL = buildFeatherFan(-1, 5, 1.35, 0.55, 0.24, 0.72, -0.25, assets.wingMat, assets.fieryWingMat, 3);
  wingFaceL.name = 'wing_face_l';
  wingFaceL.position.set(-0.48, 2.55, 0.18);
  wingFaceL.rotation.y = -0.55;
  wingFaceL.rotation.x = 0.15;
  group.add(wingFaceL);

  const wingFaceR = buildFeatherFan(1, 5, 1.35, 0.55, 0.24, 0.72, 0.25, assets.wingMat, assets.fieryWingMat, 3);
  wingFaceR.name = 'wing_face_r';
  wingFaceR.position.set(0.48, 2.55, 0.18);
  wingFaceR.rotation.y = 0.55;
  wingFaceR.rotation.x = 0.15;
  group.add(wingFaceR);

  // PAIR 2: LOWER FEET-DRAPING WINGS
  const wingFeetL = buildFeatherFan(-1, 5, 1.25, 0.5, 0.22, 0.65, Math.PI - 0.18, assets.fieryWingMat, assets.crimsonMat, 3);
  wingFeetL.name = 'wing_feet_l';
  wingFeetL.position.set(-0.42, 1.55, 0.15);
  wingFeetL.rotation.y = -0.45;
  group.add(wingFeetL);

  const wingFeetR = buildFeatherFan(1, 5, 1.25, 0.5, 0.22, 0.65, -(Math.PI - 0.18), assets.fieryWingMat, assets.crimsonMat, 3);
  wingFeetR.name = 'wing_feet_r';
  wingFeetR.position.set(0.42, 1.55, 0.15);
  wingFeetR.rotation.y = 0.45;
  group.add(wingFeetR);

  // PAIR 3: COLOSSAL FLIGHT WINGS
  const wingFlyL = buildFeatherFan(-1, 7, 2.15, 1.05, 0.32, 1.05, 0.88, assets.wingMat, assets.fieryWingMat, 4);
  wingFlyL.name = 'wing_fly_l';
  wingFlyL.position.set(-0.62, 2.25, -0.35);
  group.add(wingFlyL);

  const wingFlyR = buildFeatherFan(1, 7, 2.15, 1.05, 0.32, 1.05, -0.88, assets.wingMat, assets.fieryWingMat, 4);
  wingFlyR.name = 'wing_fly_r';
  wingFlyR.position.set(0.62, 2.25, -0.35);
  group.add(wingFlyR);

  // =========================================================
  // 5. JUDGMENT GREATSWORD & ORBITAL DIVINE SPEAR ARRAY
  // =========================================================
  const bladeArm = new THREE.Group();
  bladeArm.name = 'blade_arm';
  bladeArm.position.set(1.08, 2.35, 0.25);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.46, 6), assets.crimsonMat);
  grip.position.set(0, 0.05, 0.32);
  grip.rotation.x = 0.48;
  bladeArm.add(grip);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), assets.eyeMat);
  pommel.position.set(0, 0.3, 0.2);
  bladeArm.add(pommel);

  const crossguard = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.14, 0.18), assets.goldMat);
  crossguard.position.set(0, -0.15, 0.42);
  crossguard.rotation.x = 0.48;
  const swordEye = createBiblicalEye(assets, 0.75);
  swordEye.position.set(0, 0, 0.11);
  crossguard.add(swordEye);
  bladeArm.add(crossguard);

  [-1, 1].forEach((side) => {
    const guardWing = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 4), assets.goldMat);
    guardWing.position.set(side * 0.44, -0.02, 0);
    guardWing.rotation.z = side * -0.65;
    crossguard.add(guardWing);
  });

  const bladeBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.15, 0.34), assets.bladeMat);
  bladeBody.position.set(0, -1.25, 0.96);
  bladeBody.rotation.x = 0.48;
  bladeArm.add(bladeBody);

  const bladeFuller = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.85, 0.12), assets.bladeCoreMat);
  bladeFuller.position.set(0, 0.05, 0);
  bladeBody.add(bladeFuller);

  const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 4), assets.bladeCoreMat);
  bladeTip.position.set(0, -1.28, 0);
  bladeTip.rotation.x = Math.PI;
  bladeTip.rotation.y = Math.PI / 4;
  bladeBody.add(bladeTip);

  group.add(bladeArm);

  const spearsGroup = new THREE.Group();
  spearsGroup.name = 'orbital_spears';
  spearsGroup.position.set(0, 2.35, -0.55);
  const spearShaftGeom = new THREE.CylinderGeometry(0.032, 0.032, 1.35, 6);
  const spearHeadGeom = new THREE.ConeGeometry(0.11, 0.42, 4);
  for (let i = 0; i < 4; i++) {
    const ang = -Math.PI * 0.36 + (i / 3) * (Math.PI * 0.72);
    const spear = new THREE.Group();
    spear.position.set(Math.sin(ang) * 1.95, Math.cos(ang) * 0.85 + 0.35, 0);
    spear.rotation.z = -ang * 0.55;

    const shaft = new THREE.Mesh(spearShaftGeom, assets.goldMat);
    spear.add(shaft);

    const headTip = new THREE.Mesh(spearHeadGeom, assets.bladeMat);
    headTip.position.y = 0.84;
    spear.add(headTip);

    const tailGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), assets.solarHeartMat);
    tailGem.position.y = -0.72;
    spear.add(tailGem);

    spearsGroup.add(spear);
  }
  group.add(spearsGroup);

  const sparksGroup = new THREE.Group();
  sparksGroup.name = 'holy_sparks';
  const sparkGeom = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < 10; i++) {
    const spark = new THREE.Mesh(sparkGeom, i % 2 === 0 ? assets.haloMat : assets.fireMat);
    const angle = (i / 10) * Math.PI * 2;
    spark.position.set(
      Math.cos(angle) * 2.3,
      Math.sin(angle * 2) * 0.65 + 2.05,
      Math.sin(angle) * 2.3
    );
    sparksGroup.add(spark);
  }
  group.add(sparksGroup);

  return group;
}

/**
 * Deterministic real-time animation matching the in-game Seraphim Boss (for playable skin & preview).
 */
export function animateSeraphimBossModel(
  root: THREE.Object3D,
  time: number,
  isPhase2: boolean = false
) {
  const flyFreq = isPhase2 ? 6.8 : 4.2;
  const flapAngle = Math.sin(time * flyFreq) * (isPhase2 ? 0.48 : 0.32);

  const wingFlyL = root.getObjectByName('wing_fly_l');
  const wingFlyR = root.getObjectByName('wing_fly_r');
  if (wingFlyL && wingFlyR) {
    wingFlyL.rotation.y = flapAngle - 0.15;
    wingFlyL.rotation.z = 0.16 + Math.cos(time * flyFreq) * 0.14;
    wingFlyR.rotation.y = -flapAngle + 0.15;
    wingFlyR.rotation.z = -0.16 - Math.cos(time * flyFreq) * 0.14;
  }

  const wingFaceL = root.getObjectByName('wing_face_l');
  const wingFaceR = root.getObjectByName('wing_face_r');
  if (wingFaceL && wingFaceR) {
    const breath = Math.sin(time * (isPhase2 ? 4.0 : 2.2)) * 0.1;
    const flare = isPhase2 ? 0.28 : 0.0;
    wingFaceL.rotation.y = -0.52 - flare + breath;
    wingFaceL.rotation.z = -0.1 + breath * 0.4;
    wingFaceR.rotation.y = 0.52 + flare - breath;
    wingFaceR.rotation.z = 0.1 - breath * 0.4;
  }

  const wingFeetL = root.getObjectByName('wing_feet_l');
  const wingFeetR = root.getObjectByName('wing_feet_r');
  if (wingFeetL && wingFeetR) {
    const feetBreath = Math.cos(time * 2.1) * 0.08;
    wingFeetL.rotation.y = -0.42 + feetBreath;
    wingFeetL.rotation.x = -feetBreath * 0.5;
    wingFeetR.rotation.y = 0.42 - feetBreath;
    wingFeetR.rotation.x = -feetBreath * 0.5;
  }

  const ringOuter = root.getObjectByName('ophanim_ring_outer');
  const ringMid = root.getObjectByName('ophanim_ring_mid');
  const ringInner = root.getObjectByName('ophanim_ring_inner');
  const spinSpeed = isPhase2 ? 2.8 : 1.3;
  if (ringOuter) {
    ringOuter.rotation.x = time * spinSpeed * 1.1;
    ringOuter.rotation.z = time * spinSpeed * 0.85;
  }
  if (ringMid) {
    ringMid.rotation.y = 0.45 + time * spinSpeed * 1.6;
    ringMid.rotation.z = -time * spinSpeed * 0.7;
    ringMid.rotation.x = 0.65;
  }
  if (ringInner) {
    ringInner.rotation.y = -time * spinSpeed * 2.1;
    ringInner.rotation.x = Math.PI / 2 - time * spinSpeed * 1.1;
  }

  const bladeArm = root.getObjectByName('blade_arm');
  if (bladeArm) {
    const cleave = isPhase2
      ? Math.sin(time * 4.2) * 0.42 - 0.35
      : Math.sin(time * 1.8) * 0.16 - 0.1;
    bladeArm.rotation.x = cleave;
    bladeArm.rotation.z = Math.cos(time * (isPhase2 ? 3.4 : 1.5)) * 0.14 - 0.12;
  }

  const robeC = root.getObjectByName('robe_tail_c');
  const robeL = root.getObjectByName('robe_tail_l');
  const robeR = root.getObjectByName('robe_tail_r');
  const wave = Math.sin(time * (isPhase2 ? 5.2 : 2.8)) * 0.16;
  if (robeC) robeC.rotation.x = 0.22 + wave;
  if (robeL) robeL.rotation.x = 0.26 - wave * 0.8;
  if (robeR) robeR.rotation.x = 0.26 + wave * 0.8;

  const spears = root.getObjectByName('orbital_spears');
  if (spears) {
    spears.position.y = 2.35 + Math.sin(time * 2.4) * 0.14;
    spears.rotation.z = Math.sin(time * (isPhase2 ? 2.8 : 1.1)) * 0.18;
  }

  const core = root.getObjectByName('fire_core');
  if (core) {
    const pulse = 1.0 + Math.sin(time * (isPhase2 ? 7.5 : 4.0)) * (isPhase2 ? 0.08 : 0.04);
    core.scale.set(pulse, pulse, pulse);
  }

  const halo = root.getObjectByName('halo');
  if (halo) {
    halo.rotation.z = time * (isPhase2 ? 2.8 : 1.2);
  }

  const sparks = root.getObjectByName('holy_sparks');
  if (sparks) {
    sparks.rotation.y = time * (isPhase2 ? 2.4 : 1.1);
  }
}
