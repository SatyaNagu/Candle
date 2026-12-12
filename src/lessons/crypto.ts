import { type Section, say, quiz, tryIt, mission, test } from './types'

export const crypto: Section = {
  id: 'crypto',
  title: 'Crypto',
  kid: 'Coins, keys and staying safe',
  lessons: [
    {
      id: 'cr1',
      title: 'Bitcoin & the halving',
      sum: 'why there will only ever be 21 million',
      steps: [
        say('**Bitcoin** was born in 2009. Its rules say only **21 million** will ever exist — no more, ever. That’s why people call it **digital gold**. ⛏️', { asset: 'BTC' }),
        say(
          'New bitcoins are made as a reward for **miners**, who use powerful computers to add pages to the blockchain. About every **4 years**, that reward is **cut in half** — the **halving**.',
          { pro: 'Halvings occur every 210,000 blocks. April 2024 (block 840,000) cut the reward from 6.25 to 3.125 BTC. The next, at block 1,050,000 (1.5625 BTC), is expected around April 2028. ~19.97M BTC exist today.' },
        ),
        tryIt('Slide through the years. Watch new coins get rarer at each halving, until the 21 million cap.', 'halving', 'Slide to the 2028 halving', undefined, {
          concept: 'bitcoin',
          hint: 'Drag the year slider to 2028.',
          guide: { spot: ['board'] },
        }),
        say('Since **January 2024**, US investors can also buy Bitcoin through regular **spot ETFs** in a stock account. Ether ETFs followed in July 2024, and more coins later.'),
        quiz('What happens at a halving?', ['New bitcoin made per block is cut in half', 'Your bitcoin is cut in half', 'The price halves'], 0, 'Only the miners’ reward halves.', {
          concept: 'bitcoin',
          hint: 'It’s about NEW coins being made.',
        }),
      ],
    },
    {
      id: 'cr2',
      title: 'Ethereum, altcoins & gas',
      sum: 'world computers and highway tolls',
      steps: [
        say('**Ethereum** is like a world computer 🖥️: people run programs on it called **smart contracts** — games, apps, even other tokens. Its coin is **ether (ETH)**.', { asset: 'ETH' }),
        say(
          'Any coin that isn’t Bitcoin is an **altcoin** — Ethereum, Solana and thousands more. They’re usually **jumpier** than Bitcoin. To use a network, you pay **gas**: a toll that goes up when the road is busy. ⛽',
          { pro: 'Ethereum uses proof-of-stake: validators lock (stake) ETH to secure the network and earn rewards. Layer-2 networks batch transactions to cut gas costs.' },
        ),
        mission('Buy **$5 of any crypto** and look at the **fee** in the trade box before you press Buy.', 'buy-crypto', 'Buy $5 of a crypto coin', {
          concept: 'gas',
          hint: 'Tap Ethereum or Solana at the top, set $5, read the fee line, press Buy.',
          guide: { spot: ['asset-ETH', 't-amount', 't-buy'] },
        }),
        quiz('When are gas fees usually highest?', ['When the network is busiest', 'At midnight always', 'Never'], 0, 'Busy network = higher toll.', {
          concept: 'gas',
          hint: 'Highway tolls at rush hour…',
        }),
      ],
    },
    {
      id: 'cr3',
      title: 'Stablecoins',
      sum: 'crypto that tries to stay at $1',
      steps: [
        say('Crypto prices jump around a lot. **Stablecoins** try to always be worth **$1** 🪙 — like arcade tokens that are always worth exactly one dollar.'),
        say(
          'A good stablecoin keeps **real dollars or safe bonds** in a vault for every coin. The US **GENIUS Act** (July 2025) set rules: licensed issuers, 1-to-1 reserves, monthly reports.',
          { pro: 'Fiat-backed stablecoins (e.g. USDC) hold cash and short-term Treasuries. Algorithmic designs without full reserves have failed before (TerraUSD, 2022). The GENIUS Act phases in over 2026–2027.' },
        ),
        tryIt('You run a stablecoin vault. Drag the **reserves** and see what happens to the price when people ask for their dollars back.', 'peg', 'Make the coin lose its $1 peg', undefined, {
          concept: 'stablecoin',
          hint: 'Drag the reserves down below the number of coins, then press “Everyone cash out!”.',
          guide: { spot: ['board'] },
        }),
        quiz('What keeps a good stablecoin at $1?', ['Real reserves for every coin', 'Hope', 'Memes'], 0, 'Each coin is backed by money in reserve.', { concept: 'stablecoin', hint: 'What did the vault need?' }),
      ],
    },
    {
      id: 'cr4',
      title: 'Wallets & seed phrases',
      sum: 'your keys, your coins',
      steps: [
        say('A crypto **wallet** doesn’t hold coins — it holds the **keys** that prove the coins on the blockchain are yours. 🔑'),
        say(
          'A **hot wallet** is online (handy, like cash in your pocket). A **cold wallet** is offline (safer, like a safe at home). If an exchange holds your coins, **they** hold the keys: “not your keys, not your coins.”',
          { pro: 'Custodial (exchange) vs. self-custody. Self-custody removes exchange risk but makes you fully responsible: lost seed = lost funds, and blockchain transfers can’t be reversed.' },
        ),
        say('Your **seed phrase** (12 or 24 words) is the **master key** to everything. Anyone who has it can take it all. **Never** type it into a website. **Never** share it. Write it on paper and hide it.'),
        tryIt('Your phone is buzzing with messages. Decide what to do with your seed phrase in each case.', 'seed', 'Keep your seed phrase safe in every case', undefined, {
          concept: 'seed',
          hint: 'Real companies NEVER ask for your seed phrase. Not even “support”.',
          guide: { spot: ['board'] },
        }),
        quiz('Which is safer for long-term savings?', ['A cold (offline) wallet', 'A random hot wallet app'], 0, 'Offline keys are much harder to hack.', { concept: 'seed', hint: 'Online or offline?' }),
      ],
    },
    {
      id: 'cr5',
      title: 'Market cap & meme coins',
      sum: 'why a $0.004 coin isn’t “cheap”',
      steps: [
        say('MoonPup costs **{price:MOON}**. So cheap! It could easily go to $1, right? 🐶 Let’s check that with **market cap**.', { asset: 'MOON' }),
        say(
          '**Market cap = price × number of coins.** It’s the price of the **whole pizza**, not one slice. MoonPup has 420 **billion** coins. At $1 each, it would be worth more than almost any company on Earth!',
          { pro: 'Compare circulating market cap, and watch fully diluted value (FDV) for tokens with big future unlocks. Low unit price says nothing about value.' },
        ),
        tryIt('Drag MoonPup’s price up to **$1** and see how big the whole coin would have to be.', 'mcap', 'Push MoonPup to $1', undefined, {
          concept: 'market-cap',
          hint: 'Drag the price slider all the way right.',
          guide: { spot: ['board'] },
        }),
        say('**Meme coins** are made for fun and hype, with no product. Many end near zero. If you ever play, use tiny money you’re happy to lose — like buying a lottery ticket.'),
        quiz('Coin A: $0.001 × 1 trillion coins. Coin B: $100 × 10 million coins. Which is bigger?', ['They’re the same ($1 billion)', 'Coin B is way bigger', 'Coin A is way smaller'], 0, 'Both are $1 billion. Price alone tells you nothing.', {
          concept: 'market-cap',
          hint: 'Multiply each price by its number of coins.',
          guide: { formula: ['$0.001', '×', '1 trillion', 'vs', '$100', '×', '10 million'] },
        }),
      ],
    },
    {
      id: 'cr6',
      title: 'Scams & staying safe',
      sum: 'greed, hurry and fake trust',
      steps: [
        say('Crypto is a favorite playground for scammers. In 2025 alone, the FBI counted about **$7.2 billion** lost to crypto investment fraud in the US. 😟'),
        say(
          'Scammers use 3 tricks: **GREED** (“double your money!”), **HURRY** (“10 minutes left!”), and **FAKE TRUST** (pretending to be famous people, support staff, or a new online friend).',
          { pro: 'Common schemes: giveaway doubling, fake platforms showing fake gains (“pig butchering”), recovery scams that target victims again, wallet-drainer approvals, fake airdrops and deepfake videos. A rug pull is when creators abandon a token after cashing out.' },
        ),
        tryIt('Scam or OK? Sort each message. Trust your new eyes!', 'sorter', 'Sort all the messages', { deck: 'scam' }, {
          concept: 'scams',
          hint: 'Look for greed, hurry, “send first”, or anyone asking for keys or passwords.',
          guide: { spot: ['board'] },
        }),
        quiz('A stranger online wants to teach you trading on a special platform with amazing returns. It’s probably…', ['a scam', 'a great friend'], 0, 'Fake platforms show fake gains, then keep your money.', {
          concept: 'scams',
          hint: 'Stranger + amazing returns = ?',
        }),
      ],
    },
    {
      id: 'cr7',
      title: 'Chapter test: Crypto',
      sum: 'survive the crypto jungle',
      test: true,
      steps: [
        say('Test time! A meme coin is about to go wild — and scammers are hiding in your messages. Keep your money **and** your keys safe.'),
        test('Survive the crypto jungle', 'crypto'),
      ],
    },
  ],
}

