import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/manrope/latin-300.css'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/dm-mono/latin-300.css'
import '@fontsource/dm-mono/latin-400.css'
import '@fontsource/dm-mono/latin-500.css'
import Greyline3D from './Greyline3D.jsx'
import './greyline-3d.css'

createRoot(document.getElementById('greyline-3d-root')).render(
  <StrictMode>
    <Greyline3D />
  </StrictMode>,
)
