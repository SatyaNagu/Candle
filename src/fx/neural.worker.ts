/// <reference lib="webworker" />
// Wick's lifelike voice runs here, off the main thread, so the app never
// freezes while speech is being made. Everything is loaded from the site's
// own files (public/models and public/ort) — nothing from other servers.
//
// Jobs: "speak" (play now) always goes first; "prefetch" (prepare a line
// ahead of time) runs in the gaps and steps aside when Wick needs to talk.
import { KokoroTTS } from 'kokoro-js'
import { env } from '@huggingface/transformers'

const BASE = import.meta.env.BASE_URL || '/'
env.allowLocalModels = true
env.allowRemoteModels = false
env.localModelPath = `${BASE}models/`
if (env.backends.onnx.wasm) env.backends.onnx.wasm.wasmPaths = `${self.location.origin}${BASE}ort/`

// kokoro-js asks Hugging Face for voice files; send those requests to our own copy instead.
const HF = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/'
const LOCAL = `${self.location.origin}${BASE}models/kokoro/`
const realFetch = self.fetch.bind(self)
self.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  if (url.startsWith(HF)) return realFetch(LOCAL + url.slice(HF.length), init)
  return realFetch(input as RequestInfo, init)
}) as typeof fetch

interface Job {
  id: number
  kind: 'speak' | 'prefetch'
  parts: string[]
  /** Which pieces still need making (others are already done). */
  todo: number[]
  voice: string
  speed: number
}

type In =
  | { type: 'load'; device: 'webgpu' | 'wasm'; threads: number }
  | { type: 'job'; job: Job }
  | { type: 'cancel'; id: number }

let tts: KokoroTTS | null = null
let loading: Promise<void> | null = null
let queue: Job[] = []
let running = false
const cancelled = new Set<number>()
const post = (msg: unknown, transfer: Transferable[] = []) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(msg, transfer)

function load(device: 'webgpu' | 'wasm' = 'wasm', threads = 1) {
  if (loading) return loading
  if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = threads
  const files = new Map<string, { loaded: number; total: number }>()
  loading = (async () => {
    try {
      post({ type: 'stage', stage: `starting on ${device === 'webgpu' ? 'the graphics card' : 'the processor'} with ${threads} thread(s)` })
      tts = await KokoroTTS.from_pretrained('kokoro', {
        dtype: 'q8',
        device,
        progress_callback: (p: { status: string; file?: string; loaded?: number; total?: number }) => {
          if (p.status === 'progress' && p.file && p.total) {
            files.set(p.file, { loaded: p.loaded ?? 0, total: p.total })
            let loaded = 0
            let total = 0
            for (const f of files.values()) {
              loaded += f.loaded
              total += f.total
            }
            post({ type: 'progress', pct: total ? loaded / total : 0 })
          }
        },
      })
      post({ type: 'stage', stage: 'model ready, warming up' })
      // Warm up once so the first real sentence starts quickly.
      await tts.generate('Hi.', { voice: 'af_heart' })
      post({ type: 'ready' })
    } catch (e) {
      loading = null
      post({ type: 'error', message: e instanceof Error ? e.message : String(e) })
    }
  })()
  return loading
}

async function run() {
  if (running) return
  running = true
  await load()
  while (tts && queue.length) {
    const job = queue.shift()!
    while (job.todo.length) {
      if (cancelled.has(job.id)) break
      // A line Wick needs right now beats one being prepared for later.
      if (job.kind === 'prefetch' && queue.some((j) => j.kind === 'speak')) {
        queue.push(job)
        break
      }
      const index = job.todo.shift()!
      try {
        const audio = await tts.generate(job.parts[index], { voice: job.voice as never, speed: job.speed })
        const data = audio.audio as Float32Array
        post({ type: 'chunk', id: job.id, index, rate: audio.sampling_rate, audio: data }, [data.buffer])
      } catch (err) {
        post({ type: 'chunk-error', id: job.id, index, message: err instanceof Error ? err.message : String(err) })
      }
    }
  }
  running = false
}

self.onmessage = (e: MessageEvent<In>) => {
  const msg = e.data
  if (msg.type === 'load') void load(msg.device, msg.threads)
  else if (msg.type === 'cancel') {
    cancelled.add(msg.id)
    queue = queue.filter((j) => j.id !== msg.id)
  } else if (msg.type === 'job') {
    if (msg.job.kind === 'speak') {
      // Only one line is spoken at a time: drop older speak jobs.
      for (const j of queue) if (j.kind === 'speak') cancelled.add(j.id)
      queue = queue.filter((j) => j.kind !== 'speak')
      queue.unshift(msg.job)
    } else queue.push(msg.job)
    void run()
  }
}
