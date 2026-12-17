import { PILLARS, SERVICES, servicePath } from '../../shared/content/services';
import { serviceArt } from '../../shared/content/service-art';
import { OfferCarousel, type OfferItem } from '../../shared/ui/OfferCarousel';
import { SplitText } from '../../shared/ui/SplitText';

const ITEMS: OfferItem[] = SERVICES.map((s) => ({
  id: s.slug,
  image: serviceArt(s.slug),
  tag: PILLARS[s.pillar].name,
  metal: PILLARS[s.pillar].metal,
  title: s.name,
  description: s.short,
  href: servicePath(s),
}));

/** The services SPRAX GLOBAL delivers for clients, as a sideways row of cards. */
export function ServicesRow() {
  return (
    <section className="section" aria-labelledby="svc-row-title">
      <div className="container block-head">
        <div className="block-head__title">
          <p className="t-eyebrow" data-reveal="up">
            Services
          </p>
          <SplitText as="h2" id="svc-row-title" className="t-h1" text="What we do *for* *clients.*" />
        </div>
        <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
          Operations, strategy and technology work delivered for businesses, alongside our own products.
        </p>
      </div>
      <div data-reveal="up" style={{ ['--d' as string]: '220ms' }}>
        <OfferCarousel items={ITEMS} label="SPRAX GLOBAL services" />
      </div>
    </section>
  );
}
