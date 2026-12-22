import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import DiscussionPage from './pages/DiscussionPage.jsx';
import LeadModal from './components/LeadModal.jsx';

export default function App() {
  const [showLeadModal, setShowLeadModal] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('discussion_lead');
    if (!saved) {
      setShowLeadModal(true);
    }
  }, []);

  return (
    <>
      {showLeadModal && <LeadModal onComplete={() => setShowLeadModal(false)} />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/discussion" element={<DiscussionPage />} />
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </>
  );
}
