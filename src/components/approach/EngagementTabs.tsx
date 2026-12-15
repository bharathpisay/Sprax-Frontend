import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ENGAGEMENT_MODELS } from '../../content/approach';
import { SERVICE_BY_SLUG, servicePath } from '../../content/services';
import { TLink } from '../layout/PageTransition';
import { SplitText } from '../ui/SplitText';

/** Three ways to engage, as an accessible tab set. */
export function EngagementTabs() {
  const [active, setActive] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const m = ENGAGEMENT_MODELS[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = ENGAGEMENT_MODELS.length;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (active + 1) % n;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (active + n - 1) % n;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="eng section" id="engagement" aria-labelledby={`${id}-title`}>
      <div className="container">
        <div className="block-head">
          <div className="block-head__title">
            <p className="t-eyebrow" data-reveal="up">
              Engagement models
            </p>
            <SplitText as="h2" id={`${id}-title`} className="t-h1" text="Three ways to *work* *together.*" />
          </div>
          <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
            Choose the shape that fits the problem. Many clients combine them — a study first, then delivery, then a managed service.
          </p>
        </div>

        <div className="eng__layout" data-reveal="up">
          <div className="eng__tabs" role="tablist" aria-label="Engagement models" onKeyDown={onKey}>
            {ENGAGEMENT_MODELS.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`${id}-panel`}
                tabIndex={i === active ? 0 : -1}
                className={`eng__tab${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
              >
                <span className="t-num eng__tab-num">0{i + 1}</span>
                <span className="eng__tab-title">{t.title}</span>
                <span className="eng__tab-bar" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="eng__panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
            <div className="eng__panel-inner" key={m.key}>
              <p className="eng__caption">{m.caption}</p>
              <p className="eng__text">{m.text}</p>
              <div className="eng__cols">
                <div>
                  <h3 className="t-label eng__h">What to expect</h3>
                  <ul className="eng__list" role="list">
                    {m.expect.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="t-label eng__h">Typical services</h3>
                  <ul className="eng__services" role="list">
                    {m.services.map((slug) => {
                      const s = SERVICE_BY_SLUG[slug];
                      return (
                        <li key={slug}>
                          <TLink to={servicePath(s)}>
                            <span className="t-num">{s.number}</span>
                            {s.name}
                          </TLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
