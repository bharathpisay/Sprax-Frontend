import { PageHero } from '../components/page/PageHero';
import { EnquiryForm } from '../components/contact/EnquiryForm';
import { Pending } from '../components/ui/Pending';
import { contactFacts, visibleFacts } from '../content/facts';
import '../components/contact/contact.css';

const channels = visibleFacts(contactFacts(['email', 'address', 'businessHours', 'responseTime']));

const NEXT = [
  { title: 'We read every enquiry', text: 'Your message is reviewed by someone who understands the service or product you asked about.' },
  { title: 'An introductory conversation', text: 'We arrange a call to understand your objectives, constraints and timing.' },
  { title: 'A clear proposal', text: 'You receive a written view of scope, approach and next steps — with no obligation.' },
];

export function Contact() {
  return (
    <>
      <PageHero
        eyebrow="Business enquiries"
        index="Contact"
        title="Start a *conversation.*"
        size="mega"
        compact
        lead={<p>Tell us about your organisation and what you are hoping to achieve. The more context you share, the more useful our first reply will be.</p>}
      />

      <section className="contact section" aria-label="Enquiry form and contact details">
        <div className="container contact__grid">
          <div className="contact__form" data-reveal="up">
            <EnquiryForm />
          </div>

          <aside className="contact__aside" aria-label="Direct contact and next steps">
            {channels.length > 0 && (
              <div className="contact__block" data-reveal="up" style={{ ['--d' as string]: '120ms' }}>
                <h2 className="t-label contact__h">Direct channels</h2>
                <dl className="contact__channels">
                  {channels.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value ?? <Pending />}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="contact__block" data-reveal="up" style={{ ['--d' as string]: '220ms' }}>
              <h2 className="t-label contact__h">What happens next</h2>
              <ol className="contact__next" role="list">
                {NEXT.map((n, i) => (
                  <li key={n.title}>
                    <span className="t-num contact__next-num">0{i + 1}</span>
                    <div>
                      <h3 className="contact__next-title">{n.title}</h3>
                      <p className="contact__next-text">{n.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
