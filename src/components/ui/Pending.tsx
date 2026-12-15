import { SHOW_PENDING_MARKERS } from '../../content/company';

/**
 * Marks information that SPRAX GLOBAL still needs to supply or confirm.
 * Nothing is invented in its place.
 */
export function Pending({ label = 'To be confirmed', className = '' }: { label?: string; className?: string }) {
  if (!SHOW_PENDING_MARKERS) return null;
  return (
    <span className={`pending ${className}`.trim()} title="Awaiting confirmation from SPRAX GLOBAL">
      <span className="pending__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
