import { CaptureTools, useCapture, useRestored } from '../components/CalculationCapture.jsx';
import { useState } from 'react';
import { Calculator, Shuffle, Eraser } from 'lucide-react';
import Button from '../components/Button.jsx';
import PageIntro from '../components/PageIntro.jsx';
import MatrixDraft, { Dimension, useDraft } from '../components/MatrixDraft.jsx';
import SystemSolution from '../components/SystemSolution.jsx';
import MathLine from '../components/MathLine.jsx';
import { variable } from '../utils/systemNotation.js';
import { systemExamples } from '../data/systemExamples.js';
import { solveLinearSystem } from '../math/linearSystemSolver.js';
import { cellKey, readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';
import '../styles/rowOperations.css';
import '../styles/rref.css';
import '../styles/linearSystems.css';

export default function LinearSystemSolver({ tool }) {
  const restored=useRestored('system'), history=useCapture('system');
  const [rows,setRows] = useState(restored?.rows ?? 2), [variables,setVariables] = useState(restored?.variables ?? 2);
  const [mode,setMode] = useState(restored?.mode ?? 'equations'), [method,setMethod] = useState(restored?.method ?? 'gaussian');
  const [example,setExample] = useState(restored?.example ?? 0), [context,setContext] = useState(restored?.context ?? '');
  const [solution,setSolution] = useState(null), [error,setError] = useState('');
  function invalidate() { setSolution(null); setError(''); }
  function edit() { invalidate(); setContext(''); }
  const draft = useDraft(edit,restored?.cells);
  const width = variables+1;
  function loadExample() {
    const sample = systemExamples[example], matrix = sample.rows;
    const cols = matrix[0].length;
    draft.replace(spreadsheetPatch(matrix.map(row=>row.join('\t')).join('\n'),0,0,matrix.length,cols,true));
    setRows(matrix.length); setVariables(cols-1); setContext(sample.context || '');
  }
  function solve() {
    try {
      const parsed = readMatrix(draft.cells,rows,width,true,132);
      if (!parsed.matrix) throw new Error(Object.values(parsed.errors)[0]);
      for (let row=0;row<rows;row++) {
        if (!draft.cells[cellKey(row,variables,width,true)]?.trim())
          throw new Error('Equation ' + (row+1) + ': enter a right-hand side (use 0 for a homogeneous equation).');
      }
      setError('');
      setSolution(history.capture(solveLinearSystem(parsed.matrix,method),{rows,variables,method,mode,context,example,cells:draft.cells}));
    } catch (err) { setSolution(null); setError(err.message); }
  }
  return <><PageIntro page={tool} description="Solve a system by forward elimination or Gauss–Jordan reduction, then verify it in the original equations." />
    <section className="panel"><h2>System input</h2><div className="rref-fields">
      <Dimension label="Equations" value={rows} onChange={n=>{edit();setRows(n);}} />
      <Dimension label="Variables" value={variables} onChange={n=>{edit();setVariables(n);}} />
      <label className="field">Input mode<select value={mode} onChange={e=>setMode(e.target.value)}>
        <option value="equations">Equations</option><option value="matrix">Augmented matrix</option></select></label>
      <label className="field">Solution method<select value={method} onChange={e=>{invalidate();setMethod(e.target.value);}}>
        <option value="gaussian">Gaussian elimination + back substitution</option><option value="jordan">Gauss–Jordan elimination (RREF)</option></select></label></div>
      {context && <p className="system-story">{context}</p>}
      <MatrixDraft label={mode==='equations'?'Equation coefficients and constants':'Augmented matrix [A | b]'} rows={rows} cols={width}
        augmented draft={draft} variableLabels={mode==='equations' ? Array.from({length:variables},(_,i)=><MathLine key={i}>{variable(i)}</MathLine>) : null}
        maxChars={132} requireConstants />
      <p className="matrix-hint">Blank coefficients mean zero. Enter every right-hand side, including zero.</p>
      <div className="actions"><Button primary icon={Calculator} onClick={solve}>Solve system</Button>
        <Button icon={Shuffle} onClick={()=>draft.randomize(rows,width,true)}>Randomize</Button><Button icon={Eraser} onClick={draft.clear}>Clear all</Button></div>
      <div className="rref-fields rref-examples"><label className="field">Example<select value={example} onChange={e=>setExample(Number(e.target.value))}>
        {systemExamples.map((sample,i)=><option key={sample.name} value={i}>{sample.name}</option>)}</select></label>
        <Button onClick={loadExample}>Load example</Button></div>
      {error && <p role="alert" className="input-error">{error}</p>}</section>
    {solution && <SystemSolution solution={solution} />}
    {solution && <CaptureTools capture={history}/>}
  </>;
}
