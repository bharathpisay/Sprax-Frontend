import { useEffect, useRef } from 'react';
import { RibbonRenderer, type RibbonRenderOptions } from './renderer';
import type { RibbonFormId } from './forms';
import { gsap } from '../../lib/gsap';
import { pointer } from '../../lib/pointer';
import { clamp } from '../../lib/math';
import { mq } from '../../lib/device';

/* ---- one shared frame loop for every visible ribbon ----------------------- */
interface Entry {
  r: RibbonRenderer;
  canvas: HTMLCanvasElement;
  t0: number;
}
const active = new Set<Entry>();
let last = 0;
let running = false;

function frame(time: number) {
  const dt = last ? Math.min(time - last, 0.05) : 1 / 60;
  last = time;
  const touchLike = pointer.type !== 'mouse';
  for (const e of active) {
    const rect = e.canvas.getBoundingClientRect();
    let px = 0;
    let py = 0;
    if (pointer.inside && !touchLike) {
      px = clamp((pointer.x - (rect.left + rect.width / 2)) / (rect.width * 0.6), -1.2, 1.2);
      py = clamp(-(pointer.y - (rect.top + rect.height / 2)) / (rect.height * 0.6), -1.2, 1.2);
    } else {
      // autonomous drift on touch devices / when the pointer is away
      px = Math.sin(time * 0.45 + e.t0) * 0.35;
      py = Math.cos(time * 0.31 + e.t0) * 0.22;
    }
    e.r.setPointer(px, py);
    e.r.render(time + e.t0, dt);
  }
}

function ensureLoop() {
  if (active.size && !running) {
    running = true;
    last = 0;
    gsap.ticker.add(frame);
  } else if (!active.size && running) {
    running = false;
    gsap.ticker.remove(frame);
  }
}

/* ---- component ------------------------------------------------------------ */
interface Props extends RibbonRenderOptions {
  form: RibbonFormId;
  className?: string;
  /** drag to rotate (with inertia) */
  interactive?: boolean;
  /** accessible description; omit for purely decorative instances */
  label?: string;
}

export function RibbonCanvas({ form, className, interactive = false, label, influence, spin, fill, offset }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rRef = useRef<RibbonRenderer | null>(null);
  const formRef = useRef(form);
  formRef.current = form;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: RibbonRenderer;
    try {
      renderer = new RibbonRenderer(canvas, formRef.current, { influence, spin, fill, offset });
    } catch {
      return;
    }
    rRef.current = renderer;
    const still = mq('(prefers-reduced-motion: reduce)');
    const entry: Entry = { r: renderer, canvas, t0: Math.random() * 10 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const drawStill = () => renderer.render(0, 1 / 60, true);

    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      renderer.resize(width, height, dpr);
      if (still || !active.has(entry)) drawStill();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([e]) => {
        if (still) return;
        if (e.isIntersecting) active.add(entry);
        else active.delete(entry);
        ensureLoop();
      },
      { rootMargin: '120px' },
    );
    io.observe(canvas);

    // drag-to-rotate
    let dragging = false;
    let lastX = 0;
    const down = (ev: PointerEvent) => {
      dragging = true;
      lastX = ev.clientX;
    };
    const move = (ev: PointerEvent) => {
      if (!dragging) return;
      const dx = ev.clientX - lastX;
      lastX = ev.clientX;
      renderer.nudge(dx * 0.045);
    };
    const up = () => {
      dragging = false;
    };
    if (interactive) {
      canvas.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }

    return () => {
      ro.disconnect();
      io.disconnect();
      active.delete(entry);
      ensureLoop();
      if (interactive) {
        canvas.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      }
      rRef.current = null;
    };
    // options are read once at creation by design
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  useEffect(() => {
    const r = rRef.current;
    if (!r) return;
    r.setForm(form, true);
    if (mq('(prefers-reduced-motion: reduce)')) {
      r.setForm(form, false);
      r.render(0, 1 / 60, true);
    }
  }, [form]);

  return (
    <canvas
      ref={ref}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-cursor={interactive ? 'drag' : undefined}
      style={interactive ? { touchAction: 'pan-y', cursor: 'grab' } : undefined}
    />
  );
}
