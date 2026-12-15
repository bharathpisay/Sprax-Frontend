import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { TLink } from './PageTransition';
import { Logo } from '../ui/Logo';
import { Pending } from '../ui/Pending';
import { contactFacts, visibleFacts } from '../../content/facts';
import { NAV, type MegaKey } from '../../content/navigation';
import { SERVICES, servicePath } from '../../content/services';
import { PRODUCTS, productPath } from '../../content/products';
import './mobile-menu.css';

const menuFacts = visibleFacts(contactFacts(['email']));

/** the expandable lists under Services and Products */
const SUBLISTS: Record<MegaKey, { what: string; items: { slug: string; number: string; name: string; to: string }[] }> = {
  services: { what: 'the nine services', items: SERVICES.map((s) => ({ ...s, to: servicePath(s) })) },
  products: { what: 'the products', items: PRODUCTS.map((p) => ({ ...p, to: productPath(p) })) },
};

interface Props {
  open: boolean;
  onClose: () => void;
  lenisStop: () => void;
  lenisStart: () => void;
}

/** Full-screen menu: diagonal reveal, focus trap, Escape to close. */
export function MobileMenu({ open, onClose, lenisStop, lenisStart }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<Partial<Record<MegaKey, boolean>>>({});
  const location = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    if (!open) return;
    lenisStop();
    root.classList.add('menu-open');
    const panel = ref.current!;
    const focusables = () =>
      Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter((el) => el.offsetParent !== null);
    const t = window.setTimeout(() => focusables()[0]?.focus(), 380);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const f = focusables();
      const toggle = document.querySelector<HTMLElement>('.menu-toggle');
      const all = toggle ? [toggle, ...f] : f;
      const i = all.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && (i <= 0 || i === -1)) {
        e.preventDefault();
        all[all.length - 1]?.focus();
      } else if (!e.shiftKey && i === all.length - 1) {
        e.preventDefault();
        all[0]?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      root.classList.remove('menu-open');
      lenisStart();
    };
  }, [open, onClose, lenisStop, lenisStart]);

  return (
    <div
      id="mobile-menu"
      ref={ref}
      className={`mobile-menu${open ? ' is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      data-lenis-prevent
    >
      <div className="mobile-menu__bg" aria-hidden="true" />
      <div className="mobile-menu__inner">
        <nav aria-label="Mobile">
          <ul role="list" className="mobile-menu__list">
            <li style={{ ['--i' as string]: 0 }}>
              <TLink to="/" className="mobile-menu__link" aria-current={location.pathname === '/' ? 'page' : undefined}>
                <span className="mobile-menu__num">00</span>Home
              </TLink>
            </li>
            {NAV.map((item, idx) => (
              <li key={item.to} style={{ ['--i' as string]: idx + 1 }}>
                {'mega' in item ? (
                  <>
                    <div className="mobile-menu__row">
                      <TLink to={item.to} className="mobile-menu__link" aria-current={location.pathname === item.to ? 'page' : undefined}>
                        <span className="mobile-menu__num">0{idx + 1}</span>
                        {item.label}
                      </TLink>
                      <button
                        type="button"
                        className={`mobile-menu__expand${expanded[item.mega] ? ' is-open' : ''}`}
                        aria-expanded={!!expanded[item.mega]}
                        aria-controls={`mobile-${item.mega}`}
                        aria-label={`${expanded[item.mega] ? 'Hide' : 'Show'} ${SUBLISTS[item.mega].what}`}
                        onClick={() => setExpanded((e) => ({ ...e, [item.mega]: !e[item.mega] }))}
                      >
                        <span />
                        <span />
                      </button>
                    </div>
                    <div
                      id={`mobile-${item.mega}`}
                      className={`mobile-menu__services${expanded[item.mega] ? ' is-open' : ''}`}
                      inert={!expanded[item.mega]}
                    >
                      <ul role="list">
                        {SUBLISTS[item.mega].items.map((s) => (
                          <li key={s.slug}>
                            <TLink to={s.to} className="mobile-menu__service">
                              <span className="t-num">{s.number}</span>
                              {s.name}
                            </TLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <TLink to={item.to} className="mobile-menu__link" aria-current={location.pathname.startsWith(item.to) ? 'page' : undefined}>
                    <span className="mobile-menu__num">0{idx + 1}</span>
                    {item.label}
                  </TLink>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="mobile-menu__foot">
          <Logo variant="full" className="mobile-menu__logo" />
          {menuFacts.length > 0 && (
            <dl className="mobile-menu__contact">
              {menuFacts.map((f) => (
                <div key={f.label}>
                  <dt className="t-label">{f.label}</dt>
                  <dd>{f.value ?? <Pending />}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
