import { useState } from 'react';
import { PERIODS, STYLE_FEATURE_GROUPS, ALL_FEATURES } from '../data/styleFeatures.js';
import PeriodBadge from './PeriodBadge.jsx';

const PUNKT_LABELS = [
  'Genstand / type',
  'Materiale / mål',
  'Kontekst / placering',
  'Udgravningshistorie',
  'Bevaringstilstand',
  'Detaljeret beskrivelse',
  'Datering',
  'Funktion / hensigt',
];

export default function ResultPanel({ sculpture, selectedFeatures, selectedPeriod, onNext }) {
  const [showAnalysis, setShowAnalysis] = useState(false);

  const correct = sculpture.correctStyleFeatures;
  const truePositives = selectedFeatures.filter(f => correct.includes(f));
  const falsePositives = selectedFeatures.filter(f => !correct.includes(f));
  const falseNegatives = correct.filter(f => !selectedFeatures.includes(f));

  const periodCorrect = selectedPeriod === sculpture.period;
  const featureScore = truePositives.length;
  const featureTotal = correct.length;
  const scorePercent = featureTotal > 0 ? Math.round((featureScore / featureTotal) * 100) : 0;

  const getFeatureLabel = id => ALL_FEATURES.find(f => f.id === id)?.label || id;

  const grouped = STYLE_FEATURE_GROUPS.map(g => {
    const tp = g.features.filter(f => truePositives.includes(f.id));
    const fp = g.features.filter(f => falsePositives.includes(f.id));
    const fn = g.features.filter(f => falseNegatives.includes(f.id));
    return { ...g, tp, fp, fn };
  }).filter(g => g.tp.length + g.fp.length + g.fn.length > 0);

  return (
    <div className="result-panel">
      <div className="result-scores">
        <div className={`score-card ${periodCorrect ? 'score-correct' : 'score-wrong'}`}>
          <span className="score-icon">{periodCorrect ? '✓' : '✗'}</span>
          <div>
            <strong>Periode</strong>
            {periodCorrect
              ? <p>Korrekt: <em>{PERIODS.find(p => p.id === sculpture.period)?.label}</em></p>
              : <p>Du valgte: <em>{PERIODS.find(p => p.id === selectedPeriod)?.label || '—'}</em><br />
                  Rigtigt: <PeriodBadge periodId={sculpture.period} /></p>
            }
          </div>
        </div>

        <div className="score-card score-neutral">
          <span className="score-icon score-pct" style={{
            background: scorePercent >= 70 ? '#2a7a2a' : scorePercent >= 40 ? '#b07020' : '#8b2222',
          }}>{scorePercent}%</span>
          <div>
            <strong>Stiltræk</strong>
            <p>{featureScore} af {featureTotal} korrekte identificeret</p>
            {falsePositives.length > 0 && <p style={{ color: '#c00' }}>{falsePositives.length} forkerte valgt</p>}
          </div>
        </div>
      </div>

      <div className="result-features">
        {grouped.map(g => (
          <div key={g.id} className="result-group">
            <h4 style={{ color: g.color }}>{g.label}</h4>
            <ul>
              {g.tp.map(f => (
                <li key={f.id} className="feature-correct">✓ {f.label}</li>
              ))}
              {g.fn.map(f => (
                <li key={f.id} className="feature-missed">○ {f.label} <em>(du missede dette)</em></li>
              ))}
              {g.fp.map(f => (
                <li key={f.id} className="feature-wrong">✗ {f.label} <em>(ikke til stede)</em></li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="result-analysis">
        <button className="toggle-analysis-btn" onClick={() => setShowAnalysis(v => !v)}>
          {showAnalysis ? '▲' : '▼'} Vis fuld model-analyse
        </button>
        {showAnalysis && (
          <div className="analysis-grid">
            {Object.entries(sculpture.analysis).map(([key, val], i) => (
              <div key={key} className="analysis-item">
                <div className="analysis-nr">{i + 1}</div>
                <div>
                  <strong>{PUNKT_LABELS[i]}</strong>
                  <p>{val}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="next-btn" onClick={onNext}>Næste skulptur →</button>
    </div>
  );
}
