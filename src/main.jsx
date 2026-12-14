import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

const container = document.getElementById('root')

try {
  const { worker } = await import('./mocks/browser.js')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
  createRoot(container).render(<App />)
} catch {
  container.textContent = 'No se pudo iniciar Ritmo. Abre la aplicación en localhost o HTTPS y vuelve a cargar.'
}
