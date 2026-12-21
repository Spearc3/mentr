import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useApp, useT } from '../store'
import { Btn, Rise, list } from '../ui/kit'
import { Scene } from '../ui/art'
import { Icon } from '../ui/icons'
import { EASE, haptic } from '../ui/motion'
import { STAGES, arrival, currentStage, type StageId } from '../domain/journey'

/** Where "Continue" leads once a new stage has been shown. */
const ONWARD: Partial<Record<StageId, string>> = {
  matches: 'matches', apply: 'journey', visa: 'journey', prepare: 'journey', arrive: 'journey',
}

/** Reaching a new stage gets one quiet full-screen moment, then gets out of the way. */
export function Gate() {
  const t = useT()
  const { me, seen, markSeen, go, screen } = useApp()
  const stage = currentStage(me)
  const due = arrival(seen, stage)
  const at = STAGES.indexOf(stage)
  const was = STAGES.indexOf(seen)
  const dialog = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (at < was) markSeen(stage)
    else if (stage === 'ready' && seen !== 'ready') { markSeen('ready'); go('ready') }
  }, [at, was, stage, seen, markSeen, go])

  const onward = () => {
    if (!due) return
    markSeen(due)
    const to = ONWARD[due]
    if (to && to !== screen) go(to)
  }

  useEffect(() => {
    if (!due) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || (e.key === 'Enter' && document.activeElement === dialog.current)) onward()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!due) return
    haptic([14, 70, 20])
    dialog.current?.focus({ preventScroll: true })
  }, [due])

  return (
    <AnimatePresence>
      {due && (
        <motion.div key={due} ref={dialog} tabIndex={-1} className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
          <Scene id={due} className="toned" tall="(orientation: portrait)" tallSizes="100vw" sizes="100vw" eager />
          <div className="gate-shade" />
          <motion.div className="gate-body" variants={list} initial="hidden" animate="show">
            <Rise>
              <div className="gate-steps" aria-hidden="true">
                {STAGES.map((s, i) => <i key={s} className={i < at ? 'past' : i === at ? 'now' : ''} />)}
              </div>
            </Rise>
            <Rise>
              <p className="gate-prev"><Icon name="check" size={14} /> {t('gate.prev', { x: t(`stage.${STAGES[Math.max(0, at - 1)]}`) })}</p>
            </Rise>
            <Rise><small className="gate-n">{t('stage.n', { n: at + 1, m: STAGES.length })}</small></Rise>
            <Rise><h1 id="gate-title" className="display">{t(`stage.${due}`)}</h1></Rise>
            <Rise><p className="lead">{t(`stage.d.${due}`)}</p></Rise>
            <Rise>
              <Btn id="gate-go" kind="light" onClick={onward}>{due === 'matches' ? t('gate.matches') : t('wiz.next')} <Icon name="arrow-right" size={18} /></Btn>
            </Rise>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
