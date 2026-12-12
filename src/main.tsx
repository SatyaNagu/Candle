import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import '@fontsource-variable/fraunces'
import './styles.css'
import { App } from './App'
import { store } from './engine/store'
import * as neural from './fx/neural'

store.start()
// Handy for checking things from the browser console while developing.
if (import.meta.env.DEV || location.search.includes('debug')) {
  ;(window as unknown as { candle: typeof store }).candle = store
  ;(window as unknown as { candleVoice: typeof neural }).candleVoice = neural
}
createRoot(document.getElementById('root')!).render(<App />)
