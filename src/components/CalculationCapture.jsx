import { useEffect, useMemo, useRef, useState } from 'react';
export { useRestored } from './RestoreGate.jsx';
import { applicationId, createRecord, saveRecord, storageMessage } from '../services/calculationHistory.js';
import ExportButton from './ExportButton.jsx';

export function useCapture(category){
  const [record,setRecord]=useState(null),[notice,setNotice]=useState('');
  function capture(solution,inputs){
    const next=createRecord(category,solution,inputs);
    setRecord(next);setNotice('Saving locally…');
    saveRecord(next).then(()=>setNotice('Saved to calculation history.'),e=>setNotice(storageMessage(e)));
    return solution;
  }
  return {record,notice,capture};
}
export function CaptureTools({capture}){
  return capture.record&&<div className="actions history-tools"><ExportButton record={capture.record}/><small role="status">{capture.notice}</small></div>;
}
// Only valid computed data enters history. Input rendering and playback do not.
export function LiveCapture({category,solution,inputs,restored}){
  const record=useMemo(()=>solution?createRecord(category,solution,inputs):null,[category,solution,inputs]);
  const [notice,setNotice]=useState('');
  const pending=useRef(null);
  useEffect(()=>()=>{pending.current?.();},[]);
  useEffect(()=>{
    pending.current=null;
    if(!record||restored)return;
    let mounted=true;
    let started=false;
    const save=async()=>{
      if(started)return;started=true;
      try{const id=await applicationId(category,inputs);await saveRecord({...record,id});if(mounted)setNotice('Saved to calculation history.');}
      catch(e){if(mounted)setNotice(storageMessage(e));}
    };
    setNotice('Saving locally…');
    // Coalesce rapid typing, and commit the last valid input on leaving the field or route.
    const timer=setTimeout(save,450);
    const flush=()=>{clearTimeout(timer);save();};
    pending.current=flush;
    window.addEventListener('pagehide',flush);
    return ()=>{mounted=false;clearTimeout(timer);window.removeEventListener('pagehide',flush);};
  },[record,restored,category,inputs]);
  return record&&<div className="actions history-tools"><ExportButton record={record}/><small role="status">{restored?'Restored calculation':notice}</small></div>;
}
