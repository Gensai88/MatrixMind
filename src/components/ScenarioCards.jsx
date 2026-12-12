import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { scenarios } from '../data/workspace.js';

export default function ScenarioCards() {
  return <div className="scenario-grid">{scenarios.map(({ id, icon: Icon, title, concept, tone }) =>
    <Link to={'/applications/' + id} key={id} className={'scenario tone-' + tone}>
      <span className="icon-tile"><Icon size={20} /></span><div><small>{concept}</small><h3>{title}</h3></div><ArrowRight size={16} />
    </Link>)}</div>;
}
