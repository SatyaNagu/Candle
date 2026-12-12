# 🕯️ Candle

**Learn to trade stocks and crypto one candle at a time** — with Wick, a little flame teacher, and $100 of pretend money in a live practice market.

Everything runs on your own computer. No accounts, no internet needed, no real money.

## Start it

```bash
npm install      # first time only
npm run voice:get  # first time only: puts Wick's lifelike voice into the project (~115 MB)
npm run dev      # opens Candle in your browser at http://localhost:5181
```

`npm run build` makes a normal `dist/` folder if you ever want to host it somewhere.

## Wick's lifelike voice

Wick can speak with **Kokoro**, an open-source neural voice (Apache-2.0) that runs inside the browser — no server, no account, no paid service.

- `npm run voice:get` downloads the model once (Kokoro-82M, 92 MB) and copies seven voices and the speech engine (21 MB) into `public/`. They are kept out of git because of their size; run it again after cloning.
- The site serves these files itself, so a hosted Candle never asks Hugging Face or a CDN for anything.
- A visitor's browser fetches the voice only when they turn on **Read aloud**, in the background with a progress ring; until it's ready Wick uses the normal browser voice, then switches over by himself. Phones in data-saver mode don't fetch it unless asked.
- It's kept in the browser's storage for this site and removed automatically after 7 days without Read aloud (or straight away from the voice menu).
- Wick prepares the next lesson lines while you read, so most lines play instantly; the voice runs on the graphics card (WebGPU) where available.
- Hosting: serve the site with these headers so the voice can use several processor cores (`public/_headers` already sets them on Netlify and Cloudflare Pages):

  ```
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  ```

## What's inside

**Two rooms, one switch: 📖 Learn and 📈 Trade**

- **Learn** (where Candle opens) is calm and beginner-friendly: your journey through the 8 chapters with one clear next step, big friendly pictures for each idea, Wick's interactive lesson boards, simple single-purpose charts, and the chapter tests.
- **Trade** is the practice room: a live market (4 made-up companies + Bitcoin, Ethereum, Solana and a meme coin, all with pretend prices) where you trade your $100. Time runs from paused to a week per second. Stocks keep real market hours, crypto never sleeps, and news, earnings, dividends and price gaps happen on their own. When a lesson has a mission, the Trade tab shows a green dot and you go in when you're ready.
- **Wick** — teaches each lesson step by step in simple words (with a “grown-up words” toggle), reads aloud with the best voice your browser has (pick one from the voice menu; Microsoft Edge offers lifelike neural voices like Ava and Andrew, other browsers may only have basic ones), with lively pacing and a lip-synced face, answers questions offline (“what is a spread?”, “how am I doing?”) and comments on your trades as you make them.
- **Your chart** — the path along the bottom. Every lesson is a candle that fills as you master it; each chapter sits a step higher, so a finished course looks like an uptrend. The logo’s “l” is a candle that fills with your total mastery %.

**8 chapters · 56 lessons, unlocked in order**

Basics · Charts · Orders · Risk · Strategies · Stocks · Crypto · Tips & mind

Chapter 1 is open; every next chapter unlocks when the one before it reaches **75% mastery**, and inside a chapter the lessons open one by one (finished lessons always stay open for retakes). Each chapter test opens only when every lesson in its chapter is done. If you finish a chapter below 75%, the Journey shows a meter and points you to your weakest lesson to retake. A “← Journey” bar sits at the top of every lesson, so you can step out at any time and Continue later from the same step. Answer options are shuffled every time a question appears.

Every lesson has something to *do*: 32 interactive boards (build a candle, set a stop on a falling market, size a trade, spot a scam, race DCA against a lump sum…) and missions on the live market (buy a slice of Bitcoin, set a safety stop, diversify, write in your journal).

**Chapter tests are real tasks, not just quizzes**

At the end of each chapter a made-up market replays day by day and stops when it’s your move: drag a line to the floor, tap the candle with the most volume, size a position with the 2% rule, place stop-loss / take-profit / limit orders before a crash, dodge scam messages, write a journal line. You get a report card at the end.

**It remembers what you got wrong**

Every question, task and even your live trades are linked to an idea. Miss one and Wick:

1. slips a **detour** into a lesson in your next chapter that explains the idea a *different* way, with a fresh question,
2. asks about it again — in yet another form — in that chapter’s test,
3. keeps it on its worry list (and on your chart as a purple dot) until you get it right.

**Know vs Do**

Knowing isn’t enough — Candle also measures how you actually trade. The header reads *Know 81% · Do 64%*: Know is lessons mastered, Do comes from your last practice buys — did you use a safety stop, risk about 2% or less, plan a target or write why, stay calm (no rushing or revenge trades), and keep any one thing under 40% of your money? The candle in the logo fills with what you know; its **flame** grows or shrinks with what you do. The journal explains each habit in a plain sentence with a dot per trade.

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
  ui/        header, stage, chart renderer, teacher panel, path, hint overlay, Wick
  fx/        sounds made in code, read-aloud voice
```

The look: a candle-lit room — warm embers drift up behind everything (more as you learn), your pointer carries a soft light across the glass, every finished lesson burns as a little flame on your chart, Wick stands on a candle that grows taller with what you know, and celebrations burst into embers.

Built with React 19, TypeScript and Vite. Progress is saved in your browser’s local storage.
