import MathLine from './MathLine.jsx';
import { decimalText } from '../utils/matrixDisplay.js';
import { tex } from '../utils/fractionTex.js';

function display(value, decimal) {
  return decimal ? decimalText(value).replace('≈ ', '\\approx ') : tex(value);
}
export function BracketMatrix({ matrix, augmented, decimal }) {
  const width = matrix[0].length;
  const split = augmented?.leftCols ?? width-1;
  const align = augmented ? 'r'.repeat(split) + '|' + 'r'.repeat(width-split) : 'r'.repeat(width);
  const rows = matrix.map(row => row.map(v => display(v, decimal)).join('&')).join('\\\\');
  return <MathLine>{'\\left[\\begin{array}{' + align + '}' + rows + '\\end{array}\\right]'}</MathLine>;
}

export function SystemResult({ system, decimal, contradiction }) {
  const { type, basicVariables, freeVariables, equations } = system;
  const variable = col => 'x_{' + (col+1) + '}';
  const parameter = col => freeVariables.length === 1 ? 't' : 't_{' + (freeVariables.indexOf(col)+1) + '}';
  function equation({ variable: col, constant, terms }) {
    // Zero constants and unit coefficients need not clutter a parameterization.
    let rhs = constant.numerator || !terms.length ? display(constant, decimal) : '';
    for (const { variable: free, coefficient: c } of terms) {
      const negative = c.numerator < 0n;
      const magnitude = { ...c, numerator: negative ? -c.numerator : c.numerator };
      const factor = magnitude.numerator === magnitude.denominator ? '' : display(magnitude, decimal);
      rhs += (negative ? '-' : rhs ? '+' : '') + factor + parameter(free);
    }
    const relation = rhs.includes('\\approx ') ? '\\approx ' : '=';
    return variable(col) + relation + rhs.replaceAll('\\approx ', '');
  }
  return <div className="rref-system"><h3>{{ none: 'No solution', unique: 'Unique solution', infinite: 'Infinitely many solutions' }[type]}</h3>
    <p>{system.variables} variables · Coefficient rank {system.coefficientRank} · Augmented rank {system.augmentedRank}</p>
    <p>Basic variables: {basicVariables.map(c => 'x' + (c+1)).join(', ') || 'none'}</p>
    {type === 'none' ? <><MathLine>{'0=' + (contradiction ? tex(contradiction) : '1')}</MathLine><p>The RHS has a pivot in a row with zero coefficients. No choice of variables makes that equation true.</p></> :
      <><p>{type === 'unique' ? 'Every variable column has a pivot. There are no free variables.' :
        'Free variables: ' + freeVariables.map(c => 'x' + (c+1)).join(', ') + '. Each may take any real value; the pivot equations determine the remaining variables.'}</p>
        {equations.map(eq => <MathLine key={eq.variable}>{equation(eq)}</MathLine>)}
        {freeVariables.map(col => <MathLine key={col}>{variable(col) + '=' + parameter(col)}</MathLine>)}</>}
  </div>;
}
export default function RrefSummary({ solution: s, decimal }) {
  const columns = cols => cols.map(c => c+1).join(', ') || 'none';
  return <>
    <div className="step-matrices"><div><h3>Original matrix</h3><BracketMatrix matrix={s.original} augmented={s.augmented} decimal={decimal} /></div>
      <div><h3>Final RREF</h3><BracketMatrix matrix={s.final} augmented={s.augmented} decimal={decimal} /></div></div>
    <dl className="rref-stats">
      <div><dt>Dimensions</dt><dd>{s.rows} × {s.cols}{s.augmented && ' (including RHS)'}</dd></div>
      <div><dt>Matrix rank</dt><dd>{s.rank}</dd></div>
      <div><dt>Pivot positions (row, column)</dt><dd>{s.pivots.map(p => '(' + (p.row+1) + ', ' + (p.col+1) + ')').join(', ') || 'none'}</dd></div>
      <div><dt>Pivot columns</dt><dd>{columns(s.pivotColumns)}</dd></div>
      <div><dt>Non-pivot columns</dt><dd>{columns(s.nonPivotColumns)}</dd></div>
      <div><dt>Elementary operations: {s.steps.length}</dt><dd>{s.counts.swap} swaps · {s.counts.scale} scales · {s.counts.replace} replacements</dd></div>
    </dl>
    {s.system && <SystemResult system={s.system} decimal={decimal} />}
  </>;
}
