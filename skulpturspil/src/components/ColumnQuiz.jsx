import { useState, useEffect } from 'react';
import { ORDERS, COLUMN_EXAMPLES } from '../data/columns.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function playSound(correct) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    const playNote = (freq, t, dur, gain = 0.15) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.connect(env); env.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(gain, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.start(t); osc.stop(t + dur + 0.05);
    };
    if (correct) {
      playNote(659, now, 0.3); playNote(784, now + 0.12, 0.35);
    } else {
      playNote(330, now, 0.2, 0.12); playNote(294, now + 0.15, 0.3, 0.1);
    }
  } catch (_) {}
}

// ── Order reference panel ──────────────────────────────────────────────────────

function OrderReference() {
  return (
    <div className="cq-reference">
      {ORDERS.map(o => (
        <div key={o.id} className="cq-ref-card" style={{ borderColor: o.color }}>
          <div className="cq-ref-header" style={{ background: o.color }}>
            <span className="cq-ref-name">{o.name}</span>
            <span className="cq-ref-motto">{o.motto}</span>
          </div>
          <ul className="cq-ref-features">
            {o.features.map(f => (
              <li key={f.id}>{f.label}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ColumnQuiz({ onBack }) {
  const [queue, setQueue]     = useState(() => shuffle(COLUMN_EXAMPLES));
  const [idx, setIdx]         = useState(0);
  const [selected, setSelected] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showRef, setShowRef]   = useState(false);
  const [imgErr, setImgErr]     = useState(false);
  const [correct, setCorrect]   = useState(0);
  const [total, setTotal]       = useState(0);
  const [streak, setStreak]     = useState(0);
  const [lap, setLap]           = useState(1);

  const example    = queue[idx];
  const answered   = selected !== null;
  const isCorrect  = selected === example?.order;
  const correctOrder = ORDERS.find(o => o.id === example?.order);
  const progress   = idx + 1;
  const queueLen   = COLUMN_EXAMPLES.length;

  useEffect(() => { setImgErr(false); setShowHint(false); }, [idx]);

  function handleAnswer(orderId) {
    if (answered) return;
    setSelected(orderId);
    const ok = orderId === example.order;
    setTotal(t => t + 1);
    if (ok) { setCorrect(c => c + 1); setStreak(s => s + 1); }
    else { setStreak(0); }
    setTimeout(() => playSound(ok), 120);
  }

  function handleNext() {
    const nextIdx = idx + 1;
    if (nextIdx >= queue.length) {
      setQueue(shuffle(COLUMN_EXAMPLES));
      setIdx(0);
      setLap(l => l + 1);
    } else {
      setIdx(nextIdx);
    }
    setSelected(null);
  }

  if (!example) return null;

  const pct = total > 0 ? Math.round((correct / total) * 100) : null;

  return (
    <div className="cq-game">
      {/* ── Header ── */}
      <div className="cq-header">
        <button className="back-btn" onClick={onBack}>← Hjem</button>

        <div className="cq-progress-wrap">
          <div className="cq-progress-bar" style={{ width: `${(progress / queueLen) * 100}%` }} />
        </div>
        <span className="cq-progress-label">
          {progress}/{queueLen}{lap > 1 ? ` · omgang ${lap}` : ''}
        </span>

        <div className="cq-score-chips">
          {streak >= 3 && (
            <div className="cq-streak-chip">{streak} i træk!</div>
          )}
          {total > 0 && (
            <div className="cq-score-chip">
              {correct}/{total} {pct !== null ? `(${pct}%)` : ''}
            </div>
          )}
        </div>

        <button
          className={`cq-ref-toggle ${showRef ? 'active' : ''}`}
          onClick={() => setShowRef(v => !v)}
        >
          {showRef ? 'Skjul reference' : 'Vis reference'}
        </button>
      </div>

      {/* ── Reference ── */}
      {showRef && <OrderReference />}

      {/* ── Image ── */}
      <div className={`cq-image-area ${answered ? (isCorrect ? 'cq-img-correct' : 'cq-img-wrong') : ''}`}>
        {!imgErr
          ? <img
              key={example.id}
              src={example.imageUrl}
              alt={example.building}
              onError={() => setImgErr(true)}
              className="cq-img"
            />
          : <div className="cq-img-ph">Billede ikke tilgængeligt</div>
        }

        {/* Building name revealed after answer */}
        {answered && (
          <div className="cq-img-caption" style={{ background: `linear-gradient(transparent, rgba(0,0,0,0.82))` }}>
            <strong>{example.building}</strong>
            {example.location && <span>, {example.location}</span>}
            {example.date && <span> · {example.date}</span>}
          </div>
        )}

        {/* Verdict badge */}
        {answered && (
          <div className={`cq-verdict-badge ${isCorrect ? 'cq-verdict-correct' : 'cq-verdict-wrong'}`}>
            {isCorrect ? '✓' : '✗'}
          </div>
        )}
      </div>

      {/* ── Question / answer area ── */}
      {!answered ? (
        <div className="cq-question">
          <p className="cq-question-text">Hvilken søjleorden er dette?</p>

          {showHint
            ? <p className="cq-hint-text">{example.hint}</p>
            : <button className="cq-hint-btn" onClick={() => setShowHint(true)}>Vis tip</button>
          }

          <div className="cq-order-btns">
            {ORDERS.map(o => (
              <button
                key={o.id}
                className="cq-order-btn"
                style={{ '--order-color': o.color }}
                onClick={() => handleAnswer(o.id)}
              >
                <span className="cq-order-btn-name">{o.name}</span>
                <span className="cq-order-btn-sub">{o.motto}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className={`cq-result ${isCorrect ? 'cq-result-correct' : 'cq-result-wrong'}`}>
          {/* Verdict */}
          <div className="cq-result-verdict">
            {isCorrect
              ? <><span className="cq-verdict-icon">✓</span> Korrekt – {correctOrder.name}</>
              : <><span className="cq-verdict-icon">✗</span> Det var {correctOrder.name}</>
            }
          </div>

          {/* Explanation for this image */}
          <p className="cq-explanation">{example.explanation}</p>

          {/* Key features of the correct order */}
          <div className="cq-result-features">
            <div className="cq-result-features-label">Kendetegn for {correctOrder.name} orden</div>
            <ul className="cq-features-list">
              {correctOrder.features.map(f => (
                <li key={f.id} style={{ '--order-color': correctOrder.color }}>
                  {f.label}
                </li>
              ))}
            </ul>
          </div>

          <button className="tg-next-btn" onClick={handleNext}>Næste →</button>
        </div>
      )}
    </div>
  );
}
