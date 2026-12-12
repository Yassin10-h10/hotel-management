import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import './App.css';
import App from './App.jsx';
import Otp from './pages/auth/Otp.jsx';
import PasswordReset from './pages/auth/PasswordReset.jsx';
import Register from './pages/auth/Register.jsx';
import Reset from './pages/auth/Reset.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/auth/login" element={<App initialViewMode="login" />} />
        <Route path="/login" element={<App initialViewMode="login" />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/auth/otp" element={<Otp />} />
        <Route path="/verify-email" element={<Otp />} />
        <Route path="/auth/reset" element={<Reset />} />
        <Route path="/auth/reset/:token" element={<PasswordReset />} />
        <Route path="/reset-password/:token" element={<PasswordReset />} />
        <Route path="*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
