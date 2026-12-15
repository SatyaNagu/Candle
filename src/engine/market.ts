import { Rng } from './rng'
import { ASSETS, ASSET, MARKET_NEWS, type AssetDef } from './assets'

// Time in the practice market is counted in minutes. One step is 5 minutes.
export const STEP = 5
/** How much of each asset's volatility the practice market uses. */
const GENTLE = 0.7
export const DAY = 1440
/** Regular stock session: 9:30 to 16:00. */
export const OPEN = 570
export const CLOSE = 960
const STOCK_STEPS = (CLOSE - OPEN) / STEP
const CRYPTO_STEPS = DAY / STEP
const HISTORY_DAYS = 160
/** Day 0 of the practice market is Monday 14 December 2026. */
export const BASE_DATE = Date.UTC(2026, 11, 14)

export const dayOf = (t: number) => Math.floor(t / DAY)
export const minuteOf = (t: number) => ((t % DAY) + DAY) % DAY
export const weekday = (day: number) => new Date(BASE_DATE + day * 86_400_000).getUTCDay()
export const isWeekday = (day: number) => {
  const w = weekday(day)
  return w >= 1 && w <= 5
}
export const stockOpenAt = (t: number) => {
  const m = minuteOf(t)
  return isWeekday(dayOf(t)) && m >= OPEN && m < CLOSE
}

/** Minutes from t until stocks next open (0 if open now). */
export function minutesToOpen(t: number): number {
  if (stockOpenAt(t)) return 0
  let probe = t - minuteOf(t) + OPEN
  if (probe <= t) probe += DAY
  while (!isWeekday(dayOf(probe))) probe += DAY
  return probe - t
}

export interface Pin {
  kind: 'news' | 'earnings' | 'dividend'
  text: string
  mood: 1 | -1 | 0
}

export interface Candle {
  d: number
  o: number
  h: number
  l: number
  c: number
  v: number
  pins?: Pin[]
}

interface Push {
  n: number
  r: number
}

interface Scheduled {
  t: number
  target: string
  text: string
  mood: 1 | -1
  size: number
  then?: { days: [number, number]; text: string; mood: 1 | -1; size?: number }
}

export interface AssetRt {
  id: string
  price: number
  hist: Candle[]
  cur: Candle | null
  gap: number
  pushes: Push[]
  boost: number
  tdays: number
  lastCloseDay: number
  pendingPins: Pin[]
}

export type MarketEvent =
  | { type: 'news'; pin: Pin; assets: string[]; move: number }
  | { type: 'dividend'; asset: string; perShare: number }
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'day'; day: number }

export interface Quote {
  price: number
  bid: number
  ask: number
  open: boolean
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
// Offsets so each company reports and pays on its own day.
const offset = (id: string, salt: number) => [...id].reduce((s, ch) => s + ch.charCodeAt(0) * salt, 0) % 63

export class Market {
  t: number
  rng: Rng
  mood = { stock: 0.15, crypto: -0.25 }
  rt: Record<string, AssetRt> = {}
  scheduled: Scheduled[] = []
  silent = false
  version = 0
  private listeners = new Set<(e: MarketEvent) => void>()

  private constructor(seed: number, t: number) {
    this.rng = new Rng(seed)
    this.t = t
  }

  static create(seed = (Math.random() * 2 ** 31) | 0): Market {
    const m = new Market(seed, -HISTORY_DAYS * DAY)
    for (const a of ASSETS) {
      m.rt[a.id] = {
        id: a.id,
        price: a.target,
        hist: [],
        cur: a.kind === 'crypto' ? candleAt(dayOf(m.t), a.target) : null,
        gap: 0,
        pushes: [],
        boost: 1,
        tdays: 0,
        lastCloseDay: dayOf(m.t) - 1,
        pendingPins: [],
      }
    }
    // Make history by running the same market forward, quietly.
    m.silent = true
    const end = OPEN - STEP
    while (m.t < end) m.step()
    m.silent = false
    // Scale each history so the market starts at realistic prices.
    for (const a of ASSETS) {
      const r = m.rt[a.id]
      const f = a.target / r.price
      for (const c of r.hist) scaleCandle(c, f)
      if (r.cur) scaleCandle(r.cur, f)
      r.price = a.target
    }
    return m
  }

  static from(data: ReturnType<Market['toJSON']>): Market {
    const m = new Market(1, data.t)
    m.rng.state = data.rng
    m.mood = data.mood
    m.rt = data.rt
    m.scheduled = data.scheduled
    // Assets added in a later version get a fresh start.
    if (ASSETS.some((a) => !m.rt[a.id])) return Market.create()
    return m
  }

  toJSON() {
    for (const r of Object.values(this.rt)) if (r.hist.length > 320) r.hist.splice(0, r.hist.length - 320)
    return { t: this.t, rng: this.rng.state, mood: this.mood, rt: this.rt, scheduled: this.scheduled }
  }

  on(fn: (e: MarketEvent) => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit(e: MarketEvent) {
    if (this.silent) return
    for (const fn of this.listeners) fn(e)
  }

  get stocksOpen() {
    return stockOpenAt(this.t)
  }

  quote(id: string): Quote {
    const a = ASSET[id]
    const p = this.rt[id].price
    const half = a.spread / 2
    return { price: p, bid: p * (1 - half), ask: p * (1 + half), open: a.kind === 'crypto' || stockOpenAt(this.t) }
  }

  /** All candles for an asset, with today's forming candle last. */
  candles(id: string): Candle[] {
    const r = this.rt[id]
    return r.cur ? [...r.hist, r.cur] : r.hist
  }

  /** Change since the previous session's close, as a fraction. */
  dayChange(id: string): number {
    const r = this.rt[id]
    const last = r.cur ?? r.hist[r.hist.length - 1]
    const prev = r.cur ? r.hist[r.hist.length - 1] : r.hist[r.hist.length - 2]
    if (!last || !prev) return 0
    return r.price / prev.c - 1 || last.c / prev.c - 1
  }

  /** Change over the last n candles. */
  change(id: string, n: number): number {
    const c = this.candles(id)
    const from = c[Math.max(0, c.length - 1 - n)]
    return from ? this.rt[id].price / from.c - 1 : 0
  }

  step() {
    const rng = this.rng
    const was = stockOpenAt(this.t)
    const t = (this.t += STEP)
    const day = dayOf(t)
    const open = stockOpenAt(t)

    if (minuteOf(t) === 0) this.newDay(day)
    if (!was && open) this.openStocks(day)
    if (was && !open) this.closeStocks(day)

    if (this.scheduled.length) {
      const due = this.scheduled.filter((s) => s.t <= t)
      if (due.length) {
        this.scheduled = this.scheduled.filter((s) => s.t > t)
        for (const s of due) this.fire(s)
      }
    }

    const zs = rng.gauss()
    const zc = rng.gauss()
    for (const a of ASSETS) {
      const r = this.rt[a.id]
      if (a.kind === 'stock' && !open) continue
      const stock = a.kind === 'stock'
      const steps = stock ? STOCK_STEPS : CRYPTO_STEPS
      const yearSteps = stock ? 252 * STOCK_STEPS : 365 * CRYPTO_STEPS
      // Practice prices swing a bit gentler than the asset's full volatility, so they don't race by
      // at the calm speed. Every asset is scaled the same, so calm vs wild stays true.
      const sig = (stock ? a.vol * Math.sqrt(0.85 / STOCK_STEPS) : a.vol / Math.sqrt(CRYPTO_STEPS)) * GENTLE
      const z = Math.sqrt(a.share) * (stock ? zs : zc) + Math.sqrt(1 - a.share) * rng.gauss()
      const mood = stock ? this.mood.stock * 0.45 * (a.share + 0.3) : this.mood.crypto * 1.3 * (0.4 + a.share)
      let ret = (a.drift + mood) / yearSteps - (sig * sig) / 2 + sig * z
      if (r.pushes.length) {
        for (const p of r.pushes) {
          ret += p.r
          p.n--
        }
        r.pushes = r.pushes.filter((p) => p.n > 0)
      }
      r.price = Math.max(1e-7, r.price * Math.exp(ret))
      const c = r.cur
      if (c) {
        c.c = r.price
        if (r.price > c.h) c.h = r.price
        if (r.price < c.l) c.l = r.price
        c.v += (a.baseVolume / steps) * Math.exp(0.35 * rng.gauss()) * (1 + Math.abs(z) * 0.35) * r.boost
      }
      r.boost = 1 + (r.boost - 1) * 0.93
    }
    this.version++
  }

  private newDay(day: number) {
    const rng = this.rng
    for (const a of ASSETS) {
      if (a.kind !== 'crypto') continue
      const r = this.rt[a.id]
      if (r.cur) r.hist.push(r.cur)
      r.cur = candleAt(day, r.price)
      if (r.pendingPins.length) {
        r.cur.pins = r.pendingPins
        r.pendingPins = []
      }
      r.tdays++
    }
    this.mood.stock = clamp(this.mood.stock * 0.96 + rng.gauss() * 0.15, -1, 1)
    this.mood.crypto = clamp(this.mood.crypto * 0.95 + rng.gauss() * 0.2, -1, 1)

    const at = () => day * DAY + rng.int(0, CRYPTO_STEPS - 1) * STEP
    for (const a of ASSETS) {
      if (!a.newsPerDay || !rng.chance(a.newsPerDay)) continue
      const item = rng.pick(a.news)
      this.scheduled.push({
        t: at(),
        target: a.id,
        text: item.text,
        mood: item.mood,
        size: rng.range(a.newsSize[0], a.newsSize[1]) * (item.size ?? 1),
        then: item.then,
      })
    }
    if (rng.chance(0.025)) {
      const n = rng.pick(MARKET_NEWS.stock)
      this.scheduled.push({ t: at(), target: 'stock', text: n.text, mood: n.mood, size: rng.range(0.008, 0.022) })
    }
    if (rng.chance(0.03)) {
      const n = rng.pick(MARKET_NEWS.crypto)
      this.scheduled.push({ t: at(), target: 'crypto', text: n.text, mood: n.mood, size: rng.range(0.03, 0.07) })
    }
    this.emit({ type: 'day', day })
  }

  private openStocks(day: number) {
    const rng = this.rng
    for (const a of ASSETS) {
      if (a.kind !== 'stock') continue
      const r = this.rt[a.id]
      const closedDays = Math.max(1, day - r.lastCloseDay)
      let g = r.gap + rng.gauss() * a.vol * Math.sqrt(0.15 * closedDays)
      r.gap = 0
      r.tdays++
      const pins = r.pendingPins
      r.pendingPins = []
      if (a.earnings && (r.tdays + offset(a.id, 7)) % 63 === 0) {
        const beat = rng.chance(0.55)
        const size = rng.range(0.03, 0.09) * Math.sqrt(a.vol / 0.02)
        g += beat ? size : -size
        const pin: Pin = {
          kind: 'earnings',
          text: beat ? `${a.name} earned more than people expected 📈` : `${a.name} earned less than people expected 📉`,
          mood: beat ? 1 : -1,
        }
        pins.push(pin)
        this.emit({ type: 'news', pin, assets: [a.id], move: beat ? size : -size })
      }
      r.price = Math.max(1e-7, r.price * Math.exp(g))
      if (a.dividendYield && (r.tdays + offset(a.id, 13)) % 63 === 0) {
        const per = (r.price * a.dividendYield) / 4
        r.price -= per
        pins.push({ kind: 'dividend', text: `${a.name} paid a dividend of $${per.toFixed(2)} per share 💰`, mood: 0 })
        this.emit({ type: 'dividend', asset: a.id, perShare: per })
      }
      r.cur = candleAt(day, r.price)
      if (pins.length) r.cur.pins = pins
      r.boost = 2.2
    }
    this.emit({ type: 'open' })
  }

  private closeStocks(day: number) {
    for (const a of ASSETS) {
      if (a.kind !== 'stock') continue
      const r = this.rt[a.id]
      if (r.cur) r.hist.push(r.cur)
      r.cur = null
      r.lastCloseDay = day
    }
    this.emit({ type: 'close' })
  }

  private fire(s: Scheduled) {
    const targets: AssetDef[] =
      s.target === 'stock'
        ? ASSETS.filter((a) => a.kind === 'stock')
        : s.target === 'crypto'
          ? ASSETS.filter((a) => a.kind === 'crypto')
          : [ASSET[s.target]]
    const wide = s.target === 'stock' || s.target === 'crypto'
    const pin: Pin = { kind: 'news', text: s.text, mood: s.mood }
    for (const a of targets) {
      const r = this.rt[a.id]
      const size = wide ? s.size * (0.3 + a.share) * (a.vol / (a.kind === 'stock' ? 0.015 : 0.035)) : s.size
      const move = size * s.mood
      if (a.kind === 'stock' && !stockOpenAt(this.t)) {
        r.gap += move
        r.pendingPins.push(pin)
        continue
      }
      r.price = Math.max(1e-7, r.price * Math.exp(0.4 * move))
      r.pushes.push({ n: 12, r: (0.6 * move) / 12 })
      r.boost = 5
      const c = r.cur
      if (c) {
        c.c = r.price
        c.h = Math.max(c.h, r.price)
        c.l = Math.min(c.l, r.price)
        ;(c.pins ??= []).push(pin)
      }
    }
    if (s.then) {
      const days = this.rng.range(s.then.days[0], s.then.days[1])
      const target = ASSET[s.target]
      this.scheduled.push({
        t: this.t + Math.round((days * DAY) / STEP) * STEP,
        target: s.target,
        text: s.then.text,
        mood: s.then.mood,
        size: (target ? this.rng.range(target.newsSize[0], target.newsSize[1]) : s.size) * (s.then.size ?? 1),
      })
    }
    this.emit({ type: 'news', pin, assets: targets.map((a) => a.id), move: s.size * s.mood })
  }
}

function candleAt(d: number, p: number): Candle {
  return { d, o: p, h: p, l: p, c: p, v: 0 }
}

function scaleCandle(c: Candle, f: number) {
  c.o *= f
  c.h *= f
  c.l *= f
  c.c *= f
}
