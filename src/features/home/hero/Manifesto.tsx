import { useEffect, useRef } from 'react';
import { ScrollTrigger } from '../../../shared/lib/gsap';
import { ArrowLink } from '../../../shared/ui/ArrowLink';

const STATEMENT =
  'Every enterprise grows on two foundations: a clear vision of where it is going, and the discipline to turn that vision into value. SPRAX GLOBAL unites consultancy, operations and technology under one standard — so ambition never outpaces execution.';
const GOLD_WORDS = new Set(['vision', 'value.', 'value']);

/**
 * The emblem's companion statement: words light up one by one as you scroll,
 * while the 3D emblem turns beside them.
 */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const words = STATEMENT.split(' ');

  useEffect(() => {
    const el = ref.current;
    const text = textRef.current;
    if (!el || !text) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 75%',
      end: 'bottom bottom',
      onUpdate: (self) => text.style.setProperty('--p', self.progress.toFixed(4)),
    });
    text.style.setProperty('--p', st.progress.toFixed(4));
    return () => st.kill();
  }, []);

  return (
    <section className="manifesto" ref={ref} aria-labelledby="manifesto-title">
      <div className="manifesto__sticky">
        <div className="container manifesto__inner">
          <h2 id="manifesto-title" className="t-eyebrow manifesto__eyebrow">
            Our conviction
          </h2>
          <p className="manifesto__text" ref={textRef} style={{ ['--n' as string]: words.length }}>
            {words.map((w, i) => (
              <span
                key={i}
                className={`manifesto__word${GOLD_WORDS.has(w.replace(/[,:]/g, '')) ? ' is-gold' : ''}`}
                style={{ ['--i' as string]: i }}
              >
                {w}{' '}
              </span>
            ))}
          </p>
          <div className="manifesto__foot">
            <span className="t-label">Built on vision. Driven by value.</span>
            <ArrowLink to="/about">About SPRAX GLOBAL</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
