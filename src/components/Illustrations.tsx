// Illustrative renders of the product, generated from the product model.
// These are clearly labelled in the UI as illustrations, not photography.
import { useId } from 'react'
import { PRODUCT, getWidth, type Fabric, type WidthId } from '../product'

type Variant = 'sunday' | 'harbor' | 'linden'

const VARIANTS = {
  sunday: { armW: 8, armTop: 8, armR: 3, back: 'cushion', baseBottom: 30, legs: 'plinth' },
  harbor: { armW: 9, armTop: 8, armR: 4.5, back: 'tight', baseBottom: 29, legs: 'dark' },
  linden: { armW: 4, armTop: 10, armR: 1.5, back: 'tight', baseBottom: 26, legs: 'oak' },
} as const

const TEXTURE = {
  linen: { freq: '3 0.4', oct: 2, slope: 0.16 },
  weave: { freq: '2', oct: 2, slope: 0.22 },
  velvet: { freq: '0.18', oct: 2, slope: 0.1 },
} as const

/** Fabric texture filter, frequency expressed per user unit (inch). */
export function FabricFilter({ id, fabric, scale = 1 }: { id: string; fabric: Fabric; scale?: number }) {
  const t = TEXTURE[fabric.texture]
  const freq = t.freq
    .split(' ')
    .map((v) => String(Number(v) * scale))
    .join(' ')
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={t.oct} seed={7} result="noise" />
      <feColorMatrix
        in="noise"
        type="matrix"
        values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"
        result="gray"
      />
      <feComponentTransfer in="gray" result="contrast">
        <feFuncR type="linear" slope={t.slope * 2} intercept={0.5 - t.slope} />
        <feFuncG type="linear" slope={t.slope * 2} intercept={0.5 - t.slope} />
        <feFuncB type="linear" slope={t.slope * 2} intercept={0.5 - t.slope} />
      </feComponentTransfer>
      <feBlend in="contrast" in2="SourceGraphic" mode="soft-light" result="blend" />
      <feComposite in="blend" in2="SourceGraphic" operator="in" />
    </filter>
  )
}

interface SofaProps {
  fabric: Fabric
  width: number
  variant?: Variant
  seats?: number
}

/** Front elevation in inch units. Origin top-left, overall height 32". */
export function SofaFrontShape({ fabric, width: W, variant = 'sunday', seats }: SofaProps) {
  const uid = useId().replace(/:/g, '')
  const v = VARIANTS[variant]
  const n = seats ?? (variant === 'linden' ? 1 : W <= 86 ? 2 : 3)
  const inner = W - v.armW * 2
  const gap = 0.6
  const cw = (inner - (n - 1) * gap) / n
  const g = (k: string) => `${uid}-${k}`
  const seatTop = 32 - PRODUCT.seatHeight - 1
  const seatBottom = seatTop + 7

  return (
    <g>
      <defs>
        <linearGradient id={g('cush')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={fabric.light} />
          <stop offset="0.5" stopColor={fabric.color} />
          <stop offset="1" stopColor={fabric.shade} />
        </linearGradient>
        <linearGradient id={g('arm')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={fabric.light} />
          <stop offset="0.25" stopColor={fabric.color} />
          <stop offset="1" stopColor={fabric.shade} />
        </linearGradient>
        <linearGradient id={g('base')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={fabric.shade} />
          <stop offset="0.15" stopColor={fabric.color} />
          <stop offset="1" stopColor={fabric.shade} />
        </linearGradient>
        <FabricFilter id={g('tex')} fabric={fabric} />
      </defs>

      {/* Legs / plinth */}
      {v.legs === 'plinth' && <rect x={3} y={v.baseBottom - 0.2} width={W - 6} height={32 - v.baseBottom + 0.2} fill="#2B2722" opacity={0.85} />}
      {v.legs === 'dark' &&
        [3, W - 5].map((x) => <path key={x} d={`M${x} ${v.baseBottom} h2 l-0.3 ${32 - v.baseBottom} h-1.4 z`} fill="#2B2722" />)}
      {v.legs === 'oak' &&
        [4, W - 6.5].map((x) => (
          <path key={x} d={`M${x} ${v.baseBottom} h2.5 l-0.6 ${32 - v.baseBottom} h-1.3 z`} fill="#B08A5E" />
        ))}

      <g filter={`url(#${g('tex')})`}>
        {/* Back */}
        {v.back === 'cushion' ? (
          <>
            <rect x={v.armW - 2} y={5} width={inner + 4} height={14} rx={2} fill={fabric.shade} />
            {Array.from({ length: n }).map((_, i) => (
              <rect key={i} x={v.armW + i * (cw + gap)} y={0.8} width={cw} height={seatTop - 0.3} rx={3.5} fill={`url(#${g('cush')})`} />
            ))}
          </>
        ) : (
          <rect x={v.armW - 2} y={variant === 'linden' ? 4 : 2} width={inner + 4} height={seatTop + 2} rx={variant === 'linden' ? 2 : 4} fill={`url(#${g('cush')})`} />
        )}

        {/* Seat base */}
        <rect x={v.armW - 1} y={seatBottom - 1} width={inner + 2} height={v.baseBottom - seatBottom + 1} rx={1} fill={`url(#${g('base')})`} />

        {/* Seat cushions */}
        {Array.from({ length: n }).map((_, i) => (
          <g key={i}>
            <rect x={v.armW + i * (cw + gap)} y={seatTop} width={cw} height={seatBottom - seatTop} rx={2.4} fill={`url(#${g('cush')})`} />
            <rect
              x={v.armW + i * (cw + gap) + 0.6}
              y={seatTop + 0.6}
              width={cw - 1.2}
              height={seatBottom - seatTop - 1.2}
              rx={1.9}
              fill="none"
              stroke={fabric.shade}
              strokeOpacity={0.35}
              strokeWidth={0.15}
            />
          </g>
        ))}

        {/* Arms */}
        {[0, W - v.armW].map((x) => (
          <g key={x}>
            <rect x={x} y={v.armTop} width={v.armW} height={v.baseBottom - v.armTop} rx={v.armR} fill={`url(#${g('arm')})`} />
            <rect
              x={x + 0.7}
              y={v.armTop + 0.7}
              width={v.armW - 1.4}
              height={v.baseBottom - v.armTop - 1.4}
              rx={Math.max(v.armR - 0.7, 0.5)}
              fill="none"
              stroke={fabric.shade}
              strokeOpacity={0.4}
              strokeWidth={0.15}
            />
          </g>
        ))}
      </g>
    </g>
  )
}

export function SofaFront(props: SofaProps & { className?: string; shadow?: boolean; title?: string }) {
  const { shadow = true, className, title, ...rest } = props
  const W = rest.width
  return (
    <svg className={className} viewBox={`-3 -1 ${W + 6} 35`} role="img" aria-label={title ?? 'Illustrative sofa render'}>
      {shadow && <ellipse cx={W / 2} cy={32.2} rx={W / 2 + 2} ry={1.6} fill="#272B24" opacity={0.18} />}
      <SofaFrontShape {...rest} />
    </svg>
  )
}

/** Section view through the middle of a seat (inch units, depth 38 x height 32). Front faces left. */
export function SofaSectionShape({ fabric }: { fabric: Fabric }) {
  const uid = useId().replace(/:/g, '')
  const seatTop = 32 - PRODUCT.seatHeight
  const d = PRODUCT.seatDepth
  return (
    <g>
      <defs>
        <FabricFilter id={`${uid}-tex`} fabric={fabric} />
      </defs>
      <rect x={3} y={30} width={32} height={2} fill="#2B2722" opacity={0.85} />
      <g filter={`url(#${uid}-tex)`}>
        {/* frame + back */}
        <path d={`M${d + 4} 30 V6 q0 -2 2 -2 h5 q2 0 2 2 V30 z`} fill={fabric.shade} />
        <rect x={0} y={seatTop + 6} width={d + 8} height={30 - seatTop - 6} rx={1} fill={fabric.shade} />
        {/* seat cushion */}
        <rect x={0} y={seatTop} width={d + 1} height={6.5} rx={2.5} fill={fabric.color} />
        {/* back cushion */}
        <path
          d={`M${d} ${seatTop} C ${d - 1} ${seatTop - 6}, ${d + 1} ${seatTop - 12}, ${d + 3} 1 Q ${d + 7} -0.2 ${d + 9} 2 L ${d + 9} ${seatTop} Z`}
          fill={fabric.light}
        />
      </g>
    </g>
  )
}

/** Seated figure, side view, scaled to stature (inches). Facing left. */
export function SeatedFigure({ stature, posture }: { stature: number; posture: 'upright' | 'lounge' }) {
  const S = stature
  const bp = 0.28 * S // buttock-popliteal length
  const lowerLeg = 0.25 * S // popliteal height (knee crease to floor)
  const torso = 0.3 * S
  const head = 0.065 * S
  const seatTop = 32 - PRODUCT.seatHeight + 1.5 // cushion compression
  const d = PRODUCT.seatDepth
  const fill = '#454D3C'

  if (posture === 'upright') {
    const knee = { x: 1.5, y: seatTop - 2 }
    const hip = { x: knee.x + bp, y: seatTop - 2.5 }
    const shoulder = { x: hip.x + 2.5, y: hip.y - torso }
    return (
      <g stroke={fill} strokeLinecap="round" fill="none" opacity={0.92}>
        <line x1={hip.x} y1={hip.y} x2={knee.x} y2={knee.y} strokeWidth={5.5} />
        <line x1={knee.x} y1={knee.y} x2={knee.x - 1.5} y2={32 - 1.5} strokeWidth={3.6} />
        <line x1={knee.x - 1.5} y1={32 - 1} x2={knee.x - 7} y2={32 - 1} strokeWidth={2} />
        <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y + 2} strokeWidth={7} />
        <line x1={shoulder.x} y1={shoulder.y + 2} x2={knee.x + 6} y2={hip.y - 3} strokeWidth={2.6} />
        <circle cx={shoulder.x - 0.5} cy={shoulder.y - head} r={head * 0.95} fill={fill} stroke="none" />
      </g>
    )
  }
  // lounge: hips back against cushion, torso reclined
  const hip = { x: d - 2, y: seatTop - 2.5 }
  const knee = { x: hip.x - bp, y: seatTop - 3.5 }
  const ang = (25 * Math.PI) / 180
  const foot = { x: knee.x - Math.sin(ang + 0.6) * lowerLeg, y: Math.min(31, knee.y + Math.cos(ang + 0.6) * lowerLeg) }
  const shoulder = { x: hip.x + Math.sin(ang) * torso, y: hip.y - Math.cos(ang) * torso }
  return (
    <g stroke={fill} strokeLinecap="round" fill="none" opacity={0.92}>
      <line x1={hip.x} y1={hip.y} x2={knee.x} y2={knee.y} strokeWidth={5.5} />
      <line x1={knee.x} y1={knee.y} x2={foot.x} y2={foot.y} strokeWidth={3.6} />
      <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y + 2} strokeWidth={7} />
      <line x1={shoulder.x} y1={shoulder.y + 2} x2={hip.x - 6} y2={hip.y - 4} strokeWidth={2.6} />
      <circle cx={shoulder.x + 0.6} cy={shoulder.y - head} r={head * 0.95} fill={fill} stroke="none" />
    </g>
  )
}

/** Lower-back gap when seated upright with feet on floor (approximation). */
export const backGap = (stature: number) => Math.max(0, PRODUCT.seatDepth - 1.5 - 0.28 * stature)

// ---------- Rooms ----------

export type RoomId = 'bright' | 'evening'

export const ROOMS: { id: RoomId; name: string; ppi: number; floorY: number }[] = [
  { id: 'bright', name: 'Daylight living room', ppi: 7.2, floorY: 810 },
  { id: 'evening', name: 'Evening loft', ppi: 7.2, floorY: 810 },
]

export function RoomScene({ room, children }: { room: RoomId; children?: React.ReactNode }) {
  const uid = useId().replace(/:/g, '')
  const g = (k: string) => `${uid}-${k}`
  const bright = room === 'bright'
  const wallA = bright ? '#EFE8DC' : '#5E5B4F'
  const wallB = bright ? '#E4DBCC' : '#4A473D'
  const floorA = bright ? '#C9A57F' : '#6F533C'
  const floorB = bright ? '#B08A63' : '#4F3A2A'
  return (
    <g>
      <defs>
        <linearGradient id={g('wall')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={wallA} />
          <stop offset="1" stopColor={wallB} />
        </linearGradient>
        <linearGradient id={g('floor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={floorA} />
          <stop offset="1" stopColor={floorB} />
        </linearGradient>
        <linearGradient id={g('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={bright ? '#F7F5EF' : '#273041'} />
          <stop offset="1" stopColor={bright ? '#DCE2DA' : '#3E3A44'} />
        </linearGradient>
        <radialGradient id={g('glow')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD9A0" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1600} height={800} fill={`url(#${g('wall')})`} />
      {/* window */}
      <g>
        <rect x={110} y={110} width={390} height={540} fill={`url(#${g('sky')})`} />
        <rect x={110} y={110} width={390} height={540} fill="none" stroke={bright ? '#FBF9F4' : '#8C8778'} strokeWidth={14} />
        <line x1={305} y1={110} x2={305} y2={650} stroke={bright ? '#FBF9F4' : '#8C8778'} strokeWidth={8} />
        <line x1={110} y1={380} x2={500} y2={380} stroke={bright ? '#FBF9F4' : '#8C8778'} strokeWidth={8} />
        {!bright && <circle cx={420} cy={200} r={18} fill="#E9E2C8" opacity={0.7} />}
      </g>
      {/* art */}
      <g>
        <rect x={700} y={190} width={280} height={200} fill={bright ? '#F8F6F0' : '#E8E3D9'} stroke="#3A3A32" strokeWidth={6} />
        <circle cx={800} cy={290} r={48} fill="#A59D8F" />
        <rect x={840} y={250} width={90} height={100} fill="#454D3C" opacity={0.85} />
      </g>
      {/* baseboard + floor */}
      <rect y={780} width={1600} height={22} fill={bright ? '#E0D6C6' : '#3D3A31'} />
      <rect y={800} width={1600} height={200} fill={`url(#${g('floor')})`} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={0} y1={820 + i * 22 + i * i * 1.2} x2={1600} y2={820 + i * 22 + i * i * 1.2} stroke="#000" strokeOpacity={0.06} strokeWidth={2} />
      ))}
      {/* rug */}
      <path d="M380 840 L1220 840 L1340 975 L260 975 Z" fill={bright ? '#E4DCCD' : '#8E8676'} opacity={0.95} />
      {/* light */}
      {bright ? (
        <path d="M110 800 L500 800 L700 1000 L180 1000 Z" fill="#FFFFFF" opacity={0.18} />
      ) : (
        <>
          <circle cx={1320} cy={420} r={320} fill={`url(#${g('glow')})`} />
          <line x1={1380} y1={800} x2={1380} y2={330} stroke="#2B2722" strokeWidth={6} />
          <path d="M1380 330 Q1340 300 1300 360" stroke="#2B2722" strokeWidth={6} fill="none" />
          <path d="M1270 360 h70 l-12 40 h-46 z" fill="#E8D9B8" />
        </>
      )}
      {/* plant */}
      {bright && (
        <g>
          <path d="M1370 800 l12 -110 h96 l12 110 z" fill="#A59D8F" />
          {[
            [1430, 560, 30, 90, -20],
            [1400, 600, 26, 80, -45],
            [1465, 590, 28, 85, 30],
            [1440, 520, 22, 70, 5],
            [1490, 640, 24, 70, 55],
            [1375, 650, 22, 65, -65],
          ].map(([cx, cy, rx, ry, rot], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill={i % 2 ? '#4E5A3E' : '#5F6C4A'} />
          ))}
        </g>
      )}
      {children}
    </g>
  )
}

/** Sofa placed in a room scene at the room's illustrative scale. */
export function SofaInRoom({ fabric, width, room, cx = 840 }: { fabric: Fabric; width: WidthId; room: RoomId; cx?: number }) {
  const r = ROOMS.find((x) => x.id === room)!
  const w = width * r.ppi
  const h = 32 * r.ppi
  return (
    <g transform={`translate(${cx - w / 2} ${r.floorY - h}) scale(${r.ppi})`}>
      <ellipse cx={width / 2} cy={32} rx={width / 2 + 3} ry={2.2} fill="#000" opacity={0.22} />
      <SofaFrontShape fabric={fabric} width={width} />
    </g>
  )
}

// ---------- Dimension drawing ----------

function Dim({ x1, y1, x2, y2, label, vertical }: { x1: number; y1: number; x2: number; y2: number; label: string; vertical?: boolean }) {
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  return (
    <g stroke="#272B24" strokeWidth={0.18} fill="#272B24">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vertical ? (
        <>
          <line x1={x1 - 0.8} y1={y1} x2={x1 + 0.8} y2={y1} />
          <line x1={x2 - 0.8} y1={y2} x2={x2 + 0.8} y2={y2} />
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - 0.8} x2={x1} y2={y1 + 0.8} />
          <line x1={x2} y1={y2 - 0.8} x2={x2} y2={y2 + 0.8} />
        </>
      )}
      <text
        x={vertical ? mx - 1.2 : mx}
        y={vertical ? my : my - 1}
        fontSize={2.2}
        stroke="none"
        textAnchor={vertical ? 'end' : 'middle'}
        dominantBaseline={vertical ? 'middle' : 'auto'}
        fontFamily="Inter, sans-serif"
      >
        {label}
      </text>
    </g>
  )
}

export function DimensionDrawing({ fabric, width }: { fabric: Fabric; width: WidthId }) {
  const W = width
  const depth = getWidth(width).depth
  const gap = 16
  const total = W + gap + depth
  return (
    <svg viewBox={`-20 -8 ${total + 30} 50`} role="img" aria-label={`Dimension drawing: ${W} inches wide, ${depth} inches deep, 32 inches high`}>
      <g opacity={0.9}>
        <SofaFrontShape fabric={fabric} width={W} />
      </g>
      <Dim x1={0} y1={37} x2={W} y2={37} label={`${W}" overall width`} />
      <Dim x1={-3} y1={0} x2={-3} y2={32} label={`${PRODUCT.overallHeight}" overall height`} vertical />
      <g transform={`translate(${W + gap} 0)`}>
        <SofaSectionShape fabric={fabric} />
        <Dim x1={0} y1={37} x2={depth} y2={37} label={`${depth}" overall depth`} />
        <Dim x1={0} y1={-3} x2={PRODUCT.seatDepth} y2={-3} label={`${PRODUCT.seatDepth}" seat depth`} />
        <Dim
          x1={depth + 3}
          y1={32 - PRODUCT.seatHeight}
          x2={depth + 3}
          y2={32}
          label=""
          vertical
        />
        <text x={depth + 4.2} y={32 - PRODUCT.seatHeight / 2} fontSize={2.2} fontFamily="Inter, sans-serif" fill="#272B24" dominantBaseline="middle">
          {PRODUCT.seatHeight}" seat
        </text>
      </g>
    </svg>
  )
}

// ---------- Plan view (modular layout) ----------

export function PlanView({ fabric, width }: { fabric: Fabric; width: WidthId }) {
  const W = width
  const D = getWidth(width).depth
  const n = getWidth(width).seats
  const arm = 8
  const back = 9
  const cw = (W - arm * 2) / n
  return (
    <svg viewBox={`-6 -6 ${W + 12} ${D + 18}`} role="img" aria-label={`Plan view showing ${n} seat modules and two arms`}>
      <rect x={0} y={0} width={W} height={D} rx={2} fill={fabric.shade} />
      <rect x={arm} y={0} width={W - arm * 2} height={back} fill={fabric.color} stroke={fabric.shade} strokeWidth={0.3} />
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={arm + i * cw + 0.3} y={back + 0.3} width={cw - 0.6} height={D - back - 0.6} rx={1.5} fill={fabric.light} stroke={fabric.shade} strokeWidth={0.3} />
      ))}
      {[0, W - arm].map((x) => (
        <rect key={x} x={x} y={0} width={arm} height={D} rx={2} fill={fabric.color} stroke={fabric.shade} strokeWidth={0.3} />
      ))}
      <text x={W / 2} y={D + 8} textAnchor="middle" fontSize={2.6} fontFamily="Inter, sans-serif" fill="#272B24">
        {n} seat modules + 2 arms · modules connect with concealed clips
      </text>
    </svg>
  )
}

// ---------- Material close-up ----------

export type Lighting = 'neutral' | 'daylight' | 'sun' | 'shade' | 'evening'

/**
 * Illustrative fabric close-up. Lighting is simulated with overlays, not photographed.
 * `detail` zooms the viewBox, which magnifies the procedural texture and seam.
 */
export function FabricCloseUp({ fabric, light = 'neutral', detail = false }: { fabric: Fabric; light?: Lighting; detail?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const g = (k: string) => `${uid}-${k}`
  const vb = detail ? '30 38 34 24' : '0 0 100 70'
  return (
    <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${fabric.name} ${fabric.material}, illustrative close-up`}>
      <defs>
        <FabricFilter id={g('t')} fabric={fabric} scale={fabric.texture === 'velvet' ? 0.6 : 0.35} />
        <linearGradient id={g('sheen')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={fabric.texture === 'velvet' ? 0.22 : 0.08} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </linearGradient>
        <radialGradient id={g('sun')} cx="0.15" cy="0.1" r="0.9">
          <stop offset="0" stopColor="#FFF4DC" stopOpacity={0.75} />
          <stop offset="0.6" stopColor="#FFF4DC" stopOpacity={0.15} />
          <stop offset="1" stopColor="#FFF4DC" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={g('lamp')} cx="0.85" cy="0.2" r="1">
          <stop offset="0" stopColor="#FFC27A" stopOpacity={0.35} />
          <stop offset="1" stopColor="#3A2410" stopOpacity={0.55} />
        </radialGradient>
        <linearGradient id={g('day')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F3F6FA" stopOpacity={0.22} />
          <stop offset="1" stopColor="#F3F6FA" stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <rect width={100} height={70} fill={fabric.color} filter={`url(#${g('t')})`} />
      <rect width={100} height={70} fill={`url(#${g('sheen')})`} />
      {/* welt seam */}
      <path d="M0 52 Q50 48 100 53" stroke={fabric.shade} strokeWidth={2.4} fill="none" />
      <path d="M0 50.2 Q50 46.2 100 51.2" stroke={fabric.light} strokeWidth={0.6} fill="none" opacity={0.6} />
      <path d="M0 55 Q50 51 100 56" stroke={fabric.shade} strokeWidth={0.35} strokeDasharray="1.4 1" fill="none" opacity={0.9} />
      {light === 'daylight' && <rect width={100} height={70} fill={`url(#${g('day')})`} style={{ mixBlendMode: 'screen' }} />}
      {light === 'sun' && (
        <>
          <rect width={100} height={70} fill={`url(#${g('sun')})`} style={{ mixBlendMode: 'screen' }} />
          <path d="M58 0 L72 0 L40 70 L26 70 Z" fill="#2B2722" opacity={0.22} style={{ mixBlendMode: 'multiply' }} />
        </>
      )}
      {light === 'shade' && <rect width={100} height={70} fill="#7E91A8" opacity={0.38} style={{ mixBlendMode: 'multiply' }} />}
      {light === 'evening' && <rect width={100} height={70} fill={`url(#${g('lamp')})`} style={{ mixBlendMode: 'multiply' }} />}
    </svg>
  )
}

// ---------- Craftsmanship illustrations ----------

export function CraftImage({ kind, fabric }: { kind: 'frame' | 'springs' | 'cushion' | 'seams'; fabric: Fabric }) {
  if (kind === 'seams')
    return (
      <div style={{ position: 'absolute', inset: 0 }}>
        <FabricCloseUp fabric={fabric} detail />
      </div>
    )
  if (kind === 'cushion') return <ConstructionDiagram fabric={fabric} compact />
  const oak = '#B08A5E'
  const oakD = '#8E6B45'
  if (kind === 'frame')
    return (
      <svg viewBox="0 0 100 70" role="img" aria-label="Hardwood frame, illustration">
        <g transform="translate(14 14) skewX(-18)">
          <rect x={0} y={30} width={74} height={6} fill={oak} />
          <rect x={0} y={4} width={74} height={5} fill={oak} />
          <rect x={0} y={4} width={6} height={32} fill={oakD} />
          <rect x={68} y={4} width={6} height={32} fill={oakD} />
          {[24, 46].map((x) => (
            <rect key={x} x={x} y={9} width={4} height={21} fill={oak} opacity={0.9} />
          ))}
          <path d="M6 9 l6 0 l-6 6 z M68 9 l-6 0 l6 6 z M6 30 l6 0 l-6 -6 z M68 30 l-6 0 l6 -6 z" fill="#6E5034" />
        </g>
      </svg>
    )
  return (
    <svg viewBox="0 0 100 70" role="img" aria-label="Sinuous springs across the seat frame, illustration">
      <rect x={10} y={10} width={80} height={44} fill="none" stroke={oak} strokeWidth={4} />
      {[18, 30, 42, 54, 66, 78].map((x) => (
        <path
          key={x}
          d={`M${x} 12 ${Array.from({ length: 8 })
            .map((_, i) => `q${i % 2 ? 4 : -4} 2.5 0 5`)
            .join(' ')}`}
          stroke="#4A4740"
          strokeWidth={1}
          fill="none"
        />
      ))}
    </svg>
  )
}

export function ConstructionDiagram({ fabric, compact }: { fabric: Fabric; compact?: boolean }) {
  const layers = [
    { y: 8, h: 6, c: fabric.color, label: 'Removable cover' },
    { y: 14, h: 5, c: '#F2EEE6', label: 'Fibre-wrapped comfort layer' },
    { y: 19, h: 9, c: '#E5DCC4', label: 'High-resilience foam core' },
    { y: 28, h: 6, c: '#8F8576', label: 'Sinuous steel springs' },
    { y: 34, h: 8, c: '#B08A5E', label: 'Kiln-dried hardwood frame' },
  ]
  return (
    <svg viewBox={compact ? '4 4 96 42' : '0 0 100 50'} role="img" aria-label="Construction layers diagram, illustrative">
      {layers.map((l) => (
        <g key={l.label}>
          <rect x={8} y={l.y} width={44} height={l.h} rx={1} fill={l.c} stroke="#272B24" strokeOpacity={0.15} strokeWidth={0.2} />
          {l.label === 'Sinuous steel springs' && (
            <path d={`M10 ${l.y + 3} ${Array.from({ length: 10 }).map((_, i) => `q2 ${i % 2 ? 3 : -3} 4 0`).join(' ')}`} stroke="#3B3A34" strokeWidth={0.4} fill="none" />
          )}
          <line x1={52} y1={l.y + l.h / 2} x2={58} y2={l.y + l.h / 2} stroke="#272B24" strokeWidth={0.15} />
          <text x={59} y={l.y + l.h / 2} fontSize={2.6} dominantBaseline="middle" fontFamily="Inter, sans-serif" fill="#272B24">
            {l.label}
          </text>
        </g>
      ))}
    </svg>
  )
}
