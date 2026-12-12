import { type Section, say, quiz, tryIt, mission, test } from './types'

export const stocks: Section = {
  id: 'stocks',
  title: 'Stocks',
  kid: 'How companies make prices move',
  lessons: [
    {
      id: 'st1',
      title: 'Companies, earnings & news',
      sum: 'report-card day for companies',
      steps: [
        say('Four times a year, companies show their **report card** 📋: how much they sold (**revenue**) and how much they kept as profit (**earnings**).'),
        say(
          'If the grades are **better than people expected**, the price often jumps. If **worse**, it drops — even if the company still made money! Prices react to **surprises**.',
          { pro: 'Earnings per share (EPS) vs. consensus estimates drives the reaction, along with guidance (what the company expects next). Big moves usually happen at the next open as a gap.' },
        ),
        say('News works the same way: a hit product, a recall, a new boss. In our practice market, watch for 📰 pins and **earnings** pins on the stock charts.', { focus: 'news', asset: 'ROBO' }),
        mission('Fast-forward time with the clock and watch **at least one whole day** go by. Keep an eye out for news pins!', 'watch-day', 'Let one practice day pass', {
          concept: 'earnings',
          hint: 'Tap the clock pill at the bottom-left of the chart to speed time up.',
          guide: { spot: ['clock'] },
        }),
        quiz('Profit was good, but LOWER than everyone expected. The price might…', ['fall', 'double'], 0, 'Prices react to the surprise, not just the result.', {
          concept: 'earnings',
          hint: 'Was it better or worse than expected?',
        }),
      ],
    },
    {
      id: 'st2',
      title: 'The P/E ratio',
      sum: 'is this stock pricey or cheap?',
      steps: [
        say('Two lemonade stands each make **$10 profit a year** 🍋. One is for sale for $100, the other for $500. Which is the better deal?'),
        say(
          '**P/E = price ÷ profit (earnings) per share.** The first stand has P/E 10: you pay 10 years of profit. The second has P/E 50. Unless it grows much faster, the first is cheaper.',
          { pro: 'P/E compares valuation across companies. High P/E often means high expected growth; compare within an industry. Negative earnings make P/E meaningless.' },
        ),
        tryIt('Two shops are for sale. Drag their prices and profits, then pick the **better deal**.', 'pe', 'Pick the cheaper shop by P/E', undefined, {
          concept: 'pe',
          hint: 'Divide each price by its profit. The smaller number is the better deal.',
          guide: { spot: ['board'] },
        }),
        quiz('Price $40, profit per share $2. What’s the P/E?', ['20', '80', '2'], 0, '$40 ÷ $2 = 20.', {
          concept: 'pe',
          hint: 'Price ÷ earnings.',
          guide: { formula: ['$40', '÷', '$2', '=', '?'] },
        }),
      ],
    },
    {
      id: 'st3',
      title: 'Dividends',
      sum: 'getting paid just for owning',
      steps: [
        say('Some companies share their profit with owners as cash: a **dividend** 💰. Like owning a chicken that lays eggs — you keep the eggs, or hatch them into more chickens!'),
        say(
          '**Dividend yield = yearly dividend ÷ price.** Snack Shack 🍪 pays about 3% a year in our practice market, a little every quarter. On payout day, the price usually dips by about the dividend.',
          { asset: 'SNAX', pro: 'Dividends are paid to holders on the record date; the stock drops by roughly the dividend on the ex-dividend date. Reinvesting dividends (DRIP) compounds returns over time.' },
        ),
        tryIt('Collect eggs! Set how many shares you own, and switch **reinvest** on and off to see the difference after 20 years.', 'dividend', 'Turn on reinvesting', undefined, {
          concept: 'dividend',
          hint: 'Flip the “Reinvest” switch on and compare the two numbers.',
          guide: { spot: ['board'] },
        }),
        mission('Buy a little **Snack Shack** so you can collect dividends while you learn.', 'buy-stock', 'Own some Snack Shack', {
          concept: 'dividend',
          asset: 'SNAX',
          hint: 'Snack Shack is on the chart now. Set $5–10 and press Buy.',
          guide: { spot: ['t-amount', 't-buy'] },
        }),
        quiz('A $50 stock pays $2 a year. What’s the yield?', ['4%', '2%', '25%'], 0, '$2 ÷ $50 = 4%.', {
          concept: 'dividend',
          hint: 'Dividend ÷ price.',
          guide: { formula: ['$2', '÷', '$50', '=', '?'] },
        }),
      ],
    },
    {
      id: 'st4',
      title: 'Index funds & ETFs',
      sum: 'buy the whole fruit basket',
      steps: [
        say('Picking the one best company is hard — even for pros. What if you could buy **all of them** at once? 🧺 That’s an **index fund**.'),
        say(
          'The **S&P 500** is a list of ~500 big US companies (it was around **7,250** in December 2026). An S&P 500 fund owns them all. An **ETF** is a fund you buy and sell like a stock. Since 2024 there are even Bitcoin and Ether ETFs.',
          { asset: 'PIE', pro: 'ETFs track an index at very low cost (expense ratios often under 0.1%/yr). Most professional fund managers underperform their index over long periods after fees.' },
        ),
        mission('Buy some **Whole Pie Fund 🥧** — one purchase, a slice of every company in Pie Land.', 'buy-fund', 'Own some Whole Pie Fund', {
          concept: 'index',
          asset: 'PIE',
          hint: 'Whole Pie Fund is on the chart. Set an amount and press Buy.',
          guide: { spot: ['t-amount', 't-buy'] },
        }),
        quiz('Why do many beginners start with index funds?', ['Diversified, simple and low cost', 'They double every month'], 0, 'One purchase, many companies, tiny fees.', { concept: 'index', hint: 'Think fruit basket vs. one apple.' }),
      ],
    },
    {
      id: 'st5',
      title: 'Bulls, bears & big words',
      sum: 'bull markets, bear markets, IPOs, splits and shorts',
      steps: [
        say('A **bull** attacks by tossing its horns **up** 🐂 → a **bull market** is a long rise. A **bear** swipes its paws **down** 🐻 → a **bear market** is a long fall (often −20% or more).'),
        say(
          'Right now (December 2026) crypto is in a bear market: Bitcoin fell from about **$126,000** (Oct 2025) to around **$50,000**. Markets move in big seasons, not just days.',
        ),
        say(
          'More words: an **IPO** is a company’s first day selling shares to the public. A **stock split** cuts shares into smaller slices (same pizza, more slices). **Short selling** is betting on a fall — with unlimited risk. Not for beginners!',
          { pro: 'Shorting borrows shares to sell now and buy back later; losses are theoretically unlimited and borrow fees apply. Splits change share count and price but not company value.' },
        ),
        tryIt('Bull or bear? Sort these headlines.', 'sorter', 'Sort all the headlines', { deck: 'bullbear' }, {
          concept: 'bull-bear',
          hint: 'Good news that lifts prices for a long time = bull. Long falls = bear.',
          guide: { spot: ['board'] },
        }),
        quiz('A stock splits 2-for-1. Your 1 share at $100 becomes…', ['2 shares at $50', '2 shares at $100', '1 share at $50'], 0, 'More slices, same pizza.', {
          concept: 'bull-bear',
          hint: 'The total value doesn’t change.',
        }),
      ],
    },
    {
      id: 'st6',
      title: 'Chapter test: Stocks',
      sum: 'earnings week, live',
      test: true,
      steps: [
        say('Test time! A company is about to report earnings. Work out its P/E and dividend, then decide how to play the big day.'),
        test('Earnings week', 'stocks'),
      ],
    },
  ],
}
