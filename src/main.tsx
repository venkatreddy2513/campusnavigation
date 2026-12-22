import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { Loader2 } from 'lucide-react'
import './index.css'
import App from './App'

const AdminPage = lazy(() => import('./pages/AdminPage'))

const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/'
const isAdminRoute = normalizedPath === '/admin'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      <Suspense
        fallback={
          <div className="min-h-[100dvh] bg-[#f3f7fc] flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-[#1d4ed8] animate-spin" />
          </div>
        }
      >
        <AdminPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>
)
