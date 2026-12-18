import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { TLink } from './PageTransition';
import { MobileMenu } from './MobileMenu';
import { Logo } from '../ui/Logo';
import { Button } from '../ui/Button';
import { RibbonCanvas } from '../ribbon/RibbonCanvas';
import { NAV, type MegaKey, type MegaNav } from '../content/navigation';
import { PILLARS, servicePath, servicesInPillar, type PillarId, type Service } from '../content/services';
import { serviceArt } from '../content/service-art';
import { productArt } from '../content/product-art';
import { PRODUCT_GROUPS, PRODUCT_GROUP_ORDER, productPath, productsInGroup } from '../content/products';
import { useSmoothScroll } from '../lib/smooth-scroll';
import './header.css';

const PILLAR_ORDER: PillarId[] = ['operations', 'strategy', 'technology'];

/* ---- mega menus: one per NAV entry with `mega`, same markup and behaviour --- */
type MegaItem = Pick<Service, 'slug' | 'number' | 'name' | 'short' | 'form'> & { to: string; groupName: string; art?: string };
interface MegaGroup {
  name: string;
  metal: string;
  items: MegaItem[];
}

const MEGA: Record<MegaKey, MegaGroup[]> = {
  services: PILLAR_ORDER.map((p) => ({
    ...PILLARS[p],
    items: servicesInPillar(p).map((s) => ({ ...s, to: servicePath(s), groupName: PILLARS[p].name, art: serviceArt(s.slug) })),
  })),
  products: PRODUCT_GROUP_ORDER.map((g) => ({
    ...PRODUCT_GROUPS[g],
    items: productsInGroup(g).map((p) => ({ ...p, to: productPath(p), groupName: PRODUCT_GROUPS[g].name, art: productArt(p.slug) })),
  })),
};
const MEGA_NAV = NAV.filter((item): item is MegaNav => 'mega' in item);

export function Header() {
  const location = useLocation();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [light, setLight] = useState(false);
  /** the open mega menu, if any: only one at a time */
  const [megaOpen, setMegaOpen] = useState<MegaKey | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [preview, setPreview] = useState<Partial<Record<MegaKey, MegaItem>>>({});
  const megaId = useId();
  const panels = useRef<Partial<Record<MegaKey, HTMLDivElement | null>>>({});
  const triggers = useRef<Partial<Record<MegaKey, HTMLAnchorElement | null>>>({});
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef(0);
  const { stop: stopScroll, start: startScroll } = useSmoothScroll();
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  /* ---- hide on scroll down, reveal on scroll up ------------------------- */
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 220);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ---- adapt to light (pearl) sections passing beneath ------------------ */
  useEffect(() => {
    const hits = new Set<Element>();
    let io: IntersectionObserver | null = null;
    const observe = () => {
      io?.disconnect();
      hits.clear();
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) hits.add(e.target);
            else hits.delete(e.target);
          }
          setLight(hits.size > 0);
        },
        { rootMargin: `-36px 0px -${Math.max(window.innerHeight - 38, 0)}px 0px` },
      );
      document.querySelectorAll('[data-theme="pearl"]').forEach((el) => io!.observe(el));
    };
    const t = window.setTimeout(observe, 60);
    window.addEventListener('resize', observe);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', observe);
      io?.disconnect();
    };
  }, [location.pathname]);

  /* ---- close menus on navigation ---------------------------------------- */
  useEffect(() => {
    setMegaOpen(null);
    setMenuOpen(false);
  }, [location.pathname]);

  /* ---- sliding indicator under the hovered / active link --------------- */
  const moveIndicator = useCallback((target: HTMLElement | null) => {
    const ind = indicatorRef.current;
    const nav = navRef.current;
    if (!ind || !nav) return;
    if (!target) {
      ind.style.opacity = '0';
      return;
    }
    const nr = nav.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    ind.style.opacity = '1';
    ind.style.transform = `translateX(${r.left - nr.left}px)`;
    ind.style.width = `${r.width}px`;
  }, []);
  const resetIndicator = useCallback(() => {
    const active = navRef.current?.querySelector<HTMLElement>('[data-active="true"]') ?? null;
    moveIndicator(active);
  }, [moveIndicator]);
  useEffect(() => {
    const t = window.setTimeout(resetIndicator, 80);
    window.addEventListener('resize', resetIndicator);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', resetIndicator);
    };
  }, [location.pathname, resetIndicator]);

  /* ---- mega menu --------------------------------------------------------- */
  const openMega = (key: MegaKey) => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(key);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(null), 260);
  };
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(null);
        triggers.current[megaOpen]?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panels.current[megaOpen]?.contains(t) && !triggers.current[megaOpen]?.contains(t)) setMegaOpen(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [megaOpen]);

  /* The panels sit after the nav in the DOM, so carry keyboard focus across explicitly:
     trigger → first panel link, last panel link → next nav item, and back again. */
  const megaLinks = (key: MegaKey) => [...(panels.current[key]?.querySelectorAll<HTMLElement>('a[href]') ?? [])];
  const onTriggerKey = (e: React.KeyboardEvent, key: MegaKey) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openMega(key);
      requestAnimationFrame(() => megaLinks(key)[0]?.focus());
    } else if (e.key === 'Tab' && !e.shiftKey && megaOpen === key) {
      const first = megaLinks(key)[0];
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  const onMegaKey = (e: React.KeyboardEvent, key: MegaKey) => {
    if (e.key !== 'Tab') return;
    const links = megaLinks(key);
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (!e.shiftKey && i === links.length - 1) {
      e.preventDefault();
      setMegaOpen(null);
      triggers.current[key]?.closest('li')?.nextElementSibling?.querySelector<HTMLElement>('a, button')?.focus();
    } else if (e.shiftKey && i === 0) {
      e.preventDefault();
      triggers.current[key]?.focus();
    }
  };

  const isActive = (to: string) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));

  const cls = ['site-header', hidden && !megaOpen && !menuOpen && 'is-hidden', scrolled && 'is-scrolled', light && !menuOpen && 'is-light', megaOpen && 'is-mega']
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={cls}>
        <div className="site-header__bar">
          <TLink to="/" className="site-header__brand" aria-label="SPRAX GLOBAL — home">
            <Logo variant="lockup" />
          </TLink>

          <nav className="site-nav" aria-label="Primary" ref={navRef} onPointerLeave={resetIndicator}>
            <span className="site-nav__indicator" ref={indicatorRef} aria-hidden="true" />
            <ul role="list" className="site-nav__list">
              {NAV.map((item) =>
                'mega' in item ? (
                  <li key={item.to} onPointerEnter={(e) => e.pointerType === 'mouse' && openMega(item.mega)} onPointerLeave={(e) => e.pointerType === 'mouse' && scheduleClose()}>
                    {/* click goes to the section's index page; hover or the down arrow opens its menu */}
                    <TLink
                      ref={(el) => {
                        triggers.current[item.mega] = el;
                      }}
                      to={item.to}
                      className="site-nav__link"
                      aria-expanded={megaOpen === item.mega}
                      aria-controls={`${megaId}-${item.mega}`}
                      data-active={isActive(item.to)}
                      aria-current={isActive(item.to) ? 'page' : undefined}
                      onPointerEnter={(e) => moveIndicator(e.currentTarget)}
                      onFocus={(e) => moveIndicator(e.currentTarget)}
                      onKeyDown={(e) => onTriggerKey(e, item.mega)}
                      onBlur={(e) => {
                        // this menu is open and focus left for somewhere other than its panel (and the pointer is not using it)
                        const panel = panels.current[item.mega];
                        if (megaOpen === item.mega && !panel?.contains(e.relatedTarget as Node) && !panel?.matches(':hover')) scheduleClose();
                      }}
                    >
                      {item.label}
                      <svg className="site-nav__chev" viewBox="0 0 10 6" aria-hidden="true">
                        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </TLink>
                  </li>
                ) : (
                  <li key={item.to}>
                    <TLink
                      to={item.to}
                      className="site-nav__link"
                      data-active={isActive(item.to)}
                      aria-current={isActive(item.to) ? 'page' : undefined}
                      onPointerEnter={(e) => moveIndicator(e.currentTarget)}
                      onFocus={(e) => moveIndicator(e.currentTarget)}
                    >
                      {item.label}
                    </TLink>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="site-header__actions">
            <Button to="/contact" size="sm" variant="ghost" className="site-header__cta">
              Enquire
            </Button>
            <button
              type="button"
              className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="menu-toggle__label" aria-hidden="true">
                {menuOpen ? 'Close' : 'Menu'}
              </span>
              <span className="menu-toggle__icon" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        {/* ---- mega menus (services, products) ---- */}
        {MEGA_NAV.map(({ mega: key, label, to }) => {
          const open = megaOpen === key;
          const groups = MEGA[key];
          const shown = preview[key] ?? groups[0].items[0];
          const show = (item: MegaItem) => setPreview((p) => ({ ...p, [key]: item }));
          return (
            <div
              key={key}
              id={`${megaId}-${key}`}
              ref={(el) => {
                panels.current[key] = el;
              }}
              className={`mega${open ? ' is-open' : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && openMega(key)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && scheduleClose()}
              onKeyDown={(e) => onMegaKey(e, key)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget !== triggers.current[key])
                  setMegaOpen((o) => (o === key ? null : o));
              }}
              inert={!open}
            >
              <div className="mega__inner">
                <div className="mega__preview">
                  <div className="mega__canvas">
                    {open &&
                      (shown.art ? (
                        // every illustration is mounted while the menu is open, so hovering swaps them instantly
                        groups
                          .flatMap((g) => g.items)
                          .map((it) =>
                            it.art ? (
                              <img key={it.slug} className={`mega__img art-feather${it.slug === shown.slug ? ' is-shown' : ''}`} src={it.art} alt="" width={690} height={690} decoding="async" />
                            ) : null,
                          )
                      ) : (
                        <RibbonCanvas form={shown.form} fill={0.36} influence={0.6} spin={0.25} />
                      ))}
                  </div>
                  <p className="t-label mega__num">
                    {shown.groupName}
                  </p>
                  <p className="mega__short">{shown.short}</p>
                  <TLink to={to} className="mega__all">
                    All {label.toLowerCase()}
                    <span aria-hidden="true"> →</span>
                  </TLink>
                </div>
                <div className="mega__cols">
                  {groups.map((g) => (
                    <div className="mega__col" key={g.name}>
                      <p className="mega__pillar">
                        <span className={`mega__metal mega__metal--${g.metal}`} aria-hidden="true" />
                        {g.name}
                      </p>
                      <ul role="list">
                        {g.items.map((s) => (
                          <li key={s.slug}>
                            <TLink
                              to={s.to}
                              className="mega__link"
                              onPointerEnter={() => show(s)}
                              onFocus={() => show(s)}
                              aria-current={location.pathname === s.to ? 'page' : undefined}
                            >
                              <span className="mega__link-name">{s.name}</span>
                            </TLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} lenisStop={stopScroll} lenisStart={startScroll} />
    </>
  );
}
