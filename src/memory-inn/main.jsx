import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/manrope/latin-300.css'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/dm-mono/latin-300.css'
import '@fontsource/dm-mono/latin-400.css'
import '@fontsource/dm-mono/latin-500.css'
import MemoryInn from './MemoryInn.jsx'
import './memory-inn.css'

createRoot(document.getElementById('memory-root')).render(
  <StrictMode>
    <MemoryInn />
  </StrictMode>,
)
