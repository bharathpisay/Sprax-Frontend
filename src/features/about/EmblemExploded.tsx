import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../shared/lib/gsap';
import { clamp, smoothstep } from '../../shared/lib/math';
import navy1 from '../../assets/brand/emblem-navy.webp';
import navy2 from '../../assets/brand/emblem-navy@2x.webp';
import gold1 from '../../assets/brand/emblem-gold.webp';
import gold2 from '../../assets/brand/emblem-gold@2x.webp';
import silver1 from '../../assets/brand/emblem-silver.webp';
import silver2 from '../../assets/brand/emblem-silver@2x.webp';
import { PILLARS } from '../../shared/content/services';
import { SplitText } from '../../shared/ui/SplitText';
import './emblem-exploded.css';

/**
 * The emblem taken apart and reassembled by scroll. Each layer is cut from
 * the original artwork and stacked back pixel-for-pixel — the logo itself is
 * never redrawn. Desktop pins the scene; small screens and reduced motion get
 * the assembled emblem beside the three captions.
 */
const LAYERS = [
  { id: 'navy', src: navy1, src2: navy2, pillar: PILLARS.operations, from: { x: -22, y: -16, z: -160, ry: 24, rx: -10, rz: -4 } },
  { id: 'gold', src: gold1, src2: gold2, pillar: PILLARS.strategy, from: { x: -4, y: 14, z: 120, ry: -16, rx: 12, rz: 3 } },
  { id: 'silver', src: silver1, src2: silver2, pillar: PILLARS.technology, from: { x: 22, y: 20, z: 230, ry: -30, rx: 6, rz: 6 } },
] as const;

const COPY: Record<string, { title: string; text: string }> = {
  navy: {
    title: 'Navy — depth and trust',
    text: 'The foundation. Steady, people-centred operations that organisations can rely on every day.',
  },
  gold: {
    title: 'Gold — value',
    text: 'The thread that crosses everything. Research-led counsel that turns insight into decisions and measurable value.',
  },
  silver: {
    title: 'Silver — precision',
    text: 'The finishing edge. Technology, software and web capability delivered with exactness and care.',
  },
};

export function EmblemExploded() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLImageElement | null)[]>([]);
  const [step, setStep] = useState(3);

  useEffect(() => {
    const root = rootRef.current!;
    const stage = stageRef.current!;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      root.classList.add('is-pinned');
      const apply = (p: number) => {
        const cur = p > 0.86 ? 3 : clamp(Math.floor((p - 0.04) / 0.26), 0, 2);
        LAYERS.forEach((l, i) => {
          const el = layerRefs.current[i];
          if (!el) return;
          // each metal settles into place in turn, the last one at ~80%
          const s = smoothstep(0.08 + i * 0.22, 0.34 + i * 0.22, p);
          const k = 1 - s;
          const f = l.from;
          el.style.transform =
            `translate3d(${f.x * k}%, ${f.y * k}%, ${f.z * k}px) ` + `rotateX(${f.rx * k}deg) rotateY(${f.ry * k}deg) rotateZ(${f.rz * k}deg)`;
          el.style.opacity = String(i <= cur ? 1 : 0.38 + 0.62 * s);
        });
        stage.style.setProperty('--p', p.toFixed(4));
        setStep((c) => (c === cur ? c : cur));
      };
      const st = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => apply(self.progress),
      });
      apply(st.progress);
      return () => {
        root.classList.remove('is-pinned');
        layerRefs.current.forEach((el) => {
          if (el) {
            el.style.transform = '';
            el.style.opacity = '';
          }
        });
        setStep(3);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="ex" ref={rootRef} aria-labelledby="ex-title">
      <div className="ex__sticky">
        <div className="container ex__grid">
          <div className="ex__copy">
            <p className="t-eyebrow" data-reveal="up">
              The emblem
            </p>
            <SplitText as="h2" id="ex-title" className="t-h1 ex__title" text="One ribbon. *Three* *metals.*" />
            <ol className="ex__steps" role="list">
              {LAYERS.map((l, i) => (
                <li key={l.id} className={`ex__step metal-${l.id}${step === i || step === 3 ? ' is-active' : ''}`}>
                  <span className={`metal-dot metal-dot--${l.id}`} aria-hidden="true" />
                  <div>
                    <h3 className="ex__step-title">{COPY[l.id].title}</h3>
                    <p className="ex__step-text">{COPY[l.id].text}</p>
                    <p className="t-label ex__step-pillar">{l.pillar.name}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className={`ex__together t-label${step === 3 ? ' is-on' : ''}`}>Folded together: one standard of delivery.</p>
          </div>

          <div className="ex__stage" ref={stageRef} role="img" aria-label="The SPRAX GLOBAL emblem: a navy, a gold and a silver ribbon folded together">
            <div className="ex__float">
              {LAYERS.map((l, i) => (
                <img
                  key={l.id}
                  ref={(el) => {
                    layerRefs.current[i] = el;
                  }}
                  className={`ex__layer ex__layer--${l.id}`}
                  src={l.src}
                  srcSet={`${l.src} 748w, ${l.src2} 1496w`}
                  sizes="(min-width: 900px) 44vw, 86vw"
                  width={748}
                  height={688}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
            <span className="ex__shadow" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
