import { describe, expect, it } from 'vitest'
import { buildPlan, planSteps, startOptions } from './plan'
import { currentStage, hasOptions, stagesFor } from './journey'
import { CLIMATE, climateOf } from './climate'
import type { Candidate, Path, Profile } from './types'

const profile = (path: Path, extra: Partial<Profile> = {}): Profile => ({
  name: 'T', path, field: null, edu: null, school: null, german: 'none', english: 'B1',
  expYears: null, availableFrom: null, funds: null, ...extra,
})
const cand = (p: Profile, extra: Partial<Candidate> = {}): Candidate => ({
  id: 'me', profile: p, docs: {}, status: 'approved', releases: [], decisions: {}, tasks: {}, custom: [], messages: [], ...extra,
})
const TODAY = new Date('2026-12-21T09:00:00Z')
const ids = (p: Profile) => planSteps(p).map(s => s.id)

describe('family reunion', () => {
  it('asks spouses for A1, but not when joining a non-German EU citizen or as a child', () => {
    expect(ids(profile('family', { joinWho: 'spouse', sponsor: 'resident' }))).toContain('german')
    expect(ids(profile('family', { joinWho: 'spouse', sponsor: 'eu' }))).not.toContain('german')
    expect(ids(profile('family', { joinWho: 'child', sponsor: 'resident' }))).not.toContain('german')
  })
  it('allows about six months for the document check and has no SLBFE step', () => {
    const steps = planSteps(profile('family', { joinWho: 'spouse', sponsor: 'german' }))
    expect(steps.find(s => s.id === 'decision')!.span).toBe(26)
    expect(steps.map(s => s.id)).not.toContain('slbfe')
    expect(new Set(steps.map(s => s.id)).size).toBe(steps.length)
  })
  it('skips the options stage and goes straight to the visa', () => {
    const c = cand(profile('family', { joinWho: 'spouse', sponsor: 'resident' }))
    expect(hasOptions('family')).toBe(false)
    expect(stagesFor(c)).not.toContain('matches')
    expect(stagesFor(c)).not.toContain('apply')
    expect(currentStage(c)).toBe('visa')
  })
})

describe('visit', () => {
  it('times the visa to the trip and adds packing for that month', () => {
    const c = cand(profile('visit', { availableFrom: '2027-07', tripDays: 14, payer: 'self', work: 'employed' }))
    const plan = buildPlan(c, TODAY)
    expect(plan.target.toISOString().slice(0, 7)).toBe('2027-07')
    const pack = plan.items.find(x => x.id === 'pack')!
    expect((pack.title as { en: string }).en).toBe('Pack for July')
    expect(pack.body!.en).toMatch(/thundery showers: about 18.3 °C/)
    // The return comes after the trip starts.
    expect(plan.items.find(x => x.id === 'return')!.due.getTime()).toBeGreaterThan(plan.target.getTime())
  })
  it('plans to the exact travel day, and drops it when the month or route changes', () => {
    const p = profile('visit', { availableFrom: '2027-07', travelDate: '2027-07-19', tripDays: 14 })
    const day = (x: Profile) => buildPlan(cand(x), TODAY).target.toISOString().slice(0, 10)
    expect(day(p)).toBe('2027-07-19')
    expect(day({ ...p, availableFrom: '2027-08' })).toBe('2027-08-01')
    expect(day({ ...p, path: 'job' })).toBe('2027-07-01')
  })
  it('ends the trip on the last day of any length of stay', () => {
    const last = (tripDays: number) => buildPlan(cand(profile('visit', { availableFrom: '2027-07', travelDate: '2027-07-19', tripDays })), TODAY)
      .items.find(x => x.id === 'return')!
    expect(last(1).due.toISOString().slice(0, 10)).toBe('2027-07-19')
    expect(last(3).due.toISOString().slice(0, 10)).toBe('2027-07-21')
    expect(last(23).due.toISOString().slice(0, 10)).toBe('2027-08-10')
    expect(last(3).start.toISOString().slice(0, 10)).toBe('2027-07-19')
  })
  it('asks a paying host for the formal letter, and matches papers to the job at home', () => {
    expect(ids(profile('visit', { payer: 'host' }))).toContain('host')
    expect(ids(profile('visit', { payer: 'self' }))).not.toContain('host')
    const docs = (work: Profile['work']) => planSteps(profile('visit', { work })).find(s => s.id === 'docs')!.body.en
    expect(docs('employed')).toMatch(/EPF/)
    expect(docs('self')).toMatch(/Business registration/)
    expect(docs('student')).toMatch(/school or university/)
  })
  it('offers any month, starting after the visa can be done', () => {
    const c = cand(profile('visit'))
    const opts = startOptions(c, TODAY, 12)
    expect(opts).toHaveLength(12)
    expect(new Set(opts.map(m => m.slice(5))).size).toBe(12)
    expect(opts[0] > '2027-01').toBe(true)
  })
})

describe('climate', () => {
  it('has twelve months with July warmest and January coldest', () => {
    expect(CLIMATE).toHaveLength(12)
    expect(climateOf('2027-07')!.temp).toBe(Math.max(...CLIMATE.map(c => c.temp)))
    expect(climateOf('2027-01')!.temp).toBe(Math.min(...CLIMATE.map(c => c.temp)))
  })
})
