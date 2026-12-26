const DEFAULT_ALLOWED_ORIGINS = new Set(['https://asthastay.in', 'https://www.asthastay.in'])

export function isAllowedOrigin(origin) {
  if (!origin) return false
  if (DEFAULT_ALLOWED_ORIGINS.has(origin)) return true
  const extra = process.env.ALLOWED_ORIGIN?.trim()
  return Boolean(extra && extra.split(',').map((s) => s.trim()).includes(origin))
}

export function applyCors(req, res, { allowCredentials = false } = {}) {
  const origin = req.headers.origin
  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    if (allowCredentials) {
      res.setHeader('Access-Control-Allow-Credentials', 'true')
    }
  }
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return true
  }
  return false
}
