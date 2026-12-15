import { useSyncExternalStore } from 'react'
import { Market, DAY, minutesToOpen, STEP } from './market'
import { Broker, START_CASH, type Trade } from './broker'
import { ASSET } from './assets'
import { LESSONS, lessonById, SECTIONS, nextLesson, sectionIndex, sectionOf } from '../lessons'
import type { Guide, Lesson, Mission, Step, Tool } from '../lessons/types'
import { sfx, setMuted } from '../fx/sound'
import { fx } from '../fx/embers'
import { speak, hush, setVoice, onSpeaking } from '../fx/voice'
import { coachTrade, coachNews, coachDividend, coachReject, coachOrder, coachUnlock } from '../brain/coach'
import { answer as brainAnswer, type Reply } from '../brain/ask'
import { CONCEPT, CONCEPTS } from '../brain/concepts'
import { TestRun, type Task } from '../tests/run'
import { SCENARIOS } from '../tests/scenarios'

export const SPEEDS = [
  { label: 'Paused', short: '‖', perSec: 0 },
  { label: '10 minutes each second — calm', short: '10m', perSec: 10 },
  { label: '1 hour each second', short: '1h', perSec: 60 },
  { label: '6 hours each second', short: '6h', perSec: 360 },
  { label: '1 day each second', short: '1d', perSec: 1440 },
  { label: '1 week each second', short: '1w', perSec: 10080 },
]

export type Panel = 'lesson' | 'chat' | 'journal' | 'home'

/** One trading habit, measured on your last practice buys. */
export interface HabitRow {
  id: string
  icon: string
  name: string
  sentence: string
  marks: boolean[]
  lesson: string
  concept: string
  learned: boolean
  rate: number
}
export type Mood = 'idle' | 'happy' | 'worried' | 'excited' | 'thinking' | 'proud'

export interface LessonState {
  scores: number[]
  done: boolean
  best: number
  at: number
}

export interface ChatMsg {
  from: 'me' | 'wick'
  text: string
  links?: Reply['links']
  pic?: Reply['pic']
}

export interface CoachNote {
  id: number
  text: string
  mood: Mood
  lesson?: string
}

/** An idea you stumbled on. Wick retells it in the next chapter and re-checks it in that chapter's test. */
export interface Weak {
  misses: number
  /** Chapter where it was last missed. It comes back in a later chapter. */
  chapter: number
  stage: 'weak' | 'retold'
  /** Which fresh question to ask next. */
  next: number
}

/** A step in the running lesson. Detours are extra steps Wick slips in to retell a weak idea. */
export interface RunStep {
  step: Step
  orig: number | null
  detour?: string
}

interface StepState {
  picked: number | null
  attempts: number
  complete: boolean
  skipped: boolean
  hints: number
  /** The order the answer options are shown in (shuffled every time). */
  order: number[]
  /** Questions you asked Wick on this step start here in the chat. */
  chatFrom: number
}

interface MissionState {
  task: Mission
  since: { trades: number; t: number; notes: number; orders: string[]; asset: string }
  done: boolean
}

const SAVE_KEY = 'candle.save.v1'
/** How much of a chapter you must master before the next one opens. */
export const UNLOCK_AT = 0.75
export const REVIEW_ID = '__review'
const DAY_MS = 24 * 3600 * 1000
/** Days until an idea comes back, for memory boxes 1–5. */
const BOXES = [1, 3, 7, 14, 30]

type Channel = 'ui' | 'market'

class Store {
  market!: Market
  broker!: Broker
  lessons: Record<string, LessonState> = {}
  tools = new Set<Tool>()
  said = new Set<string>()
  weak: Record<string, Weak> = {}
  /** Spaced review: each learned idea sits in a memory box and comes back when it's due. */
  mem: Record<string, { box: number; due: number }> = {}
  /** The days (YYYY-MM-DD) you learned something, for your streak. */
  days: string[] = []
  /** Your pocket's value once per market day, for the chart on your You page. */
  equityLog: { t: number; v: number }[] = []
  chat: ChatMsg[] = []
  coach: CoachNote | null = null
  mood: Mood = 'idle'
  moodAt = 0
  /** True while Wick is reading aloud (drives the lip-sync). */
  speaking = false
  run: { id: string; steps: RunStep[]; i: number; st: StepState; detoured: boolean; refresh?: boolean } | null = null
  mission: MissionState | null = null
  test: TestRun | null = null
  celebrate: { lesson: string; mastery: number; secBefore: number; secAfter: number; unlocked: Tool[] } | null = null
  ui = {
    asset: 'BTC',
    speed: 1,
    panel: 'home' as Panel,
    /** Learn = the calm lesson screen. Trade = the practice market room. */
    mode: 'learn' as 'learn' | 'trade',
    sound: true,
    voice: false,
    pro: false,
    amount: 10,
    chartMode: 'line' as 'line' | 'candles',
    overlays: { volume: true, ma: true, rsi: false, levels: false },
    orderMode: 'now' as 'now' | 'limit' | 'plan',
    limitPrice: null as number | null,
    planStop: null as number | null,
    planTarget: null as number | null,
    planRisk: 2,
    voiceName: null as string | null,
    zoom: 64,
    /** What Wick calls you (shown on your avatar). */
    name: '',
  }
  ver = { ui: 0, market: 0 }
  private subs = { ui: new Set<() => void>(), market: new Set<() => void>() }
  private acc = 0
  private last = 0
  private lastMarketEmit = 0
  private dirty = false
  private noteSeq = 1
  private noteTimer = 0
  private testVer = 0
  private resetting = false
  private openAtStart = 1

  constructor() {
    this.load()
    this.wire()
    setMuted(!this.ui.sound)
    setVoice(this.ui.voiceName)
    onSpeaking((on) => {
      this.speaking = on
      this.emit()
    })
    if (!this.lessons[LESSONS[0].id]) this.openLesson(LESSONS[0].id, false)
    else this.ui.panel = 'home'
  }

  // ───────────── subscriptions ─────────────
  subscribe(ch: Channel, fn: () => void) {
    this.subs[ch].add(fn)
    return () => {
      this.subs[ch].delete(fn)
    }
  }
  emit(ch: Channel = 'ui') {
    this.ver[ch]++
    for (const fn of this.subs[ch]) fn()
    if (ch === 'ui') this.dirty = true
  }
  set(patch: Partial<Store['ui']>) {
    Object.assign(this.ui, patch)
    this.emit()
  }

  // ───────────── loop ─────────────
  start() {
    const frame = (now: number) => {
      const ms = this.last ? Math.min(250, now - this.last) : 0
      this.last = now
      const dt = ms / 1000
      const chosen = SPEEDS[this.ui.speed]?.perSec ?? 10
      // While you're learning, the market keeps ticking but never faster than the calm speed.
      const speed = this.ui.mode === 'learn' ? Math.min(chosen, SPEEDS[1].perSec) : chosen
      if (speed > 0 && !document.hidden) {
        this.acc += dt * speed
        let steps = Math.floor(this.acc / STEP)
        this.acc -= steps * STEP
        steps = Math.min(steps, 4000)
        for (let i = 0; i < steps; i++) {
          this.market.step()
          this.broker.onStep(this.market)
        }
        if (steps > 0) {
          this.dirty = true
          // Note your pocket's value once per market day.
          const day = Math.floor(this.market.t / DAY)
          const lastDay = this.equityLog.length ? Math.floor(this.equityLog[this.equityLog.length - 1].t / DAY) : -1
          if (day !== lastDay) {
            this.equityLog.push({ t: this.market.t, v: this.broker.equity(this.market) })
            if (this.equityLog.length > 180) this.equityLog.splice(0, this.equityLog.length - 180)
          }
          if (now - this.lastMarketEmit > 250) {
            this.lastMarketEmit = now
            this.emit('market')
            if (this.mission && !this.mission.done && this.mission.task === 'watch-day') this.checkMission()
          }
        }
      }
      const t = this.test
      if (t && !document.hidden) {
        t.update(ms)
        if (t.version !== this.testVer) this.syncTest()
      }
      if (this.mood !== 'idle' && now - this.moodAt > 2600) {
        this.mood = 'idle'
        this.emit()
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
    setInterval(() => this.dirty && this.save(), 4000)
    window.addEventListener('pagehide', () => this.save())
    document.addEventListener('visibilitychange', () => document.hidden && this.save())
  }

  private wire() {
    this.market.on((e) => {
      if (e.type === 'dividend') this.broker.onDividend(e.asset, e.perShare)
      if (e.type === 'day') this.broker.logEquity(this.market, e.day)
      if (e.type === 'news') coachNews(this, e)
    })
    this.broker.on((e) => {
      if (e.type === 'trade') this.onTrade(e.trade)
      else if (e.type === 'dividend') coachDividend(this, e.asset, e.amount)
      else if (e.type === 'reject') coachReject(this, e.reason)
      else if (e.type === 'order') coachOrder(this, e.order, e.action)
      this.checkMission()
      this.emit()
    })
  }

  private onTrade(t: Trade) {
    if (t.side === 'buy') sfx('buy')
    else sfx(t.pnl && t.pnl > 0 ? 'profit' : t.pnl && t.pnl < -0.005 ? 'loss' : 'sell')
    later(() => fx(t.side === 'buy' ? 'buy' : (t.pnl ?? 0) > 0 ? 'profit' : 'buy'))
    coachTrade(this, t)
  }

  // ───────────── save / load ─────────────
  private load() {
    let data: any = null
    try {
      data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    } catch {
      data = null
    }
    if (data?.v === 1) {
      try {
        this.market = Market.from(data.market)
        this.broker = Broker.from(data.broker)
        this.lessons = data.lessons ?? {}
        this.tools = new Set(data.tools ?? [])
        this.said = new Set(data.said ?? [])
        this.weak = data.weak ?? {}
        this.mem = data.mem ?? {}
        this.equityLog = data.equityLog ?? []
        this.days = data.days ?? []
        this.chat = data.chat ?? []
        Object.assign(this.ui, data.ui ?? {}, { panel: 'home', mode: 'learn', orderMode: 'now', limitPrice: null, planStop: null, planTarget: null })
        // Everyone starts on the new calm speed once; faster speeds are a tap away on the clock.
        if (!data.calmSpeed) this.ui.speed = 1
        this.ui.overlays = { ...this.ui.overlays, ...(data.ui?.overlays ?? {}) }
        // A voice from the removed neural voice feature is no longer available.
        if (this.ui.voiceName?.startsWith('kokoro:')) this.ui.voiceName = null
        // Tools added in later versions unlock for lessons already finished.
        for (const l of LESSONS) if (this.lessons[l.id]?.done) for (const tool of l.unlocks ?? []) this.tools.add(tool)
        return
      } catch {
        /* fall through to a fresh start */
      }
    }
    this.market = Market.create()
    this.broker = new Broker()
    this.broker.logEquity(this.market, Math.floor(this.market.t / DAY))
  }

  save() {
    if (this.resetting) return
    this.dirty = false
    const { asset, speed, sound, voice, amount, chartMode, overlays, pro, zoom, planRisk, voiceName, name } = this.ui
    const data = {
      v: 1,
      market: this.market.toJSON(),
      broker: this.broker.toJSON(),
      lessons: this.lessons,
      tools: [...this.tools],
      said: [...this.said],
      weak: this.weak,
      mem: this.mem,
      calmSpeed: true,
      equityLog: this.equityLog.slice(-180),
      days: this.days.slice(-90),
      chat: this.chat.slice(-30),
      ui: { asset, speed, sound, voice, amount, chartMode, overlays, pro, zoom, planRisk, voiceName, name },
    }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    } catch {
      /* storage full or blocked: keep running */
    }
  }

  resetAll() {
    // Stop the unload handler from saving the old progress straight back.
    this.resetting = true
    try {
      localStorage.removeItem(SAVE_KEY)
    } catch {
      /* ignore */
    }
    location.reload()
  }

  resetWallet() {
    this.broker.reset(this.market)
    this.equityLog = [{ t: this.market.t, v: START_CASH }]
    this.note('Fresh start! Your pocket has $100 of pretend money again. Everything you learned is still here. 🕯️', 'happy')
    this.emit()
  }

  // ───────────── market controls ─────────────
  setMode(mode: 'learn' | 'trade') {
    if (this.ui.mode === mode) return
    sfx('tap')
    const go = () => this.set({ mode })
    const d = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(go)
    else go()
  }

  selectAsset(id: string) {
    if (this.ui.asset === id) return
    this.ui.asset = id
    this.ui.limitPrice = null
    sfx('tap')
    this.checkMission()
    this.emit()
  }

  setSpeed(i: number) {
    this.ui.speed = Math.max(0, Math.min(SPEEDS.length - 1, i))
    sfx('tap')
    this.emit()
  }

  skipToOpen() {
    const mins = minutesToOpen(this.market.t)
    const steps = Math.ceil(mins / STEP)
    for (let i = 0; i < steps; i++) {
      this.market.step()
      this.broker.onStep(this.market)
    }
    sfx('step')
    this.emit('market')
    this.checkMission()
    this.emit()
  }

  buy(usd = this.ui.amount) {
    return this.broker.buy(this.market, this.ui.asset, usd)
  }
  sell(usd: number | 'all' = this.ui.amount) {
    return this.broker.sell(this.market, this.ui.asset, usd)
  }
  placeLimit(price: number, usd = this.ui.amount) {
    const ok = this.broker.placeLimit(this.market, this.ui.asset, price, usd)
    if (ok) this.set({ orderMode: 'now', limitPrice: null })
    return ok
  }
  /** Start planning a trade: a stop and target appear on the chart, sized for the current price. */
  startPlan() {
    const q = this.market.quote(this.ui.asset)
    const daily = ASSET[this.ui.asset].vol
    const stop = q.bid * (1 - Math.max(0.01, daily * 2))
    this.set({ orderMode: 'plan', planStop: stop, planTarget: q.ask + 2 * (q.ask - stop), limitPrice: null })
  }

  /** How much a planned trade should buy so the stop loses only planRisk% of the pocket. */
  planNumbers() {
    const q = this.market.quote(this.ui.asset)
    const stop = this.ui.planStop ?? q.bid * 0.95
    const target = this.ui.planTarget
    const eq = this.broker.equity(this.market)
    const riskUsd = (eq * this.ui.planRisk) / 100
    const fall = Math.max(0.002, (q.ask - stop) / q.ask)
    const fee = ASSET[this.ui.asset].fee
    let usd = riskUsd / (fall + fee * 2)
    const capped = usd > this.broker.cash
    usd = Math.max(0, Math.min(usd, this.broker.cash))
    const realRisk = usd * (fall + fee * 2)
    const rr = target ? (target - q.ask) / Math.max(1e-9, q.ask - stop) : null
    return { usd, riskUsd: realRisk, riskPct: realRisk / Math.max(1e-9, eq), rr, stop, target, fall, capped }
  }

  buyPlanned() {
    const n = this.planNumbers()
    const ok = this.broker.buyPlanned(this.market, this.ui.asset, Math.floor(n.usd * 100) / 100, n.stop, n.target)
    if (ok) this.set({ orderMode: 'now', planStop: null, planTarget: null })
    return ok
  }

  setExit(type: 'stop' | 'tp', price: number, asset = this.ui.asset) {
    this.broker.setExit(this.market, asset, type, price)
  }
  moveOrder(id: string, price: number) {
    this.broker.moveOrder(id, price)
  }
  removeOrder(id: string) {
    this.broker.removeOrder(id)
  }

  // ───────────── Wick's voice and mood ─────────────
  setMood(m: Mood) {
    this.mood = m
    this.moodAt = performance.now()
    this.emit()
  }

  /** A short remark from Wick, shown on the stage for a few seconds. */
  note(text: string, mood: Mood = 'happy', lesson?: string, once?: string) {
    if (once) {
      if (this.said.has(once)) return
      this.said.add(once)
    }
    this.coach = { id: this.noteSeq++, text, mood, lesson }
    this.setMood(mood)
    window.clearTimeout(this.noteTimer)
    this.noteTimer = window.setTimeout(() => {
      this.coach = null
      this.emit()
    }, Math.min(12000, 4500 + text.length * 45))
  }

  dismissNote() {
    this.coach = null
    this.emit()
  }

  readAloud(text: string, excited = false) {
    if (this.ui.voice) speak(text, { excited })
  }

  /** Pick one of the browser's voices for Wick and let it say hello. */
  chooseVoice(name: string) {
    this.ui.voiceName = name
    setVoice(name)
    this.ui.voice = true
    speak('Hi! I’m Wick. This is how I sound now. Shall we learn some trading?', { excited: true })
    this.emit()
  }

  toggleSound() {
    this.ui.sound = !this.ui.sound
    setMuted(!this.ui.sound)
    if (this.ui.sound) sfx('tap')
    this.emit()
  }

  toggleVoice() {
    this.ui.voice = !this.ui.voice
    if (!this.ui.voice) hush()
    else {
      const s = this.step
      if (s) speak(s.kind === 'quiz' ? s.q : s.text)
    }
    this.emit()
  }

  // ───────────── habits: what you DO, measured on your practice trades ─────────────
  habits(): { score: number | null; rows: HabitRow[]; buys: number } {
    const b = this.broker
    const buys = b.trades.filter((t) => t.side === 'buy').slice(-10)
    const perDay = (t: (typeof buys)[number]) => b.trades.filter((x) => Math.floor(x.t / DAY) === Math.floor(t.t / DAY) && x.t <= t.t).length
    const defs: { id: string; icon: string; name: string; lesson: string; concept: string; weight: number; ok: (t: (typeof buys)[number]) => boolean; say: (k: number, n: number) => string }[] = [
      { id: 'protect', icon: '🛡', name: 'Protected', lesson: 'o2', concept: 'stop-loss', weight: 0.25, ok: (t) => !!t.protectedAt, say: (k, n) => `Safety stop on ${k} of your last ${n} buys` },
      {
        id: 'size',
        icon: '⚖️',
        name: 'Small bets',
        lesson: 'r2',
        concept: 'position-size',
        weight: 0.25,
        ok: (t) => (t.riskPct !== undefined ? t.riskPct <= 0.026 : t.usd <= t.equityBefore * 0.1),
        say: (k, n) => `${k} of ${n} buys risked about 2% or less`,
      },
      { id: 'plan', icon: '🎯', name: 'Planned', lesson: 's1', concept: 'plan', weight: 0.15, ok: (t) => !!t.targetedAt || !!t.note, say: (k, n) => `${k} of ${n} buys had a target or a written reason` },
      { id: 'calm', icon: '🐢', name: 'Calm', lesson: 't2', concept: 'revenge', weight: 0.2, ok: (t) => !t.revenge && perDay(t) <= 4, say: (k, n) => `${k} of ${n} buys were calm — no rushing, no revenge` },
      { id: 'spread', icon: '🧺', name: 'Spread out', lesson: 'r4', concept: 'diversify', weight: 0.15, ok: (t) => (t.share ?? 0) <= 0.4, say: (k, n) => `${k} of ${n} buys kept any one thing under 40% of your money` },
    ]
    const rows: HabitRow[] = defs.map((d) => {
      const marks = buys.map(d.ok)
      const k = marks.filter(Boolean).length
      return {
        id: d.id,
        icon: d.icon,
        name: d.name,
        sentence: buys.length ? d.say(k, buys.length) : 'No practice buys yet',
        marks,
        lesson: d.lesson,
        concept: d.concept,
        learned: !!this.lessons[d.lesson]?.done,
        rate: buys.length ? k / buys.length : 0,
      }
    })
    const counted = rows.filter((r) => r.learned)
    if (buys.length < 2 || !counted.length) return { score: null, rows, buys: buys.length }
    const w = (id: string) => defs.find((d) => d.id === id)!.weight
    const total = counted.reduce((s, r) => s + w(r.id), 0)
    const score = counted.reduce((s, r) => s + r.rate * w(r.id), 0) / total
    return { score, rows, buys: buys.length }
  }

  // ───────────── weak ideas: remember, retell, re-check ─────────────
  /** The chapter you are working in now (the one with your next lesson). */
  currentChapter(): number {
    if (this.run && this.run.id !== REVIEW_ID) return sectionIndex(this.run.id)
    const n = this.nextUp()
    return n ? sectionIndex(n.id) : SECTIONS.length - 1
  }

  /** Something about this idea went wrong. Wick will bring it back later. */
  miss(concept: string | undefined, chapter = this.currentChapter()) {
    if (!concept || !CONCEPT[concept]) return
    // Stumbling on an idea before it was taught is not a misunderstanding.
    const home = CONCEPT[concept].lesson
    if (!this.lessons[home]?.done && this.run?.id !== home && !this.test) return
    const w = this.weak[concept]
    if (w) {
      w.misses++
      w.chapter = Math.max(w.chapter, chapter)
      w.stage = 'weak'
    } else this.weak[concept] = { misses: 1, chapter, stage: 'weak', next: 0 }
    this.dirty = true
  }

  /** This idea was answered well later on: it is no longer weak. */
  proved(concept: string | undefined, chapter = this.currentChapter()) {
    if (!concept) return
    const w = this.weak[concept]
    if (w && w.chapter < chapter) delete this.weak[concept]
  }

  /** Only count a trading mistake once you have been taught the idea. */
  missIfTaught(concept: string) {
    const c = CONCEPT[concept]
    if (c && this.lessons[c.lesson]?.done) this.miss(concept)
  }

  weakList() {
    return Object.entries(this.weak).map(([id, w]) => ({ id, ...w, concept: CONCEPT[id] }))
  }

  private freshCheck(id: string) {
    const c = CONCEPT[id]
    const w = this.weak[id]
    const k = (w?.next ?? 0) % c.checks.length
    if (w) w.next++
    return c.checks[k]
  }

  private detourSteps(id: string): RunStep[] {
    const c = CONCEPT[id]
    const check = this.freshCheck(id)
    return [
      { step: { kind: 'say', text: c.retell, concept: id }, orig: null, detour: id },
      { step: { kind: 'quiz', q: check.q, options: check.options, answer: check.answer, why: check.why, concept: id, hint: c.remind }, orig: null, detour: id },
    ]
  }

  /** Re-checks of weak ideas from earlier chapters, asked at the end of a chapter test. */
  private reviewTasks(chapter: number): Task[] {
    return this.weakList()
      .filter((w) => w.chapter < chapter)
      .sort((a, b) => b.misses - a.misses)
      .slice(0, 3)
      .map((w) => {
        const check = this.freshCheck(w.id)
        return {
          kind: 'pick' as const,
          say: `Review — ${w.concept.name}: ${check.q}`,
          options: check.options,
          answer: check.answer,
          why: check.why,
          concept: w.id,
          hint: w.concept.remind,
          review: true,
        }
      })
  }

  // ───────────── lessons ─────────────
  lessonState(id: string): LessonState {
    return (this.lessons[id] ??= { scores: [], done: false, best: 0, at: 0 })
  }

  lessonMastery(id: string): number {
    const ls = this.lessons[id]
    if (!ls) return 0
    const lesson = lessonById(id)
    const avg = Math.min(1, ls.scores.reduce((s, v) => s + (v || 0), 0) / lesson.steps.length)
    return Math.min(1, ls.done ? Math.max(ls.best, avg) : avg)
  }

  sectionMastery(sectionId: string): number {
    const sec = SECTIONS.find((s) => s.id === sectionId)!
    return sec.lessons.reduce((s, l) => s + this.lessonMastery(l.id), 0) / sec.lessons.length
  }

  overall(): number {
    return LESSONS.reduce((s, l) => s + this.lessonMastery(l.id), 0) / LESSONS.length
  }

  litCount(): number {
    return LESSONS.filter((l) => this.lessons[l.id]?.done).length
  }

  get step(): Step | null {
    return this.run ? (this.run.steps[this.run.i]?.step ?? null) : null
  }

  get runStep(): RunStep | null {
    return this.run ? (this.run.steps[this.run.i] ?? null) : null
  }

  openLesson(id: string, sound = true) {
    if (!this.chapterUnlocked(sectionIndex(id))) {
      this.lockedNote(sectionIndex(id))
      return
    }
    const blocker = this.lessonBlocker(id)
    if (blocker) {
      sfx('wrong')
      const lesson = lessonById(id)
      if (lesson.test) {
        const left = this.lessonsLeftBeforeTest(id)
        this.note(
          `🏆 The ${sectionOf(id).title} test opens when every ${sectionOf(id).title} lesson is done — ${left.length} to go${left.length <= 3 ? `: ${left.map((l) => `“${l.title}”`).join(', ')}.` : `. Next up: “${blocker.title}”.`}`,
          'thinking',
          blocker.id,
        )
      } else this.note(`🔒 “${lesson.title}” opens after “${blocker.title}”. Lessons unlock one by one — finish that one first.`, 'thinking', blocker.id)
      return
    }
    hush()
    this.openAtStart = this.unlockedCount()
    const lesson = lessonById(id)
    const ls = this.lessonState(id)
    const steps: RunStep[] = lesson.steps.map((step, k) => ({ step, orig: k }))
    const resume = !ls.done && ls.at > 0 && ls.at < lesson.steps.length ? ls.at : 0
    this.run = { id, steps, i: resume, st: this.freshStep(), detoured: false }
    this.test = null
    this.celebrate = null
    this.ui.panel = 'lesson'
    if (sound) sfx('step')
    this.enterStep()
    this.emit()
  }

  /** Step out of a lesson to the Journey. Your place is kept, so Continue picks up where you left. */
  leaveLesson() {
    if (!this.run) return
    hush()
    const wasTest = !!this.test && !this.test.finished
    this.run = null
    this.mission = null
    this.test = null
    this.celebrate = null
    this.ui.panel = 'home'
    this.ui.mode = 'learn'
    if (wasTest) this.note('The chapter test will start fresh when you come back to it. 🏁', 'thinking')
    sfx('tap')
    this.emit()
  }

  /** A short session that retells every weak idea and checks each one again. */
  openReview() {
    const list = this.weakList()
    if (!list.length) return
    hush()
    const steps = list.flatMap((w) => this.detourSteps(w.id))
    this.run = { id: REVIEW_ID, steps, i: 0, st: this.freshStep(), detoured: true }
    this.test = null
    this.celebrate = null
    this.ui.panel = 'lesson'
    sfx('step')
    this.enterStep()
    this.emit()
  }

  // ───────────── spaced review ─────────────
  /** Ideas whose review is due now, soonest first. */
  dueList() {
    const now = Date.now()
    return Object.entries(this.mem)
      .filter(([id, m]) => m.due <= now && CONCEPT[id])
      .sort((a, b) => a[1].due - b[1].due)
      .map(([id]) => id)
  }

  /** How strong your memory is: ideas in each box. */
  memoryStats() {
    const v = Object.values(this.mem)
    return { total: v.length, strong: v.filter((m) => m.box >= 4).length, due: this.dueList().length }
  }

  /** Right first time → the idea waits longer; missed → it comes back tomorrow. */
  remember(id: string, right: boolean) {
    const m = this.mem[id] ?? { box: 1, due: 0 }
    m.box = right ? Math.min(BOXES.length, m.box + 1) : 1
    m.due = Date.now() + BOXES[m.box - 1] * DAY_MS
    this.mem[id] = m
    this.dirty = true
  }

  /** A short session of due ideas: one fresh question each, no re-reading first. */
  openRefresh() {
    const due = this.dueList().slice(0, 5)
    if (!due.length) return
    hush()
    const steps: RunStep[] = due.map((id) => {
      const c = CONCEPT[id]
      const check = this.freshCheck(id)
      return { step: { kind: 'quiz', q: check.q, options: check.options, answer: check.answer, why: check.why, concept: id, hint: c.remind }, orig: null, detour: id }
    })
    this.run = { id: REVIEW_ID, steps, i: 0, st: this.freshStep(), detoured: true, refresh: true }
    this.test = null
    this.celebrate = null
    this.ui.panel = 'lesson'
    this.ui.mode = 'learn'
    sfx('step')
    this.enterStep()
    this.emit()
  }

  // ───────────── streak ─────────────
  markActive() {
    const d = new Date()
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (this.days[this.days.length - 1] !== key) {
      this.days.push(key)
      this.dirty = true
    }
  }

  /** Days in a row you've learned something (today counts once you do). */
  streak() {
    const set = new Set(this.days)
    const key = (t: Date) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
    const d = new Date()
    const today = set.has(key(d))
    if (!today) d.setDate(d.getDate() - 1)
    let n = 0
    while (set.has(key(d))) {
      n++
      d.setDate(d.getDate() - 1)
    }
    return { count: n, today }
  }

  private freshStep(): StepState {
    return { picked: null, attempts: 0, complete: false, skipped: false, hints: 0, order: [], chatFrom: this.chat.length }
  }

  /** Slip in a retelling of a weak idea from an earlier chapter, once per lesson. */
  private maybeDetour() {
    const run = this.run
    if (!run || run.detoured || run.id === REVIEW_ID) return
    const lesson = lessonById(run.id)
    if (lesson.test || run.i !== 1) return
    const chapter = sectionIndex(run.id)
    const due = this.weakList()
      .filter((w) => w.stage === 'weak' && w.chapter < chapter)
      .sort((a, b) => b.misses - a.misses)[0]
    if (!due) return
    run.detoured = true
    run.steps.splice(run.i, 0, ...this.detourSteps(due.id))
  }

  private enterStep() {
    this.maybeDetour()
    const step = this.step
    if (!step || !this.run) return
    this.run.st = this.freshStep()
    const st = this.run.st
    if (step.kind === 'say') st.complete = true
    if (step.kind === 'quiz') st.order = shuffled(step.options.length)
    // Lessons happen on the Learn screen; missions wait until you open the Trade room yourself.
    if (step.kind !== 'do') this.ui.mode = 'learn'
    if (step.asset) this.ui.asset = step.asset
    this.mission = null
    this.test = null
    if (step.kind === 'do') {
      this.mission = {
        task: step.task,
        since: {
          trades: this.broker.trades.length,
          t: this.market.t,
          notes: this.broker.trades.filter((t) => t.note).length,
          orders: this.broker.orders.map((o) => o.id),
          asset: this.ui.asset,
        },
        done: false,
      }
      this.checkMission()
    }
    if (step.kind === 'test') {
      const sc = SCENARIOS[step.scenario]
      this.test = new TestRun(sc, this.reviewTasks(sectionIndex(this.run.id)))
      this.testVer = this.test.version
    }
    const orig = this.runStep?.orig
    if (orig !== null && orig !== undefined && this.run.id !== REVIEW_ID) this.lessonState(this.run.id).at = orig
    this.readAloud(step.kind === 'quiz' ? step.q : step.text)
  }

  private score(v: number) {
    const run = this.run
    const rs = this.runStep
    if (!run || !rs || rs.orig === null || run.id === REVIEW_ID) return
    const factor = run.st.hints === 0 ? 1 : run.st.hints === 1 ? 0.85 : 0.7
    const ls = this.lessonState(run.id)
    ls.scores[rs.orig] = Math.max(ls.scores[rs.orig] ?? 0, v * factor)
  }

  useHint() {
    const run = this.run
    const step = this.step
    if (this.test?.task) {
      this.test.hint()
      if (this.test.ts.hints === 2) this.miss(this.test.task.concept)
      sfx('tap')
      this.syncTest()
      return
    }
    if (!run || !step || run.st.complete || step.kind === 'say') return
    run.st.hints = Math.min(2, run.st.hints + 1)
    if (run.st.hints === 2) this.miss(step.concept)
    sfx('tap')
    this.setMood('thinking')
  }

  /** Hint 2 for the current step: what to point at, cross out or draw. */
  guide(): (Guide & { eliminate?: number[]; sketch?: string }) | null {
    const t = this.test?.task
    if (t && this.test!.ts.hints >= 2) {
      const g = t.guide?.(this.test!) ?? {}
      const out: Guide & { eliminate?: number[]; sketch?: string } = { spot: g.spot, formula: g.formula }
      if ((t.kind === 'pick' || t.kind === 'message') && t.options.length > 2) out.eliminate = halfWrong(t.options.length, t.answer)
      if (t.concept && (t.kind === 'pick' || t.kind === 'message' || t.kind === 'number')) out.sketch = CONCEPT[t.concept]?.sketch
      return out
    }
    const step = this.step
    if (!this.run || !step || this.run.st.hints < 2) return null
    const out: Guide & { eliminate?: number[]; sketch?: string } = { ...(step.guide ?? {}) }
    if (step.kind === 'quiz' && step.options.length > 2) out.eliminate = halfWrong(step.options.length, step.answer)
    if (step.concept && step.kind === 'quiz') out.sketch = CONCEPT[step.concept]?.sketch
    if (step.kind === 'try' && !out.spot) out.spot = ['board']
    if (step.kind === 'do' && this.ui.mode === 'learn') out.spot = ['mode-trade', ...(out.spot ?? [])]
    return out
  }

  hintText(): string | null {
    const t = this.test?.task
    if (t && this.test!.ts.hints >= 1) return t.hint ?? (t.concept ? CONCEPT[t.concept]?.remind : null) ?? null
    const step = this.step
    if (!this.run || !step || this.run.st.hints < 1 || step.kind === 'say') return null
    return step.hint ?? (step.concept ? CONCEPT[step.concept]?.remind : null) ?? null
  }

  nextStep() {
    const run = this.run
    const step = this.step
    if (!run || !step || !run.st.complete) return
    if (step.kind === 'say') this.score(1)
    if (run.i >= run.steps.length - 1) {
      this.finishLesson()
      return
    }
    run.i++
    sfx('step')
    this.enterStep()
    this.emit()
  }

  prevStep() {
    const run = this.run
    if (!run || run.i === 0) return
    run.i--
    this.enterStep()
    const rs = this.runStep
    if (rs && rs.step.kind !== 'say' && rs.orig !== null && run.id !== REVIEW_ID && (this.lessonState(run.id).scores[rs.orig] ?? 0) > 0) {
      run.st.complete = true
      if (rs.step.kind === 'quiz') run.st.picked = rs.step.answer
      if (this.mission) this.mission.done = true
      if (rs.step.kind === 'test') this.test = null
    }
    sfx('tap')
    this.emit()
  }

  answer(i: number) {
    const run = this.run
    const rs = this.runStep
    const step = this.step
    if (!run || !rs || !step || step.kind !== 'quiz' || run.st.complete) return
    run.st.picked = i
    if (i === step.answer) {
      run.st.complete = true
      this.score(run.st.attempts === 0 ? 1 : run.st.attempts === 1 ? 0.6 : 0.4)
      sfx('correct')
      later(() => fx('correct'))
      this.setMood(run.st.attempts === 0 ? 'excited' : 'happy')
      if (run.st.attempts === 0 && run.st.hints < 2) {
        if (rs.detour) {
          const w = this.weak[rs.detour]
          if (w) w.stage = 'retold'
          if (run.id === REVIEW_ID && w) delete this.weak[rs.detour]
        } else this.proved(step.concept)
      }
      if (run.refresh && rs.detour) this.remember(rs.detour, run.st.attempts === 0)
      this.markActive()
      this.readAloud('Yes! ' + step.why, true)
    } else {
      if (run.st.attempts === 0) this.miss(step.concept, run.id === REVIEW_ID ? this.currentChapter() : sectionIndex(run.id))
      if (run.refresh && rs.detour && run.st.attempts === 0) this.remember(rs.detour, false)
      run.st.attempts++
      sfx('wrong')
      this.setMood('worried')
    }
    this.emit()
  }

  boardDone() {
    const run = this.run
    const step = this.step
    if (!run || !step || step.kind !== 'try' || run.st.complete) return
    run.st.complete = true
    this.score(1)
    sfx('correct')
    later(() => fx('correct'))
    this.setMood('excited')
    this.emit()
  }

  skipStep() {
    const run = this.run
    const step = this.step
    if (!run || !step || run.st.complete) return
    if (step.kind !== 'try' && step.kind !== 'do') return
    run.st.complete = true
    run.st.skipped = true
    this.score(0.5)
    this.miss(step.concept)
    this.nextStep()
  }

  // ───────────── chapter tests ─────────────
  private syncTest() {
    const t = this.test
    if (!t) return
    this.testVer = t.version
    if (t.finished && this.run && !this.run.st.complete && this.step?.kind === 'test') this.finishTest()
    this.emit()
  }

  /** Called by the test panel after a task is closed: learn from how it went. */
  testNext() {
    const t = this.test
    if (!t?.task || !t.ts.done) return
    const task = t.task
    const good = t.ts.earned >= 1 && t.ts.hints < 2
    const chapter = this.run ? sectionIndex(this.run.id) : this.currentChapter()
    if (!good) this.miss(task.concept, chapter)
    else if (task.review && task.concept) delete this.weak[task.concept]
    else this.proved(task.concept, chapter)
    sfx(good ? 'correct' : 'step')
    t.next()
    this.syncTest()
  }

  testAnswer(fn: (t: TestRun) => void) {
    const t = this.test
    if (!t) return
    fn(t)
    if (t.task && t.ts.done) {
      const ok = t.ts.earned >= 1
      if (ok) later(() => fx('correct'))
      sfx(ok ? 'correct' : 'wrong')
      this.setMood(ok ? 'excited' : 'worried')
    }
    this.syncTest()
  }

  private finishTest() {
    const t = this.test!
    const run = this.run!
    const chapter = sectionIndex(run.id)
    for (const line of t.lines) if (!line.ok) this.miss(line.concept, chapter)
    run.st.complete = true
    this.score(t.score)
    this.setMood(t.score >= 0.8 ? 'proud' : t.score >= 0.5 ? 'happy' : 'worried')
    sfx(t.score >= 0.6 ? 'profit' : 'step')
    if (t.score >= 0.5) later(() => fx('test'), 200)
  }

  private finishLesson() {
    const run = this.run!
    // Compare with when the lesson began: on a retake, mastery rises step by step.
    const openBefore = this.openAtStart
    if (run.id === REVIEW_ID) {
      this.run = null
      this.ui.mode = 'learn'
      this.ui.panel = 'home'
      sfx('light')
      this.setMood('proud')
      this.note(
        run.refresh
          ? `Memory boosted! ${this.memoryStats().strong} ideas are strong now — the rest come back when it’s time.`
          : this.weakList().length
            ? 'Review done! A few ideas still need practice — they’ll come back later.'
            : 'Review done! Every tricky idea is fixed now. 🔥',
        'proud',
      )
      this.emit()
      return
    }
    const lesson = lessonById(run.id)
    const sec = SECTIONS[sectionIndex(run.id)]
    const before = this.sectionMastery(sec.id)
    const ls = this.lessonState(run.id)
    const wasDone = ls.done
    ls.done = true
    ls.at = 0
    for (const c of CONCEPTS) if (c.lesson === run.id && !this.mem[c.id]) this.mem[c.id] = { box: 1, due: Date.now() + DAY_MS }
    this.markActive()
    const m = this.lessonMastery(run.id)
    ls.best = Math.max(ls.best, m)
    const unlocked: Tool[] = []
    for (const tool of lesson.unlocks ?? []) {
      if (!this.tools.has(tool)) {
        this.tools.add(tool)
        unlocked.push(tool)
      }
    }
    if (unlocked.includes('candles')) this.ui.chartMode = 'candles'
    if (unlocked.includes('rsi')) this.ui.overlays.rsi = true
    if (unlocked.includes('levels')) this.ui.overlays.levels = true
    this.celebrate = { lesson: run.id, mastery: m, secBefore: wasDone ? -1 : before, secAfter: this.sectionMastery(sec.id), unlocked }
    this.run = null
    this.mission = null
    this.test = null
    this.ui.mode = 'learn'
    this.ui.panel = 'home'
    sfx('light')
    later(() => fx('lit', lesson.id), 220)
    this.setMood('proud')
    if (unlocked.length) window.setTimeout(() => (coachUnlock(this, unlocked), fx('unlock')), 1400)
    const openAfter = this.unlockedCount()
    if (openAfter > openBefore) {
      const sec = SECTIONS[openAfter - 1]
      window.setTimeout(
        () => {
          sfx('unlock')
          this.note(`🔓 Chapter ${openAfter} · ${sec.title} is unlocked! You got the chapter before it past 75%. ${sec.kid} — let’s go!`, 'excited')
          fx('unlock', sec.id)
        },
        unlocked.length ? 5200 : 1500,
      )
    }
    this.save()
    this.emit()
  }

  // ───────────── chapter locks ─────────────
  /** A chapter opens once the chapter before it reaches 75% mastery. */
  chapterUnlocked(i: number): boolean {
    if (i <= 0) return true
    // Use the same rounded percent the screen shows, so "75%" always means open.
    return this.chapterUnlocked(i - 1) && Math.round(this.sectionMastery(SECTIONS[i - 1].id) * 100) >= UNLOCK_AT * 100
  }

  /** Locked if its chapter is locked, or an earlier lesson in the chapter is not finished yet. */
  lessonLocked(id: string) {
    return !this.chapterUnlocked(sectionIndex(id)) || !!this.lessonBlocker(id)
  }

  /** The earlier lesson you must finish before this one opens. Finished lessons always stay open. */
  lessonBlocker(id: string): Lesson | null {
    const sec = SECTIONS[sectionIndex(id)]
    // A chapter test always needs every lesson of its chapter finished — even to retake it.
    if (lessonById(id).test) return sec.lessons.find((l) => l.id !== id && !this.lessons[l.id]?.done) ?? null
    if (this.lessons[id]?.done) return null
    const k = sec.lessons.findIndex((l) => l.id === id)
    for (let j = 0; j < k; j++) if (!this.lessons[sec.lessons[j].id]?.done) return sec.lessons[j]
    return null
  }

  /** Lessons in a chapter that still need finishing before its test opens. */
  lessonsLeftBeforeTest(testId: string): Lesson[] {
    return SECTIONS[sectionIndex(testId)].lessons.filter((l) => l.id !== testId && !this.lessons[l.id]?.done)
  }

  unlockedCount() {
    let n = 0
    while (n < SECTIONS.length && this.chapterUnlocked(n)) n++
    return n
  }

  /** The lesson with the lowest mastery in a chapter: the quickest way to raise it. */
  weakestIn(chapter: number) {
    return [...SECTIONS[chapter].lessons].sort((a, b) => this.lessonMastery(a.id) - this.lessonMastery(b.id))[0]
  }

  /** What to do next: a new lesson, or — while the next chapter is locked — the lesson to retake. */
  plan(): { lesson: Lesson | null; kind: 'new' | 'improve' | 'done'; locked?: number } {
    const first = nextLesson((id) => !!this.lessons[id]?.done)
    if (!first) return { lesson: null, kind: 'done' }
    const ci = sectionIndex(first.id)
    if (this.chapterUnlocked(ci)) return { lesson: first, kind: 'new' }
    const open = this.unlockedCount() - 1
    return { lesson: this.weakestIn(open), kind: 'improve', locked: open + 1 }
  }

  nextUp() {
    return this.plan().lesson
  }

  /** Wick explains why a chapter is closed and what opens it. */
  lockedNote(ci: number) {
    const open = this.unlockedCount() - 1
    const prev = SECTIONS[open]
    const m = Math.round(this.sectionMastery(prev.id) * 100)
    const weakest = this.weakestIn(open)
    sfx('wrong')
    this.note(
      `🔒 Chapter ${ci + 1} · ${SECTIONS[ci].title} is still locked. The next chapter opens when Chapter ${open + 1} · ${prev.title} reaches 75% mastery — it’s at ${m}% now. Retaking “${weakest.title}” is the quickest way up.`,
      'thinking',
      weakest.id,
    )
  }

  // ───────────── missions ─────────────
  checkMission() {
    const ms = this.mission
    const run = this.run
    if (!ms || ms.done || !run) return
    const b = this.broker
    const newTrades = b.trades.slice(ms.since.trades)
    const newOrders = b.orders.filter((o) => !ms.since.orders.includes(o.id))
    const bought = (pred: (id: string) => boolean) =>
      newTrades.some((t) => t.side === 'buy' && pred(t.asset)) || newOrders.some((o) => o.type === 'open-buy' && pred(o.asset))
    let ok = false
    switch (ms.task) {
      case 'buy-any':
        ok = bought(() => true)
        break
      case 'buy-stock':
        ok = bought((id) => ASSET[id].kind === 'stock')
        break
      case 'buy-crypto':
        ok = bought((id) => ASSET[id].kind === 'crypto')
        break
      case 'buy-fund':
        ok = bought((id) => !!ASSET[id].fund)
        break
      case 'sell-any':
        ok = newTrades.some((t) => t.side === 'sell') || newOrders.some((o) => o.type === 'open-sell')
        break
      case 'limit-buy':
        ok = newOrders.some((o) => o.type === 'limit') || newTrades.some((t) => t.via === 'limit')
        break
      case 'stop-loss':
        ok = b.orders.some((o) => o.type === 'stop') || newTrades.some((t) => t.via === 'stop')
        break
      case 'take-profit':
        ok = b.orders.some((o) => o.type === 'tp') || newTrades.some((t) => t.via === 'tp')
        break
      case 'diversify':
        ok = Object.keys(b.holdings).length >= 3
        break
      case 'dca': {
        const days = new Map<string, Set<number>>()
        for (const t of newTrades)
          if (t.side === 'buy') {
            const s = days.get(t.asset) ?? new Set<number>()
            s.add(Math.floor(t.t / DAY))
            days.set(t.asset, s)
          }
        ok = [...days.values()].some((s) => s.size >= 2)
        break
      }
      case 'note':
        ok = b.trades.filter((t) => t.note).length > ms.since.notes
        break
      case 'watch-day':
        ok = this.market.t - ms.since.t >= DAY
        break
      case 'open-crypto':
        ok = ASSET[this.ui.asset].kind === 'crypto' && this.ui.asset !== ms.since.asset
        break
      case 'small-bet':
        ok = newTrades.some(
          (t) => t.side === 'buy' && t.usd <= t.equityBefore * 0.12 + 0.01 && b.orders.some((o) => o.asset === t.asset && o.type === 'stop'),
        )
        break
    }
    if (ok) {
      ms.done = true
      run.st.complete = true
      this.score(1)
      window.setTimeout(() => {
        sfx('correct')
        fx('mission')
        this.setMood('excited')
      }, 350)
    }
  }

  // ───────────── asking Wick ─────────────
  ask(text: string) {
    const q = text.trim()
    if (!q) return
    if (q === '__journal') return this.set({ panel: 'journal' })
    if (q === '__review') return this.openReview()
    if (q === '__refresh') return this.openRefresh()
    if (q.startsWith('__asset:')) {
      this.selectAsset(q.slice(8))
      return this.set({ mode: 'trade' })
    }
    let reply
    if (q.startsWith('__quiz:')) {
      // An answer to a "Quiz me" question.
      const [, lid, si, oi] = q.split(':')
      const st = lessonById(lid).steps[+si]
      if (st?.kind !== 'quiz') return
      const right = +oi === st.answer
      this.chat.push({ from: 'me', text: st.options[+oi] })
      reply = {
        text: right ? `Yes! ${st.why}` : `Not quite — it’s **${st.options[st.answer]}**. ${st.why}`,
        links: [{ label: 'Another one', ask: 'Quiz me' }],
        mood: (right ? 'excited' : 'thinking') as Mood,
      }
      sfx(right ? 'correct' : 'wrong')
    } else {
      this.chat.push({ from: 'me', text: q })
      reply = brainAnswer(this, q)
    }
    this.chat.push({ from: 'wick', text: reply.text, links: reply.links, pic: reply.pic })
    if (this.chat.length > 40) {
      const cut = this.chat.length - 40
      this.chat.splice(0, cut)
      if (this.run) this.run.st.chatFrom = Math.max(0, this.run.st.chatFrom - cut)
    }
    // In a lesson the answer appears right inside it, so Back and Next stay where they are.
    this.ui.panel = this.run ? 'lesson' : 'chat'
    this.setMood(reply.mood ?? 'happy')
    this.readAloud(reply.text)
    sfx('tap')
    this.emit()
  }

  /** Total P/L of the pocket since the last fresh start, as a fraction. */
  pocketChange(): number {
    return this.broker.equity(this.market) / START_CASH - 1
  }
}

/** 0..n-1 in a random order, so answers never sit in the same place twice. */
export function shuffled(n: number): number[] {
  const a = [...Array(n).keys()]
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Run after React has drawn the change, so celebrations find their spot on screen. */
function later(fn: () => void, ms = 40) {
  window.setTimeout(fn, ms)
}

/** For hint 2 on a multiple-choice question: cross out about half of the wrong answers. */
function halfWrong(n: number, answer: number): number[] {
  const wrong = [...Array(n).keys()].filter((i) => i !== answer)
  return wrong.slice(0, Math.max(1, Math.ceil(wrong.length / 2)))
}

export const store = new Store()
export type { Store }

export function useStore(ch: Channel = 'ui') {
  return useSyncExternalStore(
    (fn) => store.subscribe(ch, fn),
    () => store.ver[ch],
  )
}
