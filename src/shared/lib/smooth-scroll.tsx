import Lenis from 'lenis';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { mq } from './device';

interface ScrollApi {
  lenis: Lenis | null;
  scrollTo: (target: number | string | HTMLElement, opts?: { immediate?: boolean; offset?: number; duration?: number }) => void;
  stop: () => void;
  start: () => void;
}

const ScrollCtx = createContext<ScrollApi>({
  lenis: null,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

export const useSmoothScroll = () => useContext(ScrollCtx);

/**
 * Lenis smooth scrolling (wheel only — touch keeps native momentum),
 * driven by the GSAP ticker so ScrollTrigger and Lenis share one frame loop.
 * Disabled entirely for reduced-motion users.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lockCount = useRef(0);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (mq('(prefers-reduced-motion: reduce)')) return;

    const instance = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      autoRaf: false,
    });
    const onScroll = () => ScrollTrigger.update();
    const off = instance.on('scroll', onScroll);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(instance);
    return () => {
      off();
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  const api = useMemo<ScrollApi>(
    () => ({
      lenis,
      scrollTo: (target, opts = {}) => {
        if (lenis) {
          lenis.scrollTo(target, {
            immediate: opts.immediate,
            offset: opts.offset ?? 0,
            duration: opts.duration ?? 1.4,
            force: true,
          });
        } else {
          let top = 0;
          if (typeof target === 'number') top = target;
          else {
            const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
            top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
          }
          window.scrollTo({ top: top + (opts.offset ?? 0), behavior: opts.immediate ? 'instant' : 'smooth' });
        }
      },
      stop: () => {
        lockCount.current += 1;
        lenis?.stop();
        document.documentElement.style.overflow = 'hidden';
      },
      start: () => {
        lockCount.current = Math.max(0, lockCount.current - 1);
        if (lockCount.current === 0) {
          lenis?.start();
          document.documentElement.style.overflow = '';
        }
      },
    }),
    [lenis],
  );

  return <ScrollCtx.Provider value={api}>{children}</ScrollCtx.Provider>;
}
