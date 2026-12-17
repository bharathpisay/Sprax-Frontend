import { useEffect, useState } from 'react';
import { EmblemFallback } from '../hero/EmblemFallback';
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

export interface ReelItem {
  slug: string;
  name: string;
  art?: string;
}

/** Services and Products: their illustrations, cross-fading from one to the next. */
export function ArtReel({ items }: { items: ReelItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || mq('(prefers-reduced-motion: reduce)')) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % items.length), 3400);
    return () => window.clearTimeout(t);
  }, [i, paused, items.length]);
  const s = items[i];
  return (
    <div className="reel" aria-hidden="true" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      {items.map((x, k) => (
        <img key={x.slug} className={`reel__img art-feather${k === i ? ' is-on' : ''}`} src={x.art} alt="" width={690} height={690} decoding="async" />
      ))}
      <span className="reel__caption">
        <span className="reel__caption-text" key={s.slug}>
          {s.name}
        </span>
      </span>
      <span className="reel__ticks">
        {items.map((x, k) => (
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
