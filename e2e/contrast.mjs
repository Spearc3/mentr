// Is body text still readable where it sits on the tinted backdrop? Sample the real pixels behind it.
import { chromium } from 'playwright'
import { open } from './lib.mjs'
const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const b = await chromium.launch(); let worst = 99; const rows = []
for (const theme of ['light', 'dark']) for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme, serviceWorkers: 'block' }); const p = await ctx.newPage()
  for (const [name, o, sels] of [
    ['path', { hash: 'path' }, ['.lead', '.title', '.demo span']], ['wizard', { hash: 'wizard' }, ['.muted', '.wiz-count', '.title']],
    ['home', { hash: 'home', me: 'partial' }, ['.lockline p', '.home-hi small', '.demo span']], ['journey', { hash: 'journey', me: 'apply' }, ['.page-h .lead', '.place-detail .lead']],
    ['guide', { hash: 'guide', me: 'apply' }, ['.page-h .lead']], ['docs', { hash: 'docs', me: 'partial' }, ['.page-h .lead', '.progress span']], ['chat', { hash: 'chat', me: 'apply' }, ['.chat-head small']],
    ['locked', { hash: 'matches', me: 'review' }, ['.lead']], ['tabs', { hash: 'home', me: 'partial' }, ['#tab-guide small']],
  ]) {
    await open(p, { ...o, wait: 2200 })
    for (const sel of sels) {
      const info = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const c = e.getBoundingClientRect(); const col = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number); return { x: c.left, y: c.top, w: c.width, h: c.height, col } }, sel)
      if (!info || info.w < 4) continue
      await p.waitForTimeout(150)
      // Hide the text itself, then read what is behind it.
      await p.evaluate(s => { document.querySelector(s).style.visibility = 'hidden' }, sel)
      const buf = await p.screenshot({ clip: { x: Math.max(0, info.x), y: Math.max(0, info.y), width: Math.min(info.w, 240), height: Math.max(4, Math.min(info.h, 40)) } })
      await p.evaluate(s => { document.querySelector(s).style.visibility = '' }, sel)
      const px = await p.evaluate(async b64 => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; const out = []; for (let i = 0; i < d.length; i += 4 * 97) out.push([d[i], d[i + 1], d[i + 2]]); return out }, buf.toString('base64'))
      const least = Math.min(...px.map(bg => ratio(info.col, bg)))
      rows.push([theme, w, name, sel, least.toFixed(2)]); worst = Math.min(worst, least)
    }
  }
  await ctx.close()
}
rows.sort((a, c) => a[4] - c[4]); for (const r of rows.slice(0, 10)) console.log(r.join('  '))
console.log('checked', rows.length, 'text styles; lowest contrast', worst.toFixed(2)); await b.close()
