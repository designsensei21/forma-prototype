import { useEffect, useState } from 'react'
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { FABRICS, deliveryWindow, formatDelta, formatPrice, getFabric, photo, priceFor, swatchArrivalRange, type FabricId } from '../product'
import { useStore } from '../store'
import { type Lighting } from './Illustrations'

const LIGHTS: { id: Lighting; label: string; note: string }[] = [
  { id: 'daylight', label: 'Natural daylight', note: 'Diffuse window light. Closest to the fabric’s true color.' },
  { id: 'sun', label: 'Direct sunlight', note: 'Raking sun lifts the texture and can make the color read lighter.' },
  { id: 'shade', label: 'Shade', note: 'Cool, indirect light. The color reads deeper and greyer.' },
  { id: 'evening', label: 'Evening light', note: 'Warm lamp light at night shifts tones toward amber.' },
]

export function MaterialExplorer({ inDialog = false }: { inDialog?: boolean }) {
  const { config, setConfig, zip, openSwatches, swatchOrder } = useStore()
  const [viewing, setViewing] = useState<FabricId>(config.fabric)
  const [light, setLight] = useState<Lighting>('daylight')
  const [detail, setDetail] = useState(false)
  useEffect(() => setViewing(config.fabric), [config.fabric])

  const f = getFabric(viewing)
  const alt = { ...config, fabric: viewing }
  const isSelected = viewing === config.fabric
  const delta = priceFor(alt) - priceFor(config)
  const d = deliveryWindow(alt, zip)
  const lightInfo = LIGHTS.find((l) => l.id === light)!
  const sampled = swatchOrder?.fabrics.includes(viewing)

  return (
    <div className={`mx${inDialog ? ' mx-dialog' : ''}`}>
      <div className="mx-viewer">
        <div className="underline-tabs" role="radiogroup" aria-label="Lighting condition">
          {LIGHTS.map((l) => (
            <button key={l.id} role="radio" aria-checked={light === l.id} onClick={() => setLight(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <button
          className="mx-image"
          onClick={() => setDetail((v) => !v)}
          aria-label={detail ? 'Show full swatch' : 'Inspect texture close-up'}
          style={{ cursor: detail ? 'zoom-out' : 'zoom-in' }}
        >
          <div className={`mx-photo light-${light}${detail ? ' is-detail' : ''}`}>
            <img src={photo(viewing, 'cushion')} alt={`${f.name} on a back cushion`} />
          </div>
          <span className="mx-zoom">{detail ? '− Full swatch' : '+ Inspect texture'}</span>
        </button>
        <p className="small muted" aria-live="polite">
          <strong style={{ fontWeight: 500, color: 'var(--text)' }}>{lightInfo.label}.</strong> {lightInfo.note}
        </p>
      </div>

      <div className="mx-info">
        <div className="mx-chips" role="radiogroup" aria-label="Fabric to explore">
          {FABRICS.map((x) => (
            <button key={x.id} role="radio" aria-checked={viewing === x.id} className="mx-chip" onClick={() => setViewing(x.id)}>
              <span className="fabric-chip" aria-hidden>
                <img src={photo(x.id, 'swatch')} alt="" />
              </span>
              <span className="xs">{x.name}</span>
            </button>
          ))}
        </div>

        <div>
          {inDialog ? (
            <Heading slot="title" className="display mx-name">
              {f.name}
            </Heading>
          ) : (
            <h3 className="display mx-name">{f.name}</h3>
          )}
          <p className="muted">{f.material}</p>
        </div>

        <dl className="mx-specs">
          <div>
            <dt>Composition</dt>
            <dd>{f.composition}</dd>
          </div>
          <div>
            <dt>Texture</dt>
            <dd>{f.feel}</dd>
          </div>
          <div>
            <dt>Care</dt>
            <dd>{f.care}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd className="tabular">
              {f.surcharge ? `${formatDelta(f.surcharge)} fabric upgrade` : 'No fabric upgrade'}
              <span className="muted">
                {' '}
                · {config.width}" sofa {formatPrice(priceFor(alt))}
                {!isSelected && delta !== 0 ? ` (${formatDelta(delta)} vs. your current choice)` : ''}
              </span>
            </dd>
          </div>
          <div>
            <dt>Sofa delivery</dt>
            <dd className="tabular">
              <span className={`dot ${d.leadTime.status}`} />
              {d.leadTime.label} · est. arrival {d.range}
            </dd>
          </div>
        </dl>

        <div className="mx-arrival">
          <span className="display">Free swatches in 2–3 days</span>
          <span className="small muted tabular">Order today, arriving {swatchArrivalRange()}. Up to 4 fabrics.</span>
        </div>

        <div className={`mx-actions${inDialog ? ' is-sticky' : ''}`}>
          <button className="btn btn-primary" onClick={() => openSwatches(viewing)}>
            {sampled ? `${f.name} sample requested · order more` : `Order a free ${f.name} swatch`}
          </button>
          {isSelected ? (
            <span className="small muted mx-selected">✓ Selected for your sofa</span>
          ) : (
            <button className="btn btn-secondary" onClick={() => setConfig({ fabric: viewing })}>
              Choose {f.name} for my sofa
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function MaterialExplorerDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <ModalOverlay className="overlay center" isOpen={isOpen} onOpenChange={(o) => !o && onClose()} isDismissable>
      <Modal className="dialog-card">
        <Dialog className="dialog-inner" style={{ outline: 'none' }}>
          <div className="dialog-head">
            <p className="eyebrow">Explore the fabric</p>
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
          <MaterialExplorer inDialog />
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
