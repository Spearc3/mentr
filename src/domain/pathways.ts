import type { Path, Req } from './types'

/**
 * Public requirement benchmarks. These describe a TYPE of opportunity, never a
 * specific one, so a candidate can see their Match Factor before any listing is
 * released. Content must stay reviewed by an advisor; see docs/PRODUCT-BRIEF.md.
 */
export interface Pathway { id: string; path: Path; labelKey: string; reqs: Req[] }

export const PATHWAYS: Pathway[] = [
  {
    id: 'bachelor', path: 'study', labelKey: 'bench.bachelor',
    reqs: [
      { kind: 'education', min: 'al', must: true },
      { kind: 'english', min: 'B2', must: false },
      { kind: 'german', min: 'B2', must: false },
      { kind: 'funds', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'master', path: 'study', labelKey: 'bench.master',
    reqs: [
      { kind: 'education', min: 'bachelor', must: true },
      { kind: 'english', min: 'B2', must: true },
      { kind: 'funds', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    // Make it in Germany states at least B1 German for the vocational-training visa.
    id: 'ausbildung', path: 'ausbildung', labelKey: 'bench.ausbildung',
    reqs: [
      { kind: 'german', min: 'B1', must: true },
      { kind: 'education', min: 'ol', must: true },
      { kind: 'funds', must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'skilled', path: 'job', labelKey: 'bench.job',
    reqs: [
      { kind: 'education', min: 'diploma', must: true },
      { kind: 'experience', years: 2, must: false },
      { kind: 'german', min: 'B1', must: false },
      { kind: 'english', min: 'B2', must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    // §15d BeschV sets no qualification requirement. Language is employer-dependent.
    id: 'shortterm', path: 'seasonal', labelKey: 'bench.seasonal',
    reqs: [
      { kind: 'german', min: 'A2', must: false },
      { kind: 'documents', must: true },
    ],
  },
]
