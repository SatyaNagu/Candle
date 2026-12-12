// A small seeded random number generator (mulberry32), so the practice
// market can be saved and continued exactly where it stopped.
export class Rng {
  state: number
  private spare: number | null = null

  constructor(seed: number) {
    this.state = seed >>> 0 || 1
  }

  next(): number {
    let a = (this.state = (this.state + 0x6d2b79f5) | 0)
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  /** Standard normal number (mean 0, spread 1). */
  gauss(): number {
    if (this.spare !== null) {
      const s = this.spare
      this.spare = null
      return s
    }
    let u = 0
    let v = 0
    while (u === 0) u = this.next()
    while (v === 0) v = this.next()
    const mag = Math.sqrt(-2 * Math.log(u))
    this.spare = mag * Math.sin(2 * Math.PI * v)
    return mag * Math.cos(2 * Math.PI * v)
  }

  range(a: number, b: number): number {
    return a + (b - a) * this.next()
  }

  int(a: number, b: number): number {
    return Math.floor(this.range(a, b + 1))
  }

  chance(p: number): boolean {
    return this.next() < p
  }

  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.next() * list.length)]
  }
}

/** Make a quick price path for lesson boards: n points starting at `start`. */
export function makePath(
  seed: number,
  n: number,
  opts: { start?: number; drift?: number; vol?: number; trendSwitch?: number } = {},
): number[] {
  const rng = new Rng(seed)
  const out: number[] = []
  let p = opts.start ?? 100
  let drift = opts.drift ?? 0
  const vol = opts.vol ?? 0.02
  for (let i = 0; i < n; i++) {
    if (opts.trendSwitch && i > 0 && i % opts.trendSwitch === 0) drift = -drift + rng.gauss() * 0.002
    p *= Math.exp(drift - (vol * vol) / 2 + vol * rng.gauss())
    out.push(p)
  }
  return out
}
