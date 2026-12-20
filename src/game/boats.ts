import * as THREE from 'three';
import { VoxelWorld } from './world';

export type BoatWoodType = 'oak' | 'birch' | 'spruce';
export type VehicleKind =
  | BoatWoodType
  | 'red_sports_car'
  | 'blue_police_car'
  | 'bumper_kart'
  | 'moon_rover'
  | 'magic_broom'
  | 'luxury_cruise_ship'
  | 'yacht_speedboat';

export interface BoatEntity {
  id: string;
  woodType: BoatWoodType;
  vehicleKind: VehicleKind;
  itemId: string;
  mountOffsetY: number;
  hitRadius: number;
  collisionHalfSize: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  yaw: number;
  speed: number;
  oarPhase: number;
  mesh: THREE.Group;
  paddleL: THREE.Object3D;
  paddleR: THREE.Object3D;
  wheelMeshes: THREE.Object3D[];
  beaconLights?: { red: THREE.Mesh; blue: THREE.Mesh };
  radarMesh?: THREE.Object3D;
  smokePuffs?: THREE.Mesh[];
}

const BOAT_PALETTES: Record<BoatWoodType, { main: number; trim: number; seat: number }> = {
  oak: { main: 0xa67c47, trim: 0x7a572d, seat: 0xc2985d },
  birch: { main: 0xd4c595, trim: 0xad9c6d, seat: 0xe6d9ad },
  spruce: { main: 0x6e4e2d, trim: 0x47301c, seat: 0x856039 }
};

// Reusable scratch vectors to avoid per-frame GC allocations
const _toBoat = new THREE.Vector3();
const _closestPt = new THREE.Vector3();
const _center = new THREE.Vector3();

export function isLandVehicleKind(kind: VehicleKind): boolean {
  return (
    kind === 'red_sports_car' ||
    kind === 'blue_police_car' ||
    kind === 'bumper_kart' ||
    kind === 'moon_rover'
  );
}

export function isHoverVehicleKind(kind: VehicleKind): boolean {
  return kind === 'magic_broom';
}

export function isCruiseKind(kind: VehicleKind): boolean {
  return kind === 'luxury_cruise_ship' || kind === 'yacht_speedboat';
}

export class BoatManager {
  public boats: BoatEntity[] = [];
  private nextId = 1;

  constructor(private scene: THREE.Scene, private world: VoxelWorld) {}

  public spawnBoat(
    woodType: BoatWoodType,
    x: number,
    y: number,
    z: number,
    yaw: number = 0
  ): BoatEntity {
    return this.spawnVehicle(woodType, x, y, z, yaw);
  }

  public spawnVehicle(
    kind: VehicleKind,
    x: number,
    y: number,
    z: number,
    yaw: number = 0
  ): BoatEntity {
    if (kind === 'red_sports_car' || kind === 'blue_police_car') {
      return this.spawnCarEntity(kind, x, y, z, yaw);
    }
    if (kind === 'bumper_kart') {
      return this.spawnBumperKartEntity(x, y, z, yaw);
    }
    if (kind === 'moon_rover') {
      return this.spawnMoonRoverEntity(x, y, z, yaw);
    }
    if (kind === 'magic_broom') {
      return this.spawnMagicBroomEntity(x, y, z, yaw);
    }
    if (kind === 'luxury_cruise_ship') {
      return this.spawnCruiseShipEntity(x, y, z, yaw);
    }
    if (kind === 'yacht_speedboat') {
      return this.spawnYachtEntity(x, y, z, yaw);
    }
    return this.spawnWoodBoatEntity(kind, x, y, z, yaw);
  }

  private spawnWoodBoatEntity(
    woodType: BoatWoodType,
    x: number,
    y: number,
    z: number,
    yaw: number
  ): BoatEntity {
    const palette = BOAT_PALETTES[woodType] || BOAT_PALETTES.oak;
    const group = new THREE.Group();

    const hullMat = new THREE.MeshLambertMaterial({ color: palette.main });
    const trimMat = new THREE.MeshLambertMaterial({ color: palette.trim });
    const seatMat = new THREE.MeshLambertMaterial({ color: palette.seat });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.85), trimMat);
    floor.position.set(0, 0.08, 0);
    floor.castShadow = true;
    floor.receiveShadow = true;
    group.add(floor);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 1.85), hullMat);
    wallL.position.set(-0.54, 0.28, 0);
    wallL.castShadow = true;
    group.add(wallL);

    const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 1.85), hullMat);
    wallR.position.set(0.54, 0.28, 0);
    wallR.castShadow = true;
    group.add(wallR);

    const wallFront = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.36, 0.16), hullMat);
    wallFront.position.set(0, 0.28, -0.88);
    wallFront.castShadow = true;
    group.add(wallFront);

    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.36, 0.16), hullMat);
    wallBack.position.set(0, 0.28, 0.88);
    wallBack.castShadow = true;
    group.add(wallBack);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.42), seatMat);
    seat.position.set(0, 0.22, 0.12);
    group.add(seat);

    const paddleGeom = new THREE.BoxGeometry(0.08, 0.08, 1.05);
    const paddleL = new THREE.Mesh(paddleGeom, seatMat);
    paddleL.position.set(-0.66, 0.42, -0.1);
    paddleL.rotation.set(0.28, 0.2, 0.45);
    group.add(paddleL);

    const paddleR = new THREE.Mesh(paddleGeom, seatMat);
    paddleR.position.set(0.66, 0.42, -0.1);
    paddleR.rotation.set(0.28, -0.2, -0.45);
    group.add(paddleR);

    const entity: BoatEntity = {
      id: `boat_${this.nextId++}`,
      woodType,
      vehicleKind: woodType,
      itemId: `${woodType}_boat`,
      mountOffsetY: 0.25,
      hitRadius: 1.05,
      collisionHalfSize: 0.48,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL,
      paddleR,
      wheelMeshes: []
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  private spawnCarEntity(
    kind: 'red_sports_car' | 'blue_police_car',
    x: number,
    y: number,
    z: number,
    yaw: number
  ): BoatEntity {
    const isPolice = kind === 'blue_police_car';
    const group = new THREE.Group();

    const bodyPaintMat = new THREE.MeshStandardMaterial({
      color: isPolice ? 0x111827 : 0xdc2626,
      roughness: 0.22,
      metalness: 0.48
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: isPolice ? 0xf8fafc : 0xfef2f2,
      roughness: 0.28,
      metalness: 0.35
    });
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.78,
      metalness: 0.22
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.08,
      metalness: 0.85,
      transparent: true,
      opacity: 0.86
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      metalness: 0.9
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.9,
      metalness: 0.05
    });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    // 1. Underbody & aero splitter
    const underbody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 2.75), chassisMat);
    underbody.position.set(0, 0.26, 0);
    underbody.castShadow = true;
    underbody.receiveShadow = true;
    group.add(underbody);

    const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.26), chassisMat);
    splitter.position.set(0, 0.21, -1.36);
    group.add(splitter);

    // 2. Main sculpted body
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.42, 2.66), bodyPaintMat);
    mainBody.position.set(0, 0.5, 0);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    group.add(mainBody);

    // Police white doors / Sports racing stripe
    if (isPolice) {
      const doorBand = new THREE.Mesh(new THREE.BoxGeometry(1.61, 0.38, 1.05), accentMat);
      doorBand.position.set(0, 0.5, -0.02);
      group.add(doorBand);
    } else {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 2.67), accentMat);
      stripe.position.set(0, 0.51, 0);
      group.add(stripe);
    }

    // 3. Cabin & sloped windshield greenhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 1.24), isPolice ? accentMat : bodyPaintMat);
    cabin.position.set(0, 0.9, 0.14);
    cabin.castShadow = true;
    group.add(cabin);

    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.32, 0.14), glassMat);
    frontGlass.position.set(0, 0.87, -0.45);
    frontGlass.rotation.x = 0.42;
    group.add(frontGlass);

    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.26, 0.94), glassMat);
    sideGlass.position.set(0, 0.88, 0.14);
    group.add(sideGlass);

    // 4. Chrome grille, headlights & taillights
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.08), chromeMat);
    grille.position.set(0, 0.42, -1.34);
    group.add(grille);

    const headL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.08), headlightMat);
    headL.position.set(-0.54, 0.52, -1.33);
    const headR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.08), headlightMat);
    headR.position.set(0.54, 0.52, -1.33);
    group.add(headL, headR);

    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), taillightMat);
    tailL.position.set(-0.52, 0.54, 1.33);
    const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), taillightMat);
    tailR.position.set(0.52, 0.54, 1.33);
    group.add(tailL, tailR);

    // 5. Rear GT spoiler or Police Siren Lightbar
    let beaconLights: { red: THREE.Mesh; blue: THREE.Mesh } | undefined;
    if (isPolice) {
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.2), chassisMat);
      barBase.position.set(0, 1.15, 0.12);
      const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
      const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.18), redMat);
      redBeacon.position.set(-0.22, 1.22, 0.12);
      const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.18), blueMat);
      blueBeacon.position.set(0.22, 1.22, 0.12);
      group.add(barBase, redBeacon, blueBeacon);
      beaconLights = { red: redBeacon, blue: blueBeacon };
    } else {
      const pylonL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.12), chassisMat);
      pylonL.position.set(-0.48, 0.8, 1.16);
      const pylonR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.12), chassisMat);
      pylonR.position.set(0.48, 0.8, 1.16);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.28), chassisMat);
      wing.position.set(0, 0.93, 1.2);
      group.add(pylonL, pylonR, wing);
    }

    // 6. Four composite rotating wheels (tire + chrome alloy rim)
    const wheelPositions: [number, number, number][] = [
      [-0.78, 0.28, -0.82],
      [0.78, 0.28, -0.82],
      [-0.78, 0.28, 0.82],
      [0.78, 0.28, 0.82]
    ];
    const wheelMeshes: THREE.Object3D[] = [];
    const tireGeom = new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14);
    tireGeom.rotateZ(Math.PI / 2);
    const rimGeom = new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10);
    rimGeom.rotateZ(Math.PI / 2);

    for (const [wx, wy, wz] of wheelPositions) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(tireGeom, tireMat);
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeom, chromeMat);
      wheelPivot.add(tire, rim);
      group.add(wheelPivot);
      wheelMeshes.push(wheelPivot);
    }

    const dummyPaddle = new THREE.Object3D();

    const entity: BoatEntity = {
      id: `car_${this.nextId++}`,
      woodType: 'oak',
      vehicleKind: kind,
      itemId: kind,
      mountOffsetY: 0.52,
      hitRadius: 1.45,
      collisionHalfSize: 0.72,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL: dummyPaddle,
      paddleR: dummyPaddle,
      wheelMeshes,
      beaconLights
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  private spawnCruiseShipEntity(x: number, y: number, z: number, yaw: number): BoatEntity {
    const group = new THREE.Group();

    const whiteHullMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.18
    });
    const navyKeelMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.48,
      metalness: 0.25
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.26,
      metalness: 0.78
    });
    const teakDeckMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.78,
      metalness: 0.05
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.12,
      metalness: 0.75,
      transparent: true,
      opacity: 0.85
    });
    const funnelRedMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.42,
      metalness: 0.2
    });
    const blackCapMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.65,
      metalness: 0.3
    });
    const lifeboatMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.45,
      metalness: 0.1
    });
    const warmWindowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const steamMat = new THREE.MeshBasicMaterial({
      color: 0xf1f5f9,
      transparent: true,
      opacity: 0.72
    });

    // 1. Lower navy keel & bow prow
    const keel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 4.4), navyKeelMat);
    keel.position.set(0, 0.14, 0.1);
    keel.castShadow = true;
    keel.receiveShadow = true;
    group.add(keel);

    const bowKeel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 0.9), navyKeelMat);
    bowKeel.position.set(0, 0.14, -2.35);
    group.add(bowKeel);

    // Gold waterline accent band
    const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.09, 4.44), goldTrimMat);
    goldStripe.position.set(0, 0.36, 0.1);
    group.add(goldStripe);

    // 2. White main hull & foredeck
    const upperHull = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.56, 4.48), whiteHullMat);
    upperHull.position.set(0, 0.66, 0.1);
    upperHull.castShadow = true;
    upperHull.receiveShadow = true;
    group.add(upperHull);

    const bowDeck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.54, 0.95), whiteHullMat);
    bowDeck.position.set(0, 0.66, -2.35);
    group.add(bowDeck);

    // Teak wooden promenade deck
    const teakDeck = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 4.35), teakDeckMat);
    teakDeck.position.set(0, 0.96, 0.1);
    group.add(teakDeck);

    // Glowing passenger porthole strips along sides
    const portholeBand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 3.6), warmWindowMat);
    portholeBand.position.set(0, 0.72, 0.2);
    group.add(portholeBand);

    // 3. Two-tier luxury superstructure decks + panoramic bridge
    const deck2 = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.48, 3.25), whiteHullMat);
    deck2.position.set(0, 1.24, 0.25);
    deck2.castShadow = true;
    group.add(deck2);

    const cabinGlass2 = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 2.95), glassMat);
    cabinGlass2.position.set(0, 1.28, 0.22);
    group.add(cabinGlass2);

    const deck3 = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.42, 2.2), whiteHullMat);
    deck3.position.set(0, 1.68, 0.12);
    deck3.castShadow = true;
    group.add(deck3);

    // Forward captain bridge with wider wings
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 0.62), whiteHullMat);
    bridge.position.set(0, 1.72, -0.82);
    group.add(bridge);

    const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.5), glassMat);
    bridgeGlass.position.set(0, 1.76, -0.88);
    group.add(bridgeGlass);

    // 4. Twin hanging lifeboats
    for (const side of [-1.06, 1.06]) {
      const lifeboat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.75), lifeboatMat);
      lifeboat.position.set(side, 1.15, 0.35);
      group.add(lifeboat);
    }

    // 5. Twin iconic red/black cruise funnels + radar mast
    const smokePuffs: THREE.Mesh[] = [];
    for (const fz of [0.1, 0.95]) {
      const funnelBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.5), funnelRedMat);
      funnelBase.position.set(0, 2.15, fz);
      funnelBase.castShadow = true;
      const funnelCap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.52), blackCapMat);
      funnelCap.position.set(0, 2.48, fz);
      group.add(funnelBase, funnelCap);

      const puff = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.26), steamMat);
      puff.position.set(0, 2.7, fz);
      group.add(puff);
      smokePuffs.push(puff);
    }

    const mastPole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.08), whiteHullMat);
    mastPole.position.set(0, 2.22, -0.8);
    const radarBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.1), goldTrimMat);
    radarBar.position.set(0, 2.52, -0.8);
    group.add(mastPole, radarBar);

    const dummyPaddle = new THREE.Object3D();

    const entity: BoatEntity = {
      id: `cruise_${this.nextId++}`,
      woodType: 'oak',
      vehicleKind: 'luxury_cruise_ship',
      itemId: 'luxury_cruise_ship',
      mountOffsetY: 1.55,
      hitRadius: 2.35,
      collisionHalfSize: 0.92,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL: dummyPaddle,
      paddleR: dummyPaddle,
      wheelMeshes: [],
      radarMesh: radarBar,
      smokePuffs
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  private spawnYachtEntity(x: number, y: number, z: number, yaw: number): BoatEntity {
    const group = new THREE.Group();

    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.22 });
    const tealStripeMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3, metalness: 0.35 });
    const teakMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.85,
      transparent: true,
      opacity: 0.86
    });
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.38, 2.6), whiteMat);
    hull.position.set(0, 0.24, 0);
    hull.castShadow = true;
    group.add(hull);

    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.62), whiteMat);
    bow.position.set(0, 0.26, -1.42);
    group.add(bow);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 2.62), tealStripeMat);
    stripe.position.set(0, 0.3, 0);
    group.add(stripe);

    const sunDeck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 1.4), teakMat);
    sunDeck.position.set(0, 0.45, 0.45);
    group.add(sunDeck);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.14), glassMat);
    windshield.position.set(0, 0.56, -0.45);
    windshield.rotation.x = 0.45;
    group.add(windshield);

    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.42, 0.14), whiteMat);
    arch.position.set(0, 0.66, 0.35);
    group.add(arch);

    const motorL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.26), motorMat);
    motorL.position.set(-0.34, 0.28, 1.38);
    const motorR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.26), motorMat);
    motorR.position.set(0.34, 0.28, 1.38);
    group.add(motorL, motorR);

    const dummyPaddle = new THREE.Object3D();

    const entity: BoatEntity = {
      id: `yacht_${this.nextId++}`,
      woodType: 'birch',
      vehicleKind: 'yacht_speedboat',
      itemId: 'yacht_speedboat',
      mountOffsetY: 0.42,
      hitRadius: 1.55,
      collisionHalfSize: 0.65,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL: dummyPaddle,
      paddleR: dummyPaddle,
      wheelMeshes: []
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  private spawnBumperKartEntity(x: number, y: number, z: number, yaw: number): BoatEntity {
    const group = new THREE.Group();
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.25 });
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.28, metalness: 0.35 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.4 });
    const seatMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9, metalness: 0.05 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const ring = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 1.92), bumperMat);
    ring.position.set(0, 0.22, 0);
    ring.castShadow = true;
    group.add(ring);

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.32, 1.56), bodyMat);
    body.position.set(0, 0.42, 0);
    body.castShadow = true;
    group.add(body);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.58), stripeMat);
    stripe.position.set(0, 0.43, 0);
    group.add(stripe);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 0.44), seatMat);
    seat.position.set(0, 0.65, 0.38);
    group.add(seat);

    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), stripeMat);
    pole.position.set(0.45, 0.96, 0.62);
    const poleTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), glowMat);
    poleTip.position.set(0.45, 1.42, 0.62);
    group.add(pole, poleTip);

    const wheelMeshes: THREE.Object3D[] = [];
    const wheelGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.18, 12);
    wheelGeom.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [[-0.66, -0.58], [0.66, -0.58], [-0.66, 0.58], [0.66, 0.58]]) {
      const wheel = new THREE.Mesh(wheelGeom, tireMat);
      wheel.position.set(wx, 0.22, wz);
      wheel.castShadow = true;
      group.add(wheel);
      wheelMeshes.push(wheel);
    }

    const dummyPaddle = new THREE.Object3D();
    const entity: BoatEntity = {
      id: `kart_${this.nextId++}`,
      woodType: 'oak',
      vehicleKind: 'bumper_kart',
      itemId: 'bumper_kart',
      mountOffsetY: 0.48,
      hitRadius: 1.35,
      collisionHalfSize: 0.68,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL: dummyPaddle,
      paddleR: dummyPaddle,
      wheelMeshes
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  private spawnMoonRoverEntity(x: number, y: number, z: number, yaw: number): BoatEntity {
    const group = new THREE.Group();
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.78 });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88, metalness: 0.2 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.28, 2.38), chassisMat);
    chassis.position.set(0, 0.38, 0);
    chassis.castShadow = true;
    group.add(chassis);

    const solar = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 0.92), goldMat);
    solar.position.set(0, 0.56, 0.58);
    group.add(solar);

    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.42, 0.92), glassMat);
    cockpit.position.set(0, 0.68, -0.32);
    group.add(cockpit);

    const dishMast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), chassisMat);
    dishMast.position.set(-0.46, 0.85, 0.62);
    const dish = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.08), goldMat);
    dish.position.set(-0.46, 1.16, 0.62);
    dish.rotation.x = -0.35;
    group.add(dishMast, dish);

    const wheelMeshes: THREE.Object3D[] = [];
    const wheelGeom = new THREE.CylinderGeometry(0.26, 0.26, 0.2, 12);
    wheelGeom.rotateZ(Math.PI / 2);
    for (const wz of [-0.82, 0, 0.82]) {
      for (const wx of [-0.78, 0.78]) {
        const w = new THREE.Mesh(wheelGeom, tireMat);
        w.position.set(wx, 0.26, wz);
        w.castShadow = true;
        group.add(w);
        wheelMeshes.push(w);
      }
    }

    const dummyPaddle = new THREE.Object3D();
    const entity: BoatEntity = {
      id: `rover_${this.nextId++}`,
      woodType: 'birch',
      vehicleKind: 'moon_rover',
      itemId: 'moon_rover',
      mountOffsetY: 0.56,
      hitRadius: 1.55,
      collisionHalfSize: 0.72,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL: dummyPaddle,
      paddleR: dummyPaddle,
      wheelMeshes
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  private spawnMagicBroomEntity(x: number, y: number, z: number, yaw: number): BoatEntity {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const bristleMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
    const bandMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const crystalMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.35), woodMat);
    shaft.position.set(0, 0.42, -0.05);
    shaft.castShadow = true;
    group.add(shaft);

    const band = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.16), bandMat);
    band.position.set(0, 0.42, 0.62);
    group.add(band);

    const bristleCore = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.72), bristleMat);
    bristleCore.position.set(0, 0.42, 0.96);
    bristleCore.castShadow = true;
    group.add(bristleCore);

    const orb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), crystalMat);
    orb.position.set(0, 0.56, -1.12);
    group.add(orb);

    const dummyPaddle = new THREE.Object3D();
    const entity: BoatEntity = {
      id: `broom_${this.nextId++}`,
      woodType: 'spruce',
      vehicleKind: 'magic_broom',
      itemId: 'magic_broom',
      mountOffsetY: 0.48,
      hitRadius: 1.25,
      collisionHalfSize: 0.45,
      position: new THREE.Vector3(x, y, z),
      velocity: new THREE.Vector3(),
      yaw,
      speed: 0,
      oarPhase: 0,
      mesh: group,
      paddleL: dummyPaddle,
      paddleR: dummyPaddle,
      wheelMeshes: [],
      radarMesh: orb
    };

    group.position.copy(entity.position);
    group.rotation.y = entity.yaw;
    this.scene.add(group);
    this.boats.push(entity);
    return entity;
  }

  public getBoat(id: string | null): BoatEntity | undefined {
    if (!id) return undefined;
    return this.boats.find((b) => b.id === id);
  }

  public removeBoat(id: string): BoatWoodType | null {
    const removed = this.removeVehicle(id);
    return removed ? removed.woodType : null;
  }

  public removeVehicle(id: string): { itemId: string; woodType: BoatWoodType; vehicleKind: VehicleKind } | null {
    const idx = this.boats.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    const boat = this.boats[idx];
    this.scene.remove(boat.mesh);
    boat.mesh.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m?.dispose());
      }
    });
    this.boats.splice(idx, 1);
    return { itemId: boat.itemId, woodType: boat.woodType, vehicleKind: boat.vehicleKind };
  }

  public clearAll() {
    while (this.boats.length > 0) {
      this.removeVehicle(this.boats[0].id);
    }
  }

  public raycastBoat(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDistance: number = 5.0
  ): BoatEntity | null {
    let closest: BoatEntity | null = null;
    let bestDist = maxDistance;

    for (const boat of this.boats) {
      const centerH = boat.vehicleKind === 'luxury_cruise_ship' ? 0.95 : isLandVehicleKind(boat.vehicleKind) ? 0.55 : 0.3;
      _center.set(boat.position.x, boat.position.y + centerH, boat.position.z);
      _toBoat.subVectors(_center, origin);
      const proj = _toBoat.dot(dir);
      const reachLimit = boat.vehicleKind === 'luxury_cruise_ship' ? bestDist + 2.2 : bestDist;
      if (proj < 0.2 || proj > reachLimit) continue;
      _closestPt.copy(origin).addScaledVector(dir, proj);
      const perpDist = _closestPt.distanceTo(_center);
      if (perpDist < boat.hitRadius) {
        bestDist = proj;
        closest = boat;
      }
    }
    return closest;
  }

  private isSolidObstacle(x: number, y: number, z: number): boolean {
    const b = this.world.getBlock(x, y, z);
    return (
      b !== 'air' &&
      b !== 'water' &&
      b !== 'tall_grass' &&
      b !== 'poppy' &&
      b !== 'dandelion' &&
      b !== 'sugar_cane' &&
      b !== 'wheat_crop' &&
      b !== 'pumpkin_crop' &&
      b !== 'melon_crop' &&
      b !== 'oak_sapling' &&
      b !== 'birch_sapling' &&
      b !== 'spruce_sapling' &&
      b !== 'sakura_sapling' &&
      b !== 'aether_sapling' &&
      b !== 'torch' &&
      b !== 'door_oak_open' &&
      b !== 'door_oak_top_open'
    );
  }

  private canMoveHorizontally(
    x: number,
    y: number,
    z: number,
    halfSize: number,
    allowOneBlockStep: boolean
  ): { ok: boolean; stepUpY?: number } {
    const checkY = y + 0.35;
    const blockedAtFeet =
      this.isSolidObstacle(x + halfSize, checkY, z) ||
      this.isSolidObstacle(x - halfSize, checkY, z) ||
      this.isSolidObstacle(x, checkY, z + halfSize) ||
      this.isSolidObstacle(x, checkY, z - halfSize);

    if (!blockedAtFeet) {
      return { ok: true };
    }

    if (allowOneBlockStep) {
      const upperCheckY = y + 1.35;
      const headCheckY = y + 2.15;
      const clearAbove =
        !this.isSolidObstacle(x + halfSize, upperCheckY, z) &&
        !this.isSolidObstacle(x - halfSize, upperCheckY, z) &&
        !this.isSolidObstacle(x, upperCheckY, z + halfSize) &&
        !this.isSolidObstacle(x, upperCheckY, z - halfSize) &&
        !this.isSolidObstacle(x, headCheckY, z);
      if (clearAbove) {
        return { ok: true, stepUpY: Math.floor(y + 0.35) + 1.0 };
      }
    }

    return { ok: false };
  }

  public update(
    delta: number,
    mountedBoatId: string | null,
    playerYaw: number,
    inputForward: number,
    inputTurn: number
  ) {
    if (delta <= 0) return;

    const nowSec = performance.now() * 0.001;

    for (const boat of this.boats) {
      const isCar = isLandVehicleKind(boat.vehicleKind);
      const isHover = isHoverVehicleKind(boat.vehicleKind);
      const isCruise = boat.vehicleKind === 'luxury_cruise_ship';
      const isYacht = boat.vehicleKind === 'yacht_speedboat';

      const bx = Math.floor(boat.position.x);
      const bz = Math.floor(boat.position.z);
      const by = Math.floor(boat.position.y);

      const blockAtBoat = this.world.getBlock(bx, by, bz);
      const blockBelow = this.world.getBlock(bx, by - 1, bz);
      const blockAbove = this.world.getBlock(bx, by + 1, bz);
      const onAsphalt = blockBelow === 'asphalt_road_block' || blockAtBoat === 'asphalt_road_block';
      const onBoostPad = blockBelow === 'speed_boost_pad' || blockAtBoat === 'speed_boost_pad';

      const inWater = blockAtBoat === 'water' || blockBelow === 'water' || blockAbove === 'water';

      if (inWater && !isCar) {
        let surfaceY = by;
        for (let ty = by + 2; ty >= by - 2; ty--) {
          if (this.world.getBlock(bx, ty, bz) === 'water') {
            surfaceY = ty;
            break;
          }
        }
        const bobAmp = isCruise ? 0.022 : isHover ? 0.045 : 0.032;
        const bobBase = isCruise ? 0.56 : isHover ? 1.15 : 0.62;
        const targetFloatY = surfaceY + bobBase + Math.sin(nowSec * 2.1 + boat.position.x * 0.5) * bobAmp;
        boat.position.y += (targetFloatY - boat.position.y) * Math.min(1, delta * 8);
        boat.velocity.y = 0;
      } else {
        // Gravity on land (and gentle shallow splash for cars / hover broom cushion)
        const hoverOffset = isHover ? 0.28 : 0;
        if (!this.isSolidObstacle(boat.position.x, boat.position.y - 0.08 - hoverOffset, boat.position.z)) {
          boat.velocity.y -= (isHover ? 9 : 18) * delta;
          const nextY = boat.position.y + boat.velocity.y * delta;
          if (this.isSolidObstacle(boat.position.x, nextY - hoverOffset, boat.position.z)) {
            boat.position.y = Math.floor(nextY - hoverOffset) + 1.0 + hoverOffset;
            boat.velocity.y = 0;
          } else {
            boat.position.y = nextY;
          }
        } else {
          boat.velocity.y = 0;
        }
      }

      // Driving / Steering controls when player is mounted
      if (boat.id === mountedBoatId) {
        const turnSpeed = isCar ? 2.45 : isHover ? 2.8 : isCruise ? 1.45 : 2.15;
        if (Math.abs(inputTurn) > 0.05) {
          boat.yaw -= inputTurn * turnSpeed * delta;
        } else if (Math.abs(inputForward) > 0.1) {
          let diff = playerYaw - boat.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          boat.yaw += diff * Math.min(1, delta * (isCar ? 2.1 : 2.4));
        }

        let maxSpeed: number;
        if (isHover) {
          maxSpeed = onBoostPad ? 21.0 : 15.0;
        } else if (isCar) {
          maxSpeed = inWater ? 2.4 : onBoostPad ? 22.5 : onAsphalt ? 17.5 : 14.2;
        } else if (isCruise) {
          maxSpeed = inWater ? 12.2 : 1.4;
        } else if (isYacht) {
          maxSpeed = inWater ? 13.5 : 1.5;
        } else {
          maxSpeed = inWater ? 8.6 : 1.7;
        }

        const accel = isCar || isHover ? 14.0 : isCruise ? 6.8 : 11.0;
        const targetSpeed = inputForward * maxSpeed;
        boat.speed += (targetSpeed - boat.speed) * Math.min(1, delta * accel * 0.48);
      } else {
        boat.speed *= Math.max(0, 1 - delta * (inWater ? 2.2 : 6.0));
      }

      if (Math.abs(boat.speed) > 0.02) {
        const fwdX = -Math.sin(boat.yaw);
        const fwdZ = -Math.cos(boat.yaw);
        const nextX = boat.position.x + fwdX * boat.speed * delta;
        const nextZ = boat.position.z + fwdZ * boat.speed * delta;
        const halfSize = boat.collisionHalfSize;
        const allowStepUp = isCar || isHover;

        const moveX = this.canMoveHorizontally(nextX, boat.position.y, boat.position.z, halfSize, allowStepUp);
        if (moveX.ok) {
          boat.position.x = nextX;
          if (moveX.stepUpY !== undefined && moveX.stepUpY > boat.position.y) {
            boat.position.y = moveX.stepUpY;
          }
        } else {
          boat.speed *= 0.2;
        }

        const moveZ = this.canMoveHorizontally(boat.position.x, boat.position.y, nextZ, halfSize, allowStepUp);
        if (moveZ.ok) {
          boat.position.z = nextZ;
          if (moveZ.stepUpY !== undefined && moveZ.stepUpY > boat.position.y) {
            boat.position.y = moveZ.stepUpY;
          }
        } else {
          boat.speed *= 0.2;
        }

        if (isCar) {
          // Rotate car wheels matching travel direction
          const wheelSpin = (boat.speed * delta) / 0.28;
          for (const w of boat.wheelMeshes) {
            w.rotation.x -= wheelSpin;
          }
        } else if (!isCruise && !isYacht && !isHover) {
          boat.oarPhase += delta * (4.0 + Math.abs(boat.speed) * 1.1);
          const swing = Math.sin(boat.oarPhase) * 0.45;
          boat.paddleL.rotation.x = 0.28 + swing;
          boat.paddleR.rotation.x = 0.28 + swing;
        }
      } else if (!isCar && !isCruise && !isYacht && !isHover) {
        boat.paddleL.rotation.x = 0.28;
        boat.paddleR.rotation.x = 0.28;
      }

      // Police car siren strobe + Cruise radar/steam animations
      if (boat.beaconLights) {
        const phase = Math.floor(nowSec * 6.5) % 2 === 0;
        const rMat = boat.beaconLights.red.material as THREE.MeshBasicMaterial;
        const bMat = boat.beaconLights.blue.material as THREE.MeshBasicMaterial;
        rMat.color.setHex(phase ? 0xff2222 : 0x551111);
        bMat.color.setHex(phase ? 0x112255 : 0x3b82f6);
      }

      if (boat.radarMesh) {
        boat.radarMesh.rotation.y += delta * 2.2;
      }

      if (boat.smokePuffs && boat.smokePuffs.length > 0) {
        boat.smokePuffs.forEach((puff, idx) => {
          const cycle = (nowSec * 0.85 + idx * 0.5) % 1;
          puff.position.y = 2.66 + cycle * 0.65;
          const s = 0.85 + cycle * 0.65;
          puff.scale.set(s, s, s);
          const mat = puff.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0.05, 0.72 * (1 - cycle));
        });
      }

      boat.mesh.position.copy(boat.position);
      boat.mesh.rotation.y = boat.yaw;
      if (isCruise && inWater) {
        boat.mesh.rotation.z = Math.sin(nowSec * 1.5 + boat.position.x * 0.3) * 0.02;
        boat.mesh.rotation.x = Math.cos(nowSec * 1.3 + boat.position.z * 0.3) * 0.014;
      }
    }
  }
}
