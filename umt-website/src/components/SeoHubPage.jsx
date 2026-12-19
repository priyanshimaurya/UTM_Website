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

          <div style={{ maxWidth: '72ch', marginTop: '1.5rem' }}>
            <span className="eyebrow">{page.eyebrow}</span>
            <h1 className="hero-title" style={{ fontSize: 'clamp(1.75rem, 3.3vw, 2.55rem)' }}>
              {page.h1}
            </h1>
            <p className="hero-copy">{page.intro}</p>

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
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: '2.25rem' }}>
          {page.sections?.map((sec) => (
            <div key={sec.heading} className="pillar-card seo-hub-card">
              <h2 className="seo-hub-card__h2">{sec.heading}</h2>
              <p className="seo-hub-card__body">{sec.body}</p>
              {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                <ul className="seo-hub-bullets">
                  {sec.bullets.map((b) => (
                    <li key={b}>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {page.comparisonTable && (
            <div className="seo-table-wrap">
              <h2 className="seo-hub-section-title">{page.comparisonTable.caption}</h2>
              <div className="table-scroll">
                <table className="seo-comparison-table">
                  <thead>
                    <tr>
                      {page.comparisonTable.headers.map((head) => (
                        <th key={head} scope="col">
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {page.comparisonTable.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className={cIdx === 0 ? 'seo-table-strong' : undefined}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {linkedMachines.length > 0 && (
            <div>
              <h2 className="seo-hub-section-title">Engineered Usha Machine Tools Models</h2>
              <div className="seo-machine-grid">
                {linkedMachines.map((m) => (
                  <article key={m.id} className="seo-machine-card">
                    <div className="seo-machine-card__media">
                      <img
                        src={m.image}
                        alt={`Usha Machine Tools ${m.code} ${m.categoryLabel}`}
                        loading="lazy"
                      />
                      <span className="spotlight-card__speed">{m.speedBadge}</span>
                    </div>
                    <div className="seo-machine-card__body">
                      <span className="seo-machine-card__code">{m.code}</span>
                      <h3>{m.name}</h3>
                      <p>{m.tagline}</p>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                        <button
                          type="button"
                          className="btn btn--dark btn--xs"
                          onClick={() => onOpenMachinePage(m.id)}
                        >
                          <span>View Specifications</span>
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
