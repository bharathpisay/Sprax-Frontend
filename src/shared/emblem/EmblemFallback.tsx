import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import emblem2x from '../../assets/brand/emblem@2x.webp';
import { gsap } from '../lib/gsap';
import { pointer, pointerIdle } from '../lib/pointer';
import { Spring } from '../lib/spring';
import { damp } from '../lib/math';
import { mq } from '../lib/device';
import './emblem-fallback.css';

export interface EmblemFallbackHandle {
  stop: () => void;
}

/**
 * CSS 3D emblem: shown before WebGL is ready and kept as the experience
 * whenever WebGL is unavailable. Same spring-driven tilt and float as the
 * 3D version, with a pointer-driven metallic sheen masked to the emblem.
 */
export const EmblemFallback = forwardRef<EmblemFallbackHandle, { hidden?: boolean; className?: string }>(function EmblemFallback({ hidden, className = '' }, ref) {
  const el = useRef<HTMLDivElement>(null);
  const stopRef = useRef<() => void>(() => {});
  useImperativeHandle(ref, () => ({ stop: () => stopRef.current() }), []);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const reduce = mq('(prefers-reduced-motion: reduce)');
    const fine = mq('(hover: hover) and (pointer: fine)');
    const rx = new Spring(0, 30, 10);
    const ry = new Spring(0, 30, 10);
    const tx = new Spring(0, 22, 8.6);
    const ty = new Spring(0, 22, 8.6);
    let presence = 0;
    let t = 0;
    let last = 0;
    const tick = (time: number) => {
      const dt = last ? Math.min(time - last, 0.05) : 1 / 60;
      last = time;
      t += dt;
      let px: number;
      let py: number;
      if (fine) {
        const present = pointer.inside && pointerIdle() < 2.6 ? 1 : 0;
        presence = damp(presence, present, present ? 3 : 0.9, dt);
        px = pointer.nx * presence;
        py = pointer.ny * presence;
      } else {
        px = Math.sin(t * 0.31) * 0.5;
        py = Math.sin(t * 0.23 + 1.3) * 0.4;
      }
      const k = reduce ? 0.2 : 1;
      ry.target = px * 15 * k;
      rx.target = -py * 12 * k;
      tx.target = px * 26 * k;
      ty.target = -py * 18 * k;
      rx.step(dt);
      ry.step(dt);
      tx.step(dt);
      ty.step(dt);
      const float = reduce ? 0 : Math.sin((t / 6.2) * Math.PI * 2) * 14;
      node.style.setProperty('--rx', `${rx.value.toFixed(3)}deg`);
      node.style.setProperty('--ry', `${ry.value.toFixed(3)}deg`);
      node.style.setProperty('--tx', `${tx.value.toFixed(2)}px`);
      node.style.setProperty('--ty', `${(ty.value - float).toFixed(2)}px`);
      node.style.setProperty('--sx', `${(50 + px * 38).toFixed(1)}%`);
      node.style.setProperty('--sy', `${(50 - py * 38).toFixed(1)}%`);
      node.style.setProperty('--lift', `${(float / 14).toFixed(3)}`);
    };
    let stopped = false;
    let running = false;
    const run = (on: boolean) => {
      if (stopped || on === running) return;
      running = on;
      last = 0;
      if (on) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    };
    // only animate while on screen
    const io = new IntersectionObserver(([e]) => run(e.isIntersecting), { rootMargin: '80px' });
    io.observe(node);
    stopRef.current = () => {
      if (stopped) return;
      run(false);
      stopped = true;
      io.disconnect();
    };
    return () => stopRef.current();
  }, []);

  return (
    <div className={`emblem-css${hidden ? ' is-hidden' : ''} ${className}`.trim()} ref={el} aria-hidden="true">
      <div className="emblem-css__shadow" />
      <div className="emblem-css__body">
        <img className="emblem-css__img" src={emblem2x} alt="" width={1496} height={1376} fetchPriority="high" decoding="async" />
        <div className="emblem-css__sheen" style={{ WebkitMaskImage: `url(${emblem2x})`, maskImage: `url(${emblem2x})` }} />
      </div>
    </div>
  );
});
