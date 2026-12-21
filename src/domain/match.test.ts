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
  it('places eligible listings before ineligible ones', () => {
    const r = rankListings(cand(), LISTINGS)
    const firstBlocked = r.findIndex(x => !x.result.eligible)
    if (firstBlocked >= 0) expect(r.slice(firstBlocked).every(x => !x.result.eligible)).toBe(true)
  })
  it('skips full listings', () => {
    const full = LISTINGS.map(l => ({ ...l, seats: 0 }))
    expect(rankListings(cand(), full)).toEqual([])
  })
})
