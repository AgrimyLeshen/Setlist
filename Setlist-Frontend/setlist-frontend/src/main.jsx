import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import MusicPage from './MusicPage.jsx'
import Homepage from './Homepage.jsx'

import App from './App.jsx'



createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Homepage />
    <hr/><hr/><hr/>
    <MusicPage />
  </StrictMode>,
)
