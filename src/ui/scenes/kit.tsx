// The scene kit: soft 3D pieces that lesson scenes are built from — clay
// characters, a seesaw, coins, candles, glowing lines, speech-bubble labels and
// the 3D icons. Every scene draws on a 640 × 360 stage.
import type { ReactNode } from 'react'
import type { Pic3D } from '../icons'

const BASE = import.meta.env.BASE_URL || '/'
export type Tone = 'mint' | 'rose' | 'lilac' | 'gold' | 'sky' | 'flame'

const GRAD: Record<Tone, [string, string, string]> = {
  mint: ['#c2ffe6', '#3ee6a5', '#119b6a'],
  rose: ['#ffc9d3', '#ff6f8a', '#cf3557'],
  lilac: ['#e6ddff', '#a98bff', '#6544d6'],
  gold: ['#fff1b3', '#ffc53a', '#d4840c'],
  sky: ['#d3ecff', '#6cc4ff', '#2b7fd0'],
  flame: ['#f6ffc4', '#d2f84a', '#86b81a'],
}
const INK: Record<Tone, string> = { mint: '#04271b', rose: '#3a0414', lilac: '#1d1145', gold: '#3a2400', sky: '#04203a', flame: '#1a2400' }
export const COLOR: Record<Tone, string> = { mint: '#3ee6a5', rose: '#ff6f8a', lilac: '#a98bff', gold: '#ffc53a', sky: '#6cc4ff', flame: '#d2f84a' }

/** Gradients and filters every scene uses. */
export function KitDefs() {
  return (
    <defs>
      {(Object.keys(GRAD) as Tone[]).map((t) => (
        <g key={t}>
          <radialGradient id={`k-${t}`} cx="0.35" cy="0.28" r="0.85">
            <stop offset="0" stopColor={GRAD[t][0]} />
            <stop offset="0.45" stopColor={GRAD[t][1]} />
            <stop offset="1" stopColor={GRAD[t][2]} />
          </radialGradient>
          <linearGradient id={`k-${t}-v`} x1="0" x2="1">
            <stop offset="0" stopColor={GRAD[t][0]} />
            <stop offset="0.5" stopColor={GRAD[t][1]} />
            <stop offset="1" stopColor={GRAD[t][2]} />
          </linearGradient>
        </g>
      ))}
      <linearGradient id="k-plank" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#c9b4ff" />
        <stop offset="1" stopColor="#8a63f5" />
      </linearGradient>
      <linearGradient id="k-panel" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#2f2a6e" />
        <stop offset="1" stopColor="#1c1950" />
      </linearGradient>
      <radialGradient id="k-floor" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#7c4dff" stopOpacity="0.55" />
        <stop offset="0.6" stopColor="#5a33d6" stopOpacity="0.16" />
        <stop offset="1" stopColor="#5a33d6" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="k-backglow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#7c4dff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#7c4dff" stopOpacity="0" />
      </radialGradient>
      <filter id="k-blur" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id="k-shadow" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#000" floodOpacity="0.4" />
      </filter>
    </defs>
  )
}

/** The purple glow of the stage floor. */
export const Floor = ({ y = 318, rx = 270 }: { y?: number; rx?: number }) => (
  <g>
    <ellipse cx="320" cy={y - 120} rx="300" ry="170" fill="url(#k-backglow)" />
    <ellipse cx="320" cy={y} rx={rx} ry="40" fill="url(#k-floor)" />
  </g>
)

/** A shadow on the floor under something. */
export const Shadow = ({ x, y, w = 50 }: { x: number; y: number; w?: number }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.18} fill="#000" opacity="0.32" />

export type Face = 'happy' | 'calm' | 'sad' | 'wow' | 'angry' | 'sleepy'

/** A clay character standing with its feet at (x, y). */
export function Blob({ x, y, s = 1, tone = 'mint', face = 'happy', hat }: { x: number; y: number; s?: number; tone?: Tone; face?: Face; hat?: 'horns' | 'ears' }) {
  const ink = '#1b1530'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="30" ry="6" fill="#000" opacity="0.3" />
      {hat === 'horns' && (
        <g fill="#fff4dc" stroke="#d9c79d" strokeWidth="1">
          <path d="M-14,-66 q-14,-6 -16,-20 q8,8 20,10 z" />
          <path d="M14,-66 q14,-6 16,-20 q-8,8 -20,10 z" />
        </g>
      )}
      {hat === 'ears' && (
        <g fill={`url(#k-${tone})`}>
          <circle cx="-15" cy="-70" r="8" />
          <circle cx="15" cy="-70" r="8" />
        </g>
      )}
      <path d="M-27,0 C-29,-26 -16,-38 0,-38 C16,-38 29,-26 27,0 Q0,7 -27,0 Z" fill={`url(#k-${tone})`} />
      <circle cx="0" cy="-52" r="21" fill={`url(#k-${tone})`} />
      <ellipse cx="-8" cy="-62" rx="8" ry="5" fill="#fff" opacity="0.45" transform="rotate(-25 -8 -62)" />
      <ellipse cx="-14" cy="-20" rx="5" ry="9" fill="#fff" opacity="0.25" />
      {face === 'happy' && (
        <g stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round">
          <path d="M-11,-52 q4,-5 8,0" />
          <path d="M3,-52 q4,-5 8,0" />
        </g>
      )}
      {(face === 'calm' || face === 'wow' || face === 'sad' || face === 'angry') && (
        <g fill={ink}>
          <ellipse cx="-7" cy="-53" rx="2.8" ry="3.4" />
          <ellipse cx="7" cy="-53" rx="2.8" ry="3.4" />
        </g>
      )}
      {face === 'sleepy' && (
        <g stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M-11,-53 h7" />
          <path d="M4,-53 h7" />
        </g>
      )}
      {face === 'angry' && (
        <g stroke={ink} strokeWidth="2.4" strokeLinecap="round">
          <path d="M-12,-61 l8,3" />
          <path d="M12,-61 l-8,3" />
        </g>
      )}
      {face === 'wow' && <ellipse cx="0" cy="-43" rx="3.5" ry="4" fill={ink} />}
      {face === 'sad' && <path d="M-5,-41 q5,-5 10,0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />}
      {(face === 'happy' || face === 'calm') && <path d="M-5,-44 q5,4 10,0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />}
      {face === 'angry' && <path d="M-6,-41 h12" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />}
      <ellipse cx="-13" cy="-46" rx="3.5" ry="2" fill="#ff6f8a" opacity="0.4" />
      <ellipse cx="13" cy="-46" rx="3.5" ry="2" fill="#ff6f8a" opacity="0.4" />
    </g>
  )
}

/** A speech-bubble label. */
export function Label({ x, y, text, tone = 'mint', size = 22, tail = 'down' }: { x: number; y: number; text: string; tone?: Tone; size?: number; tail?: 'down' | 'none' | 'left' | 'right' }) {
  const w = text.length * size * 0.56 + size * 1.3
  const h = size * 1.75
  return (
    <g filter="url(#k-shadow)">
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.42} fill={`url(#k-${tone})`} />
      {tail === 'down' && <path d={`M${x - 8},${y + h / 2 - 1} L${x},${y + h / 2 + 10} L${x + 8},${y + h / 2 - 1} Z`} fill={COLOR[tone]} />}
      {tail === 'left' && <path d={`M${x - w / 2 + 2},${y - 6} L${x - w / 2 - 10},${y + 4} L${x - w / 2 + 2},${y + 8} Z`} fill={COLOR[tone]} />}
      {tail === 'right' && <path d={`M${x + w / 2 - 2},${y - 6} L${x + w / 2 + 10},${y + 4} L${x + w / 2 - 2},${y + 8} Z`} fill={COLOR[tone]} />}
      <text x={x} y={y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight="800" fill={INK[tone]} fontFamily="'Figtree Variable', system-ui, sans-serif">
        {text}
      </text>
    </g>
  )
}

/** Plain text on the stage. */
export const Txt = ({ x, y, children, size = 16, color = '#e9e8ff', weight = 700, anchor = 'middle' }: { x: number; y: number; children: ReactNode; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color} fontFamily="'Figtree Variable', system-ui, sans-serif">
    {children}
  </text>
)

/** A four-point sparkle. */
export const Spark = ({ x, y, s = 1, color = '#f4ffc0' }: { x: number; y: number; s?: number; color?: string }) => (
  <path
    className="k-spark"
    style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${(x * 7) % 1800}ms` }}
    d={`M${x} ${y - 12 * s} Q${x + 1.8 * s} ${y - 1.8 * s} ${x + 12 * s} ${y} Q${x + 1.8 * s} ${y + 1.8 * s} ${x} ${y + 12 * s} Q${x - 1.8 * s} ${y + 1.8 * s} ${x - 12 * s} ${y} Q${x - 1.8 * s} ${y - 1.8 * s} ${x} ${y - 12 * s} Z`}
    fill={color}
  />
)

/** Little "excited" marks. */
export const Burst = ({ x, y, a = 0, color = '#d2f84a' }: { x: number; y: number; a?: number; color?: string }) => (
  <g transform={`rotate(${a} ${x} ${y})`} stroke={color} strokeWidth="4" strokeLinecap="round">
    <path d={`M${x} ${y - 14} v-12`} />
    <path d={`M${x + 14} ${y - 6} l9 -8`} />
    <path d={`M${x - 14} ${y - 6} l-9 -8`} />
  </g>
)

/** A smooth path through points (Catmull-Rom). */
export function smooth(pts: number[][]) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

/** A glowing price line, with an arrow at the end if you like. */
export function GlowLine({ pts, tone = 'mint', w = 4, arrow = false, dash, sharp = false, opacity = 1 }: { pts: number[][]; tone?: Tone; w?: number; arrow?: boolean; dash?: string; sharp?: boolean; opacity?: number }) {
  const d = sharp ? 'M' + pts.map((p) => p.join(',')).join(' L') : smooth(pts)
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]]
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  return (
    <g opacity={opacity}>
      <path d={d} fill="none" stroke={COLOR[tone]} strokeWidth={w * 3} opacity="0.35" filter="url(#k-blur)" strokeLinecap="round" />
      <path d={d} fill="none" stroke={COLOR[tone]} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
      {arrow && <path d="M0,-11 L18,0 L0,11 Z" fill={COLOR[tone]} transform={`translate(${b[0]} ${b[1]}) rotate(${ang})`} strokeLinejoin="round" />}
    </g>
  )
}

/** A soft 3D coin. */
export function Coin({ x, y, r = 22, sym = '$', tone = 'gold' }: { x: number; y: number; r?: number; sym?: string; tone?: Tone }) {
  return (
    <g filter="url(#k-shadow)">
      <ellipse cx={x} cy={y + r * 0.16} rx={r} ry={r} fill={GRAD[tone][2]} />
      <circle cx={x} cy={y} r={r} fill={`url(#k-${tone})`} />
      <circle cx={x} cy={y} r={r * 0.74} fill="none" stroke={GRAD[tone][2]} strokeOpacity="0.55" strokeWidth={r * 0.07} />
      <text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r * 1.02} fontWeight="900" fill="#fff8e0" stroke={GRAD[tone][2]} strokeWidth={r * 0.04} fontFamily="'Figtree Variable', system-ui, sans-serif">
        {sym}
      </text>
      <ellipse cx={x - r * 0.38} cy={y - r * 0.45} rx={r * 0.32} ry={r * 0.16} fill="#fff" opacity="0.45" transform={`rotate(-30 ${x - r * 0.38} ${y - r * 0.45})`} />
    </g>
  )
}

/** A stack of coins. */
export const Coins = ({ x, y, n = 3, r = 20 }: { x: number; y: number; n?: number; r?: number }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <ellipse cx={x} cy={y - i * r * 0.45 + r * 0.25} rx={r} ry={r * 0.42} fill="#c27a0a" />
        <ellipse cx={x} cy={y - i * r * 0.45} rx={r} ry={r * 0.42} fill="url(#k-gold)" />
      </g>
    ))}
  </g>
)

/** A 3D candlestick. */
export function Candle({ x, top, h, up = true, w = 30, hi, lo }: { x: number; top: number; h: number; up?: boolean; w?: number; hi?: number; lo?: number }) {
  const t: Tone = up ? 'mint' : 'rose'
  return (
    <g filter="url(#k-shadow)">
      <rect x={x - 2} y={hi ?? top - 18} width="4" height={(lo ?? top + h + 18) - (hi ?? top - 18)} rx="2" fill={GRAD[t][0]} opacity="0.9" />
      <rect x={x - w / 2 + 4} y={top + 4} width={w} height={h} rx={w * 0.22} fill={GRAD[t][2]} />
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.22} fill={`url(#k-${t}-v)`} />
      <rect x={x - w / 2 + w * 0.16} y={top + 5} width={w * 0.18} height={Math.max(4, h - 10)} rx={w * 0.09} fill="#fff" opacity="0.4" />
    </g>
  )
}

/** One of the 3D icons. */
export const Img = ({ name, x, y, s = 80, rot = 0 }: { name: Pic3D; x: number; y: number; s?: number; rot?: number }) => (
  <image
    href={`${BASE}icons/3d/${name}.png`}
    x={x - s / 2}
    y={y - s / 2}
    width={s}
    height={s}
    filter="url(#k-shadow)"
    transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
    className="k-img"
  />
)

/** A rounded panel with some depth (signs, screens, cards). */
export function Panel({ x, y, w, h, tone, children, r = 16 }: { x: number; y: number; w: number; h: number; tone?: Tone; children?: ReactNode; r?: number }) {
  return (
    <g filter="url(#k-shadow)">
      <rect x={x} y={y + 6} width={w} height={h} rx={r} fill={tone ? GRAD[tone][2] : '#120f38'} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={tone ? `url(#k-${tone})` : 'url(#k-panel)'} stroke="#ffffff" strokeOpacity="0.12" />
      {children}
    </g>
  )
}

/** A seesaw. Returns where things sit on the plank too. */
export function seesaw(cx: number, cy: number, deg: number, len = 420) {
  const a = (deg * Math.PI) / 180
  const at = (d: number): [number, number] => [cx + d * Math.cos(a), cy + d * Math.sin(a) - 9]
  const node = (
    <g>
      <ellipse cx={cx} cy={cy + 78} rx="120" ry="20" fill="#000" opacity="0.3" />
      <path d={`M${cx},${cy + 4} L${cx + 48},${cy + 76} L${cx - 48},${cy + 76} Z`} fill="#6a45d8" />
      <path d={`M${cx},${cy + 4} L${cx + 10},${cy + 76} L${cx - 48},${cy + 76} Z`} fill="url(#k-plank)" />
      <g transform={`rotate(${deg} ${cx} ${cy})`} filter="url(#k-shadow)">
        <rect x={cx - len / 2} y={cy - 2} width={len} height="22" rx="11" fill="#5a36c4" />
        <rect x={cx - len / 2} y={cy - 10} width={len} height="22" rx="11" fill="url(#k-plank)" />
        <rect x={cx - len / 2 + 14} y={cy - 7} width={len - 28} height="5" rx="2.5" fill="#fff" opacity="0.35" />
      </g>
    </g>
  )
  return { node, at }
}

/** A thick 3D zigzag arrow, like on the idea cards. */
export function TrendArrow({ dir = 'up', size = 44 }: { dir?: 'up' | 'down'; size?: number }) {
  const t: Tone = dir === 'up' ? 'mint' : 'rose'
  const d = 'M4,34 L16,22 L24,30 L38,16'
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="trend-arrow">
      <g transform={dir === 'down' ? 'translate(0 48) scale(1 -1)' : undefined}>
        <path d={d} fill="none" stroke={GRAD[t][2]} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" transform="translate(1.5 2.5)" />
        <path d={d} fill="none" stroke={COLOR[t]} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30,10 L44,10 L44,24 Z" fill={COLOR[t]} stroke={COLOR[t]} strokeWidth="3" strokeLinejoin="round" />
        <path d="M6,32 L16,22" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** A big 3D pie with a slice lifted out. */
export function PieBig({ cx, cy, r = 90, tone = 'lilac', slice = 'flame', from = -0.5, to = -0.1, lift = 16 }: { cx: number; cy: number; r?: number; tone?: Tone; slice?: Tone; from?: number; to?: number; lift?: number }) {
  const ry = r * 0.55
  const dep = r * 0.22
  const pt = (a: number, dx = 0, dy = 0) => `${cx + dx + r * Math.cos(a * Math.PI)},${cy + dy + ry * Math.sin(a * Math.PI)}`
  const mid = ((from + to) / 2) * Math.PI
  const dx = Math.cos(mid) * lift
  const dy = Math.sin(mid) * lift * 0.55 - lift * 0.5
  return (
    <g filter="url(#k-shadow)">
      <path d={`M${cx - r},${cy} A${r},${ry} 0 0,0 ${cx + r},${cy} V${cy + dep} A${r},${ry} 0 0,1 ${cx - r},${cy + dep} Z`} fill={GRAD[tone][2]} />
      <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill={`url(#k-${tone})`} />
      <path d={`M${cx},${cy} L${pt(from)} A${r},${ry} 0 0,1 ${pt(to)} Z`} fill="#0d0b25" opacity="0.55" />
      <g transform={`translate(${dx} ${dy})`}>
        <path d={`M${cx},${cy} L${pt(from)} A${r},${ry} 0 0,1 ${pt(to)} Z`} fill={GRAD[slice][2]} transform={`translate(0 ${dep * 0.7})`} />
        <path d={`M${cx},${cy} L${pt(from)} A${r},${ry} 0 0,1 ${pt(to)} Z`} fill={`url(#k-${slice})`} />
      </g>
      <ellipse cx={cx - r * 0.3} cy={cy - ry * 0.35} rx={r * 0.32} ry={ry * 0.2} fill="#fff" opacity="0.18" />
    </g>
  )
}

/** A dashed level line across the stage with a tag. */
export const Level = ({ y, tone, text, x1 = 60, x2 = 590 }: { y: number; tone: Tone; text: string; x1?: number; x2?: number }) => (
  <g>
    <path d={`M${x1},${y} H${x2}`} stroke={COLOR[tone]} strokeWidth="10" opacity="0.18" filter="url(#k-blur)" />
    <path d={`M${x1},${y} H${x2}`} stroke={COLOR[tone]} strokeWidth="3" strokeDasharray="10 8" strokeLinecap="round" />
    <Label x={x2 - 70} y={y - 26} text={text} tone={tone} size={16} tail="none" />
  </g>
)

/** A 3D block / box. */
export function Block({ x, y, w, h, tone = 'lilac', text, depth = 14 }: { x: number; y: number; w: number; h: number; tone?: Tone; text?: string; depth?: number }) {
  return (
    <g filter="url(#k-shadow)">
      <path d={`M${x},${y} l${depth},${-depth} h${w} v${h} l${-depth},${depth} Z`} fill={GRAD[tone][2]} />
      <path d={`M${x},${y} l${depth},${-depth} h${w} l${-depth},${depth} Z`} fill={GRAD[tone][0]} />
      <rect x={x} y={y} width={w} height={h} rx="4" fill={`url(#k-${tone}-v)`} />
      {text && (
        <text x={x + w / 2} y={y + h / 2 + 7} textAnchor="middle" fontSize="20" fontWeight="900" fill={INK[tone]} fontFamily="'Figtree Variable', system-ui, sans-serif">
          {text}
        </text>
      )}
    </g>
  )
}
