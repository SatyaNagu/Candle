import { useMemo, useRef, useState } from 'react'
import { AverageScene, CandleScene, CrowdScene, DetectiveScene, LevelsScene, RiverScene, ThermoScene } from './scenes2'
import { type BoardProps, useGoal, Slider, scaler, linePath, Frame, money } from './kit'
import { makePath, Rng } from '../engine/rng'
import { sma, rsi as rsiOf } from '../ui/chart/indicators'

type C = { o: number; h: number; l: number; c: number; v: number }

function candlesFrom(path: number[], seed: number, volBoost: (i: number) => number = () => 1): C[] {
  const rng = new Rng(seed)
  const out: C[] = []
  for (let i = 0; i < path.length; i++) {
    const o = i ? path[i - 1] : path[0] * 0.995
    const c = path[i]
    const span = Math.abs(c - o) + c * 0.006
    out.push({ o, c, h: Math.max(o, c) + span * rng.next() * 0.8, l: Math.min(o, c) - span * rng.next() * 0.8, v: (0.6 + rng.next()) * volBoost(i) })
  }
  return out
}

function MiniCandles({ data, w = 520, h = 220, lines = [], volume = false, extra = [] as number[], children }: { data: C[]; w?: number; h?: number; lines?: { v: number; cls: string }[]; volume?: boolean; extra?: number[]; children?: (s: ReturnType<typeof scaler>) => React.ReactNode }) {
  const vals = data.flatMap((c) => [c.h, c.l])
  const s = scaler(vals.filter((_, i) => i % 2 === 0).map((_, i) => data[i]?.h ?? 0), w, h * (volume ? 0.78 : 1), 12, [...vals, ...extra])
  const bw = Math.max(2, ((w - 24) / data.length) * 0.6)
  const x = (i: number) => 12 + ((i + 0.5) / data.length) * (w - 24)
  const vmax = Math.max(...data.map((c) => c.v))
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="plot">
      {volume &&
        data.map((c, i) => <rect key={'v' + i} x={x(i) - bw / 2} y={h - (c.v / vmax) * h * 0.2} width={bw} height={(c.v / vmax) * h * 0.2} className={c.v === vmax ? 'vol-max' : 'vol'} />)}
      {data.map((c, i) => (
        <g key={i} className={c.c >= c.o ? 'c-up' : 'c-down'}>
          <line x1={x(i)} x2={x(i)} y1={s.y(c.h)} y2={s.y(c.l)} />
          <rect x={x(i) - bw / 2} y={s.y(Math.max(c.o, c.c))} width={bw} height={Math.max(1.5, Math.abs(s.y(c.o) - s.y(c.c)))} rx="1" />
        </g>
      ))}
      {lines.map((l, i) => (
        <line key={i} x1="0" x2={w} y1={s.y(l.v)} y2={s.y(l.v)} className={l.cls} />
      ))}
      {children?.({ ...s, x })}
    </svg>
  )
}

// ───────── candle builder ─────────
export function CandleBuilder(props: BoardProps) {
  const [v, setV] = useState({ o: 40, c: 70, h: 85, l: 25 })
  const dragging = useRef<keyof typeof v | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  useGoal(v.c < v.o, props)
  const Y = (p: number) => 220 - p * 2
  const move = (e: React.PointerEvent) => {
    const k = dragging.current
    if (!k) return
    const r = svg.current!.getBoundingClientRect()
    const p = Math.max(2, Math.min(100, (220 - ((e.clientY - r.top) / r.height) * 240) / 2))
    setV((old) => {
      const n = { ...old, [k]: Math.round(p) }
      n.h = Math.max(n.h, n.o, n.c)
      n.l = Math.min(n.l, n.o, n.c)
      return n
    })
  }
  const up = v.c >= v.o
  const handle = (k: keyof typeof v, label: string, x: number) => (
    <g className={`cb-handle ${props.hint >= 2 && k === 'c' ? 'pulse' : ''}`} onPointerDown={(e) => ((dragging.current = k), (e.target as Element).setPointerCapture?.(e.pointerId))} data-guide={k === 'c' ? 'board' : undefined}>
      <circle cx={x} cy={Y(v[k])} r="9" />
      <text x={x + (x > 130 ? 16 : -16)} y={Y(v[k]) + 4} textAnchor={x > 130 ? 'start' : 'end'} className="svg-label">
        {label} ${v[k]}
      </text>
    </g>
  )
  return (
    <Frame title="🕯️ Build a candle">
      <CandleScene o={v.o} c={v.c} h={v.h} l={v.l} />
      <div className="split">
        <svg ref={svg} viewBox="0 0 260 240" className="builder" onPointerMove={move} onPointerUp={() => (dragging.current = null)} onPointerLeave={() => (dragging.current = null)}>
          <line x1="130" x2="130" y1={Y(v.h)} y2={Y(v.l)} className={up ? 'stroke-up' : 'stroke-down'} strokeWidth="4" />
          <rect x="100" y={Y(Math.max(v.o, v.c))} width="60" height={Math.max(3, Math.abs(Y(v.o) - Y(v.c)))} rx="6" className={up ? 'fill-up' : 'fill-down'} />
          {handle('h', 'high', 170)}
          {handle('l', 'low', 170)}
          {handle('o', 'open', 90)}
          {handle('c', 'close', 90)}
        </svg>
        <div className="facts">
          <p className="big-num">
            This candle is <b className={up ? 'up' : 'down'}>{up ? 'GREEN' : 'RED'}</b>
          </p>
          <p>
            It opened at <b>${v.o}</b> and closed at <b>${v.c}</b>, so the day ended <b className={up ? 'up' : 'down'}>{up ? 'higher' : 'lower'}</b>.
          </p>
          <p className="quiet">
            The thin wick shows the highest (${v.h}) and lowest (${v.l}) prices of the day. Drag the dots to reshape it.
          </p>
        </div>
      </div>
    </Frame>
  )
}

// ───────── name the candle shapes ─────────
const SHAPES = [
  { id: 'hammer', name: 'Hammer 🔨', c: { o: 60, c: 64, h: 66, l: 20, v: 1 } },
  { id: 'star', name: 'Shooting star 🌠', c: { o: 44, c: 40, h: 84, l: 38, v: 1 } },
  { id: 'doji', name: 'Doji ➕', c: { o: 50, c: 50.6, h: 72, l: 28, v: 1 } },
]
export function Wicks(props: BoardProps) {
  const order = useMemo(() => [2, 0, 1], [])
  const [picks, setPicks] = useState<Record<number, string>>({})
  const allRight = order.every((k) => picks[k] === SHAPES[k].id)
  useGoal(allRight, props)
  return (
    <Frame title="🕵️ Candle detective">
      <DetectiveScene named={Object.keys(picks).length} total={order.length} done={allRight} />
      <div className="wick-cards">
        {order.map((k, slot) => {
          const s = SHAPES[k]
          const c = s.c
          const Y = (p: number) => 170 - p * 1.8
          const picked = picks[k]
          return (
            <div key={k} className={`wick-card ${picked ? (picked === s.id ? 'right' : 'wrong') : ''}`}>
              <svg viewBox="0 0 120 180">
                <line x1="60" x2="60" y1={Y(c.h)} y2={Y(c.l)} className={c.c >= c.o ? 'stroke-up' : 'stroke-down'} strokeWidth="3" />
                <rect x="40" y={Y(Math.max(c.o, c.c))} width="40" height={Math.max(3, Math.abs(Y(c.o) - Y(c.c)))} rx="3" className={c.c >= c.o ? 'fill-up' : 'fill-down'} />
              </svg>
              <div className="col-btns" data-guide={slot === 0 ? 'board' : undefined}>
                {SHAPES.map((o) => (
                  <button key={o.id} className={`chip-btn ${picked === o.id ? 'on' : ''} ${props.hint >= 2 && o.id === s.id && !picked ? 'pulse' : ''}`} onClick={() => setPicks((p) => ({ ...p, [k]: o.id }))}>
                    {o.name}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <p className="quiet center">Hammer = long wick BELOW · Shooting star = long wick ABOVE · Doji = almost no body</p>
    </Frame>
  )
}

// ───────── spot the trend ─────────
export function TrendSpot(props: BoardProps) {
  const [round, setRound] = useState(0)
  const charts = useMemo(() => {
    const kinds: ('up' | 'down' | 'flat')[] = ['up', 'down', 'flat']
    const rng = new Rng(7 + round * 13)
    const order = [...kinds].sort(() => rng.next() - 0.5)
    return order.map((k, i) => ({ k, path: makePath(31 + round * 7 + i, 50, { drift: k === 'up' ? 0.009 : k === 'down' ? -0.009 : 0, vol: 0.018 }) }))
  }, [round])
  const [ans, setAns] = useState<Record<number, string>>({})
  const right = charts.every((c, i) => ans[i] === c.k)
  useGoal(right, props)
  return (
    <Frame title="🌊 Which way is the river flowing?" foot={<button className="btn ghost" onClick={() => (setRound((r) => r + 1), setAns({}))}>New charts</button>}>
      <RiverScene answered={Object.keys(ans).length} total={charts.length} right={right} />
      <div className="trend-cards">
        {charts.map((c, i) => {
          const s = scaler(c.path, 220, 120, 8)
          const a = ans[i]
          return (
            <div key={i} className={`trend-card ${a ? (a === c.k ? 'right' : 'wrong') : ''}`}>
              <svg viewBox="0 0 220 120" className="plot">
                <path d={linePath(c.path, s.x, s.y)} className="stroke-quiet" />
              </svg>
              <div className="row3" data-guide={i === 0 ? 'board' : undefined}>
                {(['up', 'down', 'flat'] as const).map((k) => (
                  <button key={k} className={`chip-btn ${a === k ? 'on' : ''} ${props.hint >= 2 && k === c.k && !a ? 'pulse' : ''}`} onClick={() => setAns((x) => ({ ...x, [i]: k }))}>
                    {k === 'up' ? 'Up ↗' : k === 'down' ? 'Down ↘' : 'Sideways ↔'}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </Frame>
  )
}

// ───────── floor and ceiling ─────────
export function Levels(props: BoardProps) {
  const data = useMemo(() => {
    const rng = new Rng(91)
    const pts: number[] = []
    let p = 100
    let target = 108
    for (let i = 0; i < 70; i++) {
      if (p >= 107.2) target = 92
      if (p <= 92.8) target = 108
      p += (target - p) * 0.22 + (rng.next() - 0.5) * 2.2
      pts.push(p)
    }
    return candlesFrom(pts, 92)
  }, [])
  const trueLo = Math.min(...data.map((c) => c.l)) + 0.6
  const trueHi = Math.max(...data.map((c) => c.h)) - 0.6
  const [floor, setFloor] = useState(97)
  const [ceil, setCeil] = useState(103)
  const [checked, setChecked] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const which = useRef<'f' | 'c' | null>(null)
  const ok = Math.abs(floor - trueLo) / trueLo < 0.025 && Math.abs(ceil - trueHi) / trueHi < 0.025
  useGoal(checked && ok, props)
  return (
    <Frame title="🏀 Find the floor and the ceiling" foot={<button className="btn buy" onClick={() => setChecked(true)}>Check my lines</button>}>
      <LevelsScene ok={ok} checked={checked} />
      <div
        ref={svg as unknown as React.RefObject<HTMLDivElement>}
        className="drag-plot"
        data-guide="board"
        onPointerMove={(e) => {
          if (!which.current || !(e.buttons & 1)) return
          const el = e.currentTarget.querySelector('svg')!
          const r = el.getBoundingClientRect()
          const yy = ((e.clientY - r.top) / r.height) * 240
          const vals = data.flatMap((c) => [c.h, c.l])
          const sc = scaler(data.map((c) => c.h), 560, 240, 12, vals)
          const v = sc.v(yy)
          which.current === 'f' ? setFloor(v) : setCeil(v)
          setChecked(false)
        }}
        onPointerUp={() => (which.current = null)}
      >
        <MiniCandles data={data} w={560} h={240}>
          {(s) => (
            <>
              <g className={`drag-line up ${props.hint >= 2 ? 'pulse' : ''}`} onPointerDown={() => (which.current = 'f')}>
                <line x1="0" x2="560" y1={s.y(floor)} y2={s.y(floor)} />
                <rect x="0" y={s.y(floor) - 12} width="560" height="24" fill="transparent" />
                <text x="10" y={s.y(floor) + 18} className="svg-label up">
                  floor {money(floor)} ⇕
                </text>
              </g>
              <g className="drag-line down" onPointerDown={() => (which.current = 'c')}>
                <line x1="0" x2="560" y1={s.y(ceil)} y2={s.y(ceil)} />
                <rect x="0" y={s.y(ceil) - 12} width="560" height="24" fill="transparent" />
                <text x="10" y={s.y(ceil) - 8} className="svg-label down">
                  ceiling {money(ceil)} ⇕
                </text>
              </g>
              {checked && !ok && (
                <>
                  <line x1="0" x2="560" y1={s.y(trueLo)} y2={s.y(trueLo)} className="ghost-line" />
                  <line x1="0" x2="560" y1={s.y(trueHi)} y2={s.y(trueHi)} className="ghost-line" />
                </>
              )}
            </>
          )}
        </MiniCandles>
      </div>
      <p className={`center ${checked ? (ok ? 'up' : 'down') : 'quiet'}`}>
        {checked ? (ok ? '✓ Spot on! Those are the floor and the ceiling.' : 'Close — the dashed lines show where the bounces really stopped. Drag yours there.') : 'Drag the green line to the floor and the red line to the ceiling.'}
      </p>
    </Frame>
  )
}

// ───────── volume: which breakout is real? ─────────
export function Volume(props: BoardProps) {
  const [pick, setPick] = useState<number | null>(null)
  const sets = useMemo(() => {
    const mk = (seed: number, big: boolean) => {
      const rng = new Rng(seed)
      const pts: number[] = []
      let p = 100
      for (let i = 0; i < 40; i++) {
        if (i < 30) p = 100 + Math.sin(i / 2.2) * 3 + (rng.next() - 0.5) * 1.5
        else if (i === 30) p = 107
        else p = big ? p * (1 + 0.006 + (rng.next() - 0.4) * 0.01) : p * (1 - 0.009 + (rng.next() - 0.6) * 0.01)
        pts.push(p)
      }
      return candlesFrom(pts, seed + 1, (i) => (i === 30 ? (big ? 6 : 0.7) : i > 30 ? (big ? 2 : 0.8) : 1))
    }
    const real = mk(5, true)
    const fake = mk(9, false)
    return new Rng(3).next() > 0.5 ? [real, fake] : [fake, real]
  }, [])
  const realIdx = sets.findIndex((s) => s[30].v > 3)
  useGoal(pick === realIdx, props)
  return (
    <Frame title={props.p.mode === 'breakout' ? '🚪 Real breakout or fakeout?' : '📊 Which breakout would you trust?'}>
      <CrowdScene picked={pick !== null} right={pick === realIdx} />
      <div className="trend-cards two">
        {sets.map((set, i) => {
          const shown = pick === null ? set.slice(0, 31) : set
          return (
            <div key={i} className={`trend-card ${pick === i ? (i === realIdx ? 'right' : 'wrong') : ''}`}>
              <MiniCandles data={shown} w={300} h={180} volume />
              <button className={`btn ${pick === i ? 'buy' : 'ghost'} ${props.hint >= 2 && i === realIdx && pick === null ? 'pulse' : ''}`} data-guide={i === 0 ? 'board' : undefined} onClick={() => setPick(i)}>
                Trust this one
              </button>
              {pick !== null && <p className={i === realIdx ? 'up small' : 'down small'}>{i === realIdx ? 'Big crowd → the move kept going.' : 'Tiny crowd → it fell right back. A fakeout!'}</p>}
            </div>
          )
        })}
      </div>
      <p className="quiet center">Both prices jumped above the old ceiling. Look at the bars at the bottom.</p>
    </Frame>
  )
}

// ───────── moving average ─────────
export function MovingAverage(props: BoardProps) {
  const path = useMemo(() => makePath(77, 160, { drift: 0.004, vol: 0.022, trendSwitch: 55 }), [])
  const [n, setN] = useState(20)
  const [tried, setTried] = useState({ short: false, long: false })
  useGoal(tried.short && tried.long, props)
  const s = scaler(path, 560, 230, 12)
  const avg = sma(path, n)
  return (
    <Frame title="📈 Smooth the wiggles">
      <AverageScene n={n} />
      <svg viewBox="0 0 560 230" className="plot">
        <path d={linePath(path, s.x, s.y)} className="stroke-quiet thin" />
        <path d={linePath(avg, s.x, s.y)} className="stroke-ma" />
      </svg>
      <Slider
        label="Average of the last … days"
        value={n}
        min={3}
        max={60}
        onChange={(v) => {
          setN(v)
          setTried((t) => ({ short: t.short || v <= 10, long: t.long || v >= 40 }))
        }}
        show={`${n} days`}
        guide
        hot={props.hint >= 2}
      />
      <p className="quiet center">
        {n <= 10 ? 'Short average: hugs the price, reacts fast, wiggles a lot.' : n >= 40 ? 'Long average: very smooth and slow — shows the big trend.' : 'Try a very short and a very long average.'}
      </p>
    </Frame>
  )
}

// ───────── RSI ─────────
export function Rsi(props: BoardProps) {
  const path = useMemo(() => {
    const a = makePath(15, 60, { drift: 0.006, vol: 0.015 })
    const last = a[a.length - 1]
    const b = makePath(16, 18, { start: last, drift: -0.03, vol: 0.01 })
    const c = makePath(17, 40, { start: b[b.length - 1], drift: 0.005, vol: 0.015 })
    return [...a, ...b, ...c]
  }, [])
  const r = useMemo(() => rsiOf(path), [path])
  const [i, setI] = useState(40)
  const v = r[i] ?? 50
  useGoal(v < 30, props)
  const s = scaler(path, 560, 170, 12)
  const x = s.x(i)
  return (
    <Frame title="🏃 The speed meter">
      <ThermoScene v={v} />
      <svg viewBox="0 0 560 260" className="plot">
        <path d={linePath(path, s.x, s.y)} className="stroke-quiet" />
        <rect x="12" y={180} width="536" height={24} className="rsi-hot" />
        <rect x="12" y={232} width="536" height={24} className="rsi-cold" />
        <path d={linePath(r.map((q) => (q === null ? null : q)), s.x, (q) => 256 - q * 0.8)} className="stroke-rsi" />
        <line x1={x} x2={x} y1="8" y2="256" className="cursor-line" />
        <circle cx={x} cy={s.y(path[i])} r="5" fill="var(--flame)" />
        <text x="16" y="194" className="svg-small">
          70+ too hot?
        </text>
        <text x="16" y="250" className="svg-small">
          below 30 too cold?
        </text>
      </svg>
      <Slider label="Move through time" value={i} min={15} max={path.length - 1} onChange={setI} show={`RSI ${Math.round(v)}`} guide hot={props.hint >= 2} />
      <p className={`center ${v > 70 ? 'down' : v < 30 ? 'up' : 'quiet'}`}>{v > 70 ? 'Overbought: it ran up fast.' : v < 30 ? 'Oversold! It fell fast — it might bounce (no promise).' : 'In the middle: nothing extreme.'}</p>
    </Frame>
  )
}
