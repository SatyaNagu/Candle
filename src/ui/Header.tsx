import { store, useStore } from '../engine/store'
import { ASSET } from '../engine/assets'
import { usd, pct } from '../engine/format'
import { START_CASH } from '../engine/broker'
import { Wick } from './Wick'
import { Glide } from './Glide'
import { AssetIcon, IconBook, IconCandles, IconSpeaker } from './icons'

export function Header() {
  useStore('ui')
  useStore('market')
  const m = store.market
  const b = store.broker
  const eq = b.equity(m)
  const ch = eq / START_CASH - 1
  const holdings = Object.keys(b.holdings)
  const mode = store.ui.mode
  const you = store.ui.name.trim()
  const toggleYou = () => store.set({ panel: store.ui.panel === 'journal' ? (store.run ? 'lesson' : 'home') : 'journal' })
  return (
    <header className="header">
      <div className="brand" aria-label="Candle">
        <span className="brand-wick">
          <Wick mood="happy" size={46} />
        </span>
        <span className="wordmark">candle</span>
      </div>

      <div className="mode-switch" role="tablist" aria-label="Learn or trade" data-mode={mode}>
        <i className="mode-pill" aria-hidden />
        <button role="tab" aria-selected={mode === 'learn'} data-guide="mode-learn" className={mode === 'learn' ? 'on' : ''} onClick={() => store.setMode('learn')}>
          <IconBook /> Learn
        </button>
        <button role="tab" aria-selected={mode === 'trade'} data-guide="mode-trade" className={mode === 'trade' ? 'on' : ''} onClick={() => store.setMode('trade')}>
          <IconCandles /> Trade
          {store.step?.kind === 'do' && !store.run?.st.complete && <i className="mode-badge" title="A mission is waiting here" />}
        </button>
      </div>

      <div className="pocket-row">
        {mode === 'trade' &&
          holdings.map((id) => {
            const h = b.holdings[id]
            const v = b.value(m, id)
            const g = v / h.cost - 1
            const orders = b.ordersFor(id)
            return (
              <button key={id} className={`holding ${store.ui.asset === id ? 'on' : ''}`} onClick={() => store.selectAsset(id)} title={`You own ${usd(v)} of ${ASSET[id].name}`}>
                <AssetIcon id={id} size={24} />
                <span className="h-id">{id}</span>
                <span className="num">{usd(v)}</span>
                <span className={`num ${g >= 0 ? 'up' : 'down'}`}>{pct(g, 1)}</span>
                {orders.some((o) => o.type === 'stop') && <span title="Safety stop set">🛡</span>}
                {orders.some((o) => o.type === 'tp') && <span title="Take-profit set">🎯</span>}
              </button>
            )
          })}
        <button className="pocket" data-guide="pocket" onClick={toggleYou} title="Open your trading journal">
          <span className="pocket-label">Practice balance</span>
          <b>
            <Glide value={eq} format={(v) => usd(v)} />
          </b>
          <span className={`chip ${ch >= 0 ? 'up' : 'down'}`}>
            <Glide value={ch} format={(v) => pct(v)} tint={false} />
          </span>
        </button>
        <button
          className={`round-btn ${store.ui.sound ? '' : 'off'}`}
          onClick={() => store.toggleSound()}
          aria-label={store.ui.sound ? 'Mute sounds' : 'Turn sounds on'}
          title={store.ui.sound ? 'Sounds on' : 'Sounds off'}
        >
          <IconSpeaker on={store.ui.sound} />
        </button>
        <button className={`avatar ${store.ui.panel === 'journal' ? 'on' : ''}`} data-guide="know-do" onClick={toggleYou} aria-label="You: your progress and journal" title="You: progress and journal">
          {you ? (
            you[0].toUpperCase()
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <circle cx="12" cy="8" r="4.2" />
              <path d="M3.8 20.5c.9-4 4.2-6.3 8.2-6.3s7.3 2.3 8.2 6.3c.1.6-.3 1-.9 1H4.7c-.6 0-1-.4-.9-1Z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  )
}
