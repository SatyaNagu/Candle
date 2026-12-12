// Wick's lifelike voice (Kokoro, open source, running in the browser).
// - Loads only when the learner turns on Read aloud, in the background.
// - Comes from the site's own files; nothing is fetched from other servers.
// - Prepares the next lesson line ahead of time and keeps lines it has said,
//   so most lines play the moment they're needed.
// - Removes itself from the browser after 7 days without use.

export type NeuralState = 'unknown' | 'missing' | 'idle' | 'loading' | 'ready' | 'error'

export const NEURAL_VOICES = [
  { id: 'af_heart', label: 'Heart', note: 'warm and expressive' },
  { id: 'af_bella', label: 'Bella', note: 'bright and lively' },
  { id: 'af_nicole', label: 'Nicole', note: 'soft, like a whisper' },
  { id: 'am_michael', label: 'Michael', note: 'calm and deep' },
  { id: 'am_fenrir', label: 'Fenrir', note: 'bold storyteller' },
  { id: 'bf_emma', label: 'Emma', note: 'British, friendly' },
  { id: 'bm_george', label: 'George', note: 'British, deep' },
]

const BASE = import.meta.env.BASE_URL || '/'
const USED_KEY = 'candle.voice.lastUsed'
const THREADS_KEY = 'candle.voice.threads'
const FORGET_AFTER = 7 * 24 * 3600 * 1000

let state: NeuralState = 'unknown'
let progress = 0
let error = ''
let worker: Worker | null = null
let watchdog = 0
const listeners = new Set<() => void>()

function set(s: NeuralState, p = progress) {
  state = s
  progress = p
  for (const fn of listeners) fn()
}

export function neuralInfo() {
  return { state, progress, error }
}

export function onNeural(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Is the lifelike voice part of this site? (npm run voice:get puts it in.) */
export async function neuralInstalled(): Promise<boolean> {
  if (state !== 'unknown') return state !== 'missing'
  try {
    const r = await fetch(`${BASE}models/kokoro/installed.json`, { cache: 'no-store' })
    const ok = r.ok && (r.headers.get('content-type') ?? '').includes('json')
    set(ok ? 'idle' : 'missing')
    return ok
  } catch {
    set('missing')
    return false
  }
}

/** On a phone in data-saver mode we never download on our own. */
export const saveData = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

/** How to run the voice: the graphics card if there is one, else processor threads, else one thread. */
export async function neuralPlan(): Promise<{ device: 'webgpu' | 'wasm'; threads: number }> {
  const forced = new URLSearchParams(location.search).get('voice')
  const cores = navigator.hardwareConcurrency || 2
  const threadsOk = crossOriginIsolated && localStorage.getItem(THREADS_KEY) !== '1' && cores >= 4
  if (forced === 'threads' && crossOriginIsolated) return { device: 'wasm', threads: Math.min(6, cores - 1) }
  if (forced === 'one') return { device: 'wasm', threads: 1 }
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } }).gpu
  if (forced !== 'cpu' && gpu && (await gpu.requestAdapter().catch(() => null))) return { device: 'webgpu', threads: 1 }
  if (threadsOk) return { device: 'wasm', threads: Math.min(6, cores - 1) }
  return { device: 'wasm', threads: 1 }
}

function startWorker(plan: { device: 'webgpu' | 'wasm'; threads: number }) {
  worker?.terminate()
  worker = new Worker(new URL('./neural.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = onMessage
  worker.onerror = (e) => {
    error = e.message || 'The voice could not start.'
    set('error')
  }
  worker.postMessage({ type: 'load', ...plan })
  // Some browsers stall when the voice uses several threads. If it isn't ready
  // in time, start again with one thread and remember that for next time.
  window.clearTimeout(watchdog)
  if (plan.threads > 1)
    watchdog = window.setTimeout(() => {
      if (state !== 'ready') {
        localStorage.setItem(THREADS_KEY, '1')
        startWorker({ device: 'wasm', threads: 1 })
      }
    }, 30000)
}

export function neuralLoad() {
  if (state === 'loading' || state === 'ready' || state === 'missing') return
  set('loading', 0)
  void neuralPlan().then(startWorker)
}

// ───────── made speech, kept for replay ─────────
interface Entry {
  chunks: (Float32Array | undefined)[]
  rate: number
  total: number
  failed: Set<number>
}
const cache = new Map<string, Entry>()
const MAX_ENTRIES = 16
const jobKey = new Map<number, string>()
let jobSeq = 0

const keyOf = (voice: string, speed: number, parts: string[]) => `${voice}|${speed}|${parts.join('␞')}`

function remember(key: string, e: Entry) {
  cache.delete(key)
  cache.set(key, e)
  while (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value!)
}

function ask(kind: 'speak' | 'prefetch', key: string, e: Entry, parts: string[], voice: string, speed: number) {
  const todo = parts.map((_, i) => i).filter((i) => !e.chunks[i] && !e.failed.has(i))
  if (!todo.length || !worker) return 0
  const id = ++jobSeq
  jobKey.set(id, key)
  worker.postMessage({ type: 'job', job: { id, kind, parts, todo, voice, speed } })
  return id
}

/** Make a line ahead of time, so it plays instantly later. */
export function neuralPrefetch(parts: string[], voice: string, speed: number) {
  if (state !== 'ready' || !parts.length) return
  const key = keyOf(voice, speed, parts)
  if (cache.has(key)) return
  const e: Entry = { chunks: [], rate: 24000, total: parts.length, failed: new Set() }
  remember(key, e)
  ask('prefetch', key, e, parts, voice, speed)
}

// ───────── playback ─────────
let ctx: AudioContext | null = null
let analyser: AnalyserNode | null = null
let play: { key: string; next: number; speakId: number } | null = null
let nextTime = 0
let started = false
let sources: AudioBufferSourceNode[] = []
let cbs: { onStart: () => void; onEnd: () => void } | null = null
const levelBuf = new Uint8Array(512)

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    analyser.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Schedule every piece that's ready, in order, after what is already playing. */
function pump() {
  if (!play) return
  const e = cache.get(play.key)
  if (!e) return
  const c = audio()
  while (play.next < e.total) {
    const i = play.next
    if (e.failed.has(i)) {
      play.next++
      continue
    }
    const data = e.chunks[i]
    if (!data) break
    const buf = c.createBuffer(1, data.length, e.rate)
    buf.copyToChannel(data as Float32Array<ArrayBuffer>, 0)
    const src = c.createBufferSource()
    src.buffer = buf
    src.connect(analyser!)
    const at = Math.max(c.currentTime + 0.03, nextTime)
    src.start(at)
    // A short breath between sentences.
    nextTime = at + buf.duration + 0.14
    sources.push(src)
    if (!started) {
      started = true
      cbs?.onStart()
    }
    play.next++
    if (play.next >= e.total) {
      const mine = play
      src.onended = () => {
        if (play === mine) finish()
      }
    }
  }
  if (play && play.next >= e.total && !sources.length) finish()
}

type Out =
  | { type: 'progress'; pct: number }
  | { type: 'stage'; stage: string }
  | { type: 'ready' }
  | { type: 'error'; message: string }
  | { type: 'chunk'; id: number; index: number; rate: number; audio: Float32Array }
  | { type: 'chunk-error'; id: number; index: number; message: string }

function onMessage(e: MessageEvent<Out>) {
  const m = e.data
  if (m.type === 'progress') set('loading', m.pct)
  else if (m.type === 'stage') {
    if (import.meta.env.DEV) console.info('[voice]', m.stage)
  } else if (m.type === 'ready') {
    window.clearTimeout(watchdog)
    set('ready', 1)
  } else if (m.type === 'error') {
    error = m.message
    set('error')
  } else if (m.type === 'chunk' || m.type === 'chunk-error') {
    const key = jobKey.get(m.id)
    const entry = key ? cache.get(key) : undefined
    if (!key || !entry) return
    if (m.type === 'chunk') {
      entry.chunks[m.index] = m.audio
      entry.rate = m.rate
    } else entry.failed.add(m.index)
    if (play?.key === key) pump()
  }
}

function finish() {
  play = null
  sources = []
  const c = cbs
  cbs = null
  c?.onEnd()
}

export function neuralSpeak(parts: string[], voice: string, speed: number, onStart: () => void, onEnd: () => void) {
  if (!worker || state !== 'ready' || !parts.length) return false
  neuralStop(false)
  const key = keyOf(voice, speed, parts)
  let e = cache.get(key)
  if (!e) e = { chunks: [], rate: 24000, total: parts.length, failed: new Set() }
  remember(key, e)
  audio()
  nextTime = 0
  started = false
  cbs = { onStart, onEnd }
  play = { key, next: 0, speakId: 0 }
  localStorage.setItem(USED_KEY, String(Date.now()))
  pump()
  if (play) play.speakId = ask('speak', key, e, parts, voice, speed)
  return true
}

export function neuralStop(notify = true) {
  if (play?.speakId) worker?.postMessage({ type: 'cancel', id: play.speakId })
  for (const s of sources) {
    try {
      s.stop()
    } catch {
      /* already stopped */
    }
  }
  sources = []
  play = null
  if (notify) {
    const c = cbs
    cbs = null
    c?.onEnd()
  } else cbs = null
}

/** How loud the voice is right now (0..1), for Wick's lip-sync. Null when not speaking. */
export function neuralLevel(): number | null {
  if (!analyser || !sources.length) return null
  analyser.getByteTimeDomainData(levelBuf)
  let sum = 0
  for (let i = 0; i < levelBuf.length; i++) {
    const v = (levelBuf[i] - 128) / 128
    sum += v * v
  }
  return Math.sqrt(sum / levelBuf.length)
}

/** Remove the voice from this browser (it can be fetched again later). */
export async function neuralForget() {
  neuralStop()
  worker?.terminate()
  worker = null
  cache.clear()
  try {
    await caches.delete('transformers-cache')
    await caches.delete('kokoro-voices')
  } catch {
    /* storage not available */
  }
  localStorage.removeItem(USED_KEY)
  if (state !== 'missing' && state !== 'unknown') set('idle', 0)
}

/** After 7 days without Read aloud, free the space again. */
export function neuralAutoCleanup() {
  const last = Number(localStorage.getItem(USED_KEY) || 0)
  if (last && Date.now() - last > FORGET_AFTER) void neuralForget()
}

/** For checking the voice while developing: makes speech without playing it, and times it. */
export function neuralSelfTest(text: string, voice = 'af_heart'): Promise<{ ms: number; seconds: number; peak: number; cached: boolean }> {
  return new Promise((resolve, reject) => {
    if (!worker || state !== 'ready') return reject(new Error('voice not ready'))
    const parts = [text]
    const key = keyOf(voice, 1, parts)
    const hit = cache.get(key)?.chunks[0]
    if (hit) return resolve({ ms: 0, seconds: hit.length / 24000, peak: 0, cached: true })
    const e: Entry = { chunks: [], rate: 24000, total: 1, failed: new Set() }
    remember(key, e)
    const t0 = performance.now()
    ask('speak', key, e, parts, voice, 1)
    const iv = window.setInterval(() => {
      const d = e.chunks[0]
      if (d || e.failed.has(0)) {
        window.clearInterval(iv)
        if (!d) return reject(new Error('failed'))
        let peak = 0
        for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]))
        resolve({ ms: Math.round(performance.now() - t0), seconds: d.length / e.rate, peak, cached: false })
      }
    }, 50)
  })
}

/** For checking while developing: how much of each kept line is ready ("made/total"). */
export function neuralCacheInfo(): string[] {
  return [...cache.entries()].map(([k, e]) => `${e.chunks.filter(Boolean).length}/${e.total} ${k.split('|')[2].slice(0, 40)}`)
}
