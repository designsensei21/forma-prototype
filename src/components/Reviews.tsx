import { useEffect, useMemo, useRef, useState } from 'react'
import { getFabric, photo } from '../product'
import { REVIEWS, TOPICS, ratingSummary, type Review, type Topic } from '../reviews'
import { useStore, type ReviewIntent } from '../store'

type Sort = 'relevance' | 'recent' | 'high' | 'low'
const LONG_TERM_MONTHS = 6
const HEIGHT_RANGE = 2
const PAGE = 3

export const ftIn = (n: number) => `${Math.floor(n / 12)}'${Math.round(n % 12)}"`
const fmtDate = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
const owned = (m: number) => (m < 12 ? `${m} month${m > 1 ? 's' : ''}` : m % 12 === 0 ? `${m / 12} year${m > 12 ? 's' : ''}` : `${(m / 12).toFixed(1)} years`)

function ReviewPhoto({ r }: { r: Review }) {
  if (!r.photo || !r.fabric) return null
  return <img className="rv-img" src={photo(r.fabric, 'lifestyle')} alt={`Styled photo of the Sunday in ${getFabric(r.fabric).name}: ${r.photo.caption}`} loading="lazy" />
}

export function Stars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'lg' }) {
  const full = Math.round(value)
  return (
    <span className={`stars stars-${size}`} role="img" aria-label={`${value.toFixed(1)} out of 5`}>
      {'★★★★★'.slice(0, full)}
      <span className="stars-empty">{'★★★★★'.slice(full)}</span>
    </span>
  )
}

export function ReviewsSection() {
  const { config, fitHeight, reviewIntent } = useStore()
  const fabric = getFabric(config.fabric)
  const summary = ratingSummary()
  const [topics, setTopics] = useState<Topic[]>([])
  const [myFabric, setMyFabric] = useState(false)
  const [myHeight, setMyHeight] = useState(false)
  const [longTerm, setLongTerm] = useState(false)
  const [sort, setSort] = useState<Sort>('relevance')
  const [focusId, setFocusId] = useState<string | null>(null)
  const [visible, setVisible] = useState(PAGE)
  const sectionRef = useRef<HTMLElement>(null)

  // Prefilter + scroll when another part of the PDP links here.
  useEffect(() => {
    if (!reviewIntent) return
    setTopics(reviewIntent.topics ?? [])
    setMyFabric(!!reviewIntent.myFabric)
    setMyHeight(!!reviewIntent.myHeight && fitHeight != null)
    setLongTerm(!!reviewIntent.longTerm)
    setSort('relevance')
    setFocusId(null)
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewIntent?.nonce])

  useEffect(() => {
    if (fitHeight == null) setMyHeight(false)
  }, [fitHeight])

  const near = (r: Review) => fitHeight != null && r.heightIn != null && Math.abs(r.heightIn - fitHeight) <= HEIGHT_RANGE

  const results = useMemo(() => {
    const list = REVIEWS.filter(
      (r) =>
        (!topics.length || r.topics.some((t) => topics.includes(t))) &&
        (!myFabric || r.fabric === config.fabric) &&
        (!myHeight || near(r)) &&
        (!longTerm || (r.ownedMonths ?? 0) >= LONG_TERM_MONTHS),
    )
    const score = (r: Review) =>
      r.helpful / 10 + (r.fabric === config.fabric ? 3 : 0) + (near(r) ? 3 : 0) + r.topics.filter((t) => topics.includes(t)).length * 2
    const by: Record<Sort, (a: Review, b: Review) => number> = {
      relevance: (a, b) => score(b) - score(a),
      recent: (a, b) => b.date.localeCompare(a.date),
      high: (a, b) => b.rating - a.rating || b.date.localeCompare(a.date),
      low: (a, b) => a.rating - b.rating || b.date.localeCompare(a.date),
    }
    return [...list].sort(by[sort])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, myFabric, myHeight, longTerm, sort, config.fabric, fitHeight])

  // Start from the top three whenever the filters or sort change.
  useEffect(() => setVisible(PAGE), [topics, myFabric, myHeight, longTerm, sort])

  const shown = results.slice(0, visible)
  const remaining = results.length - shown.length
  const showMore = () => {
    const firstNew = results[visible]
    setVisible((v) => v + PAGE)
    // Move focus to the first newly revealed review so keyboard users land on new content.
    if (firstNew) setTimeout(() => document.getElementById(`review-${firstNew.id}`)?.focus({ preventScroll: true }), 0)
  }

  const filtered = topics.length > 0 || myFabric || myHeight || longTerm
  const clear = () => {
    setTopics([])
    setMyFabric(false)
    setMyHeight(false)
    setLongTerm(false)
    setFocusId(null)
  }
  const photos = REVIEWS.filter((r) => r.photo)
  const toggleTopic = (t: Topic) => setTopics((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]))

  const showReview = (id: string) => {
    clear()
    setFocusId(id)
    // With filters cleared, reveal enough reviews to include this one (relevance order).
    const idx = REVIEWS.findIndex((x) => x.id === id)
    setTimeout(() => setVisible((v) => Math.max(v, PAGE, Math.ceil((idx + 1) / PAGE) * PAGE, REVIEWS.length)), 0)
    setTimeout(() => document.getElementById(`review-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }

  return (
    <section className="section reviews" id="reviews" ref={sectionRef} aria-labelledby="reviews-h">
      <div className="section-head">
        <div>
          <p className="eyebrow">From people who live with it</p>
          <h2 id="reviews-h" className="display editorial-h">
            Life with the Sunday Sofa
          </h2>
        </div>
        <p className="muted small">
          Reviews are illustrative prototype content.
        </p>
      </div>

      <div className="rv-summary">
        <div className="rv-score">
          <span className="display rv-avg">{summary.avg.toFixed(1)}</span>
          <div>
            <Stars value={summary.avg} size="lg" />
            <p className="small muted">{summary.count} reviews</p>
          </div>
        </div>
        <div className="rv-dist" aria-label="Rating distribution">
          {summary.dist.map((d) => (
            <div key={d.n} className="rv-dist-row xs">
              <span>{d.n}</span>
              <div className="bar">
                <span style={{ width: `${(d.count / summary.count) * 100}%` }} />
              </div>
              <span className="muted tabular">{d.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rv-homes">
        <h3 className="display">At home with the Sunday</h3>
        <p className="xs muted rv-homes-note">Styled photography paired with illustrative reviews, not customer photos.</p>
        <div className="rv-photos">
          {photos.map((r) => (
            <button key={r.id} className="rv-photo" onClick={() => showReview(r.id)} aria-label={`Read ${r.name}’s review`}>
              <div className="rv-photo-img">
                <ReviewPhoto r={r} />
              </div>
              <span className="xs">
                {r.name} · {r.width}" {r.fabric && getFabric(r.fabric).name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="rv-controls">
        <div className="rv-filter-row" role="group" aria-label="Filter by topic">
          <button className="rv-filter" aria-pressed={!topics.length} onClick={() => setTopics([])}>
            All
          </button>
          {TOPICS.map((t) => (
            <button key={t.id} className="rv-filter" aria-pressed={topics.includes(t.id)} onClick={() => toggleTopic(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="rv-filter-row rv-personal" role="group" aria-label="Relevant to you">
          <span className="xs muted">Relevant to you</span>
          <button className="rv-filter" aria-pressed={myFabric} onClick={() => setMyFabric((v) => !v)}>
            {fabric.name} owners
          </button>
          {fitHeight != null ? (
            <button className="rv-filter" aria-pressed={myHeight} onClick={() => setMyHeight((v) => !v)}>
              People around my height ({ftIn(fitHeight)})
            </button>
          ) : (
            <a className="link xs" href="#fit-h" onClick={(e) => { e.preventDefault(); const d = document.getElementById('fit-h') as HTMLDetailsElement | null; if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }) } }}>
              Set your height in See how you fit
            </a>
          )}
          <button className="rv-filter" aria-pressed={longTerm} onClick={() => setLongTerm((v) => !v)}>
            Owned {LONG_TERM_MONTHS}+ months
          </button>
        </div>
        <div className="rv-meta-row">
          <p className="small" aria-live="polite">
            {results.length === REVIEWS.length ? `${REVIEWS.length} reviews` : `${results.length} of ${REVIEWS.length} reviews`}
            {results.length > PAGE && <span className="muted"> · showing {shown.length}</span>}
            {filtered && (
              <>
                {' · '}
                <button className="link small" onClick={clear}>
                  Clear filters
                </button>
              </>
            )}
          </p>
          <label className="rv-sort small">
            <span className="muted">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="relevance">Most relevant</option>
              <option value="recent">Most recent</option>
              <option value="high">Highest rating</option>
              <option value="low">Lowest rating</option>
            </select>
          </label>
        </div>
      </div>

      <div className="rv-list">
        {results.length === 0 && (
          <div className="rv-empty">
            <p>No reviews match all of these filters.</p>
            <button className="link small" onClick={clear}>
              Clear filters
            </button>
          </div>
        )}
        {shown.map((r) => (
          <article key={r.id} id={`review-${r.id}`} tabIndex={-1} className={`rv-item${focusId === r.id ? ' is-focus' : ''}`}>
            <dl className="rv-attrs xs">
              <div className="rv-name">
                <dt className="sr-only">Reviewer</dt>
                <dd>
                  {r.name}
                  {r.location && <span className="muted"> · {r.location}</span>}
                </dd>
              </div>
              {r.heightIn && (
                <div>
                  <dt>Height</dt>
                  <dd>{ftIn(r.heightIn)}</dd>
                </div>
              )}
              {r.width && (
                <div>
                  <dt>Bought</dt>
                  <dd>
                    {r.width}"{r.fabric && ` · ${getFabric(r.fabric).name} ${getFabric(r.fabric).material.toLowerCase()}`}
                  </dd>
                </div>
              )}
              {r.ownedMonths && (
                <div>
                  <dt>Owned</dt>
                  <dd>{owned(r.ownedMonths)}</dd>
                </div>
              )}
              {r.use && (
                <div>
                  <dt>Mostly for</dt>
                  <dd>{r.use}</dd>
                </div>
              )}
              {r.household && (
                <div>
                  <dt>Household</dt>
                  <dd>{r.household}</dd>
                </div>
              )}
            </dl>
            <div className="rv-body">
              <div className="rv-head">
                <Stars value={r.rating} />
                <span className="xs muted">{fmtDate(r.date)}</span>
              </div>
              <h4>{r.title}</h4>
              <p className="small">{r.body}</p>
              {r.photo && (
                <figure className="rv-inline-photo">
                  <ReviewPhoto r={r} />
                  <figcaption className="xs muted">{r.photo.caption} · styled photo</figcaption>
                </figure>
              )}
              <p className="xs muted rv-topics">
                {r.topics.map((t) => TOPICS.find((x) => x.id === t)!.label).join(' · ')}
                {r.fabric === config.fabric && ` · Same fabric as yours`}
                {near(r) && ` · Around your height`}
              </p>
            </div>
          </article>
        ))}
      </div>
      {(remaining > 0 || shown.length > PAGE) && (
        <div className="rv-more">
          {remaining > 0 ? (
            <button className="btn btn-secondary" onClick={showMore}>
              Show {Math.min(PAGE, remaining)} more {Math.min(PAGE, remaining) === 1 ? 'review' : 'reviews'}
              <span className="muted"> · {remaining} left</span>
            </button>
          ) : (
            <button
              className="link small"
              onClick={() => {
                setVisible(PAGE)
                sectionRef.current?.querySelector('.rv-controls')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              Show fewer reviews
            </button>
          )}
        </div>
      )}
    </section>
  )
}

/** Jumps to reviews with filters applied; the configuration is untouched. */
/**
 * Jumps to the reviews with the matching filters applied, and says how many reviews that is.
 * A personal filter that would leave nothing (no reviews from owners of this fabric, or no height set) is dropped.
 */
export function ReviewLink({ children, intent }: { children: React.ReactNode; intent: Omit<ReviewIntent, 'nonce'> }) {
  const { showReviews, config, fitHeight } = useStore()
  const match = (i: Omit<ReviewIntent, 'nonce'>) =>
    REVIEWS.filter(
      (r) =>
        (!i.topics?.length || r.topics.some((t) => i.topics!.includes(t))) &&
        (!i.myFabric || r.fabric === config.fabric) &&
        (!i.myHeight || (fitHeight != null && r.heightIn != null && Math.abs(r.heightIn - fitHeight) <= HEIGHT_RANGE)) &&
        (!i.longTerm || (r.ownedMonths ?? 0) >= LONG_TERM_MONTHS),
    ).length
  let applied = { ...intent, myHeight: intent.myHeight && fitHeight != null }
  if (applied.myFabric && match(applied) === 0) applied = { ...applied, myFabric: false }
  if (applied.myHeight && match(applied) === 0) applied = { ...applied, myHeight: false }
  const n = match(applied)
  return (
    <button className="review-link small" onClick={() => showReviews(applied)}>
      {children}
      <span className="review-link-count tabular">
        {n} {n === 1 ? 'review' : 'reviews'}
      </span>
      <span aria-hidden>→</span>
    </button>
  )
}
