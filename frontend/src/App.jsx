import { useState } from 'react';
import Landing from './pages/Landing.jsx';
import Detect from './pages/Detect.jsx';
import History from './pages/History.jsx';

export default function App() {
  const [page, setPage] = useState('home');
  const go = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const Tab = ({ id, children }) => (
    <button className={`tab ${page === id ? 'on' : ''}`} onClick={() => go(id)}>{children}</button>
  );
  return (
    <>
      <nav className="nav">
        <div className="wrap">
          <button className="logo" onClick={() => go('home')}>🌿 LeafDoc.ai</button>
          <div className="tabs">
            <Tab id="home">Home</Tab>
            <Tab id="detect">Find disease</Tab>
            <Tab id="history">History</Tab>
          </div>
        </div>
      </nav>
      {page === 'home' && <Landing onStart={() => go('detect')} />}
      {page === 'detect' && <Detect onHistory={() => go('history')} />}
      {page === 'history' && <History onScan={() => go('detect')} />}
      <footer className="foot">LeafDoc.ai · ML detection with AI care plans</footer>
    </>
  );
}