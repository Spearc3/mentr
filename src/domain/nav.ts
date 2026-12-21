/**
 * How one screen hands over to the next: forward, back, or sideways between the
 * main sections. Motion is kept short and quiet.
 */
export type NavKind = 'push' | 'pop' | 'side' | 'rise' | 'fade'
export interface Nav { kind: NavKind; dir: 1 | -1 }

const DEPTH: Record<string, number> = {
  welcome: 0, path: 1, wizard: 2, home: 3, matches: 3, journey: 3, course: 3, guide: 3, docs: 4, forms: 4, ready: 5,
}

/** Left-to-right order of the main sections. Documents lives inside Home. */
const SECTION: Record<string, number> = { home: 0, docs: 0, forms: 0, journey: 1, course: 2, matches: 3, guide: 4 }

export function navKind(from: string, to: string): Nav {
  if (to === 'ready') return { kind: 'rise', dir: 1 }
  if (from in SECTION && to in SECTION && SECTION[from] !== SECTION[to]) {
    return { kind: 'side', dir: SECTION[to] > SECTION[from] ? 1 : -1 }
  }
  return (DEPTH[to] ?? 0) >= (DEPTH[from] ?? 0) ? { kind: 'push', dir: 1 } : { kind: 'pop', dir: -1 }
}
