import { COMPANY } from '../content/company';
import './duns-seal.css';

/**
 * The official Dun & Bradstreet seal beside the company's D-U-N-S number.
 * D&B serves the seal only to the registered domain (spraxglobal.com), so the
 * frame is blank on localhost and preview hosts. Its profile links refuse
 * visits from a website: the seal is the only supported way to the profile.
 */
export function DunsSeal({ className = '' }: { className?: string }) {
  return (
    <div className={`duns ${className}`.trim()}>
      <iframe
        className="duns__seal"
        src="https://dunsregistered.dnb.com/SealAuthentication.aspx?Cid=1"
        title="Dun & Bradstreet D-U-N-S Registered seal"
        width={114}
        height={97}
        loading="lazy"
      />
      <div>
        <p className="duns__name">D-U-N-S® Registered™</p>
        <p className="duns__number">D-U-N-S® Number: {COMPANY.duns}</p>
        <p className="duns__note">Listed with Dun &amp; Bradstreet. Select the seal to view our profile.</p>
      </div>
    </div>
  );
}
