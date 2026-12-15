import { useLayoutEffect, useRef, useState } from 'react';
import { formatFraction } from '../math/fractions.js';
import { decimalText } from '../utils/matrixDisplay.js';
import { operand, tex } from '../utils/fractionTex.js';
import MathLine from './MathLine.jsx';

const at=(pair,r,c)=>pair?.[0]===r && pair[1]===c;
function mark(b,r,c) {
  if (at(b.pivot,r,c)) return 'Pivot';
  if (at(b.eliminate,r,c)) return b.reveal?'Cleared':'Eliminate';
  if (at(b.cell,r,c)||b.permutation?.[r]===c) return 'Selected';
  if (b.deleted && (b.deleted[0]===r||b.deleted[1]===c)) return 'Deleted';
  if (r===b.target) return 'Target';
  if (r===b.source || r===b.row || c===b.col) return 'Source';
  if (c===r && r<=b.diagonal) return 'Diagonal';
  if (b.free?.includes(c)) return 'Nonpivot';
  if (b.completed?.includes(c)) return 'Complete';
  return '';
}

function MatrixBoard({board:b,settings,onSelect,selected,comparison}) {
  const split=b.augmented?.leftCols??(b.augmented?b.matrix[0].length-1:-1);
  const compare=b.compare??comparison;
  return <figure className="viz-board"><figcaption>{b.label}</figcaption>
    <div className="viz-scroll" tabIndex={0} role="region" aria-label={b.label+' matrix'}>
    <table aria-label={b.label}><thead><tr><td/>{b.matrix[0].map((_,c)=><th scope="col" key={c}>{c===split && !b.augmented?.leftCols?'RHS':c>=split && b.augmented?.leftCols?'B'+(c-split+1):c+1}</th>)}</tr></thead>
    <tbody>{b.matrix.map((row,r)=><tr key={r} data-row={r}><th scope="row">R{r+1}</th>
      {row.map((v,c)=>{
        const hidden=b.cutoff!==undefined && r*row.length+c>=b.cutoff;
        const role=at(selected,r,c)?'Selected':mark(b,r,c);
        const prev=compare?.[r]?.[c];
        const revealed=b.cutoff!==undefined && !hidden && at(b.cell,r,c);
        const changed=revealed || (!hidden && prev && (v.numerator!==prev.numerator || v.denominator!==prev.denominator));
        const value=hidden?'·':settings.decimal?decimalText(v):formatFraction(v);
        const label='Row '+(r+1)+', column '+(c+1)+': '+(hidden?'not revealed':value)+(role?', '+role:'')+(changed?', changed':'');
        const prior=b.reveal?b.compare?.[r]?.[c]:null;
        const content=<><span>{value}</span>{changed && prior && settings.animate && <em className="viz-prior" aria-hidden="true">{settings.decimal?decimalText(prior):formatFraction(prior)}</em>}
          {settings.highlight && role && <small>{role}</small>}</>;
        return <td key={c} data-mark={settings.highlight?role:''} data-changed={settings.highlight&&Boolean(changed)}
          data-divider={c===split} data-cell={r+':'+c} aria-label={label}>
          {onSelect?<button type="button" onClick={()=>onSelect([r,c])} aria-label={label}>{content}</button>:content}</td>;
      })}
    </tr>)}</tbody></table></div></figure>;
}

function Inspection({frame,cell}) {
  const [i,j]=cell, transposed=['Adjugate','Inverse'].includes(frame.stage);
  const e=transposed?frame.inspect[j][i]:frame.inspect[i][j];
  const sub='{'+(i+1)+','+(j+1)+'}', reverse='{'+(j+1)+','+(i+1)+'}';
  const formulas={Minors:'M_'+sub+'='+tex(e.value),Cofactors:'C_'+sub+'=('+e.sign+')\\times '+operand(e.value)+'='+tex(e.cofactor),
    Adjugate:'\\operatorname{adj}(A)_'+sub+'=C_'+reverse+'='+tex(e.cofactor),
    Inverse:'(A^{-1})_'+sub+'='+operand(frame.reciprocal)+'\\times '+operand(e.cofactor)+'='+tex(frame.after[0].matrix[i][j])};
  return <div><h4>Entry ({i+1}, {j+1}) · {frame.stage}</h4>
    <MathLine>{'M_{'+(transposed?j+1:i+1)+','+(transposed?i+1:j+1)+'}='+tex(e.value)+',\\quad C=(-1)^{'+(i+1)+'+'+(j+1)+'}('+tex(e.value)+')='+tex(e.cofactor)}</MathLine>
    <MathLine>{formulas[frame.stage]}</MathLine>
    {e.minor.length?<MathLine>{'\\begin{vmatrix}'+e.minor.map(row=>row.map(tex).join('&')).join('\\\\')+'\\end{vmatrix}='+tex(e.value)}</MathLine>:<p>The empty minor has determinant 1.</p>}
  </div>;
}

export default function VisualizationFrame({frame,previous,settings,written=false}) {
  const area=useRef(null);
  const [cell,setCell]=useState([0,0]);
  const compare=written||settings.layout==='Before and after';
  const before=frame.before??previous?.after;
  const animated=frame.animated??frame.after;
  const formula=settings.notation==='elementary' && frame.elementary?frame.elementary:frame.formula;
  // Animate the destination using real on-screen distances, including rectangular transposes.
  useLayoutEffect(()=>{
    if (!settings.animate || compare || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el=area.current, animations=[];
    function move(source,destination) {
      if (!source || !destination?.animate) return;
      const a=source.getBoundingClientRect(), b=destination.getBoundingClientRect();
      animations.push(destination.animate([{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px)',opacity:0.45},{transform:'none',opacity:1}],{duration:440,easing:'ease-out'}));
    }
    const rows=el.querySelectorAll('tbody tr');
    if (frame.type==='swap') {
      const {source,target}=frame.after[0];
      move(rows[source],rows[target]);move(rows[target],rows[source]);
    }
    if (frame.type==='replace') {
      const {source,target}=frame.after[0];
      // Briefly carry a copy of each source entry toward the target; the stored values never move.
      const ghosts=[];
      rows[source]?.querySelectorAll('td span').forEach((entry,c)=>{
        const end=rows[target]?.querySelectorAll('td')[c];
        if (!end || !entry.animate) return;
        const ghost=entry.cloneNode(true);
        ghost.className='viz-contribution';ghost.setAttribute('aria-hidden','true');
        entry.parentElement.appendChild(ghost);ghosts.push(ghost);
        const distance=end.getBoundingClientRect().top-entry.parentElement.getBoundingClientRect().top;
        animations.push(ghost.animate([{transform:'translateY(0)',opacity:.85},{transform:'translateY('+distance+'px)',opacity:0}],{duration:460,easing:'ease-in-out'}));
      });
      return ()=>{animations.forEach(a=>a.cancel());ghosts.forEach(g=>g.remove());};
    }
    if (frame.transpose) {
      const selected=el.querySelectorAll('td[data-cell="'+animated[0].cell.join(':')+'"] span');
      const dest=el.lastElementChild?.querySelector('td[data-cell="'+animated.at(-1).cell.join(':')+'"] span');
      const origin=selected[0];
      if (origin && dest?.animate) {
        // Draw above both scroll containers; translating a table cell itself clips it at its matrix border.
        const ghost=origin.cloneNode(true), start=origin.getBoundingClientRect(), end=dest.getBoundingClientRect(), bounds=el.getBoundingClientRect();
        ghost.className='viz-transfer';ghost.setAttribute('aria-hidden','true');
        Object.assign(ghost.style,{left:(start.left-bounds.left)+'px',top:(start.top-bounds.top)+'px',width:start.width+'px'});
        el.appendChild(ghost);
        const transfer=ghost.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(end.left-start.left)+'px,'+(end.top-start.top)+'px)',opacity:0}],{duration:440,easing:'ease-in-out'});
        return ()=>{transfer.cancel();ghost.remove();};
      }
    }
    return ()=>animations.forEach(a=>a.cancel());
  },[frame,compare,settings.animate,animated]);
  function boards(items,after=false) {
    return items.map((b,i)=><MatrixBoard key={i} board={b} settings={settings}
      comparison={after && before?.length===1 && before[0].matrix.length===b.matrix.length && before[0].matrix[0].length===b.matrix[0].length ? before[0].matrix:null}
      onSelect={frame.inspect && after?setCell:null} selected={frame.inspect && after?cell:null}/>);
  }
  return <article className="viz-frame" data-motion={settings.animate&&!written}>
    <h3>{frame.title}</h3>
    {compare && before?<div className="viz-comparison">
      <div>{boards(before)}</div><div className="viz-arrow">{formula&&<MathLine>{formula}</MathLine>}<span aria-label="leads to">→</span></div><div>{boards(frame.after,true)}</div>
    </div>:<>{formula&&<MathLine>{formula}</MathLine>}<div className="viz-boards" ref={area}>{animated.map((b,i)=><MatrixBoard key={i} board={b} settings={settings}
      onSelect={frame.inspect?setCell:null} selected={frame.inspect?cell:null}/>)}</div></>}
    {frame.working?.length>0 && <div className="viz-substitute"><h4>Substitute known values</h4>{frame.working.map((line,i)=><MathLine key={i}>{line}</MathLine>)}</div>}
    {frame.result && frame.result!==formula && <MathLine>{frame.result}</MathLine>}
    {settings.highlight && frame.type && <small>Dashed outline: entry changed.</small>}
    {(settings.explain||written) && <p>{frame.why}</p>}
    {frame.inspect && <Inspection frame={frame} cell={cell}/>}
    {frame.details?.length>0 && <details open={written||settings.detailed||undefined}><summary>Show detailed computation</summary>
      {frame.details.map((line,i)=><MathLine key={i}>{line}</MathLine>)}</details>}
  </article>;
}
