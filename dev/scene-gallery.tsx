// Dev only: shows every lesson scene at once. Open the app, then in the console:
//   import('/dev/scene-gallery.tsx').then((m) => m.show())
import { createRoot } from 'react-dom/client'
import { SCENES } from '../src/ui/scenes/scenes'
import { SceneView } from '../src/ui/scenes/View'

export function show(from = 0, count = 99, only?: string[]) {
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;background:#0b0d1e;padding:12px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px'
  document.body.appendChild(host)
  const ids = (only ?? Object.keys(SCENES)).slice(from, from + count)
  createRoot(host).render(
    <>
      {ids.map((id) => (
        <div key={id} style={{ background: '#12152c', borderRadius: 14, padding: 6, boxShadow: 'inset 0 0 0 1px #252a4b' }}>
          <div style={{ font: '700 13px Figtree Variable', color: '#d2f84a', padding: '2px 6px' }}>{id}</div>
          <SceneView id={id} />
          <div style={{ font: '700 12px Figtree Variable', color: '#9ff6d2', padding: '2px 6px' }}>{SCENES[id].take}</div>
        </div>
      ))}
    </>,
  )
}
