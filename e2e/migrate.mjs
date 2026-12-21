// State saved by the previous version (no "seen" stage) must open quietly, without replaying an arrival.
import { chromium } from 'playwright'
import { ME, URL } from './lib.mjs'
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto(URL + '#home'); await p.evaluate(s => localStorage.setItem('disa-demo-v1', s), JSON.stringify({ state: { lang: 'en', screen: 'home', me: ME.apply, others: [] }, version: 0 }))
await p.reload(); await p.waitForTimeout(2200)
const r = await p.evaluate(() => ({ gate: document.querySelectorAll('.gate').length, home: !!document.querySelector('#next-step'), saved: JSON.parse(localStorage['disa-demo-v1']) }))
console.log(JSON.stringify({ arrivalReplayed: r.gate > 0, homeShown: r.home, savedVersion: r.saved.version, seen: r.saved.state.seen, navSaved: 'nav' in r.saved.state, errors: errs.length }))
await b.close()
