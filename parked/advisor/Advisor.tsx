import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../store'
import { Btn, Ring } from '../ui/kit'
import { DOC_ART, Ico } from '../ui/art'
import { useAmbient } from '../ui/World'
import { rankListings, requiredDocs } from '../domain/match'
import { LISTINGS } from '../domain/listings'
import { currentStage } from '../domain/journey'
import type { Candidate, DocId } from '../domain/types'

const STATUS: Record<Candidate['status'], string> = {
  draft: 'Filling in', submitted: 'To review', changes: 'Waiting on candidate', approved: 'Approved',
}

/** The internal console stays English-only: it is staff tooling. */
export function Advisor() {
  const { me, others, update, go } = useApp()
  const all = useMemo(() => [me, ...others], [me, others])
  const [id, setId] = useState<string>(() => (all.find(c => c.status === 'submitted') ?? all[0]).id)
  const c = all.find(x => x.id === id) ?? all[0]
  const ranked = useMemo(() => rankListings(c, LISTINGS), [c])
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [reply, setReply] = useState('')
  useAmbient(null) // staff tooling sits outside the journey

  // The machine proposes eligible listings; a person decides.
  useEffect(() => {
    setPicked(Object.fromEntries(ranked.filter(r => r.result.eligible).slice(0, 3).map(r => [r.listing.id, true])))
    setNotes({})
  }, [id, ranked.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const need = c.profile.path ? requiredDocs(c.profile) : []
  const allVerified = need.length > 0 && need.every(d => c.docs[d]?.status === 'verified')
  const pickedIds = Object.keys(picked).filter(k => picked[k])

  const setDoc = (d: DocId, status: 'verified' | 'rejected') => update(c.id, x => ({
    ...x,
    docs: { ...x.docs, [d]: { ...x.docs[d], status, note: status === 'rejected' ? 'Please upload a clearer copy.' : undefined } },
  }))
  const requestChanges = () => update(c.id, x => ({ ...x, status: 'changes' }))
  const release = () => update(c.id, x => ({
    ...x, status: 'approved',
    releases: pickedIds.map(listingId => ({ listingId, note: notes[listingId] ?? '', at: new Date().toISOString() })),
  }))

  return (
    <div className="advisor">
      <aside>
        <div className="adv-brand"><b>Mentr</b><span>Advisor console</span></div>
        <ul>
          {all.map(x => (
            <li key={x.id}>
              <button id={`cand-${x.id}`} className={x.id === c.id ? 'on' : ''} onClick={() => setId(x.id)}>
                {x.id === c.id && <motion.i layoutId="adv-sel" />}
                <b>{x.profile.name || 'New applicant'}{x.id === 'me' ? ' (you, demo)' : ''}</b>
                <small>{STATUS[x.status]} · {x.profile.path ?? 'no route yet'}</small>
              </button>
            </li>
          ))}
        </ul>
        <button id="exit-advisor" className="link" onClick={() => go(me.profile.path ? 'home' : 'welcome')}>Back to candidate app</button>
      </aside>

      <AnimatePresence mode="wait">
        <motion.section key={c.id} className="adv-main" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <header>
            <h1>{c.profile.name || 'New applicant'}</h1>
            <span className={`pill ${c.status}`}>{STATUS[c.status]}</span>
            <p className="muted small">{[c.profile.path, c.profile.field, c.profile.edu, c.profile.german && `German ${c.profile.german}`, c.profile.english && `English ${c.profile.english}`, c.profile.availableFrom && `from ${c.profile.availableFrom}`].filter(Boolean).join(' · ') || 'No profile data yet'}</p>
          </header>

          <div className="adv-grid">
            <div className="panel">
              <h2>Documents</h2>
              {need.length === 0 && <p className="muted small">Nothing submitted yet.</p>}
              <ul className="adv-docs">
                {need.map(d => {
                  const doc = c.docs[d]
                  return (
                    <li key={d}>
                      <Ico name={`d-${DOC_ART[d]}`} size={26} />
                      <div><b>{d}</b><small>{doc?.fileName ?? 'missing'}</small></div>
                      {doc?.status === 'verified' && <em className="verified">Verified</em>}
                      {doc?.status === 'rejected' && <em className="rejected">Rejected</em>}
                      {doc?.status === 'uploaded' && <span className="adv-acts">
                        <button id={`verify-${d}`} className="chip" onClick={() => setDoc(d, 'verified')}>Verify</button>
                        <button className="chip quiet" onClick={() => setDoc(d, 'rejected')}>Reject</button>
                      </span>}
                    </li>
                  )
                })}
              </ul>
              <p className="muted small">Check school and degree certificates against anabin by hand, and record the outcome. Do not copy anabin entries into this system.</p>
              {c.status === 'submitted' && <Btn kind="ghost" onClick={requestChanges}>Ask for changes</Btn>}
            </div>

            <div className="panel">
              <h2>Suggested matches</h2>
              <p className="muted small">Ranked automatically. Nothing reaches the candidate until you send it.</p>
              <ul className="adv-matches">
                {ranked.map(({ listing: l, result: r }) => (
                  <li key={l.id}>
                    <label>
                      <input id={`rel-${l.id}`} type="checkbox" checked={!!picked[l.id]} disabled={c.status === 'approved'} onChange={e => setPicked({ ...picked, [l.id]: e.target.checked })} />
                      <Ring value={r.factor} size={52} label="Match" />
                      <div>
                        <b>{l.title.en}</b>
                        <small>{l.org} · {l.city} · {l.seats} open</small>
                        <small className={r.eligible ? 'ok' : 'warn'}>
                          {r.eligible ? 'All required items met' : `Blocked: ${r.results.filter(x => x.req.must && !x.met).map(x => x.req.kind).join(', ')}`}
                        </small>
                      </div>
                    </label>
                    {picked[l.id] && c.status !== 'approved' && (
                      <motion.input initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="input small" placeholder="Personal note for the candidate" aria-label={`Note for ${l.title.en}`}
                        value={notes[l.id] ?? ''} onChange={e => setNotes({ ...notes, [l.id]: e.target.value })} />
                    )}
                  </li>
                ))}
              </ul>
              {ranked.length === 0 && <p className="muted small">No open listing on this route.</p>}
              {c.status === 'approved'
                ? <p className="ok small">Released {c.releases.length} match{c.releases.length === 1 ? '' : 'es'}. Stage: {currentStage(c)}.</p>
                : <Btn id="release" disabled={!allVerified || pickedIds.length === 0 || c.status !== 'submitted'} onClick={release}>
                    <Ico name="act-check" size={18} tone="ink" /> {allVerified ? `Approve and send ${pickedIds.length}` : 'Verify every document first'}
                  </Btn>}
            </div>
          </div>

          {c.messages.length > 0 || c.id === 'me' ? (
            <div className="panel">
              <h2>Messages</h2>
              {c.messages.map((m, i) => <p key={i} className="small"><b>{m.from === 'me' ? 'Candidate' : 'You'}:</b> {m.text}</p>)}
              <form className="composer" onSubmit={e => {
                e.preventDefault()
                if (!reply.trim()) return
                update(c.id, x => ({ ...x, messages: [...x.messages, { from: 'advisor', text: reply.trim(), at: new Date().toISOString() }] }))
                setReply('')
              }}>
                <input className="input" value={reply} placeholder="Reply" aria-label="Reply" onChange={e => setReply(e.target.value)} />
                <Btn type="submit" kind="ghost">Send</Btn>
              </form>
            </div>
          ) : null}
        </motion.section>
      </AnimatePresence>
    </div>
  )

}
