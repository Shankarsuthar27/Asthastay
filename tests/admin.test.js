import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { adminHandler } from '../api/admin.js'
import { demoHandler } from '../api/demo-requests.js'
import { memoryStore } from '../server/demoRequestsService.js'
import { mockDemoRequests } from '../server/mockDemoRequests.js'
import { matches, metrics, slotTime, day, dateKey } from '../src/admin/leads.js'

async function start(t, handler) {
  const server = createServer(handler)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  return 'http://127.0.0.1:' + server.address().port
}

async function api(t, env = {}, store) {
  const url = await start(t, adminHandler(env, store))
  let cookie = ''
  return async (action, input = {}, status = 200) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ action, ...input }),
    })
    const data = await res.json()
    assert.equal(res.status, status, JSON.stringify(data))
    if (res.headers.has('set-cookie')) {
      const value = res.headers.get('set-cookie')
      assert.match(value, /HttpOnly; SameSite=Strict/)
      cookie = value.split(';')[0]
    }
    return data
  }
}

const visitor = {
  name: 'Anjali Rao',
  hotel: 'Lake View',
  rooms: '42',
  phone: '+91 00000 12345',
  email: 'anjali@example.test',
  message: 'Show GST billing',
  plan: 'Professional',
}

function submit(url, input) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}

test('public forms create new website leads and cannot set internal fields', async (t) => {
  const store = memoryStore([])
  const url = await start(t, demoHandler({}, store))
  const admin = await api(t, {}, store)
  assert.equal((await fetch(url)).status, 405)
  for (const key of ['name', 'hotel', 'rooms', 'phone', 'email']) {
    assert.equal((await submit(url, { ...visitor, [key]: '' })).status, 400)
  }
  const result = await submit(url, {
    ...visitor,
    action: 'delete',
    status: 'Converted',
    source: 'Referral',
    assignedTo: 'Sales',
    notes: ['private'],
  })
  assert.equal(result.status, 201)
  assert.deepEqual(await result.json(), { received: true })
  await admin('list', {}, 401)
  await admin('login', (await admin('session')).sampleLogin)
  const { leads } = await admin('list')
  assert.equal(leads.length, 1)
  const [lead] = leads
  assert.equal(lead.hotelName, visitor.hotel)
  assert.equal(lead.contactName, visitor.name)
  assert.equal(lead.roomCount, 42)
  assert.equal(lead.phone, visitor.phone)
  assert.equal(lead.email, visitor.email)
  assert.equal(lead.message, visitor.message)
  assert.equal(lead.interest, visitor.plan)
  assert.equal(lead.status, 'New')
  assert.equal(lead.source, 'Website')
  assert.equal(lead.assignedTo, 'Unassigned')
  assert.deepEqual(lead.notes, [])
})

test('missing or incomplete Firebase settings cannot expose sample data in production', async (t) => {
  const locked = await api(t)
  await locked('session', {}, 503)
  const submissions = await start(t, demoHandler({}))
  assert.equal((await submit(submissions, visitor)).status, 503)
  const env = { FIREBASE_PROJECT_ID: 'demo-asthastay' }
  const store = memoryStore([])
  const partial = await api(t, env, store)
  await partial('session', {}, 503)
  const url = await start(t, demoHandler(env, store))
  assert.equal((await submit(url, visitor)).status, 503)
  assert.equal(store.list().length, 0)
})

test('preview enforces login, validates edits, rejects stale updates and ends sessions', async (t) => {
  const call = await api(t, {}, memoryStore(mockDemoRequests()))
  await call('list', {}, 401)
  const { sampleLogin } = await call('session')
  await call('login', { ...sampleLogin, password: 'wrong' }, 401)
  await call('login', sampleLogin)
  const { leads } = await call('list')
  await call('add', { ...leads[0], phone: 'abc' }, 400)
  const { lead } = await call('add', leads[0])
  const version = ({ id, updatedAt }) => ({ id, updatedAt })
  await call('status', { ...version(lead), status: 'made up' }, 400)
  await call(
    'schedule',
    { ...version(lead), confirmedAt: new Date(Date.now() + day), meetingLink: 'javascript:alert(1)' },
    400,
  )
  const { lead: booked } = await call('schedule', { ...version(lead), confirmedAt: new Date(Date.now() + day) })
  assert.equal(booked.status, 'Demo Scheduled')
  await call('delete', version(lead), 409)
  const { lead: complete } = await call('complete', version(booked))
  assert.ok(complete.completedAt)
  const { lead: converted } = await call('status', { ...version(complete), status: 'Converted' })
  assert.equal(converted.status, 'Converted')
  assert.match(converted.notes.at(-1).text, /Converted/)
  await call('delete', version(converted))
  assert.equal((await call('list')).leads.length, leads.length)
  await call('logout')
  await call('list', {}, 401)
})

test('Indian calendar boundaries, room filters and completed-demo conversion', () => {
  const now = Date.parse('2026-12-20T18:45:00Z')
  const leads = mockDemoRequests(now)
  assert.equal(dateKey(now), '2026-12-21')
  assert.equal(metrics(leads, now, 'Today').period.length, 0)
  assert.equal(metrics(leads, now, 'All Time').conversion, 40)
  assert.equal(slotTime(leads[0]), Date.parse('2026-12-23T05:30:00Z'))
  assert.ok(matches(leads[0], { search: 'rajesh', size: '16–40 Rooms' }))
  assert.equal(matches(leads[0], { search: '', type: 'Chain' }), false)
})
