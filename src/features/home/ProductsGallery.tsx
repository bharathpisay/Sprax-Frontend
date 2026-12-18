import { useEffect, useRef, useState } from 'react';
import { PRODUCTS, productPath } from '../../shared/content/products';
import { productArt } from '../../shared/content/product-art';
import { useInView } from '../../shared/lib/hooks';
import { ArrowLink } from '../../shared/ui/ArrowLink';
import { SplitText } from '../../shared/ui/SplitText';
import './products-gallery.css';

const N = PRODUCTS.length;
const wrap = (i: number) => ((i % N) + N) % N;
/** Crypto Wallet leads */
const START = Math.max(0, PRODUCTS.findIndex((p) => p.slug === 'crypto-wallet'));
/** shortest signed distance from the active slide, so the loop has no end */
const offsetOf = (i: number, active: number) => {
  const o = wrap(i - active);
  return o > N / 2 ? o - N : o;
};

/**
 * SPRAX GLOBAL's own products, three at a time in gold-metal frames: the middle one is
 * the active product, the next ones glimpsed at the edges. Thumbnails, arrow keys, drag or swipe
 * (one product per gesture) change it; it advances every few seconds and holds while hovered, focused or off screen.
 */
export function ProductsGallery() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLUListElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(START);
  const [hovered, setHovered] = useState(false);
  const inView = useInView(rootRef);
  const go = (delta: number) => setActive((a) => wrap(a + delta));

  // one product per swipe: mouse drag, touch swipe or trackpad swipe.
  // Sliding left to right brings in the previous product, like a phone gallery.
  useEffect(() => {
    const stage = stageRef.current!;
    const SWIPE = 40;
    let down = false;
    let moved = false;
    let x0 = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true;
      moved = false;
      x0 = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || moved || Math.abs(e.clientX - x0) < 8) return;
      moved = true;
      stage.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - x0;
      if (moved && Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1);
    };
    const onCancel = () => {
      down = false;
    };
    // a drag must not also follow the link it started on
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    // links would start the browser's own drag and cancel ours
    const onDragStart = (e: DragEvent) => e.preventDefault();
    // trackpad: one step per gesture; momentum events keep the lock until they go quiet
    let sum = 0;
    let locked = false;
    let quiet = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        locked = false;
        sum = 0;
      }, 180);
      if (locked) return;
      sum += e.deltaX;
      if (Math.abs(sum) < SWIPE) return;
      locked = true;
      go(sum > 0 ? 1 : -1);
    };
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onCancel);
    stage.addEventListener('click', onClick, true);
    stage.addEventListener('dragstart', onDragStart);
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(quiet);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onCancel);
      stage.removeEventListener('click', onClick, true);
      stage.removeEventListener('dragstart', onDragStart);
      stage.removeEventListener('wheel', onWheel);
    };
  }, []);

  // keep the current thumbnail in view when the strip scrolls (phones)
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !thumb || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  const paused = hovered || !inView;

  return (
    <section className="sg" aria-labelledby="sg-title">
      <div className="container sg__head">
        <p className="t-eyebrow" data-reveal="up">
          Products
        </p>
        <SplitText as="h2" id="sg-title" className="t-display sg__title" text="Built by us. *Owned* *by* *us.*" />
        <p className="t-lead sg__lead" data-reveal="up" style={{ ['--d' as string]: '180ms' }}>
          Alongside the services we deliver for clients, these are SPRAX GLOBAL&rsquo;s own products, from digital assets to entertainment.
        </p>
      </div>

      <div
        ref={rootRef}
        className={`ps${paused ? ' is-paused' : ''}`}
        role="region"
        aria-roledescription="carousel"
        aria-label="SPRAX GLOBAL products"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          go(e.key === 'ArrowRight' ? 1 : -1);
        }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <ul ref={stageRef} className="ps__stage" role="list" aria-live={paused ? 'polite' : 'off'}>
          {PRODUCTS.map((p, i) => {
            const o = offsetOf(i, active);
            const isActive = o === 0;
            // three cards are in view: the active one and its two neighbours
            const inView = Math.abs(o) <= 1;
            const art = productArt(p.slug);
            return (
              <li
                key={p.slug}
                className={`ps-slide${isActive ? ' is-active' : ''}${inView ? ' is-side' : ''}${Math.abs(o) <= 2 ? ' is-near' : ''}`}
                style={{ ['--o' as string]: o }}
                aria-roledescription="slide"
                aria-label={p.name}
                aria-hidden={!inView}
                onClick={isActive ? undefined : () => go(o)}
              >
                <div className="ps-panel">
                  <div className="ps-copy">
                    <h3 className="ps-name">{p.name}</h3>
                    <p className="ps-short">{p.short}</p>
                    <ul className="ps-tags" role="list">
                      {p.features.slice(0, 3).map((f) => (
                        <li key={f.title}>{f.title}</li>
                      ))}
                    </ul>
                    <ArrowLink to={productPath(p)} className="ps-link" tabIndex={inView ? 0 : -1} aria-label={`Explore ${p.name}`}>
                      Explore product
                    </ArrowLink>
                  </div>
                  <div className="ps-art">
                    {art && <img src={art} alt="" width={690} height={690} loading={Math.abs(o) <= 2 ? 'eager' : 'lazy'} decoding="async" draggable={false} />}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div ref={thumbsRef} className="ps-thumbs" role="group" aria-label="Choose a product">
          {PRODUCTS.map((p, i) => {
            const current = i === active;
            const art = productArt(p.slug);
            return (
              <button
                key={p.slug}
                type="button"
                className={`ps-thumb${current ? ' is-current' : ''}`}
                onClick={() => go(offsetOf(i, active))}
                aria-label={`Show ${p.name}`}
                aria-current={current ? 'true' : undefined}
              >
                {art && <img src={art} alt="" width={690} height={690} loading="lazy" decoding="async" draggable={false} />}
                {/* the timer line's own animation advances the spotlight when it completes */}
                {current && <span key={active} className="ps-thumb__timer" onAnimationEnd={() => go(1)} />}
              </button>
            );
          })}
        </div>

        <p className="sg__more">
          <ArrowLink to="/services">Also: services for businesses</ArrowLink>
        </p>
      </div>
    </section>
  );
}
