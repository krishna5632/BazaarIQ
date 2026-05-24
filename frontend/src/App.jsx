import { useState } from 'react'
import axios from 'axios'
import { useEffect } from 'react'

import { Routes, Route } from "react-router-dom";
import PublicNavbar from './components/navbar/Navbar'
import Home from './pages/Home';
import { LocationProvider } from './context/LocationContext';
import LocationPopup from './components/LocationPopup';
import SearchPage
from "./pages/SearchPage";



function App() {




  return (
    <LocationProvider>
      <PublicNavbar />
      <LocationPopup />
      <Routes>
        
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<SearchPage />}/>

      </Routes>
    </LocationProvider>
  )
}

export default App
