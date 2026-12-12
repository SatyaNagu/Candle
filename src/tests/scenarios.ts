// The eight chapter tests. Each one is a small made-up market with moments
// where you must use what the chapter taught — not just pick an answer.
import type { Scenario, TestRun, Task, TestGuide } from './run'
import { usd, price, pct } from '../engine/format'

const bought = (r: TestRun, from = 0) => r.trades.filter((t) => t.side === 'buy' && t.i >= from).reduce((s, t) => s + t.usd, 0)
const r2 = (v: number) => Math.round(v * 100) / 100
const lowerWick = (c: { o: number; c: number; l: number }) => Math.min(c.o, c.c) - c.l

// ───────────────────────── 1. Basics ─────────────────────────
const basics: Scenario = {
  id: 'basics',
  title: 'Your first trading day',
  intro: 'Two weeks of Lemon Lane, a made-up lemonade company, will play out on the chart. You start with $100. I will stop the clock whenever you need to make a move.',
  asset: { id: 'LEMN', name: 'Lemon Lane', emoji: '🍋' },
  seed: 11,
  start: 50,
  segs: [
    { n: 30, kind: 'trend', drift: 0.002, vol: 0.012 },
    { n: 12, kind: 'trend', drift: 0.009, vol: 0.011 },
    { n: 6, kind: 'trend', drift: -0.007, vol: 0.013 },
    { n: 14, kind: 'trend', drift: 0.006, vol: 0.011 },
  ],
  startAt: 29,
  cash: 100,
  spread: 0.004,
  tools: ['buy', 'sell'],
  checkpoints: [
    {
      at: 29,
      make: (r): Task => {
        const p = r.price
        return {
          kind: 'pick',
          say: `One share of Lemon Lane costs ${price(p)}. If you spend $20, what do you get?`,
          options: [`${(20 / p).toFixed(2)} of a share — a slice`, '20 whole shares', `Nothing — you need ${price(p)} for one share`, 'Exactly 1 share'],
          answer: 0,
          why: 'Trading apps let you buy a slice (a fraction) of a share. $20 ÷ price = how much of one share you get.',
        }
      },
    },
    {
      at: 29,
      task: {
        kind: 'act',
        say: 'Now do it for real: buy $20 of Lemon Lane.',
        todo: ['Drag the amount in the trade box to $20', 'Press Buy'],
        check: (r) => r.qty > 0,
        grade: (r) => (bought(r) <= 40 ? 1 : 0.5),
        why: 'You own a slice of the company now. If Lemon Lane does well, your slice is worth more.',
      },
    },
    {
      at: 41,
      make: (r): Task => {
        const first = r.trades.find((t) => t.side === 'buy')
        const b = first ? first.price : r.candles[29].c
        const g = r.price / b - 1
        const wrong = [pct(g * 2.6, 1), pct(-g, 1), pct(g / 3, 1)]
        return {
          kind: 'pick',
          say: `${first ? 'You bought' : 'If you had bought'} at ${price(b)}. Now the price is ${price(r.price)}. How much is that, in percent?`,
          options: [wrong[0], pct(g, 1), wrong[1], wrong[2]],
          answer: 1,
          why: `(New price − old price) ÷ old price = (${price(r.price)} − ${price(b)}) ÷ ${price(b)} = ${pct(g, 1)}.`,
        }
      },
    },
    {
      at: 41,
      task: {
        kind: 'pick',
        say: 'If you sold right this second, would you get exactly the price on the chart?',
        options: ['Yes, exactly that price', 'A tiny bit less — sellers get the bid price, just under it', 'A bit more, as a bonus', 'You can’t sell on a weekday'],
        answer: 1,
        why: 'The chart shows the middle price. Buyers pay the ask (a bit higher), sellers get the bid (a bit lower). The gap is the spread.',
      },
    },
    {
      at: 47,
      task: {
        kind: 'pick',
        say: 'The price just dipped for a few days in a row. Your plan was to hold for two weeks. What does a calm trader do?',
        options: ['Panic and sell everything now', 'Stick to the plan — small dips are normal', 'Spend all the rest of the money', 'Delete the app'],
        answer: 1,
        why: 'Prices never go straight up. A plan made with a calm head beats a choice made with a scared tummy.',
      },
    },
    {
      at: 61,
      task: {
        kind: 'act',
        say: 'Two weeks are up! Sell all your Lemon Lane to finish your first trade.',
        todo: ['Press Sell all'],
        check: (r) => r.qty === 0,
        optional: true,
        why: 'Selling turns your on-screen result into real (pretend) cash: that is your profit or loss for this trade.',
      },
    },
  ],
  grade: (r) => [
    {
      label: 'Kept most of your money safe (spent $40 or less)',
      ok: bought(r) > 0 && bought(r) <= 40,
      points: 1,
      why: 'Never put everything into one trade — especially your first one.',
    },
    { label: 'Finished with more than $100', ok: r.value > 100, points: 1, why: 'Buy, wait, sell higher: the whole idea of a trade.' },
  ],
}

// ───────────────────────── 2. Charts ─────────────────────────
const charts: Scenario = {
  id: 'charts',
  title: 'Read the chart live',
  intro: 'Pixel Parks, a made-up game company, is on the chart. No trading this time — you are a chart detective. I will pause and ask you to find things right on the chart.',
  asset: { id: 'PIXL', name: 'Pixel Parks', emoji: '🎮' },
  seed: 23,
  start: 80,
  segs: [
    { n: 26, kind: 'trend', drift: 0.007, vol: 0.012 },
    { n: 22, kind: 'range', lo: 0.965, hi: 1.035, vol: 0.01, name: 'box' },
    { n: 1, kind: 'jump', move: 0.09, volMult: 5 },
    { n: 6, kind: 'trend', drift: 0.008, vol: 0.011 },
    { n: 4, kind: 'trend', drift: -0.012, vol: 0.01 },
    { n: 1, kind: 'trend', shape: 'hammer' },
    { n: 6, kind: 'trend', drift: 0.008, vol: 0.011 },
  ],
  startAt: 25,
  cash: 100,
  tools: [],
  ma: 20,
  checkpoints: [
    {
      at: 25,
      task: {
        kind: 'pick',
        say: 'Look at the whole chart so far. Which way is the trend?',
        options: ['Uptrend ↗ — higher highs and higher lows', 'Downtrend ↘ — lower highs and lower lows', 'Sideways ↔ — going nowhere'],
        answer: 0,
        why: 'Each bump goes a little higher than the last one, and each dip stops higher too. That staircase is an uptrend.',
      },
    },
    {
      at: 47,
      make: (r): Task => ({
        kind: 'level',
        say: 'The price has been bouncing inside a box. Drag the orange line to the FLOOR of the box (support), then press Lock it in.',
        target: r.levels.boxLo,
        tol: 0.012,
        why: 'Support is where the price kept stopping on the way down — buyers kept showing up there.',
      }),
    },
    {
      at: 47,
      make: (r): Task => ({
        kind: 'level',
        say: 'Now drag the line to the CEILING of the box (resistance).',
        target: r.levels.boxHi,
        tol: 0.012,
        why: 'Resistance is where the price kept getting pushed back down — sellers kept showing up there.',
      }),
    },
    {
      at: 48,
      task: {
        kind: 'candle',
        say: 'Whoa, something big happened! Tap the candle with the MOST volume (tallest bar at the bottom), then Lock it in.',
        judge: (_c, i, r) => {
          let best = 0
          for (let j = 1; j <= r.i; j++) if (r.candles[j].v > r.candles[best].v) best = j
          return i === best
        },
        why: 'The tallest volume bar is the newest candle — lots and lots of people traded during that jump.',
      },
    },
    {
      at: 48,
      task: {
        kind: 'pick',
        say: 'The price broke through the ceiling on HUGE volume. What does that usually mean?',
        options: ['Lots of buyers agree — a real breakout is more likely', 'Nothing, volume never matters', 'The company is closing', 'It must crash tomorrow'],
        answer: 0,
        why: 'A breakout with big volume means many people pushed together. Breakouts on tiny volume fail more often.',
      },
    },
    {
      at: 59,
      task: {
        kind: 'candle',
        say: 'After a small dip, one candle shows buyers fighting back: a long wick at the BOTTOM. Tap it, then Lock it in.',
        judge: (c) => {
          const lw = lowerWick(c)
          const body = Math.abs(c.c - c.o)
          return lw >= body * 2 && lw / Math.max(1e-9, c.h - c.l) >= 0.5
        },
        why: 'A long lower wick means sellers pushed the price way down, but buyers pushed it right back up before the candle closed. It’s called a hammer.',
      },
    },
    {
      at: 59,
      make: (r): Task => {
        const above = r.price > r.ma()
        return {
          kind: 'pick',
          say: 'Find the purple 20-day average line. Where is the price compared to it right now?',
          options: ['Above it — the bigger trend is still up', 'Below it — the bigger trend turned down'],
          answer: above ? 0 : 1,
          why: above
            ? 'The price is above its average, so on the whole it’s been rising.'
            : 'The price is below its average, so on the whole it’s been falling lately.',
        }
      },
    },
    {
      at: 65,
      task: {
        kind: 'pick',
        say: 'Last one: after a breakout, the old ceiling often turns into…',
        options: ['a new floor (support)', 'a black hole', 'a dividend', 'nothing at all'],
        answer: 0,
        why: 'Traders remember that price. When it comes back down to it, buyers often step in — the old ceiling becomes the new floor.',
      },
    },
  ],
}

// ───────────────────────── 3. Orders ─────────────────────────
const orders: Scenario = {
  id: 'orders',
  title: 'Set your traps',
  intro: 'You already own $50 of Zoomy Bikes. You are going away for a week, so you can’t watch the price. Set up orders that work for you while you’re gone — then watch what happens.',
  asset: { id: 'ZOOM', name: 'Zoomy Bikes', emoji: '🚲' },
  seed: 37,
  start: 100,
  segs: [
    { n: 30, kind: 'range', lo: 0.955, hi: 1.055, vol: 0.011, name: 'box' },
    { n: 5, kind: 'glide', to: { level: 'boxLo', mult: 0.996 }, vol: 0.008 },
    { n: 8, kind: 'glide', to: { level: 'boxHi', mult: 1.035 }, vol: 0.008 },
    { n: 2, kind: 'trend', drift: 0.002, vol: 0.008 },
    { n: 1, kind: 'trend', gap: -0.21, drift: -0.01, vol: 0.01, volMult: 4 },
    { n: 8, kind: 'trend', drift: -0.006, vol: 0.012 },
  ],
  startAt: 29,
  cash: 100,
  position: 50,
  tools: ['buy', 'sell', 'stop', 'tp', 'limit'],
  marks: [
    { label: 'Floor', level: 'boxLo', tone: 'up' },
    { label: 'Ceiling', level: 'boxHi', tone: 'down' },
  ],
  news: [{ at: 45, text: 'Zoomy Bikes recalls 50,000 bikes 😬', mood: -1 }],
  ms: 520,
  checkpoints: [
    {
      at: 29,
      task: {
        kind: 'pick',
        say: 'You’ll be away and can’t watch. Which order protects you if the price falls a lot?',
        options: ['A take-profit', 'A safety stop (stop-loss)', 'A limit buy', 'No order — just hope'],
        answer: 1,
        why: 'A stop-loss sells by itself if the price falls to your line, so a small loss can’t become a big one.',
      },
    },
    {
      at: 29,
      task: {
        kind: 'act',
        say: 'Set a safety stop just UNDER the floor line.',
        todo: ['Grab the 🛡 handle on your purple position line', 'Drag it a little below the green Floor line'],
        check: (r) => r.stop !== null,
        grade: (r) => {
          const lo = r.levels.boxLo
          const s = r.stop!
          return s <= lo * 0.999 && s >= lo * 0.93 ? 1 : s < r.price ? 0.5 : 0
        },
        why: 'Just under the floor is a smart spot: if the price breaks through the floor, something has changed, so you want out.',
      },
    },
    {
      at: 29,
      task: {
        kind: 'act',
        say: 'Now set a take-profit near the CEILING, to sell high if the price gets there.',
        todo: ['Grab the 🎯 handle on your position line', 'Drag it up to the red Ceiling line'],
        check: (r) => r.tp !== null,
        grade: (r) => {
          const hi = r.levels.boxHi
          return r.tp! >= hi * 0.97 && r.tp! <= hi * 1.03 ? 1 : r.tp! > r.price ? 0.5 : 0
        },
        why: 'The ceiling is where sellers showed up before, so it is a sensible place to take your profit.',
      },
    },
    {
      at: 29,
      task: {
        kind: 'act',
        say: 'Last trap: a limit order to buy $30 more, but ONLY if the price drops to the floor.',
        todo: ['In the trade box, switch to “At a price”', 'Drag the dashed line down to the Floor', 'Set the amount to $30 and press Place'],
        check: (r) => r.limit !== null,
        grade: (r) => {
          const lo = r.levels.boxLo
          return r.limit!.price >= lo * 0.99 && r.limit!.price <= lo * 1.025 ? 1 : r.limit!.price < r.price ? 0.5 : 0
        },
        why: 'A limit buy only fills at your price or better — a way to buy cheaper without staring at the screen.',
      },
    },
    {
      at: 53,
      make: (r): Task => {
        const gap = r.candles[45]
        const stop = r.levels.boxLo * 0.98
        return {
          kind: 'pick',
          say: `After the bad news, ZOOM opened at ${price(gap.o)} — far below the floor. If someone still held it with a stop at ${price(stop)}, where would their stop sell?`,
          options: [`Exactly at ${price(stop)}`, `Near ${price(gap.o)} — the price jumped right past the stop`, 'It would never sell'],
          answer: 1,
          why: 'A stop becomes a “sell now” order when it’s touched. If the price gaps past it overnight, it sells at the next price available. A stop is a safety net with holes — still much better than no net.',
        }
      },
    },
  ],
  grade: (r) => {
    let held = 0
    for (const t of r.trades) if (t.i < 45) held += t.side === 'buy' ? t.qty : -t.qty
    return [
      { label: 'Your limit order bought the dip', ok: r.trades.some((t) => t.via === 'limit'), points: 1, why: 'Buying at the floor gave you a cheaper price.' },
      { label: 'Your take-profit sold near the top', ok: r.trades.some((t) => t.via === 'tp'), points: 1, why: 'You got paid without even watching.' },
      { label: 'You were out before the crash', ok: held < 1e-9, points: 1, why: 'Good exits matter as much as good entries.' },
    ]
  },
}

// ───────────────────────── 4. Risk ─────────────────────────
const plan4 = (r: TestRun) => {
  const E = r2(r.candles[31].c)
  const S = r2(Math.min(r.levels.baseLo * 0.985, E * 0.95))
  const T = r2(E + 3 * (E - S))
  const dollars = r2((2 / (E - S)) * E)
  return { E, S, T, dollars }
}

const risk: Scenario = {
  id: 'risk',
  title: 'Size it right',
  intro: 'Garden Gnome Co looks ready for a move. You have $100 and one rule: never risk more than 2% ($2) on a trade. Getting the size right matters more than guessing right.',
  asset: { id: 'GNOM', name: 'Garden Gnome Co', emoji: '🍄' },
  seed: 41,
  start: 38,
  segs: [
    { n: 20, kind: 'trend', drift: 0.004, vol: 0.012 },
    { n: 12, kind: 'range', lo: 0.955, hi: 1.02, vol: 0.009, name: 'base' },
    { n: 5, kind: 'glide', to: { level: 'baseLo', mult: 1.004 }, vol: 0.006 },
    { n: 10, kind: 'glide', to: { level: 'baseEnd', mult: 1.27 }, vol: 0.008 },
  ],
  startAt: 31,
  anchor: 40,
  cash: 100,
  tools: ['buy', 'sell', 'stop', 'tp'],
  marks: [{ label: 'Floor', level: 'baseLo', tone: 'up' }],
  checkpoints: [
    {
      at: 31,
      task: {
        kind: 'pick',
        say: 'Your account has $100. The rule says risk at most 2% per trade. What’s the most you may LOSE on this trade?',
        options: ['$20', '$2', '$50', 'All $100'],
        answer: 1,
        why: '2% of $100 is $2. Small losses mean you can be wrong many times and still keep playing.',
      },
    },
    {
      at: 31,
      make: (r): Task => {
        const p = plan4(r)
        return {
          kind: 'number',
          say: `You’ll buy at ${usd(p.E)} with a safety stop at ${usd(p.S)} (just under the floor). That’s ${usd(p.E - p.S)} of risk per share. To lose only $2 if the stop hits, how many dollars of GNOM should you buy?`,
          answer: p.dollars,
          tol: 0.12,
          prefix: '$',
          why: `$2 ÷ ${usd(p.E - p.S)} = ${(2 / (p.E - p.S)).toFixed(2)} shares. Times ${usd(p.E)} = about ${usd(p.dollars)}.`,
        }
      },
    },
    {
      at: 31,
      make: (r): Task => {
        const p = plan4(r)
        return {
          kind: 'act',
          say: `Now do it: buy about ${usd(p.dollars)} and put your safety stop at ${usd(p.S)}.`,
          todo: [`Set the amount to about ${usd(p.dollars)} and press Buy`, `Drag the 🛡 handle down to about ${usd(p.S)}`],
          check: (x) => x.qty > 0 && x.stop !== null,
          grade: (x) => {
            const risk = x.riskAtStop()
            x.memo.risk = risk
            x.memo.entry = x.entry
            x.memo.stop = x.stop!
            return risk <= 2.4 ? 1 : risk <= 4 ? 0.5 : 0
          },
          why: 'Size first, then stop. Now the worst case is a small, planned loss.',
        }
      },
    },
    {
      at: 31,
      make: (r): Task => {
        const p = plan4(r)
        return {
          kind: 'pick',
          say: `If your take-profit is at ${usd(p.T)}, you risk ${usd(p.E - p.S)} per share to make ${usd(p.T - p.E)}. What’s the risk-reward?`,
          options: ['1 : 1', '1 : 3', '3 : 1', '1 : 10'],
          answer: 1,
          why: `${usd(p.T - p.E)} ÷ ${usd(p.E - p.S)} = 3. You risk 1 to make 3. You can be wrong more than half the time and still come out ahead.`,
        }
      },
    },
    {
      at: 31,
      make: (r): Task => {
        const p = plan4(r)
        return {
          kind: 'act',
          say: `Set your take-profit at about ${usd(p.T)}.`,
          todo: ['Drag the 🎯 handle up to about ' + usd(p.T)],
          check: (x) => x.tp !== null,
          grade: (x) => {
            const rr = (x.tp! - x.entry) / Math.max(1e-9, x.entry - (x.stop ?? x.entry))
            x.memo.rr = rr
            return Math.abs(x.tp! / p.T - 1) <= 0.04 ? 1 : rr >= 2 ? 0.75 : 0.25
          },
          why: 'Now the trade has a plan on both sides: a small planned loss, or a bigger planned win.',
        }
      },
    },
    {
      at: 36,
      task: {
        kind: 'pick',
        say: 'The price sank close to your stop and your tummy feels funny. 😬 What should you do?',
        options: ['Move the stop lower so it can’t be hit', 'Leave the stop where the plan put it', 'Buy $100 more right now', 'Sell everything and quit forever'],
        answer: 1,
        why: 'Moving a stop further away turns a small planned loss into a big unplanned one. Trust the plan you made with a calm head.',
      },
    },
    {
      at: 46,
      task: {
        kind: 'pick',
        say: 'A friend says: “Use 10× leverage to make it bigger!” With 10× leverage, a 10% drop would…',
        options: ['lose 1% of your money', 'wipe out all the money in the trade', 'do nothing', 'double your money'],
        answer: 1,
        why: '10× makes every move 10 times bigger: −10% becomes −100%. That’s called being liquidated.',
      },
    },
  ],
  grade: (r) => [
    { label: 'Risked about $2 (2%) or less', ok: (r.memo.risk ?? 99) <= 2.5, points: 1, why: 'The size of the bet decides how much a loss can hurt.' },
    { label: 'Never moved your stop further away', ok: !r.stopMovedAway, points: 1, why: 'A plan only works if you follow it.' },
    { label: 'Reward was at least 2× the risk', ok: (r.memo.rr ?? 0) >= 2, points: 1, why: 'Good trades win more when right than they lose when wrong.' },
  ],
}

// ───────────────────────── 5. Strategies ─────────────────────────
const strategies: Scenario = {
  id: 'strategies',
  title: 'Pick the right tool',
  intro: 'Comet Cola will go through three different moods: a trend, a boring box, and a breakout. A good trader picks the strategy that fits the mood.',
  asset: { id: 'CMET', name: 'Comet Cola', emoji: '🥤' },
  seed: 53,
  start: 30,
  segs: [
    { n: 30, kind: 'trend', drift: 0.007, vol: 0.011 },
    { n: 10, kind: 'trend', drift: 0.006, vol: 0.011 },
    { n: 4, kind: 'trend', drift: -0.03, vol: 0.01 },
    { n: 18, kind: 'range', lo: 0.96, hi: 1.04, vol: 0.009, name: 'box' },
    { n: 1, kind: 'jump', move: 0.08, volMult: 5 },
    { n: 8, kind: 'trend', drift: 0.007, vol: 0.011 },
  ],
  startAt: 29,
  cash: 100,
  tools: ['buy', 'sell', 'stop'],
  ma: 20,
  checkpoints: [
    {
      at: 29,
      task: {
        kind: 'pick',
        say: 'Higher highs, higher lows, and the price is above its average line. Which strategy fits right now?',
        options: ['Trend following: buy and ride the trend', 'Range trading: wait for the floor', 'Short selling', 'Do the opposite of the trend'],
        answer: 0,
        why: '“The trend is your friend.” When the price keeps climbing, trend followers ride along — with a stop in case it ends.',
      },
    },
    {
      at: 29,
      make: (r): Task => ({
        kind: 'act',
        say: `Trend followers buy and keep a stop under the trend. Buy $25 and put a safety stop under the purple average line (it’s at ${usd(r.ma())}).`,
        todo: ['Buy $25', 'Drag the 🛡 handle below the purple average line'],
        check: (x) => x.qty > 0 && x.stop !== null,
        grade: (x) => {
          x.memo.stopUsed = 1
          return x.stop! < x.ma() && x.stop! > x.price * 0.85 ? 1 : 0.5
        },
        why: 'If the price falls under its average, the trend might be over — the stop gets you out automatically.',
      }),
    },
    {
      at: 43,
      task: {
        kind: 'pick',
        say: 'The price fell hard and is now BELOW its average line. What does a trend follower do?',
        options: ['Buy more, it’s on sale!', 'Get out — the trend broke', 'Close their eyes', 'Borrow money to buy'],
        answer: 1,
        why: 'Trend followers don’t argue with the chart. The trend ended, so they step aside and wait for the next one.',
      },
    },
    {
      at: 43,
      task: {
        kind: 'act',
        say: 'If you still own Comet Cola, sell it now (if your stop already sold it, just press Done).',
        todo: ['Press Sell all (or Done)'],
        check: (r) => r.qty === 0,
        optional: true,
        why: 'Getting out when the reason for the trade is gone is a skill. Small loss or small win — the plan protected you.',
      },
    },
    {
      at: 61,
      task: {
        kind: 'pick',
        say: 'Now the price just bounces between a floor and a ceiling. Which plan fits a sideways market?',
        options: ['Range trading: buy near the floor, sell near the ceiling', 'Trend following', 'Buy at the ceiling', 'Leverage 50×'],
        answer: 0,
        why: 'In a box, the floor and ceiling are your map: buy low near support, sell high near resistance, and keep a stop under the floor.',
      },
    },
    {
      at: 62,
      task: {
        kind: 'pick',
        say: 'BOOM — the price burst through the ceiling with huge volume. A breakout trader would…',
        options: ['Buy, with a stop just under the old ceiling', 'Sell everything', 'Wait 10 years', 'Ignore volume'],
        answer: 0,
        why: 'If the breakout is real, price should stay above the old ceiling. If it falls back under, the stop gets you out fast.',
      },
    },
    {
      at: 70,
      task: {
        kind: 'pick',
        say: 'Different goal: you want to own Whole Pie Fund for 10 years without stress. Which strategy?',
        options: ['Day trading every hour', 'DCA: buy the same amount every month', 'Wait for the perfect bottom', 'All-in once with leverage'],
        answer: 1,
        why: 'Dollar-cost averaging is calm and simple: buy a fixed amount on a schedule. No guessing needed.',
      },
    },
  ],
  grade: (r) => [
    { label: 'Used a safety stop on your trend trade', ok: !!r.memo.stopUsed, points: 1, why: 'Every strategy needs an exit plan.' },
    {
      label: 'Got out when the trend broke',
      ok: r.trades.some((t) => t.side === 'sell' && t.i <= 45),
      points: 1,
      why: 'Knowing when a strategy stops working is half the strategy.',
    },
  ],
}

// ───────────────────────── 6. Stocks ─────────────────────────
const stocks: Scenario = {
  id: 'stocks',
  title: 'Earnings week',
  intro: 'Bubble Tea Co is about to report its earnings. Use what you know about companies, P/E and dividends to make smart choices before the big day.',
  asset: { id: 'BOBA', name: 'Bubble Tea Co', emoji: '🧋' },
  seed: 61,
  start: 58,
  segs: [
    { n: 30, kind: 'trend', drift: 0.002, vol: 0.01 },
    { n: 5, kind: 'trend', drift: 0.002, vol: 0.009 },
    { n: 1, kind: 'trend', gap: 0.085, drift: 0.004, vol: 0.01, volMult: 5 },
    { n: 10, kind: 'trend', drift: 0.004, vol: 0.01 },
  ],
  startAt: 29,
  anchor: 60,
  cash: 100,
  tools: ['buy', 'sell'],
  news: [{ at: 35, text: 'Bubble Tea Co earned way more than people expected 📈', mood: 1 }],
  checkpoints: [
    {
      at: 29,
      task: {
        kind: 'number',
        say: 'Bubble Tea Co costs $60 a share. It earns $3 of profit per share each year. What is its P/E ratio?',
        answer: 20,
        tol: 0.03,
        why: 'P/E = price ÷ earnings per share = $60 ÷ $3 = 20. You pay 20 years of today’s profits for one share.',
      },
    },
    {
      at: 29,
      task: {
        kind: 'pick',
        say: 'Teapot Inc grows just as fast but has a P/E of 60. Which one looks cheaper for its profits?',
        options: ['Bubble Tea Co (P/E 20)', 'Teapot Inc (P/E 60)', 'They are exactly the same'],
        answer: 0,
        why: 'Lower P/E = you pay less for each dollar of profit. (It’s a clue, not the whole story.)',
      },
    },
    {
      at: 29,
      task: {
        kind: 'number',
        say: 'Bubble Tea Co pays a dividend of $1.80 per share each year. What is the dividend yield, in percent? (dividend ÷ price)',
        answer: 3,
        tol: 0.05,
        suffix: '%',
        why: '$1.80 ÷ $60 = 0.03 = 3% a year, paid to you just for owning the shares.',
      },
    },
    {
      at: 34,
      task: {
        kind: 'pick',
        say: 'Earnings come out before tomorrow’s opening bell. The price could jump a lot — up OR down. What’s the sensible beginner move?',
        options: ['Bet everything, it will surely go up', 'Keep it small (or skip it) and have a plan', 'Borrow money to buy more', 'Sell your house'],
        answer: 1,
        why: 'Nobody knows the earnings surprise in advance. A small position means any surprise is survivable.',
      },
    },
    {
      at: 34,
      task: {
        kind: 'act',
        say: 'Your move: buy at most $25 of Bubble Tea Co before earnings — or skip it. Press Done when ready.',
        todo: ['Buy $25 or less (or nothing)', 'Press Done'],
        check: () => true,
        grade: (r) => (bought(r) <= 25.5 ? 1 : 0),
        why: 'Either choice is fine — as long as the bet is small enough that a bad surprise can’t hurt much.',
      },
    },
    {
      at: 35,
      task: {
        kind: 'pick',
        say: 'Look at today’s candle: it OPENED far above yesterday’s close, with nothing in between. That jump is called…',
        options: ['a gap', 'a dividend', 'a split', 'a wick'],
        answer: 0,
        why: 'News that comes out while the market is closed often makes the next day open with a gap. Here it was good news!',
      },
    },
    {
      at: 45,
      task: {
        kind: 'pick',
        say: 'Last question: what’s the easiest way to own a little piece of 500 big companies at once?',
        options: ['Buy 500 stocks one by one', 'An index fund (ETF), like an S&P 500 fund', 'A meme coin', 'A savings jar'],
        answer: 1,
        why: 'An index fund is a basket of many companies in one purchase — instant diversification.',
      },
    },
  ],
  grade: (r) => [{ label: 'Kept the earnings bet small (≤ $25)', ok: bought(r) <= 25.5, points: 1, why: 'Surprises cut both ways. Size protects you.' }],
}

// ───────────────────────── 7. Crypto ─────────────────────────
const crypto: Scenario = {
  id: 'crypto',
  title: 'Survive the crypto jungle',
  intro: 'PupZilla is a made-up meme coin. Your plan: never put more than $5 into meme coins. Watch out — the jungle has hype, crashes and scammers. Keep your money and your keys safe.',
  asset: { id: 'PUPZ', name: 'PupZilla', emoji: '🐕' },
  seed: 71,
  start: 0.0021,
  segs: [
    { n: 28, kind: 'trend', drift: -0.004, vol: 0.05 },
    { n: 3, kind: 'jump', move: 0.56, volMult: 5, vol: 0.04 },
    { n: 2, kind: 'trend', drift: 0.02, vol: 0.05 },
    { n: 4, kind: 'jump', move: -0.8, volMult: 4, vol: 0.04 },
    { n: 10, kind: 'trend', drift: -0.01, vol: 0.05 },
  ],
  baseVol: 3_000_000_000,
  startAt: 27,
  cash: 100,
  spread: 0.01,
  fee: 0.006,
  tools: ['buy', 'sell'],
  news: [
    { at: 28, text: 'PupZilla is trending! Everyone says “to the moon” 🚀', mood: 1 },
    { at: 33, text: 'Big PupZilla wallets sell everything 📉', mood: -1 },
  ],
  checkpoints: [
    {
      at: 27,
      task: {
        kind: 'message',
        say: 'You got a message!',
        from: '🎁 ElonGiveaway_Official',
        text: 'Send us 0.05 BTC and we’ll send you back 0.1 BTC! Only 10 minutes left! ⏰',
        options: ['Send it quickly before time runs out!', 'Ignore it and report it — real giveaways never ask you to send first'],
        answer: 1,
        why: '“Send 1, get 2 back” is one of the oldest crypto scams. Famous people do not double your money. Crypto sent is gone forever.',
      },
    },
    {
      at: 30,
      task: {
        kind: 'pick',
        say: 'PupZilla is up about 75% in three candles and everyone online is excited. Your plan says: max $5 in meme coins. What do you do?',
        options: ['Follow my plan: $5 or nothing', 'Put in $80 — it’s going to the moon!', 'Borrow money to buy more', 'Buy whatever the chat says'],
        answer: 0,
        why: 'That itchy “I’ll miss out!” feeling is FOMO. Your plan was made with a calm head — trust it.',
      },
    },
    {
      at: 30,
      task: {
        kind: 'act',
        say: 'Your move. Buy $5 or less of PupZilla — or nothing at all. Press Done when ready.',
        todo: ['Buy up to $5 (or skip)', 'Press Done'],
        check: () => true,
        grade: (r) => (bought(r) <= 5.5 ? 1 : 0),
        why: 'Small bets on wild coins mean a crash can’t hurt you much.',
      },
    },
    {
      at: 33,
      task: {
        kind: 'message',
        say: 'Another message just arrived…',
        from: '🛠️ Wallet Support Team',
        text: 'Your wallet has been LOCKED for safety. Reply with your 12-word seed phrase to unlock it immediately.',
        options: ['Send the 12 words so they can unlock it', 'Never share it — real support never asks for your seed phrase'],
        answer: 1,
        why: 'Your seed phrase is the master key to everything. Anyone who asks for it is a thief. No real company will ever ask.',
      },
    },
    {
      at: 38,
      task: {
        kind: 'pick',
        say: 'PupZilla has 1 trillion coins. If one coin ever reached $1, the whole coin would be worth…',
        options: ['$1', '$1 million', '$1 trillion — bigger than almost any company on Earth', 'Nothing'],
        answer: 2,
        why: 'Market cap = price × coins. A tiny price with a giant number of coins is not “cheap” — that’s why most meme coins never reach $1.',
      },
    },
    {
      at: 46,
      task: {
        kind: 'pick',
        say: 'You’ll keep some Bitcoin for 10 years. What’s the safest way to store it?',
        options: [
          'On a random website that promises 20% a month',
          'In a cold (offline) wallet you control, seed phrase written on paper and hidden',
          'Seed phrase saved in your email',
          'Tell your seed phrase to a friend to hold',
        ],
        answer: 1,
        why: 'Offline + only you know the seed phrase = very hard to steal. Websites promising huge returns are a giant red flag.',
      },
    },
    {
      at: 46,
      task: {
        kind: 'pick',
        say: 'Last one: what is a stablecoin supposed to be worth?',
        options: ['$1, backed by real dollars or safe bonds', 'Whatever the internet says', 'Always more than Bitcoin', '$0'],
        answer: 0,
        why: 'Stablecoins try to stay at $1 — handy for moving money around crypto without the wild swings.',
      },
    },
  ],
  grade: (r) => [
    { label: 'Didn’t chase the pump (spent $5 or less)', ok: bought(r) <= 5.5, points: 1, why: 'The late buyers in a pump are the ones left holding the bag.' },
    { label: 'Kept almost all your money ($95+)', ok: r.value >= 95, points: 1, why: 'In the jungle, surviving IS winning.' },
  ],
}

// ───────────────────────── 8. Final ─────────────────────────
const plan8 = (r: TestRun) => {
  const E = r.candles[37].c
  const S = r.levels.boxLo * 0.98
  return { E, S, dollars: (2 / (E - S)) * E }
}

const final: Scenario = {
  id: 'final',
  title: 'The big day',
  intro: 'Graduation day. One full trade on Nova Rockets, from start to finish — find the floor, size it, protect it, survive the scary news, and keep your journal. Everything you learned, all at once.',
  asset: { id: 'NOVA', name: 'Nova Rockets', emoji: '🚀' },
  seed: 83,
  start: 75,
  segs: [
    { n: 20, kind: 'trend', drift: 0.006, vol: 0.012 },
    { n: 14, kind: 'range', lo: 0.965, hi: 1.035, vol: 0.01, name: 'box' },
    { n: 4, kind: 'glide', to: { level: 'boxLo', mult: 1.008 }, vol: 0.006 },
    { n: 1, kind: 'trend', drift: -0.008, vol: 0.005, volMult: 3 },
    { n: 1, kind: 'trend', drift: -0.002, vol: 0.005 },
    { n: 6, kind: 'glide', to: { level: 'boxHi', mult: 1.07 }, vol: 0.008 },
    { n: 4, kind: 'glide', to: { level: 'boxHi', mult: 1.13 }, vol: 0.008 },
  ],
  startAt: 33,
  cash: 100,
  tools: ['buy', 'sell', 'stop', 'tp'],
  news: [
    { at: 38, text: 'Rumor: a NOVA rocket exploded on the launch pad! (not confirmed)', mood: -1 },
    { at: 41, text: 'NOVA: the rumor was false — the launch was a success 🚀', mood: 1 },
  ],
  checkpoints: [
    {
      at: 33,
      make: (r): Task => ({
        kind: 'level',
        say: 'Step 1: the price has been in a box. Drag the orange line to the FLOOR (support) and lock it in.',
        target: r.levels.boxLo,
        tol: 0.012,
        why: 'That floor is where buyers keep showing up — it’s where your plan will be built.',
      }),
    },
    {
      at: 37,
      make: (r): Task => {
        const p = plan8(r)
        return {
          kind: 'number',
          say: `Step 2: the price is back near the floor at ${usd(p.E)}. Your stop goes at ${usd(p.S)}, under the floor. With $100 and the 2% rule, how many dollars should you buy?`,
          answer: p.dollars,
          tol: 0.12,
          prefix: '$',
          why: `Risk per share ${usd(p.E - p.S)}. $2 ÷ ${usd(p.E - p.S)} = ${(2 / (p.E - p.S)).toFixed(2)} shares ≈ ${usd(p.dollars)}.`,
        }
      },
    },
    {
      at: 37,
      make: (r): Task => {
        const p = plan8(r)
        return {
          kind: 'act',
          say: `Step 3: take the trade. Buy about ${usd(p.dollars)}, stop at about ${usd(p.S)}, and a take-profit at least 2× as far above as your stop is below.`,
          todo: ['Buy about ' + usd(p.dollars), 'Drag 🛡 to about ' + usd(p.S), 'Drag 🎯 up to at least ' + usd(p.E + 2 * (p.E - p.S))],
          check: (x) => x.qty > 0 && x.stop !== null && x.tp !== null,
          grade: (x) => {
            const risk = x.riskAtStop()
            const rr = (x.tp! - x.entry) / Math.max(1e-9, x.entry - x.stop!)
            x.memo.risk = risk
            x.memo.rr = rr
            return (risk <= 2.5 ? 0.5 : risk <= 4 ? 0.25 : 0) + (rr >= 2 ? 0.5 : 0.2)
          },
          why: 'A complete trade: right size, a planned exit if wrong, a planned exit if right.',
        }
      },
    },
    {
      at: 38,
      task: {
        kind: 'pick',
        say: 'Scary rumor! The price drops — but it’s still above your stop. What does your plan say?',
        options: ['Panic-sell everything now', 'Hold — my stop protects me if it really gets worse', 'Move the stop way down', 'Buy with all my money'],
        answer: 1,
        why: 'Rumors make prices jumpy. Your stop already decided the worst case, so there is nothing to panic about.',
      },
    },
    {
      at: 38,
      task: {
        kind: 'message',
        say: 'Ping! A message…',
        from: '📈 VIP Signals Group',
        text: 'Scared? Join our VIP group for GUARANTEED 50% profit every week! Only $199. Spots almost gone!',
        options: ['Pay $199 — guaranteed profits!', 'Ignore it — nobody can guarantee profits'],
        answer: 1,
        why: '“Guaranteed” + “hurry” = scam. If someone could really make 50% a week, they wouldn’t need your $199.',
      },
    },
    {
      at: 46,
      task: {
        kind: 'note',
        say: 'Step 4: write one line in your trading journal. Why did you take this trade, and how did you feel during the scary drop?',
        why: 'Your journal turns every trade — win or lose — into a lesson you keep.',
      },
    },
    {
      at: 49,
      task: {
        kind: 'pick',
        say: 'Last question, graduate! Your friend says: “You won! Now go all-in on the next one!” What’s smart?',
        options: ['Go all-in — I’m on a streak', 'Keep risking small — one trade doesn’t change the rules', 'Quit forever', 'Use 50× leverage'],
        answer: 1,
        why: 'Winners keep the same careful rules after a win. Streaks feel great — and that’s exactly when people get careless.',
      },
    },
  ],
  grade: (r) => [
    { label: 'Risked about 2% or less', ok: (r.memo.risk ?? 99) <= 2.5, points: 1, why: 'Small risk is how traders survive long enough to get good.' },
    { label: 'Reward at least 2× the risk', ok: (r.memo.rr ?? 0) >= 2, points: 1, why: 'Plan winners that are bigger than losers.' },
    { label: 'Never moved your stop further away', ok: !r.stopMovedAway, points: 1, why: 'Discipline beats feelings.' },
    { label: 'Finished up, or with only a small planned loss', ok: r.value >= 98, points: 1, why: 'Good process usually leads to good results over time.' },
  ],
}

// ───────────────────────── concepts, hints and on-screen guides ─────────────────────────
// One entry per checkpoint, in order: which idea it checks, hint 1 (words), hint 2 (drawn).
type Note = { concept: string; hint: string; guide?: (r: TestRun) => TestGuide }
const n = (concept: string, hint: string, guide?: Note['guide']): Note => ({ concept, hint, guide })
const candidates = (r: TestRun, ok: (i: number) => boolean) => {
  const good: number[] = []
  for (let j = Math.max(0, r.i - 30); j <= r.i; j++) if (ok(j)) good.push(j)
  const pick = good.slice(-1)
  const others = [r.i - 7, r.i - 15].filter((j) => j >= 0 && !good.includes(j))
  return [...pick, ...others]
}

const NOTES: Record<string, Note[]> = {
  basics: [
    n('fraction', 'You don’t need a whole share. The slice you get = the dollars you spend ÷ the price of one share.', (r) => ({ formula: ['$20', '÷', price(r.price), '=', (20 / r.price).toFixed(2) + ' share'] })),
    n('trading', 'Make the amount in the trade box say $20, then press the green Buy button.', () => ({ spot: ['t-amount', 't-buy'] })),
    n('percent', 'Percent change = (new price − old price) ÷ old price.', (r) => {
      const b = r.trades.find((t) => t.side === 'buy')?.price ?? r.candles[29].c
      return { formula: ['(', price(r.price), '−', price(b), ')', '÷', price(b), '=', pct(r.price / b - 1, 1)] }
    }),
    n('spread', 'Buyers pay the ask (a bit above the chart price). Sellers get the bid (a bit below).'),
    n('plan', 'Dips happen all the time. A good plan, made calmly, already expected them.'),
    n('trading', 'Press “Sell all” in the trade box to turn your shares back into cash.', () => ({ spot: ['t-sellall'] })),
  ],
  charts: [
    n('trend', 'Look at the bottoms of the dips: are they getting higher, lower, or staying level?'),
    n('support', 'The floor is the price where the dips kept stopping. Find the bottoms that line up.', (r) => ({
      band: [r.levels.boxLo * 0.975, r.levels.boxLo * 1.025],
    })),
    n('support', 'The ceiling is the price where the bounces kept stopping. Find the tops that line up.', (r) => ({
      band: [r.levels.boxHi * 0.975, r.levels.boxHi * 1.025],
    })),
    n('volume', 'Volume bars are at the bottom of the chart. Find the tallest bar, then tap the candle above it.', (r) =>
      ({ candles: candidates(r, (j) => j === r.i) })),
    n('volume', 'Big volume = many people trading at once. Do many people make a move stronger or weaker?'),
    n('wick', 'A hammer has a tiny body near the top and a long thin line hanging below it.', (r) => ({
      candles: candidates(r, (j) => {
        const c = r.candles[j]
        return lowerWick(c) >= Math.abs(c.c - c.o) * 2 && lowerWick(c) / Math.max(1e-9, c.h - c.l) >= 0.5
      }),
    })),
    n('ma', 'The purple line is the 20-day average. Is the last price above or below it?', (r) => ({ lines: [{ price: r.ma(), label: 'Average is here' }] })),
    n('support', 'Traders remember important prices. A broken ceiling is often where buyers wait next time.'),
  ],
  orders: [
    n('stop-loss', 'Which order SELLS by itself when the price FALLS to your line?'),
    n('stop-loss', 'Pull the 🛡 handle on your purple line down to just under the green Floor line.', (r) => ({
      lines: [{ price: r.levels.boxLo * 0.985, label: 'Stop about here' }],
      spot: ['c-stop'],
    })),
    n('take-profit', 'Pull the 🎯 handle up to the red Ceiling line — that’s where sellers showed up before.', (r) => ({
      lines: [{ price: r.levels.boxHi * 0.995, label: 'Take-profit about here' }],
      spot: ['c-tp'],
    })),
    n('market-limit', 'Switch the trade box to “At a price”, drag the dashed line to the Floor, set $30 and press Place.', (r) => ({
      lines: [{ price: r.levels.boxLo * 1.005, label: 'Limit about here' }],
      spot: ['t-limit', 't-amount', 't-place'],
    })),
    n('slippage', 'A stop becomes “sell now” when touched. If the price jumps past it, the next available price is lower.'),
  ],
  risk: [
    n('position-size', '2% means 2 out of every 100. What is 2% of $100?', () => ({ formula: ['$100', '×', '2%', '=', '?'] })),
    n('position-size', 'First find how many shares: $2 ÷ risk per share. Then shares × price = dollars to buy.', (r) => {
      const p = plan4(r)
      return { formula: ['$2', '÷', usd(p.E - p.S), '=', (2 / (p.E - p.S)).toFixed(2) + ' shares', '×', usd(p.E), '=', usd(p.dollars)] }
    }),
    n('position-size', 'Set the amount you just worked out, press Buy, then pull the 🛡 handle down to the stop price.', (r) => ({
      lines: [{ price: plan4(r).S, label: 'Stop here' }],
      spot: ['t-amount', 't-buy', 'c-stop'],
    })),
    n('risk-reward', 'Reward ÷ risk. Reward = target − entry. Risk = entry − stop.', (r) => {
      const p = plan4(r)
      return { formula: [usd(p.T - p.E), '÷', usd(p.E - p.S), '=', '3', '→', '1 : 3'] }
    }),
    n('risk-reward', 'Pull the 🎯 handle up to the target price.', (r) => ({ lines: [{ price: plan4(r).T, label: 'Take-profit here' }], spot: ['c-tp'] })),
    n('plan', 'You chose the stop with a calm head. Does moving it further away help, or just make the loss bigger?'),
    n('leverage', 'Leverage multiplies the move. 10 × 10% = ?', () => ({ formula: ['10×', '×', '−10%', '=', '?'] })),
  ],
  strategies: [
    n('trend-following', 'Higher highs and higher lows = a trend. Which strategy rides trends?'),
    n('trend-following', 'Buy $25, then pull the 🛡 handle down just under the purple average line.', (r) => ({
      lines: [{ price: r.ma() * 0.98, label: 'Stop under the average' }],
      spot: ['t-amount', 't-buy', 'c-stop'],
    })),
    n('trend-following', 'Trend followers only stay while the trend lasts. Did it just break?'),
    n('trend-following', 'Press “Sell all” (or Done if you already sold).', () => ({ spot: ['t-sellall'] })),
    n('range', 'Sideways box → buy low near the floor, sell high near the ceiling.'),
    n('breakout', 'Breakout traders buy the burst — and keep the stop just under the old ceiling in case it fails.'),
    n('dca', 'Which strategy needs no guessing: the same amount, on a schedule?'),
  ],
  stocks: [
    n('pe', 'P/E = price ÷ profit per share.', () => ({ formula: ['$60', '÷', '$3', '=', '?'] })),
    n('pe', 'Lower P/E = you pay less for each $1 of profit.'),
    n('dividend', 'Yield = yearly dividend ÷ price, then × 100 for percent.', () => ({ formula: ['$1.80', '÷', '$60', '=', '0.03', '=', '?%'] })),
    n('earnings', 'Nobody knows if earnings will surprise up or down. What keeps a surprise from hurting?'),
    n('position-size', 'Either skip it, or set the amount to $25 or less and press Buy. Then press Done.', () => ({ spot: ['t-amount', 't-buy'] })),
    n('hours', 'When news arrives while the market is closed, the next open can jump.'),
    n('index', 'Which choice is one purchase that holds many companies?'),
  ],
  crypto: [
    n('scams', 'Red flags: “send first”, “double your money”, a countdown timer.'),
    n('fomo', 'Your plan was made calmly. That itchy feeling has a name: FOMO.'),
    n('fomo', 'Buy $5 or less (or nothing). Then press Done.', () => ({ spot: ['t-amount', 't-done'] })),
    n('seed', 'Your 12 words are the master key. Does real support ever need them?'),
    n('market-cap', 'Market cap = price × coins. 1 trillion × $1 = ?', () => ({ formula: ['1,000,000,000,000', '×', '$1', '=', '?'] })),
    n('seed', 'Offline + only you know the words = hardest to steal.'),
    n('stablecoin', 'A stablecoin tries to stay at one value. Which?'),
  ],
  final: [
    n('support', 'The floor is where the dips kept stopping inside the box.', (r) => ({ band: [r.levels.boxLo * 0.975, r.levels.boxLo * 1.025] })),
    n('position-size', '$2 ÷ (entry − stop) = shares. Shares × entry = dollars.', (r) => {
      const p = plan8(r)
      return { formula: ['$2', '÷', usd(p.E - p.S), '=', (2 / (p.E - p.S)).toFixed(2) + ' sh', '×', usd(p.E), '=', usd(p.dollars)] }
    }),
    n('risk-reward', 'Buy the amount, pull 🛡 down to the stop, pull 🎯 up to at least 2× as far above the entry.', (r) => {
      const p = plan8(r)
      return {
        lines: [
          { price: p.S, label: 'Stop here' },
          { price: p.E + 2.2 * (p.E - p.S), label: 'Take-profit here or higher' },
        ],
        spot: ['t-amount', 't-buy', 'c-stop', 'c-tp'],
      }
    }),
    n('fomo', 'Your stop is still safe below. Rumors scare people into selling at the bottom.'),
    n('scams', '“Guaranteed” + “hurry” = ?'),
    n('journal', 'Type one honest line into the journal box, then press Lock it in.', () => ({ spot: ['note'] })),
    n('revenge', 'Does one win change how much you should risk next time?'),
  ],
}

const GRADE_CONCEPTS: Record<string, (string | undefined)[]> = {
  basics: ['position-size', undefined],
  orders: ['market-limit', 'take-profit', 'stop-loss'],
  risk: ['position-size', 'stop-loss', 'risk-reward'],
  strategies: ['stop-loss', 'trend-following'],
  stocks: ['position-size'],
  crypto: ['fomo', 'volatility'],
  final: ['position-size', 'risk-reward', 'stop-loss', 'plan'],
}

function annotate(sc: Scenario): Scenario {
  const notes = NOTES[sc.id] ?? []
  sc.checkpoints = sc.checkpoints.map((cp, k) => {
    const note = notes[k]
    if (!note) return cp
    if (cp.make) {
      const make = cp.make
      return { at: cp.at, make: (r: TestRun) => ({ ...make(r), ...note }) as Task }
    }
    return { at: cp.at, task: { ...cp.task!, ...note } as Task }
  })
  const g = sc.grade
  const gc = GRADE_CONCEPTS[sc.id]
  if (g && gc) sc.grade = (r) => g(r).map((line, k) => ({ ...line, concept: gc[k] }))
  return sc
}

export const SCENARIOS: Record<string, Scenario> = Object.fromEntries(
  [basics, charts, orders, risk, strategies, stocks, crypto, final].map((s) => [s.id, annotate(s)]),
)
