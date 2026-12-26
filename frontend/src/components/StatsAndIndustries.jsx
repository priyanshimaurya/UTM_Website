import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Beaker,
  Cog,
  CupSoda,
  Droplet,
  Gauge,
  Home,
  Layers,
  Pill,
  Sparkles,
  Users,
  Wine,
} from 'lucide-react';

const STATS = [
  {
    icon: Award,
    target: 40,
    suffix: '+',
    label: 'Years of Heritage',
    sub: 'Founded in 1984',
  },
  {
    icon: Users,
    target: 35,
    suffix: '+',
    label: 'Years of Experience',
    sub: 'Packaging Automation',
  },
  {
    icon: Gauge,
    target: 350,
    suffix: '+',
    label: 'Bottles Per Minute',
    sub: 'Peak Un-Scrambling Speed',
  },
  {
    icon: Cog,
    target: 450,
    suffix: '+',
    label: 'Machines Installed',
    sub: 'India & Global Plants',
  },
];

const INDUSTRIES = [
  { icon: Sparkles, label: 'Personal Care' },
  { icon: Pill, label: 'Pharmaceutical' },
  { icon: Wine, label: 'Liquor & Spirits' },
  { icon: CupSoda, label: 'Beverages' },
  { icon: Droplet, label: 'Automotive Oil' },
  { icon: Home, label: 'Home Care' },
  { icon: Beaker, label: 'Adhesives' },
  { icon: Layers, label: 'Others' },
];

function AnimatedStatValue({ target, suffix, started }) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!started) return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return undefined;
    }

    const duration = 1100;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setDisplay(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [started, target]);

  return (
    <div className="stat-card__value">
      {display}
      {suffix}
    </div>
  );
}

export default function StatsAndIndustries() {
  const statsRef = useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Company Overview & Eye-Catchy Animated Stats */}
      <section className="section">
        <div className="container">
          <div className="intro-statement reveal-on-scroll">
            <span className="eyebrow">Who We Are</span>
            <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: '1rem' }}>
              End-to-End Packaging Automation Partner
            </h2>
            <p style={{ margin: 0 }}>
              <strong>Usha Machine Tools</strong> (with{' '}
              <strong>FAGU Packaging India Pvt. Ltd.</strong>) delivers tailored packaging
              solutions trusted by industry leaders including{' '}
              <strong>Hindustan Unilever Ltd</strong>, <strong>Nestlé</strong>,{' '}
              <strong>DIAGEO</strong>, and <strong>Dabur</strong>. Backed by decades of
              precision engineering, we combine consultation, customization, manufacturing,
              and dependable after-sales support under one roof.
            </p>
          </div>

          <div
            ref={statsRef}
            className="stats-grid reveal-on-scroll"
            aria-label="Company key milestones"
          >
            {STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <article key={stat.label} className="stat-card">
                  <div className="stat-card__icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <AnimatedStatValue
                    target={stat.target}
                    suffix={stat.suffix}
                    started={statsVisible}
                  />
                  <div className="stat-card__rule" aria-hidden="true" />
                  <div className="stat-card__label">{stat.label}</div>
                  <div className="stat-card__sub">{stat.sub}</div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Industries We Cater To */}
      <section id="industries" className="section section--alt">
        <div className="container industries-layout">
          <div className="industries-copy reveal-on-scroll">
            <span className="eyebrow">Sector Expertise</span>
            <h2 className="section-heading">Industries We Cater To</h2>
            <p>
              We design and manufacture reliable automation equipment across{' '}
              <strong>Primary</strong>, <strong>Secondary</strong>, and{' '}
              <strong>End-of-Line</strong> packaging operations — adapting each system to
              your container shape, material, and line speed.
            </p>
            <p style={{ marginBottom: 0 }}>
              Whether handling delicate pharmaceutical bottles, high-speed FMCG sachets,
              lubricant jerry cans, or transparent soap bars, our solutions integrate
              cleanly into modern production floors.
            </p>
          </div>

          <div className="industries-grid reveal-on-scroll" aria-label="Industries served">
            {INDUSTRIES.map((ind) => {
              const Icon = ind.icon;
              return (
                <article key={ind.label} className="industry-card">
                  <span className="industry-card__icon" aria-hidden="true">
                    <Icon size={21} />
                  </span>
                  <span className="industry-card__label">{ind.label}</span>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
