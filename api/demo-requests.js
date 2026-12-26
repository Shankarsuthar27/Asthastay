import { applyCors } from '../server/cors.js'
import { firebaseServices, isPreview } from '../server/firebase.js'
import { websiteLead } from '../server/demoRequestsService.js'
import { readBody } from '../server/readBody.js'

// This endpoint can only submit a request. It never forwards admin cookies or returns lead data.
export function demoHandler(env, previewStore) {
  const preview = isPreview(env, previewStore)
  return async (req, res) => {
    if (applyCors(req, res)) return
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    try {
      const lead = websiteLead(await readBody(req))
      const store = preview ? previewStore : firebaseServices(env).store
      await store.save(lead)
      res.statusCode = 201
      res.end(JSON.stringify({ received: true }))
    } catch (error) {
      if (!error.status) console.error('[api/demo-requests]', error)
      const status = error.status || (error.code === 5 || error.code === 7 ? 503 : 500)
      const message = error.status
        ? error.message
        : error.code === 5
          ? 'Firestore (default) database not found. Create it in Firebase Console.'
          : error.code === 7
            ? 'Firestore permission denied for the configured service account.'
            : 'Unable to save the request.'
      res.statusCode = status
      res.end(JSON.stringify({ error: message }))
    }
  }
}

export default demoHandler(process.env)
