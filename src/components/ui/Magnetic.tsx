import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from '../../lib/gsap';
import { mq } from '../../lib/device';

/**
 * Pulls its child gently toward the cursor when the cursor is near.
 * Measures the un-transformed position so the pull never feeds back on itself.
 */
export function Magnetic({ children, strength = 0.32, reach = 1.7, className = '' }: { children: ReactNode; strength?: number; reach?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !mq('(hover: hover) and (pointer: fine)') || mq('(prefers-reduced-motion: reduce)')) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
    let engaged = false;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - (gsap.getProperty(el, 'x') as number);
      const cy = r.top + r.height / 2 - (gsap.getProperty(el, 'y') as number);
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const d = Math.hypot(dx / (r.width / 2), dy / (r.height / 2));
      if (d < reach) {
        engaged = true;
        const falloff = 1 - Math.max(0, d - 1) / (reach - 1);
        xTo(dx * strength * falloff);
        yTo(dy * strength * falloff);
      } else if (engaged) {
        engaged = false;
        xTo(0);
        yTo(0);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.killTweensOf(el);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [strength, reach]);

  return (
    <span className={`magnetic ${className}`.trim()} ref={ref}>
      {children}
    </span>
  );
}
