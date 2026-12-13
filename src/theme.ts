// Candle's colours, all in one place. The page's styles, the chart and the
// drawings all take their colours from the palette chosen here.

export type ToneName =
  | 'bg' | 'bg-deep' | 'raise' | 'raise-2' | 'line' | 'line-hi'
  | 'text' | 'quiet' | 'faint'
  | 'flame' | 'flame-hi' | 'flame-lo' | 'flame-pale' | 'on-flame'
  | 'lilac' | 'lilac-hi' | 'violet' | 'sky'
  | 'mint' | 'mint-hi' | 'mint-deep' | 'on-mint'
  | 'rose' | 'rose-hi' | 'rose-deep' | 'on-rose'
  | 'gold' | 'ink'

export type Palette = { name: string; mood: string } & Record<ToneName, string>

// flame = the main colour (Wick, buttons, what's picked) · lilac = the second colour
// mint = price going up · rose = price going down · ink = Wick's face
export const PALETTES = {
  candle: {
    name: 'Candlelight', mood: 'plum night, warm orange flame',
    bg: '#16111b', 'bg-deep': '#110d16', raise: '#211a2a', 'raise-2': '#2b2238', line: '#382c47', 'line-hi': '#4a3d5c',
    text: '#f6f0f8', quiet: '#a99db8', faint: '#6f6480',
    flame: '#ffa24a', 'flame-hi': '#ffd27a', 'flame-lo': '#ff6f5a', 'flame-pale': '#fff3c4', 'on-flame': '#1b0f06',
    lilac: '#b4a5ff', 'lilac-hi': '#d6ccff', violet: '#b48cff', sky: '#5fb4ff',
    mint: '#45e6a8', 'mint-hi': '#8ff5cb', 'mint-deep': '#2fcf8f', 'on-mint': '#0d1f17',
    rose: '#ff4f7b', 'rose-hi': '#ff8fab', 'rose-deep': '#e0335f', 'on-rose': '#2a0010',
    gold: '#ffc94d', ink: '#2a1830',
  },
  aurora: {
    name: 'Aurora', mood: 'deep sea night, glowing aqua',
    bg: '#0a1519', 'bg-deep': '#071014', raise: '#10212a', 'raise-2': '#172c37', line: '#223d4a', 'line-hi': '#2e4f5e',
    text: '#eaf7f8', quiet: '#8fb2ba', faint: '#577983',
    flame: '#3ee6d4', 'flame-hi': '#a8fff4', 'flame-lo': '#1d9fd0', 'flame-pale': '#e2fffb', 'on-flame': '#032321',
    lilac: '#a99cff', 'lilac-hi': '#d3ccff', violet: '#b48cff', sky: '#6fb8ff',
    mint: '#8ee86e', 'mint-hi': '#c6f8ae', 'mint-deep': '#62cc4a', 'on-mint': '#0f2205',
    rose: '#ff5f80', 'rose-hi': '#ff9db2', 'rose-deep': '#e03b5e', 'on-rose': '#2a0010',
    gold: '#ffd166', ink: '#06292b',
  },
  ultraviolet: {
    name: 'Ultraviolet', mood: 'indigo night, electric violet',
    bg: '#0e0c1f', 'bg-deep': '#09081a', raise: '#17142f', 'raise-2': '#201c3e', line: '#2f2954', 'line-hi': '#3f386b',
    text: '#f2f0ff', quiet: '#a7a2cb', faint: '#6b6594',
    flame: '#a07eff', 'flame-hi': '#d7caff', 'flame-lo': '#6f4cff', 'flame-pale': '#f1ecff', 'on-flame': '#120a33',
    lilac: '#5fdcff', 'lilac-hi': '#b4f0ff', violet: '#ff8bd8', sky: '#5fdcff',
    mint: '#3ef0b0', 'mint-hi': '#9cf7d4', 'mint-deep': '#22c98e', 'on-mint': '#04201a',
    rose: '#ff4f80', 'rose-hi': '#ff94b2', 'rose-deep': '#e03063', 'on-rose': '#2a0012',
    gold: '#ffd166', ink: '#1b1040',
  },
  synthwave: {
    name: 'Synthwave', mood: 'magenta night, hot pink and cyan',
    bg: '#1a0d22', 'bg-deep': '#12081a', raise: '#24122f', 'raise-2': '#30183d', line: '#452352', 'line-hi': '#593068',
    text: '#fff0fa', quiet: '#c4a1c0', faint: '#846180',
    flame: '#ff4fb8', 'flame-hi': '#ffa8dd', 'flame-lo': '#ff3d73', 'flame-pale': '#ffe4f5', 'on-flame': '#2b0019',
    lilac: '#4fe3ff', 'lilac-hi': '#b2f3ff', violet: '#c792ff', sky: '#4fe3ff',
    mint: '#3df5c8', 'mint-hi': '#a3fbe6', 'mint-deep': '#1fd3a6', 'on-mint': '#032019',
    rose: '#ff6a4d', 'rose-hi': '#ffa08c', 'rose-deep': '#e2472b', 'on-rose': '#2a0a00',
    gold: '#ffd23f', ink: '#2c0a26',
  },
  obsidian: {
    name: 'Obsidian Gold', mood: 'espresso black, polished gold',
    bg: '#14110d', 'bg-deep': '#0e0c09', raise: '#1f1a14', 'raise-2': '#29231b', line: '#3b3327', 'line-hi': '#4d4333',
    text: '#f8f2e6', quiet: '#b4a791', faint: '#786c58',
    flame: '#f2c14e', 'flame-hi': '#ffe49c', 'flame-lo': '#d98d2e', 'flame-pale': '#fff6da', 'on-flame': '#231804',
    lilac: '#9fb3ff', 'lilac-hi': '#ccd7ff', violet: '#c79bff', sky: '#7cc4ff',
    mint: '#3ddc97', 'mint-hi': '#96f0c6', 'mint-deep': '#24b878', 'on-mint': '#03200f',
    rose: '#ff5c5c', 'rose-hi': '#ff9b95', 'rose-deep': '#d93f3f', 'on-rose': '#2a0606',
    gold: '#ffd96b', ink: '#2b1d07',
  },
  acid: {
    name: 'Acid', mood: 'navy night, acid lime',
    bg: '#0b0d1e', 'bg-deep': '#080a17', raise: '#12152c', 'raise-2': '#191d3a', line: '#252a4b', 'line-hi': '#343a63',
    text: '#f3f4ff', quiet: '#a0a5c8', faint: '#62678f',
    flame: '#d2f84a', 'flame-hi': '#eeffa6', 'flame-lo': '#a3dc2a', 'flame-pale': '#fbffe4', 'on-flame': '#142000',
    lilac: '#a98bff', 'lilac-hi': '#d6cbff', violet: '#b48cff', sky: '#6cc4ff',
    mint: '#3ee6a5', 'mint-hi': '#9ff6d2', 'mint-deep': '#22c88a', 'on-mint': '#032016',
    rose: '#ff5577', 'rose-hi': '#ff96aa', 'rose-deep': '#e0375a', 'on-rose': '#2a0010',
    gold: '#ffd24d', ink: '#172000',
  },

} satisfies Record<string, Palette>

export type PaletteId = keyof typeof PALETTES
export const DEFAULT_PALETTE: PaletteId = 'acid'

let current: Palette = PALETTES[DEFAULT_PALETTE]
let version = 0
const listeners = new Set<() => void>()

const hexRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** A colour of the current palette. */
export const tone = (name: ToneName) => current[name]
/** The same colour, see-through. */
export const toneA = (name: ToneName, a: number) => `rgba(${hexRgb(current[name]).join(',')},${a})`
export const toneRgb = (name: ToneName) => hexRgb(current[name])
/** Changes whenever the palette changes (for canvases that cache their drawing). */
export const paletteVersion = () => version

export function onPalette(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function applyPalette(id: string) {
  const p: Palette = (PALETTES as Record<string, Palette>)[id] ?? PALETTES[DEFAULT_PALETTE]
  current = p
  version++
  const root = document.documentElement.style
  for (const [k, v] of Object.entries(p)) {
    if (k === 'name' || k === 'mood') continue
    root.setProperty(`--${k}`, v)
    root.setProperty(`--${k}-rgb`, hexRgb(v).join(' '))
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.bg)
  for (const fn of listeners) fn()
}
