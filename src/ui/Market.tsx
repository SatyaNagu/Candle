import { useState } from 'react'
import { store, useStore, SPEEDS } from '../engine/store'
import { ASSETS, ASSET } from '../engine/assets'
import { dayOf, minutesToOpen, stockOpenAt, CLOSE, minuteOf } from '../engine/market'
import { usd, pct, price as fmtPrice, qty as fmtQty, cents, dayLabel, dayLong, clock, duration } from '../engine/format'
import { ChartCanvas, type ChartLine, type ChartHandle } from './chart/ChartCanvas'
import { DragNumber } from './DragNumber'
import { Wick } from './Wick'
import { lessonById } from '../lessons'
import { Calm, Glide } from './Glide'
import { AssetIcon, IconMinus, IconPause, IconPlus } from './icons'

function Spark({ id }: { id: string }) {
  const c = store.market.candles(id).slice(-24)
  if (c.length < 2) return null
  const v = c.map((x) => x.c)
  const lo = Math.min(...v)
  const hi = Math.max(...v)
  const pts = v.map((p, i) => `${(i / (v.length - 1)) * 44},${14 - ((p - lo) / (hi - lo || 1)) * 12}`).join(' ')
  const up = v[v.length - 1] >= v[0]
  return (
    <svg width="44" height="16" className="spark" aria-hidden>
      <polyline points={pts} fill="none" stroke="var(--mint)" opacity={up ? 1 : 0.75} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

function AssetRail() {
  return (
    <div className="rail" data-guide="assets">
      {ASSETS.map((a, i) => {
        const ch = store.market.dayChange(a.id)
        const own = !!store.broker.holdings[a.id]
        const gap = i > 0 && ASSETS[i - 1].kind !== a.kind
        return (
          <button
            key={a.id}
            data-guide={`asset-${a.id}`}
            className={`asset-chip ${store.ui.asset === a.id ? 'on' : ''} ${gap ? 'gap' : ''}`}
            onClick={() => store.selectAsset(a.id)}
            title={`${a.name} · ${a.kind === 'crypto' ? 'crypto' : 'stock'}`}
          >
            <span className="a-icon">
              <AssetIcon id={a.id} size={40} />
            </span>
            <span className="a-info">
              <span className="a-id">
                {a.id}
                {own && <i className="own-dot" title="You own some" />}
              </span>
              <Spark id={a.id} />
              <span className={`a-ch ${ch >= 0 ? 'up' : 'down'}`}>
                <Calm value={ch} format={(v) => pct(v, 1)} tint={false} every={3000} />
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Clock() {
  const m = store.market
  const t = m.t
  const a = ASSET[store.ui.asset]
  const open = stockOpenAt(t)
  const waiting = store.broker.orders.some((o) => o.type === 'open-buy' || o.type === 'open-sell')
  const sp = store.ui.speed
  return (
    <div className="clock card" data-guide="clock">
      <div className="clock-time">
        <b>
          <Glide value={t} format={(v) => clock(Math.round(v))} tint={false} ms={900} />
        </b>
        <span className="quiet">{dayLong(dayOf(t))}</span>
      </div>
      <div className="speeds" role="group" aria-label="How fast time runs">
        {SPEEDS.map((s, i) => (
          <button key={i} className={`speed ${sp === i ? 'on' : ''}`} onClick={() => store.setSpeed(i)} title={s.label} aria-label={s.label}>
            {i === 0 ? (
              <IconPause />
            ) : (
              s.short
            )}
          </button>
        ))}
      </div>
      <span className="clock-say">{SPEEDS[sp].label}</span>
      {(a.kind === 'stock' || waiting) && (
        <span className="market-state">
          {open ? (
            <>
              <i className="dot up" /> Stocks open · close in {duration(CLOSE - minuteOf(t))}
            </>
          ) : (
            <>
              <i className="dot down" /> Stocks closed · open in {duration(minutesToOpen(t))}
              <button className="skip" data-guide="skip-open" onClick={() => store.skipToOpen()}>
                Skip to the open →
              </button>
            </>
          )}
        </span>
      )}
    </div>
  )
}

function Ticket() {
  const id = store.ui.asset
  const a = ASSET[id]
  const m = store.market
  const b = store.broker
  const q = m.quote(id)
  const h = b.holdings[id]
  const amount = store.ui.amount
  const limitOn = store.tools.has('limit')
  const planOn = store.tools.has('plan')
  const mode = store.ui.orderMode === 'limit' && !limitOn ? 'now' : store.ui.orderMode === 'plan' && !planOn ? 'now' : store.ui.orderMode
  const plan = mode === 'plan' ? store.planNumbers() : null
  const fee = amount * a.fee
  const getQty = (amount - fee) / q.ask
  const own = h ? b.value(m, id) : 0
  const maxCash = Math.max(1, Math.floor(b.cash))
  const limitPrice = store.ui.limitPrice ?? q.price * 0.97
  return (
    <div className="ticket card">
      <div className="ticket-top">
        {!plan && <span className="ticket-label">{mode === 'limit' ? 'Buy at a price' : 'Order amount'}</span>}
        {(limitOn || planOn) && (
          <div className="seg" data-guide="t-limit">
            <button className={mode === 'now' ? 'on' : ''} onClick={() => store.set({ orderMode: 'now', limitPrice: null, planStop: null, planTarget: null })}>
              Now
            </button>
            {limitOn && (
              <button className={mode === 'limit' ? 'on' : ''} onClick={() => store.set({ orderMode: 'limit', limitPrice: q.price * 0.97, planStop: null, planTarget: null })}>
                At a price
              </button>
            )}
            {planOn && (
              <button className={`plan-tab ${mode === 'plan' ? 'on' : ''}`} data-guide="t-plan" onClick={() => store.startPlan()}>
                Plan it ✦
              </button>
            )}
          </div>
        )}
        {plan ? (
          <div className="amount-row">
            <span className="quiet small">Risk</span>
            <DragNumber
              className="amount"
              guide="t-risk"
              label="Percent of your pocket to risk"
              value={store.ui.planRisk}
              min={0.5}
              max={5}
              step={0.5}
              px={12}
              format={(v) => v + '%'}
              onChange={(v) => store.set({ planRisk: v })}
            />
          </div>
        ) : (
        <div className="amount-row">
          <div className="stepper">
            <button aria-label="Less" onClick={() => store.set({ amount: Math.max(1, Math.min(amount, maxCash) - (amount > 25 ? 5 : 1)) })} disabled={amount <= 1}>
              <IconMinus />
            </button>
            <DragNumber
              className="amount"
              guide="t-amount"
              label="Amount in dollars"
              value={Math.min(amount, Math.max(1, maxCash))}
              min={1}
              max={Math.max(1, maxCash)}
              step={1}
              px={5}
              format={(v) => '$' + v}
              onChange={(v) => store.set({ amount: v })}
            />
            <button aria-label="More" onClick={() => store.set({ amount: Math.min(maxCash, amount + (amount >= 25 ? 5 : 1)) })} disabled={amount >= maxCash}>
              <IconPlus />
            </button>
          </div>
          <div className="quick">
            {[5, 10, 25].map((v) => (
              <button key={v} onClick={() => store.set({ amount: Math.min(v, maxCash) })}>
                ${v}
              </button>
            ))}
            <button onClick={() => store.set({ amount: maxCash })}>All</button>
          </div>
        </div>
        )}
        {plan ? (
          <div className="trade-btns">
            <button className="btn buy wide" data-guide="t-place-plan" onClick={() => store.buyPlanned()} disabled={plan.usd < 0.5}>
              Buy <span className="num">{usd(plan.usd)}</span> with 🛡 + 🎯
            </button>
          </div>
        ) : mode === 'now' ? (
          <div className="trade-btns">
            <button className="btn buy" data-guide="t-buy" onClick={() => store.buy()} disabled={b.cash < 0.5}>
              Buy <span className="num">${amount}</span>
            </button>
            <button className="btn sell" data-guide="t-sell" onClick={() => store.sell()} disabled={!h}>
              Sell {h && <span className="num">${Math.min(amount, Math.max(1, Math.round(own)))}</span>}
            </button>
          </div>
        ) : (
          <div className="trade-btns">
            <button className="btn buy wide" data-guide="t-place" onClick={() => store.placeLimit(limitPrice)} disabled={b.cash < 0.5}>
              Place: buy ${amount} at <span className="num">{fmtPrice(limitPrice)}</span>
            </button>
          </div>
        )}
      </div>
      <div className="ticket-bottom">
        <span className="ticket-say">
          {plan ? (
            <span className="plan-say">
              If wrong you lose <b className="down num">{usd(plan.riskUsd)}</b> ({(plan.riskPct * 100).toFixed(1)}% of your pocket)
              {plan.rr !== null && (
                <>
                  {' '}· if right you make <b className="up num">{usd(plan.usd * (plan.rr * plan.fall))}</b> ·{' '}
                  <b className={`num ${plan.rr >= 2 ? 'up' : 'flame'}`}>1 : {plan.rr.toFixed(1)}</b>
                </>
              )}
              {plan.capped && <> · limited by your cash</>}
              {!q.open && <> · fills at the opening bell</>}
            </span>
          ) : mode === 'limit'
            ? 'Drag the orange line on the chart to pick your price.'
            : !q.open
              ? 'Stocks are closed — your order fills at the opening bell.'
              : `≈ ${fmtQty(getQty, a.kind)} ${id} at ${fmtPrice(q.ask)}${a.fee ? ` · fee ${cents(fee)}` : ' · no fee'}`}
        </span>
        {h && (
          <span className="own-row">
            You own <b className="num">{usd(own)}</b> <span className={`num ${own >= h.cost ? 'up' : 'down'}`}>({pct(own / h.cost - 1, 1)})</span>
            <button className="link" data-guide="t-sellall" onClick={() => store.sell('all')}>
              Sell all
            </button>
          </span>
        )}
        <span className="cash-row quiet">
          Cash{' '}
          <b>
            <Calm value={b.cash} format={(v) => usd(v)} every={600} />
          </b>
          {b.reserved() > 0 && <> · {usd(b.reserved())} in orders</>}
        </span>
      </div>
    </div>
  )
}

export function CoachBubble() {
  const c = store.coach
  if (!c) return null
  return (
    <div className="coach" key={c.id} role="status">
      <Wick mood={c.mood} size={34} />
      <div className="coach-text">
        <p>{c.text}</p>
        {c.lesson && (
          <button className="link" onClick={() => store.openLesson(c.lesson!)}>
            Learn it: {lessonById(c.lesson).title} →
          </button>
        )}
      </div>
      <button className="coach-x" onClick={() => store.dismissNote()} aria-label="Close note">
        ×
      </button>
    </div>
  )
}

export function LiveMarket() {
  useStore('ui')
  useStore('market')
  const [preview, setPreview] = useState<{ id: string; price: number } | null>(null)
  const id = store.ui.asset
  const a = ASSET[id]
  const m = store.market
  const b = store.broker
  const q = m.quote(id)
  const candles = m.candles(id)
  const step = store.step
  const tools = store.tools
  const focus = store.run ? (step?.focus ?? null) : null
  const candleMode = tools.has('candles') || focus === 'candle' || focus === 'wick' ? store.ui.chartMode === 'candles' || !tools.has('candles') : false
  const showVol = (tools.has('volume') && store.ui.overlays.volume) || focus === 'volume'
  const showMa = (tools.has('ma') && store.ui.overlays.ma) || focus === 'ma'
  const showRsi = (tools.has('rsi') && store.ui.overlays.rsi) || focus === 'rsi'
  const showLevels = (tools.has('levels') && store.ui.overlays.levels) || focus === 'levels'
  const h = b.holdings[id]
  const orders = b.ordersFor(id)

  const lines: ChartLine[] = orders
    .filter((o) => o.type !== 'open-buy' && o.type !== 'open-sell')
    .map((o) => ({
      id: o.id,
      price: preview?.id === o.id ? preview.price : o.price,
      tone: o.type === 'stop' ? 'down' : o.type === 'tp' ? 'up' : 'lilac',
      label: o.type === 'stop' ? '🛡 Safety stop' : o.type === 'tp' ? '🎯 Take-profit' : `Buy ${usd(o.usd)} at`,
      drag: true,
      dashed: o.type === 'limit',
    }))
  if (store.ui.orderMode === 'limit' && tools.has('limit')) {
    lines.push({ id: 'limit-ghost', price: store.ui.limitPrice ?? q.price * 0.97, tone: 'flame', label: 'Buy if it drops to', drag: true, dashed: true, guide: 't-limit-line' })
  }
  let zones: { from: number; to: number; tone: 'up' | 'down' }[] = []
  if (store.ui.orderMode === 'plan' && tools.has('plan')) {
    const pn = store.planNumbers()
    lines.push({ id: 'plan-stop', price: pn.stop, tone: 'down', label: '🛡 Wrong here', drag: true, guide: 'c-plan-stop' })
    if (pn.target) lines.push({ id: 'plan-target', price: pn.target, tone: 'up', label: '🎯 Take profit here', drag: true, guide: 'c-plan-target' })
    zones = [{ from: q.ask, to: pn.stop, tone: 'down' }]
    if (pn.target) zones.push({ from: q.ask, to: pn.target, tone: 'up' })
  }
  if (preview && preview.id.startsWith('new-')) {
    lines.push({ id: preview.id, price: preview.price, tone: preview.id === 'new-stop' ? 'down' : 'up', label: preview.id === 'new-stop' ? '🛡 Safety stop' : '🎯 Take-profit', drag: false })
  }
  const handles: ChartHandle[] = []
  if (h) {
    if (tools.has('stop') && !orders.some((o) => o.type === 'stop')) handles.push({ id: 'stop', label: 'Stop', guide: 'c-stop' })
    if (tools.has('tp') && !orders.some((o) => o.type === 'tp')) handles.push({ id: 'tp', label: 'Profit', guide: 'c-tp' })
  }
  const entry = h ? { price: h.cost / h.qty, handles } : null
  if (h) lines.push({ id: 'entry', price: h.cost / h.qty, tone: 'lilac', label: `You bought at · ${pct(b.value(m, id) / h.cost - 1, 1)}`, drag: false })

  const onDrag = (lid: string, p: number, end: boolean, outside: boolean) => {
    if (lid === 'limit-ghost') {
      store.set({ limitPrice: Math.min(p, q.price * 0.999) })
      return
    }
    if (lid === 'plan-stop') {
      store.set({ planStop: Math.min(p, q.bid * 0.997) })
      return
    }
    if (lid === 'plan-target') {
      store.set({ planTarget: Math.max(p, q.ask * 1.003) })
      return
    }
    if (lid === 'new-stop' || lid === 'new-tp') {
      const type = lid === 'new-stop' ? 'stop' : 'tp'
      const clamped = type === 'stop' ? Math.min(p, q.bid * 0.998) : Math.max(p, q.bid * 1.002)
      if (!end) return setPreview({ id: lid, price: clamped })
      setPreview(null)
      if (!outside) store.setExit(type, clamped)
      return
    }
    const o = orders.find((x) => x.id === lid)
    if (!o) return
    if (!end) return setPreview({ id: lid, price: p })
    setPreview(null)
    if (outside) store.removeOrder(lid)
    else {
      const fixed = o.type === 'stop' ? Math.min(p, q.bid * 0.998) : o.type === 'tp' ? Math.max(p, q.bid * 1.002) : Math.min(p, q.price * 0.999)
      store.moveOrder(lid, fixed)
    }
  }

  const day = m.dayChange(id)
  const toggles: { key: keyof typeof store.ui.overlays | 'mode'; label: string; on: boolean }[] = []
  if (tools.has('candles')) toggles.push({ key: 'mode', label: store.ui.chartMode === 'candles' ? 'Candles' : 'Line', on: true })
  if (tools.has('volume')) toggles.push({ key: 'volume', label: 'Volume', on: store.ui.overlays.volume })
  if (tools.has('ma')) toggles.push({ key: 'ma', label: 'Average', on: store.ui.overlays.ma })
  if (tools.has('rsi')) toggles.push({ key: 'rsi', label: 'RSI', on: store.ui.overlays.rsi })
  if (tools.has('levels')) toggles.push({ key: 'levels', label: 'Floors', on: store.ui.overlays.levels })

  return (
    <div className="market">
      <AssetRail />
      <div className="chart-card card">
      <div className="headline">
        <div className="hl-name">
          <span className="hl-icon">
            <AssetIcon id={a.id} size={66} />
          </span>
          <div>
            <h2>
              {a.name} <span className="sym">{a.id}</span>
            </h2>
            <p className="quiet" title={a.kid}>
              {a.short}
            </p>
          </div>
        </div>
        <div className="hl-price">
          <b>
            <Calm value={q.price} format={(v) => fmtPrice(v)} />
          </b>
          <span className={`chip ${day >= 0 ? 'up' : 'down'}`}>
            <Calm value={day} format={(v) => pct(v)} tint={false} /> {a.kind === 'stock' && !q.open ? 'last session' : 'today'}
          </span>
          <span className="tag" title={a.kind === 'crypto' ? 'A real coin, with a pretend practice price' : a.fund ? 'A pretend fund for practice' : 'A pretend company for practice'}>
            Practice price
          </span>
        </div>
      </div>
      <div className="chart-box">
      {toggles.length > 0 && (
        <div className="chart-toggles">
          {toggles.map((t) => (
            <button
              key={t.key}
              className={t.on ? 'on' : ''}
              onClick={() =>
                t.key === 'mode'
                  ? store.set({ chartMode: store.ui.chartMode === 'candles' ? 'line' : 'candles' })
                  : store.set({ overlays: { ...store.ui.overlays, [t.key]: !store.ui.overlays[t.key as keyof typeof store.ui.overlays] } })
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
        <ChartCanvas
          candles={candles}
          version={store.ver.market + store.ver.ui}
          zoom={store.ui.zoom}
          mode={candleMode ? 'candles' : 'line'}
          volume={showVol}
          ma={showMa ? [20, 50] : []}
          rsi={showRsi}
          levels={showLevels}
          focus={focus}
          lines={lines}
          live
          quote={q}
          label={(c) => dayLabel(c.d)}
          entry={entry}
          zones={zones}
          onDrag={onDrag}
          onZoom={(d) => store.set({ zoom: Math.max(20, Math.min(200, store.ui.zoom + d * 8)) })}
        />
      </div>
      </div>
      <Clock />
      <Ticket />
    </div>
  )
}
