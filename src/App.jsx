import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { CatalogueProvider } from "./context/CatalogueContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import CataloguePage from "./pages/CataloguePage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import WhatsAppFloat from "./components/WhatsAppFloat.jsx";
import ChatWidget from "./components/ChatWidget.jsx";
import MobileActionBar from "./components/MobileActionBar.jsx";

export default function App() {
  return (
    <CatalogueProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/catalogue" element={<CataloguePage />} />
        <Route path="/catalogue.html" element={<Navigate to="/catalogue" replace />} />
        <Route path="/adminproductaddpage" element={<AdminPage />} />
        <Route path="/adminproductaddpage/*" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ChatWidget />
      <WhatsAppFloat />
      <MobileActionBar />
    </CatalogueProvider>
  );
}

