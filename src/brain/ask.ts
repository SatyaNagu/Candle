// Wick's offline brain: answers questions from the word book, the lessons
// and what is happening in your own practice pocket. No internet needed.
import type { Store, Mood } from '../engine/store'
import { GLOSSARY, type Word } from './glossary'
import { CONCEPTS } from './concepts'
import { checkClaims, soundsLikeCheck, verdictText } from './check'
import { cardsFor, search, type Card } from './knowledge'
import { ASSETS, ASSET } from '../engine/assets'
import { LESSONS, lessonById } from '../lessons'
import { usd, pct, price } from '../engine/format'

export interface Reply {
  text: string
  links?: { label: string; lesson?: string; ask?: string }[]
  mood?: Mood
  /** A picture that goes with the answer: 'stock', 'bitcoin', 'asset:<id>' or 'scene:<idea>'. */
  pic?: { id: string; caption: string }
}

const PICS: Record<string, { id: string; caption: string }> = {
  Stock: { id: 'stock', caption: 'A share of a company' },
  Bitcoin: { id: 'bitcoin', caption: 'Only 21 million will ever exist' },
  Crypto: { id: 'bitcoin', caption: 'Digital money, no bank in charge' },
}

/** The picture for a word: a special one, or the sketch of the idea it belongs to. */
function picFor(word: Word): Reply['pic'] {
  if (PICS[word.t]) return PICS[word.t]
  const c = CONCEPTS.find((k) => k.lesson === word.l)
  return c ? { id: `scene:${c.id}`, caption: word.t } : undefined
}

const SCENE_IDS = new Set(CONCEPTS.map((c) => c.id))

/** The idea you're learning right now, if you're in a lesson. */
function currentIdea(s: Store) {
  const rs = s.runStep
  if (!s.run || !rs) return null
  const id = rs.detour ?? rs.step.concept
  return CONCEPTS.find((c) => c.id === id) ?? CONCEPTS.find((c) => c.lesson === s.run!.id) ?? null
}

/** What you were just talking about, so follow-ups like "tell me more" and "why?" make sense. */
let topic: { lesson?: string; concept?: string; shown: string[] } | null = null
function setTopic(lesson?: string, concept?: string, cardId?: string) {
  topic = { lesson, concept: concept ?? CONCEPTS.find((c) => c.lesson === lesson)?.id, shown: cardId ? [cardId] : [] }
}

/** Turns the best card into Wick's answer. */
function replyFor(card: Card, s: Store, q: string): Reply {
  setTopic(card.lesson, card.kind === 'idea' ? card.id.slice(5).split(':')[0] : undefined, card.id)
  const link = card.lesson && card.lesson !== s.run?.id ? lessonLink(card.lesson) : undefined
  if (card.kind === 'word' && card.word) return { text: card.word.d, links: link, mood: 'happy', pic: picFor(card.word) }
  if (card.kind === 'idea') {
    const c = CONCEPTS.find((k) => `idea:${k.id}` === card.id)!
    return { text: /\bwhy\b|example|explain/.test(q) ? `${c.remind} ${c.retell}` : c.remind, links: link, mood: 'happy', pic: { id: `scene:${c.id}`, caption: c.name } }
  }
  if (card.kind === 'help') return { text: card.text, mood: 'happy' }
  if (card.kind === 'asset') return { text: card.text, mood: 'happy', pic: { id: card.id, caption: card.title } }
  return { text: `From “${card.title}”: ${card.text}`, links: link, mood: 'happy' }
}

/** One quiz question from a lesson you've done, with its answers as buttons. */
function quizMe(s: Store): Reply {
  const done = LESSONS.filter((l) => s.lessons[l.id]?.done)
  const pool = (done.length ? done : LESSONS.slice(0, 2)).flatMap((l) =>
    l.steps.map((st, i) => ({ l, st, i })).filter((x) => x.st.kind === 'quiz'),
  )
  const pick = pool[Math.floor(Math.random() * pool.length)]
  if (!pick || pick.st.kind !== 'quiz') return { text: 'Finish your first lesson and I’ll have questions for you!', mood: 'happy' }
  const order = pick.st.options.map((_, k) => k).sort(() => Math.random() - 0.5)
  return {
    text: `Quick question from “${pick.l.title}”: ${pick.st.q}`,
    links: order.map((k) => ({ label: (pick.st as { options: string[] }).options[k], ask: `__quiz:${pick.l.id}:${pick.i}:${k}` })),
    mood: 'excited',
  }
}

/** What the chart on screen shows, in plain words. */
function explainChart(s: Store): Reply {
  const id = s.ui.asset
  const a = ASSET[id]
  const c = s.market.candles(id).slice(-Math.max(20, Math.round(s.ui.zoom)))
  if (c.length < 2) return { text: `This is ${a.name}. Give the market a moment to draw some history.`, mood: 'thinking' }
  const first = c[0].o
  const last = c[c.length - 1].c
  const hi = Math.max(...c.map((x) => x.h))
  const lo = Math.min(...c.map((x) => x.l))
  const ch = last / first - 1
  const dir = ch > 0.03 ? 'climbed' : ch < -0.03 ? 'slid down' : 'mostly wandered sideways'
  return {
    text:
      `This is **${a.name}** over the last ${c.length} days. It ${dir}: from ${price(first)} to ${price(last)} (${pct(ch)}). ` +
      `The highest it got was ${price(hi)} and the lowest ${price(lo)}. The line is the price; the glowing dot at the end is the price right now, and the label on the right shows it. Green means up today, red means down.`,
    links: [
      { label: 'What is a trend?', ask: 'What is a trend?' },
      { label: 'What are fees?', ask: 'What are fees?' },
    ],
    mood: 'happy',
  }
}


const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9%&/:+.' -]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()


function has(q: string, phrase: string) {
  const p = phrase.toLowerCase()
  if (p.length <= 3) return new RegExp(`(^|[^a-z0-9])${p.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}($|[^a-z0-9])`).test(q)
  return q.includes(p)
}

/** Words so common they say little about what you mean. */
const GENERIC = new Set(['share', 'shares', 'stock', 'stocks', 'coin', 'coins', 'price', 'prices', 'buy', 'sell', 'trade', 'trading', 'trader', 'money', 'market', 'crypto', 'token', 'tokens', 'return', 'gain', 'gains'])

function findWord(q: string, lesson?: string): Word | null {
  let best: Word | null = null
  let bestScore = 0
  for (const w of GLOSSARY) {
    for (const alias of [w.t.toLowerCase(), ...w.a]) {
      if (has(q, alias)) {
        let score = alias.length * 2 + (alias === w.t.toLowerCase() ? 1 : 0)
        if (GENERIC.has(alias)) score *= 0.35
        // What you're learning right now is most likely what you mean.
        if (lesson && w.l === lesson) score += 12
        if (score > bestScore) {
          best = w
          bestScore = score
        }
      }
    }
  }
  return best
}

function lessonLink(id?: string) {
  if (!id) return []
  const l = lessonById(id)
  return l ? [{ label: `Lesson: ${l.title}`, lesson: id }] : []
}

const JOKES = [
  'Why did the candle go to school? To get a little brighter! 🕯️',
  'Why don\'t bears play cards in the stock market? Too many red candles! 🐻',
  'What did the stock say to the chart? "Stop following me around!" 📈',
  'Why was the crypto so calm? It had a lot of chain-ce to relax. ⛓️',
  'I tried to make a joke about stop-losses… but I cut it short. 🛡️',
]

export function answer(s: Store, raw: string): Reply {
  const q = norm(raw)
  const m = s.market
  const b = s.broker

  if (/^(hi|hello|hey|yo|hola|sup|good (morning|evening|afternoon))\b/.test(q))
    return {
      text: 'Hi there! 👋 I\'m Wick. Ask me about any trading word, how your pocket is doing, or what to learn next.',
      links: [
        { label: 'How am I doing?', ask: 'How am I doing?' },
        { label: 'What is a stop-loss?', ask: 'What is a stop-loss?' },
        { label: 'What next?', ask: 'What should I learn next?' },
      ],
      mood: 'excited',
    }
  if (/^(quiz me|test me|ask me (a|something)|quiz)\b/.test(q)) return quizMe(s)
  if (/(explain|walk me through|what am i looking at|tour).*(chart|this)|^explain the chart|quick tour/.test(q)) return explainChart(s)
  // "So buyers push it up, right?" — check what you think.
  if (soundsLikeCheck(q)) {
    const v = checkClaims(q)
    if (v) {
      const sd = v.some((x) => /\*\*(buy|sell)\*\*/.test(x.say))
      if (sd) setTopic('b4', 'supply-demand')
      return {
        text: verdictText(v),
        mood: v.every((x) => x.ok) ? 'excited' : 'thinking',
        pic: sd ? { id: 'scene:supply-demand', caption: 'More buyers → up · more sellers → down' } : undefined,
      }
    }
  }
  // Why buyers "pay more" and sellers "accept less": the auction behind every price.
  if (/(accept less|accept more|offer more|pay more|bid (more|higher)|lower (their|the) price|raise (their|the) price|have to (pay|accept|offer))/.test(q))
    return {
      text:
        'Think of an auction. 🍋 If 10 people want the last cup of lemonade, they **outbid** each other — someone offers more, and the price climbs. That’s “buyers have to offer more”. ' +
        'Now flip it: 10 sellers each have a cup but only 1 person wants one. Each seller **lowers** their price so they’re the one who sells — that’s “sellers have to accept less”, and the price falls. ' +
        'A stock or coin price is just the latest deal between the most eager buyer and the most eager seller.',
      mood: 'happy',
      pic: { id: 'scene:supply-demand', caption: 'Buyers outbid · sellers undercut' },
    }
  // "I don't get it" — say the idea you're on a different way.
  const here = currentIdea(s) ?? (topic?.concept ? (CONCEPTS.find((c) => c.id === topic!.concept) ?? null) : null)
  // Follow-ups about what we were just discussing.
  if (topic && /^(tell me more|go on|continue|keep going|what else|more please|and then|say more|anything else)\b|^more$/.test(q)) {
    const t = topic
    const next = t.lesson ? cardsFor(t.lesson).find((c) => !t.shown.includes(c.id)) : undefined
    if (next) {
      t.shown.push(next.id)
      return { text: `More about “${next.title}”: ${next.text}`, mood: 'happy', links: next.lesson && next.lesson !== s.run?.id ? lessonLink(next.lesson) : undefined }
    }
    if (t.lesson) return { text: 'That’s everything I know about this one! The lesson has the hands-on part.', links: lessonLink(t.lesson), mood: 'happy' }
  }
  if (here && !s.run && /^(why|but why|how come|why is that|why does that happen|why does it)$/.test(q))
    return { text: `Because… ${here.retell}`, mood: 'happy', pic: SCENE_IDS.has(here.id) ? { id: `scene:${here.id}`, caption: here.name } : undefined }
  if (here && /(don'?t (get|understand)|not sure i (get|understand)|confus|explain (it )?(again|differently|simpler|another way)|another way|simpler|what do you mean|i'?m lost|huh\b|example|for instance|like what)/.test(q))
    return {
      text: /example|instance|like what/.test(q) ? `Here’s an example: ${here.retell}` : `Let me say it another way. ${here.retell}`,
      mood: 'happy',
      pic: SCENE_IDS.has(here.id) ? { id: `scene:${here.id}`, caption: here.name } : undefined,
    }
  if (/\b(thanks|thank you|thx|ty)\b/.test(q)) return { text: 'Anytime! Keep that flame going. 🔥', mood: 'happy' }
  if (/\b(joke|funny|laugh)\b/.test(q)) return { text: JOKES[Math.floor(Math.random() * JOKES.length)], mood: 'excited' }
  if (/\b(who are you|your name|what are you|are you (an |a )?(ai|robot|bot))\b/.test(q))
    return {
      text: 'I\'m Wick, a tiny flame who teaches trading. I live right here in Candle, on your computer — I don\'t need the internet. On a chart, a "wick" is the thin line that shows how far the price stretched. That\'s me!',
      mood: 'happy',
    }

  if (/(how am i doing|how('s| is) my|my (pocket|portfolio|money|account|balance)|how much (money )?(do )?i have|am i (winning|losing|up|down))/.test(q)) {
    const eq = b.equity(m)
    const ch = eq / 100 - 1
    const holdings = Object.keys(b.holdings)
    const parts = holdings.map((id) => {
      const h = b.holdings[id]
      const v = b.value(m, id)
      return `${id} ${usd(v)} (${pct(v / h.cost - 1, 1)})`
    })
    const lit = s.litCount()
    return {
      text:
        `Your $100 is now ${usd(eq)} — that's ${pct(ch)}. ` +
        (holdings.length ? `You hold ${parts.join(', ')}, plus ${usd(b.cash)} cash. ` : `It's all cash right now (${usd(b.cash)}). `) +
        `You've lit ${lit} of ${LESSONS.length} candles (${Math.round(s.overall() * 100)}% mastered).` +
        (ch < -0.1 ? ' Down days are lessons too — check what happened in your journal.' : ''),
      links: [{ label: 'Open my journal', ask: '__journal' }],
      mood: ch >= 0 ? 'happy' : 'worried',
    }
  }

  if (/(weak|struggl|mistake|wrong|review|practice|what (do|did) i (miss|get wrong)|not good at|bad at)/.test(q)) {
    const list = s.weakList()
    if (!list.length)
      return { text: 'Nothing on my worry list right now! 🔥 Every idea you tried, you got. If you slip on something, I’ll bring it back later in a new way.', mood: 'proud' }
    return {
      text: `Here’s my worry list: ${list.map((w) => `**${w.concept.name}**`).join(', ')}. I’ll explain each one a new way in your next chapter and ask about it again in the chapter test — or practice them right now.`,
      links: [{ label: 'Practice them now', ask: '__review' }, ...list.slice(0, 2).map((w) => ({ label: `Lesson: ${lessonById(w.concept.lesson).title}`, lesson: w.concept.lesson }))],
      mood: 'thinking',
    }
  }

  if (/(what (should|do|can) i (learn|do|study) next|next lesson|what now|where (do|should) i start|what next)/.test(q)) {
    const plan = s.plan()
    const n = plan.lesson
    if (!n) return { text: 'You\'ve lit every candle! 🎓 You can retake any lesson to push it to 100%, or keep practising with your $100.', mood: 'proud' }
    if (plan.kind === 'improve')
      return {
        text: `The next chapter is locked until this one reaches 75% mastery. The quickest way up: retake "${n.title}" (it's at ${Math.round(s.lessonMastery(n.id) * 100)}%).`,
        links: [{ label: `Retake: ${n.title}`, lesson: n.id }],
        mood: 'thinking',
      }
    return { text: `Next up is "${n.title}" — ${n.sum}`, links: [{ label: `Start: ${n.title}`, lesson: n.id }], mood: 'excited' }
  }

  if (/(should i (buy|sell)|(is|are) .* (a )?good (buy|investment|coin|stock)|will .* go (up|down)|predict|prediction|when (to|should i) (buy|sell)|best (stock|coin|crypto)|what (should|to) i (buy|invest)|tip me|which (stock|coin))/.test(q))
    return {
      text:
        'Nobody knows what a price will do next — not me, not experts, not anyone online who sounds very sure. 🔮 Instead of guessing, make a plan: Why am I buying? Where will I sell if I\'m wrong (stop-loss)? Where will I take profit? How much can I afford to lose? (This is a practice app, not financial advice.)',
      links: [...lessonLink('s1'), ...lessonLink('r2')],
      mood: 'thinking',
    }

  if (/(how (do|can) i (buy|sell|trade|place)|buy button|where.*buy)/.test(q))
    return {
      text: 'Pick a stock or coin at the top of the chart. Then, in the trade box at the bottom-right of the chart, drag the dollar amount left or right (or tap it to type), and press Buy or Sell. Your $100 is pretend money, so experiment!',
      mood: 'happy',
    }

  if (/(speed|faster|slower|fast forward|time machine|skip|pause|how long|wait)/.test(q))
    return {
      text: 'Time in the practice market is sped up. The clock pill at the bottom-left of the chart sets the speed — from paused to a whole week each second. Stocks rest at night and on weekends, so "Skip to the open" jumps ahead to the next opening bell.',
      mood: 'happy',
    }

  if (/(reset|start over|more money|refill|out of money|lost everything|broke|top up)/.test(q))
    return {
      text: 'If your pocket runs low, open your journal (tap your pocket total at the top) and hold "Start fresh with $100". Your lessons and candles stay lit — only the pretend money resets.',
      links: [{ label: 'Open my journal', ask: '__journal' }],
      mood: 'happy',
    }

  if (/\b(is (this|it|that) (real|fake|pretend)|real or (fake|pretend)|fake money|pretend money|play money)\b/.test(q)) {
    const card = search('is this real money pretend')[0]?.card
    if (card) return { text: card.text, mood: 'happy' }
  }
  if (/(real money|real trading|real account|which (app|broker|exchange)|start (trading|investing) for real|ready for real)/.test(q))
    return {
      text: 'Before real money: finish practising here, start tiny, use a regulated broker or exchange, turn on two-factor login, and never invest money you need for rent, food or school. I can\'t recommend a specific company, but the last Tips lesson has a checklist.',
      links: lessonLink('t5'),
      mood: 'thinking',
    }

  const diff = q.match(/difference between (.+?) (and|vs|versus) (.+)/)
  if (diff) {
    const w1 = findWord(diff[1])
    const w2 = findWord(diff[3])
    if (w1 && w2 && w1 !== w2)
      return {
        text: `${w1.t}: ${w1.d}\n\n${w2.t}: ${w2.d}`,
        links: [...lessonLink(w1.l), ...lessonLink(w2.l)].slice(0, 2),
        mood: 'happy',
      }
  }

  for (const a of ASSETS) {
    if (has(q, a.id.toLowerCase()) || has(q, a.name.toLowerCase())) {
      const word = findWord(q)
      if (word && !['bitcoin', 'ethereum', 'altcoin', 'meme coin'].includes(word.t.toLowerCase()) && word.t !== a.name)
        break
      const quote = m.quote(a.id)
      const held = b.holdings[a.id]
      return {
        text:
          `${a.name} (${a.id}): ${a.kid} In the practice market it's at ${price(quote.price)}, ${pct(m.dayChange(a.id))} today.` +
          (held ? ` You own ${usd(b.value(m, a.id))} of it.` : '') +
          (a.kind === 'crypto' ? ' (Real coin name, pretend price.)' : ' (A made-up company for practice.)'),
        links: s.ui.mode === 'trade' && s.ui.asset === a.id ? undefined : [{ label: `Show ${a.id} chart`, ask: `__asset:${a.id}` }],
        mood: 'happy',
        pic: { id: `asset:${a.id}`, caption: a.short },
      }
    }
  }

  // Search everything Candle teaches for the best answer.
  const hits = search(raw, s.run?.id)
  // Only answer when enough of the question is really about this card.
  if (hits[0] && hits[0].score >= 2.5 && (hits[0].phrase || (hits[0].domain && hits[0].cover >= 0.5))) return replyFor(hits[0].card, s, q)

  if (here)
    return {
      text: `I’m not sure I caught that, so here’s the idea we’re on — **${here.name}**: ${here.remind} Ask me about any word in it, or say “explain it again”.`,
      links: [{ label: 'Explain it again', ask: 'Explain it again' }, { label: 'Give me an example', ask: 'Give me an example' }],
      mood: 'thinking',
    }
  const sample = ['What is a candle?', 'What is DCA?', 'How am I doing?']
  return {
    text: 'Hmm, my flame flickered 🔥 — I don\'t know that one yet. I know every trading word in the lessons, your pocket, and the practice market. Try one of these:',
    links: sample.map((x) => ({ label: x, ask: x })),
    mood: 'thinking',
  }
}

export { ASSET }
