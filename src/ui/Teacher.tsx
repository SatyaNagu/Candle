import { useEffect, useRef, useState, type ReactNode } from 'react'
import { store, useStore, REVIEW_ID, type ChatMsg } from '../engine/store'
import { lessonById, sectionOf, lessonNumber, LESSONS } from '../lessons'
import { CONCEPT, CONCEPTS } from '../brain/concepts'
import { Wick } from './Wick'
import { Sketch } from './Sketch'
import { canSpeak, voiceList, currentVoiceInfo, onVoices } from '../fx/voice'
import { usd, price as fmtPrice, dateOf } from '../engine/format'
import { ASSET } from '../engine/assets'
import { dayOf } from '../engine/market'
import { clock } from '../engine/format'
import { GLOSSARY, type Word } from '../brain/glossary'
import { SCENES } from './scenes/scenes'
import { IdeaCards, SceneView } from './scenes/View'
import { sceneFor } from './Stage'
import { AssetIcon, BitcoinCoin, IconArrowLeft, IconArrowRight, IconArrowUp, IconBulb, IconChart, IconHelp, IconLayers, IconSpark, IconWave, Pie3D } from './icons'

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
        const word = p.b ? termFor(p.t) : undefined
        return p.b ? (
          <b key={i} className={toneOf(p.t)}>
            {word ? <Term text={t} word={word} /> : t}
          </b>
        ) : (
          <span key={i}>{t}</span>
        )
      })}
    </>
  )
}

/** Every trading word and its other names, for tap-to-define. */
const TERMS = (() => {
  const m = new Map<string, Word>()
  for (const w of GLOSSARY) for (const a of [w.t, ...w.a]) if (a.length >= 3 && !m.has(a.toLowerCase())) m.set(a.toLowerCase(), w)
  return m
})()
function termFor(text: string): Word | undefined {
  const k = text.toLowerCase().replace(/[^a-z0-9 &/%-]/g, '').trim()
  return TERMS.get(k) ?? TERMS.get(k.replace(/es$/, '')) ?? TERMS.get(k.replace(/s$/, ''))
}

/** A trading word you can tap to see what it means, right where you are. */
function Term({ text, word }: { text: string; word: Word }) {
  const [open, setOpen] = useState(false)
  return (
    <span
      className={`term ${open ? 'open' : ''}`}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      title="Tap to see what this means"
      onClick={(e) => {
        e.stopPropagation()
        setOpen(!open)
      }}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => (e.key === 'Escape' ? setOpen(false) : e.key === 'Enter' ? setOpen(!open) : null)}
    >
      {text}
      {open && (
        <span className="term-pop" role="tooltip">
          <b>{word.t}</b>
          {word.d}
        </span>
      )}
    </span>
  )
}

/** Key words about buying and rising glow green; selling and falling glow red. */
const UPWORD = /\b(buy|buys|buyer|buyers|buying|up|rise|rises|rising|grow|grows|growth|gain|gains|profit|profits|green|bull|bulls|higher|win|wins|climb|demand)\b/i
const DOWNWORD = /\b(sell|sells|seller|sellers|selling|down|fall|falls|falling|drop|drops|loss|losses|lose|red|bear|bears|lower|crash|supply)\b/i
function toneOf(t: string) {
  return UPWORD.test(t) && !DOWNWORD.test(t) ? 'kw-up' : DOWNWORD.test(t) && !UPWORD.test(t) ? 'kw-down' : 'kw'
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
          <IconBulb /> Need a hint?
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
              <IconBulb /> Show me on screen
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Questions you asked Wick during this step, answered right inside the lesson. */
function StepChat({ from }: { from: number }) {
  const msgs = store.chat.slice(from)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!msgs.length) return
    const t = window.setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 60)
    return () => window.clearTimeout(t)
  }, [msgs.length])
  if (!msgs.length) return null
  return (
    <div className="step-chat">
      {msgs.map((m, i) =>
        m.from === 'me' ? (
          <div key={i} className="msg me">
            <p>{m.text}</p>
          </div>
        ) : (
          <Bubble key={i} pic={m.pic} links={m.links?.some((l) => l.lesson !== store.run?.id) ? m.links.filter((l) => l.lesson !== store.run?.id) : undefined}>
            <p>
              <Rich text={m.text} />
            </p>
          </Bubble>
        ),
      )}
      <div ref={end} />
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
  const [example, setExample] = useState(false)
  const sid = sceneFor(step, isReview ? (CONCEPT[step.concept ?? '']?.lesson ?? '') : run.id, rs.detour)
  const sc = sid ? SCENES[sid] : null
  const concept = CONCEPT[rs.detour ?? step.concept ?? ''] ?? CONCEPTS.find((c) => c.lesson === run.id)
  // A fresh step starts with the example folded away.
  useEffect(() => setExample(false), [run.id, run.i])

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
        {sc && <IdeaCards cards={sc.cards} />}
        {concept && (
          <>
            <button className={`chip-q example-btn ${example ? 'on' : ''}`} onClick={() => setExample(!example)}>
              <IconLayers /> <span>{example ? 'Hide the example' : 'Show me an example'}</span>
            </button>
            {example && (
              <Bubble className="example" scrollTo>
                <p>
                  <Rich text={concept.retell} />
                </p>
              </Bubble>
            )}
          </>
        )}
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
            {run.refresh ? 'Memory boost · spaced review' : isReview ? 'Review · ideas to fix' : `${sectionOf(run.id).title} · lesson ${lessonNumber(run.id)} of ${LESSONS.length}`}
          </span>
          <h3>{run.refresh ? 'Do you still remember?' : isReview ? 'Practice your tricky ideas' : lesson!.title}</h3>
        </div>
      </div>
      <div className={`lesson-body ${detour ? 'is-detour' : ''}`} key={run.id + run.i}>
        {body}
        {showHint && <HintBox level={st.hints} text={hint} formula={g?.formula} sketch={g?.sketch} onMore={() => store.useHint()} canMore={st.hints < 2} />}
        <StepChat from={st.chatFrom ?? store.chat.length} />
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
            <span>{last ? (run.refresh ? 'Finish' : isReview ? 'Finish review' : 'Light the candle') : 'Next'}</span>
            <IconArrowRight />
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

/** One of Wick's chat bubbles, with his little face beside it. */
function Bubble({ children, pic, links, className = '', scrollTo }: { children: ReactNode; pic?: ChatMsg['pic']; links?: ChatMsg['links']; className?: string; scrollTo?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (scrollTo) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [scrollTo])
  return (
    <div ref={ref} className={`msg wick ${className}`}>
      <span className="msg-av">
        <Wick mood="happy" size={34} />
      </span>
      <div className="msg-body">
        {children}
        {pic && <Pic pic={pic} />}
        {links && <Links links={links} />}
      </div>
    </div>
  )
}

/** Little glowing candles either side of a coin. */
function PicCandles() {
  const c = (x: number, y: number, h: number, up: boolean) => (
    <g key={x}>
      <rect x={x + 4.2} y={y - 8} width="1.6" height={h + 16} rx="0.8" fill={up ? '#8ff7cf' : '#c4b0ff'} />
      <rect x={x} y={y} width="10" height={h} rx="3" fill={up ? 'var(--mint)' : 'var(--lilac)'} />
    </g>
  )
  return (
    <svg className="pic-candles" viewBox="0 0 300 120" aria-hidden>
      {c(40, 60, 26, true)}
      {c(62, 44, 22, false)}
      {c(232, 40, 30, true)}
      {c(256, 26, 24, false)}
    </svg>
  )
}

/** A picture inside Wick's answer. */
function Pic({ pic }: { pic: NonNullable<ChatMsg['pic']> }) {
  let art: ReactNode
  if (pic.id === 'stock') art = <Pie3D size={150} />
  else if (pic.id === 'bitcoin' || pic.id.startsWith('asset:'))
    art = (
      <span className="pic-coin">
        {pic.id === 'bitcoin' ? <BitcoinCoin size={112} /> : <AssetIcon id={pic.id.slice(6)} size={112} />}
        <PicCandles />
      </span>
    )
  else if (pic.id.startsWith('scene:') && SCENES[pic.id.slice(6)]) art = <SceneView id={pic.id.slice(6)} />
  else art = <Sketch id={pic.id.replace('sketch:', '')} />
  return (
    <figure className={`msg-pic pic-${pic.id.startsWith('sketch:') ? 'sketch' : pic.id.startsWith('scene:') ? 'scene' : pic.id.startsWith('asset:') ? 'bitcoin' : pic.id}`}>
      <div className="pic-stage">{art}</div>
      <figcaption>{pic.caption}</figcaption>
    </figure>
  )
}

function Links({ links }: { links: NonNullable<ChatMsg['links']> }) {
  return (
    <div className="msg-links">
      {links.map((l, k) => (
        <button key={k} className="chip-btn" onClick={() => (l.lesson ? store.openLesson(l.lesson) : l.ask ? store.ask(l.ask) : null)}>
          {l.label}
        </button>
      ))}
    </div>
  )
}

/** What Wick says first, depending on where you are. */
function greeting(): string {
  if (store.ui.mode === 'trade') return `You’re exploring **${ASSET[store.ui.asset].name}**. Want a quick tour?`
  const plan = store.plan()
  const next = plan.lesson
  const name = store.ui.name.trim()
  const hi = name ? `Hi ${name}! ` : ''
  if (!Object.values(store.lessons).some((l) => l.scores.length)) return `${hi}I’m Wick 👋 I’ll teach you trading with $100 of pretend money. Ready for your first lesson?`
  if (!next) return `${hi}Every candle is lit! 🎓 Ask me anything, or keep practising in the Trade room.`
  if (plan.kind === 'improve') return `${hi}${sectionOf(next.id).title} needs 75% to open the next chapter. Want to retake “${next.title}”?`
  return `${hi}Ready to explore “${next.title}”?`
}

/** Wick's thread: his greeting, news about your progress, and your questions. */
function Thread() {
  const end = useRef<HTMLDivElement>(null)
  const c = store.celebrate
  const weak = store.weakList()
  const justDone = c ? lessonById(c.lesson) : null
  const next = store.nextUp()
  // Newer browsers return a promise from scrollIntoView, so keep it out of the effect's return value.
  useEffect(() => {
    // Once now, and again after pictures have taken their space.
    const go = () => {
      end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
    const raf = requestAnimationFrame(go)
    const t = window.setTimeout(go, 400)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t)
    }
  }, [store.chat.length, !!c])
  return (
    <div className="thread">
      {store.run && (
        <button className="back-pill" onClick={() => store.set({ panel: 'lesson' })}>
          <IconArrowLeft size={15} /> Back to the lesson
        </button>
      )}
      <Bubble>
        <p>
          <Rich text={greeting()} />
        </p>
      </Bubble>
      {c && justDone && (
        <Bubble className="celebrate">
          <div className="burst" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ ['--a' as string]: `${(i / 14) * 360}deg`, ['--d' as string]: `${i * 30}ms` }} />
            ))}
          </div>
          <span className="eyebrow">Candle lit!</span>
          <p>
            <b>{justDone.title}</b> · <b className="num">{Math.round(c.mastery * 100)}%</b> mastered
            {c.secBefore >= 0 && (
              <>
                . {sectionOf(c.lesson).title} <b className="num">{Math.round(c.secBefore * 100)}%</b> → <b className="num up">{Math.round(c.secAfter * 100)}%</b>
              </>
            )}
          </p>
          {c.mastery < 0.99 && <Links links={[{ label: 'Retake it to reach 100%', lesson: c.lesson }]} />}
        </Bubble>
      )}
      {weak.length > 0 && (
        <Bubble>
          <p>
            I wrote down {weak.length === 1 ? 'an idea' : 'a few ideas'} to practise: {weak.map((w) => w.concept.name).join(', ')}. I’ll explain {weak.length === 1 ? 'it' : 'them'} a new way in your next chapter, then ask in the chapter test.
          </p>
          <Links links={[{ label: 'Practice now', ask: '__review' }]} />
        </Bubble>
      )}
      {store.ui.mode === 'trade' && next && !store.run && (
        <Bubble>
          <p>
            Next lesson: <b>{next.title}</b>
          </p>
          <Links links={[{ label: store.lessons[next.id]?.scores.length ? 'Continue' : 'Start it', lesson: next.id }]} />
        </Bubble>
      )}
      {store.chat.slice(-14).map((m, i) =>
        m.from === 'me' ? (
          <div key={i} className="msg me">
            <p>{m.text}</p>
          </div>
        ) : (
          <Bubble key={i} pic={m.pic} links={m.links}>
            <p>
              <Rich text={m.text} />
            </p>
          </Bubble>
        ),
      )}
      <div ref={end} />
    </div>
  )
}

/** Two suggested questions above the box where you type. */
function Chips() {
  let chips: { icon: ReactNode; label: string; ask: string }[]
  if (store.ui.mode === 'trade')
    chips = [
      { icon: <IconChart />, label: 'Explain the chart', ask: 'Explain the chart' },
      { icon: <IconHelp />, label: 'What are fees?', ask: 'What are fees?' },
    ]
  else {
    const next = store.nextUp()
    const due = store.dueList().length
    const word = next ? GLOSSARY.find((w) => w.l === next.id) : undefined
    const q = word ? (word.t.length <= 12 ? `What is ${word.t.length <= 4 ? word.t : word.t.toLowerCase()}?` : `${word.t}?`) : 'What should I learn next?'
    chips = [
      due ? { icon: <IconSpark />, label: `Refresh ${due} idea${due > 1 ? 's' : ''}`, ask: '__refresh' } : { icon: <IconLayers />, label: word ? q : 'What next?', ask: q },
      { icon: <IconHelp />, label: 'Quiz me', ask: 'Quiz me' },
    ]
  }
  return (
    <div className="chips">
      {chips.map((c) => (
        <button key={c.label} className="chip-q" onClick={() => store.ask(c.ask)}>
          {c.icon}
          <span>{c.label}</span>
        </button>
      ))}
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

/** Your $100 over time: one point per market day. */
function PocketChart() {
  const log = store.equityLog
  if (log.length < 2) return null
  const vs = log.map((p) => p.v)
  const lo = Math.min(...vs, 100)
  const hi = Math.max(...vs, 100)
  const W = 300
  const H = 90
  const x = (i: number) => (i / (log.length - 1)) * W
  const y = (v: number) => 8 + (1 - (v - lo) / (hi - lo || 1)) * (H - 16)
  const line = log.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')
  const last = vs[vs.length - 1]
  const ch = last / 100 - 1
  const up = ch >= 0
  return (
    <div className={`pocket-chart ${up ? 'up' : 'down'}`}>
      <div className="pc-head">
        <span>Your $100 over time</span>
        <b className="num">
          {usd(last)} <i>{(ch * 100).toFixed(1)}%</i>
        </b>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label={`Your pocket went from $100 to ${usd(last)}`}>
        <defs>
          <linearGradient id="pc-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={up ? 'var(--mint)' : 'var(--rose)'} stopOpacity="0.35" />
            <stop offset="1" stopColor={up ? 'var(--mint)' : 'var(--rose)'} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M0,${y(100)} H${W}`} stroke="rgba(255,255,255,0.18)" strokeDasharray="4 5" />
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#pc-fill)" />
        <path d={line} fill="none" stroke={up ? 'var(--mint)' : 'var(--rose)'} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="pc-foot">
        {log.length} market days · dashed line = your starting $100
      </span>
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
      <button className="back-pill" onClick={() => store.set({ panel: store.run ? 'lesson' : 'home' })}>
        <IconArrowLeft size={15} /> Back
      </button>
      <div className="you-head">
        <span className="avatar big">{store.ui.name.trim() ? store.ui.name.trim()[0].toUpperCase() : '?'}</span>
        <label>
          <span>What should Wick call you?</span>
          <input value={store.ui.name} maxLength={24} onChange={(e) => store.set({ name: e.target.value })} placeholder="Your name" />
        </label>
      </div>
      <div className="you-stats">
        <div>
          <b className="num">{Math.round(store.overall() * 100)}%</b>
          <span>Know · lessons mastered</span>
        </div>
        <div>
          <b className="num">{store.habits().score === null ? '—' : Math.round(store.habits().score! * 100) + '%'}</b>
          <span>Do · how you trade</span>
        </div>
        <div>
          <b className="num">
            {store.litCount()}/{LESSONS.length}
          </b>
          <span>Candles lit</span>
        </div>
        <div>
          <b className="num">{store.streak().count}</b>
          <span>Day streak</span>
        </div>
        <div>
          <b className="num">
            {store.memoryStats().strong}/{store.memoryStats().total}
          </b>
          <span>Ideas strong in memory</span>
        </div>
        <div>
          <b className="num">{store.memoryStats().due}</b>
          <span>Due for a refresh</span>
        </div>
      </div>
      <PocketChart />
      <h3>Your trading journal</h3>
      <Habits />
      <p className="quiet">
        Sold trades: {wins} wins, {losses} losses · locked-in result <b className={`num ${realized >= 0 ? 'up' : 'down'}`}>{usd(realized, true)}</b>
        {b.dividends > 0 && <> · dividends {usd(b.dividends)}</>}
      </p>
      {!trades.length && <p className="quiet">No trades yet. Buy something on the live market and it shows up here.</p>}
      <ul className="trades">
        {trades.map((t, k) => {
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
                  <AssetIcon id={t.asset} size={20} /> <b>{t.side === 'buy' ? 'Bought' : 'Sold'}</b> {usd(t.side === 'buy' ? t.usd : t.usd)} of {t.asset}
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
      {store.litCount() > 0 && <HoldButton label="Hold to start the whole course over" onDone={() => store.resetAll()} className="danger-soft quiet-hold" />}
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
  return (
    <div className="voice-ctl" ref={box}>
      <button
        className={`read ${store.ui.voice ? 'on' : ''} ${store.speaking ? 'speaking' : ''}`}
        onClick={() => store.toggleVoice()}
        aria-label={store.ui.voice ? 'Stop reading aloud' : 'Read aloud'}
        title={store.ui.voice ? `Reading aloud with ${cur?.label ?? 'your browser’s voice'}` : 'Read aloud'}
      >
        <IconWave />
      </button>
      <button className="voice-pick" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Choose Wick's voice" title="Choose Wick’s voice">
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="voice-menu">
          <span className="eyebrow">Wick’s voice</span>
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
          {!lifelike && (
            <p className="quiet small">
              This browser only has basic voices. Open Candle in <b>Microsoft Edge</b> (already on Windows) and Wick can use lifelike voices like Ava and Andrew.
            </p>
          )}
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
  const inLesson = panel === 'lesson' && !!store.run
  return (
    <aside className="teacher glass">
      <div className="teacher-head">
        <span className="th-wick">
          <Wick mood={store.mood} size={58} talking={store.speaking || (talking && store.mood !== 'worried')} />
        </span>
        <div className="th-name">
          <b>
            Wick <i className="online" title="Wick is here" />
          </b>
          <span>{panel === 'journal' ? 'Reading your journal' : 'Your trading tutor'}</span>
        </div>
        <VoiceControl />
      </div>
      <div className="teacher-body">{inLesson ? <LessonPanel /> : panel === 'journal' ? <JournalPanel /> : <Thread />}</div>
      {!inLesson && panel !== 'journal' && <Chips />}
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault()
          store.ask(q)
          setQ('')
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask Wick anything..." aria-label="Ask Wick a question" />
        <button type="submit" aria-label="Ask">
          <IconArrowUp />
        </button>
      </form>
    </aside>
  )
}
