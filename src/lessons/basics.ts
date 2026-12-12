import { type Section, say, quiz, tryIt, mission, test } from './types'

export const basics: Section = {
  id: 'basics',
  title: 'Basics',
  kid: 'What trading really is',
  lessons: [
    {
      id: 'b1',
      title: 'Hi, I’m Wick!',
      sum: 'what trading is, and how this app works',
      steps: [
        say(
          'Hi! I’m **Wick**, a tiny flame. 🔥 I’m going to teach you how trading works — for stocks AND crypto — step by step, like you’re five. No boring words without pictures, I promise.',
        ),
        say(
          '**Trading** means buying something and selling it later. If you sell for more than you paid, you made a **profit**. If you sell for less, that’s a **loss**. That’s the whole game!',
          { pro: 'Traders buy and sell financial assets (stocks, crypto, funds) aiming to profit from price changes. Investing usually means holding for years; trading means days to months.' },
        ),
        say(
          'Look at this chart — that line is a price moving, right now. You have **$100 of pretend money** in your pocket (top right). Nothing here is real money, so you can’t break anything.',
          { focus: 'price' },
        ),
        say(
          'One BIG secret first: **nobody knows the future.** Not me, not experts, not loud people online. Good traders don’t guess better — they **protect themselves** better. You’ll learn how.',
        ),
        mission('Time for a peek into the **Trade room** — the place where you practise with your $100. Open it with the **Trade** button at the top, then **tap a different coin** (like Ethereum ◆) in the row above the chart.', 'open-crypto', 'Open the Trade room and look at another coin', {
          concept: 'crypto',
          hint: 'The coins sit in the row above the chart, on the right side: Bitcoin, Ethereum, Solana, MoonPup. Tap one you are not looking at yet.',
          guide: { spot: ['asset-ETH'] },
        }),
        quiz('So what does a trader hope for?', ['Buy low, sell higher', 'Buy high, sell lower', 'Never sell'], 0, 'Buy low, sell higher — and keep losses small when it doesn’t work out.', {
          concept: 'trading',
          hint: 'Profit = selling for MORE than you paid.',
        }),
      ],
    },
    {
      id: 'b2',
      title: 'What is a stock?',
      sum: 'owning a slice of a real company',
      steps: [
        say(
          'Imagine your friend runs a lemonade stand 🍋 and needs money for a bigger stand. You give $10 and get a **slice of the stand**. If the stand sells tons of lemonade, your slice is worth more!',
        ),
        say(
          'A **stock** (also called a **share**) is exactly that: a tiny slice of a real company. Big companies are cut into millions or billions of slices, and people buy and sell those slices all day.',
          { pro: 'A share is a unit of ownership (equity) in a company. Shareholders benefit from the company’s growth and may receive dividends.' },
        ),
        tryIt('Here’s a pretend company cut into 10 slices. **Buy some slices**, then press **“Great year!”** and watch what happens to your slices.', 'slices', 'Buy 2 or more slices and have a great year', undefined, {
          concept: 'stock',
          hint: 'Tap slices of the pie to buy them, then press the “Great year!” button.',
          guide: { spot: ['board'] },
        }),
        say(
          'In our practice market, **Snack Shack 🍪, RoboPals 🤖 and Zapp Motors ⚡** are made-up companies, and **Whole Pie Fund 🥧** holds a little of all of them. Real ones work the same way.',
          { asset: 'ROBO' },
        ),
        quiz('You own 5 out of 100 slices of a company. How much of it do you own?', ['5%', '50%', '0.5%'], 0, '5 out of 100 = 5%. If the company becomes worth more, so does your 5%.', {
          concept: 'stock',
          hint: 'Out of 100 means “percent”. 5 out of 100 = ?',
        }),
      ],
    },
    {
      id: 'b3',
      title: 'What is crypto?',
      sum: 'internet money and the blockchain notebook',
      steps: [
        say(
          '**Crypto** is money that lives only on the internet. There is no bank in charge. So who keeps track of who owns what? A **giant shared notebook** called a **blockchain**.',
        ),
        say(
          'Thousands of computers each keep a copy of that notebook. New pages (called **blocks**) are added in order, and each page is locked to the one before it — like links in a chain ⛓️.',
          { pro: 'A blockchain is a distributed ledger. Each block contains a hash of the previous block, so altering history would break every later link and be rejected by the network.' },
        ),
        tryIt('Try to **cheat the notebook**: change a number on an old page and see what happens to the chain.', 'chain', 'Tamper with an old block', undefined, {
          concept: 'crypto',
          hint: 'Tap “Change it” on one of the older pages and watch the pages after it.',
          guide: { spot: ['board'] },
        }),
        say(
          '**Bitcoin** (2009) was the first crypto. Then came thousands more, like **Ethereum** and **Solana**. In our practice market they have real names but **pretend prices**.',
          { asset: 'BTC' },
        ),
        quiz('Why is it hard to cheat a blockchain?', ['Everyone has a copy, so a changed copy doesn’t match', 'It has a very long password', 'A bank checks it'], 0, 'A changed page breaks the chain and doesn’t match the thousands of other copies.', {
          concept: 'crypto',
          hint: 'Think about what you saw when you changed one page.',
        }),
      ],
    },
    {
      id: 'b4',
      title: 'Why do prices move?',
      sum: 'the tug-of-war between buyers and sellers',
      steps: [
        say(
          'Prices move because of a **tug-of-war** 🪢. On one side: **buyers** who want it. On the other side: **sellers** who want to get rid of it.',
        ),
        say(
          'More buyers than sellers? Buyers have to offer more → **price goes up**. More sellers than buyers? Sellers have to accept less → **price goes down**. Economists call it **supply and demand**.',
          { pro: 'Price is set where buy and sell orders meet. Excess demand (more buy pressure) lifts the price; excess supply lowers it.' },
        ),
        tryIt('Be the market! Drag the **buyers** and **sellers** sliders. Make the price go **up 20%**, then make it go **down**.', 'tugofwar', 'Push the price up 20%, then down', undefined, {
          concept: 'supply-demand',
          hint: 'More buyers than sellers pushes the price up. Drag the buyers slider far right first.',
          guide: { spot: ['board'] },
        }),
        say('What changes how many people want to buy? **News**, how well a company is doing, hype, fear, and the whole market’s mood. Watch for 📰 pins on the chart — that’s news hitting.', { focus: 'news' }),
        quiz('Lots of people suddenly want to sell, and few want to buy. The price…', ['goes up', 'goes down', 'stays still'], 1, 'Sellers must lower their price to find buyers, so it goes down.', {
          concept: 'supply-demand',
          hint: 'More sellers than buyers → who has to give in?',
        }),
      ],
    },
    {
      id: 'b5',
      title: 'Your first trade',
      sum: 'buying a slice with just a few dollars',
      steps: [
        say('One Bitcoin costs about {price:BTC} in our practice market. You have $100. Can you buy Bitcoin? **Yes!** You can buy a **slice**.', { asset: 'BTC' }),
        tryIt('Drag the dollar amount and see how big a slice of each thing you get.', 'cake', 'Drag the amount to exactly $10', undefined, {
          concept: 'fraction',
          hint: 'Drag the big dollar number left or right until it says $10.',
          guide: { spot: ['board'] },
        }),
        say(
          'This is called a **fractional share** (or a fraction of a coin). Your slice goes up and down by the **same percent** as a whole coin. $10 is plenty to learn with.',
          { pro: 'Most modern brokers and every crypto exchange support fractional quantities, so position size is set in dollars rather than whole units.' },
        ),
        mission(
          'Your turn — a real (pretend) trade! In the **trade box** at the bottom-right of the chart, make the amount **$10**, then press **Buy**. Pick anything you like.',
          'buy-any',
          'Buy $10 of anything',
          { concept: 'fraction', hint: 'Drag the $ number in the trade box (or tap it to type 10), then press the green Buy button.', guide: { spot: ['t-amount', 't-buy'] } },
        ),
        quiz('A coin costs $50,000. You spend $5. What do you own?', ['0.0001 of a coin', '5 coins', 'Nothing, $5 is too little'], 0, '$5 ÷ $50,000 = 0.0001 of a coin. Small slice, same ride.', {
          concept: 'fraction',
          hint: 'Slice = dollars ÷ price.',
          guide: { formula: ['$5', '÷', '$50,000', '=', '?'] },
        }),
      ],
    },
    {
      id: 'b6',
      title: 'Profit, loss & percent',
      sum: 'counting wins and losses the smart way',
      steps: [
        say('If you buy at $10 and sell at $12, you made **$2 profit**. If you sell at $8, that’s a **$2 loss**. Easy!'),
        say(
          'But traders talk in **percent** 📏. +$2 on a $10 thing is **+20%**. +$2 on a $1,000 thing is only +0.2%. Percent lets you compare fairly: **(new − old) ÷ old**.',
          { pro: 'Return = (P₁ − P₀) / P₀. Percent returns make results comparable across assets with very different prices.' },
        ),
        tryIt('Drag the **buy** and **sell** prices. Find a trade that makes exactly **+50%**.', 'profit', 'Make a +50% trade', undefined, {
          concept: 'percent',
          hint: 'If you buy at $10, what sell price is 50% more? Half of 10 is 5…',
          guide: { formula: ['$10', '+', '50% of $10', '=', '$15'] },
        }),
        say(
          'A loss you haven’t sold yet is **unrealized** — it can still change. When you sell, it becomes **realized**: locked in. Your pocket (top right) shows both.',
        ),
        mission('Sell something you own (any amount) to lock in a real result. Press **Sell** in the trade box.', 'sell-any', 'Sell some of anything you own', {
          concept: 'percent',
          hint: 'Open the chart of something you own (it has a dot in the row at the top), then press Sell.',
          guide: { spot: ['t-sell'] },
        }),
        quiz('A stock goes from $20 to $25. What’s the change?', ['+25%', '+5%', '+20%'], 0, '(25 − 20) ÷ 20 = 5 ÷ 20 = 25%.', {
          concept: 'percent',
          hint: '(new − old) ÷ old.',
          guide: { formula: ['(', '$25', '−', '$20', ')', '÷', '$20', '=', '?'] },
        }),
      ],
    },
    {
      id: 'b7',
      title: 'Bid, ask, spread & fees',
      sum: 'the hidden costs of every trade',
      steps: [
        say(
          'A fruit stand buys apples from farmers for **95¢** and sells them for **$1.05** 🍎. The stand makes a little on every apple. Markets work the same way!',
        ),
        say(
          'The price you **pay** when buying is the **ask** (a bit higher). The price you **get** when selling is the **bid** (a bit lower). The gap between them is the **spread**.',
          { focus: 'spread', pro: 'Market makers quote a bid and an ask. The spread is their compensation and your cost; it is wider for less liquid or more volatile assets.' },
        ),
        tryIt('Buy an apple and sell it right back. **How much did you lose?** Then try the busy market.', 'spread', 'Buy and sell back instantly', undefined, {
          concept: 'spread',
          hint: 'Press “Buy” then “Sell back” and watch your coins.',
          guide: { spot: ['board'] },
        }),
        say(
          'Some places also charge a **fee**. Most US stock apps charge **$0** per trade today. Crypto exchanges often take about **0.1% to 0.6%** of each trade. Here, crypto fees are 0.4% and MoonPup is 0.6%.',
        ),
        quiz('The bid is $99 and the ask is $101. You buy and sell instantly. What happens?', ['You lose about $2', 'You make $2', 'Nothing'], 0, 'Buy at $101, sell at $99. The spread cost you $2.', {
          concept: 'spread',
          hint: 'You BUY at the ask and SELL at the bid.',
        }),
      ],
    },
    {
      id: 'b8',
      title: 'When markets are open',
      sum: 'stocks take breaks, crypto never sleeps',
      steps: [
        say(
          'US stocks have a main session from **9:30 AM to 4 PM** (New York time) on weekdays 🔔. Since December 2026, some exchanges also run quiet **overnight** sessions, but most trading still happens in the main one.',
          { pro: 'As of Dec 2026, several US venues trade 23 hours a day, 5 days a week (Sun 9 PM – Fri 8 PM ET, with a daily pause). Overnight volume is under 1% of the total, so spreads are wider. Our practice market models only the main session.' },
        ),
        say('**Crypto never sleeps** 🌙 — it trades 24 hours a day, 7 days a week, even on holidays.'),
        tryIt('Spin the clock. Find a time when **crypto is open but stocks are closed**.', 'clock', 'Find a time when only crypto trades', undefined, {
          concept: 'hours',
          hint: 'Try a weekend, or late at night.',
          guide: { spot: ['board'] },
        }),
        say(
          'News that arrives while stocks are closed piles up. When the bell rings, the price can **jump** to a new level — that’s called a **gap**. After you buy a US stock, the trade **settles** one business day later (T+1).',
          { focus: 'gap' },
        ),
        mission(
          'Buy **$5 of a stock** (like Snack Shack). If stocks are closed right now, your order waits for the opening bell — use **Skip to the open** on the clock if you like.',
          'buy-stock',
          'Buy a stock (or queue one for the open)',
          { concept: 'hours', asset: 'SNAX', hint: 'Snack Shack is on the chart. Set $5 and press Buy.', guide: { spot: ['t-amount', 't-buy'] } },
        ),
        quiz('It’s Saturday. Which can you trade in our practice market?', ['Crypto', 'Stocks', 'Nothing'], 0, 'Crypto trades every day. Stocks wait for Monday.', { concept: 'hours', hint: 'Which one never sleeps?' }),
      ],
    },
    {
      id: 'b9',
      title: 'Chapter test: Basics',
      sum: 'your first trading day, live',
      test: true,
      steps: [
        say('Time to show what you learned! This isn’t a normal quiz — a market will **play out live**, and I’ll pause whenever you need to make a move. You can use hints, but they cost a few points.'),
        test('Your first trading day', 'basics'),
      ],
    },
  ],
}
