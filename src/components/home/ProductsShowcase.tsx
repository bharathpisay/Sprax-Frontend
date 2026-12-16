import { PRODUCT_GROUPS, PRODUCT_GROUP_ORDER, productPath, productsInGroup } from '../../content/products';
import { TLink } from '../layout/PageTransition';
import { ArrowLink } from '../ui/ArrowLink';
import { SplitText } from '../ui/SplitText';
// the link rows and the metal edge use the blade styles in disciplines.css
import './disciplines.css';
import './products-showcase.css';

/** SPRAX GLOBAL's own products: the three groups side by side, every product one link. */
export function ProductsShowcase() {
  return (
    <section className="pshow section" aria-labelledby="pshow-title">
      <div className="container">
        <div className="pshow__head">
          <div className="pshow__heading">
            <p className="t-eyebrow" data-reveal="up">
              Products
            </p>
            <SplitText as="h2" id="pshow-title" className="t-h2" text="Under our *own* name." />
          </div>
          <p className="t-lead pshow__lead" data-reveal="up" style={{ ['--d' as string]: '160ms' }}>
            Alongside the services we deliver for clients, these are SPRAX GLOBAL&rsquo;s own products.
          </p>
        </div>

        <div className="pshow__groups" role="list">
          {PRODUCT_GROUP_ORDER.map((id, i) => {
            const g = PRODUCT_GROUPS[id];
            return (
              <article
                key={id}
                role="listitem"
                className={`pshow-group metal-${g.metal}`}
                aria-labelledby={`pshow-${id}`}
                data-reveal="up"
                style={{ ['--d' as string]: `${i * 120}ms` }}
              >
                <span className="disc-blade__edge" aria-hidden="true" />
                <h3 className="pshow-group__name" id={`pshow-${id}`}>
                  <span className={`metal-dot metal-dot--${g.metal}`} aria-hidden="true" />
                  {g.name}
                </h3>
                <ul className="disc-blade__list" role="list">
                  {productsInGroup(id).map((p) => (
                    <li key={p.slug}>
                      <TLink to={productPath(p)} className="disc-blade__link">
                        <span className="t-num">{p.number}</span>
                        <span>{p.name}</span>
                      </TLink>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <ArrowLink to="/products" className="pshow__all">
          Explore all products
        </ArrowLink>
      </div>
    </section>
  );
}
