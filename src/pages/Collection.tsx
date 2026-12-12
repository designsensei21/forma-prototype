import { COLLECTION, FABRICS, formatPrice } from '../product'
import { navigate, useStore } from '../store'
import { configSummary, photosFor, priceFor } from '../product'

export function Collection() {
  const { saved, setConfig } = useStore()
  return (
    <div className="collection">
      {saved && (
        <div className="resume">
          <span className="small">
            <strong style={{ fontWeight: 500 }}>Pick up where you left off:</strong> The Sunday Sofa · {configSummary(saved.config)} ·{' '}
            {formatPrice(priceFor(saved.config))}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setConfig(saved.config)
              navigate('pdp')
            }}
          >
            Resume
          </button>
        </div>
      )}
      <div className="collection-head">
        <div>
          <p className="eyebrow" style={{ marginBottom: 'var(--s3)' }}>
            Living room
          </p>
          <h1 className="display">Sofas</h1>
        </div>
        <p className="muted" style={{ maxWidth: 420 }}>
          Three shapes, built in our own workshop. Every sofa can be sampled at home first: free fabric swatches arrive in 2–3 days.
        </p>
      </div>
      <div className="collection-grid">
        {COLLECTION.map((p) => {
          const content = (
            <>
              <div className="product-card-media">
                <img className="card-photo" src={p.interactive ? photosFor(p.fabric).src('three-quarter') : `/photos/collection/${p.id}.jpg`} alt={p.name} />
              </div>
              <div className="row">
                <h2>{p.name}</h2>
                <span className="small tabular">From {formatPrice(p.from)}</span>
              </div>
              <p className="small muted">{p.description}</p>
              <div className="row">
                <div className="swatch-dots" aria-label="Available in 4 fabrics">
                  {FABRICS.map((f) => (
                    <span key={f.id} className="swatch-dot" style={{ background: f.color }} />
                  ))}
                </div>
                {!p.interactive && <span className="xs muted">Not interactive in this prototype</span>}
                {p.interactive && <span className="xs">In stock from 7–10 days</span>}
              </div>
            </>
          )
          return p.interactive ? (
            <a key={p.id} className="product-card" href="#/sofas/sunday" onClick={(e) => { e.preventDefault(); navigate('pdp') }}>
              {content}
            </a>
          ) : (
            <div key={p.id} className="product-card" aria-disabled="true">
              {content}
            </div>
          )
        })}
      </div>
    </div>
  )
}
