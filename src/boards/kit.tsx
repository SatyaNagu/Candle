import { useEffect, useRef, type ReactNode } from 'react'

export interface BoardProps {
  done: boolean
  onDone: () => void
  hint: number
  p: Record<string, unknown>
}

/** Calls onDone once when `ok` becomes true. */
export function useGoal(ok: boolean, props: BoardProps) {
  const fired = useRef(false)
  useEffect(() => {
    if (ok && !fired.current && !props.done) {
      fired.current = true
      props.onDone()
    }
  }, [ok]) // eslint-disable-line react-hooks/exhaustive-deps
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  show,
  guide,
  hot,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  show?: string
  guide?: boolean
  hot?: boolean
}) {
  const pctPos = ((value - min) / (max - min)) * 100
  return (
    <label className={`slider ${hot ? 'hot' : ''}`} data-guide={guide ? 'board' : undefined}>
      <span className="slider-top">
        <span>{label}</span>
        <b className="num">{show ?? value}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ ['--pos' as string]: `${pctPos}%` }} />
    </label>
  )
}

/** Turns a list of numbers into SVG coordinates. */
export function scaler(values: number[], w: number, h: number, pad = 10, extra: number[] = []) {
  const all = [...values, ...extra].filter((v) => Number.isFinite(v))
  let lo = Math.min(...all)
  let hi = Math.max(...all)
  if (hi - lo < 1e-9) {
    hi += 1
    lo -= 1
  }
  const m = (hi - lo) * 0.08
  lo -= m
  hi += m
  const n = Math.max(1, values.length - 1)
  return {
    x: (i: number) => pad + (i / n) * (w - pad * 2),
    y: (v: number) => pad + (1 - (v - lo) / (hi - lo)) * (h - pad * 2),
    v: (y: number) => lo + (1 - (y - pad) / (h - pad * 2)) * (hi - lo),
    lo,
    hi,
  }
}

export function linePath(values: (number | null)[], x: (i: number) => number, y: (v: number) => number) {
  let d = ''
  values.forEach((v, i) => {
    if (v === null || !Number.isFinite(v)) return
    d += `${d ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`
  })
  return d
}

export function Frame({ title, children, foot }: { title: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="board">
      <h3 className="board-title">{title.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}</h3>
      <div className="board-body">{children}</div>
      {foot && <div className="board-foot">{foot}</div>}
    </div>
  )
}

export const money = (v: number, d = 2) => (v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pctS = (v: number, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(d) + '%'
