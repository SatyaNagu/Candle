import { useEffect } from 'react'
import { store, useStore } from './engine/store'
import { Header } from './ui/Header'
import { Stage } from './ui/Stage'
import { Teacher } from './ui/Teacher'
import { PathStrip } from './ui/PathStrip'
import { GuideOverlay } from './ui/GuideOverlay'
import { Embers } from './ui/Embers'

export function App() {
  useStore('ui')
  useStore('market')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea')
      if (typing) return
      if (e.key === 'm' || e.key === 'M') store.toggleSound()
      if (e.key === ' ' && store.ui.mode === 'trade') {
        e.preventDefault()
        store.setSpeed(store.ui.speed === 0 ? 1 : 0)
      }
      if (e.key === 'ArrowRight' && store.run?.st.complete) store.nextStep()
    }
    window.addEventListener('keydown', onKey)
    // Your pointer carries a soft candle light across the glass.
    let raf = 0
    const root = document.documentElement
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        root.style.setProperty('--mx', e.clientX + 'px')
        root.style.setProperty('--my', e.clientY + 'px')
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // The room is lit by your pocket: green when your $100 has grown, rose when it shrank.
  const ch = store.pocketChange()
  const glow = ch > 0.002 ? 'var(--mint-rgb)' : ch < -0.002 ? 'var(--rose-rgb)' : 'var(--flame-rgb)'
  const strength = Math.min(1, 0.35 + Math.abs(ch) * 6)

  return (
    <div className={`app mode-${store.ui.mode}`} style={{ ['--glow' as string]: glow, ['--glow-a' as string]: strength }}>
      <div className="ambient" aria-hidden />
      <Embers />
      <Header />
      <main className="main">
        <Stage />
        <Teacher />
      </main>
      <PathStrip />
      <GuideOverlay />
    </div>
  )
}
