import ExportButton from './ExportButton.jsx';
import { useState } from 'react';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import SolutionPlayer from './SolutionPlayer.jsx';
import { BracketMatrix,SystemResult } from './RrefSummary.jsx';
import { materialize,topics } from '../practice/problemGenerator.js';
import { restorePath,scoreFor } from '../practice/answerValidator.js';
import { duration,statistics,topicStats } from '../practice/session.js';
import { currentMatrix } from '../utils/rowSession.js';
import { tex } from '../utils/fractionTex.js';
import { StatGrid } from './PracticeDashboard.jsx';

export function ProblemStatement({p}) {
  return <><p className="practice-prompt">{p.prompt}</p><div className="practice-matrices">
    <div><strong>{p.augmented?'[A | b]':'A'}</strong><BracketMatrix matrix={p.a} augmented={p.augmented}/></div>
    {p.b&&<div><strong>B</strong><BracketMatrix matrix={p.b}/></div>}
    {p.scalar&&<MathLine>{'k='+tex(p.scalar)}</MathLine>}
  </div>{p.notes.map((line,i)=><div key={i}><small>Operation {i+1}</small><MathLine>{line}</MathLine></div>)}</>;
}
export function ScoreBreakdown({q}) {
  const score=scoreFor(q);
  return <p>Base {score.base} · hints −{score.hints} · incorrect attempts −{score.mistakes} · <strong>{score.earned} points earned</strong>{q.status==='revealed'?' (solution revealed)':''}.</p>;
}
export function WorkedAnswer({p}) {
  return <><h3>Correct answer</h3>{p.augmented?<SystemResult system={p.solution.system} contradiction={p.solution.final[p.solution.contradiction]?.at(-1)}/>:
    p.topic==='det'?<MathLine>{'\\det(A)='+tex(p.answer)}</MathLine>:p.answer?<BracketMatrix matrix={p.answer}/>:<p>Inverse does not exist: the determinant is zero.</p>}
    <SolutionPlayer kind={p.kind} solution={p.solution}/></>;
}
function StudentAnswer({q,p}) {
  const d=q.draft;
  if(q.status==='unanswered')return <p>Not submitted.</p>;
  if(p.topic==='rref'&&!d.direct)return <BracketMatrix matrix={currentMatrix(restorePath(p,q.path))}/>;
  const cols=p.augmented?(d.classification==='infinite'&&d.family?(d.directions??1)+1:1):p.answer?.[0]?.length??p.a[0].length;
  const rows=p.augmented?p.a[0].length-1:p.answer?.length??p.a.length;
  return <>{d.classification&&<p>{d.classification==='none'?'No solution':d.classification==='infinite'?'Infinitely many solutions':'Unique solution'}</p>}
    {d.singular?<p>Inverse does not exist.</p>:p.topic==='det'?<p>{d.number||'No number entered.'}</p>:(!p.augmented||d.classification==='unique'||(d.classification==='infinite'&&d.family))?
      <div className="matrix-scroll"><table className="row-matrix"><tbody>{Array.from({length:rows},(_,i)=><tr key={i}>{Array.from({length:cols},(_,j)=><td key={j}>{d.cells[i+':'+j]||'—'}</td>)}</tr>)}</tbody></table></div>:null}</>;
}
export default function PracticeResults({session:s,again,retry,dashboard}) {
  const [review,setReview]=useState(false),[index,setIndex]=useState(0);
  const summary=statistics([s]),q=s.questions[index],p=materialize(q.spec);
  const performance=[...new Set(s.questions.map(x=>x.spec.topic))].map(id=>[id,topicStats([s],id)]);
  const weakest=performance.filter(([,v])=>v.accuracy!==null).sort((a,b)=>a[1].accuracy-b[1].accuracy)[0];
  const retryable=s.questions.filter(item=>item.status==='incorrect'||item.status==='revealed');
  return <div className="practice-results"><h1>{s.config.mode==='Exam'?'Examination results':'Practice results'}</h1>
    <section className="panel"><h2>{summary.points} / {summary.max} points</h2><StatGrid items={[
      ['Correct',summary.correct],['Incorrect at finish',summary.incorrect],['Incorrect submissions',summary.wrongSubmissions],['Unanswered',summary.unanswered],['Revealed',summary.revealed],
      ['Submission accuracy',summary.accuracy===null?'—':summary.accuracy+'%'],['Hints used',summary.hints],['Best streak',summary.best],
      ['Total time',duration(s.ended-s.started)],['Average / question',duration(s.questions.reduce((n,item)=>n+item.time,0)/s.questions.length)]]}/>
      <h3>Performance by topic</h3>{performance.map(([id,v])=><div className="practice-meter" key={id}><span>{topics[id][0]}</span>
        <progress aria-label={topics[id][0]+' accuracy'} max="100" value={v.accuracy??0}/><small>{v.correct} correct · {v.accuracy===null?'No submissions':v.accuracy+'% accuracy'}</small></div>)}
      <p>{weakest?'Next practice: '+topics[weakest[0]][0]+(weakest[1].accuracy===100?' at a higher difficulty if you feel ready.':' — revisit a worked example before retrying.'):'Try a guided problem to build a performance record.'}</p>
      <div className="actions">{s.ended!=null&&<ExportButton record={{category:'practice',title:s.config.mode+' session',method:s.config.mode,created:s.ended,solution:s,notes:''}}/>}<Button primary onClick={()=>setReview(!review)}>{review?'Hide answer review':'Review Answers'}</Button><Button onClick={again}>Practice Again</Button>
        <Button disabled={!retryable.length} onClick={()=>retry(retryable.map(x=>x.spec))}>Retry Incorrect Questions</Button><Button onClick={()=>dashboard(true)}>Change Difficulty</Button><Button onClick={()=>dashboard(false)}>Return to Practice Dashboard</Button></div></section>
    {review&&<section className="panel"><label className="field">Review question<select value={index} onChange={e=>setIndex(Number(e.target.value))}>{s.questions.map((item,i)=><option key={i} value={i}>{i+1}. {topics[item.spec.topic][0]} · {item.status}</option>)}</select></label>
      <ProblemStatement p={p}/><h3>Your submitted answer</h3>{q.submitted?<StudentAnswer q={{...q,...q.submitted}} p={p}/>:<p>No answer was submitted.</p>}
      {q.feedback&&<p>{q.feedback.message}</p>}<ScoreBreakdown q={q}/><p>{duration(q.time)} spent · {q.hints.length} hints used.</p>
      {q.hints.map((h,i)=><details key={i}><summary>Hint {i+1} · level {h.level}</summary><p>{h.text}</p>{h.math.map((line,j)=><MathLine key={j}>{line}</MathLine>)}</details>)}
      {q.path.operations.length>0&&<details><summary>Replay your row-operation path</summary><SolutionPlayer kind="rows" solution={restorePath(p,q.path)}/></details>}
      <WorkedAnswer p={p}/></section>}
  </div>;
}
