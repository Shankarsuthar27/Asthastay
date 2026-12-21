import { firebaseServices, isPreview } from '../server/firebase.js'
import { websiteLead } from '../server/demoRequestsService.js'
import { readBody } from '../server/readBody.js'

// This endpoint can only submit a request. It never forwards admin cookies or returns lead data.
export function demoHandler(env, previewStore) {
  const preview = isPreview(env, previewStore)
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    try {
      const lead = websiteLead(await readBody(req))
      const store = preview ? previewStore : firebaseServices(env).store
      await store.save(lead)
      res.statusCode = 201
      res.end(JSON.stringify({ received: true }))
    } catch (error) {
      res.statusCode = error.status || 500
      res.end(JSON.stringify({ error: error.status ? error.message : 'Unable to save the request.' }))
    }
  }
}

export default demoHandler(process.env)
