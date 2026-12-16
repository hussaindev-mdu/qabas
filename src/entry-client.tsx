import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App'
import { BASE } from './lib/base'

const el = document.getElementById('root')!
const tree = (
  <StrictMode>
    <BrowserRouter basename={BASE || undefined}>
      <App />
    </BrowserRouter>
  </StrictMode>
)
// 404.html is pre-rendered in Arabic but served for any unknown URL (including /en/...), so render it fresh.
if (document.documentElement.dataset.notfound !== undefined) { el.innerHTML = ''; createRoot(el).render(tree) }
else if (el.hasChildNodes()) hydrateRoot(el, tree)
else createRoot(el).render(tree)
