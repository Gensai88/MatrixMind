import { useState } from 'react';
import StepControls from './StepControls.jsx';
import MathLine from './MathLine.jsx';
import { BracketMatrix } from './RrefSummary.jsx';
import { TraceStep } from './RrefSolution.jsx';
import { variable, affineTex, substitutionLines } from '../utils/systemNotation.js';

function BackStep({ step }) {
  return <article className="system-back rref-step"><h3>Back substitution · Equation {step.row+1}</h3>
    <p>Solve for x{step.variable+1} using the highlighted equation from REF.</p>
    {step.known.length > 0 && <div className="system-known"><strong>Previously determined values</strong>
      {step.known.map(k => <MathLine key={k.variable}>{variable(k.variable) + '=' + affineTex(k.value)}</MathLine>)}</div>}
    {substitutionLines(step).map((line,i) => <MathLine key={i}>{line}</MathLine>)}
  </article>;
}

export default function SystemWalkthrough({ solution: s, decimal, notation }) {
  const [cursor, setCursor] = useState(0), [all, setAll] = useState(false);
  const forward = s.method === 'gaussian';
  const total = s.steps.length + s.backSteps.length;
  function stepAt(index) {
    if (index >= s.steps.length) return <BackStep key={index} step={s.backSteps[index-s.steps.length]} />;
    const step = s.steps[index];
    return <TraceStep key={index} step={step} stage={s.columns[step.pivot.col]} {...{ decimal, notation, forward }} />;
  }
  return <section className="panel"><h2>{forward ? 'Forward elimination and back substitution' : 'Gauss–Jordan walkthrough'}</h2>
    <p>{forward ? 'Keep each pivot and clear only below it. Then solve the pivot equations from bottom to top.' :
      'Select a pivot, scale it to 1 if needed, and clear its column above and below before moving right.'}</p>
    <div className="row-legend">{['Pivot','Source','Target','Eliminate'].map(k => <span key={k} data-kind={k}>{k}</span>)}</div>
    <p aria-live="polite">Step {cursor} of {total}{cursor === 0 && ' · Original augmented matrix'}</p>
    <StepControls cursor={cursor} total={total} onStep={setCursor} all={all} onAll={setAll} onRestart={()=>{setCursor(0);setAll(false);}} />
    {cursor ? stepAt(cursor-1) : <BracketMatrix matrix={s.original} augmented decimal={decimal} />}
    {!total && <p>No operations are needed to read this solution.</p>}
    {all && <div className="rref-all">{Array.from({length:total},(_,i)=>stepAt(i))}</div>}
  </section>;
}
