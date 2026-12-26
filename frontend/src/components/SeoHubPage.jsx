import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  MapPin,
  Phone,
} from 'lucide-react';
import { GMB_MAP_EMBED_URL, GMB_MAP_URL } from '../data/seoData.js';

export default function SeoHubPage({
  page,
  machines,
  onNavigatePath,
  onOpenMachinePage,
  onBackHome,
  onRequestQuote,
}) {
  const [faqCategory, setFaqCategory] = useState('All');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  if (!page) return null;

  const linkedMachines = (page.machineIds || [])
    .map((id) => machines.find((m) => m.id === id))
    .filter(Boolean);

  const faqCategories = page.isFaqPage
    ? ['All', ...new Set((page.faqs || []).map((f) => f.category))]
    : ['All'];

  const visibleFaqs =
    page.isFaqPage && faqCategory !== 'All'
      ? (page.faqs || []).filter((f) => f.category === faqCategory)
      : page.faqs || [];

  return (
    <main className="machine-page-main seo-hub-page">
      <section className="machine-page-hero">
        <div className="container">
          <div className="machine-page-crumbs">
            <a
              href="/"
              className="btn btn--outline-light btn--xs"
              onClick={(e) => {
                e.preventDefault();
                onBackHome('home');
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Home</span>
            </a>

            <nav aria-label="Breadcrumb" className="machine-page-breadcrumb">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackHome('home');
                }}
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <strong aria-current="page">{page.breadcrumbLabel}</strong>
            </nav>
          </div>

          <div className="seo-hub-hero-grid">
            <div className="seo-hub-hero-copy">
              <span className="eyebrow">{page.eyebrow}</span>
              <h1 className="seo-hub-hero-title">{page.h1}</h1>
              <p className="seo-hub-hero-lead">{page.intro}</p>

              <div className="hero-actions" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => onRequestQuote(page.breadcrumbLabel)}
                >
                  <span>Request a Quote</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <a
                  href="https://wa.me/918380096690?text=Hi%20Usha%20Machine%20Tools%2C%20I%20would%20like%20details%20for%20our%20packaging%20line."
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--outline-light"
                >
                  <Phone size={16} aria-hidden="true" />
                  <span>WhatsApp +91 83800 96690</span>
                </a>
              </div>

              <div className="seo-hub-hero-meta">
                <span>
                  <strong>Since 1984</strong> · Manufacturing Heritage
                </span>
                <span>
                  <strong>450+</strong> Machines Installed
                </span>
                <span>
                  <strong>Vasai East</strong>, Mumbai
                </span>
              </div>
            </div>

            <aside className="seo-hub-hero-visual" aria-label="Featured solution visual">
              {linkedMachines[0] ? (
                <div className="seo-hub-hero-card">
                  <div className="seo-hub-hero-card__media">
                    <img
                      src={linkedMachines[0].image}
                      alt={`Usha Machine Tools ${linkedMachines[0].code} ${linkedMachines[0].categoryLabel}`}
                    />
                  </div>
                  <div className="seo-hub-hero-card__foot">
                    <div>
                      <span className="seo-hub-hero-card__label">
                        {linkedMachines[0].categoryLabel}
                      </span>
                      <strong>{linkedMachines[0].code}</strong>
                    </div>
                    <span className="seo-speed-pill">
                      {linkedMachines[0].speedBadge}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="seo-hub-hero-card">
                  <div className="seo-hub-hero-card__media seo-hub-hero-card__media--photo">
                    <img
                      src="/assets/about-team-group.jpg"
                      alt="Usha Machine Tools and FAGU Packaging India team"
                    />
                  </div>
                  <div className="seo-hub-hero-card__foot">
                    <div>
                      <span className="seo-hub-hero-card__label">
                        Manufacturing HQ · Vasai East
                      </span>
                      <strong>Usha Machine Tools</strong>
                    </div>
                    <span className="seo-speed-pill">Est. 1984</span>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: '2rem' }}>
          {page.sections?.map((sec) => {
            const hasBullets = Array.isArray(sec.bullets) && sec.bullets.length > 0;

            return (
              <div
                key={sec.heading}
                className={`seo-hub-card ${
                  hasBullets ? 'seo-hub-card--stages' : 'seo-hub-card--callout'
                }`}
              >
                <div className="seo-hub-card__head">
                  <div>
                    <h2 className="seo-hub-card__h2">{sec.heading}</h2>
                    <p className="seo-hub-card__body">{sec.body}</p>
                  </div>

                  {!hasBullets && (
                    <button
                      type="button"
                      className="btn btn--outline btn--sm seo-hub-card__cta"
                      onClick={() => onRequestQuote(page.breadcrumbLabel)}
                    >
                      <span>Get Expert Advice</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {hasBullets && (
                  <div className="seo-stage-grid">
                    {sec.bullets.map((b, bIdx) => {
                      const match = b.match(/^(Stage\s*\d+)\s*:\s*(.*)$/i);
                      const badge = match ? match[1] : `0${bIdx + 1}`;
                      const text = match ? match[2] : b;
                      return (
                        <article key={b} className="seo-stage-card">
                          <div className="seo-stage-card__top">
                            <span className="seo-stage-card__badge">{badge}</span>
                            <CheckCircle2 size={16} aria-hidden="true" />
                          </div>
                          <p className="seo-stage-card__text">{text}</p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {linkedMachines.length > 0 && (
            <div className="seo-models-section">
              <div className="seo-models-section__head">
                <div>
                  <span className="eyebrow" style={{ marginBottom: '0.3rem' }}>
                    Machine Lineup
                  </span>
                  <h2 className="seo-hub-section-title" style={{ marginBottom: 0 }}>
                    Engineered Usha Machine Tools Models
                  </h2>
                </div>
                <span className="seo-models-count">
                  {linkedMachines.length} {linkedMachines.length === 1 ? 'Model' : 'Models'}
                </span>
              </div>

              <div
                className={`seo-machine-grid seo-machine-grid--${
                  linkedMachines.length <= 3 ? linkedMachines.length : 4
                }`}
              >
                {linkedMachines.map((m) => (
                  <article
                    key={m.id}
                    className={`seo-machine-card ${
                      linkedMachines.length === 1 ? 'seo-machine-card--single' : ''
                    }`}
                  >
                    <div
                      className="seo-machine-card__media"
                      onClick={() => onOpenMachinePage(m.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <img
                        src={m.image}
                        alt={`Usha Machine Tools ${m.code} ${m.categoryLabel}`}
                        loading="lazy"
                      />
                    </div>
                    <div className="seo-machine-card__body">
                      <div className="seo-machine-card__meta">
                        <span className="seo-machine-card__code">{m.categoryLabel}</span>
                        <span className="seo-speed-pill">{m.speedBadge}</span>
                      </div>
                      <h3>{m.name}</h3>
                      <p>{m.tagline}</p>

                      {linkedMachines.length <= 2 && Array.isArray(m.highlights) && (
                        <ul className="seo-machine-card__highlights">
                          {m.highlights.slice(0, 3).map((item) => (
                            <li key={item}>
                              <CheckCircle2 size={14} aria-hidden="true" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="seo-machine-card__actions">
                        <button
                          type="button"
                          className="btn btn--dark btn--xs seo-machine-card__btn-main"
                          onClick={() => onOpenMachinePage(m.id)}
                        >
                          <span>View Specs</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--xs"
                          onClick={() => onRequestQuote(m.name)}
                        >
                          Quote
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {(page.route === '/packaging-machine-manufacturer-mumbai' ||
            page.route === '/packaging-machine-manufacturer-vasai') && (
            <div className="seo-map-card">
              <div className="seo-map-card__info">
                <span className="eyebrow">Factory Location · Vasai East, Mumbai</span>
                <h2>Visit Usha Machine Tools for a Live Machine Demo</h2>
                <p>
                  Gala No. 1C, Building No. 3, Rajprabha Landmark Ind. Estate, Sativali Road,
                  Bhoidapada, Vasai East, Maharashtra 401208 · Open Mon–Sat, 8:30 AM – 7:00 PM.
                </p>
                <a
                  href={GMB_MAP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary btn--sm"
                >
                  <MapPin size={16} aria-hidden="true" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
              <div className="seo-map-card__embed">
                <iframe
                  title="Usha Machine Tools Factory Location Map — Vasai East, Mumbai"
                  src={GMB_MAP_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {visibleFaqs.length > 0 && (
            <div className="seo-faq-block">
              <div className="seo-faq-block__head">
                <div>
                  <span className="eyebrow">Questions &amp; Answers</span>
                  <h2 className="seo-hub-section-title" style={{ marginBottom: 0 }}>
                    Frequently Asked Questions
                  </h2>
                </div>
                {page.isFaqPage && (
                  <div className="seo-faq-filters" role="tablist" aria-label="Filter FAQs">
                    {faqCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={faqCategory === cat}
                        className={`seo-faq-chip ${faqCategory === cat ? 'is-active' : ''}`}
                        onClick={() => {
                          setFaqCategory(cat);
                          setOpenFaqIdx(0);
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="seo-faq-list">
                {visibleFaqs.map((faq, idx) => {
                  const isOpen = page.isFaqPage ? true : openFaqIdx === idx;
                  return (
                    <div key={faq.question} className="seo-faq-item">
                      <button
                        type="button"
                        className="seo-faq-item__q"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenFaqIdx((prev) => (prev === idx ? -1 : idx))
                        }
                      >
                        <span>{faq.question}</span>
                        {!page.isFaqPage && (
                          <ChevronDown
                            size={18}
                            aria-hidden="true"
                            style={{
                              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                              transition: 'transform 0.16s ease',
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </button>
                      {isOpen && <p className="seo-faq-item__a">{faq.answer}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {page.relatedLinks?.length > 0 && (
            <div className="seo-related-strip">
              <div className="seo-related-strip__label">Explore Related Solutions</div>
              <div className="seo-related-strip__links">
                {page.relatedLinks.map((link) => (
                  <a
                    key={link.path}
                    href={link.path}
                    className="btn btn--outline btn--sm"
                    onClick={(e) => {
                      if (!link.path.startsWith('/#')) {
                        e.preventDefault();
                        onNavigatePath(link.path);
                      }
                    }}
                  >
                    <span>{link.label}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
