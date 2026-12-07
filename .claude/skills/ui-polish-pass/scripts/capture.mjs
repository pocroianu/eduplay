// Screenshot every surface at desktop (full page) and mobile.
// usage: node capture.mjs <outDir> [options]   env: BASE_URL (default http://localhost:3100), ONLY=teacher,student,...
import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(here, '../../../..')
const appDir = path.join(repoRoot, 'edu-play-core')
const compareScript = path.join(here, 'compare.py')

function printHelp() {
  console.log(`Usage: node capture.mjs <outDir> [options]

Options:
  --help                      Show this help message and exit
  --routes=/a,/b              Filter captured routes across matching roles
  --viewports=desk,mob        Filter viewports (default: desk,mob)
  --serve                     Start Next.js production server in edu-play-core
  --port=3106                 Port for --serve (default: 3106)
  --before=<dir>              Before screenshots directory for compare.py
  --compare=<dir>             Output directory for compare.py side-by-side PNGs

Environment:
  BASE_URL                    Target base URL (default: http://localhost:3100)
  ONLY                        Comma-separated role filter (e.g. teacher,student)`)
}

const args = process.argv.slice(2)
let out = null
let routesFilter = null
let viewportsFilter = null
let serve = false
let port = 3106
let beforeDir = null
let compareDir = null

for (const arg of args) {
  if (arg === '--help' || arg === '-h') {
    printHelp()
    process.exit(0)
  } else if (arg.startsWith('--routes=')) {
    routesFilter = new Set(arg.slice('--routes='.length).split(',').filter(Boolean))
  } else if (arg.startsWith('--viewports=')) {
    viewportsFilter = new Set(arg.slice('--viewports='.length).split(',').filter(Boolean))
  } else if (arg === '--serve') {
    serve = true
  } else if (arg.startsWith('--port=')) {
    port = Number(arg.slice('--port='.length)) || 3106
  } else if (arg.startsWith('--before=')) {
    beforeDir = arg.slice('--before='.length)
  } else if (arg.startsWith('--compare=')) {
    compareDir = arg.slice('--compare='.length)
  } else if (!arg.startsWith('-') && !out) {
    out = arg
  }
}

if (!out) {
  printHelp()
  process.exit(1)
}
fs.mkdirSync(out, { recursive: true })

if (serve) {
  process.env.BASE_URL = `http://127.0.0.1:${port}`
}

const { requireApp, BASE, ONLY, VIEWPORTS, SURFACES, shotName } = await import('./surfaces.mjs')
const { chromium } = requireApp('@playwright/test')

async function waitForServer(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url)
      if (res.status === 200) return
    } catch {}
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`Server at ${url} did not return HTTP 200 within ${timeoutMs}ms`)
}

let serverProc = null
let browser = null

try {
  if (serve) {
    serverProc = spawn('npx', ['next', 'start', '-p', String(port), '-H', '127.0.0.1'], {
      cwd: appDir,
      stdio: 'ignore',
      shell: process.platform === 'win32',
    })
    await waitForServer(`${BASE}/login/elev`)
  }

  const activeViewports = viewportsFilter
    ? VIEWPORTS.filter(([vp]) => viewportsFilter.has(vp))
    : VIEWPORTS

  browser = await chromium.launch()
  for (const [role, cfg] of Object.entries(SURFACES)) {
    if (ONLY && !ONLY.includes(role)) continue
    const routes = routesFilter ? cfg.routes.filter((r) => routesFilter.has(r)) : cfg.routes
    if (routes.length === 0) continue

    for (const [vp, viewport] of activeViewports) {
      const ctx = await browser.newContext({ viewport, locale: 'ro-RO' })
      const p = await ctx.newPage()
      try {
        if (cfg.login) await cfg.login(p)
        for (const r of routes) {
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
} finally {
  if (browser) await browser.close()
  if (serverProc?.pid) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(serverProc.pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      try {
        process.kill(serverProc.pid, 'SIGTERM')
      } catch {}
    }
  }
}

if (beforeDir && compareDir) {
  const res = spawnSync('python', [compareScript, beforeDir, out, compareDir], { stdio: 'inherit' })
  if (res.status !== 0) process.exit(res.status ?? 1)
}
