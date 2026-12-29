import { useEffect, useState } from 'react';
import { COMPANY } from '../content/company';
import './duns-seal.css';

const SEAL_URL = 'https://dunsregistered.dnb.com/SealAuthentication.aspx?Cid=1';
/** D&B serves the seal to these hosts only. */
const SEAL_HOSTS = ['spraxglobal.com', 'www.spraxglobal.com'];
const PROFILE_URL = 'https://dunsregistered.dnb.com/DunsRegisteredProfileAnywhere.aspx?Key1=3209560&PaArea=MAIL';

/** One reachability check per visit, shared by every seal on the page. */
let reach: Promise<unknown> | undefined;

/**
 * The official Dun & Bradstreet seal; a click opens the company's D&B profile.
 * Where D&B does not serve it (localhost, previews, D&B down) a picture of the
 * seal (duns-seal.css) links to the profile address instead. Never use that link
 * on the live site: it is D&B's link for emails, and a click from a website gets
 * their "cannot be accessed from a website" page. Only the real seal opens the
 * profile there.
 */
export function SealFrame() {
  const [official, setOfficial] = useState(true);
  useEffect(() => {
    if (!SEAL_HOSTS.includes(location.hostname)) {
      setOfficial(false);
      return;
    }
    // D&B down or blocked: the browser's grey error box would cover the picture
    reach ??= fetch(SEAL_URL, { mode: 'no-cors' });
    reach.catch(() => setOfficial(false));
  }, []);

  if (!official)
    return (
      <a
        className="duns__seal"
        href={PROFILE_URL}
        target="_blank"
        rel="noopener"
        aria-label="Our Dun & Bradstreet D-U-N-S Registered profile (opens in a new tab)"
      />
    );
  return (
    <iframe
      className="duns__seal"
      src={SEAL_URL}
      title="Dun & Bradstreet D-U-N-S Registered seal"
      width={114}
      height={97}
      loading="lazy"
    />
  );
}

/** The seal beside the company's D-U-N-S number. */
export function DunsSeal({ className = '' }: { className?: string }) {
  return (
    <div className={`duns ${className}`.trim()}>
      <SealFrame />
      <div>
        <p className="duns__name">D-U-N-S® Registered™</p>
        <p className="duns__number">D-U-N-S® Number: {COMPANY.duns}</p>
        <p className="duns__note">Listed with Dun &amp; Bradstreet. Select the seal to view our profile.</p>
      </div>
    </div>
  );
}
