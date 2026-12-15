import { useEffect, useRef, useState } from 'react';
import { PageHero } from '../components/page/PageHero';
import { ServicesReel } from '../components/page/HeroArt';
import { ClosingCta } from '../components/home/ClosingCta';
import { RibbonCanvas } from '../components/ribbon/RibbonCanvas';
import { TLink } from '../components/layout/PageTransition';
import { ArrowLink } from '../components/ui/ArrowLink';
import { SplitText } from '../components/ui/SplitText';
import { gsap } from '../lib/gsap';
import { useFinePointer, useMounted, useReducedMotion } from '../lib/hooks';
import { PILLARS, SERVICES, servicePath, servicesInPillar, type PillarId, type Service } from '../content/services';
import { ENGAGEMENT_MODELS } from '../content/approach';
import '../components/services/services.css';

const ORDER: PillarId[] = ['operations', 'strategy', 'technology'];

export function Services() {
  const [focus, setFocus] = useState<PillarId | 'all'>('all');
  const [hover, setHover] = useState<Service | null>(null);
  const [inList, setInList] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const mounted = useMounted();
  const showPreview = mounted && fine && !reduced;

  // the sculpture trails the cursor across the list
  useEffect(() => {
    const el = previewRef.current;
    if (!showPreview || !el) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      gsap.killTweensOf(el);
    };
  }, [showPreview]);

  return (
    <>
      <PageHero
        eyebrow="Services"
        index="09 services · 03 disciplines"
        title="Nine services. *One* *standard.*"
        art={<ServicesReel />}
        lead={
          <p>
            Operations that care for your customers, studies and strategy that create value, and technology delivered with precision — each
            shaped around your organisation, all held to the same standard.
          </p>
        }
      />

      <section className="svc-index" aria-labelledby="svc-index-title">
        <div className="container">
          <div className="svc-index__bar">
            <h2 id="svc-index-title" className="t-label">
              All services
            </h2>
            <div className="svc-filter" role="group" aria-label="Highlight a discipline">
              <button type="button" className="svc-filter__btn" aria-pressed={focus === 'all'} onClick={() => setFocus('all')}>
                All <span className="t-num">09</span>
              </button>
              {ORDER.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`svc-filter__btn metal-${PILLARS[p].metal}`}
                  aria-pressed={focus === p}
                  onClick={() => setFocus(p)}
                >
                  <span className={`metal-dot metal-dot--${PILLARS[p].metal}`} aria-hidden="true" />
                  {PILLARS[p].name} <span className="t-num">0{servicesInPillar(p).length}</span>
                </button>
              ))}
            </div>
          </div>

          <ol
            className="svc-rows"
            role="list"
            onPointerEnter={() => setInList(true)}
            onPointerLeave={() => {
              setInList(false);
              setHover(null);
            }}
          >
            {SERVICES.map((s, i) => {
              const p = PILLARS[s.pillar];
              const dim = focus !== 'all' && focus !== s.pillar;
              return (
                <li
                  key={s.slug}
                  className={`svc-rows__item metal-${p.metal}${dim ? ' is-dim' : ''}${hover?.slug === s.slug ? ' is-hover' : ''}`}
                  data-reveal="up"
                  style={{ ['--d' as string]: `${Math.min(i, 5) * 70}ms` }}
                >
                  <TLink to={servicePath(s)} className="svc-row" onPointerEnter={() => setHover(s)} onFocus={() => setHover(s)} data-cursor="View">
                    <span className="svc-row__num t-num">{s.number}</span>
                    <span className="svc-row__main">
                      <span className="svc-row__pillar">
                        <span className={`metal-dot metal-dot--${p.metal}`} aria-hidden="true" />
                        {p.name}
                      </span>
                      <span className="svc-row__name">{s.name}</span>
                    </span>
                    <span className="svc-row__short">{s.short}</span>
                    <span className="svc-row__arrow" aria-hidden="true">
                      <svg viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.2">
                        <path d="M0 5h20M16 1l4 4-4 4" />
                      </svg>
                    </span>
                  </TLink>
                </li>
              );
            })}
          </ol>
        </div>

        {showPreview && (
          <div className={`svc-preview${inList && hover ? ' is-on' : ''}`} ref={previewRef} aria-hidden="true">
            <div className="svc-preview__inner">
              {inList && <RibbonCanvas form={hover?.form ?? SERVICES[0].form} className="svc-preview__canvas" fill={0.42} influence={0.9} spin={0.5} />}
              <span className="svc-preview__label t-num">{hover?.number}</span>
            </div>
          </div>
        )}
      </section>

      <section className="svc-models section" aria-labelledby="svc-models-title">
        <div className="container">
          <div className="block-head">
            <div className="block-head__title">
              <p className="t-eyebrow" data-reveal="up">
                Ways to engage
              </p>
              <SplitText as="h2" id="svc-models-title" className="t-h1" text="Not sure where to *start?*" />
            </div>
            <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
              Most engagements begin with a conversation and take one of three shapes. Tell us what you are trying to achieve — we will
              recommend the right combination.
            </p>
          </div>
          <div className="svc-models__grid">
            {ENGAGEMENT_MODELS.map((m, i) => (
              <article key={m.key} className="svc-model" data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }}>
                <p className="t-num svc-model__num">0{i + 1}</p>
                <h3 className="svc-model__title">{m.title}</h3>
                <p className="svc-model__caption">{m.caption}</p>
                <p className="t-body">{m.text}</p>
              </article>
            ))}
          </div>
          <div className="svc-models__more" data-reveal="up">
            <ArrowLink to="/approach">How engagements work</ArrowLink>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
