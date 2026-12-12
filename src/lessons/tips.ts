import { type Section, say, quiz, tryIt, mission, test } from './types'

export const tips: Section = {
  id: 'tips',
  title: 'Tips & mind',
  kid: 'The habits of good traders',
  lessons: [
    {
      id: 't1',
      title: 'FOMO, FUD, fear & greed',
      sum: 'your feelings are the hardest market',
      steps: [
        say('The hardest part of trading isn’t charts. It’s **feelings**. 🧠 When a price flies, you feel **FOMO** (fear of missing out). When it crashes, you feel **FUD** (fear, uncertainty, doubt).'),
        say(
          'FOMO makes people buy at the **top**. Fear makes people sell at the **bottom**. A famous saying: *“Be fearful when others are greedy, and greedy when others are fearful.”*',
          { pro: 'Behavioral biases: loss aversion, herd behavior, recency and confirmation bias, overconfidence, the sunk-cost fallacy. Sentiment gauges (e.g. Fear & Greed indexes) reflect crowd emotion.' },
        ),
        tryIt('Each card is a thought. Is it **the plan talking** or **a feeling talking**?', 'sorter', 'Sort all the thoughts', { deck: 'feelings' }, {
          concept: 'fomo',
          hint: 'Feelings rush and use words like “surely” and “everyone”. Plans use numbers.',
          guide: { spot: ['board'] },
        }),
        quiz('A coin is up 60% this week and everyone is bragging. You feel you MUST buy now. That feeling is…', ['FOMO', 'a dividend', 'a stop-loss'], 0, 'Fear Of Missing Out — it often shows up near tops.', { concept: 'fomo', hint: 'Fear of Missing…?' }),
      ],
    },
    {
      id: 't2',
      title: 'Revenge trading & overtrading',
      sum: 'how to stop a bad day from becoming a disaster',
      steps: [
        say('In video games, when you lose and instantly rage-queue, you usually play worse. 🎮 Traders call it **tilt**. **Revenge trading** = jumping into a bigger trade to “win it back”.'),
        say(
          '**Overtrading** = trading too often. Every trade pays spread and fees, and most extra trades come from boredom or emotion. Good traders sometimes do **nothing** for days.',
          { pro: 'Set a maximum daily loss and a maximum number of trades. After hitting either, stop for the day and review the journal.' },
        ),
        tryIt('Each card is something a trader does after a loss. **Smart** or **tilt**?', 'sorter', 'Sort all the cards', { deck: 'tilt' }, {
          concept: 'revenge',
          hint: 'Calm, smaller, planned = smart. Bigger, faster, angry = tilt.',
          guide: { spot: ['board'] },
        }),
        quiz('You just lost $5. You want to put $50 in right away to win it back. That’s…', ['revenge trading', 'diversification'], 0, 'Angry, bigger trades after a loss usually make it worse.', { concept: 'revenge', hint: 'Win it BACK…' }),
      ],
    },
    {
      id: 't3',
      title: 'Keep a trading journal',
      sum: 'the replay button for your own trades',
      steps: [
        say('Athletes watch replays of their own games to spot mistakes. 🎬 Traders keep a **journal**: why they traded, how they felt, and what happened.'),
        say(
          'Candle already keeps a journal for you — tap your **pocket total** at the top right. Each trade has a little box where you can write **why** you did it.',
          { pro: 'Track setup type, entry/stop/target, size, R-multiple outcome, emotions and mistakes. Review weekly to find which setups and habits actually make or lose money.' },
        ),
        mission('Open your journal (tap your pocket total, top right) and write a note on **any trade**: why you made it and how you felt.', 'note', 'Write a note on one of your trades', {
          concept: 'journal',
          hint: 'If you have no trades yet, buy $2 of anything first. Then tap the pocket total and type in the note box.',
          guide: { spot: ['pocket', 'journal-note'] },
        }),
        quiz('Why keep a journal?', ['To find your own patterns and mistakes', 'To pay fewer taxes'], 0, 'You can’t fix what you don’t notice.', { concept: 'journal', hint: 'Replays help you…?' }),
      ],
    },
    {
      id: 't4',
      title: 'News, hype & thinking for yourself',
      sum: 'who benefits when someone shouts “buy”?',
      steps: [
        say('By the time news is on every website, the price usually already moved. 📰 Markets react in **seconds**.'),
        say(
          'And when someone online screams **“BUY THIS NOW!”**, ask: did they buy **before** telling everyone? They may need **you** to be the buyer they sell to. That’s how pump-and-dumps work.',
          { pro: 'Finfluencers may be paid promoters or front-running their audience. Check sources, look for disclosures, and never act on a tip you can’t verify.' },
        ),
        tryIt('Sort the posts: **think for yourself** or **hype trap**?', 'sorter', 'Sort all the posts', { deck: 'hype' }, {
          concept: 'hype',
          hint: 'Hype traps promise, rush, and hide who benefits.',
          guide: { spot: ['board'] },
        }),
        quiz('An influencer screams “BUY THIS COIN NOW”. What should you wonder?', ['Did they already buy and want to sell to me?', 'Nothing, they’re always right'], 0, 'Many pump-and-dumps start with loud “tips”.', { concept: 'hype', hint: 'Who benefits?' }),
      ],
    },
    {
      id: 't5',
      title: 'Before real money',
      sum: 'the checklist for the real world',
      steps: [
        say('Learning to drive: first an empty parking lot (**Candle**), then quiet streets with a tiny car (**small real money**), only later the highway. 🚗'),
        say(
          'Checklist: practice until your plan works here • use a **regulated** broker or exchange • turn on **two-factor login** • start **tiny** • never use money you need • keep records for **taxes**.',
          { pro: 'US notes (Dec 2026): stock trades settle T+1; SIPC protects up to $500k if a broker fails (not market losses, not most crypto); crypto is taxed as property and brokers now issue Form 1099-DA; the wash-sale rule doesn’t yet apply to crypto. Ask a tax professional about your situation.' },
        ),
        tryIt('Ready or not? Sort these real-world moves into **safe** and **risky**.', 'sorter', 'Sort all the moves', { deck: 'ready' }, {
          concept: 'real-money',
          hint: 'Safe = small, regulated, protected, money you can spare.',
          guide: { spot: ['board'] },
        }),
        quiz('Which money should never be traded?', ['Money for rent, food or school', 'Spare money you can afford to lose'], 0, 'Only risk money you won’t need.', { concept: 'real-money', hint: 'Which money do you NEED?' }),
      ],
    },
    {
      id: 't6',
      title: 'Graduation day',
      sum: 'one full trade, start to finish',
      test: true,
      steps: [
        say('This is it — **graduation day**. 🎓 One complete trade on a live replay: find the floor, size it, protect it, survive scary news, dodge a scam and keep your journal.'),
        quiz('Warm-up: what’s the number one job of a trader?', ['Protect the money first', 'Find the next 100× coin', 'Trade as often as possible'], 0, 'Survive first. Profits come to traders who are still in the game.', { concept: 'plan', hint: 'What did the whole Risk chapter teach?' }),
        test('The big day', 'final'),
        say('You did it. 🕯️ Every lesson you lit is a candle on **your** chart. Keep practicing with your $100, retake any lesson to reach 100%, and remember: **protect first, then profit.**'),
      ],
    },
  ],
}

