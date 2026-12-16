import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import { Star,Clock3 } from 'lucide-react';
import { calculators,scenarios } from '../data/workspace.js';
import { listHistory,onHistoryChange,storageMessage,editRecord } from '../services/calculationHistory.js';
import EmptyState from './EmptyState.jsx';
import '../styles/history.css';

export function useHistory(){
  const [state,setState]=useState({items:[],loading:true,message:''});
  useEffect(()=>{let request=0;
    async function refresh(){
      const n=++request;
      try{const {items,skipped}=await listHistory();if(n===request)setState({items,loading:false,message:skipped?skipped+' unsupported record(s) were left untouched.':''});}
      catch(e){if(n===request)setState(s=>({...s,loading:false,message:storageMessage(e)}));}
    }
    refresh();const off=onHistoryChange(refresh);return ()=>{request++;off();};
  },[]);
  return state;
}
export function HistoryCard({r,actions,select,checked,recent=false,onError}){
  const Icon=[...calculators,...scenarios].find(c=>c.id===r.category)?.icon??Clock3;
  return <article className="panel history-card"><div className="section-head"><Icon size={19}/>{!recent&&<button className="icon-button" aria-label={(r.favorite?'Remove from':'Add to')+' favorites: '+r.title} aria-pressed={r.favorite}
    onClick={()=>editRecord(r.id,{favorite:!r.favorite}).catch(e=>onError(storageMessage(e)))}><Star size={18} fill={r.favorite?'currentColor':'none'}/></button>}</div>
    {select&&<label><input type="checkbox" checked={checked} onChange={select}/> Select</label>}
    <h3>{r.title}</h3><small>{r.dimensions} · {r.method}</small><p className="history-preview">{r.preview}</p>
    <time dateTime={new Date(r.created).toISOString()}>{new Date(r.created).toLocaleString()}</time>
    <Link className="text-link" to={'/history/'+r.id}>{recent?'View Solution':'View Complete Solution'}</Link>{actions}</article>;
}
export default function RecentHistory(){
  const {items,message,loading}=useHistory();
  if(loading)return <p role="status">Loading recent calculations…</p>;
  return <>{message&&<p role="status">{message}</p>}{items.length?<div className="history-grid">{items.toSorted((a,b)=>b.created-a.created).slice(0,5).map(r=><HistoryCard key={r.id} r={r} recent/>)}</div>:
    <EmptyState icon={Clock3} title="No recent calculations">Complete a calculation and its solution will appear here.</EmptyState>}</>;
}
