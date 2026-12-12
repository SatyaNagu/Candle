// Wick reads lessons aloud with the best voice the browser already has
// (no downloads). Lifelike "Natural"/"Neural" voices (Microsoft Edge) are
// chosen first, then Google voices, then the basic Windows voices.
// Speech is split into sentences and each one gets its own pace and pitch,
// so Wick sounds lively instead of reading one flat line.

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export interface VoiceInfo {
  name: string
  label: string
  quality: 'lifelike' | 'clear' | 'basic'
  score: number
}

const PREFERRED = /(andrew|ava|emma|brian|aria|jenny|guy|davis|jane|sonia|ryan|libby|michelle|christopher|eric|steffan|natasha|william)/i

function rate(v: SpeechSynthesisVoice): VoiceInfo {
  const n = v.name
  let score = 0
  const lifelike = /natural|neural/i.test(n)
  if (lifelike) score += 100
  if (/online/i.test(n)) score += 25
  if (/google/i.test(n)) score += 45
  if (PREFERRED.test(n)) score += 20
  if (/multilingual/i.test(n)) score += 12
  if (v.lang === 'en-US') score += 6
  else if (v.lang === 'en-GB') score += 5
  else if (v.lang.startsWith('en')) score += 3
  const quality: VoiceInfo['quality'] = lifelike ? 'lifelike' : /google/i.test(n) ? 'clear' : 'basic'
  const label = n
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s*Online\s*/i, ' ')
    .replace(/\(Natural\)/i, '')
    .replace(/\s*-\s*English.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  return { name: n, label, quality, score }
}

let voices: SpeechSynthesisVoice[] = []
let chosen: string | null = null
const listeners = new Set<() => void>()

function refresh() {
  voices = (window.speechSynthesis?.getVoices() ?? []).filter((v) => v.lang.toLowerCase().startsWith('en'))
  for (const fn of listeners) fn()
}

if (canSpeak) {
  refresh()
  window.speechSynthesis.onvoiceschanged = refresh
}

export function onVoices(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** The best voices first, at most eight. */
export function voiceList(): VoiceInfo[] {
  return voices
    .map(rate)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
}

export function setVoice(name: string | null) {
  chosen = name
}

function currentVoice(): SpeechSynthesisVoice | null {
  if (chosen) {
    const v = voices.find((x) => x.name === chosen)
    if (v) return v
  }
  const best = voiceList()[0]
  return best ? (voices.find((x) => x.name === best.name) ?? null) : null
}

export function currentVoiceInfo(): VoiceInfo | null {
  const v = currentVoice()
  return v ? rate(v) : null
}

/** Make written lesson text sound right when spoken. */
function forSpeech(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}✦◆◎₿]/gu, '')
    .replace(/\$([\d,]+(?:\.\d+)?)/g, '$1 dollars')
    .replace(/(\d)\s*%/g, '$1 percent')
    .replace(/(\d)\s*:\s*(\d)/g, '$1 to $2')
    .replace(/\bP\/E\b/g, 'P E')
    .replace(/\bBTC\b/g, 'Bitcoin')
    .replace(/\bETH\b/g, 'Ethereum')
    .replace(/\bSOL\b/g, 'Solana')
    .replace(/\bDCA\b/g, 'D C A')
    .replace(/\bRSI\b/g, 'R S I')
    .replace(/\bETFs?\b/g, (m) => (m.endsWith('s') ? 'E T Fs' : 'E T F'))
    .replace(/\bvs\.?\b/g, 'versus')
    .replace(/\be\.g\./g, 'for example')
    .replace(/&/g, 'and')
    .replace(/[→←↑↓↗↘↔]/g, '')
    .replace(/\s*—\s*/g, ', ')
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Split into sentences, keeping the punctuation that tells us how to say them. */
function sentences(text: string): string[] {
  const parts = text.match(/[^.!?…]+[.!?…]*["')]*\s*/g) ?? [text]
  const out: string[] = []
  for (const p of parts) {
    const s = p.trim()
    if (!s) continue
    // Long sentences break at a colon or semicolon for a breath.
    if (s.length > 160) out.push(...s.split(/(?<=[:;])\s+/))
    else out.push(s)
  }
  return out
}

let speakingCb: ((on: boolean) => void) | null = null
let wordCb: (() => void) | null = null
let token = 0

export function onSpeaking(fn: (on: boolean) => void) {
  speakingCb = fn
}
export function onWord(fn: () => void) {
  wordCb = fn
}

export function speak(raw: string, opts: { excited?: boolean } = {}) {
  if (!canSpeak) return
  const synth = window.speechSynthesis
  synth.cancel()
  const my = ++token
  const voice = currentVoice()
  const lifelike = voice ? /natural|neural|google/i.test(voice.name) : false
  // Lifelike voices already sound expressive; basic voices need more help.
  const basePitch = lifelike ? 1.04 : 1.16
  const baseRate = lifelike ? 1.0 : 0.96
  const swing = lifelike ? 0.5 : 1
  const list = sentences(forSpeech(raw))
  if (!list.length) return
  list.forEach((s, i) => {
    const u = new SpeechSynthesisUtterance(s)
    if (voice) {
      u.voice = voice
      u.lang = voice.lang
    }
    let pitch = basePitch
    let rt = baseRate
    if (/!["')]*$/.test(s)) {
      pitch += 0.1 * swing
      rt += 0.06 * swing
    } else if (/\?["')]*$/.test(s)) {
      pitch += 0.06 * swing
    } else if (/^\(|\)$/.test(s)) {
      // An aside: a little lower and quicker, like a whisper to a friend.
      pitch -= 0.08 * swing
      rt += 0.05 * swing
    }
    if (i === 0) rt -= 0.03 * swing // settle in
    if (opts.excited) {
      pitch += 0.05 * swing
      rt += 0.03 * swing
    }
    u.pitch = Math.max(0.5, Math.min(1.6, pitch))
    u.rate = Math.max(0.7, Math.min(1.3, rt))
    u.volume = 1
    u.onstart = () => my === token && speakingCb?.(true)
    u.onboundary = (e) => {
      if (my === token && e.name === 'word') wordCb?.()
    }
    u.onend = () => {
      if (my === token && i === list.length - 1) speakingCb?.(false)
    }
    u.onerror = () => {
      if (my === token && i === list.length - 1) speakingCb?.(false)
    }
    synth.speak(u)
  })
}

export function hush() {
  if (!canSpeak) return
  token++
  window.speechSynthesis.cancel()
  speakingCb?.(false)
}
