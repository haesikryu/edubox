import { randomUUID } from 'node:crypto'
import { openDatabase } from './database.mjs'

// Vite dev server only. No public routing, no persistence, no external credentials.
/** @returns {import('vite').Plugin} */
export function classroom() {
  return {
    name: 'edubox-local-classroom',
    apply: 'serve',
    configureServer(server) {
      let database
      const sessions = new Map()
      server.middlewares.use('/__edubox/live', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        if (
          req.method !== 'POST' ||
          !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
          req.headers.origin !== 'http://' + req.headers.host ||
          req.headers['content-type'] !== 'application/json'
        ) {
          res.statusCode = 403
          res.end('{}')
          return
        }
        try {
          const session = req.headers.cookie?.match(/(?:^|; )edu_live=([a-f0-9-]+)/)?.[1]
          let user = sessions.get(session)
          if (!user) {
            const token = randomUUID()
            user = randomUUID()
            sessions.set(token, user)
            res.setHeader('Set-Cookie', 'edu_live=' + token + '; HttpOnly; SameSite=Strict; Path=/__edubox')
          }
          let text = ''
          for await (const part of req) {
            text += part
            if (text.length > 16000) throw Error('INVALID')
          }
          const { op, args } = JSON.parse(text)
          database ??= openDatabase()
          const result = await (await database).call(user, op, args)
          res.end(JSON.stringify(result))
        } catch (err) {
          res.end(JSON.stringify({ error: err.message }))
        }
      })
    },
  }
}
