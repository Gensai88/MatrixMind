import { Link, useParams } from 'react-router-dom';
import { Clock3, PencilRuler, ArrowLeft } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import { scenarios, practice, applications, historyPage } from '../data/workspace.js';
import ScenarioCards from '../components/ScenarioCards.jsx';
import PageIntro from '../components/PageIntro.jsx';

export function Practice() {
  return <><PageIntro page={practice} description="Choose a pivot and reduce a matrix one row operation at a time." />
    <EmptyState icon={PencilRuler} title="Practice problems arrive in Phase 11">You’ll be able to swap rows, scale a row, or add a multiple of another row.</EmptyState></>;
}
export function History() {
  return <><PageIntro page={historyPage} description="Return to previously saved problems and solutions." />
    <EmptyState icon={Clock3} title="No saved calculations">Saving, restoring, and deleting calculations will be available in Phase 13.</EmptyState></>;
}
export function Applications() {
  const { id } = useParams();
  if (!id) return <><PageIntro page={applications} description="Explore how matrices model costs, revenue, and changes in geometry." /><ScenarioCards /></>;
  const scenario = scenarios.find(item => item.id === id);
  if (!scenario) return <NotFound />;
  return <><Link className="text-link" to="/applications"><ArrowLeft size={16} /> All applications</Link>
    <PageIntro page={scenario} description={scenario.description} />
    <EmptyState icon={scenario.icon} title={scenario.concept}>This interactive example is planned for Phase 12.</EmptyState></>;
}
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
