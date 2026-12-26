import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight, BedDouble, Building2, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck,
  Cloud, Hotel, House, LayoutDashboard, Mail,
  Menu, Network, Palmtree, Phone, Users, X,
} from 'lucide-react'
import { SEO_PAGES } from './data/seoPages'
import { BLOG_POST_MAP } from './data/blogPosts'
import { HOME_META, SITE_URL, applyPageMeta, buildBreadcrumbSchema, trackEvent } from './utils/seo'
import { getApiBase } from './utils/apiBase'
import { BlogIndexView, BlogPostView, SeoLandingView } from './components/SeoViews'

const brand = 'Asthastay'
const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || ''
const headerLinks = [
  ['HOME', '/', 'home'],
  ['SOLUTIONS', '/#solving', 'solving'],
  ['OUR PRODUCT'],
  ['PRICING', '/pricing', 'pricing'],
  ['INTEGRATIONS', '/integrations', 'integrations'],
  ['BLOG', '/blog', 'blog'],
]
const productLinks = [
  ['Cloud Hotel PMS', '/hotel-pms-software'],
  ['Reservation & Booking Software', '/hotel-booking-software'],
  ['Front Desk Software', '/hotel-front-desk-software'],
  ['GST Billing Software', '/hotel-billing-software'],
  ['Channel Manager & OTA Sync', '/hotel-channel-manager'],
  ['Housekeeping & Room Matrix', '/housekeeping-software'],
  ['Direct Booking Engine', '/hotel-booking-engine'],
]
const views = [
  { name: 'Front Desk & Reservations', label: 'PMS Dashboard', icon: LayoutDashboard, file: 'pms-dashboard.png', width: 1902, height: 870 },
  { name: 'Calendar Tape Chart', label: 'Calendar View', icon: LayoutDashboard, file: 'pms-calendar-view.jpg', width: 1920, height: 900 },
  { name: 'Housekeeping Room View', label: 'Housekeeping Room View', icon: BedDouble, file: 'pms-housekeeping-view.png', width: 1920, height: 900 },
  { name: 'Financial & Manager Reports', label: 'Reports Directory', icon: LayoutDashboard, file: 'pms-reports.png', width: 1920, height: 900 },
]
const metrics = [
  ['Cloud PMS', 'Browser-based access'],
  ['GST Ready', 'Invoices & split folios'],
  ['Real-Time', 'OTA & room sync'],
  ['Night Audits', 'One-click daily close'],
]
const clients = [
  { name: 'Hotel Nivasa', image: 'hotel-nivasa-logo.png' },
  { name: 'Hotel Aravali', image: 'aravali.jpg' },
]
const features = [
  {
    id: 'reservations',
    title: 'Hotel Reservation & Booking Software',
    summary: "Complete control over your hotel's room bookings, tariffs, and availability.",
    bullets: ['Real-time room availability tracking', 'Online booking management', 'Group reservations handling', 'Customizable booking rules and restrictions'],
    image: 'pro1.webp',
    alt: 'Hotel reservation and booking software calendar view',
    path: '/hotel-booking-software',
  },
  {
    id: 'front-desk',
    title: 'Hotel Front Desk Management Software',
    summary: 'Keep arrivals, departures, walk-ins, and guest requests moving smoothly from one desk.',
    bullets: ['Quick check-ins and check-outs', 'Walk-in and group bookings', 'Room upgrades and assignments', 'Live occupancy overview'],
    image: 'pro3.webp',
    alt: 'Hotel front desk management software for guest check-in and check-out',
    path: '/hotel-front-desk-software',
  },
  {
    id: 'guest-relationships',
    title: 'Hotel CRM & Guest Management',
    summary: 'Give your team the context to make every guest stay more personal.',
    bullets: ['Guest profiles and stay history', 'Preferences and special requests', 'Clear guest communication', 'Consistent service across visits'],
    image: 'pro4.webp',
    alt: 'Hotel CRM and guest relationship management profiles',
  },
  {
    id: 'billing-payments',
    title: 'Hotel GST Billing & Payment Software',
    summary: 'Make billing clearer with GST-compliant folios and a simpler checkout.',
    bullets: ['Generate GST-compliant invoices', 'Split folios and payments', 'Record advance payments', 'Run one-click night audits'],
    image: 'pro5.webp',
    alt: 'Hotel GST billing and payment software invoice screen',
    path: '/hotel-billing-software',
  },
  {
    id: 'analytics',
    title: 'Hotel Analytics & Performance Reporting',
    summary: 'Turn booking and occupancy patterns into useful operational insight.',
    bullets: ['Follow occupancy trends', 'Review booking performance', 'Spot changes in demand', 'Support better day-to-day decisions'],
    image: 'hospitality-module-5.webp',
    alt: 'Hotel analytics and occupancy performance reporting dashboard',
  },
  {
    id: 'channel-manager',
    title: 'Hotel Channel Manager & OTA Integration',
    summary: 'Synchronize room availability and rates across connected OTAs from one place.',
    bullets: ['Booking.com & MakeMyTrip sync', 'Goibibo, Agoda & Airbnb support', 'Reduce double-booking risks', 'Centralized rate updates'],
    image: 'hospitality-resort-1.webp',
    alt: 'Hotel channel manager and OTA integration for Indian hotels',
    path: '/hotel-channel-manager',
  },
]
const properties = [
  [Hotel, 'Boutique Hotels', 'Spend less time on admin and more time with guests.', '/small-hotel-management-software'],
  [Palmtree, 'Resorts & Villas', 'Manage room types and housekeeping across your grounds.', '/resort-management-software'],
  [Building2, 'Business Hotels', 'Keep quick turnarounds and corporate billing on track.', '/hotel-pms-software'],
  [House, 'Hostels & Homestays', 'Manage your rooms and bookings without extra overhead.', '/small-hotel-management-software'],
]
const steps = [
  ['Add Your Rooms & Tariffs', 'Set up room types, nightly rates, and taxes to match your property.'],
  ['Connect Your OTAs & Team', 'Link booking channels and give each team member the right access.'],
  ['Automate Daily Operations', 'Run check-ins, housekeeping, and night audits from one dashboard.'],
]
const plans = [
  {
    name: 'Basic',
    rooms: 'Core PMS for independent properties',
    price: 899,
    features: [
      { label: 'PMS: Included', available: true },
      { label: 'Restaurant POS: Optional', available: true },
      { label: 'Channel Manager: Add-on', available: true },
      { label: 'Reports: Basic', available: true },
      { label: 'Multi-property: No', available: false },
      { label: 'API Access: No', available: false },
    ],
  },
  {
    name: 'Professional',
    rooms: 'Full PMS, POS & Channel Manager',
    price: 1999,
    popular: true,
    features: [
      { label: 'PMS: Included', available: true },
      { label: 'Restaurant POS: Included', available: true },
      { label: 'Channel Manager: Included', available: true },
      { label: 'Reports: Advanced', available: true },
      { label: 'Multi-property: Optional', available: true },
      { label: 'API Access: Optional', available: true },
    ],
  },
  {
    name: 'Enterprise',
    rooms: 'Multi-property & custom integrations',
    features: [
      { label: 'PMS: Included', available: true },
      { label: 'Restaurant POS: Included', available: true },
      { label: 'Channel Manager: Included', available: true },
      { label: 'Reports: Advanced', available: true },
      { label: 'Multi-property: Yes', available: true },
      { label: 'API Access: Yes', available: true },
    ],
  },
]
const pricingComparison = [
  ['Suggested monthly price', 'Rs. 899', 'Rs. 1,999', 'Custom'],
  ['PMS', 'Included', 'Included', 'Included'],
  ['Restaurant POS', 'Optional', 'Included', 'Included'],
  ['Channel Manager', 'Add-on', 'Included', 'Included'],
  ['Reports', 'Basic', 'Advanced', 'Advanced'],
  ['Multi-property', 'No', 'Optional', 'Yes'],
  ['API Access', 'No', 'Optional', 'Yes'],
]
const faqs = [
  [
    'What is hotel management software?',
    'Hotel management software is an all-in-one platform that helps hotels, resorts, and homestays manage reservations, front desk check-ins and check-outs, housekeeping, GST billing, and OTA channels from a single dashboard.',
  ],
  [
    'Which is the best hotel management software in India?',
    'The best hotel management software depends on your property size and workflow. Look for a cloud-based Indian hotel PMS with GST-compliant invoicing, real-time OTA channel sync (such as MakeMyTrip and Booking.com), an easy front desk interface, and transparent room-based pricing.',
  ],
  [
    'What is a hotel property management system (PMS)?',
    'A hotel property management system (PMS) is the core software used to coordinate daily hospitality operations—including room inventory, guest profiles, check-ins, housekeeping status, folios, and night audits.',
  ],
  [
    'How much does hotel PMS software cost in India?',
    'Cloud hotel PMS pricing in India typically scales by property size and included modules. Asthastay offers suggested monthly plans starting at Rs. 899/month for Basic and Rs. 1,999/month for Professional, with custom Enterprise pricing for multi-property portfolios. Confirm final rates and taxes before subscribing.',
  ],
  [
    'Which hotel software is suitable for small hotels?',
    'Small hotels, boutique stays, and homestays benefit most from browser-based cloud PMS software that requires no local servers. Asthastay’s Basic plan (Rs. 899/month) and Professional plan (Rs. 1,999/month) are built for independent properties.',
  ],
  [
    'Does Asthastay support GST billing?',
    'Yes. Asthastay supports GST-compliant hotel invoicing, split folios, restaurant and extra service charge posting, advance payment tracking, and one-click night audits.',
  ],
  [
    'Does Asthastay integrate with MakeMyTrip and Booking.com?',
    'Yes. Asthastay integrates with supported OTAs including MakeMyTrip, Booking.com, Goibibo, Agoda, and Airbnb to help keep room availability and rates synchronized.',
  ],
  [
    'Can I manage multiple hotels using Asthastay?',
    'Yes. Asthastay’s Enterprise plan includes multi-property controls so hospitality groups can oversee multiple hotels from one cloud platform.',
  ],
  [
    'What are the benefits of cloud-based hotel software?',
    'Cloud-based hotel software runs in any modern web browser on laptops, tablets, or smartphones—eliminating desktop installations, local server maintenance, and manual data backups while keeping front desk and housekeeping teams synchronized.',
  ],
  [
    'How can I book a free hotel PMS demo?',
    'Click any "Book Free Demo" button on this website, visit the /demo page, email info@asthasoftindia.com, or call +91 70233 18111 to schedule a live walkthrough.',
  ],
]
const baseOrganizationSchema = {
  '@type': 'Organization',
  name: brand,
  url: SITE_URL,
  logo: `${SITE_URL}/images/asthasay-logo.png`,
  email: 'info@asthasoftindia.com',
  telephone: '+91-7023318111',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-7023318111',
    contactType: 'sales',
    areaServed: 'IN',
    availableLanguage: ['en', 'hi'],
  },
}
const baseWebsiteSchema = {
  '@type': 'WebSite',
  name: brand,
  url: SITE_URL,
  inLanguage: 'en-IN',
}
const softwareAppSchema = {
  '@type': 'SoftwareApplication',
  name: brand,
  url: SITE_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any modern web browser',
  inLanguage: 'en-IN',
  description: 'Cloud hotel management software in India for reservations, front desk operations, OTA channel sync, GST billing, housekeeping, and night audits.',
  offers: plans.filter(plan => plan.price).map(plan => ({
    '@type': 'Offer',
    name: `${plan.name} plan`,
    price: String(plan.price),
    priceCurrency: 'INR',
    description: `Illustrative monthly pricing for ${plan.rooms}; confirm final rates and taxes before subscribing.`,
  })),
}
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const imageUrl = file => `${import.meta.env.BASE_URL}images/${file}`

function StructuredData({ data }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

function Brand({ onClick }) {
  return <a href="/" onClick={onClick} className="inline-flex min-h-11 items-center rounded-sm p-1 whitespace-nowrap">
    <img src={imageUrl('asthasay-logo.png')} alt="Asthastay Cloud Hotel PMS logo" width={1791} height={665} className="brand-logo h-auto w-[104px] object-contain sm:w-[160px]" />
  </a>
}

function Button({ children, onClick, href, variant = 'primary', className = '' }) {
  const classes = `btn ${variant} ${className}`
  return href ? <a href={href} className={classes}>{children}</a> : <button type="button" onClick={onClick} className={classes}>{children}</button>
}

function SectionHeading({ tag, title, copy, align = 'center' }) {
  return <div className={`max-w-[690px] ${align === 'center' ? 'mx-auto text-center' : ''}`}>
    <p className="eyebrow"><span className="size-1.5 rounded-full bg-blue-600" />{tag}</p>
    <h2 className="mt-3 text-3xl leading-[1.1] font-extrabold tracking-[-.045em] sm:text-[44px]">{title}</h2>
    {copy && <p className="mt-4 text-base leading-7 text-slate-600">{copy}</p>}
  </div>
}

function MetricValue({ value }) {
  const numericValue = /^(\d+(?:\.\d+)?)(.*)$/.exec(value)
  const target = numericValue ? Number(numericValue[1]) : 0
  const suffix = numericValue?.[2] ?? ''
  const decimals = numericValue?.[1].split('.')[1]?.length ?? 0
  const [count, setCount] = useState(0)
  const element = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!numericValue) return undefined
    if (reduced || !element.current || !('IntersectionObserver' in window)) {
      setCount(target)
      return undefined
    }

    let frame = 0
    let startTime
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      function update(timestamp) {
        if (startTime === undefined) startTime = timestamp
        const progress = Math.min((timestamp - startTime) / 1400, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setCount(target * eased)
        if (progress < 1) frame = requestAnimationFrame(update)
      }
      frame = requestAnimationFrame(update)
    }, { threshold: .35 })
    observer.observe(element.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [numericValue?.[0], reduced, target])

  if (!numericValue) return value
  return <span ref={element}>{count.toFixed(decimals)}{suffix}</span>
}

function Reveal({ as: MotionElement = motion.div, children, className = '', delay = 0, hoverLift = false }) {
  const reduced = useReducedMotion()
  return <MotionElement
    initial={reduced ? false : { opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    whileHover={hoverLift && !reduced ? { y: -4, transition: { duration: .2, ease: 'easeOut' } } : undefined}
    viewport={{ once: true, amount: .16 }}
    transition={reduced ? { duration: 0 } : { duration: .5, delay, ease: [.22, 1, .36, 1] }}
    className={className}
  >
    {children}
  </MotionElement>
}

function Header({ currentPath, navigate }) {
  const [menu, setMenu] = useState(false)
  const [product, setProduct] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isSmallMobile, setIsSmallMobile] = useState(false)
  const [navHidden, setNavHidden] = useState(false)
  const [desktopAtTop, setDesktopAtTop] = useState(() => typeof window === 'undefined' || (currentPath === '/' && window.scrollY < 10))
  const header = useRef(null)
  const lastScrollY = useRef(0)
  const menuButton = useRef(null)
  const productButton = useRef(null)
  const productItem = useRef(null)
  useEffect(() => {
    const breakpoint = window.matchMedia('(max-width: 991px)')
    const smallBreakpoint = window.matchMedia('(max-width: 639px)')
    const updateBreakpoint = event => setIsMobile(event.matches)
    const updateSmallBreakpoint = event => setIsSmallMobile(event.matches)
    setIsMobile(breakpoint.matches)
    setIsSmallMobile(smallBreakpoint.matches)
    breakpoint.addEventListener('change', updateBreakpoint)
    smallBreakpoint.addEventListener('change', updateSmallBreakpoint)
    return () => {
      breakpoint.removeEventListener('change', updateBreakpoint)
      smallBreakpoint.removeEventListener('change', updateSmallBreakpoint)
    }
  }, [])
  useEffect(() => {
    if (isMobile || currentPath !== '/') {
      setDesktopAtTop(false)
      return undefined
    }

    function updateDesktopHeader() {
      setDesktopAtTop(window.scrollY < 10)
    }
    updateDesktopHeader()
    window.addEventListener('scroll', updateDesktopHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateDesktopHeader)
  }, [isMobile, currentPath])
  useEffect(() => {
    if (!isMobile) {
      setNavHidden(false)
      return undefined
    }

    lastScrollY.current = window.scrollY
    function updateOnScroll() {
      const currentY = window.scrollY
      if (currentY < 80 || menu) {
        setNavHidden(false)
        lastScrollY.current = currentY
        return
      }

      const delta = currentY - lastScrollY.current
      if (Math.abs(delta) < 8) return
      lastScrollY.current = currentY
      setNavHidden(delta > 0)
    }

    window.addEventListener('scroll', updateOnScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateOnScroll)
  }, [isMobile, menu])
  function closeMenus() {
    setMenu(false)
    setProduct(false)
  }
  useEffect(() => {
    if (!menu && !product) return
    function dismissOnOutsideClick(event) {
      if (!header.current?.contains(event.target)) closeMenus()
      else if (!productItem.current?.contains(event.target)) setProduct(false)
    }
    document.addEventListener('pointerdown', dismissOnOutsideClick)
    return () => document.removeEventListener('pointerdown', dismissOnOutsideClick)
  }, [menu, product])
  function onEscape(event) {
    if (event.key !== 'Escape') return
    if (product) {
      setProduct(false)
      productButton.current?.focus()
    } else if (menu) {
      closeMenus()
      menuButton.current?.focus()
    }
  }
  const headerGlassStyle = !isMobile && desktopAtTop
    ? {
        backgroundColor: 'rgba(17, 17, 17, 0.52)',
        backdropFilter: 'blur(14px) saturate(140%)',
        WebkitBackdropFilter: 'blur(14px) saturate(140%)',
      }
    : isSmallMobile
      ? {
          backgroundColor: menu ? 'rgba(17, 17, 17, 0.96)' : 'rgba(17, 17, 17, 0.58)',
          backdropFilter: 'blur(14px) saturate(140%)',
          WebkitBackdropFilter: 'blur(14px) saturate(140%)',
        }
      : {
          backgroundColor: 'rgba(255, 255, 255, 0.84)',
          backdropFilter: 'blur(14px) saturate(140%)',
          WebkitBackdropFilter: 'blur(14px) saturate(140%)',
        }

  return <header style={headerGlassStyle} className={`header_sec ${!isMobile && desktopAtTop ? 'desktop-at-top' : ''} ${isMobile && navHidden ? 'is-hidden' : ''}`} ref={header} aria-label="Site navigation" onKeyDown={onEscape} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeMenus()
  }}>
    <div className="border-b border-current/15 pb-1 mb-1.5 sm:pb-1.5 sm:mb-2">
      <div className="header-container flex items-center justify-between gap-2 text-[11px] sm:text-xs">
        <a href="mailto:info@asthasoftindia.com" className="inline-flex min-w-0 items-center gap-1.5 truncate opacity-90 transition-opacity hover:opacity-100 hover:underline">
          <Mail size={12} className="shrink-0 sm:size-[13px]" aria-hidden="true" />
          <span className="truncate">info@asthasoftindia.com</span>
        </a>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a href="tel:+917023318111" className="inline-flex items-center gap-1 whitespace-nowrap opacity-90 transition-opacity hover:opacity-100 hover:underline sm:gap-1.5">
            <Phone size={12} className="shrink-0 sm:size-[13px]" aria-hidden="true" />
            <span>+91 70233 18111</span>
          </a>
        </div>
      </div>
    </div>
    <div className="header-container">
      <nav aria-label="Main navigation" className="flex h-[42px] items-center justify-between gap-3">
        <Brand onClick={event => {
          event.preventDefault()
          closeMenus()
          navigate('/')
        }} />
        <button ref={menuButton} type="button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="navbarNavDropdown" onClick={() => menu ? closeMenus() : setMenu(true)} className="header-toggler min-h-11 min-w-14 rounded-md min-[992px]:hidden">
          {menu ? <X size={23} className="mx-auto" /> : <Menu size={24} className="mx-auto" />}
        </button>
        <div id="navbarNavDropdown" aria-hidden={isMobile && !menu} inert={isMobile && !menu} className={`header-collapse ${menu ? 'is-open' : ''} min-[992px]:block`}>
          <ul className="min-[992px]:flex min-[992px]:items-center">
            {headerLinks.map(([label, path, section]) => path
              ? <li key={label}><a href={path} data-section={section} onClick={event => {
                  event.preventDefault()
                  closeMenus()
                  navigate(path)
                }} className={`header-link ${currentPath === path ? 'active' : ''}`}>{label}</a></li>
              : <li key={label} ref={productItem} className="relative" onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setProduct(false)
              }}>
                <button ref={productButton} id="productDropdown" type="button" className="header-link" aria-expanded={product} aria-controls="header-products" onClick={() => setProduct(!product)}>
                  {label}<span className="header-caret" aria-hidden="true" />
                </button>
                <ul id="header-products" aria-labelledby="productDropdown" hidden={!product} className="header-dropdown">
                  {productLinks.map(([name, href]) => <li key={href}><a href={href} onClick={event => {
                    event.preventDefault()
                    closeMenus()
                    navigate(href)
                  }} className="header-dropdown-link">{name}</a></li>)}
                </ul>
              </li>
            )}
          </ul>
        </div>
      </nav>
    </div>
  </header>
}

function Screenshot({ view, lightbox = false, actualSize = false }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <span className="grid min-h-36 w-full place-content-center gap-2 bg-slate-100 p-4 text-center text-sm text-slate-700"><view.icon className="mx-auto" size={24} />{view.label} screenshot could not be loaded.</span>
  return <img src={`${import.meta.env.BASE_URL}images/${view.file}`} width={view.width} height={view.height} alt={`${view.label} screenshot`} onError={() => setFailed(true)} className={`block h-auto object-contain ${actualSize ? 'w-auto max-w-none' : `w-full ${lightbox ? 'max-h-[72dvh]' : ''}`}`} />
}

function Photo({ file, alt = '', className = '', eager = false }) {
  const [failed, setFailed] = useState(false)
  const classes = `block h-full w-full object-cover ${className}`
  return failed
    ? <span aria-hidden="true" className={`${classes} bg-[#302b24]`} />
    : <img src={imageUrl(file)} alt={alt} loading={eager ? 'eager' : 'lazy'} className={classes} onError={() => setFailed(true)} />
}

function FeatureCard({ feature, activeFeature, setActiveFeature, index, navigate }) {
  const isOpen = activeFeature === feature.id
  const reduced = useReducedMotion()
  return <motion.button
    type="button"
    aria-label={feature.title}
    aria-pressed={isOpen}
    onClick={() => setActiveFeature(isOpen ? null : feature.id)}
    initial={reduced ? false : { opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: .12 }}
    transition={reduced ? { duration: 0 } : { duration: .45, delay: index * .06, ease: [.22, 1, .36, 1] }}
    className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden text-left focus-visible:z-10"
  >
    <Photo file={feature.image} alt={feature.alt} className="absolute inset-0" />
    <div aria-hidden="true" className={`absolute top-6 left-6 z-10 max-w-[78%] bg-black/75 px-4 py-2 text-sm leading-snug font-bold text-white transition-opacity duration-[400ms] ease-in-out md:text-base ${isOpen ? 'opacity-0' : 'opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0'}`}>
      {feature.title}
    </div>
    <div aria-hidden={!isOpen} className={`absolute inset-0 z-10 flex flex-col justify-start bg-black/75 p-5 text-left text-white transition-opacity duration-[400ms] ease-in-out md:p-6 ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>
      <h3 className="mb-2 text-lg leading-tight font-bold text-white md:text-xl">{feature.title}</h3>
      <p className="mb-2 text-[13px] font-semibold text-white/95">{feature.summary}</p>
      <p className="text-[11px] leading-relaxed text-white/85 md:text-xs">{feature.bullets.join(' • ')}</p>
      {feature.path && <a
        href={feature.path}
        onClick={event => {
          event.stopPropagation()
          event.preventDefault()
          navigate(feature.path)
        }}
        className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-semibold text-[#f6cd96] underline-offset-4 hover:underline"
      >
        Explore {feature.title} <ArrowRight size={13} />
      </a>}
    </div>
  </motion.button>
}

const slides = [
  {
    id: 1,
    image: 'hero-reception-main.jpg',
    alt: 'Hotel front desk reception welcoming a guest using Asthastay cloud hotel management software',
    eyebrow: 'CLOUD HOTEL PMS · BUILT FOR INDIA',
    headlineLines: ['All-in-One Hotel', 'Management Software', 'in India'],
    subtext: 'Simplify your hotel operations with Asthastay — a powerful cloud-based Hotel PMS, built for hotels, resorts and homestays. Manage reservations, front desk, housekeeping, OTA channel management and GST billing from one platform.',
    badges: ['Cloud-Based PMS', 'GST Billing', 'Real-Time OTA Sync', 'Easy Hotel Automation'],
    primaryCta: 'Book Free Demo',
    secondaryCta: 'Explore Features',
  },
  {
    id: 2,
    image: 'hero-reception-desk.jpg',
    alt: 'Hotel front desk team checking in guests using Asthastay cloud hotel PMS',
    eyebrow: 'CLOUD HOTEL PMS · BUILT FOR INDIA',
    headlineLines: ['Simpler Hotel', 'Operations from', 'Check-In to Check-Out'],
    subtext: 'Give your front desk, housekeeping, and billing teams one shared browser-based workspace with GST-compliant folios and live room status.',
    badges: ['Cloud-Based PMS', 'GST Billing', 'Real-Time OTA Sync', 'Easy Hotel Automation'],
    primaryCta: 'Book Free Demo',
    secondaryCta: 'Explore Features',
  },
  {
    id: 3,
    image: 'hospitality-resort-1.webp',
    alt: 'Resort property connected to OTA channels with Asthastay hotel channel manager',
    eyebrow: 'CLOUD HOTEL PMS · BUILT FOR INDIA',
    headlineLines: ['Connected Online', 'Bookings Across', 'All Your Channels'],
    subtext: 'Keep room availability and rates synchronized across MakeMyTrip, Booking.com, Goibibo, Agoda, and Airbnb.',
    badges: ['Cloud-Based PMS', 'GST Billing', 'Real-Time OTA Sync', 'Easy Hotel Automation'],
    primaryCta: 'Book Free Demo',
    secondaryCta: 'Explore Features',
  },
]

function Hero({ open }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [cycle, setCycle] = useState(0)

  const showPrevious = () => {
    setCycle(current => current + 1)
    setIndex(current => (current - 1 + slides.length) % slides.length)
  }
  const showNext = () => {
    setCycle(current => current + 1)
    setIndex(current => (current + 1) % slides.length)
  }

  useEffect(() => {
    if (paused) return undefined
    const timer = window.setInterval(showNext, 6000)
    return () => window.clearInterval(timer)
  }, [paused, index, cycle])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'ArrowLeft') showPrevious()
      if (event.key === 'ArrowRight') showNext()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const transition = reduced
    ? { duration: 0 }
    : { duration: 0.65, ease: [0.4, 0, 0.2, 1] }
  const textEase = [0.22, 1, 0.36, 1]
  const slide = slides[index]
  const HeadingTag = index === 0 ? 'h1' : 'h2'
  const MotionHeading = index === 0 ? motion.h1 : motion.h2

  return <section
    aria-label="Hotel management highlights"
    className="relative h-[calc(90svh+3.25rem)] min-h-[620px] max-h-[860px] w-full overflow-hidden bg-[#f7f4ef] sm:h-screen sm:min-h-[640px] sm:max-h-none"
    onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)}
  >
    <AnimatePresence mode="sync">
      <motion.div
        key={slide.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={transition}
        className="absolute inset-0"
        aria-live="polite"
      >
        <motion.div
          initial={reduced ? false : { scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 6, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <Photo file={slide.image} alt={slide.alt} eager className="absolute inset-0" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/30" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-start px-3 pt-28 sm:items-center sm:px-6 sm:pt-10 md:px-16">
          <div className="w-full min-w-0 max-w-3xl">
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.5, delay: 0.08, ease: textEase }}
              className="mb-2 text-[11px] font-bold tracking-[0.14em] text-[#f6cd96] uppercase sm:mb-3 sm:text-xs"
            >
              {slide.eyebrow}
            </motion.p>
            <MotionHeading className="text-2xl leading-[1.08] font-bold tracking-tight text-white sm:text-4xl sm:leading-tight md:text-6xl">
              {slide.headlineLines.map((line, i) => (
                <motion.span
                  key={line}
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.55, delay: 0.14 + i * 0.07, ease: textEase }}
                  className="inline sm:block"
                >
                  {line}{i < slide.headlineLines.length - 1 ? ' ' : ''}
                </motion.span>
              ))}
            </MotionHeading>
            <motion.p
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.55, delay: 0.34, ease: textEase }}
              className="mt-3 max-w-[38rem] text-sm leading-5 text-white/90 sm:mt-4 sm:text-base sm:leading-6"
            >
              {slide.subtext}
            </motion.p>
            <ul className="mt-4 hidden flex-wrap gap-2 sm:flex">
              {slide.badges.map((badge, i) => (
                <motion.li
                  key={badge}
                  initial={reduced ? false : { opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={reduced ? undefined : { y: -2, borderColor: 'rgba(246, 205, 150, 0.7)' }}
                  transition={reduced ? { duration: 0 } : { duration: 0.4, delay: 0.42 + i * 0.05, ease: textEase }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-xs transition-colors duration-200"
                >
                  <Check size={13} className="text-[#f6cd96]" aria-hidden="true" />
                  {badge}
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.5, delay: 0.54, ease: textEase }}
              className="absolute right-3 bottom-16 left-3 mt-3 flex flex-wrap items-center gap-2 sm:static sm:mt-6 sm:gap-3"
            >
              <button type="button" onClick={() => {
                trackEvent('demo_cta_click', { location: 'hero' })
                open('demo')
              }} className="border border-white bg-white px-4 py-2 text-[11px] font-semibold text-slate-900 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#f6cd96] active:scale-[0.98] sm:px-6 sm:py-2.5 sm:text-sm">{slide.primaryCta}</button>
              <Button href="#features" variant="outline-light" className="border border-white/80 px-4 py-2 text-[11px] font-medium transition-all duration-200 hover:-translate-y-0.5 sm:px-6 sm:py-2.5 sm:text-sm">{slide.secondaryCta} <ArrowRight size={14} className="sm:size-4" /></Button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>

    <button
      type="button"
      aria-label="Previous slide"
      onClick={showPrevious}
      className="absolute left-4 z-20 hidden size-11 -translate-y-1/2 place-items-center text-white/70 top-1/2 opacity-80 transition-opacity hover:opacity-100 sm:grid md:left-6"
    >
      <ChevronLeft size={30} strokeWidth={1.5} />
    </button>
    <button
      type="button"
      aria-label="Next slide"
      onClick={showNext}
      className="absolute right-4 z-20 hidden size-11 -translate-y-1/2 place-items-center text-white/70 top-1/2 opacity-80 transition-opacity hover:opacity-100 sm:grid md:right-6"
    >
      <ChevronRight size={30} strokeWidth={1.5} />
    </button>

    <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
      {slides.map((item, i) => <button
        type="button"
        key={item.id}
        aria-label={`Go to slide ${i + 1}`}
        aria-current={index === i ? 'true' : undefined}
        onClick={() => {
          setCycle(current => current + 1)
          setIndex(i)
        }}
        className={`h-1 w-8 rounded-none transition-colors ${index === i ? 'bg-white' : 'cursor-pointer bg-white/35 hover:bg-white/60'}`}
      />)}
    </div>
  </section>
}

function Story() {
  const reduced = useReducedMotion()
  const ease = [.22, 1, .36, 1]
  return <section id="solving" aria-label="Hotel operations at a glance" className="overflow-hidden bg-[#f7f4ef] text-slate-900">
    <div className="wrap space-y-14 py-14 sm:space-y-32 sm:py-24">
      {[
        ['Smart Hotel Property', 'Management System', metrics[0], 'hospitality-resort-0.webp', 'Palm trees at a coastal resort managed with Asthastay hotel PMS'],
        ['Cloud-Based Hotel', 'Automation Software', metrics[1], 'hospitality-resort-1.webp', 'Resort pool at dusk using cloud-based hotel automation software'],
      ].map(([title, sub, [number, label], image, alt], i) => <motion.div
        key={title}
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: .2 }}
        transition={reduced ? { duration: 0 } : { duration: .45, ease }}
        className="story-row group grid grid-cols-2 items-center gap-5 sm:grid-cols-[1fr_1.6fr_1fr] sm:gap-8"
      >
        <motion.h2
          initial={reduced ? false : { opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: .25 }}
          transition={reduced ? { duration: 0 } : { duration: .65, delay: .06, ease }}
          className="order-2 text-lg leading-tight font-normal transition-transform duration-500 ease-out group-hover:translate-x-1 sm:order-none sm:text-2xl"
        >
          <strong className="font-bold">{title}</strong>
          <span className="block text-slate-600">{sub}</span>
        </motion.h2>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24, scale: .93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={reduced ? undefined : { y: -4 }}
          viewport={{ once: true, amount: .25 }}
          transition={reduced ? { duration: 0 } : { duration: .7, delay: .14, ease }}
          className={`order-1 col-span-2 mx-auto w-full max-w-[450px] overflow-hidden shadow-[0_20px_50px_-30px_rgba(39,37,33,0.45)] transition-shadow duration-500 group-hover:shadow-[0_28px_65px_-28px_rgba(146,83,38,0.35)] sm:order-none sm:col-span-1 ${i === 0 ? 'aspect-[2/1] rounded-t-[50%_100%]' : 'aspect-[1.6] rounded-t-2xl rounded-b-[50%_65%]'}`}
        >
          <Photo file={image} alt={alt} className="transition-transform duration-700 ease-out group-hover:scale-105" />
        </motion.div>
        <motion.div
          initial={reduced ? false : { opacity: 0, x: 28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: .25 }}
          transition={reduced ? { duration: 0 } : { duration: .65, delay: .22, ease }}
          className="order-3 text-right transition-transform duration-500 ease-out group-hover:-translate-x-1 sm:order-none"
        >
          <p className="text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 transition-colors duration-300 group-hover:text-blue-700 sm:text-4xl"><MetricValue value={number} /></p>
          <p className="mt-1 text-sm text-slate-600">{label}</p>
        </motion.div>
      </motion.div>)}
    </div>
  </section>
}

function PmsCoreIcon({ type }) {
  const stroke = '#534c43'
  if (type === 'pms') {
    return (
      <svg viewBox="0 0 64 48" fill="none" className="mx-auto h-11 w-14" aria-hidden="true">
        <rect x="10" y="6" width="44" height="30" rx="2" stroke={stroke} strokeWidth="1.6" />
        <path d="M5 38h54l-3 4H8l-3-4Z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="22" cy="20" r="5" stroke={stroke} strokeWidth="1.4" />
        <path d="M31 16h16M31 20h14M31 24h10" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'checkin') {
    return (
      <svg viewBox="0 0 96 48" fill="none" className="mx-auto h-12 w-24" aria-hidden="true">
        <circle cx="16" cy="14" r="4" stroke={stroke} strokeWidth="1.5" />
        <path d="M10 26c0-3 2.7-5 6-5s6 2 6 5v2H10v-2Z" stroke={stroke} strokeWidth="1.5" />
        <path d="M6 28h24v12H6V28Z" stroke={stroke} strokeWidth="1.5" />
        <circle cx="38" cy="17" r="4" stroke={stroke} strokeWidth="1.5" />
        <path d="M32 39V26c0-2.5 2.5-4.5 6-4.5s6 2 6 4.5v13" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="62" cy="17" r="4" stroke={stroke} strokeWidth="1.5" />
        <path d="M56 39V26c0-2.5 2.5-4.5 6-4.5s6 2 6 4.5v13" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M72 38h18M74 38V24a7 7 0 0 1 14 0v14" stroke={stroke} strokeWidth="1.5" />
        <circle cx="81" cy="15" r="2" stroke={stroke} strokeWidth="1.4" />
        <circle cx="75" cy="41" r="2" stroke={stroke} strokeWidth="1.4" />
        <circle cx="87" cy="41" r="2" stroke={stroke} strokeWidth="1.4" />
      </svg>
    )
  }
  if (type === 'availability') {
    return (
      <svg viewBox="0 0 64 52" fill="none" className="mx-auto h-12 w-16" aria-hidden="true">
        <path d="M10 12v32M10 34h40v10M50 34v10M10 26h10v8M20 28h24a6 6 0 0 1 6 6" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="44" cy="16" r="8" stroke={stroke} strokeWidth="1.5" />
        <path d="M44 12v4l3 2" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 64 48" fill="none" className="mx-auto h-11 w-14" aria-hidden="true">
      <rect x="8" y="8" width="48" height="32" rx="3" stroke={stroke} strokeWidth="1.6" />
      <circle cx="18" cy="18" r="2.5" stroke={stroke} strokeWidth="1.4" />
      <path d="M14 24c0-1.5 1.8-2.5 4-2.5s4 1 4 2.5M26 18h10M26 22h8" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="18" cy="30" r="2.5" stroke={stroke} strokeWidth="1.4" />
      <path d="M14 36c0-1.5 1.8-2.5 4-2.5s4 1 4 2.5M26 30h10M26 34h8" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="44" cy="19" r="3.5" stroke={stroke} strokeWidth="1.4" />
      <circle cx="44" cy="31" r="3.5" stroke={stroke} strokeWidth="1.4" />
      <path d="m42.5 19 1 1 2-2M42.5 31l1 1 2-2" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const coreEngineItems = [
  {
    type: 'pms',
    title: 'Centralized',
    bold: 'PMS',
    mobileTitle: 'PMS',
    mobileSub: 'Centralized',
    pos: 'top-8 left-[18%] lg:left-[23%] size-44',
  },
  {
    type: 'checkin',
    title: 'Fast',
    bold: 'check-in/check-out',
    mobileTitle: 'Fast',
    mobileSub: 'check-in/check-out',
    pos: 'top-4 right-[12%] lg:right-[16%] size-56',
    large: true,
  },
  {
    type: 'availability',
    title: 'Real-time',
    bold: 'room availability',
    mobileTitle: 'Real-time',
    mobileSub: 'room availability',
    pos: 'bottom-4 left-[18%] lg:left-[22%] size-48',
  },
  {
    type: 'profiles',
    title: 'Guest profiles',
    bold: 'and stay history',
    mobileTitle: 'Guest profiles',
    mobileSub: 'and stay history',
    pos: 'bottom-8 right-[16%] lg:right-[21%] size-44',
  },
]

function PmsCoreEngine() {
  const reduced = useReducedMotion()
  return (
    <section aria-labelledby="pms-core-heading" className="overflow-hidden bg-white pt-14 pb-14 sm:pt-20 md:pb-0">
      <div className="wrap text-center">
        <Reveal>
          <p className="text-base font-bold tracking-[0.06em] text-slate-900 uppercase sm:text-xl">
            Property Management System (PMS)
          </p>
        </Reveal>

        <div className="mt-6 md:hidden">
          <h2 id="pms-core-heading" className="text-xl font-normal tracking-tight text-slate-800">
            The Core Engine of Hotel Operations
          </h2>
          <div className="mt-6 grid gap-4">
            {coreEngineItems.map((item, i) => (
              <Reveal key={item.type} delay={i * 0.06}>
                <article className="rounded-2xl bg-[#f1ebe3] px-5 py-6 text-center shadow-xs">
                  <PmsCoreIcon type={item.type} />
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">{item.mobileTitle}</h3>
                  <p className="mt-0.5 text-sm text-slate-600">{item.mobileSub}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-10 hidden h-[520px] max-w-[960px] items-center justify-center md:flex">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-0 rounded-t-[500px] bg-[#f3ede5]" />
          <div aria-hidden="true" className="absolute inset-x-[15%] top-16 bottom-0 rounded-t-[400px] bg-[#e5d9cb]" />

          <Reveal className="relative z-10 max-w-md px-6">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 lg:text-2xl">
              The Core Engine of Hotel Operations
            </h2>
          </Reveal>

          {coreEngineItems.map((item, i) => (
            <motion.article
              key={item.type}
              initial={reduced ? false : { opacity: 0, scale: 0.9, y: 16 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              whileHover={reduced ? undefined : { y: -5, scale: 1.03 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={reduced ? { duration: 0 } : { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute z-20 flex flex-col items-center justify-center rounded-full bg-white p-4 text-center shadow-[0_14px_34px_-12px_rgba(39,37,33,0.22)] ring-8 ring-white/55 ${item.pos}`}
            >
              <PmsCoreIcon type={item.type} />
              <p className="mt-2 text-xs leading-snug text-slate-600 sm:text-sm">
                <span className={item.large ? 'block font-bold text-slate-900' : 'block'}>
                  {item.title}
                </span>
                <span className={item.large ? 'block text-slate-600' : 'block font-bold text-slate-900'}>
                  {item.bold}
                </span>
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Showcase() {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const view = views[index]
  function changeSlide(direction) {
    setIndex(current => (current + direction + views.length) % views.length)
  }
  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      changeSlide(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      changeSlide(1)
    }
  }
  return <section id="features" className="section relative overflow-hidden bg-[#f2eee8]">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(146,83,38,.10),transparent_35%)]" />
    <div className="wrap relative">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
        <Reveal>
          <SectionHeading tag="Explore the platform" title="Explore Our Hotel Management Software" copy="Move between the front desk and live room operations in one interactive product tour." align="left" />
        </Reveal>
        <Reveal delay={.08} className="pb-1">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dfd2c2] bg-white/80 px-4 py-2 text-sm font-semibold text-[#79421f]">
            <span className="size-2 rounded-full bg-blue-600" />
            {String(views.length).padStart(2, '0')} product {views.length === 1 ? 'preview' : 'previews'}
          </span>
        </Reveal>
      </div>

      <div role="region" aria-label="PMS product preview" aria-roledescription="carousel" tabIndex={0} onKeyDown={handleKeyDown} className="mt-9 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_64px_-36px_rgba(54,39,26,.32)] outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:mt-12 sm:rounded-3xl">
        <div className="grid aspect-[16/8] w-full items-center bg-white">
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={view.file}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : .35, ease: [.22, 1, .36, 1] }}
              aria-live="polite"
              aria-label={`Slide ${index + 1} of ${views.length}: ${view.name}`}
              className="col-start-1 row-start-1 flex h-full w-full min-w-0 items-center justify-center"
            >
              <Screenshot view={view} />
            </motion.div>
          </AnimatePresence>
        </div>
        {views.length > 1 && <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-5 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2" aria-label="Choose a product slide">
              {views.map((item, i) => <button
                type="button"
                key={item.file}
                aria-label={`Show ${item.name}`}
                aria-current={index === i ? 'true' : undefined}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${index === i ? 'w-8 bg-blue-600' : 'w-2.5 bg-slate-300 hover:bg-slate-400'}`}
              />)}
            </div>
            <span className="hidden text-xs font-semibold text-slate-600 sm:inline">{view.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous product slide" onClick={() => changeSlide(-1)} className="grid size-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"><ChevronLeft size={18} /></button>
            <button type="button" aria-label="Next product slide" onClick={() => changeSlide(1)} className="grid size-9 place-items-center rounded-full bg-slate-900 text-white transition-colors hover:bg-blue-700"><ChevronRight size={18} /></button>
          </div>
        </div>}
      </div>
    </div>
  </section>
}

function Pricing({ open }) {
  const [yearly, setYearly] = useState(false)
  return <section id="pricing" className="section border-y border-slate-200 bg-slate-50">
    <div className="wrap">
      <Reveal><SectionHeading tag="Pricing" title="Affordable Hotel Management Software Pricing" copy="Choose a plan based on your room count and the tools your team needs." /></Reveal>
      <div aria-label="Billing period" role="group" className="mx-auto mt-7 flex w-fit flex-wrap justify-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {[false, true].map(annual => <button key={String(annual)} type="button" aria-pressed={yearly === annual} onClick={() => {
          setYearly(annual)
          trackEvent('pricing_billing_toggle', { cycle: annual ? 'yearly' : 'monthly' })
        }} className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-200 ${yearly === annual ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{annual ? 'Yearly' : 'Monthly'}{annual && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">Save 20%</span>}</button>)}
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {plans.map((plan, i) => <Reveal key={plan.name} className="h-full" delay={i * .08} hoverLift>
          <article className={`flex h-full flex-col rounded-2xl bg-white p-6 transition-shadow duration-200 hover:shadow-lg sm:p-7 ${plan.popular ? 'border-2 border-blue-600 shadow-sm' : 'border border-slate-200'}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
            {plan.popular && <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">Most Popular</span>}
          </div>
          <p className="mt-1 text-sm text-slate-600">{plan.rooms}</p>
          <p className="mt-6 text-4xl font-extrabold tracking-tight tabular-nums">{plan.price ? currency.format(yearly ? plan.price * .8 : plan.price) : 'Custom'}{plan.price && <span className="text-sm font-medium tracking-normal text-slate-600"> / month</span>}</p>
          <p className="mt-2 text-sm tabular-nums text-slate-600">{plan.price ? yearly ? `${currency.format(plan.price * 12 * .8)} billed yearly` : 'Billed monthly' : 'Tailored to your portfolio'}</p>
          <Button onClick={() => {
            trackEvent('pricing_plan_cta_click', { plan: plan.name })
            open('demo', plan.name)
          }} variant={plan.popular ? 'primary' : 'secondary'} className="mt-6 w-full">{plan.price ? 'Book a Free Demo' : 'Talk to Sales'} <ArrowRight size={16} /></Button>
          <ul className="mt-6 space-y-3 border-t border-slate-200 pt-5">{plan.features.map(item => <li key={item.label} className={`flex items-start gap-2.5 text-sm ${item.available ? 'text-slate-700' : 'text-slate-400'}`}>{item.available ? <Check className="mt-0.5 shrink-0 text-blue-700" size={17} /> : <X className="mt-0.5 shrink-0 text-slate-400" size={17} />}<span>{item.label}</span></li>)}</ul>
          </article>
        </Reveal>)}
      </div>
      <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-blue-50 text-slate-900">
              <th scope="col" className="px-5 py-3.5 font-bold">Feature</th>
              <th scope="col" className="px-5 py-3.5 font-bold">Basic</th>
              <th scope="col" className="px-5 py-3.5 font-bold">Professional</th>
              <th scope="col" className="px-5 py-3.5 font-bold">Enterprise</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {pricingComparison.map(([feature, basic, professional, enterprise]) => (
              <tr key={feature} className="odd:bg-white even:bg-slate-50/60">
                <th scope="row" className="px-5 py-3 font-semibold text-slate-900">{feature}</th>
                <td className="px-5 py-3 text-slate-700">{basic}</td>
                <td className="px-5 py-3 font-medium text-slate-900">{professional}</td>
                <td className="px-5 py-3 text-slate-700">{enterprise}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-center text-sm text-slate-600">Suggested monthly pricing in INR. Confirm final rates and taxes before subscribing.</p>
    </div>
  </section>
}

function DemoFields() {
  return <>
    <label className="grid gap-1.5 text-sm font-semibold">Full Name<input name="name" maxLength={200} className="field" required pattern={String.raw`.*\S.*`} autoComplete="name" placeholder="Your name" /></label>
    <label className="grid gap-1.5 text-sm font-semibold">Hotel / Property Name<input name="hotel" maxLength={200} className="field" required pattern={String.raw`.*\S.*`} autoComplete="organization" placeholder="Your property name" /></label>
    <label className="grid gap-1.5 text-sm font-semibold">Total Number of Rooms<input name="rooms" className="field" type="number" min="1" max="2147483647" step="1" required placeholder="e.g. 25" /></label>
    <label className="grid gap-1.5 text-sm font-semibold">Phone / WhatsApp Number<input name="phone" maxLength={200} className="field" type="tel" required autoComplete="tel" pattern={String.raw`\+?(?:[ .\(\)\-]*[0-9]){7,15}[ .\(\)\-]*`} title="Enter 7–15 digits, with an optional country code and separators." placeholder="e.g. +91 98765 43210" /></label>
    <label className="grid gap-1.5 text-sm font-semibold">Email Address<input name="email" maxLength={200} className="field" type="email" required pattern={String.raw`.+@.+\..+`} autoComplete="email" placeholder="you@yourhotel.com" /></label>
  </>
}

async function postLeadForm(payload) {
  const endpoint = `${getApiBase()}/api/demo-requests`
  const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'omit',
  }
  const response = await fetch(endpoint, options)
  if (!response.ok || !(await response.json()).received) throw new Error('Request was not saved')

  // Keep the optional form integration independent of the saved request.
  if (FORM_ENDPOINT && FORM_ENDPOINT !== endpoint && FORM_ENDPOINT !== location.origin + endpoint) {
    fetch(FORM_ENDPOINT, { ...options, keepalive: true }).catch(() => {})
  }
}

function SiteDialog({ overlay, close }) {
  const dialog = useRef(null)
  const confirmation = useRef(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [actualSize, setActualSize] = useState(false)
  const isZoom = overlay.type === 'zoom'
  const isDemo = overlay.type === 'demo'
  const heading = isZoom ? overlay.data.label : isDemo ? submitted ? 'Demo request received' : 'Book a Free Demo' : 'Login to your PMS'
  useEffect(() => {
    const current = dialog.current
    const trigger = document.activeElement
    current.showModal()
    return () => {
      current.close()
      trigger?.focus()
    }
  }, [])
  useEffect(() => {
    if (submitted) confirmation.current?.focus()
  }, [submitted])
  async function submitDemo(event) {
    event.preventDefault()
    setSubmitError('')
    setSubmitting(true)
    const formData = new FormData(event.currentTarget)
    const payload = { ...Object.fromEntries(formData.entries()), plan: overlay.data || undefined, source: 'demo_modal' }
    try {
      await postLeadForm(payload)
      setSubmitted(true)
      trackEvent('demo_request_submitted', { plan: overlay.data || 'general' })
    } catch {
      setSubmitError('Unable to submit right now. Please try again or email info@asthasoftindia.com.')
    } finally {
      setSubmitting(false)
    }
  }
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget) close() }} className={`fixed inset-0 m-auto max-h-[94dvh] w-[calc(100%-2rem)] overflow-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl ${isZoom ? 'max-w-[1500px]' : 'max-w-[510px]'}`}>
    <div className={`${isZoom ? 'p-4 sm:p-5' : 'p-5 sm:p-7'}`}>
      <div className="flex items-center justify-between gap-4">
        <h2 id="dialog-title" ref={confirmation} tabIndex={-1} className="text-2xl font-extrabold tracking-tight">{heading}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {isZoom && <button type="button" aria-pressed={actualSize} onClick={() => setActualSize(!actualSize)} className="btn secondary" aria-label="Show screenshot at actual size">1:1</button>}
          <button type="button" autoFocus aria-label="Close dialog" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"><X size={20} /></button>
        </div>
      </div>
      {isZoom ? <div tabIndex={actualSize ? 0 : undefined} role={actualSize ? 'region' : undefined} aria-label={actualSize ? 'Scrollable screenshot at actual size' : undefined} className="mt-4 max-h-[72dvh] overflow-auto rounded-lg border border-slate-200 bg-slate-50"><Screenshot view={overlay.data} lightbox actualSize={actualSize} /></div> : !isDemo ? <>
        <p className="mt-3 text-sm leading-6 text-slate-600">A PMS login URL hasn’t been connected to this site. Use the sign-in link provided by your property administrator.</p>
        <Button className="mt-5" onClick={close}>Back to site</Button>
      </> : submitted ? <>
        <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600"><CircleCheck size={21} className="shrink-0 text-emerald-700" /> Thank you! Your demo request has been submitted. Our team will reach out shortly.</p>
        <Button className="mt-5" onClick={close}>Done</Button>
      </> : <>
        <p className="mt-2 text-sm leading-6 text-slate-600">{overlay.data ? `Interested in ${overlay.data}? ` : ''}Tell us a little about your property.</p>
        <form className="mt-5 grid gap-3" onSubmit={submitDemo}>
          <DemoFields />
          {submitError && <p role="alert" className="text-sm text-red-700">{submitError}</p>}
          <button type="submit" disabled={submitting} className="btn primary mt-2 w-full disabled:opacity-60">{submitting ? 'Submitting...' : 'Request a Demo'} <ArrowRight size={17} /></button>
        </form>
      </>}
    </div>
  </dialog>
}

function Footer({ navigate }) {
  const cols = [
    ['Product', [
      ['Cloud Hotel PMS', '/hotel-pms-software'],
      ['GST Billing Software', '/hotel-billing-software'],
      ['OTA Channel Manager', '/hotel-channel-manager'],
      ['Reservation Software', '/hotel-booking-software'],
      ['Front Desk Software', '/hotel-front-desk-software'],
      ['Housekeeping Software', '/housekeeping-software'],
    ]],
    ['Solutions & Resources', [
      ['Small Hotels & Homestays', '/small-hotel-management-software'],
      ['Resort Management', '/resort-management-software'],
      ['Direct Booking Engine', '/hotel-booking-engine'],
      ['Pricing in India', '/pricing'],
      ['OTA Integrations', '/integrations'],
      ['Hospitality Blog', '/blog'],
      ['Book Free Demo', '/demo'],
    ]],
  ]
  return <footer className="border-t border-slate-200 bg-white text-slate-900">
    <div className="wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_.9fr_1fr_1.15fr]">
      <div><Brand onClick={event => {
        event.preventDefault()
        navigate('/')
      }} /><p className="mt-3 max-w-64 text-sm leading-6 text-slate-600">All-in-one cloud hotel management software in India for reservations, front desk, housekeeping, OTA sync, and GST billing.</p></div>
      {cols.map(([title, links]) => <div key={title}><h2 className="mb-2 text-sm font-bold">{title}</h2><ul>{links.map(([label, path]) => <li key={path}><a href={path} onClick={event => {
        event.preventDefault()
        navigate(path)
      }} className="inline-flex min-h-10 items-center text-sm text-slate-600 hover:text-blue-700">{label}</a></li>)}</ul></div>)}
      <div>
        <h2 className="mb-3 text-sm font-bold">Contact</h2>
        <ul className="space-y-2 text-sm text-slate-600">
          <li>
            <a href="mailto:info@asthasoftindia.com" className="inline-flex items-center gap-2 whitespace-nowrap hover:text-blue-700">
              <Mail size={15} className="shrink-0 text-blue-700" aria-hidden="true" />
              <span>info@asthasoftindia.com</span>
            </a>
          </li>
          <li>
            <a href="tel:+917023318111" className="inline-flex items-center gap-2 whitespace-nowrap hover:text-blue-700">
              <Phone size={15} className="shrink-0 text-blue-700" aria-hidden="true" />
              <span>+91 70233 18111</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-slate-200"><div className="wrap flex flex-wrap items-center justify-between gap-3 py-4 text-sm text-slate-600"><p>© {new Date().getFullYear()} {brand}. All rights reserved.</p><a href="#top" className="inline-flex min-h-11 items-center gap-2 hover:text-blue-700"><Cloud size={16} /> Back to top</a></div></div>
  </footer>
}

const technology = [
  [Cloud, 'Cloud Architecture', 'Access the PMS from a current web browser, with no desktop software to install.'],
  [Users, 'Enterprise Security', 'Set role-based access for front desk, housekeeping, and managers.'],
  [LayoutDashboard, 'Modern Stack', 'Manage bookings, room status, and billing in the same workspace.'],
  [Network, 'API Integration', 'Connect OTA channels to keep your rates and availability in step.'],
]

function Contact({ open }) {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const confirmation = useRef(null)
  useEffect(() => { if (submitted) confirmation.current?.focus() }, [submitted])
  async function handleContactSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    setSubmitting(true)
    const payload = { ...Object.fromEntries(new FormData(event.currentTarget).entries()), source: 'contact_section' }
    try {
      await postLeadForm(payload)
      setSubmitted(true)
      trackEvent('contact_form_submitted', { source: 'homepage' })
    } catch {
      setSubmitError('Unable to submit right now. Please try again or email info@asthasoftindia.com.')
    } finally {
      setSubmitting(false)
    }
  }
  return <section id="subscription" className="relative isolate overflow-hidden bg-[#f2eee7] text-slate-900">
    <Photo file="hospitality-contact.webp" alt="Hotel concierge desk ready for live Asthastay software demo" className="absolute inset-0 -z-20" />
    <div className="hero-shade absolute inset-0 -z-10" />
    <div className="wrap grid items-start gap-9 py-18 sm:py-24 lg:grid-cols-2 lg:gap-18">
      <Reveal className="lg:pt-8">
        <span className="rounded-full border border-slate-300 bg-white/80 px-3 py-1 text-sm">Get in touch</span>
        <h2 className="mt-5 max-w-[530px] text-[clamp(2rem,4vw,3.75rem)] leading-[1.06] font-bold tracking-tight">Book Your Free Hotel Software Demo</h2>
        <p className="mt-4 max-w-md leading-7 text-slate-600">See how reservations, room status, OTA channel sync, and GST billing work together for your property.</p>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          Call us directly:{' '}
          <a href="tel:+917023318111" className="font-semibold text-blue-700 hover:underline">+91 70233 18111</a>
        </p>
        <Button variant="primary" className="mt-6" onClick={() => {
          trackEvent('demo_cta_click', { location: 'contact_section' })
          open('demo')
        }}>Schedule a Live Demo <ArrowRight size={16} /></Button>
      </Reveal>
      <Reveal delay={.1}>
      <div className="contact-card rounded-xl p-5 transition-shadow duration-200 hover:shadow-xl sm:p-8">
        <h3 className="text-xl font-bold">Send us a message</h3>
        {submitted ? <div ref={confirmation} tabIndex={-1} className="mt-5">
          <p className="leading-7 text-slate-600">Thank you! Your message has been sent and our team will respond shortly.</p>
          <Button variant="secondary" onClick={() => setSubmitted(false)} className="mt-4">Fill out another form</Button>
        </div> : <form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={handleContactSubmit}>
          <DemoFields />
          <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Message (optional)<textarea name="message" maxLength={2000} rows={3} className="field py-2" placeholder="What would you like to see in a demo?" /></label>
          {submitError && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{submitError}</p>}
          <button type="submit" disabled={submitting} className="btn primary mt-1 justify-self-start sm:col-span-2 disabled:opacity-60">{submitting ? 'Sending...' : 'Send Message'} <ArrowRight size={16} /></button>
        </form>}
      </div>
      </Reveal>
    </div>
  </section>
}

function normalizePath(rawPath) {
  if (!rawPath || rawPath === '/') return '/'
  return rawPath.replace(/\/+$/, '') || '/'
}

export default function App() {
  const [overlay, setOverlay] = useState(null)
  const [activeFeature, setActiveFeature] = useState(null)
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window === 'undefined' ? '/' : normalizePath(window.location.pathname),
  )
  const open = (type, data) => setOverlay({ type, data })

  useEffect(() => {
    const onPopState = () => setCurrentPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function navigate(target) {
    if (target.startsWith('/#')) {
      const hash = target.slice(1)
      if (currentPath !== '/') {
        window.history.pushState({}, '', '/')
        setCurrentPath('/')
        requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView())
      } else {
        document.querySelector(hash)?.scrollIntoView()
      }
      return
    }
    const nextPath = normalizePath(target)
    if (nextPath !== currentPath) {
      window.history.pushState({}, '', nextPath)
      setCurrentPath(nextPath)
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }

  const landingPage = SEO_PAGES[currentPath]
  const blogPost = BLOG_POST_MAP[currentPath]
  const isBlogIndex = currentPath === '/blog'
  const isHome = !landingPage && !blogPost && !isBlogIndex

  useEffect(() => {
    if (landingPage) {
      applyPageMeta({
        path: landingPage.path,
        title: landingPage.title,
        description: landingPage.description,
        image: `/images/${landingPage.image}`,
      })
    } else if (blogPost) {
      applyPageMeta({
        path: blogPost.path,
        title: blogPost.title,
        description: blogPost.description,
      })
    } else if (isBlogIndex) {
      applyPageMeta({
        path: '/blog',
        title: 'Hotel Management & Hospitality Software Blog | Asthastay',
        description:
          'Read guides on cloud hotel PMS software, GST billing, OTA channel management, and hotel automation in India.',
      })
    } else {
      applyPageMeta(HOME_META)
    }
  }, [currentPath, landingPage, blogPost, isBlogIndex])

  const structuredData = useMemo(() => {
    const graph = [baseOrganizationSchema, baseWebsiteSchema, softwareAppSchema]
    if (landingPage) {
      graph.push(
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: landingPage.h1, path: landingPage.path },
        ]),
      )
      if (landingPage.faqs?.length) {
        graph.push({
          '@type': 'FAQPage',
          inLanguage: 'en-IN',
          mainEntity: landingPage.faqs.map(([question, answer]) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        })
      }
    } else if (blogPost) {
      graph.push(
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: blogPost.headline, path: blogPost.path },
        ]),
        {
          '@type': 'BlogPosting',
          headline: blogPost.headline,
          description: blogPost.description,
          datePublished: blogPost.publishedAt,
          inLanguage: 'en-IN',
          author: { '@type': 'Organization', name: brand },
          publisher: { '@type': 'Organization', name: brand, url: SITE_URL },
          mainEntityOfPage: `${SITE_URL}${blogPost.path}`,
        },
      )
    } else if (isBlogIndex) {
      graph.push(
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
        ]),
      )
    } else {
      graph.push({
        '@type': 'FAQPage',
        inLanguage: 'en-IN',
        mainEntity: faqs.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      })
    }
    return { '@context': 'https://schema.org', '@graph': graph }
  }, [landingPage, blogPost, isBlogIndex])

  return <>
    <StructuredData data={structuredData} />
    <div id="top" />
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[10000] focus:rounded-lg focus:bg-white focus:p-3 focus:text-blue-700">Skip to content</a>
    <Header currentPath={currentPath} navigate={navigate} />
    <main id="main-content">
      {landingPage ? (
        <SeoLandingView page={landingPage} navigate={navigate} openDemo={topic => open('demo', topic)} />
      ) : isBlogIndex ? (
        <BlogIndexView navigate={navigate} openDemo={topic => open('demo', topic)} />
      ) : blogPost ? (
        <BlogPostView post={blogPost} navigate={navigate} openDemo={topic => open('demo', topic)} />
      ) : (
        <>
          <Hero open={open} />
          <Story />
          <section id="modules" className="copper-band">
            <div className="wrap section">
              <Reveal><SectionHeading tag="Cloud PMS · Built for hospitality" title="Powerful Hotel PMS Software for Modern Hotels" copy="Manage reservations, guest stays, channel inventory, and daily hotel operations from one cloud-based platform." /></Reveal>
            </div>
            <div className="grid w-full grid-cols-1 gap-[2px] border-y-[2px] border-white bg-white md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => <FeatureCard key={feature.id} feature={feature} index={index} activeFeature={activeFeature} setActiveFeature={setActiveFeature} navigate={navigate} />)}
            </div>
            <div className="wrap section text-center">
              <Reveal>
                <SectionHeading tag="Less admin, more time for guests" title="Manage Your Entire Hotel with One Cloud PMS" copy="Give your staff a shared view of arrivals, housekeeping, and billing, without switching between tools." />
                <Button href="#pricing" variant="outline-dark" className="mt-6">View Pricing <ArrowRight size={16} /></Button>
              </Reveal>
            </div>
          </section>
          <Showcase />
          <section id="tech" className="section border-y border-slate-200 bg-[#f4f1ec]">
            <div className="wrap">
              <Reveal><SectionHeading tag="Under the hood" title="Secure Cloud-Based Hotel PMS Technology" copy="A cloud platform designed for everyday hotel operations." /></Reveal>
              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{technology.map(([Icon, title, copy], i) => <Reveal key={title} className="h-full" delay={i * .06} hoverLift>
                <article className="h-full rounded-md border border-slate-200 bg-white p-5 transition-shadow duration-200 hover:shadow-lg">
                  <Icon size={21} className="text-blue-700" /><h3 className="mt-3 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
                </article>
              </Reveal>)}</div>
            </div>
          </section>
          <section className="section border-b border-slate-200 bg-[#f7f4ef]" aria-labelledby="seo-overview-heading">
            <div className="wrap max-w-[960px]">
              <Reveal>
                <p className="eyebrow"><span className="size-1.5 rounded-full bg-blue-600" />All-in-One Hospitality Platform</p>
                <h2 id="seo-overview-heading" className="mt-3 text-3xl leading-[1.12] font-extrabold tracking-[-.035em] text-slate-900 sm:text-4xl">
                  Looking for the Best Hotel Management Software in India?
                </h2>
                <div className="mt-5 space-y-4 text-base leading-7 text-slate-700">
                  <p>
                    Asthastay is an all-in-one cloud-based hotel management software designed to simplify hospitality operations across India. Whether you manage a boutique hotel, luxury resort, business hotel, hostel or homestay, Asthastay brings your daily operations into one easy-to-use{' '}
                    <a href="/hotel-pms-software" onClick={e => { e.preventDefault(); navigate('/hotel-pms-software') }} className="font-semibold text-blue-700 hover:underline">property management system (PMS)</a>.
                  </p>
                  <p>
                    Our hotel PMS software helps you manage{' '}
                    <a href="/hotel-booking-software" onClick={e => { e.preventDefault(); navigate('/hotel-booking-software') }} className="font-semibold text-blue-700 hover:underline">room reservations</a>,{' '}
                    <a href="/hotel-front-desk-software" onClick={e => { e.preventDefault(); navigate('/hotel-front-desk-software') }} className="font-semibold text-blue-700 hover:underline">guest check-ins and check-outs</a>,{' '}
                    <a href="/housekeeping-software" onClick={e => { e.preventDefault(); navigate('/housekeeping-software') }} className="font-semibold text-blue-700 hover:underline">housekeeping</a>,{' '}
                    <a href="/hotel-billing-software" onClick={e => { e.preventDefault(); navigate('/hotel-billing-software') }} className="font-semibold text-blue-700 hover:underline">GST-compliant invoicing</a>, payments and occupancy reports from a centralized dashboard.
                  </p>
                  <p>
                    With integrated{' '}
                    <a href="/hotel-channel-manager" onClick={e => { e.preventDefault(); navigate('/hotel-channel-manager') }} className="font-semibold text-blue-700 hover:underline">hotel channel management</a>, your team can synchronize room availability and rates across supported online travel agencies (OTAs), reduce the risk of double bookings and simplify online reservation management.
                  </p>
                  <p>
                    Asthastay offers flexible{' '}
                    <a href="/pricing" onClick={e => { e.preventDefault(); navigate('/pricing') }} className="font-semibold text-blue-700 hover:underline">hotel software plans</a>{' '}
                    for independent hotels and growing hospitality businesses. Access your cloud PMS from a laptop, tablet or smartphone without installing desktop software.
                  </p>
                  <p>Spend less time managing software and more time delivering exceptional guest experiences.</p>
                  <p className="font-bold text-slate-900">
                    Discover how Asthastay can transform your hotel operations.{' '}
                    <a href="/demo" onClick={e => { e.preventDefault(); navigate('/demo') }} className="text-blue-700 underline underline-offset-4 hover:text-blue-800">Book a free demo today.</a>
                  </p>
                </div>
              </Reveal>
            </div>
          </section>
          <PmsCoreEngine />
          <section id="faq" className="section bg-white">
            <div className="wrap">
              <Reveal><SectionHeading tag="Frequently asked questions" title="Hotel Management Software – FAQs" copy="What to know before moving to a cloud-based property management system." /></Reveal>
              <div className="mx-auto mt-7 grid max-w-[1020px] gap-2.5">
                {faqs.map(([question, answer], i) => <Reveal key={question} delay={i * .04}>
                  <details name="hotel-faq" open={i === 0 ? true : undefined} className="group rounded-md border border-slate-200 bg-slate-50 px-4 transition-colors duration-200 hover:border-blue-200 sm:px-6">
                    <summary className="relative flex min-h-12 list-none items-center justify-center py-3 pr-6 text-center text-sm font-semibold [&::-webkit-details-marker]:hidden">{question}<ChevronDown size={17} className="absolute right-0 transition-transform duration-300 group-open:rotate-180" /></summary>
                    <p className="border-t border-slate-200 py-4 text-center text-sm leading-6 text-slate-600">{answer}</p>
                  </details>
                </Reveal>)}
              </div>
              <div className="mt-9 text-center"><h3 className="text-2xl font-bold">Still have questions?</h3><Button href="#subscription" variant="primary" className="mt-4">Contact Us</Button></div>
            </div>
          </section>
          <section className="section border-t border-slate-200 bg-[#efeee9]" aria-label="Property types and onboarding">
            <div className="wrap">
              <Reveal><SectionHeading tag="The hospitality ecosystem" title="Hotel Software for Hotels, Resorts & Homestays" copy="From a single boutique property to a growing hotel group, give your team the same clear view of daily operations." /></Reveal>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {properties.map(([Icon, title, copy, path], i) => <Reveal key={title} className="h-full" delay={i * .06} hoverLift>
                  <article id={`property-${i}`} className="flex h-full flex-col rounded-md border border-slate-200 bg-white p-5 transition-shadow duration-200 hover:shadow-lg">
                    <Icon size={23} className="text-blue-700" /><h3 className="mt-3 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
                    <a href={path} onClick={e => { e.preventDefault(); navigate(path) }} className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-blue-700 hover:underline">Learn more <ArrowRight size={13} /></a>
                  </article>
                </Reveal>)}
              </div>
              <div className="mt-12 border-t border-slate-300 pt-10">
                <Reveal><SectionHeading tag="3-Step Onboarding" title="Get Started with Asthastay Hotel PMS" /></Reveal>
                <ol className="mt-8 grid gap-6 md:grid-cols-3">
                  {steps.map(([title, copy], i) => <Reveal as={motion.li} key={title} delay={i * .08} className="border-t border-slate-300 pt-4">
                    <span className="text-sm font-bold text-blue-700">0{i + 1}.</span><h3 className="mt-2 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
                  </Reveal>)}
                </ol>
              </div>
            </div>
          </section>
          <section id="free-trial" className="section border-t border-slate-200 bg-white">
            <div className="wrap">
              <Reveal>
                <div className="rounded-3xl border border-[#e4ddd4] bg-[#f7f4ef] p-7 sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
                  <div className="max-w-2xl">
                    <p className="eyebrow"><span className="size-1.5 rounded-full bg-blue-600" />15-Day Free Trial</p>
                    <h2 className="mt-3 text-3xl leading-[1.1] font-extrabold tracking-[-.04em] text-slate-900 sm:text-[42px]">
                      Free Hotel Software
                    </h2>
                    <p className="mt-4 text-base leading-7 text-slate-600">
                      Start with a <strong>15-day free trial</strong> of Asthastay Cloud PMS. Test reservations, front desk check-ins, live room status, GST billing, and OTA sync from any browser before choosing a paid plan.
                    </p>
                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                      {[
                        '15-day free trial with full core PMS access',
                        'No desktop software or local server required',
                        'GST-compliant invoices & split guest folios',
                        'Guided onboarding for your front desk team',
                      ].map(item => (
                        <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                          <Check size={17} className="mt-0.5 shrink-0 text-blue-700" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-7 flex shrink-0 flex-col gap-3 sm:flex-row lg:mt-0 lg:flex-col">
                    <Button
                      variant="primary"
                      onClick={() => {
                        trackEvent('free_trial_cta_click', { location: 'free_trial_section' })
                        open('demo', '15-Day Free Trial')
                      }}
                    >
                      Start 15-Day Free Trial <ArrowRight size={16} />
                    </Button>
                    <Button href="#pricing" variant="secondary">
                      Compare Plans
                    </Button>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
          <Pricing open={open} />
          <section id="integrations" className="section bg-[#efeeeb]">
            <div className="wrap text-center">
              <Reveal><SectionHeading tag="Connected hospitality" title="Hotel Channel Manager & OTA Integrations" copy="Manage availability and rates across the booking channels your guests already use." /></Reveal>
              <dl className="mx-auto my-9 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
                {metrics.map(([value, label], i) => <Reveal as={motion.div} key={label} delay={i * .05}><dt className="text-2xl font-extrabold tracking-tight text-[#824919]"><MetricValue value={value} /></dt><dd className="mt-1 text-sm text-[#4f4b42]">{label}</dd></Reveal>)}
              </dl>
              <ul className="flex flex-wrap items-center justify-center gap-2.5 border-y border-[#d5d1c9] py-6 sm:gap-5 sm:py-7">
                {[
                  ['Booking.com', 'ota-booking.png'],
                  ['MakeMyTrip', 'ota-makemytrip.jpg'],
                  ['Goibibo', 'ota-goibibo.png'],
                  ['Agoda', 'ota-agoda.jpg'],
                  ['Airbnb', 'ota-airbnb.png'],
                ].map(([name, logo], i) => (
                  <Reveal
                    as={motion.li}
                    key={name}
                    delay={i * .04}
                    hoverLift
                    title={name}
                    className="inline-flex items-center justify-center rounded-xl border border-[#d5d1c9] bg-white p-2 text-base font-bold tracking-tight text-[#514e46] shadow-xs transition-colors duration-200 hover:border-blue-300 hover:text-blue-700 sm:gap-3 sm:px-4 sm:py-2.5"
                  >
                    <img
                      src={imageUrl(logo)}
                      alt={name}
                      loading="lazy"
                      className="h-9 w-9 shrink-0 rounded-md object-contain sm:h-8 sm:w-10"
                    />
                    <span className="hidden sm:inline">{name}</span>
                  </Reveal>
                ))}
              </ul>
              <div className="mt-6">
                <a href="/integrations" onClick={e => { e.preventDefault(); navigate('/integrations') }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                  Explore all OTA integrations <ArrowRight size={15} />
                </a>
              </div>
            </div>
          </section>
          <section id="clients" className="section bg-white">
            <div className="wrap">
              <Reveal>
                <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">Our Trusted Clients</h2>
              </Reveal>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
                {clients.map((client, i) => <Reveal key={client.image} className="w-24 sm:w-28" delay={i * .04} hoverLift>
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-lg">
                    <img src={imageUrl(client.image)} alt={`${client.name} logo`} width={768} height={768} loading="lazy" className="block aspect-square h-auto w-full object-contain" />
                  </div>
                </Reveal>)}
              </div>
            </div>
          </section>
        </>
      )}
      <Contact open={open} />
    </main>
    <Footer navigate={navigate} />
    <motion.button
      type="button"
      aria-label="Book Free Demo"
      onClick={() => {
        trackEvent('demo_cta_click', { location: 'floating_button' })
        open('demo')
      }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-3 bottom-3 z-[9990] rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6cd96] sm:right-6 sm:bottom-6"
    >
      <span className="demo-badge-anim relative block">
        <img
          src={imageUrl('book-free-demo-btn.png')}
          alt="Book Free Demo"
          className="block h-auto w-[128px] sm:w-[162px]"
        />
        <span
          aria-hidden="true"
          style={{
            maskImage: `url(${imageUrl('book-free-demo-btn.png')})`,
            WebkitMaskImage: `url(${imageUrl('book-free-demo-btn.png')})`,
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="demo-badge-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/45 to-transparent" />
        </span>
      </span>
    </motion.button>
    {overlay && <SiteDialog overlay={overlay} close={() => setOverlay(null)} />}
  </>
}
