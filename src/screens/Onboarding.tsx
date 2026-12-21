import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useApp, useT } from '../store'
import { Btn, Check, DemoNote, IconBtn, Rise, Screen, list, spring } from '../ui/kit'
import { Scene } from '../ui/art'
import { Icon, Tile } from '../ui/icons'
import { EASE, haptic } from '../ui/motion'
import type { CEFR, EduLevel, Field, Funds, Lang, Path, School } from '../domain/types'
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

const PATHS: Path[] = ['study', 'ausbildung', 'job', 'seasonal']

export function PathPick() {
  const t = useT()
  const { me, patch, go } = useApp()
  const choose = (p: Path) => { haptic(); patch({ path: p }); go('wizard') }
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

type Q =
  | { id: 'name' }
  | { id: 'field' | 'edu' | 'school' | 'german' | 'english' | 'funds'; opts: { v: string; label: string }[] }
  | { id: 'exp' }

const FIELDS: Field[] = ['engineering', 'it', 'health', 'business', 'hospitality', 'trades', 'agri', 'other']
const FUNDS: Funds[] = ['full', 'partial', 'none']
const SCHOOLS: School[] = ['local', 'edexcel', 'cambridge', 'other']

export function Wizard() {
  const t = useT()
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
    path === 'study' ? FIELDS.filter(f => f !== 'trades') : path === 'seasonal' ? ['agri', 'hospitality', 'other'] : FIELDS
  const field: Q = { id: 'field', opts: fieldsFor(p.path).map(v => ({ v, label: t(`field.${v}`) })) }
  const edu: Q = { id: 'edu', opts: [...EDU_ORDER].map(v => ({ v, label: t(`edu.${v}`) })) }
  const school: Q = { id: 'school', opts: SCHOOLS.map(v => ({ v, label: t(`school.${v}`) })) }
  const german: Q = { id: 'german', opts: CEFR_ORDER.map(v => ({ v, label: t(`cefr.${v}`) })) }
  const english: Q = { id: 'english', opts: CEFR_ORDER.map(v => ({ v, label: t(`cefr.${v}`) })) }
  const funds: Q = { id: 'funds', opts: FUNDS.map(v => ({ v, label: t(`funds.${v}`) })) }
  const exp: Q = { id: 'exp' }
  const qs: Q[] = [{ id: 'name' }, ...{
    // School leaver or graduate heading to university: results, exam board, subject, English, money.
    study: [edu, ...(p.edu === null || p.edu === 'al' ? [school] : []), field, english, german, funds],
    // School leaver into paid training: the trade, school level, and German above all.
    ausbildung: [field, edu, german, english],
    // Qualified worker: profession, qualification, experience, then languages.
    job: [field, edu, exp, german, english],
    // Seasonal worker: the kind of work and experience; no school or money questions.
    seasonal: [field, exp, german, english],
  }[p.path ?? 'study']]
  const q = qs[Math.min(i, qs.length - 1)]

  const value: unknown = {
    name: p.name.trim() || null, field: p.field, edu: p.edu, school: p.school ?? null, german: p.german, english: p.english,
    funds: p.funds, exp: p.expYears,
  }[q.id]
  const canNext = value !== null && value !== undefined

  const step = (d: number) => {
    setDir(d); setWhy(false)
    if (i + d < 0) return go('path')
    // A finished profile opens the options straight away; documents come later.
    if (i + d >= qs.length) { submit(); return go('home') }
    setI(i + d)
  }
  const pick = (v: string) => {
    haptic()
    // A single answer moves on by itself; Continue stays for going forward again after Back.
    window.setTimeout(() => step(1), 260)
    if (q.id === 'field') patch({ field: v as Field })
    if (q.id === 'edu') patch({ edu: v as EduLevel, ...(v !== 'al' ? { school: null } : {}) })
    if (q.id === 'school') patch({ school: v as School })
    if (q.id === 'german') patch({ german: v as CEFR })
    if (q.id === 'english') patch({ english: v as CEFR })
    if (q.id === 'funds') patch({ funds: v as Funds })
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

            {q.id === 'name'
              ? <p className="muted">{t('q.name.w')}</p>
              : <button className="why" onClick={() => setWhy(!why)} aria-expanded={why}><Icon name="info" size={15} /> {t('wiz.why')}</button>}
            <AnimatePresence initial={false}>
              {why && (
                <motion.p className="why-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  {t(`q.${q.id}.w`)}
                </motion.p>
              )}
            </AnimatePresence>

            {q.id === 'name' && (
              <input id="q-name" className="input big" autoComplete="given-name" value={p.name} placeholder={t('q.name.ph')} autoFocus
                onChange={e => patch({ name: e.target.value })} onKeyDown={e => e.key === 'Enter' && canNext && step(1)} />
            )}

            {'opts' in q && (
              <div className={`opts ${q.id === 'field' ? 'opts-grid' : ''}`} role="radiogroup" aria-labelledby="q-title">
                {q.opts.map(o => {
                  const [head, tail] = o.label.split(' · ')
                  const on = value === o.v
                  return (
                    <button key={o.v} id={`opt-${o.v}`} type="button" role="radio" aria-checked={on} className={`opt ${on ? 'on' : ''}`} onClick={() => pick(o.v)}>
                      {q.id === 'field' && <Tile icon={`field-${o.v}`} size={36} />}
                      <span className="opt-t"><b>{head}</b>{tail && <small>{tail}</small>}</span>
                      <Check on={on} size={22} />
                    </button>
                  )
                })}
              </div>
            )}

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
            onClick={() => { if (q.id === 'exp' && p.expYears === null) patch({ expYears: 0 }); step(1) }}>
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
