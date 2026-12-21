import { CalendarCheck, Inbox, Percent, Timer, TrendingDown, TrendingUp } from 'lucide-react'
import { fmt, ranges, statuses } from './leads'

export function Summary({ stats, range }) {
  const { period, trend, pending, scheduled, conversion, completed } = stats
  const comparison = range === 'Today' ? 'vs yesterday' : 'vs prior ' + (ranges[range] || 30) + ' days'
  const Trend = trend < 0 ? TrendingDown : TrendingUp
  const cards = [
    [
      'Total Demo Requests',
      period.length,
      Inbox,
      'bg-indigo-50 text-indigo-600',
      trend === null ? (
        'No prior requests'
      ) : (
        <>
          <span
            className={
              'inline-flex items-center gap-1 font-medium ' + (trend < 0 ? 'text-rose-600' : 'text-emerald-700')
            }
          >
            <Trend size={13} />
            {Math.abs(trend)}%
          </span>{' '}
          {comparison}
        </>
      ),
    ],
    [
      'New Leads',
      pending,
      Timer,
      'bg-amber-50 text-amber-600',
      <>
        <span className="size-1.5 rounded-full bg-amber-400" />
        Awaiting contact
      </>,
    ],
    ['Demos Scheduled', scheduled, CalendarCheck, 'bg-sky-50 text-sky-700', 'Upcoming this week'],
    [
      'Conversion Rate',
      conversion + '%',
      Percent,
      'bg-emerald-50 text-emerald-700',
      'Of ' + completed + ' completed demos',
    ],
  ]
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:gap-4">
      {cards.map(([title, value, Icon, color, caption]) => (
        <section className="a-card relative flex flex-col p-3 sm:p-4 xl:p-5" key={title}>
          <div className="flex min-h-9 items-center justify-between gap-1">
            <h2 className="text-xs font-medium text-slate-600 sm:text-[13px]">{title}</h2>
            <span className={'hidden size-8 shrink-0 place-items-center rounded-lg sm:grid ' + color}>
              <Icon size={17} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight sm:text-[30px]">{value}</p>
          <div
            className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 sm:text-xs"
            title={
              range === 'All Time' && title === 'Total Demo Requests'
                ? 'Last 30 days vs previous 30 days'
                : undefined
            }
          >
            {caption}
          </div>
        </section>
      ))}
    </div>
  )
}

export function Dashboard({ rows, open, choose }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="a-card p-5">
        <h2 className="mb-5 text-base font-semibold">Pipeline by status</h2>
        {statuses.map((s) => {
          const count = rows.filter((l) => l.status === s).length
          return (
            <button
              key={s}
              className="mb-4 grid w-full gap-2 text-left hover:text-indigo-600"
              onClick={() => choose(s)}
            >
              <span className="flex justify-between">
                {s}
                <strong>{count}</strong>
              </span>
              <span className="h-2 rounded-full bg-slate-100">
                <span
                  className="block h-full rounded-full bg-indigo-500"
                  style={{ width: (100 * count) / (rows.length || 1) + '%' }}
                />
              </span>
            </button>
          )
        })}
      </section>
      <section className="a-card p-5">
        <h2 className="mb-4 text-base font-semibold">Latest requests</h2>
        {rows.slice(0, 6).map((lead) => (
          <button
            key={lead.id}
            className="flex w-full items-center justify-between gap-3 border-b border-slate-100 py-4 text-left hover:text-indigo-600"
            onClick={() => open(lead.id)}
          >
            <span className="min-w-0 truncate font-medium">{lead.hotelName}</span>
            <span className="shrink-0 text-xs text-slate-500">{fmt(lead.createdAt)}</span>
          </button>
        ))}
        {!rows.length && <p className="text-slate-500">No requests in this period.</p>}
      </section>
    </div>
  )
}
