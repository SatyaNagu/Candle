import { store, useStore } from '../engine/store'
import { ASSET } from '../engine/assets'
import { usd, pct } from '../engine/format'
import { LESSONS } from '../lessons'
import { START_CASH } from '../engine/broker'

/** The "l" in candle is a candlestick that fills up as you master the course. */
function Logo({ mastery }: { mastery: number }) {
  const fill = Math.max(0, Math.min(1, mastery))
  const top = 13
  const h = 25
  return (
    <div className="logo" aria-label={`candle — ${Math.round(mastery * 100)}% mastered`}>
      <span>cand</span>
      <svg className="logo-l" width="12" height="42" viewBox="0 0 12 42" aria-hidden>
        <defs>
          <linearGradient id="logoFill" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#2fcf8f" />
            <stop offset="1" stopColor="#9ff5d0" />
          </linearGradient>
          <clipPath id="logoBody">
            <rect x="2" y={top} width="8" height={h} rx="2.2" />
          </clipPath>
        </defs>
        <rect x="5.3" y="8" width="1.4" height="34" rx="0.7" fill="#6b5a80" />
        <rect x="2" y={top} width="8" height={h} rx="2.2" fill="#241c2e" stroke="#6b5a80" strokeWidth="1.2" />
        <g clipPath="url(#logoBody)">
          <rect x="2" y={top + h * (1 - fill)} width="8" height={h * fill} fill="url(#logoFill)" className="logo-fill" />
        </g>
        <path className="logo-flame" d="M6 0.5 C8.2 3.4 9.2 5.2 8.4 7.4 C7.8 8.8 4.2 8.8 3.6 7.4 C2.8 5.2 3.8 3.4 6 0.5 Z" fill="#ffa24a" opacity={fill > 0 ? 1 : 0.55} />
      </svg>
      <span>e</span>
    </div>
  )
}

export function Header() {
  useStore('ui')
  useStore('market')
  const m = store.market
  const b = store.broker
  const eq = b.equity(m)
  const ch = eq / START_CASH - 1
  const mastery = store.overall()
  const lit = store.litCount()
  const holdings = Object.keys(b.holdings)
  return (
    <header className="header">
      <div className="brand">
        <Logo mastery={mastery} />
        <div className="mastery">
          <b className="num">{Math.round(mastery * 100)}%</b> mastered
          <span className="quiet">
            {' '}
            · {lit} of {LESSONS.length} candles lit
          </span>
        </div>
      </div>
      <div className="pocket-row">
        {holdings.map((id) => {
          const h = b.holdings[id]
          const v = b.value(m, id)
          const g = v / h.cost - 1
          const orders = b.ordersFor(id)
          return (
            <button key={id} className={`holding ${store.ui.asset === id ? 'on' : ''}`} onClick={() => store.selectAsset(id)} title={`You own ${usd(v)} of ${ASSET[id].name}`}>
              <span className="h-emoji">{ASSET[id].emoji}</span>
              <span className="h-id">{id}</span>
              <span className="num">{usd(v)}</span>
              <span className={`num ${g >= 0 ? 'up' : 'down'}`}>{pct(g, 1)}</span>
              {orders.some((o) => o.type === 'stop') && <span title="Safety stop set">🛡</span>}
              {orders.some((o) => o.type === 'tp') && <span title="Take-profit set">🎯</span>}
            </button>
          )
        })}
        <button className="pocket" data-guide="pocket" onClick={() => store.set({ panel: store.ui.panel === 'journal' ? 'home' : 'journal' })} title="Open your trading journal">
          <span className="quiet">Your $100 is now</span>
          <b className="num">{usd(eq)}</b>
          <span className={`num chip ${ch >= 0 ? 'up' : 'down'}`}>{pct(ch)}</span>
        </button>
        <button className={`icon-btn ${store.ui.sound ? '' : 'off'}`} onClick={() => store.toggleSound()} aria-label={store.ui.sound ? 'Mute sounds' : 'Turn sounds on'} title={store.ui.sound ? 'Sounds on' : 'Sounds off'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none" />
            {store.ui.sound ? (
              <>
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </>
            ) : (
              <path d="m16 9 6 6M22 9l-6 6" />
            )}
          </svg>
        </button>
      </div>
    </header>
  )
}
