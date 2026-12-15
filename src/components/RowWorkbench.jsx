import { useState } from 'react';
import SolutionPlayer from './SolutionPlayer.jsx';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import RowMatrix from './RowMatrix.jsx';
import RowHistory from './RowHistory.jsx';
import { matrixForms } from '../math/matrixForms.js';
import { findEliminationMultiplier, rowNotation, validateRowOperation } from '../math/rowOperations.js';
import { parseFraction } from '../math/fractions.js';
import { appendOperation, clearHistory, currentMatrix, redo, resetSession, undo } from '../utils/rowSession.js';

const names = { ref: 'REF', rref: 'RREF', upper: 'Upper triangular', lower: 'Lower triangular', identity: 'Identity', zero: 'Zero matrix' };
function formLabels(forms) {
  return Object.keys(names).filter(key => forms[key]).map(key => names[key]).join(' · ') || 'None of the listed forms';
}

function RowSelect({ label, count, value, change }) {
  return <label className="field">{label}<select value={value} onChange={e => change(Number(e.target.value))}>
    {Array.from({length:count},(_,i) => <option key={i} value={i}>R{i+1}</option>)}</select></label>;
}

export default function RowWorkbench({ session, setSession, practiceMode }) {
  const matrix = currentMatrix(session);
  const count = matrix.length;
  const [type, setType] = useState(count === 1 ? 'scale' : 'swap');
  const [target, setTarget] = useState(count > 1 ? 1 : 0);
  const [source, setSource] = useState(0);
  const [multiplier, setMultiplier] = useState('1');
  const [role, setRole] = useState('target');
  const [column, setColumn] = useState(0);
  const [assist, setAssist] = useState(false);
  const [notation, setNotation] = useState('standard');
  const [decimal, setDecimal] = useState(false);
  const helper = type === 'replace' && assist;
  const forms = matrixForms(matrix,session.augmented);

  let operation, invalid, suggestion, assistError;
  if (type) {
    try {
      if (type !== 'swap' && !multiplier.trim()) throw new Error('Enter a multiplier.');
      operation = { type, target, source, scalar:type === 'swap' ? null : parseFraction(multiplier) };
      validateRowOperation(matrix,operation,session.augmented);
    } catch (error) { invalid = error.message; }
  }
  if (helper) {
    try { suggestion = findEliminationMultiplier(matrix,target,source,column,session.augmented); }
    catch (error) { assistError = error.message; }
  }

  function pick(which, index) {
    if (which === 'target') {
      if (index === source && type !== 'scale') setSource(target);
      setTarget(index);
    } else {
      if (index === target) setTarget(source);
      setSource(index);
    }
  }
  function changeType(next) {
    setType(next); setRole('target'); setAssist(false);
    if (count > 1 && source === target) setSource(target === 0 ? 1 : 0);
  }
  function apply(next) {
    if (session.cursor < session.steps.length && !window.confirm('Apply a new operation and discard the redo branch?')) return;
    setSession(appendOperation(session,next));
  }
  function discard(message, next) {
    if (window.confirm(message)) setSession(next);
  }
  const last = session.steps[session.cursor-1];
  return <>
    <div className="operation-workspace"><section className="panel operation-controls"><h2>Row operation</h2>
      <label className="field">Operation<select value={type} onChange={e => changeType(e.target.value)}>
        <option value="">Choose an operation</option><option value="swap" disabled={count<2}>Swap rows</option>
        <option value="scale">Multiply row</option><option value="replace" disabled={count<2}>Add multiple of another row</option>
      </select></label>
      {type && <><div className="dimension-row">
        <RowSelect label="Target row" count={count} value={target} change={r=>pick('target',r)} />
        {type !== 'scale' && <RowSelect label="Source row" count={count} value={source} change={r=>pick('source',r)} />}
      </div>{type !== 'swap' && <label className="field">Multiplier<input value={multiplier} onChange={e=>setMultiplier(e.target.value)}
        aria-invalid={Boolean(invalid)} aria-describedby={invalid ? 'multiplier-error' : undefined} /></label>}
      <div className="op-preview"><strong>Operation preview</strong>{invalid ? <p className="input-error" id="multiplier-error">{invalid}</p> :
        <MathLine>{rowNotation(operation)[notation]}</MathLine>}</div>
      <div className="actions"><Button primary disabled={Boolean(invalid)} onClick={()=>apply(operation)}>Apply operation</Button>
        <Button onClick={()=>changeType('')}>Cancel</Button></div></>}
      {!practiceMode && type === 'replace' && <div className="multiplier-assist"><label><input type="checkbox" checked={assist}
        onChange={e=>setAssist(e.target.checked)} /> Find multiplier</label>
        {helper && <><label className="field">Elimination column<select value={column} onChange={e=>setColumn(Number(e.target.value))}>
          {matrix[0].map((_,c)=><option key={c} value={c}>{session.augmented && c===matrix[0].length-1 ? 'RHS' : c+1}</option>)}
        </select></label>
        {assistError ? <p role="status">{assistError}</p> : suggestion.alreadyZero ?
          <p role="status">The target entry is already zero. No elimination is needed.</p> :
          <><MathLine>{suggestion.derivation}</MathLine><MathLine>{suggestion.check}</MathLine>
            <MathLine>{rowNotation({ type,target,source,scalar:suggestion.scalar })[notation]}</MathLine>
            <Button onClick={()=>apply({type,target,source,scalar:suggestion.scalar})}>Apply suggested operation</Button></>}
        </>}
      </div>}
    </section>
    <section className="panel current-panel"><h2>Current matrix</h2>
      <div className="view-options"><label className="field">Display<select value={decimal?'decimal':'fraction'} onChange={e=>setDecimal(e.target.value==='decimal')}>
        <option value="fraction">Fraction</option><option value="decimal">Decimal</option></select></label>
        <label className="field">Notation<select value={notation} onChange={e=>setNotation(e.target.value)}>
          <option value="standard">Standard</option><option value="elementary">Elementary</option></select></label>
        {type && type!=='scale' && <label className="field">Click to select<select value={role} onChange={e=>setRole(e.target.value)}>
          <option value="target">Target row</option><option value="source">Source row</option></select></label>}</div>
      <RowMatrix key={session.cursor} matrix={matrix} augmented={session.augmented} decimal={decimal} label="Current matrix"
        affected={last?.affectedRows} target={type ? target : null} source={type && type!=='scale' ? source : null}
        column={helper || practiceMode ? column : null} onPick={!type ? undefined : (r,c) => {
          pick(type==='scale' ? 'target' : role,r); if ((helper || practiceMode) && c !== undefined) setColumn(c);
        }} />
      <div className="row-legend" aria-label="Highlight legend">{['Source','Target','Pivot','Eliminate'].map(name=><span key={name} data-kind={name}>{name}</span>)}</div>
      {practiceMode!=='Exam' && <div className="form-status"><p><strong>{session.augmented ? 'Full augmented matrix' : 'Matrix form'}:</strong> {formLabels(forms.full)}</p>
        {forms.coefficients && <p><strong>Coefficients only:</strong> {formLabels(forms.coefficients)}</p>}</div>}
      <div className="actions"><Button disabled={!session.cursor} onClick={()=>setSession(undo(session))}>Undo</Button>
        <Button disabled={session.cursor===session.steps.length} onClick={()=>setSession(redo(session))}>Redo</Button></div>
    </section></div>
    {!practiceMode && <SolutionPlayer kind="rows" solution={session}/>}
    <RowHistory session={session} decimal={decimal} notation={notation} />
    <div className="actions session-actions"><Button disabled={!session.steps.length && !session.baseline}
      onClick={()=>discard('Restore the original matrix and discard all steps?',resetSession(session))}>Reset to original</Button>
      {!practiceMode && <><Button disabled={!session.steps.length} onClick={()=>discard('Clear undo, redo, and history? The current matrix will be kept.',clearHistory(session))}>Clear solution history</Button>
      <Button onClick={()=>discard('Discard the active solution and start a new matrix?',null)}>Start new matrix</Button></>}</div>
  </>;
}
