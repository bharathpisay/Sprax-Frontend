import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Link, useLocation, useNavigate, useNavigationType, type LinkProps } from 'react-router';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useSmoothScroll } from '../lib/smooth-scroll';
import { mq } from '../lib/device';
import './page-transition.css';

interface TransitionApi {
  go: (to: string) => void;
}
const Ctx = createContext<TransitionApi>({ go: () => {} });

/* Scroll positions per history entry, in sessionStorage so they survive a reload
   or a trip to another site. React Router keeps each entry's key in history.state.
   ponytail: a fresh entry's key is 'default', so the path is part of the key too. */
const scrollKey = () => `scroll:${(history.state as { key?: string } | null)?.key ?? 'default'}:${window.location.pathname}`;
const readScroll = () => {
  try {
    return Number(sessionStorage.getItem(scrollKey())) || 0;
  } catch {
    return 0;
  }
};
/** Where a reload or a return from another site should land; 0 on a fresh visit. */
export const reloadScroll = () => {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return nav?.type === 'reload' || nav?.type === 'back_forward' ? readScroll() : 0;
};
/** The home emblem opening only makes sense when the hero is on screen. */
export const opensOnHero = () => reloadScroll() < window.innerHeight / 2;
/* While back/forward restores a page, the browser can clamp the scroll to the new
   page's height; that scroll must not overwrite the entry's saved value. */
let holdSave = false;
let savePending = false;
const saveScroll = () => {
  if (holdSave) return;
  try {
    sessionStorage.setItem(scrollKey(), String(Math.round(window.scrollY)));
  } catch {
    /* storage disabled: nothing to restore later */
  }
};
/* Headings rewrap when the web fonts arrive, which moves every scroll-driven scene below them. */
const onFontsLoaded = () => ScrollTrigger.refresh();
/** at most one save per frame */
const onScroll = () => {
  if (savePending) return;
  savePending = true;
  requestAnimationFrame(() => {
    savePending = false;
    saveScroll();
  });
};
const onPopState = () => {
  holdSave = true;
};
export const usePageTransition = () => useContext(Ctx);

/**
 * Route changes are covered by two diagonal slabs cut at the emblem's angle
 * (navy with a gold leading edge, then deep space). The new route mounts
 * underneath, scroll resets, then the slabs continue across and away.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navType = useNavigationType();
  const overlay = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const awaitingReveal = useRef(false);
  const lastKey = useRef(location.key);
  const { lenis } = useSmoothScroll();
  const [announcement, setAnnouncement] = useState('');

  const slabs = () => overlay.current?.querySelectorAll<HTMLElement>('.pt-slab') ?? [];

  // hand the slabs' transform over to GSAP (CSS keeps them off-screen pre-hydration)
  useEffect(() => {
    gsap.set(Array.from(slabs()), { x: 0, xPercent: -135, skewX: -24 });
  }, []);

  const go = useCallback(
    (to: string) => {
      const target = new URL(to, window.location.href);
      const same = target.pathname === window.location.pathname && target.search === window.location.search;
      if (same) {
        if (target.hash) return navigate(to);
        if (lenis) lenis.scrollTo(0, { duration: 1.2 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (busy.current) return;
      if (mq('(prefers-reduced-motion: reduce)')) {
        navigate(to);
        return;
      }
      busy.current = true;
      document.documentElement.classList.add('is-transitioning');
      const [a, b] = Array.from(slabs());
      gsap.killTweensOf([a, b]);
      gsap.set(overlay.current, { pointerEvents: 'auto' });
      gsap.set([a, b], { xPercent: -135 });
      gsap
        .timeline({
          onComplete: () => {
            awaitingReveal.current = true;
            navigate(to);
          },
        })
        .to(a, { xPercent: 0, duration: 0.62, ease: 'power3.inOut' }, 0)
        .to(b, { xPercent: 0, duration: 0.62, ease: 'power3.inOut' }, 0.09);
    },
    [navigate, lenis],
  );

  // remember where each page was scrolled to; on a reload or a return from another site, go back there
  useEffect(() => {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPopState);
    document.fonts.addEventListener('loadingdone', onFontsLoaded);
    const y = reloadScroll();
    if (y) {
      // wait for fonts and pinned sections, which change the page's height
      document.fonts.ready.then(() =>
        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          window.scrollTo(0, y);
        }),
      );
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPopState);
      document.fonts.removeEventListener('loadingdone', onFontsLoaded);
    };
  }, []);

  // after every location change: reset scroll (or restore it on back/forward), refresh triggers, reveal
  useEffect(() => {
    // (also makes StrictMode's double effect run harmless)
    if (lastKey.current === location.key) return;
    lastKey.current = location.key;
    const pop = navType === 'POP';
    // read now: the new page's first layout can clamp the scroll and overwrite the saved value
    const restoreY = pop ? readScroll() : 0;
    if (!pop) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    }

    const finish = () => {
      busy.current = false;
      document.documentElement.classList.remove('is-transitioning');
      gsap.set(overlay.current, { pointerEvents: 'none' });
      const main = document.getElementById('main');
      main?.focus({ preventScroll: true });
      setAnnouncement(document.title);
    };

    if (awaitingReveal.current) {
      awaitingReveal.current = false;
      const [a, b] = Array.from(slabs());
      // let the new route lay out before measuring scroll-driven scenes
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        gsap
          .timeline({ onComplete: finish, delay: 0.08 })
          .to(b, { xPercent: 135, duration: 0.7, ease: 'power3.inOut' }, 0)
          .to(a, { xPercent: 135, duration: 0.7, ease: 'power3.inOut' }, 0.07);
      });
    } else {
      // browser back/forward: a quick fade keeps continuity
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        if (pop) {
          if (lenis) {
            lenis.resize(); // the new page's height, or Lenis clamps to the old one
            lenis.scrollTo(restoreY, { immediate: true, force: true });
          } else window.scrollTo(0, restoreY);
        }
        holdSave = false;
        const main = document.getElementById('main');
        if (main && pop && !mq('(prefers-reduced-motion: reduce)')) {
          gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', clearProps: 'opacity' });
        }
        finish();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const api = useMemo(() => ({ go }), [go]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="pt-overlay" ref={overlay} aria-hidden="true">
        <div className="pt-slab pt-slab--a" />
        <div className="pt-slab pt-slab--b" />
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </Ctx.Provider>
  );
}

const isModified = (e: React.MouseEvent) => e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** Router link that runs the page transition. */
export const TLink = forwardRef<HTMLAnchorElement, LinkProps>(function TLink({ to, onClick, target, ...rest }, ref) {
  const { go } = usePageTransition();
  return (
    <Link
      ref={ref}
      to={to}
      target={target}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || isModified(e) || (target && target !== '_self')) return;
        e.preventDefault();
        go(typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`);
      }}
    />
  );
});
