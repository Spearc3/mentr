import { describe, expect, it } from 'vitest'
import { BLOCKED_CAP, match, rankListings, requiredDocs, scoreReq } from './match'
import { PATHWAYS } from './pathways'
import { LISTINGS } from './listings'
import type { Candidate, Profile, Req } from './types'

const base: Profile = {
  name: 'Test', path: 'ausbildung', field: 'engineering', edu: 'al', german: 'B1',
  english: 'B2', expYears: 1, availableFrom: '2027-06', funds: 'partial',
}
const cand = (p: Partial<Profile> = {}, docs: Candidate['docs'] = {}): Candidate => ({
  id: 'c', profile: { ...base, ...p }, docs, status: 'approved', releases: [],
  decisions: {}, tasks: {}, messages: [],
})

describe('scoreReq', () => {
  it('gives partial credit one language level below', () => {
    expect(scoreReq({ kind: 'german', min: 'B2', must: true }, base, {})).toBe(0.6)
    expect(scoreReq({ kind: 'german', min: 'B1', must: true }, base, {})).toBe(1)
  })
  it('treats a null language as no language', () => {
    expect(scoreReq({ kind: 'german', min: 'B2', must: true }, { ...base, german: null }, {})).toBe(0)
  })
  it('halves education credit for the wrong field', () => {
    const r: Req = { kind: 'education', min: 'al', fields: ['health'], must: true }
    expect(scoreReq(r, base, {})).toBe(0.5)
  })
  it('scores start dates against the deadline', () => {
    expect(scoreReq({ kind: 'start', by: '2027-06', must: false }, base, {})).toBe(1)
    expect(scoreReq({ kind: 'start', by: '2027-04', must: false }, base, {})).toBe(0.5)
    expect(scoreReq({ kind: 'start', by: '2026-12', must: false }, base, {})).toBe(0)
  })
  it('values verified documents above uploaded ones', () => {
    const r = { kind: 'documents', must: false } as const
    const one = requiredDocs(base).length
    expect(scoreReq(r, base, { passport: { status: 'verified' } })).toBeCloseTo(1 / one)
    expect(scoreReq(r, base, { passport: { status: 'uploaded' } })).toBeCloseTo(0.75 / one)
    expect(scoreReq(r, base, { passport: { status: 'rejected' } })).toBe(0)
  })
})

describe('match', () => {
  it('caps the factor when a must-have is missing', () => {
    const reqs = [
      { kind: 'german', min: 'C1', must: true } as const,
      { kind: 'experience', years: 1, must: false } as const,
      { kind: 'education', min: 'al', must: false } as const,
      { kind: 'english', min: 'B2', must: false } as const,
    ]
    const r = match(reqs, base)
    expect(r.eligible).toBe(false)
    expect(r.factor).toBeLessThanOrEqual(BLOCKED_CAP)
  })
  it('reaches 100 and eligible when everything is met', () => {
    const r = match([{ kind: 'german', min: 'B1', must: true }], base)
    expect(r).toMatchObject({ factor: 100, eligible: true })
  })
  it('handles an empty profile without crashing', () => {
    const empty: Profile = {
      name: '', path: null, field: null, edu: null, german: null, english: null,
      expYears: null, availableFrom: null, funds: null,
    }
    for (const p of PATHWAYS) expect(Number.isFinite(match(p.reqs, empty).factor)).toBe(true)
  })
})

describe('rankListings', () => {
  it('returns only open listings on the candidate path', () => {
    const r = rankListings(cand(), LISTINGS)
    expect(r.length).toBeGreaterThan(0)
    expect(r.every(x => x.listing.path === 'ausbildung' && x.listing.seats > 0)).toBe(true)
  })
  it('places the chosen field first, then eligible before ineligible', () => {
    const r = rankListings(cand(), LISTINGS)
    const mine = r.filter(x => x.listing.fields.includes('engineering'))
    expect(r.slice(0, mine.length)).toEqual(mine)
    for (const group of [mine, r.slice(mine.length)]) {
      const firstBlocked = group.findIndex(x => !x.result.eligible)
      if (firstBlocked >= 0) expect(group.slice(firstBlocked).every(x => !x.result.eligible)).toBe(true)
    }
  })
  it('never leads with another field: health training for health, a nursing job for a nurse', () => {
    const care = rankListings(cand({ field: 'health', german: 'B2' }), LISTINGS)
    expect(care[0].listing.id).toBe('l-care')
    expect(care[0].result.factor).toBeGreaterThan(care.find(x => x.listing.id === 'l-hotel')!.result.factor)
    const nurse = rankListings(cand({ path: 'job', field: 'health', edu: 'diploma', german: 'B2', expYears: 5 }), LISTINGS)
    expect(nurse[0].listing.id).toBe('l-nurse')
    expect(nurse.filter(x => x.result.eligible).map(x => x.listing.id)).toEqual(['l-nurse'])
  })
  it('asks family for a language certificate only when their plan needs one', () => {
    const docs = (x: Partial<Profile>) => requiredDocs({ ...base, path: 'family', ...x })
    expect(docs({ joinWho: 'spouse', sponsor: 'resident' })).toContain('langCert')
    expect(docs({ joinWho: 'spouse', sponsor: 'eu' })).not.toContain('langCert')
    expect(docs({ joinWho: 'child', sponsor: 'german' })).not.toContain('langCert')
    expect(docs({ joinWho: 'parent', sponsor: 'german' })).not.toContain('langCert')
  })
  it('skips full listings', () => {
    const full = LISTINGS.map(l => ({ ...l, seats: 0 }))
    expect(rankListings(cand(), full)).toEqual([])
  })
})
