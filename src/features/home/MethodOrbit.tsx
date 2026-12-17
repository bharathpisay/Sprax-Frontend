import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { gsap, type ScrollTrigger } from '../../shared/lib/gsap';
import { useSmoothScroll } from '../../shared/lib/smooth-scroll';
import { METHOD } from '../../shared/content/approach';
import { SplitText } from '../../shared/ui/SplitText';
import { ArrowLink } from '../../shared/ui/ArrowLink';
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
const LAST = METHOD.length - 1;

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
 * Five movements from vision to value, orbiting the emblem. Scrolling the page
 * carries the comet from Listen to Sustain as the section passes up the screen.
 * An accessible tablist: clicking a stage or using the arrow keys scrolls to it.
 */
export function MethodOrbit() {
  const [active, setActive] = useState(0);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const { scrollTo } = useSmoothScroll();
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

  // the page's scroll position drives the comet from Listen to Sustain
  useEffect(() => {
    const pin = pinRef.current;
    const stage = stageRef.current;
    const panel = panelRef.current;
    if (!pin || !stage || !panel) return;
    const mm = gsap.matchMedia();
    const build = (st: ScrollTrigger.Vars) => {
      const tw = gsap.fromTo(
        theta.current,
        { v: START },
        {
          v: START + LAST * STEP,
          ease: 'none',
          onUpdate: () => {
            draw();
            const i = Math.round((theta.current.v - START) / STEP);
            setActive((a) => (a === i ? a : i));
          },
          scrollTrigger: { ...st, scrub: 0.6, invalidateOnRefresh: true },
        },
      );
      stRef.current = tw.scrollTrigger ?? null;
      return () => {
        stRef.current = null;
      };
    };
    // side by side: orbit + text pin mid-screen for 60% of a screen's scroll per stage
    mm.add('(min-width: 1000px)', () =>
      build({
        trigger: pin,
        start: 'center center',
        end: () => `+=${window.innerHeight * 0.6 * LAST}`,
        pin: true,
      }),
    );
    // stacked: too tall to pin, so from the orbit near the bottom of the screen until the text below it is in view
    mm.add('(max-width: 999px)', () =>
      build({
        trigger: stage,
        endTrigger: panel,
        start: 'center 75%',
        end: 'center 30%',
      }),
    );
    return () => mm.revert();
  }, [draw]);

  /** clicking a stage, or the arrow keys, scrolls the page to that stage */
  const goTo = (i: number) => {
    const st = stRef.current;
    if (st) scrollTo(st.start + ((st.end - st.start) * i) / LAST, { duration: 1.1 });
    else setActive(i);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    let next = -1;
    if (dir) next = (active + dir + METHOD.length) % METHOD.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = METHOD.length - 1;
    if (next < 0) return;
    e.preventDefault();
    goTo(next);
    tabsRef.current[next]?.focus();
  };

  const stage = METHOD[active];

  return (
    <section className="orbit section" aria-labelledby={`${baseId}-title`}>
      <div className="container orbit__grid">
        <div className="orbit__intro">
          <p className="t-eyebrow" data-reveal="up">
            Method
          </p>
          <SplitText as="h2" id={`${baseId}-title`} className="t-h1" text="From vision to value, in *five* *movements.*" />
        </div>

        <div className="orbit__pin" ref={pinRef}>
          <div className="orbit__stage" ref={stageRef} data-reveal="scale">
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
                    style={{
                      left: `${(p.x / W) * 100}%`,
                      top: `${(p.y / H) * 100}%`,
                    }}
                    onClick={() => goTo(i)}
                  >
                    <span className="orbit__tab-name">{m.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="orbit__panel" ref={panelRef} role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${active}`} data-reveal="up">
            <div className="orbit__panel-inner" key={stage.key}>
              <p className="orbit__step t-num">{stage.caption}</p>
              <h3 className="orbit__title">{stage.title}</h3>
              <p className="t-body orbit__text">{stage.text}</p>
            </div>
            <ArrowLink to="/approach">Our business approach</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
