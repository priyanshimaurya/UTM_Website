import { ArrowRight, Eye } from 'lucide-react';

function buildConveyorInspectPayload(item) {
  const isAirBased =
    item.id === 'air-conveyor' || item.id === 'vacuum-conveyor';

  return {
    id: item.id,
    code: 'Conveyor Solution',
    name: item.name,
    categoryLabel: 'Material Handling',
    speedBadge: 'Line Synced',
    image: item.image,
    description: item.description,
    highlights: [
      ...item.variants.map((v) => `${v} layout configuration available`),
      'Custom-built to match plant floor dimensions and bottle flow',
      'Seamless in-line sync with Un-Scramblers, fillers, and labelers',
    ],
    specs: {
      'Available Configurations': item.variants.join(', '),
      'Construction': 'S.S. 304 / Powder-Coated Industrial Frame',
      'Line Integration': 'Un-Scramblers, Fillers, Cappers & Labelers',
      'Customization': 'Length, width, elevation & transfer layout',
    },
    electrical: {
      'Speed Control': 'VFD Controlled',
      'Drive / System': isAirBased
        ? 'Multi-interval Centrifugal / Air Blowers'
        : 'Heavy-duty Gearmotor / Gravity / Powered',
      'Power Supply': '440V, 50Hz, 3 Phase',
    },
    brochures: [
      { label: 'PackMach 2024 Profile (PDF)', slug: 'packmach-profile' },
      { label: 'UMT General Brochure (PDF)', slug: 'umt-brochure' },
    ],
  };
}

export default function ConveyorSolutions({
  conveyors,
  onInspectConveyor,
  onRequestQuote,
}) {
  if (!conveyors || conveyors.length === 0) return null;

  return (
    <section id="conveyors" className="section">
      <div className="container">
        <div className="section-header-center reveal-on-scroll">
          <span className="eyebrow">Material Handling</span>
          <h2 className="section-heading">Conveyor Solutions</h2>
          <p className="section-lead">
            Custom-built Air, Vacuum, Roller, Slat, and Belt conveyors that connect your
            unscramblers, fillers, labelers, and end-of-line packaging smoothly.
          </p>
        </div>

        <div className="conveyor-clean-grid reveal-on-scroll">
          {conveyors.map((item) => (
            <article key={item.id} className="conveyor-clean-card">
              <div className="conveyor-clean-card__media">
                <img src={item.image} alt={item.name} loading="lazy" />
              </div>

              <div className="conveyor-clean-card__body">
                <h3 className="conveyor-clean-card__title">{item.name}</h3>
                <p className="conveyor-clean-card__desc">{item.description}</p>

                <div className="conveyor-clean-card__footer">
                  <span className="conveyor-variants-note">
                    {item.variants.slice(0, 3).join(' · ')}
                  </span>
                  <div className="conveyor-card-actions">
                    <button
                      type="button"
                      className="btn btn--outline btn--xs"
                      onClick={() =>
                        onInspectConveyor &&
                        onInspectConveyor(buildConveyorInspectPayload(item))
                      }
                    >
                      <Eye size={13} aria-hidden="true" />
                      <span>Inspect</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--xs"
                      onClick={() => onRequestQuote(item.name)}
                    >
                      <span>Enquire</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
