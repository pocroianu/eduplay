// axe-core (WCAG 2.2 AA) + tap-target audit on every surface, desktop and mobile.
// usage: node audit.mjs <out.json>   env: BASE_URL, ONLY
// Tap-target minimums follow .impeccable.md: 44px adult, 64px kid (student + /login/elev).
import fs from 'node:fs'
import { requireApp, BASE, ONLY, VIEWPORTS, SURFACES } from './surfaces.mjs'

const { chromium } = requireApp('@playwright/test')
const { AxeBuilder } = requireApp('@axe-core/playwright')
const out = process.argv[2]
if (!out) throw new Error('usage: node audit.mjs <out.json>')

const report = {}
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
        await p.waitForTimeout(600)
        const axe = await new AxeBuilder({ page: p })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .exclude('nextjs-portal')
          .analyze()
        const min = cfg.kid || r.startsWith('/login/elev') ? 64 : 44
        const smallTargets = await p.evaluate((min) => {
          const sel = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=link],[role=checkbox],[role=radio]'
          return [...document.querySelectorAll(sel)]
            .filter((el) => {
              if (el.closest('nextjs-portal')) return false
              const box = el.getBoundingClientRect()
              const cs = getComputedStyle(el)
              if (box.width === 0 || box.height === 0 || cs.visibility === 'hidden') return false
              if (el.tagName === 'A' && cs.display === 'inline' && el.closest('p')) return false // inline prose links are exempt
              return box.height < min - 0.5 || box.width < Math.min(min, 24)
            })
            .slice(0, 25)
            .map((el) => {
              const b = el.getBoundingClientRect()
              const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40)
              return `${Math.round(b.width)}x${Math.round(b.height)} <${el.tagName.toLowerCase()}> ${label}`
            })
        }, min)
        report[`${role} ${vp} ${r}`] = {
          axe: axe.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            n: v.nodes.length,
            ex: v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} :: ${(n.failureSummary || '').split('\n')[1] || ''}`),
          })),
          smallTargets,
        }
        console.log(role, vp, r, 'axe', axe.violations.length, 'small', smallTargets.length)
      }
    } catch (e) {
      console.log('FAIL', role, vp, e.message.split('\n')[0])
    }
    await ctx.close()
  }
}
await browser.close()
fs.writeFileSync(out, JSON.stringify(report, null, 1))
