import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { fail } from './demoRequestsService.js'

export const sessionSeconds = 8 * 60 * 60

// Only the Vite development server supplies a sample store. Partial configuration fails closed.
export function isPreview(env, store) {
  return Boolean(store) && !Object.keys(env).some((key) => key.startsWith('FIREBASE_'))
}

function parseServiceAccount(raw) {
  let text = String(raw || '').trim()
  if ((text.startsWith("'") && text.endsWith("'")) || (text.startsWith('"') && text.endsWith('"'))) {
    text = text.slice(1, -1).trim()
  }
  try {
    const parsed = JSON.parse(text)
    if (typeof parsed.private_key === 'string') {
      parsed.private_key = parsed.private_key.replace(/\\n/g, '\n')
    }
    return parsed
  } catch {
    fail(503, 'FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.')
  }
}

export function firebaseServices(env) {
  const projectId = env.FIREBASE_PROJECT_ID?.trim()
  const apiKey = env.FIREBASE_WEB_API_KEY?.trim()
  const admins = (env.FIREBASE_ADMIN_UIDS || '')
    .split(',')
    .map((uid) => uid.trim())
    .filter(Boolean)
  if (!projectId || !apiKey || !admins.length) fail(503, 'Firebase configuration is incomplete.')

  const emulator = process.env.FIREBASE_AUTH_EMULATOR_HOST
  if (emulator || process.env.FIRESTORE_EMULATOR_HOST) {
    if (!emulator || !process.env.FIRESTORE_EMULATOR_HOST || !projectId.startsWith('demo-') || process.env.VERCEL)
      fail(503, 'Use both emulators with a local demo project.')
  }

  const name = 'asthastay-' + projectId
  let app = getApps().find((item) => item.name === name)
  if (!app) {
    const json = env.FIREBASE_SERVICE_ACCOUNT_JSON
    if (env.VERCEL && !json && !env.GOOGLE_APPLICATION_CREDENTIALS) {
      fail(503, 'FIREBASE_SERVICE_ACCOUNT_JSON is not configured on Vercel.')
    }
    const credential = json ? cert(parseServiceAccount(json)) : applicationDefault()
    app = initializeApp({ projectId, credential }, name)
  }

  const auth = getAuth(app)
  function adminEmail(user) {
    if (!user.email || !admins.includes(user.uid)) fail(403, 'Admin access required.')
    return user.email
  }
  return {
    store: firestoreStore(getFirestore(app)),
    async login({ email, password }) {
      if (typeof email !== 'string' || typeof password !== 'string' || !email || !password)
        fail(400, 'Enter your email and password.')
      const origin = emulator
        ? 'http://' + emulator + '/identitytoolkit.googleapis.com'
        : 'https://identitytoolkit.googleapis.com'
      const response = await fetch(origin + '/v1/accounts:signInWithPassword?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      })
      const result = await response.json()
      if (!response.ok) {
        if (response.status === 429 || result.error?.message?.startsWith('TOO_MANY_ATTEMPTS'))
          fail(429, 'Too many attempts. Please try again later.')
        if (response.status === 400) fail(401, 'Incorrect email or password.')
        fail(502, 'Firebase sign-in is unavailable.')
      }
      if (!result.idToken) fail(401, 'Sign-in requires additional verification.')
      const user = await auth.verifyIdToken(result.idToken, true)
      const address = adminEmail(user)
      const token = await auth.createSessionCookie(result.idToken, { expiresIn: sessionSeconds * 1000 })
      return { email: address, token }
    },
    async session(token) {
      let user
      try {
        user = await auth.verifySessionCookie(token, true)
      } catch (error) {
        if (error.code?.startsWith('auth/')) fail(401, 'Your session has expired. Please sign in again.')
        throw error
      }
      return adminEmail(user)
    },
  }
}

// The Admin SDK runs only in the API. Public requests can only create a validated document.
function firestoreStore(db) {
  const requests = db.collection('demoRequests')
  const revision = db.doc('adminState/demoRequests')
  async function write(row, previous) {
    const ref = requests.doc((row || previous).id)
    await db.runTransaction(async (transaction) => {
      if (previous) {
        const current = await transaction.get(ref)
        if (!current.exists || current.get('updatedAt') !== previous.updatedAt)
          fail(409, 'This lead has changed. Refresh and try again.')
        if (row) transaction.set(ref, row)
        else transaction.delete(ref)
      } else {
        transaction.create(ref, row)
      }
      // One small read per poll avoids re-reading the full collection when nothing changed.
      transaction.set(revision, { value: requests.doc().id })
    })
  }
  return {
    revision: async () => (await revision.get()).get('value'),
    list: async () => (await requests.get()).docs.map((doc) => doc.data()),
    get: async (id) => (await requests.doc(id).get()).data(),
    save: write,
    remove: (row) => write(null, row),
  }
}
