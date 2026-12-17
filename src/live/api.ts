import { localLive, supabase } from '../lib/supabase'

export const phases = {
  lobby: '입장 대기',
  teaching: '설명 중',
  open: '응답 받는 중',
  closed: '응답 마감',
  revealed: '결과 공개',
  ended: '수업 종료',
}
export const pulses = { ok: '이해했어요', slow: '천천히', example: '예시 하나 더' }
export type Mode = 'host' | 'student' | 'present'
export type Pulse = keyof typeof pulses
export type Question = {
  n: number
  prompt: string
  choices: string[]
  deadline?: string | null
  eligible?: boolean
  mine?: number | null
  solution?: number | null
  explanation?: string
  stats?: { eligible: number; answered: number; counts: number[] }
  pair?: { both: number; before: number; after: number } | null
}
export type Summary = {
  id: string
  course: string
  lesson: number
  phase: keyof typeof phases
  created_at: string
}
export type AudioMode = 'direct' | 'livekit'
export type Room = Omit<Summary, 'created_at'> & {
  audio: AudioMode
  stream?: string | null
  attendees?: {
    name: string | null
    joined: string | null
    seen: string | null
    online: boolean
    response: 'waiting' | 'sent' | 'observer' | null
  }[]
  version: number
  step: number
  now: string
  invite?: string
  signals?: Record<Pulse | 'total', number>
  pulse?: Pulse | null
  questions?: {
    id: string
    lesson: number
    body: string
    reply: string | null
    published: boolean
    mine: boolean
  }[]
  question?: Question
  report?: (Question & { lesson: number })[]
}
export type Send = (operation: string, args?: Record<string, unknown>) => Promise<boolean>

const messages: Record<string, string> = {
  ROOM_FULL:
    'LiveKit 수업 정원 80명이 모두 찼습니다. 기존 참여자는 입장했던 브라우저에서 다시 연결해 주세요.',
  NICKNAME: '표시 이름은 24자 이내로 입력하세요.',
  RELAY_CONFIG: 'LiveKit 설정이 필요합니다. 직접 연결로 개설할 수 있습니다.',
  RATE_LIMIT: '같은 네트워크에서 신규 입장 요청이 많습니다. 잠시 후 다시 시도하거나 강사에게 알려 주세요.',
  WAIT_REPLY: '답변을 기다리는 질문이 3개입니다. 강사의 답변 후 다시 질문해 주세요.',
  SIGN_IN: '로그인이 필요합니다.',
  HOST_ONLY: '등록된 강사 계정으로 로그인하세요.',
  NOT_FOUND: '수업을 찾을 수 없습니다. 참여 링크를 확인하세요.',
  ENDED: '종료된 수업입니다.',
  USE_OTHER_BROWSER: '강사 계정으로는 참여할 수 없습니다. 별도 브라우저나 시크릿 창에서 열어 주세요.',
  FORBIDDEN: '접근 권한이 없습니다. 원래 참여 링크로 다시 입장하세요.',
  ALREADY_ANSWERED: '이미 제출한 응답이 있습니다.',
  OBSERVER: '다음 질문부터 참여할 수 있습니다.',
  CLOSED: '이미 마감된 질문입니다.',
  EXPIRED: '응답 시간 또는 수업 시간이 지났습니다.',
  STALE: '수업 진행 상태가 바뀌었습니다. 화면을 확인한 후 다시 시도하세요.',
  INVALID: '보기는 중복 없이 입력하고 문항을 확인하세요.',
  PHASE: '현재 수업 단계에서 사용할 수 없습니다.',
}
export const errorText = (e: unknown) =>
  messages[e instanceof Error ? e.message : ''] ?? '연결을 확인해 주세요. 화면을 갱신한 후 다시 시도하세요.'
export const link = (path: string) => location.href.split('#')[0] + '#/live/' + path

export async function rpc<T>(op: string, args: Record<string, unknown> = {}): Promise<T> {
  let result
  if (localLive) {
    const response = await fetch('/__edubox/live', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, args }),
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok) throw Error('CONNECTION')
    result = await response.json()
  } else {
    if (!supabase) throw Error('CONNECTION')
    const voice = op.startsWith('voice.')
    const { data, error } = await supabase
      .rpc(voice ? 'live_voice' : 'live_api', { op: voice ? op.slice(6) : op, args })
      .abortSignal(AbortSignal.timeout(voice ? 6000 : 12000))
    if (error) throw Error(error.message)
    result = data
  }
  if (result?.error) throw Error(result.error)
  return result
}

export async function join(invite: string, nickname: string) {
  if (supabase && !(await supabase.auth.getSession()).data.session) {
    const { error } = await supabase.auth.signInAnonymously()
    if (error?.status === 429) throw Error('RATE_LIMIT')
    if (error) throw error
  }
  return rpc<{ id: string }>('join', { invite, nickname })
}
