import { PageHero } from '../../shared/page/PageHero';
import { Pending } from '../../shared/ui/Pending';
import { TLink } from '../../shared/layout/PageTransition';
import { COMPANY, SHOW_PENDING_MARKERS } from '../../shared/content/company';

/** Awaiting the company's legal review. */
const PRIVACY = {
  retention: null as string | null,
  lastUpdated: null as string | null,
};
/** a sentence carrying a fact is shown when the fact is known, or as a marked gap while drafting */
const show = (v: string | null) => v != null || SHOW_PENDING_MARKERS;

export function Privacy() {
  return (
    <>
      <PageHero
        eyebrow="Privacy notice"
        index="Legal"
        title="How we handle *your* *information.*"
        compact
        lead={<p>A plain-language summary of what happens to the details you share with SPRAX GLOBAL through this website.</p>}
      />
      <section className="section" aria-label="Privacy notice">
        <div className="container">
          <div className="prose">
            {SHOW_PENDING_MARKERS && (
              <p className="notice">
                <span>
                  <strong>Draft — pending legal review.</strong> This notice is a working draft prepared for SPRAX GLOBAL. It must be reviewed
                  against the laws that apply to the company before publication.
                </span>
              </p>
            )}

            <h2>Who we are</h2>
            <p>
              This website is operated by {COMPANY.name}.
              {show(COMPANY.registration) && <> Registered company details: {COMPANY.registration ?? <Pending />}.</>}
              {show(COMPANY.email) && (
                <> Contact for privacy questions: {COMPANY.email ? <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> : <Pending />}.</>
              )}
            </p>

            <h2>What we collect</h2>
            <p>When you send an enquiry, we receive the details you enter in the form:</p>
            <ul>
              <li>your name, organisation and (optionally) your role;</li>
              <li>your email address and (optionally) your phone number;</li>
              <li>the services you are interested in and the message you write.</li>
            </ul>
            <p>
              The website itself does not use advertising or tracking cookies. If analytics are added in future, this notice will be updated
              first.
            </p>
            <p>
              Our pages show a Dun &amp; Bradstreet seal, which is loaded from Dun &amp; Bradstreet's servers. When it loads, they receive
              your IP address and basic browser details, and may set their own cookies. Their own privacy notice covers how they use this.
            </p>

            <h2>How we use it</h2>
            <p>
              We use your details only to respond to your enquiry, to arrange any conversation you ask for and to keep a record of our
              correspondence. We do not sell your information or use it for unrelated marketing.
            </p>

            <h2>Sharing</h2>
            <p>
              Your details are shared only with the people and service providers needed to handle your enquiry (for example, our email
              provider), under appropriate confidentiality and security obligations.
            </p>

            <h2>How long we keep it</h2>
            <p>
              We keep enquiry details only for as long as we need them to respond and to keep a record of our correspondence.
              {show(PRIVACY.retention) && <> Retention period: {PRIVACY.retention ?? <Pending />}.</>}
            </p>

            <h2>Your choices and rights</h2>
            <p>
              You can ask us to access, correct or delete the information you have shared, or to stop using it. Depending on where you are,
              you may have further rights under applicable data-protection law. To make a request, contact us using the details above.
            </p>

            <h2>Changes</h2>
            <p>
              We will update this page if our practices change.
              {show(PRIVACY.lastUpdated) && <> Last updated: {PRIVACY.lastUpdated ?? <Pending />}.</>}
            </p>

            <p>
              Questions? <TLink to="/contact">Send us an enquiry</TLink>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
