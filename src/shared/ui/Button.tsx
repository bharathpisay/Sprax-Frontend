import type { ReactNode } from 'react';
import { TLink } from '../layout/PageTransition';
import { Magnetic } from './Magnetic';

type Variant = 'default' | 'solid' | 'ghost' | 'ink';

interface Props {
  children: ReactNode;
  to?: string;
  href?: string;
  type?: 'button' | 'submit';
  onClick?: () => void;
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: boolean;
  magnetic?: boolean;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

const Arrow = () => (
  <svg viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M0 5h20M16 1l4 4-4 4" />
  </svg>
);

/** Chamfered button — the emblem's cut corners with a travelling gold edge. */
export function Button({
  children,
  to,
  href,
  type = 'button',
  onClick,
  variant = 'default',
  size = 'md',
  icon = true,
  magnetic = true,
  disabled,
  className = '',
  ...aria
}: Props) {
  const cls = ['btn', variant !== 'default' && `btn--${variant}`, size === 'sm' && 'btn--sm', className].filter(Boolean).join(' ');
  const content = (
    <>
      <span className="btn__sheen" aria-hidden="true" />
      <span className="btn__label">{children}</span>
      {icon && (
        <span className="btn__icon" aria-hidden="true">
          <Arrow />
          <Arrow />
        </span>
      )}
    </>
  );
  let el: ReactNode;
  if (to) {
    el = (
      <TLink to={to} className={cls} {...aria}>
        {content}
      </TLink>
    );
  } else if (href) {
    el = (
      <a href={href} className={cls} {...aria}>
        {content}
      </a>
    );
  } else {
    el = (
      <button type={type} className={cls} onClick={onClick} disabled={disabled} {...aria}>
        {content}
      </button>
    );
  }
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
