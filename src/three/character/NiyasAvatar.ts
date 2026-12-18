import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AvatarAppearanceConfig, CharacterActionState } from '../../types/portfolio';
import { createNiyasHeadTexture, createShirtWeaveTexture } from '../textures/proceduralTextures';

interface LoftSlice {
  y: number;
  rx: number;
  rz: number;
  offsetZ?: number;
  offsetX?: number;
}

/**
 * Builds a smooth, organic multi-slice elliptical lofted geometry (zero blocky primitives).
 */
function createOrganicLoftGeometry(slices: LoftSlice[], radialSegs = 24, capEnds = true): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ringCount = slices.length;
  const minY = slices[0].y;
  const maxY = slices[ringCount - 1].y;
  const spanY = Math.max(0.001, maxY - minY);

  for (let r = 0; r < ringCount; r++) {
    const s = slices[r];
    const v = (s.y - minY) / spanY;
    for (let c = 0; c <= radialSegs; c++) {
      const u = c / radialSegs;
      const theta = (u - 0.5) * Math.PI * 2; // u=0.5 -> theta=0 -> +Z forward
      const x = Math.sin(theta) * s.rx + (s.offsetX || 0);
      const z = Math.cos(theta) * s.rz + (s.offsetZ || 0);
      positions.push(x, s.y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegs + 1;
  for (let r = 0; r < ringCount - 1; r++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = r * stride + c;
      const b = a + stride;
      const d = a + 1;
      const e = b + 1;
      indices.push(a, d, b);
      indices.push(d, e, b);
    }
  }

  if (capEnds) {
    const botCenterIdx = positions.length / 3;
    positions.push(slices[0].offsetX || 0, slices[0].y, slices[0].offsetZ || 0);
    uvs.push(0.5, 0);
    for (let c = 0; c < radialSegs; c++) {
      indices.push(botCenterIdx, c + 1, c);
    }

    const topCenterIdx = positions.length / 3;
    const last = slices[ringCount - 1];
    const topRingStart = (ringCount - 1) * stride;
    positions.push(last.offsetX || 0, last.y, last.offsetZ || 0);
    uvs.push(0.5, 1);
    for (let c = 0; c < radialSegs; c++) {
      indices.push(topCenterIdx, topRingStart + c, topRingStart + c + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an anatomically sculpted human cranium & facial mesh with brow ridge,
 * cheekbones, jawline/chin taper, nose bridge, subtle lips, and cylindrical-spherical UVs
 * aligned cleanly with createNiyasHeadTexture (u = 0.5 at +Z face center).
 */
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const latSegs = 40;
  const lonSegs = 48;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let lat = 0; lat <= latSegs; lat++) {
    const v = lat / latSegs; // 0 = chin/base, 1 = top crown
    const phi = (1 - v) * Math.PI; // PI (bottom) -> 0 (top)
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let lon = 0; lon <= lonSegs; lon++) {
      const u = lon / lonSegs; // 0.5 = +Z front center
      const theta = (u - 0.5) * Math.PI * 2;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);

      // Base cranium dimensions (in meters: ~18.5cm wide, ~22.5cm tall, ~21cm deep)
      let rx = 0.089;
      let ry = 0.114;
      let rz = 0.102;

      // Taper lower jaw & chin organically
      if (v < 0.45) {
        const jawT = (0.45 - v) / 0.45;
        rx *= 1 - jawT * 0.28;
        rz *= 1 - jawT * 0.16;
      }

      let x = rx * sinPhi * sinTheta;
      let y = ry * cosPhi + 0.105; // Pivot near upper neck
      let z = rz * sinPhi * cosTheta;

      // Front facial sculpting (cosTheta > 0)
      if (cosTheta > 0) {
        const frontFactor = Math.max(0, cosTheta);

        // Flatten face plane slightly vs sphere
        z *= 0.95;

        // Brow ridge prominence around v = 0.58..0.63
        const browBell = Math.exp(-Math.pow((v - 0.60) / 0.045, 2)) * Math.exp(-Math.pow(theta / 0.58, 2));
        z += browBell * 0.0085;

        // Eye sockets gentle recess around v = 0.53, theta = +-0.29
        const leftEyeSocket =
          Math.exp(-Math.pow((v - 0.535) / 0.042, 2)) * Math.exp(-Math.pow((theta - 0.30) / 0.15, 2));
        const rightEyeSocket =
          Math.exp(-Math.pow((v - 0.535) / 0.042, 2)) * Math.exp(-Math.pow((theta + 0.30) / 0.15, 2));
        z -= (leftEyeSocket + rightEyeSocket) * 0.008;

        // Cheekbones around v = 0.46, theta = +-0.42
        const cheek =
          Math.exp(-Math.pow((v - 0.46) / 0.065, 2)) *
          (Math.exp(-Math.pow((theta - 0.44) / 0.22, 2)) + Math.exp(-Math.pow((theta + 0.44) / 0.22, 2)));
        x += Math.sign(theta) * cheek * 0.0045;
        z += cheek * 0.0045;

        // Sculpted 3D Nose bridge & tip (theta near 0, v = 0.41..0.56)
        const noseBridge =
          Math.exp(-Math.pow((v - 0.48) / 0.075, 2)) * Math.exp(-Math.pow(theta / 0.105, 2));
        const noseTip =
          Math.exp(-Math.pow((v - 0.425) / 0.035, 2)) * Math.exp(-Math.pow(theta / 0.13, 2));
        z += noseBridge * 0.014 + noseTip * 0.012;

        // Subtle lips & philtrum around v = 0.335
        const lips =
          Math.exp(-Math.pow((v - 0.338) / 0.032, 2)) * Math.exp(-Math.pow(theta / 0.19, 2));
        z += lips * 0.0065;

        // Chin prominence around v = 0.20
        const chin =
          Math.exp(-Math.pow((v - 0.21) / 0.055, 2)) * Math.exp(-Math.pow(theta / 0.22, 2));
        z += chin * 0.0075 * frontFactor;
        y -= chin * 0.004;
      } else {
        // Occipital back-of-skull curve
        const occip = Math.exp(-Math.pow((v - 0.58) / 0.18, 2)) * Math.abs(cosTheta);
        z -= occip * 0.008;
      }

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = lonSegs + 1;
  for (let lat = 0; lat < latSegs; lat++) {
    for (let lon = 0; lon < lonSegs; lon++) {
      const a = lat * stride + lon;
      const b = a + stride;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, c, b);
      indices.push(c, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/* ------------------------------------------------------------------ */
/*  GLB CHARACTER TUNING (edit these numbers if anything looks off)    */
/* ------------------------------------------------------------------ */

/** Speed (m/s) at which the supplied "Walk" clip looks natural (no foot sliding). */
const GLB_WALK_CLIP_SPEED = 1.45;

/**
 * Typing alignment. While seated, the avatar is auto-shifted so that its wrists
 * rest at this WORLD height / depth (desk top + laptop keyboard).
 *  - TYPING_SURFACE_Y : height of wrists above floor (desk top ~0.75 + laptop keys ~0.03 + wrist)
 *  - TYPING_WRIST_Z   : world Z of the keyboard (desk front edge is z = -1.42, avatar faces -Z)
 * If hands are still low -> increase TYPING_SURFACE_Y. If hands are too far / too close -> change TYPING_WRIST_Z.
 */
const TYPING_SURFACE_Y = 0.82;
const TYPING_WRIST_Z = -1.55;
const GLB_AUTO_FIT_SEAT = true;

/** Extra manual nudge while seated (metres, avatar-local: y = up, z = toward desk). */
const GLB_SEAT_MANUAL_OFFSET = new THREE.Vector3(0, 0, 0);

/** Small forward body lean (radians) at the middle of stand-up / sit-down. */
const GLB_STAND_LEAN = 0.08;
const GLB_HIP_PIVOT_Y = 0.95;

/** Relaxed hands: fingers loosely curled & together, arms slightly closer to the body. */
const GLB_RELAX_POSE = true;
const GLB_RELAX_FINGERS = true; // set false to leave fingers exactly as animated
const GLB_RELAX_ARMS = true;
/** If fingers bend BACKWARDS instead of curling, change this to -1. */
const GLB_FINGER_CURL_DIR = -1;
const GLB_FINGER_CURL = [0.48, 0.68, 0.48]; // radians for proximal / middle / distal joints
const GLB_FINGER_ADDUCT = 0.16; // pulls splayed fingers together
const GLB_ARM_ADDUCT = 0.14; // arms hang a little closer to the body

interface RelaxOp {
  axis: THREE.Vector3;
  angle: number;
  group: 'finger' | 'arm';
}
interface RelaxEntry {
  bone: THREE.Bone;
  pre: THREE.Quaternion;
  ops: RelaxOp[];
}

function fingerKind(name: string): 'thumb' | 'index' | 'middle' | 'ring' | 'pinky' | null {
  const n = name.toLowerCase();
  if (n.includes('meta')) return null;
  if (n.includes('thumb')) return 'thumb';
  if (n.includes('index')) return 'index';
  if (n.includes('middle')) return 'middle';
  if (n.includes('ring')) return 'ring';
  if (n.includes('pinky') || n.includes('little')) return 'pinky';
  return null;
}

function smooth01(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

export class NiyasAvatar {
  public readonly root = new THREE.Group();
  private readonly proceduralGroup = new THREE.Group();
  private customGlbGroup: THREE.Group | null = null;
  private customGlbScene: THREE.Group | null = null;
  private customMixer: THREE.AnimationMixer | null = null;
  private customActions = new Map<string, THREE.AnimationAction>();
  private glbClips: {
    idle: THREE.AnimationAction | null;
    walk: THREE.AnimationAction | null;
    sit: THREE.AnimationAction | null;
    type: THREE.AnimationAction | null;
  } = { idle: null, walk: null, sit: null, type: null };
  private glbWeights = new Map<THREE.AnimationAction, number>();
  private glbWeightsReady = false;
  private glbBasePos = new THREE.Vector3();
  private glbSeatOffset = new THREE.Vector3();
  private glbLean = 0;
  private relaxEntries: RelaxEntry[] = [];
  private sitStartPos = new THREE.Vector3(0, 0, -1.19);
  private glbWalkClipSpeed = GLB_WALK_CLIP_SPEED;
  private chairBaseY: number | null = null;

  /** 0 = standing, 1 = fully seated (drives clip blending, seat offset & chair height). */
  private sitAmount = 1;
  /** 0..1 progress through standing_up / sitting_down. */
  private transitionProgress = 0;

  // Articulated anatomical hierarchy
  private readonly pelvis = new THREE.Group();
  private readonly spine = new THREE.Group();
  private readonly chest = new THREE.Group();
  private readonly neck = new THREE.Group();
  private readonly head = new THREE.Group();

  private readonly leftShoulder = new THREE.Group();
  private readonly leftElbow = new THREE.Group();
  private readonly leftWrist = new THREE.Group();
  private readonly leftFingers = new THREE.Group();

  private readonly rightShoulder = new THREE.Group();
  private readonly rightElbow = new THREE.Group();
  private readonly rightWrist = new THREE.Group();
  private readonly rightFingers = new THREE.Group();

  private readonly leftHip = new THREE.Group();
  private readonly leftKnee = new THREE.Group();
  private readonly leftAnkle = new THREE.Group();

  private readonly rightHip = new THREE.Group();
  private readonly rightKnee = new THREE.Group();
  private readonly rightAnkle = new THREE.Group();

  private leftEyelid!: THREE.Mesh;
  private rightEyelid!: THREE.Mesh;
  private glassesGroup = new THREE.Group();
  private watchGroup = new THREE.Group();

  // Dynamic materials for live calibration
  private skinMat!: THREE.MeshStandardMaterial;
  private headFaceMat!: THREE.MeshStandardMaterial;
  private shirtMat!: THREE.MeshStandardMaterial;
  private trouserMat!: THREE.MeshStandardMaterial;

  // State machine & movement
  private state: CharacterActionState = 'sitting_typing';
  private transitionTimer = 0;
  private stridePhase = 0;
  private elapsed = 0;
  private blinkTimer = 2.4;

  public currentSpeed = 0;
  private yaw = Math.PI; // Start facing North (-Z) toward laptop & monitors
  private waypoints: THREE.Vector3[] = [];
  private finalLookTarget: THREE.Vector3 | null = null;
  private pendingSitAtDesk = false;
  private onArriveCallback: (() => void) | null = null;

  // Desk & Chair anchor coordinates
  public static readonly SEAT_POS = new THREE.Vector3(0.0, 0.0, -1.19);
  public static readonly STAND_CLEAR_POS = new THREE.Vector3(0.76, 0.0, -0.56);

  private obstacles: ObstacleBox[] = [
    // Primary Command Desk
    { minX: -1.18, maxX: 1.18, minZ: -2.48, maxZ: -1.42 },
    // South Lounge Coffee Table & Sofa
    { minX: -1.25, maxX: 1.25, minZ: 2.55, maxZ: 3.65 },
    // Northwest Bookshelf
    { minX: -3.95, maxX: -2.85, minZ: 0.15, maxZ: 2.15 },
    // East Skills & Projects Consoles
    { minX: 2.85, maxX: 4.1, minZ: -1.75, maxZ: 2.45 },
  ];

  constructor(config: AvatarAppearanceConfig) {
    this.root.name = 'MohamedNiyasAvatar';
    this.root.add(this.proceduralGroup);

    this.buildMaterials(config);
    this.buildAnatomicalRig();
    this.applyAppearance(config);

    // Start seated naturally at the computer desk working on laptop
    this.root.position.copy(NiyasAvatar.SEAT_POS);
    this.yaw = Math.PI;
    this.root.rotation.y = this.yaw;
    this.applySittingTypingPose(0, 1);
  }

  private buildMaterials(config: AvatarAppearanceConfig) {
    this.skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.skinTone),
      roughness: 0.56,
      metalness: 0.02,
    });

    const headTex = createNiyasHeadTexture(config.skinTone, config.mustacheIntensity);
    this.headFaceMat = new THREE.MeshStandardMaterial({
      map: headTex,
      roughness: 0.52,
      metalness: 0.02,
    });

    this.shirtMat = new THREE.MeshStandardMaterial({
      map: createShirtWeaveTexture(config.shirtColor),
      roughness: 0.76,
      metalness: 0.02,
    });

    this.trouserMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.trouserColor),
      roughness: 0.82,
      metalness: 0.04,
    });
  }

  public applyAppearance(config: AvatarAppearanceConfig) {
    this.skinMat.color.set(config.skinTone);
    if (this.headFaceMat.map) this.headFaceMat.map.dispose();
    this.headFaceMat.map = createNiyasHeadTexture(config.skinTone, config.mustacheIntensity);
    this.headFaceMat.needsUpdate = true;

    if (this.shirtMat.map) this.shirtMat.map.dispose();
    this.shirtMat.map = createShirtWeaveTexture(config.shirtColor);
    this.shirtMat.needsUpdate = true;

    this.trouserMat.color.set(config.trouserColor);
    this.glassesGroup.visible = config.glassesEnabled;
    this.watchGroup.visible = config.watchEnabled;
  }

  private buildAnatomicalRig() {
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x121114,
      roughness: 0.44,
      metalness: 0.08,
    });
    const shoeLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x161922,
      roughness: 0.38,
      metalness: 0.08,
    });
    const shoeSoleMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.65,
    });
    const beltMat = new THREE.MeshStandardMaterial({
      color: 0x141418,
      roughness: 0.35,
      metalness: 0.15,
    });
    const silverMetalMat = new THREE.MeshStandardMaterial({
      color: 0xdbe4ee,
      roughness: 0.16,
      metalness: 0.92,
    });
    const buttonMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.25,
      metalness: 0.1,
    });

    // 1. PELVIS & HIPS (Standing height y = 0.93m)
    this.pelvis.position.set(0, 0.93, 0);
    this.proceduralGroup.add(this.pelvis);

    const pelvisGeo = createOrganicLoftGeometry([
      { y: -0.09, rx: 0.148, rz: 0.105 },
      { y: -0.03, rx: 0.158, rz: 0.112 },
      { y: 0.04, rx: 0.152, rz: 0.106 },
      { y: 0.08, rx: 0.146, rz: 0.102 },
    ]);
    const pelvisMesh = new THREE.Mesh(pelvisGeo, this.trouserMat);
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    this.pelvis.add(pelvisMesh);

    // Leather belt + brushed metal buckle
    const beltGeo = createOrganicLoftGeometry([
      { y: 0.048, rx: 0.153, rz: 0.108 },
      { y: 0.082, rx: 0.151, rz: 0.106 },
    ], 24, false);
    const beltMesh = new THREE.Mesh(beltGeo, beltMat);
    this.pelvis.add(beltMesh);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.034, 0.014), silverMetalMat);
    buckle.position.set(0, 0.065, 0.108);
    this.pelvis.add(buckle);

    // 2. SPINE & TORSO (Button-down sky-blue shirt from reference photo)
    this.spine.position.set(0, 0.07, 0);
    this.pelvis.add(this.spine);

    this.chest.position.set(0, 0.16, 0);
    this.spine.add(this.chest);

    const lowerTorsoGeo = createOrganicLoftGeometry([
      { y: -0.02, rx: 0.149, rz: 0.104 },
      { y: 0.08, rx: 0.154, rz: 0.108 },
      { y: 0.19, rx: 0.168, rz: 0.116 },
    ]);
    const lowerTorso = new THREE.Mesh(lowerTorsoGeo, this.shirtMat);
    lowerTorso.castShadow = true;
    lowerTorso.receiveShadow = true;
    this.spine.add(lowerTorso);

    const upperChestGeo = createOrganicLoftGeometry([
      { y: -0.02, rx: 0.166, rz: 0.115 },
      { y: 0.10, rx: 0.188, rz: 0.122, offsetZ: 0.005 },
      { y: 0.21, rx: 0.198, rz: 0.116 },
      { y: 0.265, rx: 0.155, rz: 0.092 },
      { y: 0.285, rx: 0.078, rz: 0.072 },
    ]);
    const upperChest = new THREE.Mesh(upperChestGeo, this.shirtMat);
    upperChest.castShadow = true;
    upperChest.receiveShadow = true;
    this.chest.add(upperChest);

    // Shirt front placket, pearlescent buttons, V-neck skin & folded collar lapels + left pocket
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.42, 0.008), this.shirtMat);
    placket.position.set(0, 0.03, 0.119);
    placket.rotation.x = -0.03;
    this.chest.add(placket);

    for (let b = 0; b < 4; b++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 12), buttonMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 0.16 - b * 0.085, 0.124);
      this.chest.add(btn);
    }

    // Left breast pocket (matching his sky-blue shirt in the photo!)
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.078, 0.006), this.shirtMat);
    pocket.position.set(0.088, 0.115, 0.118);
    pocket.rotation.y = 0.22;
    this.chest.add(pocket);

    // V-neck collarbone skin wedge
    const vNeck = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.09, 12), this.skinMat);
    vNeck.rotation.x = Math.PI;
    vNeck.scale.set(0.85, 1, 0.55);
    vNeck.position.set(0, 0.248, 0.082);
    this.chest.add(vNeck);

    // Crisp Shirt Collar Band & Spread Collar Points
    const collarBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.076, 0.042, 24, 1, true, -Math.PI * 0.82, Math.PI * 1.64),
      this.shirtMat
    );
    collarBand.rotation.y = Math.PI; // Open slightly in front (+Z)
    collarBand.position.set(0, 0.288, -0.004);
    this.chest.add(collarBand);

    const leftLapel = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.052, 0.008), this.shirtMat);
    leftLapel.position.set(0.042, 0.268, 0.068);
    leftLapel.rotation.set(0.32, 0.42, -0.36);
    this.chest.add(leftLapel);

    const rightLapel = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.052, 0.008), this.shirtMat);
    rightLapel.position.set(-0.042, 0.268, 0.068);
    rightLapel.rotation.set(0.32, -0.42, 0.36);
    this.chest.add(rightLapel);

    // 3. NECK & SCULPTED HEAD OF MOHAMED NIYAS
    this.neck.position.set(0, 0.275, -0.004);
    this.chest.add(this.neck);

    const neckGeo = createOrganicLoftGeometry([
      { y: -0.01, rx: 0.058, rz: 0.058 },
      { y: 0.045, rx: 0.053, rz: 0.054 },
      { y: 0.095, rx: 0.051, rz: 0.052 },
    ]);
    const neckMesh = new THREE.Mesh(neckGeo, this.skinMat);
    neckMesh.castShadow = true;
    this.neck.add(neckMesh);

    this.head.position.set(0, 0.072, 0.006);
    this.neck.add(this.head);

    const headGeo = createSculptedHeadGeometry();
    const headMesh = new THREE.Mesh(headGeo, this.headFaceMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    this.head.add(headMesh);

    // Sculpted Ears
    const buildEar = (side: number) => {
      const earGroup = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 14), this.skinMat);
      outer.scale.set(0.36, 1.15, 0.68);
      earGroup.add(outer);
      earGroup.position.set(side * 0.088, 0.106, -0.006);
      earGroup.rotation.y = side * -0.18;
      earGroup.rotation.z = side * -0.08;
      return earGroup;
    };
    this.head.add(buildEar(1));
    this.head.add(buildEar(-1));

    // Realistic Eyes with Sclera, Dark Brown Iris, Pupil, Specular Catchlight & Blinking Eyelids
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x26150d, roughness: 0.18 });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const buildEye = (side: number) => {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(side * 0.031, 0.118, 0.085);

      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 16, 16), scleraMat);
      eyeball.scale.set(1.05, 0.88, 0.85);
      eyeGrp.add(eyeball);

      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0066, 16), irisMat);
      iris.position.set(0, 0, 0.0108);
      eyeGrp.add(iris);

      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.0032, 12), pupilMat);
      pupil.position.set(0, 0, 0.0111);
      eyeGrp.add(pupil);

      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.0014, 8), catchlightMat);
      glint.position.set(0.0022, 0.0022, 0.0114);
      eyeGrp.add(glint);

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.0134, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
        this.skinMat
      );
      lid.scale.set(1.06, 0.9, 0.88);
      lid.rotation.x = -0.32; // Open resting angle
      eyeGrp.add(lid);

      return { eyeGrp, lid };
    };

    const leftEye = buildEye(1);
    const rightEye = buildEye(-1);
    this.leftEyelid = leftEye.lid;
    this.rightEyelid = rightEye.lid;
    this.head.add(leftEye.eyeGrp, rightEye.eyeGrp);

    // SIGNATURE RIMLESS RECTANGULAR SILVER EYEGLASSES (matching Mohamed Niyas's reference photo)
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.05,
      reflectivity: 0.95,
      clearcoat: 1.0,
    });
    const frameMetalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.18,
      metalness: 0.94,
    });
    const templeTipMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.3,
    });

    const buildLensAssembly = (side: number) => {
      const grp = new THREE.Group();
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.041, 0.025, 0.0022), lensMat);
      grp.add(lens);

      // Subtle rimless top bar & outer pin mounts
      const topAccent = new THREE.Mesh(new THREE.BoxGeometry(0.041, 0.0016, 0.0028), frameMetalMat);
      topAccent.position.y = 0.0124;
      grp.add(topAccent);

      const pinInner = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.0022, 0.0035), frameMetalMat);
      pinInner.position.set(-side * 0.018, 0.003, 0.001);
      grp.add(pinInner);

      const pinOuter = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.0025, 0.004), frameMetalMat);
      pinOuter.position.set(side * 0.0205, 0.004, 0);
      grp.add(pinOuter);

      grp.position.set(side * 0.032, 0.117, 0.104);
      grp.rotation.y = side * -0.06;
      return grp;
    };

    this.glassesGroup.add(buildLensAssembly(1));
    this.glassesGroup.add(buildLensAssembly(-1));

    // Thin silver nose bridge
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.022, 8), frameMetalMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.120, 0.105);
    this.glassesGroup.add(bridge);

    // Sleek metallic temples extending back to ears
    [-1, 1].forEach((side) => {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.0026, 0.098), frameMetalMat);
      temple.position.set(side * 0.055, 0.121, 0.054);
      temple.rotation.y = side * -0.06;
      this.glassesGroup.add(temple);

      const earHook = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.0035, 0.028), templeTipMat);
      earHook.position.set(side * 0.086, 0.116, -0.002);
      earHook.rotation.x = 0.35;
      this.glassesGroup.add(earHook);
    });
    this.head.add(this.glassesGroup);

    // SIGNATURE TAPERED & SWEPT TEXTURED BLACK HAIRSTYLE (matching photo!)
    const hairParts: THREE.BufferGeometry[] = [];

    // Tapered cranial hair cap covering back, crown, and upper temples
    const capGeo = new THREE.SphereGeometry(0.094, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58);
    capGeo.scale(1.01, 1.12, 1.11);
    capGeo.rotateX(-0.28);
    capGeo.translate(0, 0.126, -0.012);
    hairParts.push(capGeo);

    // Volumetric swept-right textured top locks & quiff fringe (note: character's right is -X, viewer's right is +X;
    // in the photo, his hair sweeps slightly toward viewer's right / character's left +X with forward texture!)
    for (let i = 0; i < 18; i++) {
      const t = i / 17; // 0 to 1 across crown
      const lockGeo = new THREE.SphereGeometry(0.032, 14, 10);
      lockGeo.scale(0.68, 0.46, 1.55);
      const lx = -0.058 + t * 0.118;
      const ly = 0.214 + Math.sin(t * Math.PI) * 0.018 + (i % 3) * 0.003;
      const lz = 0.035 + Math.sin(t * Math.PI * 0.85) * 0.036 - (i % 2) * 0.014;
      lockGeo.rotateY(0.32 - t * 0.18);
      lockGeo.rotateX(0.18);
      lockGeo.rotateZ(-0.14);
      lockGeo.translate(lx, ly, lz);
      hairParts.push(lockGeo);
    }

    // Extra crown fullness locks
    for (let k = 0; k < 10; k++) {
      const crownLock = new THREE.SphereGeometry(0.036, 12, 10);
      crownLock.scale(0.85, 0.45, 1.35);
      const angle = (k / 10) * Math.PI * 1.4 - Math.PI * 0.7;
      crownLock.rotateY(angle * 0.4);
      crownLock.translate(Math.sin(angle) * 0.045, 0.216, -0.02 + Math.cos(angle) * 0.035);
      hairParts.push(crownLock);
    }

    const mergedHair = mergeGeometries(hairParts, false);
    const hairMesh = new THREE.Mesh(mergedHair, hairMat);
    hairMesh.castShadow = true;
    this.head.add(hairMesh);

    // 4. ARMS WITH ROLLED SKY-BLUE SLEEVES, LEFT WRISTWATCH & ARTICULATED HANDS
    const buildArm = (isLeft: boolean) => {
      const side = isLeft ? 1 : -1;
      const shoulder = isLeft ? this.leftShoulder : this.rightShoulder;
      const elbow = isLeft ? this.leftElbow : this.rightElbow;
      const wrist = isLeft ? this.leftWrist : this.rightWrist;
      const fingers = isLeft ? this.leftFingers : this.rightFingers;

      shoulder.position.set(side * 0.195, 0.225, -0.005);
      this.chest.add(shoulder);

      // Upper arm dressed in sky-blue shirt sleeve down to elbow
      const upperArmGeo = createOrganicLoftGeometry([
        { y: -0.275, rx: 0.044, rz: 0.044 },
        { y: -0.14, rx: 0.049, rz: 0.049 },
        { y: -0.02, rx: 0.056, rz: 0.055 },
        { y: 0.025, rx: 0.052, rz: 0.052 },
      ]);
      const upperArmMesh = new THREE.Mesh(upperArmGeo, this.shirtMat);
      upperArmMesh.castShadow = true;
      shoulder.add(upperArmMesh);

      // Elbow joint
      elbow.position.set(0, -0.275, 0);
      shoulder.add(elbow);

      // Rolled shirt cuff at upper forearm (signature look in photo!)
      const rolledCuffGeo = createOrganicLoftGeometry([
        { y: -0.065, rx: 0.047, rz: 0.047 },
        { y: -0.03, rx: 0.050, rz: 0.050 },
        { y: 0.01, rx: 0.046, rz: 0.046 },
      ]);
      const rolledCuff = new THREE.Mesh(rolledCuffGeo, this.shirtMat);
      rolledCuff.castShadow = true;
      elbow.add(rolledCuff);

      // Bare medium-brown forearm tapering cleanly to wrist
      const forearmGeo = createOrganicLoftGeometry([
        { y: -0.245, rx: 0.028, rz: 0.025 },
        { y: -0.15, rx: 0.036, rz: 0.034 },
        { y: -0.055, rx: 0.041, rz: 0.040 },
      ]);
      const forearmMesh = new THREE.Mesh(forearmGeo, this.skinMat);
      forearmMesh.castShadow = true;
      elbow.add(forearmMesh);

      // Black Sport Chronograph Watch on LEFT wrist (exact match to reference photo!)
      if (isLeft) {
        const strapMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.45, metalness: 0.2 });
        const caseMat = new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.22, metalness: 0.85 });
        const dialMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.15, metalness: 0.5 });

        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.030, 0.020, 20), strapMat);
        strap.scale.set(1.05, 1, 0.92);
        this.watchGroup.add(strap);

        const watchCase = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.009, 20), caseMat);
        watchCase.rotation.x = Math.PI / 2;
        watchCase.position.set(0, 0, 0.026);
        this.watchGroup.add(watchCase);

        const watchDial = new THREE.Mesh(new THREE.CircleGeometry(0.015, 18), dialMat);
        watchDial.position.set(0, 0, 0.031);
        this.watchGroup.add(watchDial);

        this.watchGroup.position.set(0, -0.225, 0);
        elbow.add(this.watchGroup);
      }

      // Wrist & Sculpted Hand + Articulated Fingers
      wrist.position.set(0, -0.248, 0);
      elbow.add(wrist);

      const palmGeo = createOrganicLoftGeometry([
        { y: -0.072, rx: 0.036, rz: 0.013 },
        { y: -0.035, rx: 0.038, rz: 0.015 },
        { y: 0.005, rx: 0.029, rz: 0.018 },
      ]);
      const palm = new THREE.Mesh(palmGeo, this.skinMat);
      palm.castShadow = true;
      wrist.add(palm);

      // Thumb
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.034, 6, 10), this.skinMat);
      thumb.position.set(-side * 0.034, -0.038, 0.012);
      thumb.rotation.z = -side * 0.48;
      thumb.rotation.x = -0.25;
      wrist.add(thumb);

      // Articulated 4-finger group for typing & natural curl
      fingers.position.set(0, -0.070, 0);
      wrist.add(fingers);

      const fingerLengths = [0.038, 0.043, 0.040, 0.032];
      const fingerOffsets = [-0.024, -0.008, 0.008, 0.023];
      for (let f = 0; f < 4; f++) {
        const fMesh = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.0062, fingerLengths[f], 6, 10),
          this.skinMat
        );
        fMesh.position.set(side * fingerOffsets[f], -fingerLengths[f] * 0.52, 0);
        fingers.add(fMesh);
      }
    };

    buildArm(true);
    buildArm(false);

    // 5. LEGS & SMART FOOTWEAR (Standing hip at y = 0.93m -> sole at y = 0.00m)
    const buildLeg = (isLeft: boolean) => {
      const side = isLeft ? 1 : -1;
      const hip = isLeft ? this.leftHip : this.rightHip;
      const knee = isLeft ? this.leftKnee : this.rightKnee;
      const ankle = isLeft ? this.leftAnkle : this.rightAnkle;

      hip.position.set(side * 0.092, -0.04, 0);
      this.pelvis.add(hip);

      // Anatomically tapered thigh (length = 0.42m)
      const thighGeo = createOrganicLoftGeometry([
        { y: -0.42, rx: 0.056, rz: 0.058 },
        { y: -0.22, rx: 0.068, rz: 0.070 },
        { y: -0.04, rx: 0.078, rz: 0.080 },
        { y: 0.03, rx: 0.074, rz: 0.075 },
      ]);
      const thighMesh = new THREE.Mesh(thighGeo, this.trouserMat);
      thighMesh.castShadow = true;
      thighMesh.receiveShadow = true;
      hip.add(thighMesh);

      // Knee joint
      knee.position.set(0, -0.42, 0);
      hip.add(knee);

      // Tapered calf / trouser leg (length = 0.40m)
      const calfGeo = createOrganicLoftGeometry([
        { y: -0.395, rx: 0.043, rz: 0.046 },
        { y: -0.20, rx: 0.054, rz: 0.057, offsetZ: -0.004 },
        { y: -0.03, rx: 0.056, rz: 0.058 },
        { y: 0.02, rx: 0.055, rz: 0.056 },
      ]);
      const calfMesh = new THREE.Mesh(calfGeo, this.trouserMat);
      calfMesh.castShadow = true;
      calfMesh.receiveShadow = true;
      knee.add(calfMesh);

      // Ankle & Smart Leather Sneaker (height = 0.07m -> total leg 0.04 + 0.42 + 0.40 + 0.07 = 0.93m = exact floor!)
      ankle.position.set(0, -0.40, 0);
      knee.add(ankle);

      const shoeUpperGeo = createOrganicLoftGeometry([
        { y: -0.052, rx: 0.048, rz: 0.118, offsetZ: 0.045 },
        { y: -0.025, rx: 0.046, rz: 0.112, offsetZ: 0.042 },
        { y: 0.008, rx: 0.041, rz: 0.062, offsetZ: 0.008 },
      ]);
      const shoeUpper = new THREE.Mesh(shoeUpperGeo, shoeLeatherMat);
      shoeUpper.castShadow = true;
      shoeUpper.receiveShadow = true;
      ankle.add(shoeUpper);

      const soleGeo = createOrganicLoftGeometry([
        { y: -0.070, rx: 0.050, rz: 0.122, offsetZ: 0.046 },
        { y: -0.050, rx: 0.049, rz: 0.120, offsetZ: 0.046 },
      ]);
      const sole = new THREE.Mesh(soleGeo, shoeSoleMat);
      sole.castShadow = true;
      sole.receiveShadow = true;
      ankle.add(sole);
    };

    buildLeg(true);
    buildLeg(false);
  }

  public setCustomGlbModel(
    gltfScene: THREE.Group | null,
    animations: THREE.AnimationClip[] = []
  ) {
    this.disposeCustomGlb();

    if (!gltfScene) {
      this.proceduralGroup.visible = true;
      return;
    }

    // Keep the GLB's authored Armature transform intact. Normalize only through
    // a parent wrapper so the skinned mesh and inverse-bind matrices remain valid.
    gltfScene.updateMatrixWorld(true);
    const sourceBounds = new THREE.Box3().setFromObject(gltfScene);
    const sourceSize = new THREE.Vector3();
    const sourceCenter = new THREE.Vector3();
    sourceBounds.getSize(sourceSize);
    sourceBounds.getCenter(sourceCenter);

    if (!Number.isFinite(sourceSize.y) || sourceSize.y <= 0.001) {
      throw new Error('The supplied GLB has invalid or empty model bounds.');
    }

    const modelWrapper = new THREE.Group();
    modelWrapper.name = 'RealisticCharacterPlacement';
    const scale = 1.74 / sourceSize.y;
    modelWrapper.scale.setScalar(scale);
    modelWrapper.position.set(
      -sourceCenter.x * scale,
      -sourceBounds.min.y * scale,
      -sourceCenter.z * scale
    );
    modelWrapper.add(gltfScene);

    gltfScene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) mesh.frustumCulled = false;
      }
    });

    this.customGlbGroup = modelWrapper;
    this.customGlbScene = gltfScene;
    this.glbBasePos.copy(modelWrapper.position);
    this.customMixer = new THREE.AnimationMixer(gltfScene);
    this.customActions.clear();
    this.glbWeights.clear();

    // All clips run continuously and are mixed by WEIGHT (no reset / restart on state change).
    // This is what removes the "walk restarting again" look and gives smooth sit<->stand blends.
    this.glbWalkClipSpeed = GLB_WALK_CLIP_SPEED;
    modelWrapper.updateMatrixWorld(true);
    for (const clip of animations) {
      // Fix walk/idle clips that drift forward (root motion) or "pop" at the loop seam.
      const lname = clip.name.trim().toLowerCase();
      const isWalk = lname.includes('walk');
      const isIdle = lname.includes('idle') && !lname.includes('sit');
      if (isWalk || isIdle) {
        const rootSpeed = this.prepareLoopClip(gltfScene, clip);
        if (isWalk && rootSpeed > 0.2) {
          this.glbWalkClipSpeed = THREE.MathUtils.clamp(rootSpeed, 0.5, 3.5);
        }
      }
    }
    for (const clip of animations) {
      const action = this.customMixer.clipAction(clip);
      action.enabled = true;
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = false;
      action.setEffectiveWeight(0);
      action.play();
      this.customActions.set(clip.name.trim().toLowerCase(), action);
    }
    this.resolveGlbClips();

    this.proceduralGroup.visible = false;
    this.root.add(modelWrapper);

    this.calibrateGlbSeat();
    this.calibrateRelaxedPose();

    this.glbWeightsReady = false;
    this.updateGlbWeights(0);
    this.customMixer.update(0);
    this.applyGlbPlacement(0);
  }

  /**
   * 1) Removes forward "root motion" from the hips track (that is what makes a walk look like it
   *    keeps stepping back and starting again, because the body slides ahead and then snaps back
   *    at every loop). Returns the stride speed (m/s) that root motion had, 0 if clip is in-place.
   * 2) Spreads any difference between the last and first frame over the end of the clip so the
   *    loop seam does not pop.
   */
  private prepareLoopClip(scene: THREE.Object3D, clip: THREE.AnimationClip): number {
    const duration = clip.duration;
    if (!(duration > 0.05)) return 0;

    const wPos = new THREE.Vector3();
    const wQuat = new THREE.Quaternion();
    const wScl = new THREE.Vector3();

    let bestTrack: THREE.KeyframeTrack | null = null;
    let bestDrift = 0;
    for (const track of clip.tracks) {
      if (!track.name.endsWith('.position') || track.times.length < 2) continue;
      const parsed = THREE.PropertyBinding.parseTrackName(track.name);
      const node: THREE.Object3D | undefined =
        scene.getObjectByName(parsed.nodeName) ??
        (THREE.PropertyBinding.findNode(scene, parsed.nodeName) as THREE.Object3D | undefined);
      if (!node) continue;
      const n = track.times.length;
      const v = track.values;
      const d = new THREE.Vector3(
        v[(n - 1) * 3] - v[0],
        v[(n - 1) * 3 + 1] - v[1],
        v[(n - 1) * 3 + 2] - v[2]
      );
      (node.parent ?? scene).matrixWorld.decompose(wPos, wQuat, wScl);
      d.multiply(wScl).applyQuaternion(wQuat);
      const horizontal = Math.hypot(d.x, d.z);
      if (horizontal > bestDrift) {
        bestDrift = horizontal;
        bestTrack = track;
      }
    }

    let rootSpeed = 0;
    if (bestTrack && bestDrift > 0.05) {
      const times = bestTrack.times;
      const v = bestTrack.values;
      const n = times.length;
      const span = Math.max(1e-6, times[n - 1] - times[0]);
      const dx = v[(n - 1) * 3] - v[0];
      const dy = v[(n - 1) * 3 + 1] - v[1];
      const dz = v[(n - 1) * 3 + 2] - v[2];
      for (let i = 0; i < n; i++) {
        const f = (times[i] - times[0]) / span;
        v[i * 3] -= dx * f;
        v[i * 3 + 1] -= dy * f;
        v[i * 3 + 2] -= dz * f;
      }
      rootSpeed = bestDrift / duration;
    }

    // Loop-seam correction for every track.
    const qFirst = new THREE.Quaternion();
    const qLast = new THREE.Quaternion();
    const qCorr = new THREE.Quaternion();
    const qPart = new THREE.Quaternion();
    const qKey = new THREE.Quaternion();
    for (const track of clip.tracks) {
      const n = track.times.length;
      if (n < 4) continue;
      const times = track.times;
      const v = track.values;
      const size = track.getValueSize();
      const span = Math.max(1e-6, times[n - 1] - times[0]);
      const isQuat = track.name.endsWith('.quaternion') && size === 4;

      if (isQuat) {
        qFirst.fromArray(v, 0);
        qLast.fromArray(v, (n - 1) * 4);
        qCorr.copy(qLast).invert().premultiply(qFirst);
        if (qCorr.angleTo(new THREE.Quaternion()) < 0.002) continue;
        for (let i = 1; i < n; i++) {
          const w = smooth01(((times[i] - times[0]) / span - 0.8) / 0.2);
          if (w <= 0) continue;
          qKey.fromArray(v, i * 4);
          qPart.set(0, 0, 0, 1).slerp(qCorr, w);
          qKey.premultiply(qPart).normalize();
          qKey.toArray(v, i * 4);
        }
      } else {
        let maxDiff = 0;
        for (let c = 0; c < size; c++) maxDiff = Math.max(maxDiff, Math.abs(v[c] - v[(n - 1) * size + c]));
        if (maxDiff < 1e-4) continue;
        const diff: number[] = [];
        for (let c = 0; c < size; c++) diff.push(v[c] - v[(n - 1) * size + c]);
        for (let i = 1; i < n; i++) {
          const w = smooth01(((times[i] - times[0]) / span - 0.8) / 0.2);
          if (w <= 0) continue;
          for (let c = 0; c < size; c++) v[i * size + c] += diff[c] * w;
        }
      }
    }
    return rootSpeed;
  }

  private disposeCustomGlb() {
    if (this.customMixer) {
      this.customMixer.stopAllAction();
      if (this.customGlbScene) this.customMixer.uncacheRoot(this.customGlbScene);
    }
    this.customMixer = null;
    this.customActions.clear();
    this.glbWeights.clear();
    this.glbWeightsReady = false;
    this.glbClips = { idle: null, walk: null, sit: null, type: null };
    this.glbSeatOffset.set(0, 0, 0);
    this.glbLean = 0;
    this.relaxEntries = [];

    if (this.customGlbGroup) {
      this.root.remove(this.customGlbGroup);
      this.customGlbGroup.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const material of materials) {
          for (const value of Object.values(material)) {
            if ((value as THREE.Texture | undefined)?.isTexture) {
              (value as THREE.Texture).dispose();
            }
          }
          material.dispose();
        }
      });
    }
    this.customGlbGroup = null;
    this.customGlbScene = null;
  }

  /** Map the four roles (idle / walk / sit / type) onto whatever clips the GLB really has. */
  private resolveGlbClips() {
    const entries = [...this.customActions.entries()];
    const exactOrFind = (exact: string, pred: (name: string) => boolean) =>
      this.customActions.get(exact) ?? entries.find(([name]) => pred(name))?.[1] ?? null;

    const first = entries.length > 0 ? entries[0][1] : null;
    const idle = exactOrFind('idle', (n) => n.includes('idle') && !n.includes('sit')) ?? first;
    const walk = exactOrFind('walk', (n) => n.includes('walk')) ?? idle;
    const sit = exactOrFind('sitidle', (n) => n.includes('sit')) ?? exactOrFind('type', (n) => n.includes('typ')) ?? idle;
    const type = exactOrFind('type', (n) => n.includes('typ')) ?? sit;
    this.glbClips = { idle, walk, sit, type };
  }

  private findWristBones(): THREE.Bone[] {
    const bones: THREE.Bone[] = [];
    if (!this.customGlbScene) return bones;
    this.customGlbScene.traverse((obj) => {
      if (!(obj as THREE.Bone).isBone) return;
      const n = obj.name.toLowerCase();
      if (!(n.includes('hand') || n.includes('wrist'))) return;
      if (/thumb|index|middle|ring|pinky|little|finger/.test(n)) return;
      bones.push(obj as THREE.Bone);
    });
    return bones;
  }

  /**
   * Measures where the wrists are in the "Type" clip and works out how much the seated avatar
   * must move (up / toward the desk) so the hands rest on the laptop keyboard instead of
   * under the table. Runs once when the model is loaded.
   */
  private calibrateGlbSeat() {
    this.glbSeatOffset.copy(GLB_SEAT_MANUAL_OFFSET);
    const typeAction = this.glbClips.type;
    if (!GLB_AUTO_FIT_SEAT || !this.customMixer || !this.customGlbGroup || !typeAction) return;

    const wrists = this.findWristBones();
    if (wrists.length === 0) return;

    // Pose the skeleton with ONLY the typing clip.
    for (const action of this.customActions.values()) {
      action.setEffectiveWeight(action === typeAction ? 1 : 0);
    }
    typeAction.time = Math.min(0.4, typeAction.getClip().duration * 0.25);
    this.customMixer.update(0);
    this.root.updateWorldMatrix(true, true);

    const mid = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    for (const wrist of wrists) {
      wrist.getWorldPosition(tmp);
      this.root.worldToLocal(tmp);
      mid.add(tmp);
    }
    mid.multiplyScalar(1 / wrists.length);

    // Target in avatar-local space (avatar sits at SEAT_POS facing -Z).
    const targetY = TYPING_SURFACE_Y;
    const targetZ = NiyasAvatar.SEAT_POS.z - TYPING_WRIST_Z;

    const dy = THREE.MathUtils.clamp(targetY - mid.y, -0.3, 0.3);
    const dz = THREE.MathUtils.clamp(targetZ - mid.z, -0.4, 0.4);
    if (Number.isFinite(dy) && Number.isFinite(dz)) {
      this.glbSeatOffset.set(GLB_SEAT_MANUAL_OFFSET.x, dy + GLB_SEAT_MANUAL_OFFSET.y, dz + GLB_SEAT_MANUAL_OFFSET.z);
    }
  }

  /**
   * Finds how each finger / upper-arm bone must rotate (in ITS OWN local axes, whatever the rig
   * uses) to curl the fingers into the palm, bring splayed fingers together and let the arms hang
   * closer to the body. Works from the measured standing-idle pose, once at load time.
   */
  private calibrateRelaxedPose() {
    this.relaxEntries = [];
    const idle = this.glbClips.idle;
    if (!GLB_RELAX_POSE || !this.customMixer || !this.customGlbScene || !idle) return;

    for (const action of this.customActions.values()) {
      action.setEffectiveWeight(action === idle ? 1 : 0);
    }
    idle.time = 0;
    this.customMixer.update(0);
    this.root.updateWorldMatrix(true, true);

    const pos = (o: THREE.Object3D) => this.root.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
    const tmpQ = new THREE.Quaternion();
    const axes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
    const probe = (bone: THREE.Bone, target: THREE.Object3D, axis: THREE.Vector3, angle: number) => {
      const q0 = bone.quaternion.clone();
      bone.quaternion.multiply(tmpQ.setFromAxisAngle(axis, angle));
      const p = pos(target);
      bone.quaternion.copy(q0);
      return p;
    };
    const firstBoneChild = (b: THREE.Object3D) =>
      b.children.find((c) => (c as THREE.Bone).isBone) as THREE.Bone | undefined;

    const entryFor = (bone: THREE.Bone) => {
      let e = this.relaxEntries.find((x) => x.bone === bone);
      if (!e) {
        e = { bone, pre: bone.quaternion.clone(), ops: [] };
        this.relaxEntries.push(e);
      }
      return e;
    };

    const allWrists = this.findWristBones();
    const hands = allWrists.filter((b) => b.name.toLowerCase().includes('hand'));
    for (const hand of hands.length > 0 ? hands : allWrists) {
      const fingers: { bone: THREE.Bone; kind: NonNullable<ReturnType<typeof fingerKind>>; depth: number }[] = [];
      hand.traverse((o) => {
        if (o === hand || !(o as THREE.Bone).isBone) return;
        const kind = fingerKind(o.name);
        if (!kind) return;
        let depth = 0;
        let parent = o.parent;
        while (parent && parent !== hand) {
          if (fingerKind(parent.name)) depth++;
          parent = parent.parent;
        }
        fingers.push({ bone: o as THREE.Bone, kind, depth });
      });
      if (fingers.length === 0 && !GLB_RELAX_ARMS) continue;

      const handPos = pos(hand);
      const thumbBase = fingers.find((f) => f.kind === 'thumb' && f.depth === 0);
      const baseFingers = fingers.filter((f) => f.kind !== 'thumb' && f.depth === 0);
      const doFingers = GLB_RELAX_FINGERS && !!thumbBase && baseFingers.length > 0;

      // Palm normal (direction the palm faces) from finger direction x thumb direction.
      const fingerDir = new THREE.Vector3();
      for (const f of baseFingers) fingerDir.add(pos(f.bone));
      if (baseFingers.length > 0) fingerDir.multiplyScalar(1 / baseFingers.length).sub(handPos).normalize();
      const thumbDir = thumbBase ? pos(thumbBase.bone).sub(handPos).normalize() : new THREE.Vector3(1, 0, 0);
      const isLeft = handPos.x > 0; // avatar faces +Z, so its left side is +X
      const palmNormal = fingerDir.clone().cross(thumbDir).normalize();
      if (isLeft) palmNormal.negate();

      const middleBase = fingers.find((f) => f.kind === 'middle' && f.depth === 0);
      const middleTip = middleBase ? firstBoneChild(middleBase.bone) : undefined;
      const middleTipPos = middleTip ? pos(middleTip) : null;

      const curlAxisOf = new Map<THREE.Bone, { axis: THREE.Vector3; sign: number; index: number }>();

      for (const f of doFingers ? fingers : []) {
        const child = firstBoneChild(f.bone);
        let curl: { axis: THREE.Vector3; sign: number; index: number } | null = null;

        if (child) {
          const before = pos(child);
          let bestScore = 0;
          axes.forEach((axis, index) => {
            for (const sign of [1, -1]) {
              const after = probe(f.bone, child, axis, sign * 0.3);
              const score = after.sub(before).dot(palmNormal);
              if (score > bestScore) {
                bestScore = score;
                curl = { axis, sign, index };
              }
            }
          });
        } else if (f.bone.parent) {
          curl = curlAxisOf.get(f.bone.parent as THREE.Bone) ?? null;
        }
        if (!curl) continue;
        curlAxisOf.set(f.bone, curl);

        const base = GLB_FINGER_CURL[Math.min(f.depth, GLB_FINGER_CURL.length - 1)];
        const digitCurl =
          f.kind === 'thumb'
            ? 0.65
            : f.kind === 'index'
              ? 0.9
              : f.kind === 'ring'
                ? 1.06
                : f.kind === 'pinky'
                  ? 1.14
                  : 1;
        const amount = base * digitCurl;
        entryFor(f.bone).ops.push({ axis: curl.axis.clone(), angle: curl.sign * amount * GLB_FINGER_CURL_DIR, group: 'finger' });

        // Bring splayed index / ring / pinky toward the middle finger.
        if (f.depth === 0 && child && middleTipPos && f.kind !== 'thumb' && f.kind !== 'middle') {
          const before = pos(child);
          const d0 = before.distanceTo(middleTipPos);
          let bestGain = 0.0005;
          let spread: { axis: THREE.Vector3; sign: number } | null = null;
          axes.forEach((axis, index) => {
            if (index === curl!.index) return;
            for (const sign of [1, -1]) {
              const after = probe(f.bone, child, axis, sign * 0.2);
              const gain = d0 - after.distanceTo(middleTipPos);
              if (gain > bestGain) {
                bestGain = gain;
                spread = { axis, sign };
              }
            }
          });
          if (spread) {
            const sp = spread as { axis: THREE.Vector3; sign: number };
            const adduct = GLB_FINGER_ADDUCT * (f.kind === 'pinky' ? 1.4 : 1);
            entryFor(f.bone).ops.push({ axis: sp.axis.clone(), angle: sp.sign * adduct, group: 'finger' });
          }
        }
      }

      // Upper arm: hang a little closer to the body.
      let upper: THREE.Bone | null = null;
      let anc: THREE.Object3D | null = hand.parent;
      while (anc && (anc as THREE.Bone).isBone) {
        const n = anc.name.toLowerCase();
        if (n.includes('arm') && !/fore|lower|twist/.test(n)) {
          upper = anc as THREE.Bone;
          break;
        }
        anc = anc.parent;
      }
      if (upper && GLB_RELAX_ARMS) {
        const before = pos(hand);
        let bestScore = 0.002;
        let best: { axis: THREE.Vector3; sign: number } | null = null;
        for (const axis of axes) {
          for (const sign of [1, -1]) {
            const after = probe(upper, hand, axis, sign * 0.2);
            const score = Math.abs(before.x) - Math.abs(after.x) - 0.8 * Math.abs(after.z - before.z);
            if (score > bestScore) {
              bestScore = score;
              best = { axis, sign };
            }
          }
        }
        if (best) {
          entryFor(upper).ops.push({ axis: best.axis.clone(), angle: best.sign * GLB_ARM_ADDUCT, group: 'arm' });
        }
      }
    }
  }

  /** Put bones back to what the animation left them (before the mixer runs again). */
  private restoreRelaxedPose() {
    for (const e of this.relaxEntries) e.bone.quaternion.copy(e.pre);
  }

  /** Layer the relaxed finger / arm offsets on top of the animation (mostly while standing). */
  private applyRelaxedPose() {
    if (this.relaxEntries.length === 0) return;
    const standW = 1 - this.sitAmount;
    const q = new THREE.Quaternion();
    for (const e of this.relaxEntries) {
      e.pre.copy(e.bone.quaternion);
      for (const op of e.ops) {
        const w = op.group === 'arm' ? standW : 1 - 0.6 * this.sitAmount;
        if (w <= 0) continue;
        e.bone.quaternion.multiply(q.setFromAxisAngle(op.axis, op.angle * w));
      }
    }
  }

  /** Decide target weight of each clip from the state machine, then ease toward it. */
  private updateGlbWeights(dt: number) {
    if (!this.customMixer || this.customActions.size === 0) return;
    const { idle, walk, sit, type } = this.glbClips;

    const targets = new Map<THREE.AnimationAction, number>();
    const add = (action: THREE.AnimationAction | null, w: number) => {
      if (!action || w <= 0) return;
      targets.set(action, (targets.get(action) ?? 0) + w);
    };

    switch (this.state) {
      case 'sitting_typing':
        add(type, 1);
        break;
      case 'standing_up': {
        // Hands leave the keyboard first, then seated pose melts into standing idle.
        const typeShare = 1 - smooth01(this.transitionProgress / 0.3);
        add(type, this.sitAmount * typeShare);
        add(sit, this.sitAmount * (1 - typeShare));
        add(idle, 1 - this.sitAmount);
        break;
      }
      case 'sitting_down': {
        const typeShare = smooth01((this.transitionProgress - 0.75) / 0.25);
        add(type, this.sitAmount * typeShare);
        add(sit, this.sitAmount * (1 - typeShare));
        add(idle, 1 - this.sitAmount);
        break;
      }
      default: {
        // Speed-driven (no hard state flip), so the walk never "restarts".
        const walkAmt = smooth01((this.currentSpeed - 0.08) / 0.5);
        add(walk, walkAmt);
        add(idle, 1 - walkAmt);
      }
    }

    const k = this.glbWeightsReady ? 1 - Math.exp(-16 * dt) : 1;
    const next = new Map<THREE.AnimationAction, number>();
    let sum = 0;
    for (const action of this.customActions.values()) {
      const target = targets.get(action) ?? 0;
      const current = this.glbWeights.get(action) ?? target;
      const w = current + (target - current) * k;
      next.set(action, w);
      sum += w;
    }
    if (sum < 1e-4) {
      if (idle) next.set(idle, 1);
      sum = 1;
    }
    for (const [action, w] of next) {
      const nw = w / sum;
      this.glbWeights.set(action, nw);
      action.setEffectiveWeight(nw);
    }
    this.glbWeightsReady = true;

    // Match foot cadence to real movement speed.
    if (walk) {
      walk.setEffectiveTimeScale(THREE.MathUtils.clamp(this.currentSpeed / this.glbWalkClipSpeed, 0.5, 1.8));
    }
  }

  /** Seat offset (hands on laptop) + tiny forward lean during stand/sit transitions. */
  private applyGlbPlacement(dt: number) {
    if (!this.customGlbGroup) return;

    const inTransition = this.state === 'standing_up' || this.state === 'sitting_down';
    const leanTarget = inTransition ? Math.sin(this.transitionProgress * Math.PI) : 0;
    this.glbLean += (leanTarget - this.glbLean) * (dt > 0 ? 1 - Math.exp(-10 * dt) : 1);

    const angle = GLB_STAND_LEAN * this.glbLean;
    const seat = this.sitAmount;
    const py = GLB_HIP_PIVOT_Y;

    this.customGlbGroup.rotation.x = angle;
    this.customGlbGroup.position.set(
      this.glbBasePos.x + this.glbSeatOffset.x * seat,
      this.glbBasePos.y + this.glbSeatOffset.y * seat + py * (1 - Math.cos(angle)),
      this.glbBasePos.z + this.glbSeatOffset.z * seat - py * Math.sin(angle)
    );
  }

  /** Advance the imported GLB mixer once per rendered frame, after state updates. */
  public updateCustomAnimations(dt: number) {
    if (!this.customMixer) return;
    const safeDt = Math.min(dt, 0.05);
    this.updateGlbWeights(safeDt);
    this.restoreRelaxedPose();
    this.customMixer.update(safeDt);
    this.applyRelaxedPose();
    this.applyGlbPlacement(safeDt);
  }

  public dispose() {
    this.disposeCustomGlb();
  }

  public getState(): CharacterActionState {
    return this.state;
  }

  public isSeatedOrTransitioning(): boolean {
    return (
      this.state === 'sitting_typing' ||
      this.state === 'standing_up' ||
      this.state === 'sitting_down'
    );
  }

  public triggerStandUp(afterStandCallback?: () => void) {
    if (this.state === 'sitting_typing') {
      this.state = 'standing_up';
      this.transitionTimer = 0;
      this.onArriveCallback = afterStandCallback || null;
    } else if (afterStandCallback) {
      afterStandCallback();
    }
  }

  public triggerWalkToDeskAndSit() {
    if (this.state === 'sitting_typing' || this.state === 'sitting_down') return;
    this.walkToPoint(NiyasAvatar.SEAT_POS.clone(), new THREE.Vector3(0, 0.9, -2.0), true);
  }

  public walkToPoint(
    destination: THREE.Vector3,
    lookAtAfter?: THREE.Vector3,
    sitOnArrival = false,
    onArrive?: () => void
  ) {
    if (this.state === 'sitting_typing') {
      this.pendingSitAtDesk = false;
      this.triggerStandUp(() => {
        this.computeWaypointsAndWalk(destination, lookAtAfter, sitOnArrival, onArrive);
      });
      return;
    }
    if (this.state === 'standing_up' || this.state === 'sitting_down') return;
    this.computeWaypointsAndWalk(destination, lookAtAfter, sitOnArrival, onArrive);
  }

  private computeWaypointsAndWalk(
    destination: THREE.Vector3,
    lookAtAfter?: THREE.Vector3,
    sitOnArrival = false,
    onArrive?: () => void
  ) {
    const clampedDest = this.clampOutsideObstacles(destination.clone());
    this.waypoints = [];

    const cur = this.root.position;
    const SEAT = NiyasAvatar.SEAT_POS;
    const nearSeat = Math.hypot(cur.x - SEAT.x, cur.z - SEAT.z) < 0.35;

    // Just stood up from the chair: step out to the side of it first (never through the chair).
    if (nearSeat && !sitOnArrival) {
      this.waypoints.push(new THREE.Vector3(0.66, 0, SEAT.z));
    }

    // Smart waypoint around the central desk if crossing from behind desk to south studio or vice versa
    const crossesDeskZ = (cur.z < -1.2 && clampedDest.z > -1.2) || (cur.z > -1.2 && clampedDest.z < -1.2);
    if (crossesDeskZ && Math.abs(cur.x) < 1.35) {
      const sideX = clampedDest.x >= 0 ? 1.48 : -1.48;
      this.waypoints.push(new THREE.Vector3(sideX, 0, -0.85));
    }

    // Going to sit: come in beside the chair, then walk to the chair and sit.
    if (sitOnArrival && !nearSeat) {
      this.waypoints.push(new THREE.Vector3(0.66, 0, SEAT.z));
    }

    this.waypoints.push(clampedDest);
    this.finalLookTarget = lookAtAfter ? lookAtAfter.clone() : null;
    this.pendingSitAtDesk = sitOnArrival;
    this.onArriveCallback = onArrive || null;
    this.state = 'walking';
  }

  private clampOutsideObstacles(pos: THREE.Vector3): THREE.Vector3 {
    // Clamp inside studio room perimeter
    pos.x = THREE.MathUtils.clamp(pos.x, -3.55, 3.35);
    pos.z = THREE.MathUtils.clamp(pos.z, -2.85, 3.15);
    pos.y = 0;

    for (const box of this.obstacles) {
      if (pos.x > box.minX && pos.x < box.maxX && pos.z > box.minZ && pos.z < box.maxZ) {
        const dLeft = Math.abs(pos.x - box.minX);
        const dRight = Math.abs(box.maxX - pos.x);
        const dFront = Math.abs(pos.z - box.minZ);
        const dBack = Math.abs(box.maxZ - pos.z);
        const minD = Math.min(dLeft, dRight, dFront, dBack);
        if (minD === dLeft) pos.x = box.minX - 0.04;
        else if (minD === dRight) pos.x = box.maxX + 0.04;
        else if (minD === dFront) pos.z = box.minZ - 0.04;
        else pos.z = box.maxZ + 0.04;
      }
    }
    return pos;
  }

  /**
   * Main per-frame update for realistic body kinematics, walking gait, chair transitions & typing
   */
  public update(
    dt: number,
    manualMoveInput: THREE.Vector2, // x = strafe/turn world X, y = world Z movement in camera-relative space
    chairRef?: THREE.Group
  ) {
    const safeDt = Math.min(dt, 0.05);
    this.elapsed += safeDt;
    this.updateBlink(safeDt);

    const hasManualInput = manualMoveInput.lengthSq() > 0.01;

    // Raise / lower the chair together with the avatar so the seat height matches the laptop height.
    if (chairRef) {
      const baseY = this.chairBaseY ?? chairRef.position.y;
      this.chairBaseY = baseY;
      chairRef.position.y = baseY + this.glbSeatOffset.y * this.sitAmount;
    }

    // If user presses WASD / joystick while seated, smoothly stand up first!
    if (hasManualInput && this.state === 'sitting_typing') {
      this.triggerStandUp();
      return;
    }

    // Cancel auto-waypoints if user takes direct WASD control
    if (hasManualInput && (this.state === 'walking' || this.state === 'idle' || this.state === 'inspecting')) {
      this.waypoints = [];
      this.pendingSitAtDesk = false;
      this.finalLookTarget = null;
      this.state = 'walking';
    }

    if (this.state === 'sitting_typing') {
      this.currentSpeed = 0;
      this.sitAmount = 1;
      this.transitionProgress = 0;
      this.root.position.lerp(NiyasAvatar.SEAT_POS, 1 - Math.exp(-10 * safeDt));
      this.yaw = this.dampAngle(this.yaw, Math.PI, 10, safeDt);
      this.root.rotation.y = this.yaw;
      this.applySittingTypingPose(this.elapsed, 1);
      if (chairRef) {
        chairRef.position.x = THREE.MathUtils.lerp(chairRef.position.x, 0.0, 8 * safeDt);
        chairRef.position.z = THREE.MathUtils.lerp(chairRef.position.z, -1.14, 8 * safeDt);
        chairRef.rotation.y = THREE.MathUtils.lerp(chairRef.rotation.y, Math.PI, 8 * safeDt);
      }
      return;
    }

    if (this.state === 'standing_up') {
      this.transitionTimer += safeDt;
      const dur = 1.7;
      const t = THREE.MathUtils.clamp(this.transitionTimer / dur, 0, 1);
      const smooth = t * t * (3 - 2 * t);
      // Body rises straight up from the chair (0..70%), then the character is free to walk.
      const riseT = smooth01(t / 0.7);
      this.sitAmount = 1 - riseT;
      this.transitionProgress = t;

      // Push chair slightly back and step smoothly clear to right side of chair
      if (chairRef) {
        chairRef.position.z = THREE.MathUtils.lerp(-1.14, -0.92, smooth);
        chairRef.rotation.y = THREE.MathUtils.lerp(Math.PI, Math.PI - 0.38, smooth);
      }

      this.root.position.copy(NiyasAvatar.SEAT_POS); // stand straight up from the chair, no sliding
      this.yaw = this.dampAngle(this.yaw, Math.PI, 8, safeDt);
      this.root.rotation.y = this.yaw;

      this.applySitToStandBlend(1 - riseT, t);

      if (t >= 1) {
        this.state = 'idle';
        const cb = this.onArriveCallback;
        this.onArriveCallback = null;
        if (cb) cb();
      }
      return;
    }

    if (this.state === 'sitting_down') {
      this.transitionTimer += safeDt;
      const dur = 1.7;
      const t = THREE.MathUtils.clamp(this.transitionTimer / dur, 0, 1);
      const smooth = t * t * (3 - 2 * t);
      // Already at the chair: turn to face the desk, then lower into the seat (30..100%).
      const moveT = smooth01(t / 0.7);
      const lowerT = smooth01((t - 0.3) / 0.7);
      this.sitAmount = lowerT;
      this.transitionProgress = t;

      if (chairRef) {
        chairRef.position.z = THREE.MathUtils.lerp(-0.92, -1.14, smooth);
        chairRef.rotation.y = THREE.MathUtils.lerp(Math.PI - 0.35, Math.PI, smooth);
      }

      this.root.position.lerpVectors(this.sitStartPos, NiyasAvatar.SEAT_POS, moveT);
      this.yaw = this.dampAngle(this.yaw, Math.PI, 9, safeDt);
      this.root.rotation.y = this.yaw;

      this.applySitToStandBlend(lowerT, 1 - t);

      if (t >= 1) {
        this.state = 'sitting_typing';
      }
      return;
    }

    // WALKING & STANDING STATES
    this.sitAmount = 0;
    this.transitionProgress = 0;
    let desiredVel = new THREE.Vector3();

    if (hasManualInput) {
      const walkMaxSpeed = 1.85;
      desiredVel.set(manualMoveInput.x, 0, manualMoveInput.y).multiplyScalar(walkMaxSpeed);
    } else if (this.waypoints.length > 0) {
      const target = this.waypoints[0];
      const toTarget = new THREE.Vector3().subVectors(target, this.root.position);
      toTarget.y = 0;
      const dist = toTarget.length();

      if (dist < 0.09) {
        this.waypoints.shift();
        if (this.waypoints.length === 0) {
          this.currentSpeed = 0;
          if (this.pendingSitAtDesk) {
            this.pendingSitAtDesk = false;
            this.sitStartPos.copy(this.root.position);
            this.state = 'sitting_down';
            this.transitionTimer = 0;
            return;
          }
          this.state = this.finalLookTarget ? 'inspecting' : 'idle';
          const cb = this.onArriveCallback;
          this.onArriveCallback = null;
          if (cb) cb();
        }
      } else {
        const approachFactor = THREE.MathUtils.clamp(dist / 0.55, 0.35, 1.0);
        desiredVel.copy(toTarget.normalize()).multiplyScalar(1.82 * approachFactor);
      }
    }

    const targetSpeed = desiredVel.length();
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, targetSpeed, 1 - Math.exp(-10 * safeDt));

    if (this.currentSpeed > 0.06 && targetSpeed > 0.02) {
      this.state = 'walking';
      const moveDir = desiredVel.clone().normalize();
      const nextPos = this.root.position.clone().addScaledVector(moveDir, this.currentSpeed * safeDt);
      this.clampOutsideObstacles(nextPos);
      this.root.position.copy(nextPos);

      const desiredYaw = Math.atan2(moveDir.x, moveDir.z);
      this.yaw = this.dampAngle(this.yaw, desiredYaw, 9.5, safeDt);
      this.root.rotation.y = this.yaw;

      this.stridePhase += this.currentSpeed * safeDt * 3.55;
      this.applyWalkingAndIdlePose(safeDt, THREE.MathUtils.clamp(this.currentSpeed / 1.82, 0, 1));
    } else {
      if (this.state === 'walking') {
        this.state = this.finalLookTarget ? 'inspecting' : 'idle';
      }
      if (this.finalLookTarget) {
        const dx = this.finalLookTarget.x - this.root.position.x;
        const dz = this.finalLookTarget.z - this.root.position.z;
        if (dx * dx + dz * dz > 0.01) {
          this.yaw = this.dampAngle(this.yaw, Math.atan2(dx, dz), 6.5, safeDt);
          this.root.rotation.y = this.yaw;
        }
      }
      this.applyWalkingAndIdlePose(safeDt, 0);
    }
  }

  private updateBlink(dt: number) {
    this.blinkTimer -= dt;
    let lidAngle = -0.32; // Open
    if (this.blinkTimer <= 0.16 && this.blinkTimer > 0) {
      const p = Math.sin((this.blinkTimer / 0.16) * Math.PI);
      lidAngle = THREE.MathUtils.lerp(-0.32, 0.36, p);
    } else if (this.blinkTimer <= 0) {
      this.blinkTimer = 2.8 + Math.random() * 2.8;
    }
    this.leftEyelid.rotation.x = lidAngle;
    this.rightEyelid.rotation.x = lidAngle;
  }

  /**
   * Natural Developer Sitting & Typing Animation at the Desk
   */
  private applySittingTypingPose(t: number, weight: number) {
    const breath = Math.sin(t * 2.1) * 0.012;

    // Hips resting naturally on ergonomic seat cushion (y = 0.545m -> shoe soles flush at y = 0.00m)
    this.pelvis.position.set(0, THREE.MathUtils.lerp(0.93, 0.545, weight), 0);
    this.pelvis.rotation.set(-0.03 * weight, 0, 0);

    // Slight forward engaged developer posture
    this.spine.rotation.set(0.08 * weight + breath, 0, 0);
    this.chest.rotation.set(0.08 * weight + breath * 0.6, Math.sin(t * 0.55) * 0.022, 0);

    // Head subtly scanning between laptop code and dual studio monitors
    const gazeCycle = Math.sin(t * 0.65) + Math.sin(t * 0.27) * 0.7;
    this.neck.rotation.set(0.10 * weight, gazeCycle * 0.09, 0);
    this.head.rotation.set(0.07 * weight + Math.sin(t * 1.3) * 0.016, gazeCycle * 0.14, Math.sin(t * 0.5) * 0.02);

    // Thighs extend forward (+Z -> negative rotation.x), knees bend down (+rotation.x) so soles rest flat on floor!
    this.leftHip.rotation.set(-1.50 * weight, 0.07 * weight, 0.03 * weight);
    this.leftKnee.rotation.set(1.50 * weight, 0, 0);
    this.leftAnkle.rotation.set(0.0 * weight, 0, 0);

    this.rightHip.rotation.set(-1.50 * weight, -0.07 * weight, -0.03 * weight);
    this.rightKnee.rotation.set(1.50 * weight, 0, 0);
    this.rightAnkle.rotation.set(0.0 * weight, 0, 0);

    // Occasional right-hand reach to wireless mouse every ~9 seconds
    const mouseWindow = Math.sin(t * 0.68);
    const usingMouse = mouseWindow > 0.76 ? (mouseWindow - 0.76) / 0.24 : 0;

    // Left arm typing cleanly over laptop keyboard
    const lType = Math.sin(t * 13.5) * 0.032 + Math.cos(t * 8.2) * 0.02;
    this.leftShoulder.rotation.set(-0.68 * weight + lType * 0.35, -0.22 * weight, 0.09 * weight);
    this.leftElbow.rotation.set(-0.88 * weight - lType * 0.45, 0, -0.26 * weight);
    this.leftWrist.rotation.set(0.18 * weight + lType, 0, 0);
    this.leftFingers.rotation.set(0.42 + Math.sin(t * 17.0) * 0.20, 0, 0);

    // Right arm typing on laptop OR gliding wireless mouse
    const rType = (1 - usingMouse) * (Math.cos(t * 14.2) * 0.032 + Math.sin(t * 9.1) * 0.02);
    const mouseGlide = usingMouse * Math.sin(t * 3.5) * 0.045;
    this.rightShoulder.rotation.set(
      -0.68 * weight + rType * 0.35 - usingMouse * 0.05,
      0.22 * weight - usingMouse * 0.32 + mouseGlide,
      -0.09 * weight - usingMouse * 0.08
    );
    this.rightElbow.rotation.set(-0.88 * weight - rType * 0.45 + usingMouse * 0.06, 0, 0.26 * weight - usingMouse * 0.24);
    this.rightWrist.rotation.set(0.18 * weight + rType, 0, 0);
    this.rightFingers.rotation.set(0.42 + (1 - usingMouse) * Math.cos(t * 18.5) * 0.20, 0, 0);
  }

  /**
   * Realistic Center-of-Mass Forward Lean during Stand-Up / Sit-Down
   */
  private applySitToStandBlend(sitWeight: number, phase: number) {
    this.applySittingTypingPose(this.elapsed, sitWeight);

    // Natural torso lean forward over knees at midpoint of standing/sitting
    const midArch = Math.sin(phase * Math.PI);
    this.spine.rotation.x += midArch * 0.28;
    this.chest.rotation.x += midArch * 0.16;
    this.head.rotation.x -= midArch * 0.18;

    // Relax arms smoothly toward sides as sitWeight -> 0
    if (sitWeight < 0.5) {
      const standFactor = 1 - sitWeight * 2;
      this.leftShoulder.rotation.z = THREE.MathUtils.lerp(this.leftShoulder.rotation.z, 0.08, standFactor);
      this.rightShoulder.rotation.z = THREE.MathUtils.lerp(this.rightShoulder.rotation.z, -0.08, standFactor);
      this.leftFingers.rotation.x = THREE.MathUtils.lerp(this.leftFingers.rotation.x, 0.28, standFactor);
      this.rightFingers.rotation.x = THREE.MathUtils.lerp(this.rightFingers.rotation.x, 0.28, standFactor);
    }
  }

  /**
   * Speed-Synchronized Natural Human Walking Gait & Relaxed Look-Around Idle
   */
  private applyWalkingAndIdlePose(dt: number, walkWeight: number) {
    const k = 1 - Math.exp(-12 * dt);
    const p = this.stridePhase;
    const t = this.elapsed;

    // Double-frequency vertical hip bounce during walking + subtle idle breathing
    const walkBob = Math.abs(Math.cos(p)) * 0.026 * walkWeight;
    const idleBreath = Math.sin(t * 1.9) * 0.006 * (1 - walkWeight);
    const targetPelvisY = 0.93 - 0.014 * walkWeight + walkBob + idleBreath;

    this.pelvis.position.y = THREE.MathUtils.lerp(this.pelvis.position.y, targetPelvisY, k);
    this.pelvis.position.x = THREE.MathUtils.lerp(
      this.pelvis.position.x,
      Math.sin(p) * 0.016 * walkWeight + Math.sin(t * 0.8) * 0.008 * (1 - walkWeight),
      k
    );

    // Subtle pelvic yaw & hip roll
    this.pelvis.rotation.x = THREE.MathUtils.lerp(this.pelvis.rotation.x, 0.02 * walkWeight, k);
    this.pelvis.rotation.y = THREE.MathUtils.lerp(this.pelvis.rotation.y, -Math.sin(p) * 0.065 * walkWeight, k);
    this.pelvis.rotation.z = THREE.MathUtils.lerp(this.pelvis.rotation.z, Math.cos(p) * 0.032 * walkWeight, k);

    // Counter-rotating chest & natural breathing
    this.spine.rotation.x = THREE.MathUtils.lerp(this.spine.rotation.x, 0.035 * walkWeight + Math.sin(t * 1.9) * 0.01, k);
    this.chest.rotation.x = THREE.MathUtils.lerp(this.chest.rotation.x, 0.025 * walkWeight, k);
    this.chest.rotation.y = THREE.MathUtils.lerp(this.chest.rotation.y, Math.sin(p) * 0.075 * walkWeight, k);

    // Natural head look-around when idle / inspecting studio stations
    const lookYaw = (1 - walkWeight) * (Math.sin(t * 0.62) * 0.16 + Math.sin(t * 0.29) * 0.09);
    const lookPitch = (1 - walkWeight) * (Math.sin(t * 0.85) * 0.045 - 0.02);
    this.neck.rotation.set(
      THREE.MathUtils.lerp(this.neck.rotation.x, lookPitch * 0.4, k),
      THREE.MathUtils.lerp(this.neck.rotation.y, lookYaw * 0.4, k),
      0
    );
    this.head.rotation.set(
      THREE.MathUtils.lerp(this.head.rotation.x, lookPitch * 0.6, k),
      THREE.MathUtils.lerp(this.head.rotation.y, lookYaw * 0.6, k),
      THREE.MathUtils.lerp(this.head.rotation.z, (1 - walkWeight) * Math.sin(t * 0.45) * 0.02, k)
    );

    // Leg Gait Kinematics (Remember: negative rotation.x swings thigh FORWARD +Z; positive knee rotation.x bends knee BACKWARD)
    const lSwing = Math.sin(p);
    const rSwing = Math.sin(p + Math.PI);

    const lHipPitch = -lSwing * 0.48 * walkWeight;
    const rHipPitch = -rSwing * 0.48 * walkWeight;

    // Knee bends smoothly during swing lift (cos(p) > 0) and slight cushion at heel strike
    const lKneeBend = (Math.max(0, Math.cos(p)) * 0.68 + 0.05) * walkWeight + 0.03 * (1 - walkWeight);
    const rKneeBend = (Math.max(0, Math.cos(p + Math.PI)) * 0.68 + 0.05) * walkWeight + 0.03 * (1 - walkWeight);

    // Ankle pitch keeps foot level / heel-to-toe roll without clipping floor
    const lAnklePitch = (-lHipPitch - lKneeBend * 0.55) * 0.55;
    const rAnklePitch = (-rHipPitch - rKneeBend * 0.55) * 0.55;

    this.leftHip.rotation.set(
      THREE.MathUtils.lerp(this.leftHip.rotation.x, lHipPitch, k),
      0,
      THREE.MathUtils.lerp(this.leftHip.rotation.z, 0.015, k)
    );
    this.leftKnee.rotation.set(THREE.MathUtils.lerp(this.leftKnee.rotation.x, lKneeBend, k), 0, 0);
    this.leftAnkle.rotation.set(THREE.MathUtils.lerp(this.leftAnkle.rotation.x, lAnklePitch, k), 0, 0);

    this.rightHip.rotation.set(
      THREE.MathUtils.lerp(this.rightHip.rotation.x, rHipPitch, k),
      0,
      THREE.MathUtils.lerp(this.rightHip.rotation.z, -0.015, k)
    );
    this.rightKnee.rotation.set(THREE.MathUtils.lerp(this.rightKnee.rotation.x, rKneeBend, k), 0, 0);
    this.rightAnkle.rotation.set(THREE.MathUtils.lerp(this.rightAnkle.rotation.x, rAnklePitch, k), 0, 0);

    // Opposite Arm Counter-Swing with Natural Relaxed Elbow Bend
    const lArmSwing = rSwing * 0.36 * walkWeight; // Left arm swings with right leg
    const rArmSwing = lSwing * 0.36 * walkWeight;

    this.leftShoulder.rotation.set(
      THREE.MathUtils.lerp(this.leftShoulder.rotation.x, -lArmSwing - 0.04, k),
      THREE.MathUtils.lerp(this.leftShoulder.rotation.y, 0, k),
      THREE.MathUtils.lerp(this.leftShoulder.rotation.z, 0.085, k)
    );
    this.leftElbow.rotation.set(
      THREE.MathUtils.lerp(this.leftElbow.rotation.x, -0.22 - Math.max(0, lArmSwing) * 0.45, k),
      0,
      THREE.MathUtils.lerp(this.leftElbow.rotation.z, -0.04, k)
    );
    this.leftWrist.rotation.set(THREE.MathUtils.lerp(this.leftWrist.rotation.x, 0, k), 0, 0);
    this.leftFingers.rotation.set(THREE.MathUtils.lerp(this.leftFingers.rotation.x, 0.32, k), 0, 0);

    this.rightShoulder.rotation.set(
      THREE.MathUtils.lerp(this.rightShoulder.rotation.x, -rArmSwing - 0.04, k),
      THREE.MathUtils.lerp(this.rightShoulder.rotation.y, 0, k),
      THREE.MathUtils.lerp(this.rightShoulder.rotation.z, -0.085, k)
    );
    this.rightElbow.rotation.set(
      THREE.MathUtils.lerp(this.rightElbow.rotation.x, -0.22 - Math.max(0, rArmSwing) * 0.45, k),
      0,
      THREE.MathUtils.lerp(this.rightElbow.rotation.z, 0.04, k)
    );
    this.rightWrist.rotation.set(THREE.MathUtils.lerp(this.rightWrist.rotation.x, 0, k), 0, 0);
    this.rightFingers.rotation.set(THREE.MathUtils.lerp(this.rightFingers.rotation.x, 0.32, k), 0, 0);
  }

  private dampAngle(current: number, target: number, lambda: number, dt: number): number {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * (1 - Math.exp(-lambda * dt));
  }

  public getYaw(): number {
    return this.yaw;
  }

  public getHeadWorldPosition(out = new THREE.Vector3()): THREE.Vector3 {
    this.head.getWorldPosition(out);
    return out;
  }
}
