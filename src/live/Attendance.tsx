import { useState } from 'react'
import { Users } from 'lucide-react'
import type { Room } from './api'

const time = (stamp: string | null) =>
  stamp
    ? new Date(stamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
    : '—'

export function Attendance({ room }: { room: Room }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  if (!room.attendees) return <p className="lv-note">참석자 상세 정보는 서버 업데이트 후 표시됩니다.</p>
  const list = room.attendees
  const ended = room.phase === 'ended'
  const active = list.filter((a) => a.online).length
  const status = ended || (filter === 'waiting' && !room.question) ? 'all' : filter
  const matches = list
    .map((a, i) => ({ ...a, n: i + 1 }))
    .filter(
      (a) =>
        (status === 'all' ||
          (status === 'online' && a.online) ||
          (status === 'away' && !a.online) ||
          (status === 'waiting' && a.response === 'waiting')) &&
        (a.n + ' ' + (a.name || '교육생 ' + a.n)).toLowerCase().includes(query.trim().toLowerCase()),
    )
  return (
    <details className="lv-roster">
      <summary>
        <Users size={17} /> 참석자 현황
        <span>
          {!ended && '접속 중 ' + active + '명 · '}누적 {list.length}
          {room.audio === 'livekit' ? ' / 80' : ''}명
        </span>
      </summary>
      <div className="lv-stack lv-tight">
        <div className="lv-row">
          <input
            type="search"
            aria-label="참석자 검색"
            placeholder="이름 또는 번호 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {!ended && (
            <select aria-label="참석자 필터" value={status} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">전체</option>
              <option value="online">접속 중</option>
              <option value="away">연결 확인 필요</option>
              {room.question && <option value="waiting">미제출</option>}
            </select>
          )}
        </div>
        <div className="lv-rows">
          <table>
            <thead>
              <tr>
                <th>번호</th>
                <th>표시 이름</th>
                {!ended && <th>상태</th>}
                <th>첫 입장</th>
                <th>마지막 접속</th>
                {room.question && <th>현재 문항</th>}
              </tr>
            </thead>
            <tbody>
              {matches.map((a) => (
                <tr key={a.n}>
                  <td>{a.n}</td>
                  <td>{a.name || '교육생 ' + a.n}</td>
                  {!ended && (
                    <td>
                      <span className={a.online ? 'lv-here' : ''}>{a.online ? '접속 중' : '확인 필요'}</span>
                    </td>
                  )}
                  <td>{time(a.joined)}</td>
                  <td>{time(a.seen)}</td>
                  {room.question && (
                    <td>
                      {a.response && { sent: '제출 완료', waiting: '미제출', observer: '참관' }[a.response]}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!matches.length && (
            <p>{list.length ? '조건에 맞는 교육생이 없습니다.' : '아직 입장한 교육생이 없습니다.'}</p>
          )}
        </div>
        <p className="lv-note">
          브라우저별 입장 기록입니다.{' '}
          {!ended && '45초 동안 수업 화면이 서버에 연결되지 않으면 ‘확인 필요’로 표시됩니다. '}실제 청취
          여부는 알 수 없습니다.
        </p>
      </div>
    </details>
  )
}
