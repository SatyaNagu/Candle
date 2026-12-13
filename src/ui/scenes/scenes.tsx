// A scene for every idea Candle teaches: a 3D picture, the one line to
// remember, and two idea cards for Wick's panel.
import type { ReactElement } from 'react'
import type { Mood } from '../../engine/store'
import type { Pic3D } from '../icons'
import { Blob, Block, Burst, Candle, Coin, Coins, Floor, GlowLine, Img, Label, Level, Panel, PieBig, Spark, Txt, seesaw, COLOR } from './kit'

export interface IdeaCard {
  icon: 'up' | 'down' | Pic3D
  title: string
  sub: string
  tone: 'up' | 'down' | 'lilac' | 'flame'
}
export interface Scene {
  art: () => ReactElement
  /** Where Wick stands: centre x, feet y, width (in stage units), mood. */
  wick?: [number, number, number, Mood?]
  take: string
  cards: [IdeaCard, IdeaCard]
}

const up = (title: string, sub: string, icon: IdeaCard['icon'] = 'up'): IdeaCard => ({ icon, title, sub, tone: 'up' })
const down = (title: string, sub: string, icon: IdeaCard['icon'] = 'down'): IdeaCard => ({ icon, title, sub, tone: 'down' })
const idea = (title: string, sub: string, icon: IdeaCard['icon'], tone: IdeaCard['tone'] = 'lilac'): IdeaCard => ({ icon, title, sub, tone })

const bg = (pts: number[][], tone: 'mint' | 'rose' | 'lilac' = 'mint') => <GlowLine pts={pts} tone={tone} w={3} arrow opacity={0.75} />

export const SCENES: Record<string, Scene> = {
  // ───────── chapter tests ─────────
  test: {
    art: () => (
      <>
        <Floor />
        {bg([[50, 270], [130, 230], [200, 250], [280, 190], [360, 210], [450, 140], [590, 90]])}
        {[90, 150, 470, 530].map((x, i) => (
          <Candle key={x} x={x} top={180 - i * 18} h={46 + (i % 2) * 20} up={i !== 1} w={24} />
        ))}
        <path d="M222,300 v16 a98 20 0 0 0 196 0 v-16 z" fill="#2b1c78" />
        <ellipse cx="320" cy="300" rx="98" ry="20" fill="url(#k-plank)" />
        <ellipse cx="320" cy="300" rx="98" ry="20" fill="none" stroke={COLOR.flame} strokeOpacity="0.5" strokeWidth="1.5" />
        <Img name="trophy" x={400} y={236} s={110} />
        <Label x={320} y={60} text="Your move, live" tone="flame" />
        <Spark x={210} y={110} />
        <Spark x={470} y={90} s={0.8} color="#fff" />
      </>
    ),
    wick: [270, 296, 84, 'excited'],
    take: 'A real market replays — I pause whenever it’s your move.',
    cards: [idea('Real tasks', 'Buy, sell and set stops on a live replay', 'bullseye', 'flame'), idea('Hints cost a little', 'So your score stays honest', 'light_bulb')],
  },

  // ───────── Basics ─────────
  trading: {
    art: () => (
      <>
        <Floor />
        {bg([[60, 250], [150, 236], [230, 250], [320, 196], [400, 210], [490, 146], [580, 104]])}
        <Blob x={140} y={312} tone="lilac" face="calm" />
        <Coin x={140} y={196} r={20} />
        <Label x={140} y={144} text="Buy at $2" tone="lilac" />
        <Blob x={500} y={312} tone="mint" face="happy" />
        <Coin x={500} y={192} r={24} />
        <Label x={500} y={136} text="Sell at $3" tone="mint" />
        <Burst x={540} y={206} a={20} />
        <Spark x={262} y={110} />
        <Spark x={420} y={92} s={0.7} color="#fff" />
      </>
    ),
    wick: [320, 300, 96, 'happy'],
    take: 'Buy now, sell later — you win if the price went up.',
    cards: [up('Sell higher', 'That difference is your profit'), down('Sell lower', 'That difference is a loss')],
  },
  stock: {
    art: () => (
      <>
        <Floor />
        <Img name="classical_building" x={470} y={150} s={190} />
        <PieBig cx={250} cy={236} r={100} tone="mint" slice="flame" />
        <Label x={330} y={128} text="Your slice" tone="flame" />
        <Blob x={560} y={318} s={0.8} tone="lilac" face="happy" />
        <Spark x={150} y={120} />
        <Spark x={600} y={80} s={0.7} color="#fff" />
      </>
    ),
    wick: [104, 316, 84, 'happy'],
    take: 'A stock is a tiny slice of a real company.',
    cards: [up('Company does well', 'Your slice can be worth more', 'classical_building'), idea('You own a share', 'A real piece, however small', 'books')],
  },
  crypto: {
    art: () => (
      <>
        <Floor />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            {i > 0 && <rect x={128 + i * 120 - 34} y={226 - i * 30} width="40" height="10" rx="5" fill="#8f75ff" />}
            <Block x={60 + i * 120} y={190 - i * 30} w={74} h={74} tone={i % 2 ? 'sky' : 'lilac'} text={`#${i + 1}`} />
          </g>
        ))}
        <Coin x={540} y={100} r={30} sym="B" />
        <Label x={300} y={78} text="Everyone has a copy" tone="sky" size={19} />
        {[150, 300, 450].map((x) => (
          <Blob key={x} x={x} y={330} s={0.55} tone="mint" face="happy" />
        ))}
        <Spark x={600} y={50} s={0.7} />
      </>
    ),
    take: 'Crypto is digital money written in a shared notebook.',
    cards: [idea('Blockchain', 'Thousands of computers keep a copy', 'memo'), idea('No bank in charge', 'The rules live in the code', 'locked', 'flame')],
  },
  'supply-demand': {
    art: () => {
      const s = seesaw(322, 250, -11, 440)
      const [b1, b2, b3, sl] = [s.at(-190), s.at(-128), s.at(-66), s.at(170)]
      return (
        <>
          <Floor />
          {bg([[50, 250], [150, 200], [250, 236], [350, 170], [440, 196], [520, 120], [596, 86]])}
          {s.node}
          <Blob x={b1[0]} y={b1[1]} s={0.95} tone="mint" />
          <Blob x={b2[0]} y={b2[1]} s={0.95} tone="mint" />
          <Blob x={b3[0]} y={b3[1]} s={0.95} tone="mint" />
          <Blob x={sl[0]} y={sl[1]} s={0.95} tone="rose" />
          <Label x={b2[0]} y={146} text="Buyers" tone="mint" />
          <Label x={sl[0]} y={92} text="Sellers" tone="rose" />
          <Burst x={b1[0] - 30} y={b1[1] - 70} a={-35} />
          <Spark x={150} y={120} />
          <Spark x={436} y={130} s={0.8} />
          <Spark x={580} y={60} s={0.6} color="#fff" />
        </>
      )
    },
    wick: [322, 214, 92, 'happy'],
    take: 'Stronger demand can push prices up.',
    cards: [up('Buying pressure', 'Prices can rise'), down('Selling pressure', 'Prices can fall')],
  },
  fraction: {
    art: () => (
      <>
        <Floor />
        <PieBig cx={290} cy={230} r={115} tone="gold" slice="rose" from={-0.12} to={0.18} lift={34} />
        <Coin x={470} y={150} r={28} />
        <Label x={470} y={96} text="$10 buys a slice" tone="flame" size={20} />
        <Spark x={140} y={110} />
      </>
    ),
    wick: [110, 318, 84, 'happy'],
    take: 'You can buy a small slice of a big price.',
    cards: [idea('$10 is enough', 'No need for the whole $50,000', 'coin', 'flame'), idea('Fractional share', 'A piece of one share or coin', 'cookie')],
  },
  percent: {
    art: () => (
      <>
        <Floor />
        <Coins x={190} y={290} n={2} r={26} />
        <Coins x={450} y={290} n={7} r={38} />
        <Label x={190} y={200} text="$10 → $11" tone="lilac" size={19} />
        <Label x={450} y={110} text="$100 → $110" tone="lilac" size={19} />
        <Label x={190} y={150} text="+10%" tone="mint" tail="none" />
        <Label x={450} y={60} text="+10%" tone="mint" tail="none" />
      </>
    ),
    wick: [320, 316, 80, 'happy'],
    take: 'Percent lets you compare a $5 thing and a $50,000 thing fairly.',
    cards: [up('$10 → $11', 'That’s +10%'), up('$100 → $110', 'Also +10% — the same change')],
  },
  spread: {
    art: () => (
      <>
        <Floor />
        <Panel x={170} y={150} w={300} h={130} tone="lilac" r={14} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={164 + i * 52} y={112} width="52" height="34" rx="6" fill={i % 2 ? '#fff' : '#ff6f8a'} />
        ))}
        <Blob x={320} y={262} s={0.8} tone="gold" face="happy" />
        <Label x={210} y={84} text="We buy $0.95" tone="mint" size={17} />
        <Label x={432} y={84} text="We sell $1.05" tone="rose" size={17} />
        {[250, 280, 390, 360].map((x, i) => (
          <circle key={i} cx={x} cy={276} r="14" fill="url(#k-rose)" />
        ))}
      </>
    ),
    wick: [560, 316, 80, 'thinking'],
    take: 'The spread is the small gap between the buy and sell price.',
    cards: [idea('Ask', 'The price you pay to buy', 'receipt', 'down'), idea('Bid', 'The price you get when you sell', 'money_bag', 'up')],
  },
  fees: {
    art: () => (
      <>
        <Floor />
        <Img name="money_bag" x={300} y={200} s={200} />
        <Coin x={470} y={130} r={20} />
        <path d="M410,170 q30,-40 50,-34" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="6 6" fill="none" />
        <Label x={500} y={82} text="fee 4¢" tone="lilac" size={19} />
      </>
    ),
    wick: [120, 316, 82, 'thinking'],
    take: 'Fees nibble a little from every trade.',
    cards: [down('Every trade costs', 'A small fee each time'), idea('Trade less', 'Fewer trades, fewer fees', 'hourglass_done', 'flame')],
  },
  hours: {
    art: () => (
      <>
        <Floor />
        <Img name="classical_building" x={180} y={190} s={170} />
        <Label x={180} y={84} text="9:30 – 4:00" tone="sky" size={19} />
        <Img name="full_moon" x={500} y={110} s={90} />
        <Coin x={470} y={240} r={36} sym="B" />
        <Label x={500} y={318} text="24/7" tone="flame" tail="none" />
        <Spark x={560} y={190} s={0.7} color="#fff" />
      </>
    ),
    wick: [330, 300, 80, 'happy'],
    take: 'Stocks keep office hours. Crypto never sleeps.',
    cards: [idea('Stocks', 'Open 9:30 AM – 4 PM, weekdays', 'classical_building', 'lilac'), idea('Crypto', 'Trades all day, every day', 'full_moon', 'flame')],
  },

  // ───────── Charts ─────────
  candle: {
    art: () => (
      <>
        <Floor />
        <Candle x={215} top={190} h={60} up={false} w={26} />
        <Candle x={330} top={110} h={140} w={62} hi={50} lo={300} />
        {[
          [50, 'High'],
          [110, 'Close'],
          [250, 'Open'],
          [300, 'Low'],
        ].map(([y, t]) => (
          <g key={t}>
            <path d={`M${370},${y} H${440}`} stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 5" />
            <Label x={490} y={y as number} text={t as string} tone={t === 'Close' ? 'mint' : 'lilac'} size={16} tail="left" />
          </g>
        ))}
      </>
    ),
    wick: [110, 318, 84, 'happy'],
    take: 'One candle tells the story of one day.',
    cards: [up('Green candle', 'Closed higher than it opened'), down('Red candle', 'Closed lower than it opened')],
  },
  wick: {
    art: () => (
      <>
        <Floor />
        <Candle x={300} top={170} h={70} up={false} w={58} hi={40} lo={300} />
        <Label x={420} y={44} text="Highest price" tone="mint" size={17} tail="left" />
        <Label x={420} y={298} text="Lowest price" tone="rose" size={17} tail="left" />
        <Spark x={200} y={70} />
      </>
    ),
    wick: [150, 318, 100, 'excited'],
    take: 'Wicks show how far the price stretched.',
    cards: [up('Upper wick', 'How high it reached'), down('Lower wick', 'How low it dipped')],
  },
  trend: {
    art: () => {
      const pts = [[60, 290], [150, 220], [210, 250], [300, 170], [360, 205], [450, 120], [510, 150], [590, 70]]
      return (
        <>
          <Floor />
          <GlowLine pts={pts} sharp arrow w={5} />
          {[1, 3, 5].map((i) => (
            <circle key={i} cx={pts[i][0]} cy={pts[i][1]} r="9" fill={COLOR.flame} />
          ))}
          {[2, 4, 6].map((i) => (
            <circle key={i} cx={pts[i][0]} cy={pts[i][1]} r="9" fill={COLOR.mint} stroke="#fff" strokeWidth="2" />
          ))}
          <Label x={300} y={128} text="higher highs" tone="flame" size={17} />
          <Label x={378} y={250} text="higher lows" tone="mint" size={17} tail="none" />
        </>
      )
    },
    wick: [110, 318, 80, 'happy'],
    take: 'An uptrend makes higher highs and higher lows.',
    cards: [up('Uptrend', 'Higher highs, higher lows'), down('Downtrend', 'Lower highs, lower lows')],
  },
  support: {
    art: () => (
      <>
        <Floor />
        <Level y={96} tone="rose" text="Ceiling" />
        <Level y={262} tone="mint" text="Floor" />
        <GlowLine pts={[[60, 200], [130, 100], [200, 258], [290, 104], [370, 256], [450, 110], [520, 200]]} tone="lilac" w={4} />
        <circle cx="520" cy="200" r="15" fill="url(#k-gold)" filter="url(#k-shadow)" />
      </>
    ),
    wick: [580, 330, 70, 'thinking'],
    take: 'Floors catch falls. Ceilings stop climbs.',
    cards: [up('Floor (support)', 'Buyers step in here'), down('Ceiling (resistance)', 'Sellers show up here')],
  },
  volume: {
    art: () => (
      <>
        <Floor />
        {[40, 70, 50, 140, 210, 90, 60].map((h, i) => (
          <Block key={i} x={90 + i * 66} y={300 - h} w={40} h={h} tone={i === 4 ? 'flame' : i % 2 ? 'mint' : 'lilac'} depth={10} />
        ))}
        {[330, 360, 390, 420].map((x, i) => (
          <Blob key={x} x={x} y={330} s={0.5} tone={i % 2 ? 'mint' : 'rose'} face="wow" />
        ))}
        <Label x={381} y={52} text="Busy day!" tone="flame" />
      </>
    ),
    wick: [80, 316, 70, 'happy'],
    take: 'Volume shows how many people traded.',
    cards: [idea('Tall bar', 'Lots of people trading', 'bar_chart', 'flame'), idea('Big move + big volume', 'The move means more', 'chart_increasing')],
  },
  ma: {
    art: () => (
      <>
        <Floor />
        <GlowLine pts={[[60, 250], [100, 200], [140, 240], [180, 170], [220, 220], [260, 150], [300, 200], [340, 130], [380, 180], [420, 110], [460, 160], [500, 100], [560, 130]]} tone="sky" w={2.5} sharp opacity={0.7} />
        <GlowLine pts={[[60, 240], [200, 200], [340, 160], [480, 128], [580, 112]]} tone="lilac" w={6} />
        <Label x={480} y={70} text="Average" tone="lilac" />
      </>
    ),
    wick: [110, 318, 80, 'happy'],
    take: 'An average line smooths out the wiggles.',
    cards: [up('Price above it', 'The trend is likely up'), down('Price below it', 'The trend is likely down')],
  },
  rsi: {
    art: () => {
      const arc = (a0: number, a1: number, col: string) => {
        const p = (a: number) => [320 + 150 * Math.cos(Math.PI * (1 - a)), 270 - 150 * Math.sin(Math.PI * (1 - a))]
        const [x0, y0] = p(a0)
        const [x1, y1] = p(a1)
        return <path d={`M${x0},${y0} A150,150 0 0,1 ${x1},${y1}`} stroke={col} strokeWidth="34" fill="none" />
      }
      const n = Math.PI * (1 - 0.78)
      return (
        <>
          <Floor />
          <g filter="url(#k-shadow)">
            {arc(0, 0.3, COLOR.sky)}
            {arc(0.3, 0.7, '#3b3482')}
            {arc(0.7, 1, COLOR.rose)}
          </g>
          <path d={`M320,270 L${320 + 128 * Math.cos(n)},${270 - 128 * Math.sin(n)}`} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
          <circle cx="320" cy="270" r="16" fill="url(#k-flame)" />
          <Label x={160} y={96} text="Too cold · 30" tone="sky" size={16} />
          <Label x={480} y={96} text="Too hot · 70" tone="rose" size={16} />
        </>
      )
    },
    wick: [568, 324, 70, 'thinking'],
    take: 'RSI is a speedometer: too hot, or too cold.',
    cards: [down('Above 70', 'Maybe running too hot'), up('Below 30', 'Maybe cooled down too much')],
  },

  // ───────── Orders ─────────
  'market-limit': {
    art: () => (
      <>
        <Floor />
        <Blob x={170} y={312} tone="mint" face="happy" />
        <Img name="high_voltage" x={170} y={170} s={90} />
        <Label x={170} y={104} text="Buy now!" tone="mint" />
        <Blob x={470} y={312} tone="lilac" face="calm" />
        <Img name="hourglass_done" x={470} y={170} s={90} />
        <Label x={470} y={104} text="Buy at $45" tone="lilac" />
      </>
    ),
    wick: [320, 300, 76, 'thinking'],
    take: 'A market order buys now. A limit order waits for your price.',
    cards: [idea('Market order', 'Fast — at whatever the price is', 'high_voltage', 'flame'), idea('Limit order', 'Only at your price or better', 'hourglass_done')],
  },
  'stop-loss': {
    art: () => (
      <>
        <Floor />
        <Level y={220} tone="rose" text="Safety stop" x1={60} x2={580} />
        <GlowLine pts={[[70, 90], [160, 120], [230, 110], [300, 170], [360, 220]]} tone="rose" w={5} />
        <GlowLine pts={[[360, 220], [430, 270], [520, 300]]} tone="rose" w={3} dash="6 8" opacity={0.5} />
        <Img name="shield" x={360} y={220} s={86} />
      </>
    ),
    wick: [560, 330, 70, 'happy'],
    take: 'A stop-loss sells before a small loss grows big.',
    cards: [idea('You choose the price', 'If it falls there, it sells', 'shield', 'down'), up('Small losses stay small', 'So you can trade again tomorrow', 'bullseye')],
  },
  'take-profit': {
    art: () => (
      <>
        <Floor />
        <GlowLine pts={[[70, 290], [170, 250], [250, 270], [340, 190], [420, 200], [500, 120]]} w={5} />
        <Img name="bullseye" x={520} y={100} s={110} />
        <Img name="money_bag" x={420} y={290} s={80} />
        <Label x={360} y={90} text="Take profit here" tone="mint" size={18} />
      </>
    ),
    wick: [130, 318, 80, 'excited'],
    take: 'A take-profit locks in gains at your target.',
    cards: [up('Hit the target', 'It sells for you automatically', 'bullseye'), idea('No greed needed', 'The plan decides, not feelings', 'brain', 'flame')],
  },
  slippage: {
    art: () => (
      <>
        <Floor />
        <Level y={190} tone="lilac" text="your stop" />
        <GlowLine pts={[[70, 110], [160, 130], [250, 140]]} tone="rose" w={5} />
        <path d="M250,140 V262" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeDasharray="5 7" />
        <GlowLine pts={[[250, 262], [340, 272], [430, 260], [540, 280]]} tone="rose" w={5} />
        <Label x={250} y={92} text="Gap!" tone="rose" />
        <Burst x={250} y={240} a={180} color="#ff6f8a" />
      </>
    ),
    wick: [560, 330, 70, 'worried'],
    take: 'Prices can jump right past your order.',
    cards: [down('A gap', 'Overnight news can jump the price'), idea('Slippage', 'You get a slightly worse price', 'hourglass_done')],
  },

  // ───────── Risk ─────────
  volatility: {
    art: () => (
      <>
        <Floor />
        <Label x={110} y={80} text="Calm" tone="mint" size={18} tail="none" />
        <GlowLine pts={[[60, 120], [160, 112], [260, 124], [360, 114], [460, 122], [580, 116]]} w={4} />
        <Blob x={300} y={118} s={0.55} tone="mint" face="happy" />
        <Label x={110} y={168} text="Stormy" tone="rose" size={18} tail="none" />
        <GlowLine pts={[[60, 270], [120, 200], [180, 300], [250, 190], [320, 300], [400, 210], [470, 300], [580, 230]]} tone="rose" w={4} />
        <Blob x={400} y={214} s={0.55} tone="rose" face="wow" />
      </>
    ),
    wick: [560, 340, 64, 'thinking'],
    take: 'Volatility is how wildly a price swings.',
    cards: [up('Calm', 'Small, slow moves'), down('Stormy', 'Big jumps both ways')],
  },
  'position-size': {
    art: () => (
      <>
        <Floor />
        <PieBig cx={290} cy={220} r={130} tone="lilac" slice="flame" from={-0.1} to={0.02} lift={30} />
        <Label x={470} y={120} text="Only 2%" tone="flame" />
        <Txt x={300} y={330} size={20} color="#d6cbff">
          Your $100
        </Txt>
      </>
    ),
    wick: [560, 330, 72, 'happy'],
    take: 'Risk only a small slice of your money — about 2%.',
    cards: [idea('The 2% rule', 'Risk about $2 of every $100', 'balance_scale', 'flame'), up('Stay in the game', 'Many small losses can’t wipe you out', 'shield')],
  },
  'risk-reward': {
    art: () => (
      <>
        <Floor />
        <path d="M320,300 L340,300 L330,140 Z" fill="url(#k-plank)" />
        <g transform="rotate(10 330 140)">
          <rect x="150" y="132" width="360" height="14" rx="7" fill="url(#k-plank)" />
          <Block x={168} y={98} w={44} h={34} tone="rose" depth={8} />
          <Block x={410} y={52} w={84} h={80} tone="mint" depth={12} />
        </g>
        <Label x={180} y={48} text="Risk $1" tone="rose" size={18} />
        <Label x={470} y={42} text="Reward $3" tone="mint" size={18} />
      </>
    ),
    wick: [100, 320, 76, 'happy'],
    take: 'Aim to win more than you risk.',
    cards: [down('Risk', 'What you lose if you’re wrong'), up('Reward', 'What you make if you’re right')],
  },
  diversify: {
    art: () => (
      <>
        <Floor />
        <Img name="basket" x={300} y={210} s={220} />
        {[
          [250, 160, 'mint'],
          [295, 150, 'gold'],
          [340, 158, 'sky'],
          [272, 140, 'lilac'],
          [320, 136, 'flame'],
        ].map(([x, y, t], i) => (
          <ellipse key={i} cx={x as number} cy={y as number} rx="20" ry="26" fill={`url(#k-${t})`} filter="url(#k-shadow)" />
        ))}
        <ellipse cx="470" cy="300" rx="22" ry="12" fill="url(#k-rose)" />
        <path d="M452,296 l8,-8 l6,6 l8,-9 l6,7 l8,-6" stroke="#fff" strokeWidth="2.5" fill="none" />
        <Label x={300} y={58} text="Spread it out" tone="lilac" />
      </>
    ),
    wick: [560, 330, 70, 'happy'],
    take: 'Don’t put all your eggs in one basket.',
    cards: [up('Many baskets', 'One bad egg can’t ruin everything', 'basket'), down('One basket', 'One drop and it’s all gone')],
  },
  leverage: {
    art: () => {
      const s = seesaw(300, 240, -14, 400)
      const [p, b] = [s.at(-170), s.at(150)]
      return (
        <>
          <Floor />
          {s.node}
          <Blob x={p[0]} y={p[1]} s={0.8} tone="lilac" face="wow" />
          <Block x={b[0] - 50} y={b[1] - 110} w={96} h={96} tone="gold" text="×10" />
          <Label x={b[0]} y={b[1] - 160} text="Risky!" tone="rose" />
        </>
      )
    },
    wick: [570, 330, 66, 'worried'],
    take: 'Leverage makes wins — and losses — much bigger.',
    cards: [up('Wins grow', '10× leverage: +10% becomes +100%'), down('Losses grow too', '−10% can wipe out everything')],
  },
  drawdown: {
    art: () => (
      <>
        <Floor />
        <GlowLine pts={[[70, 100], [150, 130], [230, 220], [300, 280]]} tone="rose" w={5} arrow />
        <GlowLine pts={[[320, 280], [400, 240], [470, 170], [560, 90]]} w={5} arrow />
        <Label x={160} y={230} text="−50%" tone="rose" />
        <Label x={500} y={230} text="+100% to get back" tone="mint" size={17} tail="none" />
      </>
    ),
    wick: [320, 220, 66, 'worried'],
    take: 'A big drop needs an even bigger climb back.',
    cards: [down('Down 50%', '$100 becomes $50'), up('Up 100%', 'Just to get back to $100')],
  },

  // ───────── Strategies ─────────
  plan: {
    art: () => (
      <>
        <Floor />
        <Panel x={190} y={70} w={260} h={230} r={20}>
          {['Buy if…', 'Stop at…', 'Take profit at…'].map((t, i) => (
            <g key={t}>
              <rect x={214} y={106 + i * 62} width="34" height="34" rx="9" fill="url(#k-mint)" />
              <path d={`M222,${123 + i * 62} l7,7 l12,-14`} stroke="#04271b" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Txt x={262} y={130 + i * 62} anchor="start" size={20}>
                {t}
              </Txt>
            </g>
          ))}
        </Panel>
        <Img name="memo" x={500} y={250} s={100} rot={8} />
      </>
    ),
    wick: [110, 318, 84, 'proud'],
    take: 'Rules first, feelings never.',
    cards: [idea('Write the plan', 'Before you buy, not after', 'memo', 'flame'), idea('Follow it', 'Even when you feel nervous', 'brain')],
  },
  'hold-compound': {
    art: () => (
      <>
        <Floor />
        <path d="M40,120 Q300,170 600,320 L40,320 Z" fill="url(#k-plank)" opacity="0.35" />
        {[
          [120, 150, 16],
          [270, 196, 30],
          [450, 262, 50],
        ].map(([x, y, r], i) => (
          <g key={i} filter="url(#k-shadow)">
            <circle cx={x} cy={y - r} r={r} fill="#f4f6ff" />
            <circle cx={x - r * 0.3} cy={y - r * 1.3} r={r * 0.35} fill="#fff" />
          </g>
        ))}
        <Label x={450} y={150} text="Gains on gains" tone="mint" />
      </>
    ),
    wick: [110, 330, 62, 'happy'],
    take: 'Time lets gains grow on top of gains.',
    cards: [up('Hold for years', 'Gains roll up like a snowball', 'seedling'), idea('Be patient', 'Time does the heavy lifting', 'hourglass_done', 'flame')],
  },
  dca: {
    art: () => (
      <>
        <Floor />
        {['Jan', 'Feb', 'Mar'].map((m, i) => (
          <g key={m}>
            <Panel x={90 + i * 120} y={70} w={90} h={84} r={12}>
              <rect x={90 + i * 120} y={70} width="90" height="24" rx="12" fill="url(#k-rose)" />
              <Txt x={135 + i * 120} y={132} size={22}>
                {m}
              </Txt>
            </Panel>
            <Coin x={135 + i * 120} y={190 + i * 6} r={16} />
          </g>
        ))}
        <path d="M430,170 h110 v130 q0,14 -14,14 h-82 q-14,0 -14,-14 z" fill="#9fd8ff" fillOpacity="0.18" stroke="#c8ebff" strokeOpacity="0.6" strokeWidth="3" />
        <Coins x={485} y={300} n={5} r={34} />
        <Label x={485} y={126} text="$10 a month" tone="flame" size={18} />
      </>
    ),
    wick: [320, 330, 64, 'happy'],
    take: 'Buy a little, regularly — no guessing needed.',
    cards: [idea('Same amount', 'Every week or month', 'coin', 'flame'), up('Smooths the price', 'You buy more when it’s cheap')],
  },
  'trend-following': {
    art: () => (
      <>
        <Floor />
        <path d={'M40,320 C160,300 220,180 330,170 C420,162 480,120 600,90 L600,330 L40,330 Z'} fill="url(#k-mint-v)" opacity="0.35" />
        <GlowLine pts={[[40, 318], [160, 290], [240, 200], [330, 170], [460, 130], [600, 92]]} w={5} arrow />
        <rect x="290" y="152" width="90" height="10" rx="5" fill="url(#k-gold)" transform="rotate(-12 335 157)" />
        <Blob x={330} y={152} s={0.75} tone="lilac" face="happy" />
        <Label x={330} y={58} text="Ride the trend" tone="mint" />
      </>
    ),
    wick: [110, 318, 72, 'excited'],
    take: 'Ride the trend while it lasts — and have an exit.',
    cards: [up('Join the trend', 'Buy when it’s clearly going up'), down('Exit when it breaks', 'Your stop tells you when')],
  },
  range: {
    art: () => (
      <>
        <Floor />
        <Level y={96} tone="rose" text="Sell near here" />
        <Level y={262} tone="mint" text="Buy near here" />
        <GlowLine pts={[[60, 180], [140, 104], [220, 254], [310, 108], [400, 252], [490, 112]]} tone="lilac" w={4} />
      </>
    ),
    wick: [560, 330, 70, 'thinking'],
    take: 'In a range, buy near the floor and sell near the ceiling.',
    cards: [up('Near the floor', 'Where buyers usually step in'), down('Near the ceiling', 'Where sellers usually show up')],
  },
  breakout: {
    art: () => (
      <>
        <Floor />
        <Level y={160} tone="rose" text="Ceiling" />
        <GlowLine pts={[[60, 250], [130, 170], [200, 240], [280, 168], [350, 230], [420, 150], [470, 80]]} w={5} arrow />
        <Burst x={430} y={150} a={0} />
        <Img name="rocket" x={540} y={80} s={96} rot={10} />
        <Label x={300} y={84} text="Breakout!" tone="mint" />
      </>
    ),
    wick: [110, 318, 74, 'excited'],
    take: 'A breakout punches through a ceiling — with volume.',
    cards: [up('Real breakout', 'Holds above the old ceiling', 'rocket'), down('Fake breakout', 'Falls right back below')],
  },
  'day-trading': {
    art: () => (
      <>
        <Floor />
        {Array.from({ length: 14 }, (_, i) => (
          <Candle key={i} x={70 + i * 34} top={150 + ((i * 37) % 70)} h={20 + ((i * 23) % 40)} up={i % 3 !== 1} w={16} />
        ))}
        <Img name="hourglass_done" x={540} y={110} s={80} />
        <Blob x={470} y={330} s={0.7} tone="rose" face="sleepy" />
        <Label x={300} y={80} text="Most lose" tone="rose" />
      </>
    ),
    wick: [110, 330, 66, 'thinking'],
    take: 'Fast trading is hard — most day traders lose.',
    cards: [down('Lots of trades', 'Fees and mistakes add up'), idea('Slow is fine', 'Long-term plans win more often', 'seedling', 'flame')],
  },

  // ───────── Stocks ─────────
  earnings: {
    art: () => (
      <>
        <Floor />
        <Img name="newspaper" x={190} y={200} s={170} rot={-8} />
        <Panel x={330} y={90} w={200} h={200} r={20}>
          <Txt x={430} y={150} size={20} color="#d6cbff">
            Report card
          </Txt>
          <Txt x={430} y={240} size={78} weight={900} color={COLOR.mint}>
            A+
          </Txt>
        </Panel>
      </>
    ),
    wick: [580, 330, 66, 'excited'],
    take: 'Earnings day is report-card day — prices can jump.',
    cards: [up('Beat expectations', 'The price often rises'), down('Missed', 'The price often falls')],
  },
  pe: {
    art: () => (
      <>
        <Floor />
        <path d="M320,300 L340,300 L330,130 Z" fill="url(#k-plank)" />
        <rect x="150" y="122" width="360" height="14" rx="7" fill="url(#k-plank)" />
        <Coins x={200} y={116} n={7} r={30} />
        <Coin x={460} y={96} r={24} />
        <Label x={200} y={40} text="Price $100" tone="lilac" size={17} />
        <Label x={460} y={50} text="Profit $5 a year" tone="mint" size={17} />
        <Label x={330} y={330} text="P/E = 20" tone="flame" tail="none" />
      </>
    ),
    wick: [80, 330, 62, 'thinking'],
    take: 'P/E: how many years of profit you pay for.',
    cards: [idea('High P/E', 'People expect big growth', 'rocket', 'flame'), idea('Low P/E', 'Cheaper — or there’s a reason', 'balance_scale')],
  },
  dividend: {
    art: () => (
      <>
        <Floor />
        <Img name="classical_building" x={220} y={170} s={190} />
        {[
          [380, 90],
          [420, 140],
          [460, 100],
          [440, 190],
        ].map(([x, y], i) => (
          <Coin key={i} x={x} y={y} r={16} />
        ))}
        <Blob x={460} y={318} tone="mint" face="happy" />
        <Label x={460} y={226} text="Dividend!" tone="mint" />
      </>
    ),
    wick: [590, 330, 56, 'happy'],
    take: 'Some companies share their profits with you.',
    cards: [up('Cash for owning', 'Paid out a few times a year', 'money_bag'), idea('Reinvest it', 'Buy more and let it snowball', 'seedling', 'flame')],
  },
  index: {
    art: () => (
      <>
        <Floor />
        <Img name="basket" x={320} y={220} s={210} />
        {(['cookie', 'robot', 'high_voltage', 'classical_building'] as const).map((n, i) => (
          <Img key={n} name={n} x={232 + i * 58} y={140 - (i % 2) * 22} s={80} />
        ))}
        <Label x={320} y={62} text="Every big company" tone="lilac" />
      </>
    ),
    wick: [100, 318, 74, 'happy'],
    take: 'An index fund holds a little of every big company.',
    cards: [up('Instant spreading out', 'Hundreds of companies at once', 'basket'), idea('Low effort', 'No picking winners needed', 'seedling', 'flame')],
  },
  'bull-bear': {
    art: () => (
      <>
        <Floor />
        <GlowLine pts={[[90, 150], [170, 110], [240, 56]]} w={5} arrow />
        <Blob x={170} y={318} tone="mint" face="happy" hat="horns" />
        <Label x={170} y={200} text="Bulls" tone="mint" />
        <GlowLine pts={[[400, 56], [470, 110], [550, 150]]} tone="rose" w={5} arrow />
        <Blob x={470} y={318} tone="rose" face="calm" hat="ears" />
        <Label x={470} y={200} text="Bears" tone="rose" />
      </>
    ),
    wick: [320, 300, 70, 'happy'],
    take: 'Bulls push prices up. Bears pull them down.',
    cards: [up('Bull market', 'Prices rising for a long time'), down('Bear market', 'Down 20% or more from the top')],
  },

  // ───────── Crypto ─────────
  bitcoin: {
    art: () => (
      <>
        <Floor />
        <g transform="translate(-22 0)">
          <clipPath id="k-halfL">
            <rect x="0" y="0" width="320" height="360" />
          </clipPath>
          <g clipPath="url(#k-halfL)">
            <Coin x={320} y={190} r={100} sym="B" />
          </g>
        </g>
        <g transform="translate(22 14)">
          <clipPath id="k-halfR">
            <rect x="320" y="0" width="320" height="360" />
          </clipPath>
          <g clipPath="url(#k-halfR)">
            <Coin x={320} y={190} r={100} sym="B" />
          </g>
        </g>
        <Label x={320} y={52} text="Halving" tone="flame" />
        <Label x={320} y={330} text="Only 21 million, ever" tone="lilac" size={18} tail="none" />
      </>
    ),
    wick: [560, 330, 70, 'happy'],
    take: 'New bitcoin gets cut in half every 4 years — 21 million max.',
    cards: [idea('Halving', 'New coins slow down every 4 years', 'hourglass_done', 'flame'), idea('21 million', 'No more will ever be made', 'locked')],
  },
  gas: {
    art: () => (
      <>
        <Floor />
        {[0, 1, 2].map((i) => (
          <Block key={i} x={120 + i * 130} y={200} w={80} h={70} tone="sky" text={`#${i + 1}`} />
        ))}
        <Img name="high_voltage" x={420} y={110} s={90} />
        <Coin x={330} y={120} r={20} />
        <Label x={300} y={60} text="Gas fee" tone="flame" />
      </>
    ),
    wick: [80, 318, 62, 'thinking'],
    take: 'Gas is the fee to use a blockchain.',
    cards: [down('Busy network', 'Gas gets more expensive'), idea('Pays the network', 'Computers that run it get paid', 'high_voltage', 'flame')],
  },
  stablecoin: {
    art: () => (
      <>
        <Floor />
        <GlowLine pts={[[60, 250], [130, 120], [200, 290], [280, 100], [360, 270], [440, 130], [580, 220]]} tone="rose" w={2.5} opacity={0.45} />
        <GlowLine pts={[[60, 190], [580, 190]]} w={6} />
        <Coin x={330} y={160} r={30} />
        <Label x={480} y={150} text="$1.00" tone="mint" />
      </>
    ),
    wick: [110, 318, 70, 'happy'],
    take: 'A stablecoin tries to always be worth $1.',
    cards: [up('Steady', 'Meant to stay near $1'), down('Not risk-free', 'Some have broken their peg')],
  },
  seed: {
    art: () => (
      <>
        <Floor />
        <Panel x={150} y={80} w={260} h={190} r={18}>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={170 + (i % 3) * 80} y={100 + Math.floor(i / 3) * 40} width="64" height="24" rx="8" fill="#3b3482" />
          ))}
        </Panel>
        <Img name="locked" x={480} y={170} s={120} />
        <Img name="seedling" x={410} y={280} s={70} />
        <Label x={480} y={74} text="Never share!" tone="rose" />
      </>
    ),
    wick: [90, 318, 66, 'worried'],
    take: 'Your seed phrase is the key to everything — never share it.',
    cards: [down('Anyone who has it', 'Can take all your coins', 'locked'), idea('Write it on paper', 'Keep it offline, somewhere safe', 'memo', 'flame')],
  },
  'market-cap': {
    art: () => (
      <>
        <Floor />
        <Coins x={190} y={290} n={3} r={30} />
        <Coins x={450} y={290} n={8} r={44} />
        <Label x={190} y={190} text="Small cap" tone="lilac" size={17} />
        <Label x={450} y={76} text="Big cap" tone="mint" size={17} />
        <Label x={320} y={40} text="Price × coins" tone="flame" tail="none" />
      </>
    ),
    wick: [320, 318, 64, 'thinking'],
    take: 'Market cap = price × how many coins there are.',
    cards: [idea('Low price ≠ cheap', 'A $1 coin can be huge', 'coin', 'flame'), idea('Compare caps', 'Not the price of one coin', 'bar_chart')],
  },
  scams: {
    art: () => (
      <>
        <Floor />
        <Panel x={240} y={50} w={170} h={270} r={26}>
          <rect x={256} y={80} width="138" height="96" rx="14" fill="url(#k-rose)" />
          <Txt x={325} y={118} size={17} color="#3a0414" weight={900}>
            Guaranteed
          </Txt>
          <Txt x={325} y={150} size={24} color="#3a0414" weight={900}>
            1000%!!
          </Txt>
          <rect x={268} y={196} width="114" height="34" rx="17" fill="url(#k-gold)" />
          <Txt x={325} y={219} size={15} color="#3a2400" weight={900}>
            Send coins
          </Txt>
        </Panel>
        <Blob x={500} y={318} tone="rose" face="angry" />
        <Label x={500} y={196} text="Too good to be true" tone="rose" size={16} />
      </>
    ),
    wick: [110, 318, 74, 'worried'],
    take: 'If it sounds too good to be true, it’s a scam.',
    cards: [down('“Guaranteed” profit', 'Nobody can promise that'), down('“Send coins first”', 'You’ll never see them again', 'locked')],
  },

  // ───────── Mindset ─────────
  fomo: {
    art: () => (
      <>
        <Floor />
        <GlowLine pts={[[100, 300], [250, 230], [380, 140], [470, 70]]} w={4} opacity={0.7} />
        <Img name="rocket" x={500} y={70} s={90} rot={20} />
        {[300, 360, 420].map((x, i) => (
          <Blob key={x} x={x} y={330 - i * 4} s={0.6} tone={['rose', 'lilac', 'mint'][i] as 'rose'} face="wow" />
        ))}
        <Label x={160} y={110} text="Don’t chase" tone="flame" />
      </>
    ),
    wick: [130, 318, 70, 'thinking'],
    take: 'FOMO makes you buy high. Don’t chase.',
    cards: [down('Chasing the rocket', 'You often buy near the top', 'rocket'), idea('Stick to your plan', 'There’s always another chance', 'memo', 'flame')],
  },
  revenge: {
    art: () => (
      <>
        <Floor />
        <Blob x={200} y={318} s={1.2} tone="rose" face="angry" />
        <path d="M180,210 q-6,-14 4,-22 M220,210 q6,-14 -4,-22" stroke="#fff" strokeOpacity="0.5" strokeWidth="4" fill="none" strokeLinecap="round" />
        <Panel x={390} y={150} w={120} h={70} r={35} tone="lilac">
          <rect x={432} y={166} width="12" height="38" rx="4" fill="#1d1145" />
          <rect x={456} y={166} width="12" height="38" rx="4" fill="#1d1145" />
        </Panel>
        <Label x={450} y={100} text="Take a breath" tone="lilac" size={18} />
      </>
    ),
    wick: [560, 330, 66, 'thinking'],
    take: 'After a loss, pause. Don’t trade angry.',
    cards: [down('Revenge trading', 'Bigger bets to win it back'), idea('Walk away', 'Come back with a calm head', 'brain', 'flame')],
  },
  journal: {
    art: () => (
      <>
        <Floor />
        <Img name="books" x={210} y={220} s={170} />
        <Img name="memo" x={410} y={190} s={160} rot={6} />
        <Label x={410} y={74} text="Why did I buy?" tone="lilac" size={18} />
      </>
    ),
    wick: [570, 330, 64, 'happy'],
    take: 'Write down why — every trade becomes a lesson.',
    cards: [idea('Before', 'Why am I buying?', 'memo', 'flame'), idea('After', 'What did I learn?', 'light_bulb')],
  },
  hype: {
    art: () => (
      <>
        <Floor />
        <Img name="party_popper" x={190} y={200} s={150} />
        <Img name="newspaper" x={420} y={210} s={140} rot={8} />
        <Label x={190} y={86} text="TO THE MOON!" tone="rose" size={18} />
        <Label x={440} y={100} text="Facts are quiet" tone="mint" size={16} />
      </>
    ),
    wick: [590, 330, 56, 'thinking'],
    take: 'Hype is loud. Facts are quiet. Check before you buy.',
    cards: [down('Loud hype', 'Often comes right before a drop', 'party_popper'), up('Quiet facts', 'Earnings, plans, real use', 'newspaper')],
  },
  'real-money': {
    art: () => (
      <>
        <Floor />
        <Img name="graduation_cap" x={320} y={120} s={130} />
        <Coins x={220} y={300} n={2} r={30} />
        <Img name="seedling" x={430} y={270} s={90} />
        <Label x={320} y={40} text="Start small" tone="mint" />
      </>
    ),
    wick: [100, 318, 70, 'proud'],
    take: 'With real money, start small and keep learning.',
    cards: [up('Start small', 'Mistakes stay cheap', 'seedling'), idea('Keep your rules', 'Stops, small bets, a plan', 'shield', 'flame')],
  },
}

/** The scene for an idea, if it has one. */
export const sceneId = (concept?: string) => (concept && SCENES[concept] ? concept : undefined)
