import { chromium } from 'playwright'
import { open, SIZES, SHOTS } from './lib.mjs'
// usage: node view.mjs <size> <light|dark> <lang> [names...]
const [size = 'phone', theme = 'light', lang = 'en', ...only] = process.argv.slice(2)
const [w, h] = SIZES[size]
const SCREENS = [
  ['welcome', {}], ['path', { hash: 'path' }],
  ['q-name', { hash: 'wizard', steps: 0 }], ['q-field', { hash: 'wizard', steps: 1 }], ['q-edu', { hash: 'wizard', steps: 2 }],
  ['q-german', { hash: 'wizard', steps: 3 }], ['q-when', { hash: 'wizard', steps: 5 }], ['q-funds', { hash: 'wizard', me: 'study', steps: 6 }], ['q-exp', { hash: 'wizard', me: 'job', steps: 5 }],
  ['home', { hash: 'home', me: 'partial' }], ['home-review', { hash: 'home', me: 'review' }], ['home-apply', { hash: 'home', me: 'apply' }],
  ['docs', { hash: 'docs', me: 'partial' }], ['locked', { hash: 'matches', me: 'review' }], ['deck', { hash: 'matches', me: 'matches' }],
  ['picks', { hash: 'matches', me: 'liked' }], ['chosen', { hash: 'matches', me: 'apply' }], ['passed', { hash: 'matches', me: 'passed' }],
  ['journey', { hash: 'journey', me: 'apply' }], ['journey-visa', { hash: 'journey', me: 'visa' }], ['guide', { hash: 'guide', me: 'apply' }],
  ['chat', { hash: 'chat', me: 'apply' }], ['ready', { hash: 'ready', me: 'apply' }],
  ['gate', { hash: 'home', me: 'apply', seen: 'matches' }], ['gate-matches', { hash: 'home', me: 'matches', seen: 'review' }], ['advisor', { hash: 'advisor', me: 'review' }],
]
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme, deviceScaleFactor: w < 900 ? 2 : 1, hasTouch: w < 900, serviceWorkers: 'block' })
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
for (const [name, o] of SCREENS) {
  if (only.length && !only.includes(name)) continue
  await open(p, { ...o, lang })
  for (let i = 0; i < (o.steps ?? 0); i++) { await p.click('#next'); await p.waitForTimeout(650) }
  if (o.steps) await p.waitForTimeout(700)
  if (name.startsWith('gate')) await p.waitForTimeout(2400)
  await p.screenshot({ path: SHOTS + `${size}-${theme}-${lang}-${name}.png` })
}
console.log(size, theme, lang, 'errors', JSON.stringify([...new Set(errs)].slice(0, 6)))
await b.close()
