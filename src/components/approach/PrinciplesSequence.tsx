import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { PRINCIPLES } from '../../content/approach';
import { SplitText } from '../ui/SplitText';

/**
 * Five principles, one at a time: on desktop the section pins and each
 * principle is unmasked in turn as you scroll. Elsewhere it is a plain list.
 */
export function PrinciplesSequence() {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const root = rootRef.current!;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      setPinned(true);
      root.classList.add('is-pinned');
      const st = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const i = Math.min(PRINCIPLES.length - 1, Math.floor(self.progress * PRINCIPLES.length * 0.999));
          setActive((a) => (a === i ? a : i));
          root.style.setProperty('--ps-p', self.progress.toFixed(4));
        },
      });
      return () => {
        st.kill();
        root.classList.remove('is-pinned');
        setPinned(false);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="ps" ref={rootRef} aria-labelledby="ps-title">
      <div className="ps__sticky">
        <div className="container ps__grid">
          <div className="ps__head">
            <p className="t-eyebrow" data-reveal="up">
              Principles
            </p>
            <SplitText as="h2" id="ps-title" className="t-h1" text="Five principles behind *every* *engagement.*" />
            <div className="ps__rail" aria-hidden="true">
              {PRINCIPLES.map((p, i) => (
                <span key={p.title} className={`ps__tick${pinned && i === active ? ' is-active' : ''}${pinned && i < active ? ' is-past' : ''}`}>
                  0{i + 1}
                </span>
              ))}
            </div>
          </div>
          <ol className="ps__stage" role="list">
            {PRINCIPLES.map((p, i) => (
              <li
                key={p.title}
                className={`ps__item${!pinned || i === active ? ' is-active' : ''}${pinned && i < active ? ' is-past' : ''}`}
                data-reveal={pinned ? undefined : 'up'}
              >
                <span className="ps__num" aria-hidden="true">
                  0{i + 1}
                </span>
                <h3 className="ps__title">{p.title}</h3>
                <p className="ps__text">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
