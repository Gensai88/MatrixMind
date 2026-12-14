import { useState } from 'react';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import { BracketMatrix } from './RrefSummary.jsx';
import { TraceStep } from './RrefSolution.jsx';
import { CofactorWork, MarkedMatrix } from './DeterminantTerms.jsx';
import StepControls from './StepControls.jsx';
import { tex } from '../utils/fractionTex.js';

export function NamedMatrix({ name, matrix, decimal, augmented }) {
  return <div><h4>{name}</h4><BracketMatrix matrix={matrix} decimal={decimal} augmented={augmented}/></div>;
}

export function JordanWalkthrough({ solution: s, decimal }) {
  const [cursor,setCursor] = useState(0), [all,setAll] = useState(false), [notation,setNotation] = useState('standard');
  const r = s.reduction;
  function stepView(step) {
    const { row,col } = step.pivot;
    return <div key={step.number}>{step.type==='scale' && <MathLine>{'k=1\\div\\left('+tex(step.previous[row][col])+'\\right)='+tex(step.scalar)}</MathLine>}
      <TraceStep step={step} stage={r.columns[col]} decimal={decimal} notation={notation}/></div>;
  }
  return <section className="panel"><h2>Gauss–Jordan walkthrough</h2>
    <p>Start with A on the left and identity on the right. Choose pivots only on the left, but apply each operation to both blocks.</p>
    <div className="step-matrices"><NamedMatrix name="Starting [A | I]" matrix={r.original} augmented={r.augmented} decimal={decimal}/>
      <NamedMatrix name={s.inverse?'Final [I | A⁻¹]':'Final reduced blocks'} matrix={r.final} augmented={r.augmented} decimal={decimal}/></div>
    {!s.inverse && <p>No eligible pivot in left column(s) {r.nonPivotColumns.map(i=>i+1).join(', ')}. The right block is not an inverse.</p>}
    <label className="field">Notation<select value={notation} onChange={e=>setNotation(e.target.value)}>
      <option value="standard">Standard</option><option value="elementary">Elementary</option></select></label>
    <p aria-live="polite">Step {cursor} of {r.steps.length}{!r.steps.length && ' · No row operations needed.'}</p>
    <StepControls cursor={cursor} total={r.steps.length} all={all} onStep={n=>{setCursor(n);setAll(false);}} onAll={setAll}
      onRestart={()=>{setCursor(0);setAll(false);}}/>
    <div className="row-legend">{['Pivot','Source','Target','Eliminate'].map(k=><span key={k} data-kind={k}>{k}</span>)}</div>
    {all ? <div className="rref-all">{r.steps.map(stepView)}</div> : cursor > 0 && stepView(r.steps[cursor-1])}
  </section>;
}

function MinorDetail({ s, i, j, decimal }) {
  const [open,setOpen] = useState(false);
  const entry = s.entries[i][j];
  return <article className="rref-step"><h4>Minor and cofactor · Row {i+1}, column {j+1}</h4>
    {entry.minor.length ? <NamedMatrix name="Remaining minor matrix" matrix={entry.minor} decimal={decimal}/> :
      <p>Deleting the only row and column leaves an empty matrix. Its determinant is 1.</p>}
    <MathLine>{'M_{'+(i+1)+','+(j+1)+'}='+tex(entry.value)+',\\quad C_{'+(i+1)+','+(j+1)+'}=(-1)^{'+(i+1)+'+'+(j+1)+'}('+tex(entry.value)+')='+tex(entry.cofactor)}</MathLine>
    {entry.work && <><Button aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Collapse minor computation':'Expand minor computation'}</Button>
      {open && <CofactorWork node={entry.work} decimal={decimal}/>}</>}
  </article>;
}

function CofactorInspector({ s, decimal }) {
  const [index,setIndex] = useState(0), [all,setAll] = useState(false);
  const i = Math.floor(index/s.size), j = index%s.size;
  function select(n) { setIndex(n);setAll(false); }
  return <div><MarkedMatrix matrix={s.original} decimal={decimal} row={i} col={j} onSelect={(r,c)=>select(r*s.size+c)}/>
    <div className="actions"><Button disabled={!index} onClick={()=>select(index-1)}>Previous cofactor</Button>
      <Button disabled={index===s.size*s.size-1} onClick={()=>select(index+1)}>Next cofactor</Button>
      <Button aria-expanded={all} onClick={()=>setAll(!all)}>{all?'Hide all cofactors':'Show all cofactors'}</Button></div>
    {all ? s.entries.flatMap((row,r)=>row.map((_,c)=><MinorDetail key={r+':'+c} s={s} i={r} j={c} decimal={decimal}/>)) :
      <MinorDetail key={index} s={s} i={i} j={j} decimal={decimal}/>}</div>;
}

export function AdjugateWalkthrough({ solution: s, decimal }) {
  const [cursor,setCursor] = useState(1), [all,setAll] = useState(false);
  const total = s.inverse ? 5 : 1;
  const pattern = s.entries?.map(row=>row.map(e=>e.sign>0?'+':'-').join('&')).join('\\\\');
  const stages = [
    <div key="det"><h3>1. Calculate the determinant</h3><CofactorWork node={s.determinant} decimal={decimal}/></div>,
    s.inverse && <div key="minors"><h3>2. Compute each minor determinant</h3><CofactorInspector s={s} decimal={decimal}/>
      <NamedMatrix name="Matrix of minors" matrix={s.minors} decimal={decimal}/></div>,
    s.inverse && <div key="cofactors"><h3>3. Apply the cofactor signs</h3>
      <MathLine>{'C_{ij}=(-1)^{i+j}M_{ij},\\quad \\begin{bmatrix}'+pattern+'\\end{bmatrix}'}</MathLine>
      <NamedMatrix name="Cofactor matrix C" matrix={s.cofactors} decimal={decimal}/></div>,
    s.inverse && <div key="transpose"><h3>4. Transpose the cofactor matrix</h3>
      <NamedMatrix name="Adjugate · Cᵀ" matrix={s.adjugate} decimal={decimal}/></div>,
    s.inverse && <div key="scale"><h3>5. Scale the adjugate</h3>
      <MathLine>{'A^{-1}=\\frac{1}{\\det(A)}\\operatorname{adj}(A)=('+tex(s.reciprocal)+')\\operatorname{adj}(A)'}</MathLine>
      <NamedMatrix name="Inverse matrix" matrix={s.inverse} decimal={decimal}/></div>,
  ];
  return <section className="panel"><h2>Adjugate walkthrough</h2>
    <p aria-live="polite">Stage {cursor} of {total}</p>
    <StepControls cursor={cursor} total={total} start={1} all={all} onStep={n=>{setCursor(n);setAll(false);}} onAll={setAll}
      onRestart={()=>{setCursor(1);setAll(false);}}/>
    {all ? stages : stages[cursor-1]}
    {!s.inverse && <p>Stop here: division by the zero determinant is undefined.</p>}
  </section>;
}
