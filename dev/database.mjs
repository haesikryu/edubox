import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'

// Local-only Supabase Auth stand-in. The classroom RPC is the production migration.
export async function openDatabase() {
  const db = new PGlite()
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('edu.user_id')::uuid $$;
  `)
  await db.exec(await readFile(new URL('../supabase/migrations/002_live.sql', import.meta.url), 'utf8'))
  await db.exec(await readFile(new URL('../supabase/migrations/005_live_voice.sql', import.meta.url), 'utf8'))
  return {
    db,
    async call(uid, op, args = {}) {
      return db.transaction(async (tx) => {
        await tx.query("select set_config('edu.user_id',$1,true)", [uid])
        if (op === 'create') {
          await tx.query('insert into auth.users values ($1) on conflict do nothing', [uid])
          await tx.query('insert into edu_live.hosts values ($1) on conflict do nothing', [uid])
        }
        await tx.exec('set local role authenticated')
        const voice = op.startsWith('voice.')
        const result = await tx.query(`select public.${voice ? 'live_voice' : 'live_api'}($1,$2::jsonb) as result`, [
          voice ? op.slice(6) : op,
          JSON.stringify(args),
        ])
        return result.rows[0].result
      })
    },
  }
}
