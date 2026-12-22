import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useApp, useT, useL } from '../store'
import { Btn, Check, DemoNote, IconBtn, Rise, Screen, list, spring } from '../ui/kit'
import { Scene } from '../ui/art'
import { Icon, Tile } from '../ui/icons'
import { EASE, haptic } from '../ui/motion'
import type { CEFR, EduLevel, Field, Funds, Lang, Path, Profile, School } from '../domain/types'
import { CLIMATE_SOURCE } from '../domain/climate'
import { needsA1, tripDay } from '../domain/plan'
import { TripCalendar } from './TripCalendar'
import { STAY, StayLength } from './StayLength'
import { PROFESSIONS, professionOf, professionsIn } from '../domain/professions'
import { CEFR_ORDER, EDU_ORDER } from '../domain/types'

const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' }, { id: 'si', label: 'සිංහල' }, { id: 'ta', label: 'தமிழ்' },
]

export function LangSwitch({ group = 'lang', dark = false }: { group?: string; dark?: boolean }) {
  const lang = useApp(s => s.lang) ?? 'en'
  const setLang = useApp(s => s.setLang)
  return (
    <div className={`seg ${dark ? 'seg-dark' : ''}`} role="radiogroup" aria-label="Language">
      {LANGS.map(l => (
        <button key={l.id} role="radio" aria-checked={lang === l.id} className={lang === l.id ? 'on' : ''}
          onClick={() => setLang(l.id)} lang={l.id}>
          {lang === l.id && <motion.i layoutId={`${group}-seg`} transition={spring} />}
          <span>{l.label}</span>
        </button>
      ))}
    </div>
  )
}

export function Welcome() {
  const t = useT()
  const { go, setLang, lang } = useApp()
  return (
    <div className="welcome">
      <div className="welcome-art">
        <Scene id="welcome" className="toned" tall="(min-width: 900px)" tallSizes="50vw" sizes="100vw" eager />
        <div className="welcome-top">
          <span className="wordmark">Mentr</span>
          <LangSwitch group="welcome" dark />
        </div>
        <div className="welcome-caption">
          <span className="chip-glass"><Icon name="globe" size={14} /> {t('welcome.route')}</span>
          <h1 className="display"><span className="light">{t('welcome.h')}</span> {t('welcome.h2')}</h1>
        </div>
      </div>
      <Screen className="welcome-body">
        <Rise><p className="lead">{t('welcome.p')}</p></Rise>
        <Rise as="section">
          <ul className="promises">
            {(['welcome.p2', 'welcome.p1', 'welcome.p3'] as const).map((k, i) => (
              <li key={k}><Tile icon={['calendar', 'euro', 'globe'][i]} size={38} />{t(k)}</li>
            ))}
          </ul>
        </Rise>
        <Rise className="stack">
          <Btn id="start" onClick={() => { if (!lang) setLang('en'); go('path') }}>{t('welcome.start')} <Icon name="arrow-right" size={18} /></Btn>
        </Rise>
      </Screen>
    </div>
  )
}

const PATHS: Path[] = ['study', 'ausbildung', 'job', 'seasonal', 'family', 'visit']

export function PathPick() {
  const t = useT()
  const { me, patch, go } = useApp()
  const choose = (p: Path) => { haptic(); patch({ path: p, ...(p !== me.profile.path ? { availableFrom: null, travelDate: null } : {}) }); go('wizard') }
  return (
    <Screen className="narrow paths">
      <Rise className="topbar">
        <IconBtn name="chevron-left" label={t('wiz.back')} onClick={() => go('welcome')} />
      </Rise>
      <Rise className="page-h">
        <h1 className="title">{t('path.h')}</h1>
        <p className="lead">{t('path.p')}</p>
      </Rise>
      <motion.div className="cards" variants={list}>
        {PATHS.map(p => (
          <Rise key={p}>
            <button id={`path-${p}`} className={`route ${me.profile.path === p ? 'on' : ''}`} onClick={() => choose(p)}>
              <Tile icon={`path-${p}`} size={48} />
              <span className="route-t"><b>{t(`path.${p}`)}</b><small>{t(`path.${p}.d`)}</small></span>
              <Icon name="chevron-right" size={18} className="route-go" />
            </button>
          </Rise>
        ))}
      </motion.div>
    </Screen>
  )
}

type Opt = { v: string; label: string }
type Q =
  | { id: 'name' }
  | { id: 'field' | 'edu' | 'school' | 'german' | 'english' | 'funds' | 'profession' | 'qual' | 'join' | 'sponsor' | 'purpose' | 'payer' | 'work'; opts: Opt[] }
  | { id: 'certs' | 'skills'; opts: Opt[]; multi: true }
  | { id: 'exp' | 'when' | 'days' }

// In-demand fields first (Make it in Germany), then the rest.
const FIELDS: Field[] = ['health', 'engineering', 'it', 'science', 'trades', 'transport', 'hospitality', 'education', 'business', 'agri', 'other']
const DEMAND_FIELDS = new Set(PROFESSIONS.filter(x => x.demand).map(x => x.field))
const FUNDS: Funds[] = ['full', 'partial', 'none']
const SCHOOLS: School[] = ['local', 'edexcel', 'cambridge', 'other']

export function Wizard() {
  const t = useT()
  const l = useL()
  const { me, patch, go, sampleProfile, submit } = useApp()
  const p = me.profile
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [why, setWhy] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { body.current?.closest('.view')?.scrollTo({ top: 0 }) }, [i])

  // Each route asks only what matters for that kind of applicant.
  // Fields that make sense for the route: no trades at university, and seasonal work is farms and hospitality.
  const fieldsFor = (path: string | null): Field[] =>
    path === 'study' ? FIELDS.filter(f => f !== 'trades' && f !== 'transport')
      : path === 'seasonal' ? ['agri', 'hospitality', 'other']
        : path === 'ausbildung' ? FIELDS.filter(f => f !== 'science')
          : FIELDS
  const tag = (on: boolean, key: string) => (on ? ` · ${t(key)}` : '')
  const field: Q = { id: 'field', opts: fieldsFor(p.path).map(v => ({ v, label: t(`field.${v}`) + tag(p.path === 'job' && DEMAND_FIELDS.has(v), 'opt.demand') })) }
  // Skilled job: the exact profession, then what that profession asks for.
  const prof = professionOf(p.profession)
  const profession: Q = {
    id: 'profession',
    opts: professionsIn(p.field).map(x => ({ v: x.id, label: l(x.title) + (x.demand ? ` · ${t('opt.demand')}${x.regulated ? `, ${t('opt.licence')}` : ''}` : tag(x.regulated, 'opt.licence')) })),
  }
  const qual: Q = { id: 'qual', opts: (prof?.quals ?? []).map(x => ({ v: x.id, label: l(x.label) })) }
  const certs: Q = { id: 'certs', multi: true, opts: (prof?.certs ?? []).map(x => ({ v: x.id, label: l(x.label) })) }
  const skills: Q = { id: 'skills', multi: true, opts: (prof?.skills ?? []).map(x => ({ v: x.id, label: l(x.label) })) }
  // Until a profession is picked, count its licence and skill questions so the step count holds still.
  const jobQs: Q[] = [field, profession, qual, ...(!prof || prof.certs.length ? [certs] : []), ...(!prof || prof.skills.length ? [skills] : [])]
  const edu: Q = { id: 'edu', opts: [...EDU_ORDER].map(v => ({ v, label: t(`edu.${v}`) })) }
  const school: Q = { id: 'school', opts: SCHOOLS.map(v => ({ v, label: t(`school.${v}`) })) }
  const german: Q = { id: 'german', opts: CEFR_ORDER.map(v => ({ v, label: t(`cefr.${v}`) })) }
  const english: Q = { id: 'english', opts: CEFR_ORDER.map(v => ({ v, label: t(`cefr.${v}`) })) }
  const funds: Q = { id: 'funds', opts: FUNDS.map(v => ({ v, label: t(`funds.${v}`) })) }
  const exp: Q = { id: 'exp' }
  // Family reunion: who you join and their status decide the papers and the German needed.
  const join: Q = { id: 'join', opts: (['spouse', 'child', 'parent'] as const).map(v => ({ v, label: t(`join.${v}`) })) }
  const sponsor: Q = { id: 'sponsor', opts: (['german', 'resident', 'eu', 'protected'] as const).map(v => ({ v, label: t(`sponsor.${v}`) })) }
  // Visit: a calendar, with Germany's typical weather, so the season is part of the choice.
  const when: Q = { id: 'when' }
  const days: Q = { id: 'days' }
  const purpose: Q = { id: 'purpose', opts: (['tourism', 'family', 'business'] as const).map(v => ({ v, label: t(`purpose.${v}`) })) }
  const payer: Q = { id: 'payer', opts: (['self', 'host'] as const).map(v => ({ v, label: t(`payer.${v}`) })) }
  const work: Q = { id: 'work', opts: (['employed', 'self', 'student', 'other'] as const).map(v => ({ v, label: t(`work.${v}`) })) }
  const qs: Q[] = [{ id: 'name' }, ...{
    // School leaver or graduate heading to university: results, exam board, subject, English, money.
    study: [edu, ...(p.edu === null || p.edu === 'al' ? [school] : []), field, english, german, funds],
    // School leaver into paid training: the trade, school level, and German above all.
    ausbildung: [field, edu, german, english],
    // Qualified worker: profession, qualification, experience, then languages.
    job: [...jobQs, exp, german, english],
    // Seasonal worker: the kind of work and experience; no school or money questions.
    seasonal: [field, exp, german, english],
    // Joining family: who, their status, and German (spouses need A1).
    family: [join, sponsor, ...(needsA1(p) ? [german] : [])],
    // Visiting: why, who pays (a host's letter takes longer, which moves the first open day), when, how long, and your work at home.
    visit: [purpose, payer, when, days, work],
  }[p.path ?? 'study']]
  const q = qs[Math.min(i, qs.length - 1)]

  const value: unknown = {
    name: p.name.trim() || null, field: p.field, edu: p.edu, school: p.school ?? null, german: p.german, english: p.english,
    funds: p.funds, exp: p.expYears, profession: p.profession ?? null, qual: p.qual ?? null,
    certs: p.certs ?? [], skills: p.skills ?? [],
    join: p.joinWho ?? null, sponsor: p.sponsor ?? null, purpose: p.purpose ?? null, when: tripDay(p),
    days: p.tripDays ?? STAY.usual, payer: p.payer ?? null, work: p.work ?? null,
  }[q.id]
  const multi = 'multi' in q
  const canNext = multi || (value !== null && value !== undefined)

  const step = (d: number) => {
    setDir(d); setWhy(false)
    if (i + d < 0) return go('path')
    // A finished profile opens the options straight away; documents come later.
    if (i + d >= qs.length) { submit(); return go('home') }
    setI(i + d)
  }
  const pick = (v: string) => {
    haptic()
    if (q.id === 'certs' || q.id === 'skills') {
      const cur = (q.id === 'certs' ? p.certs : p.skills) ?? []
      const next = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]
      return patch(q.id === 'certs' ? { certs: next } : { skills: next })
    }
    // A single answer moves on by itself; Continue stays for going forward again after Back.
    window.setTimeout(() => step(1), 260)
    if (q.id === 'field' && v !== p.field) patch({ field: v as Field, profession: null, qual: null, certs: [], skills: [] })
    if (q.id === 'profession' && v !== p.profession) patch({ profession: v, qual: null, certs: [], skills: [] })
    if (q.id === 'qual') patch({ qual: v, edu: prof?.quals.find(x => x.id === v)?.edu ?? null })
    if (q.id === 'edu') patch({ edu: v as EduLevel, ...(v !== 'al' ? { school: null } : {}) })
    if (q.id === 'school') patch({ school: v as School })
    if (q.id === 'german') patch({ german: v as CEFR })
    if (q.id === 'english') patch({ english: v as CEFR })
    if (q.id === 'funds') patch({ funds: v as Funds })
    if (q.id === 'join') patch({ joinWho: v as Profile['joinWho'] })
    if (q.id === 'sponsor') patch({ sponsor: v as Profile['sponsor'] })
    if (q.id === 'purpose') patch({ purpose: v as Profile['purpose'], ...(v === 'family' ? { payer: 'host' as const } : {}) })
    if (q.id === 'when') patch({ availableFrom: v.slice(0, 7), travelDate: v })
    if (q.id === 'payer') patch({ payer: v as Profile['payer'] })
    if (q.id === 'work') patch({ work: v as Profile['work'] })
  }

  return (
    <div className="wizard" ref={body}>
      <div className="wiz-main">
        <div className="wiz-top">
          <IconBtn name="chevron-left" label={t('wiz.back')} onClick={() => step(-1)} />
          <div className="wiz-progress" aria-hidden="true">
            {qs.map((x, k) => <i key={x.id} className={k <= i ? 'on' : ''} />)}
          </div>
          <span className="wiz-count">{t('wiz.step', { n: i + 1, m: qs.length })}</span>
        </div>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section key={q.id} custom={dir} className="wiz-q"
            variants={{
              hidden: (d: number) => ({ opacity: 0, x: 24 * d }),
              show: { opacity: 1, x: 0, transition: { duration: 0.28, ease: EASE } },
              exit: (d: number) => ({ opacity: 0, x: -16 * d, transition: { duration: 0.14, ease: 'easeIn' } }),
            }}
            initial="hidden" animate="show" exit="exit">
            <h1 className="title" id="q-title">{t(q.id === 'field' || q.id === 'edu' ? `q.${q.id}.${p.path ?? 'study'}` : `q.${q.id}`)}</h1>
            {multi && <p className="muted small">{t('q.multi')}</p>}

            {q.id === 'name'
              ? <p className="muted">{t('q.name.w')}</p>
              : <button className="why" onClick={() => setWhy(!why)} aria-expanded={why}><Icon name="info" size={15} /> {t('wiz.why')}</button>}
            <AnimatePresence initial={false}>
              {why && (
                <motion.p className="why-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  {t(`q.${q.id}.w`)}{q.id === 'when' && ` ${t('cal.source', { x: CLIMATE_SOURCE })}`}
                </motion.p>
              )}
            </AnimatePresence>

            {q.id === 'name' && (
              <input id="q-name" className="input big" autoComplete="given-name" value={p.name} placeholder={t('q.name.ph')} autoFocus
                onChange={e => patch({ name: e.target.value })} onKeyDown={e => e.key === 'Enter' && canNext && step(1)} />
            )}

            {'opts' in q && (
              <div className={`opts ${q.id === 'field' || multi || q.opts.length > 6 ? 'opts-grid' : ''}`} role={multi ? 'group' : 'radiogroup'} aria-labelledby="q-title">
                {q.opts.map(o => {
                  // Split at the first dot only: the tail may hold dots of its own (weather, tags).
                  const cut = o.label.indexOf(' · ')
                  const head = cut < 0 ? o.label : o.label.slice(0, cut)
                  const tail = cut < 0 ? '' : o.label.slice(cut + 3)
                  const on = multi ? (value as string[]).includes(o.v) : value === o.v
                  return (
                    <button key={o.v} id={`opt-${o.v}`} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} className={`opt ${on ? 'on' : ''}`} onClick={() => pick(o.v)}>
                      {q.id === 'field' && <Tile icon={`field-${o.v}`} size={36} />}
                      <span className="opt-t"><b>{head}</b>{tail && <small>{tail}</small>}</span>
                      <Check on={on} size={22} />
                    </button>
                  )
                })}
              </div>
            )}

            {q.id === 'when' && <TripCalendar me={me} value={tripDay(p)} onPick={pick} />}

            {q.id === 'days' && <StayLength days={p.tripDays ?? STAY.usual} from={tripDay(p)} onChange={n => patch({ tripDays: n })} />}

            {q.id === 'exp' && (
              <div className="stepper">
                <button aria-label="−" onClick={() => { haptic(); patch({ expYears: Math.max(0, (p.expYears ?? 0) - 1) }) }}>−</button>
                <b>{t(p.expYears === 1 ? 'q.year' : 'q.years', { n: p.expYears ?? 0 })}</b>
                <button aria-label="+" onClick={() => { haptic(); patch({ expYears: Math.min(30, (p.expYears ?? 0) + 1) }) }}>+</button>
              </div>
            )}

          </motion.section>
        </AnimatePresence>

        <div className="wiz-foot">
          <Btn id="next" disabled={q.id === 'exp' ? false : !canNext}
            onClick={() => { if (q.id === 'exp' && p.expYears === null) patch({ expYears: 0 }); if (q.id === 'days' && !p.tripDays) patch({ tripDays: STAY.usual }); step(1) }}>
            {t('wiz.next')} <Icon name="arrow-right" size={18} />
          </Btn>
          {i === 0
            ? <Btn kind="quiet" id="fill" onClick={() => { sampleProfile(); submit(); go('home') }}>{t('demo.fill')}</Btn>
            : <span className="saved"><Icon name="check" size={14} /> {t('wiz.saved')}</span>}
        </div>
      </div>
      <DemoNote />
    </div>
  )
}
