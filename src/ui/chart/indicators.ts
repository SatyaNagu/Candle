import type { Candle } from '../../engine/market'

export function sma(closes: number[], n: number): (number | null)[] {
  const out: (number | null)[] = []
  let sum = 0
  for (let i = 0; i < closes.length; i++) {
    sum += closes[i]
    if (i >= n) sum -= closes[i - n]
    out.push(i >= n - 1 ? sum / n : null)
  }
  return out
}

/** Wilder's RSI. */
export function rsi(closes: number[], n = 14): (number | null)[] {
  const out: (number | null)[] = [null]
  let gain = 0
  let loss = 0
  for (let i = 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1]
    const g = Math.max(0, d)
    const l = Math.max(0, -d)
    if (i <= n) {
      gain += g / n
      loss += l / n
      out.push(i === n ? 100 - 100 / (1 + gain / Math.max(1e-12, loss)) : null)
    } else {
      gain = (gain * (n - 1) + g) / n
      loss = (loss * (n - 1) + l) / n
      out.push(100 - 100 / (1 + gain / Math.max(1e-12, loss)))
    }
  }
  return out
}

/** The nearest floor below and ceiling above the price, from where swings turned. */
export function levels(candles: Candle[], price: number): { support: number | null; resistance: number | null } {
  const lows: number[] = []
  const highs: number[] = []
  const w = 3
  for (let i = w; i < candles.length - w; i++) {
    let isLow = true
    let isHigh = true
    for (let k = i - w; k <= i + w; k++) {
      if (candles[k].l < candles[i].l) isLow = false
      if (candles[k].h > candles[i].h) isHigh = false
    }
    if (isLow) lows.push(candles[i].l)
    if (isHigh) highs.push(candles[i].h)
  }
  const cluster = (pts: number[]) => {
    const groups: { p: number; n: number }[] = []
    for (const p of pts) {
      const g = groups.find((x) => Math.abs(x.p - p) / p < 0.015)
      if (g) {
        g.p = (g.p * g.n + p) / (g.n + 1)
        g.n++
      } else groups.push({ p, n: 1 })
    }
    return groups
  }
  const sup = cluster(lows)
    .filter((g) => g.p < price * 0.997)
    .sort((a, b) => b.n - a.n || b.p - a.p)
  const res = cluster(highs)
    .filter((g) => g.p > price * 1.003)
    .sort((a, b) => b.n - a.n || a.p - b.p)
  // Prefer the nearest of the strongest few.
  const near = (gs: { p: number; n: number }[]) => (gs.length ? gs.slice(0, 3).sort((a, b) => Math.abs(a.p - price) - Math.abs(b.p - price))[0].p : null)
  return { support: near(sup), resistance: near(res) }
}

/** Straight-line fit through the last closes: which way, and how steep. */
export function trend(closes: number[]): { a: number; b: number; dir: 'up' | 'down' | 'flat' } {
  const n = closes.length
  let sx = 0
  let sy = 0
  let sxy = 0
  let sxx = 0
  for (let i = 0; i < n; i++) {
    sx += i
    sy += closes[i]
    sxy += i * closes[i]
    sxx += i * i
  }
  const b = (n * sxy - sx * sy) / Math.max(1e-9, n * sxx - sx * sx)
  const a = (sy - b * sx) / n
  const change = (b * n) / Math.max(1e-9, a + (b * n) / 2)
  return { a, b, dir: change > 0.04 ? 'up' : change < -0.04 ? 'down' : 'flat' }
}
