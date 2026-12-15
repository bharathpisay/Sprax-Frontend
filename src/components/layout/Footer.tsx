import { TLink } from './PageTransition';
import { Logo } from '../ui/Logo';
import { Pending } from '../ui/Pending';
import { contactFacts, visibleFacts } from '../../content/facts';
import { COMPANY } from '../../content/company';
import { PILLARS, servicePath, servicesInPillar, type PillarId } from '../../content/services';
import { PRODUCT_GROUP_ORDER, PRODUCT_GROUPS, productPath, productsInGroup } from '../../content/products';
import { useSmoothScroll } from '../../lib/smooth-scroll';
import './footer.css';

// the footer labels the email "Contact Us" and leaves the phone to the contact page and menu
const [email, office] = contactFacts(['email', 'address']);
const footerFacts = visibleFacts([{ ...email, label: 'Contact Us' }, office]);

const PILLAR_ORDER: PillarId[] = ['operations', 'strategy', 'technology'];

export function Footer() {
  const { scrollTo } = useSmoothScroll();
  return (
    <footer className="site-footer theme-pearl" data-theme="pearl">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo variant="full" plate={false} className="site-footer__logo" />
          </div>
          <div className="site-footer__intro">
            <p className="site-footer__statement">
              Consultancy, operations and technology — <span className="t-gold">one standard of delivery.</span>
            </p>
            <button type="button" className="site-footer__top-btn" onClick={() => scrollTo(0, { duration: 1.8 })}>
              <span>Back to top</span>
              <svg viewBox="0 0 10 14" aria-hidden="true">
                <path d="M5 13V1M1 5l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.1" />
              </svg>
            </button>
          </div>
        </div>

        <div className="site-footer__grid">
          <nav className="site-footer__col" aria-label="Company">
            <p className="t-label site-footer__heading">Company</p>
            <ul role="list">
              <li>
                <TLink to="/about">About SPRAX GLOBAL</TLink>
              </li>
              <li>
                <TLink to="/approach">Business approach</TLink>
              </li>
              <li>
                <TLink to="/services">All services</TLink>
              </li>
              <li>
                <TLink to="/products">All products</TLink>
              </li>
              <li>
                <TLink to="/contact">Business enquiries</TLink>
              </li>
              <li>
                <TLink to="/privacy">Privacy notice</TLink>
              </li>
            </ul>
          </nav>

          <nav className="site-footer__services" aria-label="Services">
            {PILLAR_ORDER.map((p) => (
              <div className="site-footer__col" key={p}>
                <p className="t-label site-footer__heading">{PILLARS[p].name}</p>
                <ul role="list">
                  {servicesInPillar(p).map((s) => (
                    <li key={s.slug}>
                      <TLink to={servicePath(s)}>
                        <span className="site-footer__num">{s.number}</span>
                        {s.name}
                      </TLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <nav className="site-footer__services site-footer__products" aria-label="Products">
            {PRODUCT_GROUP_ORDER.map((g) => (
              <div className="site-footer__col" key={g}>
                <p className="t-label site-footer__heading">{PRODUCT_GROUPS[g].name}</p>
                <ul role="list">
                  {productsInGroup(g).map((p) => (
                    <li key={p.slug}>
                      <TLink to={productPath(p)}>
                        <span className="site-footer__num">{p.number}</span>
                        {p.name}
                      </TLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {footerFacts.length > 0 && (
            <div className="site-footer__col site-footer__contact">
              <p className="t-label site-footer__heading">Enquiries</p>
              <dl>
                {footerFacts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value ?? <Pending />}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div className="site-footer__bottom">
          <p>
            © <span suppressHydrationWarning>{Math.max(2027, new Date().getFullYear())}</span> {COMPANY.name}. All rights reserved.
          </p>
          <p className="site-footer__tagline t-wide">{COMPANY.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
