import type { ReactNode } from 'react';
import { TLink } from '../layout/PageTransition';

interface Props {
  to: string;
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
  tabIndex?: number;
}

const isExternal = (to: string) => /^(https?:|mailto:|tel:)/.test(to);

export function ArrowLink({ to, children, className = '', ...rest }: Props) {
  const inner = (
    <>
      <span className="arrow-link__text">{children}</span>
      <span className="arrow-link__arrow" aria-hidden="true">
        <span className="arrow-link__line" />
        <span className="arrow-link__head" />
      </span>
    </>
  );
  const cls = `arrow-link ${className}`.trim();
  if (isExternal(to)) {
    return (
      <a href={to} className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <TLink to={to} className={cls} {...rest}>
      {inner}
    </TLink>
  );
}
