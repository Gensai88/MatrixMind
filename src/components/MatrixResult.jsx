import { useState } from 'react';
import SolutionPlayer from './SolutionPlayer.jsx';
import { Copy, CornerDownLeft } from 'lucide-react';
import { formatFraction } from '../math/fractions.js';
import { decimalText, matrixTSV } from '../utils/matrixDisplay.js';
import Button from './Button.jsx';
import MatrixSolution, { CellWork } from './MatrixSolution.jsx';

export default function MatrixResult({ solution, selected, onSelect, onReuse, format, setFormat }) {
  const [copyStatus, setCopyStatus] = useState('');
  const [i, j] = selected;
  const { operation } = solution;
  async function copy() {
    try {
      await navigator.clipboard.writeText(matrixTSV(solution.result));
      setCopyStatus('Copied exact values as tab-separated cells.');
    } catch {
      setCopyStatus('Clipboard access is unavailable. Select and copy the exact values below.');
    }
  }
  return <div className="result-column"><section className="panel"><div className="section-head">
    <h2>Result · {solution.rows} × {solution.cols}</h2>
    <div className="segments" role="group" aria-label="Result display format">{['Fraction', 'Decimal'].map(choice =>
      <button key={choice} aria-pressed={choice === format} onClick={() => setFormat(choice)}>{choice}</button>)}</div></div>
    <div className="matrix-scroll"><div className="matrix-brackets result-grid" style={{ '--cols': solution.cols }}>
      {solution.result.map((row, r) => row.map((value, c) => {
        const text = format === 'Decimal' ? decimalText(value) : formatFraction(value);
        return <button key={r + ':' + c} aria-pressed={r === i && c === j} onClick={() => onSelect([r, c])}
          aria-label={'Result row ' + (r + 1) + ', column ' + (c + 1) + ': ' + text}>{text}</button>;
      }))}
    </div></div>
    <div className="cell-detail"><h3>Row {i + 1}, column {j + 1}</h3>
      <p>{operation === 'Multiplication' ? 'Multiply matching entries in row ' + (i + 1) + ' of A and column ' + (j + 1) + ' of B, then add the products.'
        : operation === 'Transpose' ? 'This entry comes from row ' + (j + 1) + ', column ' + (i + 1) + ' of A.'
        : operation === 'Scalar multiplication' ? 'Multiply the highlighted entry by the scalar.' : 'Combine the entries at this position in A and B.'}</p>
      <CellWork solution={solution} i={i} j={j} /></div>
    <div className="actions"><Button icon={Copy} onClick={copy}>Copy result</Button>
      <Button icon={CornerDownLeft} onClick={onReuse}>Use result as Matrix A</Button></div>
    {copyStatus && <p role="status" className="matrix-hint">{copyStatus}</p>}
    {copyStatus.startsWith('Clipboard access') && <textarea readOnly aria-label="Exact result to copy" value={matrixTSV(solution.result)} />}
  </section><SolutionPlayer kind="matrix" solution={solution}/><MatrixSolution solution={solution} /></div>;
}
