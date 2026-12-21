import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const admin = /^\/admin-asthastay\/*$/.test(window.location.pathname)
if (admin) {
  document.title = 'Admin | Asthastay'
  document.querySelector('meta[name="robots"]').content = 'noindex, nofollow'
  document.querySelector('link[rel="canonical"]')?.remove()
}

const page = admin ? import('./admin/AdminApp.jsx') : import('./App.jsx')
page.then(({ default: App }) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
