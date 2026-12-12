import { StoreProvider, useRoute, useStore, PATHS } from './store'
import { Collection } from './pages/Collection'
import { ProductPage } from './pages/ProductPage'
import { SeeInSpace } from './pages/SeeInSpace'
import { Checkout } from './pages/Checkout'
import { SwatchDrawer } from './components/Dialogs'

function Header() {
  const { cart } = useStore()
  const route = useRoute()
  return (
    <header className="site-header">
      <a href={`#${PATHS.collection}`} className="wordmark">
        Forma
      </a>
      <nav className="site-nav" aria-label="Primary">
        <a href={`#${PATHS.collection}`} aria-current={route === 'collection' ? 'page' : undefined}>
          Sofas
        </a>
        <a href={`#${PATHS.collection}`}>Chairs</a>
        <a href={`#${PATHS.collection}`}>Fabrics</a>
      </nav>
      <div style={{ display: 'flex', gap: 'var(--s4)', alignItems: 'center' }}>
        <span className="proto-flag">Prototype</span>
        <a href={`#${PATHS.checkout}`} className="small" style={{ textDecoration: 'none' }}>
          Cart ({cart ? 1 : 0})
        </a>
      </div>
    </header>
  )
}

function Footer() {
  const { resetPrototype } = useStore()
  return (
    <footer className="site-footer">
      <span>Forma is a fictional brand. All products, pricing, inventory and delivery data are prototype assumptions.</span>
      <button className="link xs" onClick={() => { resetPrototype(); window.location.hash = PATHS.collection }}>
        Reset prototype state
      </button>
    </footer>
  )
}

function Routes() {
  const route = useRoute()
  return (
    <>
      <Header />
      <main>
        {route === 'collection' && <Collection />}
        {(route === 'pdp' || route === 'space') && <ProductPage />}
        {route === 'space' && <SeeInSpace />}
        {route === 'checkout' && <Checkout />}
      </main>
      <Footer />
      <SwatchDrawer />
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Routes />
    </StoreProvider>
  )
}
