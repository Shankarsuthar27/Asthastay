import { CalendarDays, ChevronDown, Columns3, Inbox, Table2 } from 'lucide-react'
import { clock, dateKey, fmt, phoneDigits, relative, sizes, slotTime, sources, statuses, types } from './leads'
import { Actions, Assignee, colors, Status } from './shared'

export function Filter({ label, options, value, onChange, icon: Icon }) {
  return (
    <label className="a-btn relative cursor-pointer gap-1.5 focus-within:ring-2 focus-within:ring-indigo-500">
      {Icon && <Icon size={15} className="text-slate-500" />}
      <span className={label && value ? 'text-indigo-700' : ''}>{value || label}</span>
      <ChevronDown size={14} className="text-slate-500" />
      <select
        className="absolute inset-0 w-full cursor-pointer opacity-0"
        aria-label={label || 'Date range'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {label && <option value="">All {label.toLowerCase()}s</option>}
        {options.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  )
}

export function Filters({ filters, setFilter, board, setBoard, matched, showTabs, reset }) {
  const dirty = filters.size || filters.type || filters.source || filters.search || filters.status
  return (
    <>
      {showTabs && (
        <div className="flex gap-5 overflow-x-auto border-b border-slate-200 px-4 sm:px-5">
          {['', ...statuses].map((status) => {
            const active = filters.status === status
            return (
              <button
                key={status}
                aria-pressed={active}
                className={
                  'flex items-center gap-1.5 border-b-2 py-4 text-[13px] font-medium whitespace-nowrap transition ' +
                  (active
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900')
                }
                onClick={() => setFilter('status', status)}
              >
                {status || 'All'}{' '}
                <span
                  className={
                    'rounded-md px-1.5 py-0.5 text-[11px] ' +
                    (active ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600')
                  }
                >
                  {status ? matched.filter((l) => l.status === status).length : matched.length}
                </span>
              </button>
            )
          })}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 p-4 sm:px-5">
        <Filter
          label="Property Size"
          options={sizes}
          value={filters.size}
          onChange={(v) => setFilter('size', v)}
        />
        <Filter
          label="Property Type"
          options={types}
          value={filters.type}
          onChange={(v) => setFilter('type', v)}
        />
        <Filter
          label="Lead Source"
          options={sources}
          value={filters.source}
          onChange={(v) => setFilter('source', v)}
        />
        {dirty && (
          <button className="px-2 text-xs font-semibold text-indigo-600" onClick={reset}>
            Clear filters
          </button>
        )}
        {showTabs && (
          <div className="ml-auto flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {[
              [Table2, 'Table'],
              [Columns3, 'Kanban'],
            ].map(([Icon, label], i) => (
              <button
                key={label}
                className={
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium ' +
                  (board === !!i
                    ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-slate-900')
                }
                onClick={() => setBoard(!!i)}
                aria-pressed={board === !!i}
                aria-label={label + ' view'}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function Slot({ lead, now }) {
  const time = slotTime(lead)
  if (!Number.isFinite(time)) return <span className="text-xs text-slate-500">Not set</span>
  const active =
    lead.status === 'Demo Scheduled' || (!['Lost', 'Converted'].includes(lead.status) && !lead.completedAt)
  const late = active && time < now
  const soon = active && !late && time - now < 86400000
  const date = dateKey(time) === dateKey(now) ? 'Today' : fmt(time)
  return (
    <div className="text-xs leading-5" title={lead.confirmedAt ? 'Confirmed · IST' : 'Preferred · IST'}>
      <div
        className={
          'flex items-center gap-1.5 font-semibold ' +
          (late ? 'text-rose-600' : soon ? 'text-emerald-700' : 'text-slate-700')
        }
      >
        <CalendarDays size={13} />
        {date}
        {late ? ' · Overdue' : soon ? ' · Soon' : ''}
      </div>
      <div className="text-slate-500">
        {lead.confirmedAt ? clock(time) + ' IST' : lead.preferredSlot.replace(' - ', ' – ')}
      </div>
    </div>
  )
}

function Property({ lead, open }) {
  return (
    <div className="grid justify-items-start gap-1 break-words">
      <button
        className="max-w-full text-left text-[13px] font-semibold text-slate-900 hover:text-indigo-600"
        onClick={() => open(lead.id)}
      >
        {lead.hotelName}
      </button>
      <p className="text-xs text-slate-500">
        {[lead.city, lead.state].filter(Boolean).join(', ') || 'Location unavailable'}
      </p>
      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
        {lead.roomCount} Rooms{lead.propertyType && ' · ' + lead.propertyType}
      </span>
    </div>
  )
}

function Contact({ lead }) {
  return (
    <div className="grid justify-items-start gap-1 text-xs text-slate-500">
      <span className="text-[13px] font-medium text-slate-900">{lead.contactName}</span>
      <a className="hover:text-indigo-600" href={'tel:+' + phoneDigits(lead.phone)}>
        {lead.phone}
      </a>
      {lead.email && (
        <a className="break-all hover:text-indigo-600" href={'mailto:' + lead.email}>
          {lead.email}
        </a>
      )}
    </div>
  )
}

function cells({ lead, now, change, open, remove }) {
  return [
    <Property key="hotel" lead={lead} open={open} />,
    <Contact key="contact" lead={lead} />,
    <Slot key="slot" lead={lead} now={now} />,
    <Status key="status" lead={lead} change={change} />,
    <Assignee key="rep" lead={lead} change={change} />,
    <time
      key="submitted"
      className="text-xs whitespace-nowrap text-slate-500"
      dateTime={lead.createdAt}
      title={fmt(lead.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}
    >
      {relative(lead.createdAt, now)}
    </time>,
    <Actions key="actions" lead={lead} open={open} remove={remove} />,
  ]
}

function openRow(event, props, lead) {
  if (!event.target.closest('button, a, select, label') && !window.getSelection()?.toString()) props.open(lead.id)
}

function Card(props) {
  const { lead, kanban } = props
  const [property, contact, slot, status, owner, date, actions] = cells(props)
  return (
    <article
      onClick={(e) => openRow(e, props, lead)}
      className="a-card grid cursor-pointer gap-3 p-4 transition hover:border-indigo-300"
    >
      <div className="flex items-start justify-between gap-2">
        {property}
        {date}
      </div>
      {!kanban && contact}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {slot}
        {status}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 border-t border-slate-100 pt-2 [&_.a-icon]:size-7">
        {owner}
        {actions}
      </div>
    </article>
  )
}

export function LeadViews({ rows, board, status, reset, ...props }) {
  if (!rows.length)
    return (
      <section className="grid justify-items-center gap-3 border-t border-slate-200 px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-indigo-50 text-indigo-600">
          <Inbox size={26} />
        </span>
        <h2 className="text-lg font-semibold">No matching requests</h2>
        <p className="text-slate-500">Try another search or change the filters.</p>
        <button className="a-btn" onClick={reset}>
          Show all requests
        </button>
      </section>
    )
  if (board)
    return (
      <div className="flex items-start gap-3 overflow-x-auto border-t border-slate-200 bg-slate-50 p-4">
        {(status ? [status] : statuses).map((s) => {
          const group = rows.filter((l) => l.status === s)
          return (
            <section key={s} className="grid w-[286px] shrink-0 gap-3">
              <h3 className={'rounded-lg px-3 py-2 text-xs font-semibold ' + colors[s]}>
                {s} · {group.length}
              </h3>
              {group.map((lead) => (
                <Card key={lead.id} lead={lead} kanban {...props} />
              ))}
              {!group.length && (
                <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                  No requests
                </p>
              )}
            </section>
          )
        })}
      </div>
    )
  return (
    <div className="@container">
      <div className="grid gap-3 bg-slate-50 p-3 @min-[650px]:grid-cols-2 @min-[976px]:hidden">
        {rows.map((lead) => (
          <Card key={lead.id} lead={lead} {...props} />
        ))}
      </div>
      <table className="hidden w-full table-fixed text-left @min-[976px]:table">
        <thead className="border-y border-slate-200 bg-slate-50 text-xs text-slate-500">
          <tr>
            {[
              'Property & Location',
              'Contact Person',
              'Demo Slot (IST)',
              'Status',
              'Assigned To',
              'Submitted',
              'Quick Actions',
            ].map((label, i) => (
              <th
                key={label}
                className="px-2 py-3 font-medium first:pl-5"
                style={{ width: ['18%', '17%', '15%', '16%', '14%', '8%', '12%'][i] }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((lead) => (
            <tr
              key={lead.id}
              className="cursor-pointer transition hover:bg-slate-50"
              onClick={(e) => openRow(e, props, lead)}
            >
              {cells({ lead, ...props }).map((cell, i) => (
                <td
                  key={cell.key}
                  className={
                    'px-2 py-4 align-middle wrap-anywhere first:pl-5 ' +
                    (i === 6 ? '[&_.a-icon]:size-6 @min-[1270px]:[&_.a-icon]:size-7' : '')
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
