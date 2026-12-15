import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import test from 'node:test'

const manifest = JSON.parse(readFileSync('src/data/narration.json'))
const scripts = JSON.parse(readFileSync('work/narration.json'))

for (const [course, lessons] of Object.entries(scripts)) {
  test(`${course} has a recording for each narration step`, () => {
    const expected = lessons.map((steps, i) => steps.map((text, step) => {
      assert(text.trim())
      const hash = createHash('sha256').update(text).digest('hex').slice(0, 10)
      return `${course}/${String(i + 1).padStart(2, '0')}-${step}-${hash}.mp3`
    }))
    assert.deepEqual(manifest[course], expected)
    for (const file of expected.flat()) {
      assert(statSync('public/narration/' + file).size > 1024, file)
    }
    if (course === 'html-foundations') return
    const html = readFileSync(`public/courses/${course}/lecture-${course}.html`, 'utf8')
    const slides = html.split(/<section class="slide[ "]/).slice(1)
    assert.equal(slides.length, lessons.length)
    for (const [i, slide] of slides.entries()) {
      const steps = [...slide.matchAll(/data-f="(\d+)"/g)].map(match => Number(match[1]))
      assert.equal(1 + Math.max(0, ...steps), lessons[i].length, 'slide ' + (i + 1))
    }
  })
}
