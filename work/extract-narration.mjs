import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'

const browser = await chromium.launch({ executablePath: process.env.EDUBOX_CHROMIUM })
const result = {}
try {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.route('**/*', route => route.abort())
  for (const name of ['design-patterns', 'domain-storytelling', 'ai-native-sdlc']) {
    await page.setContent(readFileSync(`public/courses/${name}/lecture-${name}.html`, 'utf8'))
    result[name] = await page.evaluate(() => Array.from(document.querySelectorAll('.slide'), slide => {
      slide.classList.add('active')
      const fragments = [...slide.querySelectorAll('.frg')]
      const steps = Array.from({ length: 1 + Math.max(0, ...fragments.map(el => Number(el.dataset.f || 0))) }, () => [])
      for (const el of fragments) {
        el.classList.add('on')
        steps[Number(el.dataset.f || 0)].push(el.innerText.trim())
      }
      return steps.map(parts => parts.filter(Boolean).join('. '))
    }))
  }
  console.log(JSON.stringify(result, null, 2))
} finally {
  await browser.close()
}
