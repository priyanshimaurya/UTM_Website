import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
} from 'lucide-react';
import { getYouTubeEmbedUrl } from '../utils/youtube.js';

export default function MachineDetailPage({
  machine,
  siblingMachines,
  onBackHome,
  onOpenMachinePage,
  onRequestQuote,
}) {
  if (!machine) return null;

  return (
    <main className="machine-page-main">
      <section className="machine-page-hero">
        <div className="container">
          <div className="machine-page-crumbs">
            <a
              href="/"
              className="btn btn--outline-light btn--xs"
              onClick={(e) => {
                e.preventDefault();
                onBackHome('packaging-solutions');
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Packaging Solutions</span>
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
              <a
                href="/#packaging-solutions"
                onClick={(e) => {
                  e.preventDefault();
                  onBackHome('packaging-solutions');
                }}
              >
                {machine.categoryLabel}
              </a>
              <span aria-hidden="true">/</span>
              <strong aria-current="page">{machine.name}</strong>
            </nav>
          </div>

          <div className="hero-grid" style={{ marginTop: '1.5rem' }}>
            <div>
              <span className="eyebrow">
                {machine.code} · {machine.speedBadge}
              </span>
              <h1 className="hero-title" style={{ fontSize: 'clamp(1.75rem, 3.3vw, 2.65rem)' }}>
                {machine.name}
              </h1>
              <p className="hero-copy">{machine.description}</p>

              <div className="hero-actions" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => onRequestQuote(machine.name)}
                >
                  <span>Request Quote for {machine.code}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                {machine.videoUrl && (
                  <a
                    href={machine.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--outline-light"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                    <span>Watch on YouTube</span>
                  </a>
                )}
              </div>
            </div>

            <div className="machine-page-hero-media">
              <img
                src={machine.image}
                alt={`Usha Machine Tools ${machine.code} ${machine.categoryLabel}`}
              />
              <span className="spotlight-card__speed">{machine.speedBadge}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: '2.25rem' }}>
          <div className="machine-page-two-col">
            <div className="pillar-card">
              <h3>Key Engineering Highlights</h3>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: '0.75rem 0 0',
                  display: 'grid',
                  gap: '0.6rem',
                }}
              >
                {machine.highlights.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                      fontSize: '0.93rem',
                    }}
                  >
                    <CheckCircle2
                      size={16}
                      aria-hidden="true"
                      style={{ color: 'var(--umt-red)', flexShrink: 0, marginTop: '3px' }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pillar-card">
              <h3>Supported Container Formats &amp; Brochures</h3>
              <div className="chip-row" style={{ marginTop: '0.75rem', marginBottom: '1.25rem' }}>
                {machine.formats.map((fmt) => (
                  <span key={fmt} className="chip">
                    {fmt}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                {machine.brochures.map((pdf) => (
                  <a
                    key={pdf.slug}
                    href={`/brochures/${pdf.slug}.pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--outline btn--sm"
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>{pdf.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {machine.videoUrl && (
            <div className="video-demo-card">
              <div className="video-frame-wrap video-frame-wrap--light">
                <iframe
                  src={getYouTubeEmbedUrl(machine.videoUrl)}
                  title={`${machine.name} working video`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              <div className="video-demo-card__info">
                <span className="eyebrow" style={{ marginBottom: '0.35rem' }}>
                  Working Demonstration
                </span>
                <h2 className="section-heading" style={{ fontSize: 'clamp(1.25rem, 2vw, 1.55rem)', marginBottom: '0.5rem' }}>
                  {machine.name} Working Video
                </h2>
                <p style={{ margin: '0 0 1rem', fontSize: '0.92rem', color: 'var(--umt-ink-muted)', lineHeight: 1.6 }}>
                  {machine.tagline} Watch live container handling and smooth line transfer at{' '}
                  {machine.speedBadge.replace(/^Up to /, 'up to ')}.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <a
                    href={machine.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--outline btn--sm"
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    <span>Watch on YouTube</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => onRequestQuote(machine.name, machine.speedBadge)}
                  >
                    <span>Book Sample Trial / Quote</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {machine.workPrinciple && (
            <div>
              <span className="eyebrow">Process Flow</span>
              <h2 className="section-heading" style={{ fontSize: '1.55rem' }}>
                Work Principle of UMT Rotary Bottle Un-Scrambler
              </h2>
              <div className="process-grid" style={{ marginTop: '1rem' }}>
                {machine.workPrinciple.map((stage) => (
                  <div key={stage.stage} className="pillar-card">
                    <div className="process-step__num">{stage.stage}</div>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>{stage.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="eyebrow">Datasheet</span>
            <h2 className="section-heading" style={{ fontSize: '1.55rem' }}>
              Technical Specifications
            </h2>
            <div className="kv-grid">
              {Object.entries(machine.specs).map(([k, v]) => (
                <div key={k} className="kv-item">
                  <div className="kv-item__k">{k}</div>
                  <div className="kv-item__v">{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="eyebrow">Components &amp; Safety</span>
            <h2 className="section-heading" style={{ fontSize: '1.55rem' }}>
              Electrical, Pneumatic &amp; Automation Build
            </h2>
            <div className="kv-grid">
              {Object.entries(machine.electrical).map(([k, v]) => (
                <div key={k} className="kv-item">
                  <div className="kv-item__k">{k}</div>
                  <div className="kv-item__v">{v}</div>
                </div>
              ))}
            </div>
          </div>

          {siblingMachines && siblingMachines.length > 1 && (
            <div className="machine-page-siblings">
              <div className="machine-page-siblings__label">
                Explore Related Models
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                {siblingMachines.map((sib) => {
                  const isCurrent = sib.id === machine.id;
                  return (
                    <a
                      key={sib.id}
                      href={`/machine/${sib.id}`}
                      className={`btn btn--xs ${isCurrent ? 'btn--primary' : 'btn--outline'}`}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenMachinePage(sib.id);
                      }}
                    >
                      {sib.name}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
