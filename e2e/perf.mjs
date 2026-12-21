// First load on a slow phone connection, and how heavy a screen change is.
import { chromium } from 'playwright'
import { open } from './lib.mjs'
const b = await chromium.launch()
const measure = async (label, w, h, dpr, url) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, serviceWorkers: 'block', hasTouch: w < 900, isMobile: w < 900 }); const p = await ctx.newPage()
  const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 })
  await p.addInitScript(() => {
    window.__cls = 0; window.__long = 0
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = [Math.round(e.startTime), (e.url || '').split('/').pop() || e.element?.tagName] }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__long += e.duration }).observe({ type: 'longtask', buffered: true })
  })
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(5000)
  const r = await p.evaluate(() => {
    const res = performance.getEntriesByType('resource'); const kb = t => Math.round(res.filter(t).reduce((s, e) => s + e.encodedBodySize, 0) / 1024)
    return { fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? -1), lcp: window.__lcp, cls: +window.__cls.toFixed(3), longTaskMs: Math.round(window.__long),
      kbTotal: kb(() => true), kbImages: kb(e => /\.(webp|png)$/.test(e.name)), kbCode: kb(e => /\.(js|css)$/.test(e.name)), kbFonts: kb(e => e.name.endsWith('.woff2')), requests: res.length }
  })
  console.log(label, JSON.stringify(r)); await ctx.close()
}
await measure('phone first visit, slow 4G + 4x slower CPU:', 390, 844, 3, 'http://localhost:4173/')
await measure('laptop first visit, same throttle:', 1366, 768, 1, 'http://localhost:4173/')
// Smoothness of a screen change and of the journey row on a throttled CPU.
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); const p = await ctx.newPage()
  const cdp = await ctx.newCDPSession(p); await open(p, { hash: 'home', me: 'apply' }); await p.waitForTimeout(1500)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const frames = async act => {
    await p.evaluate(() => { window.__f = []; let last = performance.now(); const tick = t => { window.__f.push(t - last); last = t; window.__raf = requestAnimationFrame(tick) }; window.__raf = requestAnimationFrame(tick) })
    await act(); await p.waitForTimeout(900)
    return p.evaluate(() => { cancelAnimationFrame(window.__raf); const f = window.__f.slice(1); const slow = f.filter(x => x > 34).length; return { frames: f.length, worstMs: Math.round(Math.max(...f)), over34ms: slow, avgMs: +(f.reduce((a, b) => a + b, 0) / f.length).toFixed(1) } })
  }
  console.log('screen change Home -> Journey (4x slower CPU):', JSON.stringify(await frames(() => p.click('#tab-journey'))))
  console.log('journey row scroll:', JSON.stringify(await frames(() => p.click('#node-arrive'))))
  console.log('screen change Journey -> Guide:', JSON.stringify(await frames(() => p.click('#tab-guide'))))
  await ctx.close()
}
await b.close()
