import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Translator from './pages/Translator';
import StringGenerator from './pages/StringGenerator';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Default Route: Translator */}
          <Route index element={<Translator />} />
          
          {/* Random String Generator Route */}
          <Route path="random" element={<StringGenerator />} />
          
          {/* Catch-all: Redirect to translator */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
