import { createContext,useContext,useEffect,useState } from 'react';
import { Link,useLocation } from 'react-router-dom';
import { categories,getRecord } from '../services/calculationHistory.js';
const Restored=createContext(null);
export function useRestored(category){
  const value=useContext(Restored);
  return value?.category===category?value.inputs:null;
}
// Only a small ID travels through browser history, even for a long row session.
export default function RestoreGate({children}){
  const {state,pathname}=useLocation(),id=state?.restoreId;
  const [loaded,setLoaded]=useState(null);
  useEffect(()=>{let active=true;if(id)getRecord(id).then(r=>{
    if(categories[r.category][1]!==pathname)throw Error('The saved calculator does not match this page.');
    if(active)setLoaded({id,record:r});
  }).catch(e=>{if(active)setLoaded({id,error:e.message});});
  return ()=>{active=false;};},[id,pathname]);
  if(!id)return children;
  if(loaded?.id!==id)return <p role="status">Restoring saved inputs…</p>;
  if(loaded.error)return <p role="alert">{loaded.error} <Link to="/history">Return to history</Link></p>;
  return <Restored.Provider value={loaded.record}>{children}</Restored.Provider>;
}
