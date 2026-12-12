import { useState } from 'react'
import { Checkbox, CheckboxGroup, Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import {
  FABRICS,
  POLICY,
  configSummary,
  deliveryWindow,
  formatDelta,
  formatPrice,
  getFabric,
  photo,
  priceFor,
  swatchArrivalRange,
  type FabricId,
} from '../product'
import { useStore } from '../store'

const Close = ({ onPress }: { onPress: () => void }) => (
  <button className="icon-btn" onClick={onPress} aria-label="Close">
    ✕
  </button>
)

export function SwatchDrawer() {
  const { swatchOpen, closeSwatches, swatchSelection, toggleSwatch, zip, swatchOrder, setSwatchOrder, saveConfig } = useStore()
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '', state: '', zip: zip || '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirmed, setConfirmed] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!swatchSelection.length) errs.selection = 'Choose at least one sample.'
    if (!form.name.trim()) errs.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email.'
    if (!form.address.trim()) errs.address = 'Enter a street address.'
    if (!form.city.trim()) errs.city = 'Enter a city.'
    if (!form.state.trim()) errs.state = 'Enter a state.'
    if (!/^\d{5}$/.test(form.zip)) errs.zip = 'Enter a 5-digit ZIP.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSwatchOrder({ fabrics: swatchSelection, name: form.name, zip: form.zip, placedAt: new Date().toISOString() })
    saveConfig()
    setConfirmed(true)
  }

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`sw-${k}`}>{label}</label>
      <input
        id={`sw-${k}`}
        className="input"
        value={form[k]}
        aria-invalid={!!errors[k]}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        {...props}
      />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </div>
  )

  const close = () => {
    closeSwatches()
    setConfirmed(false)
  }

  return (
    <ModalOverlay className="overlay" isOpen={swatchOpen} onOpenChange={(o) => !o && close()} isDismissable>
      <Modal className="drawer">
        <Dialog className="dialog-inner" aria-labelledby="swatch-title" style={{ outline: 'none' }}>
          <div className="dialog-head">
            <div>
              <p className="eyebrow">Free fabric samples</p>
              <Heading slot="title" id="swatch-title">
                {confirmed ? 'Samples on their way' : 'Feel it before you commit'}
              </Heading>
            </div>
            <Close onPress={close} />
          </div>

          {confirmed && swatchOrder ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s5)' }}>
              <p>
                Thanks, {swatchOrder.name.split(' ')[0]}. We’ve simulated an order for {swatchOrder.fabrics.length} sample
                {swatchOrder.fabrics.length > 1 ? 's' : ''}, arriving around <strong style={{ fontWeight: 500 }}>{swatchArrivalRange()}</strong> to{' '}
                {swatchOrder.zip}.
              </p>
              <div className="chip-row">
                {swatchOrder.fabrics.map((f) => (
                  <span key={f} style={{ display: 'flex', gap: 8, alignItems: 'center' }} className="small">
                    <span className="fabric-chip" style={{ width: 28, height: 28 }}>
                      <img src={photo(f, 'swatch')} alt="" />
                    </span>
                    {getFabric(f).name}
                  </span>
                ))}
              </div>
              <SavedConfig />
              <p className="notice">Prototype: no order was placed and no email will be sent.</p>
              <button className="btn btn-primary btn-block" onClick={close}>
                Back to your sofa
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s5)' }}>
              <p className="muted small">Choose up to {POLICY.swatchMax}. Check them in your own light, next to your floors and walls.</p>
              <CheckboxGroup
                aria-label="Fabric samples"
                value={swatchSelection}
                onChange={(next) => {
                  const added = next.find((x) => !swatchSelection.includes(x as FabricId))
                  const removed = swatchSelection.find((x) => !next.includes(x))
                  if (added) toggleSwatch(added as FabricId)
                  if (removed) toggleSwatch(removed)
                }}
              >
                <div className="swatch-grid">
                  {FABRICS.map((f) => (
                    <Checkbox
                      key={f.id}
                      value={f.id}
                      className="swatch-card"
                      aria-label={`${f.name} ${f.material} sample`}
                      isDisabled={!swatchSelection.includes(f.id) && swatchSelection.length >= POLICY.swatchMax}
                    >
                      <div className="tex">
                        <img src={photo(f.id, 'swatch')} alt="" />
                      </div>
                      <div className="meta">
                        <span>
                          <span style={{ fontWeight: 500, display: 'block' }}>{f.name}</span>
                          <span className="xs muted">
                            {f.material} · {formatDelta(f.surcharge)}
                          </span>
                        </span>
                        <span className="check" aria-hidden>
                          {swatchSelection.includes(f.id) ? '✓' : ''}
                        </span>
                      </div>
                    </Checkbox>
                  ))}
                </div>
              </CheckboxGroup>
              {errors.selection && <span className="field-error">{errors.selection}</span>}

              <div className="line-items">
                <div className="li">
                  <span>
                    {swatchSelection.length} of {POLICY.swatchMax} samples selected
                  </span>
                  <span>Free</span>
                </div>
                <div className="li muted small">
                  <span>Estimated arrival</span>
                  <span>
                    {POLICY.swatchArrival} · {swatchArrivalRange()}
                  </span>
                </div>
              </div>

              <SavedConfig />
              <p className="notice">
                Samples ship separately. They don’t reserve your sofa, hold today’s price or keep this delivery window.{' '}
                You’ll see the latest estimate when you order.
              </p>

              <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--s3)' }}>
                <legend style={{ fontWeight: 500, marginBottom: 'var(--s3)' }}>Ship samples to</legend>
                {field('name', 'Full name', { autoComplete: 'name' })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                {field('address', 'Street address', { autoComplete: 'street-address' })}
                <div className="grid-3">
                  {field('city', 'City', { autoComplete: 'address-level2' })}
                  {field('state', 'State', { autoComplete: 'address-level1', maxLength: 2 })}
                  {field('zip', 'ZIP', { inputMode: 'numeric', maxLength: 5, autoComplete: 'postal-code' })}
                </div>
              </fieldset>
              <button className="btn btn-primary btn-block" type="submit">
                Order free samples (simulated)
              </button>
            </form>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}

function SavedConfig() {
  const { config, zip } = useStore()
  const d = deliveryWindow(config, zip)
  return (
    <div className="delivery-box">
      <p className="eyebrow">Your sofa is saved</p>
      <div className="delivery-line">
        <span>The Sunday Sofa · {configSummary(config)}</span>
        <span className="tabular">{formatPrice(priceFor(config))}</span>
      </div>
      <p className="small muted">
        Estimated delivery {d.leadTime.label} (arrives {d.range}
        {d.zip?.ok ? ` to ${zip}` : ''}). Saved on this device so you can come back to it.
      </p>
    </div>
  )
}
