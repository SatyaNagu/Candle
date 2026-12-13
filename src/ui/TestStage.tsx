import { useState } from 'react'
import { store, useStore } from '../engine/store'
import { Img3D } from './icons'
import { ChartCanvas, type ChartLine, type ChartHandle } from './chart/ChartCanvas'
import { DragNumber } from './DragNumber'
import { usd, pct, price as fmtPrice } from '../engine/format'

// The chapter test's market: a replay you can trade on, mark up and click.
export function TestStage() {
  useStore('ui')
  const [amount, setAmount] = useState(20)
  const [limitMode, setLimitMode] = useState(false)
  const [limitPrice, setLimitPrice] = useState<number | null>(null)
  const [preview, setPreview] = useState<{ id: string; price: number } | null>(null)
  const t = store.test
  if (!t) return null
  const sc = t.sc
  const tools = new Set(sc.tools)
  const task = t.task
  const candles = t.candles.slice(0, t.i + 1)
  const guide = task && t.ts.hints >= 2 ? task.guide?.(t) : undefined
  const price = t.price

  const lines: ChartLine[] = []
  for (const mk of sc.marks ?? []) {
    const v = t.levels[mk.level]
    if (v) lines.push({ id: 'mark-' + mk.level, price: v, tone: mk.tone, label: mk.label, dashed: true })
  }
  if (t.qty > 0) lines.push({ id: 'entry', price: t.entry, tone: 'lilac', label: `You bought at · ${pct(price / t.entry - 1, 1)}` })
  if (t.stop !== null) lines.push({ id: 'stop', price: preview?.id === 'stop' ? preview.price : t.stop, tone: 'down', label: '🛡 Safety stop', drag: true })
  if (t.tp !== null) lines.push({ id: 'tp', price: preview?.id === 'tp' ? preview.price : t.tp, tone: 'up', label: '🎯 Take-profit', drag: true })
  if (t.limit) lines.push({ id: 'limit', price: preview?.id === 'limit' ? preview.price : t.limit.price, tone: 'lilac', label: `Buy ${usd(t.limit.usd)} at`, drag: true, dashed: true })
  if (limitMode) lines.push({ id: 'limit-ghost', price: limitPrice ?? price * 0.97, tone: 'flame', label: 'Buy if it drops to', drag: true, dashed: true })
  if (preview?.id.startsWith('new-'))
    lines.push({ id: preview.id, price: preview.price, tone: preview.id === 'new-stop' ? 'down' : 'up', label: preview.id === 'new-stop' ? '🛡 Safety stop' : '🎯 Take-profit' })
  for (const [k, gl] of (guide?.lines ?? []).entries()) lines.push({ id: 'hint' + k, price: gl.price, tone: 'flame', label: '💡 ' + gl.label, ghost: true })
  // After a line task is locked in, show your line next to the real level.
  if (task?.kind === 'level' && t.ts.done && t.ts.value !== null) {
    lines.push({ id: 'yours', price: t.ts.value, tone: 'flame', label: 'Your line' })
    lines.push({ id: 'real', price: task.target, tone: t.ts.earned >= 1 ? 'up' : 'down', label: 'Real level', dashed: true })
  }

  const handles: ChartHandle[] = []
  if (t.qty > 0 && !t.finished) {
    if (tools.has('stop') && t.stop === null) handles.push({ id: 'stop', label: 'Stop', guide: 'c-stop' })
    if (tools.has('tp') && t.tp === null) handles.push({ id: 'tp', label: 'Profit', guide: 'c-tp' })
  }

  const onDrag = (id: string, p: number, end: boolean, outside: boolean) => {
    if (id === '__probe') return store.testAnswer((r) => r.setProbe(p))
    if (id === 'limit-ghost') return setLimitPrice(Math.min(p, price * 0.999))
    if (id === 'new-stop' || id === 'new-tp' || id === 'stop' || id === 'tp') {
      const type = id.endsWith('stop') ? 'stop' : 'tp'
      const v = type === 'stop' ? Math.min(p, price * 0.998) : Math.max(p, price * 1.002)
      if (!end) return setPreview({ id, price: v })
      setPreview(null)
      if (outside) return store.testAnswer((r) => (type === 'stop' ? r.setStop(null) : r.setTp(null)))
      return store.testAnswer((r) => (type === 'stop' ? r.setStop(v) : r.setTp(v)))
    }
    if (id === 'limit') {
      if (!end) return setPreview({ id, price: Math.min(p, price * 0.999) })
      setPreview(null)
      const usdAmt = t.limit?.usd ?? 0
      return store.testAnswer((r) => (outside ? r.setLimit(null) : r.setLimit(Math.min(p, price * 0.999), usdAmt)))
    }
  }

  const levelTask = task?.kind === 'level' && !t.ts.done
  const candleTask = task?.kind === 'candle' && !t.ts.done
  const canTrade = !t.finished && sc.tools.length > 0
  const maxCash = Math.max(1, Math.floor(t.cash))

  return (
    <div className="test-stage">
      <div className="test-head">
        <span className="t-emoji">{sc.asset.emoji}</span>
        <div>
          <h2>{sc.title}</h2>
          <p className="quiet">
            {sc.asset.name} ({sc.asset.id}) · a made-up market for this test
          </p>
        </div>
        <div className="t-value">
          <span className="quiet">Test money</span>
          <b className="num">{usd(t.value)}</b>
        </div>
      </div>
      <div className="chart-box">
        <ChartCanvas
          candles={candles}
          version={t.version + store.ver.ui}
          zoom={80}
          mode="candles"
          volume
          ma={sc.ma ? [sc.ma] : []}
          lines={lines}
          band={guide?.band ?? null}
          highlight={guide?.candles}
          selected={candleTask ? t.ts.picked : null}
          live={!t.finished}
          label={(_c, i) => `Day ${i + 1}`}
          entry={handles.length ? { price: t.entry, handles } : null}
          probe={levelTask ? { price: t.ts.value ?? price, label: 'Your line' } : null}
          onPick={candleTask ? (i) => store.testAnswer((r) => r.selectCandle(i)) : undefined}
          onDrag={onDrag}
        />
      </div>
      {t.finished ? (
        <div className="test-done">
          <Img3D name="trophy" size={84} />
          <div>
            <b className="num">{Math.round(t.score * 100)}%</b>
            <span>Test score — see Wick’s report on the right</span>
          </div>
        </div>
      ) : (
        <div className={`takeaway test-banner ${task ? 'ask-turn' : ''}`}>
          {task ? <Img3D name="bullseye" size={34} /> : <Img3D name="hourglass_done" size={34} />}
          <span>{task ? 'Your move — the task is on the right' : 'Watching the market… I’ll pause when it’s your move'}</span>
        </div>
      )}
      <div className="test-bar glass">
        <div className="replay">
          <span className="num quiet">
            Day {t.i + 1} of {t.candles.length}
          </span>
          <div className="replay-track">
            <i style={{ width: `${((t.i + 1) / t.candles.length) * 100}%` }} />
            {t.checkpoints.map((cp, k) => (
              <b key={k} className={k < t.cp ? 'passed' : ''} style={{ left: `${((cp.at + 1) / t.candles.length) * 100}%` }} />
            ))}
          </div>
          {!t.finished && !task && (
            <button className="link" onClick={() => store.testAnswer((r) => (r.fast = !r.fast))}>
              {t.fast ? 'Normal speed' : 'Faster ⏩'}
            </button>
          )}
        </div>
        {canTrade && (
          <div className="mini-ticket">
            {tools.has('limit') && (
              <div className="seg" data-guide="t-limit">
                <button className={!limitMode ? 'on' : ''} onClick={() => setLimitMode(false)}>
                  Now
                </button>
                <button
                  className={limitMode ? 'on' : ''}
                  onClick={() => {
                    setLimitMode(true)
                    setLimitPrice(price * 0.97)
                  }}
                >
                  At a price
                </button>
              </div>
            )}
            <DragNumber
              className="amount small"
              guide="t-amount"
              label="Amount in dollars"
              value={Math.min(amount, maxCash)}
              min={1}
              max={maxCash}
              px={4}
              format={(v) => '$' + v}
              onChange={setAmount}
            />
            {limitMode ? (
              <button
                className="btn buy"
                data-guide="t-place"
                onClick={() => {
                  store.testAnswer((r) => r.setLimit(limitPrice ?? price * 0.97, Math.min(amount, maxCash)))
                  setLimitMode(false)
                }}
              >
                Place at {fmtPrice(limitPrice ?? price * 0.97)}
              </button>
            ) : (
              <>
                {tools.has('buy') && (
                  <button className="btn buy" data-guide="t-buy" onClick={() => store.testAnswer((r) => r.buy(Math.min(amount, maxCash)))} disabled={t.cash < 0.5}>
                    Buy ${Math.min(amount, maxCash)}
                  </button>
                )}
                {tools.has('sell') && (
                  <button className="btn sell" data-guide="t-sellall" onClick={() => store.testAnswer((r) => r.sellAll())} disabled={t.qty <= 0}>
                    Sell all
                  </button>
                )}
              </>
            )}
            <span className="quiet small">
              Cash {usd(t.cash)}
              {t.qty > 0 && <> · holding {usd(t.qty * price)}</>}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
