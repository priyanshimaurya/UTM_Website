import { useEffect, useId, useRef } from 'react';
import { CheckCircle2, Download, ExternalLink, X } from 'lucide-react';
import { getYouTubeEmbedUrl } from '../utils/youtube.js';

export default function MachineDetailDialog({ machine, onClose, onRequestQuote }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (machine) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [machine]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="spec-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={onClose}
    >
      {machine && (
        <>
          <div className="spec-dialog__header">
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--umt-red)',
                }}
              >
                {machine.code} · {machine.speedBadge}
              </span>
              <h1 id={titleId}>{machine.name}</h1>
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label="Close specifications dialog"
              onClick={() => dialogRef.current?.close()}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="spec-dialog__body">
            <div className="spec-dialog__hero">
              <div className="spec-dialog__img-wrap">
                <img
                  src={machine.image}
                  alt={`Usha Machine Tools ${machine.code} ${machine.categoryLabel}`}
                />
              </div>

              <div>
                <p style={{ marginTop: 0, color: 'var(--umt-ink-muted)' }}>{machine.description}</p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: '0 0 1rem',
                    display: 'grid',
                    gap: '0.45rem',
                  }}
                >
                  {machine.highlights.map((item) => (
                    <li
                      key={item}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.9rem' }}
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
            </div>

            {machine.videoUrl && (
              <div className="video-demo-card video-demo-card--compact">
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
                    Live Machine Video
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', margin: '0 0 0.4rem' }}>
                    {machine.name} in Action
                  </h2>
                  <p style={{ margin: '0 0 0.9rem', fontSize: '0.86rem', color: 'var(--umt-ink-muted)', lineHeight: 1.5 }}>
                    See container feeding, sorting stability, and discharge synchronization at rated {machine.speedBadge} throughput.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <a
                      href={machine.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline btn--xs"
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      <span>Open on YouTube</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', margin: '0 0 0.75rem' }}>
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
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', margin: '0 0 0.75rem' }}>
                Electrical, Pneumatic &amp; Safety Build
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

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                paddingBlockStart: '1rem',
                borderBlockStart: '1px solid var(--umt-border)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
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
                {machine.videoUrl && (
                  <a
                    href={machine.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--outline btn--sm"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    <span>Machine Video</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  const selectedName = machine.name;
                  dialogRef.current?.close();
                  onRequestQuote(selectedName);
                }}
              >
                Request Quote for {machine.code}
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
