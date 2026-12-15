import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import App from './App'
import { supabase } from './lib/supabase'
import './styles.css'

const Live = lazy(() => import('./live/Live'))

const emailCallback = /^#(?:access_token|error_description|error)=/.test(location.hash)

function render() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <HashRouter>
        <Suspense fallback={<p>수업을 준비하고 있습니다…</p>}>
          <Routes>
            <Route path="/live/*" element={<Live />} />
            <Route path="*" element={<App />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </StrictMode>,
  )
}

if (supabase && emailCallback) {
  // Let Supabase consume the auth fragment before HashRouter interprets it as a path.
  void supabase.auth.getSession().finally(() => {
    history.replaceState(null, '', location.pathname + '#/live/new')
    render()
  })
} else render()
