import { useEffect, useRef, useState } from 'react'
import { CalendarDays, CheckCircle2, CircleAlert, Download, Menu, Plus, Search } from 'lucide-react'
import Sidebar from './Sidebar'
import { Dashboard, Summary } from './Overview'
import { Filter, Filters, LeadViews } from './LeadViews'
import LeadDetailDrawer from './LeadDetailDrawer'
import AddLeadModal from './AddLeadModal'
import { Dialog, request } from './shared'
import { matches, metrics, ranges, slotTime } from './leads'
import { exportCsv } from './exportCsv'

const emptyFilters = { status: '', size: '', type: '', source: '', search: '' }
const requests = 'Demo Requests'

function Toast({ notice }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.showPopover?.()
    return () => el.hidePopover?.()
  }, [notice])
  if (!notice) return null
  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className="fixed inset-auto right-4 bottom-4 z-50 m-0 flex max-w-[90vw] items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-sm"
    >
      {notice.error ? (
        <CircleAlert size={18} className="text-rose-300" />
      ) : (
        <CheckCircle2 size={18} className="text-emerald-300" />
      )}
      {notice.message}
    </div>
  )
}

export default function DemoRequestsAdmin({ session, endSession }) {
  const [leads, setLeads] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [page, setPage] = useState(requests)
  const [mobile, setMobile] = useState(false)
  const [compact, setCompact] = useState(false)
  const [filters, setFilters] = useState(emptyFilters)
  const [range, setRange] = useState('All Time')
  const [board, setBoard] = useState(false)
  const [selected, setSelected] = useState(null)
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState(null)
  const [now, setNow] = useState(Date.now)
  const revision = useRef()

  const notify = (message, error = false) => setNotice({ message, error })
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), notice.error ? 5000 : 2600)
    return () => clearTimeout(timer)
  }, [notice])
  const loaded = leads !== null
  useEffect(() => {
    // Pause background reads during edits so an older response cannot overwrite a saved change.
    if (busy || selected || modal) return
    let active = true
    let pending = false
    async function refresh() {
      if (pending || (loaded && document.hidden)) return
      pending = true
      try {
        const data = await request('list', { revision: revision.current })
        if (!active || data.unchanged) return
        revision.current = data.revision
        setLeads(data.leads)
        setNow(Date.now())
        setError('')
      } catch (err) {
        if (!active) return
        if ([401, 403].includes(err.status)) endSession(err.message)
        else if (!loaded) setError(err.message)
      } finally {
        pending = false
      }
    }
    if (!loaded) refresh()
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [loaded, busy, selected, modal])

  const all = leads || []
  const stats = metrics(all, now, range)
  const selectedLead = all.find((l) => l.id === selected)
  const calendar = page === 'Calendar'
  const converted = page === 'Converted Properties'
  const matched = stats.period.filter(
    (l) =>
      matches(l, filters) &&
      (!calendar || l.status === 'Demo Scheduled') &&
      (!converted || l.status === 'Converted'),
  )
  const rows = matched.filter((l) => !filters.status || filters.status === l.status)
  if (calendar) rows.sort((a, b) => (slotTime(a) || Infinity) - (slotTime(b) || Infinity))

  function navigate(name, status = '') {
    setPage(name)
    setFilters({ ...emptyFilters, status })
    setMobile(false)
    window.scrollTo(0, 0)
  }
  function reset() {
    navigate(requests)
    setRange('All Time')
  }
  function setFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }
  async function logout() {
    try {
      await request('logout')
      endSession()
    } catch (err) {
      notify(err.message, true)
    }
  }
  async function change(action, lead, input, message) {
    if (busy) return false
    setBusy(true)
    try {
      const result = await request(action, { ...input, id: lead?.id, updatedAt: lead?.updatedAt })
      if (action === 'delete') {
        setLeads((prev) => prev.filter((l) => l.id !== lead.id))
        setModal(null)
      } else if (action === 'add') {
        setLeads((prev) => [result.lead, ...prev])
        setModal(null)
        reset()
      } else {
        setLeads((prev) => prev.map((l) => (l.id === lead.id ? result.lead : l)))
        if (action === 'status' && input.status === 'Converted') {
          setSelected(null)
          setModal({ type: 'handoff', lead: result.lead })
        }
      }
      setNow(Date.now())
      notify(message)
      return true
    } catch (err) {
      if ([401, 403].includes(err.status)) endSession(err.message)
      else notify(err.message, true)
      return false
    } finally {
      setBusy(false)
    }
  }
  const close = () => {
    if (!busy) setModal(null)
  }

  return (
    <div className="flex items-start">
      <Sidebar
        {...{ session, page, navigate, logout, compact, setCompact, mobile, setMobile }}
        count={all.filter((l) => l.status === 'New').length}
      />
      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-5 lg:px-6 xl:px-7">
          <button className="a-icon lg:hidden" aria-label="Open navigation" onClick={() => setMobile(true)}>
            <Menu size={20} />
          </button>
          <h1 className="mr-auto text-xl font-bold tracking-tight xl:text-[23px]">{page}</h1>
          {page !== 'Settings' && (
            <>
              <label className="relative order-last w-full sm:w-auto sm:grow xl:order-none xl:max-w-[340px]">
                <Search size={16} className="a-inside" />
                <input
                  className="a-input min-h-9 border-slate-200 py-2 pr-2 pl-10 text-[13px]"
                  type="search"
                  aria-label="Search leads"
                  placeholder="Search hotel, owner, phone, city…"
                  value={filters.search}
                  onChange={(e) => setFilter('search', e.target.value)}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2 max-sm:order-last max-[390px]:gap-1 max-[390px]:[&_.a-btn]:gap-1 max-[390px]:[&_.a-btn]:px-2 max-[390px]:[&_.a-btn]:text-xs">
                <Filter icon={CalendarDays} options={Object.keys(ranges)} value={range} onChange={setRange} />
                <button
                  className="a-btn"
                  disabled={!rows.length}
                  onClick={() => {
                    exportCsv(rows)
                    notify('Exported ' + rows.length + ' requests')
                  }}
                >
                  <Download size={15} />
                  Export CSV
                </button>
                <button className="a-btn a-primary" disabled={!leads} onClick={() => setModal({ type: 'add' })}>
                  <Plus size={16} />
                  Add Lead
                </button>
              </div>
            </>
          )}
        </header>
        <div className="mx-auto grid max-w-[1800px] grid-cols-1 gap-5 p-4 lg:p-6 xl:p-7">
          {error ? (
            <div role="alert" className="a-card p-5">
              {error}
              <button className="a-btn ml-3" onClick={() => location.reload()}>
                Retry
              </button>
            </div>
          ) : !leads ? (
            <div
              className="grid animate-pulse grid-cols-2 gap-4 sm:grid-cols-4"
              role="status"
              aria-label="Loading demo requests"
            >
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-32 rounded-xl bg-slate-200" />
              ))}
              <div className="col-span-full h-96 rounded-xl bg-slate-200" />
            </div>
          ) : page === 'Settings' ? (
            <section className="a-card grid max-w-lg gap-5 p-6">
              <h2 className="text-lg font-semibold">Workspace settings</h2>
              <p>Signed in as {session.email}</p>
              <p>Time zone · India Standard Time</p>
              <p>Data source · {session.preview ? 'Local sample data' : 'Firebase Cloud Firestore'}</p>
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={board} onChange={(e) => setBoard(e.target.checked)} />
                Use Kanban for demo requests
              </label>
              <button className="a-btn justify-self-start" onClick={logout}>
                Sign out
              </button>
            </section>
          ) : (
            <>
              {(page === requests || page === 'Dashboard') && <Summary stats={stats} range={range} />}
              {page === 'Dashboard' ? (
                <Dashboard
                  rows={rows}
                  open={setSelected}
                  choose={(s) => {
                    setPage(requests)
                    setFilter('status', s)
                  }}
                />
              ) : (
                <section className="a-card min-w-0 overflow-hidden">
                  {calendar && <p className="px-5 pt-5 font-semibold">Scheduled demos · earliest first</p>}
                  <Filters
                    {...{ filters, setFilter, board, setBoard, matched }}
                    showTabs={page === requests}
                    reset={() => setFilters(emptyFilters)}
                  />
                  <LeadViews
                    rows={rows}
                    status={filters.status}
                    board={board && page === requests}
                    now={now}
                    open={setSelected}
                    change={change}
                    reset={reset}
                    remove={(lead) => setModal({ type: 'delete', lead })}
                  />
                  {rows.length > 0 && (
                    <p className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
                      Showing {rows.length} of {all.length} requests
                    </p>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
      {selectedLead && (
        <LeadDetailDrawer
          key={selected}
          lead={selectedLead}
          change={change}
          busy={busy}
          notify={notify}
          close={() => setSelected(null)}
        />
      )}
      {modal?.type === 'add' && (
        <AddLeadModal close={close} busy={busy} add={(data) => change('add', null, data, 'Lead added')} />
      )}
      {modal?.type === 'delete' && (
        <Dialog label="Delete lead?" small close={close}>
          <p className="wrap-anywhere text-slate-600">
            This permanently removes {modal.lead.hotelName} and its activity history.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button className="a-btn" onClick={close}>
              Cancel
            </button>
            <button
              className="a-btn border-rose-600 bg-rose-600 text-white hover:bg-rose-700"
              disabled={busy}
              onClick={() => change('delete', modal.lead, {}, 'Lead deleted')}
            >
              Delete lead
            </button>
          </div>
        </Dialog>
      )}
      {modal?.type === 'handoff' && (
        <Dialog label="Onboarding handoff" small close={close}>
          <CheckCircle2 className="mb-4 text-emerald-600" size={32} />
          <h3 className="font-semibold wrap-anywhere">
            {modal.lead.hotelName} · {modal.lead.roomCount} rooms
          </h3>
          <p className="mt-2 wrap-anywhere text-slate-600">
            {modal.lead.contactName} · {modal.lead.phone}
            <br />
            {modal.lead.email}
          </p>
          <p className="my-5 text-slate-600">
            Marked as converted. Share these details with onboarding to create the PMS account.
          </p>
          <button
            className="a-btn a-primary w-full"
            onClick={() => {
              close()
              navigate('Converted Properties')
              setRange('All Time')
            }}
          >
            View converted properties
          </button>
        </Dialog>
      )}
      <Toast notice={notice} />
    </div>
  )
}
