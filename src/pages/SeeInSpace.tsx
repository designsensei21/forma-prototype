import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Dialog, Modal, ModalOverlay } from 'react-aria-components'
import {
  FABRICS,
  PRODUCT,
  WIDTHS,
  deliveryWindow,
  formatDelta,
  formatPrice,
  getFabric,
  getWidth,
  cutout,
  leadTimeFor,
  photo,
  priceFor,
  type WidthId,
} from '../product'
import { navigate, useStore } from '../store'
import { ArPanel } from '../components/ArPanel'
import { removePaintedArea } from '../lib/removeObject'

type Source = 'upload' | 'ar'
const SAMPLE = '/photos/rooms/sample-upload.jpg'
const SAMPLE_CLEAN = '/photos/rooms/sample-upload-clean.jpg'
type Pt = { x: number; y: number }
interface Calibration {
  a: Pt
  b: Pt
  inches: number
}

const ROOM_ASPECT = 4 / 3
const DEFAULT_POS: Record<Source, Pt> = {
  upload: { x: 0.5, y: 0.85 },
  ar: { x: 0.5, y: 0.85 },
}
/** Rough default for an uncalibrated photo: sofa body spans ~45% of a 96" frame. */
const UNCALIBRATED_PER_INCH = 0.45 / 96

/** Session-only memory so reopening the overlay restores the room, photo, position and scale. */
/** Which way the sofa faces: straight at the camera, or turned to sit along an angled wall. */
type Facing = 'front' | 'left' | 'right'
// The three-quarter cut-out of a 98" sofa spans about 102" × 40" in the frame (measured from the photo set).
const ANGLE_W = 101.7 / 98
const ANGLE_H = 40

const session = {
  source: 'upload' as Source,
  upload: null as string | null,
  original: null as string | null, // photo before the existing sofa was removed
  uploadAspect: ROOM_ASPECT,
  pos: { ...DEFAULT_POS } as Record<Source, Pt>,
  calib: null as Calibration | null,
  facing: { upload: 'front', ar: 'front' } as Record<Source, Facing>,
  placed: false, // the Sunday is only placed once the existing sofa is cleared (or there isn't one)
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** Sample room placement, shared with the PDP preview so both show the same composition. */
export const SAMPLE_SCENE = {
  room: SAMPLE,
  clean: SAMPLE_CLEAN,
  aspect: 1500 / 2000,
  calib: { a: { x: 920 / 1500, y: 0.52 }, b: { x: 1225 / 1500, y: 0.52 }, inches: 40 },
  /** Coffee table cut from the photo, drawn over the sofa so the sofa sits behind it. */
  occluder: '/photos/rooms/sample-table.png',
  /** Back against the window wall, left arm at the corner; the front base line sits where the old sofa's did. */
  left: 0.4,
  bottom: 0.7025,
  pos: { x: 0.685, y: 0.7025 },
  angleW: ANGLE_W,
  angleH: ANGLE_H,
}

const samplePerInch = () => {
  const c = SAMPLE_SCENE.calib
  return Math.hypot(c.b.x - c.a.x, (c.b.y - c.a.y) / SAMPLE_SCENE.aspect) / c.inches
}
/** Where the sofa goes in the sample room for a given width: left arm at the corner, back to the wall. */
export const samplePos = (width: number) => ({ x: SAMPLE_SCENE.left + (width * ANGLE_W * samplePerInch()) / 2, y: SAMPLE_SCENE.bottom })

/** Open the try-on straight into the sample room with the existing sofa already removed. */
export function primeSampleScene(width: number) {
  Object.assign(session, {
    source: 'upload',
    upload: SAMPLE_CLEAN,
    original: SAMPLE,
    uploadAspect: SAMPLE_SCENE.aspect,
    calib: SAMPLE_SCENE.calib,
    pos: { ...session.pos, upload: samplePos(width) },
    facing: { ...session.facing, upload: 'left' },
    placed: true,
  })
}

export function SeeInSpace() {
  const { config, setConfig, zip, addToCart } = useStore()
  const fabric = getFabric(config.fabric)
  const width = getWidth(config.width)
  const d = deliveryWindow(config, zip)

  const [source, setSource] = useState<Source>(session.source)
  const [upload, setUpload] = useState<string | null>(session.upload)
  const [uploadAspect, setUploadAspect] = useState(session.uploadAspect)
  const [posBy, setPosBy] = useState<Record<Source, Pt>>(session.pos)
  const [calib, setCalib] = useState<Calibration | null>(session.calib)
  const [facingBy, setFacingBy] = useState<Record<Source, Facing>>(session.facing)
  const [original, setOriginal] = useState<string | null>(session.original)
  const [placed, setPlaced] = useState(session.placed)
  const [brush, setBrush] = useState<{ size: number } | null>(null)
  const [removing, setRemoving] = useState(false)
  const brushRef = useRef<HTMLCanvasElement>(null)
  const painting = useRef(false)
  const [calibDraft, setCalibDraft] = useState<Calibration | null>(null)
  const [uploadError, setUploadError] = useState('')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [vp, setVp] = useState({ w: 0, h: 0 })
  const [dropping, setDropping] = useState(false)
  const [announce, setAnnounce] = useState('')

  const viewportRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const drag = useRef<
    | { kind: 'sofa'; id: number; sx: number; sy: number; o: Pt }
    | { kind: 'pan'; id: number; sx: number; sy: number; o: Pt }
    | { kind: 'handle'; which: 'a' | 'b'; id: number; sx: number; sy: number; o: Pt }
    | null
  >(null)

  // persist to session memory
  useEffect(() => {
    Object.assign(session, { source, upload, uploadAspect, pos: posBy, calib, facing: facingBy, original, placed })
  }, [source, upload, uploadAspect, posBy, calib, facingBy, original, placed])

  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setVp({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const showingPhoto = source === 'upload' && !!upload
  const showingEmptyUpload = source === 'upload' && !upload
  const aspect = source === 'upload' ? uploadAspect : ROOM_ASPECT
  const stageW = Math.max(0, Math.min(vp.w, vp.h * aspect))
  const stageH = stageW / aspect

  // Sofa geometry (fractions of stage). Scale comes from the room or the photo calibration, never from the user directly.
  const perInch = calib ? Math.hypot(calib.b.x - calib.a.x, (calib.b.y - calib.a.y) / aspect) / calib.inches : UNCALIBRATED_PER_INCH
  const W = config.width
  const facing = facingBy[source]
  const elW = facing === 'front' ? W * perInch : W * ANGLE_W * perInch
  const elH = (facing === 'front' ? PRODUCT.overallHeight : ANGLE_H) * perInch * aspect
  const pos = posBy[source]

  // Portrait screens: enlarge the view (not the sofa) so the room fills more of the screen,
  // capped so the whole sofa still fits across the width. Applies equally to room and sofa.
  const portrait = vp.h > vp.w * 1.1
  const base = portrait && stageW > 0 ? Math.max(1, Math.min(vp.h / stageH, (vp.w * 0.92) / (elW * stageW))) : 1
  const frameW = portrait ? vp.w : stageW
  const frameH = portrait ? Math.min(vp.h, stageH * base) : stageH
  const scale = base * zoom
  const sofaStyle = {
    left: `${(pos.x - elW / 2) * 100}%`,
    top: `${(pos.y - elH) * 100}%`,
    width: `${elW * 100}%`,
    height: `${elH * 100}%`,
  }

  const clampPan = (p: Pt, z = zoom) => {
    const mx = Math.max(0, (stageW * base * z - frameW) / 2)
    const my = Math.max(0, (stageH * base * z - frameH) / 2)
    return { x: clamp(p.x, -mx, mx), y: clamp(p.y, -my, my) }
  }
  const centerOn = (p: Pt, z = zoom) =>
    clampPan({ x: (0.5 - p.x) * stageW * base * z, y: (0.5 - (p.y - elH / 2)) * stageH * base * z }, z)
  const setZoomTo = (z: number) => {
    const nz = clamp(Math.round(z * 4) / 4, 1, 3)
    setZoom(nz)
    setPan((p) => clampPan(p, nz))
  }
  const fitView = () => {
    setZoom(1)
    setPan(centerOn(posBy[source], 1))
  }
  // keep the sofa in view when the layout, source or size changes
  useEffect(() => {
    setPan(centerOn(posBy[source]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portrait, source, vp.w, vp.h, base])
  const setPos = (p: Pt) => setPosBy((s) => ({ ...s, [source]: { x: clamp(p.x, 0.04, 0.96), y: clamp(p.y, 0.15, 1.02) } }))
  const resetPosition = () => {
    setPosBy((s) => ({ ...s, [source]: DEFAULT_POS[source] }))
    setZoom(1)
    setPan(centerOn(DEFAULT_POS[source], 1))
    setAnnounce('Sofa position reset')
  }

  // ---- pointer handling ----
  const start = (e: React.PointerEvent, info: NonNullable<typeof drag.current>) => {
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = info
  }
  const onMove = (e: React.PointerEvent) => {
    const dr = drag.current
    if (!dr || dr.id !== e.pointerId) return
    const dx = e.clientX - dr.sx
    const dy = e.clientY - dr.sy
    if (dr.kind === 'pan') {
      setPan(clampPan({ x: dr.o.x + dx, y: dr.o.y + dy }))
    } else if (dr.kind === 'sofa') {
      setPos({ x: dr.o.x + dx / (stageW * scale), y: dr.o.y + dy / (stageH * scale) })
    } else if (dr.kind === 'handle' && calibDraft) {
      const p = { x: clamp(dr.o.x + dx / (stageW * scale), 0, 1), y: clamp(dr.o.y + dy / (stageH * scale), 0, 1) }
      setCalibDraft({ ...calibDraft, [dr.which]: p })
    }
  }
  const onUp = () => (drag.current = null)

  const onSofaKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.01
    const m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    const v = m[e.key]
    if (!v) return
    e.preventDefault()
    setPos({ x: pos.x + v[0], y: pos.y + v[1] })
  }

  // ---- upload ----
  const acceptFile = (f?: File) => {
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setUploadError('That file isn’t an image. Try a JPG or PNG photo of your room.')
      return
    }
    setUploadError('')
    if (upload?.startsWith('blob:')) URL.revokeObjectURL(upload)
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => {
      setUploadAspect(img.naturalWidth / img.naturalHeight)
      setUpload(url)
      setOriginal(null)
      setPlaced(false)
      setSource('upload')
      setCalib(null)
      setPosBy((s) => ({ ...s, upload: DEFAULT_POS.upload }))
      fitView()
      setAnnounce('Photo loaded. Remove your current sofa, or confirm there isn’t one, to place the Sunday.')
    }
    img.onerror = () => setUploadError('We couldn’t read that image in this browser. Try a JPG or PNG.')
    img.src = url
  }

  /** Demo: a real living-room photo with the scale pre-set from the 40" window shade on the back wall. */
  const loadSample = () => {
    if (upload?.startsWith('blob:')) URL.revokeObjectURL(upload)
    setUploadError('')
    setUploadAspect(1500 / 2000)
    setUpload(SAMPLE)
    setOriginal(null)
    setPlaced(false)
    setSource('upload')
    setCalib(SAMPLE_SCENE.calib)
    setPosBy((s) => ({ ...s, upload: samplePos(config.width) }))
    setFacingBy((s) => ({ ...s, upload: 'left' }))
    fitView()
    setAnnounce('Sample photo loaded. Remove the existing sofa to place the Sunday.')
  }

  // ---- remove the existing sofa ----
  const startRemoval = () => {
    if (!upload) return
    fitView()
    if (upload === SAMPLE) {
      // the sample photo has a carefully prepared clean version
      setOriginal(SAMPLE)
      setUpload(SAMPLE_CLEAN)
      setPosBy((s) => ({ ...s, upload: samplePos(config.width) }))
      setPlaced(true)
      setAnnounce('Existing sofa removed. The Sunday is placed where it stood.')
      return
    }
    setBrush({ size: 0.06 })
  }
  const undoRemoval = () => {
    if (!original) return
    if (upload?.startsWith('blob:')) URL.revokeObjectURL(upload)
    setUpload(original)
    setOriginal(null)
    setPlaced(false)
    setAnnounce('Original photo restored')
  }
  const lastPaint = useRef<{ x: number; y: number } | null>(null)
  /** Paint a continuous stroke: join each pointer position to the previous one so fast strokes leave no gaps. */
  const paintAt = (e: React.PointerEvent<HTMLCanvasElement>, startStroke = false) => {
    const c = brushRef.current
    if (!c || !brush) return
    const r = c.getBoundingClientRect()
    const p = { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height }
    const from = startStroke || !lastPaint.current ? p : lastPaint.current
    const ctx = c.getContext('2d')!
    ctx.strokeStyle = 'rgba(214, 90, 60, 0.55)'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = brush.size * c.width * 2
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(p.x + 0.01, p.y)
    ctx.stroke()
    lastPaint.current = p
  }
  const applyRemoval = async () => {
    if (!upload || !brushRef.current) return
    setRemoving(true)
    try {
      const url = await removePaintedArea(upload, brushRef.current)
      setOriginal((o) => o ?? upload)
      setUpload(url)
      setBrush(null)
      setPlaced(true)
      setAnnounce('Existing sofa removed. Drag the Sunday into place.')
    } finally {
      setRemoving(false)
    }
  }

  const startCalibration = () => {
    fitView()
    setCalibDraft(calib ?? { a: { x: 0.35, y: 0.6 }, b: { x: 0.65, y: 0.6 }, inches: 36 })
  }
  const applyCalibration = () => {
    if (!calibDraft || !(calibDraft.inches > 0)) return
    setCalib(calibDraft)
    setCalibDraft(null)
    setAnnounce(`Scale set from a ${calibDraft.inches} inch reference`)
  }

  const close = () => navigate('pdp')
  const buy = () => {
    addToCart()
    navigate('checkout')
  }

  const sourceLabel = (s: Source) => (s === 'upload' ? 'Your photo' : 'View in AR')

  return (
    <ModalOverlay className="tryon-overlay" isOpen onOpenChange={(o) => !o && close()} isDismissable={false} isKeyboardDismissDisabled={!!calibDraft}>
      <Modal className="tryon">
        <Dialog className="tryon-dialog" aria-label="See in your space: The Sunday Sofa">
          {/* Top bar */}
          <header className="tryon-top">
            <button className="tryon-back" onClick={close}>
              <span aria-hidden>←</span> <span>Back to product</span>
            </button>
            <div className="tryon-title">
              <span className="display">See in your space</span>
              <span className="xs">The Sunday Sofa</span>
            </div>
            <div className="tryon-source" role="group" aria-label="Preview mode">
              {(['upload', 'ar'] as Source[]).map((s) => (
                <button
                  key={s}
                  aria-pressed={source === s}
                  onClick={() => {
                    setCalibDraft(null)
                    fitView()
                    setBrush(null)
                    setSource(s)
                  }}
                >
                  {sourceLabel(s)}
                </button>
              ))}
            </div>
          </header>

          {/* Canvas */}
          <div
            className={`tryon-canvas${dropping ? ' is-dropping' : ''}`}
            ref={viewportRef}
            onDragOver={(e) => {
              e.preventDefault()
              setDropping(true)
            }}
            onDragLeave={() => setDropping(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDropping(false)
              acceptFile(e.dataTransfer.files?.[0])
            }}
          >
            {source === 'ar' ? (
              <ArPanel fabric={config.fabric} />
            ) : showingEmptyUpload ? (
              <div className="tryon-empty">
                <h2 className="display">Use a photo of your room</h2>
                <ol className="tryon-steps small">
                  <li>Photograph the wall where the sofa will go. Stand back so the whole wall is in frame.</li>
                  <li>Paint over the sofa you have now to clear it away.</li>
                  <li>Set the scale from something you’ve measured, like a window or a door.</li>
                </ol>
                <div className="tryon-empty-actions">
                  <button className="btn btn-primary" onClick={() => fileRef.current?.click()}>
                    Upload room photo
                  </button>
                  <button className="btn btn-ghost tryon-sample" onClick={loadSample}>
                    Try a sample photo
                  </button>
                </div>
                {uploadError && <p className="small tryon-error">{uploadError}</p>}
                <p className="xs" style={{ opacity: 0.7 }}>
                  Your photo stays in this browser. Nothing is uploaded to a server in this prototype.
                </p>
              </div>
            ) : (
              <div className="tryon-frame" style={{ width: frameW, height: frameH }}>
              <div
                className="tryon-stage"
                onPointerDown={(e) => scale > 1 && start(e, { kind: 'pan', id: e.pointerId, sx: e.clientX, sy: e.clientY, o: pan })}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                data-pannable={scale > 1 || undefined}
              >
                <div
                  className="tryon-world"
                  style={{
                    width: stageW,
                    height: stageH,
                    left: (frameW - stageW) / 2,
                    top: (frameH - stageH) / 2,
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
                  }}
                >
                  {showingPhoto && <img className="tryon-room" src={upload!} alt="Your room photo" draggable={false} />}
                  {brush && (
                    <canvas
                      ref={brushRef}
                      className="tryon-brush"
                      width={1200}
                      height={Math.round(1200 / aspect)}
                      onPointerDown={(e) => {
                        e.stopPropagation()
                        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
                        painting.current = true
                        paintAt(e, true)
                      }}
                      onPointerMove={(e) => painting.current && paintAt(e)}
                      onPointerUp={() => {
                        painting.current = false
                        lastPaint.current = null
                      }}
                      onPointerCancel={() => {
                        painting.current = false
                        lastPaint.current = null
                      }}
                    />
                  )}
                  {!calibDraft && !brush && (placed || source !== 'upload') && (
                    <div
                      className="tryon-sofa"
                      role="button"
                      tabIndex={0}
                      aria-label={`Sofa preview, ${W} inch ${fabric.name}. Drag or use arrow keys to move.`}
                      style={sofaStyle}
                      onPointerDown={(e) => start(e, { kind: 'sofa', id: e.pointerId, sx: e.clientX, sy: e.clientY, o: pos })}
                      onPointerMove={onMove}
                      onPointerUp={onUp}
                      onPointerCancel={onUp}
                      onKeyDown={onSofaKey}
                    >
                      <img
                        className="tryon-cutout"
                        src={facing === 'front' ? cutout(config.fabric) : cutout(config.fabric).replace('cutout.png', 'cutout-angle.png')}
                        alt=""
                        draggable={false}
                        style={facing === 'left' ? { transform: 'scaleX(-1)' } : undefined}
                      />
                    </div>
                  )}
                  {upload === SAMPLE_CLEAN && !brush && <img className="tryon-occluder" src={SAMPLE_SCENE.occluder} alt="" draggable={false} />}
                  {calibDraft && (
                    <>
                      <svg className="tryon-measure" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden>
                        <line
                          x1={calibDraft.a.x}
                          y1={calibDraft.a.y}
                          x2={calibDraft.b.x}
                          y2={calibDraft.b.y}
                          stroke="#fff"
                          strokeWidth={3}
                          vectorEffect="non-scaling-stroke"
                          strokeDasharray="8 6"
                        />
                      </svg>
                      {(['a', 'b'] as const).map((k) => (
                        <div
                          key={k}
                          className="tryon-handle"
                          role="slider"
                          tabIndex={0}
                          aria-label={k === 'a' ? 'Reference start' : 'Reference end'}
                          aria-valuenow={Math.round(calibDraft[k].x * 100)}
                          style={{ left: `${calibDraft[k].x * 100}%`, top: `${calibDraft[k].y * 100}%` }}
                          onPointerDown={(e) => start(e, { kind: 'handle', which: k, id: e.pointerId, sx: e.clientX, sy: e.clientY, o: calibDraft[k] })}
                          onPointerMove={onMove}
                          onPointerUp={onUp}
                          onKeyDown={(e) => {
                            const dx = e.key === 'ArrowLeft' ? -0.005 : e.key === 'ArrowRight' ? 0.005 : 0
                            const dy = e.key === 'ArrowUp' ? -0.005 : e.key === 'ArrowDown' ? 0.005 : 0
                            if (!dx && !dy) return
                            e.preventDefault()
                            setCalibDraft({ ...calibDraft, [k]: { x: clamp(calibDraft[k].x + dx, 0, 1), y: clamp(calibDraft[k].y + dy, 0, 1) } })
                          }}
                        />
                      ))}
                    </>
                  )}
                </div>
              </div>
            {/* Canvas overlays (not zoomed) */}
            {!showingEmptyUpload && (
              <>
                <p className="tryon-note">Visual preview is illustrative. Check product and room measurements before purchasing.</p>

                {brush && (
                  <div className="tryon-calib" role="group" aria-label="Remove existing sofa">
                    <p className="small" style={{ fontWeight: 500 }}>
                      Paint over your current sofa
                    </p>
                    <p className="xs muted">Cover it completely, including cushions and legs. Works best against plain walls and floors.</p>
                    <div className="tryon-calib-row">
                      <label htmlFor="brush-size" className="xs">
                        Brush
                      </label>
                      <input
                        id="brush-size"
                        type="range"
                        min={0.02}
                        max={0.12}
                        step={0.005}
                        value={brush.size}
                        onChange={(e) => setBrush({ size: Number(e.target.value) })}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-primary btn-sm" onClick={applyRemoval} disabled={removing}>
                        {removing ? 'Removing…' : 'Remove'}
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setBrush(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {source === 'upload' && !calibDraft && !brush && (
                  <div className="tryon-scale">
                    <span className="xs">{calib ? `Scale set from a ${calib.inches}" reference` : 'Scale not set: sofa size is a rough guess'}</span>
                    <button className="tryon-chip" onClick={startCalibration}>
                      {calib ? 'Adjust scale' : 'Set scale'}
                    </button>
                    {original ? (
                      <button className="tryon-chip" onClick={undoRemoval}>
                        Show original
                      </button>
                    ) : placed ? (
                      <button className="tryon-chip" onClick={startRemoval}>
                        Remove existing sofa
                      </button>
                    ) : null}
                    <button className="tryon-chip" onClick={() => fileRef.current?.click()}>
                      New photo
                    </button>
                  </div>
                )}

                {calibDraft && (
                  <div className="tryon-calib" role="group" aria-label="Set photo scale">
                    <p className="small" style={{ fontWeight: 500 }}>
                      Set the scale of your photo
                    </p>
                    <p className="xs muted">
                      Drag the two white handles to the ends of something you know the width of, ideally against the same wall where the sofa will
                      go (a doorway, window or radiator).
                    </p>
                    <div className="tryon-calib-row">
                      <label htmlFor="ref-in" className="xs">
                        Its width
                      </label>
                      <input
                        id="ref-in"
                        className="input"
                        inputMode="decimal"
                        value={calibDraft.inches || ''}
                        onChange={(e) => setCalibDraft({ ...calibDraft, inches: Number(e.target.value.replace(/[^\d.]/g, '')) })}
                      />
                      <span className="xs">inches</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-primary btn-sm" onClick={applyCalibration} disabled={!(calibDraft.inches > 0)}>
                        Apply scale
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setCalibDraft(null)}>
                        Cancel
                      </button>
                    </div>
                    <p className="xs muted">This only sets the preview’s scale. It doesn’t correct for perspective, so it can’t confirm fit.</p>
                  </div>
                )}

                {showingPhoto && !placed && !calibDraft && !brush && (
                  <div className="tryon-prompt" role="group" aria-labelledby="tryon-prompt-h">
                    <p className="xs tryon-prompt-step">Before we place the Sunday</p>
                    <p id="tryon-prompt-h" className="tryon-prompt-h">Clear away your current sofa</p>
                    <p className="small">
                      {upload === SAMPLE
                        ? 'We’ll remove the sectional from this photo so you can see the Sunday where it stood.'
                        : 'Paint over the sofa in your photo and we’ll remove it, so you see the Sunday in its place, not on top of it.'}
                    </p>
                    <div className="tryon-prompt-actions">
                      <button className="btn btn-primary btn-sm" onClick={startRemoval}>
                        Remove existing sofa
                      </button>
                      <button className="link small tryon-prompt-skip" onClick={() => { setPlaced(true); setAnnounce('Sunday placed. Drag it into position.') }}>
                        There’s no sofa in this photo
                      </button>
                    </div>
                  </div>
                )}

                {!calibDraft && !brush && (placed || source !== 'upload') && (
                  <>
                  <div className="tryon-facing" role="radiogroup" aria-label="Sofa facing">
                    <span className="xs">Facing</span>
                    {(['left', 'front', 'right'] as Facing[]).map((f) => (
                      <button
                        key={f}
                        role="radio"
                        aria-checked={facing === f}
                        onClick={() => setFacingBy((s) => ({ ...s, [source]: f }))}
                      >
                        {f === 'front' ? 'Front' : f === 'left' ? 'Left' : 'Right'}
                      </button>
                    ))}
                  </div>
                  <div className="tryon-view" role="group" aria-label="View controls">
                    <button onClick={() => setZoomTo(zoom - 0.25)} disabled={zoom <= 1} aria-label="Zoom out">
                      −
                    </button>
                    <span className="xs tabular" aria-live="polite">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button onClick={() => setZoomTo(zoom + 0.25)} disabled={zoom >= 3} aria-label="Zoom in">
                      +
                    </button>
                    <span className="tryon-sep" />
                    <button onClick={fitView} disabled={zoom === 1}>
                      Fit
                    </button>
                    <button onClick={resetPosition}>Reset position</button>
                  </div>
                  </>
                )}
                {zoom === 1 && !calibDraft && source !== 'upload' && <span className="tryon-hint xs">Drag the sofa to move it</span>}
              </>
            )}
              </div>
            )}
            {uploadError && !showingEmptyUpload && <p className="tryon-toast small">{uploadError}</p>}
            <span className="sr-only" aria-live="polite">
              {announce}
            </span>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              acceptFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          {/* Dock */}
          <div className="tryon-dock">
            <div className="tryon-group" role="group" aria-labelledby="dock-fabric">
              <span className="tryon-label" id="dock-fabric">
                {fabric.name} · {fabric.material}
              </span>
              <div className="tryon-chips">
                {FABRICS.map((f) => {
                  const alt = { ...config, fabric: f.id }
                  const delta = priceFor(alt) - priceFor(config)
                  const lt = leadTimeFor(alt)
                  const desc = `${f.name}, ${f.material}, ${formatPrice(priceFor(alt))}, ${lt.label}`
                  return (
                    <button
                      key={f.id}
                      className="tryon-fabric"
                      aria-pressed={config.fabric === f.id}
                      aria-label={desc}
                      title={`${f.name} · ${delta === 0 ? 'same price' : formatDelta(delta)} · ${lt.label}`}
                      onClick={() => setConfig({ fabric: f.id })}
                    >
                      <img src={photo(f.id, 'swatch')} alt="" />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="tryon-group" role="group" aria-labelledby="dock-size">
              <span className="tryon-label" id="dock-size">
                Size
              </span>
              <div className="tryon-sizes">
                {WIDTHS.map((x) => (
                  <button
                    key={x.id}
                    aria-pressed={config.width === x.id}
                    aria-label={`${x.id} inches wide, ${formatPrice(priceFor({ ...config, width: x.id }))}, ${leadTimeFor({ ...config, width: x.id }).label}`}
                    onClick={() => setConfig({ width: x.id as WidthId })}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tryon-group tryon-dims">
              <span className="tryon-label">Specified dimensions</span>
              <span className="small tabular">
                {W}" W × {width.depth}" D × {PRODUCT.overallHeight}" H
              </span>
              <span className="xs muted tabular">
                Seat {PRODUCT.seatDepth}" deep · {PRODUCT.seatHeight}" high
              </span>
            </div>

            <div className="tryon-buy">
              <div aria-live="polite">
                <div className="tryon-price tabular">{formatPrice(priceFor(config))}</div>
                <div className="xs muted tabular">
                  <span className={`dot ${d.leadTime.status}`} />
                  {d.zip?.ok ? `Arrives ${d.range}` : `Delivers in ${d.leadTime.label}`}
                </div>
              </div>
              <button className="btn btn-primary" onClick={buy}>
                Add to cart
              </button>
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
