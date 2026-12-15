import { useEffect, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Radio } from 'lucide-react'
import { Logo } from '../components/Logo'
import { courses } from '../data/course'
import { liveEnabled, localLive, supabase } from '../lib/supabase'
import { errorText, join, phases, rpc, type Summary, type Mode } from './api'
import { Classroom } from './Classroom'
import './live.css'

function Entrance({ invite }: { invite?: string }) {
  const navigate = useNavigate()
  const [value, setValue] = useState(invite || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function enter() {
    setBusy(true)
    try {
      const token = value.trim().split('/join/').pop() || ''
      if (!/^[a-f\d-]{36}$/i.test(token)) throw Error('NOT_FOUND')
      const { id } = await join(token)
      navigate('/live/student/' + id, { replace: true })
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="lv-split">
      <div className="lv-intro">
        <div className="lv-caption">
          <Radio size={17} /> LIVE CLASS
        </div>
        <h1>
          같은 교안을 보고
          <br />
          함께 답하는 수업
        </h1>
        <p>
          강사의 설명을 따라가며 질문에 답하고,
          <br />
          어려운 부분은 바로 알려 주세요.
        </p>
      </div>
      <div className="lv-panel lv-stack">
        <h2>교육생 입장</h2>
        <form
          className="lv-stack"
          onSubmit={(e) => {
            e.preventDefault()
            void enter()
          }}
        >
          {!invite && (
            <label>
              참여 링크 또는 코드
              <input
                placeholder="강사가 보낸 링크를 붙여 넣으세요"
                value={value}
                required
                onChange={(e) => setValue(e.target.value)}
              />
            </label>
          )}
          <p className="lv-note">이 브라우저에서 참여 상태를 유지합니다. 강사에게는 응답 통계가 표시됩니다.</p>
          <button className="lv-primary" disabled={busy}>
            {busy ? '입장 중…' : '수업 입장'} <ArrowRight size={17} />
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        {!invite && (
          <Link to="/live/new" className="lv-button">
            강사로 수업 만들기
          </Link>
        )}
      </div>
    </div>
  )
}

function NewRoom() {
  const [course, setCourse] = useState(
    courses.find((c) => c.id === 'domain-storytelling-original') ?? courses[0],
  )
  const [lesson, setLesson] = useState(Math.min(21, course.lessons.length))
  const [history, setHistory] = useState<Summary[]>([])
  const [ready, setReady] = useState(localLive)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  async function load() {
    try {
      if (supabase && !(await supabase.auth.getSession()).data.session) return
      const rooms = await rpc<Summary[]>('list')
      setReady(true)
      setHistory(rooms)
    } catch (e) {
      if (!localLive) setError(errorText(e))
    }
  }
  useEffect(() => {
    void load()
  }, [])
  async function create() {
    setBusy(true)
    try {
      const { id } = await rpc<{ id: string }>('create', { id: crypto.randomUUID(), course: course.id, lesson })
      navigate('/live/host/' + id)
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="lv-split">
      <div className="lv-stack">
        <div className="lv-caption">
          <BookOpen size={17} /> INSTRUCTOR
        </div>
        <h1>강의실 만들기</h1>
        <p>
          원하는 레슨에서 바로 시작하세요.
          <br />
          교육생의 개인 학습 진도는 그대로 유지됩니다.
        </p>
        {history.length > 0 && (
          <div className="lv-history">
            <h3>최근 수업</h3>
            {history.map((r) => (
              <Link key={r.id} to={'/live/host/' + r.id}>
                <span>
                  {courses.find((c) => c.id === r.course)?.title.split(' ·')[0]} · {r.lesson}강
                  <small>{new Date(r.created_at).toLocaleString('ko-KR')}</small>
                </span>
                <b>{r.phase === 'ended' ? '결과 보기' : phases[r.phase]}</b>
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="lv-panel lv-stack">
        {ready ? (
          <>
            <h2>교안 선택</h2>
            <label>
              교육 과정
              <select
                value={course.id}
                onChange={(e) => {
                  setCourse(courses.find((c) => c.id === e.target.value)!)
                  setLesson(1)
                }}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              시작 레슨
              <select value={lesson} onChange={(e) => setLesson(+e.target.value)}>
                {course.lessons.map((l, i) => (
                  <option key={l.id} value={i + 1}>
                    {l.number}. {l.title}
                  </option>
                ))}
              </select>
            </label>
            <button className="lv-primary" onClick={create} disabled={busy}>
              강의실 개설 <ArrowRight size={16} />
            </button>
            {supabase && (
              <button
                onClick={async () => {
                  await supabase?.auth.signOut()
                  setReady(false)
                  setHistory([])
                }}
              >
                로그아웃
              </button>
            )}
          </>
        ) : (
          <form
            className="lv-stack"
            onSubmit={async (e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              setBusy(true)
              setError('')
              const result = await supabase?.auth.signInWithPassword({
                email: String(data.get('email')),
                password: String(data.get('password')),
              })
              if (result?.error) setError('이메일과 비밀번호를 확인하세요.')
              else await load()
              setBusy(false)
            }}
          >
            <h2>강사 로그인</h2>
            <label>
              이메일
              <input required type="email" name="email" autoComplete="username" />
            </label>
            <label>
              비밀번호
              <input required type="password" name="password" autoComplete="current-password" />
            </label>
            <button className="lv-primary" disabled={busy}>
              로그인
            </button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  )
}

function JoinRoute() {
  const { invite } = useParams()
  return <Entrance key={invite} invite={invite} />
}
function RoomRoute({ mode }: { mode: Mode }) {
  const { id } = useParams()
  return <Classroom key={mode + id} id={id!} mode={mode} />
}
export default function Live() {
  return (
    <div className="lv">
      <header className="lv-top">
        <Link to="/">
          <Logo />
        </Link>
        <Link to="/live" className="lv-caption">
          <Radio size={16} /> 실시간 수업
        </Link>
        <Link to="/" className="lv-home">
          개인 학습
        </Link>
      </header>
      {localLive && (
        <div className="lv-local">
          로컬 연습실 · 같은 컴퓨터의 다른 브라우저에서 참여하세요. 서버를 다시 시작하면 기록이 초기화됩니다.
        </div>
      )}
      <main>
        {!liveEnabled ? (
          <p>
            실시간 수업 연결이 설정되지 않았습니다. <Link to="/">개인 학습으로 돌아가기</Link>
          </p>
        ) : (
          <Routes>
            <Route path="new" element={<NewRoom />} />
            <Route path="join/:invite" element={<JoinRoute />} />
            <Route path="host/:id" element={<RoomRoute mode="host" />} />
            <Route path="student/:id" element={<RoomRoute mode="student" />} />
            <Route path="present/:id" element={<RoomRoute mode="present" />} />
            <Route path="*" element={<Entrance />} />
          </Routes>
        )}
      </main>
    </div>
  )
}
