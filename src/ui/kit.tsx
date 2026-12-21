import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useApp, useT } from '../store'
import { Icon } from './icons'
import { prefersReduced, soft, spring } from './motion'

export { spring, soft }

/** Staggered entrance for a screen's children: short, small, and only once. */
export const list = { hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.04 } } }
export const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const } } }

export function DemoNote() {
  const t = useT()
  return (
    <footer className="demo">
      <span>{t('demo.banner')}</span>
      <button id="reset" onClick={() => useApp.getState().reset()}>{t('demo.reset')}</button>
    </footer>
  )
}

export function Screen({ children, className = '', demo = true }: { children: ReactNode; className?: string; demo?: boolean }) {
  return (
    <motion.main className={`screen ${className}`} variants={list} initial="hidden" animate="show">
      {children}
      {demo && <DemoNote />}
    </motion.main>
  )
}

export const Rise = ({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'header' }) => {
  const M = motion[as]
  return <M variants={item} className={className}>{children}</M>
}

export function Btn({ children, onClick, kind = 'primary', disabled, id, type = 'button', className = '' }: {
  children: ReactNode; onClick?: () => void; kind?: 'primary' | 'ghost' | 'quiet' | 'light'
  disabled?: boolean; id?: string; type?: 'button' | 'submit'; className?: string
}) {
  return (
    <motion.button id={id} type={type} className={`btn btn-${kind} ${className}`} onClick={onClick} disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.98 }} transition={spring}>
      {children}
    </motion.button>
  )
}

/** A round check: empty, or filled with a tick. */
export const Check = ({ on, size = 24 }: { on: boolean; size?: number }) => (
  <span className={`check ${on ? 'on' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
    <AnimatePresence initial={false}>
      {on && (
        <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={spring}>
          <Icon name="check" size={Math.round(size * 0.62)} stroke={2.2} />
        </motion.span>
      )}
    </AnimatePresence>
  </span>
)

/** Status pill. */
export const Pill = ({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'ok' | 'warn' | 'bad' | 'info' | 'dark' }) =>
  <em className={`pill pill-${tone}`}>{children}</em>

/** Thin ring with a counting number, for the Match Factor. */
export function Ring({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const stroke = Math.max(3, size * 0.04)
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const mid = size / 2
  const mv = useMotionValue(0)
  const dash = useTransform(mv, v => `${(v / 100) * c} ${c}`)
  const shown = useTransform(mv, v => Math.round(v))
  const gid = useId()
  useEffect(() => {
    if (prefersReduced()) { mv.set(value); return }
    const a = animate(mv, value, { duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.1 })
    return () => a.stop()
  }, [value, mv])
  return (
    <div className="ring" style={{ width: size, height: size, fontSize: size / 4 }} role="img" aria-label={`${label ?? ''} ${value}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--spec-a)" /><stop offset=".55" stopColor="var(--spec-b)" /><stop offset="1" stopColor="var(--spec-c)" />
          </linearGradient>
        </defs>
        <circle cx={mid} cy={mid} r={r} className="ring-track" strokeWidth={stroke} />
        <motion.circle cx={mid} cy={mid} r={r} fill="none" stroke={`url(#${gid})`} strokeWidth={stroke} strokeLinecap="round"
          transform={`rotate(-90 ${mid} ${mid})`} style={{ strokeDasharray: dash }} />
      </svg>
      <div className="ring-num"><motion.b>{shown}</motion.b><span>%</span></div>
    </div>
  )
}

export function Bar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`bar ${className}`}><motion.i initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(100, value))}%` }} transition={{ ...soft, delay: 0.1 }} /></div>
  )
}

/** Bottom sheet on phones, centred dialog on wide screens. */
export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label?: string }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return createPortal(
    <AnimatePresence>
      {open && <>
        <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={label} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
          transition={spring} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.5 }}
          onDragEnd={(_: unknown, i: PanInfo) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose() }}>
          <div className="sheet-grip" />
          {children}
        </motion.div>
      </>}
    </AnimatePresence>,
    document.body,
  )
}

/** Small round icon button. */
export const IconBtn = ({ name, label, onClick, id, className = '' }: { name: string; label: string; onClick: () => void; id?: string; className?: string }) => (
  <button id={id} className={`iconbtn ${className}`} aria-label={label} onClick={onClick}><Icon name={name} size={20} /></button>
)
