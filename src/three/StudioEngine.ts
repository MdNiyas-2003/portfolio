import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { STUDIO_STATIONS } from '../data/defaultPortfolioData';
import type {
  AvatarAppearanceConfig,
  CameraMode,
  CharacterActionState,
  PerformanceTier,
  PortfolioData,
  SectionId,
} from '../types/portfolio';
import { NiyasAvatar } from './character/NiyasAvatar';
import { StudioEnvironment } from './environment/StudioEnvironment';

export interface StudioEngineCallbacks {
  onSectionSelect: (section: SectionId, openDrawer: boolean) => void;
  onCharacterStateChange: (state: CharacterActionState) => void;
  onCameraModeChange?: (mode: CameraMode) => void;
  onHoverStationChange?: (section: SectionId | null) => void;
}

export class StudioEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;

  public readonly studioEnv: StudioEnvironment;
  public readonly avatar: NiyasAvatar;

  private callbacks: StudioEngineCallbacks;
  private activeSection: SectionId = 'home';
  private cameraMode: CameraMode = 'cinematic_desk';
  private lastReportedCharState: CharacterActionState = 'sitting_typing';

  // Camera spherical orbit state
  private orbitTheta = 2.02; // 55-deg cinematic 3/4 front angle framing Niyas, desk, laptop & sunset window
  private orbitPhi = 1.32;
  private orbitRadius = 1.84;
  private targetOrbitTheta = 2.02;
  private targetOrbitPhi = 1.32;
  private targetOrbitRadius = 1.84;

  private currentLookAt = new THREE.Vector3(0.0, 1.06, -1.32);
  private desiredLookAt = new THREE.Vector3(0.0, 1.06, -1.32);

  // Input tracking
  private keysPressed = new Set<string>();
  private joystickVec = new THREE.Vector2(0, 0);
  private isPointerDown = false;
  private pointerDownPos = new THREE.Vector2();
  private prevPointerPos = new THREE.Vector2();
  private pointerMovedDist = 0;

  private raycaster = new THREE.Raycaster();
  private ndcPointer = new THREE.Vector2();

  private clock = new THREE.Clock();
  private animFrameId: number | null = null;
  private isDisposed = false;

  constructor(
    container: HTMLElement,
    data: PortfolioData,
    tier: PerformanceTier,
    callbacks: StudioEngineCallbacks
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090d16);
    this.scene.fog = new THREE.FogExp2(0x090d16, 0.022);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 45);

    this.renderer = new THREE.WebGLRenderer({
      antialias: tier !== 'low',
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = tier !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Realistic PBR interior reflections via RoomEnvironment
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.45;

    // Build Studio Environment & Mohamed Niyas Avatar
    this.studioEnv = new StudioEnvironment(data);
    this.scene.add(this.studioEnv.root);

    this.avatar = new NiyasAvatar(data.avatar);
    this.scene.add(this.avatar.root);
    this.loadBundledCharacter();

    this.setPerformanceTier(tier);
    this.setHeroDeskCameraImmediate();
    this.bindEvents();
    this.startLoop();
  }

  public static isWebGLAvailable(): boolean {
    try {
      const canvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
    } catch {
      return false;
    }
  }

  private setHeroDeskCameraImmediate() {
    // Position camera at front-right of desk (x = 1.32, y = 1.32, z = -1.68) looking toward Niyas & laptop/monitors/window!
    // Wait: Niyas sits at (0, 0, -1.16) facing -Z (North, z = -1.92).
    // From (1.35, 1.30, -1.68) -> theta around +2.15 rad from lookAt (0, 1.05, -1.26):
    // sin(2.15)*1.75 = +1.46, cos(2.15)*1.75 = -0.95 -> z = -1.26 - 0.95 = -2.21 (that's behind monitors!).
    // Let's pick theta = 1.82 rad with radius = 1.62 around lookAt (-0.06, 1.06, -1.32):
    // x = -0.06 + sin(1.82)*1.62 = +1.51
    // z = -1.32 + cos(1.82)*1.62 = -1.32 - 0.39 = -1.71 (right between desk edge and monitors, clear sightline to Niyas's face, laptop screen, left monitor, AND the panoramic sunset window behind him on the West -X wall!!).
    this.cameraMode = 'cinematic_desk';
    this.targetOrbitTheta = 2.02;
    this.orbitTheta = 2.02;
    this.targetOrbitPhi = 1.32;
    this.orbitPhi = 1.32;
    this.targetOrbitRadius = 1.84;
    this.orbitRadius = 1.84;
    this.desiredLookAt.set(-0.08, 1.05, -1.28);
    this.currentLookAt.copy(this.desiredLookAt);
    this.updateCameraTransform(1);
  }

  public setPerformanceTier(tier: PerformanceTier) {
    const maxDpr = tier === 'high' ? Math.min(window.devicePixelRatio || 1, 2) : tier === 'balanced' ? 1.35 : 1.0;
    this.renderer.setPixelRatio(maxDpr);
    this.renderer.shadowMap.enabled = tier !== 'low';
    this.studioEnv.setPerformanceTier(tier);
  }

  public updatePortfolioData(data: PortfolioData) {
    this.avatar.applyAppearance(data.avatar);
    this.studioEnv.refreshDynamicPortfolioTextures(data);
  }

  public updateAvatarAppearance(config: AvatarAppearanceConfig) {
    this.avatar.applyAppearance(config);
  }

  public setJoystickInput(x: number, y: number) {
    this.joystickVec.set(x, y);
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
    if (mode === 'cinematic_desk') {
      this.targetOrbitTheta = 2.02;
      this.targetOrbitPhi = 1.32;
      this.targetOrbitRadius = 1.84;
    } else if (mode === 'third_person') {
      this.targetOrbitRadius = 2.35;
      this.targetOrbitPhi = 1.26;
    }
    this.callbacks.onCameraModeChange?.(mode);
  }

  public toggleSitStand() {
    const st = this.avatar.getState();
    if (st === 'sitting_typing') {
      this.avatar.triggerStandUp(() => {
        this.setCameraMode('third_person');
      });
    } else if (st === 'idle' || st === 'walking' || st === 'inspecting') {
      this.walkToDeskAndSit();
    }
  }

  public walkToDeskAndSit() {
    this.activeSection = 'home';
    this.avatar.triggerWalkToDeskAndSit();
    this.setCameraMode('cinematic_desk');
  }

  public resetHome() {
    this.activeSection = 'home';
    this.walkToDeskAndSit();
    this.targetOrbitTheta = 2.02;
    this.targetOrbitPhi = 1.32;
    this.targetOrbitRadius = 1.84;
  }

  public navigateToSection(sectionId: SectionId, walkCharacter = true) {
    this.activeSection = sectionId;

    if (sectionId === 'home') {
      if (walkCharacter) {
        this.walkToDeskAndSit();
      } else {
        this.setCameraMode('cinematic_desk');
      }
      return;
    }

    const station = STUDIO_STATIONS[sectionId];
    const targetPos = new THREE.Vector3(...station.targetPosition);
    const lookPos = new THREE.Vector3(...station.lookAtPosition);

    if (walkCharacter) {
      this.setCameraMode('third_person');
      this.avatar.walkToPoint(targetPos, lookPos, false, () => {
        this.cameraMode = 'station_focus';
        const [ox, , oz] = station.cameraOffset;
        this.targetOrbitTheta = Math.atan2(ox, oz);
        this.targetOrbitPhi = 1.30;
        this.targetOrbitRadius = 2.25;
      });
    }
  }

  private loadBundledCharacter() {
    const loader = new GLTFLoader();
    loader.load(
      '/models/character.glb',
      (gltf) => {
        if (this.isDisposed) return;
        try {
          this.avatar.setCustomGlbModel(gltf.scene, gltf.animations);
        } catch (error) {
          console.error('Unable to initialize /models/character.glb:', error);
        }
      },
      undefined,
      (error) => {
        console.error('Unable to load /models/character.glb:', error);
      }
    );
  }

  public async loadCustomGlbFile(file: File): Promise<void> {
    const buffer = await file.arrayBuffer();
    const loader = new GLTFLoader();
    return new Promise((resolve, reject) => {
      loader.parse(
        buffer,
        '',
        (gltf) => {
          this.avatar.setCustomGlbModel(gltf.scene, gltf.animations);
          resolve();
        },
        (err) => reject(err)
      );
    });
  }

  public restoreProceduralNiyasAvatar() {
    this.avatar.setCustomGlbModel(null);
  }

  public async exportAvatarAsGlb(): Promise<Blob> {
    const exporter = new GLTFExporter();
    return new Promise((resolve, reject) => {
      exporter.parse(
        this.avatar.root,
        (result) => {
          if (result instanceof ArrayBuffer) {
            resolve(new Blob([result], { type: 'model/gltf-binary' }));
          } else {
            const json = JSON.stringify(result);
            resolve(new Blob([json], { type: 'model/gltf+json' }));
          }
        },
        (err) => reject(err),
        { binary: true }
      );
    });
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  private unbindEvents() {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('wheel', this.handleWheel);
  }

  private handleResize = () => {
    if (this.isDisposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private isTypingInFormInput(): boolean {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || (el as HTMLElement).isContentEditable;
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (this.isTypingInFormInput()) return;
    const code = e.code;
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      this.keysPressed.add(code);
      if (this.cameraMode === 'cinematic_desk' || this.cameraMode === 'station_focus') {
        this.setCameraMode('third_person');
      }
    } else if (code === 'KeyE') {
      this.toggleSitStand();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keysPressed.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.isPointerDown = true;
    this.pointerMovedDist = 0;
    this.pointerDownPos.set(e.clientX, e.clientY);
    this.prevPointerPos.set(e.clientX, e.clientY);
  };

  private handlePointerMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom
    ) {
      this.ndcPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.ndcPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!this.isPointerDown) {
        this.checkHoverTargets();
      }
    }

    if (!this.isPointerDown) return;

    const dx = e.clientX - this.prevPointerPos.x;
    const dy = e.clientY - this.prevPointerPos.y;
    this.prevPointerPos.set(e.clientX, e.clientY);
    this.pointerMovedDist += Math.hypot(dx, dy);

    // Smooth camera orbit rotation
    this.targetOrbitTheta -= dx * 0.0065;
    this.targetOrbitPhi = THREE.MathUtils.clamp(this.targetOrbitPhi - dy * 0.0052, 0.72, 1.54);
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (!this.isPointerDown) return;
    this.isPointerDown = false;

    // Treat as intentional 3D click if pointer barely moved
    if (this.pointerMovedDist < 7) {
      this.handleSceneClick(e);
    }
  };

  private handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.targetOrbitRadius = THREE.MathUtils.clamp(
      this.targetOrbitRadius + e.deltaY * 0.0018,
      1.18,
      3.85
    );
  };

  private findInteractiveMatch(hitObj: THREE.Object3D | null) {
    let cur: THREE.Object3D | null = hitObj;
    while (cur) {
      const found = this.studioEnv.interactiveTargets.find((t) => t.mesh === cur);
      if (found) return found;
      cur = cur.parent;
    }
    return undefined;
  }

  private checkHoverTargets() {
    this.raycaster.setFromCamera(this.ndcPointer, this.camera);
    const meshes = this.studioEnv.interactiveTargets.map((t) => t.mesh);
    const hits = this.raycaster.intersectObjects(meshes, true);

    if (hits.length > 0) {
      const found = this.findInteractiveMatch(hits[0].object);
      if (found) {
        this.renderer.domElement.style.cursor = 'pointer';
        this.callbacks.onHoverStationChange?.(found.sectionId);
        return;
      }
    }
    this.renderer.domElement.style.cursor = this.isPointerDown ? 'grabbing' : 'grab';
    this.callbacks.onHoverStationChange?.(null);
  }

  private handleSceneClick(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndcPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndcPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.ndcPointer, this.camera);

    // 1. Check interactive portfolio stations first
    const targetMeshes = this.studioEnv.interactiveTargets.map((t) => t.mesh);
    const stationHits = this.raycaster.intersectObjects(targetMeshes, true);
    if (stationHits.length > 0) {
      const match = this.findInteractiveMatch(stationHits[0].object);
      if (match) {
        this.navigateToSection(match.sectionId, true);
        this.callbacks.onSectionSelect(match.sectionId, match.sectionId !== 'home');
        return;
      }
    }

    // 2. Otherwise check walkable hardwood floor for click-to-walk!
    const floorHits = this.raycaster.intersectObject(this.studioEnv.walkableFloorMesh, false);
    if (floorHits.length > 0) {
      const pt = floorHits[0].point;
      this.setCameraMode('third_person');
      this.avatar.walkToPoint(new THREE.Vector3(pt.x, 0, pt.z));
    }
  }

  private computeCameraRelativeMoveInput(): THREE.Vector2 {
    let forwardInput = 0;
    let rightInput = 0;

    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) forwardInput += 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) forwardInput -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) rightInput += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) rightInput -= 1;

    if (this.joystickVec.lengthSq() > 0.01) {
      rightInput += this.joystickVec.x;
      forwardInput -= this.joystickVec.y; // Joystick up (-y) moves forward
    }

    const rawLen = Math.hypot(forwardInput, rightInput);
    if (rawLen < 0.02) return new THREE.Vector2(0, 0);

    const normF = forwardInput / Math.max(1, rawLen);
    const normR = rightInput / Math.max(1, rawLen);

    // Camera horizontal forward vector on XZ plane
    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    camForward.y = 0;
    if (camForward.lengthSq() < 0.001) camForward.set(0, 0, -1);
    camForward.normalize();

    const camRight = new THREE.Vector3(-camForward.z, 0, camForward.x);

    const moveWorldX = camForward.x * normF + camRight.x * normR;
    const moveWorldZ = camForward.z * normF + camRight.z * normR;

    return new THREE.Vector2(moveWorldX, moveWorldZ);
  }

  private updateCameraTransform(dt: number) {
    const smooth = 1 - Math.exp(-7.5 * dt);

    const charState = this.avatar.getState();
    if (charState === 'sitting_typing' && this.cameraMode === 'cinematic_desk') {
      this.desiredLookAt.set(-0.04, 1.07, -1.32);
    } else {
      // Smoothly track Mohamed Niyas's upper chest / shoulder height
      const avatarPos = this.avatar.root.position;
      const targetY = charState === 'sitting_typing' ? 1.06 : 1.28;
      this.desiredLookAt.set(avatarPos.x, targetY, avatarPos.z);
    }

    this.currentLookAt.lerp(this.desiredLookAt, smooth);
    this.orbitTheta = THREE.MathUtils.lerp(this.orbitTheta, this.targetOrbitTheta, smooth);
    this.orbitPhi = THREE.MathUtils.lerp(this.orbitPhi, this.targetOrbitPhi, smooth);
    this.orbitRadius = THREE.MathUtils.lerp(this.orbitRadius, this.targetOrbitRadius, smooth);

    const sinPhi = Math.sin(this.orbitPhi);
    const cosPhi = Math.cos(this.orbitPhi);

    let camX = this.currentLookAt.x + this.orbitRadius * sinPhi * Math.sin(this.orbitTheta);
    let camY = this.currentLookAt.y + this.orbitRadius * cosPhi;
    let camZ = this.currentLookAt.z + this.orbitRadius * sinPhi * Math.cos(this.orbitTheta);

    // Prevent camera from ever clipping outside the studio walls or floor/ceiling
    camX = THREE.MathUtils.clamp(camX, -4.08, 4.08);
    camY = THREE.MathUtils.clamp(camY, 0.52, 3.22);
    camZ = THREE.MathUtils.clamp(camZ, -3.32, 3.72);

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.currentLookAt);
  }

  private startLoop() {
    const tick = () => {
      if (this.isDisposed) return;
      this.animFrameId = requestAnimationFrame(tick);

      const dt = this.clock.getDelta();
      const elapsed = this.clock.elapsedTime;

      const moveInput = this.computeCameraRelativeMoveInput();
      this.avatar.update(dt, moveInput, this.studioEnv.chairGroup);
      this.avatar.updateCustomAnimations(dt);

      const currentState = this.avatar.getState();
      if (currentState !== this.lastReportedCharState) {
        this.lastReportedCharState = currentState;
        this.callbacks.onCharacterStateChange(currentState);
      }

      this.studioEnv.update(
        elapsed,
        dt,
        this.activeSection,
        currentState === 'sitting_typing'
      );

      this.updateCameraTransform(Math.min(dt, 0.05));
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  public dispose() {
    this.isDisposed = true;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.unbindEvents();
    this.avatar.dispose();
    this.studioEnv.dispose();
    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();
  }
}
