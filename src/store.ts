import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STRINGS, type Key } from './i18n/strings'
import type { Candidate, DocId, Lang, Path, Profile } from './domain/types'
import { rankListings, requiredDocs } from './domain/match'
import { LISTINGS } from './domain/listings'
import { currentStage, type StageId } from './domain/journey'
import { startOptions } from './domain/plan'
import { navKind, type Nav } from './domain/nav'

const blank = (): Profile => ({
  name: '', path: null, field: null, edu: null, school: null, german: null, english: null,
  expYears: null, availableFrom: null, funds: null,
})

const now = () => new Date().toISOString()

const newMe = (): Candidate => ({
  id: 'me', profile: blank(), docs: {}, status: 'draft', releases: [], decisions: {},
  tasks: {}, custom: [], messages: [],
})

/**
 * Sending the profile opens the matches. The engine ranks every open listing on the
 * route, eligible ones first; the candidate decides. Nobody is turned away by it.
 */
const withMatches = (c: Candidate): Candidate => ({
  ...c,
  status: 'approved',
  submittedAt: c.submittedAt ?? now(),
  releases: rankListings(c, LISTINGS).map(r => ({ listingId: r.listing.id, note: '', at: now() })),
})

interface State {
  lang: Lang | null
  screen: string
  me: Candidate
  /** The last stage whose arrival the candidate has been shown. */
  seen: StageId
  /** How the latest screen change should move. Not saved. */
  nav: Nav
  /** The stage open in the stage browser, or null. Not saved. */
  browse: StageId | null
  /** The plan phase to show when the Plan opens. Not saved. */
  planFocus: string | null
  setBrowse(stage: StageId | null): void
  focusPlan(phase: string | null): void
  undecide(listingId: string): void
  redecideAll(): void
  markSeen(stage: StageId): void
  setLang(l: Lang): void
  go(screen: string): void
  patch(p: Partial<Profile>): void
  setDetails(d: Partial<import('./domain/details').Details>): void
  setDoc(id: DocId, fileName: string): void
  submit(): void
  decide(listingId: string, d: 'interested' | 'passed'): void
  choose(listingId: string | undefined): void
  switchPath(path: Path): void
  toggleTask(id: string, value?: boolean): void
  addStep(title: string, due: string): void
  removeStep(id: string): void
  saveLesson(id: string, pct: number): void
  sampleProfile(): void
  reset(): void
}

export const useApp = create<State>()(persist((set) => ({
  lang: null,
  screen: 'welcome',
  me: newMe(),
  seen: 'profile',
  nav: { kind: 'fade', dir: 1 },
  browse: null,
  planFocus: null,
  setBrowse: browse => set({ browse }),
  focusPlan: planFocus => set({ planFocus }),
  undecide: id => set(s => {
    const decisions = { ...s.me.decisions }; delete decisions[id]
    return { me: { ...s.me, decisions, chosen: s.me.chosen === id ? undefined : s.me.chosen } }
  }),
  redecideAll: () => set(s => ({ me: { ...s.me, decisions: {}, chosen: undefined } })),
  markSeen: seen => set({ seen }),
  setLang: lang => set({ lang }),
  go: screen => set(s => (s.screen === screen ? s : { screen, nav: navKind(s.screen, screen) })),
  patch: p => set(s => ({ me: { ...s.me, profile: { ...s.me.profile, ...p } } })),
  setDetails: d => set(s => ({ me: { ...s.me, details: { ...(s.me.details ?? {}), ...d } } })),
  setDoc: (id, fileName) => set(s => ({
    me: { ...s.me, docs: { ...s.me.docs, [id]: { status: 'uploaded', fileName } } },
  })),
  submit: () => set(s => ({ me: withMatches(s.me) })),
  decide: (listingId, d) => set(s => ({
    me: { ...s.me, decisions: { ...s.me.decisions, [listingId]: d } },
  })),
  choose: chosen => set(s => ({ me: { ...s.me, chosen } })),
  // Another route: keep what is known, ask its own questions again, then reopen options.
  switchPath: path => set(s => ({
    me: { ...s.me, profile: { ...s.me.profile, path, availableFrom: null }, chosen: undefined, status: 'draft', releases: [], decisions: {} },
  })),
  toggleTask: (id, value) => set(s => ({
    me: { ...s.me, tasks: { ...s.me.tasks, [id]: value ?? !s.me.tasks[id] } },
  })),
  addStep: (title, due) => set(s => ({
    me: { ...s.me, custom: [...(s.me.custom ?? []), { id: `my-${Date.now().toString(36)}`, title, due }] },
  })),
  saveLesson: (id, pct) => set(s => {
    const course = { ...(s.me.course ?? {}) }
    course[id] = Math.max(course[id] ?? 0, pct)
    return { me: { ...s.me, course } }
  }),
  removeStep: id => set(s => {
    const tasks = { ...s.me.tasks }
    delete tasks[id]
    return { me: { ...s.me, tasks, custom: (s.me.custom ?? []).filter(x => x.id !== id) } }
  }),
  sampleProfile: () => set(s => {
    // One typical applicant per route.
    const path = s.me.profile.path ?? 'ausbildung'
    const base: Profile = { name: '', path, field: null, edu: null, school: null, german: null, english: null, expYears: null, availableFrom: null, funds: null }
    const profile: Profile = {
      ...base,
      ...{
        study: { name: 'Tharushi', field: 'it', edu: 'al', school: 'local', german: 'none', english: 'B2', funds: 'partial' },
        ausbildung: { name: 'Kavindu', field: 'trades', edu: 'ol', german: 'A2', english: 'B1', funds: 'none' },
        job: { name: 'Nimal', field: 'engineering', profession: 'automation', qual: 'bachelor', certs: ['iesl'], skills: ['e1', 'e4'], edu: 'bachelor', expYears: 4, german: 'A2', english: 'B2' },
        seasonal: { name: 'Suresh', field: 'agri', edu: 'ol', expYears: 3, german: 'none', english: 'A2' },
        family: { name: 'Dilini', joinWho: 'spouse', sponsor: 'resident', german: 'none', english: 'B1' },
        visit: { name: 'Ruwan', purpose: 'tourism', availableFrom: startOptions(s.me, new Date(), 6)[5], tripDays: 14, payer: 'self', work: 'employed' },
      }[path] as Partial<Profile>,
    }
    return { me: { ...s.me, profile } }
  }),
  reset: () => set(s => ({ me: newMe(), screen: 'welcome', lang: null, seen: 'profile', nav: navKind(s.screen, 'welcome') })),
}), {
  name: 'disa-demo-v1',
  version: 5,
  partialize: s => ({ lang: s.lang, screen: s.screen, me: s.me, seen: s.seen }),
  migrate: (saved, version) => {
    const s = saved as { me?: Candidate; seen?: string; screen?: string }
    if (s.me) {
      // Profiles sent to an advisor before the advisor step was removed open their matches now.
      if (s.me.status === 'submitted') s.me = withMatches(s.me)
      s.me.custom ??= []
      // The start month is now offered from the plan, not asked; drop the old answer.
      if (version < 4) s.me.profile.availableFrom = null
      // Openings are now ranked by field, and there are more of them.
      if (version < 5 && s.me.status === 'approved') s.me = withMatches(s.me)
      if (version < 2 || s.seen === 'review') s.seen = currentStage(s.me)
    }
    if (s.screen === 'chat' || s.screen === 'advisor') s.screen = 'home'
    return s as never
  },
  // A blocked or private-mode store must never stop the app rendering.
  storage: {
    getItem: k => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null } catch { return null } },
    setItem: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* in-memory only */ } },
    removeItem: k => { try { localStorage.removeItem(k) } catch { /* in-memory only */ } },
  },
}))

const IDX: Record<Lang, number> = { en: 0, si: 1, ta: 2 }

export function useT() {
  const lang = useApp(s => s.lang) ?? 'en'
  return (key: Key | string, vars?: Record<string, string | number>) => translate(lang, key, vars)
}

export function translate(lang: Lang, key: Key | string, vars?: Record<string, string | number>) {
  const row = (STRINGS as Record<string, readonly string[]>)[key]
  let s = row ? row[IDX[lang]] : key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

/** A value given in all three languages, in the one the candidate reads. */
export const useL = () => {
  const lang = useApp(s => s.lang) ?? 'en'
  return (v: Record<Lang, string> | string) => (typeof v === 'string' ? v : v[lang])
}

export const docsDone = (c: Candidate) => {
  const need = requiredDocs(c.profile)
  return { need, done: need.filter(id => { const s = c.docs[id]?.status; return s === 'uploaded' || s === 'verified' }).length }
}
