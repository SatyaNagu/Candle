import { useEffect, useMemo, useRef, useState } from 'react'
import { tone, toneA } from '../../theme'
import type { Candle } from '../../engine/market'
import { sma, rsi as rsiOf, levels as findLevels, trend as fitTrend } from './indicators'
import { axisPrice, price as fmtPrice, pct } from '../../engine/format'
import type { Focus } from '../../lessons/types'

export interface ChartLine {
  id: string
  price: number
  tone: 'up' | 'down' | 'lilac' | 'flame' | 'quiet'
  label: string
  drag?: boolean
  dashed?: boolean
  guide?: string
  ghost?: boolean
}

export interface ChartHandle {
  id: 'stop' | 'tp'
  label: string
  guide: string
}

export interface ChartProps {
  candles: Candle[]
  version: number
  zoom?: number
  mode: 'line' | 'candles'
  volume?: boolean
  ma?: number[]
  rsi?: boolean
  levels?: boolean
  focus?: Focus | null
  lines?: ChartLine[]
  band?: [number, number] | null
  highlight?: number[]
  selected?: number | null
  live?: boolean
  quote?: { bid: number; ask: number } | null
  label?: (c: Candle, i: number) => string
  entry?: { price: number; handles: ChartHandle[] } | null
  probe?: { price: number; label: string } | null
  /** Shaded risk and reward areas for a planned trade. */
  zones?: { from: number; to: number; tone: 'up' | 'down' }[]
  onPick?: (i: number) => void
  onDrag?: (id: string, price: number, end: boolean, outside: boolean) => void
  onZoom?: (delta: number) => void
}

const lineTone = (t: ChartLine['tone']) => tone(t === 'up' ? 'mint' : t === 'down' ? 'rose' : t)
// Refreshed from the palette at the start of every drawing.
let UP = tone('mint')
let DOWN = tone('rose')
let MA_COLORS = [tone('violet'), tone('sky')]

interface Geom {
  left: number
  right: number
  top: number
  bottom: number
  first: number
  slot: number
  lo: number
  hi: number
  y: (p: number) => number
  p: (y: number) => number
  x: (i: number) => number
}

export function ChartCanvas(props: ChartProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const geom = useRef<Geom | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [hover, setHover] = useState<number | null>(null)
  const [pills, setPills] = useState<Record<string, number>>({})
  const drag = useRef<{ id: string; pointer: number } | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  // A ring ripples out from the price tip each time a new candle begins.
  const [ripple, setRipple] = useState(0)
  const lastLen = useRef(props.candles.length)
  useEffect(() => {
    const n = props.candles.length
    if (n > lastLen.current && props.live && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t0 = performance.now()
      let raf = 0
      const tick = (now: number) => {
        const p = (now - t0) / 900
        setRipple(p >= 1 ? 0 : p)
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      lastLen.current = n
      return () => cancelAnimationFrame(raf)
    }
    lastLen.current = n
  }, [props.candles.length, props.live])

  useEffect(() => {
    const el = wrap.current!
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])

  const closes = useMemo(() => props.candles.map((c) => c.c), [props.candles, props.version]) // eslint-disable-line react-hooks/exhaustive-deps
  const maLines = useMemo(() => (props.ma ?? []).map((n) => sma(closes, n)), [closes, props.ma])
  const rsiLine = useMemo(() => (props.rsi ? rsiOf(closes) : null), [closes, props.rsi])

  // Draw whenever anything visible changes.
  useEffect(() => {
    const cv = canvas.current
    if (!cv || !size.w || !size.h) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (cv.width !== Math.round(size.w * dpr) || cv.height !== Math.round(size.h * dpr)) {
      cv.width = Math.round(size.w * dpr)
      cv.height = Math.round(size.h * dpr)
    }
    const ctx = cv.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size.w, size.h)
    const g = draw(ctx, size.w, size.h, props, closes, maLines, rsiLine, hover, ripple)
    geom.current = g
    if (!g) return
    const next: Record<string, number> = {}
    for (const l of props.lines ?? []) next[l.id] = Math.round(g.y(l.price))
    if (props.entry) next.__entry = Math.round(g.y(props.entry.price))
    if (props.probe) next.__probe = Math.round(g.y(props.probe.price))
    setPills((old) => {
      const keys = Object.keys(next)
      if (keys.length === Object.keys(old).length && keys.every((k) => Math.abs(old[k] - next[k]) < 1)) return old
      return next
    })
  })

  const local = (e: { clientX: number; clientY: number }) => {
    const r = wrap.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const startDrag = (id: string) => (e: React.PointerEvent) => {
    if (!props.onDrag) return
    e.preventDefault()
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { id, pointer: e.pointerId }
    setDragging(id)
  }

  const moveDrag = (e: React.PointerEvent) => {
    const d = drag.current
    const g = geom.current
    if (!d || !g) return
    const { y } = local(e)
    props.onDrag?.(d.id, Math.max(g.lo * 0.5, g.p(y)), false, false)
  }

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    const g = geom.current
    if (!d || !g) return
    const { y } = local(e)
    const outside = y < g.top - 24 || y > g.bottom + 24
    drag.current = null
    setDragging(null)
    props.onDrag?.(d.id, Math.max(g.lo * 0.5, g.p(y)), true, outside)
  }

  const onMove = (e: React.PointerEvent) => {
    if (drag.current) return moveDrag(e)
    const g = geom.current
    if (!g) return
    const { x } = local(e)
    const i = Math.floor((x - g.left) / g.slot) + g.first
    setHover(i >= g.first && i < props.candles.length && x < g.right ? i : null)
  }

  const onClick = (e: React.MouseEvent) => {
    const g = geom.current
    if (!g) return
    const { x, y } = local(e)
    if (props.probe && props.onDrag && y >= g.top && y <= g.bottom) {
      props.onDrag('__probe', g.p(y), true, false)
      return
    }
    if (props.onPick) {
      const i = Math.floor((x - g.left) / g.slot) + g.first
      if (i >= g.first && i < props.candles.length) props.onPick(i)
    }
  }

  const hc = hover !== null ? props.candles[hover] : null
  const prevC = hover !== null && hover > 0 ? props.candles[hover - 1] : null
  const g = geom.current

  return (
    <div
      ref={wrap}
      className={`chart ${props.onPick ? 'pickable' : ''} ${props.probe ? 'probing' : ''}`}
      onPointerMove={onMove}
      onPointerUp={endDrag}
      onPointerLeave={() => !drag.current && setHover(null)}
      onClick={onClick}
      onWheel={(e) => props.onZoom?.(Math.sign(e.deltaY))}
    >
      <canvas ref={canvas} style={{ width: '100%', height: '100%' }} />
      {hc && (
        <div className="chart-hover">
          <b>{props.label?.(hc, hover!) ?? ''}</b> opened {fmtPrice(hc.o)}, closed {fmtPrice(hc.c)}{' '}
          <span className={hc.c >= hc.o ? 'up' : 'down'}>({pct(hc.c / hc.o - 1, 1)})</span> · high {fmtPrice(hc.h)} · low {fmtPrice(hc.l)}
          {prevC && Math.abs(hc.o / prevC.c - 1) > 0.012 && <span className="gap-tag"> · opened with a gap</span>}
          {hc.pins?.map((p, k) => (
            <div key={k} className={`pin-text ${p.mood > 0 ? 'up' : p.mood < 0 ? 'down' : ''}`}>
              📰 {p.text}
            </div>
          ))}
        </div>
      )}
      {g &&
        (props.lines ?? []).map((l) =>
          pills[l.id] === undefined ? null : (
            <div
              key={l.id}
              data-guide={l.guide}
              className={`line-pill tone-${l.tone} ${l.drag ? 'drag' : ''} ${l.ghost ? 'ghost' : ''} ${dragging === l.id ? 'dragging' : ''}`}
              style={{ top: pills[l.id], right: size.w - g.right + 8 }}
              onPointerDown={l.drag ? startDrag(l.id) : undefined}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onClick={(e) => e.stopPropagation()}
            >
              {l.drag && <span className="grip" aria-hidden />}
              {l.label} <b>{fmtPrice(l.price)}</b>
              {dragging === l.id && l.drag && <span className="drag-out">drag off the chart to remove</span>}
            </div>
          ),
        )}
      {g && props.entry && pills.__entry !== undefined && (
        <div className="entry-handles" style={{ top: pills.__entry, left: g.left + 10 }}>
          {props.entry.handles.map((h) => (
            <button
              key={h.id}
              data-guide={h.guide}
              className={`handle handle-${h.id}`}
              onPointerDown={startDrag('new-' + h.id)}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onClick={(e) => e.stopPropagation()}
              title={h.label}
            >
              {h.id === 'stop' ? '🛡' : '🎯'} {h.label} {h.id === 'stop' ? '↓' : '↑'}
            </button>
          ))}
        </div>
      )}
      {g && props.probe && pills.__probe !== undefined && (
        <div
          className={`line-pill tone-flame drag probe ${dragging === '__probe' ? 'dragging' : ''}`}
          style={{ top: pills.__probe, right: size.w - g.right + 8 }}
          onPointerDown={startDrag('__probe')}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onClick={(e) => e.stopPropagation()}
        >
          <span className="grip" aria-hidden />
          {props.probe.label} <b>{fmtPrice(props.probe.price)}</b>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────── drawing ───────────────────────────────

function draw(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  p: ChartProps,
  closes: number[],
  maLines: (number | null)[][],
  rsiLine: (number | null)[] | null,
  hover: number | null,
  ripple = 0,
): Geom | null {
  const all = p.candles
  if (!all.length) return null
  const zoom = Math.max(16, Math.min(all.length, p.zoom ?? 64))
  const first = Math.max(0, all.length - zoom)
  const vis = all.slice(first)
  const left = 10
  const right = W - 66
  const top = 18
  const rsiH = p.rsi ? Math.max(48, (H - 40) * 0.2) : 0
  const bottom = H - 26 - (rsiH ? rsiH + 10 : 0)
  const slot = (right - left) / (vis.length + 3)

  let lo = Infinity
  let hi = -Infinity
  for (const c of vis) {
  UP = tone('mint')
  DOWN = tone('rose')
  MA_COLORS = [tone('violet'), tone('sky')]
    if (c.l < lo) lo = c.l
    if (c.h > hi) hi = c.h
  }
  const extra = [...(p.lines ?? []).map((l) => l.price), ...(p.band ?? []), ...(p.probe ? [p.probe.price] : []), ...(p.zones ?? []).flatMap((z) => [z.from, z.to])]
  for (const v of extra) {
    if (v < lo && v > lo * 0.7) lo = v
    if (v > hi && v < hi * 1.4) hi = v
  }
  const pad = (hi - lo) * 0.09 || hi * 0.02
  lo -= pad
  hi += pad
  const y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top)
  const pr = (yy: number) => lo + ((bottom - yy) / (bottom - top)) * (hi - lo)
  const x = (i: number) => left + (i - first + 0.5) * slot
  const g: Geom = { left, right, top, bottom, first, slot, lo, hi, y, p: pr, x }
  const last = all[all.length - 1]
  const upDay = last.c >= (all[all.length - 2]?.c ?? last.o)

  // Grid and price axis.
  ctx.font = '500 11px "Figtree Variable", system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  const ticks = 5
  for (let k = 0; k <= ticks; k++) {
    const v = lo + ((hi - lo) * k) / ticks
    const yy = y(v)
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(left, Math.round(yy) + 0.5)
    ctx.lineTo(right, Math.round(yy) + 0.5)
    ctx.stroke()
    ctx.fillStyle = toneA('quiet', 0.7)
    ctx.textAlign = 'left'
    ctx.fillText(axisPrice(v, hi - lo), right + 10, yy)
  }

  // Date labels.
  if (p.label) {
    ctx.textAlign = 'center'
    ctx.fillStyle = toneA('quiet', 0.6)
    const every = Math.max(1, Math.round(90 / slot))
    for (let i = first; i < all.length; i++) {
      if ((all.length - 1 - i) % every !== 0) continue
      ctx.fillText(p.label(all[i], i), x(i), bottom + 15)
    }
  }

  // Band (hint area).
  if (p.band) {
    const [a, b] = p.band
    ctx.fillStyle = toneA('flame', 0.12)
    ctx.fillRect(left, y(b), right - left, y(a) - y(b))
    ctx.strokeStyle = toneA('flame', 0.5)
    ctx.setLineDash([3, 4])
    ctx.strokeRect(left + 0.5, y(b) + 0.5, right - left, y(a) - y(b))
    ctx.setLineDash([])
  }

  // A planned trade: red where you'd lose, green where you'd win.
  for (const z of p.zones ?? []) {
    const x0 = x(Math.max(first, all.length - 14))
    const ya = y(Math.max(z.from, z.to))
    const yb = y(Math.min(z.from, z.to))
    ctx.fillStyle = z.tone === 'up' ? toneA('mint', 0.13) : toneA('rose', 0.15)
    ctx.fillRect(x0, ya, right - x0, yb - ya)
    ctx.fillStyle = z.tone === 'up' ? toneA('mint', 0.55) : toneA('rose', 0.6)
    ctx.fillRect(x0, ya, 2, yb - ya)
  }

  // Volume.
  if (p.volume) {
    let vmax = 0
    for (const c of vis) vmax = Math.max(vmax, c.v)
    const vh = (bottom - top) * 0.18
    let biggest = -1
    if (p.focus === 'volume') {
      let bv = -1
      for (let i = first; i < all.length; i++) if (all[i].v > bv) ((bv = all[i].v), (biggest = i))
    }
    for (let i = first; i < all.length; i++) {
      const c = all[i]
      const h = vmax ? (c.v / vmax) * vh : 0
      const up = c.c >= c.o
      ctx.fillStyle = i === biggest ? toneA('flame', 0.85) : up ? toneA('mint', 0.22) : toneA('rose', 0.22)
      ctx.fillRect(x(i) - slot * 0.32, bottom - h, slot * 0.64, h)
    }
  }

  // Highlights and selection behind the candles.
  for (const i of p.highlight ?? []) {
    if (i < first) continue
    ctx.fillStyle = toneA('flame', 0.13)
    ctx.fillRect(x(i) - slot * 0.6, top, slot * 1.2, bottom - top)
  }
  if (p.selected !== null && p.selected !== undefined && p.selected >= first) {
    ctx.strokeStyle = tone('flame')
    ctx.lineWidth = 2
    ctx.strokeRect(x(p.selected) - slot * 0.62, top + 2, slot * 1.24, bottom - top - 4)
  }
  if (hover !== null && hover >= first) {
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.fillRect(x(hover) - slot / 2, top, slot, bottom - top)
  }

  // Price.
  if (p.mode === 'candles') {
    const bw = Math.max(1.5, slot * 0.62)
    for (let i = first; i < all.length; i++) {
      const c = all[i]
      const up = c.c >= c.o
      const col = up ? UP : DOWN
      const xx = x(i)
      ctx.strokeStyle = col
      ctx.lineWidth = Math.max(1, Math.min(1.6, slot * 0.12))
      ctx.beginPath()
      ctx.moveTo(xx, y(c.h))
      ctx.lineTo(xx, y(c.l))
      ctx.stroke()
      const yo = y(c.o)
      const yc = y(c.c)
      const h = Math.max(1, Math.abs(yc - yo))
      ctx.fillStyle = col
      ctx.globalAlpha = i === all.length - 1 && p.live ? 0.85 : 1
      roundRect(ctx, xx - bw / 2, Math.min(yo, yc), bw, h, Math.min(2, bw / 4))
      ctx.fill()
      ctx.globalAlpha = 1
    }
  } else {
    const col = closes[closes.length - 1] >= closes[first] ? UP : DOWN
    const grad = ctx.createLinearGradient(0, top, 0, bottom)
    grad.addColorStop(0, col === UP ? toneA('mint', 0.26) : toneA('rose', 0.26))
    grad.addColorStop(1, toneA('bg', 0))
    ctx.beginPath()
    for (let i = first; i < all.length; i++) {
      const xx = x(i)
      const yy = y(all[i].c)
      if (i === first) ctx.moveTo(xx, yy)
      else ctx.lineTo(xx, yy)
    }
    ctx.strokeStyle = col
    ctx.lineWidth = 2.4
    ctx.lineJoin = 'round'
    ctx.shadowColor = col
    ctx.shadowBlur = 14
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.lineTo(x(all.length - 1), bottom)
    ctx.lineTo(x(first), bottom)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()
  }

  // Moving averages.
  maLines.forEach((line, k) => {
    ctx.strokeStyle = MA_COLORS[k % MA_COLORS.length]
    ctx.lineWidth = 1.6
    ctx.globalAlpha = p.focus === 'ma' ? 1 : 0.8
    ctx.beginPath()
    let started = false
    for (let i = first; i < all.length; i++) {
      const v = line[i]
      if (v === null) continue
      if (!started) {
        ctx.moveTo(x(i), y(v))
        started = true
      } else ctx.lineTo(x(i), y(v))
    }
    ctx.stroke()
    ctx.globalAlpha = 1
  })

  // Floors and ceilings found automatically.
  if (p.levels || p.focus === 'levels') {
    const lv = findLevels(vis, last.c)
    const drawLevel = (v: number | null, col: string, text: string) => {
      if (v === null || v < lo || v > hi) return
      ctx.strokeStyle = col
      ctx.lineWidth = 1.4
      ctx.setLineDash([7, 5])
      ctx.beginPath()
      ctx.moveTo(left, y(v))
      ctx.lineTo(right, y(v))
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = col
      ctx.textAlign = 'left'
      ctx.font = '600 11px "Figtree Variable", system-ui, sans-serif'
      ctx.fillText(text, left + 6, y(v) - 9)
    }
    drawLevel(lv.support, toneA('mint', 0.8), 'Floor (support)')
    drawLevel(lv.resistance, toneA('rose', 0.8), 'Ceiling (resistance)')
  }

  // Wick's lesson drawings on the live chart.
  if (p.focus) drawFocus(ctx, p.focus, all, first, g, closes)

  // Horizontal lines (orders, marks, hints).
  for (const l of p.lines ?? []) {
    const yy = y(l.price)
    if (yy < top - 2 || yy > bottom + 2) continue
    ctx.strokeStyle = lineTone(l.tone)
    ctx.globalAlpha = l.ghost ? 0.9 : 0.85
    ctx.lineWidth = l.ghost ? 2 : 1.4
    ctx.setLineDash(l.dashed || l.ghost ? [6, 5] : [])
    ctx.beginPath()
    ctx.moveTo(left, Math.round(yy) + 0.5)
    ctx.lineTo(right, Math.round(yy) + 0.5)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }
  if (p.entry) {
    const yy = y(p.entry.price)
    ctx.strokeStyle = tone('lilac')
    ctx.lineWidth = 1.4
    ctx.setLineDash([2, 4])
    ctx.beginPath()
    ctx.moveTo(left, yy)
    ctx.lineTo(right, yy)
    ctx.stroke()
    ctx.setLineDash([])
  }
  if (p.probe) {
    const yy = y(p.probe.price)
    ctx.strokeStyle = tone('flame')
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(left, yy)
    ctx.lineTo(right, yy)
    ctx.stroke()
  }

  // News pins.
  ctx.textAlign = 'center'
  for (let i = first; i < all.length; i++) {
    const c = all[i]
    if (!c.pins?.length) continue
    const xx = x(i)
    const yy = Math.max(top + 8, y(c.h) - 12)
    const mood = c.pins[c.pins.length - 1].mood
    ctx.fillStyle = mood > 0 ? toneA('mint', 0.95) : mood < 0 ? toneA('rose', 0.95) : toneA('gold', 0.95)
    ctx.beginPath()
    ctx.arc(xx, yy, p.focus === 'news' ? 6 : 4.5, 0, Math.PI * 2)
    ctx.fill()
    if (p.focus === 'news') {
      ctx.strokeStyle = toneA('flame', 0.9)
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(xx, yy, 10, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  // Price tag and live tip.
  const tip = last.c
  const ty = y(tip)
  const tagCol = upDay ? UP : DOWN
  if (p.live) {
    const tx = x(all.length - 1)
    const glow = ctx.createRadialGradient(tx, ty, 0, tx, ty, 18)
    glow.addColorStop(0, toneA('flame', 0.55))
    glow.addColorStop(1, toneA('flame', 0))
    ctx.fillStyle = glow
    ctx.fillRect(tx - 18, ty - 18, 36, 36)
    ctx.fillStyle = tone('flame-hi')
    ctx.beginPath()
    ctx.arc(tx, ty, 3.2, 0, Math.PI * 2)
    ctx.fill()
    if (ripple > 0) {
      ctx.strokeStyle = toneA('flame-hi', 0.8 * (1 - ripple))
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(tx, ty, 4 + 26 * ripple, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(tx + 6, ty)
    ctx.lineTo(right, ty)
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.fillStyle = tagCol
  roundRect(ctx, right + 4, ty - 10, 60, 20, 6)
  ctx.fill()
  ctx.fillStyle = tone('bg-deep')
  ctx.textAlign = 'left'
  ctx.font = '700 11px "Figtree Variable", system-ui, sans-serif'
  ctx.fillText(axisPrice(tip, hi - lo), right + 9, ty + 0.5)
  if (p.quote && p.focus === 'spread') {
    ctx.font = '600 10px "Figtree Variable", system-ui, sans-serif'
    ctx.fillStyle = UP
    ctx.fillText('ask ' + axisPrice(p.quote.ask, hi - lo), right + 6, ty - 22)
    ctx.fillStyle = DOWN
    ctx.fillText('bid ' + axisPrice(p.quote.bid, hi - lo), right + 6, ty + 22)
  }

  // RSI pane.
  if (rsiLine) {
    const rt = bottom + 26
    const rb = rt + rsiH - 6
    const ry = (v: number) => rb - (v / 100) * (rb - rt)
    ctx.fillStyle = 'rgba(255,255,255,0.025)'
    ctx.fillRect(left, rt, right - left, rb - rt)
    ctx.fillStyle = toneA('rose', 0.08)
    ctx.fillRect(left, ry(100), right - left, ry(70) - ry(100))
    ctx.fillStyle = toneA('mint', 0.08)
    ctx.fillRect(left, ry(30), right - left, ry(0) - ry(30))
    ctx.strokeStyle = toneA('quiet', 0.25)
    ctx.setLineDash([3, 4])
    for (const v of [30, 70]) {
      ctx.beginPath()
      ctx.moveTo(left, ry(v))
      ctx.lineTo(right, ry(v))
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.strokeStyle = p.focus === 'rsi' ? tone('flame') : tone('lilac-hi')
    ctx.lineWidth = 1.5
    ctx.beginPath()
    let started = false
    for (let i = first; i < all.length; i++) {
      const v = rsiLine[i]
      if (v === null) continue
      if (!started) {
        ctx.moveTo(x(i), ry(v))
        started = true
      } else ctx.lineTo(x(i), ry(v))
    }
    ctx.stroke()
    const lastR = rsiLine[rsiLine.length - 1]
    ctx.fillStyle = toneA('quiet', 0.8)
    ctx.textAlign = 'left'
    ctx.font = '600 10px "Figtree Variable", system-ui, sans-serif'
    ctx.fillText(`RSI ${lastR === null ? '–' : Math.round(lastR)}`, right + 10, ry(50))
    ctx.fillText('70', right + 10, ry(70))
    ctx.fillText('30', right + 10, ry(30))
  }
  return g
}

function drawFocus(ctx: CanvasRenderingContext2D, focus: Focus, all: Candle[], first: number, g: Geom, closes: number[]) {
  const { x, y, left, right } = g
  ctx.font = '700 12px "Figtree Variable", system-ui, sans-serif'
  const label = (text: string, xx: number, yy: number, col = tone('flame'), align: CanvasTextAlign = 'left') => {
    ctx.textAlign = align
    const w = ctx.measureText(text).width + 14
    const bx = align === 'left' ? xx : align === 'right' ? xx - w : xx - w / 2
    ctx.fillStyle = toneA('bg-deep', 0.92)
    roundRect(ctx, bx, yy - 11, w, 22, 8)
    ctx.fill()
    ctx.strokeStyle = col
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = col
    ctx.fillText(text, align === 'left' ? xx + 7 : align === 'right' ? xx - 7 : xx, yy + 0.5)
  }
  if (focus === 'candle' || focus === 'price') {
    const i = focus === 'candle' ? all.length - 2 : all.length - 1
    const c = all[i]
    if (!c) return
    const xx = x(i)
    ctx.strokeStyle = tone('flame')
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(xx, y((c.h + c.l) / 2), Math.max(16, (y(c.l) - y(c.h)) / 2 + 10), 0, Math.PI * 2)
    ctx.stroke()
    if (focus === 'candle') {
      label(`high ${axisPrice(c.h, g.hi - g.lo)}`, xx - 26, y(c.h) - 8, tone('flame'), 'right')
      label(`${c.c >= c.o ? 'open' : 'close'}`, xx + 26, y(Math.max(c.o, c.c)), tone('flame'))
      label(`${c.c >= c.o ? 'close' : 'open'}`, xx + 26, y(Math.min(c.o, c.c)), tone('flame'))
      label(`low ${axisPrice(c.l, g.hi - g.lo)}`, xx - 26, y(c.l) + 8, tone('flame'), 'right')
    } else label('price right now', xx - 26, y(c.c) - 28, tone('flame'), 'right')
  } else if (focus === 'wick') {
    let best = -1
    let bestR = 0
    for (let i = first; i < all.length - 1; i++) {
      const c = all[i]
      const range = c.h - c.l
      if (!range) continue
      const wick = Math.max(c.h - Math.max(c.o, c.c), Math.min(c.o, c.c) - c.l)
      if (wick / range > bestR) ((bestR = wick / range), (best = i))
    }
    if (best >= 0) {
      const c = all[best]
      const lower = Math.min(c.o, c.c) - c.l > c.h - Math.max(c.o, c.c)
      ctx.strokeStyle = tone('flame')
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(x(best), y(lower ? c.l : c.h), 12, 0, Math.PI * 2)
      ctx.stroke()
      label(lower ? 'long wick below: buyers pushed back up' : 'long wick above: sellers pushed back down', x(best) + 18, y(lower ? c.l : c.h))
    }
  } else if (focus === 'trend') {
    const n = Math.min(30, closes.length)
    const seg = closes.slice(-n)
    const tr = fitTrend(seg)
    const i0 = all.length - n
    const col = tr.dir === 'up' ? tone('mint') : tr.dir === 'down' ? tone('rose') : tone('flame')
    ctx.strokeStyle = col
    ctx.lineWidth = 2.5
    ctx.setLineDash([10, 6])
    ctx.beginPath()
    ctx.moveTo(x(i0), y(tr.a))
    ctx.lineTo(x(all.length - 1), y(tr.a + tr.b * (n - 1)))
    ctx.stroke()
    ctx.setLineDash([])
    label(tr.dir === 'up' ? 'Uptrend ↗' : tr.dir === 'down' ? 'Downtrend ↘' : 'Sideways ↔', x(i0), y(tr.a) - 22, col)
  } else if (focus === 'gap') {
    for (let i = all.length - 1; i > Math.max(first, 1); i--) {
      const gp = all[i].o / all[i - 1].c - 1
      if (Math.abs(gp) > 0.01) {
        const a = all[i - 1].c
        const b = all[i].o
        ctx.fillStyle = toneA('flame', 0.18)
        ctx.fillRect(x(i - 1), y(Math.max(a, b)), x(i) - x(i - 1), Math.abs(y(a) - y(b)))
        label(`gap ${pct(gp, 1)}`, x(i) + 10, y((a + b) / 2))
        return
      }
    }
  } else if (focus === 'volatility') {
    const n = Math.min(40, closes.length)
    const seg = closes.slice(-n)
    const hiV = Math.max(...seg)
    const loV = Math.min(...seg)
    ctx.fillStyle = toneA('flame', 0.08)
    ctx.fillRect(left, y(hiV), right - left, y(loV) - y(hiV))
    label(`swung ${pct(hiV / loV - 1, 0)} in ${n} days`, left + 8, y(hiV) - 14)
  } else if (focus === 'volume') {
    label('tall bars = lots of trading', left + 8, g.bottom - 10)
  } else if (focus === 'ma') {
    label('purple = 20-day average · blue = 50-day average', left + 8, g.top + 10, tone('violet'))
  } else if (focus === 'news') {
    label('📰 dots = news. Hover a candle to read it', left + 8, g.top + 10)
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}
