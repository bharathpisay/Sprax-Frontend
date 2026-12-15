/**
 * One global pointer listener shared by every interactive system
 * (hero emblem, cursor, ribbon sculptures). Plain mutable state — no React renders.
 */
import { isBrowser } from './device';

export interface PointerState {
  x: number; // px, viewport
  y: number;
  nx: number; // -1..1 (left..right)
  ny: number; // -1..1 (bottom..top) — GL convention
  inside: boolean;
  lastMove: number; // performance.now() of last movement
  type: string;
}

export const pointer: PointerState = {
  x: 0,
  y: 0,
  nx: 0,
  ny: 0,
  inside: false,
  lastMove: -1e9,
  type: 'mouse',
};

let started = false;

function update(e: PointerEvent) {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.ny = -((e.clientY / window.innerHeight) * 2 - 1);
  pointer.inside = true;
  pointer.lastMove = performance.now();
  pointer.type = e.pointerType;
}

export function startPointerTracking() {
  if (!isBrowser || started) return;
  started = true;
  window.addEventListener('pointermove', update, { passive: true });
  window.addEventListener('pointerdown', update, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  window.addEventListener('blur', () => {
    pointer.inside = false;
  });
}

/** Seconds since the pointer last moved. */
export const pointerIdle = () => (performance.now() - pointer.lastMove) / 1000;
