import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import App from './App'
import './styles.css'

const Live = lazy(() => import('./live/Live'))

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
