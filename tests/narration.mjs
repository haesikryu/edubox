import { chromium, expect, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const paths = JSON.parse(readFileSync('src/data/narration.json'))
const browser = process.env.EDUBOX_WEBKIT
  ? await webkit.launch({ executablePath: process.env.EDUBOX_WEBKIT })
  : await chromium.launch({ executablePath: process.env.EDUBOX_CHROMIUM })
const url = process.env.EDUBOX_URL || 'http://127.0.0.1:5186/edubox/'
const courses = ['html-foundations', 'design-patterns', 'domain-storytelling', 'ai-native-sdlc']
try {
  for (const [index, course] of courses.entries()) {
    if (process.argv[2] && course !== process.argv[2]) continue
    const page = await browser.newPage({ viewport: { width: 1240, height: 860 } })
    page.setDefaultTimeout(12000)
    const errors = []
    const requests = []
    page.on('pageerror', err => errors.push(err.message))
    page.on('request', req => { if (req.url().endsWith('.mp3')) requests.push(req.url()) })
    await page.route('**/*', r => r.request().url().startsWith(url) ? r.continue() : r.abort())
    await page.goto(url)
    await page.locator('.course-grid button').nth(index).click()
    const controls = page.locator('.narration-controls')
    const audio = controls.locator('audio')
    const [toggle, replay, playPause] = await controls.locator('button').all()
    const status = value => expect(controls).toHaveAttribute('data-narration-status', value)
    const playing = async (number, step) => {
      await expect(controls).toHaveAttribute('data-narration-step', String(step))
      await status('speaking')
      await expect(audio).toHaveAttribute('src', '/edubox/narration/' + paths[course][number - 1][step])
      await expect.poll(() => audio.evaluate(el => !el.paused && el.currentTime > 0)).toBe(true)
    }
    assert.equal(await page.locator('.lesson-nav button').count(), paths[course].length)
    assert.equal(requests.length, 0)
    await toggle.click()
    await playing(1, 0)
    await playPause.click()
    await status('paused')
    assert(await audio.evaluate(el => el.paused))
    await playPause.click()
    await playing(1, 0)
    await replay.click()
    await playing(1, 0)
    if (index !== 0) {
      const frame = page.frameLocator('iframe')
      await frame.locator('#next').click()
      await playing(1, 1)
      await frame.locator('#prev').click()
      await playing(1, 0)
      await toggle.click()
      await status('idle')
      await frame.locator('#next').click()
      await expect(controls).toHaveAttribute('data-narration-step', '1')
      assert(await audio.evaluate(el => el.paused && !el.hasAttribute('src')))
      await toggle.click()
      await playing(1, 1)
      await frame.locator('#next').evaluate(el => { el.click(); el.click() })
      await playing(1, 3)
    }
    await page.locator('.lesson-footer .next').click()
    await playing(2, 0)
    await page.locator('.back-home').click()
    await expect(controls).toHaveCount(0)
    await page.setViewportSize({ width: 360, height: 780 })
    await page.locator('.course-grid button').nth(index).click()
    await playing(1, 0)
    await expect(toggle).toBeVisible()
    assert(await controls.evaluate(el => el.getBoundingClientRect().right <= innerWidth))
    await toggle.click()
    await status('idle')
    assert.deepEqual(errors, [])
    console.log(course, 'playback and navigation passed')
    await page.close()
  }
} finally {
  await browser.close()
}
