import { describe, expect, it } from 'vitest'
import { PROFESSIONS, professionsIn } from './professions'
import { planSteps } from './plan'
import type { Field, Profile } from './types'

const job = (profession: string, field: Field): Profile => ({
  name: 'A', path: 'job', field, profession, edu: 'bachelor', german: 'A2', english: 'B2',
  expYears: 3, availableFrom: null, funds: null,
})

describe('professions', () => {
  it('every profession can be answered: unique id and at least one qualification', () => {
    const ids = PROFESSIONS.map(p => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const p of PROFESSIONS) expect(p.quals.length, p.id).toBeGreaterThan(0)
  })

  it('every in-demand field on Make it in Germany has professions', () => {
    for (const f of ['health', 'engineering', 'it', 'science', 'trades', 'transport', 'hospitality', 'education'] as Field[]) {
      expect(professionsIn(f).filter(p => p.demand).length, f).toBeGreaterThan(0)
    }
  })

  it('regulated professions get a licence to practise step; others a recognition check', () => {
    const nurse = planSteps(job('nurse', 'health')).find(s => s.id === 'recognition')!
    const dev = planSteps(job('dev', 'it')).find(s => s.id === 'recognition')!
    const truck = planSteps(job('truck', 'transport')).find(s => s.id === 'recognition')!
    expect(nurse.title.en).toMatch(/licence to practise/)
    expect(dev.title.en).toMatch(/recognised/)
    expect(truck.title.en).toMatch(/EU licence/)
    expect(nurse.span).toBeGreaterThan(dev.span)
  })
})
