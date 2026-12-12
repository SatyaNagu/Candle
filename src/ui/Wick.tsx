import { useEffect, useRef, useState } from 'react'
import type { Mood } from '../engine/store'
import { voiceLevel } from '../fx/voice'

// Wick: a little flame. Its colour, size and face follow its mood, and its
// eyes follow your pointer.
const FLAME: Record<Mood, [string, string, string]> = {
  idle: ['#ffe6a3', '#ffa24a', '#ff6f5a'],
  happy: ['#fff0b8', '#ffb04f', '#ff6f5a'],
  excited: ['#fff6cf', '#ffc94d', '#ff7a45'],
  proud: ['#fff6cf', '#ffc94d', '#ff9a3c'],
  thinking: ['#ffe6c4', '#ff9f6a', '#d9728a'],
  worried: ['#e8e2ff', '#a99bff', '#7a6ae6'],
}

export function Wick({ mood = 'idle', size = 64, talking = false }: { mood?: Mood; size?: number; talking?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [blink, setBlink] = useState(false)
  const [mouth, setMouth] = useState(false)
  const id = useRef('w' + Math.random().toString(36).slice(2, 7)).current

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height * 0.62)
      const d = Math.max(1, Math.hypot(dx, dy))
      const k = Math.min(1, d / 300)
      setLook({ x: (dx / d) * 2.6 * k, y: (dy / d) * 2.2 * k })
    }
    window.addEventListener('pointermove', onMove)
    let t = 0
    const loop = () => {
      setBlink(true)
      window.setTimeout(() => setBlink(false), 130)
      t = window.setTimeout(loop, 2600 + Math.random() * 2600)
    }
    t = window.setTimeout(loop, 2000)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    if (!talking) {
      setMouth(false)
      return
    }
    // With the real voice, the mouth follows how loud Wick is; otherwise it flaps.
    const iv = window.setInterval(() => {
      const lv = voiceLevel()
      setMouth((m) => (lv === null ? !m : lv > 0.035))
    }, 70)
    return () => window.clearInterval(iv)
  }, [talking])

  const [core, mid, edge] = FLAME[mood]
  const scale = mood === 'excited' || mood === 'proud' ? 1.08 : mood === 'worried' ? 0.92 : 1
  const eyeY = 77 + look.y
  const sad = mood === 'worried'
  const think = mood === 'thinking'

  return (
    <svg ref={ref} className={`wick mood-${mood} ${talking ? 'talking' : ''}`} width={size} height={size * 1.15} viewBox="0 0 100 115" aria-label={`Wick looks ${mood}`}>
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="72%" r="62%">
          <stop offset="0%" stopColor={core} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={edge} />
        </radialGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor={mid} stopOpacity="0.55" />
          <stop offset="100%" stopColor={mid} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="70" rx="48" ry="46" fill={`url(#${id}h)`} className="wick-halo" />
      <g className="wick-body" style={{ transform: `scale(${scale})`, transformOrigin: '50px 108px' }}>
        <path
          className="wick-flame"
          d="M50 4 C58 20 80 34 82 64 C84 92 68 108 50 108 C32 108 16 92 18 66 C19 48 30 40 36 26 C38 36 42 40 46 42 C44 28 46 16 50 4 Z"
          fill={`url(#${id}g)`}
        />
        <path className="wick-core" d="M50 52 C56 62 64 70 63 84 C62 96 56 102 50 102 C44 102 38 96 37 85 C36 72 44 66 50 52 Z" fill={core} opacity="0.55" />
        {/* eyes */}
        {blink ? (
          <>
            <path d={`M36 ${eyeY} q5 3 10 0`} stroke="#2a1830" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d={`M54 ${eyeY} q5 3 10 0`} stroke="#2a1830" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={41 + look.x} cy={eyeY} rx="5.2" ry="6.4" fill="#2a1830" />
            <ellipse cx={59 + look.x} cy={eyeY} rx="5.2" ry="6.4" fill="#2a1830" />
            <circle cx={42.6 + look.x} cy={eyeY - 2.4} r="1.9" fill="#fff" />
            <circle cx={60.6 + look.x} cy={eyeY - 2.4} r="1.9" fill="#fff" />
          </>
        )}
        {sad && (
          <>
            <path d="M34 66 l9 3" stroke="#2a1830" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M66 66 l-9 3" stroke="#2a1830" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
        {think && <path d="M54 66 q6 -4 12 -1" stroke="#2a1830" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
        {/* cheeks */}
        <ellipse cx="33" cy="87" rx="5" ry="3" fill="#ff5f7e" opacity="0.35" />
        <ellipse cx="67" cy="87" rx="5" ry="3" fill="#ff5f7e" opacity="0.35" />
        {/* mouth */}
        {mouth ? (
          <ellipse cx="50" cy="91" rx="5" ry="4.2" fill="#2a1830" />
        ) : sad ? (
          <path d="M43 94 q7 -6 14 0" stroke="#2a1830" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        ) : think ? (
          <path d="M45 92 h10" stroke="#2a1830" strokeWidth="2.6" strokeLinecap="round" />
        ) : (
          <path d={mood === 'excited' || mood === 'proud' ? 'M41 88 q9 11 18 0 z' : 'M42 89 q8 7 16 0'} stroke="#2a1830" strokeWidth="2.6" fill={mood === 'excited' || mood === 'proud' ? '#2a1830' : 'none'} strokeLinecap="round" strokeLinejoin="round" />
        )}
      </g>
      <rect x="48.6" y="106" width="2.8" height="8" rx="1.4" fill="#3a2c48" />
      {(mood === 'excited' || mood === 'proud') && (
        <g className="sparkles" aria-hidden>
          {[
            [12, 34, 0],
            [88, 26, 120],
            [6, 78, 240],
            [94, 70, 360],
            [50, -2, 180],
          ].map(([x, y, d], i) => (
            <path
              key={i}
              d={`M${x} ${y - 5} L${x + 1.4} ${y - 1.4} L${x + 5} ${y} L${x + 1.4} ${y + 1.4} L${x} ${y + 5} L${x - 1.4} ${y + 1.4} L${x - 5} ${y} L${x - 1.4} ${y - 1.4} Z`}
              fill="#ffe7a6"
              style={{ animationDelay: `${d}ms`, transformOrigin: `${x}px ${y}px` }}
            />
          ))}
        </g>
      )}
    </svg>
  )
}
