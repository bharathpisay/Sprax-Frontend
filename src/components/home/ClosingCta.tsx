import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import artUrl from '../../assets/closing/staircase.webp';
import { Button } from '../ui/Button';
import { ArrowLink } from '../ui/ArrowLink';
import { SplitText } from '../ui/SplitText';
import './closing-cta.css';

interface Props {
  title?: string;
  lead?: string;
  /** where the primary action leads */
  to?: string;
  /** the secondary link */
  link?: { to: string; label: string };
}

/** The last word on every page: a single invitation beside a staircase of glass and gold rising into light. */
export function ClosingCta({
  title = "Let's turn your *vision* into *value.*",
  lead = 'Tell us where your organisation is heading. We will show you how our services can help you get there — clearly, and to one standard.',
  to = '/contact',
  link = { to: '/services', label: 'Explore all services' },
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLImageElement>(null);
  const sweepRef = useRef<HTMLSpanElement>(null);

  // the illustration rises into place as the section scrolls in
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        // the sweep is masked by the image, so it must rise and fade with it
        [artRef.current, sweepRef.current],
        { yPercent: 14, scale: 0.9, opacity: 0 },
        { yPercent: 0, scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: rootRef.current, start: 'top 85%', end: 'center 60%', scrub: 0.8 } },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="cta" ref={rootRef} aria-labelledby="cta-title">
      <div className="cta__art" aria-hidden="true">
        <div className="cta__float">
          <img ref={artRef} className="cta__img art-feather" src={artUrl} alt="" width={690} height={690} loading="lazy" decoding="async" />
          {/* a slow champagne light passing over the steps */}
          <span ref={sweepRef} className="cta__sweep" style={{ ['--art-mask' as string]: `url(${artUrl})` }} />
        </div>
      </div>
      <div className="container cta__inner">
        <p className="t-eyebrow" data-reveal="up">
          Begin a conversation
        </p>
        <SplitText as="h2" id="cta-title" className="t-display cta__title" text={title} />
        <p className="t-lead cta__lead" data-reveal="up" style={{ ['--d' as string]: '220ms' }}>
          {lead}
        </p>
        <div className="cta__actions" data-reveal="up" style={{ ['--d' as string]: '340ms' }}>
          <Button to={to} variant="solid">
            Start a conversation
          </Button>
          <ArrowLink to={link.to}>{link.label}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
