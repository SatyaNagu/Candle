// Live 3D scenes for the rest of the boards: each follows what you do on the board.
import { Blob, Block, Burst, Candle, Coin, Coins, GlowLine, Img, Label, Panel, PieBig, Spark, Txt, COLOR } from '../ui/scenes/kit'
import { Stage } from './scenes'

const money = (v: number) => '$' + (Math.abs(v) >= 1e12 ? (v / 1e12).toFixed(1) + 'T' : Math.abs(v) >= 1e9 ? (v / 1e9).toFixed(1) + 'B' : Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US'))

export const SlicesScene = ({ n, value }: { n: number; value: number }) => (
  <Stage label={`You own ${n} of 10 slices`}>
    <Img name="classical_building" x={420} y={90} s={110} />
    <PieBig cx={220} cy={92} r={78} tone="mint" slice="flame" from={-0.5} to={-0.5 + Math.max(0.02, n * 0.2)} lift={n ? 16 : 0} />
    <Label x={420} y={22} text={n ? `${n} of 10 slices = ${money((value * n) / 10)}` : 'Tap slices to buy them'} tone={n ? 'flame' : 'lilac'} size={15} />
  </Stage>
)

export const ChainScene = ({ tampered }: { tampered: boolean }) => (
  <Stage label={tampered ? 'A page was changed' : 'Every page matches'}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        {i > 0 && <rect x={70 + i * 100 - 30} y={102} width="34" height="8" rx="4" fill={tampered && (i === 2 || i === 3) ? COLOR.rose : '#8f75ff'} />}
        <Block x={52 + i * 100} y={76} w={56} h={56} tone={tampered && i === 1 ? 'rose' : i % 2 ? 'sky' : 'lilac'} text={tampered && i === 1 ? '!' : `${i + 1}`} depth={10} />
      </g>
    ))}
    <Blob x={470} y={150} s={0.5} tone={tampered ? 'rose' : 'mint'} face={tampered ? 'wow' : 'happy'} />
    <Label x={260} y={24} text={tampered ? 'Seals don’t match — everyone sees it!' : 'All seals match'} tone={tampered ? 'rose' : 'mint'} size={15} />
  </Stage>
)

export const CakeScene = ({ usd, frac }: { usd: number; frac: number }) => (
  <Stage label={`$${usd} buys a slice`}>
    <PieBig cx={230} cy={96} r={80} tone="gold" slice="rose" from={0} to={Math.max(0.015, Math.min(1, frac * 400))} lift={22} />
    <Coin x={420} y={100} r={18 + Math.min(14, usd / 6)} />
    <Label x={420} y={40} text={`$${usd} buys this much Bitcoin`} tone="flame" size={15} />
  </Stage>
)

export const ProfitScene = ({ buy, sell }: { buy: number; sell: number }) => {
  const r = sell / buy - 1
  const tone = r > 0 ? 'mint' : r < 0 ? 'rose' : 'lilac'
  return (
    <Stage label={`Bought at $${buy}, sold at $${sell}`}>
      <Blob x={130} y={150} s={0.7} tone="lilac" face="calm" />
      <Coin x={130} y={60} r={14 + buy / 3} />
      <Blob x={390} y={150} s={0.7} tone={tone} face={r >= 0 ? 'happy' : 'sad'} />
      <Coin x={390} y={60} r={14 + sell / 3} />
      <GlowLine pts={[[170, 110], [260, 110 - r * 60], [350, 110 - r * 100]]} tone={tone} w={3} arrow />
      <Label x={260} y={22} text={r > 0 ? `+${(r * 100).toFixed(0)}% profit` : r < 0 ? `${(r * 100).toFixed(0)}% loss` : 'Break even'} tone={tone} size={16} />
    </Stage>
  )
}

export const SpreadScene = ({ busy, coins, apples }: { busy: boolean; coins: number; apples: number }) => (
  <Stage label={busy ? 'A busy market' : 'A quiet market'}>
    <Panel x={150} y={60} w={220} h={84} tone="lilac" r={12} />
    <Blob x={260} y={140} s={0.55} tone="gold" face="happy" />
    {Array.from({ length: Math.min(6, apples) }, (_, i) => (
      <circle key={i} cx={410 + (i % 3) * 26} cy={130 - Math.floor(i / 3) * 24} r="11" fill="url(#k-rose)" />
    ))}
    <Coins x={90} y={140} n={Math.max(1, Math.min(6, Math.round(coins / 2)))} r={20} />
    <Label x={260} y={24} text={busy ? 'Busy: buy and sell prices close' : 'Quiet: a wide gap between prices'} tone={busy ? 'mint' : 'rose'} size={15} />
  </Stage>
)

export const ClockScene = ({ open, night }: { open: boolean; night: boolean }) => (
  <Stage label={open ? 'Stocks are open' : 'Stocks are closed'}>
    <Img name="classical_building" x={150} y={90} s={110} />
    <Label x={150} y={156} text={open ? 'Stocks: OPEN' : 'Stocks: closed'} tone={open ? 'mint' : 'rose'} size={14} tail="none" />
    <Coin x={380} y={86} r={30} sym="B" />
    <Label x={380} y={156} text="Crypto: OPEN" tone="mint" size={14} tail="none" />
    {night ? <Img name="full_moon" x={480} y={40} s={50} /> : <circle cx="480" cy="40" r="20" fill="url(#k-gold)" filter="url(#k-shadow)" />}
  </Stage>
)

export const CandleScene = ({ o, c, h, l }: { o: number; c: number; h: number; l: number }) => {
  const y = (v: number) => 160 - v * 1.45
  const up = c >= o
  return (
    <Stage label={up ? 'A green candle' : 'A red candle'}>
      <Candle x={260} top={y(Math.max(o, c))} h={Math.max(4, Math.abs(c - o) * 1.45)} up={up} w={46} hi={y(h)} lo={y(l)} />
      <Label x={120} y={40} text={up ? 'Closed higher: green' : 'Closed lower: red'} tone={up ? 'mint' : 'rose'} size={15} />
      <Blob x={430} y={150} s={0.55} tone={up ? 'mint' : 'rose'} face={up ? 'happy' : 'sad'} />
    </Stage>
  )
}

export const DetectiveScene = ({ named, total, done }: { named: number; total: number; done: boolean }) => (
  <Stage label={`${named} of ${total} named`}>
    <Blob x={200} y={150} s={0.8} tone="lilac" face={done ? 'happy' : 'calm'} />
    <circle cx="270" cy="80" r="26" fill="none" stroke="#e6ddff" strokeWidth="6" />
    <path d="M288,98 l26,26" stroke="#e6ddff" strokeWidth="8" strokeLinecap="round" />
    {Array.from({ length: total }, (_, i) => (
      <Candle key={i} x={360 + i * 40} top={70} h={30} up={i !== 2} w={18} hi={40} lo={130} />
    ))}
    <Label x={260} y={22} text={done ? 'Case closed — all named right!' : `${named} of ${total} candles named`} tone={done ? 'mint' : 'lilac'} size={15} />
  </Stage>
)

export const RiverScene = ({ answered, total, right }: { answered: number; total: number; right: boolean }) => (
  <Stage label="Reading the river">
    <path d="M20,150 C120,140 180,90 260,96 C340,102 400,60 500,40 L500,170 L20,170 Z" fill="url(#k-sky-v)" opacity="0.3" />
    <GlowLine pts={[[20, 150], [140, 132], [260, 96], [380, 80], [500, 40]]} tone="sky" w={4} arrow />
    <Blob x={260} y={92} s={0.5} tone="mint" face={right ? 'happy' : 'calm'} />
    <Label x={140} y={30} text={right ? 'All three right!' : `${answered} of ${total} labelled`} tone={right ? 'mint' : 'lilac'} size={15} />
  </Stage>
)

export const LevelsScene = ({ ok, checked }: { ok: boolean; checked: boolean }) => (
  <Stage label="Floor and ceiling">
    <path d="M40,46 H480" stroke={COLOR.rose} strokeWidth="3" strokeDasharray="10 8" />
    <path d="M40,130 H480" stroke={COLOR.mint} strokeWidth="3" strokeDasharray="10 8" />
    <GlowLine pts={[[40, 90], [110, 50], [180, 126], [250, 52], [320, 126], [390, 54]]} tone="lilac" w={3} />
    <circle cx="390" cy="54" r="12" fill="url(#k-gold)" filter="url(#k-shadow)" />
    <Label x={260} y={156} text={checked ? (ok ? 'Your lines match the real levels!' : 'Not quite — drag them closer') : 'Drag the lines on the chart below'} tone={checked ? (ok ? 'mint' : 'rose') : 'lilac'} size={14} tail="none" />
  </Stage>
)

export const CrowdScene = ({ picked, right }: { picked: boolean; right: boolean }) => (
  <Stage label="How many people traded">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Blob key={i} x={70 + i * 34} y={150} s={0.42} tone="mint" face="wow" />
    ))}
    <Blob x={400} y={150} s={0.42} tone="lilac" face="calm" />
    <Label x={140} y={60} text="Busy breakout" tone="mint" size={14} />
    <Label x={400} y={60} text="Quiet breakout" tone="lilac" size={14} />
    {picked && <Label x={260} y={22} text={right ? 'Right — trust the busy one!' : 'Few people = easy to fake'} tone={right ? 'mint' : 'rose'} size={15} />}
  </Stage>
)

export const AverageScene = ({ n }: { n: number }) => {
  const amp = Math.max(4, 40 - n * 0.7)
  const pts = Array.from({ length: 12 }, (_, i) => [40 + i * 40, 110 - i * 5 + (i % 2 ? -amp : amp) * 0.6])
  return (
    <Stage label={`${n}-day average`}>
      <GlowLine pts={pts} tone="lilac" w={5} />
      <Img name={n <= 10 ? 'high_voltage' : 'hourglass_done'} x={470} y={60} s={56} />
      <Label x={240} y={24} text={n <= 10 ? `${n}-day: quick but wiggly` : n >= 40 ? `${n}-day: smooth but slow` : `${n}-day: in between`} tone="lilac" size={15} />
    </Stage>
  )
}

export const ThermoScene = ({ v }: { v: number }) => {
  const tone = v >= 70 ? 'rose' : v <= 30 ? 'sky' : 'lilac'
  return (
    <Stage label={`RSI ${Math.round(v)}`}>
      <rect x="240" y="20" width="40" height="120" rx="20" fill="#1c1950" stroke="#fff" strokeOpacity="0.2" />
      <rect x="248" y={28 + 104 * (1 - v / 100)} width="24" height={104 * (v / 100)} rx="12" fill={`url(#k-${tone}-v)`} />
      <circle cx="260" cy="148" r="18" fill={`url(#k-${tone})`} />
      <Label x={400} y={60} text={v >= 70 ? `${Math.round(v)}: too hot` : v <= 30 ? `${Math.round(v)}: too cold` : `${Math.round(v)}: normal`} tone={tone} size={16} tail="left" />
    </Stage>
  )
}

export const OrderScene = ({ mode, filled }: { mode: 'limit' | 'stop' | 'tp'; filled: boolean }) => (
  <Stage label={filled ? 'Your order filled' : 'Your order is waiting'}>
    <Img name={mode === 'stop' ? 'shield' : mode === 'tp' ? 'bullseye' : 'hourglass_done'} x={200} y={90} s={100} />
    <Blob x={360} y={150} s={0.6} tone={filled ? 'mint' : 'lilac'} face={filled ? 'happy' : 'calm'} />
    {filled && <Burst x={200} y={34} />}
    <Label x={360} y={40} text={filled ? (mode === 'stop' ? 'Stop sold for you' : mode === 'tp' ? 'Profit taken!' : 'Bought at your price!') : 'Waiting for your price…'} tone={filled ? 'mint' : 'lilac'} size={15} />
  </Stage>
)

export const BookScene = ({ eaten, avg }: { eaten: number; avg: number | null }) => (
  <Stage label="The order book">
    {[0, 1, 2, 3, 4].map((i) => (
      <Block key={i} x={150} y={130 - i * 24} w={150 - i * 10} h={20} tone={i < eaten ? 'rose' : 'lilac'} depth={6} />
    ))}
    <Blob x={400} y={150} s={0.6} tone={avg ? 'rose' : 'mint'} face={avg ? 'wow' : 'happy'} />
    <Label x={400} y={36} text={avg ? `Big order: average $${avg.toFixed(2)}` : 'Sellers wait in line, cheapest first'} tone={avg ? 'rose' : 'lilac'} size={14} />
  </Stage>
)

export const ScaleScene = ({ rr, win, end }: { rr: number; win: number; end: number | null }) => {
  const deg = Math.min(14, (rr - 1) * 5)
  return (
    <Stage label={`Risk 1 to win ${rr}`}>
      <path d="M250,150 L270,150 L260,60 Z" fill="url(#k-plank)" />
      <g transform={`rotate(${deg} 260 60)`}>
        <rect x="120" y="54" width="280" height="10" rx="5" fill="url(#k-plank)" />
        <Block x={134} y={30} w={30} h={24} tone="rose" depth={6} />
        <Block x={360 - rr * 6} y={54 - (20 + rr * 8)} w={20 + rr * 8} h={20 + rr * 8} tone="mint" depth={8} />
      </g>
      <Label x={260} y={156} text={end === null ? `1 : ${rr} · you win ${win}% of the time` : end >= 100 ? `Ended with $${Math.round(end)} — the plan worked` : `Ended with $${Math.round(end)} — losing`} tone={end === null ? 'lilac' : end >= 100 ? 'mint' : 'rose'} size={14} tail="none" />
    </Stage>
  )
}

export const SlideScene = ({ loss, need }: { loss: number; need: number }) => (
  <Stage label={`Lose ${loss}%, need ${Math.round(need * 100)}%`}>
    <GlowLine pts={[[50, 40], [120, 50], [190, 40 + loss * 1.6]]} tone="rose" w={5} arrow />
    <GlowLine pts={[[230, 40 + loss * 1.6], [330, 100], [470, 40]]} w={5} arrow />
    <Label x={120} y={150} text={`−${loss}%`} tone="rose" size={16} tail="none" />
    <Label x={380} y={150} text={`+${Math.round(need * 100)}% to get back`} tone="mint" size={16} tail="none" />
  </Stage>
)

export const JarScene = ({ races }: { races: number }) => (
  <Stage label={`${races} races run`}>
    <path d="M300,40 h100 v100 q0,14 -14,14 h-72 q-14,0 -14,-14 z" fill="#9fd8ff" fillOpacity="0.18" stroke="#c8ebff" strokeOpacity="0.6" strokeWidth="3" />
    <Coins x={350} y={140} n={Math.min(8, 1 + races * 2)} r={30} />
    {['Jan', 'Feb', 'Mar'].map((m, i) => (
      <Txt key={m} x={90 + i * 60} y={100} size={16} color="#d6cbff">
        {m}
      </Txt>
    ))}
    <Label x={140} y={40} text={races >= 3 ? 'Raced 3 times — see who wins more' : `Race ${races + 1}: a little each month`} tone="flame" size={14} />
  </Stage>
)

export const BacktestScene = ({ runs }: { runs: number }) => (
  <Stage label={`${runs} backtests run`}>
    {[0, 1, 2].map((i) => (
      <g key={i} opacity={i < runs ? 1 : 0.35}>
        <Panel x={60 + i * 140} y={40} w={120} h={80} r={12}>
          <GlowLine pts={[[72 + i * 140, 100], [100 + i * 140, 80 - i * 6], [130 + i * 140, 95], [168 + i * 140, 60 + i * 8]]} tone={i === 1 ? 'rose' : 'mint'} w={2.5} />
        </Panel>
      </g>
    ))}
    <Label x={260} y={150} text={runs >= 3 ? 'Tested on 3 markets — now you know' : `Market ${Math.min(3, runs + 1)} of 3`} tone={runs >= 3 ? 'mint' : 'lilac'} size={14} tail="none" />
  </Stage>
)

export const ShopsScene = ({ peA, peB, pick, better }: { peA: number; peB: number; pick: 'a' | 'b' | null; better: 'a' | 'b' }) => (
  <Stage label="Two lemonade shops">
    {(['a', 'b'] as const).map((k, i) => (
      <g key={k}>
        <Panel x={90 + i * 200} y={50} w={140} h={80} tone={pick === k ? (k === better ? 'mint' : 'rose') : 'lilac'} r={14} />
        <Txt x={160 + i * 200} y={100} size={22} weight={900} color="#1d1145">
          P/E {(k === 'a' ? peA : peB).toFixed(0)}
        </Txt>
        {pick === k && k === better && <Spark x={220 + i * 200} y={48} />}
      </g>
    ))}
    <Label x={260} y={156} text={pick ? (pick === better ? 'Cheaper for the same profit!' : 'You’d pay more years of profit') : 'Lower P/E = fewer years to earn it back'} tone={pick ? (pick === better ? 'mint' : 'rose') : 'lilac'} size={14} tail="none" />
  </Stage>
)

export const PizzaScene = ({ price, cap }: { price: number; cap: number }) => (
  <Stage label={`Whole pizza ${money(cap)}`}>
    <PieBig cx={200} cy={96} r={76} tone="gold" slice="rose" from={-0.08} to={0.0} lift={10} />
    <Coin x={400} y={100} r={24} />
    <Label x={400} y={40} text={`One coin: $${price < 0.01 ? price.toFixed(4) : price.toFixed(2)}`} tone="lilac" size={15} />
    <Label x={200} y={22} text={`Whole pizza: ${money(cap)}`} tone={cap > 1e12 ? 'rose' : 'flame'} size={15} />
  </Stage>
)

export const VaultScene = ({ reserve, broke }: { reserve: number; broke: boolean }) => (
  <Stage label={`${reserve}% backed`}>
    <Panel x={150} y={30} w={130} h={120} r={14} />
    <rect x={160} y={40 + 100 * (1 - reserve / 100)} width="110" height={100 * (reserve / 100)} rx="8" fill="url(#k-mint-v)" opacity="0.8" />
    <Txt x={215} y={100} size={20} weight={900} color="#fff">
      {reserve}%
    </Txt>
    <Coin x={400} y={broke ? 120 : 80} r={24} />
    <Label x={400} y={30} text={broke ? 'Lost its $1 peg!' : '$1.00 — holding'} tone={broke ? 'rose' : 'mint'} size={15} />
  </Stage>
)

export const MailScene = ({ right, total, left, ok }: { right: number; total: number; left: number; ok: boolean | null }) => (
  <Stage label={`${right} right so far`}>
    <Img name="newspaper" x={180} y={90} s={100} rot={-6} />
    <Blob x={360} y={150} s={0.6} tone={ok === false ? 'rose' : 'mint'} face={ok === false ? 'wow' : 'happy'} />
    <Label x={360} y={34} text={left === 0 ? `Done! ${right} of ${total} right` : `${right} right · ${left} to go`} tone={left === 0 ? 'mint' : 'lilac'} size={15} />
  </Stage>
)

export const KeyScene = ({ step, total, wrong }: { step: number; total: number; wrong: boolean }) => (
  <Stage label={`Case ${Math.min(total, step + 1)} of ${total}`}>
    <Img name="locked" x={200} y={88} s={100} />
    <Blob x={360} y={150} s={0.6} tone={wrong ? 'rose' : 'mint'} face={wrong ? 'wow' : 'happy'} />
    <Label x={360} y={34} text={step >= total ? 'Master key kept safe every time!' : wrong ? 'Careful — that would give it away' : `Case ${step + 1} of ${total}`} tone={wrong ? 'rose' : step >= total ? 'mint' : 'lilac'} size={15} />
  </Stage>
)
