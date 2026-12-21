import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ChapterId } from '../content/storyContent';
import { createProceduralTextures } from './proceduralTextures';
import { buildPostOffice } from './buildPostOffice';
import { buildWishingTree } from './buildWishingTree';
import { buildSnowGlobe } from './buildSnowGlobe';
import { buildMidnightClock } from './buildMidnightClock';

export interface SceneCallbacks {
  onMailboxClick: () => void;
  onOrnamentClick: (id: string) => void;
  onSnowGlobeClick: () => void;
  onBackgroundTap: () => void;
  onReady: () => void;
  onWebGLUnavailable: () => void;
}

export interface SceneRuntimeState {
  chapter: ChapterId;
  activeWishId: string | null;
  clockProgress: number;
  struckMidnight: boolean;
  mailboxOpened: boolean;
}

// Pre-allocated helpers to prevent GC in animation loop
const _pointer = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _curLookAt = new THREE.Vector3(0, 1.5, 0);

// Spatial coordinates for each chapter realm so camera smoothly glides through the celestial sky
const CHAPTER_CAMERA: Record<ChapterId, { pos: [number, number, number]; look: [number, number, number] }> = {
  opening: { pos: [0, 3.2, 13.8], look: [0, 1.5, -1.0] },
  'post-office': { pos: [1.9, 3.05, 8.8], look: [0.1, 1.65, -0.3] },
  letters: { pos: [0, 3.8, 12.6], look: [0, 3.4, -2.0] },
  'wishing-tree': { pos: [0, 3.45, 9.8], look: [0, 3.0, 0] },
  'snow-globe': { pos: [0, 3.05, 7.3], look: [0, 2.55, 0] },
  'midnight-clock': { pos: [0, 0.25, 8.6], look: [0, 0.1, 0] },
  fireworks: { pos: [0, 2.2, 15.0], look: [0, 3.0, -5.0] },
  'final-letter': { pos: [0, 3.6, 13.5], look: [0, 4.6, -2.0] },
};

const REALM_OFFSET = {
  postOffice: new THREE.Vector3(0, 0, 0),
  wishingTree: new THREE.Vector3(38, 0, 0),
  snowGlobe: new THREE.Vector3(76, 0, 0),
  midnightClock: new THREE.Vector3(114, 18, 0),
};

export class StarlightSceneManager {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private isSoftwareGl = false;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  private state: SceneRuntimeState = {
    chapter: 'opening',
    activeWishId: null,
    clockProgress: 0,
    struckMidnight: false,
    mailboxOpened: false,
  };

  private hoveredMailbox = false;
  private hoveredOrnamentId: string | null = null;
  private hoveredGlobe = false;
  private pointerXNorm = 0;
  private pointerYNorm = 0;
  private lastRaycastTime = 0;

  private postOffice!: ReturnType<typeof buildPostOffice>;
  private wishingTree!: ReturnType<typeof buildWishingTree>;
  private snowGlobe!: ReturnType<typeof buildSnowGlobe>;
  private midnightClock!: ReturnType<typeof buildMidnightClock>;
  private textures!: ReturnType<typeof createProceduralTextures>;

  private shootingStar!: THREE.Group;
  private shootingStarTrail!: THREE.Points;
  private shootingStarTimer = 0;
  private shootingStarActive = false;
  private shootingStarProgress = 0;
  private shootingStarStart = new THREE.Vector3();
  private shootingStarEnd = new THREE.Vector3();

  private snowField!: THREE.Points;
  private snowSpeeds: Float32Array = new Float32Array(0);
  private starsPoints!: THREE.Points;
  private risingStar!: THREE.Group;
  private risingStarProgress = 0;
  private cloudsGroup!: THREE.Group;
  private bgEnvelopes: Array<{ mesh: THREE.Group; basePos: THREE.Vector3; phase: number; speed: number }> = [];

  private handleResizeBound: () => void;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handleClickBound: (e: MouseEvent) => void;
  private handleContextLostBound: (e: Event) => void;

  constructor(container: HTMLElement, callbacks: SceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.handleResizeBound = this.onResize.bind(this);
    this.handlePointerMoveBound = this.onPointerMove.bind(this);
    this.handleClickBound = this.onClick.bind(this);
    this.handleContextLostBound = this.onContextLost.bind(this);

    try {
      this.init();
    } catch {
      this.callbacks.onWebGLUnavailable();
    }
  }

  private detectSoftwareGl(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private init(): void {
    const testCanvas = document.createElement('canvas');
    const testGl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!testGl) {
      this.callbacks.onWebGLUnavailable();
      return;
    }
    testGl.getExtension('WEBGL_lose_context')?.loseContext();

    this.isSoftwareGl = this.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound, false);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030714);
    this.scene.fog = new THREE.FogExp2(0x04091b, 0.018);

    const aspect = width / height;
    const responsiveFov = aspect < 0.72 ? 64 : aspect < 1.0 ? 55 : 46;
    this.camera = new THREE.PerspectiveCamera(responsiveFov, aspect, 0.1, 260);
    this.camera.position.set(0, 3.2, 13.8);

    // Mandatory RoomEnvironment reflections for gold, brass, and glass
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Balanced warm/cool three-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0x88a8e6, 0x161224, 0.72);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe0a8, 1.9);
    keyLight.position.set(14, 18, 16);
    keyLight.castShadow = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 60;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ca2f0, 0.95);
    rimLight.position.set(-16, 10, -14);
    this.scene.add(rimLight);

    // Dedicated warm local key lights for each spatial realm so every scene looks sculptural
    const treeKey = new THREE.PointLight(0xffd480, 9, 26, 1.5);
    treeKey.position.set(REALM_OFFSET.wishingTree.x + 5, 7, 7);
    this.scene.add(treeKey);

    const globeKey = new THREE.PointLight(0xffe0a6, 8, 22, 1.5);
    globeKey.position.set(REALM_OFFSET.snowGlobe.x + 4, 5.5, 6);
    this.scene.add(globeKey);

    const clockKey = new THREE.PointLight(0xffd67c, 12, 24, 1.4);
    clockKey.position.set(REALM_OFFSET.midnightClock.x + 4, REALM_OFFSET.midnightClock.y + 4, 7);
    this.scene.add(clockKey);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    // Build global starfield, clouds, snow, and shooting stars
    this.buildStarfield();
    this.buildSnowField();
    this.buildClouds();
    this.buildShootingStar();
    this.buildRisingFinalStar();
    this.buildAmbientLetters();

    // Build each hero 3D realm
    this.postOffice = buildPostOffice(this.textures);
    this.postOffice.group.position.copy(REALM_OFFSET.postOffice);
    this.scene.add(this.postOffice.group);

    this.wishingTree = buildWishingTree(this.textures);
    this.wishingTree.group.position.copy(REALM_OFFSET.wishingTree);
    this.scene.add(this.wishingTree.group);

    this.snowGlobe = buildSnowGlobe(this.textures, this.isSoftwareGl);
    this.snowGlobe.group.position.copy(REALM_OFFSET.snowGlobe);
    this.scene.add(this.snowGlobe.group);

    this.midnightClock = buildMidnightClock(this.textures);
    this.midnightClock.group.position.copy(REALM_OFFSET.midnightClock);
    this.scene.add(this.midnightClock.group);

    // Pre-warm shaders once on hardware GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResizeBound);
    window.addEventListener('pointermove', this.handlePointerMoveBound, { passive: true });
    this.renderer.domElement.addEventListener('click', this.handleClickBound);

    this.callbacks.onReady();
    this.tick();
  }

  private buildStarfield(): void {
    const count = 2400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cGold = new THREE.Color(0xffe8b0);
    const cIce = new THREE.Color(0xdbe8ff);
    const cWhite = new THREE.Color(0xffffff);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.15) * 210;
      positions[i * 3 + 1] = (Math.random() - 0.25) * 78;
      positions[i * 3 + 2] = -14 - Math.random() * 88;
      const pick = Math.random();
      const col = pick < 0.35 ? cGold : pick < 0.7 ? cIce : cWhite;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.starSprite,
      size: 0.92,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.starsPoints = new THREE.Points(geo, mat);
    this.scene.add(this.starsPoints);
  }

  private buildSnowField(): void {
    const count = 650;
    const positions = new Float32Array(count * 3);
    this.snowSpeeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.2) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
      this.snowSpeeds[i] = 0.55 + Math.random() * 1.15;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.snowSprite,
      color: 0xf4f8ff,
      size: 0.19,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.snowField = new THREE.Points(geo, mat);
    this.scene.add(this.snowField);
  }

  private buildClouds(): void {
    this.cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.SpriteMaterial({
      map: this.textures.cloudSprite,
      color: 0x8ea9d9,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });

    const placements: Array<[number, number, number, number]> = [
      [-8, -1.6, -9, 12],
      [7, -2.0, -10, 14],
      [0, -3.2, -7, 16],
      [110, 12.5, -6, 15],
      [120, 14.0, -8, 13],
      [106, 22.0, -9, 14],
      [122, 23.0, -11, 16],
      [34, -1.2, -8, 14],
      [44, -1.6, -9, 13],
      [72, -1.2, -7, 13],
      [82, -1.8, -8, 14],
    ];
    placements.forEach(([x, y, z, scale]) => {
      const sprite = new THREE.Sprite(cloudMat);
      sprite.position.set(x, y, z);
      sprite.scale.set(scale * 1.5, scale * 0.75, 1);
      this.cloudsGroup.add(sprite);
    });
    this.scene.add(this.cloudsGroup);
  }

  private buildShootingStar(): void {
    this.shootingStar = new THREE.Group();
    const head = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.starSprite,
        color: 0xfff0c2,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    head.scale.set(2.4, 2.4, 1);
    this.shootingStar.add(head);

    const trailCount = 22;
    const trailPos = new Float32Array(trailCount * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    this.shootingStarTrail = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({
        map: this.textures.starSprite,
        color: 0xffd77d,
        size: 0.45,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.shootingStar.visible = false;
    this.shootingStarTrail.visible = false;
    this.scene.add(this.shootingStar, this.shootingStarTrail);

    // Launch one immediately on opening so the arrival is unforgettable!
    this.launchShootingStar(0);
  }

  private launchShootingStar(baseX: number): void {
    this.shootingStarActive = true;
    this.shootingStarProgress = 0;
    this.shootingStarStart.set(baseX - 16, 10.5, -14);
    this.shootingStarEnd.set(baseX + 16, 2.2, -16);
    this.shootingStar.visible = true;
    this.shootingStarTrail.visible = true;
  }

  private buildRisingFinalStar(): void {
    this.risingStar = new THREE.Group();
    const core = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.starSprite,
        color: 0xfff2c7,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    core.scale.set(3.2, 3.2, 1);
    const inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe8a3 })
    );
    this.risingStar.add(core, inner);
    this.risingStar.visible = false;
    this.scene.add(this.risingStar);
  }

  private buildAmbientLetters(): void {
    // Decorative floating envelopes in Chapter 3 horizon behind the interactive DOM letters
    const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xe3bc68, metalness: 0.9, roughness: 0.25 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf4ecda, roughness: 0.7 });
    const waxMat = new THREE.MeshStandardMaterial({ color: 0x991e36, emissive: 0x5c0e1c, roughness: 0.4 });
    const positions: Array<[number, number, number]> = [
      [-6.5, 4.8, -5.2],
      [6.2, 5.2, -4.6],
      [-5.1, 2.1, -6.5],
      [5.8, 2.6, -5.8],
      [-2.8, 6.2, -7.2],
      [3.1, 6.0, -7.0],
    ];
    positions.forEach(([x, y, z], i) => {
      const env = new THREE.Group();
      env.add(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.03), ivoryMat));
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.44, 0.02), goldMat);
      trim.position.z = -0.008;
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.022, 12), waxMat);
      seal.rotation.x = Math.PI / 2;
      seal.position.set(0, 0.03, 0.022);
      env.add(trim, seal);
      const basePos = new THREE.Vector3(x, y, z);
      env.position.copy(basePos);
      this.scene.add(env);
      this.bgEnvelopes.push({ mesh: env, basePos, phase: i * 1.4, speed: 0.9 + (i % 3) * 0.2 });
    });
  }

  public updateState(partial: Partial<SceneRuntimeState>): void {
    const prevChapter = this.state.chapter;
    this.state = { ...this.state, ...partial };
    if (partial.chapter && partial.chapter !== prevChapter) {
      if (partial.chapter === 'opening') {
        this.launchShootingStar(0);
      } else if (partial.chapter === 'final-letter') {
        this.risingStarProgress = 0;
        this.risingStar.visible = true;
      } else {
        this.risingStar.visible = false;
      }
      if (partial.chapter === 'post-office' || partial.chapter === 'opening') {
        this.hoveredMailbox = false;
      }
      this.hoveredOrnamentId = null;
      this.hoveredGlobe = false;
    }
    if (partial.mailboxOpened) {
      this.postOffice.triggerMailboxOpen();
    }
  }

  public triggerMailbox(): void {
    this.postOffice.triggerMailboxOpen();
  }

  public triggerOrnament(id: string): void {
    this.wishingTree.triggerOrnamentSwing(id);
  }

  public triggerSnowGlobeShake(): void {
    this.snowGlobe.shake();
  }

  private getRealmBaseX(chapter: ChapterId): number {
    switch (chapter) {
      case 'wishing-tree':
        return REALM_OFFSET.wishingTree.x;
      case 'snow-globe':
        return REALM_OFFSET.snowGlobe.x;
      case 'midnight-clock':
        return REALM_OFFSET.midnightClock.x;
      default:
        return REALM_OFFSET.postOffice.x;
    }
  }

  private getRealmBaseY(chapter: ChapterId): number {
    return chapter === 'midnight-clock' ? REALM_OFFSET.midnightClock.y : 0;
  }

  private onResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.72 ? 64 : aspect < 1.0 ? 55 : 46;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private onPointerMove(event: PointerEvent): void {
    if (this.disposed) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.pointerXNorm = THREE.MathUtils.clamp(nx, -1, 1);
    this.pointerYNorm = THREE.MathUtils.clamp(ny, -1, 1);

    // Throttle raycasting for crisp responsiveness with minimal CPU overhead
    const now = performance.now();
    if (now - this.lastRaycastTime < 48) return;
    this.lastRaycastTime = now;

    _pointer.set(nx, ny);
    this.raycaster.setFromCamera(_pointer, this.camera);

    let cursor = 'default';
    this.hoveredMailbox = false;
    this.hoveredOrnamentId = null;
    this.hoveredGlobe = false;

    if (this.state.chapter === 'post-office') {
      const hits = this.raycaster.intersectObjects(this.postOffice.mailboxHitTargets, false);
      if (hits.length > 0) {
        this.hoveredMailbox = true;
        cursor = 'pointer';
      }
    } else if (this.state.chapter === 'wishing-tree') {
      const hits = this.raycaster.intersectObjects(this.wishingTree.ornamentHitTargets, false);
      if (hits.length > 0) {
        this.hoveredOrnamentId = (hits[0].object.userData.ornamentId as string) || null;
        cursor = 'pointer';
      }
    } else if (this.state.chapter === 'snow-globe') {
      const hits = this.raycaster.intersectObjects(this.snowGlobe.globeHitTargets, false);
      if (hits.length > 0) {
        this.hoveredGlobe = true;
        cursor = 'pointer';
      }
    }

    this.renderer.domElement.style.cursor = cursor;
  }

  private onClick(event: MouseEvent): void {
    if (this.disposed) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(_pointer, this.camera);

    if (this.state.chapter === 'post-office') {
      const hits = this.raycaster.intersectObjects(this.postOffice.mailboxHitTargets, false);
      if (hits.length > 0) {
        this.postOffice.triggerMailboxOpen();
        this.callbacks.onMailboxClick();
        return;
      }
    } else if (this.state.chapter === 'wishing-tree') {
      const hits = this.raycaster.intersectObjects(this.wishingTree.ornamentHitTargets, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.ornamentId as string;
        if (id) {
          this.wishingTree.triggerOrnamentSwing(id);
          this.callbacks.onOrnamentClick(id);
          return;
        }
      }
    } else if (this.state.chapter === 'snow-globe') {
      const hits = this.raycaster.intersectObjects(this.snowGlobe.globeHitTargets, false);
      if (hits.length > 0) {
        this.snowGlobe.shake();
        this.callbacks.onSnowGlobeClick();
        return;
      }
    }

    // Open sky tap advances the story smoothly!
    this.callbacks.onBackgroundTap();
  }

  private onContextLost(e: Event): void {
    e.preventDefault();
    this.callbacks.onWebGLUnavailable();
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    const chapter = this.state.chapter;

    const baseX = this.getRealmBaseX(chapter);
    const baseY = this.getRealmBaseY(chapter);
    const preset = CHAPTER_CAMERA[chapter];

    // Gentle parallax sway coupled to pointer movement
    const swayX = this.pointerXNorm * 0.55;
    const swayY = this.pointerYNorm * 0.3;

    _targetCamPos.set(baseX + preset.pos[0] + swayX, baseY + preset.pos[1] + swayY, preset.pos[2]);
    _targetLookAt.set(baseX + preset.look[0], baseY + preset.look[1], preset.look[2]);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _targetCamPos.x, 2.8, delta);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _targetCamPos.y, 2.8, delta);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _targetCamPos.z, 2.8, delta);

    _curLookAt.x = THREE.MathUtils.damp(_curLookAt.x, _targetLookAt.x, 3.2, delta);
    _curLookAt.y = THREE.MathUtils.damp(_curLookAt.y, _targetLookAt.y, 3.2, delta);
    _curLookAt.z = THREE.MathUtils.damp(_curLookAt.z, _targetLookAt.z, 3.2, delta);
    this.camera.lookAt(_curLookAt);

    // Subtle snow cloud centered near active camera realm
    this.snowField.position.x = this.camera.position.x;
    this.snowField.position.y = this.camera.position.y - 2.0;
    const snowAttr = this.snowField.geometry.getAttribute('position') as THREE.BufferAttribute;
    const snowVisibleMult = chapter === 'fireworks' ? 0.35 : 1.0;
    for (let i = 0; i < snowAttr.count; i++) {
      let y = snowAttr.getY(i) - this.snowSpeeds[i] * delta * snowVisibleMult;
      const x = snowAttr.getX(i) + Math.sin(elapsed * 0.6 + i) * delta * 0.22;
      if (y < -6.5) y = 11.5;
      snowAttr.setXYZ(i, x, y, snowAttr.getZ(i));
    }
    snowAttr.needsUpdate = true;

    // Gentle twinkle pulse on stars
    const starMat = this.starsPoints.material as THREE.PointsMaterial;
    starMat.opacity = 0.84 + Math.sin(elapsed * 1.4) * 0.12;

    // Shooting star choreography
    this.shootingStarTimer += delta;
    if (!this.shootingStarActive && this.shootingStarTimer > 6.5) {
      this.shootingStarTimer = 0;
      this.launchShootingStar(this.camera.position.x);
    }
    if (this.shootingStarActive) {
      this.shootingStarProgress += delta * 0.42;
      if (this.shootingStarProgress >= 1) {
        this.shootingStarActive = false;
        this.shootingStar.visible = false;
        this.shootingStarTrail.visible = false;
      } else {
        const t = this.shootingStarProgress;
        this.shootingStar.position.lerpVectors(this.shootingStarStart, this.shootingStarEnd, t);
        const trailAttr = this.shootingStarTrail.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < trailAttr.count; i++) {
          const tt = Math.max(0, t - i * 0.014);
          const x = THREE.MathUtils.lerp(this.shootingStarStart.x, this.shootingStarEnd.x, tt);
          const y = THREE.MathUtils.lerp(this.shootingStarStart.y, this.shootingStarEnd.y, tt);
          const z = THREE.MathUtils.lerp(this.shootingStarStart.z, this.shootingStarEnd.z, tt);
          trailAttr.setXYZ(i, x, y, z);
        }
        trailAttr.needsUpdate = true;
        const fade = Math.sin(t * Math.PI);
        (this.shootingStarTrail.material as THREE.PointsMaterial).opacity = fade * 0.82;
      }
    }

    // Floating background envelopes in opening/letters chapters
    const showBgEnvelopes = chapter === 'letters' || chapter === 'opening';
    this.bgEnvelopes.forEach((env) => {
      env.mesh.visible = showBgEnvelopes;
      if (showBgEnvelopes) {
        env.mesh.position.y = env.basePos.y + Math.sin(elapsed * env.speed + env.phase) * 0.42;
        env.mesh.rotation.y = Math.sin(elapsed * 0.55 + env.phase) * 0.45;
        env.mesh.rotation.z = Math.cos(elapsed * 0.45 + env.phase) * 0.14;
      }
    });

    // Update hero realm animations
    this.postOffice.update(elapsed, delta, this.hoveredMailbox);
    this.wishingTree.update(elapsed, delta, this.hoveredOrnamentId, this.state.activeWishId);
    this.snowGlobe.update(elapsed, delta, this.hoveredGlobe);
    this.midnightClock.update(elapsed, delta, this.state.clockProgress, this.state.struckMidnight);

    // Rising final golden star in Chapter 8
    if (chapter === 'final-letter') {
      this.risingStarProgress = Math.min(1, this.risingStarProgress + delta * 0.09);
      const eased = 1 - Math.pow(1 - this.risingStarProgress, 2);
      this.risingStar.position.set(0, -1.5 + eased * 11.2, -3.5);
      this.risingStar.rotation.z = elapsed * 0.4;
      const pulse = 2.8 + Math.sin(elapsed * 2.1) * 0.35;
      this.risingStar.children[0].scale.set(pulse, pulse, 1);
    }

    // Update fog mood subtly per chapter
    const fog = this.scene.fog as THREE.FogExp2;
    const targetFog = chapter === 'fireworks' ? 0.008 : chapter === 'midnight-clock' ? 0.012 : 0.018;
    fog.density = THREE.MathUtils.damp(fog.density, targetFog, 2.5, delta);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResizeBound);
    window.removeEventListener('pointermove', this.handlePointerMoveBound);
    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('click', this.handleClickBound);
      this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);
      if (this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }

    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.textures?.dispose();
    this.renderer?.dispose();
  }
}
