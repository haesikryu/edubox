import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const url = 'http://127.0.0.1:5186/edubox/'
const browser = await chromium.launch({ executablePath: process.env.EDUBOX_CHROMIUM })
const errors = []
const page = async (width = 1250) => {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } })
  const p = await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push(e.message))
  await ctx.route('**/*', (r) =>
    r.request().url().startsWith('http://127.0.0.1:5186/') ? r.continue() : r.abort(),
  )
  return p
}
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
const see = (p, value) => expect(p.getByText(value, { exact: false }).first()).toBeVisible({ timeout: 9000 })
const fit = async (p) => assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
const shot = async (p, name) => {
  if (process.env.EDUBOX_SHOTS)
    await p.screenshot({ path: process.env.EDUBOX_SHOTS + '/' + name + '.png', fullPage: true })
}
const h = await page(),
  a = await page(390),
  b = await page(320)
try {
  await h.goto(url)
  await h.getByRole('link', { name: '실시간 수업' }).click()
  await h.getByText('강사로 수업 만들기').click()
  await click(h, '강의실 개설')
  await see(h, '교육생 초대')
  const invite = await h.getByLabel('참여 링크').inputValue()
  const screen = await h.context().newPage()
  await screen.goto(h.url().replace('/host/', '/present/'))
  for (const p of [a, b]) {
    await p.goto(invite)
    await click(p, '수업 입장')
    await see(p, '입장했습니다')
    await fit(p)
  }
  await see(h, '2명 입장')
  await click(h, '수업 시작')
  await see(h, '내용 더 보기')
  await click(h, '내용 더 보기')
  await see(a, '교안 단계 2 / 3')
  await expect(a.frameLocator('iframe').locator('.slide.active .frg.on').first()).toBeAttached()
  await click(a, '천천히')
  await expect(h.locator('.lv-signals')).toContainText('천천히1명')
  await fit(b)
  await a.getByLabel('교육생 질문').fill('예약 내역은 어떤 역할인가요?')
  await click(a, '질문 보내기')
  await see(h, '예약 내역은 어떤 역할인가요?')
  await h.getByLabel('강사 답변').fill('작업객체입니다.')
  await click(h, '개별 답변')
  await see(a, '작업객체입니다.')
  assert(!(await b.innerText('body')).includes('작업객체입니다.'))
  await shot(h, 'teacher')
  await click(h, '질문 열기')
  await see(screen, '확인하는 액터')
  await see(a, '확인하는 액터')
  await a.locator('.lv-choice').nth(0).click()
  await click(a, '답변 제출')
  await see(a, '제출 완료')
  await a.reload()
  await see(a, '제출 완료')
  await b.locator('.lv-choice').nth(1).click()
  await click(b, '답변 제출')
  await see(h, '2 / 2명 제출')
  await fit(h)
  await fit(a)
  await fit(b)
  await shot(h, 'responses')
  await shot(a, 'student')
  assert(!/정답|미응답|확인하는 주체/.test(await screen.innerText('body')))
  await click(h, '응답 마감')
  await see(a, '응답 마감')
  assert(!/정답|미응답|확인하는 주체/.test(await a.innerText('body')))
  await click(h, '결과 공개')
  await see(a, '확인하는 주체')
  await see(screen, '확인하는 주체')
  await see(a, '5명 미만')
  await click(h, '설명으로 복귀')
  await click(h, '질문 열기')
  await see(a, '보여 주는 액터')
  for (const p of [a, b]) {
    await see(p, '보여 주는 액터')
    await p.locator('.lv-choice').nth(0).click()
    await click(p, '답변 제출')
  }
  await see(h, '2 / 2명 제출')
  await click(h, '응답 마감')
  await see(h, '정답 1명 → 2명')
  h.once('dialog', (d) => d.accept())
  await click(h, '수업 종료')
  await see(h, '수업 결과')
  await see(a, '수업이 끝났습니다')
  await h.reload()
  await see(h, '정답 1명 → 2명')
  await shot(h, 'report')
  await a.goto(url)
  await click(a, '첫 수업 시작하기')
  await expect(a.locator('.course-meta')).toContainText('0% 완료')
  await click(a, '다음 레슨')
  assert(await a.locator('button.next').isDisabled())
  assert.deepEqual(errors, [])
  console.log('PASS · 강사, 공유용 창, 교육생 2명, 2개 문항, 보고서, 개인 학습')
} catch (e) {
  console.error(
    'host',
    h.url(),
    (await h.innerText('body')).slice(0, 550),
    'student',
    (await a.innerText('body')).slice(0, 320),
    errors,
  )
  await shot(h, 'failure')
  throw e
} finally {
  await browser.close()
}
