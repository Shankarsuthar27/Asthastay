import { randomUUID } from 'node:crypto'
import { statuses, types, sources, reps } from '../src/admin/leads.js'

export function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

const clean = (value, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const requireValid = (condition) => {
  if (!condition) fail(400, 'Check the lead details and try again.')
}

function createLead(input, now, website = false) {
  const { propertyType, source } = input
  const hotelName = clean(input.hotelName)
  const contactName = clean(input.contactName)
  const phone = clean(input.phone)
  const email = clean(input.email)
  const roomCount = Number(input.roomCount)
  requireValid(
    hotelName && contactName && /^\+?[\d .()-]+$/.test(phone) && /^\d{7,15}$/.test(phone.replace(/\D/g, '')),
  )
  requireValid(!email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  requireValid(
    Number.isSafeInteger(roomCount) &&
      roomCount > 0 &&
      (website || types.includes(propertyType)) &&
      sources.includes(source),
  )
  return {
    id: randomUUID(),
    hotelName,
    contactName,
    phone,
    email,
    roomCount,
    propertyType,
    source,
    city: clean(input.city),
    state: clean(input.state),
    currentSystem: clean(input.currentSystem),
    message: clean(input.message, 2000),
    preferredDate: '',
    preferredSlot: '',
    confirmedAt: '',
    completedAt: '',
    meetingLink: '',
    status: 'New',
    assignedTo: 'Unassigned',
    notes: [],
    createdAt: now,
    updatedAt: now,
  }
}

// Public inputs cannot set status, notes, ownership, IDs or timestamps.
export function websiteLead({
  name,
  hotel,
  rooms,
  phone,
  email,
  message,
  plan,
  country,
  state,
  city,
  propertyType,
  currentSystem,
  preferredDate,
  preferredSlot,
}) {
  for (const field of [name, hotel, phone, email]) {
    requireValid(typeof field === 'string' && field.trim() && field.length <= 200)
  }
  requireValid(['number', 'string'].includes(typeof rooms) && Number(rooms) <= 2147483647)
  requireValid(message == null || (typeof message === 'string' && message.length <= 2000))
  const interest = clean(plan)
  const lead = createLead(
    {
      contactName: name,
      hotelName: hotel,
      roomCount: rooms,
      phone,
      email,
      message,
      city,
      state,
      currentSystem,
      propertyType: types.includes(propertyType) ? propertyType : '',
      source: 'Website',
    },
    new Date().toISOString(),
    true,
  )
  return {
    ...lead,
    interest,
    country: clean(country),
    preferredDate: clean(preferredDate, 40),
    preferredSlot: clean(preferredSlot, 60),
  }
}

function editLead(lead, action, input, now) {
  const next = { ...lead, updatedAt: now, notes: [...lead.notes] }
  const log = (text) => next.notes.push({ id: randomUUID(), author: 'Admin', text, createdAt: now })
  const setStatus = (status) => {
    requireValid(statuses.includes(status))
    if (status !== lead.status) log('Status changed from ' + lead.status + ' to ' + status)
    next.status = status
    if (status === 'Converted') next.completedAt ||= now
  }
  switch (action) {
    case 'status':
      setStatus(input.status)
      break
    case 'assign':
      requireValid(reps.includes(input.assignedTo))
      next.assignedTo = input.assignedTo
      log(input.assignedTo === 'Unassigned' ? 'Assignment removed' : 'Assigned to ' + input.assignedTo)
      break
    case 'note':
      requireValid(clean(input.text))
      log(clean(input.text, 2000))
      break
    case 'schedule': {
      const time = Date.parse(input.confirmedAt)
      if (!(time > Date.now())) fail(400, 'Choose a future time in IST.')
      const link = clean(input.meetingLink, 2048)
      if (link && (!URL.canParse(link) || new URL(link).protocol !== 'https:'))
        fail(400, 'Enter a valid HTTPS meeting link.')
      next.confirmedAt = new Date(time).toISOString()
      next.meetingLink = link
      setStatus('Demo Scheduled')
      log(
        'Demo booked for ' +
          new Date(time).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short',
          }) +
          ' IST',
      )
      break
    }
    case 'complete':
      requireValid(lead.status === 'Demo Scheduled')
      next.completedAt = now
      log('Demo completed')
      setStatus('Follow-Up')
      break
    default:
      fail(400, 'Unknown action.')
  }
  return next
}

// The adapter owns persistence. A different database only needs list/get/save/remove.
export function memoryStore(seed) {
  const rows = new Map(seed.map((row) => [row.id, row]))
  return {
    list: () => [...rows.values()],
    get: (id) => rows.get(id),
    save: (row) => rows.set(row.id, row),
    remove: (row) => rows.delete(row.id),
  }
}

export async function demoRequestsService(store, action, input) {
  if (action === 'list') {
    const revision = await store.revision?.()
    if (revision && input.revision === revision) return { unchanged: true }
    return { revision, leads: (await store.list()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }
  }
  const now = new Date().toISOString()
  if (action === 'add') {
    const lead = createLead(input, now)
    await store.save(lead)
    return { lead }
  }
  requireValid(typeof input.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(input.id))
  const previous = await store.get(input.id)
  if (!previous || previous.updatedAt !== input.updatedAt)
    fail(409, 'This lead has changed. Refresh and try again.')
  if (action === 'delete') {
    await store.remove(previous)
    return { deleted: previous.id }
  }
  const version = new Date(Math.max(Date.now(), Date.parse(previous.updatedAt) + 1)).toISOString()
  const lead = editLead(previous, action, input, version)
  await store.save(lead, previous)
  return { lead }
}
