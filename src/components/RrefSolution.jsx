import { memo, useEffect, useState } from 'react';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import RowMatrix from './RowMatrix.jsx';
import RrefSummary, { BracketMatrix } from './RrefSummary.jsx';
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
  const [cursor, setCursor] = useState(0);
  const [all, setAll] = useState(false);
  const [decimal, setDecimal] = useState(false);
  const [notation, setNotation] = useState('standard');
  const [copy, setCopy] = useState('');
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(1500);
  const { steps, columns } = solution;
  const total = steps.length;
  useEffect(() => {
    if (!playing) return;
    if (cursor >= total) { setPlaying(false); return; }
    const timer = setTimeout(() => setCursor(cursor+1), delay);
    return () => clearTimeout(timer);
  }, [playing, cursor, total, delay]);
  function jump(n) { setPlaying(false); setCursor(n); }
  async function copyResult() {
    try { await navigator.clipboard.writeText(matrixTSV(solution.final)); setCopy('Copied exact matrix.'); }
    catch { setCopy('Select and copy the exact matrix below.'); }
  }
  function renderStep(step) {
    return <TraceStep key={step.number} step={step} stage={columns[step.pivot.col]} decimal={decimal} notation={notation} />;
  }
  return <div className="rref-solution">
    <section className="panel"><h2>Reduction result</h2>
      <div className="rref-fields"><label className="field">Display<select value={decimal ? 'decimal' : 'fraction'} onChange={e => setDecimal(e.target.value === 'decimal')}>
        <option value="fraction">Fraction</option><option value="decimal">Decimal</option></select></label>
        <label className="field">Notation<select value={notation} onChange={e => setNotation(e.target.value)}>
          <option value="standard">Standard</option><option value="elementary">Elementary</option></select></label>
        <Button onClick={copyResult}>Copy result</Button></div>
      {copy && <p role="status">{copy}</p>}
      {copy.startsWith('Select') && <textarea readOnly aria-label="Exact matrix to copy" value={matrixTSV(solution.final)} />}
      <RrefSummary solution={solution} decimal={decimal} />
    </section>
    <section className="panel"><h2>Reduction walkthrough</h2>
      <div className="row-legend" aria-label="Matrix highlights">{['Pivot','Source','Target','Eliminate'].map(k => <span key={k} data-kind={k}>{k}</span>)}</div>
      <p aria-live="polite">Step {cursor} of {total}{!cursor && ' · Original matrix'}</p>
      {!total && <p>Already in RREF. No elementary row operations are needed.</p>}
      {total > 0 && <><div className="actions">
        <Button disabled={cursor === 1} onClick={() => jump(1)}>First step</Button>
        <Button disabled={!cursor} onClick={() => jump(cursor-1)}>Previous step</Button>
        <Button disabled={cursor === total} onClick={() => jump(cursor+1)}>Next step</Button>
        <Button disabled={cursor === total} onClick={() => jump(total)}>Last step</Button>
        <Button onClick={() => { jump(0); setAll(false); }}>Restart solution</Button>
      </div><div className="rref-fields"><Button onClick={() => { if (!playing && cursor === total) setCursor(0); setPlaying(!playing); }}>
        {playing ? 'Pause' : 'Play steps'}</Button>
        <label className="field">Playback speed<select value={delay} onChange={e => setDelay(Number(e.target.value))}>
          <option value={3000}>Slow</option><option value={1500}>Normal</option><option value={600}>Fast</option></select></label></div></>}
      {cursor ? renderStep(steps[cursor-1]) : <BracketMatrix matrix={solution.original} augmented={solution.augmented} decimal={decimal} />}
      <h3>Pivot sequence</h3><ol className="rref-sequence">{columns.map(stage => <li key={stage.col}>
        <strong>Column {stage.col+1}</strong> · {selection(stage)}
        {stage.selected >= 0 && stage.end === stage.start && ' Already normalized and clear.'}
        {stage.end > stage.start && <div className="rref-links">{steps.slice(stage.start, stage.end).map(s =>
          <button key={s.number} type="button" aria-current={cursor === s.number ? 'step' : undefined} onClick={() => jump(s.number)}>
            {s.number}. {names[s.type]} <MathLine>{s.notation[notation]}</MathLine></button>)}</div>}
        {stage.selected >= 0 && <small>Column complete{stage === columns.at(-1) ? ' · Reduction finished.' : ' · Move to column ' + (stage.col+2) + '.'}</small>}
      </li>)}</ol>
      {total > 0 && <Button aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Hide all steps' : 'Show all steps'}</Button>}
      {all && <div className="rref-all">{steps.map(renderStep)}</div>}
    </section>
  </div>;
}
