import { LiveCapture,useRestored } from '../components/CalculationCapture.jsx';
import { useEffect, useMemo, useState } from 'react';
import { shapes, reflections, transformation, transformShape, numeric, animationPoints } from '../applications/geometry.js';
import { formatFraction } from '../math/fractions.js';
import { tex, operand } from '../utils/fractionTex.js';
import { decimalText } from '../utils/matrixDisplay.js';
import { BracketMatrix } from '../components/RrefSummary.jsx';
import CoordinatePlane from '../components/CoordinatePlane.jsx';
import { Entry, ExampleButtons, Explanation, SelectField, Table } from '../components/ApplicationTools.jsx';

const defaults={type:'Rotation',angle:'90',x:'2',y:'2',axis:'X-axis',k:'1'};
const sample=[defaults,{...defaults,type:'Scaling'},{...defaults,type:'Translation',x:'3',y:'1'}];
const types=['Rotation','Scaling','Reflection','Horizontal shear','Vertical shear','Translation'];
const display=(f,approx)=>approx?'≈ '+Number(numeric(f).toFixed(6)):formatFraction(f);
const xy=(point,approx)=>'('+point.map(v=>display(v,approx)).join(', ')+')';
const toPlot=points=>points.map(p=>p.map(numeric));
const attempt=fn=>{try{return {value:fn()};}catch(e){return {error:e.message};}};

export default function GeometryStudio() {
  const restored=useRestored('geometry');
  const [shape,setShape]=useState(restored?.shape??'Triangle'),[points,setPoints]=useState(restored?.points??shapes.Triangle);
  const [list,setList]=useState(restored?.operations??[]),[count,setCount]=useState(restored?.operations?.length??0),[spec,setSpec]=useState(restored?.operations?.at(-1)??defaults);
  const [flags,setFlags]=useState({original:true,coordinates:true,grid:true,matrix:true});
  const [position,setPosition]=useState(null),[playing,setPlaying]=useState(false),[planeKey,setPlaneKey]=useState(0);
  const inputs=useMemo(()=>({shape,points,operations:list.slice(0,count)}),[shape,points,list,count]);
  const result=useMemo(()=>attempt(()=>transformShape(points,list.slice(0,count))),[points,list,count]);
  const next=useMemo(()=>attempt(()=>transformation(spec)),[spec]);
  const model=result.value, approximate=model?.steps.some(s=>s.approximate);
  function stop(){setPlaying(false);setPosition(null);}
  function changeShape(name){stop();setShape(name);setPoints(shapes[name]);setList([]);setCount(0);setPlaneKey(k=>k+1);}
  function reset(example=false){
    changeShape('Triangle');setSpec(defaults);setFlags({original:true,coordinates:true,grid:true,matrix:true});
    if(example){setList(sample);setCount(sample.length);}
  }
  function apply(){stop();setList([...list.slice(0,count),{...spec}]);setCount(count+1);}
  function changePoint(i,j,value){stop();setShape('Custom polygon');setPoints(points.map((p,n)=>n===i?p.map((v,k)=>k===j?value:v):p));}
  function play(){if(position===null || position>=count)setPosition(0);setPlaying(true);}
  useEffect(()=>{
    if(!playing)return;
    let frame, previous;
    const tick=time=>{
      if(previous!==undefined){const dt=(time-previous)/1200;setPosition(p=>Math.min(count,p+dt));}
      previous=time;frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(frame);
  },[playing,count]);
  useEffect(()=>{if(playing && position>=count)setPlaying(false);},[playing,position,count]);
  let plotted=model?toPlot(model.final):[];
  if(model && position!==null && position<count){
    const i=Math.floor(position),step=model.steps[i],from=i?model.steps[i-1].points:model.original;
    plotted=animationPoints(toPlot(from),toPlot(step.points),step.spec,position-i);
  }
  const update=(k,v)=>setSpec({...spec,[k]:v});
  const factor=(name,key)=><label className="field">{name}<Entry numeric label={name} value={spec[key]} onChange={v=>update(key,v)}/></label>;
  const columns=['Vertex','Original',...(model?.steps.map((s,i)=>(i+1)+'. '+s.type)??[])];
  const first=model?.original[0];
  const coefficient=f=>approximate?'('+decimalText(f).replace('≈ ','')+')':operand(f);
  const substituted=model?model.combined[0].map((f,i)=>coefficient(f)+(i<2?'\\cdot '+operand(first[i]):'')).join('+'):'';
  return <div className="application"><ExampleButtons reset={()=>reset()} sample={()=>reset(true)}/>
    <div className="app-pair"><section className="panel"><h2>Shape and vertices</h2><SelectField label="Shape" value={shape} options={Object.keys(shapes)} onChange={changeShape}/>
    <Table title="Editable coordinates" headers={['Vertex','x','y']} rows={points.map((p,i)=>[String.fromCharCode(65+i),...p.map((v,j)=><Entry numeric label={'Vertex '+String.fromCharCode(65+i)+' '+('xy'[j])} value={v} onChange={w=>changePoint(i,j,w)}/>)])}/>
    <div className="actions"><button className="button" disabled={points.length>=16} onClick={()=>{stop();setShape('Custom polygon');setPoints([...points,[0,0]]);}}>Add vertex</button>
    <button className="button" disabled={points.length<=3} onClick={()=>{stop();setShape('Custom polygon');setPoints(points.slice(0,-1));}}>Remove last vertex</button>
    <button className="button" onClick={()=>changeShape(shape)}>Reset Shape</button></div></section>
    <section className="panel"><h2>Transformation builder</h2><SelectField label="Transformation" value={spec.type} options={types} onChange={v=>update('type',v)}/>
    {spec.type==='Rotation'&&<><label className="field">Angle: {spec.angle}°<input aria-label="Rotation angle" type="range" min="-360" max="360" value={spec.angle} onChange={e=>update('angle',e.target.value)}/></label>
      <div className="actions">{[0,45,90,180,270,360].map(n=><button className="button" key={n} aria-pressed={Number(spec.angle)===n} onClick={()=>update('angle',String(n))}>{n}°</button>)}</div></>}
    {['Scaling','Translation'].includes(spec.type)&&<div className="actions">{factor(spec.type==='Scaling'?'Horizontal scale':'Translate x','x')}{factor(spec.type==='Scaling'?'Vertical scale':'Translate y','y')}</div>}
    {spec.type==='Reflection'&&<SelectField label="Reflection across" value={spec.axis} options={Object.keys(reflections)} onChange={v=>update('axis',v)}/>}
    {spec.type.includes('shear')&&factor('Shear factor','k')}
    {next.error&&<p role="alert">{next.error}</p>}
    {flags.matrix&&next.value&&<><h3>Next matrix {next.value.approximate?'(approximate)':''}</h3><BracketMatrix matrix={spec.type==='Translation'?next.value.matrix:next.value.matrix.slice(0,2).map(r=>r.slice(0,2))} decimal={next.value.approximate}/></>}
    <div className="actions"><button className="button primary" disabled={!model||!next.value||count>=12} onClick={apply}>Apply Transformation</button>
    <button className="button" disabled={!count} onClick={()=>{stop();setCount(count-1);}}>Undo Transformation</button>
    <button className="button" disabled={count>=list.length} onClick={()=>{stop();setCount(count+1);}}>Redo Transformation</button></div>
    <small>{count} of 12 transformations applied. Apply in the order the shape should move.</small></section></div>
    {!model?<p role="alert" className="panel">{result.error} Fix the coordinates to see the plot.</p>:<>
    <CoordinatePlane key={planeKey} original={toPlot(model.original)} points={plotted} grid={flags.grid} coordinates={flags.coordinates} showOriginal={flags.original}/>
    <section className="panel"><div className="actions"><button className="button primary" disabled={!count||playing} onClick={play}>Play Animation</button>
    <button className="button" disabled={!playing} onClick={()=>setPlaying(false)}>Pause Animation</button>
    {position!==null&&<span>Animation: step {Math.min(count,Math.floor(position)+1)} of {count}</span>}</div><div className="actions">
    {Object.entries({original:'Show Original Shape',coordinates:'Show Coordinates',grid:'Show Grid',matrix:'Show Transformation Matrix'}).map(([key,label])=><label key={key}><input type="checkbox" checked={flags[key]} onChange={e=>setFlags({...flags,[key]:e.target.checked})}/> {label}</label>)}</div></section>
    <section className="panel"><h2>Transformation record</h2><p>{count?'Read across a vertex row to trace its path from the original to the final column.':'The identity leaves each vertex in place. Choose a transformation and apply it to begin.'}</p>
    {approximate&&<p>Non-quarter-turn sine and cosine values are rounded to 12 decimal places. Approximate coordinates below are shown to six decimal places.</p>}
    <Table title="Vertex coordinates by stage" headers={columns} rows={model.original.map((p,i)=>[String.fromCharCode(65+i),xy(p,false),...model.steps.map((step,k)=>xy(step.points[i],model.steps.slice(0,k+1).some(s=>s.approximate)))])}/>
    {flags.matrix&&<><h3>Combined homogeneous matrix</h3><BracketMatrix matrix={model.combined} decimal={approximate}/>
    {model.steps.map((step,i)=><details key={i}><summary>{i+1}. {step.type} matrix</summary><BracketMatrix matrix={step.matrix} decimal={step.approximate}/></details>)}</>}</section>
    <Explanation formula={'P\\prime=T_n\\cdots T_1P,\\qquad x\\prime_A'+(approximate?'\\approx ':'=')+substituted+(approximate?'\\approx '+decimalText(model.final[0][0]).replace('≈ ',''):'='+tex(model.final[0][0]))}>
      <p>A graphics editor maps each vertex column (x, y, 1) to a new position. Each matrix row builds one output coordinate. Rotation mixes x and y with cosine and sine; positive angles turn counterclockwise. Scaling changes distances along each axis, reflection flips directions, and shear slides one coordinate in proportion to the other.</p>
      <p>A linear map fixes the origin. The extra coordinate 1 lets the third column add a translation. For A followed by B, the combined matrix is BA: scaling before a move does not scale the move, but scaling afterward does. The plot reverses the screen’s vertical direction so positive y points up.</p>
    </Explanation>
    {count>0&&<LiveCapture category="geometry" solution={model} inputs={inputs} restored={restored?.points===points && restored.operations===list && count===list.length}/>}</>}</div>;
}
