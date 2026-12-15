// Wick checks what you think: "so buyers push the price up, right?" He looks at
// each part of what you said, says which parts are right, and fixes the rest.

export interface Verdict {
  ok: boolean
  /** What to say about this part. */
  say: string
}

const BUY = /\b(buy|buys|buying|bought|buyer|buyers|demand|want(s)? (it|to buy|to own)|purchas\w*|bulls?)\b/
const SELL = /\b(sell|sells|selling|sold|seller|sellers|supply|dump\w*|want(s)? to (sell|get rid)|bears?)\b/
const UP = /\b(up|rise|rises|rising|rose|higher|increase\w*|grow\w*|climb\w*|go(es)? high|jump\w*|pump\w*|more expensive|gain\w*)\b/
const DOWN = /\b(down|fall|falls|falling|fell|lower|decrease\w*|drop\w*|sink\w*|crash\w*|cheaper|less expensive|go(es)? low|lose\w* value)\b/
const NOT = /\b(not|never|doesn'?t|don'?t|won'?t|isn'?t|no longer)\b/

/** Splits what you said into its parts ("…and…", "…but…"). */
function parts(q: string) {
  return q
    .split(/\b(?:and|but|while|whereas|then|also)\b|[,;]/)
    .map((p) => p.trim())
    .filter((p) => p.split(' ').length >= 3)
}

/** Buying pushes prices up, selling pushes them down. */
function supplyDemand(q: string): Verdict[] | null {
  if (!/(price|prices|value|cost|worth|go(es)? (up|down)|rise|fall)/.test(q)) return null
  const out: Verdict[] = []
  for (const p of parts(q)) {
    let buy = BUY.test(p)
    let sell = SELL.test(p)
    // "more buyers than sellers" / "fewer sellers than buyers": one side wins.
    if (buy && sell) {
      if (/\b(more|lots more|many more)\s+(\w+\s+)?(buy\w*|demand|bulls?)\s+than\b|\b(fewer|less)\s+(\w+\s+)?(sell\w*|supply)\s+than\b/.test(p)) sell = false
      else if (/\b(more|lots more|many more)\s+(\w+\s+)?(sell\w*|supply|bears?)\s+than\b|\b(fewer|less)\s+(\w+\s+)?(buy\w*|demand)\s+than\b/.test(p)) buy = false
    }
    let up = UP.test(p.replace(/\b(sell|buy|give|pick|set) up\b/g, ''))
    let down = DOWN.test(p)
    if (buy === sell || up === down) continue
    if (NOT.test(p)) [up, down] = [down, up]
    const ok = buy ? up : down
    if (buy)
      out.push({
        ok,
        say: ok
          ? 'When more people want to **buy**, the price goes **up** — buyers have to offer more to get one.'
          : 'More people wanting to **buy** doesn’t push the price down — it pushes it **up**. It’s more people wanting to **sell** that pushes the price **down**.',
      })
    else
      out.push({
        ok,
        say: ok
          ? 'When more people want to **sell**, the price goes **down** — sellers have to accept less to find a buyer.'
          : 'More people wanting to **sell** doesn’t push the price up — it pushes it **down**. It’s more **buyers** that push the price **up**.',
      })
  }
  return out.length ? out : null
}

interface Rule {
  topic: RegExp
  checks: { re: RegExp; ok: boolean; say: string }[]
}

/** Other ideas Wick can check. */
const RULES: Rule[] = [
  {
    topic: /stop[- ]?loss|safety stop|\bstop\b/,
    checks: [
      { re: /(price|it) (goes|go|is going|gets) (up|higher)|(rise|rises|climb)/, ok: false, say: 'A **stop-loss** sells when the price **falls** to your level — not when it rises. It’s your seatbelt for losses.' },
      { re: /(fall|falls|drop|drops|down|lower)/, ok: true, say: 'Yes — a **stop-loss** sells automatically when the price **falls** to the level you picked, so a small loss can’t grow.' },
      { re: /(always|guarantee\w*|exact(ly)?)/, ok: false, say: 'Careful: a stop-loss isn’t a guarantee. If the price **jumps past** it (a gap), it can sell a bit lower than you set.' },
    ],
  },
  {
    topic: /take[- ]?profit/,
    checks: [
      { re: /(fall|falls|drop|drops|down|lower)/, ok: false, say: 'A **take-profit** sells when the price **rises** to your target — that’s how it locks in a gain.' },
      { re: /(rise|rises|up|higher|target)/, ok: true, say: 'Yes — a **take-profit** sells when the price **rises** to your target, locking in the gain.' },
    ],
  },
  {
    topic: /leverage|borrow/,
    checks: [
      { re: /(safe|safer|less risk|lower risk|protect|smaller loss)/, ok: false, say: '**Leverage** isn’t safer — it makes losses **bigger** too. At 10×, a 10% drop can wipe out everything.' },
      { re: /(bigger|more|multipl\w*|amplif\w*).*(loss|losses|risk)|(loss|losses|risk).*(bigger|more|grow)/, ok: true, say: 'Exactly — **leverage** makes losses bigger, not just wins.' },
      { re: /(bigger|more|multipl\w*).*(win|wins|gain|gains|profit)/, ok: true, say: 'Yes, leverage makes **wins** bigger — and **losses** bigger by the same amount.' },
    ],
  },
  {
    topic: /divers\w*|spread (out|it)|eggs?|basket|index fund/,
    checks: [
      { re: /(more|increase\w*|raise\w*|higher).*(risk)/, ok: false, say: '**Spreading out** lowers your risk — one bad company can’t ruin everything.' },
      { re: /(less|lower|reduce\w*|smaller|safer).*(risk)|risk.*(less|lower)/, ok: true, say: 'Yes — **spreading out** lowers your risk, because one bad egg can’t sink the whole basket.' },
      { re: /(never lose|can'?t lose|no risk|guarantee\w*)/, ok: false, say: 'Spreading out lowers risk, but it can’t remove it — when the whole market falls, most baskets fall too.' },
    ],
  },
  {
    topic: /volatil\w*|swing|stormy|calm/,
    checks: [
      { re: /(safe|stable|steady|calm)/, ok: false, say: 'High **volatility** means **big, wild swings** — the opposite of steady.' },
      { re: /(big|wild|large|crazy|lots of).*(swing|move|jump)/, ok: true, say: 'Yes — high **volatility** means big, wild swings up and down.' },
    ],
  },
  {
    topic: /\brsi\b/,
    checks: [
      { re: /(above|over) ?70.*(oversold|cheap|cold)|(below|under) ?30.*(overbought|hot)/, ok: false, say: 'Flip those: **above 70** is “too hot” (overbought), **below 30** is “too cold” (oversold).' },
      { re: /(above|over) ?70.*(overbought|hot)|(below|under) ?30.*(oversold|cold)/, ok: true, say: 'Right — above 70 is “too hot”, below 30 is “too cold”. It’s a hint, not a promise.' },
    ],
  },
  {
    topic: /limit order|market order/,
    checks: [
      { re: /limit order.*(right away|immediately|instantly|now)/, ok: false, say: 'A **limit order** waits for your price (or better). The one that buys right away is a **market order**.' },
      { re: /market order.*(wait|my price|your price)/, ok: false, say: 'A **market order** buys **now** at whatever the price is. Waiting for your price is a **limit order**.' },
      { re: /limit order.*(wait|my price|your price|or better)/, ok: true, say: 'Yes — a **limit order** waits for your price or better.' },
      { re: /market order.*(now|right away|immediately|instantly)/, ok: true, say: 'Yes — a **market order** buys right away, at the current price.' },
    ],
  },
]

/** Looks for things you claimed and checks them. Null when there's nothing to check. */
export function checkClaims(q: string): Verdict[] | null {
  // A specific idea (stop-loss, leverage…) comes before the general buy/sell rule.
  for (const r of RULES) {
    if (!r.topic.test(q)) continue
    const hit = r.checks.find((c) => c.re.test(q))
    if (hit) return [{ ok: hit.ok, say: hit.say }]
  }
  return supplyDemand(q)
}

/** Does this sound like "is this right?" rather than "what is…?" */
export const soundsLikeCheck = (q: string) =>
  /\b(right|correct|true|isn'?t it|is it|am i right|does that mean|so if|so when|so the|so more|so less|that means|means|i think|is that how|is that why|which means|meaning that|if .* then|if .* the price)\b/.test(q) ||
  /^so\b/.test(q) ||
  /(when|if) .*(go(es)? (up|down)|rise|fall)/.test(q)

/** Wick's reply to what you claimed. */
export function verdictText(v: Verdict[]): string {
  const good = v.filter((x) => x.ok).length
  const bad = v.length - good
  const head = bad === 0 ? (v.length > 1 ? 'Yes, all of that is right! 🎉' : 'Yes, that’s right! 🎉') : good === 0 ? 'Not quite — let’s fix it.' : 'Half right!'
  const lines = v.map((x) => `${x.ok ? '✅' : '❌'} ${x.say}`)
  // Same side twice with opposite results usually means a slip of the word.
  const slip = bad > 0 && good > 0 && v.some((x) => !x.ok && /\*\*buy\*\* doesn’t push/.test(x.say)) ? ' (Did you mean **sell** in that part?)' : ''
  return `${head} ${lines.join(' ')}${slip}`
}
