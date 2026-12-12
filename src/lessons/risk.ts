import { type Section, say, quiz, tryIt, mission, test } from './types'

export const risk: Section = {
  id: 'risk',
  title: 'Risk',
  kid: 'Protecting your money',
  lessons: [
    {
      id: 'r1',
      title: 'Calm lakes and stormy seas',
      sum: 'volatility: how wild a price can swing',
      steps: [
        say('Here’s the most important chapter. Traders who last aren’t the smartest — they’re the ones who **protect their money**. 🛡️ Let’s start with **volatility**.'),
        say(
          '**Volatility** is how wildly a price swings. Whole Pie Fund 🥧 is a calm lake. MoonPup 🐶 is a stormy sea. Storms can give you a huge wave… or flip your boat.',
          { focus: 'volatility', asset: 'MOON', pro: 'Volatility is usually measured as the standard deviation of returns. Higher volatility widens the range of outcomes in both directions, so position sizes should shrink as volatility grows.' },
        ),
        tryIt('Turn the **storm dial** and watch 30 possible futures for $100. More storm = wider spread of results.', 'storm', 'Compare a calm and a stormy market', undefined, {
          concept: 'volatility',
          hint: 'Drag the dial all the way to calm, then all the way to stormy.',
          guide: { spot: ['board'] },
        }),
        say('Rule #1: **Only trade money you can afford to lose.** Never money for food, rent, school or emergencies. In real life, risky trading with that money is how people get really hurt.'),
        quiz('Which is usually the most volatile?', ['A meme coin', 'An index fund', 'Cash'], 0, 'Meme coins can swing tens of percent in a day.', { concept: 'volatility', hint: 'Which one is the stormy sea?' }),
      ],
    },
    {
      id: 'r2',
      title: 'How much to bet: the 2% rule',
      sum: 'sizing trades so no loss can sink you',
      unlocks: ['plan'],
      steps: [
        say('If you have 100 marbles and only bet **2** on each game, you could lose 20 games in a row and still have most of them. Bet 50, and two bad games end your day. 🎯'),
        say(
          'Pros risk only **1–2% of their account** on one trade. “Risk” means what you lose **if your stop is hit** — not the amount you buy.',
          { pro: 'Position size = (account × risk %) ÷ (entry − stop) shares. A wide stop means a smaller position; a tight stop allows a larger one. Risk stays constant.' },
        ),
        say('The recipe: **1)** decide your stop. **2)** risk per share = entry − stop. **3)** shares = money at risk ÷ risk per share. **4)** dollars = shares × price.'),
        tryIt('Use the calculator: move the **stop** and see how the safe amount to buy changes.', 'sizer', 'Move the stop and see the size change', undefined, {
          concept: 'position-size',
          hint: 'Drag the stop price closer to the entry, then further away. Watch “Buy this much”.',
          guide: { spot: ['board'] },
          // formula hint shown on screen
        }),
        mission(
          'Practice on the live market: make a **small** buy (about $10 or less) **and** set a 🛡 stop on it right away.',
          'small-bet',
          'Buy ≤ $10 and protect it with a stop',
          { concept: 'position-size', hint: 'Set the trade box to $10 or less, press Buy, then drag the 🛡 handle down.', guide: { spot: ['t-amount', 't-buy', 'c-stop'] } },
        ),
        quiz('Entry $10, stop $9 (risk $1 per share). You may risk $3. How many shares?', ['3 shares', '30 shares', '1 share'], 0, '$3 ÷ $1 = 3 shares (about $30).', {
          concept: 'position-size',
          hint: 'Money at risk ÷ risk per share.',
          guide: { formula: ['$3', '÷', '$1', '=', '?'] },
        }),
      ],
    },
    {
      id: 'r3',
      title: 'Risk vs reward',
      sum: 'why you can be wrong often and still win',
      steps: [
        say('Before a trade, compare what you could **lose** (down to the stop) with what you could **win** (up to the target). That’s the **risk-reward ratio**. ⚖️'),
        say(
          'Risk $1 to make $3 = **1 : 3**. Magic trick: with 1 : 3, you only need to be right **1 time out of 4** to break even! Being right half the time makes you a winner.',
          { pro: 'Break-even win rate = 1 ÷ (1 + R), where R = reward/risk. At R = 3, break-even is 25%. Expectancy = win% × avg win − loss% × avg loss.' },
        ),
        tryIt('Drag the **target** and the **stop**, set how often you win, then simulate **100 trades**. Can you grow the money while winning less than half the time?', 'rr', 'Grow money with a win rate under 50%', undefined, {
          concept: 'risk-reward',
          hint: 'Make the reward at least 2× the risk, then set the win rate to 40% and press Simulate.',
          guide: { spot: ['board'] },
        }),
        quiz('Entry $20, stop $19, target $23. What’s the risk-reward?', ['1 : 3', '3 : 1', '1 : 1'], 0, 'Risk $1, reward $3 → 1 : 3.', {
          concept: 'risk-reward',
          hint: 'Risk = 20 − 19. Reward = 23 − 20.',
          guide: { formula: ['reward $3', '÷', 'risk $1', '=', '?'] },
        }),
      ],
    },
    {
      id: 'r4',
      title: 'Eggs in different baskets',
      sum: 'diversification',
      steps: [
        say('If you carry all your eggs in one basket and trip… 🥚💥 every egg breaks. Spread them out, and one fall only breaks a few. That’s **diversification**.'),
        say(
          'Owning different kinds of things (different companies, a fund, a little crypto) means one bad apple can’t ruin everything. Careful: most coins **fall together**, so 5 coins isn’t as spread out as it looks.',
          { pro: 'Diversification reduces unsystematic (company-specific) risk. Its power depends on correlation: assets that move together diversify poorly. Index funds give broad diversification cheaply.' },
        ),
        tryIt('Pick eggs for your basket, then press **Shake the market**. Compare one egg vs. a mixed basket.', 'baskets', 'Shake a basket with 4 or more different eggs', undefined, {
          concept: 'diversify',
          hint: 'Tap at least 4 different eggs (try mixing stocks, the fund and crypto), then shake.',
          guide: { spot: ['board'] },
        }),
        mission('On the live market, own **3 or more different things** at the same time.', 'diversify', 'Hold 3 different assets', {
          concept: 'diversify',
          hint: 'Buy a little of a stock, the Whole Pie Fund, and a coin.',
          guide: { spot: ['assets', 't-buy'] },
        }),
        quiz('Which is more diversified?', ['An index fund of 500 companies', '5 different meme coins'], 0, 'Meme coins usually crash together; 500 companies across industries don’t.', {
          concept: 'diversify',
          hint: 'Which basket has eggs that break for different reasons?',
        }),
      ],
    },
    {
      id: 'r5',
      title: 'Leverage: the dangerous seesaw',
      sum: 'why borrowed money can wipe you out',
      steps: [
        say('Some apps let you trade with **borrowed money** — that’s **leverage**. 10× leverage means $10 of yours controls $100. Sounds great… 🎢'),
        say(
          'But it multiplies **losses** too. With 10×, a **10% drop = 100% of your money gone**. The app closes your trade automatically: you got **liquidated**. Most beginners who use leverage lose.',
          { pro: 'Leverage = position ÷ equity. Liquidation occurs near a move of −1/leverage. EU regulator data shows roughly 74–89% of retail leveraged CFD accounts lose money. Perpetual futures add funding costs.' },
        ),
        tryIt('Turn up the **leverage** and press **Ride**. At what leverage does a normal wiggle wipe you out?', 'leverage', 'Get liquidated at high leverage', undefined, {
          concept: 'leverage',
          hint: 'Slide leverage to 20× or more, then press Ride.',
          guide: { spot: ['board'] },
        }),
        quiz('With 5× leverage, the price drops 10%. Your money in the trade drops about…', ['50%', '10%', '2%'], 0, '5 × 10% = 50%.', {
          concept: 'leverage',
          hint: 'Multiply the move by the leverage.',
          guide: { formula: ['5×', '×', '10%', '=', '?'] },
        }),
      ],
    },
    {
      id: 'r6',
      title: 'The math of losing',
      sum: 'why small losses matter so much',
      steps: [
        say('Here’s a sneaky fact: losses and gains aren’t equal. Lose **50%**, and you need **+100%** just to get back to where you started! 😱'),
        say(
          '$100 → lose half → $50. To get back to $100, your $50 must **double**. Falling is a fast slide; climbing back is a slow ladder. That’s why stops and small sizes matter so much.',
          { pro: 'Required recovery = 1 / (1 − drawdown) − 1. −10% → +11.1%, −25% → +33%, −50% → +100%, −80% → +400%.' },
        ),
        tryIt('Drag the **loss** slider and see how big a gain you need to climb back.', 'drawdown', 'Find out what −50% needs', undefined, {
          concept: 'drawdown',
          hint: 'Drag the loss slider to exactly 50%.',
          guide: { spot: ['board'] },
        }),
        quiz('You lost 20%. Roughly what gain gets you back?', ['+25%', '+20%', '+10%'], 0, '$80 → $100 is +25%.', {
          concept: 'drawdown',
          hint: 'From $80, how much must you add to reach $100? Compare it to 80.',
          guide: { formula: ['$20', '÷', '$80', '=', '?'] },
        }),
      ],
    },
    {
      id: 'r7',
      title: 'Chapter test: Risk',
      sum: 'size a real trade the professional way',
      test: true,
      steps: [
        say('Test time! You’ll take a real trade — but the grade is about **how** you trade (size, stop, risk-reward), not about luck. That’s exactly how pros judge themselves.'),
        test('Size it right', 'risk'),
      ],
    },
  ],
}
