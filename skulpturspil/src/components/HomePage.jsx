import { sculptures } from '../data/sculptures.js';
import { PERIODS } from '../data/styleFeatures.js';

export default function HomePage({ onNavigate }) {
  const periodCounts = PERIODS.map(p => ({
    ...p,
    count: sculptures.filter(s => s.period === p.id).length,
  }));

  return (
    <div className="home-page">
      <div className="home-hero">
        <h1>SkulpturSpil</h1>
        <p className="home-subtitle">
          Øv dig i at analysere antikke skulpturer til eksamen i oldtidskundskab
        </p>
        <div className="home-stats">
          <span>{sculptures.length} skulpturer</span>
          <span>·</span>
          <span>{PERIODS.length} perioder</span>
          <span>·</span>
          <span>8-punkts analyse</span>
        </div>
      </div>

      <div className="home-modes" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
        <button className="mode-card mode-study" onClick={() => onNavigate('study')}>
          <div className="mode-icon">📖</div>
          <h2>Studietilstand</h2>
          <p>Gennemse alle skulpturer med fuld model-analyse, fakta og stiltræk synlige.</p>
          <span className="mode-cta">Åbn oversigt →</span>
        </button>

        <button className="mode-card mode-practice" onClick={() => onNavigate('practice')}>
          <div className="mode-icon">🎯</div>
          <h2>Øvelsestilstand</h2>
          <p>Se et billede, identificér stiltræk og periode – sammenlign med model-svaret.</p>
          <span className="mode-cta">Start øvelse →</span>
        </button>

        <button className="mode-card mode-timeguessr" onClick={() => onNavigate('timeguessr')}>
          <div className="mode-icon">⏳</div>
          <h2>TimeGuessr</h2>
          <p>GeoGuessr-stil: gæt årstallet for skulpturer på en tidslinje og se din score.</p>
          <span className="mode-cta" style={{ color: '#2a6b5a' }}>Spil nu →</span>
        </button>

        <button className="mode-card mode-columns" onClick={() => onNavigate('columns')}>
          <div className="mode-icon">🏛️</div>
          <h2>SøjleQuiz</h2>
          <p>Genkend de tre søjleordener – dorisk, ionisk og korinthisk – fra billeder af templer og kapitæler.</p>
          <span className="mode-cta" style={{ color: '#8B5014' }}>Start quiz →</span>
        </button>
      </div>

      <div className="home-periods">
        <h3>Perioder i pensum</h3>
        <div className="period-grid">
          {periodCounts.map(p => (
            <div
              key={p.id}
              className="period-chip"
              style={{ borderColor: p.color, color: p.color }}
              onClick={() => onNavigate('study', { filterPeriod: p.id })}
            >
              <strong>{p.label}</strong>
              <span>{p.dates}</span>
              <span className="period-count" style={{ background: p.color }}>{p.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="home-method">
        <h3>Analysemetoden (8 punkter)</h3>
        <div className="method-grid">
          {[
            ['1', 'Genstand', 'Rundskulptur, gavlskulptur eller reliefskulptur?'],
            ['2', 'Materiale / mål', 'Marmor, bronze, guld? Størrelse?'],
            ['3', 'Kontekst', 'Hvor stod den oprindeligt?'],
            ['4', 'Udgravning', 'Hvornår og hvor fundet?'],
            ['5', 'Bevaringstilstand', 'Hvad mangler? Farverester?'],
            ['6', 'Detaljeret beskrivelse', 'Holdning, ansigt, hår, muskler, draperi...'],
            ['7', 'Datering', 'Hvilken periode – og hvorfor?'],
            ['8', 'Funktion', 'Gravstatue, votivgave, propaganda...?'],
          ].map(([nr, title, desc]) => (
            <div key={nr} className="method-item">
              <span className="method-nr">{nr}</span>
              <div>
                <strong>{title}</strong>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
