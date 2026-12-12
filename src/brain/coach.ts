// Wick watches what you do in the practice market and says something
// useful at the moment it matters — like a coach standing next to you.
import type { Store } from '../engine/store'
import type { Trade, Order } from '../engine/broker'
import type { MarketEvent } from '../engine/market'
import { DAY } from '../engine/market'
import { ASSET } from '../engine/assets'
import { usd, pct, price, qty } from '../engine/format'
import { sfx } from '../fx/sound'
import type { Tool } from '../lessons/types'

let lastAt = 0
const quietFor = (ms: number) => performance.now() - lastAt < ms

function say(s: Store, text: string, mood: Parameters<Store['note']>[1], lesson?: string, once?: string) {
  if (once && s.said.has(once)) return false
  lastAt = performance.now()
  s.note(text, mood, lesson, once)
  return true
}

export function coachTrade(s: Store, t: Trade) {
  const a = ASSET[t.asset]
  const trades = s.broker.trades
  if (t.side === 'buy') {
    const buys = trades.filter((x) => x.side === 'buy').length
    if (buys === 1) {
      say(
        s,
        `Your very first trade! 🎉 You now own ${qty(t.qty, a.kind)} ${a.id}. Watch the chart — the price will wiggle. That's normal.`,
        'excited',
        undefined,
        'first-buy',
      )
      return
    }
    if (t.usd > t.equityBefore * 0.5 && t.equityBefore > 5) {
      say(
        s,
        `Whoa — that's ${Math.round((t.usd / t.equityBefore) * 100)}% of all your money in one trade. Pros put small pieces into each trade, so one bad day can't sink them.`,
        'worried',
        'r2',
      )
      s.missIfTaught('position-size')
      return
    }
    if (a.id === 'MOON' && say(s, 'MoonPup is a meme coin: no product, only hype. It can double — or lose most of its value in a day. Only play with money you are fine losing.', 'worried', 'cr5', 'moon-buy'))
      return
    const run = s.market.change(t.asset, 5)
    if (run > 0.15) {
      say(
        s,
        `${a.name} already jumped ${pct(run, 0)} in 5 days. Buying because you're scared to miss out has a name: FOMO. Sometimes it works, often it doesn't.`,
        'thinking',
        't1',
      )
      s.missIfTaught('fomo')
      return
    }
    if (t.via === 'limit') {
      say(s, `Your limit order filled! You bought ${a.id} at ${price(t.price)} — the price you picked. 🎯`, 'happy')
      return
    }
    if (t.via === 'open') {
      say(s, `Ding ding! 🔔 The stock market opened and your ${a.id} order filled at ${price(t.price)}.`, 'happy')
      return
    }
    if (t.fee > 0 && say(s, `Small detail: the exchange took a ${usd(t.fee)} fee on that crypto trade. Fees are tiny each time, but they add up if you trade a lot.`, 'thinking', 'b7', 'fee'))
      return
    if (a.kind === 'crypto' && say(s, `Crypto trades all day and all night, even on weekends. 🌙 Stocks take breaks; crypto never sleeps.`, 'happy', 'b8', 'crypto-247'))
      return
    if (s.tools.has('stop') && !quietFor(25000)) {
      window.setTimeout(() => {
        const fresh = s.broker.trades.find((x) => x.id === t.id)
        if (fresh && !fresh.protectedAt && s.broker.holdings[t.asset])
          say(s, `No safety stop on that ${a.id} buy yet — your flame is a little smaller until you add one. Drag the 🛡 handle down. 🛡`, 'thinking', 'o2')
      }, 2500)
    }
    return
  }

  // Sells
  const pnl = t.pnl ?? 0
  if (t.via === 'stop') {
    const slip = t.wanted ? t.price / t.wanted - 1 : 0
    if (slip < -0.01)
      say(
        s,
        `Your safety stop sold ${a.id} at ${price(t.price)}, lower than your stop at ${price(t.wanted!)}. The price jumped past it (a "gap"). A stop is a safety net with holes — but it still stopped a bigger fall.`,
        'worried',
        'o2',
      )
    else say(s, `Your safety stop sold ${a.id} at ${price(t.price)}. It did its job: a small loss instead of a big one. 🛡️`, 'proud', 'o2')
    return
  }
  if (t.via === 'tp') {
    say(s, `Take-profit hit! 🎯 You sold ${a.id} for ${pnl >= 0 ? 'a profit of ' + usd(pnl) : usd(pnl)} without even watching.`, 'excited', 'o3')
    return
  }
  const lastBuy = [...trades].reverse().find((x) => x.asset === t.asset && x.side === 'buy' && x.t <= t.t)
  const held = lastBuy ? t.t - lastBuy.t : Infinity
  const cost = t.usd - pnl
  if (pnl < -0.01 && held < DAY / 2) {
    say(s, `Sold at a loss soon after buying (${usd(pnl)}). Was that the plan — or a scared feeling? Good traders decide when to sell before they buy.`, 'thinking', 's1')
    s.missIfTaught('plan')
    return
  }
  if (pnl > 0.005) say(s, `Profit! You made ${usd(pnl)} (${pct(pnl / Math.max(0.01, cost), 1)}) on ${a.id}. 🎉`, 'excited')
  else if (pnl < -0.005) {
    say(s, `That trade lost ${usd(-pnl)}. Every trader has losing trades — even the best ones. The secret is keeping losses small.`, 'worried', 'r6')
    // A big loss sold by hand, with no safety stop, means the stop idea did not stick.
    if (pnl < -0.1 * cost && t.via === 'market') s.missIfTaught('stop-loss')
  }

  const today = Math.floor(t.t / DAY)
  const todayCount = trades.filter((x) => Math.floor(x.t / DAY) === today).length
  if (todayCount >= 8) {
    if (say(s, `That's ${todayCount} trades in one day! Trading a lot usually means paying more fees and following feelings. Slow down. 🐢`, 'worried', 't2', 'overtrade'))
      s.missIfTaught('revenge')
  }
}

export function coachNews(s: Store, e: Extract<MarketEvent, { type: 'news' }>) {
  // Market chatter belongs in the Trade room, not on the calm Learn screen.
  if (s.ui.mode === 'learn') return
  const held = e.assets.some((id) => s.broker.holdings[id])
  const watching = e.assets.includes(s.ui.asset)
  if (!held && !watching) return
  if (!held && quietFor(6000)) return
  if (s.ui.speed >= 4 && !held) return
  sfx('news')
  const first = !s.said.has('news-first')
  const extra = first ? ' Big news can move prices fast. See the 📰 pin on the chart?' : ''
  if (first) s.said.add('news-first')
  say(s, `📰 ${e.pin.text}${extra}`, e.pin.mood > 0 ? 'excited' : e.pin.mood < 0 ? 'worried' : 'happy', 'st1')
}

export function coachDividend(s: Store, asset: string, amount: number) {
  if (s.ui.mode === 'learn') return
  const a = ASSET[asset]
  if (s.said.has('dividend-first')) {
    if (quietFor(4000)) return
    say(s, `💰 ${a.name} paid you ${usd(amount)} dividend.`, 'happy')
    return
  }
  s.said.add('dividend-first')
  say(s, `💰 ${a.name} just paid you ${usd(amount)} — only for owning it! That's called a dividend: a thank-you payment from a company's profits.`, 'excited', 'st3')
}

export function coachReject(s: Store, reason: string) {
  if (reason === 'no-cash') say(s, 'Your pocket is out of cash! Sell something first, or remove an order that is holding cash.', 'worried')
  else if (reason === 'too-small') say(s, 'Trades need to be at least 50¢. Drag the amount a little bigger.', 'thinking')
  else if (reason === 'nothing-to-sell') say(s, `You don't own any ${s.ui.asset} yet, so there's nothing to sell. Buy first, sell later!`, 'thinking')
}

export function coachOrder(s: Store, o: Order, action: string) {
  const a = ASSET[o.asset]
  if (action !== 'placed') return
  if (o.type === 'open-buy' || o.type === 'open-sell') {
    say(
      s,
      `Stocks are taking a break right now (the main session is 9:30 AM to 4 PM on weekdays). Your order waits and fills at the opening bell. 🔔 Tap "Skip to the open" to jump ahead.`,
      'thinking',
      'b8',
      'queued',
    )
    return
  }
  if (o.type === 'stop') say(s, `Safety stop set! 🛡️ If ${a.id} falls to ${price(o.price)}, it sells by itself — even while you sleep.`, 'proud', undefined, 'stop-set')
  else if (o.type === 'tp') say(s, `Take-profit set! 🎯 If ${a.id} rises to ${price(o.price)}, it sells by itself and keeps the profit.`, 'proud', undefined, 'tp-set')
  else if (o.type === 'limit') say(s, `Limit order placed! It waits until ${a.id} drops to ${price(o.price)}. Your cash is set aside until then.`, 'happy', undefined, 'limit-set')
}

const UNLOCK_TEXT: Record<Tool, string> = {
  candles: 'Your chart grew up: it now shows candles! 🕯️ Each candle is one day.',
  volume: 'New on your chart: volume bars at the bottom. Tall bar = lots of trading.',
  ma: 'New on your chart: moving average lines. Tap "Average" on the chart to show or hide them.',
  rsi: 'New on your chart: the RSI meter under the price. Above 70 = maybe too hot, below 30 = maybe too cold.',
  levels: 'New on your chart: floor and ceiling lines (support and resistance) drawn for you.',
  limit: 'New trade power: "At a price" orders! Pick the price you want, then wait for it.',
  stop: 'New trade power: safety stops! Drag the 🛡️ handle down from your position line on the chart.',
  tp: 'New trade power: take-profit! Drag the 🎯 handle up from your position line on the chart.',
  plan: 'New trade power: “Plan it”! Drag where you’d be wrong and where you’d take profit — I’ll work out how much to buy so you only risk 2%.',
}

export function coachUnlock(s: Store, tools: Tool[]) {
  sfx('unlock')
  say(s, tools.map((t) => UNLOCK_TEXT[t]).join(' '), 'excited')
}
