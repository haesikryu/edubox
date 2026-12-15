import { useState } from 'react'
import { MessagesSquare } from 'lucide-react'
import type { Room, Send } from './api'

type Props = { room: Room; host: boolean; send: Send; busy: boolean }

function Reply({ id, send, busy }: { id: string; send: Send; busy: boolean }) {
  const [text, setText] = useState('')
  const [publish, setPublish] = useState(false)
  return (
    <form
      className="lv-stack lv-tight"
      onSubmit={async (e) => {
        e.preventDefault()
        await send('reply', { qid: id, prompt: text, publish })
      }}
    >
      <textarea
        aria-label="강사 답변"
        placeholder="질문한 교육생에게 답변하기"
        maxLength={500}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <label className="lv-check">
        <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
        질문과 답변을 전체 교육생에게 익명 공개
      </label>
      <button disabled={busy || !text.trim()}>{publish ? '답변하고 전체 공개' : '개별 답변'}</button>
    </form>
  )
}

export function Inbox({ room, host, send, busy }: Props) {
  const [text, setText] = useState('')
  const [qid, setId] = useState(() => crypto.randomUUID())
  const items = room.questions || []
  const pending = items.filter((item) => !item.reply)
  const done = items.filter((item) => item.reply)
  const active = room.phase !== 'ended'
  return (
    <div className="lv-panel lv-stack lv-inbox">
      <div className="lv-row lv-spread">
        <h3>
          <MessagesSquare size={18} /> 질문함
        </h3>
        <span>답변 대기 {pending.length}건</span>
      </div>
      {!host && active && (
        <form
          className="lv-stack lv-tight"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await send('ask', { prompt: text, qid, lesson: room.lesson })) {
              setText('')
              setId(crypto.randomUUID())
            }
          }}
        >
          <textarea
            aria-label="교육생 질문"
            maxLength={500}
            placeholder={room.lesson + '강에 대해 질문하세요'}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="lv-note">
            강사가 답변과 함께 질문을 익명으로 공유할 수 있어요. 개인정보는 적지 마세요.
          </p>
          <button disabled={busy || !text.trim() || pending.length >= 3}>질문 보내기</button>
        </form>
      )}
      {host && items.length === 0 && <p className="lv-note">교육생이 질문을 남기면 여기에 표시됩니다.</p>}
      {[...pending, ...done].map((item) => (
        <div className="lv-stack lv-tight lv-message" key={item.id}>
          <div className="lv-caption">
            {item.lesson}강 · {item.mine ? '내 질문 · ' : ''}
            {item.published ? '전체 공개' : item.reply ? '개별 답변' : '답변 대기'}
          </div>
          <p>{item.body}</p>
          {item.reply ? (
            <div className="lv-callout">{item.reply}</div>
          ) : (
            host && active && <Reply id={item.id} send={send} busy={busy} />
          )}
        </div>
      ))}
    </div>
  )
}
