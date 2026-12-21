import { useState } from 'react'
import { ArrowUpRight, CalendarCheck, Copy, Send, X } from 'lucide-react'
import { Actions, Assignee, Dialog, Status } from './shared'
import { dateKey, fmt, invite, slotTime } from './leads'

export default function LeadDetailDrawer({ lead, change, busy, close, notify }) {
  const time = slotTime(lead)
  const [date, setDate] = useState(Number.isFinite(time) ? dateKey(time) : '')
  const [hour, setHour] = useState(
    Number.isFinite(time) ? fmt(time, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : '',
  )
  const [link, setLink] = useState(lead.meetingLink)
  const [note, setNote] = useState('')
  const confirmedAt = Date.parse(date + 'T' + hour + ':00+05:30')
  const dirty = confirmedAt !== Date.parse(lead.confirmedAt) || link.trim() !== lead.meetingLink
  const details = [
    ['Contact', lead.contactName],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Location', [lead.city, lead.state].filter(Boolean).join(', ')],
    ['Current PMS', lead.currentSystem],
    ['Source', lead.source],
    ...(lead.interest ? [['Interest', lead.interest]] : []),
    ['Preferred slot', lead.preferredDate && fmt(lead.preferredDate) + ' · ' + lead.preferredSlot + ' IST'],
  ]
  async function copy() {
    try {
      await navigator.clipboard.writeText(invite(lead))
      notify('Invite copied')
    } catch {
      notify('Clipboard unavailable. Select the invite text below to copy it.', true)
    }
  }
  return (
    <Dialog drawer label={lead.hotelName} close={close}>
      <div className="divide-y divide-slate-200 [&>section]:p-5 sm:[&>section]:p-6">
        <section>
          <div className="flex justify-between gap-3">
            <div className="min-w-0 wrap-anywhere">
              <h2 className="text-xl font-bold tracking-tight">{lead.hotelName}</h2>
              <p className="mt-1 text-slate-500">
                {lead.roomCount} Rooms{lead.propertyType && ' · ' + lead.propertyType}
              </p>
            </div>
            <button className="a-icon" aria-label="Close" onClick={close}>
              <X size={20} />
            </button>
          </div>
          <div className="my-5 flex flex-wrap items-center justify-between gap-2">
            <Status lead={lead} change={change} />
            <Assignee lead={lead} change={change} />
          </div>
          <Actions lead={lead} />
        </section>
        <section>
          <h3 className="mb-4 font-semibold">Property & requirements</h3>
          <dl className="grid gap-2.5 text-[13px]">
            {details.map(([label, text]) => (
              <div key={label} className="grid grid-cols-[108px_1fr] gap-2">
                <dt className="text-slate-500">{label}</dt>
                <dd className="wrap-anywhere">{text || '—'}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-[13px] leading-relaxed whitespace-pre-wrap wrap-anywhere text-slate-600">
            {lead.message || 'No requirements submitted.'}
          </p>
        </section>
        <section>
          <h3 className="mb-4 flex items-center gap-2 font-semibold">
            <CalendarCheck size={17} />
            Schedule demo
          </h3>
          <form
            className="grid grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (!(confirmedAt > Date.now())) return notify('Choose a future date and time in IST.', true)
              change(
                'schedule',
                lead,
                { confirmedAt: new Date(confirmedAt).toISOString(), meetingLink: link },
                'Demo scheduled',
              )
            }}
          >
            <label className="a-label">
              Date
              <input
                type="date"
                className="a-input"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="a-label">
              Time (IST)
              <input
                type="time"
                className="a-input"
                required
                value={hour}
                onChange={(e) => setHour(e.target.value)}
              />
            </label>
            <label className="a-label col-span-2">
              Meeting link
              <input
                type="url"
                pattern="https://.+"
                maxLength={2048}
                placeholder="https://meet.google.com/…"
                className="a-input"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </label>
            <div className="col-span-2 flex flex-wrap gap-2">
              <button className="a-btn a-primary" disabled={busy}>
                {lead.confirmedAt ? 'Save schedule' : 'Confirm demo'}
              </button>
              <button className="a-btn" type="button" disabled={dirty} onClick={copy}>
                <Copy size={14} />
                Copy Invite Message
              </button>
            </div>
          </form>
          {!dirty && <p className="mt-3 text-xs leading-5 wrap-anywhere text-slate-500">{invite(lead)}</p>}
          {lead.status === 'Demo Scheduled' && (
            <button
              className="a-btn mt-3"
              disabled={busy}
              onClick={() => change('complete', lead, {}, 'Demo completed · moved to Follow-Up')}
            >
              Mark demo completed
            </button>
          )}
        </section>
        <section>
          <h3 className="font-semibold">Internal notes & activity</h3>
          <form
            className="my-4 flex items-end gap-2"
            onSubmit={async (e) => {
              e.preventDefault()
              if (await change('note', lead, { text: note }, 'Note added')) setNote('')
            }}
          >
            <textarea
              aria-label="Internal note"
              className="a-input"
              rows={2}
              placeholder="Add a follow-up note…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={2000}
            />
            <button className="a-btn a-primary" disabled={busy || !note.trim()}>
              <Send size={14} />
              Post
            </button>
          </form>
          <ol className="ml-2 border-l border-slate-200">
            {[
              ...lead.notes,
              { id: 'created', author: lead.source, text: 'Demo request created', createdAt: lead.createdAt },
            ]
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .map((item) => (
                <li key={item.id} className="relative pb-5 pl-5 last:pb-0">
                  <span className="absolute top-1 -left-1 size-2 rounded-full bg-indigo-400 ring-4 ring-white" />
                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-700">{item.author}</strong> ·{' '}
                    {fmt(item.createdAt, { dateStyle: 'medium', timeStyle: 'short' })} IST
                  </p>
                  <p className="mt-1 text-[13px] whitespace-pre-wrap wrap-anywhere">{item.text}</p>
                </li>
              ))}
          </ol>
        </section>
        {lead.status !== 'Converted' && (
          <section>
            <button
              className="a-btn a-primary w-full"
              disabled={busy}
              onClick={() => change('status', lead, { status: 'Converted' }, 'Lead converted')}
            >
              Convert to PMS Tenant
              <ArrowUpRight size={16} />
            </button>
          </section>
        )}
      </div>
    </Dialog>
  )
}
