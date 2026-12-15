import { useState } from 'react';
import { PILLARS, servicePath, servicesInPillar, type PillarId } from '../../content/services';
import { TLink } from '../layout/PageTransition';
import { SplitText } from '../ui/SplitText';
import './disciplines.css';

const ORDER: PillarId[] = ['operations', 'strategy', 'technology'];

/**
 * The emblem's three metals as three disciplines: tall blades that widen as
 * you explore them. Every blade's content stays in the document for
 * assistive technology and search; only its width changes.
 */
export function Disciplines() {
  const [open, setOpen] = useState<PillarId>('operations');
  return (
    <section className="disc section" aria-labelledby="disc-title">
      <div className="container">
        <div className="disc__head">
          <p className="t-eyebrow" data-reveal="up">
            Disciplines
          </p>
          <SplitText as="h2" id="disc-title" className="t-h1 disc__title" text="Three metals. *One* *emblem.*" />
          <p className="t-lead disc__lead" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
            Navy for depth and trust, gold for value, silver for precision — the three metals of our emblem are the three disciplines we
            bring together.
          </p>
        </div>

        <div className="disc__blades" role="list">
          {ORDER.map((id, i) => {
            const p = PILLARS[id];
            const services = servicesInPillar(id);
            const isOpen = open === id;
            return (
              <article
                key={id}
                role="listitem"
                className={`disc-blade metal-${p.metal}${isOpen ? ' is-open' : ''}`}
                onPointerEnter={() => setOpen(id)}
                onFocus={() => setOpen(id)}
                data-reveal="up"
                style={{ ['--d' as string]: `${i * 140}ms` }}
              >
                <span className="disc-blade__edge" aria-hidden="true" />
                <span className="disc-blade__sheen" aria-hidden="true" />
                <span className="disc-blade__metal" aria-hidden="true">
                  <span className="disc-blade__face" />
                  <span className="disc-blade__under" />
                </span>
                <header className="disc-blade__top">
                  <span className="t-num disc-blade__index">0{i + 1}</span>
                  <span className="t-label disc-blade__meaning">{p.meaning}</span>
                </header>
                <h3 className="disc-blade__name">{p.name}</h3>
                <div className="disc-blade__body">
                  <p className="disc-blade__desc">{p.description}</p>
                  <ul className="disc-blade__list" role="list">
                    {services.map((s) => (
                      <li key={s.slug}>
                        <TLink to={servicePath(s)} className="disc-blade__link">
                          <span className="t-num">{s.number}</span>
                          <span>{s.name}</span>
                        </TLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
