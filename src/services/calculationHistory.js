import { isFraction } from '../math/matrixOperations.js';
import { formatFraction } from '../math/fractions.js';
import { currentMatrix } from '../utils/rowSession.js';

export const categories = {
  matrix:['Matrix Calculator','/matrix'], rows:['Row Operations','/row-operations'], rref:['RREF Calculator','/rref'],
  system:['Linear System Solver','/systems'], determinant:['Determinant Calculator','/determinant'], inverse:['Matrix Inverse Calculator','/inverse'],
  printing:['Printing Business Price Calculator','/applications/printing'], gaming:['Gaming Hardware Sales Analyzer','/applications/gaming'],
  geometry:['Geometric Transformation Studio','/applications/geometry'], inventory:['Inventory Management Simulator','/applications/inventory']
};
export const methods={gaussian:'Gaussian elimination',jordan:'Gauss–Jordan elimination',elimination:'Gaussian elimination',adjugate:'Adjugate',cofactor:'Cofactor expansion',permutation:'Signed permutations'};

export function createRecord(category,solution,inputs) {
  if (!Object.hasOwn(categories,category)) throw Error('Unknown calculation category.');
  const s=solution;
  const original=s.original??s.a??s.addition?.a??inputs.points;
  const matrix=s.inverse??s.final??s.result??s.solution?.final??s.solution?.result;
  const value=s.value??s.total;
  const method=methods[s.method??inputs.method]??({
    rows:'Elementary row operations',rref:'Gauss–Jordan elimination',matrix:s.operation,gaming:'Matrix multiplication',
    geometry:'Homogeneous transformations',inventory:'Matrix addition and subtraction'
  }[category]??'Exact arithmetic');
  const operation=s.operation??categories[category][0];
  let preview;
  if(category==='rows')preview=currentMatrix(s)[0];
  else preview=matrix?.[0];
  const snippet=preview?'['+preview.slice(0,4).map(formatFraction).join(', ')+(preview.length>4?', …':'')+']':'';
  return {schema:1,id:crypto.randomUUID(),created:Date.now(),category,operation,method,title:operation,favorite:false,notes:'',
    dimensions:original.length+' × '+original[0].length,preview:value?(category==='gaming'?'Revenue (PHP): ':'det(A) = ')+formatFraction(value):
      (category==='inverse'&&!s.inverse?'Singular · no inverse':snippet),inputs,solution};
}

export function filterRecords(records,{search='',category='',operation='',date='',favorites=false,sort='newest'}={}) {
  const needle=search.trim().toLocaleLowerCase();
  return records.filter(r=>{
    const d=new Date(r.created);
    const day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    return (!category||r.category===category)&&(!operation||operation===r.operation)&&(!favorites||r.favorite)&&(!date||day===date)
      && [r.title,r.notes,r.operation,r.method,categories[r.category]?.[0]].join(' ').toLocaleLowerCase().includes(needle);
  }).sort((a,b)=>sort==='oldest'?a.created-b.created:b.created-a.created);
}

let connection;
const changed='matrixmind:history-change';
const channel=typeof window!=='undefined'&&typeof BroadcastChannel!=='undefined'?new BroadcastChannel(changed):null;
if(channel)channel.onmessage=()=>window.dispatchEvent(new Event(changed));
function notify(){window.dispatchEvent(new Event(changed));channel?.postMessage('changed');}
export function onHistoryChange(fn){window.addEventListener(changed,fn);return ()=>window.removeEventListener(changed,fn);}
function open(){
  if(!connection)connection=new Promise((resolve,reject)=>{
    const req=indexedDB.open('matrixmind-calculations',1);
    req.onupgradeneeded=()=>{for(const name of ['entries','summaries'])req.result.createObjectStore(name,{keyPath:'id'});};
    req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();connection=null;};resolve(db);};
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('Close other MatrixMind tabs to open the history database.'));
  }).catch(e=>{connection=null;throw e;});
  return connection;
}
async function transaction(names,mode,work){
  const db=await open();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(names,mode);let result;
    tx.oncomplete=()=>resolve(result);
    tx.onabort=tx.onerror=()=>reject(tx.failureReason??tx.error??Error('History storage is unavailable.'));
    try{work(tx,value=>{result=value;});}catch(e){tx.failureReason=e;tx.abort();}
  });
}
function valid(r){
  return r?.schema===1 && Object.hasOwn(categories,r.category) && Number.isFinite(new Date(r.created).getTime())
    && ['id','title','notes','operation','method','preview','dimensions'].every(key=>typeof r[key]==='string');
}
function restorable(r){
  const i=r.inputs, s=r.solution;
  if(!i||!s)return false;
  const size=n=>Number.isInteger(n)&&n>=1&&n<=10;
  const cells=c=>c&&typeof c==='object'&&Object.values(c).every(v=>typeof v==='string');
  switch(r.category){
    case 'matrix':return size(i.left?.rows)&&size(i.left?.cols)&&size(i.right?.rows)&&size(i.right?.cols)&&cells(i.a)&&cells(i.b)&&Array.isArray(s.result);
    case 'rref':return size(i.rows)&&size(i.cols)&&cells(i.cells)&&Array.isArray(s.final);
    case 'system':return size(i.rows)&&size(i.variables)&&cells(i.cells)&&Array.isArray(s.final);
    case 'inverse':case 'determinant':return size(i.size)&&cells(i.cells)&&Array.isArray(s.original);
    case 'rows': {
      const session=i.session;
      if(typeof session?.augmented!=='boolean' || !Array.isArray(session.steps) || !Number.isInteger(session.cursor) ||
          session.cursor < 0 || session.cursor > session.steps.length) return false;
      const original=session.original, width=original?.[0]?.length;
      if(!Array.isArray(original) || !size(original.length) || !size(width-Number(session.augmented))) return false;
      const sameShape=m=>Array.isArray(m) && m.length===original.length && m.every(row=>
        Array.isArray(row) && row.length===width && row.every(isFraction));
      return sameShape(original) && (session.baseline==null || sameShape(session.baseline)) &&
        session.steps.every(step=>step && sameShape(step.previous) && sameShape(step.updated) &&
          typeof step.notation?.standard==='string' && typeof step.notation?.elementary==='string' &&
          Array.isArray(step.computations) && Array.isArray(step.affectedRows));
    }
    case 'geometry':return Array.isArray(i.points) && i.points.length>=3 && i.points.length<=16 &&
      i.points.every(point=>Array.isArray(point) && point.length===2 &&
        point.every(value=>typeof value==='string' || Number.isFinite(value))) &&
      Array.isArray(i.operations) && i.operations.length<=12 &&
      i.operations.every(op=>typeof op?.type==='string') && Array.isArray(s.final);
    default:{
      const d=i.data;
      if(!Array.isArray(d?.products)||!d.products.every(v=>typeof v==='string'))return false;
      const rows=r.category==='printing'?d.amounts:d.branches;
      if(!Array.isArray(rows)||!size(rows.length)||!size(d.products.length))return false;
      if(r.category!=='printing' && !rows.every(branch=>typeof branch==='string'))return false;
      const keys=r.category==='inventory'?['initial','deliveries','sold']:['units'];
      return keys.every(k=>d[k]?.length===rows.length&&d[k].every(row=>Array.isArray(row)&&row.length===d.products.length))
        &&(r.category!=='gaming'||d.prices?.length===d.products.length);
    }
  }
}
export function listHistory(){
  return transaction(['summaries'],'readonly',(tx,done)=>{
    const req=tx.objectStore('summaries').getAll();req.onsuccess=()=>done({items:req.result.filter(valid),skipped:req.result.filter(r=>!valid(r)).length});
  });
}
export async function getRecord(id){
  const r=await transaction(['entries'],'readonly',(tx,done)=>{const req=tx.objectStore('entries').get(id);req.onsuccess=()=>done(req.result);});
  if(!valid(r)||!restorable(r))throw Error('This record is missing, damaged, or from an unsupported version.');
  return r;
}
function write(tx,r){
  const {inputs,solution,...summary}=r;
  try{tx.objectStore('entries').put(r);tx.objectStore('summaries').put(summary);}
  catch(error){tx.failureReason=error;tx.abort();}
}
export async function saveRecord(record){
  if(!valid(record))throw Error('Invalid history record.');
  await transaction(['entries','summaries'],'readwrite',tx=>{
    const req=tx.objectStore('summaries').get(record.id);
    req.onsuccess=()=>{if(!req.result)write(tx,record);};
  });notify();
}
export async function editRecord(id,patch){
  await transaction(['entries','summaries'],'readwrite',tx=>{
    const req=tx.objectStore('entries').get(id);
    req.onsuccess=()=>{const r=req.result;if(!valid(r))return;
      if(typeof patch.title==='string'&&patch.title.trim())r.title=patch.title.trim().slice(0,160);
      if(typeof patch.notes==='string')r.notes=patch.notes.slice(0,4000);
      if(typeof patch.favorite==='boolean')r.favorite=patch.favorite;
      write(tx,r);};
  });notify();
}
export async function removeRecords(ids){
  await transaction(['entries','summaries'],'readwrite',tx=>{
    for(const name of ['entries','summaries']){const store=tx.objectStore(name);if(ids===null)store.clear();else for(const id of ids)store.delete(id);}
  });notify();
}
export function storageMessage(e){return e?.name==='QuotaExceededError'?'Browser storage is full. Export or remove selected records and retry.':
  'History could not be accessed. '+(e?.message??'Browser storage may be disabled.')+' No older records were removed.';}

// Live applications recalculate without a submit button. A content key prevents
// revisiting a sample, restoring it or changing only a view from saving it again.
export async function applicationId(category,inputs){
  const bytes=new TextEncoder().encode(JSON.stringify([category,inputs]));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return category+'-'+Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
}
