import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './utils/ThemeContext';

// Components
import Layout from './components/Layout';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import BookSearch from './pages/BookSearch';
import BookDetail from './pages/BookDetail';
import RecommendationPage from './pages/RecommendationPage';
import Analytics from './pages/Analytics';
import AdminUpload from './pages/AdminUpload';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/search" element={<BookSearch />} />
            <Route path="/book/:id" element={<BookDetail />} />
            <Route path="/recommend" element={<RecommendationPage />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/admin" element={<AdminUpload />} />
            {/* Adding placeholders for History and Favorites pages as required but no DB to backing them */}
            <Route path="/favorites" element={<div className="p-8 text-center text-xl">Favorites (Not Implemented - No DB Required)</div>} />
            <Route path="/history" element={<div className="p-8 text-center text-xl">History (Not Implemented - No DB Required)</div>} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
