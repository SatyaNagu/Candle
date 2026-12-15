import { store, useStore, REVIEW_ID, UNLOCK_AT } from '../engine/store'
import { LiveMarket, CoachBubble } from './Market'
import { TestStage } from './TestStage'
import { BoardHost } from '../boards'
import { ChartCanvas } from './chart/ChartCanvas'
import { Wick } from './Wick'
import { Glide } from './Glide'
import { ASSET } from '../engine/assets'
import { CONCEPT, CONCEPTS } from '../brain/concepts'
import { SECTIONS, LESSONS, lessonById, sectionOf, sectionIndex } from '../lessons'
import type { DoStep, Focus, Step } from '../lessons/types'
import { price as fmtPrice, pct, dayLabel } from '../engine/format'
import { AssetIcon, ChapterIcon, IconArrowLeft, IconArrowRight, IconClock, IconHelp, IconLock, Img3D } from './icons'
import { SCENES, sceneId } from './scenes/scenes'
import { SceneView } from './scenes/View'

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
        <span className="hl-icon">
          <AssetIcon id={id} size={52} />
        </span>
        <div>
          <h2>{a.name}</h2>
          <p className="quiet">A live practice chart — prices are pretend</p>
        </div>
        <div className="lc-price">
          <b>
            <Glide value={q.price} format={(v) => fmtPrice(v)} ms={800} />
          </b>
          <span className={`chip ${day >= 0 ? 'up' : 'down'}`}>
            <Glide value={day} format={(v) => pct(v)} tint={false} />
          </span>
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

/** The scene for a lesson step: its idea's, or the lesson's main idea. */
export function sceneFor(step: Step, lessonId: string, detour?: string): string | undefined {
  if (LESSONS.find((l) => l.id === lessonId)?.test) return 'test'
  return sceneId(detour) ?? sceneId(step.concept) ?? CONCEPTS.map((c) => (c.lesson === lessonId ? sceneId(c.id) : undefined)).find(Boolean)
}

/** For lesson steps that are Wick talking or asking: the big 3D scene of the idea. */
function LessonCanvas() {
  const run = store.run!
  const rs = store.runStep!
  const review = run.id === REVIEW_ID
  const lesson = review ? null : lessonById(run.id)
  const sid = sceneFor(rs.step, review ? (CONCEPT[rs.step.concept ?? '']?.lesson ?? '') : run.id, rs.detour)
  const sc = sid ? SCENES[sid] : null
  const quiz = rs.step.kind === 'quiz'
  return (
    <div className="canvas lesson-scene" key={run.id + run.i}>
      <span className="eyebrow">{run.refresh && rs.detour ? `Memory boost · ${CONCEPT[rs.detour]?.name}` : rs.detour ? `${CONCEPT[rs.detour]?.name} · a new way to see it` : review ? 'Review' : lesson!.sum}</span>
      <h1 className="ls-title">{run.refresh ? 'Do you still remember?' : review ? 'Practice your tricky ideas' : lesson!.title}</h1>
      <div className="ls-stage">{sid ? <SceneView id={sid} mood={store.mood} talking={store.speaking} /> : <Wick mood={store.mood === 'idle' ? 'happy' : store.mood} size={140} talking={store.speaking} />}</div>
      {quiz ? (
        <div className="takeaway ask-turn">
          <IconHelp size={26} /> <span>Your turn — pick an answer on the right</span>
        </div>
      ) : (
        sc && (
          <div className="takeaway">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m3 17 6-6 4 4 8-8" />
              <path d="M15 7h6v6" />
            </svg>
            <span>{sc.take}</span>
          </div>
        )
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

/** About how long a lesson takes, from its steps. */
function minutesFor(lessonId: string) {
  const l = lessonById(lessonId)
  const t = l.steps.reduce((sum, st) => sum + (st.kind === 'say' ? 0.35 : st.kind === 'quiz' ? 0.5 : st.kind === 'test' ? 6 : 1.2), 0)
  return Math.max(2, Math.round(t))
}

// The hero picture: Wick on your candle, on a stage, in front of a rising chart.
// The candle grows taller with everything you learn.
const SCENE = (() => {
  const out: { x: number; o: number; c: number; up: boolean }[] = []
  let p = 196
  const steps = [-10, 6, -16, -4, 9, -18, -12, 7, -14, -20, 5, -15, -10, -12]
  steps.forEach((d, i) => {
    const o = p
    const c = p + d
    out.push({ x: 30 + i * 43.5, o, c, up: c < o })
    p = c
  })
  return out
})()

function HeroScene({ mastery }: { mastery: number }) {
  const body = 58 + 30 * Math.max(0, Math.min(1, mastery))
  const top = 224 - body
  const line = SCENE.map((k, i) => `${i ? 'L' : 'M'}${k.x + 8} ${(k.o + k.c) / 2 - 18}`).join(' ')
  const last = SCENE[SCENE.length - 1]
  return (
    <div className="hero-art" style={{ ['--wick-bottom' as string]: `${((260 - top + 2) / 260) * 100}%` }} aria-hidden>
      <svg viewBox="0 0 640 260" preserveAspectRatio="xMidYMax meet">
        <defs>
          <radialGradient id="hs-glow" cx="0.5" cy="0.55" r="0.5">
            <stop offset="0" stopColor="#7c4dff" stopOpacity="0.55" />
            <stop offset="0.55" stopColor="#5a33d6" stopOpacity="0.18" />
            <stop offset="1" stopColor="#5a33d6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hs-lime" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="var(--flame)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--flame)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hs-up" x1="0" x2="1">
            <stop offset="0" stopColor="#7dfcc8" />
            <stop offset="1" stopColor="#1fc58a" />
          </linearGradient>
          <linearGradient id="hs-dn" x1="0" x2="1">
            <stop offset="0" stopColor="#c7b0ff" />
            <stop offset="1" stopColor="#7a4ff0" />
          </linearGradient>
          <linearGradient id="hs-podium" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#8a6cff" />
            <stop offset="1" stopColor="#4b2fc0" />
          </linearGradient>
          <linearGradient id="hs-side" x1="0" x2="1">
            <stop offset="0" stopColor="#1d1356" />
            <stop offset="0.5" stopColor="#3a26a0" />
            <stop offset="1" stopColor="#1d1356" />
          </linearGradient>
          <linearGradient id="hs-wax" x1="0" x2="1">
            <stop offset="0" stopColor="#e6d6b8" />
            <stop offset="0.42" stopColor="#fff6e2" />
            <stop offset="1" stopColor="#cdb38c" />
          </linearGradient>
          <linearGradient id="hs-line" x1="0" x2="1">
            <stop offset="0" stopColor="var(--mint)" stopOpacity="0.15" />
            <stop offset="0.4" stopColor="var(--mint)" />
            <stop offset="1" stopColor="#c9ffe9" />
          </linearGradient>
          <filter id="hs-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <ellipse cx="330" cy="150" rx="300" ry="150" fill="url(#hs-glow)" />
        {SCENE.map((k) => {
          const behind = k.x > 250 && k.x < 400
          const y = Math.min(k.o, k.c)
          const h = Math.max(16, Math.abs(k.c - k.o) + 24)
          return (
            <g key={k.x} opacity={behind ? 0.35 : 1} className="hs-candle">
              <rect x={k.x + 8.2} y={y - 14} width="1.8" height={h + 28} rx="0.9" fill={k.up ? '#8ff7cf' : '#b9a2ff'} opacity="0.8" />
              <rect x={k.x} y={y} width="18" height={h} rx="4" fill={k.up ? 'url(#hs-up)' : 'url(#hs-dn)'} />
              <rect x={k.x + 2.5} y={y + 2.5} width="4" height={h - 5} rx="2" fill="#fff" opacity="0.32" />
            </g>
          )
        })}
        <path d={line} fill="none" stroke="var(--mint)" strokeWidth="7" opacity="0.35" filter="url(#hs-blur)" />
        <path d={line} fill="none" stroke="url(#hs-line)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={last.x + 8} cy={(last.o + last.c) / 2 - 18} r="11" fill="var(--mint)" opacity="0.25" className="hs-ping" />
        <circle cx={last.x + 8} cy={(last.o + last.c) / 2 - 18} r="5.5" fill="#e9fff6" stroke="var(--mint)" strokeWidth="2.5" />
        {/* the stage */}
        <ellipse cx="330" cy="236" rx="150" ry="34" fill="url(#hs-lime)" />
        <path d="M206 228 v22 a124 24 0 0 0 248 0 v-22 z" fill="url(#hs-side)" />
        <ellipse cx="330" cy="228" rx="124" ry="24" fill="url(#hs-podium)" />
        <ellipse cx="330" cy="228" rx="124" ry="24" fill="none" stroke="var(--flame)" strokeOpacity="0.55" strokeWidth="1.5" />
        <ellipse cx="330" cy="226" rx="94" ry="15" fill="#a58bff" opacity="0.35" />
        {/* the candle */}
        <rect x="276" y={top} width="108" height={body + 2} rx="12" fill="url(#hs-wax)" />
        <ellipse cx="330" cy={top + 1} rx="54" ry="11" fill="#fff9ec" />
        <ellipse cx="330" cy={top + 2} rx="40" ry="6" fill="#efe1c4" />
        <path d={`M283 ${top + 6} q3 16 0 24 q-3 6 -6 0 q-1 -12 6 -24 z`} fill="#fff7e8" />
        <path d={`M322 ${top + 9} q3 9 1 15 q-2 5 -5 0 q-1 -7 4 -15 z`} fill="#fff7e8" />
        <path d={`M368 ${top + 7} q4 12 1 30 q-2 6 -6 0 q0 -16 5 -30 z`} fill="#f6e7cb" />
        {/* sparkles */}
        {[
          [238, 52, 1.1],
          [430, 70, 1.3],
          [470, 36, 0.7],
          [196, 110, 0.6],
        ].map(([x, y, k], i) => (
          <path
            key={i}
            className="hs-spark"
            style={{ animationDelay: `${i * 420}ms`, transformOrigin: `${x}px ${y}px` }}
            d={`M${x} ${y - 11 * k} Q${x + 1.6 * k} ${y - 1.6 * k} ${x + 11 * k} ${y} Q${x + 1.6 * k} ${y + 1.6 * k} ${x} ${y + 11 * k} Q${x - 1.6 * k} ${y + 1.6 * k} ${x - 11 * k} ${y} Q${x - 1.6 * k} ${y - 1.6 * k} ${x} ${y - 11 * k} Z`}
            fill={i % 2 ? '#ffffff' : 'var(--flame-hi)'}
          />
        ))}
      </svg>
      <div className="hero-wick">
        <Wick mood={store.mood === 'idle' ? 'happy' : store.mood} size={118} talking={store.speaking} />
      </div>
    </div>
  )
}

/** Your streak, and the ideas due for a quick refresh. */
function MemoryRow() {
  const st = store.streak()
  const due = store.dueList().length
  const mem = store.memoryStats()
  if (!st.count && !due && !mem.total) return null
  return (
    <div className="memory-row">
      <span className={`streak ${st.today ? 'lit' : ''}`} title="Days in a row you’ve learned something">
        <i className="streak-flame" aria-hidden />
        {st.count ? (
          <>
            <b className="num">{st.count}-day</b> streak{!st.today && ' — learn today to keep it going'}
          </>
        ) : (
          'Start a streak today'
        )}
      </span>
      {due > 0 ? (
        <button className="refresh-pill" onClick={() => store.openRefresh()}>
          <Img3D name="brain" size={28} />
          <span>
            Refresh <b className="num">{due}</b> idea{due > 1 ? 's' : ''} before you forget
          </span>
          <IconArrowRight size={18} />
        </button>
      ) : (
        mem.total > 0 && (
          <span className="memory-calm" title="Ideas you’ve learned come back for a quick check after 1, 3, 7, 14 and 30 days">
            <Img3D name="brain" size={26} /> {mem.strong} of {mem.total} ideas strong in memory · nothing due
          </span>
        )
      )}
    </div>
  )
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
  const lit = store.litCount()
  const total = LESSONS.length
  const overall = store.overall()
  return (
    <div className="journey">
      <div className="journey-hero">
        <div className="jh-text">
          {improving && needSec && next ? (
            <>
              <span className="eyebrow">
                Chapter {plan.locked! + 1} <i>/</i> {SECTIONS[plan.locked!].title} is locked
              </span>
              <h1>Get {needSec.title} to 75%</h1>
              <div className="unlock-meter" aria-label={`${Math.round(needM * 100)}% of 75%`}>
                <i style={{ width: `${Math.min(100, (needM / UNLOCK_AT) * 100)}%` }} />
              </div>
              <p className="jh-sub">
                {Math.round(needM * 100)}% of 75%. Your weakest lesson is “{next.title}” — retake it to open the next chapter.
              </p>
              <div className="jh-actions">
                <button className="btn primary big" onClick={() => store.openLesson(next.id)}>
                  Retake lesson <IconArrowRight />
                </button>
                <span className="jh-time">
                  <IconClock /> {minutesFor(next.id)} min
                </span>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow">
                {first ? (
                  'Welcome to Candle'
                ) : next ? (
                  <>
                    Chapter {current + 1} <i>/</i> {SECTIONS[current].title}
                  </>
                ) : (
                  'Graduate'
                )}
              </span>
              <h1>{next ? (first ? 'Let’s learn trading together' : next.title) : 'Every candle is lit!'}</h1>
              <p className="jh-sub">{next ? (first ? 'Start with $100 of pretend money and a tiny flame for a teacher.' : `Learn ${next.sum}.`) : 'Retake any lesson to reach 100%, or keep practising in the Trade room.'}</p>
              {next && (
                <div className="jh-actions">
                  <button className="btn primary big" onClick={() => store.openLesson(next.id)}>
                    {store.lessons[next.id]?.scores.length ? 'Continue lesson' : next.test ? 'Start the test' : 'Start lesson'} <IconArrowRight />
                  </button>
                  <span className="jh-time">
                    <IconClock /> {minutesFor(next.id)} min
                  </span>
                </div>
              )}
            </>
          )}
        </div>
        <HeroScene mastery={overall} />
      </div>

      <MemoryRow />
      <div className="path-head">
        <h2>Learning path</h2>
        <span className="path-count">
          {lit} of {total} lessons
        </span>
        <div className="path-bar" aria-label={`${Math.round(overall * 100)}% mastered`}>
          <i style={{ width: `${Math.max(overall > 0 ? 3 : 0, overall * 100)}%` }} />
        </div>
        <b className="num path-pct">{Math.round(overall * 100)}%</b>
      </div>

      <div className="chapters">
        {SECTIONS.map((s, i) => {
          const m = store.sectionMastery(s.id)
          const done = s.lessons.filter((l) => store.lessons[l.id]?.done).length
          const open = s.lessons.find((l) => !store.lessons[l.id]?.done) ?? s.lessons[0]
          const locked = !store.chapterUnlocked(i)
          const all = done === s.lessons.length
          const why = locked ? `Opens when ${SECTIONS[i - 1].title} reaches 75%` : undefined
          return (
            <button
              key={s.id}
              data-chapter={s.id}
              className={`chapter ${i === current && !locked ? 'now' : ''} ${all ? 'done' : ''} ${locked ? 'locked' : ''}`}
              style={{ animationDelay: `${i * 40}ms` }}
              title={why}
              onClick={(e) => {
                if (locked) {
                  const el = e.currentTarget
                  el.classList.remove('nope')
                  void el.offsetWidth
                  el.classList.add('nope')
                }
                store.openLesson(open.id)
              }}
              aria-label={locked ? `Chapter ${i + 1}, ${s.title}: locked. ${why}` : `Chapter ${i + 1}, ${s.title}: ${Math.round(m * 100)}% mastered`}
            >
              <span className="ch-icon">
                <ChapterIcon id={s.id} size={66} />
              </span>
              <span className="ch-text">
                <span className="ch-num">Chapter {String(i + 1).padStart(2, '0')}</span>
                <b className="ch-name">{s.title}</b>
                <span className="ch-kid">{s.kid}</span>
              </span>
              {locked && (
                <span className="ch-lock">
                  <IconLock />
                </span>
              )}
              <span className="ch-foot">
                <span>
                  {done} of {s.lessons.length} lessons
                </span>
                {!locked && m > 0 && <b className="num">{Math.round(m * 100)}%</b>}
              </span>
              {!locked && (m > 0 || i === current) && (
                <span className="ch-bar">
                  <i style={{ width: `${m * 100}%` }} />
                </span>
              )}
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
  const run = store.run
  return (
    <section className={`stage glass stage-${mode}`} aria-label={mode === 'trade' ? 'Trade room' : 'Lesson'}>
      {mode === 'learn' && run && (
        <nav className="crumbs" aria-label="Where you are">
          <button className="crumb-home" onClick={() => store.leaveLesson()} data-guide="journey">
            <IconArrowLeft size={16} /> Journey
          </button>
          <span className="crumb">{run.refresh ? 'Memory boost' : run.id === REVIEW_ID ? 'Review' : `Chapter ${sectionIndex(run.id) + 1} · ${sectionOf(run.id).title}`}</span>
          <span className="crumb-sep" aria-hidden>
            /
          </span>
          <b className="crumb now">{run.refresh ? 'Refresh what you learned' : run.id === REVIEW_ID ? 'Tricky ideas' : lessonById(run.id).title}</b>
          <span className="crumb-step num">
            Step {run.i + 1} of {run.steps.length}
          </span>
          <span className="step-pills" aria-hidden>
            {run.steps.map((st, k) => (
              <i key={k} className={`${k < run.i ? 'done' : k === run.i ? 'now' : ''} ${st.detour ? 'detour' : ''}`} />
            ))}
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
