import { useParams } from 'react-router';
import { NotFound } from './NotFound';
import { RibbonCanvas } from '../components/ribbon/RibbonCanvas';
import { ClosingCta } from '../components/home/ClosingCta';
import { TLink } from '../components/layout/PageTransition';
import { Button } from '../components/ui/Button';
import { ArrowLink } from '../components/ui/ArrowLink';
import { Pending } from '../components/ui/Pending';
import { SplitText } from '../components/ui/SplitText';
import { SHOW_PENDING_MARKERS } from '../content/company';
import { visibleFacts } from '../content/facts';
import { DIGITAL_ASSET_NOTICE, PRODUCT_BY_SLUG, PRODUCT_GROUPS, PRODUCTS, productFacts, productPath, productsInGroup } from '../content/products';
import '../components/page/page.css';
import '../components/services/service-detail.css';
import '../components/products/products.css';

export function ProductDetail() {
  const { slug = '' } = useParams();
  const product = PRODUCT_BY_SLUG[slug];
  if (!product) return <NotFound />;

  const group = PRODUCT_GROUPS[product.group];
  const idx = PRODUCTS.indexOf(product);
  const prev = PRODUCTS[(idx + PRODUCTS.length - 1) % PRODUCTS.length];
  const next = PRODUCTS[(idx + 1) % PRODUCTS.length];
  const related = productsInGroup(product.group).filter((p) => p.slug !== product.slug);
  const ask = `/contact?product=${product.slug}`;
  const facts = visibleFacts(productFacts(product));
  const showStatus = product.status != null || SHOW_PENDING_MARKERS;

  return (
    <div className={`svc prd metal-${group.metal}`} key={product.slug}>
      {/* ---- hero ---------------------------------------------------------- */}
      <section className="svc-hero" aria-labelledby="prd-title">
        <div className="container svc-hero__grid">
          <div className="svc-hero__copy">
            <p className="svc-hero__meta" data-reveal="left">
              <span className="t-num t-gold">{product.number}</span>
              <span className="svc-hero__sep" aria-hidden="true" />
              <span className={`metal-dot metal-dot--${group.metal}`} aria-hidden="true" />
              <span className="t-label">{group.name}</span>
              {showStatus && (
                <>
                  <span className="svc-hero__sep" aria-hidden="true" />
                  {product.status ? <span className="chip">{product.status}</span> : <Pending label="Status to be confirmed" />}
                </>
              )}
            </p>
            <SplitText as="h1" id="prd-title" className="t-display svc-hero__title" text={product.name} delay={100} />
            <p className="t-lead svc-hero__lead" data-reveal="up" style={{ ['--d' as string]: '380ms' }}>
              {product.short}
            </p>
            <div className="svc-hero__actions" data-reveal="up" style={{ ['--d' as string]: '520ms' }}>
              {product.url && (
                <Button href={product.url} variant="solid">
                  Visit {product.name}
                </Button>
              )}
              <Button to={ask} variant={product.url ? 'default' : 'solid'}>
                Ask about {product.name}
              </Button>
              <ArrowLink to="/products">All products</ArrowLink>
            </div>
          </div>
          <div className="svc-hero__art" data-reveal="blur" style={{ ['--d' as string]: '160ms' }}>
            <RibbonCanvas form={product.form} className="svc-hero__canvas" interactive fill={0.5} influence={1} label={`${product.name}: a sculpted metallic ribbon, drag to turn it`} />
            <span className="svc-hero__plinth" aria-hidden="true" />
            <span className="svc-hero__hint t-label" aria-hidden="true">
              Drag to turn
            </span>
          </div>
        </div>
        <span className="page-hero__rule" data-reveal="line" aria-hidden="true" />
      </section>

      {/* ---- overview ----------------------------------------------------- */}
      <section className="svc-overview section" aria-labelledby="prd-overview-title">
        <div className="container svc-overview__grid">
          <h2 id="prd-overview-title" className="t-eyebrow svc-overview__label" data-reveal="up">
            Overview
          </h2>
          <SplitText as="p" className="svc-overview__summary" text={product.summary} stagger={18} />
          {facts.length > 0 && (
            <dl className="record prd-facts" data-reveal="up" style={{ ['--d' as string]: '200ms' }}>
              {facts.map((f) => (
                <div className="record__row" key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value ?? <Pending />}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* ---- features ------------------------------------------------------ */}
      <section className="svc-caps section" aria-labelledby="prd-features-title">
        <div className="container">
          <div className="block-head">
            <div className="block-head__title">
              <p className="t-eyebrow" data-reveal="up">
                Features
              </p>
              <SplitText as="h2" id="prd-features-title" className="t-h1" text="What it *does.*" />
            </div>
            <Pending label="Draft description, awaiting confirmation" className="block-head__aside" />
          </div>
          <ol className="svc-caps__grid" role="list">
            {product.features.map((c, i) => (
              <li key={c.title} className="svc-cap" data-reveal="up" style={{ ['--d' as string]: `${(i % 2) * 120 + Math.floor(i / 2) * 60}ms` }}>
                <span className="svc-cap__num t-num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="svc-cap__title">{c.title}</h3>
                <p className="svc-cap__text">{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- audience & risk (pearl) ------------------------------------------- */}
      <section className="svc-fit theme-pearl" data-theme="pearl" aria-label={product.digitalAsset ? 'Who it is for and important information' : 'Who it is for'}>
        <div className={`container svc-fit__grid${product.digitalAsset ? '' : ' prd-fit--single'}`}>
          <div className="svc-fit__col">
            <p className="t-eyebrow" data-reveal="up">
              Who it is for
            </p>
            <SplitText as="h2" className="t-h2 svc-fit__title" text="Where it *fits.*" />
            <ul className="svc-fit__list" role="list">
              {product.audience.map((a, i) => (
                <li key={a} data-reveal="wipe" style={{ ['--d' as string]: `${i * 110}ms` }}>
                  <span className="svc-fit__mark" aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
          {product.digitalAsset && (
            <div className="svc-fit__col">
              <p className="t-eyebrow" data-reveal="up">
                Important information
              </p>
              <SplitText as="h2" className="t-h2 svc-fit__title" text="Know the *risks.*" delay={120} />
              <p className="notice" data-reveal="up" style={{ ['--d' as string]: '200ms' }}>
                {DIGITAL_ASSET_NOTICE}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ---- related ------------------------------------------------------- */}
      <section className="svc-related section" aria-labelledby="prd-related-title">
        <div className="container">
          <div className="svc-related__head">
            <p className="t-eyebrow" data-reveal="up">
              Also in {group.name}
            </p>
            <h2 id="prd-related-title" className="sr-only">
              Related products
            </h2>
          </div>
          <ul className="svc-related__list" role="list">
            {related.map((r) => (
              <li key={r.slug} data-reveal="up">
                <TLink to={productPath(r)} className="svc-related__link" data-cursor="View">
                  <span className="t-num">{r.number}</span>
                  <span className="svc-related__name">{r.name}</span>
                  <span className="svc-related__short">{r.short}</span>
                </TLink>
              </li>
            ))}
          </ul>

          <nav className="svc-pager" aria-label="More products">
            <TLink to={productPath(prev)} className="svc-pager__link svc-pager__link--prev">
              <span className="t-label">Previous · {prev.number}</span>
              <span className="svc-pager__name">{prev.name}</span>
            </TLink>
            <TLink to={productPath(next)} className="svc-pager__link svc-pager__link--next">
              <span className="t-label">Next · {next.number}</span>
              <span className="svc-pager__name">{next.name}</span>
            </TLink>
          </nav>
        </div>
      </section>

      <ClosingCta
        title={`Talk to us about ${product.name
          .split(' ')
          .map((w) => `*${w}*`)
          .join(' ')}`}
        lead={`Ask us a question about ${product.name}, or tell us about a partnership you would like to explore.`}
        to={ask}
        link={{ to: '/products', label: 'Explore all products' }}
      />
    </div>
  );
}
