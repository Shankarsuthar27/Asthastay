import {
  Building2,
  CalendarDays,
  Inbox,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from 'lucide-react'
import { Brand } from './shared'

const items = [
  ['Dashboard', LayoutDashboard],
  ['Demo Requests', Inbox],
  ['Calendar', CalendarDays],
  ['Converted Properties', Building2],
  ['Settings', Settings],
]

export default function Sidebar({
  session,
  page,
  navigate,
  count,
  logout,
  compact,
  setCompact,
  mobile,
  setMobile,
}) {
  const small = compact && !mobile
  return (
    <>
      {mobile && (
        <button
          className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        className={
          'fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-200 bg-white p-3 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 lg:visible ' +
          (small ? 'w-[72px]' : 'w-[238px]') +
          (mobile ? '' : ' invisible -translate-x-full')
        }
      >
        <div className={'flex h-16 items-center ' + (small ? 'justify-center' : 'justify-between px-2')}>
          <Brand compact={small} />
          <button className="a-icon lg:hidden" aria-label="Close" onClick={() => setMobile(false)}>
            <X size={18} />
          </button>
        </div>
        <button
          className="a-icon absolute top-24 -right-3.5 hidden size-7 rounded-full border border-slate-200 bg-white lg:grid"
          aria-label={small ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCompact(!compact)}
        >
          {small ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
        </button>
        <div className="mt-5 h-5 pl-3 text-[10px] font-semibold tracking-[.14em] text-slate-400 uppercase">
          {!small && 'Workspace'}
        </div>
        <nav className="mt-2 grid gap-1">
          {items.map(([name, Icon]) => (
            <button
              key={name}
              title={name}
              aria-label={name}
              aria-current={page === name ? 'page' : undefined}
              onClick={() => navigate(name)}
              className={
                'relative flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-left text-[13px] font-medium transition ' +
                (page === name ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50') +
                (small ? ' justify-center' : '')
              }
            >
              <Icon size={18} />
              {!small && name}
              {name === 'Demo Requests' && count > 0 && (
                <span
                  className={
                    'rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold text-white ' +
                    (small ? 'absolute top-0 right-0' : 'ml-auto')
                  }
                >
                  {count}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto">
          {!small && session.preview && (
            <div className="mb-4 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
              <strong className="block text-slate-700">Local preview</strong>Sample leads reset when the dev server
              restarts.
            </div>
          )}
          <div className="flex items-center justify-center gap-2 border-t border-slate-200 py-3">
            {!small && (
              <>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  AD
                </span>
                <div className="min-w-0 grow">
                  <p className="text-[13px] font-semibold">Admin</p>
                  <p className="truncate text-[11px] text-slate-500">{session.email}</p>
                </div>
              </>
            )}
            <button title="Sign out" aria-label="Sign out" className="a-icon" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
