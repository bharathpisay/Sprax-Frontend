import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useSmoothScroll } from '../../lib/smooth-scroll';
import { PILLARS, SERVICES, servicePath } from '../../content/services';
import { RibbonCanvas } from '../ribbon/RibbonCanvas';
import { ArrowLink } from '../ui/ArrowLink';
import { SplitText } from '../ui/SplitText';
import './services-gallery.css';

/** Each service's illustration, src/assets/services/<slug>.webp; a service without one keeps its ribbon. */
const ART = import.meta.glob<string>('../../assets/services/*.webp', { eager: true, import: 'default' });
const artFor = (slug: string): string | undefined => ART[`../../assets/services/${slug}.webp`];

/**
 * The nine services as a pinned horizontal gallery, each with its illustration.
 * Desktop scroll drives the track; touch devices get a native snap carousel.
 * Focusing a link brings its panel into view.
 */
export function ServicesGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const viewport = viewportRef.current!;
    const track = trackRef.current!;
    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: viewport,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const i = Math.round(self.progress * (SERVICES.length - 1));
            setActive((a) => (a === i ? a : i));
            viewport.style.setProperty('--sg-p', self.progress.toFixed(4));
          },
        },
      });
      stRef.current = tween.scrollTrigger ?? null;

      // each panel's sculpture and number drift at their own depth
      const panels = gsap.utils.toArray<HTMLElement>('.sg-panel', track);
      panels.forEach((panel) => {
        const art = panel.querySelector('.sg-panel__art');
        const num = panel.querySelector('.sg-panel__num');
        const opts = { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true };
        if (art) gsap.fromTo(art, { xPercent: 6 }, { xPercent: -6, ease: 'none', scrollTrigger: opts });
        if (num) gsap.fromTo(num, { xPercent: 18 }, { xPercent: -18, ease: 'none', scrollTrigger: { ...opts } });
      });

      return () => {
        stRef.current = null;
      };
    });

    // touch / narrow: native scroll-snap carousel reports its own position
    const onScroll = () => {
      if (stRef.current) return;
      const w = track.firstElementChild?.getBoundingClientRect().width ?? 1;
      setActive(Math.min(SERVICES.length - 1, Math.max(0, Math.round(viewport.scrollLeft / w))));
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      viewport.removeEventListener('scroll', onScroll);
      mm.revert();
    };
  }, []);

  /** keyboard users: bring the focused panel into view */
  const onFocusPanel = (i: number) => {
    const st = stRef.current;
    if (!st) return;
    const target = st.start + (st.end - st.start) * (i / (SERVICES.length - 1));
    if (Math.abs(window.scrollY - target) > 4) scrollTo(target, { immediate: true });
  };

  const goTo = (i: number) => {
    const st = stRef.current;
    if (st) {
      scrollTo(st.start + (st.end - st.start) * (i / (SERVICES.length - 1)), { duration: 1.2 });
    } else {
      const panel = trackRef.current?.children[i] as HTMLElement | undefined;
      viewportRef.current?.scrollTo({ left: panel?.offsetLeft ?? 0, behavior: 'smooth' });
    }
  };

  return (
    <section className="sg" ref={sectionRef} aria-labelledby="sg-title">
      <div className="container sg__head">
        <p className="t-eyebrow" data-reveal="up">
          Services
        </p>
        <SplitText as="h2" id="sg-title" className="t-display sg__title" text="Nine services. Three disciplines. *One* *standard.*" />
        <p className="t-lead sg__lead" data-reveal="up" style={{ ['--d' as string]: '180ms' }}>
          From the care desk to the boardroom, every service shares one obligation: to turn your vision into measurable value.
        </p>
      </div>

      <div className="sg__viewport" ref={viewportRef}>
        <ol className="sg__track" ref={trackRef} role="list">
          {SERVICES.map((s, i) => {
            const pillar = PILLARS[s.pillar];
            return (
              <li
                key={s.slug}
                className={`sg-panel sg-panel--${i % 2 ? 'b' : 'a'} metal-${pillar.metal}`}
                onFocus={() => onFocusPanel(i)}
                aria-label={`${s.number} of 09: ${s.name}`}
              >
                <span className="sg-panel__num t-num" aria-hidden="true">
                  {s.number}
                </span>
                <div className="sg-panel__art">
                  {artFor(s.slug) ? (
                    <img className="sg-panel__img" src={artFor(s.slug)} alt="" width={690} height={690} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
                  ) : (
                    <>
                      <RibbonCanvas form={s.form} className="sg-panel__canvas" fill={0.5} influence={0.8} />
                      <span className="sg-panel__plinth" aria-hidden="true" />
                    </>
                  )}
                </div>
                <div className="sg-panel__copy">
                  <p className="sg-panel__pillar">
                    <span className={`metal-dot metal-dot--${pillar.metal}`} aria-hidden="true" />
                    {pillar.name}
                  </p>
                  <h3 className="sg-panel__name">{s.name}</h3>
                  <p className="sg-panel__short">{s.short}</p>
                  <ArrowLink to={servicePath(s)} className="sg-panel__link" aria-label={`Explore ${s.name}`}>
                    Explore service
                  </ArrowLink>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="sg__hud" aria-hidden="true">
          <span className="sg__count t-num">
            <span className="t-gold">{SERVICES[active].number}</span> / 09
          </span>
          <span className="sg__bar">
            {SERVICES.map((s, i) => (
              <span
                key={s.slug}
                className={`sg__seg metal-${PILLARS[s.pillar].metal}${i === active ? ' is-active' : ''}${i < active ? ' is-past' : ''}`}
              />
            ))}
          </span>
          <span className="sg__hint t-label">Scroll</span>
        </div>
      </div>

      <nav className="sg__dots container" aria-label="Jump to a service">
        {SERVICES.map((s, i) => (
          <button
            key={s.slug}
            type="button"
            className={`sg__dot${i === active ? ' is-active' : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Show ${s.number}: ${s.name}`}
            aria-current={i === active ? 'true' : undefined}
          >
            {s.number}
          </button>
        ))}
      </nav>
    </section>
  );
}
