import { needsA1, withStart } from './plan'
import type { Candidate, Doc, DocId, Listing, Path, Profile, Req } from './types'
import { CEFR_ORDER, EDU_ORDER } from './types'

export interface ReqResult {
  req: Req
  /** 0 to 1: how much of this requirement is fulfilled. */
  score: number
  weight: number
  met: boolean
}

export interface MatchResult {
  /** 0 to 100. */
  factor: number
  /** True only if every must-have requirement is fully met. */
  eligible: boolean
  results: ReqResult[]
  /** Share of the factor based on advisor-verified documents, 0 to 1. */
  verifiedShare: number
}

const WEIGHTS: Record<Req['kind'], number> = {
  education: 30, german: 25, english: 10, experience: 15, funds: 10, start: 5, documents: 5, field: 20,
}

/** A candidate with a blocking gap must never look like a near-perfect match. */
export const BLOCKED_CAP = 89

const monthsBetween = (a: string, b: string) => {
  const [ay, am] = a.split('-').map(Number)
  const [by, bm] = b.split('-').map(Number)
  return (by - ay) * 12 + (bm - am)
}

export const REQUIRED_DOCS: Record<Path, DocId[]> = {
  study: ['passport', 'schoolCert', 'langCert', 'cv', 'motivation'],
  ausbildung: ['passport', 'schoolCert', 'langCert', 'cv', 'motivation'],
  job: ['passport', 'degreeCert', 'langCert', 'cv', 'expLetters'],
  seasonal: ['passport', 'cv'],
  family: ['passport', 'langCert'],
  visit: ['passport'],
}

export function requiredDocs(p: Profile): DocId[] {
  if (!p.path) return []
  const base = REQUIRED_DOCS[p.path]
  if (p.path === 'family' && !needsA1(p)) return base.filter(d => d !== 'langCert')
  const hasDegree = p.edu === 'bachelor' || p.edu === 'master'
  return p.path === 'study' && hasDegree ? [...base, 'degreeCert'] : base
}

function docScore(profile: Profile, docs: Candidate['docs']) {
  const need = requiredDocs(profile)
  if (need.length === 0) return 0
  const worth = (d?: Doc) => (d?.status === 'verified' ? 1 : d?.status === 'uploaded' ? 0.75 : 0)
  return need.reduce((s, id) => s + worth(docs[id]), 0) / need.length
}

export function scoreReq(req: Req, p: Profile, docs: Candidate['docs']): number {
  switch (req.kind) {
    case 'german':
    case 'english': {
      const have = CEFR_ORDER.indexOf(p[req.kind] ?? 'none')
      const gap = CEFR_ORDER.indexOf(req.min) - have
      return gap <= 0 ? 1 : gap === 1 ? 0.6 : gap === 2 ? 0.25 : 0
    }
    case 'education': {
      if (!p.edu) return 0
      const gap = EDU_ORDER.indexOf(req.min) - EDU_ORDER.indexOf(p.edu)
      const level = gap <= 0 ? 1 : gap === 1 ? 0.4 : 0
      const fieldOk = !req.fields || (p.field !== null && req.fields.includes(p.field))
      return fieldOk ? level : level * 0.5
    }
    case 'experience':
      return req.years === 0 ? 1 : Math.min(1, (p.expYears ?? 0) / req.years)
    case 'funds':
      return p.funds === 'full' ? 1 : p.funds === 'partial' ? 0.5 : 0
    case 'start': {
      if (!p.availableFrom) return 0
      const late = monthsBetween(req.by, p.availableFrom)
      return late <= 0 ? 1 : late <= 3 ? 0.5 : 0
    }
    case 'field':
      return p.field !== null && req.fields.includes(p.field) ? 1 : 0
    case 'documents':
      return docScore(p, docs)
  }
}

export function match(reqs: Req[], p: Profile, docs: Candidate['docs'] = {}): MatchResult {
  const results = reqs.map(req => {
    const score = scoreReq(req, p, docs)
    return { req, score, weight: WEIGHTS[req.kind] * (req.must ? 1 : 0.6), met: score >= 1 }
  })
  const total = results.reduce((s, r) => s + r.weight, 0)
  const raw = total === 0 ? 0 : (100 * results.reduce((s, r) => s + r.weight * r.score, 0)) / total
  const eligible = results.every(r => !r.req.must || r.met)
  const need = requiredDocs(p)
  const verified = need.filter(id => docs[id]?.status === 'verified').length
  return {
    factor: Math.round(eligible ? raw : Math.min(raw, BLOCKED_CAP)),
    eligible,
    results,
    verifiedShare: need.length ? verified / need.length : 0,
  }
}

/**
 * A listing's own requirements plus how it fits the field the candidate chose. A job needs
 * the matching profession; training and study only lose points. "Something else" is no preference.
 */
export function matchListing(l: Listing, c: Candidate): MatchResult {
  const p = withStart(c)
  const reqs: Req[] = p.field && p.field !== 'other' ? [{ kind: 'field', fields: l.fields, must: l.path === 'job' }, ...l.reqs] : l.reqs
  return match(reqs, p, c.docs)
}

const inField = (l: Listing, p: Profile) => p.field !== null && l.fields.includes(p.field)

export interface Ranked { listing: Listing; result: MatchResult }

/**
 * The automated step: every open listing on the candidate's path,
 * ranked: their own field first, then what they are eligible for.
 * Advisors decide what is released, so no one is rejected by this function alone.
 */
export function rankListings(c: Candidate, listings: Listing[]): Ranked[] {
  return listings
    .filter(l => l.path === c.profile.path && l.seats > 0)
    .map(listing => ({ listing, result: matchListing(listing, c) }))
    .sort((a, b) =>
      Number(inField(b.listing, c.profile)) - Number(inField(a.listing, c.profile)) ||
      Number(b.result.eligible) - Number(a.result.eligible) || b.result.factor - a.result.factor)
}
