import { useState, useMemo } from 'react';
import { sculptures } from '../data/sculptures.js';
import { STYLE_FEATURE_GROUPS, PERIODS } from '../data/styleFeatures.js';
import PeriodBadge from './PeriodBadge.jsx';
import ResultPanel from './ResultPanel.jsx';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function PracticeMode({ onBack }) {
  const [queue, setQueue] = useState(() => shuffle(sculptures));
  const [idx, setIdx] = useState(0);
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries(STYLE_FEATURE_GROUPS.map(g => [g.id, true]))
  );

  const sculpture = queue[idx % queue.length];

  function toggleFeature(id) {
    setSelectedFeatures(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  }

  function toggleGroup(id) {
    setOpenGroups(prev => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSubmit() {
    if (!selectedPeriod) return;
    setSubmitted(true);
  }

  function handleNext() {
    setIdx(i => i + 1);
    setSelectedFeatures([]);
    setSelectedPeriod('');
    setSubmitted(false);
    setImgError(false);
  }

  const progress = `Skulptur ${(idx % queue.length) + 1} af ${queue.length}`;

  return (
    <div className="practice-mode">
      <div className="practice-header">
        <button className="back-btn" onClick={onBack}>← Hjem</button>
        <span className="progress-label">{progress}</span>
        <button className="reshuffle-btn" onClick={() => { setQueue(shuffle(sculptures)); setIdx(0); setSelectedFeatures([]); setSelectedPeriod(''); setSubmitted(false); }}>
          Bland igen
        </button>
      </div>

      <div className="practice-layout">
        <div className="practice-image-col">
          <div className="practice-img-wrap">
            {!imgError ? (
              <img
                src={sculpture.imageUrl}
                alt="Hvilken skulptur er dette?"
                onError={() => setImgError(true)}
                className="practice-img"
              />
            ) : (
              <div className="img-placeholder">
                <p>Billede ikke tilgængeligt</p>
                <p style={{ fontSize: '0.85rem', color: '#888' }}>{sculpture.name}</p>
              </div>
            )}
          </div>
          {submitted && (
            <div className="practice-name-reveal">
              <PeriodBadge periodId={sculpture.period} size="lg" />
              <h2>{sculpture.name}</h2>
              <p>{sculpture.dates} · {sculpture.material}</p>
              <p>{sculpture.currentLocation}</p>
            </div>
          )}
        </div>

        <div className="practice-quiz-col">
          {!submitted ? (
            <>
              <div className="quiz-section">
                <h3>1. Hvilke stiltræk kan du se?</h3>
                <p className="quiz-hint">Kryds alle af som du mener passer til denne skulptur</p>
                <div className="feature-checklist">
                  {STYLE_FEATURE_GROUPS.map(group => (
                    <div key={group.id} className="checklist-group">
                      <button
                        className="group-toggle"
                        onClick={() => toggleGroup(group.id)}
                        style={{ color: group.color }}
                      >
                        {openGroups[group.id] ? '▼' : '▶'} {group.label}
                      </button>
                      {openGroups[group.id] && (
                        <div className="group-features">
                          {group.features.map(f => (
                            <label key={f.id} className={`feature-label ${selectedFeatures.includes(f.id) ? 'checked' : ''}`}>
                              <input
                                type="checkbox"
                                checked={selectedFeatures.includes(f.id)}
                                onChange={() => toggleFeature(f.id)}
                              />
                              <span>{f.label}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="quiz-section">
                <h3>2. Hvilken periode er skulpturen fra?</h3>
                <div className="period-radio-group">
                  {PERIODS.map(p => (
                    <label
                      key={p.id}
                      className={`period-radio ${selectedPeriod === p.id ? 'selected' : ''}`}
                      style={selectedPeriod === p.id ? { background: p.color, color: '#fff', borderColor: p.color } : { borderColor: p.color, color: p.color }}
                    >
                      <input
                        type="radio"
                        name="period"
                        value={p.id}
                        checked={selectedPeriod === p.id}
                        onChange={() => setSelectedPeriod(p.id)}
                      />
                      <div>
                        <strong>{p.label}</strong>
                        <span>{p.dates}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                className="submit-btn"
                disabled={!selectedPeriod}
                onClick={handleSubmit}
              >
                Tjek svar
              </button>
            </>
          ) : (
            <ResultPanel
              sculpture={sculpture}
              selectedFeatures={selectedFeatures}
              selectedPeriod={selectedPeriod}
              onNext={handleNext}
            />
          )}
        </div>
      </div>
    </div>
  );
}
