import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Download, Pause, Play } from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'uns-1200',
    category: 'Bottle Handling',
    title: 'Linear Bottle Un-Scrambler',
    image: '/assets/uns-1200.webp',
    alt: 'Usha Machine Tools Linear Bottle Un-Scrambler machine',
  },
  {
    id: 'fz-330-1',
    category: 'Sachet Packaging',
    title: 'String Folding Machine',
    image: '/assets/sfm-330.webp',
    alt: 'Usha Machine Tools String Folding Machine for sachet strings',
  },
  {
    id: 'sbm-4',
    category: 'Soap Manufacturing',
    title: 'Soap Billeting Machine',
    image: '/assets/sbm-series.jpg',
    alt: 'Usha Machine Tools Soap Billeting Machine',
  },
  {
    id: 'sor-1',
    category: 'Vision Automation',
    title: 'Vision Based Bottle Orientation',
    image: '/assets/sor-1.webp',
    alt: 'Usha Machine Tools Vision Based Bottle Orientation System',
  },
];

export default function HeroSpotlight({ onNavigateSection, onOpenMachinePage }) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || prefersReduced) return undefined;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const active = HERO_SLIDES[index];

  return (
    <section id="home" className="hero-clean">
      <div className="container hero-clean__grid">
        <div className="hero-intro-anim">
          <div className="hero-clean__badge hero-anim-item" style={{ '--delay': '0ms' }}>
            <span className="hero-clean__badge-dot" aria-hidden="true" />
            <span>Usha Machine Tools · Since 1984</span>
          </div>

          <h1 className="hero-clean__title hero-anim-item" style={{ '--delay': '80ms' }}>
            Tailored Packaging{' '}
            <span className="hero-clean__accent">Solutions</span> Built for Modern
            Production Lines
          </h1>

          <p className="hero-clean__lead hero-anim-item" style={{ '--delay': '160ms' }}>
            End-to-end packaging machinery engineered in Vasai East, Mumbai — delivering
            reliable bottle unscramblers, string folding, soap billeting, vision
            orientation, and custom conveyor lines for leading brands worldwide.
          </p>

          <div className="hero-clean__actions hero-anim-item" style={{ '--delay': '240ms' }}>
            <a
              href="#packaging-solutions"
              className="btn btn--primary btn--animated"
              onClick={(e) => {
                if (onNavigateSection) {
                  e.preventDefault();
                  onNavigateSection('packaging-solutions');
                }
              }}
            >
              <span>Packaging Solutions</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>

            <a
              href="/brochures/company-profile.pdf"
              target="_blank"
              rel="noreferrer"
              className="btn btn--outline"
            >
              <Download size={16} aria-hidden="true" />
              <span>Company Profile</span>
            </a>

            <a
              href="#videos"
              className="btn btn--dark"
              onClick={(e) => {
                if (onNavigateSection) {
                  e.preventDefault();
                  onNavigateSection('videos');
                }
              }}
            >
              <Play size={15} aria-hidden="true" />
              <span>Watch Videos</span>
            </a>
          </div>

          <div
            className="hero-clean__trust hero-anim-item"
            style={{ '--delay': '320ms' }}
            aria-label="Brand highlights"
          >
            <span>
              <strong>450+</strong> Machines Installed
            </span>
            <span>
              <strong>40+ Years</strong> Heritage &amp; Expertise
            </span>
            <span>
              <strong>Vasai East</strong>, Mumbai
            </span>
          </div>
        </div>

        <aside
          className="hero-showcase hero-anim-item"
          style={{ '--delay': '140ms' }}
          aria-label="Featured packaging machines"
        >
          <div className="hero-showcase__media">
            <img
              key={active.id}
              src={active.image}
              alt={active.alt}
              className="media-fade-in"
              style={{ cursor: onOpenMachinePage ? 'pointer' : 'default' }}
              onClick={() => onOpenMachinePage && onOpenMachinePage(active.id)}
            />
          </div>

          <div className="hero-showcase__footer">
            <div>
              <div className="hero-showcase__category">{active.category}</div>
              <h2 className="hero-showcase__title">{active.title}</h2>
            </div>

            <div className="hero-showcase__controls">
              <button
                type="button"
                className="icon-btn"
                aria-label="Previous featured machine"
                onClick={() => {
                  setIsPlaying(false);
                  setIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
                }}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="icon-btn"
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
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
                aria-label="Next featured machine"
                onClick={() => {
                  setIsPlaying(false);
                  setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
                }}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="hero-showcase__dots-bar">
            <div className="hero-dots" role="tablist" aria-label="Hero machine slides">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  className="hero-dot"
                  aria-label={`Show ${slide.title}`}
                  aria-selected={idx === index}
                  onClick={() => {
                    setIsPlaying(false);
                    setIndex(idx);
                  }}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
