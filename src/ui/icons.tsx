// Candle's icons. Big ones are 3D (Microsoft's Fluent 3D emoji, MIT, in
// public/icons/3d, plus a few drawn here in the same soft 3D style); small ones
// are simple line icons.
import type { CSSProperties, ReactNode } from 'react'

const BASE = import.meta.env.BASE_URL || '/'

export type Pic3D =
  | 'books' | 'receipt' | 'memo' | 'shield' | 'chess_pawn' | 'classical_building' | 'coin' | 'brain'
  | 'cookie' | 'robot' | 'high_voltage' | 'full_moon' | 'dog_face' | 'light_bulb' | 'trophy' | 'sparkles'
  | 'bullseye' | 'money_bag' | 'newspaper' | 'party_popper' | 'graduation_cap' | 'balance_scale' | 'basket'
  | 'hourglass_done' | 'bar_chart' | 'chart_increasing' | 'rocket' | 'seedling' | 'locked'

export function Img3D({ name, size = 48, className = '', style }: { name: Pic3D; size?: number; className?: string; style?: CSSProperties }) {
  return <img className={`i3d i3d-${name} ${className}`} src={`${BASE}icons/3d/${name}.png`} width={size} height={size} alt="" draggable={false} style={style} />
}

// ───────── drawn 3D icons ─────────
let uid = 0
const useId = (p: string) => `${p}${++uid}`

export function BitcoinCoin({ size = 48 }: { size?: number }) {
  const g = useId('btc')
  return (
    <svg className="i3d" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id={`${g}f`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffeaa0" />
          <stop offset="0.45" stopColor="#ffc53a" />
          <stop offset="1" stopColor="#e3910f" />
        </radialGradient>
        <radialGradient id={`${g}i`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffd967" />
          <stop offset="1" stopColor="#f0a51c" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="58" rx="20" ry="3.5" fill="#000" opacity="0.28" />
      <circle cx="32" cy="34.5" r="27" fill="#b8730a" />
      <circle cx="32" cy="31" r="27" fill={`url(#${g}f)`} />
      <circle cx="32" cy="31" r="21" fill={`url(#${g}i)`} stroke="#d38a10" strokeWidth="1.6" />
      <g transform="rotate(-12 32 31)">
        <g fill="#b9740a" transform="translate(1 1.6)">
          <text x="32" y="41.5" textAnchor="middle" fontSize="28" fontWeight="900" fontFamily="'Figtree Variable', system-ui, sans-serif">B</text>
          <rect x="27.2" y="14.5" width="2.6" height="6" rx="1" />
          <rect x="32.6" y="14.5" width="2.6" height="6" rx="1" />
          <rect x="27.2" y="40.5" width="2.6" height="6" rx="1" />
          <rect x="32.6" y="40.5" width="2.6" height="6" rx="1" />
        </g>
        <g fill="#fff6d8">
          <text x="32" y="41.5" textAnchor="middle" fontSize="28" fontWeight="900" fontFamily="'Figtree Variable', system-ui, sans-serif">B</text>
          <rect x="27.2" y="14.5" width="2.6" height="6" rx="1" />
          <rect x="32.6" y="14.5" width="2.6" height="6" rx="1" />
          <rect x="27.2" y="40.5" width="2.6" height="6" rx="1" />
          <rect x="32.6" y="40.5" width="2.6" height="6" rx="1" />
        </g>
      </g>
      <ellipse cx="22" cy="15" rx="10" ry="5" fill="#fff" opacity="0.35" transform="rotate(-30 22 15)" />
    </svg>
  )
}

export function EthGem({ size = 48 }: { size?: number }) {
  return (
    <svg className="i3d" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <ellipse cx="32" cy="59" rx="14" ry="3" fill="#000" opacity="0.28" />
      <polygon points="32,4 13,33 32,42" fill="#c9b6ff" />
      <polygon points="32,4 51,33 32,42" fill="#8e6cf6" />
      <polygon points="13,37 32,48 32,60" fill="#9b7dff" />
      <polygon points="51,37 32,48 32,60" fill="#5c3fd1" />
      <polygon points="13,33 32,42 32,24" fill="#ae96ff" />
      <polygon points="51,33 32,42 32,24" fill="#7454e6" />
      <polyline points="32,4 32,42" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
      <polygon points="32,6 18,29 26,25" fill="#fff" opacity="0.35" />
    </svg>
  )
}

export function SolBars({ size = 48 }: { size?: number }) {
  const g = useId('sol')
  const bar = (y: number, flip: boolean) =>
    flip ? `M14 ${y} H50 L58 ${y + 9} H22 Z` : `M22 ${y} H58 L50 ${y + 9} H14 Z`
  return (
    <svg className="i3d" width={size} height={size} viewBox="0 0 72 64" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#9b5cff" />
          <stop offset="1" stopColor="#2ff3d0" />
        </linearGradient>
      </defs>
      <ellipse cx="36" cy="58" rx="20" ry="3" fill="#000" opacity="0.28" />
      {[
        [12, false],
        [26, true],
        [40, false],
      ].map(([y, f], i) => (
        <g key={i}>
          <path d={bar((y as number) + 3, f as boolean)} fill="#3b2a87" />
          <path d={bar(y as number, f as boolean)} fill={`url(#${g})`} />
          <path d={`M${f ? 16 : 23} ${(y as number) + 1.6} H${f ? 49 : 56}`} stroke="#fff" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}

/** A 3D pie chart: a share of something. */
export function Pie3D({ size = 48, pop = true }: { size?: number; pop?: boolean }) {
  const cx = 32
  const cy = 28
  const rx = 25
  const ry = 15
  const pt = (a: number, dy = 0) => `${cx + rx * Math.cos(a)},${cy + dy + ry * Math.sin(a)}`
  const wedge = (a0: number, a1: number, dy = 0, dx = 0) =>
    `M${cx + dx},${cy + dy} L${pt(a0, dy).split(',').map((v, i) => +v + (i ? 0 : dx)).join(',')} A${rx},${ry} 0 ${a1 - a0 > Math.PI ? 1 : 0},1 ${pt(a1, dy).split(',').map((v, i) => +v + (i ? 0 : dx)).join(',')} Z`
  const d = 8
  return (
    <svg className="i3d" width={size} height={size} viewBox="0 0 64 56" aria-hidden>
      <ellipse cx="32" cy="50" rx="24" ry="4" fill="#000" opacity="0.25" />
      {/* green body */}
      <path d={`M${cx - rx},${cy} A${rx},${ry} 0 0,0 ${cx + rx},${cy} V${cy + d} A${rx},${ry} 0 0,1 ${cx - rx},${cy + d} Z`} fill="#16a873" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#3ee6a5" />
      <ellipse cx={cx - 6} cy={cy - 4} rx={12} ry={5} fill="#fff" opacity="0.18" />
      {/* pink slice */}
      <path d={wedge(-Math.PI * 0.5, -Math.PI * 0.12)} fill="#ff6fa8" />
      {/* purple slice, lifted out */}
      {pop ? (
        <g transform="translate(5 -7)">
          <path d={`M${cx},${cy} L${pt(-Math.PI * 0.12)} A${rx},${ry} 0 0,1 ${pt(Math.PI * 0.22)} Z`} fill="#7b55e8" transform="translate(0 6)" />
          <path d={`M${cx},${cy} L${pt(-Math.PI * 0.12)} A${rx},${ry} 0 0,1 ${pt(Math.PI * 0.22)} Z`} fill="#b39bff" />
        </g>
      ) : (
        <path d={`M${cx},${cy} L${pt(-Math.PI * 0.12)} A${rx},${ry} 0 0,1 ${pt(Math.PI * 0.22)} Z`} fill="#b39bff" />
      )}
    </svg>
  )
}

/** Three purple candlesticks. */
export function Candles3D({ size = 48 }: { size?: number }) {
  const g = useId('cdl')
  const c = (x: number, top: number, h: number) => (
    <g key={x}>
      <rect x={x + 5.2} y={top - 7} width="1.8" height={h + 14} rx="0.9" fill="#b49bff" />
      <rect x={x} y={top} width="12" height={h} rx="3.2" fill="#5b36c9" transform="translate(1.5 2)" />
      <rect x={x} y={top} width="12" height={h} rx="3.2" fill={`url(#${g})`} />
      <rect x={x + 2} y={top + 2} width="3" height={h - 4} rx="1.5" fill="#fff" opacity="0.35" />
    </g>
  )
  return (
    <svg className="i3d" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" x2="1">
          <stop offset="0" stopColor="#c8b2ff" />
          <stop offset="1" stopColor="#7d52f0" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="59" rx="22" ry="3" fill="#000" opacity="0.25" />
      {c(8, 30, 20)}
      {c(26, 20, 24)}
      {c(44, 10, 28)}
    </svg>
  )
}

// ───────── where each icon is used ─────────
export function ChapterIcon({ id, size = 64 }: { id: string; size?: number }) {
  switch (id) {
    case 'basics':
      return <Img3D name="books" size={size} />
    case 'charts':
      return <Candles3D size={size} />
    case 'orders':
      return (
        <span className="i3d-stack" style={{ width: size, height: size }}>
          <Img3D name="receipt" size={size} />
          <span className="i3d-check" aria-hidden>
            ✓
          </span>
        </span>
      )
    case 'risk':
      return <Img3D name="shield" size={size} />
    case 'strategies':
      return <Img3D name="chess_pawn" size={size} className="tint-purple" />
    case 'stocks':
      return <Img3D name="classical_building" size={size} />
    case 'crypto':
      return <BitcoinCoin size={size} />
    default:
      return <Img3D name="brain" size={size} />
  }
}

export function AssetIcon({ id, size = 40 }: { id: string; size?: number }) {
  switch (id) {
    case 'PIE':
      return <Pie3D size={size} />
    case 'SNAX':
      return <Img3D name="cookie" size={size} />
    case 'ROBO':
      return <Img3D name="robot" size={size} />
    case 'ZAPP':
      return <Img3D name="high_voltage" size={size} />
    case 'BTC':
      return <BitcoinCoin size={size} />
    case 'ETH':
      return <EthGem size={size} />
    case 'SOL':
      return <SolBars size={size} />
    default:
      return <Img3D name="full_moon" size={size} />
  }
}

// ───────── line icons ─────────
function Line({ size = 20, children, className = '', fill = 'none' }: { size?: number; children: ReactNode; className?: string; fill?: string }) {
  return (
    <svg className={`li ${className}`} width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  )
}
export const IconBook = ({ size }: { size?: number }) => (
  <svg className="li" width={size ?? 22} height={size ?? 22} viewBox="0 0 24 24" aria-hidden>
    <path d="M2 5.5C2 4.7 2.7 4 3.5 4H8c1.7 0 3 1.3 3 3v13c0-1-.8-1.8-1.8-1.8H3.5C2.7 18.2 2 17.5 2 16.7V5.5Z" fill="currentColor" />
    <path d="M22 5.5c0-.8-.7-1.5-1.5-1.5H16c-1.7 0-3 1.3-3 3v13c0-1 .8-1.8 1.8-1.8h5.7c.8 0 1.5-.7 1.5-1.5V5.5Z" fill="currentColor" />
  </svg>
)
export const IconCandles = ({ size }: { size?: number }) => (
  <svg className="li" width={size ?? 22} height={size ?? 22} viewBox="0 0 24 24" aria-hidden>
    <rect x="7" y="2" width="1.8" height="20" rx="0.9" fill="currentColor" />
    <rect x="4.5" y="6" width="6.8" height="11" rx="1.6" fill="currentColor" />
    <rect x="15.4" y="1" width="1.8" height="17" rx="0.9" fill="currentColor" />
    <rect x="12.9" y="4" width="6.8" height="8" rx="1.6" fill="currentColor" />
  </svg>
)
export const IconLock = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="currentColor" stroke="none" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </Line>
)
export const IconClock = ({ size = 20 }: { size?: number }) => (
  <Line size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Line>
)
export const IconArrowRight = ({ size = 20 }: { size?: number }) => (
  <Line size={size} className="arrow">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Line>
)
export const IconArrowLeft = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Line>
)
export const IconArrowUp = ({ size = 20 }: { size?: number }) => (
  <Line size={size}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Line>
)
export const IconSpeaker = ({ on, size = 20 }: { on: boolean; size?: number }) => (
  <Line size={size}>
    <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
    {on ? (
      <>
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </>
    ) : (
      <path d="m16 9 6 6M22 9l-6 6" />
    )}
  </Line>
)
export const IconWave = ({ size = 22 }: { size?: number }) => (
  <Line size={size} className="wave-icon">
    <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
  </Line>
)
export const IconLayers = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
    <path d="m3 13 9 5 9-5" />
  </Line>
)
export const IconHelp = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.4" />
    <circle cx="12" cy="17.2" r="0.6" fill="currentColor" />
  </Line>
)
export const IconSpark = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
  </Line>
)
export const IconChart = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="M3 3v18h18" />
    <path d="m7 15 4-4 3 3 5-6" />
  </Line>
)
export const IconCoins = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <ellipse cx="9" cy="7" rx="6" ry="3" />
    <path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7" />
    <path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.7-2.7-3-6-3" />
  </Line>
)
export const IconMinus = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="M5 12h14" />
  </Line>
)
export const IconPlus = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="M12 5v14M5 12h14" />
  </Line>
)
export const IconPause = ({ size = 14 }: { size?: number }) => (
  <svg className="li" width={size} height={size} viewBox="0 0 12 12" aria-hidden>
    <rect x="2" y="1.5" width="2.8" height="9" rx="1" fill="currentColor" />
    <rect x="7.2" y="1.5" width="2.8" height="9" rx="1" fill="currentColor" />
  </svg>
)
export const IconBulb = ({ size = 18 }: { size?: number }) => (
  <Line size={size}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z" />
  </Line>
)
export const IconCheck = ({ size = 16 }: { size?: number }) => (
  <Line size={size}>
    <path d="m5 12 5 5 9-10" />
  </Line>
)
