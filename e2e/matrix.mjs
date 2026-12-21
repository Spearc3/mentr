// Every screen at every size: nothing may scroll sideways, be clipped, or have its main control covered.
import { chromium } from 'playwright'
import { open, SIZES } from './lib.mjs'
const SCREENS = [
  ['welcome', {}, '#start'], ['path', { hash: 'path' }, '#path-job'], ['wizard', { hash: 'wizard' }, '#next'],
  ['wizard-field', { hash: 'wizard', steps: 1 }, '#next'], ['wizard-german', { hash: 'wizard', steps: 3 }, '#next'],
  ['home', { hash: 'home', me: 'partial' }, '#next-step'], ['home-review', { hash: 'home', me: 'review' }, '#see-gaps'],
  ['docs', { hash: 'docs', me: 'partial' }, '#submit'], ['locked', { hash: 'matches', me: 'review' }, null],
  ['deck', { hash: 'matches', me: 'matches' }, '#yes'], ['picks', { hash: 'matches', me: 'liked' }, '#pick-l-hotel'],
  ['chosen', { hash: 'matches', me: 'apply' }, null], ['journey', { hash: 'journey', me: 'visa' }, '#task-visa\\.attend'],
  ['guide', { hash: 'guide', me: 'apply' }, '#fact-anabin'], ['chat', { hash: 'chat', me: 'apply' }, '#chat-input'],
  ['ready', { hash: 'ready', me: 'apply' }, '#ready-chat'], ['gate', { hash: 'home', me: 'apply', seen: 'matches' }, '#gate-go'],
  ['advisor', { hash: 'advisor', me: 'review' }, '#exit-advisor'],
]
const langs = (process.argv[2] || 'en,ta').split(',')
const only = process.argv[3]?.split(',')
const b = await chromium.launch(); let bad = 0, total = 0
for (const lang of langs) for (const [sz, [w, h]] of Object.entries(SIZES)) {
  if (only && !only.includes(sz)) continue
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1100, serviceWorkers: 'block' })
  const p = await ctx.newPage(); const errs = []
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  for (const [name, o, target] of SCREENS) {
    total++
    await open(p, { ...o, lang, wait: 1300 })
    for (let i = 0; i < (o.steps ?? 0); i++) { await p.click('#next'); await p.waitForTimeout(600) }
    if (name === 'gate') await p.waitForTimeout(1500)
    const m = await p.evaluate(async t => {
      const r = {}
      // 1. No scroller may scroll sideways (rows that are meant to are excluded).
      const side = [...document.querySelectorAll('.view, .split-body, .sheet, .mscroll')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className.split(' ')[0])
      if (document.documentElement.scrollWidth > innerWidth + 1) side.push('document')
      if (side.length) r.sideways = side
      // 2. Headings, buttons and choices must sit inside the window.
      const inRow = e => e.closest('.flow, .road-strip, .leaving, .advisor aside ul')
      const clip = [...document.querySelectorAll('h1, h2, .btn, .tile, .route, .chip, .langs button, .doc, .fact, .nextcard, .panel, .tabs button')]
        .filter(e => { if (inRow(e)) return false; const c = e.getBoundingClientRect(); return c.width > 0 && (c.right > innerWidth + 1 || c.left < -1) })
        .map(e => (e.className || e.tagName).toString().split(' ')[0])
      if (clip.length) r.clipped = [...new Set(clip)]
      // 3. Text must not be cut off inside its own box.
      const cut = [...document.querySelectorAll('h1, h2, .btn, .tile-label b, .route-t b, .next-t b, .doc-t b, .fact b, .place-t b')]
        .filter(e => !inRow(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible').map(e => e.textContent.slice(0, 16))
      if (cut.length) r.cut = cut
      // 4. The screen's main control must be reachable: scrolled into view, it is what a tap would hit.
      if (t) {
        const e = document.querySelector(t)
        if (!e) r.target = 'missing ' + t
        else {
          e.scrollIntoView({ block: 'center' }); await new Promise(f => setTimeout(f, 160))
          const c = e.getBoundingClientRect(); const hit = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)
          if (!(hit && (e === hit || e.contains(hit) || hit.contains(e) || hit.closest('label')?.contains(e)))) r.target = t + ' covered by ' + (hit?.className || hit?.tagName)
          if (c.height <= innerHeight && (c.top < -1 || c.bottom > innerHeight + 1)) r.target = t + ' off screen'
          if (c.height > innerHeight) r.target = t + ' taller than the screen (' + Math.round(c.height) + ')'
        }
      }
      // 5. Tap targets big enough to hit.
      const small = [...document.querySelectorAll('button:not([disabled]), a[href], input:not([type=file]):not([hidden])')].filter(e => {
        if (e.closest('.demo, .leaving, .tasks, .adv-matches') || e.classList.contains('why') || e.classList.contains('link') || e.classList.contains('node')) return false
        const c = e.getBoundingClientRect(); return c.width > 0 && (c.height < 32 || c.width < 32) })
        .map(e => (e.id || e.className || e.tagName).toString().slice(0, 18))
      if (small.length) r.small = [...new Set(small)]
      return r
    }, target)
    if (Object.keys(m).length) { bad++; console.log(lang, sz, name, JSON.stringify(m)) }
  }
  const uniq = [...new Set(errs)]
  if (uniq.length) { bad++; console.log(lang, sz, 'CONSOLE', uniq.slice(0, 3)) }
  await ctx.close()
}
console.log('checked', total, 'problems', bad); await b.close()
