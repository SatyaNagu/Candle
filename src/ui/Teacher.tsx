import { useEffect, useRef, useState, type ReactNode } from 'react'
import { store, useStore, REVIEW_ID } from '../engine/store'
import { lessonById, sectionOf, lessonNumber, LESSONS, SECTIONS } from '../lessons'
import { CONCEPT } from '../brain/concepts'
import { Wick } from './Wick'
import { Sketch } from './Sketch'
import { canSpeak, voiceList, currentVoiceInfo, onVoices, prepareNeural, chosenVoiceName } from '../fx/voice'
import { NEURAL_VOICES, neuralInfo, neuralForget, neuralInstalled } from '../fx/neural'
import { usd, price as fmtPrice, dateOf } from '../engine/format'
import { ASSET } from '../engine/assets'
import { dayOf } from '../engine/market'
import { clock } from '../engine/format'

/** Lesson text: **bold** and live prices like {price:BTC}. `limit` shows only the first characters (for typing). */
export function Rich({ text, limit }: { text: string; limit?: number }) {
  const filled = text.replace(/\{price:([A-Z]+)\}/g, (_, id) => (ASSET[id] ? fmtPrice(store.market.rt[id].price) : id))
  const parts = filled.split(/(\*\*[^*]+\*\*)/g).map((p) => (p.startsWith('**') ? { b: true, t: p.slice(2, -2) } : { b: false, t: p }))
  let left = limit ?? Infinity
  return (
    <>
      {parts.map((p, i) => {
        if (left <= 0) return null
        const t = p.t.slice(0, left)
        left -= p.t.length
        return p.b ? <b key={i}>{t}</b> : <span key={i}>{t}</span>
      })}
    </>
  )
}

/** How many visible characters a lesson text has (without the ** marks). */
const visibleLength = (text: string) => text.replace(/\*\*/g, '').length

/** Text that writes itself, like Wick is talking. Tap to finish at once. */
function Typed({ text, onDone }: { text: string; onDone?: () => void }) {
  const [n, setN] = useState(0)
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const len = visibleLength(text)
  useEffect(() => {
    if (reduce) {
      setN(len)
      onDone?.()
      return
    }
    setN(0)
    const total = Math.min(1500, 18 * len)
    const per = total / Math.max(1, len)
    let i = 0
    const iv = window.setInterval(() => {
      i += Math.max(1, Math.round(16 / per))
      setN(i)
      if (i >= len) {
        window.clearInterval(iv)
        onDone?.()
      }
    }, 16)
    return () => window.clearInterval(iv)
  }, [text]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <p className="say" onClick={() => setN(len)}>
      <Rich text={text} limit={n >= len ? undefined : n} />
      {n < len && <i className="caret" />}
    </p>
  )
}

function Formula({ parts }: { parts: string[] }) {
  return (
    <div className="formula">
      {parts.map((p, i) => (
        <span key={i} className={['÷', '×', '+', '−', '=', '(', ')', '→', 'vs'].includes(p) ? 'op' : p === '?' || p.endsWith('?') ? 'q' : 'term'} style={{ animationDelay: `${i * 70}ms` }}>
          {p}
        </span>
      ))}
    </div>
  )
}

/** The two-stage hint: words first, then Wick shows it on screen. */
function HintBox({ level, text, formula, sketch, onMore, canMore }: { level: number; text: string | null; formula?: string[]; sketch?: string; onMore: () => void; canMore: boolean }) {
  return (
    <div className="hint-area">
      {level === 0 ? (
        <button className="hint-btn" onClick={onMore}>
          💡 Need a hint?
        </button>
      ) : (
        <div className="hint-box">
          {text && (
            <p>
              <b>Hint:</b> {text}
            </p>
          )}
          {level >= 2 && (
            <div className="hint-show">
              {sketch && <Sketch id={sketch} />}
              {formula && <Formula parts={formula} />}
              <p className="quiet small">Look for the glowing ring — I’m pointing at what to do.</p>
            </div>
          )}
          {level === 1 && canMore && (
            <button className="hint-btn more" onClick={onMore}>
              💡 Show me on screen
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function StepDots() {
  const run = store.run!
  return (
    <div className="dots" aria-label={`Step ${run.i + 1} of ${run.steps.length}`}>
      {run.steps.map((s, i) => (
        <i key={i} className={`${i < run.i ? 'done' : i === run.i ? 'now' : ''} ${s.detour ? 'detour' : ''}`} />
      ))}
    </div>
  )
}

function LessonPanel() {
  const run = store.run!
  const rs = store.runStep!
  const step = rs.step
  const st = run.st
  const isReview = run.id === REVIEW_ID
  const lesson = isReview ? null : lessonById(run.id)
  const [pro, setPro] = useState(store.ui.pro)
  const g = store.guide()
  const hint = store.hintText()
  const detour = rs.detour ? CONCEPT[rs.detour] : null
  const last = run.i === run.steps.length - 1
  const progress = (run.i + (st.complete ? 1 : 0)) / run.steps.length

  let body: ReactNode = null
  if (step.kind === 'say') {
    body = (
      <>
        {detour && (
          <div className="detour-tag">
            🔁 Quick detour — <b>{detour.name}</b>, explained a new way
          </div>
        )}
        <Typed text={step.text} />
        {detour?.sketch && <Sketch id={detour.sketch} draw />}
        {step.pro && (
          <div className={`pro ${pro ? 'open' : ''}`}>
            <button className="pro-toggle" onClick={() => setPro(!pro)}>
              {pro ? 'Hide' : 'Show'} the grown-up words
            </button>
            {pro && <p>{step.pro}</p>}
          </div>
        )}
      </>
    )
  } else if (step.kind === 'quiz') {
    body = (
      <>
        {detour && <div className="detour-tag">🔁 Let’s check {detour.name} again, a new way</div>}
        <p className="say q">
          <Rich text={step.q} />
        </p>
        <div className="options">
          {(st.order.length ? st.order : step.options.map((_, k) => k)).map((i, pos) => {
            const o = step.options[i]
            const picked = st.picked === i
            const right = st.complete && i === step.answer
            const wrongPick = picked && i !== step.answer
            const out = g?.eliminate?.includes(i) && !st.complete
            return (
              <button
                key={i}
                className={`option ${right ? 'right' : ''} ${wrongPick ? 'wrong' : ''} ${out ? 'out' : ''}`}
                disabled={st.complete || out}
                onClick={() => store.answer(i)}
              >
                <span className="opt-key">{String.fromCharCode(65 + pos)}</span>
                {o}
              </button>
            )
          })}
        </div>
        {st.complete ? (
          <p className="why">
            ✅ <Rich text={step.why} />
          </p>
        ) : st.attempts > 0 ? (
          <p className="why wrong">Not quite — try another one. I’ll explain this idea a new way later, too.</p>
        ) : null}
      </>
    )
  } else if (step.kind === 'try' || step.kind === 'do') {
    body = (
      <>
        <Typed text={step.text} />
        <div className={`goal ${st.complete ? 'met' : ''}`}>
          <span className="goal-box">{st.complete ? '✓' : ''}</span>
          <span>{step.goal}</span>
        </div>
        {step.kind === 'try' && store.ui.mode !== 'learn' && !st.complete && (
          <button className="link" onClick={() => store.setMode('learn')}>
            Back to the lesson board →
          </button>
        )}

        {step.pro && st.complete && <p className="quiet small">{step.pro}</p>}
      </>
    )
  } else if (step.kind === 'test') {
    body = <TestPanel />
  }

  const showHint = (step.kind === 'quiz' || step.kind === 'try' || step.kind === 'do') && !st.complete

  return (
    <div className="lesson">
      <div className="lesson-top">
        <div>
          <span className="eyebrow">
            {isReview ? 'Review · ideas to fix' : `${sectionOf(run.id).title} · lesson ${lessonNumber(run.id)} of ${LESSONS.length}`}
          </span>
          <h3>{isReview ? 'Practice your tricky ideas' : lesson!.title}</h3>
        </div>
        <StepDots />
      </div>
      <div className={`lesson-body ${detour ? 'is-detour' : ''}`} key={run.id + run.i}>
        {body}
        {showHint && <HintBox level={st.hints} text={hint} formula={g?.formula} sketch={g?.sketch} onMore={() => store.useHint()} canMore={st.hints < 2} />}
      </div>
      {step.kind !== 'test' && (
        <div className="lesson-foot">
          <button className="btn ghost" onClick={() => store.prevStep()} disabled={run.i === 0}>
            Back
          </button>
          {(step.kind === 'try' || step.kind === 'do') && !st.complete && (
            <button className="link quiet" onClick={() => store.skipStep()}>
              Skip for now
            </button>
          )}
          <button className="btn next" onClick={() => store.nextStep()} disabled={!st.complete} style={{ ['--p' as string]: progress }}>
            <span>{last ? (isReview ? 'Finish review' : 'Light the candle 🔥') : 'Next'}</span>
          </button>
        </div>
      )}
    </div>
  )
}

function TestPanel() {
  const t = store.test
  const run = store.run!
  const [num, setNum] = useState('')
  if (!t) {
    // The test was already passed and you came back to look.
    return (
      <div className="test-intro">
        <p className="say">You already finished this test. Press Next to carry on, or retake the lesson from the path below.</p>
        <div className="lesson-foot">
          <button className="btn next" onClick={() => store.nextStep()} disabled={!run.st.complete}>
            <span>Next</span>
          </button>
        </div>
      </div>
    )
  }
  const task = t.task
  const g = store.guide()
  const hint = store.hintText()

  if (t.finished) {
    const pctScore = Math.round(t.score * 100)
    return (
      <div className="report">
        <div className="report-score">
          <svg viewBox="0 0 100 100" width="92" height="92">
            <circle cx="50" cy="50" r="42" className="ring-bg" />
            <circle cx="50" cy="50" r="42" className="ring-fg" style={{ strokeDasharray: `${t.score * 264} 264` }} />
          </svg>
          <b className="num">{pctScore}%</b>
        </div>
        <p className="say">
          {pctScore >= 85 ? 'Brilliant! You really get this chapter. 🎉' : pctScore >= 60 ? 'Good work! A few ideas need one more look — I’ll bring them back later.' : 'That was a tough one. I’ll re-teach the tricky ideas in a new way as you go on.'}
        </p>
        <ul className="report-lines">
          {t.results.map((r, i) => (
            <li key={i} className={r.earned >= r.max * 0.99 ? 'ok' : r.earned > 0 ? 'part' : 'miss'}>
              <span className="mark">{r.earned >= r.max * 0.99 ? '✓' : r.earned > 0 ? '½' : '✗'}</span>
              <span>
                {r.review && <i className="review-tag">review</i>}
                {r.concept ? CONCEPT[r.concept]?.name : r.label}
                {r.hints > 0 && <i className="hint-tag">{r.hints === 1 ? 'hint' : '2 hints'}</i>}
              </span>
            </li>
          ))}
          {t.lines.map((l, i) => (
            <li key={'g' + i} className={l.ok ? 'ok' : 'miss'}>
              <span className="mark">{l.ok ? '✓' : '✗'}</span>
              <span>
                {l.label}
                <small>{l.why}</small>
              </span>
            </li>
          ))}
        </ul>
        {store.weakList().length > 0 && (
          <p className="quiet small">
            Ideas I’ll bring back later:{' '}
            {store
              .weakList()
              .map((w) => w.concept.name)
              .join(', ')}
          </p>
        )}
        <div className="lesson-foot">
          <button className="btn next" onClick={() => store.nextStep()} style={{ ['--p' as string]: 1 }}>
            <span>{run.i === run.steps.length - 1 ? 'Light the candle 🔥' : 'Next'}</span>
          </button>
        </div>
      </div>
    )
  }

  if (!task) {
    const started = t.i > t.sc.startAt || t.cp > 0
    return (
      <div className="test-intro">
        <span className="eyebrow">Chapter test</span>
        <Typed text={started ? 'Watching the market… I’ll stop the clock when it’s your move.' : t.sc.intro} />
        {!started && (
          <ul className="test-rules">
            <li>📈 The market replays on the chart, one day at a time.</li>
            <li>⏸️ It pauses when you need to act or answer.</li>
            <li>💡 Two hints per task (they cost a few points).</li>
            <li>🔁 Ideas you miss come back later, explained a new way.</li>
          </ul>
        )}
        {!t.playing && (
          <button className="btn next" onClick={() => store.testAnswer((r) => r.play())} style={{ ['--p' as string]: 0 }}>
            <span>{started ? 'Keep going ▶' : 'Start the replay ▶'}</span>
          </button>
        )}
      </div>
    )
  }

  const done = t.ts.done
  const ok = t.ts.earned >= 1
  const concept = task.concept ? CONCEPT[task.concept] : null
  let body: ReactNode = null
  switch (task.kind) {
    case 'pick':
    case 'message':
      body = (
        <>
          {task.kind === 'message' && (
            <div className="dm">
              <div className="dm-from">{task.from}</div>
              <div className="dm-text">{task.text}</div>
            </div>
          )}
          <div className="options">
            {(t.ts.order.length ? t.ts.order : task.options.map((_, k) => k)).map((i, pos) => {
              const o = task.options[i]
              const picked = t.ts.picked === i
              const out = g?.eliminate?.includes(i) && !done
              return (
                <button
                  key={i}
                  className={`option ${done && i === task.answer ? 'right' : ''} ${done && picked && i !== task.answer ? 'wrong' : ''} ${out ? 'out' : ''}`}
                  disabled={done || out}
                  onClick={() => store.testAnswer((r) => r.pick(i))}
                >
                  <span className="opt-key">{String.fromCharCode(65 + pos)}</span>
                  {o}
                </button>
              )
            })}
          </div>
        </>
      )
      break
    case 'level':
      body = (
        <>
          <p className="quiet small">Drag the orange line on the chart (or tap the chart where it should go).</p>
          {!done && (
            <button className="btn buy" onClick={() => store.testAnswer((r) => r.lockIn())}>
              Lock it in at {fmtPrice(t.ts.value ?? t.price)}
            </button>
          )}
          {done && (
            <p className="quiet small">
              The real level was about <b>{fmtPrice(task.target)}</b>. You picked {fmtPrice(t.ts.value ?? 0)}.
            </p>
          )}
        </>
      )
      break
    case 'candle':
      body = (
        <>
          <p className="quiet small">{t.ts.picked === null ? 'Tap a candle on the chart.' : 'Candle picked. Lock it in, or tap another one.'}</p>
          {!done && (
            <button className="btn buy" disabled={t.ts.picked === null} onClick={() => store.testAnswer((r) => r.lockIn())}>
              Lock it in
            </button>
          )}
        </>
      )
      break
    case 'number':
      body = (
        <form
          className="num-answer"
          onSubmit={(e) => {
            e.preventDefault()
            const v = parseFloat(num.replace(/[^0-9.]/g, ''))
            if (Number.isNaN(v)) return
            store.testAnswer((r) => {
              r.setNumber(v)
              r.lockIn()
            })
          }}
        >
          {task.prefix && <span className="affix">{task.prefix}</span>}
          <input value={num} onChange={(e) => setNum(e.target.value)} inputMode="decimal" placeholder="your answer" disabled={done} autoFocus />
          {task.suffix && <span className="affix">{task.suffix}</span>}
          {!done && (
            <button className="btn buy" type="submit">
              Check
            </button>
          )}
        </form>
      )
      break
    case 'act': {
      const met = task.check(t)
      body = (
        <>
          <ol className="todo">
            {task.todo.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ol>
          {!done && (
            <button className={`btn ${met ? 'buy' : 'ghost'}`} data-guide="t-done" disabled={!met && !task.optional} onClick={() => store.testAnswer((r) => r.lockIn())}>
              {met ? 'Done ✓' : task.optional ? 'Done' : 'Do it on the chart first'}
            </button>
          )}
        </>
      )
      break
    }
    case 'note':
      body = (
        <>
          <textarea
            className="note-box"
            data-guide="note"
            placeholder="I took this trade because… During the drop I felt…"
            value={t.journal}
            disabled={done}
            onChange={(e) => store.testAnswer((r) => (r.journal = e.target.value))}
          />
          {!done && (
            <button className="btn buy" onClick={() => store.testAnswer((r) => r.lockIn())} disabled={!t.journal.trim()}>
              Lock it in
            </button>
          )}
        </>
      )
      break
  }

  return (
    <div className={`test-task ${task.review ? 'is-review' : ''}`} key={t.cp}>
      <span className="eyebrow">
        {task.review ? '🔁 Review of an earlier idea' : 'Your move'}
        {concept && !task.review && <> · {concept.name}</>}
      </span>
      <p className="say q">
        <Rich text={task.say} />
      </p>
      {body}
      {done && (
        <p className={`why ${ok ? '' : 'wrong'}`}>
          {ok ? '✅' : t.ts.earned > 0 ? '🟡 Close!' : '❌ Not this time.'} <Rich text={task.why} />
          {!ok && concept && <span className="quiet"> I’ll explain {concept.name.toLowerCase()} a new way in the next chapter.</span>}
        </p>
      )}
      {!done && <HintBox level={t.ts.hints} text={hint} formula={g?.formula} sketch={g?.sketch} onMore={() => store.useHint()} canMore={t.ts.hints < 2} />}
      {done && (
        <button
          className="btn next"
          onClick={() => {
            setNum('')
            store.testNext()
          }}
          style={{ ['--p' as string]: t.cp / Math.max(1, t.checkpoints.length) }}
        >
          <span>Continue the replay ▶</span>
        </button>
      )}
    </div>
  )
}

function HomePanel() {
  const c = store.celebrate
  const next = store.nextUp()
  const weak = store.weakList()
  const justDone = c ? lessonById(c.lesson) : null
  return (
    <div className="home">
      {c && justDone && (
        <div className="celebrate">
          <div className="burst" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ ['--a' as string]: `${(i / 14) * 360}deg`, ['--d' as string]: `${i * 30}ms` }} />
            ))}
          </div>
          <span className="eyebrow">Candle lit!</span>
          <h3>{justDone.title}</h3>
          <p>
            Lesson mastery <b className="num">{Math.round(c.mastery * 100)}%</b>
            {c.secBefore >= 0 && (
              <>
                {' '}
                · {sectionOf(c.lesson).title} <b className="num">{Math.round(c.secBefore * 100)}%</b> → <b className="num up">{Math.round(c.secAfter * 100)}%</b>
              </>
            )}
          </p>
          {c.mastery < 0.99 && (
            <button className="link" onClick={() => store.openLesson(c.lesson)}>
              Retake it to reach 100%
            </button>
          )}
        </div>
      )}
      {store.ui.mode === 'learn' ? null : next ? (
        <div className="next-card">
          <span className="eyebrow">{store.plan().kind === 'improve' ? `🔒 Next chapter needs 75% · retake` : `Next up · ${sectionOf(next.id).title}`}</span>
          <h3>{next.title}</h3>
          <p className="quiet">{store.plan().kind === 'improve' ? `Raise ${sectionOf(next.id).title} to 75% to open the next chapter.` : `You’ll learn ${next.sum}.`}</p>
          <button className="btn next" onClick={() => store.openLesson(next.id)} style={{ ['--p' as string]: store.lessonMastery(next.id) }}>
            <span>{store.lessons[next.id]?.scores.length ? 'Continue' : next.test ? 'Start the test' : 'Start'} →</span>
          </button>
        </div>
      ) : (
        <div className="next-card">
          <span className="eyebrow">Graduate 🎓</span>
          <h3>Every candle is lit!</h3>
          <p className="quiet">Retake any lesson to reach 100%, or keep practising with your $100.</p>
        </div>
      )}
      {weak.length > 0 && (
        <div className="weak-card">
          <span className="eyebrow">Wick’s notes · ideas to fix</span>
          <div className="weak-list">
            {weak.map((w) => (
              <span key={w.id} className={`weak-chip ${w.stage}`} title={w.stage === 'retold' ? 'Retold — will be checked in the next chapter test' : 'Will be retold in your next chapter'}>
                {w.stage === 'retold' ? '🔁' : '•'} {w.concept.name}
              </span>
            ))}
          </div>
          <p className="quiet small">I’ll explain these a new way in your next chapter, then ask about them in the chapter test.</p>
          <button className="btn ghost" onClick={() => store.openReview()}>
            Practice them now
          </button>
        </div>
      )}
      {store.ui.mode === 'learn' && !c && !weak.length && (
        <div className="next-card calm">
          <span className="eyebrow">Hi! 👋</span>
          <p>Pick up where you left off, or tap any chapter on the left. Ask me anything below — like “what is a stock?”</p>
          <button className="link" onClick={() => store.setMode('trade')}>
            Or practise in the Trade room →
          </button>
        </div>
      )}
      {store.ui.mode === 'trade' && (
      <div className="sections-mini">
        <span className="eyebrow">Mastery by chapter</span>
        {SECTIONS.map((s) => (
          <div key={s.id} className="sec-row">
            <span>{s.title}</span>
            <div className="bar">
              <i style={{ width: `${store.sectionMastery(s.id) * 100}%` }} />
            </div>
            <b className="num">{Math.round(store.sectionMastery(s.id) * 100)}%</b>
          </div>
        ))}
      </div>
      )}
      {store.litCount() > 0 && <HoldButton label="Hold to start the whole course over" onDone={() => store.resetAll()} className="danger-soft quiet-hold" />}
    </div>
  )
}

function ChatPanel() {
  const end = useRef<HTMLDivElement>(null)
  // Newer browsers return a promise from scrollIntoView, so keep it out of the effect's return value.
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [store.chat.length])
  return (
    <div className="chat">
      <button className="link back" onClick={() => store.set({ panel: store.run ? 'lesson' : 'home' })}>
        ← Back to {store.run ? 'the lesson' : 'your path'}
      </button>
      {store.chat.slice(-12).map((m, i) => (
        <div key={i} className={`msg ${m.from}`}>
          <p>
            <Rich text={m.text} />
          </p>
          {m.links && (
            <div className="msg-links">
              {m.links.map((l, k) => (
                <button key={k} className="chip-btn" onClick={() => (l.lesson ? store.openLesson(l.lesson) : l.ask ? store.ask(l.ask) : null)}>
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <div ref={end} />
    </div>
  )
}

function HoldButton({ label, onDone, className = '' }: { label: string; onDone: () => void; className?: string }) {
  const [p, setP] = useState(0)
  const timer = useRef(0)
  const start = () => {
    const t0 = performance.now()
    const tick = () => {
      const v = Math.min(1, (performance.now() - t0) / 1200)
      setP(v)
      if (v >= 1) {
        setP(0)
        onDone()
        return
      }
      timer.current = requestAnimationFrame(tick)
    }
    timer.current = requestAnimationFrame(tick)
  }
  const stop = () => {
    cancelAnimationFrame(timer.current)
    setP(0)
  }
  return (
    <button className={`hold ${className}`} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} style={{ ['--p' as string]: p }}>
      <span>{p > 0 ? 'Keep holding…' : label}</span>
    </button>
  )
}

/** What you DO: five habits measured on your last practice buys. */
function Habits() {
  const hb = store.habits()
  return (
    <div className="habits">
      <div className="habits-head">
        <div>
          <span className="eyebrow">Your flame · what you do</span>
          <p className="quiet small">Knowing is half the job. Your flame (in the logo) grows when you trade like a pro.</p>
        </div>
        <b className="num">{hb.score === null ? '—' : Math.round(hb.score * 100) + '%'}</b>
      </div>
      {hb.rows.map((r) => (
        <div key={r.id} className={`habit ${r.learned ? '' : 'locked'}`}>
          <span className="habit-icon">{r.icon}</span>
          <div className="habit-text">
            <b>{r.name}</b>
            <span className="quiet small">{r.learned ? r.sentence : `Counts after “${lessonById(r.lesson).title}”`}</span>
          </div>
          <div className="habit-dots" aria-label={`${Math.round(r.rate * 100)}%`}>
            {r.marks.map((m, i) => (
              <i key={i} className={m ? 'ok' : 'no'} />
            ))}
          </div>
          {r.learned && hb.buys >= 2 && r.rate < 0.5 && (
            <button className="link small" onClick={() => store.openLesson(r.lesson)}>
              Brush up
            </button>
          )}
        </div>
      ))}
      {hb.buys < 2 && <p className="quiet small">Make a couple of practice buys and your flame starts measuring how you trade.</p>}
    </div>
  )
}

function JournalPanel() {
  const b = store.broker
  const trades = [...b.trades].reverse().slice(0, 40)
  const [editing, setEditing] = useState<string | null>(null)
  const [text, setText] = useState('')
  const realized = b.trades.reduce((s, t) => s + (t.pnl ?? 0), 0)
  const wins = b.trades.filter((t) => (t.pnl ?? 0) > 0).length
  const losses = b.trades.filter((t) => (t.pnl ?? 0) < 0).length
  return (
    <div className="journal">
      <button className="link back" onClick={() => store.set({ panel: store.run ? 'lesson' : 'home' })}>
        ← Back
      </button>
      <h3>Your trading journal</h3>
      <Habits />
      <p className="quiet">
        Sold trades: {wins} wins, {losses} losses · locked-in result <b className={`num ${realized >= 0 ? 'up' : 'down'}`}>{usd(realized, true)}</b>
        {b.dividends > 0 && <> · dividends {usd(b.dividends)}</>}
      </p>
      {!trades.length && <p className="quiet">No trades yet. Buy something on the live market and it shows up here.</p>}
      <ul className="trades">
        {trades.map((t, k) => {
          const a = ASSET[t.asset]
          const when = `${dateOf(dayOf(t.t)).toUTCString().slice(0, 11)} ${clock(t.t)}`
          const verdict =
            t.side === 'sell'
              ? t.via === 'stop'
                ? '🛡 Your stop protected you.'
                : t.via === 'tp'
                  ? '🎯 Planned profit, taken.'
                  : (t.pnl ?? 0) >= 0
                    ? 'Profit locked in.'
                    : 'A loss — was it planned?'
              : t.usd > t.equityBefore * 0.5
                ? '⚠️ Big bet: over half your money.'
                : t.usd <= t.equityBefore * 0.12
                  ? '👍 Nice small size.'
                  : ''
          return (
            <li key={t.id} className={`trade ${t.side}`}>
              <div className="trade-top">
                <span>
                  {a.emoji} <b>{t.side === 'buy' ? 'Bought' : 'Sold'}</b> {usd(t.side === 'buy' ? t.usd : t.usd)} of {t.asset}
                  {t.via !== 'market' && <i className="via">{t.via === 'open' ? 'at the open' : t.via}</i>}
                </span>
                {t.pnl !== undefined && <b className={`num ${t.pnl >= 0 ? 'up' : 'down'}`}>{usd(t.pnl, true)}</b>}
              </div>
              <div className="quiet small">
                {when} · at {fmtPrice(t.price)} {verdict && <>· {verdict}</>}
              </div>
              {editing === t.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    store.broker.setNote(t.id, text.trim())
                    setEditing(null)
                  }}
                >
                  <input className="note-input" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Why did you do it? How did you feel?" />
                </form>
              ) : t.note ? (
                <p className="note" onClick={() => (setEditing(t.id), setText(t.note!))}>
                  “{t.note}”
                </p>
              ) : (
                <button className="link small" data-guide={k === 0 ? 'journal-note' : undefined} onClick={() => (setEditing(t.id), setText(''))}>
                  + Write why
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <HoldButton label="Hold to start fresh with $100" onDone={() => store.resetWallet()} className="danger-soft" />
    </div>
  )
}

/** Read aloud, plus a choice of the browser's voices (best ones first). */
function VoiceControl() {
  const [open, setOpen] = useState(false)
  const [, force] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => onVoices(() => force((x) => x + 1)), [])
  useEffect(() => {
    void neuralInstalled().then(() => force((x) => x + 1))
  }, [])
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  if (!canSpeak) return null
  const list = voiceList()
  const cur = currentVoiceInfo()
  const lifelike = list.some((v) => v.quality === 'lifelike')
  const nn = neuralInfo()
  const chosen = chosenVoiceName()
  return (
    <div className="voice-ctl" ref={box}>
      <button
        className={`icon-btn read ${store.ui.voice ? 'on' : ''} ${store.speaking ? 'speaking' : ''}`}
        onClick={() => store.toggleVoice()}
        aria-label={store.ui.voice ? 'Stop reading aloud' : 'Read aloud'}
      >
        {nn.state === 'loading' ? (
          <span className="mini-ring" style={{ ['--p' as string]: nn.progress }} aria-hidden />
        ) : (
          <span className="wave" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        )}
        <span className="small">{nn.state === 'loading' && store.ui.voice ? `Real voice ${Math.round(nn.progress * 100)}%` : store.ui.voice ? 'Reading aloud' : 'Read aloud'}</span>
      </button>
      <button className="icon-btn voice-pick" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Choose Wick's voice">
        <span className="small">{cur?.label ?? 'Voice'}</span> ▾
      </button>
      {open && (
        <div className="voice-menu">
          {nn.state !== 'missing' && nn.state !== 'unknown' && (
            <>
              <span className="eyebrow">Lifelike voices · run on your computer</span>
              {nn.state === 'idle' || nn.state === 'error' ? (
                <button className="voice-get" onClick={() => void prepareNeural(true)}>
                  <b>Get Wick’s real voice</b>
                  <span className="quiet small">{nn.state === 'error' ? 'It didn’t load — tap to try again.' : 'About 110 MB, once. Loads in the background while you learn.'}</span>
                </button>
              ) : nn.state === 'loading' ? (
                <div className="voice-loading">
                  <span className="small">Getting Wick’s real voice… {Math.round(nn.progress * 100)}%</span>
                  <div className="bar">
                    <i style={{ width: `${Math.max(3, nn.progress * 100)}%` }} />
                  </div>
                  <span className="quiet small">Keep learning — Wick switches over by himself.</span>
                </div>
              ) : (
                NEURAL_VOICES.map((v) => {
                  const name = 'kokoro:' + v.id
                  const on = cur?.name === name
                  return (
                    <button
                      key={v.id}
                      className={`voice-row ${on ? 'on' : ''}`}
                      onClick={() => {
                        store.chooseVoice(name)
                        setOpen(false)
                      }}
                    >
                      <span className="voice-name">
                        <b>{v.label}</b>
                        <span className="quiet small">{v.note}</span>
                      </span>
                      <i className="vq vq-lifelike">lifelike</i>
                    </button>
                  )
                })
              )}
              <span className="eyebrow sub">Browser voices</span>
            </>
          )}
          {nn.state === 'missing' && <span className="eyebrow">Wick’s voice</span>}
          {list.map((v) => (
            <button
              key={v.name}
              className={`voice-row ${cur?.name === v.name ? 'on' : ''}`}
              onClick={() => {
                store.chooseVoice(v.name)
                setOpen(false)
              }}
            >
              <b>{v.label}</b>
              <i className={`vq vq-${v.quality}`}>{v.quality}</i>
            </button>
          ))}
          {!lifelike && nn.state === 'missing' && (
            <p className="quiet small">
              This browser only has basic voices. Open Candle in <b>Microsoft Edge</b> (already on Windows) and Wick can use lifelike voices like Ava and Andrew.
            </p>
          )}
          {nn.state === 'ready' && (
            <button className="link small voice-forget" onClick={() => void neuralForget()}>
              Remove the real voice from this computer (it frees about 110 MB)
            </button>
          )}
          {nn.state === 'ready' && chosen && !chosen.startsWith('kokoro:') && <p className="quiet small">Pick a lifelike voice above to switch back to the real voice.</p>}
        </div>
      )}
    </div>
  )
}

export function Teacher() {
  useStore('ui')
  const [q, setQ] = useState('')
  const panel = store.ui.panel
  const talking = store.mood !== 'idle'
  const step = store.step
  return (
    <aside className="teacher glass">
      <div className="teacher-head">
        <Wick mood={store.mood} size={56} talking={store.speaking || (talking && store.mood !== 'worried')} />
        <div>
          <b>Wick</b>
          <span className="quiet small">{panel === 'chat' ? 'answering you' : panel === 'journal' ? 'reading your journal' : step ? 'teaching' : 'your teacher'}</span>
        </div>
        <VoiceControl />
      </div>
      <div className="teacher-body">
        {panel === 'lesson' && store.run ? <LessonPanel /> : panel === 'chat' ? <ChatPanel /> : panel === 'journal' ? <JournalPanel /> : <HomePanel />}
      </div>
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault()
          store.ask(q)
          setQ('')
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask Wick anything… “what is a spread?”" aria-label="Ask Wick a question" />
        <button type="submit" disabled={!q.trim()} aria-label="Ask">
          ↵
        </button>
      </form>
    </aside>
  )
}
