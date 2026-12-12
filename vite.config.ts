import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// These two headers let the lifelike voice use several CPU cores (threads).
// public/_headers sets the same on hosts like Netlify and Cloudflare Pages.
const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

export default defineConfig({
  plugins: [react()],
  server: { port: 5181, headers: isolation },
  preview: { port: 5182, headers: isolation },
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 4000 },
})
