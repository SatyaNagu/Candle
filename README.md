# 🕯️ Candle

**Learn to trade stocks and crypto one candle at a time** — with Wick, a little flame teacher, and $100 of pretend money in a live practice market.

Everything runs on your own computer. No accounts, no internet needed, no real money.

## Start it

```bash
npm install      # first time only
npm run dev      # opens Candle in your browser at http://localhost:5181
```

`npm run build` makes a normal `dist/` folder if you ever want to host it somewhere.

## What's inside

**Two rooms, one switch: 📖 Learn and 📈 Trade**

- **Learn** (where Candle opens) is calm and beginner-friendly: your journey through the 8 chapters with one clear next step, big friendly pictures for each idea, Wick's interactive lesson boards, simple single-purpose charts, and the chapter tests.
- **Trade** is the practice room: a live market (4 made-up companies + Bitcoin, Ethereum, Solana and a meme coin, all with pretend prices) where you trade your $100. Time runs from paused to a week per second, starting calm at 10 minutes per second; while you're in the Learn room the market never runs faster than that. Prices, your balance and percentages roll like an odometer — each digit slides to its new value — taking a new value about every 1.6 seconds, with a brief green or red glow for the direction; practice prices also swing a little gentler than the real assets so they don't race by. Stocks keep real market hours, crypto never sleeps, and news, earnings, dividends and price gaps happen on their own. When a lesson has a mission, the Trade tab shows a green dot and you go in when you're ready.
- **Wick** — your tutor in the panel on the right. He teaches each lesson step by step in simple words (with a “grown-up words” toggle) and chats like a messenger: his bubbles on the left, yours in lavender on the right, with pictures inside his answers (a 3D pie for “what is a stock?”, the coin itself for Bitcoin, a sketch for most ideas). Two suggestion chips sit above the box where you type — on the Learn screen a word from your next lesson and **Quiz me** (a question from a lesson you’ve finished, answered with buttons), in the Trade room **Explain the chart** and **What are fees?**. He checks what you think, too: say “so buyers push the price up and sellers push it down, right?” and he tells you which parts are right, fixes the rest, and spots slips like “buy” where you meant “sell” (he knows the rules for buying and selling pressure, stop-losses, take-profits, leverage, spreading out, volatility, RSI and order types). He uses the lesson you’re in to understand short questions, and “I don’t get it” or “give me an example” gets the current idea explained another way. Behind his answers is a knowledge base built from everything on the site — every lesson step and quiz explanation, all 86 trading words, the 49 ideas with their second explanations, the practice assets, and answers about how Candle itself works (locks, hints, tools, the journal, read aloud…). His search understands synonyms (“share” = stock, “half a share” = fractional shares), fixes small typos (“candel”, “levrage”), favours the lesson you're in, and stays quiet instead of guessing when a question isn't about trading or the app. `dev/brain-eval.ts` holds 120+ hand-written beginner questions plus one per trading word; run `import('/dev/brain-eval.ts').then((m) => m.run())` in the browser console to measure his accuracy (currently 100%, with every nonsense question correctly left unanswered). Wick is a built-in tutor, not an online AI: he works offline and never sends your questions anywhere. He reads aloud with the best voice your browser has (the lavender button; the arrow beside it picks the voice), answers questions offline and comments on your trades as you make them.
- **Your candles** — the strip along the bottom. Every lesson is a candle that fills as you master it and lights with a little flame when it’s done; a lock shows chapters that aren’t open yet. Tap any candle to open that lesson.

**Every idea has its own 3D scene**

Each of the 49 ideas in the course has an illustrated scene on the lesson screen — clay characters on a seesaw for supply and demand, a pie with your slice lifted out for stocks, a shield catching a falling price for stop-losses, a basket of eggs for spreading out, and so on — with Wick standing in it and a one-line takeaway underneath. Beside it, Wick's panel colours the key words (buying and rising in green, selling and falling in red), shows two idea cards, and has **Show me an example** for a second, everyday explanation. Hands-on boards get the same stage — a big title, the board on a glowing card and the goal pinned underneath, turning green when you've done it (every one of the 32 boards has a live 3D scene that follows what you do — the tug-of-war seesaw, a lever that crashes on liquidation, eggs that crack, a boat on a stormier sea, a candle that turns red as you drag it, a thermometer for RSI, a vault that loses its peg, two lemonade shops with their P/E, and more). Chapter tests open on their own scene, show “Your move” or “Watching the market…” under the chart, and finish with a trophy and your score. Questions you ask Wick in the middle of a lesson are answered right inside it, so Back and Next never go away. Every lesson picture reacts when you tap it — add buyers to the seesaw, flip a candle, move a stop, deepen a drop and watch the climb back grow, share a seed phrase and see what happens — with a hint on the picture saying what to tap. The scenes are drawn in code from a small kit of 3D pieces (`src/ui/scenes`); `import('/dev/scene-gallery.tsx').then((m) => m.show())` in the browser console shows them all at once while developing.

**8 chapters · 56 lessons, unlocked in order**

Basics · Charts · Orders · Risk · Strategies · Stocks · Crypto · Mindset

Chapter 1 is open; every next chapter unlocks when the one before it reaches **75% mastery**, and inside a chapter the lessons open one by one (finished lessons always stay open for retakes). Each chapter test opens only when every lesson in its chapter is done. If you finish a chapter below 75%, the Journey shows a meter and points you to your weakest lesson to retake. A “← Journey” bar sits at the top of every lesson, so you can step out at any time and Continue later from the same step. Answer options are shuffled every time a question appears.

Every lesson has something to *do*: 32 interactive boards (build a candle, set a stop on a falling market, size a trade, spot a scam, race DCA against a lump sum…) and missions on the live market (buy a slice of Bitcoin, set a safety stop, diversify, write in your journal).

**It helps you remember (spaced review)**

Every idea you finish goes into a memory box and comes back as a quick, fresh question after 1 day, then 3, 7, 14 and 30 days. Get it right first time and it waits longer; miss it and it comes back tomorrow (and Wick re-teaches it). When ideas are due, the Learn screen shows **Refresh N ideas before you forget** and Wick offers a refresh chip; your You page shows how many ideas are strong in memory. Next to it sits your **daily streak** — days in a row you've learned something.

**Your $100 over time**

Your You page draws your pocket's value once per market day, with your starting $100 as a dashed line.

**Tap any key word**

Bold trading words in lessons and in Wick's answers are tappable: a small card shows what the word means, right where you're reading.

**Chapter tests are real tasks, not just quizzes**

At the end of each chapter a made-up market replays day by day and stops when it’s your move: drag a line to the floor, tap the candle with the most volume, size a position with the 2% rule, place stop-loss / take-profit / limit orders before a crash, dodge scam messages, write a journal line. You get a report card at the end.

**It remembers what you got wrong**

Every question, task and even your live trades are linked to an idea. Miss one and Wick:

1. slips a **detour** into a lesson in your next chapter that explains the idea a *different* way, with a fresh question,
2. asks about it again — in yet another form — in that chapter’s test,
3. keeps it on its worry list (and on your chart as a purple dot) until you get it right.

**Know vs Do**

Knowing isn’t enough — Candle also measures how you actually trade. Tap your avatar (top right) to see *Know* and *Do* side by side, set the name Wick calls you, and read your trading journal: Know is lessons mastered, Do comes from your last practice buys — did you use a safety stop, risk about 2% or less, plan a target or write why, stay calm (no rushing or revenge trades), and keep any one thing under 40% of your money? The little candle that makes the “l” of the candle wordmark fills with mint as you master the course. The journal explains each habit in a plain sentence with a dot per trade.

**Plan it ✦ (unlocks after the 2% rule lesson)**

A plan-first way to trade: drag where you’d be wrong (🛡) and where you’d take profit (🎯) right on the chart — red and green zones show the trade. Candle works out how much to buy so a wrong call only costs your chosen risk (2% by default), shows the risk-reward, and one press buys with both orders attached.

**Two-stage hints on every step**

- Hint 1 reminds you of the idea in plain words.
- Hint 2 shows you on screen: a glowing ring and arrow on the right control, a ghost line where your stop should go, wrong answers crossed out, or the formula built step by step.

Hints cost a few points, so your mastery % stays honest.

## Facts used in the lessons (checked December 2026)

US stocks settle T+1; the main session is 9:30 AM–4 PM ET and several exchanges now run 23-hour weekday sessions; the $25,000 “pattern day trader” rule was replaced in 2026 by intraday margin standards; Bitcoin’s 2024 halving cut the block reward to 3.125 BTC (next around 2028); spot Bitcoin ETFs since Jan 2024 and Ether ETFs since July 2024; the GENIUS Act (July 2025) regulates US stablecoins; the FBI counted about $7.2 billion lost to crypto investment fraud in 2025. Practice prices start near late-2026 levels (Bitcoin around $50k). This app is for learning — not financial advice.

## Keys

`M` mute · `Space` pause / play the market · `→` next step

## Project layout

```
src/
  engine/    market simulator, pretend broker, store (progress, missions, weak ideas, save/load)
  lessons/   the 8 chapters and lesson types
  tests/     chapter-test engine and the 8 test scenarios
  brain/     Wick's word book, ideas with second explanations, offline Q&A, trade coaching
  boards/    the interactive lesson boards
  ui/        header, stage, chart renderer, Wick’s panel, candles strip, hint overlay, Wick, icons
  fx/        sounds made in code, read-aloud voice
```

The look: a navy night with one acid-lime colour for whatever is picked or next, lavender for you, mint for prices going up and rose for down. Headings are bold Figtree; prices and the market clock use Fraunces. Big icons are 3D: the chapter and company icons are Microsoft’s [Fluent 3D emoji](https://github.com/microsoft/fluentui-emoji) (MIT licence, kept in `public/icons/3d` with their licence file), and the coins, pie chart and candlesticks are drawn in code in the same style. Colours all live in `src/theme.ts` (`?theme=aurora` and the other palettes there still work for previewing).

Built with React 19, TypeScript and Vite. Progress is saved in your browser’s local storage.
