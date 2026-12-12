import { useEffect, useRef, useState } from 'react'
import { Radio, RadioGroup, Label } from 'react-aria-components'
import {
  FABRICS,
  WIDTHS,
  checkZip,
  configSummary,
  deliveryWindow,
  fasterAlternatives,
  formatDelta,
  formatPrice,
  getFabric,
  getWidth,
  leadTimeFor,
  photo,
  priceFor,
  type Config,
  type FabricId,
  type WidthId,
} from '../product'
import { useStore } from '../store'

export function FabricChip({ id }: { id: FabricId }) {
  return (
    <span className="fabric-chip" aria-hidden>
      <img src={photo(id, 'swatch')} alt="" />
    </span>
  )
}

/** Price, the selection it belongs to, and when it can arrive. One source of truth for the top of the panel. */
export function PriceSummary() {
  const { config, zip } = useStore()
  const price = priceFor(config)
  const f = getFabric(config.fabric)
  const d = deliveryWindow(config, zip)
  const prev = useRef<{ price: number; config: Config }>({ price, config })
  const [change, setChange] = useState<string | null>(null)

  useEffect(() => {
    const p = prev.current
    if (p.config.width === config.width && p.config.fabric === config.fabric) return
    const diff = price - p.price
    setChange(diff === 0 ? 'Same price' : `${formatDelta(diff)} from your last choice`)
    prev.current = { price, config }
    const t = setTimeout(() => setChange(null), 4000)
    return () => clearTimeout(t)
  }, [price, config])

  return (
    <div className="price-summary">
      <div className="price-row">
        <span className="price tabular">{formatPrice(price)}</span>
        <span className="price-change small" role="status">
          {change}
        </span>
      </div>
      <p className="selection-line">
        {config.width}" · {f.name} {f.material.toLowerCase()}
        <span className="muted tabular">
          {' '}
          ({formatPrice(getWidth(config.width).basePrice)} sofa{f.surcharge ? ` + ${formatPrice(f.surcharge)} fabric` : ''})
        </span>
      </p>
      <p className="availability tabular">
        <span className={`dot ${d.leadTime.status}`} aria-hidden />
        {d.leadTime.status === 'in-stock' ? 'In stock' : 'Made to order'} · arrives {d.range}
        {d.zip?.ok ? ` to ${zip}` : ''}
      </p>
    </div>
  )
}

export function SizeSelector() {
  const { config, setConfig } = useStore()
  const current = priceFor(config)
  return (
    <RadioGroup className="option-group" value={String(config.width)} onChange={(v) => setConfig({ width: Number(v) as WidthId })}>
      <div className="option-head">
        <Label className="field-label">Width</Label>
        <span className="small muted tabular">
          {config.width}" W × {getWidth(config.width).depth}" D × 32" H
        </span>
      </div>
      <div className="size-options">
        {WIDTHS.map((w) => {
          const alt = { ...config, width: w.id }
          const lt = leadTimeFor(alt)
          const delta = priceFor(alt) - current
          const selected = w.id === config.width
          return (
            <Radio
              key={w.id}
              value={String(w.id)}
              className="size-option"
              aria-label={`${w.id} inches, ${formatPrice(priceFor(alt))}${selected ? '' : `, ${formatDelta(delta)}`}, delivers in ${lt.label}`}
            >
              <span className="big">{w.label}</span>
              <span className="small tabular">{selected ? formatPrice(priceFor(alt)) : delta === 0 ? 'Same price' : formatDelta(delta)}</span>
              <span className="xs muted tabular">{lt.label}</span>
            </Radio>
          )
        })}
      </div>
    </RadioGroup>
  )
}

export function FabricSelector({ onExplore }: { onExplore?: () => void }) {
  const { config, setConfig } = useStore()
  const selected = getFabric(config.fabric)
  return (
    <RadioGroup className="option-group" value={config.fabric} onChange={(v) => setConfig({ fabric: v as FabricId })}>
      <div className="option-head">
        <Label className="field-label">Fabric</Label>
        {onExplore && (
          <button className="link small" onClick={onExplore}>
            View {selected.name} in different light
          </button>
        )}
      </div>
      <div className="fabric-options">
        {FABRICS.map((f) => {
          const alt = { ...config, fabric: f.id }
          const lt = leadTimeFor(alt)
          const delta = priceFor(alt) - priceFor(config)
          const isSel = f.id === config.fabric
          return (
            <Radio
              key={f.id}
              value={f.id}
              className="fabric-option"
              aria-label={`${f.name}, ${f.material}, ${formatPrice(priceFor(alt))}${isSel ? '' : `, ${delta === 0 ? 'same price' : formatDelta(delta)}`}, delivers in ${lt.label}`}
            >
              <FabricChip id={f.id} />
              <span className="fabric-name">
                {f.name} <span className="muted">· {f.material}</span>
              </span>
              <span className="fabric-meta tabular">
                <span>{isSel ? 'Selected' : delta === 0 ? 'Same price' : formatDelta(delta)}</span>
                <span className="xs muted">{lt.label}</span>
              </span>
            </Radio>
          )
        })}
      </div>
    </RadioGroup>
  )
}

function NeedItSooner() {
  const { config, setConfig, zip } = useStore()
  const [open, setOpen] = useState(false)
  const [undo, setUndo] = useState<{ from: Config; to: Config } | null>(null)
  const lt = leadTimeFor(config)
  const alts = fasterAlternatives(config)

  // If the shopper changes the configuration elsewhere, the undo message no longer applies.
  useEffect(() => {
    if (undo && (undo.to.width !== config.width || undo.to.fabric !== config.fabric)) setUndo(null)
  }, [config, undo])

  if (undo) {
    return (
      <p className="sooner-done small" role="status">
        Switched to {configSummary(undo.to)}, arriving {deliveryWindow(undo.to, zip).range}.{' '}
        <button
          className="link"
          onClick={() => {
            setConfig(undo.from)
            setUndo(null)
          }}
        >
          Undo
        </button>
      </p>
    )
  }
  if (lt.minDays <= 10 || !alts.length) return null

  return (
    <div className="sooner">
      <button className="sooner-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Need it sooner? <span className="muted">See faster options</span>
        <span aria-hidden className="sooner-icon">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <ul className="sooner-list">
          {alts.map((a) => {
            const f = getFabric(a.config.fabric)
            const dw = deliveryWindow(a.config, zip)
            return (
              <li key={`${a.config.width}-${a.config.fabric}`}>
                <FabricChip id={f.id} />
                <div style={{ minWidth: 0 }}>
                  <div className="small">
                    {a.config.width}" · {f.name} {f.material.toLowerCase()}
                    {a.fastest && <span className="sooner-badge">In stock</span>}
                  </div>
                  <div className="xs muted tabular">
                    Arrives {dw.range} · {a.priceDelta === 0 ? 'same price' : formatDelta(a.priceDelta)}
                  </div>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  aria-label={`Switch to ${a.config.width} inch ${f.name}`}
                  onClick={() => {
                    setUndo({ from: { ...config }, to: a.config })
                    setConfig(a.config)
                    setOpen(false)
                  }}
                >
                  Switch
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function DeliveryEstimate() {
  const { config, zip, setZip } = useStore()
  const [draft, setDraft] = useState(zip)
  const [error, setError] = useState('')
  const d = deliveryWindow(config, zip)
  const lt = d.leadTime
  const reason =
    config.width === 108
      ? 'All 108" Sunday sofas are made to order.'
      : lt.status === 'in-stock'
        ? 'Ready to ship from our workshop.'
        : `${getFabric(config.fabric).name} is upholstered to order.`

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const v = draft.trim()
    if (!/^\d{5}$/.test(v)) {
      setError(checkZip(v).message)
      return
    }
    setError('')
    setZip(v)
  }

  return (
    <div className="delivery">
      <div className="option-head">
        <span className="field-label">Delivery</span>
        <span className="small muted">{reason}</span>
      </div>
      <form className="zip-form" onSubmit={submit} noValidate>
        <label htmlFor="zip" className="sr-only">
          Delivery ZIP code
        </label>
        <input
          id="zip"
          className="input"
          inputMode="numeric"
          maxLength={5}
          placeholder="ZIP code"
          value={draft}
          aria-invalid={!!error}
          aria-describedby="zip-msg"
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
        />
        <button className="btn btn-secondary btn-sm" type="submit">
          {zip ? 'Update' : 'Check dates'}
        </button>
      </form>
      <div id="zip-msg" aria-live="polite" className="small">
        {error && <p className="field-error">{error}</p>}
        {!error && d.zip && !d.zip.ok && <p>{d.zip.message}</p>}
        {!error && d.zip?.ok && <p className="muted">Dates include {d.extra ? `${d.extra} days’ transit to ${zip}` : `delivery to ${zip}`}.</p>}
        {!zip && !error && <p className="muted">Dates assume an East Coast address until you add a ZIP.</p>}
      </div>
      <NeedItSooner />
    </div>
  )
}
