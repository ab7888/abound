import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'

// Pick up new deploys without a manual hard refresh: the service worker checks for an update
// on load, every minute, and whenever the tab comes back into view, then reloads onto it.
// The session lives in localStorage, so the reload doesn't lose anything.
const updateSW = registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}) }
    setInterval(check, 60 * 1000)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
  },
  // Just opened: switch straight away. Mid-use: wait until the tab is hidden, so a reload never
  // lands in the middle of sorting or typing.
  onNeedRefresh() {
    if (performance.now() < 15000 || document.visibilityState === 'hidden') { updateSW(true); return }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') updateSW(true) }, { once: true })
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
