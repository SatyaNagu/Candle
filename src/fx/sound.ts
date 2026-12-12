// Every sound in Candle is made in code with Web Audio: no audio files.
export type Sfx = 'tap' | 'buy' | 'sell' | 'profit' | 'loss' | 'correct' | 'wrong' | 'light' | 'unlock' | 'news' | 'step'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

export function setMuted(m: boolean) {
  muted = m
}

function audio(): AudioContext | null {
  if (muted) return null
  if (!ctx) {
    try {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0.32
      master.connect(ctx.destination)
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.5, glide?: number) {
  const c = ctx!
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime + start)
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, c.currentTime + start + dur)
  g.gain.setValueAtTime(0.0001, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(master!)
  o.start(c.currentTime + start)
  o.stop(c.currentTime + start + dur + 0.05)
}

function noise(start: number, dur: number, vol: number, from: number, to: number) {
  const c = ctx!
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 0.8
  f.frequency.setValueAtTime(from, c.currentTime + start)
  f.frequency.exponentialRampToValueAtTime(to, c.currentTime + start + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(vol, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  src.connect(f).connect(g).connect(master!)
  src.start(c.currentTime + start)
}

export function sfx(name: Sfx) {
  if (!audio()) return
  switch (name) {
    case 'tap':
      tone(660, 0, 0.05, 'triangle', 0.12)
      break
    case 'step':
      tone(520, 0, 0.07, 'sine', 0.14)
      tone(780, 0.04, 0.08, 'sine', 0.1)
      break
    case 'buy':
      tone(988, 0, 0.09, 'triangle', 0.3)
      tone(1319, 0.06, 0.16, 'triangle', 0.26)
      break
    case 'sell':
      tone(1319, 0, 0.09, 'triangle', 0.26)
      tone(880, 0.06, 0.16, 'triangle', 0.24)
      break
    case 'profit':
      ;[784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.3, 'sine', 0.22))
      break
    case 'loss':
      tone(220, 0, 0.3, 'sine', 0.3, 150)
      break
    case 'correct':
      tone(880, 0, 0.12, 'sine', 0.3)
      tone(1320, 0.08, 0.28, 'sine', 0.26)
      break
    case 'wrong':
      tone(240, 0, 0.18, 'triangle', 0.22, 200)
      break
    case 'light':
      noise(0, 0.5, 0.25, 400, 3000)
      ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.15 + i * 0.08, 0.6, 'sine', 0.2))
      break
    case 'unlock':
      ;[1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.05, 0.25, 'triangle', 0.16))
      break
    case 'news':
      tone(1500, 0, 0.05, 'sine', 0.1)
      tone(1800, 0.06, 0.05, 'sine', 0.08)
      break
  }
}
