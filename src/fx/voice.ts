// Wick can read lessons aloud with the computer's own voices (no internet needed).
let chosen: SpeechSynthesisVoice | null = null

function pickVoice(): SpeechSynthesisVoice | null {
  if (chosen) return chosen
  const voices = window.speechSynthesis?.getVoices() ?? []
  const en = voices.filter((v) => v.lang.startsWith('en'))
  const prefer = [/aria/i, /jenny/i, /ava/i, /natural/i, /samantha/i, /google us english/i, /zira/i]
  for (const re of prefer) {
    const v = en.find((x) => re.test(x.name))
    if (v) return (chosen = v)
  }
  return (chosen = en[0] ?? null)
}

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text: string) {
  if (!canSpeak) return
  const clean = text
    .replace(/\*\*/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\$([\d,]+(?:\.\d+)?)/g, '$1 dollars')
    .replace(/%/g, ' percent')
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(clean)
  const v = pickVoice()
  if (v) u.voice = v
  u.rate = 1.02
  u.pitch = 1.12
  window.speechSynthesis.speak(u)
}

export function hush() {
  if (canSpeak) window.speechSynthesis.cancel()
}

if (canSpeak) window.speechSynthesis.onvoiceschanged = () => (chosen = null)
