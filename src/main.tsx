import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import '@fontsource-variable/fraunces'
import './styles.css'
import { App } from './App'
import { store } from './engine/store'

store.start()
// Handy for checking things from the browser console while developing.
if (import.meta.env.DEV) (window as unknown as { candle: typeof store }).candle = store
createRoot(document.getElementById('root')!).render(<App />)
