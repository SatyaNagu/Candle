import type { Lesson, Section } from './types'
import { basics } from './basics'
import { charts } from './charts'
import { orders } from './orders'
import { risk } from './risk'
import { strategies } from './strategies'
import { stocks } from './stocks'
import { crypto } from './crypto'
import { tips } from './tips'

export const SECTIONS: Section[] = [basics, charts, orders, risk, strategies, stocks, crypto, tips]
export const LESSONS: Lesson[] = SECTIONS.flatMap((s) => s.lessons)

const byId = new Map(LESSONS.map((l) => [l.id, l]))
export const lessonById = (id: string): Lesson => byId.get(id)!

const secOf = new Map<string, number>()
SECTIONS.forEach((s, i) => s.lessons.forEach((l) => secOf.set(l.id, i)))
/** Which chapter (0-based) a lesson belongs to. */
export const sectionIndex = (lessonId: string) => secOf.get(lessonId) ?? 0
export const sectionOf = (lessonId: string) => SECTIONS[sectionIndex(lessonId)]

export function nextLesson(done: (id: string) => boolean): Lesson | null {
  return LESSONS.find((l) => !done(l.id)) ?? null
}

export const lessonNumber = (id: string) => LESSONS.findIndex((l) => l.id === id) + 1
