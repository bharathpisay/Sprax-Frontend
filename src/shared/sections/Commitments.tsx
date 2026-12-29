import { COMMITMENTS } from '../content/approach';
import { SplitText } from '../ui/SplitText';
import { ArrowLink } from '../ui/ArrowLink';
import { DunsSeal } from '../ui/DunsSeal';
import './commitments.css';

type Props = {
  /** Where the intro link goes; pages that are already "how we work" point elsewhere. */
  link?: { to: string; label: string };
  /** Shows the Dun & Bradstreet seal under the intro. */
  seal?: boolean;
};

/** The pearl interlude: what every client can expect, set large on a light ground. */
export function Commitments({ link = { to: '/approach', label: 'How we work' }, seal = false }: Props) {
  return (
    <section className="commit theme-pearl" data-theme="pearl" aria-labelledby="commit-title">
      <div className="container commit__grid">
        <div className="commit__intro">
          <p className="t-eyebrow" data-reveal="up">
            Our commitments
          </p>
          <SplitText as="h2" id="commit-title" className="t-h1 commit__title" text="What every client can *expect.*" />
          <p className="t-body commit__note" data-reveal="up" style={{ ['--d' as string]: '200ms' }}>
            Whatever the service and whatever the scale, five commitments frame every engagement we take on.
          </p>
          <div data-reveal="up" style={{ ['--d' as string]: '320ms' }}>
            <ArrowLink to={link.to}>{link.label}</ArrowLink>
          </div>
          {seal && <DunsSeal />}
        </div>
        <ol className="commit__list" role="list">
          {COMMITMENTS.map((c, i) => (
            <li key={c} className="commit__item" data-reveal="wipe" style={{ ['--d' as string]: `${i * 110}ms` }}>
              <span className="commit__text">{c}</span>
              <span className="commit__mark" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
