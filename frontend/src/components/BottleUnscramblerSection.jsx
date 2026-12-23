import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Layers,
  Play,
} from 'lucide-react';

function SubCategoryOverviewCard({ machine, onOpenMachinePage, onInspectMachine, onRequestQuote }) {
  return (
    <div
      className="subpage-card unscrambler-model-card"
      onClick={() => onOpenMachinePage(machine.id)}
    >
      <div className="about-grid" style={{ alignItems: 'center' }}>
        <div className="conveyor-spotlight-media" style={{ height: '300px' }}>
          <img src={machine.image} alt={machine.name} />
        </div>

        <div>
          <span className="eyebrow">
            {machine.code} · {machine.speedBadge}
          </span>
          <h3 className="section-heading" style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.8rem)' }}>
            {machine.name}
          </h3>
          <p style={{ color: 'var(--umt-ink-muted)', marginTop: 0 }}>{machine.description}</p>

          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: '0 0 1.2rem',
              display: 'grid',
              gap: '0.45rem',
            }}
          >
            {machine.highlights.slice(0, 4).map((item) => (
              <li
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.45rem',
                  fontSize: '0.9rem',
                }}
              >
                <CheckCircle2
                  size={15}
                  aria-hidden="true"
                  style={{ color: 'var(--umt-red)', flexShrink: 0, marginTop: '3px' }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn--dark btn--xs"
              onClick={(e) => {
                e.stopPropagation();
                onInspectMachine(machine);
              }}
            >
              Quick Specs
            </button>
            {machine.videoUrl && (
              <a
                href={machine.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn--outline btn--xs"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={13} aria-hidden="true" />
                <span>Video</span>
              </a>
            )}
            {machine.brochures?.[0] && (
              <a
                href={`/brochures/${machine.brochures[0].slug}.pdf`}
                target="_blank"
                rel="noreferrer"
                className="btn btn--outline btn--xs"
                onClick={(e) => e.stopPropagation()}
              >
                <Download size={13} aria-hidden="true" />
                <span>PDF</span>
              </a>
            )}
            <button
              type="button"
              className="btn btn--primary btn--xs"
              onClick={(e) => {
                e.stopPropagation();
                onRequestQuote(machine.name);
              }}
            >
              <span>Request Quote</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BottleUnscramblerSection({
  sections,
  machines,
  activeTab,
  onSelectTab,
  onOpenMachinePage,
  onInspectMachine,
  onRequestQuote,
}) {
  if (!sections || sections.length === 0) return null;

  const currentSection = sections.find((s) => s.id === activeTab) ?? sections[0];
  const linearModels = machines.filter((m) => m.unscramblerGroup === 'linear');
  const jarModel = machines.find((m) => m.unscramblerGroup === 'jar');
  const rotaryModel = machines.find((m) => m.unscramblerGroup === 'rotary');

  return (
    <section id="bottle-unscrambler" className="section section--alt">
      <div className="container">
        {/* Main Parent Header Box */}
        <div className="hierarchy-parent-box">
          <div className="hierarchy-parent-head">
            <div>
              <span className="eyebrow">Main Solution Hub</span>
              <h2 className="section-heading" style={{ marginBottom: '0.4rem' }}>
                BOTTLE UN-SCRAMBLER SOLUTION
              </h2>
              <p className="section-lead">
                Select any sub-category below or open any model&rsquo;s dedicated page for complete
                specs, CAD layouts, and working videos.
              </p>
            </div>
            <div className="hierarchy-parent-badge">
              <Layers size={18} aria-hidden="true" />
              <span>3 Sub-Categories · 6 Models</span>
            </div>
          </div>

          {/* Tree Branch Connector */}
          <div className="hierarchy-connector" aria-hidden="true">
            <span className="hierarchy-stem" />
            <span className="hierarchy-rail" />
          </div>

          {/* 3 Sub-Child Branch Cards */}
          <div
            className="hierarchy-children-grid"
            role="tablist"
            aria-label="Bottle Un-Scrambler sub-pages"
          >
            {sections.map((sec, idx) => {
              const isSelected = currentSection.id === sec.id;
              const previewMachine =
                sec.id === 'linear'
                  ? linearModels[1] ?? linearModels[0]
                  : sec.id === 'jar'
                  ? jarModel
                  : rotaryModel;
              const subModels =
                sec.id === 'linear'
                  ? linearModels
                  : sec.id === 'jar' && jarModel
                  ? [jarModel]
                  : rotaryModel
                  ? [rotaryModel]
                  : [];

              return (
                <div
                  key={sec.id}
                  className={`hierarchy-child-node ${
                    isSelected ? 'hierarchy-child-node--active' : ''
                  }`}
                  onClick={() => onSelectTab(sec.id)}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className="hierarchy-child-trigger"
                  >
                    <div className="hierarchy-child-meta">
                      <span className="hierarchy-child-tag">
                        <span className="hierarchy-child-step">0{idx + 1}</span>
                        <span>Sub-Category</span>
                      </span>
                      <span className="tab-pill">{sec.badge}</span>
                    </div>

                    <div className="hierarchy-child-hero">
                      {previewMachine && (
                        <div className="hierarchy-child-thumb">
                          <img src={previewMachine.image} alt={previewMachine.name || sec.title} aria-hidden="true" />
                        </div>
                      )}
                      <div>
                        <div className="hierarchy-child-title">{sec.title}</div>
                        <p className="hierarchy-child-sub">{sec.subtitle}</p>
                      </div>
                    </div>
                  </button>

                  <div className="hierarchy-child-foot">
                    <div className="hierarchy-grandchild-list" aria-label={`${sec.title} models`}>
                      {subModels.map((model) => (
                        <a
                          key={model.id}
                          href={`/machine/${model.id}`}
                          className="hierarchy-grandchild-pill"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onOpenMachinePage(model.id);
                          }}
                        >
                          <span>{model.code}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Nested Sub-Child Workspace */}
        <div key={currentSection.id} className="hierarchy-workspace" role="tabpanel">
          <div className="hierarchy-workspace-bar">
            <div className="subpage-crumb-path">
              <strong>BOTTLE UN-SCRAMBLER SOLUTION</strong>
              <span> › </span>
              <span style={{ color: 'var(--umt-red)', fontWeight: 700 }}>
                {currentSection.title}
              </span>
            </div>
            <p className="unscrambler-subhead__desc" style={{ marginTop: '0.35rem' }}>
              {currentSection.subtitle}
            </p>
          </div>

          {currentSection.id === 'linear' && (
            <div className="unscrambler-linear-grid">
              {linearModels.map((model, idx) => (
                <article
                  key={model.id}
                  className="conveyor-card unscrambler-model-card"
                  style={{ '--stagger': idx }}
                  onClick={() => onOpenMachinePage(model.id)}
                >
                  <a
                    href={`/machine/${model.id}`}
                    className="conveyor-card__media machine-card__media-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenMachinePage(model.id);
                    }}
                    aria-label={`Open dedicated page for ${model.name}`}
                  >
                    <span className="conveyor-card__num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="machine-card__speed" style={{ insetInlineEnd: '0.75rem' }}>
                      {model.speedBadge}
                    </span>
                    <img src={model.image} alt={`Usha Machine Tools ${model.name}`} loading="lazy" />
                  </a>

                  <div className="conveyor-card__body">
                    <div className="machine-card__category">
                      Sub-Model · Linear Bottle Un-Scrambler
                    </div>
                    <h4 className="conveyor-card__title">{model.name}</h4>
                    <p className="conveyor-card__desc">{model.tagline}</p>

                    <div className="chip-row" style={{ marginBottom: '1rem' }}>
                      {model.specs['Bottle Volume'] && (
                        <span className="chip">{model.specs['Bottle Volume']}</span>
                      )}
                      {model.specs['Bottle Volume Range'] && (
                        <span className="chip">{model.specs['Bottle Volume Range']}</span>
                      )}
                      {model.specs['Max Bottle Height'] && (
                        <span className="chip">H: {model.specs['Max Bottle Height']}</span>
                      )}
                      {model.specs['Hopper Capacity'] && (
                        <span className="chip">Hopper: {model.specs['Hopper Capacity']}</span>
                      )}
                    </div>

                    <div className="machine-card__actions">
                      <button
                        type="button"
                        className="btn btn--dark btn--xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectMachine(model);
                        }}
                      >
                        Quick Specs
                      </button>
                      {model.videoUrl && (
                        <a
                          href={model.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn--outline btn--xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Play size={13} aria-hidden="true" />
                          <span>Video</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {currentSection.id === 'jar' && jarModel && (
            <SubCategoryOverviewCard
              machine={jarModel}
              onOpenMachinePage={onOpenMachinePage}
              onInspectMachine={onInspectMachine}
              onRequestQuote={onRequestQuote}
            />
          )}

          {currentSection.id === 'rotary' && rotaryModel && (
            <SubCategoryOverviewCard
              machine={rotaryModel}
              onOpenMachinePage={onOpenMachinePage}
              onInspectMachine={onInspectMachine}
              onRequestQuote={onRequestQuote}
            />
          )}
        </div>
      </div>
    </section>
  );
}
