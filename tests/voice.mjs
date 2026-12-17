import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
const relay = process.env.EDUBOX_LOCAL_RELAY === '1'
const url = 'http://127.0.0.1:' + (relay ? '5187' : '5186') + '/edubox/'
const browser = await chromium.launch({
  executablePath: process.env.EDUBOX_CHROMIUM,
  args: ['--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
})
const errors = []
async function page(host = false, width = 1280) {
  const ctx = await browser.newContext({
    permissions: host ? ['microphone'] : [],
    viewport: { width, height: 820 },
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(11000)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    const devices = navigator.mediaDevices
    if (!devices) return

    window.captures = []
    devices.getUserMedia = async (constraints) => {
      window.requestedMic = true
      if (window.refuse) throw new DOMException('denied', 'NotAllowedError')
      if (!constraints.audio || constraints.video) throw Error('Only microphone capture expected')
      // Use a deterministic tone without touching any real input device.
      const source = new AudioContext()
      await source.resume()
      const tone = source.createOscillator()
      tone.frequency.value = 480
      const destination = source.createMediaStreamDestination()
      tone.connect(destination)
      tone.start()
      const media = destination.stream
      media.oninactive = () => source.close()
      window.captures.push(media)
      return media
    }
  })
  return p
}
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
const voice = (p) => p.locator('.lv-voice')
const see = (p, text) => expect(voice(p)).toContainText(text, { timeout: 18500 })
async function sound(p) {
  await see(p, '강사 음성 연결됨')
  const peak = await p.evaluate(async () => {
    const audio = document.querySelector('.lv-voice audio')
    if (!audio?.srcObject || audio.paused || audio.muted || !audio.volume) return -1
    const context = new AudioContext()
    await context.resume()
    const analyser = context.createAnalyser()
    const source = context.createMediaStreamSource(audio.srcObject)
    source.connect(analyser)
    let peak = 0
    const samples = new Float32Array(analyser.fftSize)
    for (let n = 0; n < 120 && peak < 0.001; n++) {
      await new Promise((resolve) => setTimeout(resolve, 30))
      analyser.getFloatTimeDomainData(samples)
      peak = Math.max(peak, ...samples.map(Math.abs))
    }
    await context.close()
    return peak
  })
  assert(peak > 0.001, 'Expected a non-silent remote audio track on a playing element, peak=' + peak)
  assert.equal(await p.evaluate(() => !!window.requestedMic), false)
  console.log('Playback verified, nonzero remote audio peak', peak.toFixed(3))
}
const h = await page(true),
  a = await page(false, 320),
  b = await page(false, 920)
try {
  const sockets = []
  h.on('websocket', (w) => sockets.push(new URL(w.url()).port))
  await h.goto(url + '#/live/new')
  if (relay) {
    await h.getByLabel('음성 전송 방식').selectOption('livekit')
    await expect(h.getByRole('status')).toContainText('4,860')
    await h.getByLabel('월 횟수').fill('2')
    await expect(h.getByRole('status')).toContainText('무료 한도 초과')
    await h.getByLabel('월 횟수').fill('1')
  }
  await click(h, '강의실 개설')
  await expect(h.locator('.lv-banner')).toContainText(relay ? 'LiveKit' : '직접 연결')
  const invite = await h.getByLabel('참여 링크').inputValue()
  await a.goto(invite)
  await a.getByLabel('표시 이름').fill('별빛')
  await click(a, '수업 입장')
  await expect(a.getByText('입장했습니다.', { exact: false })).toBeVisible()
  await h.locator('.lv-roster summary').click()
  await expect(h.locator('.lv-rows')).toContainText('별빛')
  await expect(a.locator('.lv-roster')).toHaveCount(0)
  await click(h, '수업 시작')
  await see(h, '마이크 꺼짐')
  assert.equal(await h.evaluate(() => !!window.requestedMic), false)
  await h.evaluate(() => (window.refuse = true))
  await click(h, '마이크 켜기')
  await see(h, '마이크 사용을 허용')
  await h.evaluate(() => (window.refuse = false))
  await click(h, '마이크 켜기')
  await see(h, '송출 중')
  await sound(a)
  await click(a, '소리 끄기')
  await expect(a.locator('.lv-voice audio')).toHaveJSProperty('muted', true)
  await click(a, '소리 켜기')
  await a.getByRole('slider', { name: /음량/ }).press('Home')
  await expect(a.locator('.lv-voice audio')).toHaveJSProperty('volume', 0)
  await a.getByRole('slider', { name: /음량/ }).press('End')
  await b.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    let blocked = true
    HTMLMediaElement.prototype.play = function () {
      if (this.closest('.lv-voice') && blocked) {
        blocked = false
        return Promise.reject(new DOMException('blocked', 'NotAllowedError'))
      }
      return play.call(this)
    }
  })
  await b.goto(invite)
  await click(b, '수업 입장')
  await see(b, '강사 음성 듣기')
  await click(b, '강사 음성 듣기')
  await sound(b)
  await see(h, '2명 연결')
  await expect(h.locator('.lv-rows tbody tr')).toHaveCount(2)
  await h.getByRole('searchbox').fill('별빛')
  await expect(h.locator('.lv-rows tbody tr')).toHaveCount(1)
  await h.getByRole('searchbox').clear()
  assert.equal(sockets.includes('7880'), relay)
  await click(h, '내용 더 보기')
  await click(h, '질문 열기')
  await expect(a.getByText('답변 제출')).toBeVisible({ timeout: 7000 })
  await expect(h.locator('.lv-rows')).toContainText('미제출')
  await sound(a)
  await click(h, '마이크 끄기')
  await see(a, '강사 마이크 꺼짐')
  await expect(a.locator('.lv-voice audio')).toHaveJSProperty('srcObject', null)
  assert(await h.evaluate(() => window.captures.every((m) => !m.active)))
  await click(h, '마이크 켜기')
  await sound(a)
  await sound(b)
  await h.evaluate(() => window.dispatchEvent(new Event('offline')))
  await see(h, '마이크 꺼짐')
  assert(await h.evaluate(() => window.captures.every((m) => !m.active)))
  await see(a, '강사 마이크 꺼짐')
  await h.evaluate(() => window.dispatchEvent(new Event('online')))
  await see(h, '마이크 꺼짐')
  await click(h, '마이크 켜기')
  await sound(a)
  await click(h, '응답 마감')
  h.once('dialog', (d) => d.accept())
  await click(h, '수업 종료')
  await expect(a.getByText('수업이 끝났습니다.')).toBeVisible({ timeout: 7000 })
  for (const p of [a, b, h]) await expect(voice(p)).toHaveCount(0)
  assert(await h.evaluate(() => window.captures.length === 3 && window.captures.every((m) => !m.active)))
  assert.deepEqual(errors, [])
  console.log(
    'PASS · permission denial, two receivers, playback fallback, volume, quiz, restart, offline and class end',
  )
} catch (e) {
  for (const p of [a, b, h]) console.log(await voice(p).allTextContents())
  console.log(errors)
  throw e
} finally {
  await browser.close()
}
