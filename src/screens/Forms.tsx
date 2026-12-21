import { useState } from 'react'
import { useApp, useL, useT } from '../store'
import { Bar, Btn, IconBtn, Rise, Screen } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { haptic } from '../ui/motion'
import { answersFor, detailsDone, detailsOf, formsFor, groupsFor, type DetailField, type FormDef } from '../domain/details'
import { download, fillNational } from '../domain/fill'
import { professionOf } from '../domain/professions'

const base = import.meta.env.BASE_URL

/**
 * Application forms for the chosen route: the official form filled in from the
 * applicant's details, or their answers ready to copy into the online portal.
 */
export function Forms() {
  const t = useT()
  const { me, go } = useApp()
  const forms = formsFor(me.profile.path)
  const { done, total } = detailsDone(me)

  return (
    <Screen className="narrow forms">
      <Rise className="topbar">
        <IconBtn name="chevron-left" label={t('wiz.back')} onClick={() => go('home')} />
      </Rise>
      <Rise as="header" className="page-h">
        <h1 className="title">{t('forms.h')}</h1>
        <p className="lead">{t('forms.p')}</p>
      </Rise>

      <Rise className="docs-progress">
        <span>{done === total ? t('forms.ready') : t('forms.details.d', { n: done, m: total })}</span>
        <Bar value={total ? (done / total) * 100 : 0} />
      </Rise>

      {forms.map(f => <FormCard key={f.id} f={f} />)}

      <Rise as="section" className="block my-details">
        <div className="block-h"><h2>{t('forms.details')}</h2></div>
        <p className="muted small local-note"><Icon name="lock" size={14} /> {t('forms.local')}</p>
        <DetailsEditor />
      </Rise>
    </Screen>
  )
}

function FormCard({ f }: { f: FormDef }) {
  const t = useT()
  const l = useL()
  const me = useApp(s => s.me)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState<number | null>(null)
  const answers = f.id === 'national' ? [] : answersFor(f.id, me)
  // Only answers that are ready are listed; the rest are counted, not shown empty.
  const ready = answers.map((x, k) => ({ x, k })).filter(({ x }) => x.value)
  const missing = answers.length - ready.length
  const [open, setOpen] = useState(false)
  const surname = detailsOf(me).surname.trim().replace(/\s+/g, '-') || 'applicant'

  const fill = async () => {
    if (!f.file) return
    setBusy(true)
    try {
      const blank = await (await fetch(base + f.file)).arrayBuffer()
      const job = professionOf(me.profile.profession)?.title.en ?? ''
      download(await fillNational(me, blank, job), `national-visa-${surname}.pdf`)
      haptic([8, 40, 12])
    } finally { setBusy(false) }
  }
  const blank = async () => {
    if (!f.file) return
    download(await (await fetch(base + f.file)).arrayBuffer(), f.file.split('/').pop()!)
  }
  const copy = async (k: number, v: string) => {
    try { await navigator.clipboard.writeText(v); setCopied(k); haptic(); setTimeout(() => setCopied(c => (c === k ? null : c)), 1400) } catch { /* clipboard blocked */ }
  }

  return (
    <Rise as="section" className="form-card">
      <div className="form-head">
        <Tile icon={f.id === 'portal' ? 'upload' : 'file'} size={40} />
        <span><b>{l(f.title)}</b><small>{l(f.how)}</small></span>
      </div>

      {f.file && (
        <div className="form-actions">
          {f.fillable && <Btn id={`fill-${f.id}`} onClick={fill} disabled={busy}><Icon name="download" size={18} /> {t(busy ? 'forms.busy' : 'forms.fill')}</Btn>}
          <Btn kind={f.fillable ? 'ghost' : 'primary'} id={`blank-${f.id}`} onClick={blank}><Icon name="download" size={18} /> {t('forms.blank')}</Btn>
        </div>
      )}
      {f.fillable && <p className="muted small left-note"><Icon name="pen" size={14} /> {t('forms.left')}</p>}

      {answers.length > 0 && (
        <>
          <button className="link answers-toggle" id={`answers-${f.id}`} aria-expanded={open} onClick={() => setOpen(!open)}>
            {t(open ? 'forms.answers.hide' : 'forms.answers', { n: ready.length })} <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} />
          </button>
          {missing > 0 && <p className="muted small">{t('forms.answers.missing', { n: missing })}</p>}
          {open && (
            <ul className="answers">
              {ready.map(({ x, k }) => (
                <li key={k}>
                  {x.no && <span className="ans-no">{x.no}</span>}
                  <span className="ans-t"><small>{l(x.label)}</small><b>{x.value}</b></span>
                  <button className="copy" id={`copy-${f.id}-${k}`} onClick={() => copy(k, x.value)} aria-label={t('forms.copy')}>
                    <Icon name={copied === k ? 'check' : 'copy'} size={16} /> <span>{t(copied === k ? 'forms.copied' : 'forms.copy')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Rise>
  )
}

function DetailsEditor() {
  const l = useL()
  const { me, setDetails } = useApp()
  const d = detailsOf(me)
  return (
    <div className="details">
      {groupsFor(me.profile).map(g => (
        <fieldset key={g.id} className="dgroup">
          <legend>{l(g.title)}</legend>
          {g.fields.filter(x => x.id !== 'maritalSince' || (d.marital && d.marital !== 'single')).map(x => (
            <DetailInput key={x.id} x={x} value={String(d[x.id] ?? '')} onChange={v => setDetails({ [x.id]: v })} />
          ))}
        </fieldset>
      ))}
    </div>
  )
}

function DetailInput({ x, value, onChange }: { x: DetailField; value: string; onChange: (v: string) => void }) {
  const l = useL()
  if (x.kind === 'choice') {
    return (
      <div className="field">
        <span>{l(x.label)}</span>
        <div className="seg" role="radiogroup" aria-label={l(x.label)}>
          {x.opts!.map(o => (
            <button key={o.v} type="button" role="radio" aria-checked={value === o.v} id={`d-${x.id}-${o.v}`}
              className={value === o.v ? 'on' : ''} onClick={() => { haptic(); onChange(o.v) }}>{l(o.label)}</button>
          ))}
        </div>
      </div>
    )
  }
  return (
    <label className="field">
      <span>{l(x.label)}</span>
      <input id={`d-${x.id}`} className="input" type={x.kind} value={value} onChange={e => onChange(e.target.value)}
        autoComplete={AUTO[x.id] ?? 'off'} inputMode={x.kind === 'tel' ? 'tel' : undefined} />
      {x.hint && <small className="muted">{l(x.hint)}</small>}
    </label>
  )
}

/** Let the browser's own autofill help with the details it already knows. */
const AUTO: Partial<Record<DetailField['id'], string>> = {
  surname: 'family-name', givenNames: 'given-name', dob: 'bday', street: 'street-address', city: 'address-level2',
  email: 'email', phone: 'tel', birthCountry: 'off', nationality: 'off',
}
