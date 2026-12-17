/**
 * Ribbon forms — every service is a different fold of the same metallic ribbon,
 * the visual language of the SPRAX emblem (itself a folded ribbon).
 *
 * A form describes a centre-line P(t), the direction the ribbon's width points
 * at each sample (before twist), an optional twist and a width.
 */

export type Vec3 = [number, number, number];

export type RibbonFormId =
  | 'halo'
  | 'stack'
  | 'signal'
  | 'network'
  | 'ascent'
  | 'lens'
  | 'module'
  | 'order'
  | 'mobius'
  | 'signature'
  | 'drift';

export interface RibbonForm {
  id: RibbonFormId;
  closed: boolean;
  /** closed loop whose width direction flips on closure (Möbius) */
  flip?: boolean;
  width: number;
  point: (t: number) => Vec3;
  widthDir: (t: number, p: Vec3, tangent: Vec3) => Vec3;
  twist?: (t: number) => number;
  /** resting orientation (radians) */
  rest: { x: number; y: number; z: number };
  /** palette of the visible face along the ribbon */
  face: 'gold' | 'silver' | 'mixed';
}

const TAU = Math.PI * 2;
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const Y: Vec3 = [0, 1, 0];
const Z: Vec3 = [0, 0, 1];

/** piecewise-linear path sampled by arc length (crisp origami folds) */
function polyline(pts: Vec3[], closed = false) {
  const p = closed ? [...pts, pts[0]] : pts;
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], p[i + 1][2] - p[i][2]);
    lens.push(l);
    total += l;
  }
  return (t: number): Vec3 => {
    let d = (((t % 1) + 1) % 1) * total;
    if (!closed && t >= 1) d = total;
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const k = lens[i] ? Math.min(d / lens[i], 1) : 0;
        return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k, p[i][2] + (p[i + 1][2] - p[i][2]) * k];
      }
      d -= lens[i];
    }
    return p[p.length - 1];
  };
}

const stairs: Vec3[] = (() => {
  const pts: Vec3[] = [];
  let x = -1.15;
  let y = -0.95;
  pts.push([x, y, -0.18]);
  for (let i = 0; i < 4; i++) {
    x += 0.46;
    pts.push([x, y, i % 2 ? -0.18 : 0.18]);
    y += 0.46;
    pts.push([x, y, i % 2 ? 0.18 : -0.18]);
  }
  x += 0.5;
  pts.push([x, y, 0.1]);
  return pts;
})();
const stairsPath = polyline(stairs);

const s = 0.64;
const cubeLoop = polyline(
  [
    [s, -s, -s],
    [s, s, -s],
    [-s, s, -s],
    [-s, s, s],
    [-s, -s, s],
    [s, -s, s],
  ],
  true,
);
const CUBE_AXIS = norm([1, 1, 1]);

export const FORMS: Record<RibbonFormId, RibbonForm> = {
  // 01 — an unbroken circle of care
  halo: {
    id: 'halo',
    closed: true,
    width: 0.46,
    point: (t) => {
      const a = t * TAU;
      return [Math.cos(a) * 1.02, Math.sin(a * 3) * 0.07, Math.sin(a) * 1.02];
    },
    widthDir: () => Y,
    rest: { x: 0.52, y: 0.2, z: -0.18 },
    face: 'mixed',
  },
  // 02 — stacked tiers of infrastructure
  stack: {
    id: 'stack',
    closed: false,
    width: 0.3,
    point: (t) => {
      const a = t * TAU * 2.25;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      const r = 0.92;
      return [r * Math.sign(c) * Math.pow(Math.abs(c), 0.45), -1.0 + 2.0 * t, r * Math.sign(sn) * Math.pow(Math.abs(sn), 0.45)];
    },
    widthDir: () => Y,
    rest: { x: 0.42, y: 0.6, z: 0 },
    face: 'silver',
  },
  // 03 — a voice, carried
  signal: {
    id: 'signal',
    closed: false,
    width: 0.36,
    point: (t) => {
      const env = Math.pow(Math.sin(Math.PI * t), 0.7);
      return [-1.45 + 2.9 * t, Math.sin(TAU * 2 * t) * 0.52 * env, Math.cos(TAU * 1.5 * t) * 0.32];
    },
    widthDir: (_t, _p, tan) => norm(cross(tan, Z)),
    twist: (t) => t * Math.PI * 2,
    rest: { x: 0.2, y: -0.25, z: 0.08 },
    face: 'mixed',
  },
  // 04 — interconnected structure
  network: {
    id: 'network',
    closed: true,
    width: 0.25,
    point: (t) => {
      const a = t * TAU;
      const k = 0.36;
      return [k * (Math.sin(a) + 2 * Math.sin(2 * a)), k * (Math.cos(a) - 2 * Math.cos(2 * a)), k * -Math.sin(3 * a) * 1.2];
    },
    widthDir: (_t, p, tan) => {
      const pd = norm(p);
      const d = pd[0] * tan[0] + pd[1] * tan[1] + pd[2] * tan[2];
      return norm([pd[0] - d * tan[0], pd[1] - d * tan[1], pd[2] - d * tan[2]]);
    },
    rest: { x: 0.35, y: 0.25, z: 0 },
    face: 'silver',
  },
  // 05 — milestones, folded upward
  ascent: {
    id: 'ascent',
    closed: false,
    width: 0.56,
    point: stairsPath,
    widthDir: () => Z,
    rest: { x: 0.32, y: -0.62, z: 0 },
    face: 'gold',
  },
  // 06 — from focused insight to wide reach
  lens: {
    id: 'lens',
    closed: false,
    width: 0.38,
    point: (t) => {
      const a = t * TAU * 2.15;
      const r = 0.22 + 0.92 * t;
      return [Math.cos(a) * r, -0.95 + 1.75 * t, Math.sin(a) * r];
    },
    widthDir: (t) => {
      const a = t * TAU * 2.15;
      return norm([Math.cos(a) * 0.55, 0.84, Math.sin(a) * 0.55]);
    },
    rest: { x: 0.5, y: 0.3, z: 0 },
    face: 'gold',
  },
  // 07 — modular logic, crisp edges
  module: {
    id: 'module',
    closed: true,
    width: 0.42,
    point: cubeLoop,
    widthDir: () => CUBE_AXIS,
    rest: { x: 0.55, y: 0.75, z: 0 },
    face: 'silver',
  },
  // 08 — continuity and order
  order: {
    id: 'order',
    closed: true,
    width: 0.32,
    point: (t) => {
      const a = t * TAU;
      const sn = Math.sin(a);
      const d = 1 + sn * sn;
      return [(1.32 * Math.cos(a)) / d, Math.sin(a) * 0.2, (1.32 * sn * Math.cos(a)) / d];
    },
    widthDir: () => Y,
    twist: (t) => Math.sin(t * TAU * 2) * 0.35,
    rest: { x: 0.62, y: 0.15, z: 0.1 },
    face: 'gold',
  },
  // 09 — one continuous surface of support
  mobius: {
    id: 'mobius',
    closed: true,
    flip: true,
    width: 0.62,
    point: (t) => {
      const a = t * TAU;
      return [Math.cos(a), 0, Math.sin(a)];
    },
    widthDir: (t) => {
      const a = t * TAU;
      const radial: Vec3 = [Math.cos(a), 0, Math.sin(a)];
      const c = Math.cos(a / 2);
      const sn = Math.sin(a / 2);
      return norm([radial[0] * c, sn, radial[2] * c]);
    },
    rest: { x: 0.55, y: 0.3, z: -0.1 },
    face: 'mixed',
  },
  // brand signature — an S, folded in space
  signature: {
    id: 'signature',
    closed: false,
    width: 0.5,
    point: (t) => {
      // sinuous S: right → left → centre → right → left, descending
      const a = (t - 0.5) * Math.PI * 2.1;
      return [Math.sin(a) * 0.95, (0.5 - t) * 2.1, Math.cos(a) * 0.45];
    },
    widthDir: (_t, _p, tan) => norm(cross(tan, Y)),
    twist: (t) => (t - 0.5) * 0.9,
    rest: { x: 0.18, y: -0.5, z: 0.05 },
    face: 'mixed',
  },
  // 404 — a ribbon adrift
  drift: {
    id: 'drift',
    closed: false,
    width: 0.3,
    point: (t) => {
      const a = t * TAU;
      return [Math.sin(a * 1.5) * 1.05 + Math.sin(a * 3.2) * 0.18, Math.cos(a * 1.1) * 0.75, Math.sin(a * 2.3 + 1) * 0.6];
    },
    widthDir: (_t, _p, tan) => norm(cross(tan, Y)),
    twist: (t) => t * Math.PI * 3,
    rest: { x: 0.3, y: 0.2, z: 0 },
    face: 'mixed',
  },
};
