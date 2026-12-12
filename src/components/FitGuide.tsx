import { useState } from 'react'
import { PRODUCT, getFabric } from '../product'
import { useStore } from '../store'
import { ReviewLink, ftIn } from './Reviews'
import { SofaSectionShape } from './Illustrations'

type Posture = 'upright' | 'lounge'
type P = { x: number; y: number }

const FLOOR = 32
const SEAT = FLOOR - PRODUCT.seatHeight + 1.5 // compressed seat surface (y, inches from top of back)
const BACK_TOP = 1 // y of back cushion top in the section drawing
const D = PRODUCT.seatDepth


/** Approximate seated pose from stature using average body proportions. Facing left, inches. */
function pose(S: number, posture: Posture) {
  const thigh = 0.28 * S // buttock to back of knee
  const lowerLeg = 0.25 * S // knee crease to floor (with shoe)
  const torso = 0.3 * S // hip to shoulder
  const neck = 0.045 * S
  const headR = 0.062 * S
  const w = { thigh: 0.085 * S, shin: 0.055 * S, torso: 0.115 * S, arm: 0.042 * S }

  if (posture === 'upright') {
    const knee = { x: 1.5, y: SEAT - w.thigh / 2 }
    const hip = { x: knee.x + thigh, y: SEAT - w.thigh / 2 }
    const recline = (6 * Math.PI) / 180
    const shoulder = { x: hip.x + Math.sin(recline) * torso, y: hip.y - Math.cos(recline) * torso }
    // knee crease rests at the seat surface; lower leg hangs from there
    const ankle = { x: knee.x - 1, y: Math.min(FLOOR - 1.2, SEAT + lowerLeg - 1.2) }
    const toe = { x: ankle.x - 0.1 * S, y: ankle.y + 0.6 }
    const elbow = { x: shoulder.x - 2, y: shoulder.y + 0.18 * S }
    const hand = { x: hip.x - thigh * 0.55, y: hip.y - w.thigh * 0.6 }
    const head = { x: shoulder.x - 0.5, y: shoulder.y - neck - headR }
    const gap = Math.max(0, D - (hip.x + w.torso * 0.35))
    return { knee, hip, shoulder, ankle, toe, elbow, hand, head, headR, w, gap, feetOnFloor: SEAT + lowerLeg >= FLOOR - 0.3 }
  }
  const recline = (24 * Math.PI) / 180
  const hip = { x: D - 1.5 - w.torso * 0.3, y: SEAT - w.thigh / 2 }
  const knee = { x: hip.x - thigh, y: SEAT - w.thigh / 2 - 1 }
  const a = (40 * Math.PI) / 180
  const ankle = { x: knee.x - Math.sin(a) * lowerLeg * 0.9, y: Math.min(FLOOR - 1.2, knee.y + Math.cos(a) * lowerLeg * 0.9) }
  const toe = { x: ankle.x - 0.08 * S, y: ankle.y - 1.5 }
  const shoulder = { x: hip.x + Math.sin(recline) * torso, y: hip.y - Math.cos(recline) * torso }
  const elbow = { x: shoulder.x - 3, y: shoulder.y + 0.17 * S }
  const hand = { x: hip.x - thigh * 0.4, y: hip.y - w.thigh * 0.7 }
  const head = { x: shoulder.x + 0.8, y: shoulder.y - neck - headR }
  return { knee, hip, shoulder, ankle, toe, elbow, hand, head, headR, w, gap: 0, feetOnFloor: ankle.y >= FLOOR - 1.3 }
}

function Body({ S, posture }: { S: number; posture: Posture }) {
  const p = pose(S, posture)
  const seg = (a: P, b: P, width: number, key: string) => (
    <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={width} />
  )
  return (
    <g stroke="#6B675D" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.9}>
      {seg(p.knee, p.ankle, p.w.shin, 'shin')}
      {seg(p.ankle, p.toe, p.w.shin * 0.7, 'foot')}
      {seg(p.hip, p.knee, p.w.thigh, 'thigh')}
      {seg({ x: p.hip.x, y: p.hip.y - p.w.thigh * 0.2 }, p.shoulder, p.w.torso, 'torso')}
      {seg(p.shoulder, p.elbow, p.w.arm, 'upper')}
      {seg(p.elbow, p.hand, p.w.arm * 0.9, 'fore')}
      <circle cx={p.head.x} cy={p.head.y} r={p.headR} fill="#6B675D" stroke="none" />
    </g>
  )
}

function Dim({ x1, y1, x2, y2, label, side = 'left' }: { x1: number; y1: number; x2: number; y2: number; label: string; side?: 'left' | 'right' | 'top' }) {
  const v = x1 === x2
  return (
    <g stroke="#454D3C" strokeWidth={0.2} fill="#454D3C">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {v ? (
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
        x={v ? (side === 'left' ? x1 - 1.2 : x1 + 1.2) : (x1 + x2) / 2}
        y={v ? (y1 + y2) / 2 : y1 - 1.2}
        textAnchor={v ? (side === 'left' ? 'end' : 'start') : 'middle'}
        dominantBaseline={v ? 'middle' : 'auto'}
        fontSize={1.9}
        stroke="none"
        fontFamily="Inter, sans-serif"
      >
        {label}
      </text>
    </g>
  )
}

export function FitGuide() {
  const { config, fitHeight, setFitHeight } = useStore()
  const fabric = getFabric(config.fabric)
  const [S, setS] = useState(fitHeight ?? 67)
  const [posture, setPosture] = useState<Posture>('upright')
  const p = pose(S, posture)
  const shoulderAboveFloor = FLOOR - p.shoulder.y
  const backTopAboveFloor = PRODUCT.overallHeight
  const belowShoulders = Math.round(shoulderAboveFloor - backTopAboveFloor)

  return (
    <div className="split fit">
      <figure className="panel fit-figure">
        <svg viewBox="-30 -26 88 64" role="img" aria-label={`Side-profile scale diagram: a ${ftIn(S)} figure, ${posture === 'upright' ? 'sitting upright' : 'relaxed lounging'}, on the Sunday seat`}>
          <line x1={-30} y1={FLOOR} x2={58} y2={FLOOR} stroke="#272B24" strokeOpacity={0.25} strokeWidth={0.2} />
          <SofaSectionShape fabric={fabric} />
          <Body S={S} posture={posture} />
          <Dim x1={-16} y1={FLOOR - PRODUCT.seatHeight} x2={-16} y2={FLOOR} label={`${PRODUCT.seatHeight}" seat height`} />
          <Dim x1={0} y1={FLOOR + 4} x2={D} y2={FLOOR + 4} label={`${PRODUCT.seatDepth}" seat depth`} />
          <Dim x1={D + 12} y1={BACK_TOP} x2={D + 12} y2={FLOOR} label={`${PRODUCT.overallHeight}" back height`} side="right" />
          {posture === 'upright' && p.gap > 0.8 && (
            <g>
              <line x1={D - p.gap} y1={SEAT - 9} x2={D} y2={SEAT - 9} stroke="#8a3b2a" strokeWidth={0.25} />
              <text x={D - p.gap / 2} y={SEAT - 10.2} textAnchor="middle" fontSize={1.8} fontFamily="Inter" fill="#8a3b2a">
                ≈{Math.round(p.gap)}"
              </text>
            </g>
          )}
        </svg>
      </figure>

      <div className="fit-controls">
        <div className="field">
          <label htmlFor="fit-height" className="fit-height">
            <span>Your height</span>
            <span className="display">{ftIn(S)}</span>
          </label>
          <input
            id="fit-height"
            type="range"
            min={58}
            max={78}
            step={1}
            value={S}
            aria-valuetext={ftIn(S)}
            onChange={(e) => {
              setS(Number(e.target.value))
              setFitHeight(Number(e.target.value))
            }}
          />
          <div className="xs muted fit-scale">
            <span>4'10"</span>
            <span>6'6"</span>
          </div>
        </div>

        <div className="field">
          <span className="field-label" id="posture-l">
            Position
          </span>
          <div className="underline-tabs" role="radiogroup" aria-labelledby="posture-l">
            <button role="radio" aria-checked={posture === 'upright'} aria-pressed={posture === 'upright'} onClick={() => setPosture('upright')}>
              Sitting upright
            </button>
            <button role="radio" aria-checked={posture === 'lounge'} aria-pressed={posture === 'lounge'} onClick={() => setPosture('lounge')}>
              Relaxed lounging
            </button>
          </div>
        </div>

        <ul className="fit-readout">
          {posture === 'upright' ? (
            <>
              <li>
                With knees at the seat edge, there’s roughly <strong>{Math.round(p.gap)}"</strong> between the figure’s lower back and the back
                cushion.
              </li>
              <li>
                {p.feetOnFloor
                  ? 'Feet reach the floor in this position.'
                  : 'At this height the figure’s feet don’t quite reach the floor from the seat edge.'}
              </li>
            </>
          ) : (
            <>
              <li>Leaning back, the thighs rest along the 25" seat and the loose back cushion is behind the lower and mid back.</li>
              <li>
                The back cushion top sits about <strong>{Math.max(0, belowShoulders)}"</strong> below shoulder height, so the head and neck aren’t
                supported.
              </li>
            </>
          )}
        </ul>

        <p className="callout small">Body proportions vary. This guide helps you understand scale, not predict how the sofa will feel.</p>
        <ReviewLink intent={{ topics: ['comfort', 'fit'], myHeight: true }}>
          {fitHeight != null ? `Reviews from people around ${ftIn(fitHeight)}` : 'Reviews about comfort and fit'}
        </ReviewLink>
      </div>
    </div>
  )
}
