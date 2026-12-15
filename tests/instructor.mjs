// Run the real browser client against a synthetic Supabase Auth service.
import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const api = 'https://edubox-test.invalid'
process.env.VITE_SUPABASE_URL = api
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'test-only'
process.env.VITE_LIVE_ENABLED = 'true'
const server = await createServer({ server: { port: 5197, host: '127.0.0.1', hmr: false } })
let browser
try {
  await server.listen()
  const url = server.resolvedUrls.local[0]
  const user = { id: randomUUID(), email: 'instructor@example.test', is_anonymous: false }
  const session = {
    user,
    access_token: 'fake-access',
    refresh_token: 'fake-refresh',
    token_type: 'bearer',
    expires_in: 3600,
  }
  let saved,
    requested,
    redirectTo,
    authorized = false
  const errors = []
  browser = await chromium.launch({ executablePath: process.env.EDUBOX_CHROMIUM })
  const context = await browser.newContext({ viewport: { width: 360, height: 800 } })
  await context.route('**/*', async (route) => {
    const req = route.request()
    const { origin, pathname } = new URL(req.url())
    if (origin === new URL(url).origin) return route.continue()
    if (origin !== api) return route.abort()
    const reply = (json, status = 200) =>
      route.fulfill({ status, json, headers: { 'access-control-allow-origin': '*' } })
    if (pathname === '/auth/v1/recover') {
      requested = req.postDataJSON().email
      // Without redirect_to, the browser origin points to the blog, outside /edubox/.
      redirectTo = new URL(req.url()).searchParams.get('redirect_to')
      return reply({})
    }
    if (pathname === '/auth/v1/user') {
      if (req.method() === 'PUT') saved = req.postDataJSON().password
      return reply(user)
    }
    if (pathname === '/auth/v1/token') {
      const data = req.postDataJSON()
      if (saved && data.email === user.email && data.password === saved) return reply(session)
      return reply({ message: 'Invalid login credentials' }, 400)
    }
    if (pathname === '/auth/v1/logout') return reply({})
    if (pathname === '/rest/v1/rpc/activate_live_host') return reply(authorized)
    if (pathname === '/rest/v1/rpc/live_api' && authorized) return reply([])
    errors.push(pathname)
    return reply({}, 400)
  })
  const page = await context.newPage()
  page.on('pageerror', (err) => errors.push(err.message))
  const field = (name) => page.locator('input[name="' + name + '"]')
  const click = (name) => page.getByText(name, { exact: true }).click({ timeout: 5000 })
  await page.goto(url + '#/live/new')
  await expect(field('password')).toHaveAttribute('autocomplete', 'current-password')
  await field('email').fill(user.email)
  await field('password').fill(randomUUID())
  await click('로그인')
  await expect(page.getByRole('alert')).toContainText('확인하세요')
  await click('처음 비밀번호 설정 · 비밀번호 찾기')
  await expect(field('email')).toHaveValue(user.email)
  await click('비밀번호 설정 메일 받기')
  await expect(page.getByRole('status')).toContainText('Reset Password')
  assert.equal(requested, user.email)
  assert.equal(redirectTo, new URL('/edubox/', url).href)

  const { user: _, ...params } = session
  const openLink = async (hash) => {
    await page.goto('about:blank')
    await page.goto(redirectTo + '#' + hash)
  }
  await openLink(new URLSearchParams({ ...params, type: 'recovery' }))
  await expect(field('confirm')).toBeVisible()
  assert.equal(new URL(page.url()).hash, '#/live/password')
  const secret = randomUUID()
  await field('password').fill(secret)
  await field('confirm').fill(randomUUID())
  await click('비밀번호 저장')
  await expect(page.getByRole('alert')).toContainText('일치하지')
  assert.equal(saved, undefined)
  await field('confirm').fill(secret)
  await click('비밀번호 저장')
  await expect(page.getByRole('status')).toContainText('저장했습니다')
  assert.equal(saved, secret)
  await openLink('error=access_denied&error_code=otp_expired&error_description=expired')
  await expect(page.getByRole('alert')).toContainText('만료')
  await expect(field('confirm')).toHaveCount(0)
  const next = await context.newPage()
  await next.goto(url + '#/live/new')
  await expect(next.getByRole('alert')).toContainText('등록된 강사')
  authorized = true
  await next.locator('input[name=email]').fill(user.email)
  await next.locator('input[name=password]').fill(secret)
  await next.getByRole('button', { name: '로그인', exact: true }).click()
  await expect(next.getByText('강의실 개설')).toBeVisible()
  await next.getByText('로그아웃').click()
  await expect(next.locator('input[name=password]')).toBeVisible()
  await next.reload()
  await next.locator('input[name=email]').fill(user.email)
  await next.locator('input[name=password]').fill(secret)
  await next.getByRole('button', { name: '로그인', exact: true }).click()
  await next.getByText('비밀번호 설정 · 변경').click()
  await expect(next.locator('input[name=confirm]')).toBeVisible()
  assert.deepEqual(errors, [])
  console.log(
    'Passed password login, recovery, mismatch, expiry, host authorization and signed-in password settings.',
  )
} finally {
  await browser?.close()
  await server.close()
}
