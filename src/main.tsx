import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import '@fontsource-variable/fraunces'
import './styles.css'
import './look.css'
import { App } from './App'
import { store } from './engine/store'
import { applyPalette, DEFAULT_PALETTE } from './theme'

// The colours. ?theme=aurora (or another palette in theme.ts) previews a different one.
applyPalette(new URLSearchParams(location.search).get('theme') ?? DEFAULT_PALETTE)

store.start()

// Free what the removed neural voice feature stored in the browser (model copy and settings).
try {
  void caches?.delete('transformers-cache')
  void caches?.delete('kokoro-voices')
  localStorage.removeItem('candle.voice.lastUsed')
  localStorage.removeItem('candle.voice.threads')
} catch {
  /* storage not available */
}
// Handy for checking things from the browser console while developing.
if (import.meta.env.DEV) (window as unknown as { candle: typeof store }).candle = store
createRoot(document.getElementById('root')!).render(<App />)
