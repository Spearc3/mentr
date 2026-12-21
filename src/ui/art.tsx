import { useState } from 'react'
import { BLUR } from './art-data'

const BASE = `${import.meta.env.BASE_URL}art/`

export const sceneUrl = (id: string, variant: 'l480' | 'l960' | 'l1440' | 'p600' | 'p941') => `${BASE}sc/${id}-${variant}.webp`

/** Fetch an image ahead of time, so the moment that needs it is instant. */
export function warm(...urls: string[]) {
  for (const u of urls) { const i = new Image(); i.decoding = 'async'; i.src = u }
}

interface SceneProps {
  id: string
  /** Media query under which the portrait version is used. */
  tall?: string
  /** Displayed width, as a `sizes` value. Understating it on phones keeps files small. */
  sizes?: string
  tallSizes?: string
  /** Above the fold: load at once. */
  eager?: boolean
  className?: string
}

/**
 * A photograph-like scene. A 20 px preview shows instantly and the full image fades
 * in over it. Scenes are toned down in CSS so they sit behind type, never compete.
 */
export function Scene({ id, tall, sizes = '100vw', tallSizes = '50vw', eager, className = '' }: SceneProps) {
  const [ready, setReady] = useState(false)
  const b = `${BASE}sc/${id}`
  return (
    <span className={`scene ${ready ? 'in' : ''} ${className}`}>
      <i style={{ backgroundImage: `url(data:image/webp;base64,${BLUR[id] ?? ''})` }} />
      <picture>
        {tall && <source media={tall} srcSet={`${b}-p600.webp 600w, ${b}-p941.webp 941w`} sizes={tallSizes} />}
        <source srcSet={`${b}-l480.webp 480w, ${b}-l960.webp 960w, ${b}-l1440.webp 1440w`} sizes={sizes} />
        <img src={`${b}-l960.webp`} alt="" decoding="async" draggable={false} loading={eager ? 'eager' : 'lazy'}
          {...(eager ? { fetchpriority: 'high' } : {})}
          ref={el => { if (el?.complete && el.naturalWidth) setReady(true) }} onLoad={() => setReady(true)} />
      </picture>
    </span>
  )
}
