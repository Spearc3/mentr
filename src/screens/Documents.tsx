import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { docsDone, useApp, useT } from '../store'
import { Bar, Btn, IconBtn, Pill, Rise, Screen, list } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { haptic } from '../ui/motion'
import { requiredDocs } from '../domain/match'
import type { DocId } from '../domain/types'

export function Documents() {
  const t = useT()
  const { me, setDoc, go } = useApp()
  const need = requiredDocs(me.profile)
  const { done } = docsDone(me)
  const ready = done === need.length && !need.some(id => me.docs[id]?.status === 'rejected')
  const editable = true
  const input = useRef<HTMLInputElement>(null)
  const [target, setTarget] = useState<DocId | null>(null)

  return (
    <Screen className="narrow docs">
      <Rise className="topbar">
        <IconBtn name="chevron-left" label={t('wiz.back')} onClick={() => go('home')} />
      </Rise>
      <Rise as="header" className="page-h">
        <h1 className="title">{t('docs.h')}</h1>
        <p className="lead">{t('docs.p')}</p>
      </Rise>

      <Rise className="docs-progress">
        <span>{done === 0 ? t('docs.toadd', { m: need.length }) : t('docs.count', { n: done, m: need.length })}</span>
        <Bar value={need.length ? (done / need.length) * 100 : 0} />
      </Rise>

      <input ref={input} id="doc-file" type="file" accept="image/*,application/pdf" hidden onChange={e => {
        const f = e.target.files?.[0]
        if (f && target) { setDoc(target, f.name); haptic([8, 40, 12]) }
        e.target.value = ''
      }} />

      <motion.ul className="doclist" variants={list}>
        {need.map(id => {
          const d = me.docs[id]
          const status = d?.status ?? 'missing'
          return (
            <Rise key={id}>
              <li className={`doc ${status}`}>
                <Tile icon={`doc-${id}`} size={42} />
                <div className="doc-t">
                  <b>{t(`doc.${id}`)}</b>
                  <small>{d?.note ?? d?.fileName ?? t(`status.${status}`)}</small>
                </div>
                {editable && status !== 'verified'
                  ? (
                    <button id={`doc-${id}`} className={`doc-btn ${d?.fileName ? 'has' : ''}`} onClick={() => { setTarget(id); input.current?.click() }}>
                      {d?.fileName ? <><Icon name="check" size={14} /> {t('docs.replace')}</> : <><Icon name="plus" size={14} /> {t('docs.add')}</>}
                    </button>
                  )
                  : <Pill tone={status === 'verified' || status === 'uploaded' ? 'ok' : status === 'rejected' ? 'bad' : 'plain'}>{t(`status.${status}`)}</Pill>}
              </li>
            </Rise>
          )
        })}
      </motion.ul>

      <Rise className="docs-send">
        {ready && <p className="notice ok"><Icon name="check" size={18} /> {t('docs.ready')}</p>}
        <p className="muted small center">{t('docs.demo')}</p>
      </Rise>
    </Screen>
  )
}
