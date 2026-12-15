export const speeds = [0.25,0.5,1,1.5,2,3];
export const layouts = ['Animated','Before and after','Complete written solution'];
export const defaults = { speed:1, layout:layouts[0], animate:true, highlight:true, explain:true,
  detailed:false, notation:'standard', decimal:false };
const storageKey = 'matrixmind-visualization-v1';

export function readPreferences(storage) {
  const settings={...defaults};
  try {
    const saved=JSON.parse((storage??window.localStorage).getItem(storageKey));
    if (speeds.includes(saved?.speed)) settings.speed=saved.speed;
    if (layouts.includes(saved?.layout)) settings.layout=saved.layout;
    if (['elementary','standard'].includes(saved?.notation)) settings.notation=saved.notation;
    for (const key of Object.keys(defaults))
      if (typeof defaults[key]==='boolean' && typeof saved?.[key]==='boolean') settings[key]=saved[key];
  } catch { /* Private browsing, obsolete data or malformed JSON: use defaults. */ }
  return settings;
}
export function savePreferences(settings,storage) {
  try { (storage??window.localStorage).setItem(storageKey,JSON.stringify(settings)); } catch { /* Session settings still work. */ }
}

export function visibleFrames(frames,skipZero,layout) {
  return skipZero && layout!=='Complete written solution'?frames.filter(frame=>!frame.zero):frames;
}

// Attach once per solution; the cleanup runs on input replacement or navigation.
export function watchPlayback(clock,doc) {
  const visibility=()=>{ if (doc.hidden) clock.pause(); };
  const editing=e=>{ if (!e.target.closest('.viz-player')) clock.pause(); };
  doc.addEventListener('visibilitychange',visibility);
  doc.addEventListener('input',editing);
  return ()=>{
    clock.pause();
    doc.removeEventListener('visibilitychange',visibility);
    doc.removeEventListener('input',editing);
  };
}

// A boundary button can lose focus when it becomes disabled. Listen on the
// document only while presenting so shortcuts still work from the page body.
export function watchPresentationKeys(doc, clock, last, close) {
  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.altKey || event.metaKey || event.ctrlKey ||
        event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
    if (event.key === ' ' && event.target.closest?.('button,summary')) return;

    const cursor = clock.snapshot().cursor;
    switch (event.key) {
      case ' ': clock.toggle(); break;
      case 'ArrowRight': clock.seek(cursor + 1); break;
      case 'ArrowLeft': clock.seek(cursor - 1); break;
      case 'Home': clock.seek(0); break;
      case 'End': clock.seek(last); break;
      default: return;
    }
    event.preventDefault();
  }
  doc.addEventListener('keydown', onKey);
  return () => doc.removeEventListener('keydown', onKey);
}

// A single pending timeout advances exactly one frame. Manual seeks always pause.
export function createPlayback(length,initialSpeed=1) {
  const last=Math.max(0,length-1), listeners=new Set();
  let state={cursor:0,playing:false}, speed=initialSpeed, timer;
  function update(cursor,playing) {
    clearTimeout(timer);
    state={cursor,playing:playing && cursor<last};
    if (state.playing) timer=setTimeout(()=>update(cursor+1,true),2500/speed);
    listeners.forEach(notify=>notify());
  }
  return {
    snapshot:()=>state,
    subscribe(notify) { listeners.add(notify); return ()=>listeners.delete(notify); },
    toggle() { update(!state.playing && state.cursor===last?0:state.cursor,!state.playing); },
    pause() { if (state.playing) update(state.cursor,false); },
    seek(cursor) { if (Number.isFinite(cursor)) update(Math.min(last,Math.max(0,Math.trunc(cursor))),false); },
    restart() { update(0,true); },
    setSpeed(value) { if (speeds.includes(value) && value!==speed) { speed=value; update(state.cursor,state.playing); } },
  };
}
