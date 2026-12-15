import { useEffect,useRef,useState } from 'react';
import PracticeDashboard from '../components/PracticeDashboard.jsx';
import PracticeSession from '../components/PracticeSession.jsx';
import PracticeResults from '../components/PracticeReview.jsx';
import { advanceSession,createSession,remaining } from '../practice/session.js';
import { emptyBook,readBook,replaceSession,resetBook,storageKey,writeBook } from '../practice/practiceStorage.js';
import '../styles/rowOperations.css';
import '../styles/matrixCalculator.css';
import '../styles/rref.css';
import '../styles/practice.css';

export default function Practice() {
  const [initial]=useState(()=>readBook()),[book,setBook]=useState(initial.book),ref=useRef(book);
  const [warning,setWarning]=useState(initial.warning),[screen,setScreen]=useState('dashboard'),[selected,select]=useState(null);
  const [now,setNow]=useState(Date.now);
  function commit(next) {
    ref.current=next;setBook(next);
    if(!writeBook(next))setWarning('Browser storage is unavailable or full. This session works here but may not survive refresh.');
  }
  function dispatch(action) {
    const old=ref.current,s=old.active;if(!s)return;
    let updated;
    try {updated=advanceSession(s,action);}
    catch(error) {setWarning('Practice action not applied: '+error.message);return;}
    if(updated!==s)commit(replaceSession(old,updated));
    if(updated.ended!==null){select(updated.id);setScreen('results');}
  }
  useEffect(()=>{
    function sync(e) {
      if(e.key!==storageKey && e.key!==null)return;
      const saved=readBook();ref.current=saved.book;setBook(saved.book);setWarning(saved.warning);
      if(!saved.book.active)setScreen('dashboard');
    }
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  const activeId=book.active?.id;
  useEffect(()=>{
    if(!activeId)return;
    function tick() {
      const stamp=Date.now(),s=ref.current.active;setNow(stamp);
      if(s && remaining(s,stamp)===0)dispatch({type:'tick'});
    }
    tick();const timer=setInterval(tick,500);
    document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
  },[activeId]);
  function start(config,retry) {
    let next=ref.current;
    if(next.active) {
      if(!window.confirm('Finish the unfinished session and start another? Its results will be saved.'))return;
      next=replaceSession(next,advanceSession(next.active,{type:'finish'}));
    }
    const seed=crypto.getRandomValues(new Uint32Array(1))[0],stamp=Date.now();
    const s=createSession(config,seed,stamp,retry);
    commit({...next,config,active:s});setNow(stamp);setScreen('session');
  }
  function reset() {
    if(!window.confirm('Delete all practice statistics, saved sessions and practice preferences in this browser?'))return;
    const next=emptyBook();ref.current=next;setBook(next);setScreen('dashboard');select(null);
    setWarning(resetBook()?'':'Browser storage could not be cleared.');
  }
  const reviewed=book.history.find(s=>s.id===selected);
  return <div className="practice-page">{warning&&<p role="status" className="practice-feedback">{warning}</p>}
    {screen==='session'&&book.active?<PracticeSession key={activeId+':'+book.active.index} s={book.active} now={now} dispatch={dispatch} dashboard={()=>setScreen('dashboard')}/>:
      screen==='results'&&reviewed?<PracticeResults key={reviewed.id} session={reviewed} again={()=>start(reviewed.config)} retry={specs=>start(reviewed.config,specs)}
        dashboard={focus=>{setScreen('dashboard');if(focus)requestAnimationFrame(()=>document.querySelector('.practice-fields label:nth-child(2) select')?.focus());}}/>:
      <PracticeDashboard {...{book,reset}} onConfig={patch=>commit({...ref.current,config:{...ref.current.config,...patch}})} start={()=>start(book.config)}
        resume={()=>{dispatch({type:'tick'});if(ref.current.active)setScreen('session');}} review={id=>{select(id);setScreen('results');}}/>}
  </div>;
}
