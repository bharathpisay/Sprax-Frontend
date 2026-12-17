import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { PageHero } from '../../shared/page/PageHero';
import { ArtReel } from '../../shared/page/HeroArt';
import { serviceArt } from '../../shared/content/service-art';
import { ClosingCta } from '../../shared/sections/ClosingCta';
import { TLink } from '../../shared/layout/PageTransition';
import { ArrowLink } from '../../shared/ui/ArrowLink';
import { SplitText } from '../../shared/ui/SplitText';
import { PILLARS, SERVICES, servicePath, servicesInPillar, type PillarId } from '../../shared/content/services';
import { ENGAGEMENT_MODELS } from '../../shared/content/approach';
// the service cards share the Products page's group and card styles
import '../../shared/page/catalog.css';
import './services.css';

const ORDER: PillarId[] = ['operations', 'strategy', 'technology'];
const SERVICE_REEL = SERVICES.map((s) => ({ slug: s.slug, name: s.name, art: serviceArt(s.slug) }));

export function Services() {
  const [focus, setFocus] = useState<PillarId | 'all'>('all');
  // ?focus=<discipline> (from the footer) highlights it; read after mount so the prerendered markup still matches
  const [params] = useSearchParams();
  useEffect(() => {
    // a URL without ?focus (or with an unknown one) shows every discipline again
    const f = params.get('focus');
    setFocus(f && Object.hasOwn(PILLARS, f) ? (f as PillarId) : 'all');
  }, [params]);
  return (
    <>
      <PageHero
        eyebrow="Services"
        index="Operations · Strategy · Technology"
        title="Every service. *One* *standard.*"
        art={<ArtReel items={SERVICE_REEL} />}
        lead={
          <p>
            Operations that care for your customers, studies and strategy that create value, and technology delivered with precision — each
            shaped around your organisation, all held to the same standard.
          </p>
        }
      />

      <section className="svc-index" id="svc-index" aria-labelledby="svc-index-title">
        <div className="container">
          <div className="svc-index__bar">
            <h2 id="svc-index-title" className="t-label">
              All services
            </h2>
            <div className="svc-filter" role="group" aria-label="Show a discipline">
              <button type="button" className="svc-filter__btn" aria-pressed={focus === 'all'} onClick={() => setFocus('all')}>
                All
              </button>
              {ORDER.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`svc-filter__btn metal-${PILLARS[p].metal}`}
                  aria-pressed={focus === p}
                  onClick={() => setFocus(p)}
                >
                  <span className={`metal-dot metal-dot--${PILLARS[p].metal}`} aria-hidden="true" />
                  {PILLARS[p].name}
                </button>
              ))}
            </div>
          </div>

          <div className="prd-groups svc-groups">
            {ORDER.filter((id) => focus === 'all' || focus === id).map((id) => {
              const p = PILLARS[id];
              return (
                // keyed by the filter too, so a newly shown discipline plays its reveal again
                <section key={`${focus}-${id}`} className={`prd-group metal-${p.metal}`} aria-labelledby={`svc-group-${id}`} data-reveal="up">
                  <div className="prd-group__head">
                    <h3 id={`svc-group-${id}`} className="prd-group__name">
                      <span className={`metal-dot metal-dot--${p.metal}`} aria-hidden="true" />
                      {p.name}
                    </h3>
                    <p className="t-body prd-group__desc">{p.description}</p>
                  </div>
                  <ul className="prd-grid" role="list">
                    {servicesInPillar(id).map((s) => (
                      <li key={s.slug}>
                        <TLink to={servicePath(s)} className="prd-card prd-card--still">
                          {serviceArt(s.slug) && (
                            <img className="prd-card__img art-feather" src={serviceArt(s.slug)} alt="" width={690} height={690} loading="lazy" decoding="async" />
                          )}
                          <span className="prd-card__name">{s.name}</span>
                          <span className="prd-card__short">{s.short}</span>
                          <span className="prd-card__foot">
                            <svg className="prd-card__arrow" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                              <path d="M0 5h20M16 1l4 4-4 4" />
                            </svg>
                          </span>
                        </TLink>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <section className="svc-models section" aria-labelledby="svc-models-title">
        <div className="container">
          <div className="block-head">
            <div className="block-head__title">
              <p className="t-eyebrow" data-reveal="up">
                Ways to engage
              </p>
              <SplitText as="h2" id="svc-models-title" className="t-h1" text="Not sure where to *start?*" />
            </div>
            <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
              Most engagements begin with a conversation and take one of three shapes. Tell us what you are trying to achieve — we will
              recommend the right combination.
            </p>
          </div>
          <div className="svc-models__grid">
            {ENGAGEMENT_MODELS.map((m, i) => (
              <article key={m.key} className="svc-model" data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }}>
                <h3 className="svc-model__title">{m.title}</h3>
                <p className="svc-model__caption">{m.caption}</p>
                <p className="t-body">{m.text}</p>
              </article>
            ))}
          </div>
          <div className="svc-models__more" data-reveal="up">
            <ArrowLink to="/approach">How engagements work</ArrowLink>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
