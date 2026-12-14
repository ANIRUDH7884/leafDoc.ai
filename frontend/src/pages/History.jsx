import { useState, useEffect } from 'react';
import axios from 'axios';
import HistoryCard from '../components/HistoryCard.jsx';
import ResultModal from '../components/ResultModal.jsx';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/plants';
const FILTERS = ['All', 'Healthy', 'Mild', 'Critical'];

const stateOf = (s) => {
  const st = (s.advice?.status || '').toLowerCase();
  if (st.includes('critical')) return 'Critical';
  if (st.includes('mild')) return 'Mild';
  return 'Healthy';
};

export default function History({ onScan }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_BASE}/history`);
        if (res.data.success) setScans(res.data.data);
      } catch (e) {
        console.error('History fetch error:', e);
        setError('Could not load your scans. Check that the Express server (port 5000) is running.');
      } finally { setLoading(false); }
    })();
  }, []);

  const count = (f) => (f === 'All' ? scans.length : scans.filter((s) => stateOf(s) === f).length);
  const shown = scans.filter((s) => filter === 'All' || stateOf(s) === filter);

  return (
    <main className="page wrap">
      <div className="phead">
        <div>
          <h1>Scan history</h1>
          <p style={{ color: 'var(--mute)', margin: '8px 0 0' }}>{scans.length} saved {scans.length === 1 ? 'scan' : 'scans'}. Open one to see its care plan.</p>
        </div>
        <button className="btn newscan" onClick={onScan} aria-label="New scan" title="New scan">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.5-4.5M11 8v6M8 11h6" />
          </svg>
          <span>New scan</span>
        </button>
      </div>

      <div className="chips" role="tablist">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>
            {f}<em>{count(f)}</em>
          </button>
        ))}
      </div>

      {loading && <div className="hlist">{[0, 1, 2].map((i) => <div key={i} className="skel" />)}</div>}
      {error && <div className="err" role="alert">{error}</div>}

      {!loading && !error && shown.length === 0 && (
        <div className="empty">
          <div className="big">🌱</div>
          <h3>{scans.length ? `No ${filter.toLowerCase()} scans` : 'No scans yet'}</h3>
          <p>{scans.length ? 'Try a different filter.' : 'Upload a leaf photo and your results will be saved here.'}</p>
          {!scans.length && <button className="btn" onClick={onScan}>Scan a leaf</button>}
        </div>
      )}

      <div className="hlist">
        {shown.map((s) => <HistoryCard key={s._id} scan={s} onOpen={setOpen} />)}
      </div>
      <ResultModal result={open} onClose={() => setOpen(null)} />
    </main>
  );
}