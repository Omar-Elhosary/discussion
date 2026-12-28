import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, List, Square, Menu, X, ArrowRight, ExternalLink, Sun, Moon } from 'lucide-react';
import rawQuestions from '../../data/questions.json';
import config from '../../data/config.json';
import QuestionCard from '../components/QuestionCard.jsx';

const STORAGE_KEY = 'discussion_progress_v3';

function makeId(q, idx) {
  return `${q.source || 'src'}-${q.Classification || 'topic'}-${idx}`;
}

export default function DiscussionPage({ theme, onToggleTheme }) {
  const questions = useMemo(
    () => rawQuestions.map((q, idx) => ({ ...q, id: makeId(q, idx) })),
    []
  );

  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [viewMode, setViewMode] = useState('list');
  const [selectedFilter, setSelectedFilter] = useState(() =>
    questions.length > 0 ? { type: 'topic', value: questions[0].Classification } : null
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Force scrolling list mode on phone screens (<= 768px)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => {
      if (mq.matches) setViewMode('list');
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const { topics, exams } = useMemo(() => {
    const tMap = new Map();
    const eMap = new Map();
    const eHasIncluded = new Map();

    for (const q of questions) {
      const isTopicExcluded = q.topic_excluded === true;
      const isExamExcluded = q.exam_excluded === true;

      if (q.Classification && !isTopicExcluded) {
        tMap.set(q.Classification, (tMap.get(q.Classification) || 0) + 1);
      }

      if (q.source) {
        if (!isExamExcluded) {
          eMap.set(q.source, (eMap.get(q.source) || 0) + 1);
          eHasIncluded.set(q.source, true);
        }
      }
    }

    return {
      topics: Array.from(tMap.entries()).map(([name, count]) => ({ name, count })),
      exams: Array.from(eMap.entries())
        .filter(([name]) => eHasIncluded.get(name) === true)
        .map(([name, count]) => ({ name, count }))
    };
  }, [questions]);

  useEffect(() => {
    if (selectedFilter) return;
    if (topics.length > 0) {
      setSelectedFilter({ type: 'topic', value: topics[0].name });
    } else if (exams.length > 0) {
      setSelectedFilter({ type: 'exam', value: exams[0].name });
    }
  }, [topics, exams, selectedFilter]);

  const filtered = useMemo(() => {
    if (!selectedFilter) {
      return questions.filter((q) => q.topic_excluded !== true);
    }
    if (selectedFilter.type === 'topic') {
      return questions.filter(
        (q) => q.Classification === selectedFilter.value && q.topic_excluded !== true
      );
    }
    return questions.filter(
      (q) => q.source === selectedFilter.value && q.exam_excluded !== true
    );
  }, [questions, selectedFilter]);

  useEffect(() => {
    setCardIndex(0);
  }, [selectedFilter]);

  const solvedCount = useMemo(
    () => Object.values(progress).filter(Boolean).length,
    [progress]
  );

  const handleSelectChoice = (questionId, key) => {
    setProgress((prev) => ({ ...prev, [questionId]: key }));
  };

  const handleReset = () => {
    setProgress({});
  };

  const currentCard = filtered[cardIndex] || null;
  const isCurrentAnswered = currentCard ? Boolean(progress[currentCard.id]) : false;

  return (
    <div>
      <header className="navbar">
        <div className="nav-left">
          <Link to="/" className="brand-link">
            <span className="brand-square" />
            <span>{config.brandName}</span>
          </Link>
        </div>

        <div className="nav-right">
          {/* Hidden automatically on phones (<= 768px) via CSS */}
          <div className="counter-box" title="Solved questions">
            <span>Solved: {solvedCount}</span>
            <button type="button" className="icon-btn" onClick={handleReset} aria-label="Reset counter">
              <RotateCcw size={13} />
            </button>
          </div>

          {/* Hidden automatically on phones (<= 768px) via CSS */}
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List size={15} />
            </button>
            <div className="view-divider" />
            <button
              type="button"
              className={viewMode === 'card' ? 'active' : ''}
              onClick={() => setViewMode('card')}
              aria-label="Card view"
            >
              <Square size={14} />
            </button>
          </div>

          {/* Always visible on desktop & mobile */}
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label="Toggle light/dark theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <a href={config.whatsappUrl} target="_blank" rel="noreferrer" className="neo-btn lime sm">
            <span>Join Us</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </header>

      <div className="discussion-layout">
        <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="sidebar-section">
            <div className="sidebar-heading">Topics</div>
            <ul className="sidebar-list">
              {topics.map((t) => (
                <li key={t.name}>
                  <button
                    type="button"
                    className={`sidebar-btn ${
                      selectedFilter?.type === 'topic' && selectedFilter?.value === t.name
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => {
                      setSelectedFilter({ type: 'topic', value: t.name });
                      setMobileMenuOpen(false);
                    }}
                  >
                    <span>{t.name}</span>
                    <span>{t.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-heading">Exams</div>
            <ul className="sidebar-list">
              {exams.map((e) => (
                <li key={e.name}>
                  <button
                    type="button"
                    className={`sidebar-btn ${
                      selectedFilter?.type === 'exam' && selectedFilter?.value === e.name
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => {
                      setSelectedFilter({ type: 'exam', value: e.name });
                      setMobileMenuOpen(false);
                    }}
                  >
                    <span>{e.name}</span>
                    <span>{e.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <main className="questions-main">
          <div className="mobile-filter-bar">
            <strong style={{ fontFamily: 'var(--font-heading)', textTransform: 'uppercase' }}>
              {selectedFilter?.value || 'Questions'}
            </strong>
            <button
              type="button"
              className="neo-btn sm"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={14} /> : <Menu size={14} />}
              <span>Topics & Exams</span>
            </button>
          </div>

          {viewMode === 'list' ? (
            <div className="questions-stack">
              {filtered.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  selectedChoice={progress[q.id]}
                  onSelectChoice={handleSelectChoice}
                  theme={theme}
                />
              ))}
            </div>
          ) : (
            <div>
              {currentCard && (
                <QuestionCard
                  key={currentCard.id}
                  question={currentCard}
                  selectedChoice={progress[currentCard.id]}
                  onSelectChoice={handleSelectChoice}
                  theme={theme}
                />
              )}

              <div className="pagination-bar">
                <div className="page-dots">
                  {filtered.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      className={`page-dot ${idx === cardIndex ? 'active' : ''} ${
                        progress[q.id] ? 'done' : ''
                      }`}
                      onClick={() => setCardIndex(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                {isCurrentAnswered && cardIndex < filtered.length - 1 && (
                  <button
                    type="button"
                    className="neo-btn lime sm"
                    onClick={() => setCardIndex((i) => i + 1)}
                  >
                    <span>Next</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
