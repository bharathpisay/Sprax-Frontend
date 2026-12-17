import { PageHero } from '../../shared/page/PageHero';
import { ArtReel } from '../../shared/page/HeroArt';
import { ClosingCta } from '../../shared/sections/ClosingCta';
import { TLink } from '../../shared/layout/PageTransition';
import { DIGITAL_ASSET_NOTICE, PRODUCT_GROUP_ORDER, PRODUCT_GROUPS, PRODUCTS, productPath, productsInGroup } from '../../shared/content/products';
import { productArt } from '../../shared/content/product-art';
import '../../shared/page/catalog.css';

const PRODUCT_REEL = PRODUCTS.map((p) => ({ slug: p.slug, name: p.name, art: productArt(p.slug) }));

export function Products() {
  return (
    <>
      <PageHero
        eyebrow="Products"
        index="Digital Assets · Community · Commerce"
        title="Products of our *own.*"
        art={<ArtReel items={PRODUCT_REEL} />}
        lead={<p>These are SPRAX GLOBAL’s own products, in three groups, each with a page on what it does and who it is for.</p>}
      />

      <div className="prd-groups section">
        {PRODUCT_GROUP_ORDER.map((id) => {
          const group = PRODUCT_GROUPS[id];
          const products = productsInGroup(id);
          return (
            <section key={id} className={`prd-group container metal-${group.metal}`} aria-labelledby={`prd-group-${id}`}>
              <div className="prd-group__head" data-reveal="up">
                <h2 id={`prd-group-${id}`} className="prd-group__name">
                  <span className={`metal-dot metal-dot--${group.metal}`} aria-hidden="true" />
                  {group.name}
                </h2>
                <p className="t-body prd-group__desc">{group.description}</p>
              </div>
              <ul className="prd-grid" role="list">
                {products.map((p, i) => (
                  <li key={p.slug} data-reveal="up" style={{ ['--d' as string]: `${(i % 3) * 90}ms` }}>
                    <TLink to={productPath(p)} className="prd-card" data-cursor="View">
                      {productArt(p.slug) && (
                        <img className="prd-card__img art-feather" src={productArt(p.slug)} alt="" width={690} height={690} loading="lazy" decoding="async" />
                      )}
                      <span className="prd-card__name">{p.name}</span>
                      <span className="prd-card__short">{p.short}</span>
                      <span className="prd-card__foot">
                        {p.status ? <span className="chip">{p.status}</span> : null}
                        <svg className="prd-card__arrow" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                          <path d="M0 5h20M16 1l4 4-4 4" />
                        </svg>
                      </span>
                    </TLink>
                  </li>
                ))}
              </ul>
              {products.some((p) => p.digitalAsset) && <p className="notice prd-group__notice">{DIGITAL_ASSET_NOTICE}</p>}
            </section>
          );
        })}
      </div>

      <ClosingCta
        title="Questions about our *products?*"
        lead="Write to us with a question about any of our products, a partnership you would like to explore, or a press enquiry."
        to="/contact"
        link={{ to: '/services', label: 'Explore our services' }}
      />
    </>
  );
}
