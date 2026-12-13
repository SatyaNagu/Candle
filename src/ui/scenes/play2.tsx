// More scenes you can play with — every remaining lesson picture reacts to a tap.
import { Blob, Block, Burst, Candle, Coin, Coins, Floor, GlowLine, Img, Label, Level, Panel, Spark, Txt, COLOR } from './kit'
import { T, pick, type Playable } from './play'

const usd = (v: number) => '$' + (v >= 1e12 ? (v / 1e12).toFixed(0) + ' trillion' : v >= 1e9 ? (v / 1e9).toFixed(0) + ' billion' : v >= 1e6 ? (v / 1e6).toFixed(0) + ' million' : v.toLocaleString('en-US'))

export const PLAY2: Record<string, Playable> = {
  crypto: {
    hint: 'Tap a page of the notebook to change it',
    art: ({ st, tap }) => {
      const bad = st.k ? 2 : -1
      return (
        <>
          <Floor />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              {i > 0 && <rect x={128 + i * 120 - 34} y={226 - i * 30} width="40" height="10" rx="5" fill={i === bad || i === bad + 1 ? COLOR.rose : '#8f75ff'} />}
              <T on={() => tap('k', 2)}>
                <Block x={60 + i * 120} y={190 - i * 30} w={74} h={74} tone={i === bad ? 'rose' : i % 2 ? 'sky' : 'lilac'} text={i === bad ? '#3?' : `#${i + 1}`} />
              </T>
            </g>
          ))}
          <Label x={300} y={60} text={bad >= 0 ? 'Page changed — everyone can see it!' : 'Everyone has a copy'} tone={bad >= 0 ? 'rose' : 'sky'} size={18} />
          {[150, 300, 450].map((x) => (
            <Blob key={x} x={x} y={330} s={0.55} tone={bad >= 0 ? 'rose' : 'mint'} face={bad >= 0 ? 'wow' : 'happy'} />
          ))}
        </>
      )
    },
  },
  percent: {
    hint: 'Tap the coins to change how much they move',
    art: ({ st, tap }) => {
      const r = pick([0.1, 0.5, -0.2], st.k)
      const sign = r > 0 ? '+' : '−'
      const tone = r > 0 ? 'mint' : 'rose'
      return (
        <>
          <Floor />
          <T on={() => tap('k', 3)}>
            <Coins x={190} y={290} n={2} r={26} />
            <Coins x={450} y={290} n={7} r={38} />
          </T>
          <Label x={190} y={200} text={`$10 → $${(10 * (1 + r)).toFixed(0)}`} tone="lilac" size={19} />
          <Label x={450} y={110} text={`$100 → $${(100 * (1 + r)).toFixed(0)}`} tone="lilac" size={19} />
          <Label x={190} y={150} text={`${sign}${Math.abs(r * 100)}%`} tone={tone} tail="none" />
          <Label x={450} y={60} text={`${sign}${Math.abs(r * 100)}%`} tone={tone} tail="none" />
        </>
      )
    },
  },
  spread: {
    hint: 'Tap the stand to make the market busy or quiet',
    art: ({ st, tap }) => {
      const busy = !!st.b
      const bid = busy ? 0.99 : 0.9
      const ask = busy ? 1.01 : 1.1
      return (
        <>
          <Floor />
          <T on={() => tap('b', 2)}>
            <Panel x={170} y={150} w={300} h={130} tone="lilac" r={14} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={164 + i * 52} y={112} width="52" height="34" rx="6" fill={i % 2 ? '#fff' : '#ff6f8a'} />
            ))}
            <Blob x={320} y={262} s={0.8} tone="gold" face="happy" />
          </T>
          <Label x={210} y={84} text={`We buy $${bid.toFixed(2)}`} tone="mint" size={17} />
          <Label x={432} y={84} text={`We sell $${ask.toFixed(2)}`} tone="rose" size={17} />
          {(busy ? [100, 140, 500, 540, 580] : [560]).map((x, i) => (
            <Blob key={i} x={x} y={330} s={0.5} tone={i % 2 ? 'mint' : 'sky'} face="happy" />
          ))}
          <Label x={320} y={326} text={busy ? 'Busy market: tiny spread (2¢)' : 'Quiet market: wide spread (20¢)'} tone={busy ? 'mint' : 'rose'} size={16} tail="none" />
        </>
      )
    },
  },
  fees: {
    hint: 'Tap the coin to make another trade',
    art: ({ st, tap }) => {
      const n = (st.n ?? 0) + 1
      return (
        <>
          <Floor />
          <Img name="money_bag" x={260} y={210} s={200 - n * 12} />
          <T on={() => tap('n', 6)}>
            <Coin x={470} y={240} r={26} />
          </T>
          {Array.from({ length: n }, (_, i) => (
            <Coin key={i} x={430 + (i % 3) * 40} y={90 + Math.floor(i / 3) * 40} r={12} />
          ))}
          <Label x={480} y={40} text={`${n} trade${n > 1 ? 's' : ''} = ${n * 4}¢ in fees`} tone="lilac" size={18} />
        </>
      )
    },
  },
  hours: {
    hint: 'Tap the clock to change the time',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const when = ['Tuesday 10 AM', 'Tuesday 9 PM', 'Saturday noon'][k]
      const stocksOpen = k === 0
      return (
        <>
          <Floor />
          <Img name="classical_building" x={180} y={200} s={170} />
          <Label x={180} y={318} text={stocksOpen ? 'Stocks: OPEN' : 'Stocks: closed'} tone={stocksOpen ? 'mint' : 'rose'} size={16} tail="none" />
          <Coin x={470} y={230} r={40} sym="B" />
          <Label x={470} y={318} text="Crypto: OPEN" tone="mint" size={16} tail="none" />
          <T on={() => tap('k', 3)}>
            <Img name="hourglass_done" x={330} y={110} s={90} />
          </T>
          <Label x={330} y={36} text={when} tone="sky" size={18} />
          {k === 1 && <Img name="full_moon" x={540} y={90} s={60} />}
        </>
      )
    },
  },
  wick: {
    hint: 'Tap the candle to change its shape',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const shape = [
        { top: 210, h: 40, up: true, hi: 50, lo: 260, name: 'Shooting star: long wick on top', tone: 'rose' as const },
        { top: 110, h: 40, up: true, hi: 96, lo: 300, name: 'Hammer: long wick below', tone: 'mint' as const },
        { top: 170, h: 8, up: false, hi: 60, lo: 290, name: 'Doji: almost no body', tone: 'lilac' as const },
      ][k]
      return (
        <>
          <Floor />
          <T on={() => tap('k', 3)}>
            <rect x="250" y="40" width="110" height="280" fill="transparent" />
            <Candle x={300} top={shape.top} h={shape.h} up={shape.up} w={58} hi={shape.hi} lo={shape.lo} />
          </T>
          <Label x={440} y={shape.hi} text="Highest" tone="mint" size={15} tail="left" />
          <Label x={440} y={shape.lo} text="Lowest" tone="rose" size={15} tail="left" />
          <Label x={300} y={30} text={shape.name} tone={shape.tone} size={17} tail="none" />
        </>
      )
    },
  },
  support: {
    hint: 'Tap the ball to see what happens next',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const pts = [
        [[60, 200], [130, 100], [200, 258], [290, 104], [370, 256], [450, 180]],
        [[60, 200], [130, 100], [200, 258], [290, 104], [370, 256], [450, 102], [520, 160]],
        [[60, 200], [130, 100], [200, 258], [290, 104], [370, 256], [450, 200], [520, 310]],
      ][k]
      const end = pts[pts.length - 1]
      return (
        <>
          <Floor />
          <Level y={96} tone="rose" text="Ceiling" />
          <Level y={262} tone="mint" text="Floor" />
          <GlowLine pts={pts} tone={k === 2 ? 'rose' : 'lilac'} w={4} />
          <T on={() => tap('k', 3)}>
            <circle cx={end[0]} cy={end[1]} r="16" fill="url(#k-gold)" filter="url(#k-shadow)" />
          </T>
          <Label x={300} y={330} text={['Bounces between floor and ceiling', 'Stopped by the ceiling again', 'The floor broke — price falls!'][k]} tone={k === 2 ? 'rose' : 'lilac'} size={16} tail="none" />
        </>
      )
    },
  },
  volume: {
    hint: 'Tap a bar to pick a day',
    init: { k: 4 },
    art: ({ st, set }) => {
      const k = st.k ?? 4
      const hs = [40, 70, 50, 140, 210, 90, 60]
      return (
        <>
          <Floor />
          {hs.map((h, i) => (
            <T key={i} on={() => set('k', i)}>
              <Block x={90 + i * 66} y={300 - h} w={40} h={h} tone={i === k ? 'flame' : i % 2 ? 'mint' : 'lilac'} depth={10} />
            </T>
          ))}
          {Array.from({ length: Math.max(1, Math.round(hs[k] / 50)) }, (_, i) => (
            <Blob key={i} x={110 + k * 66 + (i - 1) * 26} y={340} s={0.42} tone="mint" face="wow" />
          ))}
          <Label x={320} y={40} text={hs[k] > 120 ? `Busy day: ${hs[k] * 50} trades` : `Quiet day: ${hs[k] * 50} trades`} tone={hs[k] > 120 ? 'flame' : 'lilac'} />
        </>
      )
    },
  },
  ma: {
    hint: 'Tap the chart to change the average',
    art: ({ st, tap }) => {
      const win = pick([2, 4, 8], st.k)
      const ys = [250, 200, 240, 170, 220, 150, 200, 130, 180, 110, 160, 100, 130]
      const avg = ys.map((_, i) => {
        const a = ys.slice(Math.max(0, i - win + 1), i + 1)
        return a.reduce((s, v) => s + v, 0) / a.length
      })
      return (
        <>
          <Floor />
          <T on={() => tap('k', 3)}>
            <rect x="40" y="60" width="560" height="240" fill="transparent" />
            <GlowLine pts={ys.map((y, i) => [60 + i * 42, y])} tone="sky" w={2.5} sharp opacity={0.7} />
            <GlowLine pts={avg.map((y, i) => [60 + i * 42, y])} tone="lilac" w={6} />
          </T>
          <Label x={480} y={60} text={`${win * 5}-day average`} tone="lilac" />
          <Label x={200} y={320} text={win >= 8 ? 'Longer = smoother, slower' : win <= 2 ? 'Shorter = wiggly, quick' : 'In between'} tone="lilac" size={15} tail="none" />
        </>
      )
    },
  },
  rsi: {
    hint: 'Tap the gauge to move the needle',
    art: ({ st, tap }) => {
      const v = pick([50, 80, 20], st.k)
      const arc = (a0: number, a1: number, col: string) => {
        const p = (a: number) => [320 + 150 * Math.cos(Math.PI * (1 - a)), 270 - 150 * Math.sin(Math.PI * (1 - a))]
        const [x0, y0] = p(a0)
        const [x1, y1] = p(a1)
        return <path d={`M${x0},${y0} A150,150 0 0,1 ${x1},${y1}`} stroke={col} strokeWidth="34" fill="none" />
      }
      const n = Math.PI * (1 - v / 100)
      return (
        <>
          <Floor />
          <T on={() => tap('k', 3)}>
            <g filter="url(#k-shadow)">
              {arc(0, 0.3, COLOR.sky)}
              {arc(0.3, 0.7, '#3b3482')}
              {arc(0.7, 1, COLOR.rose)}
            </g>
            <path d={`M320,270 L${320 + 128 * Math.cos(n)},${270 - 128 * Math.sin(n)}`} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
            <circle cx="320" cy="270" r="16" fill="url(#k-flame)" />
          </T>
          <Label x={320} y={60} text={v >= 70 ? `RSI ${v}: too hot` : v <= 30 ? `RSI ${v}: too cold` : `RSI ${v}: normal`} tone={v >= 70 ? 'rose' : v <= 30 ? 'sky' : 'lilac'} />
        </>
      )
    },
  },
  'market-limit': {
    hint: 'Tap the price to let time pass',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const price = [50, 48, 46, 45][k]
      const filled = price <= 45
      return (
        <>
          <Floor />
          <Blob x={150} y={312} tone="mint" face="happy" />
          <Label x={150} y={196} text="Market: bought at $50" tone="mint" size={15} />
          <Blob x={490} y={312} tone="lilac" face={filled ? 'happy' : 'calm'} />
          <Label x={490} y={196} text={filled ? 'Limit: filled at $45!' : 'Limit: waiting for $45'} tone={filled ? 'mint' : 'lilac'} size={15} />
          <T on={() => tap('k', 4)}>
            <Panel x={250} y={70} w={140} h={80} r={18} />
            <Txt x={320} y={122} size={30} weight={900} color={filled ? COLOR.mint : '#fff'}>
              ${price}
            </Txt>
          </T>
          {!filled && <Img name="hourglass_done" x={490} y={140} s={56} />}
        </>
      )
    },
  },
  'take-profit': {
    hint: 'Tap the dot to move the price up',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const path = [[70, 290], [170, 250], [250, 270], [340, 190], [420, 200], [500, 120]]
      const at = path[Math.min(path.length - 1, 1 + k * 2)]
      const hit = k >= 2
      return (
        <>
          <Floor />
          <GlowLine pts={path.slice(0, 2 + k * 2)} w={5} />
          <Level y={120} tone="mint" text="Take profit" x1={60} x2={590} />
          <T on={() => tap('k', 3)}>
            <circle cx={at[0]} cy={at[1]} r="14" fill="url(#k-flame)" filter="url(#k-shadow)" />
          </T>
          {hit && <Img name="money_bag" x={560} y={230} s={90} />}
          <Label x={260} y={70} text={hit ? 'Hit the target — sold!' : 'Waiting for the target'} tone={hit ? 'mint' : 'lilac'} size={17} tail="none" />
        </>
      )
    },
  },
  slippage: {
    hint: 'Tap the gap to make it bigger',
    art: ({ st, tap }) => {
      const big = !!st.g
      const bottom = big ? 300 : 206
      return (
        <>
          <Floor />
          <Level y={190} tone="lilac" text="Stop $40" />
          <GlowLine pts={[[70, 110], [160, 130], [250, 140]]} tone="rose" w={5} />
          <T on={() => tap('g', 2)}>
            <rect x="230" y="130" width="40" height="190" fill="transparent" />
            <path d={`M250,140 V${bottom}`} stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeDasharray="5 7" />
          </T>
          <GlowLine pts={[[250, bottom], [340, bottom + 6], [430, bottom - 6], [540, bottom + 4]]} tone="rose" w={5} />
          <Label x={250} y={92} text={big ? 'Big gap!' : 'Small gap'} tone="rose" />
          <Label x={430} y={330} text={big ? 'Sold at $34, not $40' : 'Sold at $39.80 — close to $40'} tone={big ? 'rose' : 'mint'} size={16} tail="none" />
        </>
      )
    },
  },
  drawdown: {
    hint: 'Tap the drop to make it deeper',
    art: ({ st, tap }) => {
      const d = pick([10, 25, 50, 75], st.k)
      const need = Math.round((1 / (1 - d / 100) - 1) * 100)
      const low = 100 + d * 2.4
      return (
        <>
          <Floor />
          <T on={() => tap('k', 4)}>
            <GlowLine pts={[[70, 100], [150, 120], [230, (100 + low) / 2], [300, low]]} tone="rose" w={5} arrow />
          </T>
          <GlowLine pts={[[320, low], [400, (low + 100) / 2 + 20], [470, 140], [560, 90]]} w={5} arrow />
          <Label x={160} y={Math.min(300, low + 30)} text={`−${d}%`} tone="rose" />
          <Label x={480} y={240} text={`+${need}% to get back`} tone="mint" size={17} tail="none" />
        </>
      )
    },
  },
  plan: {
    hint: 'Tap the checklist to tick the next box',
    art: ({ st, tap }) => {
      const n = st.n ?? 0
      const items = ['Buy if…', 'Stop at…', 'Take profit at…']
      return (
        <>
          <Floor />
          <T on={() => tap('n', 4)}>
            <Panel x={190} y={70} w={260} h={230} r={20}>
              {items.map((t, i) => (
                <g key={t}>
                  <rect x={214} y={106 + i * 62} width="34" height="34" rx="9" fill={i < n ? 'url(#k-mint)' : '#3b3482'} />
                  {i < n && <path d={`M222,${123 + i * 62} l7,7 l12,-14`} stroke="#04271b" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
                  <Txt x={262} y={130 + i * 62} anchor="start" size={20}>
                    {t}
                  </Txt>
                </g>
              ))}
            </Panel>
          </T>
          <Label x={320} y={330} text={n >= 3 ? 'Plan ready — now you can trade' : `${3 - n} to go before you trade`} tone={n >= 3 ? 'mint' : 'lilac'} size={17} tail="none" />
          {n >= 3 && <Spark x={480} y={90} />}
        </>
      )
    },
  },
  'trend-following': {
    hint: 'Tap the surfer to ride on',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const pts = [[40, 300], [160, 270], [240, 200], [330, 170], [460, 130], [540, 150], [600, 230]]
      const at = pts[[2, 3, 4, 6][k]]
      const out = k === 3
      return (
        <>
          <Floor />
          <GlowLine pts={pts} w={5} tone={out ? 'rose' : 'mint'} />
          <T on={() => tap('k', 4)}>
            <rect x={at[0] - 45} y={at[1] - 18} width="90" height="10" rx="5" fill="url(#k-gold)" />
            <Blob x={at[0]} y={at[1] - 18} s={0.7} tone="lilac" face={out ? 'calm' : 'happy'} />
          </T>
          <Label x={320} y={46} text={out ? 'Trend broke — the stop got you out' : 'Riding the trend'} tone={out ? 'rose' : 'mint'} tail="none" />
        </>
      )
    },
  },
  range: {
    hint: 'Tap the ball to move it along',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const pts = [[60, 180], [140, 104], [220, 254], [310, 108], [400, 252], [490, 112]]
      const at = pts[[2, 3, 4, 5][k]]
      const atFloor = at[1] > 200
      return (
        <>
          <Floor />
          <Level y={96} tone="rose" text="Ceiling" />
          <Level y={262} tone="mint" text="Floor" />
          <GlowLine pts={pts.slice(0, [3, 4, 5, 6][k])} tone="lilac" w={4} />
          <T on={() => tap('k', 4)}>
            <circle cx={at[0]} cy={at[1]} r="16" fill="url(#k-gold)" filter="url(#k-shadow)" />
          </T>
          <Label x={at[0]} y={atFloor ? at[1] + 46 : at[1] - 40} text={atFloor ? 'Buy near the floor' : 'Sell near the ceiling'} tone={atFloor ? 'mint' : 'rose'} size={15} tail="none" />
        </>
      )
    },
  },
  breakout: {
    hint: 'Tap the rocket for a real or a fake breakout',
    art: ({ st, tap }) => {
      const fake = !!st.f
      const pts = fake
        ? [[60, 250], [130, 170], [200, 240], [280, 168], [350, 230], [420, 140], [480, 200], [560, 260]]
        : [[60, 250], [130, 170], [200, 240], [280, 168], [350, 230], [420, 150], [470, 80]]
      return (
        <>
          <Floor />
          <Level y={160} tone="rose" text="Ceiling" />
          <GlowLine pts={pts} w={5} arrow tone={fake ? 'rose' : 'mint'} />
          <T on={() => tap('f', 2)}>
            <Img name="rocket" x={540} y={80} s={96} rot={fake ? 120 : 10} />
          </T>
          {!fake && <Burst x={430} y={150} />}
          <Label x={300} y={70} text={fake ? 'Fake breakout — fell back' : 'Real breakout — held above'} tone={fake ? 'rose' : 'mint'} />
        </>
      )
    },
  },
  'day-trading': {
    hint: 'Tap the hourglass to make more trades',
    art: ({ st, tap }) => {
      const n = pick([1, 5, 10, 20], st.k)
      const left = 100 - n * 0.6 - n * 0.4
      return (
        <>
          <Floor />
          {Array.from({ length: Math.min(14, n + 2) }, (_, i) => (
            <Candle key={i} x={70 + i * 32} top={150 + ((i * 37) % 70)} h={20 + ((i * 23) % 40)} up={i % 3 !== 1} w={16} />
          ))}
          <T on={() => tap('k', 4)}>
            <Img name="hourglass_done" x={560} y={110} s={80} />
          </T>
          <Blob x={500} y={330} s={0.7} tone={n >= 10 ? 'rose' : 'mint'} face={n >= 10 ? 'sleepy' : 'happy'} />
          <Label x={300} y={60} text={`${n} trade${n > 1 ? 's' : ''} today: fees cost $${(100 - left).toFixed(0)}`} tone={n >= 10 ? 'rose' : 'lilac'} size={17} />
        </>
      )
    },
  },
  earnings: {
    hint: 'Tap the report card to change the grade',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const g = ['A+', 'C', 'F'][k]
      const tone = k === 0 ? 'mint' : k === 1 ? 'lilac' : 'rose'
      return (
        <>
          <Floor />
          <Img name="newspaper" x={170} y={200} s={160} rot={-8} />
          <T on={() => tap('k', 3)}>
            <Panel x={300} y={90} w={190} h={200} r={20}>
              <Txt x={395} y={150} size={20} color="#d6cbff">
                Report card
              </Txt>
              <Txt x={395} y={240} size={78} weight={900} color={COLOR[tone]}>
                {g}
              </Txt>
            </Panel>
          </T>
          <GlowLine pts={k === 0 ? [[520, 280], [560, 200], [600, 120]] : k === 1 ? [[520, 200], [560, 205], [600, 200]] : [[520, 120], [560, 200], [600, 280]]} tone={tone} w={5} arrow />
          <Label x={395} y={330} text={k === 0 ? 'Beat expectations: price jumps' : k === 1 ? 'As expected: not much moves' : 'Missed: price drops'} tone={tone} size={16} tail="none" />
        </>
      )
    },
  },
  pe: {
    hint: 'Tap the profit coin to change the profit',
    art: ({ st, tap }) => {
      const profit = pick([5, 10, 20], st.k)
      return (
        <>
          <Floor />
          <path d="M320,300 L340,300 L330,130 Z" fill="url(#k-plank)" />
          <rect x="150" y="122" width="360" height="14" rx="7" fill="url(#k-plank)" />
          <Coins x={200} y={116} n={7} r={30} />
          <T on={() => tap('k', 3)}>
            <Coin x={460} y={96} r={16 + profit} />
          </T>
          <Label x={200} y={40} text="Price $100" tone="lilac" size={17} />
          <Label x={460} y={46 - profit} text={`Profit $${profit} a year`} tone="mint" size={17} />
          <Label x={330} y={330} text={`P/E = ${100 / profit} — ${100 / profit} years of profit`} tone="flame" size={17} tail="none" />
        </>
      )
    },
  },
  dividend: {
    hint: 'Tap the building to let the years pass',
    art: ({ st, tap }) => {
      const y = pick([1, 5, 10, 20], st.k)
      const coins = Math.min(9, 1 + Math.round(y / 2.5))
      return (
        <>
          <Floor />
          <T on={() => tap('k', 4)}>
            <Img name="classical_building" x={200} y={170} s={190} />
          </T>
          {Array.from({ length: coins }, (_, i) => (
            <Coin key={i} x={360 + (i % 3) * 40} y={80 + Math.floor(i / 3) * 44} r={15} />
          ))}
          <Blob x={470} y={318} tone="mint" face="happy" />
          <Label x={470} y={226} text={`${y} year${y > 1 ? 's' : ''}: $${Math.round(y * 60)} paid to you`} tone="mint" size={16} />
        </>
      )
    },
  },
  index: {
    hint: 'Tap the basket to add companies',
    art: ({ st, tap }) => {
      const n = (st.n ?? 0) + 1
      const icons = ['cookie', 'robot', 'high_voltage', 'classical_building'] as const
      return (
        <>
          <Floor />
          <T on={() => tap('n', 4)}>
            <Img name="basket" x={320} y={220} s={210} />
          </T>
          {icons.slice(0, n).map((ic, i) => (
            <Img key={ic} name={ic} x={320 + (i - (n - 1) / 2) * 60} y={140 - (i % 2) * 20} s={78} />
          ))}
          <Label x={320} y={50} text={n >= 4 ? 'One buy, hundreds of companies' : `${n} compan${n > 1 ? 'ies' : 'y'} in one buy`} tone="lilac" />
        </>
      )
    },
  },
  gas: {
    hint: 'Tap the blocks to make the network busy',
    art: ({ st, tap }) => {
      const busy = !!st.b
      return (
        <>
          <Floor />
          <T on={() => tap('b', 2)}>
            {[0, 1, 2].map((i) => (
              <Block key={i} x={120 + i * 130} y={200} w={80} h={70} tone={busy ? 'rose' : 'sky'} text={`#${i + 1}`} />
            ))}
          </T>
          {(busy ? [80, 130, 180, 450, 500, 550] : [140]).map((x, i) => (
            <Blob key={i} x={x} y={340} s={0.45} tone="mint" face={busy ? 'wow' : 'happy'} />
          ))}
          <Img name="high_voltage" x={540} y={100} s={busy ? 110 : 70} />
          <Label x={300} y={70} text={busy ? 'Busy network: gas $8' : 'Quiet network: gas 5¢'} tone={busy ? 'rose' : 'mint'} />
        </>
      )
    },
  },
  stablecoin: {
    hint: 'Tap the coin to test its peg',
    art: ({ st, tap }) => {
      const broke = !!st.k
      return (
        <>
          <Floor />
          <GlowLine pts={broke ? [[60, 190], [300, 190], [380, 230], [460, 280], [580, 300]] : [[60, 190], [580, 190]]} tone={broke ? 'rose' : 'mint'} w={6} />
          <T on={() => tap('k', 2)}>
            <Coin x={broke ? 470 : 330} y={broke ? 250 : 160} r={30} />
          </T>
          <Label x={480} y={broke ? 330 : 140} text={broke ? '$0.70 — it lost its peg!' : '$1.00 — steady'} tone={broke ? 'rose' : 'mint'} tail={broke ? 'none' : 'down'} />
        </>
      )
    },
  },
  seed: {
    hint: 'Tap the paper to see what happens if you share it',
    art: ({ st, tap }) => {
      const shared = !!st.s
      return (
        <>
          <Floor />
          <T on={() => tap('s', 2)}>
            <Panel x={150} y={80} w={260} h={190} r={18}>
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={170 + (i % 3) * 80} y={100 + Math.floor(i / 3) * 40} width="64" height="24" rx="8" fill={shared ? '#6b2a4a' : '#3b3482'} />
              ))}
            </Panel>
          </T>
          {shared ? <Blob x={500} y={318} tone="rose" face="happy" /> : <Img name="locked" x={500} y={170} s={120} />}
          <Label x={480} y={74} text={shared ? 'Shared — they took everything' : 'Kept secret — safe'} tone={shared ? 'rose' : 'mint'} />
        </>
      )
    },
  },
  'market-cap': {
    hint: 'Tap the coins to change how many exist',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const supply = [1e6, 1e9, 1e12][k]
      return (
        <>
          <Floor />
          <T on={() => tap('k', 3)}>
            <Coins x={470} y={300} n={3 + k * 3} r={40} />
          </T>
          <Label x={400} y={60} text={`$1 × ${usd(supply).slice(1)} coins`} tone="lilac" />
          <Label x={400} y={110} text={`Market cap: ${usd(supply)}`} tone={k === 2 ? 'rose' : 'mint'} tail="none" />
          {k === 2 && <Label x={150} y={200} text="“Cheap” coin, huge cap" tone="rose" size={15} />}
        </>
      )
    },
  },
  fomo: {
    hint: 'Tap the crowd to chase the rocket',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const top = k >= 1
      return (
        <>
          <Floor />
          <GlowLine pts={k === 2 ? [[100, 300], [250, 230], [380, 140], [470, 70], [540, 160], [600, 260]] : [[100, 300], [250, 230], [380, 140], [470, 70]]} w={4} tone={k === 2 ? 'rose' : 'mint'} />
          <Img name="rocket" x={500} y={70} s={90} rot={k === 2 ? 140 : 20} />
          <T on={() => tap('k', 3)}>
            {[0, 1, 2].map((i) => (
              <Blob key={i} x={top ? 430 + i * 24 : 300 + i * 60} y={top ? 120 - i * 4 : 330} s={0.55} tone={['rose', 'lilac', 'mint'][i] as 'rose'} face={k === 2 ? 'sad' : 'wow'} />
            ))}
          </T>
          <Label x={180} y={100} text={k === 0 ? 'Everyone is buying!' : k === 1 ? 'They bought at the top…' : '…and then it fell'} tone={k === 2 ? 'rose' : 'flame'} />
        </>
      )
    },
  },
  revenge: {
    hint: 'Tap the pause button',
    art: ({ st, tap }) => {
      const calm = !!st.p
      return (
        <>
          <Floor />
          <Blob x={200} y={318} s={1.2} tone={calm ? 'mint' : 'rose'} face={calm ? 'calm' : 'angry'} />
          {!calm && <path d="M180,210 q-6,-14 4,-22 M220,210 q6,-14 -4,-22" stroke="#fff" strokeOpacity="0.5" strokeWidth="4" fill="none" strokeLinecap="round" />}
          <T on={() => tap('p', 2)}>
            <Panel x={390} y={150} w={120} h={70} r={35} tone="lilac">
              <rect x={432} y={166} width="12" height="38" rx="4" fill="#1d1145" />
              <rect x={456} y={166} width="12" height="38" rx="4" fill="#1d1145" />
            </Panel>
          </T>
          <Label x={300} y={70} text={calm ? 'Calm again — no revenge trade' : 'Angry: wants to win it back NOW'} tone={calm ? 'mint' : 'rose'} size={17} />
        </>
      )
    },
  },
  journal: {
    hint: 'Tap the notebook to turn the page',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const page = ['Why did I buy?', 'How did I feel?', 'What did I learn?'][k]
      return (
        <>
          <Floor />
          <Img name="books" x={180} y={220} s={160} />
          <T on={() => tap('k', 3)}>
            <Img name="memo" x={400} y={200} s={170} rot={6} />
          </T>
          <Label x={400} y={70} text={page} tone="lilac" />
          <Txt x={400} y={330} size={15} color="#d6cbff">
            Page {k + 1} of 3
          </Txt>
        </>
      )
    },
  },
  hype: {
    hint: 'Tap the party popper or the newspaper',
    art: ({ st, set }) => {
      const facts = !!st.f
      return (
        <>
          <Floor />
          <T on={() => set('f', 0)}>
            <Img name="party_popper" x={190} y={200} s={facts ? 110 : 160} />
          </T>
          <T on={() => set('f', 1)}>
            <Img name="newspaper" x={430} y={210} s={facts ? 170 : 120} rot={8} />
          </T>
          <Label x={facts ? 430 : 190} y={70} text={facts ? 'Facts: earnings, real use, plans' : 'TO THE MOON!!! 🚀'} tone={facts ? 'mint' : 'rose'} size={17} />
          {!facts && <Burst x={190} y={110} color={COLOR.rose} />}
        </>
      )
    },
  },
  'real-money': {
    hint: 'Tap the coins to grow your first real amount',
    art: ({ st, tap }) => {
      const amt = pick([10, 50, 100], st.k)
      return (
        <>
          <Floor />
          <Img name="graduation_cap" x={320} y={110} s={120} />
          <T on={() => tap('k', 3)}>
            <Coins x={220} y={300} n={1 + Math.round(amt / 20)} r={30} />
          </T>
          <Img name="seedling" x={430} y={280 - amt / 4} s={60 + amt / 2} />
          <Label x={320} y={36} text={amt <= 10 ? 'Start with $10' : amt <= 50 ? '$50 — still small' : '$100 — only money you can afford to lose'} tone={amt <= 50 ? 'mint' : 'flame'} size={17} />
        </>
      )
    },
  },
  test: {
    hint: 'Tap the trophy',
    art: ({ st, tap }) => {
      const k = st.k ?? 0
      const score = [60, 80, 100][k]
      return (
        <>
          <Floor />
          {[90, 150, 470, 530].map((x, i) => (
            <Candle key={x} x={x} top={180 - i * 18} h={46 + (i % 2) * 20} up={i !== 1} w={24} />
          ))}
          <path d="M222,300 v16 a98 20 0 0 0 196 0 v-16 z" fill="#2b1c78" />
          <ellipse cx="320" cy="300" rx="98" ry="20" fill="url(#k-plank)" />
          <T on={() => tap('k', 3)}>
            <Img name="trophy" x={400} y={236} s={90 + k * 15} />
          </T>
          <Label x={320} y={60} text={`Test score: ${score}%`} tone={score === 100 ? 'flame' : 'lilac'} />
          {k === 2 && (
            <>
              <Spark x={460} y={150} />
              <Spark x={350} y={170} s={0.7} color="#fff" />
            </>
          )}
        </>
      )
    },
  },
}

