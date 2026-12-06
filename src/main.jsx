import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AccesibilidadProvider } from './context/AccesibilidadContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AccesibilidadProvider>
      <App />
    </AccesibilidadProvider>
  </StrictMode>,
)