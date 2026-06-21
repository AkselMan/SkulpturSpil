import { useState } from 'react';
import PeriodBadge from './PeriodBadge.jsx';
import { STYLE_FEATURE_GROUPS, ALL_FEATURES } from '../data/styleFeatures.js';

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

export default function SculptureDetail({ sculpture, onBack }) {
  const [imgError, setImgError] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);

  const featureLabels = (ALL_FEATURES.filter(f =>
    sculpture.correctStyleFeatures.includes(f.id)
  ));

  const grouped = STYLE_FEATURE_GROUPS.map(g => ({
    ...g,
    present: g.features.filter(f => sculpture.correctStyleFeatures.includes(f.id)),
  })).filter(g => g.present.length > 0);

  return (
    <div className="detail-page">
      <button className="back-btn" onClick={onBack}>← Tilbage til oversigt</button>

      <div className="detail-header">
        <div className="detail-img-wrap">
          {!imgError ? (
            <img
              src={sculpture.imageUrl}
              alt={sculpture.name}
              onError={() => setImgError(true)}
              className="detail-img"
            />
          ) : (
            <div className="img-placeholder">
              <span>Billede ikke tilgængeligt</span>
            </div>
          )}
        </div>
        <div className="detail-meta">
          <PeriodBadge periodId={sculpture.period} size="lg" />
          <h1>{sculpture.name}</h1>
          {sculpture.alternativeNames?.length > 0 && (
            <p className="alt-names">Også kaldet: {sculpture.alternativeNames.join(', ')}</p>
          )}
          <div className="meta-grid">
            <div><strong>Datering</strong><span>{sculpture.dates}</span></div>
            <div><strong>Materiale</strong><span>{sculpture.material}</span></div>
            {sculpture.dimensions && <div><strong>Mål</strong><span>{sculpture.dimensions}</span></div>}
            <div><strong>Nu i</strong><span>{sculpture.currentLocation}</span></div>
            {sculpture.foundLocation && <div><strong>Fundet i</strong><span>{sculpture.foundLocation}</span></div>}
          </div>
          {sculpture.funFacts && (
            <div className="fun-fact">
              <strong>Vidste du?</strong> {sculpture.funFacts}
            </div>
          )}
        </div>
      </div>

      <div className="detail-body">
        <section className="analysis-section">
          <h2>8-punkts model-analyse</h2>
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
        </section>

        <section className="features-section">
          <button
            className="toggle-features-btn"
            onClick={() => setShowFeatures(v => !v)}
          >
            {showFeatures ? '▲' : '▼'} Stiltræk ({sculpture.correctStyleFeatures.length})
          </button>
          {showFeatures && (
            <div className="feature-groups">
              {grouped.map(g => (
                <div key={g.id} className="feature-group">
                  <h4 style={{ color: g.color }}>{g.label}</h4>
                  <ul>
                    {g.present.map(f => (
                      <li key={f.id}>{f.label}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
