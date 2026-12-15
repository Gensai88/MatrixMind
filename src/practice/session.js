import { materialize,nextSpec,randomSource } from './problemGenerator.js';
import { checkAnswer,scoreFor,restorePath,equalMatrices } from './answerValidator.js';
import { hintFor,rowProgress } from './hintEngine.js';
import { currentMatrix } from '../utils/rowSession.js';
import { matrixForms } from '../math/matrixForms.js';

export const modes=['Guided','Challenge','Timed','Exam'];
export const counts=[5,10,15,20], minutes=[5,10,15,30];
export const defaultConfig={mode:'Guided',level:'Easy',topics:['add'],count:5,minutes:5,examMinutes:0};
const question=spec=>({spec,draft:{cells:{}},path:{operations:[],cursor:0},status:'open',hints:[],mistakes:0,events:[],time:0,flag:false});
export function createSession(config,seed,now=Date.now(),retry) {
  const rand=randomSource(seed), specs=[];
  const fixed=['Exam','Challenge'].includes(config.mode);
  const length=retry?.length??(fixed?config.count:1);
  for(let i=0;i<length;i++) specs.push(retry?.[i]??nextSpec(config,specs,rand(0,0x7fffffff)));
  const limit=config.mode==='Timed'?config.minutes:config.mode==='Exam'?config.examMinutes:0;
  return {id:now+'-'+seed,seed,config:{...config},fixed:fixed||Boolean(retry),started:now,deadline:limit?now+limit*60000:null,
    ended:null,entered:now,index:0,questions:specs.map(question)};
}
export function remaining(s,now=Date.now()) {return s.deadline===null?null:Math.max(0,s.deadline-now);}
function settle(s,now) {
  const questions=s.questions.slice(),q=questions[s.index];
  if(q.status==='open') questions[s.index]={...q,time:q.time+Math.max(0,now-s.entered)};
  return {...s,questions,entered:now};
}
const signature=q=>JSON.stringify([q.draft,q.path]);
function grade(p,q,now,exam=false) {
  const verdict=checkAnswer(p,q);
  if(!exam && (verdict.invalid || q.lastAttempt===signature(q))) return {...q,feedback:verdict};
  const correct=verdict.correct;
  return {...q,status:correct?'correct':exam?'incorrect':'open',feedback:verdict,lastAttempt:signature(q),
    submitted:{draft:q.draft,path:q.path},
    mistakes:q.mistakes+Number(!correct),events:[...q.events,{correct,at:now}]};
}
function finish(session,now) {
  const s=settle(session,now);
  return {...s,ended:now,questions:s.questions.map(q=>{
    if(q.status!=='open')return q;
    const manualAnswer=q.spec.topic==='rref' && !q.draft.direct && (q.ready||q.path.cursor);
    if(s.config.mode==='Exam' && (manualAnswer || q.path.cursor || q.draft.number?.trim() || q.draft.singular || q.draft.classification || Object.values(q.draft.cells).some(v=>v.trim())))
      return grade(materialize(q.spec),q,now,true);
    return {...q,status:q.mistakes?'incorrect':'unanswered'};
  })};
}
export function advanceSession(session,action,now=Date.now()) {
  if(session.ended!==null) return session;
  if(session.deadline!==null && now>=session.deadline) return finish(session,session.deadline);
  if(action.type==='finish') return finish(session,now);
  if(action.type==='tick') return session;
  const s=settle(session,now),q=s.questions[s.index],exam=s.config.mode==='Exam';
  if(action.type==='go'||action.type==='skip') {
    let destination=action.index;
    if(action.type==='skip') {
      s.questions[s.index]={...q,skipped:true};
      destination=s.index+1;
      if(s.fixed&&destination===s.questions.length) destination=s.questions.findIndex(item=>item.status==='open'&&!item.skipped);
    }
    if(destination===s.questions.length && !s.fixed) {
      const specs=s.questions.map(item=>item.spec);
      s.questions.push(question(nextSpec(s.config,specs,s.seed+specs.length)));
    }
    if(Number.isInteger(destination)&&destination>=0 && destination<s.questions.length) s.index=destination;
    return s;
  }
  if(action.type==='flag') {s.questions[s.index]={...q,flag:!q.flag};return s;}
  if(q.status!=='open') return session;
  const p=materialize(q.spec);
  let next=q;
  switch(action.type) {
    case 'draft': next={...q,skipped:false,ready:false,draft:{...q.draft,...action.patch},feedback:null};break;
    case 'path': {
      const matrix=currentMatrix(restorePath(p,action.path));
      next={...q,ready:false,path:action.path,feedback:null};
      if(!exam) {
        next.progress=rowProgress(p,currentMatrix(restorePath(p,q.path)),matrix);
        if(p.topic==='rref' && equalMatrices(matrix,p.answer)) next=grade(p,next,now);
      }
      break;
    }
    case 'progress': {
      if(exam || !['rref','gaussian'].includes(p.topic))return session;
      const matrix=currentMatrix(restorePath(p,q.path)),forms=matrixForms(matrix,p.augmented).full;
      const progress=p.topic==='gaussian'?(forms.ref?'REF reached. Work upward from the last nonzero equation.':'Not yet in REF: place zero rows last and move each leading entry to the right of the one above it.'):
        equalMatrices(matrix,p.answer)?'The current matrix matches the original matrix’s exact RREF.':forms.ref?'REF reached. Normalize pivots and clear their columns above as well as below.':'Work toward echelon form first; an alternative route is allowed.';
      next={...q,progress};break;
    }
    case 'check': if(!exam) next=grade(p,q,now);else next={...q,ready:true};break;
    case 'hint': {
      if(exam || (s.config.mode==='Challenge' && s.questions.reduce((n,item)=>n+item.hints.length,0)>=3)) return session;
      const level=Math.min(3,q.hints.length+1);
      next={...q,hints:[...q.hints,hintFor(p,q,level)]};break;
    }
    case 'reveal':
      if(exam)return session;
      next={...q,status:'revealed',events:[...q.events,{correct:false,at:now}]};break;
    default:return session;
  }
  s.questions[s.index]=next;return s;
}
export function statistics(sessions) {
  const qs=sessions.flatMap(s=>s.questions),events=qs.flatMap(q=>q.events).sort((a,b)=>a.at-b.at);
  const correct=qs.filter(q=>q.status==='correct').length, revealed=qs.filter(q=>q.status==='revealed').length;
  let streak=0,best=0;
  for(const e of events){streak=e.correct?streak+1:0;best=Math.max(streak,best);}
  const completed=qs.filter(q=>['correct','incorrect','revealed'].includes(q.status));
  const graded=qs.reduce((n,q)=>n+q.mistakes+Number(q.status==='correct'),0);
  return {attempted:qs.filter(q=>q.events.length).length,completed:completed.length,correct,revealed,
    incorrect:qs.filter(q=>q.status==='incorrect').length,wrongSubmissions:graded-correct,unanswered:qs.filter(q=>q.status==='unanswered').length,
    accuracy:graded?Math.round(100*correct/graded):null,streak,best,hints:qs.reduce((n,q)=>n+q.hints.length,0),
    points:qs.reduce((n,q)=>n+scoreFor(q).earned,0),max:qs.reduce((n,q)=>n+scoreFor(q).base,0),
    average:completed.length?completed.reduce((n,q)=>n+q.time,0)/completed.length:0};
}
export function topicStats(sessions,topic) {
  return statistics(sessions.map(s=>({...s,questions:s.questions.filter(q=>q.spec.topic===topic)})));
}
export function duration(ms) {
  const seconds=Math.floor(Math.max(0,ms)/1000);
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
