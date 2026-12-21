import { motion } from 'motion/react'
import { useEffect } from 'react'
import { useApp, useT } from '../store'
import { Btn, Rise, Screen } from '../ui/kit'
import { Scene } from '../ui/art'
import { Icon } from '../ui/icons'
import { EASE, haptic } from '../ui/motion'

/** The end of the road. */
export function Ready() {
  const t = useT()
  const go = useApp(s => s.go)
  useEffect(() => { haptic([16, 80, 16, 80, 28]) }, [])

  return (
    <div className="welcome ready">
      <div className="welcome-art">
        <Scene id="ready" className="toned" tall="(min-width: 900px)" tallSizes="50vw" sizes="100vw" eager />
        <div className="welcome-top"><span className="wordmark">Mentr</span></div>
      </div>
      <Screen className="welcome-body">
        <Rise>
          <div className="seal">
            <svg viewBox="0 0 72 72" aria-hidden="true">
              <circle cx="36" cy="36" r="33" className="seal-track" />
              <motion.circle cx="36" cy="36" r="33" className="seal-ring" transform="rotate(-90 36 36)"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, delay: 0.3, ease: EASE }} />
            </svg>
            <Icon name="flag" size={26} />
          </div>
        </Rise>
        <Rise><h1 className="display">{t('ready.h')}</h1></Rise>
        <Rise><p className="lead">{t('ready.p')}</p></Rise>
        <Rise className="panel">
          <h2>{t('ready.q')}</h2>
          <p className="muted">{t('ready.q.d')}</p>
        </Rise>
        <Rise><Btn id="ready-plan" onClick={() => go('journey')}>{t('ready.btn')} <Icon name="arrow-right" size={18} /></Btn></Rise>
      </Screen>
    </div>
  )
}
