import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { isBrowser } from './device';

export const useIsoLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

/** SSR-safe media query subscription. Returns `serverValue` during SSR/hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)', false);
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)', true);

/** true after the first client render (avoids hydration mismatches). */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Observe visibility of an element; returns current intersection state. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = '0px', once = false) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, once]);
  return inView;
}
