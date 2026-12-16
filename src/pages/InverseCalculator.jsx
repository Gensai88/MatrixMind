import { CaptureTools, useCapture, useRestored } from '../components/CalculationCapture.jsx';
import { useState } from 'react';
import { Calculator, Eraser, Shuffle } from 'lucide-react';
import Button from '../components/Button.jsx';
import PageIntro from '../components/PageIntro.jsx';
import MatrixDraft, { Dimension,useDraft } from '../components/MatrixDraft.jsx';
import InverseResult from '../components/InverseResult.jsx';
import { inverseExamples } from '../data/inverseExamples.js';
import { calculateInverse } from '../math/inverse.js';
import { expansionLimit } from '../math/determinant.js';
import { readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';
import '../styles/rowOperations.css';
import '../styles/rref.css';
import '../styles/determinant.css';

export default function InverseCalculator({ tool }) {
  const restored=useRestored('inverse'), history=useCapture('inverse');
  const [size,setSize] = useState(restored?.size ?? 2), [method,setMethod] = useState(restored?.method ?? 'jordan'), [example,setExample] = useState(restored?.example ?? 0);
  const [solution,setSolution] = useState(null), [error,setError] = useState('');
  function invalidate() {setSolution(null);setError('');}
  const draft = useDraft(invalidate,restored?.cells);
  function resize(n) { invalidate();setSize(n);if(n>expansionLimit) setMethod('jordan'); }
  function loadExample() {
    const rows = inverseExamples[example].rows;
    resize(rows.length);
    draft.replace(spreadsheetPatch(rows.map(row=>row.join('\t')).join('\n'),0,0,rows.length,rows.length));
  }
  function calculate() {
    try {
      const parsed = readMatrix(draft.cells,size,size,false,132);
      if (!parsed.matrix) throw new Error(Object.values(parsed.errors)[0]);
      setSolution(history.capture(calculateInverse(parsed.matrix,method),{size,method,example,cells:draft.cells}));setError('');
    } catch (err) {setSolution(null);setError(err.message);}
  }
  return <><PageIntro page={tool} description="Undo a square matrix transformation and verify the inverse in both multiplication orders."/>
    <section className="panel"><h2>Square matrix</h2><div className="rref-fields"><Dimension label="Matrix size" value={size} onChange={resize}/>
      <label className="field">Calculation method<select value={method} onChange={e=>{invalidate();setMethod(e.target.value);}}>
        <option value="jordan">Gauss–Jordan elimination</option><option value="adjugate" disabled={size>expansionLimit}>Adjugate method</option></select></label></div>
      {size>expansionLimit && <p className="matrix-hint">Above 5 × 5, use Gauss–Jordan. Computing every cofactor by expansion becomes expensive.</p>}
      <MatrixDraft label="Matrix A" rows={size} cols={size} draft={draft} maxChars={132}/>
      <p className="matrix-hint">Enter integers, decimals, or fractions. Blank entries mean zero.</p>
      <div className="actions"><Button primary icon={Calculator} onClick={calculate}>Calculate inverse</Button>
        <Button icon={Shuffle} onClick={()=>draft.randomize(size,size)}>Randomize matrix</Button><Button icon={Eraser} onClick={draft.clear}>Clear matrix</Button></div>
      <div className="rref-fields rref-examples"><label className="field">Example<select value={example} onChange={e=>setExample(Number(e.target.value))}>
        {inverseExamples.map((sample,i)=><option key={sample.name} value={i}>{sample.name}</option>)}</select></label><Button onClick={loadExample}>Load example</Button></div>
      {error && <p className="input-error" role="alert">{error}</p>}</section>
    {solution && <InverseResult solution={solution}/>}
    {solution && <CaptureTools capture={history}/>}
  </>;
}
