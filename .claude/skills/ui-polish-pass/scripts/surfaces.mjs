// Shared config for capture.mjs and audit.mjs: seeded logins and the routes worth checking per role.
// Accounts come from edu-play-core/tests/e2e/fixtures/test-data.ts (local seed).
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const appPkg = path.resolve(here, '../../../../edu-play-core/package.json')
export const requireApp = createRequire(appPkg)

export const BASE = process.env.BASE_URL || 'http://localhost:3100'
export const ONLY = process.env.ONLY?.split(',')

export const VIEWPORTS = [
  ['desk', { width: 1440, height: 900 }],
  ['mob', { width: 390, height: 844 }],
]

async function emailLogin(p, tab, email, password, urlPattern) {
  await p.goto(BASE + '/login')
  if (tab) await p.getByRole('button', { name: tab }).first().click().catch(() => {})
  await p.locator('input[type="email"]').fill(email)
  await p.locator('input[type="password"]').first().fill(password)
  await p.getByRole('button', { name: /autentificare/i }).click()
  await p.waitForURL(urlPattern, { timeout: 90000 })
}

export const SURFACES = {
  public: { kid: false, login: null, routes: ['/', '/login', '/login/elev', '/register', '/forgot-password'] },
  teacher: {
    kid: false,
    login: (p) => emailLogin(p, /Profesor/i, 'teacher@test.eduplay.ro', 'TestPassword123!', /teacher/),
    routes: ['/teacher', '/teacher/classes', '/teacher/assignments', '/teacher/activities', '/teacher/students', '/teacher/library', '/teacher/paths', '/teacher/assignments/new'],
  },
  parent: {
    kid: false,
    login: (p) => emailLogin(p, /Părinte/i, 'parinte@test.eduplay.ro', 'ParentPass123!', /parent/),
    routes: ['/parent', '/parent/activities', '/parent/notifications'],
  },
  admin: {
    kid: false,
    // Admins sign in through the same email form as teachers.
    login: (p) => emailLogin(p, /Profesor/i, 'admin@test.eduplay.ro', 'AdminPass123!', /admin/),
    routes: ['/admin', '/admin/users', '/admin/games'],
  },
  student: {
    kid: true,
    login: async (p) => {
      await p.goto(BASE + '/login/elev')
      await p.getByPlaceholder(/ex: andrei_m/i).fill('e2e.child.a')
      for (const d of '1234') await p.getByRole('button', { name: new RegExp(`^cifra ${d}$`, 'i') }).click()
      await p.getByRole('button', { name: /trimite pin-ul/i }).click()
      await p.waitForURL(/student/, { timeout: 90000 })
    },
    routes: ['/student', '/student/map', '/student/activities', '/student/games', '/student/rewards', '/student/progress', '/student/profile'],
  },
}

export const shotName = (role, vp, route) => `${role}_${vp}_${route.replace(/\//g, '_')}.png`
