export type Lang = 'en' | 'si' | 'ta'
export type Path = 'study' | 'ausbildung' | 'job' | 'seasonal' | 'family' | 'visit'
export type Field = 'health' | 'engineering' | 'it' | 'science' | 'trades' | 'transport' | 'hospitality' | 'education' | 'business' | 'agri' | 'other'
export type EduLevel = 'ol' | 'al' | 'diploma' | 'bachelor' | 'master'
export type CEFR = 'none' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export type Funds = 'none' | 'partial' | 'full'
/** Which school-leaving exam: decides how university access is checked. */
export type School = 'local' | 'edexcel' | 'cambridge' | 'other'

export const EDU_ORDER: EduLevel[] = ['ol', 'al', 'diploma', 'bachelor', 'master']
export const CEFR_ORDER: CEFR[] = ['none', 'A1', 'A2', 'B1', 'B2', 'C1']

export type DocId =
  | 'passport' | 'schoolCert' | 'degreeCert' | 'langCert' | 'cv' | 'motivation' | 'expLetters'

export type DocStatus = 'missing' | 'uploaded' | 'verified' | 'rejected'
export interface Doc { status: DocStatus; fileName?: string; note?: string }

/**
 * Only what matching needs. Deliberately absent: age, gender, religion, ethnicity,
 * marital status and photo. Those must never reach scoring (AGG / GDPR Art. 9).
 */
export interface Profile {
  name: string
  path: Path | null
  field: Field | null
  edu: EduLevel | null
  /** Only asked when the highest level is A/L. */
  school?: School | null
  german: CEFR | null
  english: CEFR | null
  expYears: number | null
  /** Skilled job route: the specific profession, its qualification, licences and skills. */
  profession?: string | null
  qual?: string | null
  certs?: string[]
  skills?: string[]
  /** Family reunion: who the applicant joins, and that person's status in Germany. */
  joinWho?: 'spouse' | 'child' | 'parent' | null
  sponsor?: 'german' | 'resident' | 'eu' | 'protected' | null
  /** Visit: why, how long, who pays, and the applicant's work at home. */
  purpose?: 'tourism' | 'family' | 'business' | null
  tripDays?: number | null
  payer?: 'self' | 'host' | null
  work?: 'employed' | 'self' | 'student' | 'other' | null
  availableFrom: string | null // YYYY-MM
  /** Visit: the exact travel day, YYYY-MM-DD. Read it through `startDay`, which drops it once the month changes. */
  travelDate?: string | null
  funds: Funds | null
}

export type Req =
  | { kind: 'german' | 'english'; min: CEFR; must: boolean }
  | { kind: 'education'; min: EduLevel; fields?: Field[]; must: boolean }
  | { kind: 'experience'; years: number; must: boolean }
  | { kind: 'funds'; must: boolean }
  | { kind: 'field'; fields: Field[]; must: boolean }
  | { kind: 'start'; by: string; must: boolean } // YYYY-MM
  | { kind: 'documents'; must: boolean }

export interface Listing {
  id: string
  path: Path
  title: Record<Lang, string>
  org: string
  city: string
  /** Bracket of what is on offer, shown after release. */
  facts: Record<Lang, string>
  contract: 'unlimited' | 'limited' | 'degree' | 'training'
  fields: Field[]
  seats: number
  reqs: Req[]
}

export type CandidateStatus = 'draft' | 'submitted' | 'changes' | 'approved'

export interface Release { listingId: string; note: string; at: string }
export interface CustomStep { id: string; title: string; due: string /* YYYY-MM-DD */ }
export interface Message { from: 'me' | 'advisor'; text: string; at: string }

export interface Candidate {
  id: string
  profile: Profile
  docs: Partial<Record<DocId, Doc>>
  status: CandidateStatus
  submittedAt?: string
  releases: Release[]
  decisions: Record<string, 'interested' | 'passed'>
  chosen?: string
  tasks: Record<string, boolean>
  /** Steps the candidate added to their own plan. */
  custom?: CustomStep[]
  /** German course: best score per finished lesson, as a percentage. */
  course?: Record<string, number>
  /** Personal details for application forms; kept on this device only. */
  details?: Partial<import('./details').Details>
  messages: Message[]
  sample?: boolean
}
