import { motion } from 'motion/react'
import { useApp, useT } from '../store'
import { Icon } from '../ui/icons'
import { useMedia } from '../ui/motion'
import { Btn, Pill } from '../ui/kit'
import { blockers } from '../domain/plan'
import type { MatchResult } from '../domain/match'
import type { Lang, Listing, Req } from '../domain/types'

export const LANG_NAME: Record<Lang, string> = { en: 'English', si: 'සිංහල', ta: 'தமிழ்' }

export const useWide = () => useMedia('(min-width: 900px)')

const locale = (lang: string | null) => (lang === 'si' ? 'si-LK' : lang === 'ta' ? 'ta-LK' : 'en-GB')

export const monthLabel = (ym: string, lang: string | null, short = false) =>
  new Intl.DateTimeFormat(locale(lang), { month: short ? 'short' : 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-01T00:00:00Z`))

export const dayLabel = (d: Date, lang: string | null) =>
  new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d)

export const useDates = () => {
  const lang = useApp(s => s.lang)
  return {
    month: (ym: string, short = false) => monthLabel(ym, lang, short),
    day: (d: Date) => dayLabel(d, lang),
    monthOf: (d: Date) => new Intl.DateTimeFormat(locale(lang), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d),
    monthShort: (d: Date) => new Intl.DateTimeFormat(locale(lang), { month: 'short', timeZone: 'UTC' }).format(d),
    fullDay: (d: Date) => new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d),
    weekday: (d: Date) => new Intl.DateTimeFormat(locale(lang), { weekday: 'short', timeZone: 'UTC' }).format(d),
  }
}

/** Says plainly when time alone will not make a route work, and offers the one that would. */
export function RouteBlock() {
  const t = useT()
  const { me, switchPath, go } = useApp()
  const why = blockers(me.profile)
  if (!why.length) return null
  return (
    <div className="notice warn" role="status" id="route-block">
      <Icon name="alert" size={18} />
      <p>{why.map(k => t(`block.${k}`)).join(' ')} {t('block.alt')}</p>
      <Btn kind="light" id="block-switch" onClick={() => { switchPath('ausbildung'); go('wizard') }}>{t('block.switch')}</Btn>
    </div>
  )
}

/** The icon that stands for a listing: the first field it belongs to. */
export const listingIcon = (l: Listing) => `field-${l.fields[0]}`

function reqLabel(r: Req, t: ReturnType<typeof useT>) {
  switch (r.kind) {
    case 'german': case 'english': return t(`req.${r.kind}`, { x: r.min })
    case 'education': return t('req.education', { x: t(`edu.${r.min}`) })
    case 'experience': return t('req.experience', { x: r.years })
    case 'start': return t('req.start', { x: monthLabel(r.by, useApp.getState().lang) })
    default: return t(`req.${r.kind}`)
  }
}

/** Requirement by requirement: done, close or still to do. */
export function Breakdown({ result }: { result: MatchResult }) {
  const t = useT()
  return (
    <>
      <ul className="reqs">
        {result.results.map((r, i) => {
          const state = r.met ? 'met' : r.score > 0 ? 'close' : 'gap'
          return (
            <motion.li key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.04 * i }}>
              <span className={`req-dot ${state}`}>{r.met ? <Icon name="check" size={12} stroke={2.4} /> : null}</span>
              <div>
                <b>{reqLabel(r.req, t)}</b>
                <small>{t(r.req.must ? 'sheet.must' : 'sheet.nice')}</small>
              </div>
              <Pill tone={state === 'met' ? 'ok' : state === 'close' ? 'warn' : 'bad'}>{t(`sheet.${state}`)}</Pill>
            </motion.li>
          )
        })}
      </ul>
      {!result.eligible && <p className="muted small">{t('sheet.cap')}</p>}
    </>
  )
}
