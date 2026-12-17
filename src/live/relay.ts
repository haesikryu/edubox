import { rpc } from './api'

type Status = (message: string, failed?: boolean) => void
type Sender = { track: MediaStreamTrack; failed: (reason: string) => void }
type Receiver = { audio: HTMLAudioElement; playback: (blocked: boolean) => void }

// Load the SFU SDK only while a LiveKit microphone session is active.
export function relaySession(id: string, stream: string, endpoint: Sender | Receiver, update: Status) {
  let closed = false
  let disconnect = () => {}
  let timeout = 0
  function stop() {
    if (closed) return
    closed = true
    clearTimeout(timeout)
    if ('audio' in endpoint) {
      endpoint.audio.pause()
      endpoint.audio.srcObject = null
      endpoint.playback(false)
    }
    disconnect()
  }
  function fail() {
    if (closed) return
    stop()
    const reason = 'LiveKit 연결이 끊겼습니다. 네트워크와 사용 한도를 확인하세요.'
    if ('track' in endpoint) endpoint.failed(reason)
    else update(reason, true)
  }
  async function connect() {
    const { Room, RoomEvent, Track } = await import('livekit-client')
    if (closed) return
    const access = await rpc<{ url: string; token: string }>('relay_token', { id, stream })
    if (closed) return
    const room = new Room()
    disconnect = () => {
      void room.disconnect()
    }
    room.on(RoomEvent.Disconnected, fail)
    room.on(RoomEvent.Reconnecting, () => {
      if (!closed) update('LiveKit 다시 연결 중…')
    })
    function count() {
      if (!closed) update('송출 중 · ' + room.remoteParticipants.size + '명 연결')
    }
    if ('track' in endpoint) {
      room
        .on(RoomEvent.ParticipantConnected, count)
        .on(RoomEvent.ParticipantDisconnected, count)
        .on(RoomEvent.Reconnected, count)
    } else {
      const { audio, playback } = endpoint
      room.on(RoomEvent.TrackSubscribed, (track, _, participant) => {
        if (closed || track.kind !== Track.Kind.Audio || participant.identity !== 'instructor') return
        clearTimeout(timeout)
        audio.srcObject = new MediaStream([track.mediaStreamTrack])
        update('강사 음성 연결됨')
        void audio.play().then(
          () => {
            if (!closed) playback(false)
          },
          () => {
            if (!closed) playback(true)
          },
        )
      })
      room.on(RoomEvent.Reconnected, () => {
        if (!closed) update('강사 음성 연결됨')
      })
      room.on(RoomEvent.ParticipantDisconnected, (p) => {
        if (!closed && p.identity === 'instructor') {
          stop()
          update('강사 마이크 꺼짐')
        }
      })
      room.on(RoomEvent.TrackSubscriptionFailed, fail)
    }
    await room.connect(access.url, access.token, { autoSubscribe: 'audio' in endpoint })
    if (closed) return disconnect()
    if ('track' in endpoint) {
      await room.localParticipant.publishTrack(endpoint.track, { source: Track.Source.Microphone })
      if (closed) return disconnect()
      clearTimeout(timeout)
      count()
    }
  }
  timeout = window.setTimeout(fail, 25000)
  update('LiveKit 음성 연결 중…')
  void connect().catch(fail)
  return stop
}

export function listenRelay(
  id: string,
  stream: string | null | undefined,
  audio: HTMLAudioElement,
  update: Status,
  playback: (blocked: boolean) => void,
) {
  if (!stream) {
    update('강사 마이크 꺼짐')
    return () => {}
  }
  return relaySession(id, stream, { audio, playback }, update)
}
