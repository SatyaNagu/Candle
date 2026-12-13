import { useMemo, useState } from 'react'
import { KeyScene, MailScene } from './scenes2'
import { type BoardProps, useGoal, Frame } from './kit'

// Sorting games: one card at a time, two choices, instant feedback.
interface Card {
  t: string
  a: 0 | 1
  why: string
}
interface Deck {
  title: string
  left: string
  right: string
  cards: Card[]
}

const DECKS: Record<string, Deck> = {
  plan: {
    title: '🧭 Plan or feeling?',
    left: '📋 Plan',
    right: '💓 Feeling',
    cards: [
      { t: '“I buy at $40 because it bounced off the $39 floor twice.”', a: 0, why: 'A reason and a number — that’s a plan.' },
      { t: '“It’s going up so fast, I HAVE to get in now!”', a: 1, why: 'Rushing because of a fast move is FOMO talking.' },
      { t: '“If it closes under $38, I sell. That’s my stop.”', a: 0, why: 'An exit decided before the trade = plan.' },
      { t: '“I’m sure it’ll come back, I’ll just wait…” (it’s down 30%)', a: 1, why: 'Hope is not a plan. The stop was the plan.' },
      { t: '“I’ll risk $2 on this trade, no more.”', a: 0, why: 'Position size decided in advance = plan.' },
      { t: '“Everyone in the chat is buying, so should I.”', a: 1, why: 'Following the crowd is a feeling, not a reason.' },
    ],
  },
  bullbear: {
    title: '🐂 Bull or bear? 🐻',
    left: '🐂 Bull',
    right: '🐻 Bear',
    cards: [
      { t: 'Stocks have climbed for 18 months in a row, with only small dips.', a: 0, why: 'A long rise = bull market.' },
      { t: 'Bitcoin fell from about $126k to around $50k over a year.', a: 1, why: 'A fall of more than 20% that lasts = bear market (that’s crypto in late 2026).' },
      { t: 'Investors are excited and new highs keep coming.', a: 0, why: 'Optimism and new highs are bull signs.' },
      { t: 'Prices drop 25% and people are scared to buy.', a: 1, why: 'Down 20%+ with fear = bear.' },
      { t: 'Companies keep beating their earnings and prices keep rising.', a: 0, why: 'Strong profits pushing prices up = bull.' },
    ],
  },
  scam: {
    title: '🕵️ Scam or OK?',
    left: '🚩 Scam',
    right: '✅ Looks OK',
    cards: [
      { t: '“Send 0.1 ETH to this address and we’ll send 0.2 back! Elon’s giveaway, 15 min left!”', a: 0, why: 'Send-first + famous name + timer = classic scam.' },
      { t: 'Your exchange app asks you to turn on two-factor login.', a: 1, why: 'Two-factor login is a real safety feature.' },
      { t: 'A new online friend shows you a “special platform” where they make 30% a week.', a: 0, why: 'Fake platforms with fake gains (“pig butchering”).' },
      { t: '“Connect your wallet to claim your free airdrop!” from an unknown site.', a: 0, why: 'Fake airdrops can drain your wallet when you approve them.' },
      { t: 'A guide says: write your seed phrase on paper and never share it.', a: 1, why: 'That’s exactly right.' },
      { t: '“We can recover your lost crypto — just pay a small fee first.”', a: 0, why: 'Recovery scams target people who already lost money.' },
      { t: 'An index fund explains its fees and holdings on its website.', a: 1, why: 'Clear, boring and transparent — that’s what legit looks like.' },
    ],
  },
  feelings: {
    title: '🧠 The plan or the feeling?',
    left: '📋 Plan',
    right: '💓 Feeling',
    cards: [
      { t: '“It’s up 60% this week, I’ll miss out forever if I don’t buy!”', a: 1, why: 'Classic FOMO.' },
      { t: '“My rule: never more than 5% of my money in meme coins.”', a: 0, why: 'A rule made in advance.' },
      { t: '“Scary headline! Sell everything NOW!” (stop hasn’t been hit)', a: 1, why: 'FUD-driven panic. The stop already protects you.' },
      { t: '“I’ll check my journal before deciding.”', a: 0, why: 'Slowing down and reviewing is plan behavior.' },
      { t: '“Everyone is greedy right now… maybe I should be careful.”', a: 0, why: 'Thinking against the crowd on purpose.' },
    ],
  },
  tilt: {
    title: '🎮 Smart or tilt?',
    left: '😌 Smart',
    right: '😤 Tilt',
    cards: [
      { t: 'After a loss, you double your next trade to win it back fast.', a: 1, why: 'Revenge trading.' },
      { t: 'After two losses, you stop for the day and read your journal.', a: 0, why: 'A max daily loss rule — very smart.' },
      { t: 'You take 15 trades in an hour because you’re bored.', a: 1, why: 'Overtrading: fees and spreads eat you.' },
      { t: 'You wait three days for a setup that matches your plan.', a: 0, why: 'Patience is a skill.' },
      { t: 'You remove your stop because “it can’t go lower”.', a: 1, why: 'Removing protection out of hope = tilt.' },
    ],
  },
  hype: {
    title: '📣 Think for yourself or hype trap?',
    left: '🤔 Think',
    right: '🪤 Hype trap',
    cards: [
      { t: '“🚀🚀 This coin will 100× by Friday! Buy before it’s too late!!”', a: 1, why: 'Promises + urgency + emojis = hype.' },
      { t: 'You read the company’s earnings report yourself.', a: 0, why: 'Checking the source.' },
      { t: 'A paid “VIP signals” group promises guaranteed wins.', a: 1, why: 'Nobody can guarantee wins.' },
      { t: 'You ask: “Who benefits if I buy this?”', a: 0, why: 'The best question in markets.' },
      { t: 'An influencer bought quietly last week and now tells everyone to buy.', a: 1, why: 'They may need you as their buyer — pump and dump.' },
    ],
  },
  ready: {
    title: '🚗 Safe start or risky move?',
    left: '✅ Safe',
    right: '⚠️ Risky',
    cards: [
      { t: 'Start with a small amount you could lose without trouble.', a: 0, why: 'Tiny first steps.' },
      { t: 'Use the rent money because you’re “sure” about a trade.', a: 1, why: 'Never trade money you need.' },
      { t: 'Pick a regulated broker and turn on two-factor login.', a: 0, why: 'Protection first.' },
      { t: 'Borrow money to trade with 20× leverage on day one.', a: 1, why: 'The fastest way to lose everything.' },
      { t: 'Keep records of trades for taxes.', a: 0, why: 'Profits can be taxed; records make it easy.' },
      { t: 'Skip the practice and copy a stranger’s trades.', a: 1, why: 'Practice first, think for yourself.' },
    ],
  },
}

export function Sorter(props: BoardProps) {
  const deck = DECKS[(props.p.deck as string) ?? 'scam'] ?? DECKS.scam
  const [queue, setQueue] = useState(() => deck.cards.map((_, i) => i))
  const [feedback, setFeedback] = useState<{ ok: boolean; why: string } | null>(null)
  const [right, setRight] = useState(0)
  const total = deck.cards.length
  useGoal(queue.length === 0, props)
  const cur = queue[0]
  const card = cur !== undefined ? deck.cards[cur] : null
  const answer = (a: 0 | 1) => {
    if (!card || feedback) return
    const ok = a === card.a
    setFeedback({ ok, why: card.why })
    window.setTimeout(() => {
      setFeedback(null)
      setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), q[0]]))
      if (ok) setRight((r) => r + 1)
    }, ok ? 1100 : 1900)
  }
  const tilt = useMemo(() => ((cur ?? 0) % 2 ? -2 : 2), [cur])
  return (
    <Frame title={deck.title}>
      <MailScene right={right} total={total} left={queue.length} ok={feedback ? feedback.ok : null} />
      <div className="sorter">
        <div className="sorter-progress">
          {deck.cards.map((_, i) => (
            <i key={i} className={i < right ? 'done' : ''} />
          ))}
        </div>
        {card ? (
          <div className={`sort-card ${feedback ? (feedback.ok ? 'right' : 'wrong') : ''}`} style={{ ['--tilt' as string]: `${tilt}deg` }} key={cur + '-' + queue.length}>
            <p>{card.t}</p>
            {feedback && <p className="why">{feedback.ok ? '✅ ' : '❌ '}{feedback.why}</p>}
          </div>
        ) : (
          <div className="sort-card right">
            <p>All {total} sorted! 🎉</p>
          </div>
        )}
        {card && (
          <div className="row2" data-guide="board">
            <button className={`btn big-choice left ${props.hint >= 2 && card.a === 0 ? 'pulse' : ''}`} onClick={() => answer(0)}>
              {deck.left}
            </button>
            <button className={`btn big-choice right ${props.hint >= 2 && card.a === 1 ? 'pulse' : ''}`} onClick={() => answer(1)}>
              {deck.right}
            </button>
          </div>
        )}
      </div>
    </Frame>
  )
}

// ───────── seed phrase safety ─────────
const SEED_CASES = [
  { t: 'A website says: “Enter your 12-word seed phrase to claim free tokens.”', ok: 1, a: ['Type it in', 'Close the website'] },
  { t: 'You write your seed phrase on paper and hide it somewhere safe at home.', ok: 0, a: ['Good idea', 'Bad idea'] },
  { t: 'You take a screenshot of your seed phrase so you don’t forget it.', ok: 1, a: ['Good idea', 'Bad idea — photos can be hacked or synced'] },
  { t: 'A “support agent” messages you first: “Send your seed phrase so we can fix your wallet.”', ok: 1, a: ['Send it', 'Never — real support never asks'] },
  { t: 'A friend offers to “keep your seed phrase safe” for you.', ok: 1, a: ['Sure', 'No — anyone with the words owns the coins'] },
]
export function Seed(props: BoardProps) {
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  useGoal(i >= SEED_CASES.length, props)
  const c = SEED_CASES[i]
  return (
    <Frame title="🔑 Guard the master key">
      <KeyScene step={i} total={SEED_CASES.length} wrong={wrong !== null} />
      <div className="seed-words">
        {['apple', 'river', 'candle', 'moon', 'tiger', 'piano', 'cloud', 'maple', 'orbit', 'sunny', 'lemon', 'pixel'].map((w, k) => (
          <span key={k}>
            <small>{k + 1}</small> {i >= SEED_CASES.length ? w : '•••••'}
          </span>
        ))}
      </div>
      {c ? (
        <div className="phone" key={i}>
          <div className="phone-msg">📱 {c.t}</div>
          <div className="row2" data-guide="board">
            {c.a.map((label, k) => (
              <button
                key={k}
                className={`btn ${wrong === k ? 'sell shake' : 'ghost'} ${props.hint >= 2 && k === c.ok ? 'pulse' : ''}`}
                onClick={() => {
                  if (k === c.ok) {
                    setWrong(null)
                    setI(i + 1)
                  } else setWrong(k)
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {wrong !== null && <p className="down center">Uh-oh — that would give away your coins. Try the other choice.</p>}
          <p className="quiet small center">
            Case {i + 1} of {SEED_CASES.length}
          </p>
        </div>
      ) : (
        <p className="big-num center up">Your coins are safe. 🛡️ Never share those 12 words.</p>
      )}
    </Frame>
  )
}
