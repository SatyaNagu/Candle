import { useEffect, useMemo, useRef, useState } from 'react'
import { BookScene, OrderScene, ScaleScene, SlideScene } from './scenes2'
import { BasketScene, LeverageScene, SizerScene, StormScene } from './scenes'
import { type BoardProps, useGoal, Slider, scaler, linePath, Frame, money, pctS } from './kit'
import { makePath, Rng } from '../engine/rng'
import { DragNumber } from '../ui/DragNumber'

// ───────── orders: limit / stop / take-profit on a replay ─────────
export function Orders(props: BoardProps) {
  const mode = (props.p.mode as 'limit' | 'stop' | 'tp') ?? 'limit'
  const path = useMemo(() => {
    const a = makePath(mode === 'stop' ? 41 : mode === 'tp' ? 42 : 43, 30, { drift: 0.001, vol: 0.012 })
    const start = a[a.length - 1]
    const b =
      mode === 'stop'
        ? makePath(44, 40, { start, drift: -0.007, vol: 0.012 })
        : mode === 'tp'
          ? [...makePath(45, 18, { start, drift: 0.008, vol: 0.01 }), ...makePath(46, 22, { start: start * 1.14, drift: -0.01, vol: 0.012 })]
          : [...makePath(47, 16, { start, drift: -0.006, vol: 0.012 }), ...makePath(48, 24, { start: start * 0.91, drift: 0.006, vol: 0.012 })]
    return [...a, ...b]
  }, [mode])
  const now = path[29]
  const [line, setLine] = useState(mode === 'tp' ? now * 1.06 : now * 0.95)
  const [shown, setShown] = useState(30)
  const [playing, setPlaying] = useState(false)
  const dragging = useRef(false)
  const all = useMemo(() => scaler(path, 560, 240, 12, [now * 0.8, now * 1.2]), [path, now])
  useEffect(() => {
    if (!playing) return
    const iv = window.setInterval(() => setShown((s) => (s >= path.length ? s : s + 1)), 60)
    return () => window.clearInterval(iv)
  }, [playing, path.length])
  const future = path.slice(30, shown)
  const hitAt = path.findIndex((p, i) => i >= 30 && i < shown && (mode === 'tp' ? p >= line : p <= line))
  const filled = hitAt >= 0
  const finished = shown >= path.length
  useGoal(filled, props)
  const end = path[path.length - 1]
  const label = mode === 'limit' ? 'Buy if it drops to' : mode === 'stop' ? '🛡 Sell if it falls to' : '🎯 Sell if it rises to'
  const cls = mode === 'stop' ? 'down' : mode === 'tp' ? 'up' : 'lilac'
  return (
    <Frame
      title={mode === 'limit' ? '🏷️ A limit buy' : mode === 'stop' ? '🛡️ The safety stop' : '🎯 Take-profit'}
      foot={
        <>
          <button className={`btn buy ${props.hint >= 2 && !playing ? 'pulse' : ''}`} onClick={() => setPlaying(true)} disabled={playing && !finished}>
            ▶ Play
          </button>
          <button className="btn ghost" onClick={() => (setShown(30), setPlaying(false))}>
            Try again
          </button>
        </>
      }
    >
      <OrderScene mode={mode} filled={filled} />
      <div
        className="drag-plot"
        onPointerMove={(e) => {
          if (!dragging.current || !(e.buttons & 1) || playing) return
          const r = e.currentTarget.querySelector('svg')!.getBoundingClientRect()
          const v = all.v(((e.clientY - r.top) / r.height) * 240)
          setLine(mode === 'tp' ? Math.max(v, now * 1.005) : Math.min(v, now * 0.995))
        }}
        onPointerUp={() => (dragging.current = false)}
      >
        <svg viewBox="0 0 560 240" className="plot">
          <path d={linePath(path.slice(0, 30), all.x, all.y)} className="stroke-quiet" />
          <path d={linePath([...Array(29).fill(null), now, ...future], all.x, all.y)} className={filled ? `stroke-${cls === 'lilac' ? 'up' : cls}` : 'stroke-quiet'} />
          <g className={`drag-line ${cls} ${props.hint >= 2 && !playing ? 'pulse' : ''}`} data-guide="board" onPointerDown={() => (dragging.current = true)}>
            <line x1="0" x2="560" y1={all.y(line)} y2={all.y(line)} />
            <rect x="0" y={all.y(line) - 14} width="560" height="28" fill="transparent" />
            <text x="10" y={all.y(line) - 8} className={`svg-label ${cls}`}>
              {label} {money(line)} ⇕
            </text>
          </g>
          <circle cx={all.x(29)} cy={all.y(now)} r="5" fill="var(--flame)" />
          {filled && <circle cx={all.x(hitAt)} cy={all.y(line)} r="8" className="hit-dot" />}
        </svg>
      </div>
      <p className={`center ${filled ? 'up' : finished ? 'down' : 'quiet'}`}>
        {filled
          ? mode === 'limit'
            ? `Filled! You bought at ${money(line)} instead of ${money(now)}. 🎉`
            : mode === 'stop'
              ? `Your stop sold at about ${money(line)}. Without it you’d hold at ${money(end)} (${pctS(end / now - 1)}).`
              : `Sold at ${money(line)} near the top — the price later fell to ${money(end)}.`
          : finished
            ? 'It never reached your line. Put it a bit closer and try again.'
            : playing
              ? 'Watching…'
              : 'Drag the line, then press Play.'}
      </p>
    </Frame>
  )
}

// ───────── order book: slippage ─────────
const ASKS = [
  [100.0, 5],
  [100.1, 8],
  [100.3, 10],
  [100.6, 12],
  [101.0, 15],
  [101.8, 20],
]
const BIDS = [
  [99.9, 6],
  [99.7, 9],
  [99.4, 12],
  [99.0, 15],
]
export function Book(props: BoardProps) {
  const [left, setLeft] = useState(ASKS.map((a) => a[1]))
  const [last, setLast] = useState<{ n: number; avg: number } | null>(null)
  const [big, setBig] = useState(false)
  useGoal(big, props)
  const buy = (n: number) => {
    let need = n
    let cost = 0
    const next = [...left]
    for (let i = 0; i < ASKS.length && need > 0; i++) {
      const take = Math.min(need, next[i])
      cost += take * ASKS[i][0]
      next[i] -= take
      need -= take
    }
    setLeft(next)
    setLast({ n: n - need, avg: cost / Math.max(1, n - need) })
    if (n >= 30) setBig(true)
  }
  return (
    <Frame
      title="📒 The order book"
      foot={
        <>
          <button className="btn buy" onClick={() => buy(2)}>
            Buy 2 shares
          </button>
          <button className={`btn buy ${props.hint >= 2 ? 'pulse' : ''}`} data-guide="board" onClick={() => buy(40)}>
            Buy 40 shares
          </button>
          <button className="btn ghost" onClick={() => (setLeft(ASKS.map((a) => a[1])), setLast(null))}>
            Refill
          </button>
        </>
      }
    >
      <BookScene eaten={left.filter((q) => q === 0).length} avg={last ? last.avg : null} />
      <div className="split">
        <div className="book">
          {[...ASKS]
            .map((a, i) => ({ p: a[0], n: left[i], full: a[1] }))
            .reverse()
            .map((a) => (
              <div key={a.p} className={`book-row ask ${a.n === 0 ? 'gone' : ''}`}>
                <span className="num">{money(a.p)}</span>
                <i style={{ width: `${(a.n / 20) * 100}%` }} />
                <span className="num">{a.n}</span>
              </div>
            ))}
          <div className="book-mid">spread</div>
          {BIDS.map((b) => (
            <div key={b[0]} className="book-row bid">
              <span className="num">{money(b[0])}</span>
              <i style={{ width: `${(b[1] / 20) * 100}%` }} />
              <span className="num">{b[1]}</span>
            </div>
          ))}
        </div>
        <div className="facts">
          <p className="quiet">Sellers wait at the top (asks). Buyers wait at the bottom (bids). A market buy takes sellers from the lowest price up.</p>
          {last && (
            <p className="big-num">
              Bought {last.n} at an average of <b className="num">{money(last.avg)}</b>
              <br />
              <span className={last.avg > 100.05 ? 'down' : 'up'}>{last.avg > 100.05 ? `Slippage: ${money(last.avg - 100)} per share worse than the best price!` : 'Got the best price. 👍'}</span>
            </p>
          )}
        </div>
      </div>
    </Frame>
  )
}

// ───────── storm: volatility fan ─────────
export function Storm(props: BoardProps) {
  const [vol, setVol] = useState(2)
  const [tried, setTried] = useState({ calm: false, storm: false })
  useGoal(tried.calm && tried.storm, props)
  const paths = useMemo(() => Array.from({ length: 30 }, (_, k) => makePath(200 + k, 60, { start: 100, drift: 0.0004, vol: vol / 100 })), [vol])
  const ends = paths.map((p) => p[p.length - 1])
  const s = scaler([100], 560, 240, 12, paths.flat().concat([60, 150]))
  const x = (i: number) => 12 + (i / 59) * 536
  return (
    <Frame title="🌊 Calm lake or stormy sea?">
      <StormScene vol={vol} />
      <svg viewBox="0 0 560 240" className="plot">
        <line x1="0" x2="560" y1={s.y(100)} y2={s.y(100)} className="ghost-line" />
        {paths.map((p, k) => (
          <path key={k} d={linePath(p, x, s.y)} className={p[p.length - 1] >= 100 ? 'fan-up' : 'fan-down'} />
        ))}
      </svg>
      <Slider
        label="How stormy (typical daily swing)"
        value={vol}
        min={0.5}
        max={12}
        step={0.5}
        show={`${vol}% a day ${vol <= 1.5 ? '🥧' : vol >= 8 ? '🐶' : ''}`}
        onChange={(v) => {
          setVol(v)
          setTried((t) => ({ calm: t.calm || v <= 2, storm: t.storm || v >= 8 }))
        }}
        guide
        hot={props.hint >= 2}
      />
      <p className="center">
        30 possible futures for $100 after 60 days: worst <b className="down">{money(Math.min(...ends), 0)}</b> · best <b className="up">{money(Math.max(...ends), 0)}</b>
      </p>
    </Frame>
  )
}

// ───────── position sizer ─────────
export function Sizer(props: BoardProps) {
  const [acct, setAcct] = useState(100)
  const [riskPct, setRiskPct] = useState(2)
  const [entry, setEntry] = useState(40)
  const [stop, setStop] = useState(36)
  const moves = useRef(0)
  const [moved, setMoved] = useState(0)
  useGoal(moved >= 2, props)
  const risk = (acct * riskPct) / 100
  const per = Math.max(0.01, entry - stop)
  const shares = risk / per
  const dollars = Math.min(acct, shares * entry)
  return (
    <Frame title="🎯 How much should I buy?">
      <SizerScene riskPct={riskPct} risk={risk} />
      <div className="sizer">
        <div className="sizer-in">
          <label>
            Account <DragNumber value={acct} min={20} max={1000} step={10} px={3} format={(v) => '$' + v} onChange={setAcct} />
          </label>
          <label>
            Risk per trade <DragNumber value={riskPct} min={0.5} max={5} step={0.5} px={10} format={(v) => v + '%'} onChange={setRiskPct} />
          </label>
          <label>
            Buy price <DragNumber value={entry} min={10} max={100} px={5} format={(v) => '$' + v} onChange={(v) => (setEntry(v), setStop((s) => Math.min(s, v - 0.5)))} />
          </label>
          <label className={props.hint >= 2 ? 'pulse' : ''}>
            Safety stop{' '}
            <DragNumber
              guide="board"
              value={stop}
              min={Math.max(1, entry * 0.5)}
              max={entry - 0.5}
              step={0.5}
              px={6}
              format={(v) => '$' + v}
              onChange={(v) => {
                setStop(v)
                moves.current++
                setMoved(moves.current)
              }}
            />
          </label>
        </div>
        <div className="sizer-out">
          <div className="calc-line">
            <span>Money you may lose</span>
            <b className="num">{money(risk)}</b>
          </div>
          <div className="calc-line">
            <span>Risk per share (buy − stop)</span>
            <b className="num">{money(per)}</b>
          </div>
          <div className="calc-line">
            <span>Shares = {money(risk)} ÷ {money(per)}</span>
            <b className="num">{shares.toFixed(2)}</b>
          </div>
          <div className="calc-line total">
            <span>Buy this much</span>
            <b className="num up">{money(dollars)}</b>
          </div>
          <p className="quiet small">{per / entry < 0.04 ? 'Tight stop → you can buy more.' : per / entry > 0.15 ? 'Wide stop → you must buy less.' : 'Move the stop and watch the amount change.'}</p>
        </div>
      </div>
    </Frame>
  )
}

// ───────── risk-reward simulator (also the day-trader mode) ─────────
function simulate(seed: number, rr: number, win: number, fees: boolean, day: boolean) {
  const rng = new Rng(seed * 31 + 7)
  const out = [100]
  let v = 100
  const n = day ? 200 : 100
  for (let i = 0; i < n; i++) {
    const bet = v * 0.02
    v += rng.next() < win / 100 ? bet * rr : -bet
    if (fees) v -= v * (day ? 0.006 : 0.002)
    out.push(v)
  }
  return out
}

export function RiskReward(props: BoardProps) {
  const day = props.p.mode === 'daytrade'
  const [rr, setRr] = useState(day ? 1 : 2)
  const [win, setWin] = useState(day ? 53 : 40)
  const [fees, setFees] = useState(false)
  const [runs, setRuns] = useState(0)
  const [curve, setCurve] = useState<number[]>([])
  const [ran, setRan] = useState<{ win: number; fees: boolean; end: number } | null>(null)
  const end = curve[curve.length - 1] ?? 100
  useGoal(!!ran && (day ? ran.fees && ran.end < 100 : ran.win < 50 && ran.end > 100), props)
  const s = scaler(curve.length ? curve : [100], 560, 200, 12, [80, 120])
  const breakeven = 1 / (1 + rr)
  const run = () => {
    const c = simulate(runs + 1, rr, win, fees, day)
    setRuns((x) => x + 1)
    setCurve(c)
    setRan({ win, fees, end: c[c.length - 1] })
  }
  return (
    <Frame
      title={day ? '⚡ A day trader’s week' : '⚖️ Risk vs reward'}
      foot={
        <button className={`btn buy ${props.hint >= 2 ? 'pulse' : ''}`} data-guide="board" onClick={run}>
          Simulate {day ? '200' : '100'} trades
        </button>
      }
    >
      <ScaleScene rr={rr} win={win} end={ran ? ran.end : null} />
      <div className="row2">
        <Slider label="Reward for each $1 risked" value={rr} min={0.5} max={5} step={0.5} onChange={setRr} show={`1 : ${rr}`} />
        <Slider label="How often you win" value={win} min={20} max={80} onChange={setWin} show={`${win}%`} />
      </div>
      <label className="switch">
        <input type="checkbox" checked={fees} onChange={(e) => setFees(e.target.checked)} />
        <span>Include fees and spreads {day ? '(you trade a lot!)' : ''}</span>
      </label>
      <svg viewBox="0 0 560 200" className="plot">
        <line x1="0" x2="560" y1={s.y(100)} y2={s.y(100)} className="ghost-line" />
        {curve.length > 0 && <path d={linePath(curve, s.x, s.y)} className={end >= 100 ? 'stroke-up' : 'stroke-down'} />}
      </svg>
      <p className="center">
        {curve.length ? (
          <>
            $100 became <b className={`num ${end >= 100 ? 'up' : 'down'}`}>{money(end)}</b>.{' '}
          </>
        ) : null}
        <span className="quiet">You break even if you win {Math.round(breakeven * 100)}% of the time (before fees).</span>
      </p>
    </Frame>
  )
}

// ───────── eggs in baskets ─────────
const EGGS = [
  { id: 'PIE', vol: 0.012, beta: 1 },
  { id: 'SNAX', vol: 0.014, beta: 0.4 },
  { id: 'ROBO', vol: 0.025, beta: 0.7 },
  { id: 'ZAPP', vol: 0.035, beta: 0.6 },
  { id: 'BTC', vol: 0.035, beta: 0.3 },
  { id: 'MOON', vol: 0.09, beta: 0.2 },
]
export function Baskets(props: BoardProps) {
  const [sel, setSel] = useState<string[]>(['MOON'])
  const [shakes, setShakes] = useState(0)
  useGoal(shakes > 0 && sel.length >= 4, props)
  const sim = useMemo(() => {
    if (!shakes) return null
    const rng = new Rng(shakes * 97)
    const n = 120
    const paths: Record<string, number[]> = {}
    for (const e of EGGS) paths[e.id] = [100]
    for (let t = 0; t < n; t++) {
      const m = rng.gauss()
      for (const e of EGGS) {
        const z = e.beta * m + Math.sqrt(1 - e.beta * e.beta) * rng.gauss()
        const last = paths[e.id][paths[e.id].length - 1]
        paths[e.id].push(last * Math.exp(e.vol * z - (e.vol * e.vol) / 2 + (e.id === 'MOON' ? -0.003 : 0.0004)))
      }
    }
    const basket = Array.from({ length: n + 1 }, (_, t) => sel.reduce((s, id) => s + paths[id][t], 0) / sel.length)
    return { paths, basket }
  }, [shakes]) // eslint-disable-line react-hooks/exhaustive-deps
  const s = sim ? scaler(sim.basket, 560, 200, 12, sel.flatMap((id) => sim.paths[id])) : null
  return (
    <Frame
      title="🥚 Eggs in baskets"
      foot={
        <button className={`btn buy ${props.hint >= 2 && sel.length >= 4 ? 'pulse' : ''}`} onClick={() => setShakes((x) => x + 1)} disabled={!sel.length}>
          Shake the market 🫨
        </button>
      }
    >
      <div className="eggs" data-guide="board">
        {EGGS.map((e) => (
          <button key={e.id} className={`egg ${sel.includes(e.id) ? 'on' : ''} ${props.hint >= 2 && !sel.includes(e.id) && sel.length < 4 ? 'pulse' : ''}`} onClick={() => setSel((x) => (x.includes(e.id) ? x.filter((y) => y !== e.id) : [...x, e.id]))}>
            🥚 {e.id}
          </button>
        ))}
      </div>
      <BasketScene picks={sel} shaken={!!sim} worst={sim ? sel.reduce((w, id) => (sim.paths[id][sim.paths[id].length - 1] < sim.paths[w][sim.paths[w].length - 1] ? id : w), sel[0]) : undefined} />
      {sim && s && (
        <>
          <svg viewBox="0 0 560 200" className="plot">
            <line x1="0" x2="560" y1={s.y(100)} y2={s.y(100)} className="ghost-line" />
            {sel.map((id) => (
              <path key={id} d={linePath(sim.paths[id], s.x, s.y)} className="stroke-faint" />
            ))}
            <path d={linePath(sim.basket, s.x, s.y)} className="stroke-flame" />
          </svg>
          <p className="center">
            Basket of {sel.length}: <b className={sim.basket[sim.basket.length - 1] >= 100 ? 'up' : 'down'}>{money(sim.basket[sim.basket.length - 1], 0)}</b> · worst single egg:{' '}
            <b className="down">{money(Math.min(...sel.map((id) => sim.paths[id][sim.paths[id].length - 1])), 0)}</b>
          </p>
        </>
      )}
      {!sim && <p className="quiet center">Pick eggs, then shake. The orange line is your whole basket; thin lines are single eggs.</p>}
    </Frame>
  )
}

// ───────── leverage ─────────
export function Leverage(props: BoardProps) {
  const [lev, setLev] = useState(2)
  const [t, setT] = useState(-1)
  const path = useMemo(() => makePath(321, 60, { start: 100, drift: 0, vol: 0.022 }), [])
  const [boom, setBoom] = useState<{ lev: number } | null>(null)
  useGoal(!!boom && boom.lev >= 10, props)
  useEffect(() => {
    if (t < 0 || t >= path.length - 1) return
    const id = window.setTimeout(() => setT(t + 1), 70)
    return () => window.clearTimeout(id)
  }, [t, path.length])
  const eq = (i: number) => 100 * (1 + lev * (path[i] / path[0] - 1))
  const series = t < 0 ? [] : path.slice(0, t + 1).map((_, i) => eq(i))
  const liqAt = series.findIndex((v) => v <= 0)
  useEffect(() => {
    if (liqAt >= 0 && !boom) setBoom({ lev })
  }, [liqAt]) // eslint-disable-line react-hooks/exhaustive-deps
  const s = scaler([100], 560, 200, 12, [0, 200, ...path.map((p) => p)])
  return (
    <Frame
      title="🎢 The leverage seesaw"
      foot={
        <button className={`btn buy ${props.hint >= 2 ? 'pulse' : ''}`} onClick={() => (setBoom(null), setT(0))}>
          Ride ▶
        </button>
      }
    >
      <Slider label="Leverage" value={lev} min={1} max={50} onChange={(v) => (setLev(v), setT(-1), setBoom(null))} show={`${lev}×`} guide hot={props.hint >= 2} />
      <LeverageScene lev={lev} boom={liqAt >= 0} value={series.length ? Math.max(0, series[series.length - 1]) : null} />
      <svg viewBox="0 0 560 200" className="plot">
        <line x1="0" x2="560" y1={s.y(100)} y2={s.y(100)} className="ghost-line" />
        <line x1="0" x2="560" y1={s.y(0)} y2={s.y(0)} className="liq-line" />
        <text x="8" y={s.y(0) - 6} className="svg-small">
          liquidated — money gone
        </text>
        <path d={linePath(path.slice(0, Math.max(1, t + 1)), s.x, s.y)} className="stroke-faint" />
        {series.length > 0 && <path d={linePath(series.map((v) => Math.max(0, v)), s.x, s.y)} className={liqAt >= 0 ? 'stroke-down' : 'stroke-flame'} />}
      </svg>
      <p className={`center ${liqAt >= 0 ? 'down' : ''}`}>
        {liqAt >= 0
          ? `💥 Liquidated! A ${pctS(path[liqAt] / path[0] - 1, 1)} price move wiped out the whole $100 at ${lev}×.`
          : series.length
            ? `Your $100 → ${money(series[series.length - 1], 0)} (price moved ${pctS(path[series.length - 1] / path[0] - 1, 1)})`
            : 'Grey line = the price. Orange = your money with leverage.'}
      </p>
    </Frame>
  )
}

// ───────── the math of losing ─────────
export function Drawdown(props: BoardProps) {
  const [loss, setLoss] = useState(20)
  useGoal(loss === 50, props)
  const left = 100 * (1 - loss / 100)
  const need = 100 / Math.max(1, left) - 1
  return (
    <Frame title="📉 The slide and the ladder">
      <SlideScene loss={loss} need={need} />
      <div className="dd">
        <div className="dd-bar">
          <i style={{ height: '100%' }} className="up-fill" />
          <span>$100</span>
        </div>
        <div className="dd-bar">
          <i style={{ height: `${100 - loss}%` }} className="down-fill" />
          <span>{money(left, 0)}</span>
        </div>
        <div className="dd-bar ghost">
          <i style={{ height: '100%' }} />
          <span>back to $100</span>
        </div>
      </div>
      <Slider label="You lose" value={loss} min={0} max={90} onChange={setLoss} show={`−${loss}%`} guide hot={props.hint >= 2} />
      <p className="big-num center">
        To get back you need <b className="num down">{pctS(need, 0)}</b>
      </p>
    </Frame>
  )
}
