import React, { useState } from 'react';

export default function LeadModal({ onComplete }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter both your name and phone number.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() })
      });
    } catch {
      // Continue gracefully even when offline
    }

    localStorage.setItem(
      'discussion_lead',
      JSON.stringify({ name: name.trim(), phone: phone.trim(), savedAt: Date.now() })
    );
    setSubmitting(false);
    onComplete();
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2>Welcome to Discussion</h2>
        <p>Enter your name and WhatsApp number once to unlock sessions and practice questions.</p>

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="lead-name">Full Name</label>
            <input
              id="lead-name"
              type="text"
              placeholder="e.g. Omar Zaky"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="lead-phone">Phone / WhatsApp Number</label>
            <input
              id="lead-phone"
              type="tel"
              placeholder="e.g. 010xxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          {error && <p style={{ color: 'var(--decline)', marginBottom: 12 }}>{error}</p>}

          <button type="submit" className="neo-btn lime" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Saving...' : 'Enter Discussion'}
          </button>
        </form>
      </div>
    </div>
  );
}
