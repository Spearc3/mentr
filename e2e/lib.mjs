// Shared helpers for the browser checks. Start the app first: npm start
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export const URL = 'http://localhost:4173/'
export const SHOTS = fileURLToPath(new globalThis.URL('./shots/', import.meta.url))
mkdirSync(SHOTS, { recursive: true })
const docsAll = s => Object.fromEntries(['passport','schoolCert','langCert','cv','motivation'].map(d => [d, { status: s, fileName: d + '.pdf' }]))
export const profile = { name: 'Tharushi', path: 'ausbildung', field: 'engineering', edu: 'al', german: 'B1', english: 'B2', expYears: 1, availableFrom: '2027-06', funds: 'partial' }
const blank = { id: 'me', profile, docs: {}, status: 'draft', releases: [], decisions: {}, tasks: {}, messages: [] }
const rel = [{ listingId: 'l-mech', note: 'Strong fit for you. Their training starts in September.', at: '' }, { listingId: 'l-hotel', note: '', at: '' }]
export const ME = {
  draft: blank,
  partial: { ...blank, docs: { passport: { status: 'uploaded', fileName: 'passport.jpg' }, cv: { status: 'uploaded', fileName: 'cv.pdf' } } },
  review: { ...blank, docs: docsAll('uploaded'), status: 'submitted' },
  matches: { ...blank, docs: docsAll('verified'), status: 'approved', releases: rel },
  liked: { ...blank, docs: docsAll('verified'), status: 'approved', releases: rel, decisions: { 'l-mech': 'interested', 'l-hotel': 'interested' } },
  passed: { ...blank, docs: docsAll('verified'), status: 'approved', releases: rel, decisions: { 'l-mech': 'passed', 'l-hotel': 'passed' } },
  apply: { ...blank, docs: docsAll('verified'), status: 'approved', releases: rel, decisions: { 'l-mech': 'interested', 'l-hotel': 'passed' }, chosen: 'l-mech', messages: [{ from: 'me', text: 'Hello Nadee, when is my interview?', at: '' }, { from: 'advisor', text: 'Next Tuesday. I will send you the link.', at: '' }] },
  visa: { ...blank, docs: docsAll('verified'), status: 'approved', releases: rel, decisions: { 'l-mech': 'interested' }, chosen: 'l-mech', tasks: { 'apply.aus.prep': true, 'apply.aus.interview': true, 'apply.aus.contract': true, 'visa.appointment': true } },
  study: { ...blank, profile: { ...profile, path: 'study' } },
  job: { ...blank, profile: { ...profile, path: 'job' } },
}
export const STAGE_OF = { draft: 'profile', partial: 'profile', review: 'review', matches: 'matches', liked: 'matches', passed: 'matches', apply: 'apply', visa: 'visa', study: 'profile', job: 'profile' }
/** Open the app on a screen with saved state. `seen` defaults to the current stage, so no arrival moment plays. */
export async function open(page, { hash = '', me = 'draft', lang = 'en', seen, others = [], wait = 1500 } = {}) {
  const state = { lang, screen: hash || 'welcome', me: typeof me === 'string' ? ME[me] : me, others, seen: seen ?? (typeof me === 'string' ? STAGE_OF[me] : 'profile') }
  await page.goto('about:blank')
  await page.goto(URL + (hash ? '#' + hash : ''), { waitUntil: 'domcontentloaded' })
  await page.evaluate(s => localStorage.setItem('disa-demo-v1', s), JSON.stringify({ state, version: 2 }))
  await page.reload({ waitUntil: 'load' })
  await page.waitForTimeout(wait)
}
export const SIZES = {
  'phone-s': [320, 568], 'phone': [390, 844], 'phone-l': [844, 390], 'phone-s-l': [667, 375],
  'tablet-p': [768, 1024], 'tablet-l': [1024, 768], 'tablet-lg-p': [1024, 1366], 'laptop': [1366, 768], 'desktop': [1920, 1080],
}
