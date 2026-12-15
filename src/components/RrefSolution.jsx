import { memo, useState } from 'react';
import SolutionPlayer from './SolutionPlayer.jsx';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import RowMatrix from './RowMatrix.jsx';
import RrefSummary from './RrefSummary.jsx';
import { formatFraction } from '../math/fractions.js';
import { matrixTSV } from '../utils/matrixDisplay.js';

const names = { swap: 'Swap rows', scale: 'Scale row', replace: 'Replace row' };
function selection(stage) {
  if (stage.selected < 0) return 'No eligible nonzero entry; skip this column.';
  return 'Initial pivot choice: ' + formatFraction(stage.value) + ' in R' + (stage.selected+1) +
    ' (priority: +1, then −1, then first nonzero).';
}

export const TraceStep = memo(function TraceStep({ step, stage, decimal, notation, forward = false, pivotReason }) {
  const { pivot, target, source, type, scalar } = step;
  const [expanded, setExpanded] = useState(false);
  const purpose = { swap: 'Move the chosen pivot into the next pivot row.',
    scale: 'Multiply by the reciprocal so the pivot becomes 1.',
    replace: 'Clear the target entry without changing earlier pivot columns.' };
  return <article className="rref-step"><h3>Step {step.number} · Column {pivot.col+1} · {names[type]}</h3>
    <p>{pivotReason ?? selection(stage)}</p><MathLine>{step.notation[notation]}</MathLine>
    <p>{purpose[type]} Pivot position: ({pivot.row+1}, {pivot.col+1}). Changed: {step.affectedRows.map(r => 'R'+(r+1)).join(', ')}.
      {' '}Multiplier: {scalar ? formatFraction(scalar) : 'not applicable (swap)'}.</p>
    {step.derivation && <MathLine>{step.derivation}</MathLine>}
    <div className="step-matrices">{['Before', 'After'].map((name, i) => <div key={name}><h4>{name}</h4>
      <RowMatrix matrix={i ? step.updated : step.previous} label={name + ' step ' + step.number} augmented={step.augmented}
        decimal={decimal} column={pivot.col} target={target} source={source} after={Boolean(i)}
        pivotRow={type === 'swap' && !i ? source : pivot.row} eliminationRow={type === 'replace' ? target : null} />
    </div>)}</div>
    {(type === 'replace' || pivotReason || step.augmented?.leftCols) && <details onToggle={e => setExpanded(e.currentTarget.open)}><summary>Element-by-element computation</summary>
      {expanded && step.computations.map(({col,expression}) => <div className="entry-work" key={col}><small>Column {col+1}</small><MathLine>{expression}</MathLine></div>)}</details>}
    {stage.end === step.number && <p><strong>Column {pivot.col+1} complete.</strong> {forward ? 'All entries below this pivot are zero.' : 'All other entries in the pivot column are zero.'}</p>}
  </article>;
});

export default function RrefSolution({ solution }) {
  const [decimal, setDecimal] = useState(false);
  const [copy, setCopy] = useState('');
  async function copyResult() {
    try { await navigator.clipboard.writeText(matrixTSV(solution.final)); setCopy('Copied exact matrix.'); }
    catch { setCopy('Select and copy the exact matrix below.'); }
  }
  return <div className="rref-solution">
    <section className="panel"><h2>Reduction result</h2>
      <div className="rref-fields"><label className="field">Display<select value={decimal ? 'decimal' : 'fraction'} onChange={e => setDecimal(e.target.value === 'decimal')}>
        <option value="fraction">Fraction</option><option value="decimal">Decimal</option></select></label>
        <Button onClick={copyResult}>Copy result</Button></div>
      {copy && <p role="status">{copy}</p>}
      {copy.startsWith('Select') && <textarea readOnly aria-label="Exact matrix to copy" value={matrixTSV(solution.final)} />}
      <RrefSummary solution={solution} decimal={decimal} />
    </section>
    <SolutionPlayer kind="reduction" solution={solution}/>
  </div>;
}
