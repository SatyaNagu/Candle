import { useEffect, useState } from 'react'
import { KitDefs, TrendArrow } from './kit'
import { PLAY } from './play'
import { PLAY2 } from './play2'
import { sfx } from '../../fx/sound'
import { SCENES, type IdeaCard } from './scenes'
import { Wick } from '../Wick'
import { Img3D } from '../icons'
import type { Mood } from '../../engine/store'

/** A lesson scene: the 3D picture with Wick standing in it. Some you can play with. */
export function SceneView({ id, mood, talking }: { id: string; mood?: Mood; talking?: boolean }) {
  const sc = SCENES[id]
  const pl = PLAY[id] ?? PLAY2[id]
  const [st, setSt] = useState<Record<string, number>>(pl?.init ?? {})
  const [touched, setTouched] = useState(false)
  // A different scene starts fresh.
  useEffect(() => {
    setSt((PLAY[id] ?? PLAY2[id])?.init ?? {})
    setTouched(false)
  }, [id])
  if (!sc) return null
  const w = sc.wick
  const play = {
    st,
    tap: (key: string, max: number) => {
      sfx('tap')
      setTouched(true)
      setSt((o) => ({ ...o, [key]: ((o[key] ?? 0) + 1) % max }))
    },
    set: (key: string, v: number) => {
      sfx('tap')
      setTouched(true)
      setSt((o) => ({ ...o, [key]: v }))
    },
  }
  return (
    <div className={`scene ${pl ? 'playable' : ''} ${touched ? 'touched' : ''}`} data-scene={id}>
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" aria-label={pl ? pl.hint : undefined} aria-hidden={pl ? undefined : true}>
        <KitDefs />
        {pl ? pl.art(play) : sc.art()}
      </svg>
      {w && (
        <div className="scene-wick" style={{ left: `${(w[0] / 640) * 100}%`, bottom: `${((360 - w[1]) / 360) * 100}%`, width: `${(w[2] / 640) * 100}%` }}>
          <Wick mood={mood && mood !== 'idle' ? mood : (w[3] ?? 'happy')} size={120} talking={talking} />
        </div>
      )}
      {pl && (
        <span className="scene-hint" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10" />
            <path d="M12 9.5a1.5 1.5 0 0 1 3 0V11" />
            <path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.8-2.4L3.6 15a1.6 1.6 0 0 1 2.4-2l3 2.6" />
          </svg>
          {pl.hint}
        </span>
      )}
    </div>
  )
}

/** The two idea cards that go with a scene. */
export function IdeaCards({ cards }: { cards: IdeaCard[] }) {
  return (
    <div className="idea-cards">
      {cards.map((c) => (
        <div key={c.title} className={`idea-card tone-${c.tone}`}>
          <span className="idea-icon">{c.icon === 'up' || c.icon === 'down' ? <TrendArrow dir={c.icon} size={46} /> : <Img3D name={c.icon} size={46} />}</span>
          <span className="idea-text">
            <b>{c.title}</b>
            <span>{c.sub}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
