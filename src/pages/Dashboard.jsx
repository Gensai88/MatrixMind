import { Link } from 'react-router-dom';
import { ArrowRight, Clock3 } from 'lucide-react';
import { calculators, practice, applications, historyPage } from '../data/workspace.js';
import ScenarioCards from '../components/ScenarioCards.jsx';
import CalculatorCard from '../components/CalculatorCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import BasisIllustration from '../components/BasisIllustration.jsx';

export default function Dashboard() {
  return <>
    <section className="hero"><div className="hero-text"><h1>Welcome to <span>MatrixMind</span></h1>
      <p>Explore, solve, and understand Linear Algebra step by step.</p></div>
      <BasisIllustration />
    </section>
    <section className="dash-section"><h2>Calculators &amp; practice</h2>
      <div className="tool-grid">{[...calculators, practice].map(tool => <CalculatorCard key={tool.path} tool={tool} />)}</div>
    </section>
    <section className="dash-section"><div className="section-head"><h2>Real-World Applications</h2>
      <Link className="text-link" to={applications.path}>View all <ArrowRight size={15} /></Link></div><ScenarioCards /></section>
    <section className="dash-section"><div className="section-head"><h2>Recent Calculations</h2>
      <Link className="text-link" to={historyPage.path}>View history <ArrowRight size={15} /></Link></div>
      <EmptyState icon={Clock3} title="No recent calculations">Saved calculations will appear here when history is available in Phase 13.</EmptyState>
    </section>
  </>;
}
