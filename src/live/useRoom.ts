import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { errorText, rpc, type Room, type Mode, type Send } from './api'

export function useRoom(id: string, mode: Mode) {
  const [room, setRoom] = useState<Room>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [offline, setOffline] = useState('')
  const request = useRef(0)
  const sending = useRef(false)
  const refresh = useCallback(async () => {
    const ticket = ++request.current
    try {
      const next = await rpc<Room>('view', { id, mode })
      if (ticket !== request.current) return
      setRoom((prev) => (prev && prev.version > next.version ? prev : next))
      setOffline('')
    } catch (e) {
      if (ticket === request.current) setOffline(errorText(e))
    }
  }, [id, mode])
  const ended = room?.phase === 'ended'
  useEffect(() => {
    if (ended) return
    let disposed = false
    let timer: number
    let subscribed = false
    const tick = async () => {
      await refresh()
      if (!disposed) timer = window.setTimeout(tick, mode === 'host' ? 1000 : subscribed ? 5000 : 1200)
    }
    void tick()
    const channel = supabase
      ?.channel('live:' + id, { config: { private: true } })
      .on('broadcast', { event: 'live.changed' }, () => void refresh())
      .subscribe((status) => {
        subscribed = status === 'SUBSCRIBED'
        if (subscribed && !disposed) void refresh()
      })
    window.addEventListener('online', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      disposed = true
      clearTimeout(timer)
      if (channel) void supabase?.removeChannel(channel)
      window.removeEventListener('online', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [id, mode, refresh, ended])

  useEffect(() => {
    const deadline = room?.question?.deadline
    if (room?.phase !== 'open' || !deadline) return
    const timer = window.setTimeout(refresh, Math.max(100, Date.parse(deadline) - Date.parse(room.now) + 50))
    return () => clearTimeout(timer)
  }, [room, refresh])

  const send: Send = async (op, args) => {
    if (sending.current || !room) return false
    sending.current = true
    setBusy(true)
    setError('')
    try {
      await rpc(op, { ...args, id, mode, version: room.version })
      return true
    } catch (e) {
      setError(errorText(e))
      return false
    } finally {
      await refresh()
      sending.current = false
      setBusy(false)
    }
  }
  return { room, busy, error, offline, send, refresh }
}
