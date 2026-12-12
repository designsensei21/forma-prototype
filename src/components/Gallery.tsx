import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Dialog, Modal, ModalOverlay } from 'react-aria-components'
import { getFabric, getWidth, photosFor, type Config } from '../product'
import { DimensionPhoto } from './DimensionPhoto'
import { RoomPreview } from './RoomPreview'

interface Shot {
  id: string
  /** The customer question this image answers. */
  question: string
  title: string
  caption: string
  fill?: boolean // image fills the frame edge to edge
  photo?: boolean // placeholder photography rather than an illustration
  render: () => ReactNode
}

function Photo({ src, alt, position = 'center', studio = true }: { src: string; alt: string; position?: string; studio?: boolean }) {
  return <img className={`gallery-photo${studio ? ' is-studio' : ''}`} src={src} alt={alt} style={{ objectPosition: position }} draggable={false} />
}

export function useShots(config: Config): Shot[] {
  const fabric = getFabric(config.fabric)
  const W = config.width
  const ph = photosFor(config.fabric)
  return useMemo(
    () => [
      {
        id: 'life',
        question: 'How does it feel in a home?',
        title: 'At home',
        caption: `Styled in a living room. Rug, table and decor are not included.`,
        fill: true,
        photo: true,
        render: () => <Photo src={ph.src('lifestyle')} alt={`Sofa in ${ph.shownIn.name} in a living room`} studio={false} />,
      },
      {
        id: 'three-quarter',
        question: 'What shape is it, really?',
        title: 'Three-quarter view',
        caption: 'Deep seat, square block arms and loose back cushions on a low base.',
        fill: true,
        photo: true,
        render: () => <Photo src={ph.src('three-quarter')} alt={`Three-quarter view in ${ph.shownIn.name}`} />,
      },
      {
        id: 'front',
        question: 'How wide is it?',
        title: 'Front view',
        caption: `Photographed at 98" with two seat cushions. Your ${W}" has the same arms, back and 25" seat${getWidth(W).seats === 2 ? '' : `, with ${getWidth(W).seats} seat cushions`}. See Dimensions for exact measurements.`,
        fill: true,
        photo: true,
        render: () => <Photo src={ph.src('front')} alt={`Front view in ${ph.shownIn.name}`} />,
      },
      {
        id: 'side',
        question: 'How deep and tall?',
        title: 'Side profile',
        caption: '38" deep with a 24" arm and a lower 32" back.',
        fill: true,
        photo: true,
        render: () => <Photo src={ph.src('side')} alt={`Side profile in ${ph.shownIn.name}`} />,
      },
      {
        id: 'detail',
        question: 'What does the fabric look like up close?',
        title: 'Cushion and fabric',
        caption: `${fabric.composition}. ${fabric.feel}.`,
        fill: true,
        photo: true,
        render: () => <Photo src={ph.src('cushion')} alt={`Cushion close-up in ${ph.shownIn.name}`} />,
      },
      {
        id: 'seat',
        question: 'How deep is the seat?',
        title: 'Seat depth',
        caption: `A ${25}" deep seat with loose, reversible cushions. Try your height in “See how you fit”.`,
        fill: true,
        photo: true,
        render: () => <Photo src={ph.src('seat')} alt="Seat cushion and arm" />,
      },
      {
        id: 'dims',
        question: 'Will it fit?',
        title: 'Dimensions',
        caption: `${W}" W × 38" D × 32" H · seat 25" deep, 18" high.`,
        fill: true,
        photo: true,
        render: () => <DimensionPhoto fabric={config.fabric} width={W} view="front" />,
      },
    ],
    [fabric, W, ph.set, config.fabric],
  )
}

const Arrow = ({ dir }: { dir: 'l' | 'r' }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
    <path d={dir === 'l' ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'} stroke="currentColor" strokeWidth="1.5" fill="none" />
  </svg>
)

export function Gallery({ config }: { config: Config }) {
  const shots = useShots(config)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const shot = shots[index]
  const go = (d: number) => setIndex((i) => (i + d + shots.length) % shots.length)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  useEffect(() => setZoom(1), [index, open])

  return (
    <div className="gallery">
      <div style={{ position: 'relative' }}>
        <button className={`gallery-main${shot.fill ? ' is-fill' : ''}`} onClick={() => setOpen(true)} aria-label={`Enlarge: ${shot.title}`}>
          <div className="frame">{shot.render()}</div>
        </button>
        <div className="gallery-arrows">
          <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous image">
            <Arrow dir="l" />
          </button>
          <button className="icon-btn" onClick={() => go(1)} aria-label="Next image">
            <Arrow dir="r" />
          </button>
        </div>
      </div>

      <div className="gallery-caption-row" aria-live="polite">
        <p className="small">
          <span className="gallery-q">{shot.question}</span> {shot.caption}
        </p>
        <span className="xs muted tabular">
          {index + 1} / {shots.length}
        </span>
      </div>

      <div className="gallery-thumbs" role="list">
        {shots.map((s, i) => (
          <button key={s.id} role="listitem" className="thumb" aria-current={i === index} aria-label={`${i + 1}. ${s.title}: ${s.question}`} onClick={() => setIndex(i)}>
            <div className="thumb-inner">{s.render()}</div>
          </button>
        ))}
      </div>

      <RoomPreview />

      <ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable>
        <Modal className="lightbox">
          <Dialog aria-label={`${shot.title}, enlarged`} style={{ display: 'contents' }}>
            <div className="lightbox-top">
              <div>
                <p className="eyebrow">
                  {index + 1} / {shots.length} · {shot.question}
                </p>
                <p className="display" style={{ fontSize: 28 }}>
                  {shot.title}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="icon-btn" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} aria-label="Zoom out">
                  −
                </button>
                <button className="icon-btn" onClick={() => setZoom((z) => Math.min(3, z + 0.5))} aria-label="Zoom in">
                  +
                </button>
                <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
                  ✕
                </button>
              </div>
            </div>
            <div className="lightbox-stage">
              <div className="frame" style={{ transform: `scale(${zoom})`, position: 'relative' }}>
                {shot.render()}
              </div>
            </div>
            <div className="lightbox-bottom">
              <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous image">
                <Arrow dir="l" />
              </button>
              <span className="small muted" style={{ alignSelf: 'center', maxWidth: 560, textAlign: 'center' }}>
                {shot.caption}
              </span>
              <button className="icon-btn" onClick={() => go(1)} aria-label="Next image">
                <Arrow dir="r" />
              </button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  )
}
