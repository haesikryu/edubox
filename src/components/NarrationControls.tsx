import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'

const preference = 'edubox:narration'
const labels = {
  idle: '준비됨',
  preparing: '음성 준비 중',
  speaking: '재생 중',
  paused: '일시정지',
  blocked: '재생을 눌러주세요',
  error: '재생 실패 · 다시 듣기를 눌러주세요',
}

type Props = { tracks: string[]; blockId?: string }

export function NarrationControls({ tracks, blockId }: Props) {
  const audio = useRef<HTMLAudioElement>(null)
  const request = useRef(0)
  const [enabled, setEnabled] = useState(() => localStorage.getItem(preference) === 'on')
  const [status, setStatus] = useState<keyof typeof labels>('idle')
  const [position, setPosition] = useState({ tracks, step: 0 })
  const step = position.tracks === tracks ? position.step : 0
  const track = tracks[step]

  useLayoutEffect(() => {
    setPosition({ tracks, step: 0 })
    if (!blockId) return
    const receive = ({ origin, data }: MessageEvent) => {
      if (origin !== location.origin || data?.type !== 'EDUBOX_NARRATE' || data.blockId !== blockId) return
      if (Number.isInteger(data.step) && tracks[data.step]) setPosition({ tracks, step: data.step })
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [blockId, tracks])

  const pause = useCallback(() => {
    // Ignore a late play() result after switching slides or pausing.
    request.current++
    audio.current?.pause()
  }, [])

  const play = useCallback((resume = false) => {
    const player = audio.current
    if (!player || !track) return
    const id = ++request.current
    if (!resume) player.src = `${import.meta.env.BASE_URL}narration/${track}`
    setStatus('preparing')
    player.play().then(() => {
      if (id === request.current) setStatus('speaking')
    }).catch(error => {
      if (id === request.current) setStatus(error.name === 'NotAllowedError' ? 'blocked' : 'error')
    })
  }, [track])

  useLayoutEffect(() => {
    const player = audio.current!
    if (enabled) play()
    else setStatus('idle')
    return () => {
      pause()
      player.removeAttribute('src')
      player.load()
    }
  }, [enabled, pause, play])

  const toggle = () => {
    localStorage.setItem(preference, enabled ? 'off' : 'on')
    setEnabled(!enabled)
  }
  const active = status === 'speaking' || status === 'preparing'
  const pauseOrPlay = () => {
    if (!active) return play(status === 'paused')
    pause()
    setStatus('paused')
  }
  const action = active ? '일시정지' : status === 'paused' ? '계속 듣기' : '현재 설명 재생'

  return (
    <div className="narration-controls" role="group" aria-label="Supertonic 3 한국어 음성 해설"
      data-narration-step={step} data-narration-status={status}>
      <audio ref={audio} preload="none" onEnded={() => setStatus('idle')}
        onError={() => { if (audio.current?.error) setStatus('error') }} />
      <button className={enabled ? 'active' : ''} onClick={toggle} aria-pressed={enabled}
        title={`음성 해설 ${enabled ? '끄기' : '켜기'} · Supertonic 3 한국어`}>
        {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}<span>음성 해설</span>
      </button>
      <button onClick={() => play()} disabled={!enabled} title="현재 설명 다시 듣기">
        <RotateCcw size={15} /><span>다시 듣기</span>
      </button>
      <button onClick={pauseOrPlay} disabled={!enabled} title={action}>
        {active ? <Pause size={15} /> : <Play size={15} />}
        <span>{active ? '일시정지' : status === 'paused' ? '계속' : '재생'}</span>
      </button>
      {enabled && <em role="status" className={`narration-status ${status}`}>{labels[status]}</em>}
    </div>
  )
}
