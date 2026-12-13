import { store, useStore } from '../engine/store'
import { LESSONS, SECTIONS } from '../lessons'
import { CONCEPT } from '../brain/concepts'
import { IconLock } from './icons'

// Your candles: every lesson is a candle that fills as you master it and
// lights when it's done. Chapters sit side by side, left to right.
export function PathStrip() {
  useStore('ui')
  const next = store.nextUp()
  const weakBy = new Map<string, string[]>()
  for (const w of store.weakList()) {
    const l = w.concept.lesson
    weakBy.set(l, [...(weakBy.get(l) ?? []), CONCEPT[w.id].name])
  }
  const running = store.run?.id
  const lit = store.litCount()
  return (
    <nav className="path" aria-label="Your candles">
      <div className="path-title">
        <b>Your candles</b>
        <span>
          {lit} of {LESSONS.length} lit
        </span>
      </div>
      <div className="path-scroll">
        {SECTIONS.map((s, si) => {
          const m = store.sectionMastery(s.id)
          const locked = !store.chapterUnlocked(si)
          return (
            <div key={s.id} className={`path-sec ${locked ? 'locked' : ''}`}>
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
                      {(state === 'lit' || isNext) && <span className="pc-flame" style={{ animationDelay: `${-((l.id.charCodeAt(l.id.length - 1) * 37) % 1600)}ms` }} />}
                      <span className="pc-body">
                        <i style={{ height: `${state === 'lit' ? 100 : state === 'started' ? Math.max(12, mastery * 100) : 0}%` }} />
                      </span>
                      {weak && <span className="pc-weak" />}
                      <span className="pc-tip">
                        <b>{l.title}</b>
                        <span>
                          {Math.round(mastery * 100)}% mastered{l.test ? ' · chapter test' : ''}
                        </span>
                        {weak && <span className="pc-tip-weak">Wick will re-teach: {weak.join(', ')}</span>}
                        {locked && <span className="pc-tip-weak">Opens when {SECTIONS[si - 1].title} reaches 75%</span>}
                        {blocker &&
                          (l.test ? (
                            <span className="pc-tip-weak">Opens when all {s.title} lessons are done ({store.lessonsLeftBeforeTest(l.id).length} to go)</span>
                          ) : (
                            <span className="pc-tip-weak">Opens after “{blocker.title}”</span>
                          ))}
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="path-label">
                <span>{s.title}</span>
                {locked ? <IconLock size={15} /> : m > 0 ? <b className="num">{Math.round(m * 100)}%</b> : null}
              </div>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
