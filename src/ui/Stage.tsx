import { store, useStore, REVIEW_ID, UNLOCK_AT } from '../engine/store'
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
      <Wick mood={store.mood === 'idle' ? 'happy' : store.mood} size={128} talking={store.speaking} />
      <span className="eyebrow">{rs.detour ? `${CONCEPT[rs.detour]?.name} · a new way to see it` : review ? 'Review' : lesson!.sum}</span>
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
        <Sketch id={sketch} draw key={sketch + run.i} />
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

/** Wick standing on your candle. The candle grows taller with everything you learn. */
function HeroCandle({ mastery }: { mastery: number }) {
  const h = 34 + 112 * Math.max(0, Math.min(1, mastery))
  const top = 190 - h
  return (
    <div className="hero-candle" style={{ ['--wick-top' as string]: `${top - 78}px` }}>
      <svg width="120" height="214" viewBox="0 0 120 214" aria-hidden>
        <defs>
          <linearGradient id="wax" x1="0" x2="1">
            <stop offset="0" stopColor="#e9d9bd" />
            <stop offset="0.45" stopColor="#fff4de" />
            <stop offset="1" stopColor="#cdb491" />
          </linearGradient>
          <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="var(--flame-hi)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--flame-hi)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy={top + 2} rx="56" ry="18" fill="url(#pool)" />
        <rect className="wax" x="33" y={top} width="54" height={h} rx="8" fill="url(#wax)" />
        <path d={`M38 ${top + 6} q2 14 0 22 q-3 5 -5 0 q-1 -10 5 -22 z`} fill="#fff7e6" opacity="0.9" />
        <path d={`M74 ${top + 4} q3 10 1 30 q-2 6 -5 0 q0 -14 4 -30 z`} fill="#f4e2c4" opacity="0.9" />
        <ellipse cx="60" cy={top + 1} rx="27" ry="6" fill="#fff8ea" />
        <ellipse cx="60" cy="196" rx="52" ry="11" fill="var(--raise-2)" />
        <ellipse cx="60" cy="192" rx="44" ry="8" fill="var(--line)" />
      </svg>
      <div className="hero-wick">
        <Wick mood={store.mood === 'idle' ? 'happy' : store.mood} size={78} talking={store.speaking} />
      </div>
    </div>
  )
}

function tilt(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  const y = (e.clientY - r.top) / r.height
  el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`)
  el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`)
  el.style.setProperty('--gx', `${x * 100}%`)
  el.style.setProperty('--gy', `${y * 100}%`)
}
function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

/** Home: where you are in the course, and one clear next step. */
function Journey() {
  const plan = store.plan()
  const next = plan.lesson
  const current = next ? sectionIndex(next.id) : -1
  const first = !Object.values(store.lessons).some((l) => l.scores.length)
  const improving = plan.kind === 'improve' && plan.locked !== undefined
  const needSec = improving ? SECTIONS[plan.locked! - 1] : null
  const needM = needSec ? store.sectionMastery(needSec.id) : 0
  return (
    <div className="journey">
      <div className="journey-hero">
        <div className="canvas-glow" aria-hidden />
        <HeroCandle mastery={store.overall()} />
        <div className="jh-text">
          {improving && needSec && next ? (
            <>
              <span className="eyebrow">🔒 Chapter {plan.locked! + 1} · {SECTIONS[plan.locked!].title} is locked</span>
              <h2>Get {needSec.title} to 75%</h2>
              <div className="unlock-meter" aria-label={`${Math.round(needM * 100)}% of 75%`}>
                <i style={{ width: `${Math.min(100, (needM / UNLOCK_AT) * 100)}%` }} />
                <b className="num">
                  {Math.round(needM * 100)}% <span className="quiet">/ 75%</span>
                </b>
              </div>
              <p className="quiet">
                Your weakest lesson is “{next.title}” ({Math.round(store.lessonMastery(next.id) * 100)}%). Retake it to raise the chapter and open the next one.
              </p>
              <button className="btn next" onClick={() => store.openLesson(next.id)} style={{ ['--p' as string]: needM / UNLOCK_AT }}>
                <span>Retake “{next.title}” →</span>
              </button>
            </>
          ) : (
            <>
              <span className="eyebrow">{first ? 'Welcome to Candle' : next ? `Chapter ${current + 1} · ${SECTIONS[current].title}` : 'Graduate 🎓'}</span>
              <h2>{next ? (first ? 'Let’s learn trading together' : next.title) : 'Every candle is lit!'}</h2>
              <p className="quiet">{next ? `Next you’ll learn ${next.sum}.` : 'Retake any lesson to reach 100%, or keep practising in the Trade room.'}</p>
              {next && (
                <button className="btn next" onClick={() => store.openLesson(next.id)} style={{ ['--p' as string]: store.lessonMastery(next.id) }}>
                  <span>{first ? 'Start the first lesson' : store.lessons[next.id]?.scores.length ? 'Continue' : next.test ? 'Start the chapter test' : 'Start'} →</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <div className="chapters">
        {SECTIONS.map((s, i) => {
          const m = store.sectionMastery(s.id)
          const lit = s.lessons.filter((l) => store.lessons[l.id]?.done).length
          const open = s.lessons.find((l) => !store.lessons[l.id]?.done) ?? s.lessons[0]
          const locked = !store.chapterUnlocked(i)
          const prevM = i > 0 ? store.sectionMastery(SECTIONS[i - 1].id) : 1
          const nextId = !locked ? s.lessons.find((l) => !store.lessons[l.id]?.done && !store.lessonLocked(l.id))?.id : undefined
          const lockedCount = s.lessons.filter((l) => store.lessonLocked(l.id)).length
          const shake = (el: HTMLElement) => {
            el.classList.remove('nope')
            void el.offsetWidth
            el.classList.add('nope')
          }
          return (
            <div
              key={s.id}
              data-chapter={s.id}
              className={`chapter ${i === current && !locked ? 'now' : ''} ${lit === s.lessons.length ? 'done' : ''} ${locked ? 'locked' : ''}`}
              onPointerMove={locked ? undefined : tilt}
              onPointerLeave={locked ? undefined : untilt}
              style={{ animationDelay: `${i * 45}ms` }}
            >
              <button
                className="ch-main"
                onClick={(e) => {
                  if (locked) shake(e.currentTarget.parentElement!)
                  store.openLesson(open.id)
                }}
                aria-label={locked ? `Chapter ${i + 1}, ${s.title}: locked` : `Chapter ${i + 1}, ${s.title}: ${Math.round(m * 100)}% mastered`}
              >
                <div className="ch-ring">
                  <Ring value={locked ? 0 : m} />
                  <b className="num">{locked ? '🔒' : `${Math.round(m * 100)}%`}</b>
                </div>
                <div className="ch-text">
                  <span className="ch-num">Chapter {i + 1}</span>
                  <b>{s.title}</b>
                  <span className="quiet">{s.kid}</span>
                  {locked ? (
                    <span className="ch-count lock">
                      Opens at 75% of {SECTIONS[i - 1].title}
                      {store.chapterUnlocked(i - 1) && <> · {Math.round(prevM * 100)}% now</>}
                    </span>
                  ) : (
                    <span className="ch-count">
                      {lit} of {s.lessons.length} lessons{lockedCount > 0 && <span className="quiet"> · {lockedCount} locked</span>}
                    </span>
                  )}
                </div>
              </button>
              <div className="ch-lessons" aria-label={`${s.title} lessons`}>
                {s.lessons.map((l, k) => {
                  const ls = store.lessons[l.id]
                  const lLocked = store.lessonLocked(l.id)
                  const done = !!ls?.done
                  const started = !done && !!ls?.scores.length
                  const isNext = l.id === nextId
                  const lm = store.lessonMastery(l.id)
                  const state = lLocked ? 'locked' : done ? 'done' : isNext ? 'next' : started ? 'started' : 'open'
                  const label = `${k + 1}. ${l.title} — ${
                    lLocked ? (locked ? 'chapter locked' : l.test ? 'opens when all lessons are done' : 'locked') : done ? `${Math.round(lm * 100)}% mastered` : isNext ? 'next up' : 'open'
                  }`
                  return (
                    <button
                      key={l.id}
                      className={`ml ml-${state} ${l.test ? 'ml-test' : ''}`}
                      title={label}
                      aria-label={label}
                      onClick={(e) => {
                        if (lLocked) shake(e.currentTarget)
                        store.openLesson(l.id)
                      }}
                    >
                      <span className="ml-body">
                        <i style={{ height: `${done ? Math.max(30, lm * 100) : started ? Math.max(15, lm * 100) : 0}%` }} />
                      </span>
                      {done && !l.test && <span className="ml-flame" />}
                      {isNext && <span className="ml-flame big" />}
                      {lLocked ? <span className="ml-icon">🔒</span> : l.test ? <span className="ml-icon">🏆</span> : null}
                    </button>
                  )
                })}
              </div>
            </div>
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
  const run = store.run
  return (
    <section className={`stage glass stage-${mode}`} aria-label={mode === 'trade' ? 'Trade room' : 'Lesson'}>
      {mode === 'learn' && run && (
        <nav className="crumbs" aria-label="Where you are">
          <button className="crumb-home" onClick={() => store.leaveLesson()} data-guide="journey">
            <span aria-hidden>←</span> Journey
          </button>
          <span className="crumb-sep" aria-hidden>
            /
          </span>
          <span className="crumb">{run.id === REVIEW_ID ? 'Review' : `Chapter ${sectionIndex(run.id) + 1} · ${sectionOf(run.id).title}`}</span>
          <span className="crumb-sep" aria-hidden>
            /
          </span>
          <b className="crumb now">{run.id === REVIEW_ID ? 'Tricky ideas' : lessonById(run.id).title}</b>
          <span className="crumb-step num">
            step {run.i + 1} of {run.steps.length}
          </span>
        </nav>
      )}
      <div className="stage-inner" style={{ viewTransitionName: 'stage' }}>
        {body}
      </div>
      <CoachBubble />
    </section>
  )
}
