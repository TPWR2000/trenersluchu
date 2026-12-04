import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {AppErrorBoundary} from './components/AppErrorBoundary'
import './index.css'
import App from './App.tsx'

const rootElement = document.getElementById('root')

if (!rootElement) {
  document.body.textContent = 'Nie udało się uruchomić aplikacji. Odśwież stronę, aby spróbować ponownie.'
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </StrictMode>,
  )
}
