import { type Section, say, quiz, tryIt, test } from './types'

export const charts: Section = {
  id: 'charts',
  title: 'Charts',
  kid: 'Reading the price story',
  lessons: [
    {
      id: 'ch1',
      title: 'From lines to candles',
      sum: 'how one candle tells the story of a day',
      unlocks: ['candles'],
      steps: [
        say('So far your chart has been a simple line. A line only shows where the price **ended**. But a lot happens during a day! Traders use **candles** 🕯️ to see more.'),
        say(
          'Each candle is **one day**. The fat part is the **body**: from where the price **opened** (morning) to where it **closed** (night). **Green** = closed higher than it opened. **Red** = closed lower.',
          { pro: 'OHLC: each candlestick encodes Open, High, Low and Close for its period. Body = open↔close; color = direction.' },
        ),
        tryIt('Build your own candle! Drag the **open**, **close**, **high** and **low** handles. Make a **red** candle.', 'candle', 'Make a red candle', undefined, {
          concept: 'candle',
          hint: 'Red means it closed LOWER than it opened. Drag the close handle below the open handle.',
          guide: { spot: ['board'] },
        }),
        say('When you finish this lesson, your live chart grows up and **switches to candles** — forever. 🎉', { focus: 'candle' }),
        quiz('A candle opened at $10 and closed at $8. What color is it?', ['Red', 'Green', 'Purple'], 0, 'It closed lower than it opened → red.', {
          concept: 'candle',
          hint: 'Green = happier at night. Red = sadder at night. $10 → $8 is…?',
        }),
      ],
    },
    {
      id: 'ch2',
      title: 'Wicks tell secrets',
      sum: 'what long wicks and tiny bodies mean',
      steps: [
        say('The thin lines above and below a body are **wicks** (that’s my name!). They show the **highest** and **lowest** prices of the day.', { focus: 'wick' }),
        say(
          'A **long bottom wick** means sellers pushed the price way down, but buyers pushed it right back up. A **long top wick** means the opposite: buyers tried, sellers won.',
        ),
        say(
          'Famous shapes: a **hammer** 🔨 (small body on top, long wick below — buyers fought back), a **shooting star** 🌠 (long wick on top — sellers fought back), and a **doji** ➕ (tiny body — a tie).',
          { pro: 'Single-candle patterns hint at shifts in control between buyers and sellers. They are more meaningful at support/resistance and with volume confirmation, and are never guarantees.' },
        ),
        tryIt('Candle detective: **match each candle to its name**.', 'wicks', 'Name all three candles', undefined, {
          concept: 'wick',
          hint: 'Hammer = long wick BELOW. Shooting star = long wick ABOVE. Doji = almost no body.',
          guide: { spot: ['board'] },
        }),
        quiz('A candle has a long wick on top and closed near its low. What happened?', ['Buyers pushed up, sellers pushed it back down', 'Buyers won easily', 'Nothing happened'], 0, 'The top wick is how high it reached before sellers shoved it back down.', {
          concept: 'wick',
          hint: 'The wick shows where the price went, the body shows where it ended.',
        }),
      ],
    },
    {
      id: 'ch3',
      title: 'Trends: up, down, sideways',
      sum: 'spotting which way the river flows',
      steps: [
        say('A **trend** is the big direction, like a river’s flow 🌊. Small waves go back and forth, but the river still flows one way.'),
        say(
          '**Uptrend**: each dip stops **higher** than the last (higher highs, higher lows) — like climbing stairs. **Downtrend**: lower highs and lower lows. **Sideways**: going nowhere.',
          { focus: 'trend', pro: 'Trend structure is defined by swing points: HH/HL for uptrends, LH/LL for downtrends. Many strategies only trade in the direction of the larger trend.' },
        ),
        tryIt('Spot the trend! Look at three mystery charts and label each one.', 'trendspot', 'Label all three trends correctly', undefined, {
          concept: 'trend',
          hint: 'Look at the bottoms of the dips: higher, lower, or about the same?',
          guide: { spot: ['board'] },
        }),
        say('The orange line on your live chart now shows the trend I see. Remember: a trend can end any time. **“The trend is your friend… until it ends.”**', { focus: 'trend' }),
        quiz('Prices: 10 → 14 → 12 → 16 → 14 → 18. Which trend?', ['Uptrend', 'Downtrend', 'Sideways'], 0, 'Highs 14 → 16 → 18 and lows 12 → 14 both rise.', {
          concept: 'trend',
          hint: 'Write down only the dips: 12, 14… going which way?',
        }),
      ],
    },
    {
      id: 'ch4',
      title: 'Floors & ceilings',
      sum: 'support and resistance',
      unlocks: ['levels'],
      steps: [
        say('Ever notice a bouncing ball can’t go below the floor or above the ceiling? Prices have invisible **floors and ceilings** too. 🏀'),
        say(
          '**Support** (floor) = a price where falling prices kept stopping, because buyers show up there. **Resistance** (ceiling) = where rising prices kept stopping, because sellers show up.',
          { focus: 'levels', pro: 'Support/resistance zones form where many orders cluster — prior highs/lows, round numbers, heavy-volume areas. Broken resistance often becomes support (role reversal).' },
        ),
        tryIt('Drag the green line to the **floor** and the red line to the **ceiling** of this bouncing price.', 'levels', 'Place both lines close to the real levels', undefined, {
          concept: 'support',
          hint: 'The floor is where the dips line up. The ceiling is where the tops line up.',
          guide: { spot: ['board'] },
        }),
        say('After this lesson, your live chart draws floor and ceiling lines for you. When a price breaks **through** a ceiling, that old ceiling often becomes a new **floor**.', { focus: 'levels' }),
        quiz('A price fell to $50 three times and bounced each time. $50 is…', ['support (a floor)', 'resistance (a ceiling)', 'the spread'], 0, 'Buyers kept stepping in at $50.', {
          concept: 'support',
          hint: 'Did $50 stop the price going DOWN or going UP?',
        }),
      ],
    },
    {
      id: 'ch5',
      title: 'Volume: how loud the crowd is',
      sum: 'why big moves need big crowds',
      unlocks: ['volume'],
      steps: [
        say('**Volume** is how much got traded. On the chart, it’s the bars along the **bottom** — tall bar = lots of trading that day. 📊', { focus: 'volume' }),
        say(
          'A big move with **big volume** = the whole crowd agrees, like a whole class shouting. A big move on **tiny volume** = one quiet voice. It’s easier to fake and often fades.',
          { pro: 'Volume confirms moves: breakouts on rising volume are more reliable; moves on thin volume are more prone to reversal. News days and opens usually show volume spikes.' },
        ),
        tryIt('Two breakouts. Which one would you trust more? Tap it.', 'volume', 'Pick the stronger breakout', undefined, {
          concept: 'volume',
          hint: 'Look at the volume bars under each breakout. Which crowd is bigger?',
          guide: { spot: ['board'] },
        }),
        say('Look at your live chart: the tallest bars usually line up with 📰 news or the opening bell.', { focus: 'volume' }),
        quiz('A breakout happens on very LOW volume. Is it trustworthy?', ['Less — few people pushed it', 'Totally', 'It guarantees profit'], 0, 'Low-volume moves fail more often.', {
          concept: 'volume',
          hint: 'One quiet voice or the whole class?',
        }),
      ],
    },
    {
      id: 'ch6',
      title: 'Moving averages',
      sum: 'smoothing the wiggles to see the trend',
      unlocks: ['ma'],
      steps: [
        say('Prices wiggle a LOT. A **moving average** takes the average of the last few days and draws it as a smooth line — like your average test score hides one bad day. 📈'),
        say(
          'A **20-day average** = average of the last 20 closes. Price **above** a rising average → trend probably up. Price **below** a falling average → trend probably down.',
          { focus: 'ma', pro: 'SMA = simple average of N closes. EMAs weight recent prices more. A fast MA crossing above a slow MA (e.g. 50 over 200 = “golden cross”) is a classic trend signal; the opposite is a “death cross”.' },
        ),
        tryIt('Drag the **days** slider. Short averages hug the price; long ones are smooth and slow. Try a short and a long one.', 'ma', 'Try a short (≤10) and a long (≥40) average', undefined, {
          concept: 'ma',
          hint: 'Drag the slider all the way left, then all the way right.',
          guide: { spot: ['board'] },
        }),
        say('Your live chart now has the 20-day (purple) and 50-day (blue) averages. Watch for when the price crosses them.', { focus: 'ma' }),
        quiz('Closes: 10, 12, 14. What is the 3-day average?', ['12', '14', '36'], 0, '(10 + 12 + 14) ÷ 3 = 12.', {
          concept: 'ma',
          hint: 'Add them up and divide by how many there are.',
          guide: { formula: ['(', '10', '+', '12', '+', '14', ')', '÷', '3', '=', '?'] },
        }),
      ],
    },
    {
      id: 'ch7',
      title: 'RSI: the speed meter',
      sum: 'spotting when a move might be tired',
      unlocks: ['rsi'],
      steps: [
        say('**RSI** is a meter from 0 to 100 that shows how **fast and hard** the price moved lately — like a runner’s heart-rate monitor. 🏃'),
        say(
          'Above **70** = “overbought”: it ran up fast and might need a rest. Below **30** = “oversold”: it fell fast and might bounce. It’s a **hint, not a promise** — strong trends can stay hot for a long time.',
          { focus: 'rsi', pro: 'RSI (Wilder, 14 periods) compares average gains to average losses. Readings >70/<30 flag stretched conditions; divergences between price and RSI can warn of weakening momentum.' },
        ),
        tryIt('Scrub through time with the slider. Find a moment where RSI drops **below 30**.', 'rsi', 'Find an oversold moment (RSI < 30)', undefined, {
          concept: 'rsi',
          hint: 'Look for a place where the price fell steeply — RSI dips there.',
          guide: { spot: ['board'] },
        }),
        quiz('RSI is 85. What does that hint?', ['The price rose fast — maybe overheated', 'It’s cheap', 'The company is closing'], 0, 'Above 70 = overbought: a fast run that may slow down.', {
          concept: 'rsi',
          hint: 'Above 70 means…?',
        }),
      ],
    },
    {
      id: 'ch8',
      title: 'Chapter test: Charts',
      sum: 'be a chart detective on a live replay',
      test: true,
      steps: [
        say('Chart detective time! 🕵️ A chart will replay live. I’ll stop and ask you to find things **right on the chart**: trends, floors, ceilings, volume and wicks.'),
        test('Read the chart live', 'charts'),
      ],
    },
  ],
}
