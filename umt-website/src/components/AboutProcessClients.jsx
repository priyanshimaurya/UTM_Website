import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  ClipboardList,
  Clock,
  Factory,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sliders,
  Settings,
  Wrench,
} from 'lucide-react';
import { BUSINESS_KEY_FACTS } from '../data/seoData.js';

const FACT_ICONS = [
  Building2,
  Award,
  Factory,
  MapPin,
  Layers,
  Clock,
  Phone,
  Mail,
];

const STEP_ICONS = [
  ClipboardList,
  MessageSquare,
  Sliders,
  Settings,
  Wrench,
  ShieldCheck,
];

export default function AboutProcessClients({
  company,
  processSteps,
  clients,
  onNavigatePath,
}) {
  const [activeStep, setActiveStep] = useState(null);

  const half = Math.ceil((clients?.length ?? 0) / 2);
  const rowOne = clients?.slice(0, half) ?? [];
  const rowTwo = clients?.slice(half) ?? [];

  return (
    <>
      <section id="about" className="section">
        <div className="container">
          <div className="about-grid">
            <div>
              <span className="eyebrow">Heritage &amp; Engineering</span>
              <h2 className="section-heading">
                About {company.brandName} &amp; {company.subBrand}
              </h2>
              <p style={{ color: 'var(--umt-ink-muted)', marginBottom: '1rem' }}>
                {company.aboutSummary}
              </p>
              <p style={{ color: 'var(--umt-ink-muted)', marginBottom: '1.5rem' }}>
                {company.whatWeDo}
              </p>

              <div className="pillar-cards" style={{ marginBottom: '1.5rem' }}>
                <div className="pillar-card">
                  <h3>Our Mission</h3>
                  <p>{company.mission}</p>
                </div>
                <div className="pillar-card">
                  <h3>Our Vision</h3>
                  <p>{company.vision}</p>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  alignItems: 'center',
                  padding: '1rem 1.25rem',
                  background: 'var(--umt-surface-alt)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--umt-border)',
                }}
              >
                <img
                  src="/assets/umt-logo.png"
                  alt="Usha Machine Tools logo"
                  style={{ height: '42px', width: 'auto' }}
                />
                <img
                  src="/assets/fagu-logo.png"
                  alt="FAGU Packaging India Pvt. Ltd. logo"
                  style={{ height: '38px', width: 'auto' }}
                />
              </div>
            </div>

            <div className="about-media-col">
              <figure className="about-group-figure">
                <img
                  src="/assets/about-team-group.jpg"
                  alt="Usha Machine Tools and FAGU Packaging India engineering and leadership team at exhibition booth"
                  loading="lazy"
                />
                <figcaption className="about-group-caption">
                  <strong>Usha Machine Tools &amp; FAGU Packaging India Team</strong>
                  <span>35+ years of packaging machinery &amp; automation expertise</span>
                </figcaption>
              </figure>

              <div className="pillar-card">
                <h3>Built for Industrial Uptime</h3>
                <p>
                  Every machine pairs S.S. 304 contact parts with globally supported automation from
                  Delta, Schneider, SMC, Baumer, Bonfiglioli, and Siemens / L&amp;T switchgears.
                </p>
              </div>
            </div>
          </div>

          <section className="key-facts-box" aria-label="Usha Machine Tools verified manufacturer profile">
            <div className="key-facts-box__header">
              <div className="key-facts-box__title-wrap">
                <span className="key-facts-box__badge-icon" aria-hidden="true">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h3 className="key-facts-box__title">Verified Manufacturer Profile</h3>
                  <p className="key-facts-box__sub">
                    Official Business &amp; Manufacturing Credentials · Usha Machine Tools
                  </p>
                </div>
              </div>
              <span className="key-facts-box__status">
                Est. 1984 · 450+ Machines Installed
              </span>
            </div>

            <dl className="key-facts-grid">
              {BUSINESS_KEY_FACTS.map((item, idx) => {
                const FactIcon = FACT_ICONS[idx] ?? Building2;
                const isWide =
                  item.label === 'Factory Address' || item.label === 'Product Lines';
                return (
                  <div
                    key={item.label}
                    className={`key-facts-row ${isWide ? 'key-facts-row--wide' : ''}`}
                  >
                    <dt>
                      <FactIcon size={14} aria-hidden="true" />
                      <span>{item.label}</span>
                    </dt>
                    <dd>{item.value}</dd>
                  </div>
                );
              })}
            </dl>

            {onNavigatePath && (
              <div className="key-facts-links">
                <span className="key-facts-links__label">Explore Key Hubs:</span>
                <a
                  href="/linear-bottle-unscrambler"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/linear-bottle-unscrambler');
                  }}
                >
                  <span>Linear Bottle Unscramblers</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
                <a
                  href="/packaging-machine-manufacturer-mumbai"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/packaging-machine-manufacturer-mumbai');
                  }}
                >
                  <span>Mumbai Service Coverage</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
                <a
                  href="/packaging-machine-manufacturer-vasai"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/packaging-machine-manufacturer-vasai');
                  }}
                >
                  <span>Vasai Factory &amp; Demos</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
                <a
                  href="/faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/faq');
                  }}
                >
                  <span>25 Packaging FAQs</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
              </div>
            )}
          </section>

          <div className="process-section">
            <div className="process-section__head">
              <div>
                <span className="eyebrow">End-to-End Delivery</span>
                <h3 className="section-heading" style={{ fontSize: 'clamp(1.45rem, 2.6vw, 1.95rem)', marginBottom: '0.35rem' }}>
                  Our 6-Step Engineering Process
                </h3>
                <p className="section-lead" style={{ fontSize: '0.96rem' }}>
                  From initial container evaluation to installation and lifetime plant support — engineered in six structured phases.
                </p>
              </div>
              <div className="process-progress-pill" aria-live="polite">
                {activeStep === null ? (
                  <>
                    <strong>06</strong> Structured Phases
                  </>
                ) : (
                  <>
                    Phase <strong>0{activeStep + 1}</strong> / 0{processSteps.length}
                  </>
                )}
              </div>
            </div>

            <div className="process-grid">
              {processSteps.map((item, idx) => {
                const Icon = STEP_ICONS[idx] ?? Settings;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    className={`process-step ${isActive ? 'process-step--active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveStep((prev) => (prev === idx ? null : idx))}
                  >
                    <div className="process-step__head">
                      <span className="process-step__icon" aria-hidden="true">
                        <Icon size={19} />
                      </span>
                      <span className="process-step__num">STEP {item.step}</span>
                    </div>
                    <h4 className="process-step__title">{item.title}</h4>
                    <p className="process-step__desc">{item.description}</p>
                    <div className="process-step__bar" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="clients" className="section section--alt">
        <div className="container">
          <span className="eyebrow">Trusted By Industry Leaders</span>
          <h2 className="section-heading">Our Valued Clientele</h2>
          <p className="section-lead">
            Serving leading multinational and Indian FMCG, pharmaceutical, personal care,
            beverage, adhesive, and automotive lubricant plants.
          </p>

          <div className="clients-marquee" aria-label="Clientele logo showcase">
            <div className="clients-track clients-track--left">
              {[...rowOne, ...rowOne].map((client, idx) => (
                <div
                  key={`r1-${client.name}-${idx}`}
                  className="client-tile"
                  title={client.name}
                  aria-hidden={idx >= rowOne.length ? 'true' : undefined}
                >
                  <img src={client.logo} alt={idx >= rowOne.length ? '' : client.name} loading="lazy" />
                </div>
              ))}
            </div>
        
            <div className="clients-track clients-track--right">
              {[...rowTwo, ...rowTwo].map((client, idx) => (
                <div
                  key={`r2-${client.name}-${idx}`}
                  className="client-tile"
                  title={client.name}
                  aria-hidden={idx >= rowTwo.length ? 'true' : undefined}
                >
                  <img src={client.logo} alt={idx >= rowTwo.length ? '' : client.name} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}