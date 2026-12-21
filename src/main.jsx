import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// The built HTML already holds this page's content (see scripts/prerender.js).
// Render it fresh instead of hydrating: prices and hours switch on set dates,
// so the built copy can be older than what products.js says today.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
