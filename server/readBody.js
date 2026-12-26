import { isAllowedOrigin } from './cors.js'
import { fail } from './demoRequestsService.js'

export async function readBody(req) {
  if (req.method !== 'POST') fail(405, 'Use POST.')
  if (
    req.headers['content-type']?.split(';')[0] !== 'application/json' ||
    (req.headers['sec-fetch-site'] === 'cross-site' && !isAllowedOrigin(req.headers.origin))
  )
    fail(403, 'Request denied.')
  if (Number(req.headers['content-length']) > 16384) fail(413, 'Request too large.')
  let body = req.body
  if (body === undefined) {
    let raw = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      raw += chunk
      if (raw.length > 16384) fail(413, 'Request too large.')
    }
    try {
      body = JSON.parse(raw)
    } catch {
      fail(400, 'Invalid request.')
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'Invalid request.')
  return body
}
