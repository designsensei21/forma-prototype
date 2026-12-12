import { useState } from 'react'
import { POLICY, PRODUCT, checkZip, configSummary, deliveryWindow, formatPrice, getFabric, getWidth, photo, priceFor } from '../product'
import { navigate, useStore } from '../store'

export function Checkout() {
  const { cart, config, addToCart, editCart, zip, setZip, swatchOrder } = useStore()
  const [form, setForm] = useState({ first: '', last: '', email: '', phone: '', address: '', apt: '', city: '', state: '', zip: zip || '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [placed, setPlaced] = useState<string | null>(null)

  if (!cart) {
    return (
      <div className="empty">
        <h1 className="display" style={{ fontSize: 48 }}>
          Your cart is empty
        </h1>
        <p className="muted">Configure the Sunday Sofa to see it here.</p>
        <button className="btn btn-primary" onClick={() => navigate('pdp')}>
          View the Sunday Sofa
        </button>
      </div>
    )
  }

  const stale = !placed && (cart.width !== config.width || cart.fabric !== config.fabric)
  const fabric = getFabric(cart.fabric)
  const width = getWidth(cart.width)
  const base = width.basePrice
  const total = priceFor(cart)
  const d = deliveryWindow(cart, form.zip.length === 5 ? form.zip : zip)

  const edit = () => {
    editCart()
    navigate('pdp')
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    ;(['first', 'last', 'address', 'city', 'state'] as const).forEach((k) => {
      if (!form[k].trim()) errs[k] = 'Required'
    })
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email'
    const z = checkZip(form.zip)
    if (!z.ok) errs.zip = z.message
    setErrors(errs)
    if (Object.keys(errs).length) return
    setZip(form.zip)
    setPlaced(`FM-${Math.floor(100000 + Math.random() * 900000)}`)
    window.scrollTo(0, 0)
  }

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`co-${k}`}>{label}</label>
      <input
        id={`co-${k}`}
        className="input"
        value={form[k]}
        aria-invalid={!!errors[k]}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        {...props}
      />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </div>
  )

  const summary = (
    <aside className="summary" aria-label="Order summary">
      <div className="summary-media">
        <img className="summary-photo" src={photo(cart.fabric, 'three-quarter')} alt={`The Sunday Sofa in ${fabric.name}`} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--s3)', alignItems: 'start' }}>
        <div>
          <p className="display" style={{ fontSize: 26 }}>
            {PRODUCT.name}
          </p>
          <p className="small muted">
            {cart.width}" wide · {width.seats} seats
            <br />
            {fabric.name} · {fabric.material}
            <br />
            {cart.width}" W × {width.depth}" D × {PRODUCT.overallHeight}" H
          </p>
        </div>
        {!placed && (
          <button className="link small" onClick={edit}>
            Edit
          </button>
        )}
      </div>
      <div className="line-items">
        <div className="li">
          <span>Sunday Sofa, {cart.width}"</span>
          <span>{formatPrice(base)}</span>
        </div>
        <div className="li">
          <span>
            {fabric.name} {fabric.material.toLowerCase()}
          </span>
          <span>{fabric.surcharge ? `+${formatPrice(fabric.surcharge)}` : 'Included'}</span>
        </div>
        <div className="li">
          <span>White-glove delivery</span>
          <span>Included</span>
        </div>
        <div className="li muted">
          <span>Estimated tax</span>
          <span>Calculated at payment</span>
        </div>
        <div className="li total">
          <span>Total before tax</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
      <div className="delivery-box">
        <div className="delivery-line">
          <span>
            <span className={`dot ${d.leadTime.status}`} />
            {d.leadTime.status === 'in-stock' ? 'In stock' : 'Made to order'}
          </span>
          <span>Estimated delivery {d.leadTime.label}</span>
        </div>
        {d.zip?.ok && <p className="small">Arrives {d.range} to {form.zip || zip}</p>}
      </div>
      <p className="xs muted">
        {POLICY.returnWindowDays}-day returns, including made-to-order. We collect it; {formatPrice(POLICY.returnPickupFee)} pickup fee deducted from your
        refund. Exchanges for another fabric or size follow the same process. {POLICY.warranty}.
      </p>
    </aside>
  )

  if (placed) {
    return (
      <div className="checkout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s5)' }}>
          <p className="eyebrow">Simulated order · {placed}</p>
          <h1 className="display">Thank you, {form.first}.</h1>
          <p className="muted" style={{ maxWidth: 520 }}>
            This is where order confirmation would appear. In this prototype, no payment was taken and no order was created.
          </p>
          <div className="callout">
            <p>
              Your Sunday Sofa is estimated to arrive <strong style={{ fontWeight: 500 }}>{d.range}</strong>. We’d text you a two-hour delivery window a
              few days before.
            </p>
          </div>
          {swatchOrder && (
            <p className="small muted">
              Your samples ({swatchOrder.fabrics.map((f) => getFabric(f).name).join(', ')}) are a separate simulated order.
            </p>
          )}
          <div>
            <button className="btn btn-secondary" onClick={() => navigate('collection')}>
              Back to sofas
            </button>
          </div>
        </div>
        {summary}
      </div>
    )
  }

  return (
    <div className="checkout">
      <form className="checkout-form" onSubmit={submit} noValidate>
        <div>
          <p className="eyebrow" style={{ marginBottom: 'var(--s2)' }}>
            Checkout · Review &amp; delivery
          </p>
          <h1 className="display">Where’s it going?</h1>
          <p className="muted">We’ll confirm your delivery window before anything ships.</p>
        </div>
        {stale && (
          <div className="stale-cart" role="status">
            <p className="small">
              You changed your sofa after adding it to your cart. Your latest choice is {configSummary(config)}, {formatPrice(priceFor(config))}.
            </p>
            <div style={{ display: 'flex', gap: 'var(--s4)' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addToCart}>
                Use my latest choice
              </button>
              <button type="button" className="link small" onClick={edit}>
                Review on product page
              </button>
            </div>
          </div>
        )}
        <fieldset>
          <legend>Contact</legend>
          <div className="grid-2">
            {field('first', 'First name', { autoComplete: 'given-name' })}
            {field('last', 'Last name', { autoComplete: 'family-name' })}
          </div>
          <div className="grid-2">
            {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Phone (for delivery texts)', { type: 'tel', autoComplete: 'tel' })}
          </div>
        </fieldset>
        <fieldset>
          <legend>Delivery address</legend>
          {field('address', 'Street address', { autoComplete: 'address-line1' })}
          {field('apt', 'Apartment, floor, access notes (optional)', { autoComplete: 'address-line2' })}
          <div className="grid-3">
            {field('city', 'City', { autoComplete: 'address-level2' })}
            {field('state', 'State', { autoComplete: 'address-level1', maxLength: 2 })}
            {field('zip', 'ZIP', { inputMode: 'numeric', maxLength: 5, autoComplete: 'postal-code' })}
          </div>
        </fieldset>
        <fieldset>
          <legend>Payment</legend>
          <p className="notice">Payment is not part of this prototype. No card details are collected.</p>
        </fieldset>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s2)' }}>
          <button className="btn btn-primary btn-block" type="submit">
            Place order · {formatPrice(total)} (simulated)
          </button>
          <button type="button" className="btn btn-ghost" style={{ alignSelf: 'center', marginTop: 8 }} onClick={edit}>
            Edit configuration
          </button>
        </div>
      </form>
      {summary}
    </div>
  )
}
