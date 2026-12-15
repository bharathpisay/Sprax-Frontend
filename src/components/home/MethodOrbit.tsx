import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { gsap } from '../../lib/gsap';
import { mq } from '../../lib/device';
import { METHOD } from '../../content/approach';
import { SplitText } from '../ui/SplitText';
import { ArrowLink } from '../ui/ArrowLink';
import emblemUrl from '../../assets/brand/emblem.webp';
import './method-orbit.css';

const W = 1000;
const H = 700;
const CX = 500;
const CY = 350;
const RX = 420;
const RY = 205;
const TILT = (-11 * Math.PI) / 180;
const STEP = (Math.PI * 2) / METHOD.length;
const START = -Math.PI / 2;
const AUTO_MS = 5200;

const at = (theta: number) => {
  const x = RX * Math.cos(theta);
  const y = RY * Math.sin(theta);
  return {
    x: CX + x * Math.cos(TILT) - y * Math.sin(TILT),
    y: CY + x * Math.sin(TILT) + y * Math.cos(TILT),
  };
};
const arc = (from: number, to: number) => {
  const n = Math.max(2, Math.ceil(Math.abs(to - from) / 0.04));
  let d = '';
  for (let k = 0; k <= n; k++) {
    const p = at(from + ((to - from) * k) / n);
    d += `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d;
};
const FULL = arc(START, START + Math.PI * 2);

/**
 * Five movements from vision to value, orbiting the emblem. An accessible
 * tablist: arrow keys move between stages; it advances by itself while in
 * view unless the visitor is interacting (or prefers reduced motion).
 */
export function MethodOrbit() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const cometRef = useRef<SVGGElement>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const theta = useRef({ v: START });
  const baseId = useId();

  const draw = useCallback(() => {
    const t = theta.current.v;
    trailRef.current?.setAttribute('d', arc(START, t));
    const p = at(t);
    cometRef.current?.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  }, []);

  // travel forward along the orbit to the active stage
  useEffect(() => {
    let target = START + active * STEP;
    const cur = theta.current.v;
    if (target < cur - 1e-3) {
      if (active === 0) target = START + Math.PI * 2;
    }
    const reduce = mq('(prefers-reduced-motion: reduce)');
    const tw = gsap.to(theta.current, {
      v: target,
      duration: reduce ? 0 : 1.3,
      ease: 'power3.inOut',
      onUpdate: draw,
      onComplete: () => {
        if (theta.current.v >= START + Math.PI * 2 - 1e-3) theta.current.v = START;
        draw();
      },
    });
    return () => {
      tw.kill();
    };
  }, [active, draw]);

  // only run while visible
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || mq('(prefers-reduced-motion: reduce)')) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % METHOD.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [active, inView, paused]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    let next = -1;
    if (dir) next = (active + dir + METHOD.length) % METHOD.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = METHOD.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabsRef.current[next]?.focus();
  };

  const stage = METHOD[active];
  const run = inView && !paused;

  return (
    <section
      className="orbit section"
      ref={rootRef}
      aria-labelledby={`${baseId}-title`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      <div className="container orbit__grid">
        <div className="orbit__intro">
          <p className="t-eyebrow" data-reveal="up">
            Method
          </p>
          <SplitText as="h2" id={`${baseId}-title`} className="t-h1" text="From vision to value, in *five* *movements.*" />
        </div>

        <div className="orbit__stage" data-reveal="scale">
          <svg className="orbit__svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              <linearGradient id={`${baseId}-g`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#8a6a36" />
                <stop offset="0.5" stopColor="#f1e2bd" />
                <stop offset="1" stopColor="#c5a368" />
              </linearGradient>
              <radialGradient id={`${baseId}-r`}>
                <stop offset="0" stopColor="#f1e2bd" stopOpacity="1" />
                <stop offset="0.35" stopColor="#c5a368" stopOpacity="0.55" />
                <stop offset="1" stopColor="#c5a368" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="orbit__rings">
              <ellipse cx={CX} cy={CY} rx={RX * 0.62} ry={RY * 0.62} transform={`rotate(-11 ${CX} ${CY})`} />
              <ellipse cx={CX} cy={CY} rx={RX * 1.12} ry={RY * 1.12} transform={`rotate(-11 ${CX} ${CY})`} />
            </g>
            <path className="orbit__path" d={FULL} />
            <path className="orbit__trail" ref={trailRef} d={arc(START, START)} stroke={`url(#${baseId}-g)`} />
            {METHOD.map((m, i) => {
              const p = at(START + i * STEP);
              return <circle key={m.key} className={`orbit__node${i === active ? ' is-active' : ''}`} cx={p.x} cy={p.y} r={i === active ? 7 : 4.5} />;
            })}
            <g ref={cometRef} transform={`translate(${at(START).x} ${at(START).y})`}>
              <circle r="34" fill={`url(#${baseId}-r)`} />
              <circle r="4" fill="#fff8e8" />
            </g>
          </svg>

          <img className="orbit__emblem" src={emblemUrl} alt="" width={748} height={688} loading="lazy" decoding="async" />

          <div className="orbit__tabs" role="tablist" aria-label="The five movements" onKeyDown={onKey}>
            {METHOD.map((m, i) => {
              const p = at(START + i * STEP);
              return (
                <button
                  key={m.key}
                  ref={(el) => {
                    tabsRef.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${i}`}
                  aria-selected={i === active}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={i === active ? 0 : -1}
                  className={`orbit__tab${i === active ? ' is-active' : ''}${p.y < CY ? ' is-top' : ''}`}
                  style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
                  onClick={() => setActive(i)}
                >
                  <span className="t-num">0{i + 1}</span>
                  <span className="orbit__tab-name">{m.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="orbit__panel" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${active}`} data-reveal="up">
          <div className="orbit__panel-inner" key={stage.key}>
            <p className="orbit__step t-num">
              <span className="t-gold">0{active + 1}</span> / 05 — {stage.caption}
            </p>
            <h3 className="orbit__title">{stage.title}</h3>
            <p className="t-body orbit__text">{stage.text}</p>
          </div>
          <div className={`orbit__timer${run ? ' is-running' : ''}`} key={`t-${active}-${run}`} aria-hidden="true">
            <span style={{ animationDuration: `${AUTO_MS}ms` }} />
          </div>
          <ArrowLink to="/approach">Our business approach</ArrowLink>
        </div>
      </div>
    </section>
  );
}
