import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { pointer } from '../../lib/pointer';
import { mq } from '../../lib/device';
import './backdrop.css';

/**
 * The site-wide ambient stage behind every page: deep-space gradient, a
 * receding architectural floor grid, two slow light blades cut at the
 * emblem's angle, and a soft key light that trails the pointer.
 * Everything moves on the compositor (transforms/opacity only).
 */
export function Backdrop() {
  const lightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = lightRef.current;
    if (!light || !mq('(hover: hover) and (pointer: fine)') || mq('(prefers-reduced-motion: reduce)')) return;
    const xTo = gsap.quickTo(light, 'x', { duration: 1.6, ease: 'power3' });
    const yTo = gsap.quickTo(light, 'y', { duration: 1.6, ease: 'power3' });
    let last = -1;
    const tick = () => {
      if (pointer.lastMove === last) return;
      last = pointer.lastMove;
      xTo(pointer.x);
      yTo(pointer.y);
      light.classList.add('is-on');
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(light);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__glow backdrop__glow--a" />
      <div className="backdrop__glow backdrop__glow--b" />
      <div className="backdrop__floor">
        <div className="backdrop__grid" />
      </div>
      <div className="backdrop__blade backdrop__blade--a" />
      <div className="backdrop__blade backdrop__blade--b" />
      <div className="backdrop__light" ref={lightRef} />
      <div className="backdrop__vignette" />
    </div>
  );
}
