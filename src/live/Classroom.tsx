import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Copy, ExternalLink, Maximize2, Radio } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { courses } from '../data/course'
import { ContentBlock } from '../components/ContentBlock'
import { localLive } from '../lib/supabase'
import { phases, pulses, link, type Mode, type Room, type Pulse, type Send } from './api'
import { useRoom } from './useRoom'
import { Inbox } from './Inbox'
import { Attendance } from './Attendance'
import { VoicePanel } from './VoicePanel'
import { InstructorScript } from './InstructorScript'
import { Activity, Composer, Results } from './Questions'

function Invite({ invite }: { invite: string }) {
  const [copied, set] = useState(false)
  const url = link('join/' + invite)
  return (
    <div className="lv-panel lv-stack">
      <h2>교육생 초대</h2>
      {!localLive && (
        <QRCodeSVG className="lv-qr" value={url} size={172} marginSize={2} title="수업 참여 QR 코드" />
      )}
      <label>
        참여 링크
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
      </label>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url)
            set(true)
          } catch {
            window.prompt('링크를 복사하세요.', url)
          }
        }}
      >
        <Copy size={15} />
        {copied ? '복사 완료' : '참여 링크 복사'}
      </button>
      <p className="lv-note">
        {localLive
          ? '같은 컴퓨터의 다른 브라우저 또는 시크릿 창에서 링크를 여세요.'
          : '교육생은 QR 코드 또는 링크로 입장할 수 있습니다.'}
      </p>
    </div>
  )
}

type PanelProps = { room: Room; mode: Mode; send: Send; busy: boolean }
function Signals({ room, mode, send, busy }: PanelProps) {
  if (mode === 'present') return null
  return (
    <div className="lv-panel lv-stack">
      <h3>{mode === 'host' ? '수업 속도 피드백' : '지금 수업은 어떤가요?'}</h3>
      <div className="lv-signals">
        {(Object.keys(pulses) as Pulse[]).map((key) =>
          mode === 'host' ? (
            <div key={key}>
              {pulses[key]}
              <strong>{room.signals?.[key]}명</strong>
            </div>
          ) : (
            <button
              key={key}
              aria-pressed={room.pulse === key}
              disabled={busy}
              onClick={() => send('signal', { signal: room.pulse === key ? null : key })}
            >
              {pulses[key]}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

// Only the repository's same-origin, read-only lecture decks use this fragment adapter.
function Lesson({ room, mode, send, busy }: PanelProps) {
  const course = courses.find((c) => c.id === room.course)!
  const [browse, setBrowse] = useState<number>()
  const index = browse ?? room.lesson
  const lesson = course.lessons[index - 1]
  const frame = useRef<HTMLIFrameElement>(null)
  const [max, setMax] = useState(0)
  const html = lesson?.blocks.find((b) => b.type === 'html')
  const host = mode === 'host'
  const step = browse ? max : room.step
  const sync = useCallback(() => {
    const doc = frame.current?.contentDocument
    if (!doc) return
    const pieces = Array.from(doc.querySelectorAll<HTMLElement>('.slide.active .frg'))
    const highest = Math.max(0, ...pieces.map((p) => Number(p.dataset.f) || 0))
    setMax(highest)
    for (const p of pieces) p.classList.toggle('on', Number(p.dataset.f || 0) <= (browse ? highest : step))
    for (const id of ['next', 'prev', 'fs']) doc.getElementById(id)?.setAttribute('hidden', '')
  }, [step, browse])
  useEffect(() => {
    if (room.phase === 'teaching') frame.current?.contentWindow?.dispatchEvent(new Event('resize'))
    sync()
  }, [sync, room.phase])
  if (!lesson) return <p>이 버전에서 교안을 열 수 없습니다. 새로고침해 주세요.</p>
  const move = (lesson: number, step = 0) => send('move', { lesson, step })
  return (
    <div className="lv-panel lv-stack lv-deck">
      <div className="lv-row lv-spread">
        <h2>
          {lesson.number} · {lesson.title}
        </h2>
        {html && (
          <button aria-label="교안 확대" onClick={() => frame.current?.parentElement?.requestFullscreen?.()}>
            <Maximize2 size={17} />
          </button>
        )}
      </div>
      {html ? (
        <div className="lv-frame">
          <iframe
            key={html.src}
            tabIndex={-1}
            title={html.title}
            ref={frame}
            sandbox="allow-scripts allow-same-origin"
            src={import.meta.env.BASE_URL + html.src}
            onLoad={sync}
          />
        </div>
      ) : (
        <div className="lv-native">
          {lesson.blocks
            .filter((b) => b.type !== 'quiz')
            .map((block, i) => (
              <ContentBlock key={lesson.id + i} block={block} passed={false} onQuizPass={() => {}} />
            ))}
        </div>
      )}
      {host && (
        <div className="lv-row lv-spread">
          <button
            disabled={busy || (index === 1 && step === 0)}
            onClick={() => (step ? move(index, step - 1) : move(index - 1))}
          >
            이전
          </button>
          {html && (
            <span className="lv-note">
              교안 단계 {step + 1} / {max + 1}
            </span>
          )}
          <button
            className="lv-primary"
            disabled={busy || (step >= max && index === course.lessons.length)}
            onClick={() => (step < max ? move(index, step + 1) : move(index + 1))}
          >
            {step < max ? '내용 더 보기' : '다음 레슨'}
          </button>
        </div>
      )}
      {mode === 'student' && html && (
        <span className="lv-note">
          {browse ? '개인 탐색' : '교안 단계 ' + (step + 1) + ' / ' + (max + 1)}
        </span>
      )}
      {mode !== 'present' && (
        <div className="lv-row">
          <select
            aria-label="레슨 선택"
            disabled={busy}
            value={index}
            onChange={(e) => (host ? move(+e.target.value) : setBrowse(+e.target.value))}
          >
            {course.lessons.slice(0, host ? undefined : Math.max(room.lesson, browse ?? 0)).map((v, i) => (
              <option key={v.id} value={i + 1}>
                {v.number}. {v.title}
              </option>
            ))}
          </select>
          {browse && <button onClick={() => setBrowse(undefined)}>강사 위치로</button>}
        </div>
      )}
    </div>
  )
}

function Report({ room }: { room: Room }) {
  return (
    <div className="lv-stack">
      <h2>수업 결과 · 질문 {room.report?.length}개</h2>
      {room.report?.map((q) => (
        <div key={q.n} className="lv-panel lv-stack">
          <div className="lv-caption">
            {q.lesson}강 · 질문 {q.n}
          </div>
          <h3>{q.prompt}</h3>
          <Results q={q} />
        </div>
      ))}
      <Link className="lv-button" to="/live/new">
        수업 목록으로
      </Link>
    </div>
  )
}

export function Classroom({ id, mode }: { id: string; mode: Mode }) {
  const { room, send, busy, error, offline, refresh } = useRoom(id, mode)
  if (!room)
    return (
      <div className="lv-panel lv-stack">
        {offline || '수업을 불러오는 중입니다…'}
        {offline && <button onClick={refresh}>다시 연결</button>}
      </div>
    )
  const course = courses.find((c) => c.id === room.course)
  if (!course) return <p>과정을 찾을 수 없습니다. 새로고침해 주세요.</p>
  const host = mode === 'host'
  const props = { room, mode, send, busy }
  return (
    <div className={'lv-stack lv-' + mode}>
      <div className="lv-banner">
        <div>
          <div className="lv-caption">
            <Radio size={16} />
            {{ host: '강사 콘솔', present: '공유용 화면', student: '교육생 화면' }[mode]} ·{' '}
            {phases[room.phase]}
          </div>
          <h1>{course.title.split(' ·')[0]}</h1>
        </div>
        <div className="lv-row">
          {host && (
            <strong>
              {room.audio === 'livekit' ? 'LiveKit' : '직접 연결'} · {room.signals?.total}명 입장
            </strong>
          )}
          {host && room.phase !== 'ended' && (
            <>
              <a className="lv-button" href={link('present/' + id)} target="_blank" rel="noreferrer">
                <ExternalLink size={15} />
                공유용 창
              </a>
              {room.phase !== 'open' && (
                <button
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm('수업을 종료하고 결과를 확인할까요?')) void send('end')
                  }}
                >
                  수업 종료
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {host && <Attendance room={room} />}
      {mode !== 'present' && room.phase !== 'lobby' && room.phase !== 'ended' && (
        <VoicePanel id={id} host={host} relay={room.audio === 'livekit'} stream={room.stream} />
      )}
      {(offline || error) && (
        <div role="alert" className="lv-row">
          {offline || error}
          {offline && <button onClick={refresh}>다시 연결</button>}
        </div>
      )}
      {room.phase === 'ended' ? (
        <>
          {host ? (
            <Report room={room} />
          ) : (
            <div className="lv-panel lv-stack">
              <h2>수업이 끝났습니다.</h2>
              <Link to="/">개인 학습으로 이동</Link>
            </div>
          )}
          {!!room.questions?.length && <Inbox room={room} send={send} busy={busy} host={host} />}
        </>
      ) : room.phase === 'lobby' ? (
        <div className={host ? 'lv-columns' : 'lv-stack'}>
          <div className="lv-panel lv-stack">
            <div className="lv-caption">LESSON {room.lesson}</div>
            <h2>{course.lessons[room.lesson - 1]?.title}</h2>
            <p>
              {host
                ? '교육생에게 참여 링크를 보내고 화상회의에서는 공유용 창만 공유하세요.'
                : '입장했습니다. 강사가 수업을 시작하면 교안이 열립니다.'}
            </p>
            {host && (
              <button className="lv-primary" disabled={busy} onClick={() => send('start')}>
                수업 시작 <ArrowRight size={16} />
              </button>
            )}
          </div>
          {host && <Invite invite={room.invite!} />}
        </div>
      ) : (
        <div className={host ? 'lv-columns lv-workspace' : 'lv-stack'}>
          <div className="lv-stack">
            {room.question && <Activity key={room.question.n} {...props} />}
            <div className="lv-lesson" hidden={!!room.question}>
              <Lesson {...props} />
            </div>
            {(!host || !room.question) && <Signals {...props} />}
            {mode === 'student' && <Inbox room={room} send={send} busy={busy} host={false} />}
          </div>
          {host && (
            <div className="lv-stack">
              <div className="lv-notes" hidden={!!room.question}>
                <InstructorScript room={room} />
              </div>
              <div hidden={!!room.question}>
                <Composer key={room.lesson} {...props} />
              </div>
              {room.question && <Signals {...props} />}
              <Inbox room={room} send={send} busy={busy} host />
              <details>
                <summary>교육생 추가 초대</summary>
                <Invite invite={room.invite!} />
              </details>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
