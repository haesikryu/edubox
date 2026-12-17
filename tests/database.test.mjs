import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { openDatabase } from '../dev/database.mjs'

const { db, call } = await openDatabase()
after(async () => db.close())
// Realtime is not available in embedded PostgreSQL. Capture trigger messages locally.
await db.exec(`
 create schema realtime;
 create table realtime.messages(extension text, payload jsonb, topic text, private boolean);
 create function realtime.topic() returns text language sql as $$ select 'test'::text $$;
 create function realtime.send(jsonb,text,text,boolean) returns void language sql as
   $$ insert into realtime.messages values ('broadcast',$1,$3,$4) $$;
`)
await db.exec(await readFile(new URL('../supabase/migrations/003_live_realtime.sql', import.meta.url), 'utf8'))
await db.exec(
  'alter table auth.users add column email text, add column email_confirmed_at timestamptz, add column is_anonymous boolean default false',
)
await db.exec(await readFile(new URL('../supabase/migrations/004_verified_hosts.sql', import.meta.url), 'utf8'))
test('허용된 주소를 인증한 사용자만 강사로 등록하고 주소 변경 시 해제', async () => {
  const id = randomUUID()
  await db.query("insert into auth.users(id,email) values ($1,'teacher@example.org')", [id])
  await db.query("insert into edu_live.host_emails values ('teacher@example.org')")
  const enabled = () =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('edu.user_id',$1,true)", [id])
      await tx.exec('set local role authenticated')
      return (await tx.query('select public.activate_live_host() as ok')).rows[0].ok
    })
  assert.equal(await enabled(), false)
  await db.query('update auth.users set email_confirmed_at=now() where id=$1', [id])
  assert.equal(await enabled(), true)
  await db.query("update auth.users set email='other@example.org' where id=$1", [id])
  assert.equal(await enabled(), false)
})

const sample = {
  prompt: '확인하는 사람은?',
  choices: ['고객', '직원', '모르겠음'],
  solution: 1,
  explanation: '직원이 확인',
}
async function setup(size = 2) {
  const id = randomUUID(),
    teacher = randomUUID()
  const host = (op = 'view', props = {}) => call(teacher, op, { mode: 'host', id, ...props })
  const student = (uid, op = 'view', props = {}) => call(uid, op, { mode: 'student', id, ...props })
  await host('create', { course: 'domain-storytelling-original', lesson: 21 })
  const { invite } = await host()
  const people = Array.from({ length: size }, () => randomUUID())
  await Promise.all(people.map((uid) => call(uid, 'join', { invite })))
  await host('start', { version: 0 })
  await host('open', { ...sample, version: 1 })
  return { host, student, people, invite, id, teacher }
}
test('수업 간 격리, 역할별 정답 비공개, 제어 권한과 버전 확인', async () => {
  const {
    host,
    student,
    people: [a],
    id,
  } = await setup()
  await assert.rejects(student(randomUUID()), /FORBIDDEN/)
  await assert.rejects(student(a, 'view', { mode: 'host' }), /FORBIDDEN/)
  await assert.rejects(student(a, 'reveal'), /FORBIDDEN/)
  await assert.rejects(host('close', { version: 1 }), /STALE/)
  await assert.rejects(host('reveal', { version: 2 }), /PHASE/)
  await assert.rejects(call(a, 'examples'), /HOST_ONLY/)
  for (const view of [await host('view', { mode: 'present' }), await student(a)]) {
    for (const field of ['solution', 'explanation', 'stats']) assert(!(field in view.question))
    assert(!view.invite)
  }
  const { rows } = await db.query('select * from realtime.messages where topic=$1', ['live:' + id])
  assert.deepEqual(
    rows.map((r) => r.payload),
    [{ version: 1 }, { version: 2 }],
  )
  assert(rows.every((r) => r.private))
})
test('중복 입장, 답변 재시도, 늦은 참여, 마감 후 응답, 소규모 분포 보호', async () => {
  const {
    host,
    student,
    people: [a, b],
    invite,
  } = await setup()
  const late = randomUUID()
  await call(a, 'join', { invite })
  await call(late, 'join', { invite })
  assert.equal((await host()).signals.total, 3)
  const submit = (uid, choice) => student(uid, 'answer', { n: 1, choice })
  await assert.rejects(submit(late, 1), /OBSERVER/)
  await assert.rejects(submit(a, 7), /INVALID/)
  await submit(a, 0)
  await submit(a, 0)
  await assert.rejects(submit(a, 1), /ALREADY_ANSWERED/)
  await host('close', { version: 2 })
  await submit(a, 0)
  await assert.rejects(submit(b, 1), /CLOSED/)
  assert.equal((await student(a)).question.mine, 0)
  assert.equal((await student(a)).question.solution, undefined)
  await host('reveal', { version: 3 })
  assert.equal((await student(a)).question.solution, 1)
  assert.equal((await student(a)).question.stats, undefined)
  assert.deepEqual((await host()).question.stats, { eligible: 2, answered: 1, counts: [1, 0, 0] })
})
test('서버 마감 시각을 넘긴 제출은 거절하고 마감 상태는 유지', async () => {
  const {
    host,
    student,
    id,
    people: [a],
  } = await setup()
  await db.query("update edu_live.rounds set deadline=now()-interval '1 second' where room=$1", [id])
  assert.equal((await student(a, 'answer', { n: 1, choice: 0 })).error, 'EXPIRED')
  const view = await host()
  assert.equal(view.phase, 'closed')
  assert.equal(view.question.stats.answered, 0)
})
test('개별 질문과 공개 답변을 구분하고 공유용 창에는 노출하지 않음', async () => {
  const {
    host,
    student,
    people: [a, b],
  } = await setup()
  for (const publish of [false, true]) {
    const qid = randomUUID()
    await student(a, 'ask', { lesson: 21, qid, prompt: '질문' })
    assert.equal((await student(b)).questions.length, 0)
    await host('reply', { qid, prompt: '해설', publish })
    assert.equal((await student(b)).questions.length, Number(publish))
    assert.equal((await student(a)).questions[0].reply, '해설')
    assert.equal((await host('view', { mode: 'present' })).questions, undefined)
  }
})
test('30명 응답 집계, 신호 갱신, 후속 문항 공통 응답자 및 종료 이력', async () => {
  const { host, student, people, invite } = await setup(30)
  for (const signal of ['ok', 'slow']) await student(people[0], 'signal', { version: 2, signal })
  assert.deepEqual((await host()).signals, { ok: 0, slow: 1, example: 0, total: 30 })
  await Promise.all(people.map((uid, i) => student(uid, 'answer', { n: 1, choice: i % 3 })))
  await host('close', { version: 2 })
  await host('reveal', { version: 3 })
  assert.deepEqual((await student(people[0])).question.stats.counts, [10, 10, 10])
  await host('resume', { version: 4 })
  assert.equal((await host()).signals.slow, 0)
  await host('open', { version: 5, ...sample, solution: 0 })
  await Promise.all(people.slice(0, 6).map((uid) => student(uid, 'answer', { n: 2, choice: 0 })))
  await host('close', { version: 6 })
  await host('end', { version: 7 })
  const view = await host()
  assert.equal(view.report.length, 2)
  assert.deepEqual(view.report[1].pair, { both: 6, before: 2, after: 6 })
  await assert.rejects(call(randomUUID(), 'join', { invite }), /ENDED/)
})
test('의견 투표에는 정답이 없고 잘못된 문항은 거절', async () => {
  const { host } = await setup()
  await host('close', { version: 2 })
  await host('resume', { version: 3 })
  await assert.rejects(host('open', { ...sample, version: 4, choices: ['A', 'A'] }), /INVALID/)
  await host('open', { ...sample, version: 4, solution: null, seconds: 30 })
  const { question } = await host()
  assert.equal(question.solution, null)
  assert(question.deadline)
})

test('수업 음성은 개설 강사와 해당 수업의 교육생끼리만 연결하고 종료 시 연결 정보를 지운다', async () => {
  const { id, teacher, people: [a,b], host } = await setup()
  const { teacher: other } = await setup()
  const stream = randomUUID(), callId = randomUUID()
  const voice = (uid,op,more={}) => call(uid,'voice.'+op,{id,stream,call:callId,...more})
  const sdp = 'fake audio description'
  for (const user of [a,other,randomUUID()]) {
    for (const op of ['start','beat','stop','answer']) await assert.rejects(voice(user,op,{sdp}),/FORBIDDEN/)
  }
  await assert.rejects(voice(other,'listen'), /FORBIDDEN/)
  await assert.rejects(voice(a,'offer',{sdp}), /STALE/)
  await voice(teacher,'start')
  await voice(a,'offer',{sdp})
  const {calls} = await voice(teacher,'beat')
  assert.equal(calls.length,1)
  assert.equal(calls[0].sdp,sdp)
  await voice(teacher,'answer',{sdp,seat:calls[0].seat})
  assert.equal((await voice(b,'listen')).sdp,null)
  assert.equal((await voice(a,'listen')).sdp,sdp)
  await voice(a,'ack')
  assert.equal((await voice(a,'listen')).sdp,null)
  await voice(teacher,'start',{stream:randomUUID()})
  await assert.rejects(voice(teacher,'beat'),/STALE/)
  await voice(teacher,'start')
  await voice(a,'offer',{sdp})
  await host('close',{version:2})
  await host('end',{version:3})
  await assert.rejects(voice(a,'listen'),/ENDED/)
  assert.equal((await db.query('select * from edu_live.calls where room=$1',[id])).rows.length,0)
  assert.equal((await db.query('select * from edu_live.speakers where room=$1',[id])).rows.length,0)
})
