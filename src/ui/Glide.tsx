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
