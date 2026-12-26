import {
  ArrowRight,
  Award,
  ClipboardList,
  Compass,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sliders,
  Target,
  Wrench,
} from 'lucide-react';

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
  onRequestQuote,
}) {
  return (
    <>
      {/* Our Clients — Executive Elevated Logo Showcase */}
      <section id="clients" className="section section--alt">
        <div className="container">
          <div className="section-header-center reveal-on-scroll">
            <span className="eyebrow">Trusted Worldwide</span>
            <h2 className="section-heading">Our Clients</h2>
            <p className="section-lead">
              Partnering with leading FMCG, pharmaceutical, personal care, beverage, and
              automotive lubricant brands across India and international markets.
            </p>
            <div className="clients-trust-pills" aria-label="Client highlights">
              <span>Global &amp; Indian Leaders</span>
              <span aria-hidden="true">·</span>
              <span>FMCG, Pharma &amp; Lubricants</span>
              <span aria-hidden="true">·</span>
              <span>450+ Machines Installed</span>
            </div>
          </div>

          <div className="clients-clean-grid reveal-on-scroll" aria-label="Client logos">
            {clients?.map((client) => (
              <article key={client.name} className="client-clean-tile" title={client.name}>
                <div className="client-clean-tile__logo">
                  <img src={client.logo} alt={client.name} loading="lazy" />
                </div>
                <span className="client-clean-tile__name">{client.name}</span>
              </article>
            ))}
          </div>

          <p className="clients-footer-note reveal-on-scroll">
            Delivering long-term reliability and dedicated engineering support to packaging
            plants worldwide since 1984.
          </p>
        </div>
      </section>

      {/* Our Process — Clean 6-Step Structure */}
      <section id="process" className="section">
        <div className="container">
          <div className="section-header-center reveal-on-scroll">
            <span className="eyebrow">How We Work</span>
            <h2 className="section-heading">Our Process</h2>
            <p className="section-lead">
              From initial requirement understanding to installation and ongoing support —
              delivered in six structured steps.
            </p>
          </div>

          <div className="process-clean-grid reveal-on-scroll">
            {processSteps?.map((item, idx) => {
              const Icon = STEP_ICONS[idx] ?? Settings;
              return (
                <article key={item.step} className="process-clean-card">
                  <div className="process-clean-card__top">
                    <span className="process-clean-card__icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="process-clean-card__num">{item.step}</span>
                  </div>
                  <h3 className="process-clean-card__title">{item.title}</h3>
                  <p className="process-clean-card__desc">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Us — Highlighted Flagship Heritage Section */}
      <section id="about" className="section section--alt">
        <div className="container">
          <div className="about-feature-card reveal-on-scroll">
            <div className="about-grid">
              <div>
                <div className="about-heritage-pill">
                  <Award size={14} aria-hidden="true" />
                  <span>Est. {company.foundedUMT} · {company.experienceYears} Years Heritage</span>
                </div>

                <h2 className="section-heading" style={{ marginBottom: '0.85rem' }}>
                  About {company.brandName}
                </h2>
                <p className="about-lead-copy">{company.aboutSummary}</p>
                <p className="about-sub-copy">
                  Together with <strong>{company.subBrand}</strong>, we combine precision
                  engineering, tailored builds, and dependable service support for packaging
                  plants across India and global markets.
                </p>

                <div className="about-milestones" aria-label="Company milestones">
                  <div className="about-milestone">
                    <strong>{company.foundedUMT}</strong>
                    <span>UMT Founded</span>
                  </div>
                  <div className="about-milestone">
                    <strong>{company.foundedFAGU}</strong>
                    <span>FAGU Pvt. Ltd.</span>
                  </div>
                  <div className="about-milestone">
                    <strong>{company.machinesInstalled || '450+'}</strong>
                    <span>Installations</span>
                  </div>
                </div>

                <div className="pillar-cards" style={{ marginBottom: '1.5rem' }}>
                  <div className="about-mv-card">
                    <div className="about-mv-card__head">
                      <Target size={16} aria-hidden="true" />
                      <h3>Our Mission</h3>
                    </div>
                    <p>{company.mission}</p>
                  </div>
                  <div className="about-mv-card">
                    <div className="about-mv-card__head">
                      <Compass size={16} aria-hidden="true" />
                      <h3>Our Vision</h3>
                    </div>
                    <p>{company.vision}</p>
                  </div>
                </div>

                <div className="about-bottom-bar">
                  <div className="about-brand-strip">
                    <img
                      src="/assets/umt-logo.png"
                      alt="Usha Machine Tools logo"
                      style={{ height: '36px', width: 'auto' }}
                    />
                    <span className="about-brand-divider" aria-hidden="true" />
                    <img
                      src="/assets/fagu-logo.png"
                      alt="FAGU Packaging India Pvt. Ltd. logo"
                      style={{ height: '32px', width: 'auto' }}
                    />
                  </div>

                  {onRequestQuote && (
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onRequestQuote('General Consultation')}
                    >
                      <span>Talk to Our Team</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="about-media-col">
                <figure className="about-featured-figure">
                  <div className="about-featured-figure__media">
                    <img
                      src="/assets/about-team-group.jpg"
                      alt="Usha Machine Tools and FAGU Packaging India team"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="about-featured-caption">
                    <div>
                      <strong>Usha Machine Tools &amp; FAGU Packaging India Team</strong>
                      <span>Engineering, Manufacturing &amp; Customer Support</span>
                    </div>
                    <span className="about-caption-badge">40+ Yrs</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Elevate CTA Banner — Refined Dark Contrast Band */}
      <section className="cta-banner" aria-label="Call to action">
        <div className="container cta-banner__inner">
          <h2 className="cta-banner__title">Elevate Your Packaging Capabilities</h2>
          <p className="cta-banner__text">
            Discover how our tailored packaging machinery and conveyor systems can improve
            efficiency, consistency, and throughput across your production line.
          </p>
          <div className="cta-banner__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onRequestQuote && onRequestQuote('')}
            >
              <span>Get Started</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              href="/brochures/company-profile.pdf"
              target="_blank"
              rel="noreferrer"
              className="btn btn--outline-light"
            >
              Download Brochure
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
