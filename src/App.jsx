import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import DiscussionPage from './pages/DiscussionPage.jsx';
import LeadModal from './components/LeadModal.jsx';

export default function App() {
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('discussion_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('discussion_theme', theme);
  }, [theme]);

  useEffect(() => {
    const saved = localStorage.getItem('discussion_lead');
    if (!saved) {
      setShowLeadModal(true);
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <>
      {showLeadModal && <LeadModal onComplete={() => setShowLeadModal(false)} />}
      <Routes>
        <Route path="/" element={<LandingPage theme={theme} onToggleTheme={toggleTheme} />} />
        <Route path="/discussion" element={<DiscussionPage theme={theme} onToggleTheme={toggleTheme} />} />
        <Route path="*" element={<LandingPage theme={theme} onToggleTheme={toggleTheme} />} />
      </Routes>
    </>
  );
}
