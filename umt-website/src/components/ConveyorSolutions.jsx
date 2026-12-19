import { ArrowRight, Check } from 'lucide-react';

export default function ConveyorSolutions({
  conveyors,
  selectedConveyorId,
  onSelectConveyor,
  onRequestQuote,
}) {
  if (!conveyors || conveyors.length === 0) return null;

  const active =
    conveyors.find((item) => item.id === selectedConveyorId) ?? conveyors[0];

  return (
    <section id="conveyors" className="section">
      <div className="container">
        <span className="eyebrow">Material Handling &amp; Line Integration</span>
        <h2 className="section-heading">Conveyor Solution</h2>
        <p className="section-lead">
          Custom-built Air, Vacuum, Roller, Slat, and Belt conveyors designed to synchronize
          Un-Scramblers, fillers, labelers, and end-of-line packaging equipment.
        </p>

        <div className="explorer-controls" style={{ marginBottom: '1.5rem' }}>
          <div className="tablist-scroller" role="tablist" aria-label="Conveyor types">
            {conveyors.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                className="filter-tab"
                aria-selected={active.id === item.id}
                onClick={() => onSelectConveyor(item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>

        {/* Active Spotlight Detail */}
        <div className="about-grid conveyor-spotlight-box">
          <div className="conveyor-spotlight-media">
            <img src={active.image} alt={active.name} />
          </div>

          <div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--umt-red)',
                textTransform: 'uppercase',
              }}
            >
              FAGU Conveyor Systems
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.65rem',
                margin: '0.3rem 0 0.75rem',
              }}
            >
              {active.name}
            </h3>
            <p style={{ color: 'var(--umt-ink-muted)', marginTop: 0, marginBottom: '1.15rem' }}>
              {active.description}
            </p>

            <div style={{ marginBottom: '1.35rem' }}>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  marginBottom: '0.5rem',
                  color: 'var(--umt-charcoal)',
                }}
              >
                Available Configurations:
              </div>
              <div className="chip-row" style={{ marginBottom: 0 }}>
                {active.variants.map((variant) => (
                  <span key={variant} className="chip">
                    {variant}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onRequestQuote(active.name)}
            >
              <span>Request Quote for {active.name}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Wider, Rich Conveyor Cards Grid */}
        <div className="conveyor-cards-grid">
          {conveyors.map((item, idx) => {
            const isSelected = active.id === item.id;
            const num = String(idx + 1).padStart(2, '0');
            return (
              <article
                key={item.id}
                className={`conveyor-card ${isSelected ? 'conveyor-card--active' : ''}`}
              >
                <button
                  type="button"
                  className="conveyor-card__media machine-card__media-btn"
                  onClick={() => onSelectConveyor(item.id)}
                  aria-label={`Select ${item.name}`}
                >
                  <span className="conveyor-card__num">{num}</span>
                  {isSelected && (
                    <span className="conveyor-card__selected">
                      <Check size={13} aria-hidden="true" />
                      <span>Selected</span>
                    </span>
                  )}
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <span className="card-inspect-hint" aria-hidden="true">
                    View Conveyor
                  </span>
                </button>

                <div className="conveyor-card__body">
                  <div className="machine-card__category">Conveyor Solution</div>
                  <h3 className="conveyor-card__title">{item.name}</h3>
                  <p className="conveyor-card__desc">{item.description}</p>

                  <div className="chip-row" style={{ marginBottom: '1rem' }}>
                    {item.variants.map((v) => (
                      <span key={v} className="chip">
                        {v}
                      </span>
                    ))}
                  </div>

                  <div className="machine-card__actions">
                    <button
                      type="button"
                      className="btn btn--primary btn--xs machine-card__quote-btn"
                      onClick={() => onRequestQuote(item.name)}
                    >
                      <span>Get Quote</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
