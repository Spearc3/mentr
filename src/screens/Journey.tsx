import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useApp, useL, useT } from '../store'
import { Bar, Btn, Check, Rise, Screen, Sheet } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { haptic } from '../ui/motion'
import { StatePill, StepSheet, stepIcon } from './planui'
import { RouteBlock, useDates } from './shared'
import { PLAN_CHECKED, blockers, buildPlan, intakeKey, missedIntake, tripDay, ymd, type PlanStage, type Scheduled } from '../domain/plan'
import { TripCalendar } from './TripCalendar'

type Filter = 'all' | PlanStage | 'custom'
const FILTERS: Filter[] = ['all', 'profile', 'apply', 'visa', 'prepare', 'arrive', 'custom']

const monthKey = (d: Date) => d.toISOString().slice(0, 7)

/** The roadmap: every step, dated, grouped by month, with today marked. */
export function Journey() {
  const t = useT()
  const l = useL()
  const { me, patch, toggleTask, addStep } = useApp()
  const { month, monthOf, fullDay, weekday } = useDates()
  const focus = useApp(s => s.planFocus)
  const focusPlan = useApp(s => s.focusPlan)
  const [filter, setFilter] = useState<Filter>(() => (FILTERS.includes(focus as Filter) ? focus as Filter : 'all'))
  useEffect(() => { if (focus) focusPlan(null) }, [focus, focusPlan])
  const [open, setOpen] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [due, setDue] = useState(() => ymd(new Date(Date.now() + 14 * 86_400_000)))

  const plan = useMemo(() => buildPlan(me), [me])
  const missed = useMemo(() => missedIntake(me), [me])
  const shown = plan.items.filter(x => filter === 'all' || x.stage === filter)
  const it = open ? plan.items.find(x => x.id === open) ?? null : null
  const spare = plan.haveWeeks - plan.needWeeks
  const tight = spare < 0
  const todayKey = ymd(new Date())

  // Group by the month each step is due, and find where today falls.
  const groups = useMemo(() => {
    const out: { key: string; items: Scheduled[] }[] = []
    for (const x of shown) {
      const k = monthKey(x.due)
      if (out.at(-1)?.key !== k) out.push({ key: k, items: [] })
      out.at(-1)!.items.push(x)
    }
    return out
  }, [shown])
  const firstFuture = shown.find(x => ymd(x.due) >= todayKey)?.id

  return (
    <Screen className="plan">
      <Rise as="header" className="page-h row">
        <div>
          <h1 className="title">{t('j.h')}</h1>
          <p className="lead">{t('j.p')}</p>
        </div>
        <Btn kind="ghost" className="hide-phone" id="add-step" onClick={() => setAdding(true)}><Icon name="plus" size={18} /> {t('plan.add')}</Btn>
      </Rise>

      <Rise className="plan-top">
        <button className="target" id="target" onClick={() => setPicking(true)}>
          <span className="target-ico"><Icon name="flag" size={26} stroke={1.6} /></span>
          <span className="target-t">
            <small>{t(me.profile.path === 'visit' ? 'plan.trip' : plan.chosen ? 'plan.target' : 'plan.realistic')}</small>
            <b>{tripDay(me.profile) ? fullDay(plan.target) : monthOf(plan.target)}</b>
            {intakeKey(me.profile.path, ymd(plan.target).slice(0, 7)) && <em>{t(intakeKey(me.profile.path, ymd(plan.target).slice(0, 7))!)}</em>}
          </span>
          <span className="link">{t('plan.change')} <Icon name="chevron-down" size={14} /></span>
        </button>
        {/* Before anything is done, point at the first step instead of counting zeros. */}
        {plan.done === 0
          ? (
            <div className="plan-progress first">
              <small>{t('plan.first')}</small>
              <b>{(() => { const f = plan.items.find(x => x.state !== 'done'); return f ? l(f.title) : '' })()}</b>
            </div>
          ) : (
            <div className="plan-progress">
              <div className="pp-row"><b>{plan.done}</b><span>{t(plan.done === 1 ? 'plan.doneword1' : 'plan.doneword')}</span></div>
              <Bar value={plan.total ? (plan.done / plan.total) * 100 : 0} />
            </div>
          )}
      </Rise>

      <Rise>
        {tight
          ? (
            <div className="notice warn" role="status">
              <Icon name="alert" size={18} />
              <p>{t('plan.tight', { n: plan.needWeeks, m: Math.max(0, plan.haveWeeks), x: month(plan.earliest) })}</p>
              <Btn kind="light" id="use-earliest" onClick={() => patch({ availableFrom: null })}>{t('plan.use', { x: month(plan.earliest, true) })}</Btn>
            </div>
          )
          : blockers(me.profile).length ? <RouteBlock />
          : spare < 4 ? (
            <div className="notice warn" role="status">
              <Icon name="clock" size={18} />
              <p>{spare === 0 ? t('plan.close0') : t('plan.close', { n: spare })}</p>
            </div>
          )
          : (
            <div className="notice ok" role="status">
              <Icon name="check" size={18} />
              <p>{t('plan.ontrack', { n: spare })}</p>
            </div>
          )}
      </Rise>

      <Rise className="filters" >
        <div className="chips scroll" role="tablist" aria-label={t('j.h')}>
          {FILTERS.filter(f => f === 'all' || f === 'custom' || plan.items.some(x => x.stage === f)).map(f => (
            <button key={f} role="tab" aria-selected={filter === f} className={`fchip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)} id={`filter-${f}`}>
              {f !== 'all' && <i className={`fdot ph-${f}`} />}{f === 'all' ? t('plan.all') : t(`ph.${f}`)}
            </button>
          ))}
        </div>
      </Rise>

      <Rise as="section" className="timeline">
        {groups.length === 0 && <p className="muted empty">{t('plan.empty')}</p>}
        {groups.map(g => (
          <div key={g.key} className="tl-month">
            {g.items[0].id === firstFuture && g.key > todayKey.slice(0, 7) && <div className="tl-today"><span>{t('plan.today')}</span></div>}
            <h3 className="tl-mh">{month(g.key)}</h3>
            <ol>
              <AnimatePresence initial={false}>
                {g.items.map(x => {
                  const done = x.state === 'done'
                  return (
                    <motion.li key={x.id} layout="position" className={`tl-item st-${x.state} ph-${x.stage}`}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      {x.id === firstFuture && !(g.items[0].id === x.id && g.key > todayKey.slice(0, 7)) && <div className="tl-today"><span>{t('plan.today')}</span></div>}
                      <div className="tl-date">
                        <small>{weekday(x.due)}</small>
                        <b>{x.due.getUTCDate()}</b>
                      </div>
                      <div className="tl-rail"><i /></div>
                      <div className="tl-card">
                        <button className="tl-main" onClick={() => setOpen(x.id)} id={`step-${x.id}`}>
                          <Tile icon={stepIcon(x)} size={36} hue="inherit" />
                          <span className="tl-t">
                            <b>{l(x.title)}</b>
                            <small>
                              {t(`own.${x.owner}`)}
                              {!x.custom && <> · {t('plan.weeks', { n: Math.round((x.due.getTime() - x.start.getTime()) / 604_800_000) })}</>}
                            </small>
                          </span>
                          <StatePill state={x.state} />
                        </button>
                        <button className="prow-check" aria-label={t(done ? 'plan.unmark' : 'plan.mark')} aria-pressed={done} id={`task-${x.id}`}
                          onClick={() => { haptic(); toggleTask(x.id, !done) }}>
                          <Check on={done} size={24} />
                        </button>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
          </div>
        ))}
        <p className="muted small">{t('plan.estimate', { x: PLAN_CHECKED })}</p>
      </Rise>

      <button className="fab" aria-label={t('plan.add')} onClick={() => setAdding(true)}><Icon name="plus" size={24} /></button>

      <StepSheet it={it} onClose={() => setOpen(null)} />

      <Sheet open={picking} onClose={() => setPicking(false)} label={t('plan.target')}>
        <small className="eyebrow">{t(me.profile.path === 'visit' ? 'plan.trip' : 'plan.target')}</small>
        {me.profile.path === 'visit' ? <>
          <h2 className="sheet-h">{t('q.when')}</h2>
          <TripCalendar me={me} value={ymd(plan.target)}
            onPick={d => { haptic(); patch({ availableFrom: d.slice(0, 7), travelDate: d }); setPicking(false) }} />
        </> : <>
        <h2 className="sheet-h">{t('plan.options.h')}</h2>
        <p className="sheet-body">{t('plan.options.p', { n: plan.needWeeks })}</p>
        {missed && <p className="notice-line"><Icon name="info" size={16} /> {t('plan.missed', { x: month(missed) })}</p>}
        <div className="intakes" role="radiogroup">
          {plan.options.map((m, k) => {
            const on = ymd(plan.target).slice(0, 7) === m
            const name = intakeKey(me.profile.path, m)
            return (
              <button key={m} id={`intake-${m}`} role="radio" aria-checked={on} className={`opt ${on ? 'on' : ''}`}
                onClick={() => { haptic(); patch({ availableFrom: k === 0 ? null : m }); setPicking(false) }}>
                <span className="opt-t"><b>{month(m)}</b>{name && <small>{t(name)}</small>}</span>
                {k === 0 && <span className="pill pill-ok">{t('plan.soonest')}</span>}
                <Check on={on} size={22} />
              </button>
            )
          })}
        </div>
        </>}
      </Sheet>

      <Sheet open={adding} onClose={() => setAdding(false)} label={t('plan.add')}>
        <h2 className="sheet-h">{t('plan.add')}</h2>
        <form className="form" onSubmit={e => {
          e.preventDefault()
          if (!title.trim()) return
          addStep(title.trim(), due); setTitle(''); setAdding(false); setFilter('all')
        }}>
          <label className="field"><span>{t('plan.add.title')}</span>
            <input id="new-step" className="input" value={title} onChange={e => setTitle(e.target.value)} autoFocus />
          </label>
          <label className="field"><span>{t('plan.add.date')}</span>
            <input id="new-date" className="input" type="date" value={due} min={todayKey} onChange={e => setDue(e.target.value)} />
          </label>
          <Btn type="submit" id="save-step" disabled={!title.trim()}>{t('plan.add.save')}</Btn>
        </form>
      </Sheet>
    </Screen>
  )
}
