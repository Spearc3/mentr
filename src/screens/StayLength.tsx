import { useEffect, useState } from 'react'
import { useT } from '../store'
import { Icon } from '../ui/icons'
import { haptic } from '../ui/motion'
import { useDates } from './shared'

/** A Schengen visa allows at most 90 days. */
export const STAY = { min: 1, max: 90, usual: 14 }
const PRESETS = [7, 14, 30, 60, 90]

/** Any length of stay: type it, step it, or start from a common one. Shows the resulting dates. */
export function StayLength({ days, from, onChange }: { days: number; from: string | null; onChange: (n: number) => void }) {
  const t = useT()
  const { fullDay } = useDates()
  // The field may be empty while typing; the saved number only changes to a valid one.
  const [text, setText] = useState(String(days))
  useEffect(() => setText(String(days)), [days])
  const set = (n: number) => { haptic(); onChange(Math.min(STAY.max, Math.max(STAY.min, n))) }
  const type = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2)
    setText(digits)
    const n = Number(digits)
    if (n >= STAY.min && n <= STAY.max) onChange(n)
  }
  const start = from ? new Date(`${from}T00:00:00Z`) : null
  const end = start && new Date(start.getTime() + (days - 1) * 86_400_000)
  return (
    <>
      <div className="stepper">
        <button type="button" aria-label={t('stay.less')} disabled={days <= STAY.min} onClick={() => set(days - 1)}>−</button>
        <label className="stay-n">
          <input id="stay-days" inputMode="numeric" aria-label={t('stay.type')} value={text}
            onFocus={e => e.target.select()} onChange={e => type(e.target.value)} onBlur={() => setText(String(days))} />
          {t(days === 1 ? 'stay.day' : 'stay.days')}
        </label>
        <button type="button" aria-label={t('stay.more')} disabled={days >= STAY.max} onClick={() => set(days + 1)}>+</button>
      </div>
      <div className="stay-presets">
        {PRESETS.map(n => (
          <button key={n} id={`stay-${n}`} type="button" aria-pressed={n === days} className={n === days ? 'on' : ''} onClick={() => set(n)}>{t('q.days.n', { n })}</button>
        ))}
      </div>
      {start && end && <p className="stay-dates" aria-live="polite"><Icon name="calendar" size={18} /> {t('stay.dates', { a: fullDay(start), b: fullDay(end) })}</p>}
    </>
  )
}
