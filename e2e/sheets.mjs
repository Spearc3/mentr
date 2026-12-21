import { chromium } from 'playwright'
import { open, SHOTS } from './lib.mjs'
const b = await chromium.launch()
for (const [tag, w, h, theme] of [['p', 390, 844, 'light'], ['d', 1440, 900, 'dark'], ['l', 844, 390, 'light']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme, deviceScaleFactor: w < 900 ? 2 : 1, hasTouch: w < 900, serviceWorkers: 'block' }); const p = await ctx.newPage()
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  await open(p, { hash: 'home', me: 'partial' })
  await p.click('#see-gaps'); await p.waitForTimeout(900); await p.screenshot({ path: SHOTS + `sheet-${tag}-gaps.png` })
  const box = await p.evaluate(() => { const s = document.querySelector('.sheet').getBoundingClientRect(); return [Math.round(s.left), Math.round(s.top), Math.round(s.right), Math.round(s.bottom), innerWidth, innerHeight] })
  await p.keyboard.press('Escape'); await p.waitForTimeout(600)
  const closed = await p.locator('.sheet').count() === 0
  await p.click('#lang-pill'); await p.waitForTimeout(800); await p.click('.sheet .langs button[lang=ta]'); await p.waitForTimeout(700); await p.screenshot({ path: SHOTS + `sheet-${tag}-lang.png` })
  const lang = await p.evaluate(() => document.documentElement.dataset.lang)
  await p.locator('.scrim').click({ position: { x: 5, y: 5 } }); await p.waitForTimeout(600)
  if (tag !== 'l') { await p.click('#tab-guide'); await p.waitForTimeout(1000); await p.click('#fact-fees'); await p.waitForTimeout(900); await p.screenshot({ path: SHOTS + `sheet-${tag}-guide.png` }) }
  console.log(tag, 'sheet box', JSON.stringify(box), 'escape closes', closed, 'language switched to', lang, 'errors', errs.length)
  await ctx.close()
}
await b.close()
