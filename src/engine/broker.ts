import { ASSET } from './assets'
import type { Market } from './market'

export const START_CASH = 100
export const MIN_TRADE = 0.5

export interface Holding {
  qty: number
  /** Total paid for the coins/shares still held, fees included. */
  cost: number
  since: number
}

export type OrderType = 'limit' | 'stop' | 'tp' | 'open-buy' | 'open-sell'

export interface Order {
  id: string
  asset: string
  type: OrderType
  price: number
  usd: number
  qty: number
  t: number
  /** A planned trade's safety stop and target, attached when the buy fills. */
  bracket?: { stop: number; tp: number | null }
}

export type Via = 'market' | 'limit' | 'stop' | 'tp' | 'open'

export interface Trade {
  id: string
  t: number
  asset: string
  side: 'buy' | 'sell'
  qty: number
  price: number
  fee: number
  usd: number
  via: Via
  pnl?: number
  note?: string
  equityBefore: number
  /** The price the stop asked for, when a stop sold (shows gap slippage). */
  wanted?: number
  // Habit facts, filled in as you trade (used for the "Do" score).
  /** When a safety stop was put on this buy. */
  protectedAt?: number
  /** When a take-profit was put on this buy. */
  targetedAt?: number
  /** Share of your money this buy could lose at its stop. */
  riskPct?: number
  /** A bigger buy made right after a losing sale. */
  revenge?: boolean
  /** Share of your money in this asset right after the buy. */
  share?: number
}

export type BrokerEvent =
  | { type: 'trade'; trade: Trade }
  | { type: 'order'; order: Order; action: 'placed' | 'moved' | 'removed' | 'filled' }
  | { type: 'dividend'; asset: string; amount: number }
  | { type: 'note'; trade: Trade }
  | { type: 'reject'; reason: string }

export class Broker {
  cash = START_CASH
  holdings: Record<string, Holding> = {}
  orders: Order[] = []
  trades: Trade[] = []
  equityLog: { d: number; v: number }[] = []
  dividends = 0
  seq = 1
  version = 0
  private listeners = new Set<(e: BrokerEvent) => void>()

  static from(data: Partial<Broker>): Broker {
    const b = new Broker()
    Object.assign(b, {
      cash: data.cash ?? START_CASH,
      holdings: data.holdings ?? {},
      orders: data.orders ?? [],
      trades: data.trades ?? [],
      equityLog: data.equityLog ?? [],
      dividends: data.dividends ?? 0,
      seq: data.seq ?? 1,
    })
    return b
  }

  toJSON() {
    if (this.equityLog.length > 400) this.equityLog.splice(0, this.equityLog.length - 400)
    return {
      cash: this.cash,
      holdings: this.holdings,
      orders: this.orders,
      trades: this.trades.slice(-300),
      equityLog: this.equityLog,
      dividends: this.dividends,
      seq: this.seq,
    }
  }

  on(fn: (e: BrokerEvent) => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit(e: BrokerEvent) {
    this.version++
    for (const fn of this.listeners) fn(e)
  }

  reserved(): number {
    return this.orders.reduce((s, o) => s + (o.type === 'limit' || o.type === 'open-buy' ? o.usd : 0), 0)
  }

  value(m: Market, id: string): number {
    const h = this.holdings[id]
    return h ? h.qty * m.quote(id).bid : 0
  }

  equity(m: Market): number {
    let v = this.cash + this.reserved()
    for (const id in this.holdings) v += this.value(m, id)
    return v
  }

  ordersFor(id: string) {
    return this.orders.filter((o) => o.asset === id)
  }

  /** Buy `usd` dollars of an asset now (or at the opening bell if stocks are closed). */
  buy(m: Market, id: string, usd: number): boolean {
    usd = Math.min(usd, this.cash)
    if (usd < MIN_TRADE) {
      this.emit({ type: 'reject', reason: this.cash < MIN_TRADE ? 'no-cash' : 'too-small' })
      return false
    }
    const q = m.quote(id)
    if (!q.open) {
      this.cash -= usd
      this.addOrder({ asset: id, type: 'open-buy', price: q.ask, usd, qty: 0, t: m.t })
      return true
    }
    this.fillBuy(m, id, usd, q.ask, 'market')
    return true
  }

  /** Sell `usd` dollars of an asset, or everything with 'all'. */
  sell(m: Market, id: string, usd: number | 'all'): boolean {
    const h = this.holdings[id]
    if (!h || h.qty <= 0) {
      this.emit({ type: 'reject', reason: 'nothing-to-sell' })
      return false
    }
    const q = m.quote(id)
    const worth = h.qty * q.bid
    let qty = usd === 'all' || usd >= worth * 0.995 ? h.qty : usd / q.bid
    if (qty * q.bid < MIN_TRADE && qty < h.qty) {
      this.emit({ type: 'reject', reason: 'too-small' })
      return false
    }
    qty = Math.min(qty, h.qty)
    if (!q.open) {
      this.orders = this.orders.filter((o) => !(o.asset === id && o.type === 'open-sell'))
      this.addOrder({ asset: id, type: 'open-sell', price: q.bid, usd: 0, qty, t: m.t })
      return true
    }
    this.fillSell(m, id, qty, q.bid, 'market')
    return true
  }

  placeLimit(m: Market, id: string, price: number, usd: number): boolean {
    usd = Math.min(usd, this.cash)
    if (usd < MIN_TRADE) {
      this.emit({ type: 'reject', reason: 'no-cash' })
      return false
    }
    this.cash -= usd
    this.addOrder({ asset: id, type: 'limit', price, usd, qty: 0, t: m.t })
    return true
  }

  /** A safety stop or take-profit: one of each per asset, it sells everything held. */
  setExit(m: Market, id: string, type: 'stop' | 'tp', price: number) {
    if (!this.holdings[id]) return
    this.markHabits(m, id, type, price)
    const old = this.orders.find((o) => o.asset === id && o.type === type)
    if (old) {
      old.price = price
      this.emit({ type: 'order', order: old, action: 'moved' })
      return
    }
    this.addOrder({ asset: id, type, price, usd: 0, qty: 0, t: m.t })
  }

  /** Buy with a plan: the stop and target are attached as soon as the buy fills. */
  buyPlanned(m: Market, id: string, usd: number, stop: number, tp: number | null): boolean {
    usd = Math.min(usd, this.cash)
    if (usd < MIN_TRADE) {
      this.emit({ type: 'reject', reason: this.cash < MIN_TRADE ? 'no-cash' : 'too-small' })
      return false
    }
    const q = m.quote(id)
    if (!q.open) {
      this.cash -= usd
      this.addOrder({ asset: id, type: 'open-buy', price: q.ask, usd, qty: 0, t: m.t, bracket: { stop, tp } })
      return true
    }
    this.fillBuy(m, id, usd, q.ask, 'market')
    this.setExit(m, id, 'stop', stop)
    if (tp !== null) this.setExit(m, id, 'tp', tp)
    return true
  }

  /** Remember on recent buys that they were protected or given a target. */
  private markHabits(m: Market, id: string, type: 'stop' | 'tp', price: number) {
    for (let i = this.trades.length - 1; i >= 0; i--) {
      const t = this.trades[i]
      if (t.asset !== id) continue
      if (t.side === 'sell') break
      if (m.t - t.t > 1440) break
      if (type === 'stop') {
        t.protectedAt ??= m.t
        t.riskPct = Math.max(0, (t.price - price) * t.qty) / Math.max(1e-9, t.equityBefore)
      } else t.targetedAt ??= m.t
    }
  }

  moveOrder(orderId: string, price: number) {
    const o = this.orders.find((x) => x.id === orderId)
    if (!o) return
    o.price = price
    this.emit({ type: 'order', order: o, action: 'moved' })
  }

  removeOrder(orderId: string) {
    const o = this.orders.find((x) => x.id === orderId)
    if (!o) return
    this.orders = this.orders.filter((x) => x !== o)
    if (o.type === 'limit' || o.type === 'open-buy') this.cash += o.usd
    this.emit({ type: 'order', order: o, action: 'removed' })
  }

  setNote(tradeId: string, note: string) {
    const t = this.trades.find((x) => x.id === tradeId)
    if (!t) return
    t.note = note
    this.emit({ type: 'note', trade: t })
  }

  /** Check waiting orders against the latest prices. Called after every market step. */
  onStep(m: Market) {
    if (!this.orders.length) return
    for (const o of [...this.orders]) {
      if (!this.orders.includes(o)) continue
      const q = m.quote(o.asset)
      if (!q.open) continue
      const h = this.holdings[o.asset]
      switch (o.type) {
        case 'open-buy':
          this.drop(o)
          this.cash += o.usd
          this.fillBuy(m, o.asset, o.usd, q.ask, 'open')
          if (o.bracket && this.holdings[o.asset]) {
            this.setExit(m, o.asset, 'stop', Math.min(o.bracket.stop, q.bid * 0.998))
            if (o.bracket.tp !== null) this.setExit(m, o.asset, 'tp', Math.max(o.bracket.tp, q.bid * 1.002))
          }
          break
        case 'open-sell':
          this.drop(o)
          if (h) this.fillSell(m, o.asset, Math.min(o.qty, h.qty), q.bid, 'open')
          break
        case 'limit':
          if (q.ask <= o.price) {
            this.drop(o)
            this.cash += o.usd
            this.fillBuy(m, o.asset, o.usd, Math.min(q.ask, o.price), 'limit')
          }
          break
        case 'stop':
          if (!h) this.drop(o)
          else if (q.bid <= o.price) {
            this.drop(o)
            this.fillSell(m, o.asset, h.qty, q.bid, 'stop', o.price)
          }
          break
        case 'tp':
          if (!h) this.drop(o)
          else if (q.bid >= o.price) {
            this.drop(o)
            this.fillSell(m, o.asset, h.qty, q.bid, 'tp', o.price)
          }
          break
      }
    }
  }

  onDividend(asset: string, perShare: number) {
    const h = this.holdings[asset]
    if (!h) return
    const amount = h.qty * perShare
    this.cash += amount
    this.dividends += amount
    this.emit({ type: 'dividend', asset, amount })
  }

  logEquity(m: Market, day: number) {
    const last = this.equityLog[this.equityLog.length - 1]
    if (last && last.d === day) return
    this.equityLog.push({ d: day, v: this.equity(m) })
  }

  reset(m: Market) {
    this.cash = START_CASH
    this.holdings = {}
    this.orders = []
    this.trades = []
    this.equityLog = [{ d: Math.floor(m.t / 1440), v: START_CASH }]
    this.dividends = 0
    this.emit({ type: 'reject', reason: 'reset' })
  }

  private drop(o: Order) {
    this.orders = this.orders.filter((x) => x !== o)
    this.emit({ type: 'order', order: o, action: 'filled' })
  }

  private addOrder(o: Omit<Order, 'id'>) {
    const order = { ...o, id: `o${this.seq++}` }
    this.orders.push(order)
    this.emit({ type: 'order', order, action: 'placed' })
  }

  private fillBuy(m: Market, id: string, usd: number, price: number, via: Via) {
    usd = Math.min(usd, this.cash)
    if (usd < 0.01) return
    const before = this.equity(m)
    const fee = usd * ASSET[id].fee
    const qty = (usd - fee) / price
    this.cash -= usd
    const h = (this.holdings[id] ??= { qty: 0, cost: 0, since: m.t })
    h.qty += qty
    h.cost += usd
    const trade: Trade = { id: `t${this.seq++}`, t: m.t, asset: id, side: 'buy', qty, price, fee, usd, via, equityBefore: before }
    const lastSell = [...this.trades].reverse().find((x) => x.side === 'sell')
    if (lastSell && (lastSell.pnl ?? 0) < 0 && m.t - lastSell.t <= 180) {
      const lostSize = lastSell.usd - (lastSell.pnl ?? 0)
      trade.revenge = usd > lostSize * 1.3
    }
    trade.share = (h.qty * price) / Math.max(1e-9, before)
    // Adding to a position that already has a stop or target is protected by it.
    const stop = this.orders.find((o) => o.asset === id && o.type === 'stop')
    if (stop) {
      trade.protectedAt = m.t
      trade.riskPct = Math.max(0, (price - stop.price) * qty) / Math.max(1e-9, before)
    }
    if (this.orders.some((o) => o.asset === id && o.type === 'tp')) trade.targetedAt = m.t
    this.trades.push(trade)
    this.emit({ type: 'trade', trade })
  }

  private fillSell(m: Market, id: string, qty: number, price: number, via: Via, wanted?: number) {
    const h = this.holdings[id]
    if (!h || qty <= 0) return
    const before = this.equity(m)
    const gross = qty * price
    const fee = gross * ASSET[id].fee
    const part = qty >= h.qty * 0.999999 ? 1 : qty / h.qty
    const costPart = h.cost * part
    const pnl = gross - fee - costPart
    this.cash += gross - fee
    if (part === 1) {
      delete this.holdings[id]
      this.orders = this.orders.filter((o) => !(o.asset === id && (o.type === 'stop' || o.type === 'tp' || o.type === 'open-sell')))
    } else {
      h.qty -= qty
      h.cost -= costPart
    }
    const trade: Trade = {
      id: `t${this.seq++}`,
      t: m.t,
      asset: id,
      side: 'sell',
      qty,
      price,
      fee,
      usd: gross - fee,
      via,
      pnl,
      equityBefore: before,
      wanted,
    }
    this.trades.push(trade)
    this.emit({ type: 'trade', trade })
  }
}
