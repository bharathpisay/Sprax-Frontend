import type { ReactNode } from 'react';
import { SplitText } from '../ui/SplitText';
import './page.css';

interface Props {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  /** small mono index shown top-right, e.g. "02 — About" */
  index?: string;
  art?: ReactNode;
  children?: ReactNode;
  size?: 'mega' | 'display';
  id?: string;
  compact?: boolean;
}

/** Opening block for inner pages: split headline, lead, optional sculpture. */
export function PageHero({ eyebrow, title, lead, index, art, children, size = 'display', id = 'page-title', compact = false }: Props) {
  return (
    <section className={`page-hero${art ? ' page-hero--art' : ''}${compact ? ' page-hero--compact' : ''}`} aria-labelledby={id}>
      <div className="container page-hero__grid">
        <div className="page-hero__copy">
          <div className="page-hero__top">
            <p className="t-eyebrow" data-reveal="left">
              {eyebrow}
            </p>
            {index && (
              <p className="t-label page-hero__index" data-reveal="up">
                {index}
              </p>
            )}
          </div>
          <SplitText as="h1" id={id} className={`${size === 'mega' ? 't-mega' : 't-display'} page-hero__title`} text={title} delay={120} />
          {lead && (
            <div className="t-lead page-hero__lead" data-reveal="up" style={{ ['--d' as string]: '420ms' }}>
              {lead}
            </div>
          )}
          {children && (
            <div className="page-hero__extra" data-reveal="up" style={{ ['--d' as string]: '560ms' }}>
              {children}
            </div>
          )}
        </div>
        {art && (
          <div className="page-hero__art" data-reveal="blur" style={{ ['--d' as string]: '200ms' }}>
            {art}
          </div>
        )}
      </div>
      <span className="page-hero__rule" data-reveal="line" aria-hidden="true" />
    </section>
  );
}
