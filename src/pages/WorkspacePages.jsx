import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export function About() {
  return <article className="prose-panel"><h1>About MatrixMind</h1>
    <p>MatrixMind is an interactive linear algebra learning and visualization project for MATH 018.</p>
    <h2>Why show the steps?</h2><p>A final matrix tells you where a calculation ends. Seeing each row operation helps you understand why the result follows from the input.</p>
    <h2>Project status</h2><p>The Matrix Calculator computes five exact operations. Transform a matrix yourself in Row Operations or trace automatic reduction in the RREF Calculator. The Linear System Solver compares Gaussian and Gauss–Jordan elimination and verifies answers in the original equations.</p>
    <Link className="text-link" to="/">Return to dashboard</Link></article>;
}
export function NotFound() {
  return <article className="prose-panel"><small>404</small><h1>Page not found</h1>
    <p>There’s no MatrixMind page at this address.</p><Link to="/" className="text-link"><ArrowLeft size={16} /> Return to dashboard</Link></article>;
}
