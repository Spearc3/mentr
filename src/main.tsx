import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import '@fontsource-variable/noto-sans-sinhala/wght.css'
import '@fontsource-variable/noto-sans-tamil/wght.css'
import './styles.css'
import { App } from './App'
import { registerSW } from 'virtual:pwa-register'

// A new version takes over and the page reloads into it on its own. Installed apps
// can stay open for days, so look for updates when the app comes back to the front
// and every 30 minutes.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}) }
    setInterval(check, 30 * 60 * 1000)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check() })
  },
})

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
