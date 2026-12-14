import { useState } from 'react';
import MathLine from './MathLine.jsx';
import { tex, operand } from '../utils/fractionTex.js';

const formulas = {
  Addition: 'C_{ij}=A_{ij}+B_{ij}',
  Subtraction: 'C_{ij}=A_{ij}-B_{ij}',
  Multiplication: 'C_{ij}=\\sum_{k=1}^{n}A_{ik}B_{kj}',
  'Scalar multiplication': 'C_{ij}=kA_{ij}',
  Transpose: 'C_{ij}=A_{ji}',
};

function matrixTex(matrix) {
  return '\\begin{bmatrix}' + matrix.map(row => row.map(tex).join('&')).join('\\\\') + '\\end{bmatrix}';
}

export function CellWork({ solution, i, j }) {
  const { operation, a, b, scalar, products, result } = solution;
  const name = 'C_{' + (i + 1) + ',' + (j + 1) + '}';
  let expression;
  switch (operation) {
    case 'Multiplication':
      expression = a[i].map((value, k) => '(' + operand(value) + '\\times' + operand(b[k][j]) + ')').join('+');
      return <div className="cell-work"><MathLine>{name + '=' + expression}</MathLine>
        <MathLine>{name + '=' + products[i][j].map(operand).join('+') + '=' + tex(result[i][j])}</MathLine></div>;
    case 'Transpose':
      expression = 'A_{' + (j + 1) + ',' + (i + 1) + '}';
      break;
    case 'Scalar multiplication':
      expression = operand(scalar) + '\\times' + operand(a[i][j]);
      break;
    default:
      expression = operand(a[i][j]) + (operation === 'Addition' ? '+' : '-') + operand(b[i][j]);
  }
  return <MathLine>{name + '=' + expression + '=' + tex(result[i][j])}</MathLine>;
}

function SolutionRow({ solution, i }) {
  const [open, setOpen] = useState(false);
  return <details onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Row {i + 1} · {solution.cols} {solution.cols === 1 ? 'entry' : 'entries'}</summary>
    {open && solution.result[i].map((_, j) => <CellWork key={j} solution={solution} i={i} j={j} />)}
  </details>;
}

export default function MatrixSolution({ solution }) {
  const [open, setOpen] = useState(false);
  return <section className="panel"><div className="section-head"><h2>Step-by-step solution</h2>
    <button className="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide solution' : 'Show solution'}</button></div>
    {open && <div className="work-list"><h3>Original inputs</h3>
      <MathLine>{'A=' + matrixTex(solution.a)}</MathLine>
      {solution.b && <MathLine>{'B=' + matrixTex(solution.b)}</MathLine>}
      {solution.scalar && <MathLine>{'k=' + tex(solution.scalar)}</MathLine>}
      <h3>{solution.operation} · {solution.rows} × {solution.cols}</h3>
      <MathLine>{formulas[solution.operation]}</MathLine>
      {solution.result.map((_, i) => <SolutionRow key={i} solution={solution} i={i} />)}
      <h3>Final matrix</h3><MathLine>{'C=' + matrixTex(solution.result)}</MathLine>
    </div>}
  </section>;
}
