import { randomUUID } from 'node:crypto'
import { applyCors, isAllowedOrigin } from '../server/cors.js'
import { demoRequestsService, fail } from '../server/demoRequestsService.js'
import { firebaseServices, isPreview, sessionSeconds } from '../server/firebase.js'
import { readBody } from '../server/readBody.js'

const cookieName = 'asthastay_admin'
const sampleLogin = { email: 'admin@asthastay.test', password: 'DemoStay!26' }

export function adminHandler(env, previewStore) {
  const preview = isPreview(env, previewStore)
  const sessions = new Map()
  return async (req, res) => {
    if (applyCors(req, res, { allowCredentials: true })) return
    const crossOrigin = isAllowedOrigin(req.headers.origin)
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'private, no-store')
    const cookie = (token, age) =>
      res.setHeader(
        'Set-Cookie',
        cookieName +
          '=' +
          token +
          '; Path=/api; HttpOnly; ' +
          (crossOrigin ? 'SameSite=None; Secure' : 'SameSite=Strict' + (preview ? '' : '; Secure')) +
          '; Max-Age=' +
          age,
      )
    try {
      const { action, ...input } = await readBody(req)
      const bearer = req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7).trim()
        : ''
      let token =
        req.headers.cookie
          ?.split(/;\s*/)
          .find((s) => s.startsWith(cookieName + '='))
          ?.slice(cookieName.length + 1) || bearer
      if (action === 'logout') {
        cookie('', 0)
        if (preview) sessions.delete(token)
        return res.end('{}')
      }
      const firebase = preview ? null : firebaseServices(env)
      let email
      let sessionToken
      if (preview) {
        for (const [id, expires] of sessions) if (expires <= Date.now()) sessions.delete(id)
        if (action === 'login') {
          if (input.email !== sampleLogin.email || input.password !== sampleLogin.password)
            fail(401, 'Incorrect email or password.')
          token = randomUUID()
          sessions.set(token, Date.now() + sessionSeconds * 1000)
          cookie(token, sessionSeconds)
        }
        if (sessions.has(token)) email = sampleLogin.email
      } else if (action === 'login') {
        const login = await firebase.login(input)
        email = login.email
        if (crossOrigin) sessionToken = login.token
        cookie(login.token, sessionSeconds)
      } else if (token) {
        email = await firebase.session(token)
      }
      if (action === 'session' || action === 'login')
        return res.end(
          JSON.stringify({
            email,
            preview,
            sampleLogin: preview ? sampleLogin : undefined,
            ...(sessionToken ? { sessionToken } : {}),
          }),
        )
      if (!email) fail(401, 'Please sign in again.')
      const result = await demoRequestsService(preview ? previewStore : firebase.store, action, input)
      res.end(JSON.stringify(result))
    } catch (error) {
      if (!error.status) console.error('[api/admin]', error)
      const status =
        error.status ||
        (error.code === 5 || error.code === 7 || error.code?.startsWith?.('auth/') ? 503 : 500)
      const message = error.status
        ? error.message
        : error.code === 5
          ? 'Firestore (default) database not found. Create it in Firebase Console.'
          : error.code === 7
            ? 'Firestore permission denied for the configured service account.'
            : error.code?.startsWith?.('auth/')
              ? `Firebase Auth error (${error.code}).`
              : 'Admin service unavailable. Try again.'
      res.statusCode = status
      if (status === 401 || status === 403) cookie('', 0)
      res.end(JSON.stringify({ error: message }))
    }
  }
}

export default adminHandler(process.env)
