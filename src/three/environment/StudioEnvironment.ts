import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { STUDIO_STATIONS, STUDIO_WINDOW_SCENERY } from '../../data/defaultPortfolioData';
import type { PerformanceTier, PortfolioData, SectionId } from '../../types/portfolio';
import {
  LiveScreenUpdater,
  createAboutPlaqueTexture,
  createOakFloorTextures,
  createStudioRugTexture,
  createTimelineBoardTexture,
  createWalnutWoodTexture,
} from '../textures/proceduralTextures';

export interface InteractiveTarget {
  mesh: THREE.Object3D;
  sectionId: SectionId;
}

export class StudioEnvironment {
  public readonly root = new THREE.Group();
  public readonly chairGroup = new THREE.Group();
  public readonly walkableFloorMesh: THREE.Mesh;
  public readonly interactiveTargets: InteractiveTarget[] = [];
  public readonly screenUpdater = new LiveScreenUpdater();

  private skillNodes: THREE.Object3D[] = [];
  private stationRings: Map<SectionId, THREE.Mesh> = new Map();
  private dustParticles: THREE.Points | null = null;
  private mugSteamParticles: THREE.Points | null = null;
  private bikeDisplayGroup = new THREE.Group();

  private sunLight!: THREE.DirectionalLight;
  private deskLampSpot!: THREE.SpotLight;
  private projectScreenMeshes: THREE.Mesh[] = [];
  private timelineMesh: THREE.Mesh | null = null;
  private aboutPlaqueMesh: THREE.Mesh | null = null;

  private readonly textureLoader = new THREE.TextureLoader();

  constructor(data: PortfolioData) {
    this.root.name = 'StudioEnvironment';

    // Invisible raycast plane for click-to-walk on the studio floor
    const hitGeo = new THREE.PlaneGeometry(7.6, 6.6);
    hitGeo.rotateX(-Math.PI / 2);
    this.walkableFloorMesh = new THREE.Mesh(
      hitGeo,
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.walkableFloorMesh.position.set(0, 0.005, 0.15);
    this.root.add(this.walkableFloorMesh);

    this.buildLighting();
    this.buildArchitecturalShell();
    this.buildPanoramicWindow();
    this.buildCommandDesk();
    this.buildErgonomicChair();
    this.buildBookshelfAndAboutStation(data);
    this.buildSkillsMatrixStation(data);
    this.buildProjectsGalleryStation(data);
    this.buildLoungeExperienceAndContact(data);
    this.buildIndoorPlants();
    this.buildStationBeacons();
    this.buildAtmosphericParticles();
  }

  private buildLighting() {
    // Warm architectural interior ambient bounce
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3b2a1e, 0.65);
    hemi.position.set(0, 3.4, 0);
    this.root.add(hemi);

    // Golden-hour sunlight streaming through the West panoramic window
    this.sunLight = new THREE.DirectionalLight(0xffdfb3, 2.25);
    this.sunLight.position.set(-7.2, 3.6, -0.8);
    this.sunLight.target.position.set(0.6, 0.0, -0.4);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 1.0;
    this.sunLight.shadow.camera.far = 16.0;
    this.sunLight.shadow.camera.left = -4.6;
    this.sunLight.shadow.camera.right = 4.6;
    this.sunLight.shadow.camera.top = 4.2;
    this.sunLight.shadow.camera.bottom = -4.2;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.root.add(this.sunLight);
    this.root.add(this.sunLight.target);

    // Warm recessed ceiling downlight above command desk
    const deskCeilingPoint = new THREE.PointLight(0xfff1dc, 1.15, 7.5, 1.6);
    deskCeilingPoint.position.set(0, 3.15, -1.5);
    this.root.add(deskCeilingPoint);

    // Cool cyan/blue screen bounce light illuminating Mohamed Niyas's face & glasses subtly
    const monitorGlow = new THREE.PointLight(0x38bdf8, 0.55, 2.4, 1.8);
    monitorGlow.position.set(0, 1.12, -1.72);
    this.root.add(monitorGlow);

    // Warm lounge fill light in South half of studio
    const loungeFill = new THREE.PointLight(0xffdca8, 0.95, 8.0, 1.6);
    loungeFill.position.set(-0.5, 2.95, 1.85);
    this.root.add(loungeFill);

    // East gallery & skills wall accent light
    const galleryLight = new THREE.PointLight(0xe0f2fe, 0.85, 6.5, 1.6);
    galleryLight.position.set(2.8, 2.85, 0.4);
    this.root.add(galleryLight);
  }

  private buildArchitecturalShell() {
    // 1. European Oak Plank Floor (8.8m wide x 7.6m deep)
    const oak = createOakFloorTextures();
    const floorMat = new THREE.MeshStandardMaterial({
      map: oak.map,
      roughnessMap: oak.roughnessMap,
      bumpMap: oak.bumpMap,
      bumpScale: 0.004,
      roughness: 0.52,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 7.6), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0.2);
    floor.receiveShadow = true;
    this.root.add(floor);

    // Architectural walls (North z=-3.6, South z=+4.0, East x=+4.4, West x=-4.4 with window cutout)
    const wallDarkMat = new THREE.MeshStandardMaterial({
      color: 0x151a24,
      roughness: 0.86,
      metalness: 0.04,
    });
    const wallWarmPlasterMat = new THREE.MeshStandardMaterial({
      color: 0x1d2330,
      roughness: 0.82,
      metalness: 0.03,
    });
    const baseboardMat = new THREE.MeshStandardMaterial({
      color: 0x0d1017,
      roughness: 0.45,
      metalness: 0.2,
    });

    // North Feature Wall behind Command Desk
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.5, 0.16), wallDarkMat);
    northWall.position.set(0, 1.75, -3.6);
    northWall.receiveShadow = true;
    this.root.add(northWall);

    // Luxury Vertical Walnut Acoustic Slat Wall behind Desk + Warm Cove LED Strip
    const walnutTex = createWalnutWoodTexture();
    const slatMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.55,
      metalness: 0.06,
    });
    const slatCount = 34;
    for (let i = 0; i < slatCount; i++) {
      const sx = -2.15 + (i / (slatCount - 1)) * 4.3;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.065, 3.32, 0.045), slatMat);
      slat.position.set(sx, 1.72, -3.49);
      slat.castShadow = true;
      slat.receiveShadow = true;
      this.root.add(slat);
    }

    // Warm LED Cove Top Bar washing the acoustic slats
    const coveLed = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.03, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xffd699 })
    );
    coveLed.position.set(0, 3.35, -3.45);
    this.root.add(coveLed);

    // East Wall (Skills & Projects Gallery Wall)
    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.5, 7.6), wallWarmPlasterMat);
    eastWall.position.set(4.4, 1.75, 0.2);
    eastWall.receiveShadow = true;
    this.root.add(eastWall);

    // South Wall (Experience & Contact Wall)
    const southWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.5, 0.16), wallDarkMat);
    southWall.position.set(0, 1.75, 4.0);
    southWall.receiveShadow = true;
    this.root.add(southWall);

    // West Wall segments around the Panoramic Window (Window spans z = -2.65 to +1.05, y = 0.55 to 2.95)
    const westBottom = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 7.6), wallWarmPlasterMat);
    westBottom.position.set(-4.4, 0.275, 0.2);
    westBottom.receiveShadow = true;
    this.root.add(westBottom);

    const westTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 7.6), wallWarmPlasterMat);
    westTop.position.set(-4.4, 3.225, 0.2);
    this.root.add(westTop);

    const westNorthPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.95), wallWarmPlasterMat);
    westNorthPillar.position.set(-4.4, 1.75, -3.125);
    this.root.add(westNorthPillar);

    const westSouthPillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 2.95), wallWarmPlasterMat);
    westSouthPillar.position.set(-4.4, 1.75, 2.525);
    westSouthPillar.receiveShadow = true;
    this.root.add(westSouthPillar);

    // Baseboards
    const bbNorth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.09, 0.04), baseboardMat);
    bbNorth.position.set(0, 0.045, -3.5);
    this.root.add(bbNorth);

    const bbEast = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 7.6), baseboardMat);
    bbEast.position.set(4.3, 0.045, 0.2);
    this.root.add(bbEast);

    const bbSouth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.09, 0.04), baseboardMat);
    bbSouth.position.set(0, 0.045, 3.9);
    this.root.add(bbSouth);

    // Coffered Architectural Ceiling with Recessed Downlight Trim
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 7.6),
      new THREE.MeshStandardMaterial({ color: 0x0e121b, roughness: 0.9 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.5, 0.2);
    this.root.add(ceiling);

    const downlightPositions = [
      [-1.8, -1.6],
      [1.8, -1.6],
      [-1.8, 1.8],
      [1.8, 1.8],
    ];
    downlightPositions.forEach(([dx, dz]) => {
      const fixture = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.02, 20),
        new THREE.MeshBasicMaterial({ color: 0xfff3db })
      );
      fixture.position.set(dx, 3.49, dz);
      this.root.add(fixture);
    });
  }

  private buildPanoramicWindow() {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x10131a,
      roughness: 0.32,
      metalness: 0.82,
    });

    // Window opening centered at z = -0.80, width = 3.7m (-2.65 to +1.05), height = 2.4m (0.55 to 2.95)
    const winGroup = new THREE.Group();
    winGroup.position.set(-4.38, 1.75, -0.8);
    this.root.add(winGroup);

    // Outer architectural black aluminum sill & mullions (cast real sunbeam shadows onto oak floor!)
    const sill = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.05, 3.76, 3, 0.01), frameMat);
    sill.position.set(0.05, -1.2, 0);
    sill.receiveShadow = true;
    winGroup.add(sill);

    const header = new THREE.Mesh(BoxOrRounded(0.22, 0.06, 3.74), frameMat);
    header.position.set(0, 1.2, 0);
    winGroup.add(header);

    [-1.84, -0.62, 0.62, 1.84].forEach((mz) => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.055), frameMat);
      mullion.position.set(0, 0, mz);
      mullion.castShadow = true;
      winGroup.add(mullion);
    });

    const transom = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 3.7), frameMat);
    transom.position.set(0, 0.52, 0);
    transom.castShadow = true;
    winGroup.add(transom);

    // Architectural Glass Pane with subtle interior reflection
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.11,
      roughness: 0.05,
      metalness: 0.1,
      reflectivity: 0.9,
      clearcoat: 1.0,
    });
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(3.68, 2.36), glassMat);
    glassPane.rotation.y = Math.PI / 2;
    glassPane.position.set(0.02, 0, 0);
    winGroup.add(glassPane);

    // Curved Photorealistic Outdoor Panorama Backdrop strictly outside the West window (x <= -5.3m)
    const sceneryTex = this.textureLoader.load(STUDIO_WINDOW_SCENERY);
    sceneryTex.colorSpace = THREE.SRGBColorSpace;
    sceneryTex.anisotropy = 8;

    const backdropGeo = new THREE.CylinderGeometry(
      5.6,
      5.6,
      4.6,
      36,
      1,
      true,
      -Math.PI * 0.34,
      Math.PI * 0.68
    );
    const backdropMat = new THREE.MeshBasicMaterial({
      map: sceneryTex,
      side: THREE.DoubleSide,
      fog: false,
    });
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    backdropMesh.rotation.y = -Math.PI / 2;
    backdropMesh.position.set(-2.6, 1.85, -0.8);
    backdropMesh.castShadow = false;
    backdropMesh.receiveShadow = false;
    this.root.add(backdropMesh);
  }

  private buildCommandDesk() {
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, 0, -1.92);
    this.root.add(deskGroup);

    const walnutTex = createWalnutWoodTexture();
    const walnutMat = new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.36,
      metalness: 0.05,
    });
    const blackSteelMat = new THREE.MeshStandardMaterial({
      color: 0x12151e,
      roughness: 0.35,
      metalness: 0.82,
    });
    const spaceGrayAlum = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.26,
      metalness: 0.86,
    });
    const darkBezelMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.25,
      metalness: 0.45,
    });
    const deskMatFelt = new THREE.MeshStandardMaterial({
      color: 0x1a202c,
      roughness: 0.92,
      metalness: 0.02,
    });

    // 1. Chamfered Solid Walnut Tabletop (2.16m x 0.88m at height y = 0.74m)
    const tabletop = new THREE.Mesh(new RoundedBoxGeometry(2.16, 0.042, 0.88, 5, 0.014), walnutMat);
    tabletop.position.set(0, 0.74, 0);
    tabletop.castShadow = true;
    tabletop.receiveShadow = true;
    deskGroup.add(tabletop);
    this.registerInteractive(tabletop, 'home');

    // Motorized Standing Desk Dual-Column Steel Legs & Feet
    [-0.86, 0.86].forEach((lx) => {
      const legCol = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.70, 0.075, 3, 0.01), blackSteelMat);
      legCol.position.set(lx, 0.36, 0);
      legCol.castShadow = true;
      deskGroup.add(legCol);

      const foot = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.032, 0.72, 3, 0.01), blackSteelMat);
      foot.position.set(lx, 0.016, 0);
      foot.castShadow = true;
      foot.receiveShadow = true;
      deskGroup.add(foot);
    });

    // Digital Height Controller Under Right Front Edge
    const controller = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.022, 0.06, 2, 0.005), blackSteelMat);
    controller.position.set(0.68, 0.715, 0.41);
    deskGroup.add(controller);

    // Wool Felt Desk Pad
    const deskPad = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.005, 0.44, 3, 0.002), deskMatFelt);
    deskPad.position.set(0, 0.763, 0.14);
    deskPad.receiveShadow = true;
    deskGroup.add(deskPad);

    // 2. OPEN PRO ALUMINUM LAPTOP (Centered in front of Mohamed Niyas, facing +Z toward chair)
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0, 0.766, 0.22);
    deskGroup.add(laptopGroup);

    const laptopBase = new THREE.Mesh(new RoundedBoxGeometry(0.355, 0.013, 0.245, 4, 0.005), spaceGrayAlum);
    laptopBase.position.y = 0.0065;
    laptopBase.castShadow = true;
    laptopGroup.add(laptopBase);

    // Recessed Keyboard Well & Trackpad
    const kbWell = new THREE.Mesh(
      new THREE.PlaneGeometry(0.305, 0.115),
      new THREE.MeshStandardMaterial({ color: 0x11151f, roughness: 0.6 })
    );
    kbWell.rotation.x = -Math.PI / 2;
    kbWell.position.set(0, 0.0135, -0.028);
    laptopGroup.add(kbWell);

    const trackpad = new THREE.Mesh(
      new THREE.PlaneGeometry(0.115, 0.072),
      new THREE.MeshStandardMaterial({ color: 0x7c8b9e, roughness: 0.2, metalness: 0.8 })
    );
    trackpad.rotation.x = -Math.PI / 2;
    trackpad.position.set(0, 0.0135, 0.072);
    laptopGroup.add(trackpad);

    // Hinged Laptop Screen Lid tilted cleanly toward Niyas (+Z)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.013, -0.118);
    lidPivot.rotation.x = -0.26; // Tilted slightly back (~105 deg open angle)
    laptopGroup.add(lidPivot);

    const laptopLid = new THREE.Mesh(new RoundedBoxGeometry(0.355, 0.232, 0.007, 4, 0.003), spaceGrayAlum);
    laptopLid.position.set(0, 0.116, 0);
    laptopLid.castShadow = true;
    lidPivot.add(laptopLid);

    const laptopBezel = new THREE.Mesh(new THREE.PlaneGeometry(0.342, 0.218), darkBezelMat);
    laptopBezel.position.set(0, 0.116, 0.004);
    lidPivot.add(laptopBezel);

    const laptopDisplay = new THREE.Mesh(
      new THREE.PlaneGeometry(0.328, 0.202),
      new THREE.MeshBasicMaterial({ map: this.screenUpdater.laptopTexture })
    );
    laptopDisplay.position.set(0, 0.116, 0.0046);
    lidPivot.add(laptopDisplay);
    this.registerInteractive(laptopLid, 'home');

    // 3. DUAL ULTRAWIDE / 27" MONITORS ON ARTICULATED VESA STAND
    const vesaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.48, 16), blackSteelMat);
    vesaPole.position.set(0, 0.98, -0.34);
    vesaPole.castShadow = true;
    deskGroup.add(vesaPole);

    const buildMonitor = (mx: number, my: number, mz: number, rotY: number, tex: THREE.CanvasTexture) => {
      const monGrp = new THREE.Group();
      monGrp.position.set(mx, my, mz);
      monGrp.rotation.y = rotY;

      const chassis = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.375, 0.024, 4, 0.006), darkBezelMat);
      chassis.castShadow = true;
      monGrp.add(chassis);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.616, 0.35),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      screen.position.z = 0.013;
      monGrp.add(screen);

      // Subtle rear ambient bias LED bar
      const biasBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.012, 0.01),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      biasBar.position.set(0, 0, -0.014);
      monGrp.add(biasBar);

      // VESA arm link
      const arm = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(mx) + 0.04, 0.028, 0.028), blackSteelMat);
      arm.position.set(-mx * 0.5, -0.04, -0.05);
      monGrp.add(arm);

      deskGroup.add(monGrp);
      this.registerInteractive(chassis, 'home');
    };

    buildMonitor(-0.37, 1.15, -0.22, 0.24, this.screenUpdater.leftMonitorTexture);
    buildMonitor(0.37, 1.15, -0.22, -0.24, this.screenUpdater.rightMonitorTexture);

    // 4. CUSTOM 75% MECHANICAL KEYBOARD (Docked cleanly to the left-front for external workflow) & WIRELESS MOUSE
    const mechKbGroup = new THREE.Group();
    mechKbGroup.position.set(-0.42, 0.768, 0.15);
    mechKbGroup.rotation.y = 0.18;
    deskGroup.add(mechKbGroup);

    const kbCase = new THREE.Mesh(new RoundedBoxGeometry(0.31, 0.018, 0.125, 3, 0.004), blackSteelMat);
    kbCase.castShadow = true;
    mechKbGroup.add(kbCase);

    const keyLightMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
    const keyDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const keyAccentMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 14; c++) {
        const isAccent = (r === 0 && c === 0) || (r === 2 && c === 13);
        const isMod = c === 0 || c === 13 || r === 4;
        const mat = isAccent ? keyAccentMat : isMod ? keyDarkMat : keyLightMat;
        const keycap = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.008, 0.017), mat);
        keycap.position.set(-0.132 + c * 0.02, 0.012, -0.044 + r * 0.022);
        mechKbGroup.add(keycap);
      }
    }

    // Ergonomic Wireless Mouse on Right Side of Desk Mat
    const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 14), blackSteelMat);
    mouseBody.scale.set(0.88, 0.52, 1.55);
    mouseBody.position.set(0.34, 0.774, 0.18);
    mouseBody.castShadow = true;
    deskGroup.add(mouseBody);

    // Matte Ceramic Coffee Mug on Walnut Coaster
    const mugGroup = new THREE.Group();
    mugGroup.position.set(-0.78, 0.762, 0.16);
    deskGroup.add(mugGroup);

    const mugBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.038, 0.095, 20),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28 })
    );
    mugBody.position.y = 0.048;
    mugBody.castShadow = true;
    mugGroup.add(mugBody);

    const coffeeSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.037, 16),
      new THREE.MeshStandardMaterial({ color: 0x291509, roughness: 0.12 })
    );
    coffeeSurface.rotation.x = -Math.PI / 2;
    coffeeSurface.position.y = 0.088;
    mugGroup.add(coffeeSurface);

    // 5. ARTICULATED ARCHITECT DESK LAMP WITH REAL WARM SPOTLIGHT
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0.84, 0.762, -0.18);
    deskGroup.add(lampGroup);

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.26, metalness: 0.88 });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.095, 0.022, 24), blackSteelMat);
    lampBase.position.y = 0.011;
    lampBase.castShadow = true;
    lampGroup.add(lampBase);

    const lowerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 12), brassMat);
    lowerStem.position.set(0.02, 0.18, 0);
    lowerStem.rotation.z = 0.22;
    lampGroup.add(lowerStem);

    const upperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 12), brassMat);
    upperStem.position.set(-0.11, 0.42, 0.05);
    upperStem.rotation.z = -0.68;
    upperStem.rotation.y = 0.25;
    lampGroup.add(upperStem);

    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.13, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide })
    );
    lampShade.position.set(-0.25, 0.48, 0.12);
    lampShade.rotation.z = -0.35;
    lampGroup.add(lampShade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe4b5 })
    );
    bulb.position.set(-0.25, 0.46, 0.12);
    lampGroup.add(bulb);

    this.deskLampSpot = new THREE.SpotLight(0xffdfa8, 1.35, 2.8, Math.PI * 0.34, 0.65, 1.4);
    this.deskLampSpot.position.set(0.58, 1.22, -2.0);
    this.deskLampSpot.target.position.set(0.05, 0.74, -1.75);
    this.root.add(this.deskLampSpot);
    this.root.add(this.deskLampSpot.target);
  }

  private buildErgonomicChair() {
    // Positioned at z = -1.14, facing North (-Z -> rotation.y = Math.PI)
    this.chairGroup.position.set(0, 0, -1.14);
    this.chairGroup.rotation.y = Math.PI;
    this.root.add(this.chairGroup);

    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 });
    const matteFrameMat = new THREE.MeshStandardMaterial({ color: 0x141821, roughness: 0.42, metalness: 0.55 });
    const leatherCushionMat = new THREE.MeshStandardMaterial({ color: 0x1d2331, roughness: 0.55, metalness: 0.08 });
    const accentTrimMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, metalness: 0.3 });

    // Central gas lift cylinder
    const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.36, 16), matteFrameMat);
    cylinder.position.y = 0.24;
    cylinder.castShadow = true;
    this.chairGroup.add(cylinder);

    // 5-Star Aluminum Base + Dual Casters
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.026, 0.31, 2, 0.006), chromeMat);
      spoke.position.set(Math.sin(angle) * 0.15, 0.075, Math.cos(angle) * 0.15);
      spoke.rotation.y = angle;
      spoke.rotation.x = 0.12;
      spoke.castShadow = true;
      this.chairGroup.add(spoke);

      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.028, 12), matteFrameMat);
      caster.rotation.z = Math.PI / 2;
      caster.position.set(Math.sin(angle) * 0.29, 0.028, Math.cos(angle) * 0.29);
      this.chairGroup.add(caster);
    }

    // Sculpted Seat Cushion (top at y = 0.505m so hips sit cleanly at y = 0.545m and shoes rest flush on floor)
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.50, 0.075, 0.48, 5, 0.025), leatherCushionMat);
    seat.position.set(0, 0.468, 0.02);
    seat.castShadow = true;
    seat.receiveShadow = true;
    this.chairGroup.add(seat);

    // Contoured High-Back Developer Backrest (at -Z in chair local space since +Z is seat front!)
    const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.68, 0.068, 5, 0.025), leatherCushionMat);
    backrest.position.set(0, 0.80, -0.21);
    backrest.rotation.x = -0.09;
    backrest.castShadow = true;
    this.chairGroup.add(backrest);

    // Subtle cyan ergonomic side bolsters & headrest
    [-0.225, 0.225].forEach((bx) => {
      const trim = new THREE.Mesh(new RoundedBoxGeometry(0.022, 0.52, 0.072, 3, 0.008), accentTrimMat);
      trim.position.set(bx, 0.78, -0.205);
      trim.rotation.x = -0.09;
      this.chairGroup.add(trim);
    });

    const headrest = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.14, 0.065, 4, 0.02), leatherCushionMat);
    headrest.position.set(0, 1.20, -0.24);
    headrest.castShadow = true;
    this.chairGroup.add(headrest);

    // 4D Adjustable Armrests
    [-0.27, 0.27].forEach((ax) => {
      const post = new THREE.Mesh(new RoundedBoxGeometry(0.028, 0.22, 0.04, 2, 0.005), matteFrameMat);
      post.position.set(ax, 0.54, -0.02);
      this.chairGroup.add(post);

      const pad = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.024, 0.24, 3, 0.008), leatherCushionMat);
      pad.position.set(ax, 0.655, 0.02);
      pad.castShadow = true;
      this.chairGroup.add(pad);
    });
  }

  private buildBookshelfAndAboutStation(data: PortfolioData) {
    // Positioned against Southwest wall (x = -3.95, z = 1.15)
    const libGroup = new THREE.Group();
    libGroup.position.set(-3.98, 0, 1.25);
    this.root.add(libGroup);

    const walnutMat = new THREE.MeshStandardMaterial({
      map: createWalnutWoodTexture(),
      roughness: 0.45,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x121620,
      roughness: 0.35,
      metalness: 0.85,
    });

    // Steel side uprights
    [-0.75, 0.75].forEach((sz) => {
      [-0.16, 0.16].forEach((sx) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 2.25, 0.032), steelMat);
        post.position.set(sx, 1.125, sz);
        post.castShadow = true;
        libGroup.add(post);
      });
    });

    // 5 Walnut Shelves stocked with Software Engineering Books & Artifacts
    const bookPalette = [0x0284c7, 0x1e293b, 0x0f766e, 0xb45309, 0x4f46e5, 0x334155, 0xbe123c];
    for (let s = 0; s < 5; s++) {
      const sy = 0.28 + s * 0.46;
      const shelf = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.028, 1.56, 3, 0.005), walnutMat);
      shelf.position.set(0, sy, 0);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      libGroup.add(shelf);
      this.registerInteractive(shelf, 'about');

      if (s < 4) {
        let curZ = -0.62;
        for (let b = 0; b < 9; b++) {
          const thickness = 0.028 + ((b * 7 + s * 3) % 4) * 0.008;
          const height = 0.22 + ((b * 11 + s) % 5) * 0.022;
          const book = new THREE.Mesh(
            new RoundedBoxGeometry(0.21, height, thickness, 2, 0.003),
            new THREE.MeshStandardMaterial({
              color: bookPalette[(b + s * 2) % bookPalette.length],
              roughness: 0.65,
            })
          );
          book.position.set(0, sy + 0.015 + height * 0.5, curZ);
          book.castShadow = true;
          libGroup.add(book);
          curZ += thickness + 0.008;
          if (b === 5) curZ += 0.18; // Leave space for sculptural bookend
        }
      }
    }

    // Illuminated Education & Certifications Plaque mounted beside the Bookshelf
    const plaqueFrame = new THREE.Mesh(
      new RoundedBoxGeometry(0.04, 0.92, 1.32, 3, 0.008),
      steelMat
    );
    plaqueFrame.position.set(-0.31, 1.62, 1.55);
    libGroup.add(plaqueFrame);

    this.aboutPlaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, 0.86),
      new THREE.MeshBasicMaterial({ map: createAboutPlaqueTexture(data) })
    );
    this.aboutPlaqueMesh.rotation.y = Math.PI / 2;
    this.aboutPlaqueMesh.position.set(-0.285, 1.62, 1.55);
    libGroup.add(this.aboutPlaqueMesh);
    this.registerInteractive(this.aboutPlaqueMesh, 'about');
  }

  private buildSkillsMatrixStation(data: PortfolioData) {
    // East Wall North: Interactive 3D Floating Skills Matrix (x = 4.22, z = -0.85)
    const skillsGroup = new THREE.Group();
    skillsGroup.position.set(4.22, 1.48, -0.85);
    skillsGroup.rotation.y = -Math.PI / 2;
    this.root.add(skillsGroup);

    const backPanel = new THREE.Mesh(
      new RoundedBoxGeometry(2.15, 1.68, 0.05, 4, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x0d1424, roughness: 0.25, metalness: 0.65 })
    );
    backPanel.receiveShadow = true;
    skillsGroup.add(backPanel);
    this.registerInteractive(backPanel, 'skills');

    // Glowing perimeter trim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(2.19, 1.72, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    trim.position.z = -0.02;
    skillsGroup.add(trim);

    // 12 Animated 3D Skill Modules (4 columns x 3 rows) with Crisp Canvas Labels + Floating 3D Gems
    this.skillNodes = [];
    data.skills.slice(0, 12).forEach((skill, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const nx = -0.74 + col * 0.495;
      const ny = 0.48 - row * 0.48;

      const nodeGrp = new THREE.Group();
      nodeGrp.position.set(nx, ny, 0.06);

      // Badge tile canvas texture
      const badgeCanvas = document.createElement('canvas');
      badgeCanvas.width = 256;
      badgeCanvas.height = 160;
      const bCtx = badgeCanvas.getContext('2d')!;
      bCtx.fillStyle = '#131e35';
      bCtx.fillRect(0, 0, 256, 160);
      bCtx.strokeStyle = skill.accent;
      bCtx.lineWidth = 6;
      bCtx.strokeRect(4, 4, 248, 152);

      bCtx.fillStyle = '#f8fafc';
      bCtx.font = 'bold 28px sans-serif';
      bCtx.textAlign = 'center';
      bCtx.fillText(skill.name, 128, 78);

      bCtx.fillStyle = skill.accent;
      bCtx.font = '600 18px monospace';
      bCtx.fillText(`${skill.level}% PROFICIENCY`, 128, 118);

      const badgeTex = new THREE.CanvasTexture(badgeCanvas);
      badgeTex.colorSpace = THREE.SRGBColorSpace;

      const tile = new THREE.Mesh(
        new RoundedBoxGeometry(0.42, 0.27, 0.03, 3, 0.008),
        new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.3, metalness: 0.25 })
      );
      nodeGrp.add(tile);

      // Floating 3D crystalline polyhedron above tile corner
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.042, 0),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(skill.accent),
          emissive: new THREE.Color(skill.accent),
          emissiveIntensity: 0.45,
          roughness: 0.2,
          metalness: 0.7,
        })
      );
      orb.position.set(0, 0.16, 0.05);
      nodeGrp.add(orb);
      this.skillNodes.push(orb);

      skillsGroup.add(nodeGrp);
      this.registerInteractive(tile, 'skills');
    });
  }

  private buildProjectsGalleryStation(data: PortfolioData) {
    // East Wall South: Project showcase displays + rental-car pedestal
    const galleryGroup = new THREE.Group();
    galleryGroup.position.set(4.22, 0, 1.65);
    galleryGroup.rotation.y = -Math.PI / 2;
    this.root.add(galleryGroup);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f1522, roughness: 0.3, metalness: 0.75 });
    this.projectScreenMeshes = [];

    // 4 Illuminated Wall Project Screens (2x2 grid)
    data.projects.slice(0, 4).forEach((proj, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = -0.62 + col * 1.24;
      const py = 1.92 - row * 0.78;

      const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.68, 0.04, 4, 0.01), frameMat);
      bezel.position.set(px, py, 0);
      bezel.castShadow = true;
      galleryGroup.add(bezel);

      const pTex = this.textureLoader.load(proj.screenshot);
      pTex.colorSpace = THREE.SRGBColorSpace;

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.06, 0.62),
        new THREE.MeshBasicMaterial({ map: pTex })
      );
      screen.position.set(px, py, 0.022);
      galleryGroup.add(screen);
      this.projectScreenMeshes.push(screen);
      this.registerInteractive(screen, 'projects');
    });

    // Showcase plinth
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.31, 0.86, 28),
      new THREE.MeshStandardMaterial({ color: 0x141b2b, roughness: 0.35, metalness: 0.65 })
    );
    plinth.position.set(0, 0.43, 0.58);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    galleryGroup.add(plinth);
    this.registerInteractive(plinth, 'projects');

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.008, 12, 36),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(0, 0.865, 0.58);
    galleryGroup.add(glowRing);

    // Miniature rental-car sculpture (Vehicle Rental Management) rotating on the plinth
    this.bikeDisplayGroup.position.set(0, 0.97, 0.58);
    galleryGroup.add(this.bikeDisplayGroup);

    const paintMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2, metalness: 0.7 });
    const glassCarMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.8 });
    const tyreMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.75 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.9 });

    const carBody = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.07, 0.15, 4, 0.025), paintMat);
    carBody.position.set(0, 0.05, 0);
    this.bikeDisplayGroup.add(carBody);

    const cabin = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.065, 0.13, 4, 0.025), glassCarMat);
    cabin.position.set(-0.01, 0.1, 0);
    this.bikeDisplayGroup.add(cabin);

    [[-0.11, 0.075], [0.11, 0.075], [-0.11, -0.075], [0.11, -0.075]].forEach(([wx, wz]) => {
      const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 18), tyreMat);
      tyre.rotation.x = Math.PI / 2;
      tyre.position.set(wx, 0.036, wz);
      this.bikeDisplayGroup.add(tyre);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.032, 12), hubMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.036, wz);
      this.bikeDisplayGroup.add(hub);
    });
  }

  private buildLoungeExperienceAndContact(data: PortfolioData) {
    // 1. Woven Studio Area Rug in Center-South Lounge
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.3),
      new THREE.MeshStandardMaterial({ map: createStudioRugTexture(), roughness: 0.92 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.1, 0.006, 1.85);
    rug.receiveShadow = true;
    this.root.add(rug);

    // 2. Designer Charcoal Bouclé Sofa & Walnut Oval Coffee Table (South-East of lounge)
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(0.25, 0, 3.12);
    sofaGroup.rotation.y = Math.PI; // Facing North into the studio
    this.root.add(sofaGroup);

    const boucleMat = new THREE.MeshStandardMaterial({ color: 0x222938, roughness: 0.88 });
    const cushionAccentMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.78 });

    const sofaBase = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.34, 0.82, 5, 0.04), boucleMat);
    sofaBase.position.set(0, 0.22, 0);
    sofaBase.castShadow = true;
    sofaBase.receiveShadow = true;
    sofaGroup.add(sofaBase);

    const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.46, 0.22, 5, 0.04), boucleMat);
    sofaBack.position.set(0, 0.54, -0.30);
    sofaBack.castShadow = true;
    sofaGroup.add(sofaBack);

    [-0.86, 0.86].forEach((ax) => {
      const arm = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.36, 0.82, 4, 0.035), boucleMat);
      arm.position.set(ax, 0.44, 0);
      arm.castShadow = true;
      sofaGroup.add(arm);
    });

    const throwPillow = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.30, 0.12, 4, 0.03), cushionAccentMat);
    throwPillow.position.set(-0.62, 0.52, -0.14);
    throwPillow.rotation.set(0.2, 0.25, 0.12);
    sofaGroup.add(throwPillow);

    // Walnut Oval Coffee Table
    const walnutMat = new THREE.MeshStandardMaterial({ map: createWalnutWoodTexture(), roughness: 0.38 });
    const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.035, 32), walnutMat);
    coffeeTop.scale.set(1.45, 1, 0.82);
    coffeeTop.position.set(0.25, 0.38, 2.05);
    coffeeTop.castShadow = true;
    coffeeTop.receiveShadow = true;
    this.root.add(coffeeTop);

    [-0.38, 0.38].forEach((lx) => {
      const cLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.016, 0.37, 12),
        new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.4, metalness: 0.8 })
      );
      cLeg.position.set(0.25 + lx, 0.185, 2.05);
      cLeg.castShadow = true;
      this.root.add(cLeg);
    });

    // 3. Illuminated Career Timeline Display on South Wall (z = 3.88)
    const timelineFrame = new THREE.Mesh(
      new RoundedBoxGeometry(2.35, 1.35, 0.045, 4, 0.01),
      new THREE.MeshStandardMaterial({ color: 0x0f1626, roughness: 0.3, metalness: 0.75 })
    );
    timelineFrame.position.set(0.25, 1.85, 3.88);
    this.root.add(timelineFrame);

    this.timelineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 1.26),
      new THREE.MeshBasicMaterial({ map: createTimelineBoardTexture(data) })
    );
    this.timelineMesh.rotation.y = Math.PI;
    this.timelineMesh.position.set(0.25, 1.85, 3.855);
    this.root.add(this.timelineMesh);
    this.registerInteractive(this.timelineMesh, 'experience');

    // 4. Interactive Contact Kiosk Pedestal (South-West at x = -1.85, z = 3.25)
    const kioskGroup = new THREE.Group();
    kioskGroup.position.set(-1.85, 0, 3.25);
    kioskGroup.rotation.y = Math.PI; // Facing North into room
    this.root.add(kioskGroup);

    const kioskStand = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 1.08, 0.24, 4, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x121928, roughness: 0.32, metalness: 0.78 })
    );
    kioskStand.position.y = 0.54;
    kioskStand.castShadow = true;
    kioskGroup.add(kioskStand);

    const kioskCanvas = document.createElement('canvas');
    kioskCanvas.width = 512;
    kioskCanvas.height = 384;
    const kCtx = kioskCanvas.getContext('2d')!;
    kCtx.fillStyle = '#0b1324';
    kCtx.fillRect(0, 0, 512, 384);
    kCtx.strokeStyle = '#34d399';
    kCtx.lineWidth = 6;
    kCtx.strokeRect(10, 10, 492, 364);
    kCtx.fillStyle = '#34d399';
    kCtx.font = 'bold 18px monospace';
    kCtx.fillText('CONNECT WITH MOHAMED NIYAS', 36, 56);
    kCtx.fillStyle = '#f8fafc';
    kCtx.font = 'bold 26px sans-serif';
    kCtx.fillText("Let's Build Together", 36, 104);
    kCtx.fillStyle = '#94a3b8';
    kCtx.font = '16px monospace';
    kCtx.fillText('Email • LinkedIn • GitHub • Resume', 36, 152);
    kCtx.fillStyle = '#0284c7';
    kCtx.fillRect(36, 200, 440, 62);
    kCtx.fillStyle = '#ffffff';
    kCtx.font = 'bold 20px sans-serif';
    kCtx.fillText('CLICK TO OPEN CONTACT & RESUME', 64, 238);

    const kioskTex = new THREE.CanvasTexture(kioskCanvas);
    kioskTex.colorSpace = THREE.SRGBColorSpace;

    const kioskHead = new THREE.Mesh(
      new RoundedBoxGeometry(0.68, 0.50, 0.04, 4, 0.01),
      new THREE.MeshStandardMaterial({ color: 0x0e1524, roughness: 0.25, metalness: 0.8 })
    );
    kioskHead.position.set(0, 1.18, 0.05);
    kioskHead.rotation.x = -0.45;
    kioskHead.castShadow = true;
    kioskGroup.add(kioskHead);

    const kioskScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.44),
      new THREE.MeshBasicMaterial({ map: kioskTex })
    );
    kioskScreen.position.set(0, 1.185, 0.072);
    kioskScreen.rotation.x = -0.45;
    kioskGroup.add(kioskScreen);
    this.registerInteractive(kioskScreen, 'contact');
    this.registerInteractive(kioskStand, 'contact');
  }

  private buildIndoorPlants() {
    const buildLushPlant = (px: number, pz: number, scale = 1.0) => {
      const plantGrp = new THREE.Group();
      plantGrp.position.set(px, 0, pz);
      plantGrp.scale.setScalar(scale);

      const potMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.62 });
      const soilMat = new THREE.MeshStandardMaterial({ color: 0x261810, roughness: 0.95 });
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x1f6f43,
        roughness: 0.42,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x1b4d2e, roughness: 0.65 });

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.42, 24), potMat);
      pot.position.y = 0.21;
      pot.castShadow = true;
      pot.receiveShadow = true;
      plantGrp.add(pot);

      const soil = new THREE.Mesh(new THREE.CircleGeometry(0.205, 20), soilMat);
      soil.rotation.x = -Math.PI / 2;
      soil.position.y = 0.415;
      plantGrp.add(soil);

      const frondCount = 11;
      for (let i = 0; i < frondCount; i++) {
        const angle = (i / frondCount) * Math.PI * 2 + 0.3;
        const h = 0.45 + (i % 4) * 0.16;
        const spread = 0.18 + (i % 3) * 0.08;

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, h, 8), stemMat);
        stem.position.set(Math.sin(angle) * spread * 0.45, 0.40 + h * 0.45, Math.cos(angle) * spread * 0.45);
        stem.rotation.z = -Math.sin(angle) * 0.36;
        stem.rotation.x = Math.cos(angle) * 0.36;
        plantGrp.add(stem);

        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), leafMat);
        leaf.scale.set(0.82, 0.08, 1.55);
        leaf.position.set(Math.sin(angle) * (spread + 0.09), 0.40 + h * 0.88, Math.cos(angle) * (spread + 0.09));
        leaf.rotation.y = angle;
        leaf.rotation.x = 0.48;
        leaf.castShadow = true;
        plantGrp.add(leaf);
      }

      this.root.add(plantGrp);
    };

    // Northwest corner beside window & Command Desk
    buildLushPlant(-3.45, -2.85, 1.12);
    // Northeast corner beside Command Desk & Skills Matrix
    buildLushPlant(3.45, -2.85, 1.05);
    // Southwest corner beside Contact Kiosk
    buildLushPlant(-3.55, 3.15, 0.92);
  }

  private buildStationBeacons() {
    (Object.keys(STUDIO_STATIONS) as SectionId[]).forEach((secId) => {
      const station = STUDIO_STATIONS[secId];
      const [tx, , tz] = station.targetPosition;

      const ringGeo = new THREE.RingGeometry(0.24, 0.29, 32);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: secId === 'home' ? 0x38bdf8 : 0x94a3b8,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(tx, 0.012, tz);
      this.root.add(ring);
      this.stationRings.set(secId, ring);

      // Subtle clickable disc inside ring
      const hitDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.32, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitDisc.rotation.x = -Math.PI / 2;
      hitDisc.position.set(tx, 0.015, tz);
      this.root.add(hitDisc);
      this.registerInteractive(hitDisc, secId);
    });
  }

  private buildAtmosphericParticles() {
    // Subtle golden sunlight dust motes floating near the panoramic window
    const dustCount = 110;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3 + 0] = -4.0 + Math.random() * 6.8;
      dustPos[i * 3 + 1] = 0.35 + Math.random() * 2.75;
      dustPos[i * 3 + 2] = -2.8 + Math.random() * 5.8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffe8b8,
      size: 0.022,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.dustParticles = new THREE.Points(dustGeo, dustMat);
    this.root.add(this.dustParticles);

    // Subtle coffee mug rising steam motes on desk
    const steamCount = 16;
    const steamPos = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      steamPos[i * 3 + 0] = -0.78 + (Math.random() - 0.5) * 0.03;
      steamPos[i * 3 + 1] = 0.87 + (i / steamCount) * 0.18;
      steamPos[i * 3 + 2] = -1.76 + (Math.random() - 0.5) * 0.03;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    this.mugSteamParticles = new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({
        color: 0xf8fafc,
        size: 0.018,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      })
    );
    this.root.add(this.mugSteamParticles);
  }

  public refreshDynamicPortfolioTextures(data: PortfolioData) {
    if (this.timelineMesh) {
      const mat = this.timelineMesh.material as THREE.MeshBasicMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = createTimelineBoardTexture(data);
      mat.needsUpdate = true;
    }
    if (this.aboutPlaqueMesh) {
      const mat = this.aboutPlaqueMesh.material as THREE.MeshBasicMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = createAboutPlaqueTexture(data);
      mat.needsUpdate = true;
    }
    data.projects.slice(0, 4).forEach((proj, idx) => {
      const mesh = this.projectScreenMeshes[idx];
      if (mesh) {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        const tex = this.textureLoader.load(proj.screenshot);
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.needsUpdate = true;
      }
    });
  }

  public setPerformanceTier(tier: PerformanceTier) {
    if (tier === 'low') {
      this.sunLight.castShadow = false;
      this.deskLampSpot.visible = false;
      if (this.dustParticles) this.dustParticles.visible = false;
      if (this.mugSteamParticles) this.mugSteamParticles.visible = false;
    } else if (tier === 'balanced') {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.deskLampSpot.visible = true;
      if (this.dustParticles) this.dustParticles.visible = true;
      if (this.mugSteamParticles) this.mugSteamParticles.visible = true;
    } else {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      this.deskLampSpot.visible = true;
      if (this.dustParticles) this.dustParticles.visible = true;
      if (this.mugSteamParticles) this.mugSteamParticles.visible = true;
    }
  }

  public update(elapsed: number, dt: number, activeSection: SectionId, isCharacterTyping: boolean) {
    this.screenUpdater.update(elapsed, isCharacterTyping);

    // Animate floating 3D skill polyhedra
    this.skillNodes.forEach((orb, idx) => {
      orb.rotation.y = elapsed * 1.1 + idx * 0.5;
      orb.rotation.x = Math.sin(elapsed * 0.9 + idx) * 0.35;
      orb.position.y = 0.16 + Math.sin(elapsed * 2.0 + idx * 0.7) * 0.015;
    });

    // Slowly rotate the miniature rental car on its showcase plinth
    this.bikeDisplayGroup.rotation.y = elapsed * 0.55;

    // Pulse active station floor beacon
    this.stationRings.forEach((ring, secId) => {
      const mat = ring.material as THREE.MeshBasicMaterial;
      const isActive = secId === activeSection;
      mat.color.setHex(isActive ? 0x38bdf8 : 0x94a3b8);
      mat.opacity = isActive ? 0.65 + Math.sin(elapsed * 3.5) * 0.2 : 0.28;
      const s = isActive ? 1.06 + Math.sin(elapsed * 3.5) * 0.05 : 1.0;
      ring.scale.setScalar(s);
    });

    // Gentle upward drift on coffee mug steam & sunbeam dust
    if (this.mugSteamParticles && this.mugSteamParticles.visible) {
      const attr = this.mugSteamParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) + dt * 0.085;
        if (y > 1.08) y = 0.86;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }

    if (this.dustParticles && this.dustParticles.visible) {
      this.dustParticles.rotation.y = Math.sin(elapsed * 0.05) * 0.04;
    }
  }

  private registerInteractive(mesh: THREE.Object3D, sectionId: SectionId) {
    this.interactiveTargets.push({ mesh, sectionId });
  }

  public dispose() {
    this.screenUpdater.dispose();
  }
}

function BoxOrRounded(w: number, h: number, d: number) {
  return new RoundedBoxGeometry(w, h, d, 2, 0.006);
}
