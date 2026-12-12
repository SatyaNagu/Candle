import { type Section, say, quiz, tryIt, mission, test } from './types'

export const strategies: Section = {
  id: 'strategies',
  title: 'Strategies',
  kid: 'Game plans that traders use',
  lessons: [
    {
      id: 's1',
      title: 'Make a trading plan',
      sum: 'rules first, feelings never',
      steps: [
        say('Astronauts use a checklist before every launch 🚀 — even experts! Because excitement and fear make people skip steps. A **trading plan** is your checklist.'),
        say(
          'Before every trade, answer 4 questions: **Why** am I buying? **Where** do I get out if I’m wrong (stop)? **Where** do I take profit (target)? **How much** do I risk?',
          { pro: 'A written plan defines setup, entry trigger, stop, target, position size and max daily loss. Its main job is to remove in-the-moment emotional decisions.' },
        ),
        tryIt('Sort these thoughts: which ones come from a **plan**, and which from a **feeling**?', 'sorter', 'Sort all the cards', { deck: 'plan' }, {
          concept: 'plan',
          hint: 'A plan has numbers and reasons. A feeling has words like “I bet”, “hurry”, “surely”.',
          guide: { spot: ['board'] },
        }),
        say('Every strategy in this chapter is just a different plan. None of them wins every time — the trick is picking the one that **fits** the market and **sticking to it**.'),
        quiz('Which belongs in a trading plan?', ['Entry, stop, target and size', 'Only a good feeling', 'What a stranger online said'], 0, 'A plan answers: why in, where out (both ways), and how much.', {
          concept: 'plan',
          hint: 'Which answer has numbers in it?',
        }),
      ],
    },
    {
      id: 's2',
      title: 'Buy & hold (and the snowball)',
      sum: 'the simplest strategy of all',
      steps: [
        say('The simplest plan: buy something good and **hold it for years**, ignoring the daily wiggles. Crypto fans call it **HODL** (a famous typo of “hold”). 💎'),
        say(
          'The secret power is **compounding**: your gains earn their own gains, like a snowball rolling downhill ☃️. Year one is slow, year twenty is huge. Time matters more than timing.',
          { pro: 'Compounding: FV = PV × (1 + r)^n. Broad stock indexes have historically risen over long periods, with deep drawdowns along the way (e.g. −50% in 2008).' },
        ),
        tryIt('Roll the snowball! Drag the **years** and the **monthly add**. Watch how time makes it explode.', 'snowball', 'Roll for 30 years', undefined, {
          concept: 'hold-compound',
          hint: 'Drag the years slider all the way to 30.',
          guide: { spot: ['board'] },
        }),
        quiz('$100 grows 10% a year for 2 years. About how much?', ['$121', '$120', '$200'], 0, '$100 → $110 → $121. Year two grows on the gain too.', {
          concept: 'hold-compound',
          hint: 'Do it one year at a time: 10% of 100, then 10% of the new amount.',
          guide: { formula: ['$100', '×', '1.10', '=', '$110', '×', '1.10', '=', '?'] },
        }),
      ],
    },
    {
      id: 's3',
      title: 'Dollar-cost averaging',
      sum: 'buy a little, on a schedule, forever',
      steps: [
        say('Nobody can pick the perfect day to buy. So **don’t try**. Buy the **same dollar amount** on a schedule — like $10 every week — no matter the price. That’s **DCA**. 🗓️'),
        say(
          'When prices are low, your $10 buys **more**. When they’re high, it buys **less**. Your average price ends up smooth, and you never have to guess.',
          { pro: 'DCA reduces timing risk and regret. Lump-sum investing wins more often in rising markets mathematically, but DCA is easier to stick with — and sticking with it is what matters.' },
        ),
        tryIt('Race them: **all at once** vs. **a bit each week**. Roll the dice a few times — different markets give different winners.', 'dca', 'Run the race 3 times', undefined, {
          concept: 'dca',
          hint: 'Press “New market” three times and watch which runner wins each time.',
          guide: { spot: ['board'] },
        }),
        mission('Try DCA on the live market: buy the **same thing** on **two different days**. Use the clock to fast-forward.', 'dca', 'Buy the same asset on 2 different days', {
          concept: 'dca',
          hint: 'Buy $5 of Whole Pie Fund, speed up the clock until the next day, then buy $5 again.',
          guide: { spot: ['t-buy', 'clock'] },
        }),
        quiz('You buy $10 every week. The price halves this week. What happens?', ['Your $10 buys twice as much', 'Same amount of coins', 'You must skip'], 0, 'Same dollars, cheaper price = more coins.', {
          concept: 'dca',
          hint: 'If something costs half, how many can $10 buy?',
        }),
      ],
    },
    {
      id: 's4',
      title: 'Trend following',
      sum: 'surf the wave, jump off before it crashes',
      steps: [
        say('Surfers don’t fight waves — they wait for a good one, ride it, and jump off before the rocks. 🏄 **Trend followers** do that with prices.'),
        say(
          'A simple rule: buy when the **fast average** crosses **above** the slow one; sell when it crosses **below**. The stop sits under the trend. You’ll miss the exact bottom and top — and that’s fine.',
          { pro: 'Moving-average crossover systems are classic trend-following rules. They lose in choppy, sideways markets (whipsaws) and win big in long trends.' },
        ),
        tryIt('Test the rule on past prices (that’s called **backtesting**). Compare it with just holding.', 'backtest', 'Run the backtest on 3 markets', undefined, {
          concept: 'trend-following',
          hint: 'Press “Test on a new market” three times. Watch when the rule wins and when it loses.',
          guide: { spot: ['board'] },
        }),
        quiz('A trend follower sees the price fall below its moving average. They…', ['get out', 'buy more', 'add leverage'], 0, 'The wave is over — jump off.', {
          concept: 'trend-following',
          hint: 'Surfers jump off when the wave ends.',
        }),
      ],
    },
    {
      id: 's5',
      title: 'Swing & range trading',
      sum: 'ping-pong between the floor and ceiling',
      steps: [
        say('Sometimes prices just bounce sideways in a box, like a ping-pong ball 🏓. **Range traders** buy near the **floor** and sell near the **ceiling**.'),
        say(
          'Swing traders hold for a few days to catch one “swing”. Always with a stop **just under the floor** — because one day, someone smashes the ball off the table (a breakout).',
          { focus: 'levels', pro: 'Mean-reversion strategies buy weakness near support and sell strength near resistance. They work in ranges and fail in strong trends, so traders filter by market regime.' },
        ),
        mission(
          'On the live chart, find the floor. Place a **limit buy** near it — “buy only if it comes back to the floor.”',
          'limit-buy',
          'Place a limit buy near the floor',
          { concept: 'range', focus: 'levels', hint: 'Switch the trade box to “At a price” and drag the dashed line down to the green floor line.', guide: { spot: ['t-limit', 't-place'] } },
        ),
        quiz('In a range from $40 to $50, where does a range trader buy?', ['Near $40', 'Near $50', 'At $45 always'], 0, 'Buy near the floor, sell near the ceiling.', {
          concept: 'range',
          hint: 'Buy low, sell high: which is the floor?',
        }),
      ],
    },
    {
      id: 's6',
      title: 'Breakouts',
      sum: 'when the price bursts out of the box',
      steps: [
        say('A crowd pushes on a gate. A few people — nothing happens. **Everyone at once** — the gate bursts open! 🚪 That’s a **breakout**: price smashing through a ceiling or floor.'),
        say(
          'Breakout traders buy the burst, with a stop just **under the old ceiling**. Trust breakouts with **big volume**. If the price falls right back into the box, it was a **fakeout** — the stop gets you out.',
          { pro: 'Breakout entries often wait for a close beyond the level, or a retest of it. Volume expansion improves the odds. Failed breakouts can reverse sharply as trapped buyers sell.' },
        ),
        tryIt('Which breakout would a pro trust? Tap the stronger one.', 'volume', 'Pick the real breakout', { mode: 'breakout' }, {
          concept: 'breakout',
          hint: 'Real breakouts have a big crowd — look at the volume bars under the jump.',
          guide: { spot: ['board'] },
        }),
        quiz('Price breaks above $50, then falls back to $47 inside the old box. That’s…', ['a fakeout', 'a dividend', 'a golden cross'], 0, 'It broke out, then failed — a false breakout.', {
          concept: 'breakout',
          hint: 'Did the breakout stick?',
        }),
      ],
    },
    {
      id: 's7',
      title: 'The truth about day trading',
      sum: 'why most day traders lose — and what to do instead',
      steps: [
        say('**Day trading** means buying and selling within the **same day**, many times. It looks exciting online. The truth is less fun. 😬'),
        say(
          'A huge study of everyone who day-traded in Brazil found that about **97%** of people who kept going for 300+ days **lost money**. Only about **1%** earned more than minimum wage. Fees and spreads eat you alive.',
          { pro: 'Chague, De-Losso & Giovannetti (2019). Similar results: Barber, Lee, Liu & Odean (Taiwan) found under 1% of day traders reliably profitable after fees. Note: the US $25,000 “pattern day trader” rule was replaced in 2026 by intraday margin standards (FINRA Rule 4210 amendments).' },
        ),
        tryIt('Simulate a day trader: lots of small trades, a coin-flip edge, and **fees**. Turn fees on and see what happens.', 'rr', 'See fees drain a day trader', { mode: 'daytrade' }, {
          concept: 'day-trading',
          hint: 'Switch fees ON and press Simulate.',
          guide: { spot: ['board'] },
        }),
        say('Smarter path: **practice** (like here), **backtest** your ideas on old prices, and trade **less often** with a plan. Boring beats broke.'),
        quiz('What should you do before trying a strategy with real money?', ['Practice and backtest it', 'Borrow money', 'Skip the stop'], 0, 'Test with pretend money and old prices first.', { concept: 'day-trading', hint: 'What are you doing right now in Candle?' }),
      ],
    },
    {
      id: 's8',
      title: 'Chapter test: Strategies',
      sum: 'pick the right tool for each market mood',
      test: true,
      steps: [
        say('Test time! One market, three moods: a trend, a boring box, and a breakout. Choose the right strategy for each — and act on it.'),
        test('Pick the right tool', 'strategies'),
      ],
    },
  ],
}
