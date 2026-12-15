import { useMemo,useState } from 'react';
import Button from './Button.jsx';
import RowWorkbench from './RowWorkbench.jsx';
import MatrixDraft from './MatrixDraft.jsx';
import MathLine from './MathLine.jsx';
import { matrixForms } from '../math/matrixForms.js';
import { currentMatrix } from '../utils/rowSession.js';
import { packPath,restorePath } from '../practice/answerValidator.js';
import { topics,materialize } from '../practice/problemGenerator.js';
import { statistics,duration,remaining } from '../practice/session.js';
import { ProblemStatement,WorkedAnswer,ScoreBreakdown } from './PracticeReview.jsx';

function AnswerGrid({q,patch,rows,cols,label}) {
  const [pasteError,setPasteError]=useState('');
  const draft={cells:q.draft.cells,pasteError,setPasteError,update:values=>{setPasteError('');patch({cells:{...q.draft.cells,...values}});}};
  return <MatrixDraft {...{rows,cols,label,draft}} maxChars={132} isHighlighted={(r,c)=>q.feedback?.wrong?.includes(r+':'+c)}/>;
}
function AnswerInput({p,q,patch,dispatch,mode,path}) {
  const d=q.draft,manual=p.topic==='gaussian'||(p.topic==='rref'&&!d.direct);
  const refReady=!manual||matrixForms(currentMatrix(path),p.augmented).full.ref;
  return <>
    {p.topic==='rref'&&<label className="field">Answer method<select value={d.direct?'grid':'manual'} onChange={e=>patch({direct:e.target.value==='grid'})}><option value="manual">Manual row operations</option><option value="grid">Enter final RREF</option></select></label>}
    {manual&&<><p>Click a cell to select its column and row. Choose Source row to mark a pivot. Different valid paths earn the same points.</p>
      <RowWorkbench session={path} practiceMode={mode} setSession={s=>dispatch({type:'path',path:packPath(s)})}/>
      {mode!=='Exam'&&<Button onClick={()=>dispatch({type:'progress'})}>Check current progress</Button>}
      {q.progress&&<p role="status">{q.progress}</p>}</>}
    {p.augmented?<fieldset disabled={!refReady} className="practice-system"><legend>{p.topic==='gaussian'?'Back substitution':'System answer'}</legend>
      {!refReady&&<p>Reach REF to unlock the system answer.</p>}
      <label className="field">Solution classification<select value={d.classification??''} onChange={e=>patch({classification:e.target.value})}>
        <option value="">Select classification</option><option value="unique">Unique solution</option><option value="infinite">Infinitely many solutions</option><option value="none">No solution</option></select></label>
      {d.classification==='infinite'&&<label><input type="checkbox" checked={!!d.family} onChange={e=>patch({family:e.target.checked})}/> Also verify my parametric family</label>}
      {d.classification==='infinite'&&d.family&&<label className="field">Number of independent directions<select value={d.directions??1} onChange={e=>patch({directions:Number(e.target.value)})}>
        {Array.from({length:p.a[0].length-1},(_,i)=><option key={i}>{i+1}</option>)}</select></label>}
      {(d.classification==='unique'||(d.classification==='infinite'&&d.family))&&<>
        <p>{d.classification==='unique'?'Enter x₁, x₂, … from top to bottom.':'First column: a particular solution. Remaining columns: independent direction vectors.'}</p>
        <AnswerGrid {...{q,patch}} rows={p.a[0].length-1} cols={d.classification==='unique'?1:1+(d.directions??1)} label="Variable values"/></>}
    </fieldset>:p.topic==='det'?<label className="field">Your determinant<input autoComplete="off" value={d.number??''} maxLength={132} onChange={e=>patch({number:e.target.value})}/></label>:!manual&&<>
      {p.topic==='inverse'&&<label><input type="checkbox" checked={!!d.singular} onChange={e=>patch({singular:e.target.checked})}/> Inverse does not exist</label>}
      {!d.singular&&<><p>Enter every entry, including zeros. Fractions and exact decimals are equivalent.</p><AnswerGrid {...{q,patch}} rows={(p.answer??p.a).length} cols={(p.answer??p.a)[0].length} label="Your matrix"/></>}</>}
  </>;
}
export default function PracticeSession({s,now,dispatch,dashboard}) {
  const q=s.questions[s.index],p=materialize(q.spec),exam=s.config.mode==='Exam',open=q.status==='open',summary=statistics([s]);
  const path=useMemo(()=>restorePath(p,q.path),[p,q.path]);
  const [showWork,setShowWork]=useState(false);
  const limit=remaining(s,now),last=s.index===s.questions.length-1;
  const completed=s.questions.filter(item=>item.status!=='open'||item.ready).length;
  const hintAvailable=open&&!exam&&(s.config.mode!=='Challenge'||summary.hints<3);
  function finish(){if(!exam||window.confirm('Submit the examination now? Unanswered questions will remain unanswered.')) dispatch({type:'finish'});}
  return <><header className="practice-session-head"><div><small>{s.config.mode} · {q.spec.level}</small><h1>{topics[p.topic][0]}</h1><p>Question {s.index+1}{s.fixed?' of '+s.questions.length:''} · {completed} completed or saved</p></div>
    <div><strong>{limit===null?duration(now-s.started):duration(Math.ceil(limit/1000)*1000)}</strong><small>{limit===null?'Elapsed':'Time left'}</small>{!exam&&<span>{summary.points} pts · streak {summary.streak}</span>}</div></header>
    <progress aria-label="Session progress" value={completed} max={s.questions.length}/>
    <div className="practice-dashboard"><section className="panel practice-question"><h2>Problem</h2><ProblemStatement p={p}/>
      {open?<AnswerInput {...{p,q,dispatch,path}} mode={s.config.mode} patch={patch=>dispatch({type:'draft',patch})}/>:null}
      {q.status==='correct'&&<div className="practice-feedback success" role="status"><strong>✓ Correct</strong><p>{q.feedback?.message}</p><ScoreBreakdown q={q}/><small>Completed in {duration(q.time)}.</small></div>}
      {q.status==='revealed'&&<p className="practice-feedback">Solution revealed · 0 points.</p>}
      {!exam&&open&&q.feedback&&<div className="practice-feedback error" role="status"><strong>{q.feedback.invalid?'Incomplete or invalid answer':'Not quite yet'}</strong><p>{q.feedback.message}</p>
        {q.feedback.wrong?.length>1&&<p>Entries to revisit: {q.feedback.wrong.map(key=>key.split(':').map(v=>Number(v)+1).join(', ')).map(pair=>'('+pair+')').join('; ')}.</p>}</div>}
      {exam&&q.ready&&<p role="status">Answer saved for submission. You may still edit it.</p>}
      <div className="actions">{open&&<Button primary onClick={()=>dispatch({type:'check'})}>{exam?'Save answer':q.feedback&&!q.feedback.invalid?'Retry answer':'Check answer'}</Button>}
        {!exam&&open&&<Button onClick={()=>{if(window.confirm('Reveal the solution and earn zero points for this problem?'))dispatch({type:'reveal'});}}>View solution</Button>}
        {!exam&&!open&&q.status!=='revealed'&&<Button onClick={()=>setShowWork(!showWork)}>{showWork?'Hide solution':'View solution'}</Button>}</div>
      {(q.status==='revealed'||(!open&&showWork))&&<WorkedAnswer p={p}/>}
      <div className="actions practice-bottom"><Button disabled={!s.index} onClick={()=>dispatch({type:'go',index:s.index-1})}>Previous question</Button>
        {(!last||!s.fixed)&&<Button primary={!open} onClick={()=>dispatch({type:'go',index:s.index+1})}>{open?'Next question':'Continue'}</Button>}
        {open&&!q.skipped&&<Button onClick={()=>dispatch({type:'skip'})}>Skip question</Button>}
        <Button onClick={finish}>{exam?'Submit Examination':'Finish session'}</Button></div>
    </section><aside><section className="panel"><h2>Question navigation</h2><div className="practice-nav">
      {s.questions.map((item,i)=><button type="button" key={i} aria-label={'Question '+(i+1)+(item.flag?', flagged':'')+(item.skipped?', skipped':'')} aria-current={i===s.index?'step':undefined}
        onClick={()=>dispatch({type:'go',index:i})}>{i+1}{item.flag?' ⚑':item.status==='correct'?' ✓':item.ready?' •':item.skipped?' ↷':''}</button>)}</div>
      {exam&&<Button onClick={()=>dispatch({type:'flag'})}>{q.flag?'Remove flag':'Flag for review'}</Button>}
      <Button onClick={dashboard}>Back to practice dashboard</Button></section>
      {!exam&&<section className="panel"><h2>Hints</h2><MathLine>{topics[p.topic][2]}</MathLine>
        {s.config.mode==='Challenge'&&<p>{3-summary.hints} hint requests remaining.</p>}
        {q.hints.map((h,i)=><div className="practice-hint" key={i}><strong>Hint {i+1} · level {h.level}</strong><p>{h.text}</p>{h.math.map((line,j)=><MathLine key={j}>{line}</MathLine>)}</div>)}
        <Button disabled={!hintAvailable} onClick={()=>dispatch({type:'hint'})}>Request hint</Button></section>}
    </aside></div></>;
}
