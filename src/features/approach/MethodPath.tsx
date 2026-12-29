import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../../shared/lib/gsap';
import { METHOD } from '../../shared/content/approach';
import { SplitText } from '../../shared/ui/SplitText';

const N = METHOD.length;
const ROW = 1000 / N;
/** a vertical ribbon of S-curves through five nodes on the centre line */
const PATH = (() => {
  let d = `M500 0 L500 ${ROW / 2}`;
  for (let i = 0; i < N - 1; i++) {
    const y0 = ROW / 2 + i * ROW;
    const y1 = y0 + ROW;
    const bulge = i % 2 === 0 ? 760 : 240;
    d += ` C${bulge} ${y0 + ROW * 0.12} ${bulge} ${y1 - ROW * 0.12} 500 ${y1}`;
  }
  d += ` L500 1000`;
  return d;
})();

/** The five movements as a path that draws itself as you read down it. */
export function MethodPath() {
  const trackRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<SVGRectElement>(null);
  const [lit, setLit] = useState(-1);

  useEffect(() => {
    const track = trackRef.current!;
    // the gold line is uncovered from the top, so its tip sits exactly at the scroll
    // position and each node lights as the line reaches it (a dash offset follows the
    // curve's length instead, and is wrong once the SVG is stretched)
    const show = (progress: number) => {
      revealRef.current!.setAttribute('height', String(progress * 1000));
      setLit(Math.floor(progress * N + 0.5) - 1);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(1);
      return;
    }
    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top 62%',
      end: 'bottom 62%',
      onUpdate: (self) => show(self.progress),
    });
    show(st.progress);
    return () => st.kill();
  }, []);

  return (
    <section className="mp section" aria-labelledby="mp-title">
      <div className="container">
        <div className="block-head">
          <div className="block-head__title">
            <p className="t-eyebrow" data-reveal="up">
              Method
            </p>
            <SplitText as="h2" id="mp-title" className="t-h1" text="Five movements, *one* *direction.*" />
          </div>
          <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
            Every engagement follows the same arc — from understanding your ambition to sustaining the value it creates.
          </p>
        </div>

        <div className="mp__track" ref={trackRef}>
          <svg className="mp__svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            <clipPath id="mp-reveal">
              <rect ref={revealRef} width={1000} height={0} />
            </clipPath>
            <path className="mp__base" d={PATH} vectorEffect="non-scaling-stroke" />
            <path className="mp__draw" d={PATH} clipPath="url(#mp-reveal)" vectorEffect="non-scaling-stroke" />
          </svg>
          <ol className="mp__stages" role="list">
            {METHOD.map((m, i) => (
              <li key={m.key} className={`mp__stage mp__stage--${i % 2 ? 'r' : 'l'}${i <= lit ? ' is-lit' : ''}`}>
                <span className="mp__node" aria-hidden="true" />
                <div className="mp__card">
                  <h3 className="mp__title">{m.title}</h3>
                  <p className="mp__caption">{m.caption}</p>
                  <p className="mp__text">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
