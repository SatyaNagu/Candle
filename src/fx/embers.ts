// A tiny event bus for celebrations: anything can ask for a burst of embers
// at a spot on screen, and the ember layer draws it.
export type Tone = 'flame' | 'mint' | 'rose' | 'lilac' | 'gold'

export interface Burst {
  x: number
  y: number
  tone: Tone
  n: number
  power: number
}

const queue: Burst[] = []

export function burst(x: number, y: number, tone: Tone = 'flame', n = 26, power = 1) {
  queue.push({ x, y, tone, n, power })
}

export function burstAt(el: Element | null | undefined, tone: Tone = 'flame', n = 26, power = 1) {
  if (!el) return false
  const r = el.getBoundingClientRect()
  if (!r.width && !r.height) return false
  burst(r.left + r.width / 2, r.top + r.height / 2, tone, n, power)
  return true
}

export function takeBursts(): Burst[] {
  return queue.splice(0, queue.length)
}

export type FxKind = 'correct' | 'lit' | 'profit' | 'buy' | 'mission' | 'unlock' | 'test'

/** Ask for a celebration; the ember layer finds where on screen it belongs. */
export function fx(kind: FxKind, detail?: string) {
  window.dispatchEvent(new CustomEvent('candle-fx', { detail: { kind, detail } }))
}
