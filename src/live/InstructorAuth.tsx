import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const networkError = '연결을 확인하고 다시 시도하세요.'
const rateLimit = '요청이 너무 많습니다. 잠시 후 다시 시도하세요.'

export function InstructorLogin({
  onLogin,
  clearError,
}: {
  onLogin: () => Promise<void>
  clearError: () => void
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState('')

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase || busy) return
    const data = new FormData(e.currentTarget)
    clearError()
    setError('')
    setBusy(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: String(data.get('password')),
      })
      if (error) setError(error.status === 429 ? rateLimit : '이메일과 비밀번호를 확인하세요.')
      else await onLogin()
    } catch {
      setError(networkError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="lv-stack" onSubmit={login} method="post">
      <h2>강사 로그인</h2>
      <label>
        이메일
        <input
          required
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        비밀번호
        <input required type="password" name="password" autoComplete="current-password" />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="lv-primary" disabled={busy}>
        {busy ? '확인 중…' : '로그인'}
      </button>
      <Link className="lv-button" to="/live/password" state={{ email }}>
        처음 비밀번호 설정 · 비밀번호 찾기
      </Link>
    </form>
  )
}

function RequestLink({ expired }: { expired: boolean }) {
  const [busy, setBusy] = useState(false)
  const initialEmail = useLocation().state?.email ?? ''
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function request(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase || busy) return
    const email = String(new FormData(e.currentTarget).get('email')).trim()
    setError('')
    setBusy(true)
    try {
      // The origin alone serves the blog. Supabase needs the deployment path
      // and an empty fragment for its recovery credentials before HashRouter starts.
      const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).href
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
      if (error)
        setError(error.status === 429 ? rateLimit : '메일을 보내지 못했습니다. 잠시 후 다시 시도하세요.')
      else setSent(true)
    } catch {
      setError(networkError)
    } finally {
      setBusy(false)
    }
  }

  if (sent)
    return (
      <p role="status" className="lv-callout">
        등록된 이메일로 비밀번호 설정을 요청했습니다. 받은 메일의 ‘Reset Password’ 링크를 열어 주세요. 메일이
        보이지 않으면 스팸함도 확인하세요.
      </p>
    )
  return (
    <form className="lv-stack" onSubmit={request} method="post">
      {expired && <p role="alert">링크가 만료되었거나 유효하지 않습니다. 새 메일을 요청하세요.</p>}
      <p className="lv-note">
        처음 설정하거나 비밀번호를 잊었다면 등록된 강사 이메일로 설정 링크를 받으세요.
      </p>
      <label>
        이메일
        <input required type="email" name="email" autoComplete="username" defaultValue={initialEmail} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="lv-primary" disabled={busy}>
        {busy ? '요청 중…' : '비밀번호 설정 메일 받기'}
      </button>
    </form>
  )
}

function SetPassword({ email, id }: { email: string; id: string }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase || busy) return
    const data = new FormData(e.currentTarget)
    const password = String(data.get('password'))
    if (password !== data.get('confirm')) {
      setError('두 비밀번호가 일치하지 않습니다.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session || session.user.id !== id || session.user.email !== email) {
        setError('로그인한 계정이 변경되었습니다. 다시 로그인해 주세요.')
        return
      }
      const { error } = await supabase.auth.updateUser({ password })
      if (!error) setSaved(true)
      else if (error.status === 429) setError(rateLimit)
      else if (error.code === 'same_password') setError('기존 비밀번호와 다른 비밀번호를 입력하세요.')
      else if (error.code === 'weak_password') setError('더 길고 추측하기 어려운 비밀번호를 입력하세요.')
      else setError('저장하지 못했습니다. 새 설정 메일을 요청한 뒤 다시 시도하세요.')
    } catch {
      setError(networkError)
    } finally {
      setBusy(false)
    }
  }

  if (saved)
    return (
      <p role="status" className="lv-callout">
        비밀번호를 저장했습니다. 다음부터 이메일과 비밀번호로 로그인하세요.
      </p>
    )
  return (
    <form className="lv-stack" onSubmit={save} method="post">
      <label>
        강사 이메일
        <input type="email" name="email" autoComplete="username" readOnly value={email} />
      </label>
      <label>
        새 비밀번호 (8자 이상)
        <input required type="password" name="password" autoComplete="new-password" minLength={8} />
      </label>
      <label>
        새 비밀번호 확인
        <input required type="password" name="confirm" autoComplete="new-password" minLength={8} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="lv-primary" disabled={busy}>
        {busy ? '저장 중…' : '비밀번호 저장'}
      </button>
    </form>
  )
}

export function PasswordPage() {
  const [params] = useSearchParams()
  const expired = params.has('expired')
  const [account, setAccount] = useState<{ email: string; id: string } | null | undefined>()
  useEffect(() => {
    let active = true
    void supabase?.auth.getSession().then(
      ({ data: { session } }) => {
        const user = session?.user
        if (active) setAccount(user?.email && !user.is_anonymous ? { email: user.email, id: user.id } : null)
      },
      () => {
        if (active) setAccount(null)
      },
    )
    return () => {
      active = false
    }
  }, [])
  return (
    <div className="lv-panel lv-stack lv-password">
      <h2>강사 비밀번호 설정</h2>
      {expired || account === null ? (
        <RequestLink expired={expired} />
      ) : account ? (
        <SetPassword {...account} />
      ) : (
        <p role="status">계정을 확인하고 있습니다…</p>
      )}
      <Link className="lv-button" to="/live/new">
        {account && !expired ? '강의실 만들기로 이동' : '로그인으로 돌아가기'}
      </Link>
    </div>
  )
}
