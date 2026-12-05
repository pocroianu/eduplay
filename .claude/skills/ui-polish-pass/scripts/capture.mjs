// Screenshot every surface at desktop (full page) and mobile.
// usage: node capture.mjs <outDir>   env: BASE_URL (default http://localhost:3100), ONLY=teacher,student,...
import fs from 'node:fs'
import { requireApp, BASE, ONLY, VIEWPORTS, SURFACES, shotName } from './surfaces.mjs'

const { chromium } = requireApp('@playwright/test')
const out = process.argv[2]
if (!out) throw new Error('usage: node capture.mjs <outDir>')
fs.mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
for (const [role, cfg] of Object.entries(SURFACES)) {
  if (ONLY && !ONLY.includes(role)) continue
  for (const [vp, viewport] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport, locale: 'ro-RO' })
    const p = await ctx.newPage()
    try {
      if (cfg.login) await cfg.login(p)
      for (const r of cfg.routes) {
        await p.goto(BASE + r, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {})
        await p.waitForTimeout(800)
        const name = shotName(role, vp, r)
        await p.screenshot({ path: `${out}/${name}`, fullPage: vp === 'desk' })
        console.log('ok', name)
      }
    } catch (e) {
      console.log('FAIL', role, vp, e.message.split('\n')[0])
    }
    await ctx.close()
  }
}
await browser.close()
