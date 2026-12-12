import { useEffect, useState } from 'react'
import { store, useStore } from '../engine/store'

interface Spot {
  n: number
  x: number
  y: number
  w: number
  h: number
}

// Hint 2: glowing rings and arrows that point at exactly what to use.
export function GuideOverlay() {
  useStore('ui')
  const g = store.guide()
  const ids = g?.spot ?? []
  const key = ids.join('|')
  const [spots, setSpots] = useState<Spot[]>([])

  useEffect(() => {
    if (!ids.length) {
      setSpots([])
      return
    }
    let raf = 0
    const measure = () => {
      const out: Spot[] = []
      ids.forEach((id, n) => {
        const el = document.querySelector(`[data-guide="${id}"]`) as HTMLElement | null
        if (!el) return
        const r = el.getBoundingClientRect()
        if (!r.width || !r.height) return
        out.push({ n: n + 1, x: r.left, y: r.top, w: r.width, h: r.height })
      })
      setSpots((old) => (JSON.stringify(old) === JSON.stringify(out) ? old : out))
      raf = window.setTimeout(measure, 250) as unknown as number
    }
    measure()
    return () => window.clearTimeout(raf)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!spots.length) return null
  return (
    <div className="guide-layer" aria-hidden>
      {spots.map((s) => {
        const pad = 6
        const big = s.w > 300 || s.h > 200
        return (
          <div key={s.n} className={`guide-ring ${big ? 'big' : ''}`} style={{ left: s.x - pad, top: s.y - pad, width: s.w + pad * 2, height: s.h + pad * 2 }}>
            {spots.length > 1 && <span className="guide-n">{s.n}</span>}
            {!big && <span className="guide-arrow">👆</span>}
          </div>
        )
      })}
    </div>
  )
}
