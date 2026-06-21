import { PERIODS } from '../data/styleFeatures.js';

export default function PeriodBadge({ periodId, size = 'sm' }) {
  const period = PERIODS.find(p => p.id === periodId);
  if (!period) return null;

  const pad = size === 'lg' ? '8px 16px' : '3px 10px';
  const fs = size === 'lg' ? '1rem' : '0.78rem';

  return (
    <span style={{
      background: period.color,
      color: '#fff',
      borderRadius: 20,
      padding: pad,
      fontSize: fs,
      fontWeight: 600,
      display: 'inline-block',
      letterSpacing: '0.02em',
    }}>
      {period.label}
      {size === 'lg' && <span style={{ fontWeight: 400, marginLeft: 6, opacity: 0.9 }}>{period.dates}</span>}
    </span>
  );
}
