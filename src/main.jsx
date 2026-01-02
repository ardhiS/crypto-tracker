import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import './App.css';
import App from './App.jsx';
import CoinDetail from './components/CoinDetail.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<App />} />
        <Route path='/coin/:coinId' element={<CoinDetail />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
