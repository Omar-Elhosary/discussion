import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MessageCircle, Sun, Moon } from 'lucide-react';
import sessions from '../../data/sessions.json';
import config from '../../data/config.json';

export default function LandingPage({ theme, onToggleTheme }) {
  const whatsappUrl = config.whatsappUrl;

  return (
    <div>
      <header className="navbar">
        <div className="nav-left">
          <Link to="/" className="brand-link">
            <span className="brand-square" />
            <span>{config.brandName}</span>
          </Link>
          <nav className="nav-links">
            <a href="#sessions" className="nav-text-link">Sessions</a>
            <a href="#contact" className="nav-text-link">Contact</a>
            <Link to="/discussion" className="nav-text-link">Discussions</Link>
          </nav>
        </div>

        <div className="nav-right">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label="Toggle light/dark theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="neo-btn lime sm">
            <span>Join Us</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </header>

      {/* Page 1: Promotion Hero matching reference image layout */}
      <section className="hero-section">
        <div className="hero-left">
          <div className="status-eyebrow">Programming Discussions</div>
          <h1 className="hero-title">
            LEARN.<br />
            <span className="accent-lime">COMPETE.</span><br />
            <span className="accent-salmon">WIN.</span>
          </h1>
          <p className="hero-sub">
            Practical Sessions designed with passion to let you master Programming Zero.
          </p>
          <div className="hero-actions">
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="neo-btn lime">
              <MessageCircle size={16} />
              <span>Join Us on WhatsApp</span>
            </a>
            <Link to="/discussion" className="neo-btn">
              <span>Browse Questions</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Reference-style tilted schema diagram card */}
        <div className="hero-visual">
          <div className="tilted-card-frame">
            <div className="schema-grid">
              <div className="schema-table">
                <div className="schema-table-head">sessions</div>
                <div className="schema-row">
                  <span>id</span>
                  <span className="schema-type">integer</span>
                </div>
                <div className="schema-row">
                  <span>course_id</span>
                  <span className="schema-type">integer</span>
                </div>
                <div className="schema-row">
                  <span>teacher_id</span>
                  <span className="schema-type">integer</span>
                </div>
                <div className="schema-row">
                  <span>room_id</span>
                  <span className="schema-type">integer</span>
                </div>
                <div className="schema-row">
                  <span>session_type</span>
                  <span className="schema-type">text</span>
                </div>
              </div>

              <div className="schema-detail">
                <div>
                  <strong>id</strong> <span style={{ color: '#C27803' }}>integer</span>
                </div>
                <div className="schema-badges">
                  <span className="schema-badge">PRIMARY</span>
                  <span className="schema-badge green">INCREMENT</span>
                </div>
                <div style={{ fontSize: 11, color: '#6B7280' }}>
                  DEFAULT: (Unset)<br />
                  COMMENT: Session ID
                </div>
              </div>
            </div>
            <div className="card-owner-pill">OMAR ZAKY</div>
          </div>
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
            <span>Contact Me</span>
          </a>
          <a href="https://www.linkedin.com/in/omar-elhosary/" target="_blank" rel="noreferrer" className="neo-btn blue">
            <MessageCircle size={16} />
            <span>Linkedin</span>
          </a>
        </div>
      </section>
    </div>
  );
}
