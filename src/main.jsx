import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import { hasRecoverySession, prepareRecovery } from '@/lib/supabaseClient'
import '@/index.css'
import '@/styles/safespace-fx.css'
import '@/styles/mobile-ui.css'

// Choose the page before HashRouter mounts so a previous screen never shows
// through the sunrise or starts fetching data behind it.
function prepareOpening() {
  try {
    if (sessionStorage.getItem('safespace:booted') === '1') return false
  } catch { /* The intro still works without session storage. */ }

  const url = new URL(location.href)
  const path = url.hash.slice(1).split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase()
  // Account callbacks own their URL. Direct help and language links and
  // explicit jumps from the About guide should open without a cinematic delay.
  if (url.hash && !url.hash.startsWith('#/')) return false
  if (['code', 'access_token', 'refresh_token', 'error', 'ss_retry'].some(key => url.searchParams.has(key))) return false
  if (['/login', '/register', '/forgot-password', '/reset-password', '/resources', '/language'].includes(path)) return false
  if (path && document.referrer) {
    const from = new URL(document.referrer)
    if (from.origin === url.origin && from.pathname === new URL('./about.html', url).pathname) return false
  }

  if (url.hash && url.hash !== '#/') {
    url.hash = '/'
    history.replaceState(null, '', url)
  }
  return true
}

const showIntro = prepareOpening()
const root = ReactDOM.createRoot(document.getElementById('root'))
if (hasRecoverySession()) {
  root.render(<p className="p-6 text-center" role="status">Checking link… / กำลังตรวจสอบลิงก์…</p>)
}
prepareRecovery().then(() => root.render(<App showIntro={showIntro} />))
