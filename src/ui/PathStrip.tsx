import { store, useStore } from '../engine/store'
import { SECTIONS } from '../lessons'
import { CONCEPT } from '../brain/concepts'

// Your learning, drawn as your own candle chart. Each lesson is a candle that
// fills as you master it; each chapter sits a step higher, so a finished
// course looks like an uptrend.
export function PathStrip() {
  useStore('ui')
  const next = store.nextUp()
  const weakBy = new Map<string, string[]>()
  for (const w of store.weakList()) {
    const l = w.concept.lesson
    weakBy.set(l, [...(weakBy.get(l) ?? []), CONCEPT[w.id].name])
  }
  const running = store.run?.id
  return (
    <nav className="path" aria-label="Your learning path">
      <span className="path-title">
        Your chart
        <small>tap a candle</small>
      </span>
      <div className="path-scroll">
        {SECTIONS.map((s, si) => {
          const m = store.sectionMastery(s.id)
          const locked = !store.chapterUnlocked(si)
          return (
            <div key={s.id} className={`path-sec ${locked ? 'locked' : ''}`} style={{ ['--lift' as string]: `${si * 3}px` }}>
              <div className="path-candles">
                {s.lessons.map((l) => {
                  const ls = store.lessons[l.id]
                  const mastery = store.lessonMastery(l.id)
                  const isNext = next?.id === l.id
                  const weak = weakBy.get(l.id)
                  const state = ls?.done ? 'lit' : ls?.scores.length ? 'started' : 'unlit'
                  const blocker = !locked ? store.lessonBlocker(l.id) : null
                  return (
                    <button
                      key={l.id}
                      data-lesson={l.id}
                      className={`pc ${state} ${l.test ? 'boss' : ''} ${isNext ? 'next' : ''} ${running === l.id ? 'running' : ''} ${store.celebrate?.lesson === l.id ? 'just-lit' : ''} ${blocker ? 'locked' : ''}`}
                      onClick={() => store.openLesson(l.id)}
                      aria-label={`${l.title}: ${Math.round(mastery * 100)}% mastered`}
                    >
                      <span className="pc-wick" />
                      <span className="pc-body">
                        <i style={{ height: `${Math.max(state === 'unlit' ? 0 : 8, mastery * 100)}%` }} />
                      </span>
                      {isNext && <span className="pc-flame" />}
                      {blocker && <span className="pc-lock" aria-hidden>🔒</span>}
                      {state === 'lit' && <span className="pc-lit" style={{ animationDelay: `${-((l.id.charCodeAt(l.id.length - 1) * 37) % 1600)}ms` }} />}
                      {l.test && <span className="pc-trophy">🏆</span>}
                      {weak && <span className="pc-weak" />}
                      <span className="pc-tip">
                        <b>{l.title}</b>
                        <span>
                          {Math.round(mastery * 100)}% mastered{l.test ? ' · chapter test' : ''}
                        </span>
                        {weak && <span className="pc-tip-weak">Wick will re-teach: {weak.join(', ')}</span>}
                        {locked && <span className="pc-tip-weak">🔒 Opens when {SECTIONS[si - 1].title} reaches 75%</span>}
                        {blocker &&
                          (l.test ? (
                            <span className="pc-tip-weak">🔒 Opens when all {s.title} lessons are done ({store.lessonsLeftBeforeTest(l.id).length} to go)</span>
                          ) : (
                            <span className="pc-tip-weak">🔒 Opens after “{blocker.title}”</span>
                          ))}
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="path-label">
                <span>{s.title}</span>
                {locked ? <b className="lock">🔒</b> : <b className="num">{Math.round(m * 100)}%</b>}
              </div>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
