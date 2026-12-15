import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../../lib/gsap';
import { METHOD } from '../../content/approach';
import { SplitText } from '../ui/SplitText';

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
  const drawRef = useRef<SVGPathElement>(null);
  const [lit, setLit] = useState(-1);

  useEffect(() => {
    const track = trackRef.current!;
    const draw = drawRef.current!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      draw.style.strokeDashoffset = '0';
      setLit(N - 1);
      return;
    }
    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top 62%',
      end: 'bottom 62%',
      onUpdate: (self) => {
        draw.style.strokeDashoffset = String(1 - self.progress);
        const i = Math.floor(self.progress * N + 0.42) - 1;
        setLit((c) => (c === i ? c : i));
      },
    });
    draw.style.strokeDashoffset = String(1 - st.progress);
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
            <path className="mp__base" d={PATH} vectorEffect="non-scaling-stroke" />
            <path className="mp__draw" ref={drawRef} d={PATH} pathLength={1} vectorEffect="non-scaling-stroke" />
          </svg>
          <ol className="mp__stages" role="list">
            {METHOD.map((m, i) => (
              <li key={m.key} className={`mp__stage mp__stage--${i % 2 ? 'r' : 'l'}${i <= lit ? ' is-lit' : ''}`}>
                <span className="mp__node" aria-hidden="true" />
                <div className="mp__card">
                  <p className="mp__num t-num">0{i + 1}</p>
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
