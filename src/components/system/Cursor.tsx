import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { gsap } from '../../lib/gsap';
import { useFinePointer, useMounted, useReducedMotion } from '../../lib/hooks';
import './cursor.css';

/**
 * A viewfinder reticle that trails the (always visible) system cursor on
 * fine pointers. It frames links and controls, and shows short labels for
 * elements marked with data-cursor="…". Touch and reduced-motion users never get it.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const mounted = useMounted();
  if (!mounted || !fine || reduced) return null;
  return <Reticle />;
}

function Reticle() {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const el = ref.current!;
    const label = labelRef.current!;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    let shown = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        shown = true;
        el.classList.add('is-visible');
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const labelled = t.closest<HTMLElement>('[data-cursor]');
      const text = labelled?.dataset.cursor ?? '';
      const interactive = t.closest('a[href], button:not([disabled]), [role="button"], label, select, summary, [data-cursor]');
      const typing = t.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]');
      el.classList.toggle('is-label', !!text);
      el.classList.toggle('is-hover', !!interactive && !text);
      el.classList.toggle('is-text', !!typing);
      el.classList.toggle('is-light', !!t.closest('[data-theme="pearl"], .mobile-menu, .logo-plate'));
      if (label.textContent !== text) label.textContent = text;
    };
    const leave = () => {
      el.classList.remove('is-visible');
      shown = false;
    };
    const down = () => el.classList.add('is-down');
    const up = () => el.classList.remove('is-down');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      gsap.killTweensOf(el);
    };
  }, []);

  // whatever was under the pointer is gone after a route change
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove('is-hover', 'is-label', 'is-text', 'is-down');
    if (labelRef.current) labelRef.current.textContent = '';
  }, [pathname]);

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <span className="cursor__frame">
        <span className="cursor__c cursor__c--tl" />
        <span className="cursor__c cursor__c--tr" />
        <span className="cursor__c cursor__c--bl" />
        <span className="cursor__c cursor__c--br" />
        <span className="cursor__label" ref={labelRef} />
      </span>
    </div>
  );
}
