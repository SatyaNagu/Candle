import { useMemo, useState } from 'react'
import { BacktestScene, JarScene, PizzaScene, ShopsScene, VaultScene } from './scenes2'
import { DividendScene, HalvingScene, SnowballScene } from './scenes'
import { type BoardProps, useGoal, Slider, scaler, linePath, Frame, money, pctS } from './kit'
import { makePath } from '../engine/rng'
import { sma } from '../ui/chart/indicators'
import { DragNumber } from '../ui/DragNumber'

// ───────── snowball: compounding ─────────
export function Snowball(props: BoardProps) {
  const [years, setYears] = useState(10)
  const [add, setAdd] = useState(20)
  const [rate, setRate] = useState(7)
  useGoal(years >= 30, props)
  const series = useMemo(() => {
    const out: { v: number; put: number }[] = []
    let v = 100
    let put = 100
    for (let y = 0; y <= years; y++) {
      out.push({ v, put })
      for (let m = 0; m < 12; m++) {
        v = v * (1 + rate / 100 / 12) + add
        put += add
      }
    }
    return out
  }, [years, add, rate])
  const last = series[series.length - 1]
  const s = scaler(series.map((p) => p.v), 560, 200, 12, [0])
  const area = (vals: number[]) => `${linePath(vals, s.x, s.y)} L${s.x(vals.length - 1)},${s.y(0)} L${s.x(0)},${s.y(0)} Z`
  return (
    <Frame title="☃️ Roll the snowball">
      <SnowballScene years={years} total={series[series.length - 1].v} put={series[series.length - 1].put} />
      <svg viewBox="0 0 560 200" className="plot">
        <path d={area(series.map((p) => p.v))} className="area-up" />
        <path d={area(series.map((p) => p.put))} className="area-quiet" />
      </svg>
      <p className="center">
        After {years} years: <b className="num up">{money(last.v, 0)}</b> — you put in {money(last.put, 0)}, the snowball made <b className="num up">{money(last.v - last.put, 0)}</b>
      </p>
      <div className="row3">
        <Slider label="Years" value={years} min={1} max={40} onChange={setYears} guide hot={props.hint >= 2} />
        <Slider label="Add each month" value={add} min={0} max={100} step={5} onChange={setAdd} show={'$' + add} />
        <Slider label="Growth per year" value={rate} min={2} max={12} onChange={setRate} show={rate + '%'} />
      </div>
    </Frame>
  )
}

// ───────── DCA vs all at once ─────────
export function Dca(props: BoardProps) {
  const [seed, setSeed] = useState(1)
  const [races, setRaces] = useState(0)
  useGoal(races >= 3, props)
  const path = useMemo(() => makePath(500 + seed * 17, 12, { start: 10, drift: (seed % 3) - 1 === 0 ? 0.01 : ((seed % 3) - 1) * 0.04, vol: 0.12 }), [seed])
  const lumpCoins = 120 / path[0]
  const dcaCoins = path.reduce((s, p) => s + 10 / p, 0)
  const lastP = path[path.length - 1]
  const lump = lumpCoins * lastP
  const dca = dcaCoins * lastP
  const s = scaler(path, 560, 180, 16)
  return (
    <Frame
      title="🗓️ All at once vs. a bit each month"
      foot={
        <button className={`btn buy ${props.hint >= 2 ? 'pulse' : ''}`} data-guide="board" onClick={() => (setSeed((x) => x + 1), setRaces((r) => r + 1))}>
          New market 🎲
        </button>
      }
    >
      <JarScene races={races} />
      <svg viewBox="0 0 560 180" className="plot">
        <path d={linePath(path, s.x, s.y)} className="stroke-quiet" />
        {path.map((p, i) => (
          <circle key={i} cx={s.x(i)} cy={s.y(p)} r={3 + (10 / p) * 4} className="dca-dot" />
        ))}
        <circle cx={s.x(0)} cy={s.y(path[0])} r="10" className="lump-dot" />
      </svg>
      <div className="race">
        <div className={lump >= dca ? 'win' : ''}>
          <span className="quiet">💰 $120 all at once</span>
          <b className="num">{money(lump, 0)}</b>
        </div>
        <div className={dca > lump ? 'win' : ''}>
          <span className="quiet">🗓️ $10 every month</span>
          <b className="num">{money(dca, 0)}</b>
        </div>
      </div>
      <p className="quiet center">Orange dots = each monthly buy (bigger when the price is low). Races run: {races}</p>
    </Frame>
  )
}

// ───────── backtest a trend rule ─────────
export function Backtest(props: BoardProps) {
  const [seed, setSeed] = useState(1)
  const [runs, setRuns] = useState(0)
  useGoal(runs >= 3, props)
  const res = useMemo(() => {
    const path = makePath(900 + seed * 11, 260, { start: 100, drift: 0.0025 * (seed % 2 ? 1 : -0.4), vol: 0.018, trendSwitch: 70 })
    const fast = sma(path, 20)
    const slow = sma(path, 50)
    let inMkt = false
    let eq = 100
    const curve: number[] = []
    const marks: { i: number; buy: boolean }[] = []
    for (let i = 0; i < path.length; i++) {
      if (i > 0 && inMkt) eq *= path[i] / path[i - 1]
      const f = fast[i]
      const sl = slow[i]
      if (f !== null && sl !== null) {
        if (!inMkt && f > sl) ((inMkt = true), marks.push({ i, buy: true }))
        else if (inMkt && f < sl) ((inMkt = false), marks.push({ i, buy: false }))
      }
      curve.push(eq)
    }
    return { path, fast, slow, curve, marks, hold: (100 * path[path.length - 1]) / path[0] }
  }, [seed])
  const s = scaler(res.path, 560, 200, 12)
  const rule = res.curve[res.curve.length - 1]
  return (
    <Frame
      title="🔁 Backtest: the crossing rule"
      foot={
        <button className={`btn buy ${props.hint >= 2 ? 'pulse' : ''}`} data-guide="board" onClick={() => (setSeed((x) => x + 1), setRuns((r) => r + 1))}>
          Test on a new market
        </button>
      }
    >
      <BacktestScene runs={runs} />
      <svg viewBox="0 0 560 200" className="plot">
        <path d={linePath(res.path, s.x, s.y)} className="stroke-quiet thin" />
        <path d={linePath(res.fast, s.x, s.y)} className="stroke-ma" />
        <path d={linePath(res.slow, s.x, s.y)} className="stroke-ma2" />
        {res.marks.map((m, k) => (
          <text key={k} x={s.x(m.i)} y={s.y(res.path[m.i]) + (m.buy ? 18 : -10)} textAnchor="middle" className={m.buy ? 'svg-label up' : 'svg-label down'}>
            {m.buy ? '▲' : '▼'}
          </text>
        ))}
      </svg>
      <div className="race">
        <div className={rule >= res.hold ? 'win' : ''}>
          <span className="quiet">📐 Rule: buy ▲ when fast crosses above slow, sell ▼ when below</span>
          <b className="num">{money(rule, 0)}</b>
        </div>
        <div className={res.hold > rule ? 'win' : ''}>
          <span className="quiet">💎 Just hold</span>
          <b className="num">{money(res.hold, 0)}</b>
        </div>
      </div>
      <p className="quiet center">Trend rules shine in long trends and get chopped up in sideways markets. Tests run: {runs}</p>
    </Frame>
  )
}

// ───────── P/E: which shop is the better deal? ─────────
export function PeBoard(props: BoardProps) {
  const [a, setA] = useState({ price: 100, profit: 10 })
  const [b, setB] = useState({ price: 300, profit: 10 })
  const [pick, setPick] = useState<'a' | 'b' | null>(null)
  const peA = a.price / a.profit
  const peB = b.price / b.profit
  const better = peA <= peB ? 'a' : 'b'
  useGoal(pick !== null && pick === better && peA !== peB, props)
  const card = (k: 'a' | 'b', v: typeof a, set: typeof setA, name: string) => {
    const pe = v.price / v.profit
    return (
      <div className={`shop ${pick === k ? (k === better ? 'right' : 'wrong') : ''}`}>
        <h4>{name}</h4>
        <label>
          For sale at <DragNumber value={v.price} min={20} max={600} step={10} px={3} format={(x) => '$' + x} onChange={(x) => (set({ ...v, price: x }), setPick(null))} />
        </label>
        <label>
          Profit a year <DragNumber value={v.profit} min={1} max={40} px={8} format={(x) => '$' + x} onChange={(x) => (set({ ...v, profit: x }), setPick(null))} />
        </label>
        <p className="big-num">
          P/E <b className="num">{pe.toFixed(1)}</b>
        </p>
        <p className="quiet small">= {pe.toFixed(1)} years of profit to earn back the price</p>
        <button className={`btn ${pick === k ? 'buy' : 'ghost'} ${props.hint >= 2 && k === better && !pick ? 'pulse' : ''}`} data-guide={k === 'a' ? 'board' : undefined} onClick={() => setPick(k)}>
          Better deal
        </button>
      </div>
    )
  }
  return (
    <Frame title="🍋 Two lemonade shops for sale">
      <ShopsScene peA={peA} peB={peB} pick={pick} better={better} />
      <div className="shops">
        {card('a', a, setA, '🍋 Sunny Stand')}
        {card('b', b, setB, '🍋 Fancy Stand')}
      </div>
      <p className="quiet center">{pick ? (pick === better ? 'Yes! Lower P/E = less money for each $1 of profit.' : 'Hmm — compare the two P/E numbers. Lower is cheaper.') : 'Both grow the same. Which one is the better deal?'}</p>
    </Frame>
  )
}

// ───────── dividends: the chicken and the eggs ─────────
export function Dividend(props: BoardProps) {
  const [shares, setShares] = useState(50)
  const [reinvest, setReinvest] = useState(false)
  useGoal(reinvest, props)
  const price = 40
  const yieldPct = 0.03
  const yearly = shares * price * yieldPct
  const grow = (re: boolean) => {
    let sh = shares
    let cash = 0
    let p = price
    for (let y = 0; y < 20; y++) {
      const div = sh * p * yieldPct
      if (re) sh += div / p
      else cash += div
      p *= 1.04
    }
    return sh * p + cash
  }
  return (
    <Frame title="🐔 The chicken that lays eggs">
      <DividendScene yearly={yearly} reinvest={reinvest} />
      <Slider label="Shares of Snack Shack (at $40)" value={shares} min={1} max={200} onChange={setShares} />
      <p className="big-num center">
        {Math.round(shares * price).toLocaleString()} dollars of shares → <b className="num up">{money(yearly)}</b> a year in dividends 🥚
      </p>
      <label className={`switch ${props.hint >= 2 ? 'pulse' : ''}`} data-guide="board">
        <input type="checkbox" checked={reinvest} onChange={(e) => setReinvest(e.target.checked)} />
        <span>Reinvest the eggs (hatch them into more chickens)</span>
      </label>
      <div className="race">
        <div className={!reinvest ? 'win' : ''}>
          <span className="quiet">After 20 years, spending the dividends</span>
          <b className="num">{money(grow(false), 0)}</b>
        </div>
        <div className={reinvest ? 'win' : ''}>
          <span className="quiet">After 20 years, reinvesting them</span>
          <b className="num">{money(grow(true), 0)}</b>
        </div>
      </div>
    </Frame>
  )
}

// ───────── Bitcoin halving ─────────
export function Halving(props: BoardProps) {
  const [year, setYear] = useState(2024)
  useGoal(year >= 2028 && year < 2032, props)
  const supplyAt = (y: number) => {
    let s = 0
    let reward = 50
    let t = 2009
    while (t < y && s < 21e6) {
      const span = Math.min(4, y - t)
      s += reward * 52_560 * span
      if (span === 4) reward /= 2
      t += 4
    }
    return Math.min(21e6, s)
  }
  const rewardAt = (y: number) => 50 / 2 ** Math.floor(Math.max(0, y - 2009) / 4)
  const years = Array.from({ length: 2141 - 2009 }, (_, i) => 2009 + i)
  const vals = years.map(supplyAt)
  const s = scaler(vals, 560, 180, 14, [0, 21e6])
  const xi = years.indexOf(year)
  return (
    <Frame title="⛏️ The Bitcoin halving">
      <HalvingScene year={year} reward={rewardAt(year)} />
      <svg viewBox="0 0 560 180" className="plot">
        <line x1="0" x2="560" y1={s.y(21e6)} y2={s.y(21e6)} className="ghost-line" />
        <text x="10" y={s.y(21e6) - 6} className="svg-small">
          21 million cap — forever
        </text>
        <path d={linePath(vals, s.x, s.y)} className="stroke-flame" />
        {[2012, 2016, 2020, 2024, 2028].map((y) => (
          <line key={y} x1={s.x(years.indexOf(y))} x2={s.x(years.indexOf(y))} y1="20" y2="170" className="tick-line" />
        ))}
        <circle cx={s.x(xi)} cy={s.y(vals[xi])} r="6" fill="var(--flame)" />
      </svg>
      <Slider label="Year" value={year} min={2009} max={2140} onChange={setYear} guide hot={props.hint >= 2} />
      <p className="center">
        In {year}: miners get <b className="num">{rewardAt(year) < 0.001 ? '~0' : rewardAt(year).toLocaleString(undefined, { maximumFractionDigits: 4 })} BTC</b> per block · about{' '}
        <b className="num">{((supplyAt(year) / 21e6) * 100).toFixed(1)}%</b> of all bitcoin exists
        {year >= 2028 && year < 2032 && <span className="up"> · the 2028 halving!</span>}
      </p>
    </Frame>
  )
}

// ───────── market cap ─────────
export function Mcap(props: BoardProps) {
  const [exp, setExp] = useState(-2.4)
  const p = 10 ** exp
  const cap = p * 420e9
  useGoal(exp >= 0, props)
  const bars = [
    { name: 'MoonPup at this price', v: cap, cls: 'flame' },
    { name: 'Biggest company on Earth (≈)', v: 4.5e12, cls: 'quiet' },
    { name: 'All Bitcoin at ~$50k', v: 1e12, cls: 'quiet' },
    { name: 'The whole world’s yearly economy (≈)', v: 110e12, cls: 'quiet' },
  ]
  const max = Math.max(...bars.map((b) => b.v))
  const fmt = (v: number) => (v >= 1e12 ? `$${(v / 1e12).toFixed(1)} trillion` : v >= 1e9 ? `$${(v / 1e9).toFixed(1)} billion` : `$${(v / 1e6).toFixed(0)} million`)
  return (
    <Frame title="🍕 The price of the whole pizza">
      <PizzaScene price={p} cap={cap} />
      <Slider label="MoonPup price" value={exp} min={-2.4} max={0} step={0.1} onChange={setExp} show={'$' + (p < 0.01 ? p.toFixed(4) : p.toFixed(2))} guide hot={props.hint >= 2} />
      <div className="mcap-bars">
        {bars.map((b) => (
          <div key={b.name} className="mcap-row">
            <span>{b.name}</span>
            <div className="bar">
              <i className={b.cls} style={{ width: `${Math.max(0.6, (Math.log10(b.v) - 8) / (Math.log10(max) - 8)) * 100}%` }} />
            </div>
            <b className="num">{fmt(b.v)}</b>
          </div>
        ))}
      </div>
      <p className="center">
        Market cap = price × 420 billion coins = <b className={`num ${cap > 1e12 ? 'down' : ''}`}>{fmt(cap)}</b>
        {cap > 1e12 && <span className="down"> — bigger than all of Bitcoin. Not cheap at all!</span>}
      </p>
      <p className="quiet small center">(bars use a squashed scale so the small ones stay visible)</p>
    </Frame>
  )
}

// ───────── stablecoin peg ─────────
export function Peg(props: BoardProps) {
  const [reserve, setReserve] = useState(100)
  const [run, setRun] = useState<number | null>(null)
  useGoal(run !== null && run < 0.99, props)
  return (
    <Frame
      title="🪙 Run a stablecoin vault"
      foot={
        <button className={`btn buy ${props.hint >= 2 && reserve < 100 ? 'pulse' : ''}`} onClick={() => setRun(Math.min(1, reserve / 100))}>
          Everyone cash out! 🏃
        </button>
      }
    >
      <VaultScene reserve={reserve} broke={run !== null && run < 0.99} />
      <div className="split">
        <div className="vault">
          <div className="vault-fill" style={{ height: `${Math.min(100, reserve / 1.2)}%` }} />
          <span>
            {reserve}% backed
            <br />
            <small>${(reserve * 10_000).toLocaleString()} for 1,000,000 coins</small>
          </span>
        </div>
        <div className="facts">
          <Slider label="Real dollars in the vault" value={reserve} min={0} max={120} step={5} onChange={(v) => (setReserve(v), setRun(null))} show={reserve + '%'} guide hot={props.hint >= 2} />
          {run !== null && (
            <p className={`big-num ${run >= 1 ? 'up' : 'down'}`}>
              {run >= 1 ? '✓ Everyone got $1 back. The coin stays at $1.00.' : `💥 Only ${money(run)} per coin was left. The coin lost its $1 peg!`}
            </p>
          )}
          <p className="quiet small">A good stablecoin keeps at least $1 of real money (or safe bonds) for every coin.</p>
        </div>
      </div>
    </Frame>
  )
}

export { pctS }
