import { add, divide, fraction, multiply, subtract } from './fractions.js';
import { classifyPivots, reduceToEchelon } from './rref.js';

// An affine expression is [constant, coefficient of t1, coefficient of t2, ...].
// Applying the same arithmetic to each position keeps independent parameters separate.
export function backSubstitution(matrix, pivots, system) {
  const { variables, freeVariables } = system;
  const values = Array(variables);
  const steps = [];
  const zeroExpression = () => Array.from({ length: freeVariables.length + 1 }, () => fraction(0n));
  freeVariables.forEach((col, i) => {
    values[col] = zeroExpression();
    values[col][i + 1] = fraction(1n);
  });

  for (const { row, col } of [...pivots].reverse()) {
    const equation = matrix[row];
    const known = [];
    let sum = zeroExpression();
    for (let j = col + 1; j < variables; j++) {
      if (!equation[j].numerator) continue;
      const product = values[j].map(v => multiply(equation[j], v));
      known.push({ variable: j, coefficient: equation[j], value: values[j], product });
      sum = sum.map((v,i) => add(v, product[i]));
    }
    const rhs = zeroExpression();
    rhs[0] = equation[variables];
    const remainder = rhs.map((v,i) => subtract(v, sum[i]));
    values[col] = remainder.map(v => divide(v, equation[col]));
    steps.push(structuredClone({ row, variable: col, equation, pivot: equation[col], known, sum, remainder, value: values[col] }));
  }

  const equations = system.basicVariables.map(col => ({
    variable: col, constant: values[col][0],
    terms: freeVariables.map((variable, i) => ({ variable, coefficient: values[col][i+1] }))
      .filter(term => term.coefficient.numerator !== 0n),
  }));
  return { steps, equations };
}

export function gaussianElimination(input) {
  // Preserve pivot magnitudes; eliminate only below. A final RHS pivot, if any,
  // orders contradictory rows into full augmented REF but is never a variable.
  const reduction = reduceToEchelon(input, true, false);
  const system = classifyPivots(reduction.cols - 1, reduction.pivots);
  if (system.type === 'none') return { ...reduction, system, backSteps: [] };
  const { steps, equations } = backSubstitution(reduction.final, reduction.pivots, system);
  return { ...reduction, system: { ...system, equations }, backSteps: steps };
}
