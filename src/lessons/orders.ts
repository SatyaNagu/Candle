import { type Section, say, quiz, tryIt, mission, test } from './types'

export const orders: Section = {
  id: 'orders',
  title: 'Orders',
  kid: 'Smart ways to buy and sell',
  lessons: [
    {
      id: 'o1',
      title: 'Market vs limit orders',
      sum: '“buy now” vs “buy at my price”',
      unlocks: ['limit'],
      steps: [
        say('Every time you pressed **Buy** so far, you used a **market order**: “Buy right now, at whatever the price is.” Fast and simple. 🏃'),
        say(
          'A **limit order** is different: “Only buy if the price drops to **$X**.” Like telling a shop: *call me if it goes on sale.* You control the price — but it might **never** fill.',
          { pro: 'Market orders guarantee execution but not price. Limit orders guarantee price (or better) but not execution. Limit buys sit below the current price; limit sells sit above it.' },
        ),
        tryIt('Drag the **limit line** below the price, then press **Play** and see if your order fills.', 'orders', 'Get a limit buy to fill', { mode: 'limit' }, {
          concept: 'market-limit',
          hint: 'Put the line a little below the current price — not too far, or the price may never reach it.',
          guide: { spot: ['board'] },
        }),
        say('After this lesson, the trade box gets an **“At a price”** switch. Your cash is set aside while a limit order waits.'),
        mission(
          'Place a **limit buy** on the live market: in the trade box switch to **At a price**, drag the dashed line a bit **below** the current price, and press **Place**.',
          'limit-buy',
          'Place a limit buy order',
          { concept: 'market-limit', hint: 'Find the “At a price” switch in the trade box. Then drag the dashed line on the chart down a little.', guide: { spot: ['t-limit', 't-place'] } },
        ),
        quiz('You place a limit buy at $90. The price never drops below $95. What happens?', ['Nothing — it doesn’t fill', 'It buys at $95', 'It buys at $90 anyway'], 0, 'A limit only fills at your price or better.', {
          concept: 'market-limit',
          hint: 'A limit says “ONLY at my price or better”.',
        }),
      ],
    },
    {
      id: 'o2',
      title: 'The safety stop (stop-loss)',
      sum: 'the seatbelt every trade needs',
      unlocks: ['stop'],
      steps: [
        say('What if you buy and the price keeps falling… and falling? A **stop-loss** 🛡️ is your seatbelt: it **sells automatically** if the price falls to a line you choose.'),
        say(
          'You set it **before** trouble starts, at the price where you’d say: “OK, I was wrong.” Then a small loss **can’t** grow into a huge one — even while you sleep.',
          { pro: 'A stop order becomes a market order once the stop price trades. Common placements: just below support, below a moving average, or a fixed % below entry sized to your risk budget.' },
        ),
        tryIt('Drag the **stop line** under the price, then press **Play** on a falling market. Compare with and without a stop.', 'orders', 'Watch a stop save you from a big fall', { mode: 'stop' }, {
          concept: 'stop-loss',
          hint: 'Put the shield line a little under the current price, then press Play.',
          guide: { spot: ['board'] },
        }),
        say(
          'One warning: a stop is a **safety net with holes**. If the price **jumps** past it (a gap after bad news), it sells at the next available price — lower than your line. Still way better than no net!',
          { focus: 'gap' },
        ),
        mission(
          'On the live market: **own something** (buy a little if you need to), then grab the **🛡 handle** on your purple position line and **drag it down** to set a stop.',
          'stop-loss',
          'Set a safety stop on something you own',
          { concept: 'stop-loss', hint: 'Your purple line shows where you bought. The 🛡 tab on its right side drags down.', guide: { spot: ['c-stop'] } },
        ),
        quiz('When is the best time to decide your stop?', ['Before you buy', 'After it has crashed', 'Never'], 0, 'Decide with a calm head — before emotions show up.', {
          concept: 'stop-loss',
          hint: 'Seatbelts go on before the trip…',
        }),
      ],
    },
    {
      id: 'o3',
      title: 'Take-profit',
      sum: 'selling high without staring at the screen',
      unlocks: ['tp'],
      steps: [
        say('A **take-profit** 🎯 is the happy twin of the stop: it **sells automatically** when the price **rises** to your target, so you keep the profit.'),
        say(
          'Good spots for a take-profit: just under a **ceiling** (resistance), or at a price that makes the reward **2–3× bigger** than your risk. More on that in the Risk chapter!',
          { pro: 'Take-profit orders are limit sells above the market. Paired with a stop, they form a “bracket”: the trade has a defined worst case and a defined target.' },
        ),
        tryIt('Set a **take-profit** line above the price and press **Play**. Did it catch the top?', 'orders', 'Get a take-profit to fill', { mode: 'tp' }, {
          concept: 'take-profit',
          hint: 'Put the target line a little above the current price, then press Play.',
          guide: { spot: ['board'] },
        }),
        mission(
          'On the live market: drag the **🎯 handle** on a position line **up** to set a take-profit.',
          'take-profit',
          'Set a take-profit on something you own',
          { concept: 'take-profit', hint: 'If you own nothing, buy $5 first. Then drag the 🎯 tab on your purple line upward.', guide: { spot: ['c-tp'] } },
        ),
        quiz('You buy at $50 with a take-profit at $60. The price hits $61. What happens?', ['It sells around $60–61 for a profit', 'It buys more', 'Nothing'], 0, 'Target reached → it sells.', {
          concept: 'take-profit',
          hint: 'The price went past your target…',
        }),
      ],
    },
    {
      id: 'o4',
      title: 'The order book & slippage',
      sum: 'who is on the other side of your trade',
      steps: [
        say('When you buy, someone sells to you. The **order book** is the waiting list: buyers lined up at the **bid** prices, sellers lined up at the **ask** prices. 📒'),
        say(
          'A small order takes the first seller in line. A **huge** order eats through many sellers at higher and higher prices. Getting a worse price than expected is called **slippage**.',
          { pro: 'Market depth determines price impact. Thinly traded assets (small caps, small coins) have shallow books, so even modest orders slip. Fast news moves and gaps cause slippage on stops too.' },
        ),
        tryIt('Buy a tiny order, then a **giant** one. Watch it eat through the sellers.', 'book', 'See slippage on a big order', undefined, {
          concept: 'slippage',
          hint: 'Press the small buy, then the big buy, and compare the average prices.',
          guide: { spot: ['board'] },
        }),
        say('That’s why big, popular assets (like Bitcoin or big stocks) are easier to trade: they have **liquidity** — lots of people waiting on both sides.'),
        quiz('Your stop is at $90. Bad news overnight; the stock opens at $80. Where does it sell?', ['Around $80', 'Exactly $90', 'It doesn’t sell'], 0, 'The price jumped past the stop, so it sells at the next price: about $80.', {
          concept: 'slippage',
          hint: 'Was there ever a price of $90 after the bad news?',
        }),
      ],
    },
    {
      id: 'o5',
      title: 'Chapter test: Orders',
      sum: 'set traps that work while you’re away',
      test: true,
      steps: [
        say('Test time! You own a stock and you’re going away for a week. Set up **orders that work for you** — then watch what they do while you’re gone.'),
        test('Set your traps', 'orders'),
      ],
    },
  ],
}
