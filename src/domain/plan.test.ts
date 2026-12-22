import { describe, expect, it } from 'vitest'
import { INTAKE, blockers, buildPlan, langWeeks, planSteps, startOptions } from './plan'
import { currentStage, stageTasks } from './journey'
import type { Candidate, Path, Profile } from './types'

const profile = (path: Path, extra: Partial<Profile> = {}): Profile => ({
  name: 'T', path, field: 'engineering', edu: 'al', school: 'local', german: 'B1', english: 'B2',
  expYears: 2, availableFrom: '2028-09', funds: 'full', ...extra,
})
const cand = (p: Profile, extra: Partial<Candidate> = {}): Candidate => ({
  id: 'me', profile: p, docs: {}, status: 'approved', releases: [], decisions: {}, tasks: {}, custom: [], messages: [], ...extra,
})
const TODAY = new Date('2026-12-21T09:00:00Z')

describe('planSteps', () => {
  it('gives every route a full plan with unique step ids', () => {
    for (const path of ['study', 'ausbildung', 'job', 'seasonal'] as Path[]) {
      const ids = planSteps(profile(path)).map(s => s.id)
      expect(ids.length).toBeGreaterThan(8)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('checks university access by the rules of the exam the candidate took', () => {
    const body = (school: Profile['school']) => planSteps(profile('study', { school })).find(s => s.id === 'access')!.body.en
    expect(body('local')).toMatch(/Common General Test/)
    expect(body('edexcel')).toMatch(/grade C/)
    expect(body('cambridge')).toBe(body('edexcel'))
    expect(body('other')).toMatch(/Studienkolleg/)
  })
  it('asks only workers, not students, to register with SLBFE', () => {
    expect(planSteps(profile('study')).some(s => s.id === 'slbfe')).toBe(false)
    expect(planSteps(profile('job')).some(s => s.id === 'slbfe')).toBe(true)
  })
})

describe('buildPlan', () => {
  it('dates steps backwards from the start month, in order', () => {
    const plan = buildPlan(cand(profile('study')), TODAY)
    expect(plan.target.toISOString().slice(0, 10)).toBe('2028-09-01')
    const dues = plan.items.map(x => x.due.getTime())
    expect([...dues].sort((a, b) => a - b)).toEqual(dues)
    const register = plan.items.find(x => x.id === 'register')!
    expect(register.due.getTime()).toBeGreaterThan(plan.target.getTime())
  })
  it('warns when the start month leaves too little time, and names a realistic one', () => {
    const plan = buildPlan(cand(profile('ausbildung', { availableFrom: '2027-03' })), TODAY)
    expect(plan.needWeeks).toBeGreaterThan(plan.haveWeeks)
    expect(plan.earliest > '2027-03').toBe(true)
    expect(plan.items.some(x => x.state === 'overdue')).toBe(true)
  })
  it('stays on track with enough time, and finished steps stop counting', () => {
    const c = cand(profile('ausbildung'))
    const plan = buildPlan(c, TODAY)
    expect(plan.needWeeks).toBeLessThanOrEqual(plan.haveWeeks)
    const done = buildPlan({ ...c, tasks: { german: true } }, TODAY)
    expect(done.done).toBe(1)
    expect(done.needWeeks).toBeLessThan(plan.needWeeks)
  })
  it('places the candidate\u2019s own steps on the timeline', () => {
    const plan = buildPlan(cand(profile('job'), { custom: [{ id: 'my-1', title: 'Call Goethe-Institut', due: '2027-01-15' }] }), TODAY)
    const mine = plan.items.find(x => x.id === 'my-1')!
    expect(mine.custom).toBe(true)
    expect(plan.total).toBe(planSteps(profile('job')).length)
  })
})

describe('advice does not contradict itself', () => {
  it('never books a flight before the visa decision, on any route', () => {
    for (const path of ['study', 'ausbildung', 'job', 'seasonal', 'family', 'visit'] as Path[]) {
      const items = buildPlan(cand(profile(path)), TODAY).items
      const at = (id: string) => items.find(x => x.id === id)!
      expect(at('flight').start.getTime(), path).toBeGreaterThanOrEqual(at('decision').due.getTime())
    }
  })
  it('asks for the certificate, not the level, once German is good enough', () => {
    const title = (german: Profile['german']) => planSteps(profile('ausbildung', { german })).find(s => s.id === 'german')!.title.en
    expect(title('B2')).toBe('Get your German certificate')
    expect(title('A2')).toBe('Reach German B1')
  })
  it('names what blocks a study plan', () => {
    expect(blockers(profile('study', { edu: 'ol', funds: 'none' }))).toEqual(['edu', 'funds'])
    expect(blockers(profile('study'))).toEqual([])
    expect(blockers(profile('ausbildung', { edu: 'ol', funds: 'none' }))).toEqual([])
    expect(planSteps(profile('study', { edu: 'ol' })).find(s => s.id === 'access')!.body.en).toMatch(/O\/Levels alone/)
  })
  it('gives family of EU citizens a free visa and a residence card', () => {
    const steps = (sponsor: Profile['sponsor']) => planSteps(profile('family', { joinWho: 'spouse', sponsor }))
    const body = (x: Profile['sponsor'], id: string) => steps(x).find(s => s.id === id)!.body.en
    expect(body('eu', 'booking')).toMatch(/free of charge/)
    expect(body('german', 'booking')).toMatch(/free of charge/)
    expect(body('resident', 'booking')).toMatch(/€75/)
    expect(body('eu', 'permit')).toMatch(/residence card/)
    expect(body('eu', 'sponsor')).toMatch(/tenancy agreement/)
  })
})

describe('realistic start', () => {
  it('offers only intake months, soonest first, with time for every open step', () => {
    for (const path of ['study', 'ausbildung', 'job', 'seasonal'] as Path[]) {
      const c = cand(profile(path, { availableFrom: null }))
      const opts = startOptions(c, TODAY)
      expect(opts).toHaveLength(4)
      expect([...opts].sort()).toEqual(opts)
      for (const m of opts) expect(INTAKE[path]).toContain(Number(m.slice(5, 7)))
      const plan = buildPlan(c, TODAY)
      expect(plan.chosen).toBe(false)
      expect(plan.needWeeks).toBeLessThanOrEqual(plan.haveWeeks)
    }
  })
  it('study starts in April or October, Ausbildung in August or September', () => {
    const study = startOptions(cand(profile('study', { availableFrom: null })), TODAY)
    expect(study.every(m => m.endsWith('-04') || m.endsWith('-10'))).toBe(true)
    const training = startOptions(cand(profile('ausbildung', { availableFrom: null })), TODAY)
    expect(training.every(m => m.endsWith('-08') || m.endsWith('-09'))).toBe(true)
  })
  it('a lower language level means more time, so a later start', () => {
    expect(langWeeks('none', 'B1')).toBe(36)
    expect(langWeeks('A2', 'B1')).toBe(12)
    expect(langWeeks('B2', 'B1')).toBe(4)
    const ready = buildPlan(cand(profile('ausbildung', { availableFrom: null, german: 'B1' })), TODAY)
    const fresh = buildPlan(cand(profile('ausbildung', { availableFrom: null, german: 'none' })), TODAY)
    expect(fresh.needWeeks - ready.needWeeks).toBe(32)
    expect(fresh.earliest >= ready.earliest).toBe(true)
  })
})

describe('journey stages follow the plan', () => {
  it('moves from apply to ready as plan steps are ticked off', () => {
    const c = cand(profile('seasonal'), { chosen: 'l-harvest' })
    expect(currentStage(c)).toBe('apply')
    const all = Object.fromEntries((['apply', 'visa', 'prepare', 'arrive'] as const).flatMap(s => stageTasks(c, s).map(t => [t.id, true])))
    expect(currentStage({ ...c, tasks: all })).toBe('ready')
  })
})
