import { describe, expect, it } from 'vitest'
import { LESSONS, exercises, isBuilt, nextLesson, scored, tilesOf } from './course'

describe('German course', () => {
  it('has unique lessons, each with words, sentences and every meaning in three languages', () => {
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(LESSONS.length)
    for (const l of LESSONS) {
      expect(l.words.length).toBeGreaterThanOrEqual(4)
      expect(l.sentences.length).toBeGreaterThanOrEqual(1)
      for (const x of [...l.words, ...l.sentences]) {
        expect(x.de.trim()).not.toBe('')
        for (const lang of ['en', 'si', 'ta'] as const) expect(x.m[lang].trim()).not.toBe('')
      }
    }
  })
  it('shows every word on a card, asks each once, then builds each sentence', () => {
    const l = LESSONS[0]
    const run = exercises(l, () => 0.3)
    expect(run.filter(x => x.kind === 'card')).toHaveLength(l.words.length)
    expect(run.filter(x => x.kind === 'meaning' || x.kind === 'listen')).toHaveLength(l.words.length)
    expect(run.filter(x => x.kind === 'build')).toHaveLength(l.sentences.length)
    expect(scored(run)).toBe(l.words.length + l.sentences.length)
    for (const x of run) {
      if (x.kind === 'meaning' || x.kind === 'listen') {
        expect(x.options).toContain(x.word)
        expect(new Set(x.options).size).toBe(4)
      }
    }
  })
  it('accepts a sentence only in the right order', () => {
    const s = LESSONS[1].sentences[0]
    expect(isBuilt(s, tilesOf(s.de))).toBe(true)
    expect(isBuilt(s, [...tilesOf(s.de)].reverse())).toBe(false)
  })
  it('suggests the first lesson not yet done', () => {
    expect(nextLesson({}).id).toBe(LESSONS[0].id)
    expect(nextLesson({ [LESSONS[0].id]: 80 }).id).toBe(LESSONS[1].id)
  })
})
