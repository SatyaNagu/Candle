// Dev only: measures how well Wick's knowledge search finds the right answer.
// In the browser console on the app:  import('/dev/brain-eval.ts').then((m) => m.run())
import { search } from '../src/brain/knowledge'
import { GLOSSARY } from '../src/brain/glossary'

// Each question and what a good answer is about: a lesson id, or a card id.
export const QUESTIONS: [string, string | string[]][] = [
  // basics
  ['wat is a stok', 'b2'], ['what does owning a share mean', 'b2'], ['is a share the same as a stock', 'b2'],
  ['what is crypto made of', 'b3'], ['who controls bitcoin', ['b3', 'cr1']], ['what is a blockchain in simple words', 'b3'],
  ['why do prices change', 'b4'], ['what makes a price go up', 'b4'], ['can i buy half a share', 'b5'],
  ['i only have 10 dollars can i buy bitcoin', ['b5', 'help:buying']], ['how do i calculate my profit', 'b6'], ['what is percent change', 'b6'],
  ['what does ask price mean', 'b7'], ['why is the buy price higher than the sell price', 'b7'], ['do i pay fees', 'b7'],
  ['when is the stock market open', ['b8', 'help:hours-help']], ['can i trade crypto at night', ['b8', 'help:hours-help']],
  // charts
  ['how do i read a candle', 'ch1'], ['what does a green candle mean', 'ch1'], ['what does a red candle mean', 'ch1'],
  ['what is the line sticking out of a candle', 'ch2'], ['what is a doji', 'ch2'], ['what is a hammer candle', 'ch2'],
  ['how do i know if its going up long term', 'ch3'], ['what is an uptrend', 'ch3'], ['what is support', 'ch4'],
  ['what is resistance in trading', 'ch4'], ['what does volume tell me', 'ch5'], ['what is a moving average', 'ch6'],
  ['what does the average line mean', 'ch6'], ['what is rsi', 'ch7'], ['what does overbought mean', 'ch7'],
  // orders
  ['market order vs limit order', 'o1'], ['what is a limit order', 'o1'], ['how do i protect myself from losing too much', ['o2', 'r2']],
  ['what is a stop loss', 'o2'], ['how do i sell automatically when i make money', 'o3'], ['what is take profit', 'o3'],
  ['what is slippage', 'o4'], ['what is a gap', 'o4'], ['what is the order book', 'o4'],
  // risk
  ['what is volatility', 'r1'], ['how much should i invest in one trade', 'r2'], ['what is the 2% rule', 'r2'],
  ['what is risk reward', 'r3'], ['should i put all my money in one stock', 'r4'], ['what is diversification', 'r4'],
  ['what is leverage', 'r5'], ['what is margin', 'r5'], ['what does liquidated mean', 'r5'], ['what is a drawdown', 'r6'],
  ['if i lose 50 percent how much do i need to get back', 'r6'],
  // strategies
  ['what is a trading plan', 's1'], ['what is buy and hold', 's2'], ['what is compound interest', 's2'], ['what is dca', 's3'],
  ['should i buy all at once or a little each month', 's3'], ['what is trend following', 's4'], ['what is a backtest', ['s4', 's7']],
  ['what is range trading', 's5'], ['what is a breakout', 's6'], ['is day trading good', 's7'],
  // stocks
  ['what are earnings', 'st1'], ['why does a stock jump after earnings', 'st1'], ['what is pe ratio', 'st2'], ['what is a dividend', 'st3'],
  ['what is an index fund', 'st4'], ['what is an etf', 'st4'], ['what is the s&p 500', 'st4'], ['what is a bull market', 'st5'],
  ['what is a bear market', 'st5'], ['what is an ipo', 'st5'], ['what is a stock split', 'st5'], ['what is shorting', 'st5'],
  // crypto
  ['what is the bitcoin halving', 'cr1'], ['how many bitcoin are there', 'cr1'], ['what is ethereum', 'cr2'], ['what is gas fee', 'cr2'],
  ['what is an altcoin', 'cr2'], ['what is a stablecoin', 'cr3'], ['what is a wallet', 'cr4'], ['what is a seed phrase', 'cr4'],
  ['what is market cap', 'cr5'], ['what is a meme coin', 'cr5'], ['how do i spot a scam', 'cr6'], ['what is a rug pull', 'cr6'],
  ['is it safe to send my coins to someone promising double', 'cr6'],
  // mindset
  ['what is fomo', 't1'], ['what is fud', 't1'], ['i lost money and want to win it back', 't2'], ['what is revenge trading', 't2'],
  ['why should i keep a journal', ['t3', 'help:journal-help']], ['should i trust tiktok stock tips', 't4'], ['what should i do before using real money', 't5'],
  // the app
  ['how do i unlock the next chapter', 'help:locks'], ['why is charts locked', 'help:locks'], ['what are the candles at the bottom', 'help:candles-strip'],
  ['how do i get a hint', 'help:hints'], ['how is my score calculated', 'help:mastery'], ['is this real money', ['help:money', 't5']],
  ['how do i start over', 'help:reset'], ['how do i buy bitcoin', ['help:buying', 'b5']], ['how do i make time go faster', 'help:speed'],
  ['why cant i buy stocks right now', 'help:hours-help'], ['how do i set a stop on the chart', 'help:stop-handles'], ['where is my journal', 'help:journal-help'],
  ['how do i make wick talk', 'help:voice'], ['how do chapter tests work', 'help:tests'], ['what is a mission', 'help:missions'],
  ['what can i tap in the picture', 'help:scenes-help'], ['what can you do', 'help:chips'], ['are there keyboard shortcuts', 'help:keys'],
  ['will my progress be saved', 'help:saving'], ['how do i go to the next step', 'help:next-step'], ['what does plan it do', ['help:tools', 'r2']],
  ['where are the lessons', 'help:rooms'],
  // typos
  ['whats a candel', 'ch1'], ['what is divercification', 'r4'], ['wat is levrage', 'r5'], ['stoploss', 'o2'], ['devidend', 'st3'],
]

const ok = (cardId: string, lesson: string | undefined, want: string | string[]) =>
  (Array.isArray(want) ? want : [want]).some((w) => cardId === w || cardId.startsWith(w + ':') || lesson === w)

export function run() {
  const all: [string, string | string[]][] = [...QUESTIONS, ...GLOSSARY.filter((w) => w.l).map((w) => [`what is ${w.t.toLowerCase()}`, w.l!] as [string, string])]
  const fails: string[] = []
  let good = 0
  for (const [q, want] of all) {
    const top = search(q).find((h) => h.phrase || (h.domain && h.cover >= 0.5))
    if (top && ok(top.card.id, top.card.lesson, want)) good++
    else fails.push(`${q}  → wanted ${want}, got ${top ? `${top.card.id} (${top.card.lesson ?? '-'})` : 'nothing'}`)
  }
  const hand = QUESTIONS.length
  const handGood = QUESTIONS.filter(([q, w]) => {
    const t = search(q)[0]
    return t && ok(t.card.id, t.card.lesson, w)
  }).length
  // Nonsense must get no answer at all.
  const nonsense = ['banana phone', 'what is the weather today', 'pizza', 'who won the football game', 'my cat is orange', 'sing me a song']
  const wrongYes = nonsense.filter((q) => search(q).some((h) => h.score >= 2.5 && (h.phrase || (h.domain && h.cover >= 0.5))))
  return { total: all.length, correct: good, accuracy: Math.round((good / all.length) * 100), handWritten: `${handGood}/${hand}`, fails, nonsenseAnswered: wrongYes }
}
