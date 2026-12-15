/**
 * RibbonRenderer — a tiny, allocation-free Canvas 2D projector for two-sided
 * metallic ribbons. Flat-shaded triangles (origami facets), painter-sorted,
 * lit by a key light that follows the pointer. Gold/silver face, navy reverse.
 */
import { FORMS, type RibbonForm, type RibbonFormId, type Vec3 } from './forms';
import { easeInOutCubic } from '../../lib/math';

const N = 132; // samples along the ribbon

interface Sampled {
  P: Float32Array; // N*3 centre-line
  W: Float32Array; // N*3 unit width direction
  width: number;
  closed: boolean;
  flip: boolean;
  radius: number;
  form: RibbonForm;
}

type RGB = [number, number, number];

const PALETTES: Record<RibbonForm['face'], RGB[]> = {
  gold: [
    [168, 132, 76],
    [222, 196, 146],
    [200, 166, 108],
    [234, 214, 170],
  ],
  silver: [
    [146, 152, 162],
    [222, 226, 233],
    [176, 181, 190],
    [204, 184, 140],
  ],
  mixed: [
    [196, 160, 100],
    [236, 220, 186],
    [214, 216, 222],
    [170, 175, 184],
  ],
};
const NAVY: RGB = [24, 47, 82];
const SPEC: RGB = [255, 247, 232];
const RIM: RGB = [110, 150, 214];

/** soft shoulder: keeps highlights metallic instead of clipping to flat white */
const shoulder = (v: number) => (v <= 178 ? v : 178 + 77 * (1 - Math.exp(-(v - 178) / 77)));
const rgb = (r: number, g: number, b: number) => `rgb(${shoulder(r) | 0},${shoulder(g) | 0},${shoulder(b) | 0})`;

function samplePalette(p: RGB[], t: number, out: RGB) {
  const x = Math.min(Math.max(t, 0), 1) * (p.length - 1);
  const i = Math.min(Math.floor(x), p.length - 2);
  const k = x - i;
  out[0] = p[i][0] + (p[i + 1][0] - p[i][0]) * k;
  out[1] = p[i][1] + (p[i + 1][1] - p[i][1]) * k;
  out[2] = p[i][2] + (p[i + 1][2] - p[i][2]) * k;
}

function sampleForm(form: RibbonForm): Sampled {
  const P = new Float32Array(N * 3);
  const W = new Float32Array(N * 3);
  const ts = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = form.closed ? i / N : i / (N - 1);
    ts[i] = t;
    const p = form.point(t);
    P[i * 3] = p[0];
    P[i * 3 + 1] = p[1];
    P[i * 3 + 2] = p[2];
  }
  let radius = 0;
  for (let i = 0; i < N; i++) {
    const a = form.closed ? (i - 1 + N) % N : Math.max(i - 1, 0);
    const b = form.closed ? (i + 1) % N : Math.min(i + 1, N - 1);
    let tx = P[b * 3] - P[a * 3];
    let ty = P[b * 3 + 1] - P[a * 3 + 1];
    let tz = P[b * 3 + 2] - P[a * 3 + 2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    const p: Vec3 = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    const tan: Vec3 = [tx, ty, tz];
    let [wx, wy, wz] = form.widthDir(ts[i], p, tan);
    // orthogonalise against the tangent
    const d = wx * tx + wy * ty + wz * tz;
    wx -= d * tx;
    wy -= d * ty;
    wz -= d * tz;
    let wl = Math.hypot(wx, wy, wz);
    if (wl < 1e-4) {
      wx = -tz;
      wy = 0;
      wz = tx;
      wl = Math.hypot(wx, wy, wz) || 1;
    }
    wx /= wl;
    wy /= wl;
    wz /= wl;
    if (form.twist) {
      const th = form.twist(ts[i]);
      const c = Math.cos(th);
      const s = Math.sin(th);
      const cx = ty * wz - tz * wy;
      const cy = tz * wx - tx * wz;
      const cz = tx * wy - ty * wx;
      wx = wx * c + cx * s;
      wy = wy * c + cy * s;
      wz = wz * c + cz * s;
    }
    W[i * 3] = wx;
    W[i * 3 + 1] = wy;
    W[i * 3 + 2] = wz;
    radius = Math.max(radius, Math.hypot(p[0], p[1], p[2]));
  }
  return { P, W, width: form.width, closed: form.closed, flip: !!form.flip, radius: radius + form.width / 2, form };
}

const cache = new Map<RibbonFormId, Sampled>();
const getSampled = (id: RibbonFormId) => {
  let s = cache.get(id);
  if (!s) {
    s = sampleForm(FORMS[id]);
    cache.set(id, s);
  }
  return s;
};

export interface RibbonRenderOptions {
  /** pointer influence 0..1 */
  influence?: number;
  /** idle spin speed (rad/s) */
  spin?: number;
  /** fraction of the smaller canvas side the sculpture may occupy */
  fill?: number;
  /** extra rest rotation */
  offset?: { x?: number; y?: number; z?: number };
}

export class RibbonRenderer {
  private ctx: CanvasRenderingContext2D;
  private cur: Sampled;
  private prev: Sampled | null = null;
  private morph = 1;
  private w = 1;
  private h = 1;
  private dpr = 1;
  private spinAngle = 0;
  private spinVel = 0;
  private tiltX = 0;
  private tiltY = 0;
  private lightX = 0;
  private lightY = 0;
  // scratch buffers
  private V = new Float32Array(N * 2 * 3); // view-space vertices (A_i, B_i)
  private S = new Float32Array(N * 2 * 2); // screen-space
  private depth = new Float32Array(N * 2);
  private order: number[] = [];
  private quad: number[] = [0, 0, 0, 0];
  private col: RGB = [0, 0, 0];
  private ts = new Float32Array(N);
  opts: Required<RibbonRenderOptions>;

  constructor(
    private canvas: HTMLCanvasElement,
    form: RibbonFormId,
    opts: RibbonRenderOptions = {},
  ) {
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.cur = getSampled(form);
    this.opts = {
      influence: opts.influence ?? 1,
      spin: opts.spin ?? 0.12,
      fill: opts.fill ?? 0.4,
      offset: opts.offset ?? {},
    };
    for (let i = 0; i < N * 2; i++) this.order.push(i);
    this.spinAngle = Math.random() * 0.4;
  }

  get formId() {
    return this.cur.form.id;
  }

  setForm(id: RibbonFormId, animate = true) {
    if (id === this.cur.form.id) return;
    const next = getSampled(id);
    if (animate) {
      // morph from the currently displayed (possibly mid-morph) state
      this.prev = this.cur;
      this.morph = 0;
    } else {
      this.prev = null;
      this.morph = 1;
    }
    this.cur = next;
  }

  resize(w: number, h: number, dpr: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.dpr = dpr;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
  }

  /** px, py: pointer relative to the canvas centre (-1..1), active: pointer present */
  setPointer(px: number, py: number) {
    this.targetTiltX = px;
    this.targetTiltY = py;
  }
  private targetTiltX = 0;
  private targetTiltY = 0;

  nudge(velocity: number) {
    this.spinVel += velocity;
  }

  render(time: number, dt: number, still = false) {
    const { ctx, w, h } = this;
    const k = 1 - Math.exp(-dt * 3.2);
    this.tiltX += (this.targetTiltX * this.opts.influence - this.tiltX) * k;
    this.tiltY += (this.targetTiltY * this.opts.influence - this.tiltY) * k;
    const kl = 1 - Math.exp(-dt * 5);
    this.lightX += (this.targetTiltX - this.lightX) * kl;
    this.lightY += (this.targetTiltY - this.lightY) * kl;

    if (!still) {
      this.spinAngle += (this.opts.spin + this.spinVel) * dt;
      this.spinVel *= Math.exp(-dt * 2.4);
    }
    if (this.morph < 1) this.morph = Math.min(1, this.morph + dt / 0.95);
    const m = this.prev ? easeInOutCubic(this.morph) : 1;
    if (this.morph >= 1) this.prev = null;

    const A = this.prev;
    const B = this.cur;
    const restA = A?.form.rest ?? B.form.rest;
    const rest = B.form.rest;
    const off = this.opts.offset;
    const float = still ? 0 : 1;
    const rx = restA.x + (rest.x - restA.x) * m + (off.x ?? 0) - this.tiltY * 0.38 + Math.sin(time * 0.41) * 0.05 * float;
    const ry = restA.y + (rest.y - restA.y) * m + (off.y ?? 0) + this.spinAngle + this.tiltX * 0.6;
    const rz = restA.z + (rest.z - restA.z) * m + (off.z ?? 0) + Math.sin(time * 0.27) * 0.035 * float;

    // rotation matrix M = Rz · Rx · Ry
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // Rx · Ry
    const a00 = cy, a01 = 0, a02 = sy;
    const a10 = sx * sy, a11 = cx, a12 = -sx * cy;
    const a20 = -cx * sy, a21 = sx, a22 = cx * cy;
    // Rz · (Rx · Ry)
    const M00 = cz * a00 - sz * a10, M01 = cz * a01 - sz * a11, M02 = cz * a02 - sz * a12;
    const M10 = sz * a00 + cz * a10, M11 = sz * a01 + cz * a11, M12 = sz * a02 + cz * a12;
    const M20 = a20, M21 = a21, M22 = a22;

    const radius = Math.max(B.radius, A ? A.radius : 0);
    const D = 6.5;
    const K = (Math.min(w, h) * this.opts.fill) / radius;
    const ox = w / 2;
    const oy = h / 2;
    const V = this.V;
    const S = this.S;

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      let px = B.P[i3], py = B.P[i3 + 1], pz = B.P[i3 + 2];
      let wx = B.W[i3], wy = B.W[i3 + 1], wz = B.W[i3 + 2];
      let hw = B.width / 2;
      if (A) {
        px = A.P[i3] + (px - A.P[i3]) * m;
        py = A.P[i3 + 1] + (py - A.P[i3 + 1]) * m;
        pz = A.P[i3 + 2] + (pz - A.P[i3 + 2]) * m;
        wx = A.W[i3] + (wx - A.W[i3]) * m;
        wy = A.W[i3 + 1] + (wy - A.W[i3 + 1]) * m;
        wz = A.W[i3 + 2] + (wz - A.W[i3 + 2]) * m;
        const l = Math.hypot(wx, wy, wz) || 1;
        wx /= l;
        wy /= l;
        wz /= l;
        hw = (A.width + (B.width - A.width) * m) / 2;
      }
      this.ts[i] = i / (N - 1);
      for (let s = 0; s < 2; s++) {
        const sign = s === 0 ? 1 : -1;
        const x = px + wx * hw * sign;
        const y = py + wy * hw * sign;
        const z = pz + wz * hw * sign;
        const vx = M00 * x + M01 * y + M02 * z;
        const vy = M10 * x + M11 * y + M12 * z;
        const vz = M20 * x + M21 * y + M22 * z;
        const vi = (i * 2 + s) * 3;
        V[vi] = vx;
        V[vi + 1] = vy;
        V[vi + 2] = vz;
        const persp = 1 / (1 - vz / D);
        const si = (i * 2 + s) * 2;
        S[si] = ox + vx * K * persp;
        S[si + 1] = oy - vy * K * persp;
      }
    }

    const closed = B.closed && (!A || A.closed);
    const flip = B.flip && (!A || A.flip);
    const segs = closed ? N : N - 1;
    const depth = this.depth;
    const order = this.order;
    order.length = segs;
    const q = this.quad;
    for (let i = 0; i < segs; i++) {
      order[i] = i;
      const j = (i + 1) % N;
      this.quadVerts(i, j, flip && j === 0, q);
      depth[i] = V[q[0] * 3 + 2] + V[q[1] * 3 + 2] + V[q[2] * 3 + 2] + V[q[3] * 3 + 2];
    }
    order.sort((p, r) => depth[p] - depth[r]);

    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';

    // light (view space), follows the pointer
    let lx = -0.38 + this.lightX * 0.9, ly = 0.62 + this.lightY * 0.55, lz = 0.78;
    const ll = Math.hypot(lx, ly, lz);
    lx /= ll;
    ly /= ll;
    lz /= ll;
    let hx = lx, hy = ly, hz = lz + 1;
    const hl = Math.hypot(hx, hy, hz);
    hx /= hl;
    hy /= hl;
    hz /= hl;
    const palette = PALETTES[B.form.face];
    const col = this.col;

    // one flat-shaded facet per segment (a quad): neighbouring facets differ
    // only slightly, and each is stroked in its own colour to close the seams
    for (let o = 0; o < segs; o++) {
      const i = order[o];
      const j = (i + 1) % N;
      this.quadVerts(i, j, flip && j === 0, q);
      const [a, b, c, d] = q;
      const a3 = a * 3, b3 = b * 3, c3 = c * 3, d3 = d * 3;
      // normal from the two diagonals (robust for slightly non-planar quads)
      const e1x = V[c3] - V[a3], e1y = V[c3 + 1] - V[a3 + 1], e1z = V[c3 + 2] - V[a3 + 2];
      const e2x = V[d3] - V[b3], e2y = V[d3 + 1] - V[b3 + 1], e2z = V[d3 + 2] - V[b3 + 2];
      let nx = e1y * e2z - e1z * e2y;
      let ny = e1z * e2x - e1x * e2z;
      let nz = e1x * e2y - e1y * e2x;
      const nl = Math.hypot(nx, ny, nz);
      if (nl < 1e-9) continue;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      // facing the camera (camera at +D on z)
      const gx = (V[a3] + V[b3] + V[c3] + V[d3]) / 4;
      const gy = (V[a3 + 1] + V[b3 + 1] + V[c3 + 1] + V[d3 + 1]) / 4;
      const gz = (V[a3 + 2] + V[b3 + 2] + V[c3 + 2] + V[d3 + 2]) / 4;
      const facing = nx * -gx + ny * -gy + nz * (D - gz) > 0;
      if (!facing) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }
      const tt = this.ts[i];
      if (facing) samplePalette(palette, tt, col);
      else {
        col[0] = NAVY[0];
        col[1] = NAVY[1];
        col[2] = NAVY[2];
      }
      const d1 = Math.max(0, nx * lx + ny * ly + nz * lz);
      const d2 = Math.max(0, nx * 0.72 + ny * -0.28 + nz * 0.5);
      const sp = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), facing ? 34 : 22);
      const rim = Math.pow(1 - Math.abs(nz), 2.4);

      // Polished metal reads through what it reflects: mirror the view vector and
      // look it up in a simple studio — a broad softbox toward the (pointer-led)
      // key light, a long strip light overhead, a dim surround that is a little
      // brighter above than below. Large gently curving areas then shift between
      // dark and bright as the ribbon turns, instead of sitting at one flat grey.
      let vx = -gx, vy = -gy, vz = D - gz;
      const vl = Math.hypot(vx, vy, vz) || 1;
      vx /= vl;
      vy /= vl;
      vz /= vl;
      const ndv = Math.max(0, nx * vx + ny * vy + nz * vz);
      const rx = 2 * ndv * nx - vx, ry = 2 * ndv * ny - vy, rz = 2 * ndv * nz - vz;
      const key = Math.pow(Math.max(0, rx * lx + ry * ly + rz * lz), facing ? 8 : 14);
      const strip = Math.exp(-((ry - 0.58) * (ry - 0.58)) / 0.016) * (0.6 + 0.4 * Math.max(0, rz));
      const fres = Math.pow(1 - ndv, 4);

      let lit: number, specK: number, rimK: number, refl: number;
      if (facing) {
        // metal face: the lit base keeps silver and gold bright; reflected studio lights
        // add travelling highlights, and surfaces turned toward the floor dim slightly
        lit = (0.27 + 0.8 * d1 + 0.18 * d2 + key * 0.62 + strip * 0.4) * (0.86 + 0.14 * Math.max(-1, Math.min(1, ry * 1.6)));
        specK = 0.9;
        rimK = 0.1;
        refl = key * 0.12 + fres * 0.1;
      } else {
        // navy reverse: lacquered rather than mirrored
        lit = 0.4 + 0.7 * d1 + 0.2 * d2;
        specK = 0.5;
        rimK = 0.35;
        refl = key * 0.1 + strip * 0.05;
      }
      const r = col[0] * lit + SPEC[0] * (sp * specK + refl) + RIM[0] * rim * rimK;
      const g = col[1] * lit + SPEC[1] * (sp * specK + refl) + RIM[1] * rim * rimK;
      const bl = col[2] * lit + SPEC[2] * (sp * specK + refl) + RIM[2] * rim * rimK;
      // brushed metal: brightness varies across the ribbon's width, with the
      // bright band sliding toward the light
      const band = 0.5 + 0.32 * Math.max(-1, Math.min(1, lx * 1.4 + (facing ? 0 : 0.3)));
      const grad = ctx.createLinearGradient(S[a * 2], S[a * 2 + 1], S[b * 2], S[b * 2 + 1]);
      const lo = facing ? 0.74 : 0.86;
      const hi = facing ? 1.16 + sp * 0.3 : 1.06;
      grad.addColorStop(0, rgb(r * lo, g * lo, bl * lo));
      grad.addColorStop(band, rgb(r * hi, g * hi, bl * hi));
      grad.addColorStop(1, rgb(r * 0.92, g * 0.92, bl * 0.92));

      ctx.beginPath();
      ctx.moveTo(S[a * 2], S[a * 2 + 1]);
      ctx.lineTo(S[b * 2], S[b * 2 + 1]);
      ctx.lineTo(S[c * 2], S[c * 2 + 1]);
      ctx.lineTo(S[d * 2], S[d * 2 + 1]);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // polished edges along both borders of the ribbon
      ctx.beginPath();
      ctx.moveTo(S[b * 2], S[b * 2 + 1]);
      ctx.lineTo(S[c * 2], S[c * 2 + 1]);
      ctx.moveTo(S[a * 2], S[a * 2 + 1]);
      ctx.lineTo(S[d * 2], S[d * 2 + 1]);
      ctx.strokeStyle = facing ? `rgba(255,244,220,${0.2 + sp * 0.6})` : `rgba(150,185,235,${0.14 + rim * 0.25})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }

  /** vertex indices of segment i→j as a quad: A_i, B_i, B_j, A_j */
  private quadVerts(i: number, j: number, swap: boolean, out: number[]) {
    let Aj = j * 2;
    let Bj = j * 2 + 1;
    if (swap) {
      const t = Aj;
      Aj = Bj;
      Bj = t;
    }
    out[0] = i * 2;
    out[1] = i * 2 + 1;
    out[2] = Bj;
    out[3] = Aj;
  }
}
