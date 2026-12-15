import { useEffect, useRef, useState } from 'react'

const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A number that glides to its new value instead of jumping, and glows softly
 * green or red for a moment to show which way it went.
 */
export function Glide({ value, format, className = '', ms = 650, tint = true }: { value: number; format: (v: number) => string; className?: string; ms?: number; tint?: boolean }) {
  const [shown, setShown] = useState(value)
  const [dir, setDir] = useState<'' | 'up' | 'down'>('')
  const cur = useRef(value)
  const raf = useRef(0)
  const timer = useRef(0)

  useEffect(() => {
    const from = cur.current
    const to = value
    if (from === to || !Number.isFinite(to)) return
    cancelAnimationFrame(raf.current)
    if (tint) {
      setDir(to > from ? 'up' : 'down')
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setDir(''), ms + 500)
    }
    if (reduce || !Number.isFinite(from)) {
      cur.current = to
      setShown(to)
      return
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      const e = 1 - (1 - k) ** 3
      const v = from + (to - from) * e
      cur.current = v
      setShown(v)
      if (k < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return <span className={`num glide ${dir ? `glide-${dir}` : ''} ${className}`}>{format(shown)}</span>
}

/**
 * A price or amount that rolls like an odometer: each digit slides up or down to
 * its new value. It takes a new value about once a second, so the number keeps
 * moving gently instead of flickering or jumping, and glows green or red briefly
 * to show the direction.
 */
export function Roll({ value, format, className = '', every = 1600, tint = true }: { value: number; format: (v: number) => string; className?: string; every?: number; tint?: boolean }) {
  const [shown, setShown] = useState(value)
  const [dir, setDir] = useState<'' | 'up' | 'down'>('')
  const latest = useRef(value)
  const lastAt = useRef(0)
  const pending = useRef(0)
  const fade = useRef(0)
  const shownRef = useRef(value)
  latest.current = value

  useEffect(() => {
    const apply = () => {
      pending.current = 0
      const v = latest.current
      if (v === shownRef.current) return
      if (tint) {
        setDir(v > shownRef.current ? 'up' : 'down')
        window.clearTimeout(fade.current)
        fade.current = window.setTimeout(() => setDir(''), 1400)
      }
      shownRef.current = v
      lastAt.current = performance.now()
      setShown(v)
    }
    if (value === shownRef.current || pending.current) return
    const wait = every - (performance.now() - lastAt.current)
    if (wait <= 0) apply()
    else pending.current = window.setTimeout(apply, wait)
  }, [value, every, tint])

  useEffect(
    () => () => {
      window.clearTimeout(pending.current)
      window.clearTimeout(fade.current)
    },
    [],
  )

  const text = format(shown)
  const n = text.length
  return (
    <span className={`num roll ${dir ? `glide-${dir}` : ''} ${className}`} aria-label={text}>
      {text.split('').map((ch, i) =>
        ch >= '0' && ch <= '9' ? (
          // Keyed from the right, so a digit keeps its column when the number grows ($999 → $1,000).
          <span key={`d${n - i}`} className="roll-col" aria-hidden>
            <span className="roll-strip" style={{ transform: `translateY(-${+ch * 10}%)` }}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={`c${n - i}${ch}`} className="roll-ch" aria-hidden>
            {ch}
          </span>
        ),
      )}
    </span>
  )
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
