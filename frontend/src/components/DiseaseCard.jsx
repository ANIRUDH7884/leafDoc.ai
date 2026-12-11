import { useEffect, useRef, useState } from 'react';

export default function DiseaseCard({ d, i }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={ref} className={`dz ${seen ? 'in' : ''}`} style={{ transitionDelay: `${(i % 3) * 90}ms` }}>
      <div className="ico" style={{ background: d.bg }}>{d.icon}</div>
      <h3>{d.name}</h3>
      <p>{d.desc}</p>
      <span className="tag" style={{ background: d.bg, color: d.fg }}>{d.sign}</span>
    </article>
  );
}