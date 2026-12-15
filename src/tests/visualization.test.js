import { describe,it,expect,vi,beforeEach,afterEach } from 'vitest';
import { createPlayback,defaults,layouts,readPreferences,savePreferences,speeds,visibleFrames,watchPlayback,watchPresentationKeys } from '../utils/playback.js';
import { solutionFrames } from '../utils/solutionFrames.js';
import { calculateMatrix } from '../math/matrixOperations.js';
import { calculateRREF } from '../math/rref.js';
import { solveLinearSystem } from '../math/linearSystemSolver.js';
import { calculateDeterminant } from '../math/determinant.js';
import { calculateInverse } from '../math/inverse.js';
import { parseFraction } from '../math/fractions.js';
import { appendOperation,clearHistory,startSession,undo } from '../utils/rowSession.js';

const grid=rows=>rows.map(row=>row.map(v=>parseFraction(String(v))));
describe('playback clock',()=>{
  it('keeps presentation shortcuts at a frame boundary without taking over inputs or the page after exit',()=>{
    const doc = new EventTarget(), clock = createPlayback(4), close = vi.fn();
    const detach = watchPresentationKeys(doc,clock,3,close);
    const press = key => doc.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key}));
    clock.seek(3);
    press('ArrowLeft');
    expect(clock.snapshot().cursor).toBe(2);
    doc.closest = selector => selector.includes('input');
    expect(press('Home')).toBe(true);
    expect(clock.snapshot().cursor).toBe(2);
    doc.closest = () => null;
    expect(press('Escape')).toBe(false);
    expect(close).toHaveBeenCalledOnce();
    detach();
    expect(press('Escape')).toBe(true);
    expect(close).toHaveBeenCalledOnce();
  });
  beforeEach(()=>vi.useFakeTimers());
  afterEach(()=>vi.useRealTimers());
  it('starts paused, then holds each frame for 2.5 seconds',()=>{
    const clock=createPlayback(4);
    expect(clock.snapshot()).toEqual({cursor:0,playing:false});
    clock.toggle();vi.advanceTimersByTime(2499);expect(clock.snapshot().cursor).toBe(0);
    vi.advanceTimersByTime(1);expect(clock.snapshot().cursor).toBe(1);
  });
  it('pauses, resumes from the same frame and stops exactly at the end',()=>{
    const c=createPlayback(3);
    c.toggle();vi.advanceTimersByTime(2500);c.toggle();vi.advanceTimersByTime(10000);
    expect(c.snapshot()).toEqual({cursor:1,playing:false});
    c.toggle();vi.advanceTimersByTime(2500);
    expect(c.snapshot()).toEqual({cursor:2,playing:false});expect(vi.getTimerCount()).toBe(0);
  });
  it.each(speeds)('changes speed while running to %s× with one pending timeout',speed=>{
    const c=createPlayback(3);c.toggle();c.setSpeed(speed);
    expect(vi.getTimerCount()).toBe(1);vi.advanceTimersByTime(Math.ceil(2500/speed));
    expect(c.snapshot().cursor).toBe(1);
  });
  it('restarts from the first frame even after reaching the last',()=>{
    const c=createPlayback(3);c.seek(2);c.restart();
    expect(c.snapshot()).toEqual({cursor:0,playing:true});c.seek(2);c.toggle();expect(c.snapshot().cursor).toBe(0);
  });
  it('seeks, clamps out-of-range jumps, pauses on manual navigation',()=>{
    const c=createPlayback(11);c.toggle();
    for (const [to,want] of [[7,7],[6,6],[-1,0],[14,10],[2.8,2]]) {
      c.seek(to);expect(c.snapshot()).toEqual({cursor:want,playing:false});
    }
    expect(vi.getTimerCount()).toBe(0);
  });
  it.each([0,1])('handles %s frames without a timer',length=>{
    const c=createPlayback(length);c.toggle();c.restart();c.seek(2);
    expect(c.snapshot()).toEqual({cursor:0,playing:false});expect(vi.getTimerCount()).toBe(0);
  });
  it('pauses on hidden tabs and edited inputs; cleanup removes both listeners',()=>{
    const doc=new EventTarget(), clock=createPlayback(4);
    doc.closest=()=>null;
    const cleanup=watchPlayback(clock,doc);
    clock.toggle();doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
    expect(clock.snapshot().playing).toBe(false);
    clock.toggle();doc.dispatchEvent(new Event('input'));expect(vi.getTimerCount()).toBe(0);
    clock.toggle();cleanup();expect(vi.getTimerCount()).toBe(0);
    clock.toggle();doc.dispatchEvent(new Event('input'));expect(clock.snapshot().playing).toBe(true);clock.pause();
  });
  it('rapid toggles never leave overlapping callbacks',()=>{
    const c=createPlayback(8);for(let i=0;i<101;i++) c.toggle();
    expect(vi.getTimerCount()).toBe(1);vi.advanceTimersByTime(2500);expect(c.snapshot().cursor).toBe(1);
  });
  it('cleanup detaches subscribers and cancels the old calculation on input replacement',()=>{
    const c=createPlayback(4),notify=vi.fn(),unsub=c.subscribe(notify);
    c.toggle();unsub();c.pause();
    const next=createPlayback(2);vi.advanceTimersByTime(10000);
    expect(notify).toHaveBeenCalledTimes(1);expect(next.snapshot().cursor).toBe(0);expect(vi.getTimerCount()).toBe(0);
  });
});
describe('visualization preferences',()=>{
  it.each(layouts)('restores layout %s and display settings without changing exact values',layout=>{
    let value;const storage={getItem:()=>value,setItem:(_,v)=>{value=v;}};
    const settings={...defaults,layout,speed:3,decimal:true,animate:false,notation:'elementary'};
    savePreferences(settings,storage);expect(readPreferences(storage)).toEqual(settings);
  });
  it.each(['{','null','{"speed":0,"layout":"retired","animate":"false"}'])('validates invalid or old data',value=>{
    expect(readPreferences({getItem:()=>value})).toEqual(defaults);
  });
  it('restores every zero term in written view without mutating the filtered timeline',()=>{
    const frames=[{title:'start'},{title:'zero',zero:true},{title:'result'}];
    const filtered=visibleFrames(frames,true,'Animated');
    expect(filtered).toEqual([frames[0],frames[2]]);
    expect(visibleFrames(frames,true,'Complete written solution')).toBe(frames);
    expect(visibleFrames(frames,false,'Before and after')).toBe(frames);
  });
  it('survives blocked storage',()=>{
    const storage={getItem(){throw Error();},setItem(){throw Error();}};
    expect(readPreferences(storage)).toEqual(defaults);expect(()=>savePreferences(defaults,storage)).not.toThrow();
  });
});
describe('immutable visualization frames',()=>{
  const a=grid([[1,2],[3,4]]),b=grid([[5,6],[7,8]]);
  it('uses exact partial dot products and reveals only completed output cells',()=>{
    const s=calculateMatrix('Multiplication',a,b),snapshot=structuredClone(s);
    const frames=solutionFrames('matrix',s);
    expect(frames[1].after[0].cutoff).toBe(0);expect(frames[1].result).toContain('=5');
    expect(frames[2].after[0].cutoff).toBe(1);expect(frames[2].result).toContain('=19');
    expect(frames.at(-1).after[0].matrix).toEqual(s.result);expect(s).toEqual(snapshot);
  });
  it.each(['Addition','Subtraction','Scalar multiplication','Transpose'])('maps %s across rectangular inputs',op=>{
    const rect=grid([['1/3',2,3],[4,5,6]]),s=calculateMatrix(op,rect,rect,parseFraction('1/2'));
    const frames=solutionFrames('matrix',s);expect(frames).toHaveLength(7);
    expect(frames.at(-1).after[0].cutoff).toBe(6);
    if(op==='Transpose') expect(frames[2].before[0].cell).toEqual([1,0]);
  });
  it('respects undo and the current manual history baseline',()=>{
    const session=appendOperation(startSession(a),{type:'swap',target:0,source:1});
    expect(solutionFrames('rows',session)[1].before[0].matrix).toEqual(a);
    expect(solutionFrames('rows',undo(session))).toHaveLength(1);
    expect(solutionFrames('rows',clearHistory(session))[0].after[0].matrix).toEqual(session.steps[0].updated);
  });
  it('retains every exact intermediate matrix, selected pivots and nonpivot columns',()=>{
    const s=calculateRREF(grid([[0,2,3],[0,1,2]]),true),frames=solutionFrames('reduction',s);
    expect(frames.filter(f=>f.type).map(f=>f.after[0].matrix)).toEqual(s.steps.map(op=>op.updated));
    expect(frames.some(f=>f.title==='Skip column 1')).toBe(true);
    expect(frames.at(-1).after[0].free).toEqual([0]);
  });
  it('does not invent elementary operations for identity',()=>{
    expect(solutionFrames('reduction',calculateRREF(grid([[1,0],[0,1]]))).filter(f=>f.type)).toHaveLength(0);
  });
  it('places Gaussian back substitution after forward elimination and preserves known terms',()=>{
    const s=solveLinearSystem(grid([[2,3,4],[3,2,7]]));
    const frames=solutionFrames('reduction',s).filter(f=>f.group==='Back substitution');
    expect(frames.map(f=>f.title)).toEqual(['Solve for x2','Solve for x1']);
    expect(frames.at(-1).result).toContain('\\frac{13}{5}');
  });
  it.each(['elimination','permutation','cofactor'])('shows exact %s determinant with unchanged solver data',method=>{
    const s=calculateDeterminant(grid([[0,1,0],[2,3,0],[0,1,4]]),method),snapshot=structuredClone(s);
    const frames=solutionFrames('determinant',s);
    expect(frames.at(-1).formula).toContain('=-8');expect(s).toEqual(snapshot);
    if(method==='permutation') expect(frames.filter(f=>f.zero)).toHaveLength(5);
    if(method==='cofactor') expect(frames.some(f=>f.before?.[0].deleted)).toBe(true);
  });
  it.each(['jordan','adjugate'])('preserves %s stages and handles a singular input',method=>{
    const s=calculateInverse(a,method);
    expect(solutionFrames('inverse',s).at(-1).after[0].matrix).toEqual(s.inverse);
    expect(solutionFrames('inverse',calculateInverse(grid([[1,1],[1,1]]),method)).at(-1).title).toBe('No inverse');
  });
});
