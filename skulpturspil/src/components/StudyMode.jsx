import { useState } from 'react';
import { sculptures } from '../data/sculptures.js';
import { PERIODS } from '../data/styleFeatures.js';
import PeriodBadge from './PeriodBadge.jsx';
import SculptureDetail from './SculptureDetail.jsx';

function SculptureCard({ sculpture, onClick }) {
  const [imgError, setImgError] = useState(false);

  return (
    <button className="sculpture-card" onClick={() => onClick(sculpture)}>
      <div className="card-img-wrap">
        {!imgError ? (
          <img
            src={sculpture.imageUrl}
            alt={sculpture.name}
            onError={() => setImgError(true)}
            loading="lazy"
            className="card-img"
          />
        ) : (
          <div className="card-img-placeholder">?</div>
        )}
      </div>
      <div className="card-body">
        <PeriodBadge periodId={sculpture.period} />
        <h3>{sculpture.name}</h3>
        <p className="card-dates">{sculpture.dates}</p>
        <p className="card-loc">{sculpture.currentLocation}</p>
      </div>
    </button>
  );
}

export default function StudyMode({ onBack, initialFilter }) {
  const [filterPeriod, setFilterPeriod] = useState(initialFilter || 'all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  if (selected) {
    return <SculptureDetail sculpture={selected} onBack={() => setSelected(null)} />;
  }

  const filtered = sculptures.filter(s => {
    const matchPeriod = filterPeriod === 'all' || s.period === filterPeriod;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      s.name.toLowerCase().includes(q) ||
      (s.alternativeNames || []).some(n => n.toLowerCase().includes(q)) ||
      s.dates.toLowerCase().includes(q);
    return matchPeriod && matchSearch;
  });

  return (
    <div className="study-mode">
      <div className="study-header">
        <button className="back-btn" onClick={onBack}>← Hjem</button>
        <h1>Alle skulpturer</h1>
      </div>

      <div className="study-filters">
        <input
          className="search-input"
          placeholder="Søg efter navn, dato..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="period-filter-row">
          <button
            className={`period-filter-btn ${filterPeriod === 'all' ? 'active' : ''}`}
            onClick={() => setFilterPeriod('all')}
          >
            Alle ({sculptures.length})
          </button>
          {PERIODS.map(p => (
            <button
              key={p.id}
              className={`period-filter-btn ${filterPeriod === p.id ? 'active' : ''}`}
              style={filterPeriod === p.id ? { background: p.color, color: '#fff', borderColor: p.color } : { borderColor: p.color, color: p.color }}
              onClick={() => setFilterPeriod(p.id)}
            >
              {p.label} ({sculptures.filter(s => s.period === p.id).length})
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p style={{ padding: '2rem', color: '#888' }}>Ingen skulpturer matcher din søgning.</p>
      ) : (
        <div className="sculpture-grid">
          {filtered.map(s => (
            <SculptureCard key={s.id} sculpture={s} onClick={setSelected} />
          ))}
        </div>
      )}
    </div>
  );
}
