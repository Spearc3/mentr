import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useApp, useT } from '../store'
import { Btn, Rise, Screen, Sheet, list } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { useWide } from './shared'
import { CHECKED, FACTS } from '../domain/facts'

const FACT_ICON: Record<string, string> = {
  blocked: 'euro', ausbildung: 'wrench', shortterm: 'sun', fees: 'info', anabin: 'cap',
  embassy: 'stamp', goethe: 'language', bluecard: 'briefcase', slbfe: 'plane', family: 'family', schengen: 'globe',
}

/** Which routes each entry matters to; entries for the user's route come first. */
const FACT_PATHS: Record<string, string[]> = {
  blocked: ['study'], anabin: ['study'], ausbildung: ['ausbildung'], shortterm: ['seasonal'], bluecard: ['job'],
  fees: ['ausbildung', 'job'], slbfe: ['ausbildung', 'job', 'seasonal'], embassy: ['study', 'ausbildung', 'job', 'seasonal', 'family'],
  goethe: ['study', 'ausbildung', 'job', 'family'], family: ['family'], schengen: ['visit'],
}

function FactBody({ f }: { f: (typeof FACTS)[number] }) {
  const t = useT()
  const lang = useApp(s => s.lang) ?? 'en'
  return (
    <div className="fact-body">
      <Tile icon={FACT_ICON[f.id] ?? 'info'} size={52} />
      <h2>{f.title[lang]}</h2>
      <p>{f.body[lang]}</p>
      <p className="source"><Icon name="check" size={16} /><span><small>{t('guide.src')}</small>{f.source}</span></p>
      <small className="muted">{t('guide.checked', { x: f.checked ?? CHECKED })}</small>
    </div>
  )
}

export function Guide() {
  const t = useT()
  const lang = useApp(s => s.lang) ?? 'en'
  const wide = useWide()
  const [open, setOpen] = useState<string | null>(null)
  const path = useApp(s => s.me.profile.path) ?? 'study'
  const mine = (id: string) => (FACT_PATHS[id] ?? []).includes(path)
  const facts = [...FACTS].sort((a, b) => Number(mine(b.id)) - Number(mine(a.id)))
  const shown = facts.find(f => f.id === open) ?? (wide ? facts[0] : null)

  return (
    <Screen className="guide">
      <Rise as="header" className="page-h">
        <h1 className="title">{t('guide.h')}</h1>
        <p className="lead">{t('guide.p')}</p>
      </Rise>

      <div className="guide-grid">
        <motion.ul className="flist" variants={list}>
          {facts.map(f => (
            <Rise key={f.id}>
              <li>
                <button id={`fact-${f.id}`} className={`fact ${shown?.id === f.id ? 'on' : ''}`} onClick={() => setOpen(f.id)}>
                  <Tile icon={FACT_ICON[f.id] ?? 'info'} size={40} />
                  <b>{f.title[lang]}</b>
                  <Icon name="chevron-right" size={16} className="fact-go" />
                </button>
              </li>
            </Rise>
          ))}
        </motion.ul>

        {wide && shown && (
          <Rise className="panel guide-detail">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={shown.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <FactBody f={shown} />
              </motion.div>
            </AnimatePresence>
          </Rise>
        )}
      </div>

      <Sheet open={!wide && !!shown} onClose={() => setOpen(null)}>
        {shown && <><FactBody f={shown} /><Btn kind="ghost" onClick={() => setOpen(null)}>{t('sheet.close.btn')}</Btn></>}
      </Sheet>
    </Screen>
  )
}
