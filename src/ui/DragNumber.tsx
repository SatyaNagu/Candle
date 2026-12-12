import { useRef, useState } from 'react'

// A number you change by dragging it left or right (like in Blender).
// Tap it without dragging to type a value instead.
export function DragNumber({
  value,
  onChange,
  min,
  max,
  step = 1,
  px = 4,
  format = (v: number) => String(v),
  className = '',
  guide,
  label,
}: {
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
  px?: number
  format?: (v: number) => string
  className?: string
  guide?: string
  label?: string
}) {
  const start = useRef<{ x: number; v: number; moved: boolean } | null>(null)
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')

  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step))

  if (typing)
    return (
      <input
        className={`drag-number typing ${className}`}
        autoFocus
        inputMode="decimal"
        value={text}
        aria-label={label}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const v = parseFloat(text.replace(/[^0-9.]/g, ''))
          if (!Number.isNaN(v)) onChange(clamp(v))
          setTyping(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') setTyping(false)
        }}
      />
    )

  return (
    <button
      type="button"
      data-guide={guide}
      aria-label={label}
      className={`drag-number ${className}`}
      onPointerDown={(e) => {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, v: value, moved: false }
      }}
      onPointerMove={(e) => {
        const s = start.current
        if (!s) return
        const dx = e.clientX - s.x
        if (Math.abs(dx) > 3) s.moved = true
        if (s.moved) onChange(clamp(s.v + Math.round(dx / px) * step))
      }}
      onPointerUp={() => {
        const s = start.current
        start.current = null
        if (s && !s.moved) {
          setText(String(value))
          setTyping(true)
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(clamp(value + step))
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(clamp(value - step))
      }}
    >
      <span className="dn-arrow">‹</span>
      {format(value)}
      <span className="dn-arrow">›</span>
    </button>
  )
}
