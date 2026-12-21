// Do the depth and motion effects actually respond? Measured, not assumed.
import { chromium } from 'playwright'
import { open, SHOTS } from './lib.mjs'
const b = await chromium.launch()
const out = {}
const tf = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? getComputedStyle(e).transform : null }, sel)

// ---- Desktop: pointer effects
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' }); const p = await ctx.newPage()
  await open(p, { hash: 'wizard' }); await p.click('#next'); await p.waitForTimeout(1200)
  const tile = p.locator('#opt-it'); const box = await tile.boundingBox()
  const rest = await tf(p, '#opt-it .tilt')
  await p.mouse.move(box.x + box.width * 0.82, box.y + box.height * 0.2, { steps: 8 }); await p.waitForTimeout(500)
  out.tileTiltRest = rest; out.tileTiltHover = await tf(p, '#opt-it .tilt')
  out.tileLift = await p.evaluate(() => getComputedStyle(document.querySelector('#opt-it .tilt')).getPropertyValue('--lift'))
  out.tileGlare = await p.evaluate(() => getComputedStyle(document.querySelector('#opt-it .tilt-glare')).opacity)
  await p.screenshot({ path: SHOTS + 'fx-tile-hover.png', clip: { x: box.x - 220, y: box.y - 40, width: 660, height: 300 } })
  // hero parallax: the painting shifts against the pointer
  await p.mouse.move(100, 100, { steps: 4 }); await p.waitForTimeout(900); const a = await tf(p, '.wiz-room .hero-img')
  await p.mouse.move(1340, 800, { steps: 4 }); await p.waitForTimeout(900); const c = await tf(p, '.wiz-room .hero-img')
  out.heroParallaxMoves = a !== c
  // route cards
  await open(p, { hash: 'path' }); const rb = await p.locator('#path-study').boundingBox()
  await p.mouse.move(rb.x + rb.width * 0.2, rb.y + rb.height * 0.25, { steps: 8 }); await p.waitForTimeout(500)
  out.routeTilt = await tf(p, '#path-study .tilt')
  await p.screenshot({ path: SHOTS + 'fx-route-hover.png' })
  // screen change: two screens overlap mid-move, each transformed in depth
  await p.click('#path-study'); await p.waitForTimeout(170)
  out.midTransition = await p.evaluate(() => [...document.querySelectorAll('.view')].map(v => ({ leaving: v.classList.contains('leaving'), z: getComputedStyle(v).zIndex, op: (+getComputedStyle(v).opacity).toFixed(2), tf: getComputedStyle(v).transform.slice(0, 9) })))
  await p.screenshot({ path: SHOTS + 'fx-transition.png' })
  await p.waitForTimeout(900)
  out.afterTransition = await p.evaluate(() => [...document.querySelectorAll('.view')].map(v => getComputedStyle(v).transform))
  // side-to-side between sections
  await open(p, { hash: 'home', me: 'apply' }); await p.click('#tab-journey'); await p.waitForTimeout(190)
  out.sideTransition = await p.evaluate(() => [...document.querySelectorAll('.view')].map(v => ({ leaving: v.classList.contains('leaving'), tf: getComputedStyle(v).transform.slice(0, 8) })))
  await p.screenshot({ path: SHOTS + 'fx-side.png' }); await p.waitForTimeout(1300)
  // journey row: side places turn away, the middle one faces the viewer
  out.places = await p.evaluate(() => [...document.querySelectorAll('.place')].map(e => { const m = new DOMMatrix(getComputedStyle(e).transform); return +(Math.asin(Math.max(-1, Math.min(1, -m.m13))) * 180 / Math.PI).toFixed(0) }))
  const sel0 = await p.evaluate(() => document.querySelector('.place button[aria-current]')?.id)
  await p.click('#node-arrive'); await p.waitForTimeout(1400)
  out.journeySelect = [sel0, await p.evaluate(() => document.querySelector('.place button[aria-current]')?.id)]
  out.worldPlace = await p.evaluate(() => document.querySelectorAll('.world i').length)
  await p.keyboard.press('Tab'); await p.locator('.flow').focus(); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1200)
  out.journeyKey = await p.evaluate(() => document.querySelector('.place button[aria-current]')?.id)
  await p.screenshot({ path: SHOTS + 'fx-journey.png' })
  // motes: the canvas has light on it
  await open(p, {}); await p.waitForTimeout(1500)
  out.motesLit = await p.evaluate(() => { const c = document.querySelector('.motes'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++; return n })
  await ctx.close()
}
// ---- Phone: drag a match, tilt the phone
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' }); const p = await ctx.newPage()
  await open(p, { hash: 'matches', me: 'matches' }); await p.waitForTimeout(600)
  const box = await p.locator('.mcard.top').boundingBox()
  await p.mouse.move(box.x + 195, box.y + 90); await p.mouse.down(); await p.mouse.move(box.x + 195 + 96, box.y + 90, { steps: 8 }); await p.waitForTimeout(250)
  const m = await p.evaluate(() => { const e = document.querySelector('.mcard.top'); const s = getComputedStyle(e).transform; const d = new DOMMatrix(s); return { is3d: s.startsWith('matrix3d'), yaw: +(Math.asin(Math.max(-1, Math.min(1, -d.m13))) * 180 / Math.PI).toFixed(1), stamp: (+getComputedStyle(document.querySelector('.stamp.yes')).opacity).toFixed(2) } })
  out.deckDrag = m; await p.screenshot({ path: SHOTS + 'fx-drag.png' }); await p.mouse.up(); await p.waitForTimeout(600)
  out.deckBack = await p.evaluate(() => [...document.querySelectorAll('.mcard')].map(e => new DOMMatrix(getComputedStyle(e).transform).m43.toFixed(0)))
  // tilt the phone: the painting answers (simulated tilt events, after the opening push has settled)
  await open(p, { hash: 'home', me: 'partial' }); await p.waitForTimeout(3600)
  const tiltTo = (beta, gamma) => p.evaluate(([b, g]) => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: g })), [beta, gamma])
  await tiltTo(40, 0); await p.waitForTimeout(900)
  const t0 = await tf(p, '.home-hero .hero-img')
  await tiltTo(52, 14); await p.waitForTimeout(1200)
  const t1 = await tf(p, '.home-hero .hero-img')
  out.phoneTiltMoves = t0 !== t1
  // and it eases back to rest when the phone is held still at the new angle
  for (let i = 0; i < 260; i++) await tiltTo(52, 14)
  await p.waitForTimeout(1500)
  out.phoneTiltSettles = (await tf(p, '.home-hero .hero-img')) !== t1
  // scroll parallax: the painting falls behind the page
  const s0 = await tf(p, '.home-hero .hero-img'); await p.evaluate(() => document.querySelector('.view').scrollTo(0, 140)); await p.waitForTimeout(600)
  out.scrollParallaxMoves = s0 !== await tf(p, '.home-hero .hero-img')
  // press-tilt on touch
  await open(p, { hash: 'wizard' }); await p.click('#next'); await p.waitForTimeout(1000)
  const tb = await p.locator('#opt-health').boundingBox()
  await p.touchscreen.tap(tb.x + tb.width * 0.8, tb.y + tb.height * 0.3); await p.waitForTimeout(700)
  out.touchSelect = await p.locator('#opt-health').getAttribute('aria-checked')
  await p.screenshot({ path: SHOTS + 'fx-phone-selected.png' })
  await ctx.close()
}
// ---- Reduced motion: everything holds still
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block' }); const p = await ctx.newPage()
  await open(p, { hash: 'journey', me: 'apply' })
  out.reducedPlaces = await p.evaluate(() => [...document.querySelectorAll('.place')].every(e => getComputedStyle(e).transform === 'none'))
  await open(p, {}); await p.mouse.move(100, 100); await p.waitForTimeout(500); const a = await tf(p, '.hero-img'); await p.mouse.move(1300, 800); await p.waitForTimeout(700)
  out.reducedHeroStill = a === await tf(p, '.hero-img') && (a === 'none')
  out.reducedMotes = await p.evaluate(() => { const c = document.querySelector('.motes'); const d = c.getContext('2d').getImageData(0, 0, Math.max(1, c.width), Math.max(1, c.height)).data; return d.some(v => v > 0) })
  await ctx.close()
}
console.log(JSON.stringify(out, null, 1)); await b.close()
