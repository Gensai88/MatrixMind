import { Plus, Minus, X, Hash, FlipHorizontal, ArrowLeftRight, ListOrdered, Triangle, Equal, Square, Undo2, Shuffle, Play } from 'lucide-react';
import Button from './Button.jsx';
import { topics,levels } from '../practice/problemGenerator.js';
import { modes,counts,minutes,statistics,topicStats,duration } from '../practice/session.js';

const icons={add:Plus,subtract:Minus,multiply:X,scalar:Hash,transpose:FlipHorizontal,rows:ArrowLeftRight,rref:ListOrdered,gaussian:Triangle,systems:Equal,det:Square,inverse:Undo2,mixed:Shuffle};
export function StatGrid({items}) {
  return <dl className="practice-stats">{items.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
function Selector({label,value,options,change}) {
  return <label className="field">{label}<select value={value} onChange={e=>change(e.target.value)}>{options.map(v=><option key={v} value={v}>{v===0?'No time limit':v}</option>)}</select></label>;
}
export default function PracticeDashboard({book,onConfig,start,resume,review,reset}) {
  const {config,active,history}=book, sessions=active?[...history,active]:history;
  const stats=statistics(sessions), ids=Object.keys(topics), mixed=config.topics.length===ids.length;
  function choose(id) {
    if(id==='mixed')return onConfig({topics:ids});
    if(config.mode!=='Exam'||mixed)return onConfig({topics:[id]});
    const selected=config.topics.includes(id)?config.topics.filter(t=>t!==id):[...config.topics,id];
    if(selected.length)onConfig({topics:selected});
  }
  return <>
    <header className="practice-intro"><div><h1>Welcome to Practice Mode</h1><p>Solve a problem on your own, then compare your reasoning with the exact solution.</p></div></header>
    {active && <section className="panel practice-resume"><div><h2>Unfinished {active.config.mode.toLowerCase()} session</h2><p>Question {active.index+1} · {active.config.level}</p></div><Button primary onClick={resume}>Resume practice</Button></section>}
    <div className="practice-dashboard"><section className="panel"><div className="section-head"><h2>Set up practice</h2><Button primary icon={Play} onClick={start}>Start Practice</Button></div>
      <div className="practice-fields"><Selector label="Game mode" value={config.mode} options={modes} change={mode=>onConfig({mode})}/>
        <Selector label="Difficulty" value={config.level} options={levels} change={level=>onConfig({level})}/>
        {['Exam','Challenge'].includes(config.mode)&&<Selector label="Question count" value={config.count} options={counts} change={n=>onConfig({count:Number(n)})}/>}
        {config.mode==='Timed'&&<Selector label="Time limit (minutes)" value={config.minutes} options={minutes} change={n=>onConfig({minutes:Number(n)})}/>}
        {config.mode==='Exam'&&<Selector label="Exam time limit (minutes)" value={config.examMinutes} options={[0,...minutes]} change={n=>onConfig({examMinutes:Number(n)})}/>}
      </div>
      <p>{{Guided:'Practice at your own pace with hints and worked solutions.',Challenge:'Finish the question set with three hint requests shared across the session.',Timed:'Solve as many problems as you can before the countdown ends.',Exam:'Select one or more topics. Answers are graded together after submission; no hints or reveals.'}[config.mode]}</p>
      <h3>Choose {config.mode==='Exam'?'topics':'a topic'}</h3>
      <div className="practice-topics">{[...Object.entries(topics),['mixed',['Mixed Practice','Draw questions from every topic.']]].map(([id,[name,desc]])=>{
        const Icon=icons[id],data=id==='mixed'?stats:topicStats(sessions,id);
        return <button type="button" key={id} aria-pressed={id==='mixed'?mixed:!mixed&&config.topics.includes(id)} onClick={()=>choose(id)}>
          <Icon size={19}/><span><strong>{name}</strong><small>{desc}</small><small>{config.level}{data.attempted>0 && ' · '+data.completed+' completed'+(data.accuracy!==null?' · '+data.accuracy+'% accuracy':'')}</small></span></button>;
      })}</div>
      <details open><summary>How scoring works</summary><p>Easy: 100 points · Medium: 200 · Hard: 300. Each level 1, 2 or 3 hint costs 10%, 15% or 25% of base points. Each distinct incorrect submission costs 10%. Revealing earns zero. Points never go below zero and time does not affect them.</p></details>
    </section>
    <aside><section className="panel"><h2>Your performance</h2>
      {!stats.attempted?<p>No graded practice yet. Your first attempt will appear here.</p>:<><StatGrid items={[
        ['Attempted',stats.attempted],['Completed',stats.completed],['Correct',stats.correct],['Submission accuracy',stats.accuracy===null?'—':stats.accuracy+'%'],
        ['Current streak',stats.streak],['Best streak',stats.best],['Average completion',duration(stats.average)],['Total points',stats.points],
        ['Highest session score',Math.max(0,...history.map(s=>statistics([s]).points))]]}/>
        {stats.accuracy!==null&&<progress aria-label="Overall submission accuracy" value={stats.accuracy} max="100"/>}</>}
    </section><section className="panel"><h2>Recent sessions</h2>
      {!history.length?<p>No completed sessions yet.</p>:<div className="practice-records">{history.map(s=><button type="button" key={s.id} onClick={()=>review(s.id)}>
        <strong>{s.config.mode} · {s.config.level}</strong><span>{new Date(s.ended).toLocaleString()} · {statistics([s]).points} pts</span></button>)}</div>}
      {(history.length>0||active)&&<Button onClick={reset}>Reset practice statistics</Button>}
    </section></aside></div>
  </>;
}
