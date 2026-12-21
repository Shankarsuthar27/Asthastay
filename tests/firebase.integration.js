import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { deleteApp, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { firebaseServices } from '../server/firebase.js'
import { adminHandler } from '../api/admin.js'
import { demoHandler } from '../api/demo-requests.js'

const projectId = 'demo-asthastay'
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST
const dbHost = process.env.FIRESTORE_EMULATOR_HOST
const local = /^127\.0\.0\.1:\d+$/
const ready = local.test(authHost) && local.test(dbHost) && process.env.GCLOUD_PROJECT === projectId

test('Firebase website submissions, admin sessions, rules and concurrent edits', { skip: !ready }, async (t) => {
  const uid = randomUUID()
  const env = {
    FIREBASE_PROJECT_ID: projectId,
    FIREBASE_WEB_API_KEY: 'emulator',
    FIREBASE_ADMIN_UIDS: uid,
  }
  const form = demoHandler(env)
  const admin = adminHandler(env)
  const server = createServer((req, res) => (req.url === '/form' ? form(req, res) : admin(req, res)))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const services = firebaseServices(env)
  const app = getApps().find((item) => item.name === 'asthastay-' + projectId)
  t.after(async () => {
    server.close()
    await getFirestore(app).terminate()
    await deleteApp(app)
  })

  let cookie = ''
  const post = async (body, status = 200, path = '/admin') => {
    const response = await fetch('http://127.0.0.1:' + server.address().port + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify(body),
    })
    const data = await response.json()
    assert.equal(response.status, status, JSON.stringify(data))
    if (response.headers.has('set-cookie')) {
      const value = response.headers.get('set-cookie')
      assert.match(value, /HttpOnly; SameSite=Strict; Max-Age=\d+; Secure/)
      cookie = value.split(';')[0]
    }
    return data
  }
  const password = randomUUID()
  const email = uid + '@example.test'
  const other = 'other-' + email
  await getAuth(app).createUser({ uid, email, password })
  await getAuth(app).createUser({ email: other, password })

  const lead = { name: 'Test Owner', hotel: 'Emulator Hotel ' + uid, rooms: '25', email, phone: '0000001234' }
  assert.deepEqual(await post({ ...lead, status: 'Converted' }, 201, '/form'), { received: true })
  await post({ action: 'list' }, 401)
  await post({ action: 'login', email: other, password }, 403)
  await post({ action: 'login', email, password: 'incorrect' }, 401)
  assert.deepEqual(await post({ action: 'login', email, password }), { email, preview: false })
  assert.equal((await post({ action: 'session' })).email, email)
  const { leads, revision } = await post({ action: 'list' })
  const saved = leads.find((item) => item.hotelName === lead.hotel)
  assert.ok(saved)
  assert.equal(saved.status, 'New')
  assert.equal(saved.source, 'Website')
  assert.equal(saved.roomCount, 25)
  assert.ok(revision)
  assert.deepEqual(await post({ action: 'list', revision }), { unchanged: true })

  const documents =
    'http://' + dbHost + '/v1/projects/' + projectId + '/databases/(default)/documents/demoRequests'
  assert.equal((await fetch(documents + '/' + saved.id)).status, 403)
  assert.equal(
    (
      await fetch(documents, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"fields":{}}',
      })
    ).status,
    403,
  )

  const edit = { action: 'note', id: saved.id, updatedAt: saved.updatedAt, text: 'Follow up' }
  const { lead: changed } = await post(edit)
  assert.equal(changed.notes[0].text, edit.text)
  await post(edit, 409)
  await assert.rejects(services.store.save(changed, saved), { status: 409 })
  assert.notEqual((await post({ action: 'list', revision })).revision, revision)
  await post({ action: 'delete', id: saved.id, updatedAt: changed.updatedAt })
  assert.equal(await services.store.get(saved.id), undefined)
  await getAuth(app).updateUser(uid, { disabled: true })
  await post({ action: 'list' }, 401)
})
