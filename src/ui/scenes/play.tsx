// Scenes you can play with: tap things in the picture and the idea reacts.
import type { ReactElement, ReactNode } from 'react'
import { Blob, Block, Burst, Candle, Coin, Coins, Floor, GlowLine, Img, Label, Level, Panel, PieBig, Spark, Txt, seesaw, COLOR } from './kit'

export interface Play {
  st: Record<string, number>
  /** Step a value on to the next one (wrapping round after `max`). */
  tap: (key: string, max: number) => void
  set: (key: string, v: number) => void
}
export interface Playable {
  hint: string
  init?: Record<string, number>
  art: (p: Play) => ReactElement
}

/** Something in the picture you can tap. */
export const T = ({ on, children }: { on: () => void; children: ReactNode }) => (
  <g className="k-tap" onClick={on}>
    {children}
  </g>
)
export const pick = <V,>(list: V[], i = 0) => list[Math.max(0, Math.min(list.length - 1, i))]

export const PLAY: Record<string, Playable> = {
  'supply-demand': {
    hint: 'Tap the buyers or the sellers to add more people',
    init: { b: 2, s: 0 },
    art: ({ st, tap }) => {
      const nb = (st.b ?? 0) + 1
      const ns = (st.s ?? 0) + 1
      const diff = nb - ns
      const sw = seesaw(322, 250, Math.max(-16, Math.min(16, -diff * 4.5)), 440)
      const end = diff > 0 ? 86 : diff < 0 ? 250 : 170
      const line = [[50, 250], [150, 210], [250, 230], [350, 190], [440, 200], [520, (200 + end) / 2], [596, end]]
      return (
        <>
          <Floor />
          <GlowLine pts={line} tone={diff > 0 ? 'mint' : diff < 0 ? 'rose' : 'lilac'} w={3} arrow opacity={0.8} />
          {sw.node}
          <T on={() => tap('b', 5)}>
            <rect x="40" y="60" width="280" height="250" fill="transparent" />
            {Array.from({ length: nb }, (_, i) => {
              const [x, y] = sw.at(-66 - i * 40)
              return <Blob key={i} x={x} y={y} s={0.8} tone="mint" face={diff > 0 ? 'happy' : diff < 0 ? 'sad' : 'calm'} />
            })}
            <Label x={sw.at(-130)[0]} y={110} text={`Buyers ${nb}`} tone="mint" />
          </T>
          <T on={() => tap('s', 5)}>
            <rect x="330" y="60" width="270" height="250" fill="transparent" />
            {Array.from({ length: ns }, (_, i) => {
              const [x, y] = sw.at(66 + i * 40)
              return <Blob key={i} x={x} y={y} s={0.8} tone="rose" face={diff < 0 ? 'happy' : diff > 0 ? 'sad' : 'calm'} />
            })}
            <Label x={sw.at(130)[0]} y={70} text={`Sellers ${ns}`} tone="rose" />
          </T>
          <Label x={560} y={end < 150 ? end + 40 : end - 34} text={diff > 0 ? 'Price ↑' : diff < 0 ? 'Price ↓' : 'Price steady'} tone={diff > 0 ? 'mint' : diff < 0 ? 'rose' : 'lilac'} size={16} tail="none" />
        </>
      )
    },
  },
  trading: {
    hint: 'Tap the seller to change the selling price',
    init: { p: 2 },
    art: ({ st, tap }) => {
      const sell = (st.p ?? 0) + 1
      const d = sell - 2
      const tone = d > 0 ? 'mint' : d < 0 ? 'rose' : 'lilac'
      const endY = 220 - d * 50
      return (
        <>
          <Floor />
          <GlowLine pts={[[90, 220], [200, 230], [300, (220 + endY) / 2 + 10], [420, endY + 8], [500, endY]]} tone={tone} w={3} arrow opacity={0.8} />
          <Blob x={140} y={312} tone="lilac" face="calm" />
          <Coin x={140} y={196} r={20} />
          <Label x={140} y={144} text="Buy at $2" tone="lilac" />
          <T on={() => tap('p', 4)}>
            <Blob x={500} y={312} tone={tone} face={d >= 0 ? 'happy' : 'sad'} />
            <Coin x={500} y={196} r={18 + sell * 3} />
            <Label x={500} y={136} text={`Sell at $${sell}`} tone={tone} />
          </T>
          <Label x={320} y={70} text={d > 0 ? `+$${d} profit` : d < 0 ? `−$${-d} loss` : 'Break even'} tone={tone} size={18} tail="none" />
        </>
      )
    },
  },
  stock: {
    hint: 'Tap the pie to buy more slices',
    init: { n: 0 },
    art: ({ st, tap }) => {
      const n = (st.n ?? 0) + 1
      return (
        <>
          <Floor />
          <Img name="classical_building" x={480} y={150} s={180} />
          <T on={() => tap('n', 4)}>
            <PieBig cx={250} cy={236} r={100} tone="mint" slice="flame" from={-0.5} to={-0.5 + n * 0.2} lift={16} />
          </T>
          <Label x={250} y={96} text={`You own ${n} of 10 slices`} tone="flame" size={19} />
          <Spark x={110} y={130} />
        </>
      )
    },
  },
  fraction: {
    hint: 'Tap the coin to spend more',
    init: { a: 1 },
    art: ({ st, tap }) => {
      const amt = pick([5, 10, 25, 50], st.a)
      const span = 0.04 + amt / 140
      return (
        <>
          <Floor />
          <PieBig cx={290} cy={230} r={115} tone="gold" slice="rose" from={0} to={span} lift={34} />
          <T on={() => tap('a', 4)}>
            <Coin x={490} y={150} r={22 + amt / 4} />
          </T>
          <Label x={490} y={90 - amt / 4} text={`$${amt} buys this slice`} tone="flame" size={18} />
        </>
      )
    },
  },
  candle: {
    hint: 'Tap the candle to flip the day',
    init: { d: 0 },
    art: ({ st, tap }) => {
      const up = !st.d
      const marks: [number, string][] = [
        [50, 'High'],
        [110, up ? 'Close' : 'Open'],
        [250, up ? 'Open' : 'Close'],
        [300, 'Low'],
      ]
      return (
        <>
          <Floor />
          <T on={() => tap('d', 2)}>
            <rect x="270" y="40" width="120" height="270" fill="transparent" />
            <Candle x={330} top={110} h={140} w={62} up={up} hi={50} lo={300} />
          </T>
          {marks.map(([y, t]) => (
            <g key={t}>
              <path d={`M370,${y} H440`} stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 5" />
              <Label x={490} y={y} text={t} tone={t === 'Close' ? (up ? 'mint' : 'rose') : 'lilac'} size={16} tail="left" />
            </g>
          ))}
          <Label x={200} y={70} text={up ? 'Closed higher' : 'Closed lower'} tone={up ? 'mint' : 'rose'} size={17} tail="none" />
        </>
      )
    },
  },
  trend: {
    hint: 'Tap the chart to change the trend',
    art: ({ st, tap }) => {
      const m = st.m ?? 0
      const ys = [
        [290, 220, 250, 170, 205, 120, 150, 70],
        [70, 140, 110, 190, 160, 240, 210, 290],
        [180, 130, 220, 140, 215, 135, 210, 160],
      ][m]
      const pts = ys.map((y, i) => [60 + i * 76, y])
      const tone = m === 0 ? 'mint' : m === 1 ? 'rose' : 'lilac'
      return (
        <>
          <Floor />
          <T on={() => tap('m', 3)}>
            <rect x="40" y="40" width="580" height="280" fill="transparent" />
            <GlowLine pts={pts} sharp arrow w={5} tone={tone} />
            {pts.slice(1).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="8" fill={i % 2 ? COLOR.mint : COLOR.flame} />
            ))}
          </T>
          <Label x={320} y={46} text={m === 0 ? 'Uptrend: higher highs & lows' : m === 1 ? 'Downtrend: lower highs & lows' : 'Sideways: no clear direction'} tone={tone} size={17} tail="none" />
        </>
      )
    },
  },
  'stop-loss': {
    hint: 'Tap the shield to move your stop',
    init: { k: 0 },
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const y = [170, 215, 262][k]
      const loss = [2, 5, 10][k]
      const xAt = 220 + (y - 140) * 1.3
      return (
        <>
          <Floor />
          <Level y={y} tone="rose" text={`Stop: −$${loss}`} />
          <GlowLine pts={[[70, 90], [150, 112], [220, 140], [xAt, y]]} tone="rose" w={5} />
          <GlowLine pts={[[xAt, y], [xAt + 80, y + 40], [590, 320]]} tone="rose" w={3} dash="6 8" opacity={0.45} />
          <T on={() => tap('k', 3)}>
            <Img name="shield" x={xAt} y={y} s={86} />
          </T>
          <Label x={160} y={300} text={k === 0 ? 'Tight stop — small loss' : k === 1 ? 'Middle stop' : 'Loose stop — bigger loss'} tone={k === 2 ? 'rose' : 'mint'} size={16} tail="none" />
        </>
      )
    },
  },
  diversify: {
    hint: 'Tap the basket to add eggs',
    init: { n: 0 },
    art: ({ st, tap }) => {
      const n = (st.n ?? 0) + 1
      const tones = ['mint', 'gold', 'sky', 'lilac', 'flame']
      return (
        <>
          <Floor />
          <T on={() => tap('n', 5)}>
            <Img name="basket" x={300} y={214} s={220} />
            {Array.from({ length: n }, (_, i) => (
              <ellipse key={i} cx={300 + (i - (n - 1) / 2) * 40} cy={150 - (i % 2) * 14} rx="20" ry="26" fill={`url(#k-${tones[i]})`} filter="url(#k-shadow)" />
            ))}
          </T>
          <Label x={300} y={58} text={n === 1 ? 'All in one egg!' : n >= 4 ? `${n} eggs — spread out` : `${n} eggs`} tone={n === 1 ? 'rose' : n >= 4 ? 'mint' : 'lilac'} />
        </>
      )
    },
  },
  leverage: {
    hint: 'Tap the box to add leverage',
    init: { k: 0 },
    art: ({ st, tap }) => {
      const lev = pick([2, 5, 10, 25], st.k)
      const sw = seesaw(300, 240, -6 - lev * 0.35, 400)
      const [px, py] = sw.at(-170)
      const [bx, by] = sw.at(150)
      const size = 50 + lev * 3
      const risky = lev >= 10
      return (
        <>
          <Floor />
          {sw.node}
          <Blob x={px} y={py} s={0.8} tone="lilac" face={risky ? 'wow' : 'happy'} />
          <T on={() => tap('k', 4)}>
            <Block x={bx - size / 2} y={by - size - 6} w={size} h={size} tone={risky ? 'rose' : 'gold'} text={`×${lev}`} />
          </T>
          <Label x={bx} y={Math.max(36, by - size - 50)} text={risky ? `A ${Math.round(100 / lev)}% drop wipes you out` : 'Wins and losses ×' + lev} tone={risky ? 'rose' : 'flame'} size={16} />
        </>
      )
    },
  },
  volatility: {
    hint: 'Tap the sea to change the weather',
    art: ({ st, tap }) => {
      const storm = !!st.w
      const amp = storm ? 46 : 8
      let d = 'M40,200'
      for (let x = 40; x <= 600; x += 20) d += ` L${x},${200 + Math.sin(x / 40) * amp}`
      return (
        <>
          <Floor />
          {storm && <Img name="high_voltage" x={470} y={70} s={80} />}
          <T on={() => tap('w', 2)}>
            <path d={`${d} L600,330 L40,330 Z`} fill={storm ? 'url(#k-rose-v)' : 'url(#k-sky-v)'} opacity="0.35" />
            <path d={d} fill="none" stroke={storm ? COLOR.rose : COLOR.mint} strokeWidth="5" strokeLinecap="round" />
            <g transform={`rotate(${storm ? 16 : 2} 300 ${200 + Math.sin(300 / 40) * amp})`}>
              <path d={`M250,${190 + Math.sin(300 / 40) * amp} h100 l-16,22 h-68 z`} fill="url(#k-gold)" filter="url(#k-shadow)" />
              <Blob x={300} y={192 + Math.sin(300 / 40) * amp} s={0.55} tone="mint" face={storm ? 'wow' : 'happy'} />
            </g>
          </T>
          <Label x={150} y={70} text={storm ? 'Stormy: big swings' : 'Calm: small moves'} tone={storm ? 'rose' : 'mint'} size={18} tail="none" />
        </>
      )
    },
  },
  'position-size': {
    hint: 'Tap the slice to risk more',
    init: { k: 1 },
    art: ({ st, tap }) => {
      const pct = pick([1, 2, 5, 10], st.k)
      const safe = pct <= 2
      return (
        <>
          <Floor />
          <T on={() => tap('k', 4)}>
            <PieBig cx={290} cy={220} r={130} tone="lilac" slice={safe ? 'flame' : 'rose'} from={-0.1} to={-0.1 + 0.02 + pct * 0.025} lift={30} />
          </T>
          <Label x={480} y={110} text={`Risk ${pct}% = $${pct}`} tone={safe ? 'flame' : 'rose'} />
          {!safe && <Label x={140} y={90} text="Too big!" tone="rose" size={17} />}
          <Txt x={290} y={330} size={20} color="#d6cbff">
            Your $100
          </Txt>
        </>
      )
    },
  },
  'risk-reward': {
    hint: 'Tap the reward to make it bigger',
    init: { r: 2 },
    art: ({ st, tap }) => {
      const r = (st.r ?? 0) + 1
      const deg = Math.min(16, (r - 1) * 5)
      const size = 34 + r * 16
      return (
        <>
          <Floor />
          <path d="M320,300 L340,300 L330,140 Z" fill="url(#k-plank)" />
          <g transform={`rotate(${deg} 330 140)`}>
            <rect x="150" y="132" width="360" height="14" rx="7" fill="url(#k-plank)" />
            <Block x={168} y={98} w={44} h={34} tone="rose" depth={8} />
            <T on={() => tap('r', 4)}>
              <Block x={452 - size / 2} y={132 - size} w={size} h={size} tone="mint" depth={10} />
            </T>
          </g>
          <Label x={180} y={44} text="Risk $1" tone="rose" size={18} />
          <Label x={470} y={36} text={`Reward $${r}`} tone="mint" size={18} />
          <Label x={330} y={330} text={`1 : ${r}${r >= 2 ? ' — worth it' : ''}`} tone={r >= 2 ? 'flame' : 'rose'} tail="none" />
        </>
      )
    },
  },
  'bull-bear': {
    hint: 'Tap the bull or the bear',
    art: ({ st, set }) => {
      const bear = !!st.b
      return (
        <>
          <Floor />
          <GlowLine pts={bear ? [[100, 90], [320, 180], [560, 270]] : [[100, 270], [320, 180], [560, 90]]} tone={bear ? 'rose' : 'mint'} w={6} arrow />
          <T on={() => set('b', 0)}>
            <Blob x={170} y={318} s={bear ? 0.85 : 1.15} tone="mint" face={bear ? 'sad' : 'happy'} hat="horns" />
          </T>
          <T on={() => set('b', 1)}>
            <Blob x={470} y={318} s={bear ? 1.15 : 0.85} tone="rose" face={bear ? 'happy' : 'sad'} hat="ears" />
          </T>
          <Label x={320} y={56} text={bear ? 'Bear market: prices falling' : 'Bull market: prices rising'} tone={bear ? 'rose' : 'mint'} tail="none" />
        </>
      )
    },
  },
  'hold-compound': {
    hint: 'Tap the snowball to wait longer',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const years = [5, 10, 20, 30][k]
      const value = Math.round(100 * 1.07 ** years)
      const r = 16 + k * 14
      const x = 140 + k * 120
      const y = 150 + (x - 40) * 0.3
      return (
        <>
          <Floor />
          <path d="M40,120 Q300,170 600,320 L40,320 Z" fill="url(#k-plank)" opacity="0.35" />
          <T on={() => tap('k', 4)}>
            <g filter="url(#k-shadow)">
              <circle cx={x} cy={y - r} r={r} fill="#f4f6ff" />
              <circle cx={x - r * 0.3} cy={y - r * 1.3} r={r * 0.35} fill="#fff" />
            </g>
          </T>
          <Label x={Math.min(500, x + 60)} y={Math.max(60, y - r * 2 - 30)} text={`${years} years: $100 → $${value}`} tone="mint" size={17} />
        </>
      )
    },
  },
  dca: {
    hint: 'Tap the jar to add a month',
    init: { m: 2 },
    art: ({ st, tap }) => {
      const m = (st.m ?? 0) + 1
      const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
      return (
        <>
          <Floor />
          {names.slice(0, m).map((n, i) => (
            <Panel key={n} x={60 + i * 62} y={70} w={54} h={56} r={10}>
              <rect x={60 + i * 62} y={70} width="54" height="16" rx="8" fill="url(#k-rose)" />
              <Txt x={87 + i * 62} y={114} size={15}>
                {n}
              </Txt>
            </Panel>
          ))}
          <T on={() => tap('m', 6)}>
            <path d="M430,170 h110 v130 q0,14 -14,14 h-82 q-14,0 -14,-14 z" fill="#9fd8ff" fillOpacity="0.18" stroke="#c8ebff" strokeOpacity="0.6" strokeWidth="3" />
            <Coins x={485} y={300} n={m} r={34} />
          </T>
          <Label x={485} y={140} text={`$${m * 10} saved`} tone="flame" size={18} />
        </>
      )
    },
  },
  bitcoin: {
    hint: 'Tap the coin to halve the reward',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const reward = 50 / 2 ** k
      const year = 2009 + k * 4
      return (
        <>
          <Floor />
          <T on={() => tap('k', 5)}>
            <Coin x={320} y={190} r={110 - k * 18} sym="B" />
          </T>
          <Label x={320} y={50} text={`${year}: ${reward} BTC per block`} tone="flame" />
          <Label x={320} y={334} text="Only 21 million, ever" tone="lilac" size={17} tail="none" />
          {k > 0 && <Burst x={320} y={190 - (110 - k * 18) - 4} />}
        </>
      )
    },
  },
  scams: {
    hint: 'Tap “Send coins” to see what happens',
    art: ({ st, tap }) => {
      const sent = !!st.s
      return (
        <>
          <Floor />
          <Panel x={240} y={50} w={170} h={270} r={26}>
            <rect x={256} y={80} width="138" height="96" rx="14" fill={sent ? 'url(#k-lilac)' : 'url(#k-rose)'} />
            <Txt x={325} y={118} size={17} color="#3a0414" weight={900}>
              {sent ? 'Coins gone' : 'Guaranteed'}
            </Txt>
            <Txt x={325} y={150} size={24} color="#3a0414" weight={900}>
              {sent ? 'forever' : '1000%!!'}
            </Txt>
          </Panel>
          <T on={() => tap('s', 2)}>
            <rect x={268} y={196} width="114" height="34" rx="17" fill="url(#k-gold)" />
            <Txt x={325} y={219} size={15} color="#3a2400" weight={900}>
              {sent ? 'Undo?' : 'Send coins'}
            </Txt>
          </T>
          <Blob x={500} y={318} tone="rose" face={sent ? 'happy' : 'angry'} />
          <Label x={500} y={196} text={sent ? 'Scam! They ran off' : 'Too good to be true'} tone="rose" size={16} />
        </>
      )
    },
  },
}
