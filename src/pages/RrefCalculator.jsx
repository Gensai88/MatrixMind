import { CaptureTools, useCapture, useRestored } from '../components/CalculationCapture.jsx';
import { useState } from 'react';
import { Calculator, Shuffle, Eraser } from 'lucide-react';
import Button from '../components/Button.jsx';
import PageIntro from '../components/PageIntro.jsx';
import MatrixDraft, { Dimension, useDraft } from '../components/MatrixDraft.jsx';
import RrefSolution from '../components/RrefSolution.jsx';
import { rrefExamples } from '../data/rrefExamples.js';
import { calculateRREF } from '../math/rref.js';
import { readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';
import '../styles/rowOperations.css';
import '../styles/rref.css';

const maxChars = 132; // Room for two signed 64-digit integers and a slash.
export default function RrefCalculator({ tool }) {
  const restored=useRestored('rref'), history=useCapture('rref');
  const [rows, setRows] = useState(restored?.rows ?? 3);
  const [cols, setCols] = useState(restored?.cols ?? 3);
  const [augmented, setAugmented] = useState(restored?.augmented ?? false);
  const [example, setExample] = useState(restored?.example ?? 0);
  const [solution, setSolution] = useState(null);
  const [error, setError] = useState('');
  function invalidate() { setSolution(null); setError(''); }
  const draft = useDraft(invalidate,restored?.cells);
  const width = cols + Number(augmented);

  function loadExample() {
    const sample = rrefExamples[example];
    const height = sample.rows.length, width = sample.rows[0].length;
    const block = sample.rows.map(row => row.join('\t')).join('\n');
    draft.replace(spreadsheetPatch(block, 0, 0, height, width, sample.augmented));
    setRows(height);
    setCols(width - Number(sample.augmented));
    setAugmented(sample.augmented);
  }
  function calculate() {
    const parsed = readMatrix(draft.cells, rows, width, augmented, maxChars);
    try {
      if (!parsed.matrix) throw new Error(Object.values(parsed.errors)[0]);
      setSolution(history.capture(calculateRREF(parsed.matrix, augmented),{rows,cols,augmented,cells:draft.cells,example}));
      setError('');
    } catch (err) { setSolution(null); setError(err.message); }
  }

  return <><PageIntro page={tool} description="Reduce a matrix one pivot column at a time with exact Gauss–Jordan elimination." />
    <section className="panel rref-input"><h2>Input matrix</h2>
      <div className="rref-fields">
        <Dimension label="Rows" value={rows} onChange={n => { invalidate(); setRows(n); }} />
        <Dimension label="Coefficient columns" value={cols} onChange={n => { invalidate(); setCols(n); }} />
        <label><input type="checkbox" checked={augmented} onChange={e => { invalidate(); setAugmented(e.target.checked); }} /> Augmented matrix (add RHS)</label>
      </div>
      <MatrixDraft label={augmented ? 'Augmented matrix [A | b]' : 'Matrix A'} {...{ rows, cols: width, augmented, draft, maxChars }} />
      <p className="matrix-hint">Enter integers, decimals, or fractions. Blank cells count as zero.</p>
      <div className="actions"><Button primary icon={Calculator} onClick={calculate}>Calculate RREF</Button>
        <Button icon={Shuffle} onClick={() => draft.randomize(rows, width, augmented)}>Randomize matrix</Button>
        <Button icon={Eraser} onClick={draft.clear}>Clear matrix</Button></div>
      <div className="rref-fields rref-examples"><label className="field">Example<select value={example} onChange={e => setExample(Number(e.target.value))}>
        {rrefExamples.map((sample,i) => <option value={i} key={sample.name}>{sample.name}</option>)}</select></label>
        <Button onClick={loadExample}>Load example</Button></div>
      {error && <p role="alert" className="input-error">{error}</p>}
    </section>
    {solution && <RrefSolution solution={solution} />}
    {solution && <CaptureTools capture={history}/>}
  </>;
}
