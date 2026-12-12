// Every idea Candle teaches, with a second way to explain it and fresh
// questions. When you stumble on an idea, Wick brings it back later —
// explained differently — and checks it again in a new way.

export interface Check {
  q: string
  options: string[]
  answer: number
  why: string
}

export interface Concept {
  id: string
  name: string
  lesson: string
  /** Hint 1: the idea in one simple line. */
  remind: string
  /** The idea explained a different way than in the lesson. */
  retell: string
  /** A small picture for hint 2 and for the retelling. */
  sketch?: string
  checks: Check[]
}

const c = (x: Concept) => x

export const CONCEPTS: Concept[] = [
  c({
    id: 'trading',
    name: 'What trading is',
    lesson: 'b1',
    remind: 'Trading = buy something, sell it later. You win if the selling price is higher — and nobody knows the future.',
    retell:
      'Think of trading cards at school. You swap for a card today hoping it’s worth more next month. Sometimes it is, sometimes it isn’t. Trading stocks and crypto is the same game with money, played by millions of people at once.',
    checks: [
      { q: 'You buy a card for $2 and sell it for $3. What happened?', options: ['A $1 profit', 'A $1 loss', 'Nothing'], answer: 0, why: 'Sold higher than you bought: that difference is your profit.' },
      { q: 'Who knows for sure what a price will do tomorrow?', options: ['Experts on TV', 'Nobody', 'The app'], answer: 1, why: 'Nobody can see the future. Good traders plan for being wrong.' },
    ],
  }),
  c({
    id: 'stock',
    name: 'What a stock is',
    lesson: 'b2',
    remind: 'A stock is a tiny slice of a real company. The company does well → your slice is worth more.',
    retell:
      'Imagine a pizza shop cut into 1,000 equal slices of ownership. Buy 10 slices and you own 1% of the shop. If the shop sells more pizza and becomes worth more, every slice — including yours — is worth more too.',
    sketch: 'pie',
    checks: [
      { q: 'A company is split into 100 shares. You own 5. How much of the company do you own?', options: ['5%', '50%', '0.5%'], answer: 0, why: '5 out of 100 = 5%.' },
      { q: 'Why might a share’s price go up over the years?', options: ['The company grows its profits', 'The shares get heavier', 'Banks print more shares'], answer: 0, why: 'Growing profits make the whole company — and each slice — worth more.' },
    ],
  }),
  c({
    id: 'crypto',
    name: 'What crypto is',
    lesson: 'b3',
    remind: 'Crypto is internet money. Instead of a bank, thousands of computers share one notebook (the blockchain) of who owns what.',
    retell:
      'Picture a magic class notebook. Every kid has an identical copy. When Mia gives Leo 2 stickers, everyone writes it down. If someone tries to secretly change their copy, it won’t match the others — so cheating doesn’t work. That shared notebook is a blockchain.',
    sketch: 'chain',
    checks: [
      { q: 'What keeps track of who owns which bitcoin?', options: ['One big bank', 'A shared record copied on many computers', 'Nobody'], answer: 1, why: 'The blockchain is a shared record. No single bank controls it.' },
      { q: 'Why is it hard to cheat a blockchain?', options: ['Everyone has the same copy, so a changed copy stands out', 'It has a password', 'It is printed on paper'], answer: 0, why: 'A fake change would not match the thousands of other copies.' },
    ],
  }),
  c({
    id: 'supply-demand',
    name: 'Why prices move',
    lesson: 'b4',
    remind: 'More buyers than sellers → price goes up. More sellers than buyers → price goes down.',
    retell:
      'At a concert, 100 people want the last 10 T-shirts: the seller can raise the price. After the show, the seller has 200 shirts and only 5 people want one: the price drops. Prices are just the score of buyers vs. sellers.',
    sketch: 'scale',
    checks: [
      { q: 'Suddenly many people want to buy a coin, but few want to sell. The price…', options: ['goes up', 'goes down', 'stays still'], answer: 0, why: 'Buyers compete for the few coins on sale, pushing the price up.' },
      { q: 'Bad news: lots of owners want to sell and few want to buy. The price…', options: ['goes up', 'goes down', 'doubles'], answer: 1, why: 'Sellers have to lower their price to find buyers.' },
    ],
  }),
  c({
    id: 'fraction',
    name: 'Buying a fraction',
    lesson: 'b5',
    remind: 'You can buy a slice of one share or coin. Slice = dollars you spend ÷ price.',
    retell:
      'A whole Bitcoin is like a giant birthday cake that costs $50,000. You don’t have to buy the whole cake — you can buy one thin slice for $10. Your slice goes up and down in value exactly like the whole cake does.',
    sketch: 'cake',
    checks: [
      { q: 'A coin costs $50,000. You spend $5. What do you own?', options: ['0.0001 of a coin', '5 coins', 'Nothing, $5 is too little'], answer: 0, why: '$5 ÷ $50,000 = 0.0001 of a coin.' },
      { q: 'If that coin goes up 10%, what happens to your $5 slice?', options: ['It’s worth about $5.50', 'It stays $5', 'It’s worth $50,005'], answer: 0, why: 'A slice moves by the same percent as the whole thing.' },
    ],
  }),
  c({
    id: 'percent',
    name: 'Percent change',
    lesson: 'b6',
    remind: 'Percent change = (new − old) ÷ old. It compares moves fairly, no matter the price.',
    retell:
      'A $1 candy going to $2 is +100%. A $100 toy going to $101 is only +1%. Both went up by $1, but the candy doubled! Percent tells you how big a move really is compared to where it started.',
    sketch: 'percent',
    checks: [
      { q: 'A stock goes from $20 to $25. What is the change?', options: ['+25%', '+5%', '+20%'], answer: 0, why: '($25 − $20) ÷ $20 = 5 ÷ 20 = 25%.' },
      { q: 'Which move is bigger: $10 → $12, or $100 → $105?', options: ['$10 → $12 (+20%)', '$100 → $105 (+5%)', 'They are the same'], answer: 0, why: '+20% beats +5%, even though the dollar change is smaller.' },
    ],
  }),
  c({
    id: 'spread',
    name: 'Bid, ask & spread',
    lesson: 'b7',
    remind: 'You buy at the ask (a bit higher) and sell at the bid (a bit lower). The small gap is the spread.',
    retell:
      'A comic shop buys old comics from you for $9 and sells the same comic for $11. If you buy one and sell it back a minute later, you lose $2 — not because the comic changed, but because of the shop’s gap. Markets work the same way.',
    sketch: 'spread',
    checks: [
      { q: 'The bid is $99, the ask is $101. You buy and sell instantly. What happens?', options: ['You lose about $2 per share', 'You make $2', 'Nothing'], answer: 0, why: 'Buy at $101, sell at $99: the spread costs you $2.' },
      { q: 'Which price do you get when you SELL?', options: ['The bid (lower)', 'The ask (higher)', 'Whatever you want'], answer: 0, why: 'Buyers are waiting at the bid — that’s what a seller gets.' },
    ],
  }),
  c({
    id: 'fees',
    name: 'Fees',
    lesson: 'b7',
    remind: 'Each trade can cost a small fee. Tiny each time, but many trades add up.',
    retell:
      'Fees are like a ticket for every ride at the fair. One ride is cheap. Riding 50 times a day eats your whole allowance. That’s why trading a lot is expensive, even when each fee looks small.',
    checks: [
      { q: 'A crypto trade has a 0.5% fee. You trade $100 in and out 10 times. Roughly how much do fees cost?', options: ['About $10', '50¢', 'Nothing'], answer: 0, why: '20 trades × about 50¢ each ≈ $10 — 10% of your money gone to fees!' },
      { q: 'Who usually pays more in fees?', options: ['Someone who trades many times a day', 'Someone who buys once and holds'], answer: 0, why: 'More trades = more fees (and more spreads).' },
    ],
  }),
  c({
    id: 'hours',
    name: 'Market hours',
    lesson: 'b8',
    remind: 'US stocks: main session 9:30 AM–4 PM ET on weekdays (plus thin overnight sessions now). Crypto: 24/7.',
    retell:
      'The stock market is like a big shop with opening hours — it has a main daytime session and a quiet night window, and it closes on weekends. Crypto is like an online shop that never closes, not even on holidays.',
    sketch: 'clock',
    checks: [
      { q: 'It’s Sunday afternoon. What can you trade in the main market?', options: ['Crypto', 'Stocks', 'Nothing at all'], answer: 0, why: 'Crypto trades every day. US stocks don’t trade on weekends.' },
      { q: 'Why might a stock “gap” at the opening bell?', options: ['News came out while the market was closed', 'The chart broke', 'Stocks always open at $0'], answer: 0, why: 'Overnight news piles up, so the first price of the day can jump.' },
    ],
  }),
  c({
    id: 'candle',
    name: 'Reading a candle',
    lesson: 'ch1',
    remind: 'A candle = one period. Body = open to close. Green: closed higher. Red: closed lower.',
    retell:
      'A candle is a tiny story of a day. Where the body starts is “good morning” (open), where it ends is “good night” (close). Green means the day ended happier (higher) than it started. Red means it ended sadder (lower).',
    sketch: 'candle',
    checks: [
      { q: 'A candle opened at $10 and closed at $8. What color is it?', options: ['Red', 'Green', 'Blue'], answer: 0, why: 'It closed lower than it opened, so it’s red.' },
      { q: 'What does the body of a candle show?', options: ['Where the price opened and closed', 'The volume', 'The fee'], answer: 0, why: 'Body = from the open to the close.' },
    ],
  }),
  c({
    id: 'wick',
    name: 'Wicks',
    lesson: 'ch2',
    remind: 'Wicks show the highest and lowest prices reached. A long lower wick = buyers pushed back up.',
    retell:
      'Imagine throwing a ball down a stairwell, and it bounces back up to where you threw it. The ball’s lowest point is the lower wick; where it ends is the close. A long lower wick means the price fell a lot but bounced right back.',
    sketch: 'wick',
    checks: [
      { q: 'A candle has a long wick at the top and closed near its low. What happened?', options: ['Price went up but sellers pushed it back down', 'Buyers won easily', 'Nothing happened'], answer: 0, why: 'The top wick is how high it reached before sellers shoved it back.' },
      { q: 'What does a candle’s lowest wick tip show?', options: ['The lowest price of that period', 'The closing price', 'The average'], answer: 0, why: 'The wick tips are the high and low.' },
    ],
  }),
  c({
    id: 'trend',
    name: 'Trends',
    lesson: 'ch3',
    remind: 'Uptrend = higher highs + higher lows. Downtrend = lower highs + lower lows. Else: sideways.',
    retell:
      'A trend is like climbing stairs. In an uptrend each step (each dip) is higher than the last one. In a downtrend you go down the stairs: each bounce is lower. If you’re walking on a flat floor, it’s sideways.',
    sketch: 'trend',
    checks: [
      { q: 'Prices: 10 → 14 → 12 → 16 → 14 → 18. Which trend?', options: ['Uptrend', 'Downtrend', 'Sideways'], answer: 0, why: 'Highs 14, 16, 18 and lows 12, 14 both keep rising.' },
      { q: 'Each bounce is lower than the one before. That is…', options: ['a downtrend', 'an uptrend', 'a dividend'], answer: 0, why: 'Lower highs and lower lows = going down the stairs.' },
    ],
  }),
  c({
    id: 'support',
    name: 'Support & resistance',
    lesson: 'ch4',
    remind: 'Support = floor where falling prices stopped before. Resistance = ceiling where rising prices stopped.',
    retell:
      'Think of a bouncing ball in a room: the floor (support) stops it falling, the ceiling (resistance) stops it rising. On charts the “floor” and “ceiling” are prices where lots of buyers or sellers keep showing up.',
    sketch: 'levels',
    checks: [
      { q: 'A price fell to $50 three times and bounced each time. $50 is…', options: ['support (a floor)', 'resistance (a ceiling)', 'the spread'], answer: 0, why: 'Buyers stepped in at $50 again and again.' },
      { q: 'Price breaks above a ceiling and stays there. The old ceiling often becomes…', options: ['a new floor', 'a gap', 'a fee'], answer: 0, why: 'Old resistance often turns into new support.' },
    ],
  }),
  c({
    id: 'volume',
    name: 'Volume',
    lesson: 'ch5',
    remind: 'Volume = how much was traded. Big move + big volume = many people agree.',
    retell:
      'If one kid in class says “pizza party!”, maybe. If the whole class shouts it, it’s probably happening. A price move with huge volume is the whole class shouting; tiny volume is one quiet voice.',
    sketch: 'volume',
    checks: [
      { q: 'A breakout happens on very LOW volume. Is it trustworthy?', options: ['Less — few people pushed it', 'Totally, volume never matters', 'It guarantees profit'], answer: 0, why: 'Low volume moves are easier to fake and fail more often.' },
      { q: 'Where do you usually see volume on a chart?', options: ['Bars along the bottom', 'In the candle color', 'In the title'], answer: 0, why: 'Volume bars sit under the price — taller bar, more trading.' },
    ],
  }),
  c({
    id: 'ma',
    name: 'Moving averages',
    lesson: 'ch6',
    remind: 'A moving average is the average of the last N closes, drawn as a smooth line. Price above it = trend up.',
    retell:
      'Your average test score over the last 5 tests hides one bad day and shows how you’re really doing. A moving average does that for prices: it smooths out the wiggles so the real direction shows.',
    sketch: 'ma',
    checks: [
      { q: 'Closes: 10, 12, 14. What is the 3-day average?', options: ['12', '14', '36'], answer: 0, why: '(10 + 12 + 14) ÷ 3 = 12.' },
      { q: 'The price is far above its 50-day average and rising. That suggests…', options: ['an uptrend', 'a downtrend', 'a stock split'], answer: 0, why: 'Price above a rising average usually means the trend is up.' },
    ],
  }),
  c({
    id: 'rsi',
    name: 'RSI',
    lesson: 'ch7',
    remind: 'RSI is a 0–100 speed meter. Above 70 = maybe too hot. Below 30 = maybe too cold. A hint, not a promise.',
    retell:
      'RSI is like a runner’s heart-rate monitor. After a big sprint (a fast rise), the heart rate is very high — the runner might need a rest. It doesn’t say the runner must stop, only that they’ve been running hard.',
    sketch: 'rsi',
    checks: [
      { q: 'RSI is 85. What does that hint?', options: ['The price rose fast — maybe overheated', 'The price is cheap', 'The company is closing'], answer: 0, why: 'Above 70 = overbought: it ran hard and may slow down.' },
      { q: 'Is a low RSI a promise that the price will go up?', options: ['No, just a hint', 'Yes, always'], answer: 0, why: 'In strong downtrends RSI can stay low for a long time.' },
    ],
  }),
  c({
    id: 'market-limit',
    name: 'Market vs limit orders',
    lesson: 'o1',
    remind: 'Market order = buy now at whatever price. Limit order = only buy at my price or better (might never fill).',
    retell:
      'A market order is like grabbing a snack and paying whatever the sticker says. A limit order is telling the shopkeeper: “Call me if it goes on sale for $1 — then I’ll buy.” You might wait, and it might never go on sale.',
    sketch: 'limit',
    checks: [
      { q: 'You MUST buy right now, whatever it costs. Which order?', options: ['Market order', 'Limit order', 'Stop-loss'], answer: 0, why: 'Market orders fill immediately at the current price.' },
      { q: 'You place a limit buy at $90. The price never drops below $95. What happens?', options: ['Nothing — it doesn’t fill', 'It buys at $95', 'It buys at $90 anyway'], answer: 0, why: 'A limit only fills at your price or better.' },
    ],
  }),
  c({
    id: 'stop-loss',
    name: 'Stop-loss',
    lesson: 'o2',
    remind: 'A stop-loss sells automatically if the price falls to your line — so a small loss can’t become a big one.',
    retell:
      'A stop-loss is like a seatbelt. You hope you never need it, and you put it on BEFORE the trip, not during the crash. Set it when you buy, at the price where you’d say “OK, I was wrong.”',
    sketch: 'stop',
    checks: [
      { q: 'You buy at $100 with a stop at $92. The price falls to $91. What happens?', options: ['The stop sells, around $92 or a bit lower', 'Nothing', 'It buys more'], answer: 0, why: 'The stop is touched, so it turns into a sell order.' },
      { q: 'When is the best time to decide your stop?', options: ['Before you buy', 'After it has already crashed', 'Never'], answer: 0, why: 'Decide with a calm head, before emotions arrive.' },
    ],
  }),
  c({
    id: 'take-profit',
    name: 'Take-profit',
    lesson: 'o3',
    remind: 'A take-profit sells automatically when the price rises to your target, keeping the gain.',
    retell:
      'A take-profit is like setting an alarm to leave a party at 10 PM while you’re still having fun. Without it, you might stay too long — and miss the last bus home (the price falls back).',
    sketch: 'tp',
    checks: [
      { q: 'You buy at $50 with a take-profit at $60. The price hits $61. What happens?', options: ['It sells around $60–61 for a profit', 'It buys more', 'Nothing'], answer: 0, why: 'The target is reached, so it sells.' },
      { q: 'Where is a sensible spot for a take-profit?', options: ['Near resistance (the ceiling)', 'Below your buy price', 'At $0'], answer: 0, why: 'The ceiling is where sellers showed up before.' },
    ],
  }),
  c({
    id: 'slippage',
    name: 'Gaps & slippage',
    lesson: 'o4',
    remind: 'Your order can fill at a worse price than expected if the price moves fast or jumps (gaps).',
    retell:
      'You run to buy the last cookie at $1, but by the time you reach the counter someone grabbed it and the next one costs $1.20. That 20¢ surprise is slippage. Fast markets and gaps cause it.',
    sketch: 'gap',
    checks: [
      { q: 'Your stop is at $90. Bad news overnight; the stock opens at $80. Where does it sell?', options: ['Around $80', 'Exactly $90', 'It doesn’t sell'], answer: 0, why: 'The price jumped past the stop, so it sells at the next price: about $80.' },
      { q: 'When is slippage most likely?', options: ['During big news and fast moves', 'On calm days'], answer: 0, why: 'Fast moves and thin order books cause slippage.' },
    ],
  }),
  c({
    id: 'volatility',
    name: 'Volatility',
    lesson: 'r1',
    remind: 'Volatility = how wildly a price swings. Bigger swings = bigger wins AND bigger losses.',
    retell:
      'A calm lake vs. a stormy ocean. A boat on the lake (index fund) bobs gently. A boat in the storm (meme coin) can surf a giant wave — or flip over. Volatility is how stormy the water is.',
    sketch: 'vol',
    checks: [
      { q: 'Which is usually the most volatile?', options: ['A meme coin', 'An index fund', 'Cash'], answer: 0, why: 'Meme coins can swing tens of percent in a day.' },
      { q: 'More volatility means…', options: ['bigger possible gains and losses', 'only bigger gains', 'no risk'], answer: 0, why: 'Swings go both ways.' },
    ],
  }),
  c({
    id: 'position-size',
    name: 'Position size (the 1–2% rule)',
    lesson: 'r2',
    remind: 'Decide how much you could lose (1–2% of your account), then: amount to buy = money at risk ÷ (entry − stop) × entry.',
    retell:
      'If you have 100 marbles and you only ever bet 2 on a game, you could lose 20 games in a row and still have most of your marbles. Bet 50 and two bad games end your day. Small bets keep you in the game long enough to get good.',
    sketch: 'size',
    checks: [
      { q: 'Account $200. Max risk 1%. How much may you lose on one trade?', options: ['$2', '$20', '$1'], answer: 0, why: '1% of $200 = $2.' },
      { q: 'Entry $10, stop $9 (risk $1 per share). You may risk $3. How many shares?', options: ['3 shares', '30 shares', '1 share'], answer: 0, why: '$3 ÷ $1 per share = 3 shares (about $30).' },
    ],
  }),
  c({
    id: 'risk-reward',
    name: 'Risk vs reward',
    lesson: 'r3',
    remind: 'Compare what you could lose (to the stop) with what you could win (to the target). Aim for wins ≥ 2× losses.',
    retell:
      'A game: you pay $1 to play, and if you win you get $3. Even if you win only 1 time out of 3, you break even — win more often than that and you come out ahead. That’s why traders love a big reward compared to the risk.',
    sketch: 'rr',
    checks: [
      { q: 'Entry $20, stop $19, target $23. What’s the risk-reward?', options: ['1 : 3', '3 : 1', '1 : 1'], answer: 0, why: 'Risk $1, reward $3 → 1 : 3.' },
      { q: 'With 1 : 3 risk-reward, you win 4 times and lose 6 times. Overall?', options: ['Profit', 'Loss'], answer: 0, why: '4 × 3 = 12 won, 6 × 1 = 6 lost. Still +6!' },
    ],
  }),
  c({
    id: 'diversify',
    name: 'Diversification',
    lesson: 'r4',
    remind: 'Don’t put all your eggs in one basket — own different things so one bad one can’t ruin everything.',
    retell:
      'A lunchbox with only one food is risky: if it’s gross, you’re hungry. Pack a sandwich, fruit and a snack, and one bad item doesn’t ruin lunch. Mixing stocks, funds and maybe a little crypto works the same way.',
    sketch: 'eggs',
    checks: [
      { q: 'Which is more diversified?', options: ['An index fund of 500 companies', '5 different meme coins'], answer: 0, why: 'Meme coins usually fall together; 500 companies in many industries don’t.' },
      { q: 'Why diversify?', options: ['So one bad pick can’t sink you', 'To pay more fees', 'To guarantee profit'], answer: 0, why: 'It lowers the damage any single loser can do.' },
    ],
  }),
  c({
    id: 'leverage',
    name: 'Leverage',
    lesson: 'r5',
    remind: 'Leverage = trading with borrowed money. It multiplies gains AND losses. 10× leverage: −10% = everything gone.',
    retell:
      'Leverage is like a seesaw with a very long side. A tiny push on your end swings the other end wildly. Great when it swings your way — but a small wrong move can launch you right off the seesaw.',
    sketch: 'leverage',
    checks: [
      { q: 'With 5× leverage, the price drops 10%. Your money in the trade drops about…', options: ['50%', '10%', '2%'], answer: 0, why: '5 × 10% = 50%.' },
      { q: 'What does “liquidated” mean?', options: ['The broker closed your trade because your money ran out', 'You got a dividend', 'Your coins turned into water'], answer: 0, why: 'With leverage, a loss can eat all your money and the trade gets closed.' },
    ],
  }),
  c({
    id: 'drawdown',
    name: 'The math of losing',
    lesson: 'r6',
    remind: 'Losses need bigger gains to recover: −50% needs +100% to get back to even.',
    retell:
      'You have 100 stickers and lose half: 50 left. Now to get back to 100, you need to DOUBLE your 50. Losing is a fast slide down; climbing back up is a slow ladder. That’s why keeping losses small matters so much.',
    sketch: 'drawdown',
    checks: [
      { q: 'You lost 50%. What gain do you need to get back to even?', options: ['+100%', '+50%', '+25%'], answer: 0, why: '$50 must become $100: that’s doubling, +100%.' },
      { q: 'You lost 20%. Roughly what gain gets you back?', options: ['+25%', '+20%', '+10%'], answer: 0, why: '$80 → $100 is +25%.' },
    ],
  }),
  c({
    id: 'plan',
    name: 'A trading plan',
    lesson: 's1',
    remind: 'Before buying, decide: why, where you get out if wrong (stop), where you take profit, and how much.',
    retell:
      'Astronauts follow a checklist before launch, even though they’re experts — because excitement and fear make people skip steps. A trading plan is your launch checklist, written while you’re calm.',
    checks: [
      { q: 'Which belongs in a trading plan?', options: ['Entry, stop, target and size', 'Only a good feeling', 'What a stranger online said'], answer: 0, why: 'A plan answers: why in, where out (both ways), how much.' },
      { q: 'When should you write your plan?', options: ['Before the trade', 'After it goes wrong'], answer: 0, why: 'Plans are made calm, before money is on the line.' },
    ],
  }),
  c({
    id: 'hold-compound',
    name: 'Buy & hold and compounding',
    lesson: 's2',
    remind: 'Buy good things and hold for years; gains earn more gains, like a snowball rolling downhill.',
    retell:
      'Plant one apple tree. Its apples grow new trees, whose apples grow more trees. In year one you have a tree; in year twenty, an orchard. Compounding needs patience more than skill.',
    sketch: 'snowball',
    checks: [
      { q: '$100 grows 10% a year for 2 years. About how much?', options: ['$121', '$120', '$200'], answer: 0, why: '$100 → $110 → $121. The second year grows on the gain too.' },
      { q: 'What is compounding’s secret ingredient?', options: ['Time', 'Luck', 'Leverage'], answer: 0, why: 'The longer it rolls, the bigger the snowball.' },
    ],
  }),
  c({
    id: 'dca',
    name: 'Dollar-cost averaging',
    lesson: 's3',
    remind: 'Buy the same dollar amount on a schedule, no matter the price. You get more when it’s cheap.',
    retell:
      'Every Saturday you buy $10 of strawberries. When they’re cheap you get a big box, when pricey a small one. Over a year you never have to guess the “best day” — and your average cost is smooth.',
    sketch: 'dca',
    checks: [
      { q: 'You buy $10 every week. The price halves this week. What happens?', options: ['Your $10 buys twice as much', 'You buy the same amount of coins', 'You must skip'], answer: 0, why: 'Same dollars, cheaper price = more coins.' },
      { q: 'What’s DCA’s big advantage?', options: ['No need to guess the perfect time', 'Guaranteed profit', 'No fees ever'], answer: 0, why: 'It removes the timing guesswork (but not all risk).' },
    ],
  }),
  c({
    id: 'trend-following',
    name: 'Trend following',
    lesson: 's4',
    remind: 'Buy what is trending up, keep a stop under the trend, get out when the trend breaks.',
    retell:
      'Surfers don’t fight waves; they wait for a good one, ride it, and jump off before it crashes on the rocks. Trend followers ride price waves the same way — the stop is the jump-off point.',
    checks: [
      { q: 'A trend follower sees the price fall below its moving average. They…', options: ['get out', 'buy more', 'add leverage'], answer: 0, why: 'The wave is over — jump off.' },
      { q: 'Where does a trend follower put the stop?', options: ['Under the trend (e.g. below the average line)', 'Above the price', 'Nowhere'], answer: 0, why: 'If price breaks under the trend, the trade idea is wrong.' },
    ],
  }),
  c({
    id: 'range',
    name: 'Range (swing) trading',
    lesson: 's5',
    remind: 'In a sideways box: buy near the floor, sell near the ceiling, stop just under the floor.',
    retell:
      'Ping-pong! The ball bounces between two paddles. Range traders buy when the ball hits the bottom paddle and sell at the top one — until someone smashes it off the table (a breakout).',
    sketch: 'levels',
    checks: [
      { q: 'In a range from $40 to $50, where does a range trader buy?', options: ['Near $40', 'Near $50', 'At $45 always'], answer: 0, why: 'Buy near the floor, sell near the ceiling.' },
      { q: 'What ends a range trade idea?', options: ['A break below the floor', 'A green candle', 'A weekend'], answer: 0, why: 'If the floor breaks, the box is gone — the stop gets you out.' },
    ],
  }),
  c({
    id: 'breakout',
    name: 'Breakouts',
    lesson: 's6',
    remind: 'A breakout bursts through a ceiling or floor. Trust it more with big volume; stop just back inside the old box.',
    retell:
      'A crowd pushes on a gate. If a few people lean on it, it holds. If everyone pushes at once (huge volume), it bursts open and the crowd rushes through. But sometimes the gate swings back shut — that’s a fakeout.',
    sketch: 'breakout',
    checks: [
      { q: 'Which breakout is more trustworthy?', options: ['One with huge volume', 'One with tiny volume'], answer: 0, why: 'Many traders pushing together = a stronger move.' },
      { q: 'Price breaks above $50, then falls back to $47 inside the old box. That’s…', options: ['a fakeout', 'a dividend', 'a golden cross'], answer: 0, why: 'It broke out, then failed — a false breakout.' },
    ],
  }),
  c({
    id: 'day-trading',
    name: 'The truth about day trading',
    lesson: 's7',
    remind: 'Day trading = in and out the same day. Studies found almost all day traders lose money over time.',
    retell:
      'Day trading is like trying to win a race against professional drivers with a go-kart: they have faster cars (computers), cheaper fuel (lower fees) and years of practice. Most amateurs crash. Practice and patience win more often.',
    checks: [
      { q: 'In a big Brazil study, what share of people who day-traded for over 300 days lost money?', options: ['About 97%', 'About 10%', 'About 50%'], answer: 0, why: 'Around 97% lost money; only about 1% earned more than minimum wage.' },
      { q: 'What should you do before trying a strategy with real money?', options: ['Practice and backtest it', 'Borrow money', 'Skip the stop'], answer: 0, why: 'Test with pretend money and old prices first.' },
    ],
  }),
  c({
    id: 'earnings',
    name: 'Earnings & news',
    lesson: 'st1',
    remind: 'Four times a year companies report profits. Beating or missing expectations can make the price jump.',
    retell:
      'It’s like a report card day for companies. If the grades are better than everyone expected, the stock may jump. Even good grades can disappoint if everyone expected straight A+s.',
    checks: [
      { q: 'A company earns more than people expected. Usually the price…', options: ['jumps up', 'drops', 'stops trading'], answer: 0, why: 'Better-than-expected profits often push the price up.' },
      { q: 'Profit was good, but LOWER than everyone expected. The price might…', options: ['fall', 'double'], answer: 0, why: 'Prices react to the surprise, not just the result.' },
    ],
  }),
  c({
    id: 'pe',
    name: 'P/E ratio',
    lesson: 'st2',
    remind: 'P/E = price ÷ profit per share. How many years of today’s profit you pay for one share.',
    retell:
      'Two lemonade stands each make $10 a year. One is for sale for $100 (P/E 10), the other for $500 (P/E 50). Unless the second one will grow much faster, the first is the better deal.',
    sketch: 'pe',
    checks: [
      { q: 'Price $40, profit per share $2. What’s the P/E?', options: ['20', '80', '2'], answer: 0, why: '$40 ÷ $2 = 20.' },
      { q: 'What can a very high P/E mean?', options: ['People expect big growth (or it’s pricey)', 'The company has no shares', 'It pays big dividends'], answer: 0, why: 'You pay a lot for today’s profits, hoping for growth.' },
    ],
  }),
  c({
    id: 'dividend',
    name: 'Dividends',
    lesson: 'st3',
    remind: 'A dividend is cash a company pays owners from its profit. Yield = yearly dividend ÷ price.',
    retell:
      'Owning a dividend stock is like owning a chicken that lays eggs. You can keep the eggs (cash) or hatch them into more chickens (reinvest) — and next year you get even more eggs.',
    sketch: 'dividend',
    checks: [
      { q: 'A $50 stock pays $2 a year. What’s the yield?', options: ['4%', '2%', '25%'], answer: 0, why: '$2 ÷ $50 = 4%.' },
      { q: 'You own 10 shares paying $1 each per year. Yearly dividends?', options: ['$10', '$1', '$100'], answer: 0, why: '10 × $1 = $10.' },
    ],
  }),
  c({
    id: 'index',
    name: 'Index funds & ETFs',
    lesson: 'st4',
    remind: 'An index fund/ETF is a basket of many stocks in one purchase — cheap, simple diversification.',
    retell:
      'Instead of picking the one best fruit at the market, you buy the whole fruit basket. If the banana is bad, the apples and grapes are fine. An index fund is that basket for companies.',
    sketch: 'eggs',
    checks: [
      { q: 'An S&P 500 fund holds…', options: ['about 500 big US companies', 'one company', 'only crypto'], answer: 0, why: 'It tracks the 500 companies in the S&P 500 index.' },
      { q: 'Why do many beginners start with index funds?', options: ['Diversified, simple and low cost', 'They double every month'], answer: 0, why: 'One purchase, many companies, tiny fees.' },
    ],
  }),
  c({
    id: 'bull-bear',
    name: 'Bulls, bears & market words',
    lesson: 'st5',
    remind: 'Bull market = prices rising for a long time. Bear market = falling a lot (often 20%+).',
    retell:
      'A bull fights by tossing its horns UP — rising markets. A bear fights by swiping its paws DOWN — falling markets. Crypto in late 2026 is in a bear market: Bitcoin fell from about $126k to around $50k.',
    sketch: 'bullbear',
    checks: [
      { q: 'Prices have fallen 30% over months. That’s a…', options: ['bear market', 'bull market', 'stock split'], answer: 0, why: 'A long, big fall is a bear market.' },
      { q: 'A stock split 2-for-1. Your 1 share at $100 becomes…', options: ['2 shares at $50', '2 shares at $100', '1 share at $50'], answer: 0, why: 'More slices, same pizza.' },
    ],
  }),
  c({
    id: 'bitcoin',
    name: 'Bitcoin & the halving',
    lesson: 'cr1',
    remind: 'Only 21 million bitcoin will exist. Every ~4 years new-coin rewards halve (2024: 3.125 BTC per block; next ~2028).',
    retell:
      'Imagine a gold mine that gives out fewer nuggets every four years, and closes for good after 21 million nuggets. That limited supply is why people call Bitcoin “digital gold”.',
    sketch: 'halving',
    checks: [
      { q: 'How many bitcoin will ever exist?', options: ['21 million', 'Unlimited', '1 billion'], answer: 0, why: 'The cap is 21 million, written into Bitcoin’s rules.' },
      { q: 'What happens at a halving?', options: ['New bitcoin made per block is cut in half', 'Your bitcoin is cut in half', 'The price halves'], answer: 0, why: 'Only the reward for miners halves.' },
    ],
  }),
  c({
    id: 'gas',
    name: 'Altcoins & gas fees',
    lesson: 'cr2',
    remind: 'Altcoins = coins other than Bitcoin (usually jumpier). Gas = the network’s fee, higher when it’s busy.',
    retell:
      'Gas is a highway toll. At 3 AM the road is empty and the toll is cheap; at rush hour everyone wants to drive and the toll jumps. Crypto networks charge more when lots of people use them at once.',
    checks: [
      { q: 'When are gas fees usually highest?', options: ['When the network is busiest', 'At midnight always', 'Never'], answer: 0, why: 'Busy network = higher toll.' },
      { q: 'Compared to Bitcoin, altcoins are usually…', options: ['more volatile', 'perfectly stable', 'guaranteed to grow'], answer: 0, why: 'Smaller coins swing harder.' },
    ],
  }),
  c({
    id: 'stablecoin',
    name: 'Stablecoins',
    lesson: 'cr3',
    remind: 'A stablecoin tries to stay at $1, backed by real dollars or safe bonds. The US GENIUS Act (2025) sets rules.',
    retell:
      'A stablecoin is like an arcade token that’s always worth exactly $1 because the arcade keeps a real dollar in the vault for every token. Handy inside the crypto world — as long as the vault is really full.',
    checks: [
      { q: 'A stablecoin is designed to be worth…', options: ['about $1', 'whatever Bitcoin is', '$0'], answer: 0, why: 'Its whole job is staying at $1.' },
      { q: 'What keeps a good stablecoin at $1?', options: ['Real reserves (cash, safe bonds) for every coin', 'Hope', 'Memes'], answer: 0, why: 'Each coin is backed by money in reserve.' },
    ],
  }),
  c({
    id: 'seed',
    name: 'Wallets & seed phrases',
    lesson: 'cr4',
    remind: 'Your seed phrase is the master key. Never type it into a website, never share it. Hot = online, cold = offline.',
    retell:
      'Your seed phrase is like the one master key that opens your house, your car and your safe — and can make copies of all of them. Would you hand it to a stranger who “just needs to check something”? Never.',
    sketch: 'seed',
    checks: [
      { q: 'A “support agent” asks for your 12 words to fix your wallet. You…', options: ['Never share them — it’s a scam', 'Send them quickly'], answer: 0, why: 'Real support never asks. Anyone with the words can take everything.' },
      { q: 'Which is safer for long-term savings?', options: ['A cold (offline) wallet', 'A random hot wallet app'], answer: 0, why: 'Offline keys are much harder to hack.' },
    ],
  }),
  c({
    id: 'market-cap',
    name: 'Market cap & meme coins',
    lesson: 'cr5',
    remind: 'Market cap = price × number of coins. A tiny price with trillions of coins is not “cheap”.',
    retell:
      'A $1 pizza slice isn’t cheap if the pizza has a million slices — the whole pizza costs a million dollars! Always look at the whole pizza (market cap), not just the slice price.',
    sketch: 'mcap',
    checks: [
      { q: 'Coin A: $0.001 × 1 trillion coins. Coin B: $100 × 10 million coins. Which is bigger?', options: ['Coin A ($1 billion vs $1 billion — the same!)', 'Coin B is way bigger', 'Coin A is way smaller'], answer: 0, why: 'Both are $1 billion. Price alone tells you nothing.' },
      { q: 'Why can’t most meme coins easily reach $1?', options: ['Their market cap would become enormous', 'Computers can’t show $1', 'Banks forbid it'], answer: 0, why: 'Trillions of coins × $1 = trillions of dollars.' },
    ],
  }),
  c({
    id: 'scams',
    name: 'Scams & safety',
    lesson: 'cr6',
    remind: 'Red flags: guaranteed profits, hurry-up timers, “send first”, requests for your seed phrase, strangers with tips.',
    retell:
      'Scammers use three tricks: GREED (“double your money!”), HURRY (“only 10 minutes left!”) and TRUST (pretending to be famous people or support staff). When you spot any one of them, stop and walk away.',
    sketch: 'scam',
    checks: [
      { q: 'Which is a red flag?', options: ['“Guaranteed 30% a week!”', 'A boring index fund'], answer: 0, why: 'Nobody can guarantee returns, especially huge ones.' },
      { q: 'A stranger online wants to teach you trading on a special platform with amazing returns. It’s probably…', options: ['a scam (often called pig butchering)', 'a great friend'], answer: 0, why: 'Fake platforms show fake gains, then keep your money.' },
    ],
  }),
  c({
    id: 'fomo',
    name: 'FOMO, FUD, fear & greed',
    lesson: 't1',
    remind: 'FOMO pushes you to buy at tops; FUD pushes you to sell at bottoms. Follow the plan, not the feeling.',
    retell:
      'At a party everyone suddenly runs to the snack table (greed) — by the time you get there, it’s empty and you got trampled. Later everyone runs away from a spider (fear) — leaving the best snacks behind. Crowds overreact both ways.',
    checks: [
      { q: 'A coin is up 60% this week and everyone is bragging. You feel you must buy now. That feeling is…', options: ['FOMO', 'a dividend', 'a stop-loss'], answer: 0, why: 'Fear Of Missing Out — it often shows up near tops.' },
      { q: 'Scary rumors make you want to sell everything, though your stop hasn’t hit. Best move?', options: ['Follow the plan', 'Panic-sell'], answer: 0, why: 'Your stop already handles the worst case.' },
    ],
  }),
  c({
    id: 'revenge',
    name: 'Revenge trading & overtrading',
    lesson: 't2',
    remind: 'After a loss, don’t jump into a bigger trade to “win it back”. Fewer, better trades beat many rushed ones.',
    retell:
      'In a video game, when you lose a round and rage-queue straight into the next one, you usually play worse. Traders call that “tilt”. The fix is the same: take a break, then come back calm.',
    checks: [
      { q: 'You just lost $5. You want to put $50 in right away to win it back. That’s…', options: ['revenge trading', 'diversification'], answer: 0, why: 'Angry, bigger trades after a loss usually make it worse.' },
      { q: 'What’s a good move after a painful loss?', options: ['Take a break and review the journal', 'Trade twice as much'], answer: 0, why: 'A calm head makes better decisions.' },
    ],
  }),
  c({
    id: 'journal',
    name: 'Trading journal',
    lesson: 't3',
    remind: 'Write down every trade: why you took it, how you felt, what happened. It’s how you learn.',
    retell:
      'Sports players watch replays of their own games to spot mistakes. A trading journal is your replay: without it you repeat the same mistakes and never know why.',
    checks: [
      { q: 'What goes in a trading journal?', options: ['Why you traded, how you felt, the result', 'Only wins'], answer: 0, why: 'Losses teach the most — write them down too.' },
      { q: 'Why keep a journal?', options: ['To find your own patterns and mistakes', 'To pay fewer taxes'], answer: 0, why: 'You can’t fix what you don’t notice.' },
    ],
  }),
  c({
    id: 'hype',
    name: 'News, hype & thinking for yourself',
    lesson: 't4',
    remind: 'By the time news is everywhere, the price usually moved. Loud online tips are often from people who already bought.',
    retell:
      'If a friend shouts “the ice-cream truck is here!”, by the time you run outside there’s a long line. And if someone is shouting “buy this coin!”, ask: did they buy before telling everyone? They might want you to be their buyer.',
    checks: [
      { q: 'An influencer screams “BUY THIS COIN NOW”. What should you wonder?', options: ['Did they already buy and want to sell to me?', 'Nothing, they’re always right'], answer: 0, why: 'Many pump-and-dumps start with loud “tips”.' },
      { q: 'Big news is already on every website. The price has probably…', options: ['already moved', 'not reacted yet'], answer: 0, why: 'Markets react to news within moments.' },
    ],
  }),
  c({
    id: 'real-money',
    name: 'Before real money',
    lesson: 't5',
    remind: 'Practice first, start tiny, use regulated platforms, turn on 2-factor login, never use money you need, and learn the tax rules.',
    retell:
      'Learning to drive: first an empty parking lot (Candle), then quiet streets with a tiny car (small real money), and only later the highway. Skipping steps is how people crash.',
    checks: [
      { q: 'Which money should never be traded?', options: ['Money for rent, food or school', 'Spare money you can afford to lose'], answer: 0, why: 'Only risk money you won’t need.' },
      { q: 'A good first step with real money?', options: ['Start tiny on a regulated platform with 2-factor login', 'Borrow to start big'], answer: 0, why: 'Small and safe while you learn.' },
    ],
  }),
]

export const CONCEPT: Record<string, Concept> = Object.fromEntries(CONCEPTS.map((x) => [x.id, x]))
