const tone = (s = '') => {
  s = s.toLowerCase();
  if (s.includes('critical')) return { background: '#fee2e2', color: '#991b1b' };
  if (s.includes('mild')) return { background: '#fef3c7', color: '#92400e' };
  return { background: '#dcfce7', color: '#166534' };
};

export default function HistoryCard({ scan, onOpen }) {
  const date = scan.createdAt
    ? new Date(scan.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  return (
    <button className="hcard" onClick={() => onOpen(scan)}>
      <div className="hthumb">
        {scan.imageUrl ? <img src={scan.imageUrl} alt="" /> : <span>🍃</span>}
      </div>
      <div className="hbody">
        <h3>{scan.disease}</h3>
        <div className="hmeta">
          {scan.advice?.status && <span className="tag" style={tone(scan.advice.status)}>{scan.advice.status}</span>}
          {date && <small>{date}</small>}
        </div>
      </div>
      <div className="hconf"><b>{scan.confidence}%</b><small>confidence</small></div>
    </button>
  );
}