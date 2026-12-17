import lockup from '../../assets/brand/logo-lockup.webp';
import full from '../../assets/brand/logo-full.webp';

/**
 * The official SPRAX GLOBAL lockup, always on a pearl "nameplate": the navy
 * wordmark is designed for light grounds, so the logo is never recoloured —
 * it is given a surface instead.
 *  - "lockup": emblem + SPRAX GLOBAL (compact sizes, e.g. navigation)
 *  - "full":   the complete logo including the tagline
 */
export function Logo({ variant = 'lockup', className = '', plate = true }: { variant?: 'lockup' | 'full'; className?: string; plate?: boolean }) {
  const img = (
    <img
      src={variant === 'full' ? full : lockup}
      alt={variant === 'full' ? 'SPRAX GLOBAL — Built on vision. Driven by value.' : 'SPRAX GLOBAL'}
      width={828}
      height={271}
      decoding="async"
      draggable={false}
    />
  );
  if (!plate) return <span className={`logo ${className}`.trim()}>{img}</span>;
  return (
    <span className={`logo-plate logo-plate--${variant} ${className}`.trim()}>
      {img}
      <span className="logo-plate__glint" aria-hidden="true" />
    </span>
  );
}
