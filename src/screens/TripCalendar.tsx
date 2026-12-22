import { useMemo, useState } from 'react'
import { useL, useT } from '../store'
import { IconBtn } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { WEATHER, WEATHER_ICON, climateOf } from '../domain/climate'
import { soonestStart, ymd } from '../domain/plan'
import type { Candidate } from '../domain/types'
import { useDates } from './shared'

const pad = (n: number) => String(n).padStart(2, '0')
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`)
// 1 January 2024 was a Monday, the first day of the week here.
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => utc(`2024-01-0${i + 1}`))

/**
 * Pick a travel day. The twelve months on top show Germany's typical weather side by side;
 * the open month shows its days, from the first one that leaves time for the visa.
 * Weather is given per month only: it is a long-term average, not a forecast for a day
 * (the question's "Why we ask" says so, with the source).
 */
export function TripCalendar({ me, value, onPick }: { me: Candidate; value: string | null; onPick: (day: string) => void }) {
  const t = useT()
  const l = useL()
  const { month, monthShort, weekday, fullDay } = useDates()
  const first = soonestStart(me)
  const months = useMemo(() => {
    const y = Number(first.slice(0, 4)), m = Number(first.slice(5, 7)) - 1
    return Array.from({ length: 12 }, (_, k) => ymd(new Date(Date.UTC(y, m + k, 1))).slice(0, 7))
  }, [first])
  const [at, setAt] = useState(() => Math.max(0, months.indexOf(value?.slice(0, 7) ?? '')))
  const ym = months[at]
  const c = climateOf(ym)!
  const start = utc(`${ym}-01`)
  const lead = (start.getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate()

  return (
    <div className="cal">
      <div className="cal-year" role="group" aria-label={t('cal.months')}>
        {months.map((m, k) => {
          const w = climateOf(m)!
          return (
            <button key={m} id={`month-${m}`} type="button" className={`cal-m ${k === at ? 'on' : ''}`} aria-pressed={k === at}
              aria-label={`${month(m)}, ${l(WEATHER[w.kind])}, ${t('visit.temp', { c: Math.round(w.temp) })}`} onClick={() => setAt(k)}>
              <span>{monthShort(utc(`${m}-01`))}</span>
              <Tile icon={WEATHER_ICON[w.kind]} size={32} />
              <small>{Math.round(w.temp)}°</small>
            </button>
          )
        })}
      </div>

      <div className="cal-card">
        <div className="cal-head">
          <IconBtn name="chevron-left" label={t('cal.prev')} className={at === 0 ? 'off' : ''} onClick={() => setAt(Math.max(0, at - 1))} />
          <h2 aria-live="polite">{month(ym)}</h2>
          <IconBtn name="chevron-right" label={t('cal.next')} className={at === 11 ? 'off' : ''} onClick={() => setAt(Math.min(11, at + 1))} />
        </div>

        <div className="cal-wx">
          <b><Tile icon={WEATHER_ICON[c.kind]} size={32} /> {l(WEATHER[c.kind])}</b>
          <ul>
            <li><Icon name="temp" size={16} /> {Math.round(c.temp)} °C</li>
            <li><Icon name="sun" size={16} /> {t('cal.sun', { n: Math.round(c.sun) })}</li>
            <li><Icon name="drop" size={16} /> {t('cal.rain', { n: c.rain })}</li>
          </ul>
        </div>

        <div className="cal-grid cal-dow" aria-hidden="true">
          {WEEKDAYS.map(d => <span key={ymd(d)}>{weekday(d)}</span>)}
        </div>
        <div className="cal-grid cal-days" role="group" aria-label={month(ym)}>
          {Array.from({ length: count }, (_, k) => {
            const day = `${ym}-${pad(k + 1)}`
            const on = day === value
            return (
              <button key={day} id={`day-${day}`} type="button" disabled={day < first} aria-pressed={on} aria-label={fullDay(utc(day))}
                className={`cal-d ${on ? 'on' : ''}`} style={k === 0 ? { gridColumnStart: lead + 1 } : undefined} onClick={() => onPick(day)}>
                {k + 1}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
