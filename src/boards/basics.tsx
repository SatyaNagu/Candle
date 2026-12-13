import { useEffect, useRef, useState } from 'react'
import { CakeScene, ChainScene, ClockScene, ProfitScene, SlicesScene, SpreadScene } from './scenes2'
import { Blob, KitDefs, Label, seesaw } from '../ui/scenes/kit'
import { type BoardProps, useGoal, Slider, scaler, linePath, Frame, money, pctS } from './kit'
import { DragNumber } from '../ui/DragNumber'
import { store } from '../engine/store'
import { ASSET } from '../engine/assets'
import { price as fmtPrice, qty as fmtQty } from '../engine/format'

// ───────── slices: a company cut into 10 slices ─────────
export function Slices(props: BoardProps) {
  const [own, setOwn] = useState<boolean[]>(Array(10).fill(false))
  const [value, setValue] = useState(100)
  const [years, setYears] = useState(0)
  const n = own.filter(Boolean).length
  useGoal(n >= 2 && years > 0, props)
  const r = 110
  const slice = (i: number) => {
    const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2
    const a1 = ((i + 1) / 10) * Math.PI * 2 - Math.PI / 2
    const p = (a: number, rr = r) => `${130 + rr * Math.cos(a)},${130 + rr * Math.sin(a)}`
    return `M130,130 L${p(a0)} A${r},${r} 0 0,1 ${p(a1)} Z`
  }
  return (
    <Frame
      title="🍋 Lemon Lane Inc. — 10 slices"
      foot={
        <>
          <button className="btn buy" onClick={() => (setValue((v) => Math.round(v * 1.5)), setYears((y) => y + 1))} disabled={n === 0}>
            Great year! 📈
          </button>
          <button className="btn sell" onClick={() => (setValue((v) => Math.round(v * 0.7)), setYears((y) => y + 1))} disabled={n === 0}>
            Bad year 📉
          </button>
        </>
      }
    >
      <SlicesScene n={n} value={value} />
      <div className="split">
        <svg viewBox="0 0 260 260" className="pie" data-guide="board">
          {own.map((o, i) => (
            <path key={i} d={slice(i)} className={`pie-slice ${o ? 'own' : ''} ${props.hint >= 2 && !o && n < 2 ? 'pulse' : ''}`} onClick={() => setOwn((x) => x.map((v, k) => (k === i ? !v : v)))} />
          ))}
          <circle cx="130" cy="130" r="40" fill="var(--bg)" />
          <text x="130" y="126" textAnchor="middle" className="svg-big">
            {money(value, 0)}
          </text>
          <text x="130" y="146" textAnchor="middle" className="svg-small">
            whole company
          </text>
        </svg>
        <div className="facts">
          <p>
            You own <b>{n} of 10</b> slices = <b>{n * 10}%</b> of the company.
          </p>
          <p>
            Each slice is worth <b>{money(value / 10)}</b>. Your slices: <b className="up">{money((value / 10) * n)}</b>
          </p>
          <p className="quiet">Tap slices to buy them. Then see what a great (or bad) year does to your slices.</p>
        </div>
      </div>
    </Frame>
  )
}

// ───────── chain: a notebook nobody can secretly change ─────────
const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).slice(0, 6)
}
const PAGES = ['Mia → Leo: 2 ⭐', 'Leo → Ana: 1 ⭐', 'Ana → Sam: 3 ⭐', 'Sam → Mia: 1 ⭐', 'Mia → Ana: 2 ⭐']
export function Chain(props: BoardProps) {
  const [pages, setPages] = useState(PAGES)
  const sealed = useRef(
    PAGES.reduce<string[]>((acc, p, i) => {
      acc.push(hash(p + (acc[i - 1] ?? 'start')))
      return acc
    }, []),
  ).current
  const now = pages.reduce<string[]>((acc, p, i) => {
    acc.push(hash(p + (acc[i - 1] ?? 'start')))
    return acc
  }, [])
  const broken = now.map((h, i) => h !== sealed[i])
  const tampered = broken.some(Boolean)
  useGoal(tampered, props)
  return (
    <Frame title="⛓️ The shared notebook" foot={<button className="btn ghost" onClick={() => setPages(PAGES)}>Put it back</button>}>
      <ChainScene tampered={tampered} />
      <div className="chain">
        {pages.map((p, i) => (
          <div key={i} className={`block ${broken[i] ? 'broken' : ''}`}>
            <span className="eyebrow">Page {i + 1}</span>
            <b>{p}</b>
            <code>seal {now[i]}</code>
            {i < pages.length - 1 && <i className="link-line" />}
            <button className={`link small ${props.hint >= 2 && i === 1 && !tampered ? 'pulse' : ''}`} data-guide={i === 1 ? 'board' : undefined} onClick={() => setPages((ps) => ps.map((x, k) => (k === i ? x.replace(/\d/, (d) => String(Number(d) + 5)) : x)))}>
              Change it ✏️
            </button>
          </div>
        ))}
      </div>
      <p className={`chain-say ${tampered ? 'down' : 'up'}`}>
        {tampered
          ? '❌ The seals no longer match! The 9,999 other copies of the notebook all disagree, so the cheat is rejected.'
          : '✓ All seals match. Each page’s seal is made from its words AND the page before — try changing an old page.'}
      </p>
    </Frame>
  )
}

// ───────── tug of war: buyers vs sellers ─────────
/** The seesaw: more buyers tip it their way, and the price climbs. */
function TugScene({ buyers, sellers, knot }: { buyers: number; sellers: number; knot: number }) {
  const deg = -knot * 13
  const s = seesaw(260, 132, deg, 380)
  const nb = Math.max(1, Math.min(4, Math.round(buyers / 25)))
  const ns = Math.max(1, Math.min(4, Math.round(sellers / 25)))
  const bWin = buyers > sellers + 5
  const sWin = sellers > buyers + 5
  return (
    <svg viewBox="0 0 520 220" className="tug-scene" aria-label={`${nb} buyers and ${ns} sellers`}>
      <KitDefs />
      <ellipse cx="260" cy="200" rx="230" ry="26" fill="url(#k-floor)" />
      {s.node}
      {[-170, -125, -80, -35].slice(0, nb).map((d) => {
        const [x, y] = s.at(d)
        return <Blob key={d} x={x} y={y} s={0.72} tone="mint" face={bWin ? 'happy' : sWin ? 'sad' : 'calm'} />
      })}
      {[170, 125, 80, 35].slice(0, ns).map((d) => {
        const [x, y] = s.at(d)
        return <Blob key={d} x={x} y={y} s={0.72} tone="rose" face={sWin ? 'happy' : bWin ? 'sad' : 'calm'} />
      })}
      <Label x={s.at(-110)[0]} y={Math.min(s.at(-110)[1] - 92, 60)} text={`Buyers ${buyers}`} tone="mint" size={17} />
      <Label x={s.at(110)[0]} y={Math.min(s.at(110)[1] - 92, 60)} text={`Sellers ${sellers}`} tone="rose" size={17} />
    </svg>
  )
}

export function TugOfWar(props: BoardProps) {
  const [buyers, setBuyers] = useState(50)
  const [sellers, setSellers] = useState(50)
  const [pts, setPts] = useState<number[]>([100])
  const peak = useRef(100)
  const reached = useRef(false)
  const [ok, setOk] = useState(false)
  const bRef = useRef(buyers)
  const sRef = useRef(sellers)
  bRef.current = buyers
  sRef.current = sellers
  useEffect(() => {
    const iv = window.setInterval(() => {
      setPts((old) => {
        const last = old[old.length - 1]
        const push = (bRef.current - sRef.current) / 50
        const next = last * Math.exp(0.006 * push + 0.003 * (Math.random() - 0.5))
        if (next > peak.current) peak.current = next
        if (next >= 120) reached.current = true
        if (reached.current && next <= peak.current * 0.95) setOk(true)
        return [...old.slice(-149), next]
      })
    }, 80)
    return () => window.clearInterval(iv)
  }, [])
  useGoal(ok, props)
  const last = pts[pts.length - 1]
  const s = scaler(pts, 520, 200, 12, [90, 125])
  const knot = Math.max(-1, Math.min(1, (buyers - sellers) / 100))
  return (
    <Frame title="🪢 Buyers vs sellers">
      <div className="tug">
        <TugScene buyers={buyers} sellers={sellers} knot={knot} />
        <svg viewBox="0 0 520 200" className="plot">
          <line x1="0" x2="520" y1={s.y(120)} y2={s.y(120)} className="goal-line" />
          <text x="8" y={s.y(120) - 6} className="svg-small">
            goal +20%
          </text>
          <path d={linePath(pts, s.x, s.y)} className={last >= 100 ? 'stroke-up' : 'stroke-down'} />
        </svg>
        <p className="big-num">
          Price <b className="num">{money(last)}</b> <span className={last >= 100 ? 'up' : 'down'}>{pctS(last / 100 - 1, 1)}</span>
          {reached.current && !ok && <span className="quiet"> — now push it back down!</span>}
        </p>
        <div className="row2">
          <Slider label="Buyers" value={buyers} min={0} max={100} onChange={setBuyers} guide hot={props.hint >= 2 && !reached.current} />
          <Slider label="Sellers" value={sellers} min={0} max={100} onChange={setSellers} hot={props.hint >= 2 && reached.current} />
        </div>
      </div>
    </Frame>
  )
}

// ───────── cake: buying a slice of something expensive ─────────
export function Cake(props: BoardProps) {
  const [usd, setUsd] = useState(25)
  const [touched, setTouched] = useState(false)
  useGoal(touched && usd === 10, props)
  const items = ['BTC', 'ZAPP', 'PIE', 'MOON'].map((id) => ({ a: ASSET[id], p: store.market.rt[id].price }))
  const frac = Math.min(1, usd / items[0].p)
  const angle = Math.max(0.02, frac * 2 * Math.PI * 400)
  return (
    <Frame title="🎂 How big is your slice?">
      <CakeScene usd={usd} frac={frac} />
      <div className="split">
        <div className="center-col">
          <DragNumber
            className="amount huge"
            guide="board"
            label="Dollars to spend"
            value={usd}
            min={1}
            max={100}
            px={6}
            format={(v) => '$' + v}
            onChange={(v) => {
              setUsd(v)
              setTouched(true)
            }}
          />
          <p className="quiet small">drag left or right</p>
          <svg viewBox="0 0 160 160" width="150">
            <circle cx="80" cy="80" r="70" fill="var(--raise-2)" stroke="var(--line-hi)" />
            <path d={`M80,80 L80,10 A70,70 0 0,1 ${80 + 70 * Math.sin(Math.min(angle, 6.2))},${80 - 70 * Math.cos(Math.min(angle, 6.2))} Z`} fill="var(--flame)" />
            <text x="80" y="150" textAnchor="middle" className="svg-small">
              your slice of 1 Bitcoin (×400 zoom!)
            </text>
          </svg>
        </div>
        <table className="slice-table">
          <tbody>
            {items.map(({ a, p }) => (
              <tr key={a.id}>
                <td>
                  {a.emoji} {a.name}
                </td>
                <td className="num quiet">{fmtPrice(p)} each</td>
                <td className="num">
                  <b>{fmtQty(usd / p, a.kind)}</b> {a.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  )
}

// ───────── profit: buy price vs sell price ─────────
export function Profit(props: BoardProps) {
  const [buy, setBuy] = useState(10)
  const [sell, setSell] = useState(12)
  const r = sell / buy - 1
  useGoal(Math.abs(r - 0.5) < 0.0001, props)
  return (
    <Frame title="📏 Profit, loss and percent">
      <ProfitScene buy={buy} sell={sell} />
      <div className="pl">
        <div className="pl-col">
          <span className="quiet">You buy at</span>
          <DragNumber className="amount" value={buy} min={1} max={100} px={8} format={(v) => '$' + v} onChange={setBuy} label="Buy price" />
        </div>
        <div className="pl-arrow">→</div>
        <div className="pl-col">
          <span className="quiet">You sell at</span>
          <DragNumber className="amount" guide="board" value={sell} min={1} max={150} px={6} format={(v) => '$' + v} onChange={setSell} label="Sell price" />
        </div>
      </div>
      <div className="pl-bars">
        <div className="pl-bar" style={{ height: `${Math.min(100, buy)}%` }}>
          <span>{money(buy, 0)}</span>
        </div>
        <div className={`pl-bar ${sell >= buy ? 'up' : 'down'}`} style={{ height: `${Math.min(100, sell * 0.66)}%` }}>
          <span>{money(sell, 0)}</span>
        </div>
      </div>
      <p className="big-num">
        {sell >= buy ? 'Profit' : 'Loss'} <b className={`num ${sell >= buy ? 'up' : 'down'}`}>{money(sell - buy)}</b> per share ={' '}
        <b className={`num ${r >= 0 ? 'up' : 'down'}`}>{pctS(r, 1)}</b>
      </p>
      <p className="quiet center">
        ({money(sell, 0)} − {money(buy, 0)}) ÷ {money(buy, 0)} = {pctS(r, 1)}
      </p>
    </Frame>
  )
}

// ───────── spread: the fruit stand ─────────
export function Spread(props: BoardProps) {
  const [busy, setBusy] = useState(false)
  const [coins, setCoins] = useState(10)
  const [apples, setApples] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const bid = busy ? 0.99 : 0.95
  const ask = busy ? 1.01 : 1.05
  useGoal(log.some((l) => l.startsWith('Sold')), props)
  const q = store.market.quote(store.ui.asset)
  return (
    <Frame title="🍎 The fruit stand">
      <SpreadScene busy={busy} coins={coins} apples={apples} />
      <div className="split">
        <div className="stand">
          <div className="stand-board">
            <div>
              <span className="quiet">We BUY apples at</span>
              <b className="down">{money(bid)}</b>
              <small>(the bid)</small>
            </div>
            <div>
              <span className="quiet">We SELL apples at</span>
              <b className="up">{money(ask)}</b>
              <small>(the ask)</small>
            </div>
          </div>
          <div className="row2" data-guide="board">
            <button className={`btn buy ${props.hint >= 2 && apples === 0 ? 'pulse' : ''}`} disabled={coins < ask} onClick={() => (setCoins((c) => c - ask), setApples((a) => a + 1), setLog((l) => [`Bought 1 apple for ${money(ask)}`, ...l]))}>
              Buy an apple
            </button>
            <button className={`btn sell ${props.hint >= 2 && apples > 0 ? 'pulse' : ''}`} disabled={!apples} onClick={() => (setCoins((c) => c + bid), setApples((a) => a - 1), setLog((l) => [`Sold it back for ${money(bid)}`, ...l]))}>
              Sell it back
            </button>
          </div>
          <label className="switch">
            <input type="checkbox" checked={busy} onChange={(e) => setBusy(e.target.checked)} />
            <span>Busy market (lots of buyers and sellers)</span>
          </label>
        </div>
        <div className="facts">
          <p>
            Your coins: <b className={`num ${coins >= 10 ? 'up' : 'down'}`}>{money(coins)}</b> · apples: <b>{apples}</b>
          </p>
          {log.slice(0, 4).map((l, i) => (
            <p key={i} className="quiet small">
              {l}
            </p>
          ))}
          {coins < 10 && !apples && <p className="down">You lost {money(10 - coins)} without the apple changing at all. That’s the spread!</p>}
          <p className="quiet small">
            Right now {ASSET[store.ui.asset].name}: ask {fmtPrice(q.ask)} · bid {fmtPrice(q.bid)}
          </p>
        </div>
      </div>
    </Frame>
  )
}

// ───────── clock: when are markets open? ─────────
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export function Clock(props: BoardProps) {
  const [day, setDay] = useState(0)
  const [min, setMin] = useState(10 * 60)
  const svg = useRef<SVGSVGElement>(null)
  const weekday = day < 5
  const main = weekday && min >= 570 && min < 960
  const night = weekday && (min >= 1200 || min < 240)
  useGoal(!main, props)
  const ang = (m: number) => (m / 1440) * Math.PI * 2 - Math.PI / 2
  const pt = (m: number, r: number) => [110 + r * Math.cos(ang(m)), 110 + r * Math.sin(ang(m))]
  const arc = (a: number, b: number, r: number) => {
    const [x0, y0] = pt(a, r)
    const [x1, y1] = pt(b, r)
    const large = (b - a + 1440) % 1440 > 720 ? 1 : 0
    return `M${x0},${y0} A${r},${r} 0 ${large},1 ${x1},${y1}`
  }
  const drag = (e: React.PointerEvent) => {
    if (!(e.buttons & 1)) return
    const r = svg.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 220 - 110
    const y = ((e.clientY - r.top) / r.height) * 220 - 110
    let a = Math.atan2(y, x) + Math.PI / 2
    if (a < 0) a += Math.PI * 2
    setMin(Math.round(((a / (Math.PI * 2)) * 1440) / 15) * 15 % 1440)
  }
  const [hx, hy] = pt(min, 78)
  const h12 = ((Math.floor(min / 60) + 11) % 12) + 1
  return (
    <Frame title="🕰️ Spin the clock">
      <ClockScene open={main} night={min < 360 || min >= 1080} />
      <div className="split">
        <svg ref={svg} viewBox="0 0 220 220" className="dial" onPointerDown={drag} onPointerMove={drag} data-guide="board">
          <circle cx="110" cy="110" r="96" className="dial-ring" />
          <path d={arc(0, 1439, 96)} className="arc-crypto" />
          {weekday && <path d={arc(570, 960, 82)} className="arc-stock" />}
          {weekday && <path d={arc(1200, 240, 82)} className="arc-night" />}
          {[0, 6, 12, 18].map((h) => {
            const [x, y] = pt(h * 60, 60)
            return (
              <text key={h} x={x} y={y + 3} textAnchor="middle" className="svg-small">
                {h === 0 ? '12am' : h === 12 ? '12pm' : h < 12 ? `${h}am` : `${h - 12}pm`}
              </text>
            )
          })}
          <line x1="110" y1="110" x2={hx} y2={hy} stroke="var(--flame)" strokeWidth="3" strokeLinecap="round" />
          <circle cx={hx} cy={hy} r="9" fill="var(--flame)" className={props.hint >= 2 ? 'pulse' : ''} />
          <circle cx="110" cy="110" r="4" fill="var(--flame)" />
        </svg>
        <div className="facts">
          <div className="day-chips">
            {DAYS.map((d, i) => (
              <button key={d} className={`chip-btn ${day === i ? 'on' : ''}`} onClick={() => setDay(i)}>
                {d}
              </button>
            ))}
          </div>
          <p className="big-num">
            {DAYS[day]} {h12}:{String(min % 60).padStart(2, '0')} {min < 720 ? 'AM' : 'PM'}
          </p>
          <p>
            Stocks (main session):{' '}
            <b className={main ? 'up' : 'down'}>{main ? 'OPEN 🔔' : night ? 'quiet night session only' : 'closed 😴'}</b>
          </p>
          <p>
            Crypto: <b className="up">OPEN 🌙 (always)</b>
          </p>
          <p className="quiet small">Drag the orange hand around the clock, or pick a day.</p>
        </div>
      </div>
    </Frame>
  )
}
