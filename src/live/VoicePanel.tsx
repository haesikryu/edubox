import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import { broadcast, listen } from './voice'
import { listenRelay } from './relay'

type VoiceProps = { id: string; relay: boolean; stream?: string | null }

function Microphone({ id, relay }: VoiceProps) {
  const stop = useRef<(() => void) | undefined>(undefined)
  const [on, setOn] = useState(false)
  const [status, setStatus] = useState('마이크 꺼짐')
  const [error, setError] = useState('')
  const off = useCallback(() => {
    stop.current?.()
    stop.current = undefined
    setOn(false)
    setStatus('마이크 꺼짐')
  }, [])
  useEffect(() => {
    window.addEventListener('pagehide', off)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('pagehide', off)
      window.removeEventListener('offline', off)
      stop.current?.()
    }
  }, [off])
  function toggle() {
    if (stop.current) return off()
    setOn(true)
    setError('')
    setStatus('마이크 연결 중…')
    stop.current = broadcast(
      id,
      setStatus,
      (reason) => {
        stop.current = undefined
        setError(reason)
        setStatus('마이크 꺼짐')
        setOn(false)
      },
      relay,
    )
  }
  return (
    <section className="lv-voice" aria-label="강사 마이크">
      <button className="lv-primary" aria-pressed={on} onClick={toggle}>
        {on ? <Mic size={18} /> : <MicOff size={18} />} {on ? '마이크 끄기' : '마이크 켜기'}
      </button>
      <div>
        <strong role="status">{status}</strong>
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <p className="lv-note">
            {on ? '교육생 화면으로만 전송합니다.' : '켜면 참여 중인 교육생에게 내 목소리가 들립니다.'}
          </p>
        )}
      </div>
    </section>
  )
}

function Speaker({ id, relay, stream }: VoiceProps) {
  const audio = useRef<HTMLAudioElement>(null)
  const [muted, setMuted] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [volume, setVolume] = useState(100)
  const [status, setStatus] = useState('강사 마이크 확인 중…')
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const update = (message: string, failed?: boolean) => {
      setStatus(message)
      setError(!!failed)
    }
    const stop = relay
      ? listenRelay(id, stream, audio.current!, update, setBlocked)
      : listen(id, audio.current!, update, setBlocked)
    function resume() {
      setAttempt((v) => v + 1)
    }
    window.addEventListener('pagehide', stop)
    window.addEventListener('pageshow', resume)
    window.addEventListener('online', resume)
    return () => {
      window.removeEventListener('pagehide', stop)
      window.removeEventListener('pageshow', resume)
      window.removeEventListener('online', resume)
      stop()
    }
  }, [id, relay, stream, attempt])
  function toggle() {
    const player = audio.current!
    if (!blocked && !muted) {
      player.muted = true
      setMuted(true)
      return
    }
    player.muted = false
    setMuted(false)
    if (player.srcObject)
      void player.play().then(
        () => setBlocked(false),
        () => setBlocked(true),
      )
  }
  return (
    <section className="lv-voice" aria-label="강사 음성">
      <audio ref={audio} autoPlay playsInline />
      <button className={blocked ? 'lv-primary' : ''} onClick={toggle}>
        {muted || blocked ? <VolumeX size={18} /> : <Volume2 size={18} />}
        {blocked ? '강사 음성 듣기' : muted ? '소리 켜기' : '소리 끄기'}
      </button>
      <div role="status">
        <strong>{status}</strong>
        {blocked && <p className="lv-note">재생을 시작하려면 ‘강사 음성 듣기’를 눌러 주세요.</p>}
      </div>
      {error && <button onClick={() => setAttempt((v) => v + 1)}>음성 다시 연결</button>}
      <label>
        음량
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => {
            const value = Number(e.target.value)
            setVolume(value)
            audio.current!.volume = value / 100
          }}
        />
        <span>{volume}%</span>
      </label>
    </section>
  )
}

export function VoicePanel({ host, ...props }: VoiceProps & { host: boolean }) {
  return host ? <Microphone {...props} /> : <Speaker {...props} />
}
