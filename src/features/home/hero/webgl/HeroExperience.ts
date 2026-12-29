/**
 * HeroExperience — the floating SPRAX emblem as a physical, metallic object.
 *
 * The emblem's silhouette was traced from the supplied artwork into straight-edged
 * polygons (see brand pipeline) and is extruded here into a bevelled slab. The
 * front face shows the original artwork pixel-for-pixel; sides and bevels are
 * shaded as polished metal reflecting a procedural studio. The three metal
 * components (navy, gold, silver) exist as separate pieces for the opening.
 */
import * as THREE from 'three';
import geoJson from '../../../../assets/brand/emblem-geometry.json';
import textureUrl from '../../../../assets/brand/emblem-texture.webp';
import { Spring } from '../../../../shared/lib/spring';
import { pointer, pointerIdle } from '../../../../shared/lib/pointer';
import { DEG, clamp, damp, lerp, smoothstep } from '../../../../shared/lib/math';
import type { Quality } from '../../../../shared/lib/device';
import { gsap } from '../../../../shared/lib/gsap';
import * as SH from './shaders';

type Poly = number[][];
interface ShapeDef {
  outer: Poly;
  holes: Poly[];
}
interface EmblemGeo {
  width: number;
  height: number;
  silhouette: ShapeDef[];
  pieces: Record<'navy' | 'gold' | 'silver', ShapeDef[]>;
}
const GEO = geoJson as unknown as EmblemGeo;

export interface HeroOptions {
  quality: Quality;
  reducedMotion: boolean;
  finePointer: boolean;
  dpr: number;
}

const FOV = 30;
const CAM_Z = 6;
const CAM_Y = 0.72;
const DEPTH = 0.085; // slab thickness (emblem height = 1)
const BEVEL = 0.0085;

const toV2 = (p: number[]) => new THREE.Vector2((p[0] - GEO.width / 2) / GEO.height, (GEO.height / 2 - p[1]) / GEO.height);

function buildGeometry(defs: ShapeDef[], bevel: number) {
  const shapes = defs.map((d) => {
    const s = new THREE.Shape(d.outer.map(toV2));
    s.holes = d.holes.map((h) => new THREE.Path(h.map(toV2)));
    return s;
  });
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth: DEPTH,
    steps: 1,
    curveSegments: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelOffset: -bevel * 0.8,
    bevelSegments: 3,
  });
  g.translate(0, 0, -DEPTH / 2);
  // map every vertex (caps, sides, bevels) into the artwork texture by its XY
  const pos = g.getAttribute('position');
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  const k = GEO.height / GEO.width;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) * k + 0.5, pos.getY(i) + 0.5);
  uv.needsUpdate = true;
  g.computeBoundingBox();
  return g;
}

interface Piece {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  from: { p: THREE.Vector3; r: THREE.Euler };
  p: number;
}

export class HeroExperience {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private anchor = new THREE.Group();
  private motion = new THREE.Group();
  private full!: THREE.Mesh;
  private pieces: Piece[] = [];
  private halo!: THREE.Mesh;
  private floor!: THREE.Mesh;
  private particles!: THREE.Points;
  private bg!: THREE.Mesh;
  private shared!: Record<string, THREE.IUniform>;
  private bgU!: Record<string, THREE.IUniform>;
  private floorU!: Record<string, THREE.IUniform>;
  private haloU!: Record<string, THREE.IUniform>;
  private partU!: Record<string, THREE.IUniform>;

  private rotX = new Spring(0, 30, 10);
  private rotY = new Spring(0, 30, 10);
  private posX = new Spring(0, 22, 8.6);
  private posY = new Spring(0, 22, 8.6);
  private lightX = new Spring(0, 70, 15);
  private lightY = new Spring(0, 70, 15);
  private camX = new Spring(0, 14, 7);
  private camY = new Spring(0, 14, 7);
  private presence = 0;
  private ptrX = 0;
  private ptrY = 0;

  private scrollTarget = 0;
  private scroll = 0;
  private time = 0;
  private lastTick = 0;
  private active = false;
  private disposed = false;
  private tmpV = new THREE.Vector3();

  private width = 1;
  private height = 1;
  private dpr: number;
  private baseScale = 1;
  private basePos = new THREE.Vector3();
  private worldPerPx = 0.01;
  private portrait = false;

  private frameTimes: number[] = [];
  private nextSweep = 9;
  private sweepTween: gsap.core.Tween | null = null;
  private introTl: gsap.core.Timeline | null = null;

  readonly st = {
    exposure: 1,
    env: 1,
    intro: 1,
    streak: 0,
    ring: 1,
    particles: 1,
    interact: 1,
    sweep: -2,
    sweepAmt: 0,
  };

  constructor(
    private canvas: HTMLCanvasElement,
    private stageEl: HTMLElement,
    private opts: HeroOptions,
  ) {
    this.dpr = opts.dpr;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: opts.quality !== 'low',
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x03060d, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
    this.camera.position.set(0, CAM_Y, CAM_Z);
    this.camera.lookAt(0, 0, 0);
    this.scene.add(this.anchor);
    this.anchor.add(this.motion);
  }

  /* ---------------------------------------------------------------- setup */
  async init() {
    const tex = await new THREE.TextureLoader().loadAsync(textureUrl);
    if (this.disposed) return;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;

    this.shared = {
      uMap: { value: tex },
      uLightPos: { value: new THREE.Vector3(0.4, 1.0, 3.2) },
      uSweep: { value: -2 },
      uSweepAmt: { value: 0 },
      uExposure: { value: 1 },
      uEnv: { value: 1 },
    };
    const makeMat = () =>
      new THREE.ShaderMaterial({
        uniforms: { ...this.shared, uOpacity: { value: 1 } },
        vertexShader: SH.emblemVertex,
        fragmentShader: SH.emblemFragment,
        transparent: true,
      });

    // assembled emblem: one bevelled slab
    this.full = new THREE.Mesh(buildGeometry(GEO.silhouette, BEVEL), makeMat());
    this.motion.add(this.full);

    // the three metal components (navy, gold, silver) for the opening
    const starts: Record<string, [number[], number[]]> = {
      navy: [
        [-1.7, 1.15, -2.4],
        [0.95, -1.25, 0.55],
      ],
      gold: [
        [-1.2, -1.45, 1.7],
        [-1.05, 0.85, -0.6],
      ],
      silver: [
        [2.0, -0.35, -1.6],
        [0.6, 1.45, 0.9],
      ],
    };
    (['navy', 'gold', 'silver'] as const).forEach((key) => {
      const g = buildGeometry(GEO.pieces[key], BEVEL * 0.6);
      const c = new THREE.Vector3();
      g.boundingBox!.getCenter(c);
      g.translate(-c.x, -c.y, 0);
      const mesh = new THREE.Mesh(g, makeMat());
      const pivot = new THREE.Group();
      pivot.position.copy(c);
      pivot.add(mesh);
      pivot.visible = false;
      this.motion.add(pivot);
      const [sp, sr] = starts[key];
      this.pieces.push({
        pivot,
        mesh,
        mat: mesh.material as THREE.ShaderMaterial,
        from: { p: new THREE.Vector3(sp[0], sp[1], sp[2]), r: new THREE.Euler(sr[0], sr[1], sr[2]) },
        p: 1,
      });
      (pivot.userData as { home: THREE.Vector3 }).home = c.clone();
    });

    this.buildHalo();
    this.buildFloor();
    this.buildParticles();
    this.buildBackground();

    this.resize();
    this.renderer.compile(this.scene, this.camera);
  }

  private buildBackground() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.bgU = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2() },
      uPointerAmt: { value: 0 },
      uIntro: { value: 1 },
      uStreak: { value: 0 },
      uCenter: { value: new THREE.Vector2() },
      uScroll: { value: 0 },
      uOctaves: { value: this.opts.quality === 'high' ? 5 : this.opts.quality === 'medium' ? 4 : 3 },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.bgU,
      vertexShader: SH.bgVertex,
      fragmentShader: SH.bgFragment,
      depthTest: false,
      depthWrite: false,
    });
    this.bg = new THREE.Mesh(g, m);
    this.bg.frustumCulled = false;
    this.bg.renderOrder = -100;
    this.scene.add(this.bg);
  }

  private buildHalo() {
    this.haloU = { uTime: { value: 0 }, uRing: { value: 1 }, uIntro: { value: 1 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.haloU,
      vertexShader: SH.haloVertex,
      fragmentShader: SH.haloFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    this.halo.scale.setScalar(1.86);
    this.halo.position.z = -0.62;
    this.halo.renderOrder = -20;
    this.anchor.add(this.halo);
  }

  private buildFloor() {
    this.floorU = {
      uCenter: { value: new THREE.Vector2() },
      uTime: { value: 0 },
      uRing: { value: 1 },
      uIntro: { value: 1 },
      uLift: { value: 0 },
      uScale: { value: 1 },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.floorU,
      vertexShader: SH.floorVertex,
      fragmentShader: SH.floorFragment,
      transparent: true,
      depthWrite: false,
    });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), m);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.renderOrder = -50;
    this.scene.add(this.floor);
  }

  private buildParticles() {
    const count = this.opts.quality === 'high' ? 900 : this.opts.quality === 'medium' ? 520 : 240;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      let x = (Math.random() * 2 - 1) * 5;
      const y = (Math.random() * 2 - 1) * 2.4;
      let z = -6 + Math.random() * 8.6;
      // keep the space directly in front of the emblem clear
      if (Math.abs(x) < 1.2 && Math.abs(y) < 1.1 && z > 0.4) z = -1 - Math.random() * 4;
      if (z > 2.2) x *= 1.4;
      pos.set([x, y, z], i * 3);
      seed[i] = Math.random();
      size[i] = 0.6 + Math.pow(Math.random(), 3) * 2.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    this.partU = {
      uTime: { value: 0 },
      uPixelRatio: { value: this.dpr },
      uIntro: { value: 1 },
      uPointer: { value: new THREE.Vector2() },
      uPointerAmt: { value: 0 },
      uFocus: { value: CAM_Z },
      uScroll: { value: 0 },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.partU,
      vertexShader: SH.particleVertex,
      fragmentShader: SH.particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.particles = new THREE.Points(g, m);
    this.particles.frustumCulled = false;
    this.particles.renderOrder = 10;
    this.scene.add(this.particles);
  }

  /* --------------------------------------------------------------- layout */
  resize() {
    if (!this.bgU) return;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.width = w;
    this.height = h;
    this.portrait = h > w * 1.05;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.bgU.uRes.value.set(w, h);
    this.partU.uPixelRatio.value = this.dpr;

    // map the DOM stage box (document position, scrollY = 0) onto the z = 0 plane
    const rect = this.stageEl.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const cx = rect.left + rect.width / 2;
    const cy = top + rect.height / 2;
    const rest = new THREE.PerspectiveCamera(FOV, w / h, 0.1, 80);
    rest.position.set(0, CAM_Y, CAM_Z);
    rest.lookAt(0, 0, 0);
    rest.updateMatrixWorld();
    const ndc = new THREE.Vector3((cx / w) * 2 - 1, -(cy / h) * 2 + 1, 0.5).unproject(rest);
    const dir = ndc.sub(rest.position).normalize();
    const t = -rest.position.z / dir.z;
    this.basePos.copy(rest.position).addScaledVector(dir, t);
    const dist = rest.position.distanceTo(this.basePos);
    this.worldPerPx = (2 * dist * Math.tan((FOV * DEG) / 2)) / h;
    this.baseScale = rect.height * this.worldPerPx;
  }

  /* ---------------------------------------------------------------- input */
  setScroll(p: number) {
    this.scrollTarget = clamp(p, 0, 1);
  }

  setActive(on: boolean) {
    if (on === this.active || this.disposed) return;
    this.active = on;
    if (on) {
      this.lastTick = 0;
      gsap.ticker.add(this.tick);
    } else gsap.ticker.remove(this.tick);
  }

  /* ---------------------------------------------------------------- intro */
  prepareIntro() {
    Object.assign(this.st, { exposure: 0, intro: 0, streak: 0, ring: 0, particles: 0, interact: 0, sweepAmt: 0 });
    this.full.visible = false;
    for (const pc of this.pieces) {
      pc.pivot.visible = true;
      pc.p = 0;
    }
    this.applyPieces();
  }

  playIntro(seconds: number, onDone?: () => void) {
    const st = this.st;
    const tl = gsap.timeline({ onComplete: () => onDone?.() });
    // pieces assemble while streak, ring, particles and sweep run alongside;
    // the times below are relative and get squeezed into `seconds`
    tl.to(st, { streak: 1, duration: 0.7, ease: 'power2.inOut' }, 0);
    tl.to(st, { exposure: 1, duration: 0.7, ease: 'power2.out' }, 0.1);
    tl.to(st, { intro: 1, duration: 1.0, ease: 'power2.inOut' }, 0.15);
    this.pieces.forEach((pc, i) => {
      tl.to(pc, { p: 1, duration: 0.95, ease: 'power3.inOut', onUpdate: () => this.applyPieces() }, 0.1 + i * 0.08);
    });
    tl.call(() => this.lock(), [], 1.22);
    tl.to(st, { particles: 1, duration: 1.2, ease: 'power1.inOut' }, 0.3);
    tl.to(st, { ring: 1, duration: 0.8, ease: 'power3.inOut' }, 0.7);
    tl.fromTo(st, { sweep: -1.1 }, { sweep: 1.2, duration: 0.5, ease: 'power2.inOut' }, 1.0);
    tl.to(st, { sweepAmt: 1.1, duration: 0.15, ease: 'power1.out' }, 1.0);
    tl.to(st, { sweepAmt: 0, duration: 0.3, ease: 'power1.in' }, 1.2);
    tl.to(st, { interact: 1, duration: 0.5, ease: 'power2.inOut' }, 1.0);
    tl.duration(seconds);
    this.introTl = tl;
    return tl;
  }

  /** Jump the opening to its final state. */
  finishIntro() {
    // skipped before the opening began: the meshes may not exist yet
    if (!this.introTl) return;
    this.introTl.progress(1);
    this.introTl = null;
    this.lock();
    Object.assign(this.st, { exposure: 1, intro: 1, ring: 1, particles: 1, interact: 1, sweepAmt: 0 });
  }

  /** brief settle for return visits */
  playSettle() {
    const st = this.st;
    st.exposure = 0.0;
    st.intro = 0.2;
    st.ring = 0.0;
    st.particles = 0;
    const tl = gsap.timeline();
    tl.to(st, { exposure: 1, duration: 1.2, ease: 'power2.out' }, 0);
    tl.to(st, { intro: 1, particles: 1, duration: 1.6, ease: 'power2.out' }, 0);
    tl.to(st, { ring: 1, duration: 1.8, ease: 'power3.inOut' }, 0.2);
    tl.fromTo(st, { sweep: -1.1 }, { sweep: 1.2, duration: 1.4, ease: 'power2.inOut' }, 0.35);
    tl.to(st, { sweepAmt: 0.8, duration: 0.4 }, 0.35).to(st, { sweepAmt: 0, duration: 0.7 }, 1.1);
    return tl;
  }

  private lock() {
    for (const pc of this.pieces) {
      pc.p = 1;
      pc.pivot.visible = false;
    }
    this.full.visible = true;
  }

  private applyPieces() {
    for (const pc of this.pieces) {
      const k = 1 - pc.p;
      const home = (pc.pivot.userData as { home: THREE.Vector3 }).home;
      pc.pivot.position.set(home.x + pc.from.p.x * k, home.y + pc.from.p.y * k, pc.from.p.z * k);
      pc.pivot.rotation.set(pc.from.r.x * k, pc.from.r.y * k, pc.from.r.z * k);
      pc.mat.uniforms.uOpacity.value = smoothstep(0.0, 0.38, pc.p);
    }
  }

  /* ----------------------------------------------------------------- loop */
  private tick = (time: number) => {
    if (this.disposed) return;
    const dt = this.lastTick ? Math.min(time - this.lastTick, 1 / 20) : 1 / 60;
    this.lastTick = time;
    this.time += dt;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
    this.adapt(dt);
  };

  private update(dt: number) {
    const st = this.st;
    const t = this.time;
    const rm = this.opts.reducedMotion;
    const idle = pointerIdle();

    // ---- pointer presence & autonomous motion
    let tx = 0;
    let ty = 0;
    if (this.opts.finePointer && pointer.type === 'mouse') {
      const present = pointer.inside && idle < 2.6 ? 1 : 0;
      this.presence = damp(this.presence, present, present ? 3.2 : 0.9, dt);
      tx = pointer.nx;
      ty = pointer.ny;
    } else {
      const touching = idle < 1.6;
      this.presence = damp(this.presence, touching ? 1 : 0, touching ? 4 : 1.2, dt);
      const ax = Math.sin(t * 0.31) * 0.55 + Math.sin(t * 0.13) * 0.2;
      const ay = Math.sin(t * 0.23 + 1.3) * 0.42;
      tx = lerp(ax, pointer.nx, this.presence);
      ty = lerp(ay, pointer.ny, this.presence);
    }
    const w = this.opts.finePointer ? this.presence : 1;
    const interact = st.interact * (rm ? 0.25 : 1);
    this.ptrX = damp(this.ptrX, pointer.nx, 6, dt);
    this.ptrY = damp(this.ptrY, pointer.ny, 6, dt);

    this.rotY.target = tx * 15 * DEG * w * interact;
    this.rotX.target = -ty * 12 * DEG * w * interact;
    this.posX.target = tx * 26 * w * interact;
    this.posY.target = ty * 18 * w * interact;
    this.lightX.target = tx * w;
    this.lightY.target = ty * w;
    this.camX.target = tx * 0.2 * w * interact;
    this.camY.target = ty * 0.12 * w * interact;
    for (const s of [this.rotX, this.rotY, this.posX, this.posY, this.lightX, this.lightY, this.camX, this.camY]) s.step(dt);

    // ---- scroll choreography (smoothed)
    this.scroll = damp(this.scroll, this.scrollTarget, 7, dt);
    const sp = this.scroll;
    const a = smoothstep(0, 0.42, sp);
    const b = smoothstep(0.32, 1, sp);
    const out = smoothstep(0.78, 1, sp);

    // ---- float: slow levitation + organic sway (amplitudes in px → world)
    const fl = rm ? 0 : 1;
    const floatPx = Math.sin((t / 6.2) * Math.PI * 2) * 14 * fl;
    const swayY = (Math.sin(t * 0.57) * 2.6 + Math.sin(t * 0.23) * 1.4) * DEG * fl;
    const swayX = Math.sin(t * 0.43 + 1.1) * 1.6 * DEG * fl;
    const swayZ = Math.sin(t * 0.31 + 0.4) * 1.2 * DEG * fl;

    const px = this.worldPerPx;
    const s = this.baseScale;
    const shiftX = this.portrait ? 0 : a * this.width * 0.26 * px;
    const shiftY = (this.portrait ? a * this.height * 0.2 : a * this.height * 0.02) * px + b * this.height * 0.08 * px;
    const scale = s * lerp(1, this.portrait ? 0.62 : 0.74, a) * lerp(1, 0.88, out);

    this.anchor.position.set(this.basePos.x + shiftX, this.basePos.y + shiftY, this.basePos.z - out * 0.6);
    this.anchor.scale.setScalar(scale);
    this.motion.position.set((this.posX.value * px) / scale, (this.posY.value * px + floatPx * px) / scale, 0);
    this.motion.rotation.set(
      this.rotX.value + swayX + a * 0.1,
      this.rotY.value + swayY - a * 0.42 - b * 0.38,
      swayZ + a * -0.04,
    );

    // halo: slow rotation, its own parallax depth
    this.halo.rotation.z = t * 0.02 * fl;
    this.halo.position.x = this.rotY.value * 0.18;
    this.halo.position.y = -this.rotX.value * 0.18 + (floatPx * px) / scale * 0.35;

    // ---- camera parallax
    this.camera.position.set(this.camX.value, CAM_Y + this.camY.value, CAM_Z + sp * 0.5);
    this.camera.lookAt(0, 0, 0);

    // ---- uniforms
    const exposure = st.exposure * (1 - out * 0.85);
    this.shared.uExposure.value = exposure;
    this.shared.uLightPos.value.set(this.lightX.value * 2.6 + this.anchor.position.x * 0.5, 0.9 + this.lightY.value * 1.8, 3.4);
    this.shared.uSweep.value = st.sweep;
    this.shared.uSweepAmt.value = st.sweepAmt;
    (this.full.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 1 - out;

    this.camera.updateMatrixWorld();
    const ndc = this.tmpV.copy(this.anchor.position).project(this.camera);
    this.bgU.uTime.value = t;
    this.bgU.uPointer.value.set(this.ptrX, this.ptrY);
    this.bgU.uPointerAmt.value = this.opts.finePointer ? this.presence : 0;
    this.bgU.uIntro.value = st.intro;
    this.bgU.uStreak.value = st.streak;
    this.bgU.uCenter.value.set(ndc.x, ndc.y);
    this.bgU.uScroll.value = sp;

    this.haloU.uTime.value = t;
    this.haloU.uRing.value = st.ring * (1 - out);
    this.haloU.uIntro.value = st.intro * (1 - a * 0.7) * (1 - out);

    this.floor.position.set(this.anchor.position.x, this.anchor.position.y - scale * 0.8, 0);
    this.floorU.uCenter.value.set(this.anchor.position.x, this.anchor.position.z);
    this.floorU.uTime.value = t;
    this.floorU.uRing.value = st.ring;
    this.floorU.uIntro.value = st.intro * (1 - a);
    this.floorU.uLift.value = ((floatPx * px) / scale) * 0.6;
    this.floorU.uScale.value = scale;

    this.partU.uTime.value = t;
    this.partU.uIntro.value = st.particles * (1 - out * 0.6);
    this.partU.uPointer.value.set(this.ptrX, this.ptrY);
    this.partU.uPointerAmt.value = this.opts.finePointer ? this.presence : 0;
    this.partU.uScroll.value = sp;

    // ---- an occasional glint across the metal while idle in the hero
    if (!rm && st.interact > 0.99 && sp < 0.05 && t > this.nextSweep && !this.sweepTween) {
      this.nextSweep = t + 9 + Math.random() * 4;
      st.sweep = -1.1;
      this.sweepTween = gsap.to(st, {
        sweep: 1.2,
        duration: 2.2,
        ease: 'power1.inOut',
        onUpdate: () => {
          const k = (st.sweep + 1.1) / 2.3;
          st.sweepAmt = Math.sin(k * Math.PI) * 0.4;
        },
        onComplete: () => {
          st.sweepAmt = 0;
          this.sweepTween = null;
        },
      });
    }
  }

  /** dynamic resolution: step the pixel ratio down if frames are slow */
  private adapt(dt: number) {
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 90) return;
    const avg = this.frameTimes.reduce((x, y) => x + y, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;
    if (avg > 1 / 42 && this.dpr > 1) {
      this.dpr = Math.max(1, this.dpr - 0.35);
      this.resize();
    }
  }

  renderOnce() {
    this.update(1 / 60);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.setActive(false);
    this.introTl?.kill();
    this.sweepTween?.kill();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    (this.shared?.uMap.value as THREE.Texture | undefined)?.dispose();
    this.renderer.dispose();
  }
}
