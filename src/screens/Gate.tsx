import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useApp, useT } from '../store'
import { Btn, Rise, list } from '../ui/kit'
import { Scene } from '../ui/art'
import { Icon } from '../ui/icons'
import { EASE, haptic } from '../ui/motion'
import { STAGES as ALL_STAGES, arrival, currentStage, stagesFor, type StageId } from '../domain/journey'

/** Where "Continue" leads once a new stage has been shown. */
const ONWARD: Partial<Record<StageId, string>> = {
  matches: 'matches', apply: 'journey', visa: 'journey', prepare: 'journey', arrive: 'journey',
}

/**
 * One full-screen page per stage. It appears once when a new stage is reached, and
 * any time from Home as a stage browser: swipe, arrow keys, the arrows or the step
 * bars move back and forth through every stage, done or still to come.
 */
export function Gate() {
  const t = useT()
  const { me, seen, markSeen, go, screen, browse, setBrowse, focusPlan } = useApp()
  const stage = currentStage(me)
  const STAGES = stagesFor(me)
  const due = arrival(seen, stage)
  const shown = browse ?? due
  const now = STAGES.indexOf(stage)
  const at = shown ? STAGES.indexOf(shown) : 0
  // The last stage shown, counted along this route's own stages.
  const was = Math.max(0, STAGES.filter(x => ALL_STAGES.indexOf(x) <= ALL_STAGES.indexOf(seen)).length - 1)
  const dialog = useRef<HTMLDivElement>(null)
  const [dir, setDir] = useState(1)

  useEffect(() => {
    if (now < was) markSeen(stage)
    else if (stage === 'ready' && seen !== 'ready') { markSeen('ready'); go('ready') }
  }, [now, was, stage, seen, markSeen, go])

  const close = () => {
    if (due) markSeen(due)
    setBrowse(null)
  }
  const to = (i: number) => {
    if (i < 0 || i >= STAGES.length || i === at) return
    haptic(6)
    setDir(i > at ? 1 : -1)
    if (due) markSeen(due)
    setBrowse(STAGES[i])
  }

  // The main button: carry on from where you are, look back, or look ahead.
  const action = (): { label: string; run: () => void } => {
    if (!shown) return { label: '', run: close }
    if (shown === stage) {
      if (shown === 'profile') return { label: t('next.profile'), run: () => { close(); go(me.status === 'draft' ? 'wizard' : 'docs') } }
      if (shown === 'matches') return { label: t('gate.matches'), run: () => { close(); go('matches') } }
      return { label: t('wiz.next'), run: () => { close(); const o = ONWARD[shown]; if (o && o !== screen) go(o) } }
    }
    if (shown === 'profile') return { label: t('gate.profile'), run: () => { close(); go('docs') } }
    if (shown === 'matches') return { label: t('gate.matches'), run: () => { close(); go('matches') } }
    if (shown === 'ready') return { label: t('gate.steps'), run: () => { close(); go('journey') } }
    return { label: t('gate.steps'), run: () => { close(); focusPlan(shown); go('journey') } }
  }
  const main = action()

  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') to(at + 1)
      else if (e.key === 'ArrowLeft') to(at - 1)
      else if (e.key === 'Enter' && document.activeElement === dialog.current) main.run()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!due || browse) return
    haptic([14, 70, 20])
  }, [due, browse])
  useEffect(() => { if (shown) dialog.current?.focus({ preventScroll: true }) }, [shown])

  const onDragEnd = (_: unknown, i: PanInfo) => {
    if (i.offset.x < -70 || i.velocity.x < -500) to(at + 1)
    else if (i.offset.x > 70 || i.velocity.x > 500) to(at - 1)
  }
  const status = at < now ? 'done' : at === now ? 'here' : 'later'

  return (
    <AnimatePresence>
      {shown && (
        <motion.div key="gate" ref={dialog} tabIndex={-1} className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={shown} className="gate-scene" custom={dir}
              initial={{ opacity: 0, x: `${dir * 6}%` }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: `${dir * -6}%` }}
              transition={{ duration: 0.45, ease: EASE }}>
              <Scene id={shown} className="toned" tall="(orientation: portrait)" tallSizes="100vw" sizes="100vw" eager />
            </motion.div>
          </AnimatePresence>
          <div className="gate-shade" />
          <button className="gate-close" id="gate-close" onClick={close} aria-label={t('gate.close')}><Icon name="x" size={20} /></button>

          <motion.div className="gate-body" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} onDragEnd={onDragEnd}
            variants={list} initial="hidden" animate="show">
            <Rise>
              {/* Moving between stages: chevrons beside the step bars, apart from the action below. */}
              <div className="gate-nav">
                <button className="gate-arrow" id="gate-prev" onClick={() => to(at - 1)} disabled={at === 0} aria-label={t('gate.prevstage')}><Icon name="chevron-left" size={18} /></button>
                <div className="gate-steps" role="tablist" aria-label={t('stage.n', { n: at + 1, m: STAGES.length })}>
                  {STAGES.map((s, i) => (
                    <button key={s} role="tab" aria-selected={i === at} aria-label={t(`stage.${s}`)} id={`stage-${s}`}
                      className={`${i < now ? 'past' : ''} ${i === now ? 'here' : ''} ${i === at ? 'now' : ''}`} onClick={() => to(i)}><i /></button>
                  ))}
                </div>
                <button className="gate-arrow" id="gate-next" onClick={() => to(at + 1)} disabled={at === STAGES.length - 1} aria-label={t('gate.nextstage')}><Icon name="chevron-right" size={18} /></button>
              </div>
            </Rise>
            <motion.div key={shown} className="gate-copy" initial={{ opacity: 0, x: dir * 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              <p className={`gate-status ${status}`}>
                {status === 'done' && <Icon name="check" size={14} />}
                {status === 'here' && <i className="dot-live" />}
                {t(`gate.${status}`)} · {t('stage.n', { n: at + 1, m: STAGES.length })}
              </p>
              <h1 id="gate-title" className="display">{t(`stage.${shown}`)}</h1>
              <p className="lead">{t(`stage.d.${shown}`)}</p>
            </motion.div>
            <Rise>
              <div className="gate-actions">
                <Btn id="gate-go" kind="light" onClick={main.run}>{main.label} <Icon name="arrow-right" size={18} /></Btn>
              </div>
            </Rise>
            <Rise><small className="gate-hint">{t('gate.hint')}</small></Rise>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
