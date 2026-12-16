import { CaptureTools, useCapture, useRestored } from '../components/CalculationCapture.jsx';
import { useState } from 'react';
import { ArrowRightLeft, Calculator, Eraser, Shuffle, Sigma } from 'lucide-react';
import PageIntro from '../components/PageIntro.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import MatrixDraft, { Dimension, useDraft } from '../components/MatrixDraft.jsx';
import MatrixResult from '../components/MatrixResult.jsx';
import { calculateMatrix } from '../math/matrixOperations.js';
import { formatFraction } from '../math/fractions.js';
import { readCell, readMatrix } from '../utils/matrixInput.js';
import { matrixDraftCells } from '../utils/matrixDisplay.js';
import '../styles/matrixCalculator.css';

const operations = {
  Addition: 'A + B', Subtraction: 'A − B', Multiplication: 'A × B',
  'Scalar multiplication': 'kA', Transpose: 'Aᵀ',
};

function parsedDraft(draft, shape, label) {
  const { matrix, errors } = readMatrix(draft.cells, shape.rows, shape.cols);
  if (!matrix) throw new Error(label + ' — ' + Object.values(errors)[0]);
  return matrix;
}

export default function MatrixCalculator({ tool }) {
  const restored=useRestored('matrix'), history=useCapture('matrix');
  const [operation, setOperation] = useState(restored?.operation ?? 'Addition');
  const [left, setLeft] = useState(restored?.left ?? { rows: 2, cols: 2 });
  const [right, setRight] = useState(restored?.right ?? { rows: 2, cols: 2 });
  const [scalar, setScalar] = useState(restored?.scalar ?? '');
  const [solution, setSolution] = useState(null);
  const [selected, setSelected] = useState([0, 0]);
  const [format, setFormat] = useState(restored?.format ?? 'Fraction');
  const [error, setError] = useState('');

  function invalidate() { setSolution(null); setError(''); }
  const a = useDraft(invalidate,restored?.a), b = useDraft(invalidate,restored?.b);
  const product = operation === 'Multiplication';
  const scaling = operation === 'Scalar multiplication';
  const binary = !scaling && operation !== 'Transpose';
  const scalarInput = readCell(scalar);
  const missingScalar = scaling && !scalar.trim();

  // Offer a compatible default shape; B can still be resized independently.
  function alignRight(shape, op) {
    if (op === 'Multiplication') setRight(previous => ({ ...previous, rows: shape.cols }));
    if (op === 'Addition' || op === 'Subtraction') setRight({ ...shape });
  }
  function resizeLeft(shape) {
    invalidate();
    setLeft(shape);
    alignRight(shape, operation);
  }
  function changeOperation(next) {
    invalidate();
    setOperation(next);
    alignRight(left, next);
  }
  function swap() {
    a.replace(b.cells);
    b.replace(a.cells);
    setLeft(right);
    setRight(left);
  }
  function clear() { a.clear(); b.clear(); setScalar(''); }
  function randomize() {
    a.randomize(left.rows, left.cols);
    if (binary) b.randomize(right.rows, right.cols);
    if (scaling) setScalar(String(Math.floor(Math.random() * 19) - 9));
  }
  function calculate() {
    try {
      const first = parsedDraft(a, left, 'Matrix A');
      const second = binary ? parsedDraft(b, right, 'Matrix B') : null;
      if (missingScalar) throw new Error('Enter a scalar. Use 0 if you want the zero matrix.');
      if (scaling && scalarInput.error) throw new Error('Scalar: ' + scalarInput.error);
      setSolution(history.capture(calculateMatrix(operation, first, second, scalarInput.value),{ operation,left,right,scalar,a:a.cells,b:b.cells,format }));
      setSelected([0, 0]);
      setError('');
    } catch (problem) {
      setSolution(null);
      setError(problem.message);
    }
  }
  function reuse() {
    a.replace(matrixDraftCells(solution.result));
    resizeLeft({ rows: solution.rows, cols: solution.cols });
  }
  const [i, j] = selected;
  function highlightA(row, col) {
    if (!solution) return false;
    if (product) return row === i;
    if (operation === 'Transpose') return row === j && col === i;
    return row === i && col === j;
  }
  return <><PageIntro page={tool} description={tool.description} />
    <div className="calc-layout"><section className="panel"><h2>Inputs</h2>
      <label className="field">Operation<select value={operation} onChange={e => changeOperation(e.target.value)}>
        {Object.entries(operations).map(([op, notation]) => <option key={op} value={op}>{op} ({notation})</option>)}
      </select></label>
      <p className="matrix-hint input-guide">Enter integers, decimals, or fractions. Blank cells count as zero. Use arrows, Tab, or Enter to move, or paste a spreadsheet block.</p>
      <div className="dimension-row">
        <Dimension label="Matrix A rows" value={left.rows} onChange={rows => resizeLeft({ ...left, rows })} />
        <Dimension label="Matrix A columns" value={left.cols} onChange={cols => resizeLeft({ ...left, cols })} />
      </div>
      <MatrixDraft label="Matrix A" {...left} draft={a} isHighlighted={highlightA} />
      {binary && <><div className="dimension-row">
        <Dimension label="Matrix B rows" value={right.rows} onChange={rows => { invalidate(); setRight({ ...right, rows }); }} />
        <Dimension label="Matrix B columns" value={right.cols} onChange={cols => { invalidate(); setRight({ ...right, cols }); }} />
      </div><MatrixDraft label="Matrix B" {...right} draft={b} isHighlighted={(row, col) => solution && col === j && (product || row === i)} /></>}
      {scaling && <label className="field">Scalar<input value={scalar} required
        aria-invalid={Boolean(scalarInput.error || (missingScalar && error))}
        aria-describedby={scalarInput.error ? 'scalar-error' : undefined}
        onChange={e => { invalidate(); setScalar(e.target.value); }} onBlur={() => {
          if (scalar.trim() && scalarInput.value) setScalar(formatFraction(scalarInput.value));
        }} /></label>}
      {scaling && scalarInput.error && <p className="input-error" id="scalar-error">{scalarInput.error}</p>}
      <div className="actions"><Button icon={Shuffle} onClick={randomize}>Randomize</Button>
        <Button icon={Eraser} onClick={clear}>Clear all</Button>
        {binary && <Button icon={ArrowRightLeft} onClick={swap}>Swap matrices</Button>}</div>
      <div className="calculate"><Button primary icon={Calculator} onClick={calculate}>Calculate</Button></div>
      {error && <p className="input-error" role="alert">{error}</p>}
    </section>
    {solution ? <MatrixResult solution={solution} selected={selected} onSelect={setSelected}
      onReuse={reuse} format={format} setFormat={setFormat} /> :
      <section className="panel"><h2>Result</h2><EmptyState icon={Sigma} title="No result yet">Choose Calculate to see the answer and explore how each entry was obtained.</EmptyState></section>}
    </div>{solution && <CaptureTools capture={history}/>}</>;
}
