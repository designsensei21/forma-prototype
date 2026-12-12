import { useEffect, useState } from 'react'
import { DeliveryEstimate, FabricSelector, PriceSummary, SizeSelector } from '../components/Configurator'
import { FitGuide } from '../components/FitGuide'
import { Gallery } from '../components/Gallery'
import { DimensionPhoto } from '../components/DimensionPhoto'

import { MaterialExplorer, MaterialExplorerDialog } from '../components/MaterialExplorer'
import { POLICY, PRODUCT, configSummary, deliveryWindow, formatPrice, getFabric, getWidth, photo, photosFor, priceFor, swatchArrivalRange } from '../product'
import { navigate, useStore } from '../store'
import { ReviewLink, ReviewsSection, Stars } from '../components/Reviews'
import { ratingSummary } from '../reviews'


export function ProductPage() {
  const { config, zip, addToCart } = useStore()
  const fabric = getFabric(config.fabric)
  const price = priceFor(config)
  const d = deliveryWindow(config, zip)
  const [explorerOpen, setExplorerOpen] = useState(false)

  useEffect(() => {
    document.body.classList.add('has-mobile-bar')
    return () => document.body.classList.remove('has-mobile-bar')
  }, [])

  const buy = () => {
    addToCart()
    navigate('checkout')
  }

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#/sofas">Sofas</a>
        <span aria-hidden>/</span>
        <span aria-current="page">The Sunday Sofa</span>
      </nav>

      <div className="pdp" id="overview">
        <div className="pdp-media">
          <Gallery config={config} />
        </div>

        <aside className="pdp-panel" aria-label="Configure and buy">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s3)' }}>
            <p className="eyebrow">Modular sofa</p>
            <h1 className="display pdp-title">{PRODUCT.name}</h1>
            <RatingLink />
            <p className="muted">{PRODUCT.description}</p>
          </div>

          <PriceSummary />
          <SizeSelector />
          <FabricSelector onExplore={() => setExplorerOpen(true)} />
          <DeliveryEstimate />

          <button className="btn btn-primary btn-block btn-buy" onClick={buy}>
            Add to cart · {formatPrice(price)}
          </button>

          <Evaluate />

          <div className="policy-rows">
            <div>
              <span>White-glove delivery</span>
              <span className="muted">Included</span>
            </div>
            <div>
              <span>{POLICY.returnWindowDays}-day returns</span>
              <span className="muted">{formatPrice(POLICY.returnPickupFee)} pickup fee</span>
            </div>
          </div>

          <div className="accordion">
            <details>
              <summary>Delivery details</summary>
              <div className="acc-body">
                <span>{POLICY.delivery} We text a two-hour window a few days before.</span>
                <span>Oat and Umber at 84" or 96": 7–10 days. Ivory 3–4 weeks. Moss 5–6 weeks. All 108" sofas 6–8 weeks.</span>
              </div>
            </details>
            <details>
              <summary>Returns &amp; warranty</summary>
              <div className="acc-body">
                <span>
                  Return within {POLICY.returnWindowDays} days of delivery, made-to-order included. We collect it and refund you, less a{' '}
                  {formatPrice(POLICY.returnPickupFee)} pickup fee.
                </span>
                <span>{POLICY.warranty}.</span>
              </div>
            </details>
          </div>
        </aside>
      </div>

      <SectionNav />
      <FabricSection />
      <ComfortFitSection />
      <CraftSection />
      <ReviewsSection />
      <PolicySection />

      <div className="mobile-bar">
        <div>
          <div style={{ fontWeight: 500 }} className="tabular">
            {formatPrice(price)}
          </div>
          <div className="xs muted">
            {config.width}" · {fabric.name} · est. {d.range}
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={buy}>
          Add to cart
        </button>
      </div>

      <MaterialExplorerDialog isOpen={explorerOpen} onClose={() => setExplorerOpen(false)} />

    </>
  )
}

function RatingLink() {
  const { showReviews } = useStore()
  const s = ratingSummary()
  return (
    <button className="rating-link" onClick={() => showReviews({})}>
      <Stars value={s.avg} /> <span className="small">{s.avg.toFixed(1)} · {s.count} reviews</span>
    </button>
  )
}

/** Ways to evaluate further, kept visually below the purchase action. */
function Evaluate() {
  const { config, openSwatches, swatchOrder, saved, saveConfig } = useStore()
  const isSaved = !!saved && saved.config.width === config.width && saved.config.fabric === config.fabric
  return (
    <div className="evaluate">
      <p className="field-label">Not sure yet?</p>
      <ul className="evaluate-list">
        <li>
          <button className="evaluate-item" onClick={() => navigate('space')}>
            <span>See in your space</span>
            <span className="muted small">Preview it in a sample room or your own photo</span>
          </button>
        </li>
        <li>
          <button className="evaluate-item" onClick={() => openSwatches(config.fabric)}>
            <span>{swatchOrder ? 'Order more free samples' : 'Order free fabric samples'}</span>
            <span className="muted small">Up to 4, arriving {swatchArrivalRange()}. Doesn’t hold your sofa’s delivery date.</span>
          </button>
        </li>
        <li>
          <button className="evaluate-item" onClick={saveConfig} disabled={isSaved} aria-pressed={isSaved}>
            <span>{isSaved ? 'Saved on this device' : 'Save this configuration'}</span>
            <span className="muted small">{isSaved ? `${configSummary(config)}, ${formatPrice(priceFor(config))}` : 'Pick up where you left off later'}</span>
          </button>
        </li>
      </ul>
    </div>
  )
}

function FabricSection() {
  const fabric = getFabric(useStore().config.fabric)
  return (
    <section className="section" id="materials" aria-labelledby="fabric-h">
      <div className="section-head">
        <div>
          <p className="eyebrow">Materials</p>
          <h2 id="fabric-h" className="display editorial-h">
            Feel it before you choose.
          </h2>
        </div>
        <p className="muted">
          Color shifts with the light. See your fabric through the day, look closely at the weave, then hold a free swatch in your own room.
        </p>
      </div>
      <MaterialExplorer />
      <div className="section-foot">
        <ReviewLink intent={{ topics: ['fabric'], myFabric: true }}>What {fabric.name} owners say about color and fabric</ReviewLink>
      </div>
    </section>
  )
}

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'materials', label: 'Materials' },
  { id: 'comfort', label: 'Comfort & fit' },
  { id: 'craft', label: 'Craftsmanship' },
  { id: 'reviews', label: 'Reviews' },
]

/** Compact sticky navigation once the purchase panel has scrolled away. */
function SectionNav() {
  const { config, zip } = useStore()
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('overview')
  const d = deliveryWindow(config, zip)

  useEffect(() => {
    const onScroll = () => {
      const pdp = document.getElementById('overview')
      setVisible(!!pdp && pdp.getBoundingClientRect().bottom < 120)
      let current = 'overview'
      for (const n of NAV) {
        const el = document.getElementById(n.id)
        if (el && el.getBoundingClientRect().top < 160) current = n.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => {
    if (id === 'overview') window.scrollTo({ top: 0, behavior: 'smooth' })
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <nav className={`section-nav${visible ? ' is-visible' : ''}`} aria-label="Product sections" aria-hidden={!visible}>
      <div className="section-nav-inner">
        <ul>
          {NAV.map((n) => (
            <li key={n.id}>
              <button aria-current={active === n.id ? 'true' : undefined} tabIndex={visible ? 0 : -1} onClick={() => go(n.id)}>
                {n.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="section-nav-buy">
          <span className="small tabular">
            {formatPrice(priceFor(config))} <span className="muted">· {config.width}" {getFabric(config.fabric).name} · arrives {d.range}</span>
          </span>
          <button className="btn btn-primary btn-sm" tabIndex={visible ? 0 : -1} onClick={() => go('overview')}>
            Configure &amp; buy
          </button>
        </div>
      </div>
    </nav>
  )
}

function ComfortFitSection() {
  const { config } = useStore()
  const ph = photosFor(config.fabric)
  return (
    <section className="comfort" id="comfort" aria-labelledby="comfort-h">
      <figure className="bleed">
        <img src={ph.src('banner')} alt={`The Sunday Sofa in ${ph.shownIn.name}`} className="bleed-photo bleed-studio" />
      </figure>

      <div className="section comfort-intro">
        <div>
          <p className="eyebrow">Comfort &amp; fit</p>
          <h2 id="comfort-h" className="display editorial-h">
            Made for staying in.
          </h2>
        </div>
        <div className="comfort-copy">
          <p className="lede">
            Slow mornings, long conversations and one more episode. The Sunday pairs generous seat depth with relaxed cushioning and a low-profile
            silhouette.
          </p>
          <dl className="traits-inline">
            <div><dt>Seat</dt><dd>Deep, {PRODUCT.seatDepth}"</dd></div>
            <div><dt>Posture</dt><dd>Relaxed</dd></div>
            <div><dt>Cushions</dt><dd>Soft to medium</dd></div>
            <div><dt>Back</dt><dd>Low profile, {PRODUCT.overallHeight - PRODUCT.seatHeight}" above seat</dd></div>
          </dl>
        </div>
      </div>

      <div className="section section-tight" aria-labelledby="fit-h">
        <h3 id="fit-h" className="display sub-h">
          See how you fit
        </h3>
        <FitGuide />
      </div>

      <div className="section section-tight">
        <div className="suits">
          <div>
            <h3>You’ll love it if…</h3>
            <ul>
              <li>You prefer relaxed, deep seating.</li>
              <li>You enjoy stretching out or curling up.</li>
              <li>You mostly use your sofa for everyday lounging.</li>
            </ul>
          </div>
          <div>
            <h3>Consider another fit if…</h3>
            <ul>
              <li>You prefer firm, upright seating.</li>
              <li>You need substantial upper-back support.</li>
              <li>You prefer shallower seats.</li>
            </ul>
          </div>
        </div>
        <p className="comfort-note small muted">
          Comfort is subjective. These descriptions and the guide above show the Sunday’s shape and scale; they can’t predict how it will feel to you.
          A {POLICY.returnWindowDays}-day return window applies if it isn’t right.
        </p>
        <ReviewLink intent={{ topics: ['comfort'] }}>What owners say about comfort</ReviewLink>
      </div>

      <DimensionsCompact />
    </section>
  )
}

function DimensionsCompact() {
  const { config } = useStore()
  const w = getWidth(config.width)
  const [door, setDoor] = useState('')
  const doorN = Number(door)
  return (
    <div className="section section-tight dims" aria-labelledby="dims-h">
      <h3 id="dims-h" className="display sub-h">
        Dimensions &amp; access
      </h3>
      <div className="dims-grid">
        <div className="dims-photos">
          <DimensionPhoto fabric={config.fabric} width={config.width} view="front" />
          <DimensionPhoto fabric={config.fabric} width={config.width} view="side" />
        </div>
        <div className="dims-side">
          <table className="spec-table">
            <tbody>
              <tr><td>Overall</td><td>{config.width}" W × {w.depth}" D × {PRODUCT.overallHeight}" H</td></tr>
              <tr><td>Seat depth · height</td><td>{PRODUCT.seatDepth}" · {PRODUCT.seatHeight}"</td></tr>
              <tr><td>Arm height · width</td><td>{PRODUCT.armHeight}" · {PRODUCT.armWidth}"</td></tr>
              <tr><td>Arrives as</td><td>{w.seats} seat modules + 2 arms</td></tr>
              <tr><td>Clear opening needed</td><td>{PRODUCT.minDoorway}"</td></tr>
            </tbody>
          </table>
          <div className="field">
            <label htmlFor="door" className="small">Narrowest doorway, hallway or stair turn (inches)</label>
            <input id="door" className="input" inputMode="numeric" value={door} onChange={(e) => setDoor(e.target.value.replace(/[^\d.]/g, ''))} placeholder="e.g. 30" />
            {door && (
              <p className="small" aria-live="polite">
                {doorN >= PRODUCT.minDoorway
                  ? `That’s at least the ${PRODUCT.minDoorway}" the largest module needs.`
                  : `Tight: the largest module needs ${PRODUCT.minDoorway}". Our delivery team can advise before you order.`}
              </p>
            )}
          </div>
          <ReviewLink intent={{ topics: ['fit'] }}>Reviews about fit and getting it inside</ReviewLink>
        </div>
      </div>
    </div>
  )
}

function CraftSection() {
  const { config } = useStore()
  const fabric = getFabric(config.fabric)
  const specs = [
    { k: 'Frame', v: 'Kiln-dried hardwood, glued, dowelled and corner-blocked. Modules connect with concealed steel clips.' },
    { k: 'Suspension', v: 'Sinuous steel springs run front to back under each seat.' },
    { k: 'Cushioning', v: 'High-resilience foam core wrapped in a soft fibre layer. Medium-soft; softens with use.' },
    { k: 'Upholstery', v: `${fabric.name}: ${fabric.composition.toLowerCase()}. ${fabric.feel}.` },
    { k: 'Stitching', v: 'Welted cushion edges with a single line of topstitching either side of the welt.' },
    { k: 'Care', v: `${fabric.care}. Covers zip off. Flip and rotate seat cushions every week or two.` },
  ]
  return (
    <section className="section craft" id="craft" aria-labelledby="craft-h">
      <div className="craft-layout">
        <div className="craft-media-grid">
          <div className="craft-tile craft-tile-large">
            <img src={photo(config.fabric, 'corner')} alt="Arm and seat cushion corner" className="craft-photo" />
          </div>
          {(['arm', 'cushion', 'top'] as const).map((k) => (
            <div key={k} className="craft-tile craft-tile-photo">
              <img src={photo(config.fabric, k)} alt={k === 'arm' ? 'Block arm detail' : k === 'cushion' ? 'Back cushion detail' : 'Seat from above'} className="craft-photo" />
            </div>
          ))}
        </div>
        <div className="craft-copy">
          <p className="eyebrow">Craftsmanship</p>
          <h2 id="craft-h" className="display editorial-h">
            Built to be sat on, every day.
          </h2>
          <dl className="craft-specs">
            {specs.map((s) => (
              <div key={s.k}>
                <dt>{s.k}</dt>
                <dd>{s.v}</dd>
              </div>
            ))}
          </dl>
          <ReviewLink intent={{ topics: ['quality'], longTerm: true }}>How it holds up: owners of 6+ months</ReviewLink>
        </div>
      </div>
    </section>
  )
}

function PolicySection() {
  return (
    <section className="section" id="policy" aria-labelledby="policy-h">
      <div className="section-head">
        <div>
          <p className="eyebrow">Delivery, returns &amp; warranty</p>
          <h2 id="policy-h" className="display">
            What happens after you order.
          </h2>
        </div>
      </div>
      <div className="three-col">
        <div>
          <h3 className="display" style={{ fontSize: 28, marginBottom: 'var(--s2)' }}>
            Delivery
          </h3>
          <p className="small muted">
            {POLICY.delivery} We text a two-hour window a few days before. In-stock sofas arrive in 7–10 days; made-to-order fabrics and sizes take 3–8
            weeks, and you’ll see the estimate before you add to cart.
          </p>
          <ReviewLink intent={{ topics: ['delivery'] }}>Delivery experiences</ReviewLink>
        </div>
        <div>
          <h3 className="display" style={{ fontSize: 28, marginBottom: 'var(--s2)' }}>
            Returns
          </h3>
          <p className="small muted">
            Live with it for up to {POLICY.returnWindowDays} days. If it isn’t right, we collect it from your home and refund you, less a{' '}
            {formatPrice(POLICY.returnPickupFee)} pickup fee. Exchanges for a different fabric or size follow the same process.
          </p>
        </div>
        <div>
          <h3 className="display" style={{ fontSize: 28, marginBottom: 'var(--s2)' }}>
            Warranty
          </h3>
          <p className="small muted">{POLICY.warranty}. Covers structural defects under normal household use.</p>
        </div>
      </div>
    </section>
  )
}
