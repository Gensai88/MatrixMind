import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { applications, scenarios } from '../data/workspace.js';
import { NotFound } from './WorkspacePages.jsx';
import PageIntro from '../components/PageIntro.jsx';
import MathLine from '../components/MathLine.jsx';
import BusinessApplication from './BusinessApplication.jsx';
import GeometryStudio from './GeometryStudio.jsx';
import '../styles/applications.css';

const previews = {
  printing:{label:'Notebooks in order', initial:2, formula:n=>n+'(70)+180='+(70*n+180)},
  gaming:{label:'Consoles sold', initial:5, formula:n=>n+'\\times 30{,}000='+(30000*n)},
  geometry:{label:'Horizontal scale', initial:2, formula:n=>'(2,3)\\mapsto ('+2*n+',3)'},
  inventory:{label:'Units sold', initial:8, formula:n=>'20+5-'+n+'='+(25-n)}
};
function Card({scenario}) {
  const {id,title,description,concept,icon:Icon,tone}=scenario, preview=previews[id];
  const [value,setValue]=useState(preview.initial);
  return <article className={'panel app-card tone-'+tone}><div className="section-head"><span className="icon-tile"><Icon/></span><small>{concept}</small></div>
    <h2>{title}</h2><p>{description}</p><div className="app-preview"><MathLine>{preview.formula(value)}</MathLine>
    <label>{preview.label}: {value}<input type="range" min="0" max="10" value={value} onChange={e=>setValue(+e.target.value)}/></label></div>
    <Link className="text-link" aria-label={'Open Application: '+title} to={'/applications/'+id}>Open Application <ArrowRight size={16}/></Link></article>;
}
export default function RealWorldApplications() {
  const {id}=useParams();
  if(!id)return <><PageIntro page={applications} description="Adjust a sample, then open a workspace to explore the mathematics behind it."/>
    <div className="app-cards">{scenarios.map(s=><Card key={s.id} scenario={s}/>)}</div></>;
  const scenario=scenarios.find(s=>s.id===id);
  if(!scenario)return <NotFound/>;
  return <><Link className="text-link" to="/applications"><ArrowLeft size={16}/> All applications</Link>
    <PageIntro page={scenario} description={scenario.description}/>{id==='geometry'?<GeometryStudio/>:<BusinessApplication key={id} id={id}/>}</>;
}
