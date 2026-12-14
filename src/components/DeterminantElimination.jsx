import { useState } from 'react';
import { BracketMatrix } from './RrefSummary.jsx';
import { TraceStep } from './RrefSolution.jsx';
import StepControls from './StepControls.jsx';
import MathLine from './MathLine.jsx';
import { operand, tex } from '../utils/fractionTex.js';

export default function DeterminantElimination({ solution: s, decimal }) {
  const [cursor,setCursor] = useState(0), [all,setAll] = useState(false), [notation,setNotation] = useState('standard');
  const current = s.steps[cursor-1];
  function stepView(step) {
    const stage = s.columns[step.pivot.col];
    const reason = stage.selected === stage.col ? 'Keep the nonzero diagonal pivot.' : 'The diagonal was zero; use the first nonzero entry below it.';
    return <div key={step.number}><TraceStep step={step} stage={stage} decimal={decimal} notation={notation} forward pivotReason={reason} />
      {step.type === 'replace' && <MathLine>{'p=' + tex(step.previous[step.source][step.pivot.col]) +
        ',\\quad a_{ij}=' + tex(step.previous[step.target][step.pivot.col]) + ',\\quad k=' + tex(step.scalar)}</MathLine>}
      <p>After step {step.number}: {step.swaps} interchanges · determinant sign factor {step.sign > 0 ? '+1' : '−1'}.</p></div>;
  }
  return <section className="panel"><h2>Upper triangular method</h2>
    <div className="step-matrices"><div><h3>Original matrix A</h3><BracketMatrix matrix={s.original} decimal={decimal}/></div>
      <div><h3>Upper triangular matrix U</h3><BracketMatrix matrix={s.upper} decimal={decimal}/></div></div>
    {s.missing.length > 0 && <p>Column {s.missing.map(c=>c+1).join(', ')} has no available nonzero diagonal pivot. The zero on the diagonal of U makes its product zero and A singular.</p>}
    <MathLine>{'\\det(U)=' + s.diagonal.map(operand).join('\\cdot ') + '=' + tex(s.product)}</MathLine>
    <MathLine>{'\\det(A)=(-1)^{' + s.swaps + '}\\det(U)=(' + s.sign + ')(' + tex(s.product) + ')=' + tex(s.value)}</MathLine>
    <h3>Row operations and determinant properties</h3>
    <dl className="rref-stats"><div><dt>Interchange two rows</dt><dd><MathLine>{'\\det(B)=-\\det(A)'}</MathLine></dd></div>
      <div><dt>Scale one row by k (not used here)</dt><dd><MathLine>{'\\det(B)=k\\det(A)'}</MathLine></dd></div>
      <div><dt>Add a multiple of another row</dt><dd><MathLine>{'\\det(B)=\\det(A)'}</MathLine></dd></div></dl>
    <label className="field">Notation<select value={notation} onChange={e=>setNotation(e.target.value)}>
      <option value="standard">Standard</option><option value="elementary">Elementary</option></select></label>
    <p aria-live="polite">Step {cursor} of {s.steps.length} · Interchanges: {current?.swaps ?? 0} · Sign factor: {(current?.sign ?? 1) > 0 ? '+1' : '−1'}</p>
    <StepControls cursor={cursor} total={s.steps.length} all={all} onStep={setCursor} onAll={setAll} onRestart={()=>{setCursor(0);setAll(false);}}/>
    {current ? stepView(current) : <p>{s.steps.length ? 'Start from A with sign factor +1.' : 'Already upper triangular; no row operations are needed.'}</p>}
    {all && <div className="rref-all">{s.steps.map(stepView)}</div>}
  </section>;
}
