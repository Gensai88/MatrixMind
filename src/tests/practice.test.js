import {describe,it,expect,vi} from 'vitest';
import {topics,levels,materialize,nextSpec,fingerprint} from '../practice/problemGenerator.js';
import {checkAnswer,packPath,scoreFor} from '../practice/answerValidator.js';
import {hintFor} from '../practice/hintEngine.js';
import {advanceSession,createSession,defaultConfig,remaining,statistics} from '../practice/session.js';
import {emptyBook,readBook,writeBook,replaceSession,resetBook} from '../practice/practiceStorage.js';
import {calculateRREF} from '../math/rref.js';
import {calculateDeterminant} from '../math/determinant.js';
import {verifyInverse} from '../math/inverse.js';
import {verifySolution} from '../math/linearSystemSolver.js';
import {formatFraction,parseFraction,add,multiply} from '../math/fractions.js';
import {appendOperation,startSession} from '../utils/rowSession.js';

const cells=matrix=>Object.fromEntries(matrix.flatMap((row,i)=>row.map((v,j)=>[i+':'+j,formatFraction(v)])));
const make=(overrides={})=>createSession({...defaultConfig,...overrides},19,1000);
const qFor=(p,draft={})=>({...make().questions[0],spec:{topic:p.topic,level:p.level,seed:1},draft:{cells:{},...draft}});
const correctDraft=p=>p.topic==='det'?{number:formatFraction(p.answer)}:p.topic==='inverse'&&!p.answer?{singular:true}:p.augmented?
  {classification:p.solution.system.type,cells:p.solution.vectors?cells(p.solution.vectors.particular.map(v=>[v])):{}}:{direct:true,cells:cells(p.answer)};
const forwardPath=p=>({operations:p.solution.steps.map(s=>({type:s.type,target:s.target,source:s.source,scalar:s.scalar&&formatFraction(s.scalar)})),cursor:p.solution.steps.length});
const act=(s,type,options={},time=2000)=>advanceSession(s,{type,...options},time);
function findSystem(type,topic='systems') {
  for(let seed=0;seed<100;seed++){const p=materialize({topic,level:'Hard',seed});if(p.solution.system.type===type)return p;}
  throw Error('Missing seeded '+type+' example');
}

describe('seeded generator and engine-based answers',()=>{
  it.each(levels.flatMap(level=>Object.keys(topics).map(topic=>[topic,level])))('%s · %s validates dimensions and answers across seeds',(topic,level)=>{
    const [lo,hi]={Easy:[1,2],Medium:[2,3],Hard:[3,5]}[level];
    for(let seed=1;seed<=8;seed++) {
      const spec={topic,level,seed},p=materialize(spec);
      expect(fingerprint(materialize({...spec}))).toBe(fingerprint(p));
      expect(p.a.length).toBeGreaterThanOrEqual(lo);expect(p.a.length).toBeLessThanOrEqual(hi);
      expect(p.a[0].length-Number(p.augmented)).toBeLessThanOrEqual(hi);
      if(topic==='multiply')expect(p.a[0].length).toBe(p.b.length);
      if(topic==='rref')expect(p.solution.steps.length).toBeGreaterThan(0);
      if(topic==='det')expect(p.answer).toEqual(calculateDeterminant(p.a,'cofactor').value);
      if(topic==='inverse'&&p.answer)expect(verifyInverse(p.a,p.answer).verified).toBe(true);
      if(p.augmented)expect(verifySolution(p.solution).valid).toBe(true);
      const q=qFor(p,correctDraft(p));if(topic==='gaussian')q.path=forwardPath(p);
      expect(checkAnswer(p,q).correct).toBe(true);
      for(const l of [1,2,3]) expect(hintFor(p,q,l).text.length).toBeGreaterThan(0);
    }
  });
  it('uses bounded duplicate avoidance for a fixed set',()=>{
    const config={...defaultConfig,mode:'Challenge',count:20,topics:['multiply']},s=createSession(config,22,0);
    expect(new Set(s.questions.map(q=>fingerprint(materialize(q.spec)))).size).toBe(20);
    expect(nextSpec(config,[],9)).toEqual(nextSpec(config,[],9));
  });
  it('constructs real singular, incompatible and underdetermined systems',()=>{
    for(const type of ['unique','infinite','none']){
      const p=findSystem(type);expect(p.solution.system.type).toBe(type);
      if(type!=='unique')expect(p.a.at(-1).slice(0,-1)).toEqual(p.a[0].slice(0,-1).map(v=>multiply(v,parseFraction('2'))));
    }
    expect(Array.from({length:15},(_,seed)=>materialize({topic:'inverse',level:'Hard',seed})).some(p=>p.answer===null)).toBe(true);
  });
});
describe('exact marking, row work and hints',()=>{
  const a=[[parseFraction('1/2'),parseFraction('-3/4')]];
  const p={topic:'add',answer:a};
  it('accepts equivalent decimals and unreduced fractions',()=>{
    expect(checkAnswer(p,qFor(p,{cells:{'0:0':'2/4','0:1':'-0.75'}})).correct).toBe(true);
  });
  it('identifies incorrect positions, and separates invalid from wrong attempts',()=>{
    expect(checkAnswer(p,qFor(p,{cells:{'0:0':'0.5','0:1':'0'}})).wrong).toEqual(['0:1']);
    for(const text of ['','1/0','bad'])expect(checkAnswer(p,qFor(p,{cells:{'0:0':text}})).invalid).toBe(true);
  });
  it('accepts an alternative elementary path to the exact RREF',()=>{
    const a=[[1,2],[0,2]].map(row=>row.map(v=>parseFraction(String(v))));
    const p={topic:'rref',a,answer:calculateRREF(a).final};
    let path=startSession(a);
    path=appendOperation(path,{type:'replace',target:0,source:1,scalar:parseFraction('-1')});
    path=appendOperation(path,{type:'scale',target:1,scalar:parseFraction('1/2')});
    expect(checkAnswer(p,{...qFor(p),path:packPath(path)}).correct).toBe(true);
  });
  it('bases the next RREF hint on the current matrix instead of the original trace',()=>{
    const a=[[2,1],[0,1]].map(row=>row.map(v=>parseFraction(String(v))));
    const p={topic:'rref',a,augmented:false},q=qFor(p);
    const hint=hintFor(p,q,3);
    q.path=packPath(appendOperation(startSession(a),{type:'scale',target:0,scalar:parseFraction('1/2')}));
    expect(hintFor(p,q,3).math).not.toEqual(hint.math);
  });
  it('accepts a shifted particular solution and scaled directions, rejects missing span',()=>{
    const p=findSystem('infinite'),{particular,directions}=p.solution.vectors;
    const family=particular.map((v,i)=>[add(v,directions[0][i]),...directions.map(row=>multiply(row[i],parseFraction('-2')))]);
    const draft={classification:'infinite',family:true,directions:directions.length,cells:cells(family)};
    expect(checkAnswer(p,qFor(p,draft)).correct).toBe(true);
    expect(checkAnswer(p,qFor(p,{...draft,cells:cells(family.map(row=>[row[0],...directions.map(()=>parseFraction('0'))]))})).correct).toBe(false);
  });
  it('requires genuine REF before Gaussian grading',()=>{
    const p=findSystem('unique','gaussian'),q=qFor(p,correctDraft(p));
    expect(checkAnswer(p,q).invalid).toBe(true);
    q.path=forwardPath(p);expect(checkAnswer(p,q).correct).toBe(true);
  });
});
describe('session lifecycle and scoring',()=>{
  it('deducts hints and mistakes once, and cannot award a second score',()=>{
    let s=make({topics:['det']});
    for(let i=0;i<3;i++)s=act(s,'hint');
    s=act(s,'draft',{patch:{number:'-999'}});s=act(s,'check');s=act(s,'check');
    expect(s.questions[0].mistakes).toBe(1);
    s=act(s,'draft',{patch:correctDraft(materialize(s.questions[0].spec))});s=act(s,'check');s=act(s,'check');
    expect(scoreFor(s.questions[0])).toEqual({base:100,hints:50,mistakes:10,earned:40});
    expect(statistics([s])).toMatchObject({correct:1,points:40,accuracy:50,best:1});
  });
  it('limits challenge hints across questions but not guided help; reveal ends earning',()=>{
    let s=make({mode:'Challenge'});for(let i=0;i<5;i++)s=act(s,'hint');
    s=act(s,'go',{index:1});s=act(s,'hint');expect(s.questions[1].hints).toHaveLength(0);
    let guided=make();for(let i=0;i<8;i++)guided=act(guided,'hint');
    expect(guided.questions[0].hints).toHaveLength(8);
    guided=act(guided,'reveal');expect(scoreFor(guided.questions[0]).earned).toBe(0);
    expect(act(guided,'check')).toBe(guided);
  });
  it('clamps earned points to zero and preserves unanswered records',()=>{
    expect(scoreFor({...make().questions[0],status:'correct',mistakes:20}).earned).toBe(0);
    const s=act(make({mode:'Challenge'}),'finish');expect(statistics([s]).unanswered).toBe(5);
  });
  it('defers all exam grading, disables help and keeps flags and navigation',()=>{
    let s=make({mode:'Exam',topics:['det']});
    expect(act(s,'hint')).toBe(s);expect(act(s,'reveal')).toBe(s);
    s=act(s,'draft',{patch:correctDraft(materialize(s.questions[0].spec))});s=act(s,'check');s=act(s,'flag');s=act(s,'go',{index:1});
    expect(s.questions[0]).toMatchObject({status:'open',ready:true,flag:true,mistakes:0});
    s=act(s,'finish');expect(statistics([s])).toMatchObject({correct:1,unanswered:4,accuracy:100});
    expect(act(s,'finish')).toBe(s);
  });
  it('keeps skipped questions accessible and does not turn skipping into a wrong answer',()=>{
    let s=make({mode:'Challenge'});
    s=act(s,'skip');expect(s.index).toBe(1);expect(s.questions[0].skipped).toBe(true);
    s=act(s,'go',{index:4});s=act(s,'skip');expect(s.index).toBe(1);
    expect(statistics([act(s,'finish')])).toMatchObject({incorrect:0,unanswered:5,points:0});
  });
  it('awards manual RREF exactly once without charging for progress checks or a detour',()=>{
    let s=make({topics:['rref']});const p=materialize(s.questions[0].spec);
    s=act(s,'progress');expect(s.questions[0].mistakes).toBe(0);
    let path=startSession(p.a);
    path=appendOperation(path,{type:'scale',target:0,scalar:parseFraction('2')});
    path=appendOperation(path,{type:'scale',target:0,scalar:parseFraction('1/2')});
    for(const op of p.solution.steps)path=appendOperation(path,op);
    s=act(s,'path',{path:packPath(path)});
    expect(s.questions[0].status).toBe('correct');expect(statistics([act(s,'check')]).points).toBe(100);
  });
  it('grades the recorded exam draft on expiry and rejects a late edit',()=>{
    let s=make({mode:'Exam',topics:['det'],examMinutes:5});
    const number=formatFraction(materialize(s.questions[0].spec).answer);
    s=act(s,'draft',{patch:{number}});s=act(s,'draft',{patch:{number:'99999'}},s.deadline);
    expect(s.questions[0].submitted.draft.number).toBe(number);expect(s.questions[0].status).toBe('correct');
    expect(s.ended).toBe(s.deadline);
  });
  it('uses the stored wall-clock deadline after a hidden tab or refresh',()=>{
    vi.useFakeTimers();
    try {
      vi.setSystemTime(1000);let s=make({mode:'Timed'});const saved=JSON.stringify(s);
      vi.advanceTimersByTime(301000);s=advanceSession(JSON.parse(saved),{type:'hint'});
      expect(s.ended).toBe(301000);expect(remaining(s)).toBe(0);expect(statistics([s]).unanswered).toBe(1);
    } finally {vi.useRealTimers();}
  });
});
describe('browser-local practice records',()=>{
  const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
  it('round-trips drafts and completed sessions and never duplicates the same session',()=>{
    const db=storage();let s=act(make(),'draft',{patch:{cells:{'0:0':'3/4'}}});
    let book=replaceSession(emptyBook(),s);writeBook(book,db);expect(readBook(db).book.active).toEqual(s);
    s=act(s,'finish');book=replaceSession(replaceSession(book,s),s);expect(book.history).toHaveLength(1);
    writeBook(book,db);expect(readBook(db).book.history[0].id).toBe(s.id);
    expect(resetBook(db)).toBe(true);expect(readBook(db).book.history).toEqual([]);
  });
  it('recovers from unavailable storage or corrupted records',()=>{
    expect(readBook({getItem:()=>'{bad'}).warning).not.toBe('');
    expect(readBook({getItem:()=>JSON.stringify({...emptyBook(),history:[{bad:true}]})}).book.history).toEqual([]);
    const malformed=make();malformed.questions[0].draft.number={bad:true};
    expect(readBook({getItem:()=>JSON.stringify({...emptyBook(),active:malformed})}).book.active).toBe(null);
    expect(writeBook(emptyBook(),{setItem(){throw Error();}})).toBe(false);
  });
});
