// Chapter tests: a made-up market replays candle by candle and stops at
// the moments that matter, where you have to act. Then Wick grades it.
import { Rng } from '../engine/rng'
import type { Candle, Pin } from '../engine/market'

export interface Seg {
  n: number
  kind: 'trend' | 'range' | 'jump' | 'glide'
  drift?: number
  vol?: number
  /** Range floor and ceiling, as multiples of the price where the range starts. */
  lo?: number
  hi?: number
  /** Jump size (log return spread over the jump's candles). */
  move?: number
  /** Glide target: a multiple of the scenario start, or a named level times mult. */
  to?: number | { level: string; mult: number }
  gap?: number
  volMult?: number
  shape?: 'hammer'
  name?: string
}

/** Hint 2 inside a test: what to draw on the chart and what to point at. */
export interface TestGuide {
  lines?: { price: number; label: string }[]
  band?: [number, number]
  candles?: number[]
  spot?: string[]
  formula?: string[]
}

interface TaskBase {
  say: string
  why: string
  points?: number
  /** The idea this task checks (wrong answers make it come back later). */
  concept?: string
  /** Hint 1, in plain words. */
  hint?: string
  /** Hint 2, drawn on screen. */
  guide?: (r: TestRun) => TestGuide
  /** Marks a re-check of an idea you missed before. */
  review?: boolean
}

export type Task = TaskBase &
  (
    | { kind: 'pick'; options: string[]; answer: number }
    | { kind: 'message'; from: string; text: string; options: string[]; answer: number }
    | { kind: 'level'; target: number; tol: number }
    | { kind: 'candle'; judge: (c: Candle, i: number, r: TestRun) => boolean }
    | { kind: 'number'; answer: number; tol: number; prefix?: string; suffix?: string }
    | { kind: 'act'; todo: string[]; check: (r: TestRun) => boolean; grade?: (r: TestRun) => number; optional?: boolean }
    | { kind: 'note' }
  )

export interface Checkpoint {
  at: number
  task?: Task
  make?: (r: TestRun) => Task
}

export interface GradeLine {
  label: string
  ok: boolean
  points: number
  why: string
  concept?: string
}

export interface Scenario {
  id: string
  title: string
  intro: string
  asset: { id: string; name: string; emoji: string }
  seed: number
  start: number
  segs: Seg[]
  baseVol?: number
  startAt: number
  anchor?: number
  cash: number
  position?: number
  spread?: number
  fee?: number
  tools: ('buy' | 'sell' | 'stop' | 'tp' | 'limit')[]
  ma?: number
  marks?: { label: string; level: string; tone: 'up' | 'down' }[]
  news?: { at: number; text: string; mood: 1 | -1 }[]
  checkpoints: Checkpoint[]
  grade?: (r: TestRun) => GradeLine[]
  ms?: number
}

export interface TTrade {
  i: number
  side: 'buy' | 'sell'
  price: number
  usd: number
  qty: number
  pnl?: number
  via: 'market' | 'stop' | 'tp' | 'limit'
}

export interface TaskResult {
  label: string
  earned: number
  max: number
  concept?: string
  review?: boolean
  hints: number
}


/** Build a price history from segments so the test always has the shape it needs. */
export function buildPath(sc: Scenario) {
  const rng = new Rng(sc.seed)
  const candles: Candle[] = []
  const levels: Record<string, number> = {}
  let p = sc.start
  let d = 0
  const baseVol = sc.baseVol ?? 1_000_000
  for (const s of sc.segs) {
    const vol = s.vol ?? 0.014
    const segStart = p
    const lo = segStart * (s.lo ?? 0.96)
    const hi = segStart * (s.hi ?? 1.04)
    if (s.kind === 'range' && s.name) {
      levels[s.name + 'Lo'] = lo
      levels[s.name + 'Hi'] = hi
    }
    let target = hi
    let glide = 0
    if (s.kind === 'glide' && s.to !== undefined) {
      const goal = typeof s.to === 'number' ? sc.start * s.to : (levels[s.to.level] ?? p) * s.to.mult
      glide = Math.log(goal / p) / s.n
    }
    for (let k = 0; k < s.n; k++) {
      if (k === 0 && s.gap) p *= Math.exp(s.gap)
      const o = p
      let h = o
      let l = o
      const sub = 12
      for (let j = 0; j < sub; j++) {
        let r = (s.drift ?? 0) / sub + (vol / Math.sqrt(sub)) * rng.gauss()
        if (s.kind === 'range') {
          if (p >= hi * 0.993) target = lo
          else if (p <= lo * 1.007) target = hi
          r = 0.9 * r + (0.55 * Math.log(target / p)) / sub
          if (p * Math.exp(r) > hi * 1.01) r = Math.log((hi * 1.006) / p)
          if (p * Math.exp(r) < lo * 0.99) r = Math.log((lo * 0.994) / p)
        } else if (s.kind === 'jump') {
          r = (s.move ?? 0) / s.n / sub + (vol / Math.sqrt(sub)) * 0.35 * rng.gauss()
        } else if (s.kind === 'glide') {
          r = glide / sub + (vol / Math.sqrt(sub)) * 0.6 * rng.gauss()
        }
        p *= Math.exp(r)
        if (p > h) h = p
        if (p < l) l = p
      }
      if (s.kind === 'glide' && k === s.n - 1 && s.to !== undefined) {
        // Land exactly on the goal so the test can count on it.
        const goal = typeof s.to === 'number' ? sc.start * s.to : (levels[s.to.level] ?? p) * s.to.mult
        p = goal
        h = Math.max(h, p)
        l = Math.min(l, p)
      }
      let c = p
      if (s.shape === 'hammer') {
        c = o * 1.004
        l = Math.min(o, c) * 0.955
        h = Math.max(o, c) * 1.003
        p = c
      }
      const ret = Math.abs(Math.log(c / o))
      const v = baseVol * Math.exp(0.28 * rng.gauss()) * (1 + 10 * ret) * (s.volMult ?? 1)
      candles.push({ d: d++, o, h, l, c, v })
    }
    if (s.name && s.kind !== 'range') levels[s.name] = p
    if (s.name && s.kind === 'range') levels[s.name + 'End'] = p
  }
  if (sc.anchor !== undefined) {
    const f = sc.anchor / candles[sc.startAt].c
    for (const c of candles) {
      c.o *= f
      c.h *= f
      c.l *= f
      c.c *= f
    }
    for (const k in levels) levels[k] *= f
  }
  for (const n of sc.news ?? []) {
    const c = candles[n.at]
    if (c) (c.pins ??= []).push({ kind: 'news', text: n.text, mood: n.mood } as Pin)
  }
  return { candles, levels }
}

export class TestRun {
  sc: Scenario
  candles: Candle[]
  levels: Record<string, number>
  i: number
  playing = false
  fast = false
  private acc = 0
  cash: number
  qty = 0
  cost = 0
  entry = 0
  stop: number | null = null
  tp: number | null = null
  limit: { price: number; usd: number } | null = null
  stopMovedAway = false
  trades: TTrade[] = []
  log: string[] = []
  cp = 0
  checkpoints: Checkpoint[]
  task: Task | null = null
  ts = { picked: null as number | null, value: null as number | null, done: false, earned: 0, hints: 0, order: [] as number[] }
  results: TaskResult[] = []
  finished = false
  lines: GradeLine[] = []
  journal = ''
  version = 0
  /** Numbers a scenario wants to remember for its final grade. */
  memo: Record<string, number> = {}

  /** `reviews` are re-checks of ideas missed earlier; they come at the end. */
  constructor(sc: Scenario, reviews: Task[] = []) {
    this.sc = sc
    const built = buildPath(sc)
    this.candles = built.candles
    this.levels = built.levels
    const last = this.candles.length - 1
    this.checkpoints = [...sc.checkpoints, ...reviews.map((task) => ({ at: last, task }))]
    this.i = sc.startAt
    this.cash = sc.cash
    if (sc.position) this.buy(sc.position, true)
    this.arm()
  }

  get price() {
    return this.candles[this.i].c
  }
  get spread() {
    return this.sc.spread ?? 0.002
  }
  get value() {
    return this.cash + (this.limit?.usd ?? 0) + this.qty * this.price * (1 - this.spread / 2)
  }
  get maxPoints() {
    return this.results.reduce((s, r) => s + r.max, 0) + this.lines.reduce((s, l) => s + l.points, 0)
  }
  get score() {
    const earned = this.results.reduce((s, r) => s + r.earned, 0) + this.lines.reduce((s, l) => s + (l.ok ? l.points : 0), 0)
    return this.maxPoints ? earned / this.maxPoints : 0
  }
  /** Moving average of closes at candle i. */
  ma(i = this.i, n = this.sc.ma ?? 20) {
    let s = 0
    let k = 0
    for (let j = Math.max(0, i - n + 1); j <= i; j++) {
      s += this.candles[j].c
      k++
    }
    return s / k
  }

  private bump() {
    this.version++
  }

  // ───── replay ─────
  update(dtMs: number): boolean {
    if (!this.playing || this.task || this.finished) return false
    this.acc += dtMs
    const ms = (this.sc.ms ?? 480) / (this.fast ? 2.5 : 1)
    if (this.acc < ms) return false
    this.acc = 0
    this.advance()
    return true
  }

  play() {
    if (this.task || this.finished) return
    this.playing = true
    this.bump()
  }

  advance() {
    if (this.i >= this.candles.length - 1) {
      this.finish()
      return
    }
    this.i++
    this.fillOrders()
    if (!this.arm() && this.i >= this.candles.length - 1) this.finish()
    this.bump()
  }

  private arm(): boolean {
    const cp = this.checkpoints[this.cp]
    if (cp && cp.at <= this.i) {
      this.task = cp.make ? cp.make(this) : cp.task!
      this.ts = { picked: null, value: null, done: false, earned: 0, hints: 0, order: [] }
      if (this.task.kind === 'level') this.ts.value = this.price
      // Answer options are shuffled every time, so position never gives the answer away.
      if (this.task.kind === 'pick' || this.task.kind === 'message') {
        const n = this.task.options.length
        const a = [...Array(n).keys()]
        for (let i = n - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          ;[a[i], a[j]] = [a[j], a[i]]
        }
        this.ts.order = a
      }
      this.playing = false
      return true
    }
    return false
  }

  // ───── tasks ─────
  pick(i: number) {
    const t = this.task
    if (!t || this.ts.done || (t.kind !== 'pick' && t.kind !== 'message')) return
    this.ts.picked = i
    this.ts.done = true
    this.ts.earned = i === t.answer ? 1 : 0
    this.bump()
  }

  hint() {
    if (!this.task || this.ts.done) return
    this.ts.hints = Math.min(2, this.ts.hints + 1)
    this.bump()
  }

  setProbe(v: number) {
    this.ts.value = v
    this.bump()
  }

  selectCandle(i: number) {
    if (this.task?.kind !== 'candle' || this.ts.done) return
    this.ts.picked = i
    this.bump()
  }

  lockIn() {
    const t = this.task
    if (!t || this.ts.done) return
    if (t.kind === 'level' && this.ts.value !== null) {
      const err = Math.abs(this.ts.value - t.target) / t.target
      this.ts.earned = err <= t.tol ? 1 : err <= t.tol * 2 ? 0.5 : 0
    } else if (t.kind === 'candle' && this.ts.picked !== null) {
      this.ts.earned = t.judge(this.candles[this.ts.picked], this.ts.picked, this) ? 1 : 0
    } else if (t.kind === 'number' && this.ts.value !== null) {
      const err = Math.abs(this.ts.value - t.answer) / Math.max(1e-9, Math.abs(t.answer))
      this.ts.earned = err <= t.tol ? 1 : err <= t.tol * 2 ? 0.5 : 0
    } else if (t.kind === 'act') {
      const ok = t.check(this)
      if (!ok && !t.optional) return
      this.ts.earned = ok ? (t.grade ? Math.max(0, Math.min(1, t.grade(this))) : 1) : 0
    } else if (t.kind === 'note') {
      this.ts.earned = this.journal.trim().length >= 15 ? 1 : this.journal.trim().length > 0 ? 0.5 : 0
    } else return
    this.ts.done = true
    this.bump()
  }

  setNumber(v: number) {
    if (this.ts.done) return
    this.ts.value = v
    this.bump()
  }

  /** Close the finished task and carry on with the replay. */
  next() {
    const t = this.task
    if (!t || !this.ts.done) return
    const pts = t.points ?? 1
    const factor = this.ts.hints === 0 ? 1 : this.ts.hints === 1 ? 0.85 : 0.7
    this.results.push({
      label: t.say,
      earned: this.ts.earned * pts * factor,
      max: pts,
      concept: t.concept,
      review: t.review,
      hints: this.ts.hints,
    })
    this.task = null
    this.cp++
    if (!this.arm()) {
      if (this.i >= this.candles.length - 1) this.finish()
      else this.playing = true
    }
    this.bump()
  }

  private finish() {
    if (this.finished) return
    this.finished = true
    this.playing = false
    this.task = null
    this.lines = this.sc.grade?.(this) ?? []
    this.bump()
  }

  // ───── trading ─────
  buy(usd: number, silent = false) {
    usd = Math.min(usd, this.cash)
    if (usd < 0.5) return false
    const px = this.price * (1 + this.spread / 2)
    const fee = usd * (this.sc.fee ?? 0)
    const q = (usd - fee) / px
    this.qty += q
    this.cost += usd
    this.cash -= usd
    this.entry = this.cost / this.qty
    this.trades.push({ i: this.i, side: 'buy', price: px, usd, qty: q, via: 'market' })
    if (silent) this.memo.startQty = q
    this.bump()
    return true
  }

  sellAll(via: TTrade['via'] = 'market', at?: number) {
    if (this.qty <= 0) return false
    const px = at ?? this.price * (1 - this.spread / 2)
    const gross = this.qty * px
    const fee = gross * (this.sc.fee ?? 0)
    const pnl = gross - fee - this.cost
    this.cash += gross - fee
    this.trades.push({ i: this.i, side: 'sell', price: px, usd: gross - fee, qty: this.qty, pnl, via })
    this.log.push(`${via === 'stop' ? 'Safety stop' : via === 'tp' ? 'Take-profit' : 'You'} sold at ${px.toFixed(2)}`)
    this.qty = 0
    this.cost = 0
    this.entry = 0
    this.stop = null
    this.tp = null
    this.bump()
    return true
  }

  setStop(p: number | null) {
    if (p !== null && this.stop !== null && p < this.stop - 1e-9) this.stopMovedAway = true
    this.stop = this.qty > 0 ? p : null
    this.bump()
  }

  setTp(p: number | null) {
    this.tp = this.qty > 0 ? p : null
    this.bump()
  }

  setLimit(p: number | null, usd = 0) {
    if (this.limit) this.cash += this.limit.usd
    this.limit = null
    if (p !== null) {
      usd = Math.min(usd, this.cash)
      if (usd >= 0.5) {
        this.cash -= usd
        this.limit = { price: p, usd }
      }
    }
    this.bump()
  }

  private fillOrders() {
    const c = this.candles[this.i]
    if (this.limit && c.l <= this.limit.price) {
      const px = Math.min(c.o, this.limit.price)
      const { usd } = this.limit
      this.limit = null
      const q = usd / px
      this.qty += q
      this.cost += usd
      this.entry = this.cost / this.qty
      this.trades.push({ i: this.i, side: 'buy', price: px, usd, qty: q, via: 'limit' })
      this.log.push(`Limit order bought at ${px.toFixed(2)}`)
    }
    if (this.qty > 0 && this.stop !== null && c.l <= this.stop) {
      this.sellAll('stop', Math.min(c.o, this.stop))
      return
    }
    if (this.qty > 0 && this.tp !== null && c.h >= this.tp) this.sellAll('tp', Math.max(c.o, this.tp))
  }

  /** The most this position can lose if the stop fills where it is. */
  riskAtStop() {
    if (!this.qty || this.stop === null) return Infinity
    return Math.max(0, this.cost - this.qty * this.stop)
  }
}
