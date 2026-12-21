import { withStart } from '../domain/plan'
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { useApp, useT } from '../store'
import { Bar, Btn, Ring, Rise, Screen, Sheet, list } from '../ui/kit'
import { Icon, Tile, benchHue } from '../ui/icons'
import { haptic } from '../ui/motion'
import { Breakdown, listingIcon } from './shared'
import { match } from '../domain/match'
import { LISTINGS } from '../domain/listings'
import { PATHWAYS, type Pathway } from '../domain/pathways'
import type { Listing } from '../domain/types'

type Decision = 'interested' | 'passed'

/** Other ways to Germany, scored against the same profile, with a way to switch. */
function Alternatives() {
  const t = useT()
  const { me, switchPath, go } = useApp()
  const [open, setOpen] = useState<Pathway | null>(null)
  const others = PATHWAYS.filter(p => p.path !== me.profile.path)
    .map(p => ({ p, r: match(p.reqs, withStart(me), me.docs) }))
    .sort((a, b) => b.r.factor - a.r.factor)
  return (
    <Rise as="section" className="panel alts">
      <h2>{t('match.alt.h')}</h2>
      <p className="muted small">{t('match.alt.p')}</p>
      <ul className="routes-list">
        {others.map(({ p, r }) => (
          <li key={p.id} className={`hue-${benchHue(p.id)}`}><button id={`alt-${p.id}`} onClick={() => setOpen(p)}>
            <span><i className="rdot" />{t(p.labelKey)}</span><b>{r.factor}%</b><Bar value={r.factor} />
          </button></li>
        ))}
      </ul>
      <Sheet open={!!open} onClose={() => setOpen(null)} label={t('match.alt.h')}>
        {open && <>
          <small className="eyebrow">{t('home.factor')}</small>
          <h2 className="sheet-h">{t(open.labelKey)}</h2>
          <Breakdown result={match(open.reqs, withStart(me), me.docs)} />
          <p className="muted small">{t('match.alt.note')}</p>
          <Btn id="alt-switch" onClick={() => { haptic([10, 40, 14]); switchPath(open.path); setOpen(null); go('wizard') }}>
            {t('match.alt.switch')} <Icon name="arrow-right" size={18} />
          </Btn>
        </>}
      </Sheet>
    </Rise>
  )
}

/** One match as a card. Drag right for interested, left to pass, or use the buttons or arrow keys. */
function SwipeCard({ l, onDecide, depth }: { l: Listing; onDecide: (d: Decision) => void; depth: number }) {
  const t = useT()
  const me = useApp(s => s.me)
  const lang = useApp(s => s.lang) ?? 'en'
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-260, 260], [-4, 4])
  const yes = useTransform(x, [24, 130], [0, 1])
  const no = useTransform(x, [-130, -24], [1, 0])
  const r = match(l.reqs, withStart(me), me.docs)
  const top = depth === 0

  const fling = (d: Decision) => {
    haptic(d === 'interested' ? [10, 40, 14] : 8)
    animate(x, (d === 'interested' ? 1 : -1) * (window.innerWidth + 340), { duration: 0.32, ease: [0.4, 0, 0.2, 1], onComplete: () => onDecide(d) })
  }
  useEffect(() => {
    if (!top) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') fling('interested')
      if (e.key === 'ArrowLeft') fling('passed')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <motion.article className={`mcard ${top ? 'top' : ''}`} style={{ x, rotate, zIndex: 5 - depth }}
      initial={{ y: 30, opacity: 0, scale: 0.98 }}
      animate={{ y: depth * 12, scale: 1 - depth * 0.035, opacity: depth > 2 ? 0 : 1 }}
      exit={{ opacity: 0, transition: { duration: 0.01 } }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      drag={top ? 'x' : false} dragSnapToOrigin dragElastic={0.7}
      onDragEnd={(_: unknown, i: PanInfo) => {
        if (i.offset.x > 110 || i.velocity.x > 700) fling('interested')
        else if (i.offset.x < -110 || i.velocity.x < -700) fling('passed')
      }}>
      <header className="mcard-head">
        <Tile icon={listingIcon(l)} size={54} />
        <div className="mcard-t">
          <h2>{l.title[lang]}</h2>
          <p>{l.org}</p>
        </div>
        {top && <Ring value={r.factor} size={64} label={t('home.factor')} />}
      </header>
      <div className="chips">
        <span className="chip"><Icon name="target" size={14} /> {l.city}</span>
        <span className="chip"><Icon name="euro" size={14} /> {l.facts[lang]}</span>
      </div>
      <div className="mscroll">{top && <Breakdown result={r} />}</div>
      {top && (
        <footer>
          <Btn kind="ghost" id="pass" onClick={() => fling('passed')}><Icon name="x" size={18} /> {t('match.no')}</Btn>
          <Btn id="yes" onClick={() => fling('interested')}><Icon name="heart" size={18} /> {t('match.yes')}</Btn>
        </footer>
      )}
      <motion.span className="stamp yes" style={{ opacity: yes }}>{t('match.yes')}</motion.span>
      <motion.span className="stamp no" style={{ opacity: no }}>{t('match.no')}</motion.span>
    </motion.article>
  )
}

function Empty({ icon, h, p, children }: { icon: string; h: string; p: string; children?: ReactNode }) {
  return (
    <Screen className="narrow centered">
      <Rise className="empty-state">
        <Tile icon={icon} size={72} className="empty-ico" />
        <h1 className="title">{h}</h1>
        <p className="lead">{p}</p>
        {children}
      </Rise>
    </Screen>
  )
}

export function Matches() {
  const t = useT()
  const { me, decide, choose, go, lang, undecide, redecideAll } = useApp()
  const released = me.releases.map(r => ({ ...r, l: LISTINGS.find(x => x.id === r.listingId) })).filter(r => r.l) as ({ l: Listing; listingId: string })[]
  const pending = released.filter(r => !me.decisions[r.listingId])
  const liked = released.filter(r => me.decisions[r.listingId] === 'interested')
  const locked = me.status !== 'approved'
  // Cards are decided in order, so the one to bring back is the last decided one.
  const last = [...released].reverse().find(r => me.decisions[r.listingId])
  const back = () => { if (last) { haptic(6); undecide(last.listingId) } }

  if (locked) {
    return (
      <Empty icon="lock" h={t('match.locked.h')} p={t('home.locked')}>
        <Btn onClick={() => go('docs')}>{t('next.profile')} <Icon name="arrow-right" size={18} /></Btn>
      </Empty>
    )
  }

  if (pending.length > 0) {
    return (
      <Screen className="narrow deck-screen">
        <Rise as="header" className="page-h row">
          <h1 className="title">{t('match.h')}</h1>
          <span className="deck-nav">
            <button className="deck-back" id="deck-back" onClick={back} disabled={!last}><Icon name="arrow-left" size={16} /> {t('match.back')}</button>
            <span className="count">{t('match.left', { n: released.length - pending.length + 1, m: released.length })}</span>
          </span>
        </Rise>
        <div className="deck">
          <AnimatePresence>
            {pending.slice(0, 3).reverse().map(r => (
              <SwipeCard key={r.listingId} l={r.l} depth={pending.indexOf(r)} onDecide={d => decide(r.listingId, d)} />
            ))}
          </AnimatePresence>
        </div>
        <Alternatives />
      </Screen>
    )
  }

  if (me.chosen) {
    const c = released.find(r => r.listingId === me.chosen)
    return (
      <Empty icon={c ? listingIcon(c.l) : 'spark'} h={c?.l.title[lang ?? 'en'] ?? ''} p={`${c?.l.org} · ${c?.l.city}`}>
        <small className="eyebrow">{t('match.chosen')}</small>
        <Btn onClick={() => go('journey')}>{t('nav.journey')} <Icon name="arrow-right" size={18} /></Btn>
        <button className="link quiet" id="change-choice" onClick={() => choose(undefined)}>{t('match.change')}</button>
        <Alternatives />
      </Empty>
    )
  }

  if (liked.length === 0) return <Empty icon="search" h={t('match.h')} p={t('match.none')}>
    <button className="link quiet" id="deck-again" onClick={() => redecideAll()}>{t('match.again')}</button>
    <Alternatives />
  </Empty>

  return (
    <Screen className="narrow picks">
      <Rise as="header" className="page-h">
        <h1 className="title">{t('match.pick.h')}</h1>
        <p className="lead">{t('match.pick.p')}</p>
      </Rise>
      <motion.ul className="cards" variants={list}>
        {liked.map(r => (
          <Rise key={r.listingId}>
            <li className="pick">
              <Tile icon={listingIcon(r.l)} size={48} />
              <div className="pick-t">
                <h2>{r.l.title[lang ?? 'en']}</h2>
                <p className="muted small">{r.l.org} · {r.l.city}</p>
              </div>
              <Ring value={match(r.l.reqs, withStart(me), me.docs).factor} size={52} label={t('home.factor')} />
              <Btn id={`pick-${r.listingId}`} onClick={() => { haptic([10, 40, 14]); choose(r.listingId); go('journey') }}>
                {t('match.pick')} <Icon name="arrow-right" size={18} />
              </Btn>
            </li>
          </Rise>
        ))}
      </motion.ul>
      <div className="pick-foot">
        <button className="link quiet" id="deck-undo" onClick={back}><Icon name="arrow-left" size={14} /> {t('match.back')}</button>
        <button className="link quiet" id="deck-again" onClick={() => { haptic(6); redecideAll() }}>{t('match.again')}</button>
      </div>
      <Alternatives />
    </Screen>
  )
}
