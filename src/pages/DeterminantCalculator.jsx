import { CaptureTools, useCapture, useRestored } from '../components/CalculationCapture.jsx';
import { useState } from 'react';
import SolutionPlayer from '../components/SolutionPlayer.jsx';
import { Calculator, Shuffle, Eraser } from 'lucide-react';
import Button from '../components/Button.jsx';
import PageIntro from '../components/PageIntro.jsx';
import MatrixDraft, { Dimension, useDraft } from '../components/MatrixDraft.jsx';
import MathLine from '../components/MathLine.jsx';
import { BracketMatrix } from '../components/RrefSummary.jsx';
import DeterminantElimination from '../components/DeterminantElimination.jsx';
import { CofactorWork, PermutationWork } from '../components/DeterminantTerms.jsx';
import { calculateDeterminant, compareDeterminants, expansionLimit } from '../math/determinant.js';
import { formatFraction } from '../math/fractions.js';
import { decimalText } from '../utils/matrixDisplay.js';
import { tex } from '../utils/fractionTex.js';
import { readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';
import { determinantExamples } from '../data/determinantExamples.js';
import '../styles/rowOperations.css';
import '../styles/rref.css';
import '../styles/determinant.css';

const methods = { elimination: 'Gaussian elimination', cofactor: 'Cofactor expansion', permutation: 'Signed permutations' };
function countWork(s) {
  if (s.method === 'elimination') return 'Row operations: '+s.steps.length+' · swaps: '+s.swaps+' · replacements: '+(s.steps.length-s.swaps);
  if (s.method === 'cofactor') return 'Recursive expansions (excluding base cases): '+s.expansions;
  return 'Permutation terms: '+s.terms.length;
}
function DeterminantResult({ solution: s }) {
  const [decimal,setDecimal] = useState(false), [comparison,setComparison] = useState(null), [copy,setCopy] = useState('');
  async function copyAnswer() {
    try {await navigator.clipboard.writeText(formatFraction(s.value));setCopy('Copied exact determinant.');}
    catch {setCopy('Select the exact determinant to copy.');}
  }
  return <div className="rref-solution"><section className="panel"><h2>Determinant result</h2>
    <p>{methods[s.method]} · {s.size} × {s.size} · {countWork(s)}</p>
    <div className="det-answer"><MathLine>{'\\det(A)' + (decimal && decimalText(s.value).startsWith('≈') ? '\\approx ' : '=') +
      (decimal ? decimalText(s.value).replace('≈ ','') : tex(s.value))}</MathLine></div>
    <p>{decimal ? 'Exact: '+formatFraction(s.value) : 'Decimal: '+decimalText(s.value)}</p>
    <p><strong>{s.invertible ? 'Nonsingular' : 'Singular'}.</strong> {s.invertible ?
      'The rows are linearly independent, as are the columns. An inverse exists.' :
      'The rows are linearly dependent, as are the columns. No inverse exists.'}</p>
    <div className="rref-fields"><label className="field">Display<select value={decimal?'decimal':'fraction'} onChange={e=>setDecimal(e.target.value==='decimal')}>
      <option value="fraction">Fraction</option><option value="decimal">Decimal</option></select></label>
      <Button onClick={copyAnswer}>Copy answer</Button>
      {s.size<=expansionLimit && <Button onClick={()=>setComparison(compareDeterminants(s))}>Compare methods</Button>}</div>
    {copy && <p role="status">{copy}</p>}{copy.startsWith('Select') && <input aria-label="Exact determinant to copy" readOnly value={formatFraction(s.value)}/>}
    {s.method !== 'elimination' && <><h3>Original matrix A</h3><BracketMatrix matrix={s.original} decimal={decimal}/></>}
    </section>
    {comparison && <section className="panel"><h2>Method comparison</h2>
      <p role="status">{comparison.agree ? 'All three determinants agree exactly.' : 'The methods disagree.'}</p>
      <dl className="rref-stats">{comparison.results.map(r=><div key={r.method}><dt>{methods[r.method]}</dt>
        <dd><MathLine>{'\\det(A)='+tex(r.value)}</MathLine>{countWork(r)}</dd></div>)}</dl>
      <p>Elimination takes O(n³) arithmetic operations: each pivot updates a shrinking block. Cofactor expansion can skip zeros, but a dense matrix branches into factorially many minors in the worst case. Leibniz lists n! permutations even if most terms vanish; each term also needs products and sign checks.</p>
    </section>}
    <SolutionPlayer kind="determinant" solution={s}/>
    {s.method==='elimination' && <DeterminantElimination solution={s} decimal={decimal}/>}
    {s.method==='cofactor' && <section className="panel"><h2>Cofactor expansion</h2>
      {s.line && <MathLine>{'\\det(A)=\\sum_' + (s.line.axis==='row' ? 'j' : 'i') + ' a_{ij}(-1)^{i+j}\\det(M_{ij})'}</MathLine>}
      <CofactorWork node={s} decimal={decimal}/></section>}
    {s.method==='permutation' && <PermutationWork solution={s} decimal={decimal}/>}
  </div>;
}

export default function DeterminantCalculator({ tool }) {
  const restored=useRestored('determinant'), history=useCapture('determinant');
  const [size,setSize] = useState(restored?.size ?? 3), [method,setMethod] = useState(restored?.method ?? 'elimination');
  const [line,setLine] = useState(restored?.line ?? 'auto'), [example,setExample] = useState(restored?.example ?? 0);
  const [solution,setSolution] = useState(null), [error,setError] = useState('');
  function invalidate() { setSolution(null); setError(''); }
  const draft = useDraft(invalidate,restored?.cells);
  function resize(n) {
    invalidate();setSize(n);setLine('auto');
    if (n>expansionLimit) setMethod('elimination');
  }
  function loadExample() {
    const { rows } = determinantExamples[example];
    resize(rows.length);
    draft.replace(spreadsheetPatch(rows.map(r=>r.join('\t')).join('\n'),0,0,rows.length,rows.length));
  }
  function calculate() {
    try {
      const parsed = readMatrix(draft.cells,size,size,false,132);
      if (!parsed.matrix) throw new Error(Object.values(parsed.errors)[0]);
      const [axis,index] = line.split(':');
      setSolution(history.capture(calculateDeterminant(parsed.matrix,method,{axis,index:Number(index)}),{size,method,line,example,cells:draft.cells}));setError('');
    } catch (err) {setSolution(null);setError(err.message);}
  }
  return <><PageIntro page={tool} description="Find the signed scale factor of a square matrix and trace the arithmetic behind it."/>
    <section className="panel"><h2>Square matrix</h2><div className="rref-fields">
      <Dimension label="Matrix size" value={size} onChange={resize}/>
      <label className="field">Calculation method<select value={method} onChange={e=>{invalidate();setMethod(e.target.value);}}>
        {Object.entries(methods).map(([id,name])=><option key={id} value={id} disabled={id!=='elimination' && size>expansionLimit}>{name}</option>)}</select></label>
      {method==='cofactor' && size>2 && <label className="field">Expand along<select value={line} onChange={e=>{invalidate();setLine(e.target.value);}}>
        <option value="auto">Most zeros (automatic)</option>{['row','column'].map(axis=>Array.from({length:size},(_,i)=>
          <option value={axis+':'+i} key={axis+i}>{axis==='row'?'Row':'Column'} {i+1}</option>))}</select></label>}</div>
      {size>expansionLimit && <p className="matrix-hint">Only elimination is available above 5 × 5: listing permutations or expanding dense minors grows factorially.</p>}
      <MatrixDraft label="Matrix A" rows={size} cols={size} draft={draft} maxChars={132}/>
      <p className="matrix-hint">Enter integers, decimals, or fractions. Blank cells count as zero.</p>
      <div className="actions"><Button primary icon={Calculator} onClick={calculate}>Calculate determinant</Button>
        <Button icon={Shuffle} onClick={()=>draft.randomize(size,size)}>Randomize matrix</Button><Button icon={Eraser} onClick={draft.clear}>Clear matrix</Button></div>
      <div className="rref-fields rref-examples"><label className="field">Example<select value={example} onChange={e=>setExample(Number(e.target.value))}>
        {determinantExamples.map((e,i)=><option key={e.name} value={i}>{e.name}</option>)}</select></label><Button onClick={loadExample}>Load example</Button></div>
      {error && <p role="alert" className="input-error">{error}</p>}</section>
    {solution && <DeterminantResult solution={solution}/>}
    {solution && <CaptureTools capture={history}/>}
  </>;
}
