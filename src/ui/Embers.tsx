import { useEffect, useRef } from 'react'
import { store } from '../engine/store'
import { burstAt, takeBursts, type FxKind, type Tone } from '../fx/embers'

// The room is lit by candles: warm embers drift up behind everything (more of
// them as you learn), and bright bursts fly out when something good happens.
const TONES: Record<Tone, [number, number, number][]> = {
  flame: [
    [255, 200, 110],
    [255, 162, 74],
    [255, 120, 70],
  ],
  mint: [
    [140, 255, 205],
    [69, 230, 168],
    [255, 230, 150],
  ],
  rose: [
    [255, 120, 150],
    [255, 79, 123],
  ],
  lilac: [
    [210, 200, 255],
    [180, 165, 255],
    [255, 210, 140],
  ],
  gold: [
    [255, 236, 160],
    [255, 201, 77],
    [255, 162, 74],
  ],
}

interface P {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  life: number
  max: number
  c: [number, number, number]
  seed: number
  burst: boolean
}

const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function Embers() {
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const bc = back.current!
    const fc = front.current!
    const bx = bc.getContext('2d')!
    const fxc = fc.getContext('2d')!
    let w = 0
    let h = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const size = () => {
      w = window.innerWidth
      h = window.innerHeight
      for (const c of [bc, fc]) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      }
      bx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fxc.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    window.addEventListener('resize', size)

    const ambient: P[] = []
    const sparks: P[] = []
    const spawnAmbient = (anywhere: boolean): P => {
      const warm = Math.random()
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 10,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(0.12 + Math.random() * 0.38),
        r: 0.6 + Math.random() * 1.6,
        life: 0,
        max: 600 + Math.random() * 900,
        c: warm > 0.85 ? [255, 210, 150] : warm > 0.3 ? [255, 162, 74] : [255, 120, 80],
        seed: Math.random() * 1000,
        burst: false,
      }
    }

    // Find where a celebration belongs on screen.
    const onFx = (e: Event) => {
      const { kind, detail } = (e as CustomEvent<{ kind: FxKind; detail?: string }>).detail
      const q = (sel: string) => document.querySelector(sel)
      if (kind === 'correct') burstAt(q('.option.right') ?? q('.goal.met') ?? q('.why') ?? q('.board-done'), 'mint', 34, 1.1)
      else if (kind === 'mission') burstAt(q('.goal.met') ?? q('.mission-done') ?? q('.teacher'), 'gold', 40, 1.2)
      else if (kind === 'lit') {
        const el = (detail && q(`[data-lesson="${detail}"]`)) || q('.logo')
        burstAt(el, 'flame', 60, 1.6)
        burstAt(q('.celebrate'), 'gold', 50, 1.4)
      } else if (kind === 'profit') burstAt(q('[data-guide="pocket"]'), 'mint', 40, 1.2)
      else if (kind === 'buy') burstAt(q('[data-guide="t-place-plan"]') ?? q('[data-guide="t-buy"]'), 'flame', 18, 0.8)
      else if (kind === 'unlock') burstAt((detail && q(`[data-chapter="${detail}"]`)) || q('.logo'), detail ? 'gold' : 'lilac', detail ? 70 : 40, detail ? 1.5 : 1.2)
      else if (kind === 'test') burstAt(q('.report-score'), 'gold', 70, 1.6)
    }
    window.addEventListener('candle-fx', onFx)

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(3, (now - last) / 16.7)
      last = now

      // Ambient embers: the more you have learned, the warmer the room.
      const want = reduced ? 0 : Math.round(22 + 46 * store.overall())
      while (ambient.length < want) ambient.push(spawnAmbient(ambient.length < want / 2 && now < 4000))
      if (ambient.length > want) ambient.length = want
      bx.clearRect(0, 0, w, h)
      bx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < ambient.length; i++) {
        const p = ambient[i]
        p.life += dt
        p.x += (p.vx + Math.sin((p.life + p.seed) / 90) * 0.18) * dt
        p.y += p.vy * dt
        if (p.y < -12 || p.life > p.max) {
          ambient[i] = spawnAmbient(false)
          continue
        }
        const fade = Math.min(1, p.life / 120) * Math.min(1, (p.max - p.life) / 160) * (0.55 + 0.45 * Math.sin((p.life + p.seed) / 22))
        const [r, g, b] = p.c
        bx.fillStyle = `rgba(${r},${g},${b},${0.07 * fade})`
        bx.beginPath()
        bx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2)
        bx.fill()
        bx.fillStyle = `rgba(${r},${g},${b},${0.55 * fade})`
        bx.beginPath()
        bx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        bx.fill()
      }

      // Celebration bursts.
      for (const b of takeBursts()) {
        const cols = TONES[b.tone]
        const n = reduced ? Math.min(8, b.n) : b.n
        for (let k = 0; k < n; k++) {
          const a = Math.random() * Math.PI * 2
          const sp = (1.2 + Math.random() * 3.4) * b.power
          sparks.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 1.2 * b.power,
            r: 1.2 + Math.random() * 2.2,
            life: 0,
            max: 45 + Math.random() * 45,
            c: cols[k % cols.length],
            seed: Math.random() * 100,
            burst: true,
          })
        }
      }
      fxc.clearRect(0, 0, w, h)
      if (sparks.length) {
        fxc.globalCompositeOperation = 'lighter'
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i]
          p.life += dt
          p.vx *= Math.pow(0.95, dt)
          p.vy = p.vy * Math.pow(0.95, dt) - 0.035 * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          if (p.life > p.max) {
            sparks.splice(i, 1)
            continue
          }
          const f = 1 - p.life / p.max
          const [r, g, b] = p.c
          fxc.fillStyle = `rgba(${r},${g},${b},${0.18 * f})`
          fxc.beginPath()
          fxc.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2)
          fxc.fill()
          fxc.fillStyle = `rgba(${r},${g},${b},${0.95 * f})`
          fxc.beginPath()
          fxc.arc(p.x, p.y, p.r * (0.6 + f * 0.6), 0, Math.PI * 2)
          fxc.fill()
        }
      }
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      window.removeEventListener('candle-fx', onFx)
    }
  }, [])

  return (
    <>
      <canvas ref={back} className="embers-back" aria-hidden />
      <canvas ref={front} className="embers-front" aria-hidden />
    </>
  )
}
