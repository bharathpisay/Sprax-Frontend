import { RibbonCanvas } from '../ribbon/RibbonCanvas';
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

/** The last word on every page: a single invitation over the signature ribbon. */
export function ClosingCta({
  title = "Let's turn your *vision* into *value.*",
  lead = 'Tell us where your organisation is heading. We will show you how our nine services can help you get there — clearly, and to one standard.',
  to = '/contact',
  link = { to: '/services', label: 'Explore all nine services' },
}: Props) {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="cta__art" aria-hidden="true">
        <RibbonCanvas form="signature" className="cta__canvas" fill={0.62} influence={0.5} spin={0.4} />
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
