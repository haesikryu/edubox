import { useEffect, useState } from 'react'
import { ChevronDown, NotebookText } from 'lucide-react'
import type { Room } from './api'

// Keep the spoken forms in the audio source and show familiar notation to the presenter.
function displayText(text: string) {
  return text
    .replaceAll('에이치티엠엘', 'HTML')
    .replaceAll('에이 요소의 에이치 레프', 'a 요소의 href')
    .replaceAll('에이아이', 'AI')
    .replaceAll('에스디엘씨', 'SDLC')
    .replaceAll('에이피아이', 'API')
    .replaceAll('디디디', 'DDD')
}

export function InstructorScript({ room }: { room: Room }) {
  const [scripts, setScripts] = useState<Record<string, string[][]> | null>()
  const [large, setLarge] = useState(false)
  useEffect(() => {
    // Load the narration text only when the instructor opens the teaching view.
    import('../../work/narration.json').then(
      ({ default: data }) => setScripts(data),
      () => setScripts(null),
    )
  }, [])

  const lessons = scripts?.[room.course.replace(/-original$/, '')]
  const steps = lessons?.[room.lesson - 1]
  const current = steps?.[room.step]
  const nextStep = steps?.[room.step + 1]
  const preview = nextStep ?? lessons?.[room.lesson]?.[0]
  let message = '이 단계에 등록된 대본이 없습니다.'
  if (scripts === undefined) message = '대본을 불러오는 중입니다…'
  else if (scripts === null) message = '대본을 불러오지 못했습니다. 새로고침해 주세요.'
  else if (current) message = displayText(current)

  return (
    <section className={'lv-panel lv-script' + (large ? ' lv-script-large' : '')} aria-label="강사 대본">
      <div className="lv-row lv-spread">
        <h2>
          <NotebookText size={20} /> 강사 대본
        </h2>
        <button aria-pressed={large} onClick={() => setLarge(!large)}>
          글자 크게
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="lv-caption">
          {room.lesson}강{steps && steps.length > 1 && ` · ${room.step + 1} / ${steps.length}단계`}
        </div>
        <p>{message}</p>
      </div>
      {current && preview && (
        <details>
          <summary>
            {nextStep ? '다음 단계 미리보기' : `다음 레슨 미리보기 · ${room.lesson + 1}강`}
            <ChevronDown size={16} />
          </summary>
          <p>{displayText(preview)}</p>
        </details>
      )}
    </section>
  )
}
