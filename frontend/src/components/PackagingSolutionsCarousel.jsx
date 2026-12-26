import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const SOLUTIONS = [
  {
    id: 'unscramblers',
    step: '01',
    tabLabel: 'Bottle Un-Scramblers',
    title: 'Linear & Rotary Bottle Un-Scrambler',
    shortLabel: '15 ml to 5 L bottles & jars',
    speedLabel: 'Up to 350 BPM',
    image: '/assets/uns-1200.webp',
    alt: 'Usha Machine Tools Linear Bottle Un-Scrambler machine',
    hubPath: '/linear-bottle-unscrambler',
    paragraphs: [
      'Automatic bottle and jar sorting systems engineered to orient random containers gently and feed them smoothly into your filling line — minimizing manual handling and boosting line uptime.',
      'Available in compact, high-speed, inverted ionized airjet cleaning, heavy-duty jerry can, jar, and rotary disc configurations tailored to your container formats.',
    ],
    models: [
      { id: 'uns-750', label: 'UNS-750' },
      { id: 'uns-1200', label: 'UNS-1200' },
      { id: 'uns-1200-ionized', label: 'UNS-1200 Ionized' },
      { id: 'uns-1500', label: 'UNS-1500' },
      { id: 'unj-300', label: 'UNJ-300' },
      { id: 'rotary-bottle-unscrambler', label: 'Rotary' },
    ],
  },
  {
    id: 'folding',
    step: '02',
    tabLabel: 'String Folding',
    title: 'String Folding Machine',
    shortLabel: 'Servo Z/V sachet folding',
    speedLabel: 'Up to 330 PPM',
    image: '/assets/sfm-330.webp',
    alt: 'Usha Machine Tools String Folding Machine for sachet strings',
    hubPath: '/string-folding-machine',
    paragraphs: [
      'High-speed servo-operated sachet string folding systems that automatically inspect, Z-fold, and collate flat or spouted sachet strings for effortless secondary packing.',
      'Built for smooth integration with upstream flow-wrap or FFS lines with recipe-driven matrix changeovers and dependable safety guarding.',
    ],
    models: [
      { id: 'fz-240-1', label: 'SFM-240' },
      { id: 'fz-330-1', label: 'SFM-330' },
    ],
  },
  {
    id: 'billeting',
    step: '03',
    tabLabel: 'Soap Billeting',
    title: 'Soap Billeting Machine',
    shortLabel: '2 to 6 lane soap cutting',
    speedLabel: 'Up to 510 TPM',
    image: '/assets/sbm-series.jpg',
    alt: 'Usha Machine Tools Soap Billeting Machine',
    hubPath: '/soap-billeting-machine',
    paragraphs: [
      'Precision multi-lane billeting machines designed for glycerin and transparent soap bars, using synchronized flying-shear servo motion for clean, consistent cuts.',
      'Available in 2, 3, 4, and 6 lane configurations to match plant output requirements while interlocking seamlessly with in-line stamping systems.',
    ],
    models: [
      { id: 'sbm-2', label: 'SBM-2' },
      { id: 'sbm-3', label: 'SBM-3' },
      { id: 'sbm-4', label: 'SBM-4' },
      { id: 'sbm-6', label: 'SBM-6' },
    ],
  },
  {
    id: 'orientation',
    step: '04',
    tabLabel: 'Vision Orientation',
    title: 'Vision Based Orientation Solution',
    shortLabel: 'Asymmetrical 180° orientation',
    speedLabel: 'Up to 250+ BPM',
    image: '/assets/sor-1.webp',
    alt: 'Usha Machine Tools Vision Based Bottle Orientation System',
    hubPath: '/vision-based-orientation-solutions',
    paragraphs: [
      'Camera-guided orientation systems built for asymmetrical and off-centre neck containers — verifying each bottle’s facing and rotating it accurately before filling or labeling.',
      'Pairs smoothly with linear bottle unscramblers and includes automatic rejection of toppled or misaligned containers to keep your line running uninterrupted.',
    ],
    models: [{ id: 'sor-1', label: 'SOR-1' }],
  },
];

export default function PackagingSolutionsCarousel({
  onNavigatePath,
  onOpenMachinePage,
  onRequestQuote,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = SOLUTIONS[activeIdx];

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + SOLUTIONS.length) % SOLUTIONS.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % SOLUTIONS.length);
  };

  return (
    <section id="packaging-solutions" className="section">
      <div className="container">
        <div className="section-header-center reveal-on-scroll">
          <span className="eyebrow">Core Machinery</span>
          <h2 className="section-heading">Packaging Solutions</h2>
          <p className="section-lead">
            Explore our four flagship machinery lines. Select any model or solution below
            to view detailed technical specifications, layout drawings, and demo videos.
          </p>
        </div>

        {/* Clean Category Tabs */}
        <div className="solutions-tabs" role="tablist" aria-label="Packaging solution categories">
          {SOLUTIONS.map((sol, idx) => (
            <button
              key={sol.id}
              type="button"
              role="tab"
              aria-selected={activeIdx === idx}
              className="solution-tab"
              onClick={() => setActiveIdx(idx)}
            >
              {sol.tabLabel}
            </button>
          ))}
        </div>

        {/* Clean Horizontal Showcase Card */}
        <div key={current.id} className="solution-slide-card slide-fade-in" role="tabpanel">
          <div className="solution-slide__media">
            <img src={current.image} alt={current.alt} className="media-fade-in" />
          </div>

          <div className="solution-slide__content">
            <div className="solution-slide__meta">
              <span className="solution-slide__step">Solution {current.step}</span>
              <span className="solution-slide__speed">{current.speedLabel}</span>
            </div>

            <h3 className="solution-slide__title">{current.title}</h3>

            {current.paragraphs.map((para) => (
              <p key={para} className="solution-slide__desc">
                {para}
              </p>
            ))}

            <div className="solution-models-row" aria-label={`${current.title} models`}>
              <span className="solution-models-label">Models &amp; Specs:</span>
              {current.models.map((m) => (
                <a
                  key={m.id}
                  href={`/machine/${m.id}`}
                  className="model-link-pill"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenMachinePage(m.id);
                  }}
                >
                  <span>{m.label}</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </a>
              ))}
            </div>

            <div className="solution-slide__actions">
              <a
                href={current.hubPath}
                className="btn btn--primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePath(current.hubPath);
                }}
              >
                <span>Learn More</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => onRequestQuote(current.title)}
              >
                Request Quote
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Previous / Dots / Next Controls */}
        <div className="solution-nav-bar">
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous packaging solution"
            onClick={handlePrev}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>

          <div className="hero-dots" aria-label="Solution slide indicator">
            {SOLUTIONS.map((sol, idx) => (
              <button
                key={sol.id}
                type="button"
                className="hero-dot"
                aria-label={`View ${sol.title}`}
                aria-selected={activeIdx === idx}
                onClick={() => setActiveIdx(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label="Next packaging solution"
            onClick={handleNext}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Clean 4-Card Quick Selector Row */}
        <div className="solutions-overview-grid" aria-label="Quick overview of all solutions">
          {SOLUTIONS.map((sol, idx) => (
            <button
              key={sol.id}
              type="button"
              className={`solution-mini-card ${
                activeIdx === idx ? 'solution-mini-card--active' : ''
              }`}
              onClick={() => setActiveIdx(idx)}
            >
              <div className="solution-mini-card__img">
                <img src={sol.image} alt="" aria-hidden="true" loading="lazy" />
              </div>
              <div>
                <h4 className="solution-mini-card__title">{sol.tabLabel}</h4>
                <p className="solution-mini-card__sub">
                  {sol.shortLabel} · {sol.speedLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
