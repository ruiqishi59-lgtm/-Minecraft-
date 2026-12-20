import * as THREE from 'three';

interface OrbitalMote {
  mesh: THREE.Mesh;
  angleOffset: number;
  radius: number;
  speed: number;
  heightPhase: number;
}

export class CelestialReturnPortalFX {
  public readonly group: THREE.Group;

  private readonly lockedGroup: THREE.Group;
  private readonly unlockedGroup: THREE.Group;
  private readonly cornerObelisks: THREE.Group[] = [];

  private lockedRing: THREE.Mesh;
  private lockedCore: THREE.Mesh;
  private outerAstrolabe: THREE.Group;
  private innerAstrolabe: THREE.Group;
  private vortexLayerA: THREE.Group;
  private vortexLayerB: THREE.Group;
  private vortexCoreDisc: THREE.Mesh;
  private beaconRipples: THREE.Mesh[] = [];
  private motes: OrbitalMote[] = [];
  private unlockWaveRing: THREE.Mesh;

  private readonly goldMat: THREE.MeshStandardMaterial;
  private readonly ivoryMat: THREE.MeshStandardMaterial;
  private readonly cornerCrystalMat: THREE.MeshBasicMaterial;
  private readonly sealMat: THREE.MeshBasicMaterial;
  private readonly sealAuraMat: THREE.MeshBasicMaterial;
  private readonly portalFieldMat: THREE.MeshBasicMaterial;
  private readonly portalRayMat: THREE.MeshBasicMaterial;
  private readonly portalCoreMat: THREE.MeshBasicMaterial;
  private readonly beaconInnerMat: THREE.MeshBasicMaterial;
  private readonly beaconOuterMat: THREE.MeshBasicMaterial;
  private readonly unlockWaveMat: THREE.MeshBasicMaterial;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private isLocked = true;
  private unlockBurstTimer = 0;

  constructor(private readonly scene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = 'celestial_return_portal_fx';
    this.group.visible = false;

    this.goldMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        roughness: 0.2,
        metalness: 0.85,
        emissive: 0xff9800,
        emissiveIntensity: 0.34
      })
    );
    this.ivoryMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfefae8,
        roughness: 0.28,
        metalness: 0.15,
        emissive: 0xffe8a3,
        emissiveIntensity: 0.16
      })
    );
    this.cornerCrystalMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xff3d57 }));
    this.sealMat = this.trackMat(new THREE.MeshBasicMaterial({ color: 0xff2e4c }));
    this.sealAuraMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xff1744,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.portalFieldMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x00d8ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.portalRayMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xa5f8ff,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.portalCoreMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf8feff,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.beaconInnerMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xbef8ff,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.beaconOuterMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffd54f,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.unlockWaveMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfff176,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );

    // =====================================================
    // 1. ARCHITECTURAL CELESTIAL ARCH TRIM & CORNER OBELISKS
    // =====================================================
    const trimGroup = new THREE.Group();

    const innerTrimColGeom = this.trackGeom(new THREE.BoxGeometry(0.14, 4.9, 0.22));
    [-1.44, 1.44].forEach((xPos) => {
      const col = new THREE.Mesh(innerTrimColGeom, this.goldMat);
      col.position.set(xPos, 2.45, 0);
      trimGroup.add(col);
    });

    const archHeader = new THREE.Mesh(
      this.trackGeom(new THREE.BoxGeometry(3.1, 0.18, 0.28)),
      this.goldMat
    );
    archHeader.position.set(0, 4.95, 0);
    trimGroup.add(archHeader);

    // Winged Arch Keystone Crest
    const keystoneGroup = new THREE.Group();
    keystoneGroup.position.set(0, 5.15, 0);
    const keystoneCore = new THREE.Mesh(
      this.trackGeom(new THREE.OctahedronGeometry(0.32, 0)),
      this.cornerCrystalMat
    );
    keystoneGroup.add(keystoneCore);
    const crestWingGeom = this.trackGeom(new THREE.BoxGeometry(1.15, 0.18, 0.12));
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(crestWingGeom, this.goldMat);
      wing.position.set(side * 0.72, 0.08, 0);
      wing.rotation.z = side * 0.22;
      keystoneGroup.add(wing);
    });
    trimGroup.add(keystoneGroup);

    // Threshold Octagonal Sanctuary Rune Ring on the Floor
    const floorRingOuter = new THREE.Mesh(
      this.trackGeom(new THREE.RingGeometry(1.12, 1.38, 8)),
      this.goldMat
    );
    floorRingOuter.rotation.x = -Math.PI / 2;
    floorRingOuter.position.y = 0.03;
    trimGroup.add(floorRingOuter);

    const floorRingInner = new THREE.Mesh(
      this.trackGeom(new THREE.RingGeometry(0.65, 0.88, 8)),
      this.cornerCrystalMat
    );
    floorRingInner.rotation.x = -Math.PI / 2;
    floorRingInner.position.y = 0.035;
    trimGroup.add(floorRingInner);

    // 4 Floating Corner Rune Obelisks flanking the Sanctuary Dais
    const obeliskBodyGeom = this.trackGeom(new THREE.CylinderGeometry(0.14, 0.2, 0.85, 4));
    const obeliskCapGeom = this.trackGeom(new THREE.ConeGeometry(0.18, 0.38, 4));
    const obeliskRingGeom = this.trackGeom(new THREE.TorusGeometry(0.32, 0.03, 6, 16));
    const cornerPositions: [number, number][] = [
      [-2.35, -1.65],
      [2.35, -1.65],
      [-2.35, 1.65],
      [2.35, 1.65]
    ];
    cornerPositions.forEach(([ox, oz]) => {
      const obelisk = new THREE.Group();
      obelisk.position.set(ox, 1.55, oz);

      const body = new THREE.Mesh(obeliskBodyGeom, this.ivoryMat);
      obelisk.add(body);

      const tip = new THREE.Mesh(obeliskCapGeom, this.cornerCrystalMat);
      tip.position.y = 0.62;
      obelisk.add(tip);

      const baseTip = new THREE.Mesh(obeliskCapGeom, this.goldMat);
      baseTip.position.y = -0.6;
      baseTip.rotation.x = Math.PI;
      obelisk.add(baseTip);

      const collarRing = new THREE.Mesh(obeliskRingGeom, this.goldMat);
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = 0.1;
      obelisk.add(collarRing);

      trimGroup.add(obelisk);
      this.cornerObelisks.push(obelisk);
    });

    this.group.add(trimGroup);

    // =====================================================
    // 2. LOCKED SEAL BARRIER (Before Seraphim Defeated)
    // =====================================================
    this.lockedGroup = new THREE.Group();
    this.lockedGroup.position.set(0, 2.45, 0);

    const sealField = new THREE.Mesh(
      this.trackGeom(new THREE.PlaneGeometry(2.75, 4.75)),
      this.sealAuraMat
    );
    this.lockedGroup.add(sealField);

    const sealBarGeom = this.trackGeom(new THREE.BoxGeometry(0.11, 5.2, 0.11));
    [-0.56, 0.56].forEach((rz) => {
      const bar = new THREE.Mesh(sealBarGeom, this.goldMat);
      bar.rotation.z = rz;
      this.lockedGroup.add(bar);
    });

    this.lockedRing = new THREE.Mesh(
      this.trackGeom(new THREE.TorusGeometry(1.18, 0.06, 8, 28)),
      this.sealMat
    );
    this.lockedGroup.add(this.lockedRing);

    this.lockedCore = new THREE.Mesh(
      this.trackGeom(new THREE.OctahedronGeometry(0.36, 0)),
      this.sealMat
    );
    this.lockedGroup.add(this.lockedCore);

    this.group.add(this.lockedGroup);

    // =====================================================
    // 3. AWAKENED OVERWORLD RETURN VORTEX & SKY-BEACON
    // =====================================================
    this.unlockedGroup = new THREE.Group();
    this.unlockedGroup.visible = false;

    const vortexCenter = new THREE.Group();
    vortexCenter.position.set(0, 2.45, 0);

    // Twin Counter-Rotating Celestial Astrolabe Rings
    this.outerAstrolabe = new THREE.Group();
    const outerRingMesh = new THREE.Mesh(
      this.trackGeom(new THREE.TorusGeometry(1.38, 0.055, 8, 32)),
      this.goldMat
    );
    this.outerAstrolabe.add(outerRingMesh);
    const spikeGeom = this.trackGeom(new THREE.ConeGeometry(0.06, 0.28, 4));
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const spike = new THREE.Mesh(spikeGeom, i % 2 === 0 ? this.goldMat : this.portalRayMat);
      spike.position.set(Math.cos(ang) * 1.54, Math.sin(ang) * 1.54, 0);
      spike.rotation.z = ang - Math.PI / 2;
      this.outerAstrolabe.add(spike);
    }
    vortexCenter.add(this.outerAstrolabe);

    this.innerAstrolabe = new THREE.Group();
    const innerRingMesh = new THREE.Mesh(
      this.trackGeom(new THREE.TorusGeometry(1.04, 0.045, 8, 28)),
      this.goldMat
    );
    this.innerAstrolabe.add(innerRingMesh);
    const gemGeom = this.trackGeom(new THREE.OctahedronGeometry(0.11, 0));
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const gem = new THREE.Mesh(gemGeom, this.portalRayMat);
      gem.position.set(Math.cos(ang) * 1.04, Math.sin(ang) * 1.04, 0);
      this.innerAstrolabe.add(gem);
    }
    vortexCenter.add(this.innerAstrolabe);

    // Multi-Layered Pure Procedural Dimensional Rift Discs & Spokes
    const portalBackdrop = new THREE.Mesh(
      this.trackGeom(new THREE.CircleGeometry(1.32, 32)),
      this.portalFieldMat
    );
    vortexCenter.add(portalBackdrop);

    this.vortexCoreDisc = new THREE.Mesh(
      this.trackGeom(new THREE.CircleGeometry(0.54, 24)),
      this.portalCoreMat
    );
    vortexCenter.add(this.vortexCoreDisc);

    this.vortexLayerA = new THREE.Group();
    const latticeRingA = new THREE.Mesh(
      this.trackGeom(new THREE.RingGeometry(0.62, 1.24, 8, 1)),
      this.portalRayMat
    );
    this.vortexLayerA.add(latticeRingA);
    const spokeGeom = this.trackGeom(new THREE.BoxGeometry(0.06, 2.35, 0.02));
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(spokeGeom, this.portalRayMat);
      spoke.rotation.z = (i / 4) * Math.PI;
      this.vortexLayerA.add(spoke);
    }
    vortexCenter.add(this.vortexLayerA);

    this.vortexLayerB = new THREE.Group();
    const latticeRingB = new THREE.Mesh(
      this.trackGeom(new THREE.RingGeometry(0.42, 0.96, 6, 1)),
      this.portalCoreMat
    );
    this.vortexLayerB.add(latticeRingB);
    const innerSpokeGeom = this.trackGeom(new THREE.BoxGeometry(0.05, 1.65, 0.02));
    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(innerSpokeGeom, this.goldMat);
      spoke.rotation.z = (i / 3) * Math.PI;
      this.vortexLayerB.add(spoke);
    }
    vortexCenter.add(this.vortexLayerB);

    this.unlockedGroup.add(vortexCenter);

    // Ascending Celestial Sky-Beacon Column
    const beaconInner = new THREE.Mesh(
      this.trackGeom(new THREE.CylinderGeometry(0.28, 0.54, 26, 12, 1, true)),
      this.beaconInnerMat
    );
    beaconInner.position.set(0, 18.2, 0);
    this.unlockedGroup.add(beaconInner);

    const beaconOuter = new THREE.Mesh(
      this.trackGeom(new THREE.CylinderGeometry(0.68, 0.98, 22, 12, 1, true)),
      this.beaconOuterMat
    );
    beaconOuter.position.set(0, 16.4, 0);
    this.unlockedGroup.add(beaconOuter);

    const rippleGeom = this.trackGeom(new THREE.TorusGeometry(0.84, 0.036, 6, 24));
    for (let i = 0; i < 3; i++) {
      const ripple = new THREE.Mesh(rippleGeom, i === 1 ? this.goldMat : this.portalRayMat);
      ripple.rotation.x = Math.PI / 2;
      ripple.position.y = 5.5 + i * 5.2;
      this.unlockedGroup.add(ripple);
      this.beaconRipples.push(ripple);
    }

    // 18 Pooled Swirling Starlight Motes rising through Portal
    const moteGeom = this.trackGeom(new THREE.OctahedronGeometry(0.075, 0));
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(moteGeom, i % 3 === 0 ? this.goldMat : this.portalCoreMat);
      this.unlockedGroup.add(mesh);
      this.motes.push({
        mesh,
        angleOffset: (i / 18) * Math.PI * 2,
        radius: 0.72 + (i % 4) * 0.28,
        speed: 1.25 + (i % 3) * 0.4,
        heightPhase: i / 18
      });
    }

    // Celebration Unlock Shockwave Ring
    this.unlockWaveRing = new THREE.Mesh(
      this.trackGeom(new THREE.TorusGeometry(1.1, 0.09, 8, 32)),
      this.unlockWaveMat
    );
    this.unlockWaveRing.position.set(0, 2.45, 0);
    this.unlockWaveRing.visible = false;
    this.unlockedGroup.add(this.unlockWaveRing);

    this.group.add(this.unlockedGroup);
    this.scene.add(this.group);
  }

  private trackGeom<T extends THREE.BufferGeometry>(geom: T): T {
    this.geometries.push(geom);
    return geom;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  public setPosition(x: number, y: number, z: number, scale: number = 1.0) {
    this.group.position.set(x, y, z);
    this.group.scale.setScalar(scale);
  }

  public setVisible(visible: boolean) {
    this.group.visible = visible;
  }

  public setLocked(locked: boolean, justUnlocked: boolean = false) {
    if (this.isLocked !== locked) {
      this.isLocked = locked;
      this.lockedGroup.visible = locked;
      this.unlockedGroup.visible = !locked;
      this.cornerCrystalMat.color.setHex(locked ? 0xff3d57 : 0x52f2ff);
    }
    if (!locked && justUnlocked) {
      this.unlockBurstTimer = 1.6;
      this.unlockWaveRing.visible = true;
    }
  }

  public update(delta: number, elapsed: number) {
    if (!this.group.visible) return;

    // Bobbing Corner Obelisks
    for (let i = 0; i < this.cornerObelisks.length; i++) {
      const ob = this.cornerObelisks[i];
      ob.position.y = 1.55 + Math.sin(elapsed * 2.1 + i * 1.4) * 0.16;
      ob.rotation.y += delta * 0.9;
    }

    if (this.isLocked) {
      this.lockedRing.rotation.z -= delta * 1.25;
      this.lockedCore.rotation.y += delta * 1.8;
      this.lockedCore.rotation.x += delta * 1.1;
      const pulse = 1.0 + Math.sin(elapsed * 3.8) * 0.12;
      this.lockedCore.scale.setScalar(pulse);
      return;
    }

    // Awakened Gateway Animation
    this.outerAstrolabe.rotation.z += delta * 0.72;
    this.innerAstrolabe.rotation.z -= delta * 1.15;
    this.vortexLayerA.rotation.z += delta * 1.55;
    this.vortexLayerB.rotation.z -= delta * 2.2;

    const corePulse = 1.0 + Math.sin(elapsed * 4.5) * 0.14;
    this.vortexCoreDisc.scale.setScalar(corePulse);
    this.portalFieldMat.opacity = 0.36 + Math.sin(elapsed * 3.0) * 0.08;

    // Ascending Sky-Beacon Ripples
    for (let i = 0; i < this.beaconRipples.length; i++) {
      const ripple = this.beaconRipples[i];
      const cycle = (elapsed * 0.28 + i / 3) % 1;
      ripple.position.y = 5.4 + cycle * 17.5;
      const s = 0.72 + Math.sin(cycle * Math.PI) * 0.65;
      ripple.scale.set(s, s, 1);
    }

    // Swirling Starlight Motes
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      const hProg = (elapsed * 0.24 + m.heightPhase) % 1;
      const ang = m.angleOffset + elapsed * m.speed;
      m.mesh.position.set(
        Math.cos(ang) * m.radius,
        0.25 + hProg * 4.9,
        Math.sin(ang) * (m.radius * 0.65)
      );
      m.mesh.rotation.y += delta * 3.0;
    }

    // Unlock Shockwave Flare
    if (this.unlockBurstTimer > 0) {
      this.unlockBurstTimer = Math.max(0, this.unlockBurstTimer - delta);
      const prog = 1 - this.unlockBurstTimer / 1.6;
      const expand = 0.6 + prog * 4.2;
      this.unlockWaveRing.scale.setScalar(expand);
      this.unlockWaveMat.opacity = Math.max(0, (1 - prog) * 0.92);
      if (this.unlockBurstTimer <= 0) {
        this.unlockWaveRing.visible = false;
      }
    }
  }

  public dispose() {
    this.scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
  }
}
