import { chromium } from 'playwright'
import { SHOTS } from './lib.mjs'
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto('http://localhost:4173/'); await p.waitForTimeout(2500)
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(2500)   // let the first-visit store finish
await p.reload(); await p.waitForTimeout(1800)
await ctx.setOffline(true); await p.waitForTimeout(900)
const notice = await p.locator('#offline').count()
const pic = await p.evaluate(() => { const i = document.querySelector('#offline img'); return i ? i.naturalWidth : -1 })
await p.screenshot({ path: SHOTS + 'offline.png' })
await p.reload().catch(() => {}); await p.waitForTimeout(1800)
const shell = await p.locator('#start').count()
const hero = await p.evaluate(() => document.querySelector('.hero img')?.naturalWidth ?? 0)
const icon = await p.evaluate(() => document.querySelector('.ico')?.naturalWidth ?? 0)
await ctx.setOffline(false); await p.waitForTimeout(700)
console.log(JSON.stringify({ noticeShown: notice === 1, offlinePictureLoaded: pic > 0, appOpensOffline: shell === 1, heroFromCache: hero > 0, iconsFromCache: icon > 0, noticeClears: await p.locator('#offline').count() === 0, errors: errs.length }))
await b.close()
