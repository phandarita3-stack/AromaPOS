import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/translations';
import HomePage from './pages/HomePage';
import CustomerTrackPage from './pages/CustomerTrackPage';
import DriverPage from './pages/DriverPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/track/:orderId" element={<CustomerTrackPage />} />
          <Route path="/driver" element={<DriverPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}
