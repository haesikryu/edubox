import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import App from './App'
import { supabase } from './lib/supabase'
import './styles.css'

const Live = lazy(() => import('./live/Live'))

const callback = new URLSearchParams(location.hash.slice(1))
const emailCallback =
  callback.has('access_token') || callback.has('error') || callback.has('error_description')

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
  const finish = (path: string) => {
    history.replaceState(null, '', location.pathname + '#/live/' + path)
    render()
  }
  void supabase.auth.getSession().then(
    ({ data: { session } }) => {
      // A stale session from another tab must not count as a successful recovery.
      if (!session || session.access_token !== callback.get('access_token') || callback.has('error')) {
        finish('password?expired=1')
      } else {
        finish(callback.get('type') === 'recovery' ? 'password' : 'new')
      }
    },
    () => finish('password?expired=1'),
  )
} else render()
