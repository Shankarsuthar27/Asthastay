export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://asthastay.com').replace(/\/+$/, '')

export const HOME_META = {
  path: '/',
  title: 'Hotel Management Software in India | Asthastay PMS',
  description:
    'Asthastay is cloud hotel management software in India with hotel PMS, OTA channel manager, reservations, GST billing and housekeeping. Book a free demo.',
  ogTitle: 'Hotel Management Software in India | Asthastay PMS',
  ogDescription:
    'Manage hotel reservations, front desk, GST billing, housekeeping and OTA channels with Asthastay Cloud PMS.',
  twitterTitle: 'Hotel Management Software in India | Asthastay',
  twitterDescription:
    'All-in-one cloud hotel PMS for Indian hotels, resorts and homestays. Book a free demo.',
  image: '/images/hero-reception.png',
}

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    document.head.appendChild(el)
  }
  Object.entries(attrs).forEach(([key, val]) => {
    el.setAttribute(key, val)
  })
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applyPageMeta(meta) {
  const path = meta.path || '/'
  const canonicalUrl = `${SITE_URL}${path === '/' ? '/' : path}`
  const imagePath = meta.image || HOME_META.image
  const imageUrl = imagePath.startsWith('http') ? imagePath : `${SITE_URL}${imagePath}`

  document.title = meta.title
  upsertMeta('meta[name="description"]', { name: 'description', content: meta.description })
  upsertMeta('meta[name="robots"]', { name: 'robots', content: 'index, follow, max-image-preview:large' })
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: meta.ogTitle || meta.title })
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: meta.ogDescription || meta.description })
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
  upsertMeta('meta[property="og:image"]', { property: 'og:image', content: imageUrl })
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.twitterTitle || meta.title })
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: meta.twitterDescription || meta.description })
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl })
  upsertLink('canonical', canonicalUrl)
}

export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params)
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...params })
  }
}

export function buildBreadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}
