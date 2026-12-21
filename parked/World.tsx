import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { create } from 'zustand'
import { BLUR } from './art-data'

/**
 * The world behind every screen. Each screen names the place it belongs to, and the
 * backdrop dissolves from one place to the next instead of cutting. It is the 20 px
 * preview of the painting, so it costs nothing to load.
 */
const useWorld = create<{ place: string | null; set(place: string | null): void }>(set => ({
  place: null,
  set: place => set({ place }),
}))

/** Call from a screen to say where in the journey it stands. */
export function useAmbient(place: string | null) {
  const set = useWorld(s => s.set)
  useEffect(() => { set(place) }, [place, set])
}

export function World() {
  const place = useWorld(s => s.place)
  return (
    <div className="world" aria-hidden="true">
      <AnimatePresence initial={false}>
        {place && BLUR[place] && (
          <motion.i key={place} style={{ backgroundImage: `url(data:image/webp;base64,${BLUR[place]})` }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
        )}
      </AnimatePresence>
    </div>
  )
}
