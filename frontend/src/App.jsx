import { useState, useEffect } from 'react';
import Landing from './pages/Landing.jsx';
import Detect from './pages/Detect.jsx';
import History from './pages/History.jsx';
import './sidebar.css';

const I = (d) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const ICONS = {
  home: I(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></>),
  detect: I(<><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M12 17c-3-1-4-4-3-7 3 0 5 2 5 5" /></>),
  history: I(<><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" /></>),
  menu: I(<><path d="M4 7h16M4 12h16M4 17h16" /></>),
  chevron: I(<path d="M15 6l-6 6 6 6" />),
};
const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'detect', label: 'Find disease' },
  { id: 'history', label: 'History' },
];

export default function App() {
  const [page, setPage] = useState('home');
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(() => {
    try { return localStorage.getItem('side-mini') === '1'; } catch { return false; }
  });

  const go = (p) => { setPage(p); setOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const toggleMini = () => setMini((m) => {
    try { localStorage.setItem('side-mini', m ? '0' : '1'); } catch {}
    return !m;
  });

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <div className={`shell ${mini ? 'mini' : ''}`}>
      <header className="topbar">
        <button className="tb-btn" onClick={() => setOpen(true)} aria-label="Open menu">{ICONS.menu}</button>
        <button className="brand" onClick={() => go('home')}>🌿 <span>LeafDoc.ai</span></button>
        <button className="tb-btn" onClick={() => go('detect')} aria-label="New scan">{ICONS.detect}</button>
      </header>

      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />

      <aside className={`side ${open ? 'open' : ''}`} aria-label="Sidebar">
        <div className="side-top">
          <button className="brand" onClick={() => go('home')}>🌿 <span className="lbl">LeafDoc.ai</span></button>
          <button className="collapse" onClick={toggleMini} aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}>{ICONS.chevron}</button>
        </div>

        <button className="side-cta" onClick={() => go('detect')}>
          <span aria-hidden="true">＋</span><span className="lbl">New scan</span>
        </button>

        <nav className="side-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`side-item ${page === t.id ? 'on' : ''}`}
              aria-current={page === t.id ? 'page' : undefined}
              title={t.label}
              onClick={() => go(t.id)}
            >
              {ICONS[t.id]}<span className="lbl">{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="side-tip">
          <b>Tip</b>
          <p>One leaf, good light, plain background gives the most accurate result.</p>
        </div>
      </aside>

      <div className="main">
        {page === 'home' && <Landing onStart={() => go('detect')} />}
        {page === 'detect' && <Detect onHistory={() => go('history')} />}
        {page === 'history' && <History onScan={() => go('detect')} />}
        <footer className="foot">LeafDoc.ai · ML detection with AI care plans</footer>
      </div>
    </div>
  );
}