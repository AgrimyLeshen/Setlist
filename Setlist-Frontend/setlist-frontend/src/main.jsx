import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'

import MusicPage from './MusicPage.tsx'
import Homepage from './Homepage.tsx'
import EntryPage from './EntryPage.tsx'
import ImpressumPage from './ImpressumPage.tsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/MusicPage" element={<MusicPage />} />
        <Route path="/EntryPage/:id" element={<EntryPage />} />
        <Route path= "/Impressum" element={<ImpressumPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
