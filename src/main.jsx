import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import { hasRecoverySession, prepareRecovery } from '@/lib/supabaseClient'
import '@/index.css'
import '@/styles/safespace-fx.css'
import '@/styles/mobile-ui.css'

const root = ReactDOM.createRoot(document.getElementById('root'))
if (hasRecoverySession()) {
  root.render(<p className="p-6 text-center" role="status">Checking link… / กำลังตรวจสอบลิงก์…</p>)
}
prepareRecovery().then(() => root.render(<App />))
