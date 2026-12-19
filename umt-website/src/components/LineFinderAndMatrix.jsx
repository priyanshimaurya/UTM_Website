import { useId, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  FileText,
  Gauge,
  Sliders,
  Sparkles,
} from 'lucide-react';

const APPLICATIONS = [
  {
    id: 'bottles-compact',
    short: 'Small Bottles',
    label: 'Small Bottles (up to 135 mm height)',
    unit: 'BPM',
    min: 80,
    max: 350,
    defaultSpeed: 220,
  },
  {
    id: 'bottles-mid',
    short: 'Standard Bottles (15ml–1L)',
    label: 'Standard Bottles (15 ml – 1 L, up to 270 mm)',
    unit: 'BPM',
    min: 100,
    max: 350,
    defaultSpeed: 300,
  },
  {
    id: 'bottles-ionized',
    short: 'Ionized Airjet Cleaning',
    label: 'Bottles Requiring Inverted Ionized Airjet Cleaning',
    unit: 'BPM',
    min: 100,
    max: 320,
    defaultSpeed: 280,
  },
  {
    id: 'bottles-heavy',
    short: 'Jerry Cans (500ml–5L)',
    label: 'Large Bottles & Jerry Cans (500 ml – 5 L, up to 290 mm)',
    unit: 'BPM',
    min: 60,
    max: 200,
    defaultSpeed: 160,
  },
  {
    id: 'jars',
    short: 'Jars & Cups',
    label: 'Low-Profile Jars & Cups (Diameter > Height)',
    unit: 'BPM',
    min: 100,
    max: 320,
    defaultSpeed: 280,
  },
  {
    id: 'rotary',
    short: 'Rotary Bottle Disc',
    label: 'Rotary Disc / Unstable High-Speed Bottles',
    unit: 'BPM',
    min: 100,
    max: 350,
    defaultSpeed: 300,
  },
  {
    id: 'sachets',
    short: 'Sachet Strings',
    label: 'Sachet Strings (Z/V Folding + Collation)',
    unit: 'PPM',
    min: 100,
    max: 330,
    defaultSpeed: 280,
  },
  {
    id: 'soap',
    short: 'Glycerin Soap Bars',
    label: 'Glycerin / Transparent Soap Bars',
    unit: 'TPM',
    min: 100,
    max: 510,
    defaultSpeed: 340,
  },
  {
    id: 'orientation',
    short: '180° Vision Orientation',
    label: 'Asymmetrical 180° Orientation / Conveyors',
    unit: 'BPM',
    min: 80,
    max: 280,
    defaultSpeed: 220,
  },
];

const MATRIX_FILTERS = [
  { id: 'unscramblers', label: 'Un-Scramblers' },
  { id: 'folding', label: 'String Folding' },
  { id: 'billeting', label: 'Soap Billeting' },
  { id: 'orientation-conveyors', label: 'Vision & Conveyors' },
];

function recommendMachineId(appId, speed) {
  switch (appId) {
    case 'bottles-compact':
      return speed > 250 ? 'uns-1200' : 'uns-750';
    case 'bottles-mid':
      return 'uns-1200';
    case 'bottles-ionized':
      return 'uns-1200-ionized';
    case 'bottles-heavy':
      return 'uns-1500';
    case 'jars':
      return 'unj-300';
    case 'rotary':
      return 'rotary-bottle-unscrambler';
    case 'sachets':
      return speed > 240 ? 'fz-330-1' : 'fz-240-1';
    case 'soap':
      if (speed <= 170) return 'sbm-2';
      if (speed <= 255) return 'sbm-3';
      if (speed <= 340) return 'sbm-4';
      return 'sbm-6';
    case 'orientation':
      return 'sor-1';
    default:
      return 'uns-1200';
  }
}

export default function LineFinderAndMatrix({
  machines,
  matrixFilter,
  onSelectMatrixFilter,
  onInspectMachine,
  onRequestQuote,
}) {
  const [appId, setAppId] = useState('bottles-mid');
  const [targetSpeed, setTargetSpeed] = useState(300);
  const [speedSort, setSpeedSort] = useState('none');
  const captionId = useId();
  const speedSliderId = useId();

  const currentApp = APPLICATIONS.find((a) => a.id === appId) ?? APPLICATIONS[1];

  const recommended = useMemo(() => {
    const id = recommendMachineId(appId, targetSpeed);
    return machines.find((m) => m.id === id) ?? machines[0];
  }, [appId, targetSpeed, machines]);

  const tableRows = useMemo(() => {
    const filtered = machines.filter((m) => {
      if (matrixFilter === 'unscramblers') {
        return (
          m.category === 'linear-unscrambler' ||
          m.category === 'jar-unscrambler' ||
          m.category === 'rotary-unscrambler'
        );
      }
      return m.category === matrixFilter;
    });

    if (speedSort === 'desc') {
      return [...filtered].sort((a, b) => (b.speedNumeric || 0) - (a.speedNumeric || 0));
    }
    if (speedSort === 'asc') {
      return [...filtered].sort((a, b) => (a.speedNumeric || 0) - (b.speedNumeric || 0));
    } 
    return filtered;
  }, [machines, matrixFilter, speedSort]);

  const handleApplicationChange = (app) => {
    setAppId(app.id);
    setTargetSpeed(app.defaultSpeed);
  };

  const utilizationPct = recommended?.speedNumeric
    ? Math.min(100, Math.round((targetSpeed / recommended.speedNumeric) * 100))
    : 85;

  return (
    <section id="specifications" className="section section--alt">
      <div className="container">
        <span className="eyebrow">Interactive Line Engineering</span>
        <h2 className="section-heading">Line Selector &amp; Technical Specification Matrix</h2>
        <p className="section-lead" style={{ marginBottom: '2rem' }}>
          Select your container application and target speed to match the right UMT / FAGU model,
          then compare technical specs side by side.
        </p>

        <div className="line-studio" aria-label="Interactive machine finder">
          <div className="line-studio__controls">
            <div className="line-studio__step-label">
              <Sliders size={15} aria-hidden="true" />
              <span>Step 1 · Choose Product / Line Application</span>
            </div>

            <div className="app-chip-grid" role="radiogroup" aria-label="Product application">
              {APPLICATIONS.map((app) => {
                const isSelected = app.id === appId;
                return (
                  <button
                    key={app.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`app-chip-btn ${isSelected ? 'app-chip-btn--active' : ''}`}
                    onClick={() => handleApplicationChange(app)}
                  >
                    <span className="app-chip-btn__title">{app.short}</span>
                    <span className="app-chip-btn__meta">
                      {app.min}–{app.max} {app.unit}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="line-studio__speed-box">
              <div className="line-studio__speed-head">
                <label htmlFor={speedSliderId} className="line-studio__step-label" style={{ margin: 0 }}>
                  <Gauge size={15} aria-hidden="true" />
                  <span>Step 2 · Target Line Speed</span>
                </label>
                <span className="line-studio__speed-readout">
                  {targetSpeed} <small>{currentApp.unit}</small>
                </span>
              </div>

              <input
                id={speedSliderId}
                type="range"
                min={currentApp.min}
                max={currentApp.max}
                step={10}
                value={targetSpeed}
                onChange={(e) => setTargetSpeed(Number(e.target.value))}
                className="line-studio__slider"
              />

              <div className="line-studio__range-labels">
                <span>
                  {currentApp.min} {currentApp.unit}
                </span>
                <span>{currentApp.label}</span>
                <span>
                  {currentApp.max} {currentApp.unit}
                </span>
              </div>
            </div>
          </div>

          {recommended && (
            <aside className="line-studio__preview" aria-label="Recommended machine">
              <div className="line-preview__top">
                <span className="line-preview__pill">
                  <Sparkles size={13} aria-hidden="true" />
                  <span>Recommended Match</span>
                </span>
                <span className="line-preview__speed">{recommended.speedBadge}</span>
              </div>

              <div className="line-preview__media">
                <img src={recommended.image} alt={recommended.name} />
              </div>

              <div className="line-preview__body">
                <div className="line-preview__category">{recommended.categoryLabel}</div>
                <h3 className="line-preview__title">{recommended.name}</h3>
                <p className="line-preview__tagline">{recommended.tagline}</p>

                <div className="line-preview__load">
                  <div className="line-preview__load-head">
                    <span>Line Load vs. Rated Capacity</span>
                    <strong>{utilizationPct}%</strong>
                  </div>
                  <div className="line-preview__load-bar">
                    <div style={{ width: `${utilizationPct}%` }} />
                  </div>
                </div>

                <div className="line-preview__specs">
                  <div>
                    <span>M.O.C.</span>
                    <strong>{recommended.specs['M.O.C.'] || 'S.S. 304'}</strong>
                  </div>
                  <div>
                    <span>Power</span>
                    <strong>
                      {recommended.specs['Power Consumption'] ||
                        recommended.specs['Power Source'] ||
                        '440V 3Ph'}
                    </strong>
                  </div>
                </div>

                <div className="line-preview__actions">
                  <button
                    type="button"
                    className="btn btn--outline-light btn--xs"
                    onClick={() => onInspectMachine(recommended)}
                  >
                    <FileText size={13} aria-hidden="true" />
                    <span>Specs &amp; PDF</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--xs"
                    onClick={() => onRequestQuote(recommended.name, `${targetSpeed} ${currentApp.unit}`)}
                  >
                    <span>Quote {recommended.code}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Filter & Sort Bar for Comparison Matrix */}
        <div className="matrix-toolbar">
          <div className="matrix-filters" role="tablist" aria-label="Filter comparison matrix">
            {MATRIX_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={matrixFilter === f.id}
                className={`matrix-filter-pill ${
                  matrixFilter === f.id ? 'matrix-filter-pill--active' : ''
                }`}
                onClick={() => onSelectMatrixFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn--outline btn--xs"
            onClick={() =>
              setSpeedSort((prev) =>
                prev === 'none' ? 'desc' : prev === 'desc' ? 'asc' : 'none'
              )
            }
          >
            <ArrowUpDown size={13} aria-hidden="true" />
            <span>
              Sort Speed:{' '}
              {speedSort === 'desc' ? 'High → Low' : speedSort === 'asc' ? 'Low → High' : 'Default'}
            </span>
          </button>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
          className="table-wrapper"
        >
          <table className="spec-table">
            <caption id={captionId}>
              UMT / FAGU Standard Machinery Comparison Matrix ({tableRows.length} models · 440V,
              50Hz, 3 Phase · S.S.304 Contact Parts)
            </caption>
            <thead>
              <tr>
                <th scope="col">Model Code</th>
                <th scope="col">Category</th>
                <th scope="col">Output Speed</th>
                <th scope="col">Dimensions / Scope</th>
                <th scope="col">Power / Air</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((m) => {
                const isMatch = recommended?.id === m.id;
                return (
                  <tr key={m.id} className={isMatch ? 'spec-row--match' : undefined}>
                    <th scope="row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span>{m.code}</span>
                        {isMatch && (
                          <span className="spec-match-badge">
                            <CheckCircle2 size={11} aria-hidden="true" />
                            <span>Match</span>
                          </span>
                        )}
                      </div>
                    </th>
                    <td data-label="Category">{m.categoryLabel}</td>
                    <td data-label="Output Speed">
                      <span className="spec-speed-pill">{m.speedBadge}</span>
                    </td>
                    <td data-label="Dimensions / Scope">
                      {m.specs['Footprint (L × W × H)'] ||
                        m.specs['Container Range'] ||
                        m.specs['Lane Options'] ||
                        m.specs['Conveyor Capacity'] ||
                        m.specs['Air Conveyor Layouts']}
                    </td>
                    <td data-label="Power / Air">
                      {m.specs['Power Consumption'] ||
                        m.specs['Power Source'] ||
                        m.specs['Air Pressure'] ||
                        m.specs['Air Pressure (SOR)']}
                    </td>
                    <td data-label="Action">
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn--outline btn--xs"
                          onClick={() => onInspectMachine(m)}
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary btn--xs"
                          onClick={() => onRequestQuote(m.name)}
                        >
                          Quote
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
