export const statuses = ['New', 'Contacted', 'Demo Scheduled', 'Follow-Up', 'Converted', 'Lost']
export const types = ['Hotel', 'Resort', 'Boutique', 'Homestay', 'Chain']
export const sources = ['Website', 'Meta Ads', 'WhatsApp', 'Referral', 'Phone']
export const reps = ['Unassigned', 'Priya Sharma', 'Arjun Singh', 'Neha Patel', 'Vikram Rao']
export const sizes = ['1–15 Rooms', '16–40 Rooms', '41–100 Rooms', '100+ Rooms']
export const ranges = { 'All Time': 0, Today: 1, 'Last 7 Days': 7, 'Last 30 Days': 30 }
export const day = 86400000

// Calendar dates and confirmed demo times are always in India Standard Time.
export function dateKey(time) {
  return new Date(Number(time) + 330 * 60000).toISOString().slice(0, 10)
}
export function startOfDay(time) {
  return Date.parse(dateKey(time) + 'T00:00:00+05:30')
}
export function fmt(time, opts = { month: 'short', day: 'numeric' }) {
  return new Date(time).toLocaleString('en-US', { timeZone: 'Asia/Kolkata', ...opts })
}
export function clock(time) {
  return fmt(time, { hour: 'numeric', minute: '2-digit' })
}
export function relative(time, now) {
  const mins = Math.floor((now - Date.parse(time)) / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return mins + 'm ago'
  if (mins < 1440) return Math.floor(mins / 60) + 'h ago'
  if (mins < 10080) return Math.floor(mins / 1440) + 'd ago'
  return fmt(time)
}
export function slotTime(lead) {
  if (lead.confirmedAt) return Date.parse(lead.confirmedAt)
  const parts = /^(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(lead.preferredSlot)
  if (!parts || !lead.preferredDate) return NaN
  const hours = (Number(parts[1]) % 12) + (parts[3].toUpperCase() === 'PM' ? 12 : 0)
  return Date.parse(lead.preferredDate + 'T00:00:00+05:30') + (hours * 60 + Number(parts[2])) * 60000
}
export function invite(lead) {
  const greeting = 'Hi ' + lead.contactName + ', '
  const time = slotTime(lead)
  const when = Number.isFinite(time) ? fmt(time, { dateStyle: 'long' }) + ' at ' + clock(time) + ' IST' : ''
  const demo = 'Asthastay PMS demo for ' + lead.hotelName
  if (lead.confirmedAt)
    return (
      greeting +
      'your ' +
      demo +
      ' is confirmed for ' +
      when +
      '.' +
      (lead.meetingLink ? ' Join here: ' + lead.meetingLink : '')
    )
  return greeting + 'can we confirm ' + (when || 'a convenient time') + ' for your ' + demo + '?'
}
export function phoneDigits(phone) {
  const digits = phone.replace(/\D/g, '')
  return digits.length === 10 ? '91' + digits : digits
}
export function matches(lead, filters) {
  const { search, type, size, source } = filters
  const rooms = lead.roomCount
  const category = sizes[rooms <= 15 ? 0 : rooms <= 40 ? 1 : rooms <= 100 ? 2 : 3]
  const query = search.toLowerCase().trim()
  const digits = query.replace(/\D/g, '')
  return (
    (!type || type === lead.propertyType) &&
    (!source || source === lead.source) &&
    (!size || size === category) &&
    ([lead.hotelName, lead.contactName, lead.city, lead.state, lead.email, lead.phone]
      .join(' ')
      .toLowerCase()
      .includes(query) ||
      (digits && /^[+\d\s()-]+$/.test(query) && phoneDigits(lead.phone).includes(digits)))
  )
}

export function metrics(leads, now, range) {
  const days = ranges[range]
  const start = startOfDay(now) - ((days || 30) - 1) * day
  const previous = leads.filter(
    (l) => Date.parse(l.createdAt) >= start - (days || 30) * day && Date.parse(l.createdAt) < start,
  ).length
  const current = leads.filter((l) => Date.parse(l.createdAt) >= start)
  const period = days ? current : leads
  const nextMonday = startOfDay(now) + (7 - ((new Date(dateKey(now)).getUTCDay() + 6) % 7)) * day
  const completed = period.filter((l) => l.completedAt || l.status === 'Converted')
  return {
    period,
    trend: previous ? Math.round(((current.length - previous) * 100) / previous) : null,
    pending: period.filter((l) => l.status === 'New').length,
    scheduled: period.filter(
      (l) => l.status === 'Demo Scheduled' && slotTime(l) >= now && slotTime(l) < nextMonday,
    ).length,
    conversion: completed.length
      ? Math.round((100 * completed.filter((l) => l.status === 'Converted').length) / completed.length)
      : 0,
    completed: completed.length,
  }
}
