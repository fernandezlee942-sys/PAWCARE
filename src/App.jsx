import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './logic/toast.jsx';
import { AuthProvider } from './logic/auth.jsx';
import { PetsProvider } from './logic/pets.jsx';
import { ShopProvider } from './logic/shop.jsx';
import { BookingProvider } from './logic/booking.jsx';
import Home from './components/Home';
import Layanan from './components/Layanan';
import Vet from './components/Vet';
import Troli from './components/Troli';
import Account from './components/Account';
import Item from './components/Item';
import Admin from './components/Admin';
import Staff from './components/Staff';
import PanelVet from './components/PanelVet';
import Forbidden from './components/403';
import NotFound from './components/404';
import PopupAwal from './components/PopupAwal';
import { webImg } from './supabase.js';

/* Gulir ke elemen tujuan saat URL memakai hash (mis. /#produk, /vet#booking),
    dan kembali ke atas saat pindah halaman tanpa hash. */
function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function App() {

  /* Kursor beruang sekarang tinggal di bucket Storage "web"; CSS tidak
      bisa menyusun URL-nya, jadi URL-nya dipasang sekali di sini sebagai
      CSS custom property yang dipakai 4 stylesheet (cursor: var(--...)). */
  useEffect(() => {
    const bear = webImg('BearCursor.png');
    const bearHover = webImg('BearCursorInteraction.png');
    if (bear) document.documentElement.style.setProperty('--cursor-bear', `url("${bear}")`);
    if (bearHover) document.documentElement.style.setProperty('--cursor-bear-hover', `url("${bearHover}")`);
  }, []);

  return (
    <ToastProvider>
      <PopupAwal />
      <AuthProvider>
        <PetsProvider>
          <ShopProvider>
            <BookingProvider>
      <BrowserRouter>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/layanan" element={<Layanan />} />
          <Route path="/vet" element={<Vet />} />
          <Route path="/troli" element={<Troli />} />
          <Route path="/account" element={<Account />} />
          <Route path="/item/:id" element={<Item />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/staff" element={<Staff />} />
          <Route path="/panel-vet" element={<PanelVet />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
            </BookingProvider>
          </ShopProvider>
        </PetsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
