import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, SlidersHorizontal } from 'lucide-react';

const SPOTLIGHT_IDS = ['uns-1200', 'fz-330-1', 'sbm-4', 'sor-1'];

export default function HeroSpotlight({ machines, onInspectMachine, onRequestQuote }) {
  const slides = SPOTLIGHT_IDS.map((id) => machines.find((m) => m.id === id)).filter(Boolean);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || prefersReduced || slides.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length]);

  const active = slides[index] ?? machines[0];
  if (!active) return null;

  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <div>
          <span className="eyebrow">Packaging Machine Manufacturer Since 1984 · 450+ Machines Installed</span>
          <h1 className="hero-title">
            Usha Machine Tools —{' '}
            <span className="hero-title__accent">
              Packaging Machine Manufacturer in Vasai, Mumbai
            </span>
          </h1>
          <p className="hero-copy">
            Usha Machine Tools is a packaging machine manufacturer in Vasai East, Mumbai since
            1984. We engineer Linear Bottle Unscramblers (UNS-750, UNS-1200, UNS-1500), Jar
            Unscramblers (UNJ-300), Vision Orientation Systems (SOR-1, SOR-2), String Folding
            Machines (SFM-240, SFM-330), Soap Billeting Machines (SBM-2 to SBM-6), and Custom
            Conveyors tailored to your production floor.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onRequestQuote(active.name)}
            >
              <span>Request a Quote</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a href="#bottle-unscrambler" className="btn btn--outline-light">
              <SlidersHorizontal size={17} aria-hidden="true" />
              <span>Explore Machinery</span>
            </a>
          </div>

          <div className="hero-kpis" aria-label="Key performance highlights">
            <div>
              <div className="kpi-card__value">350+ BPM</div>
              <div className="kpi-card__label">Linear Bottle Un-Scrambling</div>
            </div>
            <div>
              <div className="kpi-card__value">330 PPM</div>
              <div className="kpi-card__label">Servo Z/V String Folding</div>
            </div>
            <div>
              <div className="kpi-card__value">510 TPM</div>
              <div className="kpi-card__label">6-Lane Soap Billeting</div>
            </div>
            <div>
              <div className="kpi-card__value">35+ Yrs</div>
              <div className="kpi-card__label">Automation Engineering</div>
            </div>
          </div>
        </div>

        <aside className="spotlight-card" aria-label="Interactive Machinery Spotlight">
          <div className="spotlight-card__top">
            <span className="spotlight-card__code">
              {active.code} · {active.categoryLabel}
            </span>
            <div className="spotlight-card__controls">
              <button
                type="button"
                className="icon-btn"
                aria-label="Previous machine"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + slides.length) % slides.length)
                }
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label={isPlaying ? 'Pause automatic rotation' : 'Play automatic rotation'}
                onClick={() => setIsPlaying((prev) => !prev)}
              >
                {isPlaying ? (
                  <Pause size={14} aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Next machine"
                onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="spotlight-card__media">
            <img
              src={active.image}
              alt={`Usha Machine Tools ${active.code} ${active.categoryLabel}`}
            />
            <span className="spotlight-card__speed">{active.speedBadge}</span>
          </div>

          <div className="spotlight-card__body">
            <h2 className="spotlight-card__title">{active.name}</h2>
            <p className="spotlight-card__desc">{active.tagline}</p>

            <div
              className="spotlight-tabs"
              role="tablist"
              aria-label="Select featured machine"
              style={{ marginBottom: '0.9rem' }}
            >
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  className="spotlight-tab"
                  aria-selected={idx === index}
                  onClick={() => {
                    setIndex(idx);
                    setIsPlaying(false);
                  }}
                >
                  {slide.code}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--dark btn--sm"
                onClick={() => onInspectMachine(active)}
              >
                View Technical Specs
              </button>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => onRequestQuote(active.name)}
              >
                Quote {active.code}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
