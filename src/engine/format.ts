import { BASE_DATE, DAY, dayOf, minuteOf } from './market'

const MINUS = '−'

/** Wallet money: always dollars and cents. */
export function usd(v: number, sign = false): string {
  const neg = v < 0
  const a = Math.abs(v)
  const s = a > 0 && a < 0.005 ? '<$0.01' : '$' + a.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (neg && a >= 0.005) return MINUS + s
  return sign ? '+' + s : s
}

/** An asset price, with as many decimals as it needs. */
export function price(v: number): string {
  const a = Math.abs(v)
  let d = 2
  if (a < 0.01) d = 6
  else if (a < 1) d = 4
  const s = a.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  return (v < 0 ? MINUS : '') + '$' + s
}

/** Short price for chart axes. */
export function axisPrice(v: number, range: number): string {
  let d = 2
  if (range > 500) d = 0
  else if (range < 0.05) d = 6
  else if (range < 1) d = 4
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
}

export function pct(v: number, digits = 2): string {
  const s = Math.abs(v * 100).toFixed(digits) + '%'
  if (v > 0.00005) return '+' + s
  if (v < -0.00005) return MINUS + s
  return s
}

export function qty(v: number, kind: 'stock' | 'crypto'): string {
  const d = kind === 'crypto' ? (v >= 1000 ? 0 : v >= 1 ? 4 : 8) : 4
  return v.toLocaleString('en-US', { maximumFractionDigits: d })
}

export function cents(v: number): string {
  if (v < 0.01) return v > 0 ? 'under 1¢' : '0¢'
  if (v < 1) return Math.round(v * 100) + '¢'
  return usd(v)
}

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WD_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function dateOf(day: number) {
  return new Date(BASE_DATE + day * 86_400_000)
}

export function dayLabel(day: number): string {
  const d = dateOf(day)
  return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`
}

export function dayLong(day: number): string {
  const d = dateOf(day)
  return `${WD_LONG[d.getUTCDay()]}, ${MON[d.getUTCMonth()]} ${d.getUTCDate()}`
}

export function clock(t: number): string {
  const m = minuteOf(t)
  const h = Math.floor(m / 60)
  const mm = m % 60
  const h12 = ((h + 11) % 12) + 1
  return `${h12}:${mm.toString().padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export function when(t: number): string {
  const d = dateOf(dayOf(t))
  return `${WD[d.getUTCDay()]} ${clock(t)}`
}

/** "3 hours", "2 days" — how long a number of minutes is, in words. */
export function duration(min: number): string {
  if (min < 60) return `${Math.max(1, Math.round(min))} min`
  if (min < DAY) {
    const h = Math.round(min / 60)
    return `${h} hour${h === 1 ? '' : 's'}`
  }
  const d = Math.round(min / DAY)
  return `${d} day${d === 1 ? '' : 's'}`
}
