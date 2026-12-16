import { useEffect,useRef,useState } from 'react';
import { defaults } from '../services/worksheet.js';
import '../styles/history.css';

const preferenceKey='matrixmind-export-v1';
const choices={
  format:['Complete Solution','Concise Solution','Final Answer Only'],
  number:['Exact Fractions','Decimal Approximation','Both'],
  notation:['Standard Row Notation','Elementary Operation Notation'],
  orientation:['A4 Portrait','A4 Landscape','Automatic']
};
const captions={format:'Export format',number:'Number format',notation:'Row notation',orientation:'Paper orientation',
  problem:'Original problem',formulas:'Mathematical formulas',steps:'Step-by-step computation',elements:'Individual element computations',
  explanations:'Mathematical explanations',answer:'Final answer',verification:'Answer verification',notes:'Personal notes',
  pageNumbers:'Page numbers',color:'Use color (off: grayscale)',zero:'Include zero-contribution permutations',compare:'Export both solution methods'};
function preferences(){
  const clean={...defaults};
  try {const raw=JSON.parse(localStorage.getItem(preferenceKey));
    for(const k of Object.keys(clean))if(choices[k]?.includes(raw?.[k])||typeof clean[k]==='boolean'&&typeof raw?.[k]==='boolean')clean[k]=raw[k];
  } catch { /* Browser defaults still work. */ }
  return clean;
}
export default function ExportModal({record,close}){
  const [options,setOptions]=useState(preferences),[info,setInfo]=useState({student:'',subject:'',section:'',customTitle:''});
  const [url,setUrl]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const modal=useRef(null),viewer=useRef(null),mounted=useRef(false),printOnLoad=useRef(false);
  useEffect(()=>{const node=modal.current;mounted.current=true;node.showModal();return ()=>{mounted.current=false;node.close();};},[]);
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url);},[url]);
  const update=(key,value)=>{setUrl(null);setOptions({...options,[key]:value});};
  const filename=(info.customTitle.trim()||record.title).replace(/[^\p{L}\p{N}_. -]/gu,'-').slice(0,100)+'.pdf';
  function download(src){const a=document.createElement('a');a.href=src;a.download=filename;a.click();}
  function print(){try{viewer.current.contentWindow.focus();viewer.current.contentWindow.print();}catch{setError('Use the PDF viewer’s Print command, or download and print the file.');}}
  async function generate(action){
    if(url){if(action==='Download')download(url);else if(action==='Print')print();return;}
    setError('');setBusy(true);
    try{
      try{localStorage.setItem(preferenceKey,JSON.stringify(options));}catch{/* Do not block export. */}
      const {generatePDF}=await import('../services/pdfExport.js');
      const blob=await generatePDF(record,{...options,...info});
      if(!mounted.current)return;
      const src=URL.createObjectURL(blob);printOnLoad.current=action==='Print';setUrl(src);
      if(action==='Download')download(src);
    }catch(e){if(mounted.current)setError('Could not generate this PDF: '+e.message);}
    finally{if(mounted.current)setBusy(false);}
  }
  return <dialog ref={modal} className="history-modal" aria-label="Export worksheet" onCancel={close}>
    <div className="section-head"><h2>Export worksheet</h2><button className="button" onClick={close}>Close</button></div>
    <p>{record.title} · Generated on this device</p>
    <fieldset disabled={busy}><legend>Document information (optional, not saved)</legend><div className="history-fields">
    {Object.entries({customTitle:'Document title',student:'Student name',section:'Section',subject:'Course or subject'}).map(([k,v])=><label key={k}>{v}
      <input maxLength={120} value={info[k]} onChange={e=>{setUrl(null);setInfo({...info,[k]:e.target.value});}}/></label>)}</div></fieldset>
    <fieldset disabled={busy}><legend>Worksheet settings</legend><div className="history-fields">{Object.entries(choices).map(([key,values])=><label key={key}>{captions[key]}
      <select value={options[key]} onChange={e=>update(key,e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
    <div className="history-checks">{Object.keys(defaults).filter(k=>typeof defaults[k]==='boolean'&&(k!=='compare'||record.category==='system')&&(k!=='zero'||record.solution.method==='permutation')).map(k=>
      <label key={k}><input type="checkbox" checked={options[k]} onChange={e=>update(k,e.target.checked)}/> {captions[k]}</label>)}</div></fieldset>
    <div className="actions"><button className="button" disabled={busy} onClick={()=>generate('Preview')}>Preview PDF</button>
    <button className="button primary" disabled={busy} onClick={()=>generate('Download')}>Download PDF</button>
    <button className="button" disabled={busy} onClick={()=>generate('Print')}>Print</button><button className="button" onClick={close}>Cancel</button></div>
    {busy&&<p role="status">Typesetting the worksheet and preparing pages…</p>}{error&&<p role="alert">{error}</p>}
    {url&&<section><h3>Document preview</h3><p>Use your browser’s PDF controls to navigate or zoom. <a href={url} download={filename}>Download the same PDF</a> if the preview is unavailable.</p>
      <iframe ref={viewer} title="Generated PDF preview" src={url} onLoad={()=>{if(printOnLoad.current){printOnLoad.current=false;print();}}}/></section>}
  </dialog>;
}
