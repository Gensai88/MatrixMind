import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play, Presentation, RotateCcw, SkipBack, SkipForward, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button.jsx';
import VisualizationFrame from './VisualizationFrame.jsx';
import { solutionFrames } from '../utils/solutionFrames.js';
import { createPlayback, layouts, readPreferences, savePreferences, speeds, visibleFrames, watchPlayback } from '../utils/playback.js';
import '../styles/visualization.css';

function PlaybackControls({clock,state,last,settings,update}) {
  const {cursor,playing}=state;
  return <div className="viz-controls">
    <div className="viz-buttons">
      <Button icon={SkipBack} disabled={!cursor} onClick={()=>clock.seek(0)}>First step</Button>
      <Button icon={ChevronLeft} disabled={!cursor} onClick={()=>clock.seek(cursor-1)}>Previous step</Button>
      <Button primary icon={playing?Pause:Play} disabled={!last} onClick={clock.toggle}>{playing?'Pause':cursor>0&&cursor<last?'Resume':'Play'}</Button>
      <Button icon={ChevronRight} disabled={cursor===last} onClick={()=>clock.seek(cursor+1)}>Next step</Button>
      <Button icon={SkipForward} disabled={cursor===last} onClick={()=>clock.seek(last)}>Last step</Button>
      <Button icon={RotateCcw} disabled={!last} onClick={clock.restart}>Restart</Button>
    </div>
    <div className="viz-scrub"><label>Step {cursor+1} of {last+1}<input aria-label="Solution progress" aria-valuetext={'Step '+(cursor+1)+' of '+(last+1)} type="range" min="0" max={last} value={cursor} disabled={!last} onChange={e=>clock.seek(Number(e.target.value))}/></label>
      <label>Speed <select aria-label="Playback speed" value={settings.speed} onChange={e=>update('speed',Number(e.target.value))}>{speeds.map(v=><option value={v} key={v}>{v}×</option>)}</select></label></div>
  </div>;
}

function Timeline({frames,cursor,seek}) {
  const list=useRef(null);
  const groups=useMemo(()=>{
    const result=[];
    frames.forEach((f,i)=>{
      if (result.at(-1)?.title!==f.group) result.push({title:f.group,start:i,items:[]});
      result.at(-1).items.push(f);
    });
    return result;
  },[frames]);
  useLayoutEffect(()=>{
    const active=list.current.querySelector('[aria-current="step"]');
    if (!active) return;
    active.closest('details').open=true;
    const rect=active.getBoundingClientRect(), bounds=list.current.getBoundingClientRect();
    if (rect.bottom>bounds.bottom) list.current.scrollTop+=rect.bottom-bounds.bottom;
    if (rect.top<bounds.top) list.current.scrollTop+=rect.top-bounds.top;
  },[cursor,frames]);
  return <nav className="viz-timeline" aria-label="Solution timeline" ref={list}>
    {groups.map(({title,start,items})=><details key={start}><summary>{title} <small>({items.length})</small></summary>
      {items.map((f,j)=>{const n=start+j; return <button type="button" key={n} onClick={()=>seek(n)} aria-current={cursor===n?'step':undefined}>
        {n<cursor?'✓ ':''}{n+1}. {f.title}</button>;})}</details>)}
  </nav>;
}

function Player({frames,allFrames,settings,update,filter}) {
  const clock=useMemo(()=>createPlayback(frames.length),[frames]);
  const state=useSyncExternalStore(clock.subscribe,clock.snapshot);
  const {cursor}=state,last=frames.length-1;
  const [present,setPresent]=useState(false);
  const dialog=useRef(null), trigger=useRef(null), heading=useRef(null);
  const ownedFullscreen=useRef(false), restoreFocus=useRef(false);
  const [fullscreen,setFullscreen]=useState(false), [screenNotice,setScreenNotice]=useState('');
  useLayoutEffect(()=>{clock.setSpeed(settings.speed);},[clock,settings.speed]);
  useEffect(()=>watchPlayback(clock,document),[clock]);
  useLayoutEffect(()=>{
    if (!present) {
      if (restoreFocus.current) {trigger.current?.focus();restoreFocus.current=false;}
      return;
    }
    const modal=dialog.current;
    modal.showModal();heading.current.focus();restoreFocus.current=true;
    function syncScreen() {
      setFullscreen(Boolean(document.fullscreenElement));
      if (!document.fullscreenElement) ownedFullscreen.current=false;
    }
    syncScreen();setScreenNotice('');
    document.addEventListener('fullscreenchange',syncScreen);
    return ()=>{
      document.removeEventListener('fullscreenchange',syncScreen);
      modal.close();
      if (ownedFullscreen.current && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      ownedFullscreen.current=false;
    };
  },[present]);
  async function toggleScreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {await document.documentElement.requestFullscreen();ownedFullscreen.current=true;}
    } catch {setScreenNotice('Browser fullscreen is unavailable here. Presentation mode still works.');}
  }
  function keyDown(e) {
    if (e.key==='Escape') {e.preventDefault();setPresent(false);return;}
    if (e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select,[contenteditable=true]')) return;
    if (e.key===' ' && e.target.closest('button,summary')) return;
    const actions={' ':clock.toggle,ArrowRight:()=>clock.seek(cursor+1),ArrowLeft:()=>clock.seek(cursor-1),Home:()=>clock.seek(0),End:()=>clock.seek(last)};
    if (actions[e.key]) {e.preventDefault();actions[e.key]();}
  }
  const frame=frames[cursor],written=settings.layout===layouts[2];
  // Limit expensive matrix/KaTeX rendering, but never omit a written step (including zero terms).
  const writtenIndex=written?allFrames.indexOf(frame):0, pageSize=5;
  const start=Math.floor(writtenIndex/pageSize)*pageSize;
  function layout(value) { clock.pause();update('layout',value); }
  const content=<>
    <div className="section-head"><h2 tabIndex="-1" ref={heading}>Solution player</h2>
      {present?<div className="actions">{document.fullscreenEnabled && <Button onClick={toggleScreen}>{fullscreen?'Leave browser fullscreen':'Browser fullscreen'}</Button>}
        <Button onClick={()=>setPresent(false)}>Exit presentation mode</Button></div>:
        <button className="button" type="button" ref={trigger} onClick={()=>setPresent(true)}><Presentation size={17}/> Enter presentation mode</button>}</div>
    {present && screenNotice && <p role="status">{screenNotice}</p>}
    <div className="viz-options"><label>View <select aria-label="Visualization layout" value={settings.layout} onChange={e=>layout(e.target.value)}>{layouts.map(l=><option key={l}>{l}</option>)}</select></label>
      {filter}
      <details><summary>Visualization settings</summary><div className="viz-settings">
        {[['animate','Animation'],['highlight','Highlighting'],['explain','Explanations'],['detailed','Detailed computations'],['decimal','Decimal matrix entries']].map(([k,label])=>
          <label key={k}><input type="checkbox" checked={settings[k]} onChange={e=>update(k,e.target.checked)}/> {label}</label>)}
        <label>Row notation <select value={settings.notation} onChange={e=>update('notation',e.target.value)}><option value="standard">Standard</option><option value="elementary">Elementary</option></select></label>
      </div></details></div>
    <PlaybackControls {...{clock,state,last,settings,update}}/>
    <div className="viz-workspace"><div className="viz-stage">
      {written?<>
        <p>Written steps {start+1}–{Math.min(start+pageSize,allFrames.length)} of {allFrames.length}</p>
        {allFrames.slice(start,start+pageSize).map((f,j)=><div key={start+j} aria-current={f===frame?'step':undefined}><VisualizationFrame frame={f} previous={allFrames[start+j-1]} settings={settings} written/></div>)}
        <div className="actions"><Button disabled={!start} onClick={()=>clock.seek(start-pageSize)}>Previous written page</Button>
          <Button disabled={start+pageSize>=last+1} onClick={()=>clock.seek(start+pageSize)}>Next written page</Button></div>
      </>:<VisualizationFrame key={cursor} frame={frame} previous={frames[cursor-1]} settings={settings}/>}
    </div><Timeline frames={frames} cursor={cursor} seek={clock.seek}/></div>
    {present && <small>Space: play/pause · ← →: step · Home / End: first / last · Esc: exit</small>}
  </>;
  return <section className="panel viz-player" aria-label="Interactive solution player">
    {present?<dialog ref={dialog} className="viz-player viz-presentation" aria-label="Classroom presentation" onKeyDown={keyDown} onCancel={()=>setPresent(false)}>{content}</dialog>:content}
  </section>;
}

export default function SolutionPlayer({kind,solution,verification}) {
  const [settings,setSettings]=useState(()=>readPreferences());
  const [skip,setSkip]=useState(false);
  const allFrames=useMemo(()=>{
    const steps=solutionFrames(kind,solution);
    if (verification) steps.push({group:'Verification',title:'Check both identity products',
      after:[{label:'A × inverse',matrix:verification.left.result},{label:'Inverse × A',matrix:verification.right.result}],
      why:verification.verified?'Both exact products are identity. The computed matrix undoes A in either order.':'At least one product differs from identity.'});
    return steps;
  },[kind,solution,verification]);
  const written=settings.layout===layouts[2];
  const frames=useMemo(()=>visibleFrames(allFrames,skip,written?layouts[2]:layouts[0]),[skip,written,allFrames]);
  function update(key,value) {setSettings(prev=>({...prev,[key]:value}));}
  useEffect(()=>savePreferences(settings),[settings]);
  const filter=allFrames.some(f=>'zero' in f) && <label><input type="checkbox" checked={skip&&!written} disabled={written}
    onChange={e=>setSkip(e.target.checked)}/> Skip zero contributions</label>;
  return <Player {...{frames,allFrames,settings,update,filter}}/>;
}
