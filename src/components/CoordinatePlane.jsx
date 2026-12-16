import { useRef, useState } from 'react';

const width=640, height=400;
export default function CoordinatePlane({original,points,grid,coordinates,showOriginal}) {
  const [view,setView]=useState({x:0,y:0,scale:32});
  const drag=useRef(null);
  const cx=width/2-view.x*view.scale, cy=height/2+view.y*view.scale;
  const screen=([x,y])=>[cx+x*view.scale,cy-y*view.scale];
  const vertices=shape=>shape.map(p=>screen(p).join(',')).join(' ');
  const step=2**Math.ceil(Math.log2(26/view.scale));
  const ticks=(center,pixels)=>{
    const first=Math.ceil((center-pixels/(2*view.scale))/step);
    return Array.from({length:Math.ceil(pixels/(step*view.scale))+1},(_,i)=>(first+i)*step);
  };
  function pan(dx,dy){setView({...view,x:view.x+dx/view.scale,y:view.y+dy/view.scale});}
  function zoom(f){setView({...view,scale:Math.max(0.000000000000000000000000000000000001,Math.min(256,view.scale*f))});}
  function fit(){
    const all=[...original,...points,[0,0]], x=all.map(p=>p[0]),y=all.map(p=>p[1]);
    const left=Math.min(...x), right=Math.max(...x), low=Math.min(...y),high=Math.max(...y);
    setView({x:(left+right)/2,y:(low+high)/2,scale:Math.min(80,520/Math.max(1,right-left),310/Math.max(1,high-low))});
  }
  function pointer(e){
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse());
    return point;
  }
  return <section className="panel"><h2>Coordinate plane</h2><p className="plane-key">{showOriginal&&<span>Original · dashed</span>} <strong>Transformed · solid</strong></p>
    <svg viewBox="0 0 640 400" className="app-plane" role="img" aria-label="Coordinate plane, positive y upward. Exact vertex coordinates follow the plot."
      onPointerDown={e=>{drag.current={point:pointer(e),view};e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerUp={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}
      onPointerMove={e=>{if (!drag.current)return;const p=pointer(e),v=drag.current.view,start=drag.current.point;
        setView({...v,x:v.x-(p.x-start.x)/v.scale,y:v.y+(p.y-start.y)/v.scale});}}>
      {grid&&<g className="plane-grid">{ticks(view.x,width).map(x=><line key={x} x1={screen([x,0])[0]} y1="0" x2={screen([x,0])[0]} y2={height}/>)}
      {ticks(view.y,height).map(y=><line key={y} x1="0" y1={screen([0,y])[1]} x2={width} y2={screen([0,y])[1]}/>)}</g>}
      <g className="plane-axes"><path d={'M0 '+cy+'H640 M'+cx+' 0V400'}/></g>
      <g className="plane-text"><text x="621" y={Math.min(390,Math.max(17,cy-7))}>x</text><text x={Math.min(620,Math.max(8,cx+6))} y="17">y</text><text x={cx+3} y={cy+15}>0</text></g>
      {showOriginal&&<polygon className="plane-original" points={vertices(original)}/>}
      <polygon className="plane-result" points={vertices(points)}/>
      {points.map(([x,y],i)=>{const [sx,sy]=screen([x,y]);return <g key={i}><circle cx={sx} cy={sy} r="3.5" fill="var(--accent)"/>
        <text className="plane-text" x={sx+6} y={sy-7}>{String.fromCharCode(65+i)}{coordinates?' ('+Number(x.toFixed(2))+', '+Number(y.toFixed(2))+')':''}</text></g>;})}
    </svg>
    <div className="actions">{[['Zoom in',()=>zoom(1.4)],['Zoom out',()=>zoom(1/1.4)],['Pan left',()=>pan(-60,0)],['Pan right',()=>pan(60,0)],['Pan up',()=>pan(0,60)],['Pan down',()=>pan(0,-60)],['Fit shape',fit],['Reset plane',()=>setView({x:0,y:0,scale:32})]].map(([label,fn])=><button className="button" key={label} onClick={fn}>{label}</button>)}</div></section>;
}
