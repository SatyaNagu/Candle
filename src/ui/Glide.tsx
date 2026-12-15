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
 * A price or amount that stays still while the market wiggles: it shows a new
 * value at most once every `every` ms, as one soft step (no rolling digits),
 * with a brief green or red glow for the direction.
 */
export function Calm({ value, format, className = '', every = 2000, tint = true }: { value: number; format: (v: number) => string; className?: string; every?: number; tint?: boolean }) {
  const [shown, setShown] = useState(value)
  const [dir, setDir] = useState<'' | 'up' | 'down'>('')
  const [beat, setBeat] = useState(0)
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
        fade.current = window.setTimeout(() => setDir(''), 1100)
      }
      shownRef.current = v
      lastAt.current = performance.now()
      setShown(v)
      setBeat((b) => b + 1)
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

  return (
    <span key={beat} className={`num calm ${beat ? 'calm-step' : ''} ${dir ? `glide-${dir}` : ''} ${className}`}>
      {format(shown)}
    </span>
  )
}
