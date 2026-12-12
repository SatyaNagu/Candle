import { store, useStore } from '../engine/store'
import { LiveMarket } from './Market'
import { TestStage } from './TestStage'
import { BoardHost } from '../boards'

function swap(view: 'market' | 'board') {
  const go = () => store.set({ view })
  const d = document as Document & { startViewTransition?: (cb: () => void) => void }
  if (d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(go)
  else go()
}

// The hero: the live practice market, or Wick's lesson board, or a chapter test.
export function Stage() {
  useStore('ui')
  const step = store.step
  const hasBoard = !!step && (!!step.board || step.kind === 'test')
  const view = hasBoard ? store.ui.view : 'market'
  return (
    <section className={`stage glass ${hasBoard ? 'has-switch' : ''}`} aria-label="Practice market and lesson board">
      {hasBoard && (
        <div className="stage-switch" role="tablist">
          <button role="tab" aria-selected={view === 'board'} className={view === 'board' ? 'on' : ''} onClick={() => swap('board')}>
            {step!.kind === 'test' ? '🏁 Chapter test' : '🧪 Lesson board'}
          </button>
          <button role="tab" aria-selected={view === 'market'} className={view === 'market' ? 'on' : ''} onClick={() => swap('market')}>
            📈 Live market
          </button>
        </div>
      )}
      <div className="stage-inner" style={{ viewTransitionName: 'stage' }}>
        {view === 'board' && step?.kind === 'test' ? <TestStage /> : view === 'board' ? <BoardHost /> : <LiveMarket />}
      </div>
    </section>
  )
}
