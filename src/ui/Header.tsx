import { store, useStore } from '../engine/store'
import { ASSET } from '../engine/assets'
import { usd, pct } from '../engine/format'
import { LESSONS } from '../lessons'
import { START_CASH } from '../engine/broker'

/** The "l" in candle is a candlestick that fills up as you master the course. */
/** The wax fills with what you know; the flame burns as brightly as you trade. */
function Logo({ mastery, flame }: { mastery: number; flame: number | null }) {
  const fill = Math.max(0, Math.min(1, mastery))
  const f = flame ?? 0.6
  const flameColor = flame === null ? 'var(--flame)' : f >= 0.75 ? 'var(--gold)' : f >= 0.45 ? 'var(--flame)' : 'var(--lilac)'
  const top = 13
  const h = 25
  return (
    <div className="logo" aria-label={`candle — ${Math.round(mastery * 100)}% mastered`}>
      <span>cand</span>
      <svg className="logo-l" width="12" height="42" viewBox="0 0 12 42" aria-hidden>
        <defs>
          <linearGradient id="logoFill" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--mint-deep)" />
            <stop offset="1" stopColor="var(--mint-hi)" />
          </linearGradient>
          <clipPath id="logoBody">
            <rect x="2" y={top} width="8" height={h} rx="2.2" />
          </clipPath>
        </defs>
        <rect x="5.3" y="8" width="1.4" height="34" rx="0.7" fill="var(--faint)" />
        <rect x="2" y={top} width="8" height={h} rx="2.2" fill="var(--raise)" stroke="var(--faint)" strokeWidth="1.2" />
        <g clipPath="url(#logoBody)">
          <rect x="2" y={top + h * (1 - fill)} width="8" height={h * fill} fill="url(#logoFill)" className="logo-fill" />
        </g>
        <g style={{ transform: `scale(${0.55 + f * 0.75})`, transformOrigin: '6px 9px', transition: 'transform 900ms cubic-bezier(0.23, 1, 0.32, 1)' }}>
          <path className="logo-flame" d="M6 0.5 C8.2 3.4 9.2 5.2 8.4 7.4 C7.8 8.8 4.2 8.8 3.6 7.4 C2.8 5.2 3.8 3.4 6 0.5 Z" fill={flameColor} opacity={fill > 0 || flame !== null ? 1 : 0.55} />
        </g>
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
  const hb = store.habits()
  const holdings = Object.keys(b.holdings)
  return (
    <header className="header">
      <div className="brand">
        <Logo mastery={mastery} flame={hb.score} />
        <button
          className="mastery"
          data-guide="know-do"
          onClick={() => store.set({ panel: store.ui.panel === 'journal' ? 'home' : 'journal' })}
          title="Know = lessons mastered. Do = how well you trade in practice (stops, small bets, calm, planning, spreading out)."
        >
          <span>
            Know <b className="num">{Math.round(mastery * 100)}%</b>
          </span>
          <i className="kd-sep" />
          <span>
            Do{' '}
            <b className={`num ${hb.score === null ? 'quiet' : hb.score >= 0.75 ? 'gold' : hb.score >= 0.45 ? 'flame' : 'lilac'}`}>
              {hb.score === null ? '—' : Math.round(hb.score * 100) + '%'}
            </b>
          </span>
          <span className="quiet kd-lit">
            {' '}
            · {lit} of {LESSONS.length} candles lit
          </span>
        </button>
      </div>
      <div className="mode-switch" role="tablist" aria-label="Learn or trade" data-mode={store.ui.mode}>
        <i className="mode-pill" aria-hidden />
        <button role="tab" aria-selected={store.ui.mode === 'learn'} data-guide="mode-learn" className={store.ui.mode === 'learn' ? 'on' : ''} onClick={() => store.setMode('learn')}>
          <span aria-hidden>📖</span> Learn
        </button>
        <button role="tab" aria-selected={store.ui.mode === 'trade'} data-guide="mode-trade" className={store.ui.mode === 'trade' ? 'on' : ''} onClick={() => store.setMode('trade')}>
          <span aria-hidden>📈</span> Trade
          {store.step?.kind === 'do' && !store.run?.st.complete && <i className="mode-badge" title="A mission is waiting here" />}
        </button>
      </div>
      <div className="pocket-row">
        {store.ui.mode === 'trade' && holdings.map((id) => {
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
