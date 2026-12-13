import { KitDefs, TrendArrow } from './kit'
import { SCENES, type IdeaCard } from './scenes'
import { Wick } from '../Wick'
import { Img3D } from '../icons'
import type { Mood } from '../../engine/store'

/** A lesson scene: the 3D picture with Wick standing in it. */
export function SceneView({ id, mood, talking }: { id: string; mood?: Mood; talking?: boolean }) {
  const sc = SCENES[id]
  if (!sc) return null
  const w = sc.wick
  return (
    <div className="scene" data-scene={id}>
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" aria-hidden>
        <KitDefs />
        {sc.art()}
      </svg>
      {w && (
        <div className="scene-wick" style={{ left: `${(w[0] / 640) * 100}%`, bottom: `${((360 - w[1]) / 360) * 100}%`, width: `${(w[2] / 640) * 100}%` }}>
          <Wick mood={mood && mood !== 'idle' ? mood : (w[3] ?? 'happy')} size={120} talking={talking} />
        </div>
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
