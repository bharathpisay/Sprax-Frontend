/** Capability detection used to choose rendering quality and interaction modes. */

export const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

export type Quality = 'high' | 'medium' | 'low';

export interface DeviceProfile {
  finePointer: boolean;
  reducedMotion: boolean;
  touch: boolean;
  quality: Quality;
  dpr: number;
  webgl: 'webgl2' | 'webgl' | null;
}

let cachedWebGL: DeviceProfile['webgl'] | undefined;

export function detectWebGL(): DeviceProfile['webgl'] {
  if (!isBrowser) return null;
  if (cachedWebGL !== undefined) return cachedWebGL;
  try {
    const c = document.createElement('canvas');
    const gl2 = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (gl2) {
      cachedWebGL = 'webgl2';
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
      return cachedWebGL;
    }
    const gl = c.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    cachedWebGL = gl ? 'webgl' : null;
    (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cachedWebGL = null;
  }
  return cachedWebGL;
}

export const mq = (q: string) => (isBrowser && window.matchMedia ? window.matchMedia(q).matches : false);

export function getDeviceProfile(): DeviceProfile {
  if (!isBrowser) {
    return { finePointer: true, reducedMotion: false, touch: false, quality: 'medium', dpr: 1, webgl: null };
  }
  const finePointer = mq('(hover: hover) and (pointer: fine)');
  const reducedMotion = mq('(prefers-reduced-motion: reduce)');
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory ?? 8;
  const saveData = !!nav.connection?.saveData;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;

  let quality: Quality = 'high';
  if (saveData || cores <= 2 || memory <= 2) quality = 'low';
  else if (cores <= 4 || memory <= 4 || (small && touch)) quality = 'medium';

  const dprCap = quality === 'high' ? 2 : quality === 'medium' ? 1.6 : 1.25;
  return {
    finePointer,
    reducedMotion,
    touch,
    quality,
    dpr: Math.min(window.devicePixelRatio || 1, dprCap),
    webgl: detectWebGL(),
  };
}
