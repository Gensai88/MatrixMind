import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export default function CalculatorCard({ tool }) {
  const Icon = tool.icon;
  return <Link className={'tool-card tone-' + tool.tone} to={tool.path}>
    <div className="card-top"><span className="icon-tile"><Icon /></span><ArrowUpRight className="card-arrow" size={17} /></div>
    <h3>{tool.title}</h3><p>{tool.description}</p>
    <div className="formula" dangerouslySetInnerHTML={{ __html: katex.renderToString(tool.formula) }} />
  </Link>;
}
