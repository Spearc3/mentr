import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useApp, useT } from '../store'
import { Btn, Screen } from '../ui/kit'
import { Hero, Scene } from '../ui/art'
import { useAmbient } from '../ui/World'
import { spring } from '../ui/motion'

/** The advisor is shown as a place to talk, never as a face. */
export function Chat() {
  const t = useT()
  const { me, send } = useApp()
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useAmbient('p-advisor')
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [me.messages.length])

  return (
    <Screen className="chat">
      <div className="chat-grid">
        <aside className="chat-side">
          <Hero id="p-advisor" tall="(min-width: 900px)" tallSizes="320px" sizes="(max-width: 600px) 80vw, 100vw" eager />
          <div className="chat-side-t"><h2>Nadee</h2><p>{t('chat.h')}</p></div>
        </aside>

        <div className="chat-main">
          <header className="chat-head">
            <span className="avatar"><Scene id="p-advisor" sizes="64px" eager /></span>
            <div><h1 className="title">{t('chat.h')}</h1><small className="muted">Nadee</small></div>
          </header>

          <div className="bubbles">
            <motion.div className="bubble them" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.25 }}>
              {t('chat.first')}
            </motion.div>
            {me.messages.map((m, i) => (
              <motion.div key={i} className={`bubble ${m.from === 'me' ? 'mine' : 'them'}`}
                initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}>
                {m.text}
              </motion.div>
            ))}
            <div ref={end} />
          </div>

          <form className="composer" onSubmit={e => { e.preventDefault(); if (text.trim()) { send(text.trim()); setText('') } }}>
            <input id="chat-input" className="input" value={text} placeholder={t('chat.ph')} aria-label={t('chat.ph')} onChange={e => setText(e.target.value)} />
            <Btn type="submit">{t('chat.send')}</Btn>
          </form>
        </div>
      </div>
    </Screen>
  )
}
