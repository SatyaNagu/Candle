import { store, useStore, REVIEW_ID } from '../engine/store'
import { LiveMarket, CoachBubble } from './Market'
import { TestStage } from './TestStage'
import { BoardHost } from '../boards'
import { ChartCanvas } from './chart/ChartCanvas'
import { Wick } from './Wick'
import { Sketch } from './Sketch'
import { ASSET } from '../engine/assets'
import { CONCEPT, CONCEPTS } from '../brain/concepts'
import { SECTIONS, lessonById, sectionOf, sectionIndex } from '../lessons'
import type { DoStep, Focus, Step } from '../lessons/types'
import { price as fmtPrice, pct, dayLabel, usd } from '../engine/format'
import { Rich } from './Teacher'

/** The picture that goes with a lesson step: its idea's sketch, or the lesson's. */
function sketchFor(step: Step, lessonId: string, detour?: string): string | undefined {
  if (detour) return CONCEPT[detour]?.sketch
  if (step.concept && CONCEPT[step.concept]?.sketch) return CONCEPT[step.concept].sketch
  return CONCEPTS.find((c) => c.lesson === lessonId && c.sketch)?.sketch
}

/** A calm window onto the practice market, showing only what the lesson talks about. */
function LessonChart({ focus }: { focus: Focus }) {
  useStore('market')
  const id = store.ui.asset
  const a = ASSET[id]
  const m = store.market
  const q = m.quote(id)
  const candles = store.tools.has('candles') || focus === 'candle' || focus === 'wick'
  const day = m.dayChange(id)
  return (
    <div className="lesson-chart">
      <div className="lc-head">
        <span className="hl-emoji">{a.emoji}</span>
        <div>
          <h2>{a.name}</h2>
          <p className="quiet">A live practice chart — prices are pretend</p>
        </div>
        <div className="lc-price">
          <b className="num">{fmtPrice(q.price)}</b>
          <span className={`num chip ${day >= 0 ? 'up' : 'down'}`}>{pct(day)}</span>
        </div>
      </div>
      <div className="chart-box">
        <ChartCanvas
          candles={m.candles(id)}
          version={store.ver.market + store.ver.ui}
          zoom={56}
          mode={candles ? 'candles' : 'line'}
          volume={focus === 'volume'}
          ma={focus === 'ma' ? [20, 50] : []}
          rsi={focus === 'rsi'}
          levels={focus === 'levels'}
          focus={focus}
          live
          quote={q}
          label={(c) => dayLabel(c.d)}
        />
      </div>
    </div>
  )
}

/** For lesson steps that are just Wick talking: a big friendly picture of the idea. */
function LessonCanvas() {
  const run = store.run!
  const rs = store.runStep!
  const review = run.id === REVIEW_ID
  const lesson = review ? null : lessonById(run.id)
  const sketch = sketchFor(rs.step, run.id, rs.detour)
  const first = rs.step.kind === 'say' ? rs.step.text.split(/(?<=[.!?])\s/)[0] : ''
  return (
    <div className="canvas" key={run.id + run.i}>
      <div className="canvas-glow" aria-hidden />
      <Wick mood={store.mood === 'idle' ? 'happy' : store.mood} size={128} talking={store.mood !== 'idle' && store.mood !== 'worried'} />
      <span className="eyebrow">
        {review ? 'Review' : `${sectionOf(run.id).title} · step ${run.i + 1} of ${run.steps.length}`}
        {rs.detour && ' · a new way to see it'}
      </span>
      <h2>{review ? 'Practice your tricky ideas' : lesson!.title}</h2>
      {run.id === 'b1' && !sketch ? (
        <div className="pretend">
          <span className="coin">🪙</span>
          <div>
            <b className="num">{usd(100)}</b>
            <span>of pretend money to practise with</span>
          </div>
        </div>
      ) : sketch ? (
        <Sketch id={sketch} />
      ) : (
        <p className="canvas-quote">
          <Rich text={first} />
        </p>
      )}
    </div>
  )
}

/** A mission waits for you in the Trade room — you decide when to go in. */
function MissionCard() {
  const run = store.run!
  const step = store.step as DoStep
  const done = run.st.complete
  return (
    <div className="mission" key={run.id + run.i}>
      <div className="canvas-glow" aria-hidden />
      <Wick mood={done ? 'excited' : 'happy'} size={104} />
      <span className="eyebrow">Your mission</span>
      <h2>{step.goal}</h2>
      <p className="quiet">This one happens in the Trade room, with your $100 of pretend money. Nothing is real, so you can’t break anything — and I’ll be right there with you.</p>
      {done ? (
        <div className="mission-done">✓ Mission done! Press Next to keep going.</div>
      ) : (
        <button className="btn buy big" onClick={() => store.setMode('trade')}>
          Open the Trade room →
        </button>
      )}
    </div>
  )
}

function Ring({ value, size = 64 }: { value: number; size?: number }) {
  const r = size / 2 - 6
  const c = 2 * Math.PI * r
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" style={{ strokeDasharray: `${Math.max(0.001, value) * c} ${c}` }} />
    </svg>
  )
}

/** Home: where you are in the course, and one clear next step. */
function Journey() {
  const next = store.nextUp()
  const current = next ? sectionIndex(next.id) : -1
  const first = !Object.values(store.lessons).some((l) => l.scores.length)
  return (
    <div className="journey">
      <div className="journey-hero">
        <div className="canvas-glow" aria-hidden />
        <Wick mood={store.mood === 'idle' ? 'happy' : store.mood} size={112} />
        <div className="jh-text">
          <span className="eyebrow">{first ? 'Welcome to Candle' : next ? `Chapter ${current + 1} · ${SECTIONS[current].title}` : 'Graduate 🎓'}</span>
          <h2>{next ? (first ? 'Let’s learn trading together' : next.title) : 'Every candle is lit!'}</h2>
          <p className="quiet">{next ? `Next you’ll learn ${next.sum}.` : 'Retake any lesson to reach 100%, or keep practising in the Trade room.'}</p>
          {next && (
            <button className="btn next" onClick={() => store.openLesson(next.id)} style={{ ['--p' as string]: store.lessonMastery(next.id) }}>
              <span>{first ? 'Start the first lesson' : store.lessons[next.id]?.scores.length ? 'Continue' : next.test ? 'Start the chapter test' : 'Start'} →</span>
            </button>
          )}
        </div>
      </div>
      <div className="chapters">
        {SECTIONS.map((s, i) => {
          const m = store.sectionMastery(s.id)
          const lit = s.lessons.filter((l) => store.lessons[l.id]?.done).length
          const open = s.lessons.find((l) => !store.lessons[l.id]?.done) ?? s.lessons[0]
          return (
            <button key={s.id} className={`chapter ${i === current ? 'now' : ''} ${lit === s.lessons.length ? 'done' : ''}`} onClick={() => store.openLesson(open.id)}>
              <div className="ch-ring">
                <Ring value={m} />
                <b className="num">{Math.round(m * 100)}%</b>
              </div>
              <div className="ch-text">
                <span className="ch-num">Chapter {i + 1}</span>
                <b>{s.title}</b>
                <span className="quiet">{s.kid}</span>
                <span className="ch-count">
                  {lit} of {s.lessons.length} lessons
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// The hero. Learn: the lesson (picture, board, test or a calm chart). Trade: the practice market room.
export function Stage() {
  useStore('ui')
  const step = store.step
  const mode = store.ui.mode
  let body
  if (mode === 'trade') body = <LiveMarket />
  else if (!step) body = <Journey />
  else if (step.kind === 'test') body = <TestStage />
  else if (step.board) body = <BoardHost />
  else if (step.kind === 'do') body = <MissionCard />
  else if (step.focus) body = <LessonChart focus={step.focus} />
  else body = <LessonCanvas />
  return (
    <section className={`stage glass stage-${mode}`} aria-label={mode === 'trade' ? 'Trade room' : 'Lesson'}>
      <div className="stage-inner" style={{ viewTransitionName: 'stage' }}>
        {body}
      </div>
      <CoachBubble />
    </section>
  )
}
