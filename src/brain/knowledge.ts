// Wick's knowledge: everything Candle teaches, turned into cards he can search.
// Built from the lessons, the word book, the ideas, the assets and a set of
// how-the-app-works answers. Search understands synonyms, small typos and the
// lesson you're in. All offline.
import { GLOSSARY, type Word } from './glossary'
import { CONCEPTS } from './concepts'
import { LESSONS } from '../lessons'
import { ASSETS } from '../engine/assets'

export interface Card {
  id: string
  kind: 'word' | 'idea' | 'step' | 'quiz' | 'asset' | 'help'
  title: string
  text: string
  lesson?: string
  keys: string[]
  word?: Word
}

/** How the app works — the questions people ask about Candle itself. */
const HELP: { id: string; title: string; keys: string[]; text: string }[] = [
  { id: 'rooms', title: 'Learn and Trade', keys: ['learn room', 'trade room', 'learn button', 'trade button', 'switch rooms', 'where do i trade', 'where are lessons'], text: 'Candle has two rooms. **Learn** is where the lessons are; **Trade** is the practice market where you buy and sell with your pretend $100. Switch with the Learn | Trade button at the top.' },
  { id: 'candles-strip', title: 'Your candles', keys: ['your candles', 'bottom strip', 'candles at the bottom', 'little candles', 'lit candles', 'candle lit', 'progress bar bottom'], text: 'The strip along the bottom is **your candles**: every lesson is a candle. It fills as you master the lesson and lights with a little flame when it’s done. Tap any candle to open that lesson.' },
  { id: 'locks', title: 'Locked chapters and lessons', keys: ['locked', 'lock', 'unlock', 'why is it locked', 'open next chapter', 'cant open', 'can not open', 'next chapter'], text: 'Chapters open in order: the next chapter unlocks when the one before it reaches **75% mastery**. Inside a chapter, lessons open one by one, and the chapter test opens when all its lessons are done. Retake a lesson to raise your score.' },
  { id: 'mastery', title: 'Mastery and your score', keys: ['mastery', 'percent', 'score', 'know', 'how is mastery', 'my percentage', 'progress', 'how am i scored'], text: '**Know** is how well you’ve mastered the lessons, from your answers and tasks (hints cost a few points). **Do** measures how you actually trade: stops, small bets, calm, planning and spreading out. Tap your avatar (top right) to see both.' },
  { id: 'hints', title: 'Hints', keys: ['hint', 'hints', 'need a hint', 'help me', 'stuck', 'show me', 'clue'], text: 'Press **Need a hint?** on a step. The first hint reminds you of the idea in words; the second shows you on screen — a glowing ring on the right control, or wrong answers crossed out. Hints cost a few points so your score stays honest.' },
  { id: 'weak', title: 'Ideas Wick re-teaches', keys: ['wrong answer', 'got it wrong', 'mistake', 'purple dot', 'detour', 're teach', 'reteach', 'new way to see it', 'worry list'], text: 'When you miss an idea, Wick writes it down. In your next chapter he slips in a **detour** that explains it a new way, then asks about it again in the chapter test. A purple dot on a candle means an idea is waiting to be re-taught.' },
  { id: 'money', title: 'Your $100', keys: ['practice balance', 'pretend money', 'fake money', 'is this real', 'is it real', 'my 100', 'balance', '100 dollars'], text: 'Your **$100 is pretend** — nothing here is real money, so you can’t lose anything real. The companies are made up; the crypto names are real but the prices are practice prices. You can start fresh with $100 any time from your avatar page.' },
  { id: 'reset', title: 'Starting over', keys: ['reset', 'start over', 'start fresh', 'restart', 'more money', 'refill', 'lost all my money'], text: 'Tap your avatar (top right). At the bottom, **hold** “start fresh with $100” to reset your pocket, or hold “start the whole course over” to reset your lessons too.' },
  { id: 'buying', title: 'Buying and selling', keys: ['how do i buy', 'how to buy', 'how do i sell', 'how to sell', 'place a trade', 'buy button', 'sell button', 'order amount', 'how much to buy'], text: 'Open the **Trade** room, pick a stock or coin in the row at the top, set the **order amount** with − and + (or $5, $10, $25, All), then press **Buy**. To sell, press **Sell** — or Sell all next to what you own.' },
  { id: 'speed', title: 'Time speed', keys: ['speed', 'faster', 'slower', 'pause', 'time', '1h', '1d', '1w', 'hour per second', 'fast forward', 'clock'], text: 'In the Trade room the clock card controls time: **pause**, or let 1 hour, 6 hours, 1 day or 1 week pass every second. Press Space to pause or play.' },
  { id: 'hours-help', title: 'When stocks trade', keys: ['market closed', 'stocks closed', 'skip to the open', 'opening bell', 'why cant i buy stocks', 'market open', 'at night', 'weekend', '24/7'], text: 'Practice stocks trade **9:30 AM to 4 PM on weekdays**; crypto trades all day, every day. When stocks are closed, an order waits for the opening bell — or press **Skip to the open**.' },
  { id: 'tools', title: 'Chart tools and order types', keys: ['at a price', 'plan it', 'limit button', 'chart buttons', 'volume button', 'average button', 'rsi button', 'floors button', 'candles button', 'tools unlock', 'new tools'], text: 'Tools appear as you learn: candles after “From lines to candles”, volume, averages, RSI and floors after their lessons, **At a price** (limit orders) after “Market vs limit orders”, and **Plan it** after the 2% rule lesson. After you buy, drag the Stop and Profit handles on the chart.' },
  { id: 'stop-handles', title: 'Setting a stop on the chart', keys: ['set a stop', 'add a stop', 'stop handle', 'drag the stop', 'take profit handle', 'set take profit', 'move my stop'], text: 'After you buy, small **Stop** and **Profit** handles appear on the chart next to your buy price. Drag Stop down to where you’d sell if you’re wrong, and Profit up to your target. Drag a line off the chart to remove it.' },
  { id: 'journal-help', title: 'Your journal', keys: ['journal', 'trading journal', 'write why', 'my trades', 'trade history', 'habits', 'do score', 'flame'], text: 'Tap your avatar to open **You**: your name, Know and Do scores, your habits, and every trade. Press “+ Write why” on a trade to note why you did it — that’s how traders learn from each trade.' },
  { id: 'voice', title: 'Read aloud', keys: ['read aloud', 'voice', 'speak', 'talk', 'sound', 'listen', 'audio', 'change voice'], text: 'Press the lavender **wave button** next to my name and I read out loud. The little arrow beside it picks my voice — Microsoft Edge has the most lifelike ones. The speaker button at the top mutes sounds.' },
  { id: 'tests', title: 'Chapter tests', keys: ['chapter test', 'test', 'exam', 'final test', 'trophy', 'how do tests work'], text: 'Each chapter ends with a test that isn’t just a quiz: a made-up market replays day by day and **pauses when it’s your move** — buy, sell, set a stop, spot a level. You get a score and a trophy at the end.' },
  { id: 'missions', title: 'Missions', keys: ['mission', 'missions', 'task in trade room', 'red dot on trade'], text: 'Some lesson steps are **missions** you do in the Trade room with your $100 — like buying a slice of Bitcoin or setting a stop. A small dot on the Trade button means a mission is waiting.' },
  { id: 'scenes-help', title: 'Tapping the pictures', keys: ['tap the picture', 'picture', 'scene', 'tap the buyers', 'interactive', 'what can i tap'], text: 'Many lesson pictures react when you **tap** things in them — add buyers or sellers, flip a candle, move a stop. A yellow hint at the top of the picture says what to tap.' },
  { id: 'chips', title: 'Asking Wick', keys: ['quiz me', 'explain the chart', 'what can i ask', 'what can you do', 'what do you do', 'how do i ask', 'buttons above', 'help'], text: 'Ask me anything about trading or this app in the box at the bottom. The buttons above it are shortcuts: **Quiz me** asks you a question from a lesson you’ve done, **Explain the chart** describes the chart on screen.' },
  { id: 'keys', title: 'Keyboard shortcuts', keys: ['keyboard', 'shortcut', 'shortcuts', 'keys'], text: 'Shortcuts: **M** mutes sounds, **Space** pauses or plays the market, **→** goes to the next step when it’s ready.' },
  { id: 'saving', title: 'Saving progress', keys: ['save', 'saved', 'progress saved', 'lose my progress', 'come back later'], text: 'Your progress saves by itself in this browser. Come back any time and pick up where you left off — just use the same browser.' },
  { id: 'next-step', title: 'Finishing a lesson', keys: ['next button', 'light the candle', 'finish lesson', 'how do i go next', 'next step', 'cant go next', 'next is grey'], text: 'Press **Next** when a step is done — on a quiz, pick the right answer; on a board, reach the goal in the banner. On the last step the button says **Light the candle**, and the lesson lights up in your candles.' },
]

// ───────── words ─────────
const STOP = new Set(
  'a an the is are was were be been to of and or in on at for with what whats how why when who which do does did i me my you your it its this that these those can could should would will about explain tell mean means meaning define like im please just so if than then there their them they we our us get got have has had am not no yes some any much many very really also into out by from as up down'.split(' '),
)
// Directions matter for meaning, so these stay even though they're short.
const KEEP = new Set(['up', 'down', 'not', 'no'])
// Filler that says nothing about the topic.
const FILLER = new Set(
  'wat wats wut pls plz u ur r before using use want wanna need know think thing things stuff ok okay lot lots today now someone something anything everything ever still even maybe actually kinda gonna please hey hi tell show give let'.split(' '),
)
/** Everyday words that are never typos of trading words. */
const COMMON = new Set(
  'weather song songs sing singing music movie movies game games play cat cats dog dogs food eat pizza school home house car friend friends love happy sad tomorrow yesterday night morning hello world color colour orange blue banana apple phone football soccer team won win weekend birthday party funny joke story book read water rain sun moon star sky tree animal'.split(' '),
)

/** Words that mean the same thing to a learner. */
const SYN: Record<string, string> = {
  share: 'stock', shares: 'stock', equity: 'stock', equities: 'stock', stocks: 'stock',
  coin: 'crypto', coins: 'crypto', token: 'crypto', tokens: 'crypto', cryptocurrency: 'crypto', cryptocurrencies: 'crypto',
  btc: 'bitcoin', eth: 'ethereum', ether: 'ethereum', sol: 'solana',
  stoploss: 'stop', sl: 'stop', tp: 'takeprofit', takeprofit: 'takeprofit',
  ma: 'average', sma: 'average', ema: 'average', averages: 'average',
  rise: 'up', rises: 'up', rising: 'up', climb: 'up', grows: 'up', increase: 'up', higher: 'up', pump: 'up',
  fall: 'down', falls: 'down', falling: 'down', drop: 'down', drops: 'down', crash: 'down', decrease: 'down', lower: 'down', dump: 'down',
  cost: 'price', costs: 'price', worth: 'price', value: 'price',
  profit: 'profit', profits: 'profit', gain: 'profit', gains: 'profit', win: 'profit',
  loss: 'loss', losses: 'loss', lose: 'loss', losing: 'loss',
  candlestick: 'candle', candlesticks: 'candle', candles: 'candle', bar: 'candle',
  shadow: 'wick', shadows: 'wick', wicks: 'wick',
  company: 'company', companies: 'company', business: 'company', firm: 'company',
  money: 'money', cash: 'money', dollars: 'money', dollar: 'money',
  safe: 'safe', safer: 'safe', safety: 'safe', protect: 'safe', protection: 'safe',
  risky: 'risk', risks: 'risk', dangerous: 'risk', danger: 'risk',
  diversify: 'diversify', diversification: 'diversify', diversified: 'diversify',
  hodl: 'hold', holding: 'hold', keep: 'hold',
  kids: 'beginner', kid: 'beginner', newbie: 'beginner', simple: 'beginner',
  half: 'fraction', quarter: 'fraction', fractional: 'fraction', fractions: 'fraction', portion: 'fraction',
  change: 'move', changes: 'move', moves: 'move', moving: 'move', movement: 'move',
}

/** Tokens so common they say little on their own. */
const GENERIC = new Set(['stock', 'crypto', 'bitcoin', 'price', 'money', 'buy', 'sell', 'trade', 'market', 'company', 'up', 'down', 'move'])

/** A very small stemmer: buys → buy, trading → trade, prices → price. */
function stem(w: string) {
  if (w.length <= 3) return w
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('ing') && w.length > 5) {
    const b = w.slice(0, -3)
    return /(.)\1$/.test(b) ? b.slice(0, -1) : b.endsWith('at') || b.endsWith('ad') || b.endsWith('ic') || b.endsWith('ov') ? b + 'e' : b
  }
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2)
  if (w.endsWith('es') && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2)
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) return w.slice(0, -1)
  return w
}

const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/\*\*/g, '')
    .replace(/[’']/g, '')
    .replace(/stop[- ]loss/g, 'stoploss')
    .replace(/take[- ]profit/g, 'takeprofit')
    .replace(/[^a-z0-9%$ ]/g, ' ')

/** Words of a text, normalised. */
export function tokens(s: string, keepStop = false): string[] {
  const out: string[] = []
  for (const raw of clean(s).split(/\s+/)) {
    if (!raw) continue
    if (!keepStop && ((STOP.has(raw) && !KEEP.has(raw)) || FILLER.has(raw))) continue
    const w = SYN[raw] ?? raw
    out.push(SYN[stem(w)] ?? stem(w))
  }
  return out
}

/** Everyday ways of asking about a card's idea, learned from the test questions. */
const EXTRA: Record<string, string[]> = {
  'word:supply and demand': ['why do prices change', 'prices change', 'price change', 'what makes a price', 'why do prices', 'price move', 'makes prices move'],
  'word:fractional shares': ['half a share', 'part of a share', 'only have 10 dollars', 'small amount', 'cant afford', 'too expensive', 'piece of a share'],
  'word:bid and ask': ['buy price', 'sell price', 'buy price higher', 'two prices', 'price to buy', 'price to sell'],
  'word:market hours': ['at night', 'weekend', 'open', 'closed', 'all day', 'crypto at night', 'when can i trade'],
  'word:wick': ['line sticking out', 'thin line', 'line on top', 'line below', 'stick', 'tail', 'lines above and below'],
  'word:candlestick': ['read a candle', 'green candle', 'red candle', 'candle colors', 'one candle'],
  'word:trend': ['long term', 'going up long term', 'big direction', 'overall direction', 'which way'],
  'word:stop-loss': ['protect myself', 'losing too much', 'limit my loss', 'stop my losses', 'seatbelt', 'sell if it drops'],
  'word:take-profit': ['sell automatically when', 'lock in profit', 'when i make money', 'sell at my target', 'cash out at'],
  'word:diversification': ['all my money in one', 'one stock', 'one coin', 'all eggs', 'one basket', 'spread my money'],
  'word:dollar-cost averaging': ['each month', 'every month', 'a little each', 'all at once', 'lump sum', 'every week', 'regularly'],
  'word:backtesting': ['backtest', 'test a strategy', 'test my rules'],
  'word:leverage': ['margin', 'borrowed money', 'liquidated', 'liquidation', '10x', '100x'],
  'word:position size': ['how much to invest', 'how much should i invest', 'how much per trade', 'bet size', 'how much to buy'],
  'idea:hype': ['tiktok', 'youtube', 'reddit', 'influencer', 'tips', 'hot tip', 'social media', 'guru', 'trust online', 'twitter'],
  'word:revenge trading': ['win it back', 'get it back', 'angry', 'make it back', 'after a loss'],
  'word:scam': ['send my coins', 'promising double', 'guaranteed', 'too good to be true', 'giveaway'],
  'idea:real-money': ['before real money', 'using real money', 'ready for real', 'real money', 'trade for real', 'real broker', 'real account'],
}

// ───────── the cards ─────────
function buildCards(): Card[] {
  const cards: Card[] = []
  for (const w of GLOSSARY) cards.push({ id: `word:${w.t.toLowerCase()}`, kind: 'word', title: w.t, text: w.d, lesson: w.l, keys: [w.t, ...w.a], word: w })
  for (const c of CONCEPTS) {
    cards.push({ id: `idea:${c.id}`, kind: 'idea', title: c.name, text: `${c.remind} ${c.retell}`, lesson: c.lesson, keys: [c.name] })
    c.checks.forEach((k, i) => cards.push({ id: `idea:${c.id}:q${i}`, kind: 'quiz', title: c.name, text: `${k.q} ${k.why}`, lesson: c.lesson, keys: [] }))
  }
  for (const l of LESSONS) {
    if (l.test) continue
    l.steps.forEach((st, i) => {
      if (st.kind === 'say') cards.push({ id: `step:${l.id}:${i}`, kind: 'step', title: l.title, text: st.text + (st.pro ? ` ${st.pro}` : ''), lesson: l.id, keys: i === 0 ? [l.title, l.sum] : [] })
      else if (st.kind === 'quiz') cards.push({ id: `step:${l.id}:${i}`, kind: 'quiz', title: l.title, text: `${st.q} ${st.options[st.answer]}. ${st.why}`, lesson: l.id, keys: [] })
    })
  }
  for (const a of ASSETS) cards.push({ id: `asset:${a.id}`, kind: 'asset', title: a.name, text: `${a.name} (${a.id}): ${a.kid}`, keys: [a.name, a.id] })
  for (const h of HELP) cards.push({ id: `help:${h.id}`, kind: 'help', title: h.title, text: h.text, keys: h.keys })
  for (const c of cards) if (EXTRA[c.id]) c.keys = [...c.keys, ...EXTRA[c.id]]
  return cards
}

// ───────── the index ─────────
interface Doc {
  card: Card
  tf: Map<string, number>
  len: number
  keyTokens: Set<string>
  phrases: string[]
}
let docs: Doc[] | null = null
let df = new Map<string, number>()
let vocab: string[] = []
let avgLen = 1
/** Words that name things Candle teaches (from titles and keys, not from examples). */
let DOMAIN = new Set<string>()

function index() {
  if (docs) return docs
  const cards = buildCards()
  docs = cards.map((card) => {
    const tf = new Map<string, number>()
    const add = (ts: string[], wgt: number) => ts.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + wgt))
    const keyTokens = new Set(card.keys.flatMap((k) => tokens(k)))
    add(tokens(card.title), 3)
    add([...keyTokens], 3)
    add(tokens(card.text), 1)
    let len = 0
    tf.forEach((v) => (len += v))
    return { card, tf, len, keyTokens, phrases: card.keys.map((k) => ` ${clean(k).replace(/\s+/g, ' ').trim()} `).filter((p) => p.length > 4) }
  })
  df = new Map()
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1)
  vocab = [...df.keys()]
  DOMAIN = new Set(docs.flatMap((d) => [...d.keyTokens, ...tokens(d.card.title)]))
  avgLen = docs.reduce((s, d) => s + d.len, 0) / docs.length
  return docs
}

/** Edit distance, stopping early once it's clearly too far. */
function near(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    let rowMin = prev[0]
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      // Swapped neighbours ("candel") count as one slip.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) prev[j] = Math.min(prev[j], diag)
      diag = tmp
      rowMin = Math.min(rowMin, prev[j])
    }
    if (rowMin > max) return false
  }
  return prev[b.length] <= max
}

/** Fix small typos: "candel" → "candle", "stok" → "stock". */
function correct(t: string) {
  if (df.has(t) || t.length < 4 || /\d/.test(t) || COMMON.has(t)) return t
  const max = t.length >= 7 ? 2 : 1
  let best = t
  let bestD = max + 1
  let bestDf = 0
  for (const v of vocab) {
    for (let d = 1; d <= Math.min(max, bestD); d++) {
      if (!near(t, v, d)) continue
      const f = df.get(v) ?? 0
      if (d < bestD || f > bestDf) ((best = v), (bestD = d), (bestDf = f))
      break
    }
  }
  if (best !== t) return best
  // Long words that the cards only use under another name ("diversification" → diversify).
  for (const k of Object.keys(SYN)) if (k.length >= 6 && near(t, k, max)) return SYN[k]
  return t
}

export interface Hit {
  card: Card
  score: number
  /** How much of the question this card explains (0–1). */
  cover: number
  /** A whole phrase from the card matched the question. */
  phrase: boolean
  /** The question shares a real trading or app word with the card (not just a word from an example). */
  domain: boolean
}

/** The cards that best answer a question. `lesson` is the lesson you're in, if any. */
export function search(question: string, lesson?: string, limit = 5): Hit[] {
  const ds = index()
  const q = tokens(question).map(correct)
  const qset = [...new Set(q)]
  const phrase = ` ${clean(question).replace(/\s+/g, ' ').trim()} `
  const N = ds.length
  const k1 = 1.4
  const b = 0.7
  const howTo = /\b(how (do|can|to) i|where (is|do|are)|why (is|cant|can't)|what does the .* button|what is the .* (strip|button)|what does .* do|what is .* for|in (this|the) app)\b/i.test(question)
  const idfOf = (t: string) => Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5)) * (GENERIC.has(t) ? 0.45 : 1)
  const qInfo = qset.reduce((sum, t) => sum + idfOf(t), 0) || 1
  const out: Hit[] = []
  for (const d of ds) {
    let s = 0
    let matched = 0
    let info = 0
    let domain = false
    for (const t of qset) {
      const f = d.tf.get(t)
      if (!f) continue
      matched++
      const idf = idfOf(t)
      info += idf
      if (DOMAIN.has(t)) domain = true
      s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avgLen)))
      if (d.keyTokens.has(t)) s += idf * 0.6
    }
    // Whole phrases ("stop loss", "half a share") count for a lot.
    let phraseHit = false
    for (const p of d.phrases)
      if (phrase.includes(p)) {
        s += 6 + p.length * 0.2
        phraseHit = true
      }
    if (!matched && !phraseHit) continue
    // More of the question covered is better.
    if (qset.length) s *= 0.6 + 0.4 * (matched / qset.length)
    if (d.card.kind === 'word' || d.card.kind === 'idea') s *= howTo ? 1 : 1.25
    if (d.card.kind === 'help') s *= howTo && (phraseHit || matched >= 2) ? 2 : 0.85
    if (lesson && d.card.lesson === lesson) s *= 1.35
    out.push({ card: d.card, score: s, cover: info / qInfo, phrase: phraseHit, domain })
  }
  out.sort((x, y) => y.score - x.score)
  return out.slice(0, limit)
}

/** The lesson's own explanation cards, in order (for "tell me more"). */
export function cardsFor(lesson: string): Card[] {
  const all = index().map((d) => d.card).filter((c) => c.lesson === lesson)
  // The lesson's own explanations first, in order; then its practice questions.
  return [...all.filter((c) => c.kind === 'step'), ...all.filter((c) => c.kind === 'quiz')]
}

/** For checking the brain while developing. */
export const knowledgeSize = () => index().length
