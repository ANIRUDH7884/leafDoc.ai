import { useState, useRef } from 'react';
import axios from 'axios';
import ResultModal from '../components/ResultModal.jsx';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/plants';

export default function Detect({ onHistory }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);

  const pick = (f) => {
    if (!f || !f.type.startsWith('image/')) return setError('Please choose an image file.');
    setError(''); setFile(f); setPreview(URL.createObjectURL(f)); setResult(null);
  };

  const diagnose = async () => {
    if (!file) return;
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await axios.post(`${API_BASE}/diagnose`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res.data.success) setResult(res.data.data);
    } catch (e) {
      console.error(e);
      setError('Diagnosis failed. Make sure FastAPI (port 8000) and Express (port 5000) are running.');
    } finally { setLoading(false); }
  };

  return (
    <main className="page wrap">
      <div className="phead">
        <div>
          <h1>Find leaf disease</h1>
          <p style={{ color: 'var(--mute)', margin: '8px 0 0' }}>Upload a clear, centered close-up of a single leaf on a plain background.</p>
        </div>
        <button className="iconbtn" onClick={onHistory} aria-label="View scan history" title="Scan history">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" />
          </svg>
        </button>
      </div>

      <div
        className={`drop ${over ? 'over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
      >
        {!preview && <div className="big">🍃</div>}
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files[0])} />
        {!preview && <p><b>Drop a leaf photo here</b><br />or</p>}
        {preview && <div><div className={`pv ${loading ? 'busy' : ''}`}><img src={preview} alt="Selected leaf" /></div></div>}
        <div style={{ marginTop: 16, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn ghost" onClick={() => input.current.click()} disabled={loading}>{preview ? 'Change photo' : 'Choose photo'}</button>
          {preview && <button className="btn" onClick={diagnose} disabled={loading}>{loading ? 'Analyzing leaf and writing care plan…' : 'Diagnose leaf'}</button>}
        </div>
        {error && <div className="err" role="alert">{error}</div>}
        <div className="tips"><span>Good light</span><span>One leaf</span><span>Plain background</span><span>In focus</span></div>
      </div>
      <ResultModal result={result} onClose={() => setResult(null)} />
    </main>
  );
}