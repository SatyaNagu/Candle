import type { ReactElement } from 'react'
// Small pictures Wick draws to explain an idea (used by hints and retellings).
const U = 'var(--mint)'
const D = 'var(--rose)'
const F = 'var(--flame)'
const L = 'var(--lilac)'
const Q = 'var(--quiet)'
const T = 'var(--text)'

const txt = (x: number, y: number, s: string, c = Q, size = 9, anchor: 'start' | 'middle' | 'end' = 'middle') => (
  <text x={x} y={y} fill={c} fontSize={size} textAnchor={anchor} fontFamily="Figtree Variable, system-ui" fontWeight={600}>
    {s}
  </text>
)

const candle = (x: number, o: number, c: number, h: number, l: number, w = 10) => {
  const col = c <= o ? U : D // y grows downward: smaller y = higher price
  return (
    <g key={x}>
      <line x1={x} x2={x} y1={h} y2={l} stroke={col} strokeWidth="1.6" />
      <rect x={x - w / 2} y={Math.min(o, c)} width={w} height={Math.max(2, Math.abs(c - o))} rx="1.5" fill={col} />
    </g>
  )
}

const path = (pts: number[][], col: string, w = 2, dash?: string) => (
  <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={col} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />
)

const SKETCHES: Record<string, () => ReactElement> = {
  pie: () => (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const a0 = (i / 10) * Math.PI * 2
        const a1 = ((i + 1) / 10) * Math.PI * 2
        const r = 34
        const p = (a: number) => `${60 + r * Math.cos(a - 1.57)},${48 + r * Math.sin(a - 1.57)}`
        return <path key={i} d={`M60,48 L${p(a0)} A${r},${r} 0 0,1 ${p(a1)} Z`} fill={i < 2 ? F : 'var(--raise-2)'} stroke="var(--bg)" strokeWidth="1.5" />
      })}
      {txt(150, 44, '2 of 10 slices', F, 11)}
      {txt(150, 60, '= you own 20%')}
    </>
  ),
  chain: () => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={10 + i * 52} y={30} width={40} height={34} rx={6} fill="var(--raise-2)" stroke={i === 2 ? D : L} />
          {txt(30 + i * 52, 51, `#${i + 1}`, T)}
          {i < 3 && <line x1={50 + i * 52} x2={62 + i * 52} y1={47} y2={47} stroke={i >= 1 ? D : L} strokeWidth="2" strokeDasharray={i >= 1 ? '3 3' : undefined} />}
        </g>
      ))}
      {txt(110, 84, 'change page 3 → every page after it breaks', D)}
    </>
  ),
  scale: () => (
    <>
      <line x1="40" x2="180" y1="40" y2="56" stroke={T} strokeWidth="3" />
      <polygon points="110,48 100,80 120,80" fill="var(--raise-2)" stroke={Q} />
      {txt(50, 30, '🙋🙋🙋 buyers', U, 10)}
      {txt(170, 46, 'sellers 🙋', D, 10)}
      {txt(110, 96, 'more buyers → price goes UP ↑', F)}
    </>
  ),
  cake: () => (
    <>
      <circle cx="60" cy="50" r="34" fill="var(--raise-2)" stroke={Q} />
      <path d="M60,50 L60,16 A34,34 0 0,1 72,18 Z" fill={F} />
      {txt(150, 44, '$10 of a $50,000 coin', F, 10)}
      {txt(150, 60, '= a 0.0002 slice')}
    </>
  ),
  percent: () => (
    <>
      <rect x="20" y="60" width="30" height="20" fill="var(--raise-2)" />
      <rect x="20" y="40" width="30" height="40" fill={U} opacity="0.7" />
      {txt(35, 92, '$1 → $2')}
      {txt(35, 34, '+100%', U, 11)}
      <rect x="130" y="40" width="30" height="40" fill="var(--raise-2)" />
      <rect x="130" y="39" width="30" height="1.6" fill={U} />
      {txt(145, 92, '$100 → $101')}
      {txt(145, 34, '+1%', U, 11)}
      {txt(90, 62, 'both +$1', Q, 9)}
    </>
  ),
  spread: () => (
    <>
      <line x1="20" x2="200" y1="30" y2="30" stroke={U} strokeWidth="2" />
      <line x1="20" x2="200" y1="66" y2="66" stroke={D} strokeWidth="2" />
      {txt(26, 24, 'ASK $101 — you pay this to BUY', U, 9, 'start')}
      {txt(26, 80, 'BID $99 — you get this when you SELL', D, 9, 'start')}
      <line x1="190" x2="190" y1="34" y2="62" stroke={F} strokeWidth="2" />
      {txt(176, 51, 'spread', F, 9, 'end')}
    </>
  ),
  clock: () => (
    <>
      <circle cx="56" cy="50" r="34" fill="none" stroke="var(--raise-2)" strokeWidth="10" />
      <circle cx="56" cy="50" r="34" fill="none" stroke={L} strokeWidth="10" strokeDasharray="57 214" transform="rotate(52 56 50)" />
      {txt(56, 54, 'stocks', L, 10)}
      <circle cx="160" cy="50" r="34" fill="none" stroke={U} strokeWidth="10" />
      {txt(160, 54, 'crypto 24/7', U, 10)}
    </>
  ),
  candle: () => (
    <>
      {candle(60, 70, 34, 18, 84, 22)}
      {txt(96, 22, 'high', Q, 9, 'start')}
      {txt(96, 38, 'close', U, 9, 'start')}
      {txt(96, 72, 'open', U, 9, 'start')}
      {txt(96, 86, 'low', Q, 9, 'start')}
      {candle(170, 34, 70, 22, 80, 22)}
      {txt(170, 96, 'red: closed lower', D)}
      {txt(60, 100, 'green: closed higher', U)}
    </>
  ),
  wick: () => (
    <>
      {candle(50, 30, 26, 22, 80, 14)}
      {txt(50, 96, 'hammer 🔨', U)}
      {candle(120, 70, 74, 18, 78, 14)}
      {txt(120, 96, 'shooting star', D)}
      {candle(190, 50, 51, 26, 76, 14)}
      {txt(190, 96, 'doji (tie)', F)}
    </>
  ),
  trend: () => (
    <>
      {path([[10, 80], [40, 56], [56, 66], [90, 40], [106, 50], [140, 22]], U, 2.4)}
      {txt(75, 96, 'higher highs, higher lows', U)}
      {path([[160, 26], [176, 40], [186, 34], [200, 60], [210, 54]], D, 2.4)}
      {txt(186, 82, 'down', D)}
    </>
  ),
  levels: () => (
    <>
      <line x1="10" x2="210" y1="24" y2="24" stroke={D} strokeDasharray="6 4" />
      <line x1="10" x2="210" y1="76" y2="76" stroke={U} strokeDasharray="6 4" />
      {path([[10, 60], [40, 26], [70, 74], [100, 28], [130, 74], [160, 26], [190, 72]], F, 2)}
      {txt(14, 18, 'ceiling (resistance)', D, 9, 'start')}
      {txt(14, 92, 'floor (support)', U, 9, 'start')}
    </>
  ),
  volume: () => (
    <>
      {[8, 10, 7, 9, 30, 11, 8].map((h, i) => (
        <rect key={i} x={20 + i * 26} y={86 - h * 1.6} width={16} height={h * 1.6} rx="2" fill={i === 4 ? F : 'var(--line)'} />
      ))}
      {txt(124, 26, '← the whole class shouting', F)}
    </>
  ),
  ma: () => (
    <>
      {path([[10, 70], [30, 50], [44, 64], [60, 40], [74, 58], [92, 30], [108, 48], [128, 24], [146, 40], [170, 18], [200, 30]], Q, 1.5)}
      {path([[10, 70], [60, 54], [110, 40], [160, 30], [200, 24]], 'var(--violet)', 3)}
      {txt(110, 92, 'the average line smooths the wiggles', 'var(--violet)')}
    </>
  ),
  rsi: () => (
    <>
      <rect x="10" y="10" width="200" height="22" fill="rgb(var(--rose-rgb) / 0.12)" />
      <rect x="10" y="62" width="200" height="22" fill="rgb(var(--mint-rgb) / 0.12)" />
      {path([[10, 60], [50, 30], [80, 16], [110, 40], [150, 76], [190, 50]], F, 2)}
      {txt(206, 24, '70+ too hot?', D, 9, 'end')}
      {txt(206, 78, 'under 30 too cold?', U, 9, 'end')}
    </>
  ),
  limit: () => (
    <>
      {path([[10, 30], [50, 44], [80, 36], [120, 66], [150, 60], [200, 40]], Q, 2)}
      <line x1="10" x2="210" y1="62" y2="62" stroke={L} strokeDasharray="6 4" />
      <circle cx="122" cy="62" r="6" fill={U} />
      {txt(14, 80, '“buy only at $90 or less” — filled here ✓', L, 9, 'start')}
    </>
  ),
  stop: () => (
    <>
      {path([[10, 24], [60, 34], [90, 30], [130, 64], [150, 80], [200, 94]], D, 2)}
      <line x1="10" x2="210" y1="56" y2="56" stroke={D} strokeDasharray="6 4" />
      <circle cx="121" cy="56" r="6" fill={F} />
      {txt(14, 50, '🛡 stop sells here — not at the bottom', F, 9, 'start')}
    </>
  ),
  tp: () => (
    <>
      {path([[10, 80], [60, 60], [100, 30], [120, 22], [160, 50], [200, 70]], U, 2)}
      <line x1="10" x2="210" y1="30" y2="30" stroke={U} strokeDasharray="6 4" />
      <circle cx="100" cy="30" r="6" fill={F} />
      {txt(14, 22, '🎯 sells at the target, keeps the profit', F, 9, 'start')}
    </>
  ),
  gap: () => (
    <>
      {candle(60, 40, 30, 26, 44, 16)}
      {candle(110, 70, 78, 66, 86, 16)}
      <line x1="10" x2="210" y1="54" y2="54" stroke={D} strokeDasharray="6 4" />
      {txt(150, 50, 'stop at $90', D, 9, 'start')}
      {txt(130, 82, 'opened at $80 → sold near $80', F, 9, 'start')}
    </>
  ),
  vol: () => (
    <>
      {path([[10, 50], [40, 48], [70, 52], [100, 49], [130, 51], [160, 50], [200, 48]], U, 2)}
      {txt(14, 38, 'calm lake 🥧', U, 9, 'start')}
      {path([[10, 70], [30, 40], [50, 90], [70, 30], [90, 80], [110, 20], [130, 86], [160, 40], [200, 76]], D, 1.6)}
      {txt(206, 18, 'stormy sea 🐶', D, 9, 'end')}
    </>
  ),
  size: () => (
    <>
      {txt(110, 24, 'risk = $2 (2% of $100)', F, 11)}
      {txt(110, 48, 'risk per share = entry − stop', T, 10)}
      {txt(110, 72, 'shares = $2 ÷ risk per share', T, 10)}
      {txt(110, 94, 'buy = shares × price', U, 10)}
    </>
  ),
  rr: () => (
    <>
      <rect x="40" y="20" width="60" height="42" fill="rgb(var(--mint-rgb) / 0.2)" stroke={U} />
      <rect x="40" y="62" width="60" height="14" fill="rgb(var(--rose-rgb) / 0.2)" stroke={D} />
      {txt(108, 44, 'reward $3', U, 10, 'start')}
      {txt(108, 74, 'risk $1', D, 10, 'start')}
      {txt(110, 96, '1 : 3 → can be wrong 3 of 4 times and break even', Q)}
    </>
  ),
  eggs: () => (
    <>
      {['🥚', '🥚', '🥚', '🥚', '🥚'].map((e, i) => (
        <text key={i} x={20 + i * 14} y={50} fontSize="14">
          {e}
        </text>
      ))}
      {txt(55, 76, 'one basket 😬', D)}
      {['🥚', '🥚', '🥚'].map((_, i) => (
        <g key={i}>
          <text x={130 + i * 28} y={50} fontSize="14">
            🧺
          </text>
        </g>
      ))}
      {txt(160, 76, 'many baskets 😌', U)}
    </>
  ),
  leverage: () => (
    <>
      <line x1="20" x2="200" y1="70" y2="40" stroke={T} strokeWidth="3" />
      <polygon points="60,64 52,84 68,84" fill="var(--raise-2)" stroke={Q} />
      {txt(30, 90, 'small push', Q, 9, 'start')}
      {txt(200, 30, 'huge swing!', F, 10, 'end')}
      {txt(130, 94, '10× → a −10% move = −100%', D)}
    </>
  ),
  drawdown: () => (
    <>
      <rect x="30" y="20" width="40" height="64" fill={U} opacity="0.6" />
      <rect x="90" y="52" width="40" height="32" fill={D} opacity="0.7" />
      <rect x="150" y="20" width="40" height="64" fill="none" stroke={U} strokeDasharray="4 3" />
      {txt(50, 96, '$100')}
      {txt(110, 96, '−50% → $50')}
      {txt(170, 96, 'needs +100%', F)}
    </>
  ),
  snowball: () => (
    <>
      <path d="M10,30 Q100,60 210,90" stroke="var(--line)" strokeWidth="2" fill="none" />
      {[6, 9, 13, 19].map((r, i) => (
        <circle key={i} cx={30 + i * 50} cy={36 + i * 14} r={r} fill={T} opacity={0.4 + i * 0.18} />
      ))}
      {txt(110, 18, 'gains earn more gains — time is the secret', F)}
    </>
  ),
  dca: () => (
    <>
      {path([[10, 40], [50, 70], [90, 30], [130, 76], [170, 44], [210, 36]], Q, 1.6)}
      {[10, 50, 90, 130, 170, 210].map((x, i) => (
        <circle key={i} cx={x} cy={[40, 70, 30, 76, 44, 36][i]} r={[4, 7, 3.5, 8, 5, 4][i]} fill={F} opacity="0.85" />
      ))}
      {txt(110, 96, 'same $ each time → bigger buys when cheap', F)}
    </>
  ),
  breakout: () => (
    <>
      <line x1="10" x2="150" y1="44" y2="44" stroke={D} strokeDasharray="6 4" />
      {path([[10, 70], [40, 46], [70, 72], [100, 46], [130, 70], [150, 40], [180, 20], [210, 14]], U, 2)}
      {[4, 4, 5, 4, 4, 14, 8].map((h, i) => (
        <rect key={i} x={20 + i * 28} y={96 - h * 2} width={12} height={h * 2} fill={i === 5 ? F : 'var(--line)'} />
      ))}
      {txt(206, 34, 'big volume = real', F, 9, 'end')}
    </>
  ),
  pe: () => (
    <>
      {txt(60, 26, 'Stand A', T, 10)}
      {txt(60, 46, '$100 ÷ $10 profit', Q)}
      {txt(60, 66, 'P/E 10 ✓', U, 12)}
      {txt(160, 26, 'Stand B', T, 10)}
      {txt(160, 46, '$500 ÷ $10 profit', Q)}
      {txt(160, 66, 'P/E 50', D, 12)}
    </>
  ),
  dividend: () => (
    <>
      <text x="30" y="60" fontSize="30">
        🐔
      </text>
      {['🥚', '🥚', '🥚'].map((e, i) => (
        <text key={i} x={90 + i * 22} y={66} fontSize="16">
          {e}
        </text>
      ))}
      {txt(130, 90, 'yield = yearly dividend ÷ price', F)}
    </>
  ),
  bullbear: () => (
    <>
      <text x="30" y="60" fontSize="34">
        🐂
      </text>
      {txt(52, 84, 'horns UP = rising', U)}
      <text x="140" y="60" fontSize="34">
        🐻
      </text>
      {txt(162, 84, 'paws DOWN = falling', D)}
    </>
  ),
  halving: () => (
    <>
      {path([[10, 90], [50, 40], [90, 24], [130, 16], [170, 12], [210, 11]], F, 2.4)}
      <line x1="10" x2="210" y1="10" y2="10" stroke={U} strokeDasharray="5 4" />
      {txt(206, 24, '21 million cap', U, 9, 'end')}
      {txt(110, 96, 'each halving: new coins come slower', Q)}
    </>
  ),
  seed: () => (
    <>
      <rect x="30" y="18" width="160" height="50" rx="8" fill="var(--raise-2)" stroke={F} />
      {txt(110, 38, 'apple • river • candle • moon', T, 10)}
      {txt(110, 54, 'tiger • piano • … (12 words)', T, 10)}
      {txt(110, 88, '🔒 never type it, never share it', D, 10)}
    </>
  ),
  mcap: () => (
    <>
      {txt(110, 24, 'price × number of coins = market cap', F, 10)}
      {txt(110, 50, '$0.001 × 1,000,000,000,000 = $1 billion', T, 10)}
      {txt(110, 74, '$100 × 10,000,000 = $1 billion', T, 10)}
      {txt(110, 94, 'same size — price alone says nothing', Q)}
    </>
  ),
  scam: () => (
    <>
      {txt(40, 34, '🤑 GREED', D, 11)}
      {txt(110, 34, '⏰ HURRY', D, 11)}
      {txt(180, 34, '🎭 FAKE TRUST', D, 11)}
      {txt(110, 70, 'spot any one → stop and walk away', F, 10)}
    </>
  ),
}

/** `draw` makes the picture appear as if Wick is drawing it, line by line. */
export function Sketch({ id, draw = false }: { id: string; draw?: boolean }) {
  const s = SKETCHES[id]
  if (!s) return null
  return (
    <svg className={`sketch ${draw ? 'draw' : ''}`} viewBox="0 0 220 104" role="img" aria-label="Wick’s drawing">
      {s()}
    </svg>
  )
}
