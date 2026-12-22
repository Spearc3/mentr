/**
 * Line icons on a 24 px grid, drawn with a 1.6 px stroke in the current text colour.
 * They take the colour of whatever they sit in, so one set works on light and dark.
 */
const P: Record<string, string> = {
  check: 'M5 12.5l4.2 4.2L19 7',
  'chevron-right': 'M9.5 6l6 6-6 6',
  'chevron-left': 'M14.5 6l-6 6 6 6',
  'chevron-down': 'M6 9.5l6 6 6-6',
  'chevron-up': 'M6 14.5l6-6 6 6',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
  'arrow-up-right': 'M7 17L17 7M8 7h9v9',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  lock: 'M7 11V8a5 5 0 0110 0v3M5.5 11h13v9.5h-13z',
  download: 'M12 4v11.5M7.5 11L12 15.5 16.5 11M4.5 15.5v4h15v-4',
  copy: 'M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9',
  form: 'M6 3.5h12v17H6zM9 8h6M9 11.5h6M9 15h3.5',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z',
  refresh: 'M19.5 12a7.5 7.5 0 11-2.2-5.3M19.5 4.5v4h-4',
  home: 'M4 10.5L12 4l8 6.5V20h-5.5v-5.5h-5V20H4z',
  calendar: 'M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4',
  spark: 'M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6-5.6-1.9 5.6-1.9z',
  book: 'M5 5.5A2 2 0 017 4h12v14H7a2 2 0 00-2 2zM5 20V5.5M9 8h6',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5a7.5 7.5 0 0115 0',
  'wx-cloud': 'M7 18.5h10a4 4 0 00.6-7.96A5.5 5.5 0 006.9 9.6 4.5 4.5 0 007 18.5z',
  'wx-rain': 'M7 15.5h10a3.6 3.6 0 00.5-7.15A5 5 0 007.4 7.5 4 4 0 007 15.5zM8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5',
  'wx-snow': 'M7 14.5h10a3.6 3.6 0 00.5-7.15A5 5 0 007.4 6.5 4 4 0 007 14.5zM8 18h.01M12 17h.01M16 18h.01M10 20.5h.01M14 20.5h.01',
  'wx-storm': 'M7 15h10a3.6 3.6 0 00.5-7.15A5 5 0 007.4 7 4 4 0 007 15zM12.5 15l-2 3.5h3l-2 3',
  'wx-partly': 'M9 9.5a3.5 3.5 0 015.9-1.6M9.5 3v1.5M4.5 8H3M5.6 4.6l1 1M10 19.5h8a3.2 3.2 0 00.4-6.37 4.2 4.2 0 00-8.1-.6A3.5 3.5 0 0010 19.5z',
  'wx-mixed': 'M7 14h10a3.6 3.6 0 00.5-7.15A5 5 0 007.4 6 4 4 0 007 14zM9 17.5l-1 2.5M15 17.5l-1 2.5M12 18h.01',
  'wx-leaf': 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7',
  temp: 'M14 13.6V5.5a2 2 0 00-4 0v8.1a4 4 0 104 0zM12 9v7.5',
  drop: 'M12 4s6 6.2 6 10.2a6 6 0 01-12 0C6 10.2 12 4 12 4z',
  family: 'M8.5 10.5a3 3 0 100-6 3 3 0 000 6zM16.5 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM3 20a5.5 5.5 0 0111 0M13.5 20a4 4 0 017.5-2',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  send: 'M20 4L10 14M20 4l-6 16-4-6-6-4z',
  file: 'M7 3.5h7l4.5 4.5v12.5h-11.5zM14 3.5V8h4.5M9.5 12.5h5M9.5 16h5',
  stamp: 'M9 4.5h6l-1 6h-4zM5 14.5h14v3H5zM6.5 20h11',
  plane: 'M3.5 13.5l17-7-4.5 13-3.5-5.5zM13 14l7.5-7.5',
  land: 'M3 20h18M5.5 11.5l3 4.5h9.5a1.8 1.8 0 000-3.6L7.5 9.7 6 6.5 4.5 6l.6 4.3z',
  bag: 'M6 8h12v12.5H6zM9.5 8V5.5h5V8M9.5 11.5v6M14.5 11.5v6',
  flag: 'M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11',
  bell: 'M6.5 16.5V11a5.5 5.5 0 0111 0v5.5l1.5 2h-14zM10 20.5h4',
  volume: 'M4.5 9.5h3l4.5-4v13l-4.5-4h-3zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11',
  course: 'M4 6.5h7a2 2 0 012 2V19a1.5 1.5 0 00-1.5-1.5H4zM20 6.5h-5a2 2 0 00-2 2M16 11l1.5 1.5L20.5 9.5',
  globe: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5z',
  clock: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 7.5V12l3 2',
  alert: 'M12 4l9 15.5H3zM12 10v4M12 16.8v.2',
  info: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 11v5.5M12 7.8v.2',
  cap: 'M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 11.5v4.5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4.5M21.5 9.5v5',
  wrench: 'M14.5 5.5a4 4 0 005 5L13 17l-4 4-3-3 4-4 6.5-6.5a4 4 0 01-2-2z',
  briefcase: 'M4 8h16v11.5H4zM9 8V5.5h6V8M4 13h16',
  sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  passport: 'M6 3.5h12v17H6zM12 13.5a3 3 0 100-6 3 3 0 000 6zM9.5 17h5',
  language: 'M4 5.5h9M8.5 4v1.5M6 5.5c.7 3.3 2.7 5.8 6 7M11 5.5c-.7 3.3-2.7 5.8-6 7M12.5 20l4-9.5 4 9.5M14 16.5h5',
  letter: 'M4 6h16v12H4zM4 6.5l8 6 8-6',
  layers: 'M12 4l8.5 4.5L12 13 3.5 8.5zM3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5',
  key: 'M14.5 13.5a4.5 4.5 0 10-4-4.5M10.5 9L3.5 16v3.5H7V17h2.5v-2.5H12l1-1',
  bank: 'M3.5 9L12 4l8.5 5zM5.5 9.5v8M10 9.5v8M14 9.5v8M18.5 9.5v8M3.5 20h17',
  ticket: 'M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 7v10',
  pen: 'M15 4.5l4.5 4.5L9 19.5H4.5V15zM12.5 7l4.5 4.5M4 21h16',
  cv: 'M5.5 3.5h13v17h-13zM12 10a2 2 0 100-4 2 2 0 000 4zM9 13a3 3 0 016 0M8.5 16.5h7',
  badge: 'M12 3l2.4 1.6 2.9-.1.9 2.7 2.3 1.8-1 2.7 1 2.7-2.3 1.8-.9 2.7-2.9-.1L12 21l-2.4-1.6-2.9.1-.9-2.7-2.3-1.8 1-2.7-1-2.7 2.3-1.8.9-2.7 2.9.1zM9 12l2 2 4-4',
  bolt: 'M13 3L5 13.5h6L10 21l8-10.5h-6z',
  shield: 'M12 3.5l7.5 3v5.5c0 4.5-3.2 7.5-7.5 9-4.3-1.5-7.5-4.5-7.5-9V6.5zM9 12l2 2 4-4',
  chat: 'M4.5 5.5h15v10h-8l-4.5 4v-4H4.5zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01',
  cert: 'M4 4.5h16v11H4zM8 8.5h8M8 11.5h5M15.5 15.5v5l1.75-1.2 1.75 1.2v-5',
  card: 'M3.5 6h17v12h-17zM8 13a2 2 0 100-4 2 2 0 000 4zM5.5 16a2.5 2.5 0 015 0M13 10h5M13 13.5h4',
  upload: 'M12 15.5V4M7.5 8.5L12 4l4.5 4.5M4.5 14.5v5h15v-5',
  scale: 'M12 4v16M7.5 20h9M5 7h14M5 7l-2.5 6a2.5 2.5 0 005 0zM19 7l-2.5 6a2.5 2.5 0 005 0z',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  list: 'M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01',
  trash: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13',
  target: 'M12 20.5a8.5 8.5 0 100-17 8.5 8.5 0 000 17zM12 16a4 4 0 100-8 4 4 0 000 8zM12 12.5a.5.5 0 100-1 .5.5 0 000 1z',
  euro: 'M17 6.5a6.5 6.5 0 100 11M4.5 10.5h9M4.5 13.5h9',
  wifi: 'M3 9.5a13 13 0 0118 0M6 12.8a8.5 8.5 0 0112 0M9 16a4 4 0 016 0M12 19.5v.1',
  building: 'M5 20.5V4h9v16.5M14 9h5v11.5M3 20.5h18M8 7.5h3M8 11h3M8 14.5h3',
  leaf: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7',
}

/** Which icon stands for each name the screens use. */
const ALIAS: Record<string, string> = {
  'act-check': 'check', 'act-next': 'arrow-right', 'act-back': 'chevron-left', 'act-close': 'x',
  'act-locked': 'lock', 'act-add': 'plus', 'act-external': 'arrow-up-right', 'act-interested': 'heart',
  'act-replace': 'refresh',
  'nav-home': 'home', 'nav-matches': 'spark', 'nav-journey': 'calendar', 'nav-guide': 'book',
  's-profile': 'user', 's-matches': 'spark', 's-apply': 'send', 's-visa': 'stamp', 's-prepare': 'bag',
  's-arrive': 'land', 's-ready': 'flag', 's-custom': 'check',
  'path-study': 'cap', 'path-ausbildung': 'wrench', 'path-job': 'briefcase', 'path-seasonal': 'sun', 'path-family': 'family', 'path-visit': 'plane',
  'doc-passport': 'passport', 'doc-schoolCert': 'cap', 'doc-degreeCert': 'cap', 'doc-langCert': 'language',
  'doc-cv': 'file', 'doc-motivation': 'letter', 'doc-expLetters': 'briefcase',
  'own-you': 'user', 'own-employer': 'building', 'own-university': 'cap', 'own-embassy': 'stamp', 'own-family': 'family',
  'field-engineering': 'wrench', 'field-it': 'layers', 'field-health': 'heart', 'field-business': 'briefcase',
  'field-hospitality': 'building', 'field-trades': 'wrench', 'field-agri': 'leaf', 'field-other': 'spark',
  'field-science': 'search', 'field-transport': 'send', 'field-education': 'book',
}

export function Icon({ name, size = 20, stroke = 1.6, className = '' }: { name: string; size?: number; stroke?: number; className?: string }) {
  const d = P[ALIAS[name] ?? name] ?? P.spark
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

/**
 * Each icon has a quiet hue that says what kind of thing it is: routes, fields,
 * documents and plan phases each keep the same colour everywhere they appear.
 */
export type Hue = 'violet' | 'indigo' | 'blue' | 'teal' | 'green' | 'amber' | 'coral' | 'rose' | 'slate'

const HUE: Record<string, Hue> = {
  'wx-snow': 'blue', 'wx-cloud': 'slate', 'wx-mixed': 'indigo', 'wx-partly': 'amber', 'wx-rain': 'teal', 'wx-storm': 'violet', 'wx-leaf': 'coral',
  'path-study': 'indigo', 'path-ausbildung': 'amber', 'path-job': 'teal', 'path-seasonal': 'coral', 'path-family': 'rose', 'path-visit': 'blue',
  'field-engineering': 'blue', 'field-it': 'indigo', 'field-health': 'rose', 'field-business': 'violet',
  'field-hospitality': 'coral', 'field-trades': 'amber', 'field-agri': 'green', 'field-other': 'slate',
  'field-science': 'teal', 'field-transport': 'blue', 'field-education': 'violet',
  'doc-passport': 'blue', 'doc-schoolCert': 'indigo', 'doc-degreeCert': 'violet', 'doc-langCert': 'teal',
  'doc-cv': 'amber', 'doc-motivation': 'rose', 'doc-expLetters': 'green',
  's-profile': 'violet', 's-matches': 'amber', 's-apply': 'blue', 's-visa': 'coral', 's-prepare': 'teal',
  's-arrive': 'rose', 's-ready': 'green', 's-custom': 'slate',
  file: 'amber', spark: 'amber', flag: 'green', calendar: 'blue', euro: 'green', language: 'violet',
  wrench: 'amber', sun: 'coral', info: 'slate', cap: 'indigo', stamp: 'coral', briefcase: 'blue', plane: 'teal',
  course: 'violet', volume: 'violet', lock: 'slate', search: 'slate', heart: 'rose', globe: 'teal',
}

/** The hue a route benchmark (bachelor, master, ausbildung, skilled, shortterm) is shown in. */
export const benchHue = (id: string): Hue =>
  ({ bachelor: 'indigo', master: 'violet', ausbildung: 'amber', skilled: 'teal', shortterm: 'coral' } as Record<string, Hue>)[id] ?? 'slate'

/**
 * A coloured icon, without a frame. `size` is the space it takes in a row.
 * `hue="inherit"` takes the colour of the surrounding plan phase (set by a `.ph-*`
 * class), so rows and timeline dots always agree.
 */
export function Tile({ icon, size = 40, hue, className = '' }: { icon: string; size?: number; hue?: Hue | 'inherit'; className?: string }) {
  const h = hue === 'inherit' ? '' : `hue-${hue ?? HUE[icon] ?? 'slate'}`
  return (
    <span className={`tile ${h} ${className}`} style={{ width: Math.round(size * 0.72) }} aria-hidden="true">
      <Icon name={icon} size={Math.round(size * 0.66)} stroke={1.6} />
    </span>
  )
}
