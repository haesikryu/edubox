import { useState } from 'react'
import type { AudioMode } from './api'

export function AudioChoice({
  mode,
  change,
  ready,
}: {
  mode: AudioMode
  change: (m: AudioMode) => void
  ready: boolean
}) {
  const [people, setPeople] = useState(80)
  const [minutes, setMinutes] = useState(60)
  const [count, setCount] = useState(1)
  const cost = (people + 1) * minutes
  const usage = cost * count
  const valid = [people, minutes, count].every((x) => Number.isInteger(x) && x > 0) && people <= 80
  return (
    <div className="lv-stack lv-tight">
      <label>
        음성 전송 방식
        <select value={mode} onChange={(e) => change(e.target.value as AudioMode)}>
          <option value="direct">직접 연결 · 30명 내외 권장</option>
          <option value="livekit">LiveKit 중계 · 교육생 최대 80명</option>
        </select>
      </label>
      {mode === 'direct' ? (
        <p className="lv-note">
          별도 정원 제한 없이 강사 PC가 교육생에게 직접 음성을 보냅니다. 인원이 많을수록 강사의 업로드 속도와
          PC 성능이 중요합니다.
        </p>
      ) : (
        <div className="lv-budget lv-stack lv-tight">
          <strong>LiveKit 무료 한도 계산</strong>
          <div className="lv-plan">
            <label>
              예상 인원
              <input
                type="number"
                min="1"
                max="80"
                value={people || ''}
                onChange={(e) => setPeople(+e.target.value)}
              />
            </label>
            <label>
              회당 분
              <input
                type="number"
                min="1"
                value={minutes || ''}
                onChange={(e) => setMinutes(+e.target.value)}
              />
            </label>
            <label>
              월 횟수
              <input type="number" min="1" value={count || ''} onChange={(e) => setCount(+e.target.value)} />
            </label>
          </div>
          {valid ? (
            <div role="status">
              <strong>월 {usage.toLocaleString('ko-KR')} / 5,000 참여분</strong>
              <meter
                aria-label="월 예상 사용량"
                max="5000"
                high={4500}
                optimum={0}
                value={Math.min(5000, usage)}
              />
              {usage > 5000
                ? '무료 한도 초과 · 인원이나 시간을 줄이세요.'
                : usage > 4500
                  ? '남는 시간이 적습니다. 준비와 재접속 시간을 고려하세요.'
                  : '강사 1명을 포함한 예상치입니다.'}
              <p>
                월 최대 {Math.floor(5000 / cost)}회 · 10% 여유 시 {Math.floor(4500 / cost)}회
              </p>
            </div>
          ) : (
            <p>인원은 1~80명, 시간과 횟수는 양의 정수로 입력하세요.</p>
          )}
          <p className="lv-note">
            계산용 입력입니다. 실제 정원은 누적 80명입니다. 같은 공인 IP의 신규 익명 로그인은 현재 시간당
            30회로 제한됩니다.{' '}
            <a href="https://cloud.livekit.io/" target="_blank" rel="noreferrer">
              LiveKit Cloud
            </a>
            에서 이번 달 남은 시간과 전송량을 확인하세요.
          </p>
          {!ready && <p role="alert">LiveKit 서버 설정이 필요합니다. 설정 전에는 직접 연결을 선택하세요.</p>}
        </div>
      )}
    </div>
  )
}
