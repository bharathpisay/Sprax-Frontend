import { useEffect, useRef, useState } from 'react';
import { TLink } from '../layout/PageTransition';
import './offer-carousel.css';

export interface OfferItem {
  id: string;
  image?: string;
  tag: string;
  /** metal-dot colour beside the tag */
  metal?: 'navy' | 'gold' | 'silver';
  title: string;
  description: string;
  href: string;
}

/**
 * A row of linked cards that scrolls sideways with snap; the arrows move it by
 * most of a view. Adapted from the "offer-carousel" reference, with the site's
 * styles in place of Tailwind/framer-motion and no footer row.
 */
export function OfferCarousel({ items, label }: { items: OfferItem[]; label: string }) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const row = rowRef.current!;
    const update = () => setEdge({ start: row.scrollLeft < 4, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 4 });
    update();
    row.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(row);
    return () => {
      row.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, []);

  const scroll = (dir: -1 | 1) => {
    const row = rowRef.current!;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: smooth ? 'smooth' : 'auto' });
  };

  return (
    <div className="oc" role="region" aria-label={label}>
      <ul className="oc__row" ref={rowRef} role="list">
        {items.map((it) => (
          <li key={it.id} className="oc__item">
            <TLink to={it.href} className="oc-card" data-cursor="View">
              <span className="oc-card__media">
                {it.image && <img className="oc-card__img" src={it.image} alt="" width={690} height={690} loading="lazy" decoding="async" draggable={false} />}
              </span>
              <span className="oc-card__body">
                <span className="oc-card__tag">
                  {it.metal && <span className={`metal-dot metal-dot--${it.metal}`} aria-hidden="true" />}
                  {it.tag}
                </span>
                <span className="oc-card__title">{it.title}</span>
                <span className="oc-card__desc">{it.description}</span>
              </span>
            </TLink>
          </li>
        ))}
      </ul>
      <button type="button" className="oc__btn oc__btn--prev" onClick={() => scroll(-1)} disabled={edge.start} aria-label="Scroll left">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button type="button" className="oc__btn oc__btn--next" onClick={() => scroll(1)} disabled={edge.end} aria-label="Scroll right">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
