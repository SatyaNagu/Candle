// Live 3D scenes for the hands-on boards: each one follows what you do on the board.
import type { ReactNode } from 'react'
import { Blob, Burst, Coin, Img, KitDefs, Label, PieBig, Spark, seesaw, COLOR, Block } from '../ui/scenes/kit'

const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US')

export function Stage({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 520 170" className="board-scene" aria-label={label}>
      <KitDefs />
      <ellipse cx="260" cy="150" rx="240" ry="26" fill="url(#k-floor)" />
      {children}
    </svg>
  )
}

/** Leverage: a little push lifts a big box — until it comes crashing down. */
export function LeverageScene({ lev, boom, value }: { lev: number; boom: boolean; value: number | null }) {
  const L = Math.min(50, lev)
  const deg = boom ? 12 : -4 - L * 0.22
  const s = seesaw(250, 104, deg, 330)
  const [px, py] = s.at(-150)
  const [bx, by] = s.at(130)
  const size = 26 + L * 1.3
  return (
    <Stage label={`Leverage ${lev} times`}>
      {s.node}
      <Blob x={px} y={py} s={0.6} tone="lilac" face={boom ? 'wow' : 'happy'} />
      <Block x={bx - size / 2} y={by - size - 4} w={size} h={size} tone={boom ? 'rose' : 'gold'} text={`×${lev}`} depth={Math.min(12, size / 5)} />
      {boom ? (
        <>
          <Burst x={bx} y={by - size - 10} color={COLOR.rose} />
          <Label x={bx} y={22} text="Liquidated!" tone="rose" size={16} />
        </>
      ) : (
        value !== null && <Label x={bx} y={22} text={`Your $100 → ${money(value)}`} tone={value >= 100 ? 'mint' : 'rose'} size={15} />
      )}
    </Stage>
  )
}

const EGG_TONES = ['mint', 'gold', 'sky', 'lilac', 'flame', 'rose'] as const

/** Eggs in a basket: one egg per pick; after a shake the worst egg cracks. */
export function BasketScene({ picks, shaken, worst }: { picks: string[]; shaken: boolean; worst?: string }) {
  return (
    <Stage label={`${picks.length} eggs in the basket`}>
      <Img name="basket" x={260} y={104} s={140} />
      {picks
        .filter((id) => !(shaken && id === worst))
        .slice(0, 6)
        .map((id, i, arr) => {
          const x = 260 + (i - (arr.length - 1) / 2) * 26
          const y = 58 - (i % 2) * 8
          return <ellipse key={id} cx={x} cy={y} rx="13" ry="17" fill={`url(#k-${EGG_TONES[i % EGG_TONES.length]})`} filter="url(#k-shadow)" />
        })}
      {shaken && worst && (
        <g>
          <ellipse cx="410" cy="146" rx="20" ry="9" fill="url(#k-rose)" />
          <path d="M393,142 l7,-7 l6,6 l7,-8 l6,7 l7,-6" stroke="#fff" strokeWidth="2.5" fill="none" />
          <Label x={410} y={108} text={`${worst} cracked`} tone="rose" size={14} />
        </g>
      )}
      <Label x={120} y={40} text={picks.length >= 4 ? `${picks.length} eggs — safer` : picks.length === 1 ? 'All in one egg!' : `${picks.length} eggs`} tone={picks.length >= 4 ? 'mint' : 'rose'} size={15} />
    </Stage>
  )
}

/** Calm lake or stormy sea: the waves follow how wild the price is. */
export function StormScene({ vol }: { vol: number }) {
  const amp = 3 + vol * 4.2
  const wave = (y: number, phase: number) => {
    let d = `M0,${y}`
    for (let x = 0; x <= 520; x += 20) d += ` L${x},${y + Math.sin(x / 34 + phase) * amp}`
    return d
  }
  const stormy = vol >= 4
  const boatY = 104 + Math.sin(260 / 34) * amp
  return (
    <Stage label={stormy ? 'A stormy sea' : 'A calm lake'}>
      {stormy && <Img name="high_voltage" x={420} y={34} s={52} />}
      <path d={`${wave(112, 0)} L520,170 L0,170 Z`} fill={stormy ? 'url(#k-rose-v)' : 'url(#k-sky-v)'} opacity="0.35" />
      <g transform={`rotate(${stormy ? Math.min(18, vol * 2.4) : 2} 260 ${boatY})`}>
        <path d={`M218,${boatY - 6} h84 l-14,20 h-56 z`} fill="url(#k-gold)" filter="url(#k-shadow)" />
        <Blob x={260} y={boatY - 4} s={0.45} tone="mint" face={stormy ? 'wow' : 'happy'} />
      </g>
      <path d={wave(116, 1.2)} fill="none" stroke={stormy ? COLOR.rose : COLOR.mint} strokeWidth="4" strokeLinecap="round" />
      <Label x={110} y={36} text={stormy ? 'Stormy sea' : vol <= 2 ? 'Calm lake' : 'A bit choppy'} tone={stormy ? 'rose' : 'mint'} size={15} />
    </Stage>
  )
}

/** Position size: the slice of your money you put at risk. */
export function SizerScene({ riskPct, risk }: { riskPct: number; risk: number }) {
  const span = Math.max(0.025, Math.min(0.5, (riskPct / 100) * 2.2))
  const safe = riskPct <= 2
  return (
    <Stage label={`Risking ${riskPct}%`}>
      <PieBig cx={250} cy={92} r={86} tone="lilac" slice={safe ? 'flame' : 'rose'} from={-0.02} to={-0.02 + span} lift={18} />
      <Label x={410} y={46} text={`Risk ${riskPct}% = $${risk.toFixed(2)}`} tone={safe ? 'flame' : 'rose'} size={15} />
      {!safe && <Label x={110} y={46} text="Too big a slice!" tone="rose" size={14} />}
    </Stage>
  )
}

/** The snowball grows the longer you hold. */
export function SnowballScene({ years, total, put }: { years: number; total: number; put: number }) {
  const growth = Math.max(0, total / Math.max(1, put) - 1)
  const r = 14 + Math.min(52, growth * 34 + years * 0.6)
  const x = 90 + Math.min(330, years * 10)
  const y = 40 + (x - 40) * 0.2
  return (
    <Stage label={`After ${years} years`}>
      <path d="M20,40 Q260,70 520,150 L520,170 L20,170 Z" fill="url(#k-plank)" opacity="0.3" />
      <g filter="url(#k-shadow)">
        <circle cx={x} cy={y + 30 - r} r={r} fill="#f4f6ff" />
        <circle cx={x - r * 0.3} cy={y + 30 - r * 1.3} r={r * 0.33} fill="#fff" />
      </g>
      <Blob x={x - r - 20} y={y + 34} s={0.45} tone="lilac" face="happy" />
      <Label x={Math.min(440, x + 20)} y={22} text={`${years} years → ${money(total)}`} tone="mint" size={15} />
    </Stage>
  )
}

/** The hen that lays dividend eggs; reinvested eggs hatch into more hens. */
export function DividendScene({ yearly, reinvest }: { yearly: number; reinvest: boolean }) {
  const eggs = Math.max(1, Math.min(7, Math.round(yearly / 40)))
  return (
    <Stage label={`${money(yearly)} a year in dividends`}>
      <Blob x={150} y={142} s={0.85} tone="gold" face="happy" />
      <path d="M150,62 l-6,-10 l6,4 l6,-4 z" fill="#ff6f8a" />
      {Array.from({ length: eggs }, (_, i) =>
        reinvest ? (
          <Blob key={i} x={250 + i * 34} y={146} s={0.32} tone="gold" face="happy" />
        ) : (
          <ellipse key={i} cx={250 + i * 34} cy={136} rx="11" ry="14" fill="url(#k-gold)" filter="url(#k-shadow)" />
        ),
      )}
      <Label x={330} y={40} text={reinvest ? 'Eggs hatch into more hens' : `${money(yearly)} a year`} tone={reinvest ? 'mint' : 'flame'} size={15} />
      {reinvest && <Spark x={460} y={70} s={0.8} />}
    </Stage>
  )
}

/** Bitcoin's block reward: the coins get cut in half every four years. */
export function HalvingScene({ year, reward }: { year: number; reward: number }) {
  const n = Math.max(1, Math.min(7, Math.round(Math.log2(reward * 8 + 1))))
  return (
    <Stage label={`${reward} bitcoin per block in ${year}`}>
      {Array.from({ length: n }, (_, i) => (
        <Coin key={i} x={150 + i * 40} y={110 - (i % 2) * 14} r={20} sym="B" />
      ))}
      <Img name="hourglass_done" x={440} y={100} s={70} />
      <Label x={260} y={30} text={`${year}: ${reward >= 1 ? reward : reward.toFixed(reward >= 0.1 ? 2 : 4)} BTC per block`} tone="flame" size={15} />
    </Stage>
  )
}
