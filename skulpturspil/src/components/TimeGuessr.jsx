import { useState, useEffect, useRef } from 'react';
import { sculptures } from '../data/sculptures.js';
import { PERIODS } from '../data/styleFeatures.js';
import PeriodBadge from './PeriodBadge.jsx';

// ── Data ──────────────────────────────────────────────────────────────────────

const SCULPTURE_YEARS = {
  'new-york-kouros': -585,
  'kleobis-biton': -580,
  'anavyssos-kouros': -530,
  'peploskore': -530,
  'kritiosdrengen': -480,
  'vognstyreren': -478,
  'tyrandraebergruppen': -477,
  'zeus-templet-olympia': -464,
  'zeus-artemision': -460,
  'doryforos': -445,
  'parthenon-frisen': -440,
  'eirene-pluto': -373,
  'antikythera-bronzen': -335,
  'knidiske-afrodite': -355,
  'apollo-belvedere': -330,
  'hermes-dionysos': -325,
  'hvilende-satyr': -370,
  'demosthenes': -280,
  'sovende-satyr': -220,
  'nike-samothrake': -195,
  'eros-sovende': -200,
  'farnese-hercules': -215,
  'venus-de-milo': -138,
  'dansende-faun': -100,
  'bokseren': -75,
  'belvedere-torsoen': -50,
  'laokoon': -40,
  'augustus-prima-porta': -20,
  'ara-pacis': -11,
  'marcia-furnilla': 90,
  'marcus-aurelius': 175,
  'septimius-severus': 200,
};

const MIN_YEAR = -700;
const MAX_YEAR = 420;
const SPAN = MAX_YEAR - MIN_YEAR;
const TOTAL_ROUNDS = 5;

function calcScore(error) {
  return Math.round(5000 * Math.exp(-Math.abs(error) / 150));
}

function getAccuracy(error) {
  const e = Math.abs(error);
  if (e <= 20)  return { label: 'Perfekt!',   stars: '★★★★★', color: '#1a8c1a', tier: 0 };
  if (e <= 60)  return { label: 'Meget tæt!', stars: '★★★★☆', color: '#4a9a1a', tier: 1 };
  if (e <= 130) return { label: 'Tæt!',        stars: '★★★☆☆', color: '#9a7a10', tier: 2 };
  if (e <= 280) return { label: 'Nogenlunde',  stars: '★★☆☆☆', color: '#b05010', tier: 3 };
  return          { label: 'Langt fra!',        stars: '★☆☆☆☆', color: '#8b1a1a', tier: 4 };
}

function formatYear(y) {
  if (y < 0)  return `${Math.abs(y)} f.Kr.`;
  if (y === 0) return 'år 0';
  return `${y} e.Kr.`;
}

function yearToPct(year) {
  return ((year - MIN_YEAR) / SPAN) * 100;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Sound effects ─────────────────────────────────────────────────────────────

function playRevealSound(tier) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const playNote = (freq, startTime, duration, gain = 0.18) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.connect(env);
      env.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      env.gain.setValueAtTime(0, startTime);
      env.gain.linearRampToValueAtTime(gain, startTime + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    };
    const now = ctx.currentTime;
    if (tier === 0)      [523, 659, 784, 1047].forEach((f, i) => playNote(f, now + i * 0.1, 0.5, 0.2));
    else if (tier === 1) { playNote(659, now, 0.4, 0.18); playNote(784, now + 0.15, 0.45, 0.18); }
    else if (tier === 2) { playNote(523, now, 0.35, 0.14); playNote(622, now + 0.18, 0.35, 0.12); }
    else if (tier === 3)   playNote(440, now, 0.25, 0.1);
  } catch (_) {}
}

// ── Animated counter ──────────────────────────────────────────────────────────

function useCountUp(target, running) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);
  useEffect(() => {
    if (!running) { setDisplay(0); return; }
    const start = Date.now();
    const duration = 1600;
    const tick = () => {
      const t = Math.min((Date.now() - start) / duration, 1);
      setDisplay(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, running]);
  return display;
}

// ── Mode select screen ────────────────────────────────────────────────────────

function ModeSelect({ onSelect, onBack }) {
  return (
    <div className="tg-mode-select">
      <button className="back-btn" style={{ alignSelf: 'flex-start' }} onClick={onBack}>← Hjem</button>
      <div className="tg-mode-hero">
        <h1 className="tg-mode-title">TimeGuessr</h1>
        <p className="tg-mode-sub">Placér skulpturen på tidslinjen – jo tættere jo flere point</p>
      </div>
      <div className="tg-mode-cards">
        <button className="tg-mode-card" onClick={() => onSelect('rounds')}>
          <div className="tg-mode-card-icon">🎯</div>
          <div className="tg-mode-card-name">5 Runder</div>
          <div className="tg-mode-card-desc">Spil 5 skulpturer og se din samlede score ud af 25 000 point</div>
        </button>
        <button className="tg-mode-card tg-mode-card-endless" onClick={() => onSelect('endless')}>
          <div className="tg-mode-card-icon">∞</div>
          <div className="tg-mode-card-name">Endless</div>
          <div className="tg-mode-card-desc">Spil alle {Object.keys(SCULPTURE_YEARS).length} skulpturer igennem i tilfældig rækkefølge – igen og igen</div>
        </button>
      </div>
    </div>
  );
}

// ── Timeline ──────────────────────────────────────────────────────────────────

function Timeline({ guessYear, correctYear, revealed }) {
  const guessPct   = yearToPct(guessYear);
  const correctPct = yearToPct(correctYear);
  const leftPct    = Math.min(guessPct, correctPct);
  const widthPct   = Math.abs(guessPct - correctPct);
  const axisTicks  = [-700, -600, -500, -400, -300, -200, -100, 0, 100, 200, 300, 400];

  return (
    <div className="tg-timeline-wrap">
      <div className="tg-period-bands">
        {PERIODS.map(p => {
          const s = p.id === 'arkaisk' ? -700 : p.id === 'strengKlassisk' ? -480 : p.id === 'hojKlassisk' ? -450 : p.id === 'senKlassisk' ? -400 : p.id === 'hellenistisk' ? -323 : -31;
          const e = p.id === 'arkaisk' ? -480 : p.id === 'strengKlassisk' ? -450 : p.id === 'hojKlassisk' ? -400 : p.id === 'senKlassisk' ? -323 : p.id === 'hellenistisk' ? -31 : 420;
          const left = yearToPct(s), width = yearToPct(e) - left;
          return (
            <div key={p.id} className="tg-period-band" style={{ left: `${left}%`, width: `${width}%`, background: p.color }} title={p.label}>
              <span className="tg-period-label">{p.label}</span>
            </div>
          );
        })}
      </div>

      {revealed && widthPct > 0.1 && (
        <div className="tg-gap-band" style={{ left: `${leftPct}%`, width: `${widthPct}%` }} />
      )}

      <div className="tg-marker tg-marker-guess" style={{ left: `${guessPct}%` }}>
        <div className="tg-marker-dot" />
        <div className="tg-marker-label">{formatYear(guessYear)}</div>
        <div className="tg-marker-tag">Dit gæt</div>
      </div>

      {revealed && (
        <div className="tg-marker tg-marker-correct" style={{ left: `${correctPct}%` }}>
          <div className="tg-marker-dot" />
          <div className="tg-marker-label">{formatYear(correctYear)}</div>
          <div className="tg-marker-tag">Korrekt</div>
        </div>
      )}

      {revealed && widthPct > 2 && (
        <div className="tg-gap-label" style={{ left: `${leftPct + widthPct / 2}%` }}>
          {Math.abs(guessYear - correctYear)} år fra
        </div>
      )}

      <div className="tg-axis">
        {axisTicks.map(y => (
          <div key={y} className="tg-tick" style={{ left: `${yearToPct(y)}%` }}>
            <span>{formatYear(y)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Inline result ─────────────────────────────────────────────────────────────

function InlineResult({ sculpture, guessYear, correctYear, onNext, nextLabel }) {
  const error = guessYear - correctYear;
  const score = calcScore(error);
  const acc   = getAccuracy(error);
  const scoreDisplay = useCountUp(score, true);

  useEffect(() => {
    const t = setTimeout(() => playRevealSound(acc.tier), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="tg-inline-result">
      <div className="tg-inline-identity">
        <PeriodBadge periodId={sculpture.period} />
        <div className="tg-inline-name">{sculpture.name}</div>
        <div className="tg-inline-dates">{sculpture.dates}</div>
        <div className="tg-inline-loc">{sculpture.currentLocation}</div>
      </div>
      <div className="tg-inline-score">
        <div className="tg-score-number" style={{ color: acc.color }}>
          {scoreDisplay.toLocaleString('da')}
        </div>
        <div className="tg-score-max">/ 5 000 point</div>
        <div className="tg-accuracy" style={{ color: acc.color }}>
          <span className="tg-stars">{acc.stars}</span>
          <span className="tg-acc-label">{acc.label}</span>
        </div>
        <div className="tg-error-years">{Math.abs(error)} år fra</div>
      </div>
      <div className="tg-inline-action">
        <button className="tg-next-btn" onClick={onNext}>{nextLabel}</button>
      </div>
    </div>
  );
}

// ── Analysis context ──────────────────────────────────────────────────────────

function AnalysisContext({ sculpture }) {
  const { punkt6, punkt7, punkt8 } = sculpture.analysis;
  return (
    <div className="tg-context">
      <div className="tg-context-header">Hvorfor denne periode?</div>
      <div className="tg-context-items">
        {[['punkt7', 'Datering', punkt7], ['punkt6', 'Detaljeret beskrivelse', punkt6], ['punkt8', 'Funktion', punkt8]].map(([key, label, text]) => (
          <div key={key} className="tg-context-item">
            <div className="tg-context-nr">{key.replace('punkt', '')}</div>
            <div className="tg-context-body">
              <strong>{label}</strong>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 5-round summary ───────────────────────────────────────────────────────────

function RoundsSummary({ rounds, onRestart, onBack }) {
  const total    = rounds.reduce((s, r) => s + r.score, 0);
  const maxTotal = TOTAL_ROUNDS * 5000;
  const pct      = Math.round((total / maxTotal) * 100);
  const totalDisplay = useCountUp(total, true);
  useEffect(() => {
    const tier = pct >= 90 ? 0 : pct >= 70 ? 1 : pct >= 50 ? 2 : pct >= 30 ? 3 : 4;
    const t = setTimeout(() => playRevealSound(tier), 400);
    return () => clearTimeout(t);
  }, []);
  const rank = pct >= 90 ? { label: 'Arkæologisk geni', color: '#1a8c1a' } :
               pct >= 70 ? { label: 'Ekspertanalytiker', color: '#4a9a1a' } :
               pct >= 50 ? { label: 'Kompetent studerende', color: '#9a7a10' } :
               pct >= 30 ? { label: 'Begynder', color: '#b05010' } :
                           { label: 'Tilbage til bøgerne!', color: '#8b1a1a' };
  return (
    <div className="tg-summary">
      <div className="tg-summary-hero">
        <div className="tg-total-score" style={{ color: rank.color }}>{totalDisplay.toLocaleString('da')}</div>
        <div className="tg-total-max">af {maxTotal.toLocaleString('da')} mulige point</div>
        <div className="tg-rank" style={{ background: rank.color }}>{rank.label}</div>
      </div>
      <div className="tg-summary-table">
        <div className="tg-summary-header">
          <span>Skulptur</span><span>Dit gæt</span><span>Korrekt</span><span>Fejl</span><span>Point</span>
        </div>
        {rounds.map((r, i) => {
          const acc = getAccuracy(r.error);
          return (
            <div key={i} className="tg-summary-row">
              <span className="tg-sum-name">{r.sculpture.name}</span>
              <span>{formatYear(r.guessYear)}</span>
              <span>{formatYear(r.correctYear)}</span>
              <span style={{ color: acc.color }}>{Math.abs(r.error)} år</span>
              <span className="tg-sum-score" style={{ color: acc.color }}>{r.score.toLocaleString('da')}</span>
            </div>
          );
        })}
      </div>
      <div className="tg-summary-actions">
        <button className="tg-restart-btn" onClick={onRestart}>Spil igen</button>
        <button className="back-btn" onClick={onBack}>← Hjem</button>
      </div>
    </div>
  );
}

// ── Endless summary ───────────────────────────────────────────────────────────

function EndlessSummary({ history, onRestart, onBack }) {
  const total   = history.reduce((s, r) => s + r.score, 0);
  const best    = Math.max(...history.map(r => r.score));
  const avg     = Math.round(total / history.length);
  const totalDisplay = useCountUp(total, true);

  useEffect(() => {
    const tier = avg >= 4000 ? 0 : avg >= 3000 ? 1 : avg >= 2000 ? 2 : avg >= 1000 ? 3 : 4;
    const t = setTimeout(() => playRevealSound(tier), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="tg-summary">
      <div className="tg-summary-hero">
        <div className="tg-total-score" style={{ color: '#2a6b5a' }}>{totalDisplay.toLocaleString('da')}</div>
        <div className="tg-total-max">point i alt over {history.length} skulpturer</div>
        <div className="tg-endless-stats">
          <div className="tg-endless-stat">
            <span className="tg-endless-stat-val">{avg.toLocaleString('da')}</span>
            <span className="tg-endless-stat-lbl">Gennemsnit</span>
          </div>
          <div className="tg-endless-stat">
            <span className="tg-endless-stat-val">{best.toLocaleString('da')}</span>
            <span className="tg-endless-stat-lbl">Bedste runde</span>
          </div>
          <div className="tg-endless-stat">
            <span className="tg-endless-stat-val">{history.length}</span>
            <span className="tg-endless-stat-lbl">Skulpturer</span>
          </div>
        </div>
      </div>

      <div className="tg-summary-table">
        <div className="tg-summary-header">
          <span>Skulptur</span><span>Dit gæt</span><span>Korrekt</span><span>Fejl</span><span>Point</span>
        </div>
        {[...history].reverse().map((r, i) => {
          const acc = getAccuracy(r.error);
          return (
            <div key={i} className="tg-summary-row">
              <span className="tg-sum-name">{r.sculpture.name}</span>
              <span>{formatYear(r.guessYear)}</span>
              <span>{formatYear(r.correctYear)}</span>
              <span style={{ color: acc.color }}>{Math.abs(r.error)} år</span>
              <span className="tg-sum-score" style={{ color: acc.color }}>{r.score.toLocaleString('da')}</span>
            </div>
          );
        })}
      </div>

      <div className="tg-summary-actions">
        <button className="tg-restart-btn" onClick={onRestart}>Spil igen</button>
        <button className="back-btn" onClick={onBack}>← Hjem</button>
      </div>
    </div>
  );
}

// ── Game board (shared by both modes) ────────────────────────────────────────

function GameBoard({ sculpture, correctYear, phase, guessYear, setGuessYear, onGuess, onNext, header, revealed }) {
  const [imgErr, setImgErr] = useState(false);
  useEffect(() => setImgErr(false), [sculpture.id]);
  const sliderPct = ((guessYear - MIN_YEAR) / SPAN) * 100;

  return (
    <>
      {header}

      <div className="tg-image-area">
        {!imgErr
          ? <img src={sculpture.imageUrl} alt="Hvilken skulptur er dette?" onError={() => setImgErr(true)} className="tg-sculpture-img" />
          : <div className="tg-img-ph">Billede ikke tilgængeligt</div>
        }
        {revealed && (
          <div className="tg-name-reveal">
            <PeriodBadge periodId={sculpture.period} />
            <span className="tg-name-reveal-text">{sculpture.name}</span>
          </div>
        )}
        {phase === 'suspense' && (
          <div className="tg-suspense-overlay"><div className="tg-suspense-spinner" /></div>
        )}
      </div>

      <div className="tg-timeline-section">
        <Timeline guessYear={guessYear} correctYear={correctYear} revealed={revealed} />
        {!revealed && (
          <div className="tg-slider-wrap">
            <div className="tg-year-bubble" style={{ left: `${sliderPct}%` }}>{formatYear(guessYear)}</div>
            <input type="range" className="tg-slider" min={MIN_YEAR} max={MAX_YEAR} step={5}
              value={guessYear} onChange={e => setGuessYear(Number(e.target.value))} />
            <div className="tg-slider-ends"><span>700 f.Kr.</span><span>400 e.Kr.</span></div>
          </div>
        )}
        {phase === 'guessing' && (
          <div className="tg-guess-area">
            <div className="tg-guess-year-display">{formatYear(guessYear)}</div>
            <button className="tg-guess-btn" onClick={onGuess}>Placér mit gæt</button>
          </div>
        )}
      </div>

      {revealed && (
        <>
          <InlineResult
            sculpture={sculpture}
            guessYear={guessYear}
            correctYear={correctYear}
            onNext={onNext.fn}
            nextLabel={onNext.label}
          />
          <AnalysisContext sculpture={sculpture} />
        </>
      )}
    </>
  );
}

// ── 5-round mode ──────────────────────────────────────────────────────────────

function RoundsMode({ validSculptures, onBack }) {
  const [queue, setQueue]         = useState(() => shuffle(validSculptures).slice(0, TOTAL_ROUNDS));
  const [round, setRound]         = useState(0);
  const [phase, setPhase]         = useState('guessing');
  const [guessYear, setGuessYear] = useState(-100);
  const [rounds, setRounds]       = useState([]);

  const sculpture   = queue[round];
  const correctYear = SCULPTURE_YEARS[sculpture.id];
  const isLast      = round === TOTAL_ROUNDS - 1;
  const revealed    = phase === 'revealed';

  function handleGuess() { setPhase('suspense'); setTimeout(() => setPhase('revealed'), 650); }

  function handleNext() {
    const error = guessYear - correctYear;
    const newRounds = [...rounds, { sculpture, guessYear, correctYear, error, score: calcScore(error) }];
    setRounds(newRounds);
    if (isLast) { setPhase('done'); }
    else { setRound(r => r + 1); setGuessYear(-100); setPhase('guessing'); }
  }

  function handleRestart() {
    setQueue(shuffle(validSculptures).slice(0, TOTAL_ROUNDS));
    setRound(0); setPhase('guessing'); setGuessYear(-100); setRounds([]);
  }

  if (phase === 'done') {
    return <RoundsSummary rounds={rounds} onRestart={handleRestart} onBack={onBack} />;
  }

  const header = (
    <div className="tg-header">
      <button className="back-btn" onClick={onBack}>← Hjem</button>
      <div className="tg-round-dots">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => {
          const done = i < round;
          const cur  = i === round;
          const sc   = rounds[i];
          return (
            <div key={i} className={`tg-dot ${cur ? 'tg-dot-cur' : ''} ${done ? 'tg-dot-done' : ''}`}
              title={sc ? `${sc.score} pt` : `Runde ${i + 1}`}>
              {done && sc
                ? <span style={{ fontSize: '0.6rem', fontWeight: 700 }}>{sc.score >= 5000 ? '5k' : `${(sc.score / 1000).toFixed(1)}k`}</span>
                : <span>{i + 1}</span>}
            </div>
          );
        })}
      </div>
      <span className="tg-round-label">Runde {round + 1} / {TOTAL_ROUNDS}</span>
    </div>
  );

  return (
    <GameBoard
      sculpture={sculpture}
      correctYear={correctYear}
      phase={phase}
      guessYear={guessYear}
      setGuessYear={setGuessYear}
      onGuess={handleGuess}
      onNext={{ fn: handleNext, label: isLast ? 'Se resultat →' : 'Næste →' }}
      header={header}
      revealed={revealed}
    />
  );
}

// ── Endless mode ──────────────────────────────────────────────────────────────

function EndlessMode({ validSculptures, onBack }) {
  const newQueue = () => shuffle(validSculptures);

  const [queue, setQueue]         = useState(newQueue);
  const [queueIdx, setQueueIdx]   = useState(0);
  const [lap, setLap]             = useState(1);
  const [phase, setPhase]         = useState('guessing');
  const [guessYear, setGuessYear] = useState(-100);
  const [history, setHistory]     = useState([]);
  const [done, setDone]           = useState(false);

  const sculpture   = queue[queueIdx];
  const correctYear = SCULPTURE_YEARS[sculpture.id];
  const totalScore  = history.reduce((s, r) => s + r.score, 0);
  const revealed    = phase === 'revealed';

  function handleGuess() { setPhase('suspense'); setTimeout(() => setPhase('revealed'), 650); }

  function handleNext() {
    const error = guessYear - correctYear;
    setHistory(h => [...h, { sculpture, guessYear, correctYear, error, score: calcScore(error) }]);

    const nextIdx = queueIdx + 1;
    if (nextIdx >= queue.length) {
      // Exhausted all sculptures – reshuffle and continue
      setQueue(newQueue());
      setQueueIdx(0);
      setLap(l => l + 1);
    } else {
      setQueueIdx(nextIdx);
    }
    setGuessYear(-100);
    setPhase('guessing');
  }

  function handleStop() { setDone(true); }

  function handleRestart() {
    setQueue(newQueue()); setQueueIdx(0); setLap(1);
    setPhase('guessing'); setGuessYear(-100); setHistory([]); setDone(false);
  }

  if (done) {
    return <EndlessSummary history={history} onRestart={handleRestart} onBack={onBack} />;
  }

  const progress = queueIdx + 1;
  const total    = validSculptures.length;

  const header = (
    <div className="tg-header tg-header-endless">
      <button className="back-btn" onClick={onBack}>← Hjem</button>

      <div className="tg-endless-header-center">
        {/* Progress bar through current lap */}
        <div className="tg-endless-progress-wrap">
          <div className="tg-endless-progress-bar" style={{ width: `${(progress / total) * 100}%` }} />
        </div>
        <div className="tg-endless-progress-label">
          {progress} / {total} skulpturer{lap > 1 ? ` · omgang ${lap}` : ''}
        </div>
      </div>

      <div className="tg-endless-score-chip">
        {totalScore.toLocaleString('da')} pt
      </div>

      <button className="tg-stop-btn" onClick={handleStop}>Stop</button>
    </div>
  );

  return (
    <GameBoard
      sculpture={sculpture}
      correctYear={correctYear}
      phase={phase}
      guessYear={guessYear}
      setGuessYear={setGuessYear}
      onGuess={handleGuess}
      onNext={{ fn: handleNext, label: 'Næste →' }}
      header={header}
      revealed={revealed}
    />
  );
}

// ── Root component ────────────────────────────────────────────────────────────

export default function TimeGuessr({ onBack }) {
  const validSculptures = sculptures.filter(s => SCULPTURE_YEARS[s.id] !== undefined);
  const [mode, setMode] = useState(null); // null | 'rounds' | 'endless'

  if (!mode) return <ModeSelect onSelect={setMode} onBack={onBack} />;

  if (mode === 'rounds') {
    return (
      <div className="tg-game">
        <RoundsMode validSculptures={validSculptures} onBack={() => setMode(null)} />
      </div>
    );
  }

  return (
    <div className="tg-game">
      <EndlessMode validSculptures={validSculptures} onBack={() => setMode(null)} />
    </div>
  );
}
