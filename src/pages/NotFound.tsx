import { RibbonCanvas } from '../components/ribbon/RibbonCanvas';
import { Button } from '../components/ui/Button';
import { ArrowLink } from '../components/ui/ArrowLink';
import { SplitText } from '../components/ui/SplitText';
import navy from '../assets/brand/emblem-navy.webp';
import gold from '../assets/brand/emblem-gold.webp';
import silver from '../assets/brand/emblem-silver.webp';
import '../components/page/not-found.css';

/** 404: the emblem's three metals have drifted apart; the way home re-forms them. */
export function NotFound() {
  return (
    <section className="nf" aria-labelledby="nf-title">
      <div className="nf__art" aria-hidden="true">
        <RibbonCanvas form="drift" className="nf__ribbon" fill={0.5} influence={0.7} spin={0.3} />
        <div className="nf__pieces">
          <img className="nf__piece nf__piece--navy" src={navy} alt="" width={748} height={688} />
          <img className="nf__piece nf__piece--gold" src={gold} alt="" width={748} height={688} />
          <img className="nf__piece nf__piece--silver" src={silver} alt="" width={748} height={688} />
        </div>
      </div>
      <div className="container nf__inner">
        <p className="t-eyebrow" data-reveal="up">
          Error 404
        </p>
        <p className="nf__code" aria-hidden="true">
          404
        </p>
        <SplitText as="h1" id="nf-title" className="t-h1 nf__title" text="This page has *drifted* *off* *course.*" />
        <p className="t-lead nf__lead" data-reveal="up" style={{ ['--d' as string]: '240ms' }}>
          The address may be mistyped, or the page may have moved. Everything we offer is one step away.
        </p>
        <div className="nf__actions" data-reveal="up" style={{ ['--d' as string]: '360ms' }}>
          <Button to="/" variant="solid">
            Return home
          </Button>
          <ArrowLink to="/services">Explore the nine services</ArrowLink>
          <ArrowLink to="/contact">Make an enquiry</ArrowLink>
        </div>
      </div>
    </section>
  );
}
