// What a lesson is made of. Wick teaches each lesson one step at a time.

/** Things Wick can draw on the live chart while talking. */
export type Focus =
  | 'price'
  | 'candle'
  | 'wick'
  | 'trend'
  | 'levels'
  | 'volume'
  | 'ma'
  | 'rsi'
  | 'spread'
  | 'news'
  | 'gap'
  | 'entry'
  | 'volatility'

/** Chart tools and trade controls that appear as you learn them. */
export type Tool = 'candles' | 'volume' | 'ma' | 'rsi' | 'limit' | 'stop' | 'tp' | 'levels' | 'plan'

export type Mission =
  | 'buy-any'
  | 'buy-stock'
  | 'buy-crypto'
  | 'buy-fund'
  | 'sell-any'
  | 'limit-buy'
  | 'stop-loss'
  | 'take-profit'
  | 'diversify'
  | 'dca'
  | 'note'
  | 'watch-day'
  | 'open-crypto'
  | 'small-bet'

export interface BoardRef {
  id: string
  props?: Record<string, unknown>
}

/** Hint 2: show on screen what to do. */
export interface Guide {
  /** data-guide ids of controls to point at, in order. */
  spot?: string[]
  /** A worked formula, shown as building blocks. */
  formula?: string[]
}

interface Base {
  /** The idea this step checks. Mistakes here make Wick bring it back later. */
  concept?: string
  /** Hint 1: what to do, reminding the idea simply. */
  hint?: string
  /** Hint 2: point at it on screen. */
  guide?: Guide
  /** Show this board on the stage (instead of the live market) during the step. */
  board?: BoardRef
  /** Highlight this on the live chart during the step. */
  focus?: Focus
  /** Switch the chart to this asset during the step. */
  asset?: string
}

export interface SayStep extends Base {
  kind: 'say'
  text: string
  /** The same idea in grown-up words. */
  pro?: string
}

export interface QuizStep extends Base {
  kind: 'quiz'
  q: string
  options: string[]
  answer: number
  why: string
}

export interface TryStep extends Base {
  kind: 'try'
  text: string
  goal: string
  board: BoardRef
  pro?: string
}

export interface DoStep extends Base {
  kind: 'do'
  text: string
  task: Mission
  goal: string
  pro?: string
}

/** A chapter test: a market replays live and you have to act on it. */
export interface TestStep extends Base {
  kind: 'test'
  text: string
  scenario: string
}

export type Step = SayStep | QuizStep | TryStep | DoStep | TestStep

export interface Lesson {
  id: string
  title: string
  /** One line: what you will know after it. */
  sum: string
  steps: Step[]
  unlocks?: Tool[]
  /** The chapter test that ends a section. */
  test?: boolean
}

export interface Section {
  id: string
  title: string
  kid: string
  lessons: Lesson[]
}

export const say = (text: string, extra: Omit<SayStep, 'kind' | 'text'> = {}): SayStep => ({ kind: 'say', text, ...extra })

export const quiz = (q: string, options: string[], answer: number, why: string, extra: Partial<QuizStep> = {}): QuizStep => ({
  kind: 'quiz',
  q,
  options,
  answer,
  why,
  ...extra,
})

export const tryIt = (text: string, board: string, goal: string, props?: Record<string, unknown>, extra: Partial<TryStep> = {}): TryStep => ({
  kind: 'try',
  text,
  goal,
  board: { id: board, props },
  ...extra,
})

export const test = (text: string, scenario: string): TestStep => ({ kind: 'test', text, scenario })

export const mission = (text: string, task: Mission, goal: string, extra: Partial<DoStep> = {}): DoStep => ({
  kind: 'do',
  text,
  task,
  goal,
  ...extra,
})
