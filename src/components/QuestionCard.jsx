import React, { useState, useEffect } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { ChevronDown, ChevronUp, HelpCircle, BookOpen } from 'lucide-react';

export default function QuestionCard({ question, selectedChoice, onSelectChoice, theme }) {
  const isAnswered = Boolean(selectedChoice);
  const correctChoice = question['correct choice'];
  const [showExplanation, setShowExplanation] = useState(isAnswered);
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    if (isAnswered) setShowExplanation(true);
  }, [isAnswered, question.id]);

  const level = String(question.level || 'easy').toLowerCase();

  return (
    <article className="question-card">
      <div className="card-meta-row">
        <span className={`level-pill ${level}`}>{level}</span>
        <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
          {question.Classification}
        </span>
      </div>

      <h3 className="question-title">{question['Question Title']}</h3>

      {question['Code Block'] && question['Code Block'].trim() !== '' && (
        <div className="code-box">
          <Highlight
            theme={theme === 'dark' ? themes.vsDark : themes.github}
            code={question['Code Block']}
            language="python"
          >
            {({ style, tokens, getLineProps, getTokenProps }) => (
              <pre style={{ ...style, background: 'transparent', margin: 0 }}>
                {tokens.map((line, i) => (
                  <div key={i} {...getLineProps({ line })}>
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </div>
                ))}
              </pre>
            )}
          </Highlight>
        </div>
      )}

      <div className="choices-list">
        {question.choices.map((choiceObj) => {
          const [key, text] = Object.entries(choiceObj)[0];
          let statusClass = '';
          if (isAnswered) {
            if (key === correctChoice) statusClass = 'accept';
            else if (key === selectedChoice) statusClass = 'decline';
          }

          return (
            <button
              key={key}
              type="button"
              className={`choice-btn ${statusClass}`}
              onClick={() => {
                onSelectChoice(question.id, key);
                setShowExplanation(true);
              }}
            >
              <span className="choice-key">{key}</span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="neo-btn sm"
          onClick={() => setShowExplanation((prev) => !prev)}
        >
          <HelpCircle size={13} />
          <span>Explanation</span>
          {showExplanation ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>

        <button
          type="button"
          className="neo-btn sm"
          onClick={() => setShowSource((prev) => !prev)}
        >
          <BookOpen size={13} />
          <span>Source</span>
          {showSource ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {showExplanation && (
        <div className="reveal-panel">
          <strong>Explanation:</strong> {question['brief explanation']}
        </div>
      )}

      {showSource && (
        <div className="reveal-panel">
          <strong>Source:</strong> {question.source || 'Unspecified'}
        </div>
      )}
    </article>
  );
}
