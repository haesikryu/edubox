import { localLive } from '../lib/supabase'
import { relaySession } from './relay'
import { rpc } from './api'

type Offer = { seat: number; call: string; sdp: string }
type Signal = { stream?: string; sdp?: string; calls?: Offer[] }
type Update = (status: string, error?: boolean) => void
const signal = (id: string, op: string, fields: Record<string, unknown> = {}) =>
  rpc<Signal>('voice.' + op, { id, ...fields })

function connection() {
  return new RTCPeerConnection({
    iceServers: localLive ? [] : [{ urls: 'stun:stun.cloudflare.com:3478' }],
  })
}

// Include gathered ICE candidates in one exchange, without sending any media to the database.
async function describe(pc: RTCPeerConnection, description: RTCSessionDescriptionInit) {
  await pc.setLocalDescription(description)
  if (pc.iceGatheringState !== 'complete') {
    await new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer)
        pc.removeEventListener('icegatheringstatechange', changed)
        resolve()
      }
      const changed = () => {
        if (pc.iceGatheringState === 'complete') done()
      }
      const timer = setTimeout(done, 3500)
      pc.addEventListener('icegatheringstatechange', changed)
      changed()
    })
  }
  return pc.localDescription?.sdp
}

export function broadcast(id: string, update: Update, failed: (reason: string) => void, relay = false) {
  let stopRelay: (() => void) | undefined
  const stream = crypto.randomUUID()
  const peers = new Map<number, { call: string; pc: RTCPeerConnection }>()
  let media: MediaStream | undefined
  let stopped = false
  let started = false
  let timer: number
  let lease: number

  function count() {
    const n = [...peers.values()].filter(({ pc }) => pc.connectionState === 'connected').length
    if (!stopped) update('송출 중 · ' + n + '명 연결')
  }
  function stop() {
    if (stopped) return
    stopped = true
    clearTimeout(timer)
    clearTimeout(lease)
    media?.getTracks().forEach((t) => t.stop())
    stopRelay?.()
    peers.forEach(({ pc }) => pc.close())
    peers.clear()
    if (started) void signal(id, 'stop', { stream }).catch(() => {})
  }
  function fail(message: string) {
    if (stopped) return
    stop()
    failed(message)
  }
  async function answer({ seat, call, sdp }: Offer) {
    const previous = peers.get(seat)
    if (stopped || !media || previous?.call === call) return
    previous?.pc.close()
    let pc: RTCPeerConnection
    try {
      pc = connection()
    } catch {
      update('추가 음성 연결을 열 수 없습니다. 브라우저 연결 수를 확인하세요.')
      return
    }
    peers.set(seat, { call, pc })
    function discard() {
      pc.close()
      if (peers.get(seat)?.pc === pc) peers.delete(seat)
      count()
    }
    pc.onconnectionstatechange = () => {
      if (['disconnected', 'failed'].includes(pc.connectionState)) discard()
      else count()
    }
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp })
      if (stopped || peers.get(seat)?.pc !== pc) return
      const transceivers = pc.getTransceivers()
      if (transceivers.length !== 1 || transceivers[0].receiver.track.kind !== 'audio') return discard()
      transceivers[0].direction = 'sendonly'
      await transceivers[0].sender.replaceTrack(media.getAudioTracks()[0])
      const reply = await describe(pc, await pc.createAnswer())
      if (stopped || peers.get(seat)?.pc !== pc || !reply) return discard()
      await signal(id, 'answer', { stream, seat, call, sdp: reply })
    } catch {
      discard()
    }
  }
  async function beat() {
    if (stopped) return
    try {
      const { calls } = await signal(id, 'beat', { stream })
      if (stopped) return
      clearTimeout(lease)
      lease = window.setTimeout(() => fail('수업 연결이 끊겨 마이크를 껐습니다.'), 14000)
      if (!relay) for (const offer of calls ?? []) void answer(offer)
      timer = window.setTimeout(beat, relay ? 3000 : 950)
    } catch {
      fail('송출 연결이 끊겼습니다. 강사 창과 네트워크를 확인하고 다시 켜세요.')
    }
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection)
      return fail('HTTPS와 마이크를 지원하는 브라우저에서 열어 주세요.')
    try {
      media = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
        video: false,
      })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'NotAllowedError')
        return fail('브라우저에서 마이크 사용을 허용한 뒤 다시 켜세요.')
      return fail('마이크를 사용할 수 없습니다. 입력 장치와 시스템 권한을 확인하세요.')
    }
    if (stopped) {
      media.getTracks().forEach((t) => t.stop())
      return
    }
    const track = media.getAudioTracks()[0]
    if (!track || track.readyState === 'ended') return fail('사용 가능한 마이크를 찾을 수 없습니다.')
    track.onended = () => fail('마이크 연결이 해제되었습니다. 장치를 확인하고 다시 켜세요.')
    try {
      lease = window.setTimeout(() => fail('수업 연결이 지연되어 마이크를 껐습니다. 다시 켜세요.'), 14000)
      await signal(id, 'start', { stream })
      if (stopped) {
        void signal(id, 'stop', { stream }).catch(() => {})
        return
      }
      started = true
      if (relay) stopRelay = relaySession(id, stream, { track, failed: fail }, update)
      else count()
      void beat()
    } catch {
      fail('음성 송출을 시작할 수 없습니다. 연결과 수업 권한을 확인하세요.')
    }
  }
  // Keep a pending permission prompt cancellable even on unsupported devices.
  queueMicrotask(() => {
    if (!stopped) void start()
  })
  return stop
}

export function listen(
  id: string,
  audio: HTMLAudioElement,
  update: Update,
  playback: (blocked: boolean) => void,
) {
  let pc: RTCPeerConnection | undefined
  let stream: string | undefined
  let call: string | undefined
  let stopped = false
  let timer: number
  let deadline = 0
  let failures = 0
  function reset() {
    const old = pc
    pc = undefined
    old?.close()
    stream = call = undefined
    audio.pause()
    audio.srcObject = null
    playback(false)
  }
  async function offer(sid: string) {
    reset()
    stream = sid
    call = crypto.randomUUID()
    const current = (pc = connection())
    deadline = Date.now() + 18000
    update('강사 음성 연결 중…')
    current.ontrack = ({ track }) => {
      if (pc !== current || track.kind !== 'audio') return
      audio.srcObject = new MediaStream([track])
      void audio.play().then(
        () => {
          if (pc === current) playback(false)
        },
        () => {
          if (pc === current) playback(true)
        },
      )
    }
    current.onconnectionstatechange = () => {
      if (pc !== current) return
      if (current.connectionState === 'connected') {
        failures = 0
        update('강사 음성 연결됨')
      } else if (['disconnected', 'failed'].includes(current.connectionState)) {
        update('음성 다시 연결 중…')
        reset()
      }
    }
    current.addTransceiver('audio', { direction: 'recvonly' })
    const sdp = await describe(current, await current.createOffer())
    if (pc === current && !stopped && sdp) await signal(id, 'offer', { stream, call, sdp })
  }
  async function tick() {
    if (stopped) return
    try {
      const { stream: active, sdp } = await signal(id, 'listen', { stream, call })
      if (stopped) return
      if (!active) {
        if (pc) reset()
        failures = 0
        update('강사 마이크 꺼짐')
      } else if (!pc || active !== stream) {
        failures = 0
        await offer(active)
      } else if (pc.connectionState !== 'connected' && Date.now() > deadline) {
        throw Error('timeout')
      } else if (sdp && !pc.remoteDescription) {
        const current = pc
        await current.setRemoteDescription({ type: 'answer', sdp })
        if (pc === current) void signal(id, 'ack', { stream, call }).catch(() => {})
      }
    } catch {
      if (stopped) return
      reset()
      failures++
      update('음성 연결 실패 · 다른 네트워크를 확인하거나 다시 연결하세요.', true)
    }
    if (!stopped)
      timer = window.setTimeout(
        tick,
        failures ? 5000 : !pc ? 2000 : pc.connectionState === 'connected' ? 3500 : 550,
      )
  }
  if (!window.RTCPeerConnection) update('이 브라우저는 실시간 음성을 지원하지 않습니다.', true)
  else void tick()
  return () => {
    stopped = true
    clearTimeout(timer)
    reset()
  }
}
