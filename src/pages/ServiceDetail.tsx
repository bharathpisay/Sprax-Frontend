import { useParams } from 'react-router';
import { NotFound } from './NotFound';
import { RibbonCanvas } from '../components/ribbon/RibbonCanvas';
import { ClosingCta } from '../components/home/ClosingCta';
import { TLink } from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { ArrowLink } from '../components/ui/ArrowLink';
import { SplitText } from '../components/ui/SplitText';
import { PILLARS, SERVICE_BY_SLUG, SERVICES, servicePath, servicesInPillar } from '../content/services';
import '../components/page/page.css';
import '../components/services/service-detail.css';

const accentAll = (s: string) =>
  s
    .split(' ')
    .map((w) => `*${w}*`)
    .join(' ');

export function ServiceDetail() {
  const { slug = '' } = useParams();
  const service = SERVICE_BY_SLUG[slug];
  if (!service) return <NotFound />;

  const pillar = PILLARS[service.pillar];
  const idx = SERVICES.indexOf(service);
  const prev = SERVICES[(idx + SERVICES.length - 1) % SERVICES.length];
  const next = SERVICES[(idx + 1) % SERVICES.length];
  const related = servicesInPillar(service.pillar).filter((s) => s.slug !== service.slug);
  const enquire = `/contact?service=${service.slug}`;

  return (
    <div className={`svc metal-${pillar.metal}`} key={service.slug}>
      {/* ---- hero ---------------------------------------------------------- */}
      <section className="svc-hero" aria-labelledby="svc-title">
        <div className="container svc-hero__grid">
          <div className="svc-hero__copy">
            <p className="svc-hero__meta" data-reveal="left">
              <span className="t-num t-gold">{service.number}</span>
              <span className="svc-hero__sep" aria-hidden="true" />
              <span className={`metal-dot metal-dot--${pillar.metal}`} aria-hidden="true" />
              <span className="t-label">{pillar.name}</span>
            </p>
            <SplitText as="h1" id="svc-title" className="t-display svc-hero__title" text={service.name} delay={100} />
            <p className="t-lead svc-hero__lead" data-reveal="up" style={{ ['--d' as string]: '380ms' }}>
              {service.short}
            </p>
            <div className="svc-hero__actions" data-reveal="up" style={{ ['--d' as string]: '520ms' }}>
              <Button to={enquire} variant="solid">
                Enquire about this service
              </Button>
              <ArrowLink to="/services">All nine services</ArrowLink>
            </div>
          </div>
          <div className="svc-hero__art" data-reveal="blur" style={{ ['--d' as string]: '160ms' }}>
            <RibbonCanvas form={service.form} className="svc-hero__canvas" interactive fill={0.5} influence={1} label={`${service.name}: a sculpted metallic ribbon, drag to turn it`} />
            <span className="svc-hero__plinth" aria-hidden="true" />
            <span className="svc-hero__hint t-label" aria-hidden="true">
              Drag to turn
            </span>
          </div>
        </div>
        <span className="page-hero__rule" data-reveal="line" aria-hidden="true" />
      </section>

      {/* ---- overview ----------------------------------------------------- */}
      <section className="svc-overview section" aria-labelledby="svc-overview-title">
        <div className="container svc-overview__grid">
          <h2 id="svc-overview-title" className="t-eyebrow svc-overview__label" data-reveal="up">
            Overview
          </h2>
          <SplitText as="p" className="svc-overview__summary" text={service.summary} stagger={18} />
          <p className="t-body svc-overview__intro" data-reveal="up" style={{ ['--d' as string]: '200ms' }}>
            {service.intro}
          </p>
        </div>
      </section>

      {/* ---- capabilities ---------------------------------------------------- */}
      <section className="svc-caps section" aria-labelledby="svc-caps-title">
        <div className="container">
          <div className="block-head">
            <div className="block-head__title">
              <p className="t-eyebrow" data-reveal="up">
                Capabilities
              </p>
              <SplitText as="h2" id="svc-caps-title" className="t-h1" text="What we *deliver.*" />
            </div>
            <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
              Six areas of work, scoped to your organisation — engaged individually or as a complete service.
            </p>
          </div>
          <ol className="svc-caps__grid" role="list">
            {service.capabilities.map((c, i) => (
              <li key={c.title} className="svc-cap" data-reveal="up" style={{ ['--d' as string]: `${(i % 2) * 120 + Math.floor(i / 2) * 60}ms` }}>
                <span className="svc-cap__num t-num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="svc-cap__title">{c.title}</h3>
                <p className="svc-cap__text">{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- process -------------------------------------------------------- */}
      <section className="svc-process section" aria-labelledby="svc-process-title">
        <div className="container">
          <div className="block-head">
            <div className="block-head__title">
              <p className="t-eyebrow" data-reveal="up">
                Process
              </p>
              <SplitText as="h2" id="svc-process-title" className="t-h1" text="How it *works.*" />
            </div>
          </div>
          <div className="svc-steps">
            <span className="svc-steps__line" data-reveal="line" aria-hidden="true" />
            <ol className="svc-steps__list" role="list">
            {service.process.map((s, i) => (
              <li key={s.title} className="svc-step" data-reveal="up" style={{ ['--d' as string]: `${300 + i * 180}ms` }}>
                <span className="svc-step__node" aria-hidden="true" />
                <span className="svc-step__num t-num">Step {i + 1}</span>
                <h3 className="svc-step__title">{s.title}</h3>
                <p className="svc-step__text">{s.text}</p>
              </li>
            ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---- outcomes & audience (pearl) --------------------------------------- */}
      <section className="svc-fit theme-pearl" data-theme="pearl" aria-label="Outcomes and who it is for">
        <div className="container svc-fit__grid">
          <div className="svc-fit__col">
            <p className="t-eyebrow" data-reveal="up">
              Intended outcomes
            </p>
            <SplitText as="h2" className="t-h2 svc-fit__title" text="What *changes.*" />
            <ul className="svc-fit__list" role="list">
              {service.outcomes.map((o, i) => (
                <li key={o} data-reveal="wipe" style={{ ['--d' as string]: `${i * 110}ms` }}>
                  <span className="svc-fit__mark" aria-hidden="true" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <div className="svc-fit__col">
            <p className="t-eyebrow" data-reveal="up">
              Who it is for
            </p>
            <SplitText as="h2" className="t-h2 svc-fit__title" text="Where it *fits.*" delay={120} />
            <ul className="svc-fit__list" role="list">
              {service.audience.map((o, i) => (
                <li key={o} data-reveal="wipe" style={{ ['--d' as string]: `${i * 110}ms` }}>
                  <span className="svc-fit__mark" aria-hidden="true" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---- related ------------------------------------------------------- */}
      <section className="svc-related section" aria-labelledby="svc-related-title">
        <div className="container">
          <div className="svc-related__head">
            <p className="t-eyebrow" data-reveal="up">
              Also in {pillar.name}
            </p>
            <h2 id="svc-related-title" className="sr-only">
              Related services
            </h2>
          </div>
          <ul className="svc-related__list" role="list">
            {related.map((r) => (
              <li key={r.slug} data-reveal="up">
                <TLink to={servicePath(r)} className="svc-related__link" data-cursor="View">
                  <span className="t-num">{r.number}</span>
                  <span className="svc-related__name">{r.name}</span>
                  <span className="svc-related__short">{r.short}</span>
                </TLink>
              </li>
            ))}
          </ul>

          <nav className="svc-pager" aria-label="More services">
            <TLink to={servicePath(prev)} className="svc-pager__link svc-pager__link--prev">
              <span className="t-label">Previous · {prev.number}</span>
              <span className="svc-pager__name">{prev.name}</span>
            </TLink>
            <TLink to={servicePath(next)} className="svc-pager__link svc-pager__link--next">
              <span className="t-label">Next · {next.number}</span>
              <span className="svc-pager__name">{next.name}</span>
            </TLink>
          </nav>
        </div>
      </section>

      <ClosingCta
        title={`Talk to us about ${accentAll(service.name)}`}
        lead="Share a little about your organisation and what you need. We will come back with a clear view of scope, approach and next steps."
        to={enquire}
      />
    </div>
  );
}
