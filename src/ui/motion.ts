import { motionValue, useMotionValue, useSpring, type MotionValue } from 'motion/react'
import { useEffect, useState, type RefObject } from 'react'

/** Shared timing. Everything eases; nothing bounces. */
export const spring = { type: 'spring', stiffness: 320, damping: 32, mass: 0.9 } as const
export const soft = { type: 'spring', stiffness: 170, damping: 26 } as const
export const glide = { type: 'spring', stiffness: 110, damping: 22 } as const
export const EASE = [0.22, 1, 0.36, 1] as const

export const prefersReduced = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function useMedia(query: string) {
  const [on, set] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query)
    const sync = () => set(m.matches)
    sync()
    m.addEventListener('change', sync)
    return () => m.removeEventListener('change', sync)
  }, [query])
  return on
}

/** A short tick on phones that support it. Silent everywhere else. */
export function haptic(pattern: number | number[] = 8) {
  try {
    const touched = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? true
    if (touched && !prefersReduced()) navigator.vibrate?.(pattern)
  } catch { /* not supported */ }
}

const clamp = (v: number, a = -1, b = 1) => Math.max(a, Math.min(b, v))

/*
 * Drift: one shared reading of "where the viewer is looking from", from -1 to 1 on
 * each axis. A mouse moves it on desktop; tilting the phone moves it on mobile.
 * Paintings shift against it, which is what gives them depth.
 */
const rawX = motionValue(0)
const rawY = motionValue(0)
let users = 0
let stop: (() => void) | null = null

function listen(): () => void {
  if (prefersReduced()) return () => {}
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const move = (e: PointerEvent) => {
      rawX.set(clamp((e.clientX / innerWidth) * 2 - 1))
      rawY.set(clamp((e.clientY / innerHeight) * 2 - 1))
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }
  const Orientation = (window as unknown as { DeviceOrientationEvent?: unknown }).DeviceOrientationEvent
  // iPhones answer with a system prompt. A prompt would cost more than the effect is worth, so they stay still.
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (!Orientation || apple) return () => {}
  let restX: number | null = null
  let restY = 0
  const tilt = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return
    const angle = screen.orientation?.angle ?? 0
    const gx = angle === 90 ? e.beta : angle === 270 ? -e.beta : e.gamma
    const gy = angle === 90 ? -e.gamma : angle === 270 ? e.gamma : e.beta
    if (restX === null) { restX = gx; restY = gy }
    // Ease the resting pose toward wherever the phone is held, so stillness is always neutral.
    restX += (gx - restX) * 0.015
    restY += (gy - restY) * 0.015
    rawX.set(clamp((gx - restX) / 16))
    rawY.set(clamp((gy - restY) / 16))
  }
  // Android delivers tilt without asking. If a browser withholds it, the listener simply never fires.
  addEventListener('deviceorientation', tilt, { passive: true })
  return () => removeEventListener('deviceorientation', tilt)
}

const DRIFT = { stiffness: 50, damping: 16, mass: 0.8 }

export function useDrift(): { x: MotionValue<number>; y: MotionValue<number> } {
  useEffect(() => {
    if (users++ === 0) stop = listen()
    return () => {
      if (--users === 0) { stop?.(); stop = null; rawX.set(0); rawY.set(0) }
    }
  }, [])
  return { x: useSpring(rawX, DRIFT), y: useSpring(rawY, DRIFT) }
}

/** Scroll position of the nearest scrolling ancestor, as a motion value. */
export function useScrollTop(ref: RefObject<HTMLElement | null>) {
  const y = useMotionValue(0)
  useEffect(() => {
    const scroller = ref.current?.closest<HTMLElement>('[data-scroll]')
    if (!scroller || prefersReduced()) return
    const sync = () => y.set(scroller.scrollTop)
    scroller.addEventListener('scroll', sync, { passive: true })
    sync()
    return () => scroller.removeEventListener('scroll', sync)
  }, [ref, y])
  return y
}
