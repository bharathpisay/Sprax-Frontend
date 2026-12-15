import { useEffect, useState } from 'react';
import { EmblemFallback } from '../hero/EmblemFallback';
import { RibbonCanvas } from '../ribbon/RibbonCanvas';
import { SERVICES } from '../../content/services';
import { METHOD } from '../../content/approach';
import { mq } from '../../lib/device';

/** About: the official emblem, floating and tilting toward the pointer. */
export function AboutEmblem() {
  return (
    <div className="about-emblem">
      <span className="about-emblem__halo" aria-hidden="true" />
      <span className="about-emblem__ring" aria-hidden="true" />
      <EmblemFallback />
    </div>
  );
}

/** Services: one ribbon that folds itself through all nine services in turn. */
export function ServicesReel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || mq('(prefers-reduced-motion: reduce)')) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % SERVICES.length), 3400);
    return () => window.clearTimeout(t);
  }, [i, paused]);
  const s = SERVICES[i];
  return (
    <div className="reel" aria-hidden="true" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <RibbonCanvas form={s.form} className="reel__canvas" fill={0.44} influence={0.9} />
      <span className="reel__plinth" />
      <span className="reel__caption">
        <span className="t-num">{s.number}</span>
        <span className="reel__caption-text" key={s.slug}>
          {s.name}
        </span>
      </span>
      <span className="reel__ticks">
        {SERVICES.map((x, k) => (
          <span key={x.slug} className={`reel__tick${k === i ? ' is-on' : ''}`} />
        ))}
      </span>
    </div>
  );
}

/** Approach: the five movements scroll past a gold reading window. */
export function MethodWordReel() {
  const words = [...METHOD, ...METHOD].map((m, i) => <span key={`${m.key}-${i}`}>{m.title}</span>);
  return (
    <div className="wordreel" aria-hidden="true">
      <div className="wordreel__track">{words}</div>
      <div className="wordreel__lit">
        <div className="wordreel__track">{words}</div>
      </div>
      <span className="wordreel__window" />
    </div>
  );
}
