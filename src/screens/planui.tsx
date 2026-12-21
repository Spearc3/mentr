import { motion } from 'motion/react'
import { useApp, useL, useT } from '../store'
import { Btn, Check, Pill, Sheet } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { haptic } from '../ui/motion'
import { PLAN_CHECKED, type Scheduled, type StepState } from '../domain/plan'
import { useDates } from './shared'

export const STAGE_ICON: Record<Scheduled['stage'], string> = {
  profile: 's-profile', apply: 's-apply', visa: 's-visa', prepare: 's-prepare', arrive: 's-arrive', custom: 's-custom',
}

/** Every kind of task has its own symbol; the phase still shows in its colour. */
const STEP_ICON: Record<string, string> = {
  access: 'key', admission: 'cap', appointment: 'calendar', bank: 'bank', blocked: 'lock', booking: 'ticket',
  contract: 'pen', cv: 'cv', decision: 'stamp', eligible: 'badge', enrol: 'book', fasttrack: 'bolt',
  flight: 'plane', gap: 'clock', german: 'language', home: 'home', insure: 'shield', interview: 'chat',
  jobs: 'briefcase', lang: 'cert', originals: 'layers', papers: 'file', permit: 'card', places: 'search',
  portal: 'upload', recognition: 'scale', register: 'pin', shortlist: 'list', slbfe: 'flag', start: 'sun',
  uniassist: 'send',
  civil: 'cert', sponsor: 'family', docs: 'file', host: 'family', itinerary: 'globe', pack: 'bag', return: 'home',
}
/** Steps where the applicant fills in a visa application. */
const FORM_STEPS = new Set(['portal', 'booking', 'appointment'])
export const stepIcon = (it: { id: string; stage: Scheduled['stage'] }) => STEP_ICON[it.id] ?? STAGE_ICON[it.stage]

const TONE: Record<StepState, 'ok' | 'bad' | 'info' | 'warn' | 'plain'> = {
  done: 'ok', overdue: 'bad', now: 'info', next: 'warn', later: 'plain',
}

export const StatePill = ({ state }: { state: StepState }) => {
  const t = useT()
  return <Pill tone={TONE[state]}>{t(`st.${state}`)}</Pill>
}

/** One step of the plan as a row: what, who, by when, and its state. */
export function PlanRow({ it, onOpen, compact = false }: { it: Scheduled; onOpen: () => void; compact?: boolean }) {
  const t = useT()
  const l = useL()
  const { day } = useDates()
  const toggle = useApp(s => s.toggleTask)
  const done = it.state === 'done'
  return (
    <motion.li layout="position" className={`prow st-${it.state} ph-${it.stage}`}>
      <button className="prow-main" onClick={onOpen} id={`step-${it.id}`}>
        <Tile icon={stepIcon(it)} size={40} hue="inherit" />
        <span className="prow-t">
          <b>{l(it.title)}</b>
          <small>{t(`own.${it.owner}`)} · {t('plan.by', { x: day(it.due) })}</small>
        </span>
        {!compact || it.state !== 'later' ? <StatePill state={it.state} /> : null}
      </button>
      <button className="prow-check" aria-label={t(done ? 'plan.unmark' : 'plan.mark')} aria-pressed={done}
        id={`task-${it.id}`} onClick={() => { haptic(); toggle(it.id, !done) }}>
        <Check on={done} size={24} />
      </button>
    </motion.li>
  )
}

/** Everything about one step: why, when, where it comes from. */
export function StepSheet({ it, onClose }: { it: Scheduled | null; onClose: () => void }) {
  const t = useT()
  const l = useL()
  const { day } = useDates()
  const toggle = useApp(s => s.toggleTask)
  const remove = useApp(s => s.removeStep)
  const go = useApp(s => s.go)
  const done = it?.state === 'done'
  return (
    <Sheet open={!!it} onClose={onClose} label={it ? l(it.title) : undefined}>
      {it && <>
        <div className="sheet-head">
          <span className={`ph-${it.stage}`}><Tile icon={stepIcon(it)} size={52} hue="inherit" /></span>
          <div>
            <small className="eyebrow">{t(`ph.${it.stage}`)}</small>
            <h2 className="sheet-h">{l(it.title)}</h2>
          </div>
        </div>
        <div className="chips">
          <span className="chip"><Icon name={`own-${it.owner}`} size={14} /> {t(`own.${it.owner}`)}</span>
          <span className="chip"><Icon name="calendar" size={14} />
            {it.start.getTime() === it.due.getTime() ? day(it.due) : t('plan.when', { a: day(it.start), b: day(it.due) })}
          </span>
          <StatePill state={it.state} />
        </div>
        {it.body && <p className="sheet-body">{l(it.body)}</p>}
        {it.src && (
          <p className="source"><Icon name="check" size={16} /><span><small>{t('plan.source')}</small>{it.src.name}</span></p>
        )}
        {!it.custom && <p className="muted small">{t('plan.estimate', { x: PLAN_CHECKED })}</p>}
        {FORM_STEPS.has(it.id) && (
          <Btn kind="ghost" id="open-forms" onClick={() => { onClose(); go('forms') }}><Icon name="form" size={18} /> {t('forms.open')}</Btn>
        )}
        {(it.id === 'german' || it.id === 'lang') && (
          <Btn kind="ghost" id="open-course" onClick={() => { onClose(); go('course') }}><Icon name="course" size={18} /> {t('course.open')}</Btn>
        )}
        <div className="sheet-actions">
          <Btn id="step-toggle" kind={done ? 'ghost' : 'primary'} onClick={() => { haptic(); toggle(it.id, !done); onClose() }}>
            <Icon name={done ? 'refresh' : 'check'} size={18} /> {t(done ? 'plan.unmark' : 'plan.mark')}
          </Btn>
          {it.custom && <Btn kind="quiet" onClick={() => { remove(it.id); onClose() }}><Icon name="trash" size={16} /> {t('plan.remove')}</Btn>}
        </div>
      </>}
    </Sheet>
  )
}
