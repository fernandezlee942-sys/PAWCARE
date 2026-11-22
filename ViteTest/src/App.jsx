import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Layanan from './components/Layanan';
import Vet from './components/Vet';
import Troli from './components/Troli';
import Account from './components/Account';

import React from 'react';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/layanan" element={<Layanan />} />
        <Route path="/vet" element={<Vet />} />
        <Route path="/troli" element={<Troli />} />
        <Route path="/account" element={<Account />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;