
import Home from './components/Home';
import Troli from './components/Troli';
import Vet from './components/Vet';
import Layanan from './components/Layanan';
import Account from './components/Account';


import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/troli" element={<Troli />} />
        <Route path="/vet" element={<Vet />} />
        <Route path="/layanan" element={<Layanan />} />
        <Route path="/account" element={<Account />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;