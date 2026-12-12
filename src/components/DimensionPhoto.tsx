import { PRODUCT, getWidth, photo, type FabricId, type WidthId } from '../product'

// Sofa bounds within the studio frames (fractions of the image), measured from the photo set.
const BOUNDS = {
  front: { x0: 0.043, x1: 0.958, y0: 0.383, y1: 0.689 },
  side: { x0: 0.043, x1: 0.96, y0: 0.134, y1: 0.848 },
}

/** Real photo with the selected configuration's measurements drawn over it. */
export function DimensionPhoto({ fabric, width, view }: { fabric: FabricId; width: WidthId; view: 'front' | 'side' }) {
  const b = BOUNDS[view]
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`
  const depth = getWidth(width).depth
  const armY = b.y1 - (PRODUCT.armHeight / PRODUCT.overallHeight) * (b.y1 - b.y0)
  return (
    <figure className="dim-photo">
      <img src={photo(fabric, view)} alt={view === 'front' ? `Front view, ${width} inches wide` : `Side view, ${depth} inches deep`} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {/* horizontal measure under the sofa */}
        <line x1={b.x0 * 100} y1={b.y1 * 100 + 5} x2={b.x1 * 100} y2={b.y1 * 100 + 5} />
        <line x1={b.x0 * 100} y1={b.y1 * 100 + 3.5} x2={b.x0 * 100} y2={b.y1 * 100 + 6.5} />
        <line x1={b.x1 * 100} y1={b.y1 * 100 + 3.5} x2={b.x1 * 100} y2={b.y1 * 100 + 6.5} />
        {/* overall height on the outer edge */}
        <line x1={(view === 'front' ? b.x0 - 0.02 : b.x1 + 0.02) * 100} y1={b.y0 * 100} x2={(view === 'front' ? b.x0 - 0.02 : b.x1 + 0.02) * 100} y2={b.y1 * 100} />
        {view === 'side' && <line x1={(b.x0 - 0.02) * 100} y1={armY * 100} x2={(b.x0 - 0.02) * 100} y2={b.y1 * 100} />}
      </svg>
      <span className="dim-label" style={{ left: pct((b.x0 + b.x1) / 2), top: pct(b.y1 + 0.065), transform: 'translateX(-50%)' }}>
        {view === 'front' ? `${width}" wide` : `${depth}" deep`}
      </span>
      {view === 'front' ? (
        <span className="dim-label dim-label-v" style={{ left: pct(b.x0 - 0.02), top: pct(b.y0 - 0.06) }}>
          {PRODUCT.overallHeight}" high
        </span>
      ) : (
        <>
          <span className="dim-label dim-label-v" style={{ left: pct(b.x1 + 0.02), top: pct(b.y0 - 0.05), transform: 'translateX(-100%)' }}>
            {PRODUCT.overallHeight}" back
          </span>
          <span className="dim-label dim-label-v" style={{ left: pct(b.x0 - 0.02), top: pct(armY - 0.05) }}>
            {PRODUCT.armHeight}" arm
          </span>
        </>
      )}
    </figure>
  )
}
