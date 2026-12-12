// Centralized product configuration model.
// All inventory, pricing, dimensions, delivery and policy data are fictional prototype assumptions.

export type WidthId = 84 | 96 | 108
export type FabricId = 'oat' | 'ivory' | 'moss' | 'umber'

export interface WidthOption {
  id: WidthId
  label: string
  basePrice: number
  seats: number
  /** Overall depth in inches */
  depth: number
}

export interface Fabric {
  id: FabricId
  name: string
  material: string
  surcharge: number
  /** Lead time for 84" and 96" configurations */
  leadTime: LeadTime
  /** Base color plus shade/highlight for illustrative renders */
  color: string
  shade: string
  light: string
  /** Texture style for illustrative renders */
  texture: 'linen' | 'weave' | 'velvet'
  composition: string
  care: string
  feel: string
}

export interface LeadTime {
  minDays: number
  maxDays: number
  label: string
  status: 'in-stock' | 'made-to-order'
}

export const WIDTHS: WidthOption[] = [
  { id: 84, label: '84"', basePrice: 2195, seats: 2, depth: 38 },
  { id: 96, label: '96"', basePrice: 2495, seats: 3, depth: 38 },
  { id: 108, label: '108"', basePrice: 2895, seats: 3, depth: 38 },
]

const IN_STOCK: LeadTime = { minDays: 7, maxDays: 10, label: '7–10 days', status: 'in-stock' }

export const FABRICS: Fabric[] = [
  {
    id: 'oat',
    name: 'Oat',
    material: 'Performance linen',
    surcharge: 0,
    leadTime: IN_STOCK,
    color: '#D6C9B1',
    shade: '#B9AB92',
    light: '#E6DCC9',
    texture: 'linen',
    composition: 'Linen-look performance blend',
    care: 'Spot clean with mild soap and water',
    feel: 'Dry hand, slightly slubbed, matte',
  },
  {
    id: 'ivory',
    name: 'Ivory',
    material: 'Textured weave',
    surcharge: 150,
    leadTime: { minDays: 21, maxDays: 28, label: '3–4 weeks', status: 'made-to-order' },
    color: '#ECE6D9',
    shade: '#D3CBBB',
    light: '#F6F2EA',
    texture: 'weave',
    composition: 'Textured bouclé-style weave',
    care: 'Professional cleaning recommended',
    feel: 'Soft, nubby, visible loop texture',
  },
  {
    id: 'moss',
    name: 'Moss',
    material: 'Performance velvet',
    surcharge: 250,
    leadTime: { minDays: 35, maxDays: 42, label: '5–6 weeks', status: 'made-to-order' },
    color: '#5F6A48',
    shade: '#47512F',
    light: '#7A8660',
    texture: 'velvet',
    composition: 'Performance velvet with short pile',
    care: 'Spot clean; brush pile to refresh',
    feel: 'Smooth, dense pile; color shifts with light',
  },
  {
    id: 'umber',
    name: 'Umber',
    material: 'Performance linen',
    surcharge: 0,
    leadTime: IN_STOCK,
    color: '#6E4D39',
    shade: '#563A29',
    light: '#87634C',
    texture: 'linen',
    composition: 'Linen-look performance blend',
    care: 'Spot clean with mild soap and water',
    feel: 'Dry hand, slightly slubbed, matte',
  },
]

/** All 108" configurations are made to order. */
export const MADE_TO_ORDER_108: LeadTime = {
  minDays: 42,
  maxDays: 56,
  label: '6–8 weeks',
  status: 'made-to-order',
}

export const PRODUCT = {
  id: 'sunday',
  name: 'The Sunday Sofa',
  tagline: 'A deep, low modular sofa for relaxed everyday living.',
  description:
    'Generous 25" seats, soft-edged block arms and loose back cushions you can rearrange. Built to be lived on, not just looked at.',
  seatDepth: 25,
  seatHeight: 18,
  overallHeight: 32,
  armHeight: 24,
  armWidth: 8,
  legHeight: 2,
  /** Minimum doorway clearance assumption for delivery */
  minDoorway: 32,
}

export const POLICY = {
  swatchArrival: '2–3 days',
  swatchMax: 4,
  returnWindowDays: 30,
  returnPickupFee: 149,
  warranty: 'Lifetime frame warranty · 5 years on cushions and springs',
  delivery: 'White-glove delivery to the room of your choice, setup and packaging removal included.',
}

export const getWidth = (id: WidthId) => WIDTHS.find((w) => w.id === id)!
export const getFabric = (id: FabricId) => FABRICS.find((f) => f.id === id)!

export interface Config {
  width: WidthId
  fabric: FabricId
}

export const DEFAULT_CONFIG: Config = { width: 96, fabric: 'oat' }

export const priceFor = (c: Config) => getWidth(c.width).basePrice + getFabric(c.fabric).surcharge

export const leadTimeFor = (c: Config): LeadTime =>
  c.width === 108 ? MADE_TO_ORDER_108 : getFabric(c.fabric).leadTime

export const formatPrice = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const formatDelta = (n: number) => (n === 0 ? 'Included' : `${n > 0 ? '+' : '−'}${formatPrice(Math.abs(n))}`)

export const configSummary = (c: Config) => {
  const f = getFabric(c.fabric)
  return `${c.width}" · ${f.name} ${f.material.toLowerCase()}`
}

// ---------- Simulated delivery logic ----------

export interface ZipResult {
  ok: boolean
  region?: string
  transitDays?: number
  message: string
}

/** Simulated: region is inferred from the first digit of the ZIP. */
export function checkZip(zip: string): ZipResult {
  if (!/^\d{5}$/.test(zip)) return { ok: false, message: 'Enter a 5-digit ZIP code.' }
  if (zip.startsWith('96') || zip.startsWith('99') || zip.startsWith('006') || zip.startsWith('009')) {
    return {
      ok: false,
      message: 'White-glove delivery isn’t available to this ZIP in the prototype. Try a mainland US ZIP.',
    }
  }
  const d = Number(zip[0])
  if (d <= 3) return { ok: true, region: 'East Coast', transitDays: 0, message: 'Ships from our East Coast workshop.' }
  if (d <= 7) return { ok: true, region: 'Central', transitDays: 2, message: 'Ships from our East Coast workshop, +2 days transit.' }
  return { ok: true, region: 'West Coast', transitDays: 3, message: 'Ships from our East Coast workshop, +3 days transit.' }
}

const addDays = (d: Date, n: number) => {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}
const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

/** Delivery window as calendar dates. Uses today's date; ZIP adds simulated transit. */
export function deliveryWindow(c: Config, zip?: string) {
  const lt = leadTimeFor(c)
  const z = zip ? checkZip(zip) : undefined
  const extra = z?.ok ? z.transitDays ?? 0 : 0
  const today = new Date()
  const start = addDays(today, lt.minDays + extra)
  const end = addDays(today, lt.maxDays + extra)
  return {
    leadTime: lt,
    zip: z,
    range: `${fmtDate(start)} – ${fmtDate(end)}`,
    extra,
  }
}

export const swatchArrivalRange = () => {
  const t = new Date()
  return `${fmtDate(addDays(t, 2))} – ${fmtDate(addDays(t, 3))}`
}

// ---------- Collection ----------

export interface CollectionItem {
  id: string
  name: string
  from: number
  description: string
  interactive: boolean
  variant: 'sunday' | 'harbor' | 'linden'
  fabric: FabricId
  width: number
}

export const COLLECTION: CollectionItem[] = [
  {
    id: 'sunday',
    name: 'The Sunday Sofa',
    from: 2195,
    description: 'Deep, low and modular. Made for lying down as much as sitting up.',
    interactive: true,
    variant: 'sunday',
    fabric: 'oat',
    width: 96,
  },
  {
    id: 'harbor',
    name: 'The Harbor Sofa',
    from: 2695,
    description: 'A tailored tight back on tapered legs, for a more upright sit.',
    interactive: false,
    variant: 'harbor',
    fabric: 'umber',
    width: 90,
  },
  {
    id: 'linden',
    name: 'The Linden Sofa',
    from: 1795,
    description: 'A slimmer profile on solid wood legs, sized for smaller rooms.',
    interactive: false,
    variant: 'linden',
    fabric: 'moss',
    width: 72,
  },
]

// ---------- Faster-delivery alternatives ----------

export interface Alternative {
  config: Config
  priceDelta: number
  leadTime: LeadTime
  changes: string
  fastest?: boolean
}

/** Configurations that arrive strictly sooner than the current one, closest matches first. */
export function fasterAlternatives(c: Config, limit = 3): Alternative[] {
  const current = leadTimeFor(c)
  const out: (Alternative & { score: number })[] = []
  for (const w of WIDTHS)
    for (const f of FABRICS) {
      const alt = { width: w.id, fabric: f.id }
      const lt = leadTimeFor(alt)
      if (lt.minDays >= current.minDays || lt.maxDays >= current.maxDays) continue
      const sameWidth = w.id === c.width
      const sameFabric = f.id === c.fabric
      const changes = [!sameWidth && `${w.id}" instead of ${c.width}"`, !sameFabric && `${f.name} ${f.material.toLowerCase()}`]
        .filter(Boolean)
        .join(' · ')
      const priceDelta = priceFor(alt) - priceFor(c)
      // Prefer keeping the width, then the fabric, then the smallest price change, then the fastest.
      const score = (sameWidth ? 0 : 1000) + (sameFabric ? 0 : 100) + Math.abs(priceDelta) / 50 + lt.minDays / 100
      out.push({ config: alt, priceDelta, leadTime: lt, changes, score })
    }
  const sorted = out.sort((a, b) => a.score - b.score)
  // Always include the closest in-stock option, since it's the fastest way to get the sofa.
  const fastest = sorted.find((a) => a.leadTime.status === 'in-stock')
  const picked = sorted.filter((a) => a !== fastest).slice(0, fastest ? limit - 1 : limit)
  if (fastest) picked.push(fastest)
  return picked.map((a) => ({ ...a, fastest: a === fastest }))
}

// ---------- Photography ----------
// Prototype photo sets, one per fabric, all of the same sofa from matching camera positions.
export type PhotoSlot = 'lifestyle' | 'banner' | 'three-quarter' | 'front' | 'side' | 'top' | 'corner' | 'arm' | 'seat' | 'cushion' | 'swatch'

export const photo = (fabricId: FabricId, slot: PhotoSlot) => `/photos/${fabricId}/${slot}.jpg`
/** Transparent cut-out of the front view, for placing the sofa in a room. */
export const cutout = (fabricId: FabricId) => `/photos/${fabricId}/cutout.png`

/** Kept for existing call sites: every fabric now has its own set. */
export function photosFor(fabricId: FabricId) {
  return { set: fabricId, exact: true, shownIn: getFabric(fabricId), src: (slot: PhotoSlot) => photo(fabricId, slot) }
}
