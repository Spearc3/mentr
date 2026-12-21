// The whole journey, as a person would do it: onboarding, documents, advisor approval, matches, every stage, the end.
import { chromium } from 'playwright'
import { URL } from './lib.mjs'
const W = +process.env.W || 390, H = +process.env.H || 844
const lang = process.argv[2] || 'en', path = process.argv[3] || 'ausbildung', reduce = process.env.REDUCE === '1'
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1100, reducedMotion: reduce ? 'reduce' : 'no-preference' })
const p = await ctx.newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
const note = []
const settle = (ms = 750) => p.waitForTimeout(ms)
const tap = async sel => { await p.locator(sel).first().click(); }
const sideways = async where => { const o = await p.evaluate(() => [...document.querySelectorAll('.view:not(.leaving), .split-body')].some(e => e.scrollWidth > e.clientWidth + 1)); if (o) note.push('sideways scroll at ' + where) }
const gate = async (expect) => {
  await p.waitForSelector('#gate-go', { timeout: 6000 }).catch(() => note.push('no arrival moment for ' + expect))
  await settle(900); const title = await p.locator('#gate-title').textContent().catch(() => '')
  await tap('#gate-go'); await settle(900)
  if (await p.locator('.gate').count()) note.push('arrival moment did not close: ' + expect)
  return title
}
await p.goto(URL); await settle(1500)
if (lang !== 'en') await tap(`.langs button[lang=${lang}]`)
await tap('#start'); await settle(); await sideways('path')
await tap(`#path-${path}`); await settle()
await p.fill('#q-name', 'Tharushi'); await tap('#next'); await settle(600)
const answers = { field: '#opt-engineering', edu: '#opt-al', german: '#opt-B1', english: '#opt-B2', funds: '#opt-partial' }
for (let i = 0; i < 9; i++) {
  if (await p.locator('#next-step').count()) break
  const cls = await p.locator('.wizard').getAttribute('class')
  const q = cls.match(/q-(\w+)/)[1]
  if (answers[q]) await tap(answers[q])
  else if (q === 'when') await p.locator('.opts .tile').nth(2).click()
  await sideways('question ' + q)
  await tap('#next'); await settle(650)
}
await settle(900)
if (!await p.locator('#next-step').count()) note.push('did not reach home')
if (await p.locator('.gate').count()) note.push('arrival moment shown too early')
// matches must be locked before approval
await tap('#tab-matches'); await settle(); if (await p.locator('.mcard').count()) note.push('LEAK: matches visible before approval')
await tap('#tab-home'); await settle()
await tap('#next-step'); await settle()
const docs = await p.locator('[id^=doc-]:not(#doc-file)').count()
for (let i = 0; i < docs; i++) {
  const id = await p.locator('.doc').nth(i).locator('.chip').getAttribute('id')
  await p.locator('#' + id).click(); await p.setInputFiles('#doc-file', { name: id + '.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') }); await p.waitForTimeout(150)
}
await sideways('documents'); await tap('#submit'); await settle()
const g1 = await gate('review')
// advisor verifies and releases
await p.evaluate(() => { location.hash = 'advisor' }); await settle(900)
await p.setViewportSize({ width: 1280, height: 800 })
await tap('#cand-me'); await settle(400)
for (const v of await p.locator('[id^=verify-]').all()) { await p.locator('[id^=verify-]').first().click(); await p.waitForTimeout(80) }
await settle(300)
// When nothing is fully eligible the advisor chooses by hand, as a person would.
if (await p.locator('#release').isDisabled()) { await p.locator('[id^=rel-]').first().check(); await settle(200) }
await tap('#release'); await settle(400)
await p.setViewportSize({ width: W, height: H }); await tap('#exit-advisor'); await settle(900)
await p.evaluate(() => { history.replaceState(null, '', location.pathname) })
const g2 = await gate('matches'); await settle(900)
const cards = await p.locator('.mcard').count()
if (!cards) note.push('no match cards after the arrival moment')
// drag the first card away for real, then use the buttons
const box = await p.locator('.mcard.top').boundingBox()
if (box) { const y = box.y + 80; await p.mouse.move(box.x + box.width / 2, y); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2 + 80, y, { steps: 6 }); await p.mouse.move(box.x + box.width + 220, y, { steps: 8 }); await p.mouse.up(); await settle(900) }
while (await p.locator('#yes').count()) { await tap('#yes'); await settle(900) }
await sideways('picks')
await p.locator('[id^=pick-]').first().click(); await settle(900)
const g3 = await gate('apply'); await settle(700)
// tick every task, stepping through each arrival
let gates = 0
for (let guard = 0; guard < 60; guard++) {
  if (await p.locator('#ready-chat').count()) break
  if (await p.locator('#gate-go').count()) { await gate('stage'); gates++; continue }
  const todo = p.locator('.tasks li:has(input:not(:checked):not(:disabled)) label').first()
  if (await todo.count()) { await todo.click(); await p.waitForTimeout(260) } else await p.waitForTimeout(300)
}
await settle(1500)
if (!await p.locator('#ready-chat').count()) note.push('did not reach the final screen')
await sideways('ready')
await tap('#ready-chat'); await settle(); await p.fill('#chat-input', 'Thank you!'); await p.keyboard.press('Enter'); await settle(400)
if (!await p.locator('.bubble.mine').count()) note.push('message not sent')
await tap('#tab-journey'); await settle(); await sideways('journey after the end')
await tap('#tab-guide'); await settle(); await tap('#fact-fees'); await settle(500)
console.log(`${lang} ${path} ${W}x${H}${reduce ? ' reduced-motion' : ''}: docs ${docs}, cards ${cards}, stage arrivals ${3 + gates}, first "${(g1 || '').trim()}"`, note.length ? 'PROBLEMS ' + JSON.stringify(note) : 'ok', errs.length ? 'ERRORS ' + JSON.stringify([...new Set(errs)].slice(0, 3)) : '')
await b.close()
