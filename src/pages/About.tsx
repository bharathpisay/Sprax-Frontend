import { PageHero } from '../components/page/PageHero';
import { AboutEmblem } from '../components/page/HeroArt';
import { EmblemExploded } from '../components/about/EmblemExploded';
import { ClosingCta } from '../components/home/ClosingCta';
import { SplitText } from '../components/ui/SplitText';
import { Pending } from '../components/ui/Pending';
import { visibleFacts } from '../content/facts';
import { COMPANY, SHOW_PENDING_MARKERS } from '../content/company';
import { VALUES } from '../content/approach';
import '../components/about/about.css';

const RECORD = visibleFacts([
  { label: 'Company', value: COMPANY.name },
  { label: 'Tagline', value: COMPANY.tagline },
  { label: 'Established', value: COMPANY.founded },
  { label: 'Headquarters', value: COMPANY.headquarters },
  { label: 'Registration', value: COMPANY.registration },
  { label: 'Leadership', value: COMPANY.leadership },
  { label: 'Markets served', value: COMPANY.markets },
]);

export function About() {
  return (
    <>
      <PageHero
        eyebrow="About SPRAX GLOBAL"
        index="Company"
        title="Built on *vision.* Driven by *value.*"
        lead={<p>{COMPANY.positioning}</p>}
        art={<AboutEmblem />}
      />

      <EmblemExploded />

      {/* ---- purpose ------------------------------------------------------ */}
      <section className="purpose section" aria-labelledby="purpose-title">
        <div className="container">
          <div className="purpose__head">
            <p className="t-eyebrow" data-reveal="up">
              Purpose
            </p>
            <h2 id="purpose-title" className="sr-only">
              Mission and vision
            </h2>
            <Pending label="Draft — for client review" />
          </div>
          <div className="purpose__grid">
            <article className="purpose__item">
              <p className="t-label purpose__label" data-reveal="up">
                Mission
              </p>
              <SplitText
                as="p"
                className="purpose__statement"
                text="To give organisations one dependable partner for consultancy, operations and technology — and to deliver every engagement to a single, *uncompromising* *standard.*"
              />
            </article>
            <article className="purpose__item purpose__item--offset">
              <p className="t-label purpose__label" data-reveal="up">
                Vision
              </p>
              <SplitText
                as="p"
                className="purpose__statement"
                text="To be the partner leaders trust to turn *ambition* into *lasting* *value.*"
              />
            </article>
          </div>
        </div>
      </section>

      {/* ---- values ------------------------------------------------------- */}
      <section className="values section" aria-labelledby="values-title">
        <div className="container">
          <div className="block-head">
            <div className="block-head__title">
              <p className="t-eyebrow" data-reveal="up">
                Values
              </p>
              <SplitText as="h2" id="values-title" className="t-h1" text="Four values, *one* *character.*" />
            </div>
            <p className="t-lead block-head__aside" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
              The way we work is the way we want to be remembered: plainly, precisely and in partnership.
            </p>
          </div>
          <ol className="values__list" role="list">
            {VALUES.map((v, i) => (
              <li key={v.title} className="values__row" data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }}>
                <span className="values__num t-num">0{i + 1}</span>
                <h3 className="values__word">{v.title}</h3>
                <p className="values__text">{v.text}</p>
                <span className="values__line" aria-hidden="true" />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- company record (pearl) ---------------------------------------- */}
      <section className="record-section theme-pearl" data-theme="pearl" aria-labelledby="record-title">
        <div className="container record-section__grid">
          <div className="record-section__intro">
            <p className="t-eyebrow" data-reveal="up">
              Company record
            </p>
            <SplitText as="h2" id="record-title" className="t-h2" text="Only facts the company has *confirmed.*" />
            <p className="t-body" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
              We publish nothing we cannot stand behind.
              {SHOW_PENDING_MARKERS && ' Details marked “to be confirmed” are awaiting confirmation from SPRAX GLOBAL and will appear here once verified.'}
            </p>
          </div>
          <dl className="record" data-reveal="up" style={{ ['--d' as string]: '120ms' }}>
            {RECORD.map((r) => (
              <div className="record__row" key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value ?? <Pending />}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
