// The practice market. Stocks are made-up companies from "Pie Land";
// the crypto coins use real names, but every price here is pretend.
export type Kind = 'stock' | 'crypto'

export interface NewsItem {
  text: string
  mood: 1 | -1
  /** Size multiplier (1 = normal news for this asset). */
  size?: number
  /** A second headline that follows some days later (pump then dump). */
  then?: { days: [number, number]; text: string; mood: 1 | -1; size?: number }
}

export interface AssetDef {
  id: string
  name: string
  kind: Kind
  fund?: boolean
  emoji: string
  kid: string
  /** A few words for the headline. */
  short: string
  /** Price the practice market starts at. */
  target: number
  /** Typical move in one day, as a fraction. */
  vol: number
  /** Long-run growth per year, as a fraction. */
  drift: number
  /** How much it moves with the crowd (0 = alone, 1 = exactly with the crowd). */
  share: number
  spread: number
  fee: number
  newsPerDay: number
  newsSize: [number, number]
  dividendYield?: number
  earnings?: boolean
  baseVolume: number
  supply: number
  news: NewsItem[]
}

export const ASSETS: AssetDef[] = [
  {
    id: 'PIE',
    name: 'Whole Pie Fund',
    short: 'A slice of every big company',
    kind: 'stock',
    fund: true,
    emoji: '🥧',
    kid: 'A fund that holds a little slice of every big company in Pie Land. Slow and steady.',
    target: 72.4,
    vol: 0.009,
    drift: 0.08,
    share: 0.96,
    spread: 0.0002,
    fee: 0,
    newsPerDay: 0,
    newsSize: [0.01, 0.02],
    dividendYield: 0.015,
    baseVolume: 9_000_000,
    supply: 2_400_000_000,
    news: [],
  },
  {
    id: 'SNAX',
    name: 'Snack Shack',
    short: 'Snacks sell in good times and bad',
    kind: 'stock',
    emoji: '🍪',
    kid: 'Sells chips and cookies in every town. People snack in good times and bad times.',
    target: 41.8,
    vol: 0.011,
    drift: 0.06,
    share: 0.35,
    spread: 0.0005,
    fee: 0,
    newsPerDay: 0.03,
    newsSize: [0.02, 0.05],
    dividendYield: 0.032,
    earnings: true,
    baseVolume: 3_000_000,
    supply: 900_000_000,
    news: [
      { text: 'Snack Shack’s new cheesy cookies sell out everywhere 🧀', mood: 1 },
      { text: 'Snack Shack opens 300 new shops', mood: 1 },
      { text: 'Snack Shack recalls a batch of soggy chips', mood: -1 },
      { text: 'Flour prices jump, making cookies cost more to bake', mood: -1 },
      { text: 'A famous chef says Snack Shack chips are the best', mood: 1, size: 0.6 },
    ],
  },
  {
    id: 'ROBO',
    name: 'RoboPals',
    short: 'Robot toys · a bouncy price',
    kind: 'stock',
    emoji: '🤖',
    kid: 'Makes robot toys and helper bots. Exciting company, bouncy price.',
    target: 128.5,
    vol: 0.022,
    drift: 0.14,
    share: 0.55,
    spread: 0.0006,
    fee: 0,
    newsPerDay: 0.04,
    newsSize: [0.03, 0.08],
    earnings: true,
    baseVolume: 5_000_000,
    supply: 1_600_000_000,
    news: [
      { text: 'RoboPals’ new robot dog is the hit toy of the year 🐶', mood: 1 },
      { text: 'RoboPals signs a deal to put helper bots in hospitals', mood: 1 },
      { text: 'A RoboPals robot vacuum ate someone’s homework (it went viral)', mood: -1, size: 0.6 },
      { text: 'RoboPals delays its big new robot by six months', mood: -1 },
      { text: 'A rival company launches a cheaper robot dog', mood: -1 },
    ],
  },
  {
    id: 'ZAPP',
    name: 'Zapp Motors',
    short: 'Electric cars · big swings',
    kind: 'stock',
    emoji: '⚡',
    kid: 'Builds electric cars. Big dreams, big swings — the price can jump around a lot.',
    target: 214,
    vol: 0.034,
    drift: 0.1,
    share: 0.45,
    spread: 0.0008,
    fee: 0,
    newsPerDay: 0.05,
    newsSize: [0.04, 0.1],
    earnings: true,
    baseVolume: 7_000_000,
    supply: 3_100_000_000,
    news: [
      { text: 'Zapp Motors delivers a record number of cars 🚗', mood: 1 },
      { text: 'Zapp’s new battery charges in 5 minutes', mood: 1 },
      { text: 'Zapp Motors recalls 40,000 cars for a door problem', mood: -1 },
      { text: 'Zapp’s boss posts something silly online at 3am', mood: -1, size: 0.7 },
      { text: 'Government gives a bonus to people who buy electric cars', mood: 1 },
    ],
  },
  {
    id: 'BTC',
    name: 'Bitcoin',
    short: 'Digital gold · 21 million coins max',
    kind: 'crypto',
    emoji: '₿',
    kid: 'The first crypto. People call it digital gold — only 21 million will ever exist.',
    target: 50_240,
    vol: 0.03,
    drift: 0.15,
    share: 0.88,
    spread: 0.001,
    fee: 0.004,
    newsPerDay: 0.04,
    newsSize: [0.03, 0.08],
    baseVolume: 1_200,
    supply: 19_970_000,
    news: [
      { text: 'A big company adds Bitcoin to its savings', mood: 1 },
      { text: 'Bitcoin funds see a big day of money flowing in', mood: 1 },
      { text: 'A country says it may limit crypto trading', mood: -1 },
      { text: 'A large Bitcoin holder moves coins to an exchange — people worry about selling', mood: -1, size: 0.6 },
    ],
  },
  {
    id: 'ETH',
    name: 'Ethereum',
    short: 'The world computer’s coin',
    kind: 'crypto',
    emoji: '◆',
    kid: 'A world computer that runs apps and other tokens. Its coin is called ether.',
    target: 1_520,
    vol: 0.038,
    drift: 0.12,
    share: 0.8,
    spread: 0.0012,
    fee: 0.004,
    newsPerDay: 0.04,
    newsSize: [0.03, 0.09],
    baseVolume: 30_000,
    supply: 120_700_000,
    news: [
      { text: 'Ethereum upgrade makes fees cheaper', mood: 1 },
      { text: 'Lots of new apps launch on Ethereum this week', mood: 1 },
      { text: 'A popular Ethereum app gets hacked', mood: -1 },
      { text: 'Network gets busy and fees spike', mood: -1, size: 0.6 },
    ],
  },
  {
    id: 'SOL',
    name: 'Solana',
    short: 'A fast network · a bumpy ride',
    kind: 'crypto',
    emoji: '◎',
    kid: 'A super fast crypto network. A faster ride on a bumpier road.',
    target: 64.8,
    vol: 0.048,
    drift: 0.12,
    share: 0.72,
    spread: 0.0018,
    fee: 0.004,
    newsPerDay: 0.05,
    newsSize: [0.04, 0.1],
    baseVolume: 600_000,
    supply: 560_000_000,
    news: [
      { text: 'Solana hits a new record for transactions in one day', mood: 1 },
      { text: 'A big payments company starts using Solana', mood: 1 },
      { text: 'Solana network slows down for a few hours', mood: -1 },
      { text: 'Lots of early coins get unlocked and sold', mood: -1 },
    ],
  },
  {
    id: 'MOON',
    name: 'MoonPup',
    short: 'A meme coin · wild swings',
    kind: 'crypto',
    emoji: '🐶',
    kid: 'A meme coin with a puppy logo. No product, only hype. It can fly — or crash hard.',
    target: 0.004213,
    vol: 0.11,
    drift: -0.15,
    share: 0.3,
    spread: 0.012,
    fee: 0.006,
    newsPerDay: 0.07,
    newsSize: [0.12, 0.45],
    baseVolume: 4_000_000_000,
    supply: 420_000_000_000,
    news: [
      {
        text: 'MoonPup is trending on social media! 🚀',
        mood: 1,
        size: 1.2,
        then: { days: [1, 3], text: 'Early MoonPup holders sell everything — price crashes 📉', mood: -1, size: 1.3 },
      },
      {
        text: 'A celebrity posts a MoonPup meme 🐶',
        mood: 1,
        then: { days: [1, 2], text: 'The celebrity says they sold their MoonPup', mood: -1 },
      },
      { text: 'People notice MoonPup has no real product', mood: -1 },
      { text: 'A small exchange lists MoonPup', mood: 1, size: 0.6 },
    ],
  },
]

export const ASSET: Record<string, AssetDef> = Object.fromEntries(ASSETS.map((a) => [a.id, a]))

export const MARKET_NEWS = {
  stock: [
    { text: 'Pie Land’s central bank cuts interest rates — stocks cheer', mood: 1 as const },
    { text: 'Jobs report: lots of people found work this month', mood: 1 as const },
    { text: 'Prices in shops rose faster than expected', mood: -1 as const },
    { text: 'Worries about a slowdown hit the whole stock market', mood: -1 as const },
  ],
  crypto: [
    { text: 'A large crypto exchange gets hacked — crypto prices slip', mood: -1 as const },
    { text: 'New rules make crypto clearer for big investors', mood: 1 as const },
    { text: 'Crypto funds see their biggest inflow in months', mood: 1 as const },
    { text: 'A big crypto lender freezes withdrawals', mood: -1 as const },
  ],
}
