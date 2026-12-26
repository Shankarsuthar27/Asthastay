import { useEffect, useRef } from 'react'
import { ChevronDown, Eye, Mail, MessageCircle, Phone, Trash2, UserRound, X } from 'lucide-react'
import { getApiBase } from '../utils/apiBase'
import { invite, phoneDigits, reps, statuses } from './leads'

const TOKEN_STORAGE_KEY = 'asthastay_admin_token'

export async function request(action, data = {}) {
  const apiBase = getApiBase()
  const headers = { 'Content-Type': 'application/json' }
  const storedToken = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(TOKEN_STORAGE_KEY) : ''
  if (storedToken) headers.Authorization = `Bearer ${storedToken}`

  const response = await fetch(`${apiBase}/api/admin`, {
    method: 'POST',
    headers,
    credentials: apiBase ? 'include' : 'same-origin',
    body: JSON.stringify({ action, ...data }),
  })
  const result = await response.json().catch(() => ({ error: 'Admin API unavailable.' }))
  if (action === 'logout' || response.status === 401 || response.status === 403) {
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    } catch {}
  } else if (action === 'login' && result.sessionToken) {
    try {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, result.sessionToken)
    } catch {}
  }
  if (!response.ok || result.error) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}

export function Brand({ compact }) {
  return (
    <img
      src="/images/asthasay-logo.png"
      alt="Asthastay"
      width={1791}
      height={665}
      className={compact ? 'mt-2 h-[53px] w-9 object-cover object-left' : 'h-auto w-40'}
    />
  )
}

export function Dialog({ label, close, drawer = false, children, small = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      className={
        'a-dialog bg-white text-slate-900 ' +
        (drawer
          ? 'a-drawer ml-auto h-dvh max-h-dvh w-full max-w-[540px]'
          : 'm-auto max-h-[92dvh] w-[94vw] rounded-2xl ' + (small ? 'max-w-md' : 'max-w-xl'))
      }
    >
      <div className={drawer ? 'min-h-full' : 'p-6'}>
        {!drawer && (
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold tracking-tight">{label}</h2>
            <button className="a-icon" aria-label="Close" onClick={close}>
              <X size={19} />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  )
}

export const colors = {
  New: 'bg-sky-50 text-sky-700',
  Contacted: 'bg-violet-50 text-violet-700',
  'Demo Scheduled': 'bg-indigo-50 text-indigo-700',
  'Follow-Up': 'bg-amber-50 text-amber-800',
  Converted: 'bg-emerald-50 text-emerald-700',
  Lost: 'bg-rose-50 text-rose-700',
}
export function Status({ lead, change }) {
  return (
    <label
      className={
        'relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium focus-within:ring-2 ' +
        colors[lead.status]
      }
    >
      <span className="size-1.5 rounded-full bg-current" />
      {lead.status}
      <ChevronDown size={12} />
      <select
        aria-label={'Status for ' + lead.hotelName}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
        value={lead.status}
        onChange={(e) => change('status', lead, { status: e.target.value }, 'Status updated')}
      >
        {statuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )
}
export function Assignee({ lead, change }) {
  const name = lead.assignedTo
  const index = reps.indexOf(name)
  const classes = [
    'bg-slate-100 text-slate-500',
    'bg-violet-100 text-violet-700',
    'bg-sky-100 text-sky-700',
    'bg-pink-100 text-pink-700',
    'bg-amber-100 text-amber-800',
  ]
  return (
    <label
      title={name}
      className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium text-slate-700 focus-within:ring-2"
    >
      <span className={'grid size-7 place-items-center rounded-full text-[10px] font-semibold ' + classes[index]}>
        {index ? (
          name
            .split(' ')
            .map((p) => p[0])
            .join('')
        ) : (
          <UserRound size={14} />
        )}
      </span>
      <span>{name.split(' ')[0]}</span>
      <ChevronDown size={12} />
      <select
        aria-label={'Assigned to for ' + lead.hotelName}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
        value={name}
        onChange={(e) => change('assign', lead, { assignedTo: e.target.value }, 'Assignment updated')}
      >
        {reps.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )
}
export function Actions({ lead, open, remove }) {
  const phone = phoneDigits(lead.phone)
  const full = !open
  const cls = full ? 'a-btn flex-1 px-2 text-xs' : 'a-icon'
  return (
    <div className="flex items-center gap-0.5">
      <a
        className={cls + ' text-emerald-700'}
        title="WhatsApp"
        aria-label="WhatsApp"
        href={'https://wa.me/' + phone + '?text=' + encodeURIComponent(invite(lead))}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={16} />
        {full && 'WhatsApp'}
      </a>
      <a className={cls} title="Call" aria-label="Call" href={'tel:+' + phone}>
        <Phone size={15} />
        {full && 'Call'}
      </a>
      {full ? (
        lead.email && (
          <a className={cls} href={'mailto:' + lead.email}>
            <Mail size={16} />
            Email
          </a>
        )
      ) : (
        <>
          <button title="View details" aria-label="View details" className={cls} onClick={() => open(lead.id)}>
            <Eye size={16} />
          </button>
          <button
            title="Delete lead"
            aria-label="Delete lead"
            className={cls + ' hover:bg-rose-50 hover:text-rose-700'}
            onClick={() => remove(lead)}
          >
            <Trash2 size={15} />
          </button>
        </>
      )}
    </div>
  )
}
