import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { SERVICES, SERVICE_BY_SLUG } from '../../content/services';
import { PRODUCT_BY_SLUG, PRODUCT_GROUP_ORDER, productsInGroup } from '../../content/products';
import { COMPANY, ENQUIRY_ENDPOINT } from '../../content/company';
import { TLink } from '../layout/PageTransition';
import { Button } from '../ui/Button';

type Field = 'name' | 'organisation' | 'email' | 'phone' | 'role' | 'message' | 'consent';
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'sent' | 'preview' | 'failed';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NOT_SURE = 'not-sure';

interface Values {
  name: string;
  organisation: string;
  role: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  services: string[];
  products: string[];
  website: string; // honeypot
}

type ListKey = 'services' | 'products';
interface Choice {
  slug: string;
  label: string;
  num: string;
}

const SERVICE_CHOICES: Choice[] = [...SERVICES.map((s) => ({ slug: s.slug, label: s.name, num: s.number })), { slug: NOT_SURE, label: 'Not sure yet', num: '—' }];
const PRODUCT_CHOICES: Choice[] = PRODUCT_GROUP_ORDER.flatMap(productsInGroup).map((p) => ({ slug: p.slug, label: p.name, num: p.number }));

/** Ticks a known slug from the query string (?service= / ?product=), once. */
const prefill = (s: Values, k: ListKey, slug: string | null, known: Record<string, unknown>): Values =>
  slug && known[slug] && !s[k].includes(slug) ? { ...s, [k]: [...s[k], slug] } : s;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Please tell us your name.';
  if (v.organisation.trim().length < 2) e.organisation = 'Please tell us which organisation you represent.';
  if (!EMAIL.test(v.email.trim())) e.email = 'Please enter a valid email address, for example name@company.com.';
  if (v.phone.trim() && !/^[+()\d\s.-]{6,}$/.test(v.phone.trim())) e.phone = 'Please use digits, spaces and an optional leading +.';
  if (v.message.trim().length < 20) e.message = 'Please share a little more detail (at least 20 characters).';
  if (!v.consent) e.consent = 'Please confirm we may use these details to respond to you.';
  return e;
}

/**
 * Business enquiry form: native fields, inline validation, an error summary
 * and a live status region. Without a configured endpoint it runs in an
 * honest preview mode and sends nothing.
 */
export function EnquiryForm() {
  const id = useId();
  const [params] = useSearchParams();
  const requestedService = params.get('service');
  const requestedProduct = params.get('product');
  const [values, setValues] = useState<Values>(() => ({
    name: '',
    organisation: '',
    role: '',
    email: '',
    phone: '',
    message: '',
    consent: false,
    services: [],
    products: [],
    website: '',
  }));
  // The page is prerendered without a query string, so a ?service= / ?product=
  // preselection is applied after hydration (setting it in the initial state would be discarded).
  useEffect(() => setValues((s) => prefill(s, 'services', requestedService, SERVICE_BY_SLUG)), [requestedService]);
  useEffect(() => setValues((s) => prefill(s, 'products', requestedProduct, PRODUCT_BY_SLUG)), [requestedProduct]);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const liveErrors = useMemo(() => validate(values), [values]);
  const shown = (f: Field) => (submitted || touched[f] ? errors[f] ?? liveErrors[f] : undefined);

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k as Field]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const blur = (f: Field) => setTouched((t) => ({ ...t, [f]: true }));
  const toggle = (k: ListKey, slug: string) =>
    setValues((s) => ({ ...s, [k]: s[k].includes(slug) ? s[k].filter((x) => x !== slug) : [...s[k], slug] }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(values);
    setErrors(found);
    const keys = Object.keys(found) as Field[];
    if (keys.length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    if (values.website) return; // bot
    if (!ENQUIRY_ENDPOINT) {
      setStatus('preview');
      requestAnimationFrame(() => resultRef.current?.focus());
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(ENQUIRY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          organisation: values.organisation.trim(),
          role: values.role.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          services: values.services.map((s) => (s === NOT_SURE ? 'Not sure yet' : SERVICE_BY_SLUG[s]?.name ?? s)),
          products: values.products.map((p) => PRODUCT_BY_SLUG[p]?.name ?? p),
          message: values.message.trim(),
          consent: true,
          page: window.location.href,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  const reset = () => {
    setValues((v) => ({ ...v, message: '', consent: false }));
    setSubmitted(false);
    setTouched({});
    setErrors({});
    setStatus('idle');
  };

  const errorList = (Object.keys(errors) as Field[]).filter((k) => errors[k]);

  if (status === 'sent' || status === 'preview') {
    return (
      <div className="enq-result" ref={resultRef} tabIndex={-1} role="status">
        <span className="enq-result__mark" aria-hidden="true" />
        {status === 'sent' ? (
          <>
            <h2 className="t-h2">Thank you, {values.name.trim().split(' ')[0]}.</h2>
            <p className="t-lead">Your enquiry has been sent. We will review it and respond to {values.email.trim()}.</p>
          </>
        ) : (
          <>
            <p className="t-eyebrow">Preview mode</p>
            <h2 className="t-h2">Your enquiry is ready — but nothing has been sent.</h2>
            <p className="t-body">
              This website’s enquiry channel has not been connected yet, so your details were not transmitted or stored.{' '}
              {COMPANY.email ? (
                <>
                  Please email your enquiry to <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> instead.
                </>
              ) : (
                'Once SPRAX GLOBAL confirms its enquiry address, this form will deliver messages directly.'
              )}
            </p>
          </>
        )}
        <div className="enq-result__actions">
          <Button type="button" variant="ghost" onClick={reset} magnetic={false}>
            Write another enquiry
          </Button>
          <TLink to="/services" className="arrow-link">
            <span className="arrow-link__text">Explore services</span>
            <span className="arrow-link__arrow" aria-hidden="true">
              <span className="arrow-link__line" />
              <span className="arrow-link__head" />
            </span>
          </TLink>
        </div>
      </div>
    );
  }

  const field = (f: Field, label: string, opts: { type?: string; autoComplete?: string; required?: boolean; hint?: string; inputMode?: 'tel' | 'email' | 'text' } = {}) => {
    const err = shown(f);
    const hintId = opts.hint ? `${id}-${f}-hint` : undefined;
    const errId = err ? `${id}-${f}-err` : undefined;
    return (
      <div className={`enq-field${err ? ' is-invalid' : ''}`}>
        <label htmlFor={`${id}-${f}`} className="enq-field__label">
          {label}
          {opts.required ? <span className="enq-field__req"> (required)</span> : <span className="enq-field__opt"> (optional)</span>}
        </label>
        <input
          id={`${id}-${f}`}
          name={f}
          type={opts.type ?? 'text'}
          inputMode={opts.inputMode}
          autoComplete={opts.autoComplete}
          required={opts.required}
          aria-required={opts.required || undefined}
          aria-invalid={err ? true : undefined}
          aria-describedby={[hintId, errId].filter(Boolean).join(' ') || undefined}
          value={values[f as 'name'] as string}
          onChange={(e) => set(f as 'name', e.target.value)}
          onBlur={() => blur(f)}
          className="enq-field__input"
        />
        <span className="enq-field__line" aria-hidden="true" />
        {opts.hint && (
          <p id={hintId} className="enq-field__hint">
            {opts.hint}
          </p>
        )}
        {err && (
          <p id={errId} className="enq-field__error">
            {err}
          </p>
        )}
      </div>
    );
  };

  const checklist = (k: ListKey, legend: string, choices: Choice[]) => (
    <fieldset className="enq-services">
      <legend className="enq-field__label">
        {legend} <span className="enq-field__opt">(optional — choose any)</span>
      </legend>
      <div className="enq-chips">
        {choices.map((c) => {
          const on = values[k].includes(c.slug);
          return (
            <label key={c.slug} className={`enq-chip${on ? ' is-on' : ''}`}>
              <input type="checkbox" checked={on} onChange={() => toggle(k, c.slug)} />
              <span className="enq-chip__num t-num" aria-hidden="true">
                {c.num}
              </span>
              {c.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );

  const msgErr = shown('message');
  const consentErr = shown('consent');

  return (
    <form className="enq" ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="sr-only">
        Enquiry form
      </h2>

      {submitted && errorList.length > 0 && (
        <div className="enq-summary" ref={summaryRef} tabIndex={-1} role="alert">
          <p className="enq-summary__title">Please check {errorList.length === 1 ? 'one field' : `${errorList.length} fields`}:</p>
          <ul>
            {errorList.map((k) => (
              <li key={k}>
                <a href={`#${id}-${k}`}>{errors[k]}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!ENQUIRY_ENDPOINT && (
        <p className="notice enq-preview-note">
          <span>
            <strong>Preview:</strong> the enquiry channel is awaiting confirmation, so submissions are not sent yet.
            {COMPANY.email && (
              <>
                {' '}
                Until then, email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
              </>
            )}
          </span>
        </p>
      )}

      <div className="enq-grid">
        {field('name', 'Your name', { required: true, autoComplete: 'name' })}
        {field('organisation', 'Organisation', { required: true, autoComplete: 'organization' })}
        {field('email', 'Email address', { required: true, type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
        {field('role', 'Your role', { autoComplete: 'organization-title' })}
      </div>

      {checklist('services', 'Services of interest', SERVICE_CHOICES)}
      {checklist('products', 'Products of interest', PRODUCT_CHOICES)}

      <div className={`enq-field enq-field--area${msgErr ? ' is-invalid' : ''}`}>
        <label htmlFor={`${id}-message`} className="enq-field__label">
          How can we help? <span className="enq-field__req">(required)</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={6}
          required
          aria-required
          aria-invalid={msgErr ? true : undefined}
          aria-describedby={`${id}-message-hint${msgErr ? ` ${id}-message-err` : ''}`}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
          onBlur={() => blur('message')}
          className="enq-field__input"
        />
        <span className="enq-field__line" aria-hidden="true" />
        <p id={`${id}-message-hint`} className="enq-field__hint">
          Your objectives, timing and anything we should know. Please do not include sensitive personal data.
        </p>
        {msgErr && (
          <p id={`${id}-message-err`} className="enq-field__error">
            {msgErr}
          </p>
        )}
      </div>

      {/* honeypot: hidden from people and assistive technology */}
      <div className="enq-hp" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} name="website" />
        </label>
      </div>

      <div className={`enq-consent${consentErr ? ' is-invalid' : ''}`}>
        <input
          id={`${id}-consent`}
          type="checkbox"
          checked={values.consent}
          onChange={(e) => set('consent', e.target.checked)}
          onBlur={() => blur('consent')}
          aria-invalid={consentErr ? true : undefined}
          aria-describedby={consentErr ? `${id}-consent-err` : undefined}
          required
        />
        <label htmlFor={`${id}-consent`}>
          I agree that SPRAX GLOBAL may use these details to respond to my enquiry, as described in the{' '}
          <TLink to="/privacy">privacy notice</TLink>.
        </label>
        {consentErr && (
          <p id={`${id}-consent-err`} className="enq-field__error">
            {consentErr}
          </p>
        )}
      </div>

      <div className="enq-submit">
        <Button type="submit" variant="solid" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send enquiry'}
        </Button>
        <p className="enq-submit__note t-small" role="status" aria-live="polite">
          {status === 'failed' ? 'Something went wrong and your enquiry was not sent. Please try again in a moment.' : ''}
        </p>
      </div>
    </form>
  );
}
