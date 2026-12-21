import { AnimatePresence, MotionConfig, motion, useIsPresent } from 'motion/react'
import { Suspense, lazy, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { useApp, useT } from './store'
import { hasOptions } from './domain/journey'
import { EASE, spring } from './ui/motion'
import { Icon } from './ui/icons'
import { PathPick, Welcome, Wizard } from './screens/Onboarding'
import type { Nav } from './domain/nav'

const candidate = () => import('./screens/candidate')
type Name = 'Documents' | 'Guide' | 'Home' | 'Journey' | 'Matches' | 'Ready' | 'Gate' | 'Course' | 'Forms'
const pick = (name: Name) => lazy(() => candidate().then(m => ({ default: m[name] })))
const Home = pick('Home'), Documents = pick('Documents'), Matches = pick('Matches'), Journey = pick('Journey')
const Guide = pick('Guide'), Ready = pick('Ready'), Gate = pick('Gate'), Course = pick('Course'), Forms = pick('Forms')

const TABS = [
  { id: 'home', icon: 'home', label: 'nav.home' },
  { id: 'journey', icon: 'calendar', label: 'nav.journey' },
  { id: 'course', icon: 'course', label: 'nav.course' },
  { id: 'matches', icon: 'spark', label: 'nav.matches' },
  { id: 'guide', icon: 'book', label: 'nav.guide' },
] as const

const VIEWS: Record<string, ComponentType> = {
  welcome: Welcome, path: PathPick, wizard: Wizard, home: Home, docs: Documents, matches: Matches,
  journey: Journey, guide: Guide, ready: Ready, course: Course, forms: Forms,
}
const SECTIONS = ['home', 'matches', 'journey', 'guide', 'docs', 'course', 'forms']
const ALLOWED_HASH = new Set(Object.keys(VIEWS))

/* Screen changes are short and flat: a small slide in the direction of travel, and a fade. */
const FROM: Record<Nav['kind'], (dir: number) => Record<string, number | string>> = {
  push: () => ({ y: 12 }),
  pop: () => ({ y: -8 }),
  side: dir => ({ x: dir * 20 }),
  rise: () => ({ y: 20 }),
  fade: () => ({}),
}
const VIEW = {
  enter: (n: Nav) => ({ opacity: 0, ...FROM[n.kind](n.dir) }),
  centre: { opacity: 1, x: 0, y: 0, transition: { duration: 0.3, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.14, ease: 'easeIn' as const } },
}

function ViewFrame({ children }: { children: ReactNode }) {
  const present = useIsPresent()
  const nav = useApp(s => s.nav)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  return (
    <motion.div ref={ref} tabIndex={-1} data-scroll className={`view ${present ? '' : 'leaving'}`} custom={nav} variants={VIEW}
      initial="enter" animate="centre" exit="exit">
      {children}
    </motion.div>
  )
}

function Tabs() {
  const t = useT()
  const { screen, go, me } = useApp()
  const open = me.status === 'approved'
  const unread = open && me.releases.some(r => !me.decisions[r.listingId])
  return (
    <nav className="tabs" aria-label="Main">
      <div className="nav-brand"><span className="wordmark">Mentr</span><small>{t('brand.tag')}</small></div>
      {TABS.filter(tab => tab.id !== 'matches' || hasOptions(me.profile.path)).map(tab => {
        const on = screen === tab.id || ((screen === 'docs' || screen === 'forms') && tab.id === 'home')
        return (
          <button key={tab.id} id={`tab-${tab.id}`} aria-current={on ? 'page' : undefined} className={on ? 'on' : ''} onClick={() => go(tab.id)}>
            {on && <motion.i className="tab-pill" layoutId="tab-pill" transition={spring} />}
            <span className="ti">
              <Icon name={tab.id === 'matches' && !open ? 'lock' : tab.icon} size={20} />
              {tab.id === 'matches' && unread && <u className="dot" />}
            </span>
            <small>{t(tab.label)}</small>
          </button>
        )
      })}
    </nav>
  )
}

function OfflineNotice() {
  const t = useT()
  const [offline, setOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const on = () => setOffline(!navigator.onLine)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on) }
  }, [])
  return (
    <AnimatePresence>
      {offline && (
        <motion.aside id="offline" className="offline" role="status" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={spring}>
          <Icon name="wifi" size={18} /><div><b>{t('offline.h')}</b><small>{t('offline.p')}</small></div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

export function App() {
  const { screen, lang, me, go } = useApp()
  const nav = useApp(s => s.nav)
  const View = VIEWS[screen] ?? Welcome
  const inApp = SECTIONS.includes(screen)

  useEffect(() => {
    document.documentElement.lang = lang ?? 'en'
    document.documentElement.dataset.lang = lang ?? 'en'
  }, [lang])
  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (ALLOWED_HASH.has(h)) go(h) }
    onHash()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [go])
  useEffect(() => { if (inApp && !me.profile.path) go('welcome') }, [inApp, me.profile.path, go])
  useEffect(() => { if (!VIEWS[screen]) go('home') }, [screen, go])
  useEffect(() => { if (VIEWS[screen] && location.hash !== `#${screen}`) history.replaceState(null, '', `#${screen}`) }, [screen])
  // Fetch the rest of the app once the first screen has painted.
  useEffect(() => { const id = setTimeout(candidate, 1000); return () => clearTimeout(id) }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className={`shell ${inApp ? 'has-nav' : ''}`}>
        <div className="stage">
          <AnimatePresence custom={nav} initial={false}>
            <ViewFrame key={screen}>
              <Suspense fallback={null}><View /></Suspense>
            </ViewFrame>
          </AnimatePresence>
        </div>
        {inApp && <Tabs />}
        <OfflineNotice />
        {inApp && <Suspense fallback={null}><Gate /></Suspense>}
      </div>
    </MotionConfig>
  )
}
