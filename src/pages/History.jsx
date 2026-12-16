import { useEffect,useRef,useState } from 'react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { Clock3 } from 'lucide-react';
import { categories,filterRecords,getRecord,editRecord,removeRecords,storageMessage } from '../services/calculationHistory.js';
import { HistoryCard,useHistory } from '../components/HistoryList.jsx';
import EmptyState from '../components/EmptyState.jsx';
import HistoryExport from '../components/ExportModal.jsx';
import ExportButton from '../components/ExportButton.jsx';
import { buildWorksheet,defaults } from '../services/worksheet.js';
import { renderUnits,sheetCss } from '../services/worksheetDom.js';

function Detail({record}){
  const ref=useRef(null),[error,setError]=useState('');
  useEffect(()=>{const root=ref.current;root.replaceChildren();
    try{renderUnits(root,buildWorksheet(record),defaults);setError('');}catch{setError('This saved solution cannot be displayed. The record has not been changed.');}
  },[record]);
  return <>{error&&<p role="alert">{error}</p>}<style>{sheetCss}</style><div className="mm-sheet history-sheet" ref={ref}/></>;
}
export default function History(){
  const {id}=useParams(),navigate=useNavigate(),{items,loading,message}=useHistory();
  const [filters,setFilters]=useState({search:'',category:'',operation:'',date:'',favorites:false,sort:'newest'}),[list,setList]=useState(false);
  const [selection,setSelection]=useState(null),[limit,setLimit]=useState(18),[error,setError]=useState('');
  const [record,setRecord]=useState(null),[exporting,setExporting]=useState(null);
  useEffect(()=>{let active=true;setRecord(null);setError('');
    if(id)getRecord(id).then(r=>{if(active)setRecord(r);},e=>{if(active)setError(e.message);});
    return ()=>{active=false;};
  },[id,items]);
  function filter(k,v){setFilters({...filters,[k]:v});setLimit(18);}
  async function action(fn){try{setError('');await fn();}catch(e){setError(storageMessage(e));}}
  async function del(ids){
    if(!window.confirm(ids===null?'Permanently clear all calculation history on this device? Practice progress is not affected.':'Delete '+ids.length+' selected calculation(s)? This cannot be undone.'))return;
    await removeRecords(ids);setSelection(null);if(id)navigate('/history');
  }
  async function restore(r){
    if(!window.confirm('Restore these inputs in the calculator? Any current work in that workspace will be replaced.'))return;
    navigate(categories[r.category][1],{state:{restoreId:r.id}});
  }
  function actions(r){return <details><summary>More actions</summary><div className="history-actions">
    <button onClick={()=>action(()=>restore(r))}>Restore Calculation</button>
    <button onClick={()=>action(async()=>{const title=window.prompt('Calculation title',r.title);if(title?.trim())await editRecord(r.id,{title});})}>Rename</button>
    <button onClick={()=>action(async()=>{const notes=window.prompt('Personal notes (leave blank to remove)',r.notes);if(notes!==null)await editRecord(r.id,{notes});})}>Edit notes</button>
    <button onClick={()=>action(async()=>setExporting(await getRecord(r.id)))}>Download PDF</button>
    <button onClick={()=>action(()=>del([r.id]))}>Delete</button></div></details>;}
  const shown=filterRecords(items,filters);
  return <div className="history-page"><header><h1>Calculation History</h1><p>{items.length} saved calculations · Stored only in this browser on this device.</p></header>
    {(error||message)&&<p role="alert">{error||message}</p>}
    {id?<><Link className="text-link" to="/history">All calculations</Link>{record&&<><div className="section-head"><h2>{record.title}</h2><div className="actions">
      <button className="button" onClick={()=>action(()=>restore(record))}>Restore Calculation</button><ExportButton record={record}/></div></div><Detail record={record}/></>}</>:
    <><section className="panel"><div className="history-fields"><label>Search history<input type="search" value={filters.search} onChange={e=>filter('search',e.target.value)}/></label>
    {[['category','Calculator',Object.entries(categories).map(([k,[title]])=>[k,title])],['operation','Operation',[...new Set(items.map(r=>r.operation))].map(s=>[s,s])]].map(([k,label,options])=><label key={k}>{label}<select value={filters[k]} onChange={e=>filter(k,e.target.value)}><option value="">All</option>{options.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>)}
    <label>Date<input type="date" value={filters.date} onChange={e=>filter('date',e.target.value)}/></label>
    <label>Sort<select value={filters.sort} onChange={e=>filter('sort',e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option></select></label></div>
    <div className="actions"><label><input type="checkbox" checked={filters.favorites} onChange={e=>filter('favorites',e.target.checked)}/> Favorites only</label>
    <button className="button" onClick={()=>setList(!list)}>{list?'Grid view':'List view'}</button><button className="button" onClick={()=>setSelection(selection?null:[])}>{selection?'Cancel selection':'Select Multiple'}</button>
    {selection&&<button className="button" disabled={!selection.length} onClick={()=>action(()=>del(selection))}>Delete selected ({selection.length})</button>}
    <button className="button" disabled={!items.length} onClick={()=>action(()=>del(null))}>Clear History</button></div></section>
    {loading?<p role="status">Loading calculations…</p>:shown.length?<div className={list?'history-list':'history-grid'}>{shown.slice(0,limit).map(r=><HistoryCard key={r.id} r={r} actions={actions(r)} onError={setError}
      select={selection?()=>setSelection(selection.includes(r.id)?selection.filter(i=>i!==r.id):[...selection,r.id]):null} checked={selection?.includes(r.id)??false}/>)}</div>:
      <EmptyState icon={Clock3} title={items.length?'No matching calculations':'No saved calculations'}>{items.length?'Try another keyword or filter.':'Calculate a result or save a manual row session to get started.'}</EmptyState>}
    {shown.length>limit&&<button className="button" onClick={()=>setLimit(limit+18)}>Show more</button>}</>}
    {exporting&&<HistoryExport record={exporting} close={()=>setExporting(null)}/>}</div>;
}
