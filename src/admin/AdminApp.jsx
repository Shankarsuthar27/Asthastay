import { useEffect, useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import DemoRequestsAdmin from './DemoRequestsAdmin'
import { Brand, request } from './shared'

export default function AdminApp() {
  const [session, setSession] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    let active = true
    request('session')
      .then((data) => {
        if (active) setSession(data)
      })
      .catch((err) => {
        if (active) {
          setSession({})
          if (err.status !== 401) setError(err.message)
        }
      })
    return () => {
      active = false
    }
  }, [])

  async function login(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      setSession(await request('login', { email: email.trim().toLowerCase(), password }))
      setPassword('')
      setVisible(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function endSession(message = '') {
    setSession({ preview: session.preview, sampleLogin: session.sampleLogin })
    setError(message)
  }

  return (
    <div className="admin min-h-dvh bg-slate-50 text-sm text-slate-900 tabular-nums">
      {!session ? (
        <div className="grid min-h-dvh place-items-center" role="status">
          Checking session…
        </div>
      ) : session.email ? (
        <DemoRequestsAdmin session={session} endSession={endSession} />
      ) : (
        <main className="flex min-h-dvh flex-col bg-white lg:flex-row">
          <div className="relative h-[clamp(140px,24dvh,300px)] bg-slate-100 lg:h-auto lg:w-1/2">
            <img
              src="/images/photo-1613490493576-7fde63acd811.avif"
              alt=""
              width={2000}
              height={1333}
              fetchPriority="high"
              className="absolute inset-0 size-full object-cover object-[center_55%] lg:object-[30%_center]"
            />
          </div>
          <section className="flex flex-1 flex-col items-center justify-center px-6 py-7 lg:py-12">
            <div className="w-full max-w-[380px]">
              <div className="mb-6 lg:mb-10">
                <Brand />
              </div>
              <h1 className="text-[32px] font-bold leading-tight tracking-tight">Admin sign in</h1>
              <p className="mt-2 text-[15px] text-slate-500">Sign in to manage Asthastay demo requests.</p>
              <form className="mt-9 grid gap-5" onSubmit={login}>
                <label className="a-label">
                  Email address
                  <span className="relative">
                    <Mail className="a-inside" size={18} />
                    <input
                      className="a-input h-12 pl-11"
                      type="email"
                      autoComplete="username"
                      placeholder="you@asthastay.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </span>
                </label>
                <label className="a-label">
                  Password
                  <span className="relative">
                    <LockKeyhole className="a-inside" size={18} />
                    <input
                      className="a-input h-12 px-11"
                      type={visible ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="a-icon absolute top-1/2 right-2 -translate-y-1/2"
                      aria-label={visible ? 'Hide password' : 'Show password'}
                      onClick={() => setVisible(!visible)}
                    >
                      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
                {error && (
                  <p role="alert" className="text-rose-700">
                    {error}
                  </p>
                )}
                <button disabled={busy} className="a-btn a-primary mt-1 h-12 text-[15px]">
                  {busy ? 'Signing in…' : 'Sign in'}
                  <ArrowRight size={18} />
                </button>
              </form>
              {session.preview && (
                <div className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                  <div>
                    <strong className="mb-1 block text-sm text-slate-700">Local preview</strong>Sample data only
                  </div>
                  <button
                    className="a-btn"
                    onClick={() => {
                      setEmail(session.sampleLogin.email)
                      setPassword(session.sampleLogin.password)
                      setError('')
                    }}
                  >
                    Fill demo login
                  </button>
                </div>
              )}
              <p className="mt-9 flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck size={15} />
                Restricted to Asthastay administrators
              </p>
            </div>
          </section>
        </main>
      )}
    </div>
  )
}
