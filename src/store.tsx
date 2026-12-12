import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_CONFIG, type Config, type FabricId } from './product'
import type { Topic } from './reviews'

export type Route = 'collection' | 'pdp' | 'space' | 'checkout'

export interface SwatchOrder {
  fabrics: FabricId[]
  name: string
  zip: string
  placedAt: string
}

export interface Saved {
  config: Config
  savedAt: string
}

/** A request from elsewhere on the PDP to show reviews with certain filters applied. */
export interface ReviewIntent {
  topics?: Topic[]
  myFabric?: boolean
  myHeight?: boolean
  longTerm?: boolean
  nonce: number
}

interface State {
  fitHeight: number | null
  saved: Saved | null
  config: Config
  zip: string
  cart: Config | null
  swatchSelection: FabricId[]
  swatchOrder: SwatchOrder | null
}

interface Ctx extends State {
  setConfig: (c: Partial<Config>) => void
  setZip: (z: string) => void
  addToCart: () => void
  editCart: () => void
  toggleSwatch: (f: FabricId) => void
  setSwatchOrder: (o: SwatchOrder | null) => void
  swatchOpen: boolean
  openSwatches: (preselect?: FabricId) => void
  closeSwatches: () => void
  resetPrototype: () => void
  saveConfig: () => void
  setFitHeight: (h: number) => void
  reviewIntent: ReviewIntent | null
  showReviews: (i: Omit<ReviewIntent, 'nonce'>) => void
}

const KEY = 'forma-prototype-v1'
const initial: State = { fitHeight: null, saved: null, config: DEFAULT_CONFIG, zip: '', cart: null, swatchSelection: [], swatchOrder: null }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return initial
}

const StoreContext = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  const [swatchOpen, setSwatchOpen] = useState(false)
  const [reviewIntent, setReviewIntent] = useState<ReviewIntent | null>(null)
  const setFitHeight = useCallback((h: number) => setState((s) => ({ ...s, fitHeight: h })), [])
  const showReviews = useCallback((i: Omit<ReviewIntent, 'nonce'>) => setReviewIntent({ ...i, nonce: Date.now() }), [])

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const setConfig = useCallback((c: Partial<Config>) => setState((s) => ({ ...s, config: { ...s.config, ...c } })), [])
  const setZip = useCallback((zip: string) => setState((s) => ({ ...s, zip })), [])
  const addToCart = useCallback(() => setState((s) => ({ ...s, cart: { ...s.config } })), [])
  const editCart = useCallback(() => setState((s) => ({ ...s, config: s.cart ? { ...s.cart } : s.config })), [])
  const toggleSwatch = useCallback(
    (f: FabricId) =>
      setState((s) => {
        const has = s.swatchSelection.includes(f)
        if (has) return { ...s, swatchSelection: s.swatchSelection.filter((x) => x !== f) }
        if (s.swatchSelection.length >= 4) return s
        return { ...s, swatchSelection: [...s.swatchSelection, f] }
      }),
    [],
  )
  const setSwatchOrder = useCallback((o: SwatchOrder | null) => setState((s) => ({ ...s, swatchOrder: o })), [])
  const openSwatches = useCallback((pre?: FabricId) => {
    if (pre)
      setState((s) =>
        s.swatchSelection.includes(pre) || s.swatchSelection.length >= 4
          ? s
          : { ...s, swatchSelection: [...s.swatchSelection, pre] },
      )
    setSwatchOpen(true)
  }, [])
  const closeSwatches = useCallback(() => setSwatchOpen(false), [])
  const resetPrototype = useCallback(() => setState(initial), [])
  const saveConfig = useCallback(
    () => setState((s) => ({ ...s, saved: { config: { ...s.config }, savedAt: new Date().toISOString() } })),
    [],
  )

  const value = useMemo(
    () => ({
      ...state,
      setConfig,
      setZip,
      addToCart,
      editCart,
      toggleSwatch,
      setSwatchOrder,
      swatchOpen,
      openSwatches,
      closeSwatches,
      resetPrototype,
      saveConfig,
      setFitHeight,
      reviewIntent,
      showReviews,
    }),
    [state, swatchOpen, setConfig, setZip, addToCart, editCart, toggleSwatch, setSwatchOrder, openSwatches, closeSwatches, resetPrototype, saveConfig, setFitHeight, reviewIntent, showReviews],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const c = useContext(StoreContext)
  if (!c) throw new Error('StoreProvider missing')
  return c
}

// ---------- Hash routing ----------

const ROUTES: Record<string, Route> = {
  '': 'collection',
  '/': 'collection',
  '/sofas': 'collection',
  '/sofas/sunday': 'pdp',
  '/sofas/sunday/space': 'space',
  '/checkout': 'checkout',
}
export const PATHS: Record<Route, string> = {
  collection: '/sofas',
  pdp: '/sofas/sunday',
  space: '/sofas/sunday/space',
  checkout: '/checkout',
}

const parse = (): Route => ROUTES[window.location.hash.replace(/^#/, '')] ?? 'collection'

export function useRoute() {
  const [route, setRoute] = useState<Route>(parse)
  useEffect(() => {
    let prev = parse()
    const on = () => {
      const next = parse()
      const sameProduct = (prev === 'pdp' || prev === 'space') && (next === 'pdp' || next === 'space')
      setRoute(next)
      if (!sameProduct) window.scrollTo(0, 0)
      prev = next
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const navigate = (r: Route) => {
  window.location.hash = PATHS[r]
}
