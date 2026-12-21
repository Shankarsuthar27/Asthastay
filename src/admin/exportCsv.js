import { dateKey } from './leads'

function escapeCell(value) {
  const text = String(value ?? '')
  const safe = /^\s*[=+\-@]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function exportCsv(rows) {
  const columns = [
    'hotelName',
    'city',
    'state',
    'propertyType',
    'roomCount',
    'contactName',
    'phone',
    'email',
    'preferredDate',
    'preferredSlot',
    'confirmedAt',
    'meetingLink',
    'status',
    'assignedTo',
    'source',
    'interest',
    'currentSystem',
    'message',
    'completedAt',
    'createdAt',
    'updatedAt',
  ]
  const csv = [columns, ...rows.map((lead) => columns.map((key) => lead[key]))]
    .map((row) => row.map(escapeCell).join(','))
    .join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
  a.download = 'asthastay-demos-' + dateKey(Date.now()) + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
