import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { docsDone, useApp, useL, useT } from '../store'
import { Bar, Btn, Ring, Rise, Screen, Sheet } from '../ui/kit'
import { Scene } from '../ui/art'
import { Icon, Tile, benchHue } from '../ui/icons'
import { LangSwitch } from './Onboarding'
import { Breakdown, LANG_NAME, RouteBlock, useDates } from './shared'
import { PlanRow, StepSheet } from './planui'
import { match } from '../domain/match'
import { PATHWAYS, type Pathway } from '../domain/pathways'
import { currentStage, hasOptions, stagesFor } from '../domain/journey'
import { WEATHER, WEATHER_ICON, climateOf } from '../domain/climate'
import { detailsDone } from '../domain/details'
import { blockers, buildPlan, tripDay, withStart, ymd, type Scheduled } from '../domain/plan'
import { LESSONS, nextLesson } from '../domain/course'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'home.morning' : h < 18 ? 'home.afternoon' : 'home.evening'
}

export function Home() {
  const t = useT()
  const l = useL()
  const { me, go, lang, setBrowse } = useApp()
  const lessonsDone = LESSONS.filter(x => x.id in (me.course ?? {})).length
  const { monthOf, fullDay } = useDates()
  const [open, setOpen] = useState<Pathway | null>(null)
  const [step, setStep] = useState<Scheduled | null>(null)
  const [langOpen, setLangOpen] = useState(false)
  const [cmp, setCmp] = useState(false)
  const stage = currentStage(me)
  const STAGES = stagesFor(me)
  const options = hasOptions(me.profile.path)

  const plan = useMemo(() => buildPlan(me), [me])
  const trip = me.profile.path === 'visit' ? climateOf(ymd(plan.target).slice(0, 7)) : null
  const shown = step ? plan.items.find(x => x.id === step.id) ?? null : null
  const scored = useMemo(() => PATHWAYS.map(p => ({ p, r: match(p.reqs, withStart(me), me.docs) })), [me.profile, me.docs])
  const mine = scored.filter(x => x.p.path === me.profile.path).sort((a, b) => b.r.factor - a.r.factor)[0] ?? scored[0]
  const others = scored.filter(x => x.p.id !== mine.p.id).sort((a, b) => b.r.factor - a.r.factor)
  const { need, done } = docsDone(me)
  const formsDone = detailsDone(me)
  const waiting = me.releases.filter(r => !me.decisions[r.listingId]).length

  const today = new Date()
  const days = Math.max(0, Math.ceil((plan.target.getTime() - today.getTime()) / 86_400_000))
  // "9 months 10 days to go": whole calendar months first, then the days left over.
  const togo = () => {
    const from = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const to = new Date(plan.target.getUTCFullYear(), plan.target.getUTCMonth(), plan.target.getUTCDate())
    let m = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth())
    if (to.getDate() < from.getDate()) m -= 1
    m = Math.max(0, m)
    const anchor = new Date(from.getFullYear(), from.getMonth() + m, from.getDate())
    const d = Math.max(0, Math.round((to.getTime() - anchor.getTime()) / 86_400_000))
    const mm = m === 1 ? t('u.month') : t('u.months', { n: m })
    const dd = d === 1 ? t('u.day') : t('u.days', { n: d })
    // From a year on, years and months read better than a long count of months.
    const y = Math.floor(m / 12), rm = m % 12
    const yy = y === 1 ? t('u.year') : t('u.years', { n: y })
    const rmm = rm === 1 ? t('u.month') : t('u.months', { n: rm })
    const x = y > 0 ? (rm === 0 ? yy : `${yy} ${rmm}`) : m === 0 ? dd : d === 0 ? mm : `${mm} ${dd}`
    return days === 0 ? t('home.today') : t('home.togo', { x })
  }
  const pct = plan.total ? Math.round((plan.done / plan.total) * 100) : 0
  const thisMonth = plan.items.filter(x => x.state !== 'done' && x.due.getUTCFullYear() === today.getFullYear() && x.due.getUTCMonth() === today.getMonth()).length
  const upNext = plan.items.filter(x => x.state !== 'done').slice(0, 4)

  const nx: { h: string; d: string; to?: string; icon: string } =
    stage === 'profile' ? me.status === 'changes'
      ? { h: t('next.changes'), d: t('next.changes.d'), to: 'docs', icon: 'file' }
      : { h: t('next.finish'), d: t('next.finish.d'), to: 'wizard', icon: 'user' }
    : stage === 'matches' ? { h: t('next.matches'), d: t('next.matches.d', { n: me.releases.length }), to: 'matches', icon: 'spark' }
    : stage === 'ready' ? { h: t('stage.ready'), d: t('ready.q'), to: 'ready', icon: 'flag' }
    : { h: t(`stage.${stage}`), d: t(`stage.d.${stage}`), to: 'journey', icon: `s-${stage}` }

  const initial = (me.profile.name || 'M').trim().charAt(0).toUpperCase()

  return (
    <Screen className="home">
      <Rise as="header" className="home-head">
        <div className="hello">
          <span className="light">{t(greeting())}</span>
          <h1>{me.profile.name || 'Mentr'}</h1>
        </div>
        <div className="head-actions">
          <button id="lang-pill" className="pill-btn" onClick={() => setLangOpen(true)} aria-label={t('lang')}><Icon name="globe" size={16} /> {LANG_NAME[lang ?? 'en']}</button>
          <span className="avatar" aria-hidden="true">{initial}</span>
        </div>
      </Rise>

      {blockers(me.profile).length > 0 && <Rise><RouteBlock /></Rise>}

      <div className="home-grid">
        <div className="home-main">
          <Rise>
            <button className="hero-card" onClick={() => setBrowse(stage)} id="hero-card" aria-label={t('home.stages', { n: STAGES.indexOf(stage) + 1, m: STAGES.length, x: t(`stage.${stage}`) })}>
              <Scene id={stage === 'ready' ? 'ready' : stage} className="toned" sizes="(max-width: 600px) 100vw, 720px" eager />
              <span className="hero-shade" />
              <span className="hero-chips">
                <span className="chip-glass"><Icon name="calendar" size={14} /> {tripDay(me.profile) ? fullDay(plan.target) : monthOf(plan.target)}</span>
                <span className="chip-glass"><i className="dot-live" /> {togo()}</span>
              </span>
              <span className="hero-text">
                <b>{t(`path.${me.profile.path ?? 'study'}`)}</b>
                <span className="hero-sub">{plan.done === 0 ? t('home.ready') : plan.done === 1 ? t('home.firstdone') : t('home.stepsdone', { n: plan.done })}</span>
                <small className="hero-stats">{t('home.stages', { n: STAGES.indexOf(stage) + 1, m: STAGES.length, x: t(`stage.${stage}`) })} <Icon name="chevron-right" size={14} /></small>
              </span>
              {options && <span className="hero-ring">
                <Ring value={mine.r.factor} label={t('home.factor')} size={72} />
                <small>{t('home.factor')}</small>
              </span>}
              <span className="hero-bar"><motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} /></span>
            </button>
          </Rise>

          <Rise>
            <button id="next-step" className="nextcard" disabled={!nx.to} onClick={() => nx.to && go(nx.to)}>
              <Tile icon={nx.icon} size={48} />
              <span className="next-t">
                <small>{t('home.next')}{waiting > 0 && stage === 'matches' ? ` · ${waiting}` : ''}</small>
                <b>{nx.h}</b>
                <span>{nx.d}</span>
              </span>
              {nx.to && <span className="next-go"><Icon name="arrow-right" size={18} /></span>}
            </button>
          </Rise>

          <Rise as="section" className="block">
            <div className="block-h">
              <h2>{t('home.upnext')}</h2>
              <button className="link" onClick={() => go('journey')}>{t('home.seeall')} <Icon name="chevron-right" size={14} /></button>
            </div>
            <ul className="plist">
              {upNext.map(it => <PlanRow key={it.id} it={it} onOpen={() => setStep(it)} compact />)}
            </ul>
          </Rise>
        </div>

        <aside className="home-side">
          <Rise as="section" className="panel side-links">
            {trip && (
              <button id="side-weather" className="side-link" onClick={() => go('journey')}>
                <Tile icon={WEATHER_ICON[trip.kind]} size={40} />
                <span><b>{t('visit.weather', { x: monthOf(plan.target) })}</b><small>{l(WEATHER[trip.kind])} · {t('visit.temp', { c: Math.round(trip.temp) })}</small></span>
                <Icon name="chevron-right" size={16} />
              </button>
            )}
            {options && <>
            <button id="see-gaps" className="side-link" onClick={() => setOpen(mine.p)}>
              <Tile icon="target" size={40} />
              <span><b>{t('home.see')}</b><small>{t('home.factor.pct', { p: mine.r.factor })}</small></span>
              <Icon name="chevron-right" size={16} />
            </button>
            <button id="compare" className="side-link" onClick={() => setCmp(true)}>
              <Tile icon="layers" size={40} />
              <span><b>{t('home.routes')}</b><small>{t('home.routes.d', { n: PATHWAYS.length - 1 })}</small></span>
              <Icon name="chevron-right" size={16} />
            </button>
            </>}
            <button id="side-course" className="side-link" onClick={() => go('course')}>
              <Tile icon="course" size={40} />
              <span><b>{t('course.h')}</b><small>{lessonsDone === 0 ? t('course.home.start', { x: l(nextLesson(me.course).title) }) : t('course.home.d', { n: lessonsDone, x: l(nextLesson(me.course).title) })}</small></span>
              <Icon name="chevron-right" size={16} />
            </button>
            <button id="side-forms" className="side-link" onClick={() => go('forms')}>
              <Tile icon="form" size={40} />
              <span><b>{t('forms.h')}</b><small>{formsDone.done === formsDone.total ? t('forms.ready') : t('forms.home.d', { n: formsDone.done, m: formsDone.total })}</small></span>
              <Icon name="chevron-right" size={16} />
            </button>
            <button id="side-docs" className="side-link" onClick={() => go('docs')}>
              <Tile icon="file" size={40} />
              <span><b>{t('docs.h')}</b><small>{done === 0 ? t(need.length === 1 ? 'docs.toadd1' : 'docs.toadd', { m: need.length }) : t('docs.count', { n: done, m: need.length })}</small></span>
              <Icon name="chevron-right" size={16} />
            </button>
          </Rise>
        </aside>
      </div>

      <StepSheet it={shown} onClose={() => setStep(null)} />

      <Sheet open={!!open} onClose={() => setOpen(null)}>
        {open && <>
          <small className="eyebrow">{t('home.factor')}</small>
          <h2 className="sheet-h">{t(open.labelKey)}</h2>
          <p className="muted small">{t('sheet.bench')}</p>
          <Breakdown result={match(open.reqs, withStart(me), me.docs)} />
          <Btn kind="ghost" onClick={() => setOpen(null)}>{t('sheet.close.btn')}</Btn>
        </>}
      </Sheet>

      <Sheet open={cmp} onClose={() => setCmp(false)} label={t('home.routes')}>
        <h2 className="sheet-h">{t('home.routes')}</h2>
        <ul className="routes-list">
          {others.map(({ p, r }) => (
            <li key={p.id} className={`hue-${benchHue(p.id)}`}><button onClick={() => { setCmp(false); setOpen(p) }}>
              <span><i className="rdot" />{t(p.labelKey)}</span><b>{r.factor}%</b><Bar value={r.factor} />
            </button></li>
          ))}
        </ul>
      </Sheet>

      <Sheet open={langOpen} onClose={() => setLangOpen(false)}>
        <h2 className="sheet-h">{t('lang')}</h2>
        <LangSwitch group="home" />
        <Btn kind="ghost" onClick={() => setLangOpen(false)}>{t('sheet.close.btn')}</Btn>
      </Sheet>
    </Screen>
  )
}
