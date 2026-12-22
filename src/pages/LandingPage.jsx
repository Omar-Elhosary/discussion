import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MessageCircle } from 'lucide-react';
import sessions from '../../data/sessions.json';
import config from '../../data/config.json';

export default function LandingPage() {
  const whatsappUrl = config.whatsappUrl;

  return (
    <div>
      {/* Minimal Header */}
      <header className="navbar">
        <div className="nav-left">
          <Link to="/" className="brand-link">
            <span className="brand-square" />
            <span>{config.brandName}</span>
          </Link>
          <nav className="nav-links">
            <a href="#sessions" className="nav-text-link">Sessions</a>
            <a href="#contact" className="nav-text-link">Contact</a>
            <Link to="/discussion" className="nav-text-link">Practice App</Link>
          </nav>
        </div>

        <div className="nav-right">
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="neo-btn lime sm">
            <span>Join Us</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </header>

      {/* Page 1: Promotion Hero */}
      <section className="hero-section">
        <div className="status-eyebrow">{config.signature}</div>
        <h1 className="hero-title">
          LEARN. DEBATE.<br />
          <span className="lime-underline">SHIP.</span>
        </h1>
        <p className="hero-sub">
          Practical, peer-to-peer engineering sessions and interactive exam revisions designed to help you master Python, SQL, and problem-solving fast.
        </p>
        <div className="hero-actions">
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="neo-btn lime">
            <MessageCircle size={16} />
            <span>Join Us on WhatsApp</span>
          </a>
          <Link to="/discussion" className="neo-btn">
            <span>Open Question Bank</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Page 2: Previous Sessions */}
      <section id="sessions" className="landing-section">
        <div className="section-header">
          <h2 className="section-title">Previous Sessions</h2>
          <p className="section-sub">
            Click any session card to grab the recording or reserve your spot via WhatsApp.
          </p>
        </div>

        <div className="sessions-grid">
          {sessions.map((s) => (
            <a
              key={s.id}
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="session-card"
            >
              <div className={`card-accent-bar ${s.accent || 'lime'}`} />
              <img
                src={s.videoPreview}
                alt={s.sessionTitle}
                className="session-thumb"
                loading="lazy"
              />
              <div className="session-body">
                <div className="session-date">{s.date}</div>
                <h3 className="session-title">{s.sessionTitle}</h3>
                <p className="session-covered">{s.whatWeCovered}</p>
                <div className="session-footer">
                  <span className="price-tag">
                    {s.price === 0 ? 'Free' : `${s.price} EGP`}
                  </span>
                  <span className="neo-btn lime sm">
                    <span>{s.ctaLabel}</span>
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Page 3: Contact & Join */}
      <section id="contact" className="landing-section">
        <div className="contact-box">
          <div className="contact-signature">{config.signature}</div>
          <h2>Ready to Level Up?</h2>
          <p>
            Join our community directly on WhatsApp to get notified about upcoming free sessions, live deep revisions, and exclusive study materials.
          </p>
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="neo-btn lime">
            <MessageCircle size={16} />
            <span>Join Us Now</span>
          </a>
        </div>
      </section>
    </div>
  );
}
