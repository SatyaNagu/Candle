import type { ComponentType } from 'react'
import type { BoardProps } from './kit'
import { Slices, Chain, TugOfWar, Cake, Profit, Spread, Clock } from './basics'
import { CandleBuilder, Wicks, TrendSpot, Levels, Volume, MovingAverage, Rsi } from './charts'
import { Orders, Book, Storm, Sizer, RiskReward, Baskets, Leverage, Drawdown } from './risk'
import { Snowball, Dca, Backtest, PeBoard, Dividend, Halving, Mcap, Peg } from './money'
import { Sorter, Seed } from './cards'
import { store, useStore } from '../engine/store'

export const BOARDS: Record<string, ComponentType<BoardProps>> = {
  slices: Slices,
  chain: Chain,
  tugofwar: TugOfWar,
  cake: Cake,
  profit: Profit,
  spread: Spread,
  clock: Clock,
  candle: CandleBuilder,
  wicks: Wicks,
  trendspot: TrendSpot,
  levels: Levels,
  volume: Volume,
  ma: MovingAverage,
  rsi: Rsi,
  orders: Orders,
  book: Book,
  storm: Storm,
  sizer: Sizer,
  rr: RiskReward,
  baskets: Baskets,
  leverage: Leverage,
  drawdown: Drawdown,
  snowball: Snowball,
  dca: Dca,
  backtest: Backtest,
  pe: PeBoard,
  dividend: Dividend,
  halving: Halving,
  mcap: Mcap,
  peg: Peg,
  sorter: Sorter,
  seed: Seed,
}

/** The lesson board for the current step, shown on the stage. */
export function BoardHost() {
  useStore('ui')
  const run = store.run
  const step = store.step
  if (!run || !step?.board) return null
  const Board = BOARDS[step.board.id]
  if (!Board) return <p className="quiet">This board is missing.</p>
  const complete = run.st.complete
  return (
    <div className={`board-host ${complete ? 'complete' : ''}`}>
      <Board key={`${run.id}-${run.i}`} done={complete} onDone={() => store.boardDone()} hint={run.st.hints} p={step.board.props ?? {}} />
      {complete && step.kind === 'try' && <div className="board-done">✓ {step.goal}</div>}
    </div>
  )
}
