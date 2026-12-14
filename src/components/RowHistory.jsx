import { useState } from 'react';
import RowMatrix from './RowMatrix.jsx';
import MathLine from './MathLine.jsx';
import { formatFraction } from '../math/fractions.js';

function HistoryStep({ step, number, decimal, notation }) {
  const [open, setOpen] = useState(false);
  return <details className="row-step" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary><span>Step {number} · {{ swap: 'Swap rows', scale: 'Multiply row', replace: 'Add row multiple' }[step.type]}</span>
      <MathLine>{step.notation[notation]}</MathLine></summary>
    {open && <div className="step-content"><p>{step.explanation}</p>
      <p>Changed rows: {step.affectedRows.map(r => 'R' + (r+1)).join(', ')}. Determinant factor (square coefficients): {formatFraction(step.determinantMultiplier)}.</p>
      <div className="step-matrices">{[['Before',step.previous],['After',step.updated]].map(([name,matrix]) =>
        <div key={name}><h3>{name}</h3><RowMatrix matrix={matrix} augmented={step.augmented} label={name + ' step ' + number} decimal={decimal} /></div>)}</div>
      <h3>Entry computations</h3>{step.computations.map(({row,col,expression}) =>
        <div className="entry-work" key={row+':'+col}><small>R{row+1}, column {col+1}</small><MathLine>{expression}</MathLine></div>)}
    </div>}
  </details>;
}

export default function RowHistory({ session, decimal, notation }) {
  return <section className="panel row-history"><h2>Solution history · {session.cursor}</h2>
    {session.cursor === 0 && <p>No applied steps in this history.</p>}
    {session.steps.slice(0,session.cursor).map((step,i) =>
      <HistoryStep key={i} step={step} number={i+1} decimal={decimal} notation={notation} />)}
  </section>;
}
