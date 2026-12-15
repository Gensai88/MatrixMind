import katex from 'katex';
import { levels,topics,materialize } from './problemGenerator.js';
import { counts,defaultConfig,minutes,modes } from './session.js';
import { restorePath } from './answerValidator.js';
export const storageKey='matrixmind-practice-v1';
export const emptyBook=()=>({version:1,config:{...defaultConfig},active:null,history:[]});
function configOK(c) {
  return c && modes.includes(c.mode)&&levels.includes(c.level)&&counts.includes(c.count)&&minutes.includes(c.minutes)&&[0,...minutes].includes(c.examMinutes)
    && Array.isArray(c.topics)&&c.topics.length>0&&c.topics.every(t=>Object.hasOwn(topics,t));
}
function draftOK(d) {
  return d && d.cells && typeof d.cells==='object' && !Array.isArray(d.cells)
    && Object.entries(d.cells).every(([key,v])=>/^\d+:\d+$/.test(key)&&typeof v==='string')
    && (d.number===undefined||typeof d.number==='string')
    && (d.classification===undefined||['','unique','infinite','none'].includes(d.classification))
    && [d.direct,d.singular,d.family].every(v=>v===undefined||typeof v==='boolean')
    && (d.directions===undefined||(Number.isInteger(d.directions)&&d.directions>=1&&d.directions<=5));
}
function pathOK(path,p) {
  if(!Array.isArray(path?.operations)||!Number.isInteger(path.cursor)||path.cursor<0||path.cursor>path.operations.length)return false;
  if(path.operations.length) restorePath(p,path);
  return true;
}
function sessionOK(s) {
  try {
    if(!s||!configOK(s.config)||typeof s.id!=='string'||!Number.isFinite(s.started)||!Number.isFinite(s.entered)
      ||!(s.ended===null||Number.isFinite(s.ended))||!(s.deadline===null||Number.isFinite(s.deadline))
      ||!Array.isArray(s.questions)||!Number.isInteger(s.index)||!s.questions[s.index])return false;
    return s.questions.every(q=>{
      if(!['open','correct','revealed','incorrect','unanswered'].includes(q.status)||!Number.isFinite(q.time)||!Number.isInteger(q.mistakes)
        ||!draftOK(q.draft)||(q.progress!=null&&typeof q.progress!=='string')
        ||(q.feedback!=null&&(typeof q.feedback.message!=='string'||(q.feedback.wrong!=null&&(!Array.isArray(q.feedback.wrong)||!q.feedback.wrong.every(v=>typeof v==='string')))))
        ||!Array.isArray(q.events)||!q.events.every(e=>typeof e.correct==='boolean'&&Number.isFinite(e.at))
        ||!Array.isArray(q.hints)||!q.hints.every(h=>[1,2,3].includes(h.level)&&typeof h.text==='string'&&Array.isArray(h.math)&&h.math.every(v=>typeof v==='string'))) return false;
      // Persisted hint strings, unlike fresh engine output, can be damaged.
      for(const hint of q.hints) for(const line of hint.math) katex.renderToString(line);
      const p=materialize(q.spec);
      return pathOK(q.path,p) && (!q.submitted || (draftOK(q.submitted.draft)&&pathOK(q.submitted.path,p)));
    });
  }catch{return false;}
}
export function readBook(storage) {
  const fallback=emptyBook();
  try {
    const raw=(storage??window.localStorage).getItem(storageKey);
    if(!raw)return {book:fallback,warning:''};
    const data=JSON.parse(raw);
    if(data?.version!==1||!Array.isArray(data.history))throw Error();
    const history=data.history.filter(s=>sessionOK(s)&&s.ended!==null);
    const active=sessionOK(data.active)&&data.active.ended===null?data.active:null;
    const ok=configOK(data.config);
    return {book:{version:1,config:ok?data.config:fallback.config,active,history},warning:history.length!==data.history.length||Boolean(data.active&&!active)||!ok?'Some damaged practice records could not be restored.':''};
  }catch{return {book:fallback,warning:'Practice storage is unavailable or damaged. You can still practice in this tab.'};}
}
export function writeBook(book,storage) {
  try {(storage??window.localStorage).setItem(storageKey,JSON.stringify(book));return true;}catch{return false;}
}
export function replaceSession(book,s) {
  if(s.ended===null) return {...book,active:s};
  return {...book,active:null,history:[s,...book.history.filter(old=>old.id!==s.id)]};
}
export function resetBook(storage) {
  try {(storage??window.localStorage).removeItem(storageKey);return true;}catch{return false;}
}
