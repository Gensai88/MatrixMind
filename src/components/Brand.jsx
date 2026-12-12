import { Link } from 'react-router-dom';

export default function Brand({ compact, onClick }) {
  return <Link to="/" className="brand" aria-label="MatrixMind dashboard" onClick={onClick}>
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
    {!compact && <span>Matrix<span className="brand-accent">Mind</span></span>}
  </Link>;
}
