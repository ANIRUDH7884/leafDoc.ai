import DiseaseCard from '../components/DiseaseCard.jsx';

const DISEASES = [
  { icon: '🟤', name: 'Leaf spot', desc: 'Round brown or black patches, often with a yellow halo, spread in wet weather.', sign: 'Dark rings', bg: '#f3e3d3', fg: '#7a4a24' },
  { icon: '🤍', name: 'Powdery mildew', desc: 'A white, flour-like coating on the leaf surface that stunts new growth.', sign: 'White film', bg: '#eef2f4', fg: '#44606e' },
  { icon: '🟠', name: 'Rust', desc: 'Orange or rust-coloured pustules, usually on the underside of leaves.', sign: 'Orange pustules', bg: '#fde4d0', fg: '#9a4318' },
  { icon: '🥀', name: 'Blight', desc: 'Fast-spreading brown lesions that wither leaves and can kill the plant.', sign: 'Rapid browning', bg: '#fee2e2', fg: '#991b1b' },
  { icon: '🧬', name: 'Mosaic virus', desc: 'Mottled light and dark green patterns with curled or distorted leaves.', sign: 'Mottled pattern', bg: '#e6f3c4', fg: '#4a6a12' },
  { icon: '🟡', name: 'Nutrient deficiency', desc: 'Yellowing between veins or pale new leaves from missing nutrients.', sign: 'Yellowing', bg: '#fdf0bf', fg: '#8a6208' },
];

const Leaf = () => (
  <svg className="bigleaf" viewBox="0 0 300 380" aria-hidden="true">
    <defs>
      <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9f27d" /><stop offset="1" stopColor="#3f7d3a" /></linearGradient>
      <clipPath id="lc"><path d="M150 10C260 90 290 220 150 360 10 220 40 90 150 10Z" /></clipPath>
    </defs>
    <path d="M150 10C260 90 290 220 150 360 10 220 40 90 150 10Z" fill="url(#lg)" />
    <g stroke="#1b3a2a" strokeOpacity=".45" strokeWidth="3" fill="none" strokeLinecap="round">
      <path d="M150 365V40" /><path d="M150 120l-60-40M150 170l-80-50M150 230l-70-40M150 120l60-40M150 170l80-50M150 230l70-40" />
    </g>
    <circle className="spot" cx="105" cy="170" r="13" fill="#7a4a24" />
    <circle className="spot" cx="198" cy="140" r="9" fill="#b4532a" />
    <circle className="spot" cx="170" cy="250" r="11" fill="#7a4a24" />
    <g clipPath="url(#lc)"><rect className="scanline" x="0" y="20" width="300" height="5" fill="#fff" opacity=".85" /></g>
  </svg>
);

export default function Landing({ onStart }) {
  return (
    <>
      <header className="hero">
        {[8, 22, 41, 63, 80, 92].map((l, i) => (
          <span key={i} className="fall" style={{ left: `${l}%`, animationDuration: `${12 + i * 2}s`, animationDelay: `${-i * 3}s` }}>🍃</span>
        ))}
        <div className="wrap">
          <div>
            <h1>Your leaf is trying to tell you something.</h1>
            <p>Snap one photo. Our trained model identifies the disease, and AI writes you a treatment and prevention plan in seconds.</p>
            <div className="row">
              <button className="btn" onClick={onStart}>Diagnose a leaf</button>
              <button className="btn ghost" onClick={() => document.getElementById('types').scrollIntoView({ behavior: 'smooth' })}>See common diseases</button>
            </div>
          </div>
          <Leaf />
        </div>
      </header>

      <section className="sec" id="types">
        <div className="wrap">
          <h2>Six problems we see most often</h2>
          <p className="sub">Learn what they look like, then upload your own leaf to check.</p>
          <div className="grid">{DISEASES.map((d, i) => <DiseaseCard key={d.name} d={d} i={i} />)}</div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>From photo to plan</h2>
          <p className="sub">Three steps, usually under ten seconds.</p>
          <div className="steps">
            <div className="step"><b>Upload</b><p>A clear close-up of one leaf on a plain background.</p></div>
            <div className="step"><b>Detect</b><p>The ML model classifies the disease and its confidence.</p></div>
            <div className="step"><b>Treat</b><p>Gen AI explains severity, organic treatment and prevention.</p></div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><div className="cta">
          <h2>Check your plant now</h2>
          <button className="btn" onClick={onStart}>Find leaf disease</button>
        </div></div>
      </section>
    </>
  );
}