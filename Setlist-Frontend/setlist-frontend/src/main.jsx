import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { AuthProvider } from "./auth/AuthContext";

import MusicPage from './MusicPage.tsx'
import Homepage from './Homepage.tsx'
import EntryPage from './EntryPage.tsx'
import LoginPage from './LoginPage.tsx'
import RegisterPage from './RegisterPage.tsx'
import ImpressumPage from './ImpressumPage.tsx'
import UserPage from './UserPage.tsx'
import Listpage from './ListPage.tsx';
import ListContentPage from './ListContentPage.tsx';
import UserContentPage from './UserContentPage.tsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/Login" element={<LoginPage />} />
          <Route path='/' element={<Homepage />} />
          <Route path="/MusicPage" element={<MusicPage />} />
          <Route path="/EntryPage/:type/:id" element={<EntryPage />} />
          <Route path='/Register' element={<RegisterPage />} />
          <Route path= "/Impressum" element={<ImpressumPage />} />
          <Route path="/UserPage/:id" element={<UserPage />} />
          <Route path="/Listpage" element={<Listpage />} />
          <Route path="/ListContentPage/:id" element={<ListContentPage/>} />
          <Route path="/UserContentPage/:id/:interaction" element={<UserContentPage/>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
