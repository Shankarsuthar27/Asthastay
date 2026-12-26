export function getApiBase() {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '')
  }
  if (typeof window !== 'undefined' && /^(asthastay\.in|www\.asthastay\.in)$/i.test(window.location.hostname)) {
    return 'https://asthastay.vercel.app'
  }
  return ''
}
