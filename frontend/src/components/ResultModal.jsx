import { useEffect } from 'react';

const tone = (s = '') => {
  s = s.toLowerCase();
  if (s.includes('critical')) return { background: '#fee2e2', color: '#991b1b' };
  if (s.includes('mild')) return { background: '#fef3c7', color: '#92400e' };
  return { background: '#dcfce7', color: '#166534' };
};

export default function ResultModal({ result, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  if (!result) return null;
  const a = result.advice;
  const off = 264 - (264 * Math.min(100, result.confidence)) / 100;
  return (
    <div className="ov" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        <div className="mh">
          <svg className="ring" viewBox="0 0 100 100">
            <circle className="bg" cx="50" cy="50" r="42" />
            <circle className="fg" cx="50" cy="50" r="42" transform="rotate(-90 50 50)" style={{ strokeDashoffset: off }} />
            <text x="50" y="56" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1b3a2a">{result.confidence}%</text>
          </svg>
          <div>
            <h2>{result.disease}</h2>
            {a?.status && <span className="tag" style={tone(a.status)}>{a.status}</span>}
          </div>
        </div>
        {a && (
          <>
            <p className="sum">{a.summary}</p>
            <h4>🌱 Organic treatment</h4>
            <ul>{a.organic_treatment?.map((t, i) => <li key={i}>{t}</li>)}</ul>
            <h4>🛡️ Prevention tips</h4>
            <ul>{a.prevention_tips?.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </>
        )}
        <div style={{ marginTop: 24 }}><button className="btn" onClick={onClose}>Scan another leaf</button></div>
      </div>
    </div>
  );
}