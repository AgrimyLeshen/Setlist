import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'

import MusicPage from './MusicPage.tsx'
import Homepage from './Homepage.tsx'
import EntryPage from './EntryPage.tsx'
import LoginPage from './LoginPage.tsx'
import RegisterPage from './RegisterPage.tsx'
import ImpressumPage from './ImpressumPage.tsx'
import UserPage from './UserPage.tsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path='/Homepage' element={<Homepage />} />
        <Route path="/MusicPage" element={<MusicPage />} />
        <Route path="/EntryPage/:type/:id" element={<EntryPage />} />
        <Route path='/RegisterPage' element={<RegisterPage />} />
        <Route path= "/Impressum" element={<ImpressumPage />} />
        <Route path="/UserPage/:id" element={<UserPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
