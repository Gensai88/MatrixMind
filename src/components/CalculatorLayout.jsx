import { useState } from 'react';
import { Calculator, Shuffle, Eraser, ListOrdered, Sigma } from 'lucide-react';
import PageIntro from './PageIntro.jsx';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';
import MatrixDraft, { Dimension, useDraft } from './MatrixDraft.jsx';

export default function CalculatorLayout({ tool }) {
  const [rows, setRows] = useState(2);
  const [columns, setColumns] = useState(2);
  const [format, setFormat] = useState('Fraction');
  const a = useDraft();
  const system = tool.id === 'system';
  const square = ['determinant', 'inverse'].includes(tool.id);
  const colsA = square ? rows : columns + Number(system);
  function randomize() {
    a.randomize(rows, colsA, system);
  }
  return <><PageIntro page={tool} description={tool.description} />
    <div className="calc-layout"><section className="panel"><h2>Inputs</h2>
      {system && <label className="field">Method<select><option>Gaussian elimination</option><option>Gauss–Jordan elimination</option></select></label>}
      <div className="dimension-row">
        <Dimension label={square ? 'Square matrix size' : system ? 'Equations' : 'Rows'} value={rows} onChange={setRows} />
        {!square && <Dimension label={system ? 'Variables' : 'Columns'} value={columns} onChange={setColumns} />}
      </div>
      <p className="matrix-hint">Enter integers, decimals, or fractions. Valid entries simplify when you leave a cell; blanks mean zero. Use arrows, Tab, or Enter to move, or paste a spreadsheet block.</p>
      <MatrixDraft label={system ? 'Augmented matrix [A | b]' : 'Matrix A'} rows={rows} cols={colsA} draft={a} augmented={system} />
      <div className="actions"><Button icon={Shuffle} onClick={randomize}>Randomize</Button><Button icon={Eraser} onClick={a.clear}>Clear</Button></div>
      <div className="calculate"><Button primary icon={Calculator} disabled aria-describedby="phase-note">Calculate</Button>
        <small id="phase-note">Calculations unlock in Phase {tool.phase}.</small></div>
    </section><div className="result-column"><section className="panel"><div className="section-head"><h2>Solution</h2>
      <div className="segments" role="group" aria-label="Solution display format">{['Fraction', 'Decimal'].map(choice =>
        <button key={choice} aria-pressed={choice === format} onClick={() => setFormat(choice)}>{choice}</button>)}</div></div>
      <EmptyState icon={Sigma} title="No solution yet">Results will appear here once the calculator is implemented.</EmptyState></section>
      <section className="panel"><h2>Step-by-step solution</h2><EmptyState icon={ListOrdered} title="No steps yet">Each operation and its explanation will appear here.</EmptyState></section></div></div>
  </>;
}
