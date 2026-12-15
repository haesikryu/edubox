import { useEffect, useState } from 'react'
import { CheckCircle2, Plus, X } from 'lucide-react'
import { rpc, type Mode, type Question, type Room, type Send } from './api'

const poll = {
  prompt: '이번 내용은 어느 정도 이해하셨나요?',
  choices: ['직접 설명할 수 있어요', '예시가 더 필요해요', '처음부터 다시 듣고 싶어요'],
  solution: -1,
  explanation: '',
}
const blank = { prompt: '', choices: ['', ''], solution: 0, explanation: '' }

type Controls = { room: Room; send: Send; busy: boolean }
export function Composer({ room, send, busy }: Controls) {
  const cinema = room.course === 'domain-storytelling-original' && room.lesson === 21
  const [samples, setSamples] = useState<(typeof poll)[]>([])
  const [draft, set] = useState(cinema ? blank : poll)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let active = true
    rpc<(typeof poll)[]>('examples')
      .then((items) => {
        if (!active) return
        setSamples(items)
        if (cinema) set(items[0])
      })
      .catch(() => {
        if (active) setTemplate('new')
      })
      .finally(() => {
        if (active) setLoaded(true)
      })
    return () => {
      active = false
    }
  }, [cinema])
  const [seconds, setSeconds] = useState(0)
  const [template, setTemplate] = useState(cinema ? '0' : 'poll')
  function preset(value: string) {
    setTemplate(value)
    set(value === 'poll' ? poll : value === 'new' ? blank : samples[+value])
  }
  if (!loaded) return <p>문항 준비 중…</p>
  const choices = draft.choices.map((c) => c.trim())
  const duplicate = choices.some((v, i) => v && choices.indexOf(v) !== i)
  return (
    <form
      className="lv-panel lv-stack"
      onSubmit={async (e) => {
        e.preventDefault()
        const ok = await send('open', {
          ...draft,
          choices,
          solution: draft.solution < 0 ? null : draft.solution,
          seconds,
        })
        if (ok && template === '0') preset('1')
      }}
    >
      <h2>질문 준비</h2>
      <label>
        문항 예시
        <select value={template} onChange={(e) => preset(e.target.value)}>
          <option value="new">직접 작성</option>
          <option value="poll">이해도 투표</option>
          {samples.length > 0 && (
            <>
              <option value="0">영화관 예시 ① · 확인하는 액터</option>
              <option value="1">영화관 예시 ② · 보여 주는 액터</option>
            </>
          )}
        </select>
      </label>
      <label>
        질문
        <textarea
          required
          maxLength={500}
          value={draft.prompt}
          onChange={(e) => set({ ...draft, prompt: e.target.value })}
        />
      </label>
      <div className="lv-stack lv-tight">
        {draft.choices.map((c, i) => (
          <div className="lv-row" key={i}>
            <span>{'ABCDEF'[i]}</span>
            <input
              aria-label={'보기 ' + (i + 1)}
              required
              maxLength={120}
              value={c}
              onChange={(e) =>
                set({ ...draft, choices: draft.choices.map((v, k) => (k === i ? e.target.value : v)) })
              }
            />
            {choices.length > 2 && (
              <button
                type="button"
                aria-label={'보기 ' + (i + 1) + ' 삭제'}
                onClick={() =>
                  set({
                    ...draft,
                    choices: draft.choices.filter((_, k) => k !== i),
                    solution:
                      draft.solution === i ? -1 : draft.solution > i ? draft.solution - 1 : draft.solution,
                  })
                }
              >
                <X size={15} />
              </button>
            )}
          </div>
        ))}
        {duplicate && <p role="alert">서로 다른 보기를 입력하세요.</p>}
        {choices.length < 6 && (
          <button type="button" onClick={() => set({ ...draft, choices: [...draft.choices, ''] })}>
            <Plus size={15} />
            보기 추가
          </button>
        )}
      </div>
      <div className="lv-fields">
        <label>
          정답
          <select value={draft.solution} onChange={(e) => set({ ...draft, solution: +e.target.value })}>
            <option value={-1}>없음 · 투표</option>
            {choices.map((_, i) => (
              <option key={i} value={i}>
                {'ABCDEF'[i]}번
              </option>
            ))}
          </select>
        </label>
        <label>
          응답 시간
          <select value={seconds} onChange={(e) => setSeconds(+e.target.value)}>
            <option value={0}>직접 마감</option>
            {[30, 60, 120, 300].map((t) => (
              <option key={t} value={t}>
                {t}초
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        공개할 해설
        <textarea
          maxLength={1000}
          placeholder="마감 후 공개할 설명"
          value={draft.explanation}
          onChange={(e) => set({ ...draft, explanation: e.target.value })}
        />
      </label>
      {!room.signals?.total && <p className="lv-note">교육생이 입장하면 질문을 열 수 있습니다.</p>}
      <button
        className="lv-primary"
        disabled={busy || !room.signals?.total || duplicate || !draft.prompt.trim() || choices.includes('')}
      >
        질문 열기
      </button>
    </form>
  )
}

function Countdown({ now, deadline }: { now: string; deadline: string }) {
  const [left, set] = useState(0)
  useEffect(() => {
    const end = Date.now() + Date.parse(deadline) - Date.parse(now)
    const tick = () => set(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 300)
    return () => clearInterval(timer)
  }, [deadline, now])
  return <b>{left}초 남음</b>
}

export function Results({ q }: { q: Question }) {
  const stats = q.stats
  return (
    <>
      {stats && (
        <div className="lv-row lv-spread">
          <strong>
            {stats.answered} / {stats.eligible}명 제출
          </strong>
          <span>미응답 {stats.eligible - stats.answered}명</span>
        </div>
      )}
      <div className="lv-stack lv-tight">
        {q.choices.map((choice, i) => {
          const count = stats?.counts[i] || 0
          const pct = stats?.answered ? Math.round((100 * count) / stats.answered) : 0
          return (
            <div className={'lv-result ' + (q.solution === i ? 'lv-correct' : '')} key={i}>
              <div className="lv-row lv-spread">
                <span>
                  {'ABCDEF'[i]} · {choice} {q.mine === i && <b>· 내 답 </b>}
                  {q.solution === i && <b>· 정답</b>}
                </span>
                {stats && (
                  <strong>
                    {count}명 {stats.answered > 0 && '· ' + pct + '%'}
                  </strong>
                )}
              </div>
              {stats && (
                <div className="lv-meter">
                  <i style={{ width: pct + '%' }} />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {!stats && <p className="lv-note">제출자가 5명 미만인 경우 응답 분포는 공개하지 않습니다.</p>}
      {q.explanation && <div className="lv-callout">{q.explanation}</div>}
      {q.pair && (
        <div className="lv-callout">
          직전 문항과 공통 응답 {q.pair.both}명 · 정답 {q.pair.before}명 → {q.pair.after}명
        </div>
      )}
    </>
  )
}

export function Activity({ room, mode, busy, send }: Controls & { mode: Mode }) {
  const q = room.question!
  const [choice, setChoice] = useState<number>()
  const canSubmit = mode === 'student' && room.phase === 'open' && q.eligible && q.mine == null
  const visible = mode === 'host' || room.phase === 'revealed'
  return (
    <div className="lv-panel lv-stack lv-question">
      <div className="lv-row lv-spread lv-caption">
        QUESTION {String(q.n).padStart(2, '0')}
        {room.phase === 'open' && q.deadline && <Countdown now={room.now} deadline={q.deadline} />}
      </div>
      <h2>{q.prompt}</h2>
      {visible ? (
        <Results q={q} />
      ) : (
        <>
          {q.choices.map((v, i) => (
            <button
              key={i}
              className="lv-choice"
              aria-pressed={(q.mine ?? choice) === i}
              disabled={!canSubmit || busy}
              onClick={() => setChoice(i)}
            >
              <b>{'ABCDEF'[i]}</b>
              {v}
              {(q.mine ?? choice) === i && <CheckCircle2 size={18} />}
            </button>
          ))}
          {canSubmit && (
            <button
              disabled={busy || choice == null}
              className="lv-primary"
              onClick={() => send('answer', { n: q.n, choice })}
            >
              답변 제출
            </button>
          )}
          {mode === 'student' && !canSubmit && (
            <p role="status" className="lv-callout">
              {q.mine != null
                ? '제출 완료 · 내 답 ' + 'ABCDEF'[q.mine]
                : q.eligible
                  ? '응답이 마감되었습니다.'
                  : '이번 질문은 참관 중입니다. 다음 질문부터 참여할 수 있어요.'}
            </p>
          )}
        </>
      )}
      {mode === 'host' && (
        <>
          {room.phase === 'open' && (
            <button disabled={busy} className="lv-primary" onClick={() => send('close')}>
              응답 마감
            </button>
          )}
          {room.phase === 'closed' && (
            <button disabled={busy} className="lv-primary" onClick={() => send('reveal')}>
              결과 공개
            </button>
          )}
          {room.phase !== 'open' && (
            <button disabled={busy} onClick={() => send('resume')}>
              {room.phase === 'closed' ? '공개 없이 설명으로' : '설명으로 복귀'}
            </button>
          )}
        </>
      )}
    </div>
  )
}
