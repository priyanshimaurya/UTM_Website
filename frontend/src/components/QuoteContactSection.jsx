import { useEffect, useId, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { GMB_MAP_EMBED_URL, GMB_MAP_URL } from '../data/seoData.js';
import { apiUrl } from '../utils/api.js';

function formatShortDateTime(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}-${mm}-${yy} ${hh}:${min}`;
}

function validateField(name, value) {
  const v = value.trim();
  if (name === 'name' && v.length < 2) return 'Please enter your full name.';
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    return 'Please enter a valid business email address.';
  }
  if (name === 'phone' && v.replace(/\D/g, '').length < 7) {
    return 'Please enter a valid phone number.';
  }
  if (name === 'message' && v.length < 10) {
    return 'Please describe your packaging requirements (at least 10 characters).';
  }
  return '';
}

export default function QuoteContactSection({
  company,
  machines,
  conveyors = [],
  prefillMachine,
  prefillSpeed,
}) {
  const formHeadingId = useId();
  const formRef = useRef(null);

  const [values, setValues] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    machineInterest: prefillMachine || '',
    targetSpeed: prefillSpeed || '',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (prefillMachine || prefillSpeed) {
      setValues((prev) => ({
        ...prev,
        machineInterest: prefillMachine || prev.machineInterest,
        targetSpeed: prefillSpeed || prev.targetSpeed,
      }));
    }
  }, [prefillMachine, prefillSpeed]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const nextErr = validateField(name, value);
      if (!nextErr) {
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy[name];
          return copy;
        });
      }
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const msg = validateField(name, value);
    setErrors((prev) => {
      if (!msg) {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      }
      return { ...prev, [name]: msg };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    const nextErrors = {};
    for (const key of ['name', 'email', 'phone', 'message']) {
      const msg = validateField(key, values[key]);
      if (msg) nextErrors[key] = msg;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTouched({ name: true, email: true, phone: true, message: true });
      const firstKey = Object.keys(nextErrors)[0];
      formRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    const cleanName = values.name.trim();
    const submittedDateTime = formatShortDateTime();
    const successText = `Thank you for choosing Usha Machine Tools, ${cleanName}! Your inquiry (${submittedDateTime}) has been received.`;

    try {
      const res = await fetch(apiUrl('/api/quote-inquiry'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        if (res.status === 400 && data.fields) {
          setErrors(data.fields);
          setStatus({ type: 'error', text: data.error || 'Please verify the highlighted fields.' });
          return;
        }
        throw new Error(
          data.error || 'Notification server did not confirm delivery. Please ensure backend (port 5000) is running.'
        );
      }

      setStatus({
        type: 'success',
        text: successText,
      });
      setValues({
        name: '',
        company: '',
        email: '',
        phone: '',
        machineInterest: '',
        targetSpeed: '',
        message: '',
        website: '',
      });
      setErrors({});
      setTouched({});
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err?.message ||
          `Could not reach notification server. Please call +91 99309 31031 or email ${company.salesEmail}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <span className="eyebrow">Request a Quote &amp; Consultation</span>
        <h2 className="section-heading">Connect With Our Engineering Team</h2>
        <p className="section-lead" style={{ marginBottom: '2rem' }}>
          Share your bottle, sachet, or soap specifications for line speed confirmation, layout CAD
          drawings, and commercial proposals.
        </p>

        <div className="contact-grid">
          <div className="contact-card">
            <div className="contact-card__badge">
              <Building2 size={14} aria-hidden="true" />
              <span>Vasai East · Manufacturing HQ</span>
            </div>

            <h3 className="contact-card__heading">
              {company.brandName} ({company.shortName})
            </h3>
            <p className="contact-card__sub">
              Direct engineering desk for bottle unscramblers, sachet string folding, soap billeting, and integrated conveyor layouts.
            </p>

            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-info-item__icon" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <div>
                  <strong>Factory Address</strong>
                  <div className="contact-info-item__text">{company.address}</div>
                </div>
              </div>

              {company.contacts.map((c) => (
                <div key={c.email} className="contact-info-item">
                  <span className="contact-info-item__icon" aria-hidden="true">
                    <Phone size={18} />
                  </span>
                  <div>
                    <strong>{c.name}</strong>{' '}
                    <span className="contact-info-item__role">({c.role})</span>
                    <div className="contact-info-item__links">
                      <a href={`tel:${c.phone.replace(/\s+/g, '')}`}>{c.phone}</a>
                      <span aria-hidden="true">·</span>
                      <a href={`mailto:${c.email}`}>{c.email}</a>
                    </div>
                  </div>
                </div>
              ))}

              <div className="contact-info-item">
                <span className="contact-info-item__icon" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div>
                  <strong>General Sales Inquiries</strong>
                  <div className="contact-info-item__links">
                    <a href={`mailto:${company.salesEmail}`}>{company.salesEmail}</a>
                  </div>
                </div>
              </div>

              <div className="contact-info-item">
                <span className="contact-info-item__icon" aria-hidden="true">
                  <Clock size={18} />
                </span>
                <div>
                  <strong>Working Hours</strong>
                  <div className="contact-info-item__text">
                    {company.hours || 'Monday–Saturday, 8:30 AM–7:00 PM; Sunday closed'}
                  </div>
                </div>
              </div>
            </div>

            <div className="contact-map-box">
              <iframe
                title="Usha Machine Tools Vasai East Factory Location Map"
                src={GMB_MAP_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <a
                href={GMB_MAP_URL}
                target="_blank"
                rel="noreferrer"
                className="contact-map-box__link"
              >
                <MapPin size={14} aria-hidden="true" />
                <span>View Usha Machine Tools on Google Maps</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>

            <div className="contact-card__deliverables">
              <div className="contact-card__deliverables-title">Every Consultation Includes</div>
              <ul>
                <li>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Container &amp; line speed validation</span>
                </li>
                <li>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Plant-specific 2D CAD footprint layout</span>
                </li>
                <li>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Commercial proposal &amp; lead-time schedule</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="quote-form-card">
            <div className="quote-form-card__head">
              <div>
                <h3 id={formHeadingId} className="quote-form-card__title">
                  Send Machine Inquiry
                </h3>
                <p className="quote-form-card__sub">
                  Tell us your container format and target BPM/PPM/TPM speed.
                </p>
              </div>
              <span className="quote-response-pill">
                <Clock size={13} aria-hidden="true" />
                <span>Response &lt; 24 hrs</span>
              </span>
            </div>

            <form
              ref={formRef}
              aria-labelledby={formHeadingId}
              onSubmit={handleSubmit}
              noValidate
              className="form-grid"
            >
              <div className="form-grid form-grid--2">
                <div className="field">
                  <label htmlFor="quote-name">
                    Full Name <span aria-hidden="true" style={{ color: 'var(--umt-red)' }}>*</span>
                  </label>
                  <input
                    id="quote-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(touched.name && errors.name)}
                    aria-describedby={errors.name ? 'err-name' : undefined}
                  />
                  {touched.name && errors.name && (
                    <span id="err-name" className="field-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="quote-company">Company / Plant Name</label>
                  <input
                    id="quote-company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    value={values.company}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-grid form-grid--2">
                <div className="field">
                  <label htmlFor="quote-email">
                    Business Email <span aria-hidden="true" style={{ color: 'var(--umt-red)' }}>*</span>
                  </label>
                  <input
                    id="quote-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(touched.email && errors.email)}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                  />
                  {touched.email && errors.email && (
                    <span id="err-email" className="field-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="quote-phone">
                    Phone / WhatsApp <span aria-hidden="true" style={{ color: 'var(--umt-red)' }}>*</span>
                  </label>
                  <input
                    id="quote-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(touched.phone && errors.phone)}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                  />
                  {touched.phone && errors.phone && (
                    <span id="err-phone" className="field-error">
                      {errors.phone}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-grid form-grid--2">
                <div className="field">
                  <label htmlFor="quote-machine">Machine / Solution Interest</label>
                  <select
                    id="quote-machine"
                    name="machineInterest"
                    value={values.machineInterest}
                    onChange={handleChange}
                  >
                    <option value="">General Packaging Consultation</option>
                    <optgroup label="Packaging Machinery">
                      {machines.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                    {conveyors.length > 0 && (
                      <optgroup label="Conveyor Solutions">
                        {conveyors.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="quote-speed">Target Output Speed (BPM / PPM / TPM)</label>
                  <input
                    id="quote-speed"
                    name="targetSpeed"
                    type="text"
                    placeholder="e.g., 250 BPM or 330 PPM"
                    value={values.targetSpeed}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="quote-message">
                  Line &amp; Container Requirements{' '}
                  <span aria-hidden="true" style={{ color: 'var(--umt-red)' }}>*</span>
                </label>
                <textarea
                  id="quote-message"
                  name="message"
                  required
                  placeholder="Share bottle/sachet dimensions, material, or upstream/downstream integration needs..."
                  value={values.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(touched.message && errors.message)}
                  aria-describedby={errors.message ? 'err-message' : undefined}
                />
                {touched.message && errors.message && (
                  <span id="err-message" className="field-error">
                    {errors.message}
                  </span>
                )}
              </div>

              <div aria-live="polite">
                {status && (
                  <div
                    role="status"
                    className={`form-status ${
                      status.type === 'success' ? 'form-status--success' : 'form-status--error'
                    }`}
                  >
                    <div className="form-status__head">
                      {status.type === 'success' && <CheckCircle2 size={18} aria-hidden="true" />}
                      <strong>{status.text}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <button type="submit" className="btn btn--primary" disabled={submitting}>
                  <Send size={16} aria-hidden="true" />
                  <span>{submitting ? 'Submitting Inquiry...' : 'Submit Quote Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
