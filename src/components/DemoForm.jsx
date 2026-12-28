import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'

const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

const COUNTRIES = ['India', 'United Arab Emirates', 'Singapore', 'United Kingdom', 'United States', 'Other']
const DIAL_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+971', label: 'AE +971' },
  { code: '+65', label: 'SG +65' },
  { code: '+44', label: 'GB +44' },
  { code: '+1', label: 'US +1' },
]

export default function DemoForm({ onSubmit, submitting = false, submitError = '' }) {
  const [stateOpen, setStateOpen] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    name: '',
    email: '',
    dialCode: '+91',
    phone: '',
    hotel: '',
    rooms: '',
    country: 'India',
    state: '',
  })
  const stateDropdownRef = useRef(null)

  useEffect(() => {
    if (!stateOpen) return undefined
    const onPointerDown = (event) => {
      if (!stateDropdownRef.current?.contains(event.target)) setStateOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setStateOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [stateOpen])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  function validateForm() {
    const next = {}
    if (!form.name.trim()) next.name = 'Full Name is required.'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid Email is required.'
    }
    const digits = form.phone.replace(/\D/g, '')
    if (!form.phone.trim() || digits.length < 7 || digits.length > 15) {
      next.phone = 'Valid Phone Number is required.'
    }
    if (!form.hotel.trim()) next.hotel = 'Property Name is required.'
    const roomNum = Number(form.rooms)
    if (!form.rooms.trim() || !Number.isSafeInteger(roomNum) || roomNum <= 0) {
      next.rooms = 'No. of Rooms is required.'
    }
    if (!form.country.trim()) next.country = 'Country is required.'
    if (!form.state.trim()) {
      next.state = form.country === 'India' ? 'State of India is required.' : 'State / Region is required.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validateForm()) return
    setStateOpen(false)
    const combinedPhone = form.phone.trim().startsWith('+')
      ? form.phone.trim()
      : `${form.dialCode} ${form.phone.trim()}`
    onSubmit({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: combinedPhone,
      hotel: form.hotel.trim(),
      rooms: form.rooms.trim(),
      country: form.country,
      state: form.state.trim(),
    })
  }

  const inputBase =
    'h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-100'
  const borderFor = (key) => (errors[key] ? 'border-red-500 focus:border-red-500' : 'border-slate-300 focus:border-slate-900')

  return (
    <form className="mt-5" noValidate onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className={`${inputBase} ${borderFor('name')}`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            Email <span className="text-red-600">*</span>
          </label>
          <input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className={`${inputBase} ${borderFor('email')}`}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            Phone Number <span className="text-red-600">*</span>
          </label>
          <div
            className={`flex h-11 items-center rounded-lg border bg-white px-2.5 transition-colors focus-within:ring-2 focus-within:ring-blue-100 ${borderFor('phone')}`}
          >
            <select
              aria-label="Country dial code"
              value={form.dialCode}
              onChange={(e) => update('dialCode', e.target.value)}
              className="bg-transparent pr-1.5 text-sm font-medium text-slate-800 focus:outline-none"
            >
              {DIAL_CODES.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.label}
                </option>
              ))}
            </select>
            <span aria-hidden="true" className="mx-2 h-5 w-px bg-slate-300" />
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="Phone number"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            Property Name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="hotel"
            autoComplete="organization"
            placeholder="Property name"
            value={form.hotel}
            onChange={(e) => update('hotel', e.target.value)}
            className={`${inputBase} ${borderFor('hotel')}`}
          />
          {errors.hotel && <p className="mt-1 text-xs text-red-600">{errors.hotel}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            No. of Rooms <span className="text-red-600">*</span>
          </label>
          <input
            type="number"
            name="rooms"
            min="1"
            step="1"
            placeholder="Enter number of rooms"
            value={form.rooms}
            onChange={(e) => update('rooms', e.target.value)}
            className={`${inputBase} ${borderFor('rooms')}`}
          />
          {errors.rooms && <p className="mt-1 text-xs text-red-600">{errors.rooms}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            Country <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <select
              name="country"
              value={form.country}
              onChange={(e) => {
                const nextCountry = e.target.value
                setForm((prev) => ({ ...prev, country: nextCountry, state: '' }))
                setStateOpen(false)
              }}
              className={`${inputBase} ${borderFor('country')} appearance-none pr-9`}
            >
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-500"
            />
          </div>
          {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country}</p>}
        </div>

        <div ref={stateDropdownRef} className="relative sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-800">
            {form.country === 'India' ? 'State of India' : 'State / Region'}{' '}
            <span className="text-red-600">*</span>
          </label>
          {form.country === 'India' ? (
            <>
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={stateOpen}
                onClick={() => setStateOpen((open) => !open)}
                className={`flex h-11 w-full items-center justify-between rounded-lg border bg-white px-3.5 text-left text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-100 ${borderFor('state')}`}
              >
                <span className={form.state ? 'text-slate-900' : 'text-slate-400'}>
                  {form.state || 'Select an option'}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`text-slate-500 transition-transform duration-200 ${stateOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {stateOpen && (
                <ul
                  role="listbox"
                  aria-label="State of India"
                  className="absolute bottom-full left-0 z-50 mb-1 max-h-56 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
                >
                  {INDIAN_STATES.map((st) => (
                    <li key={st}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={form.state === st}
                        onClick={() => {
                          update('state', st)
                          setStateOpen(false)
                        }}
                        className={`block w-full px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-[#eadbc8] ${
                          form.state === st ? 'bg-[#eadbc8] font-semibold text-slate-900' : 'text-slate-800'
                        }`}
                      >
                        {st}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <input
              type="text"
              name="state"
              placeholder="Enter state or region"
              value={form.state}
              onChange={(e) => update('state', e.target.value)}
              className={`${inputBase} ${borderFor('state')}`}
            />
          )}
          {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
        </div>

        {submitError && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2">
            {submitError}
          </p>
        )}

        <div className="pt-1 sm:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-[#18171c] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-slate-800 active:scale-[0.98] disabled:opacity-60"
          >
            <span>{submitting ? 'Submitting...' : 'Submit'}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  )
}
