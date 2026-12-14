import { add, fraction, multiply, subtract } from './fractions.js';
import { gaussianElimination } from './gaussianElimination.js';
import { calculateRREF } from './rref.js';

export function solutionVectors(system) {
  const zeroVector = () => Array.from({ length: system.variables }, () => fraction(0n));
  const particular = zeroVector();
  const directions = system.freeVariables.map(col => {
    const vector = zeroVector();
    vector[col] = fraction(1n);
    return vector;
  });
  for (const { variable, constant, terms } of system.equations) {
    particular[variable] = constant;
    for (const term of terms) directions[system.freeVariables.indexOf(term.variable)][variable] = term.coefficient;
  }
  return { particular, directions };
}

export function solveLinearSystem(matrix, method = 'gaussian') {
  if (!['gaussian','jordan'].includes(method)) throw new Error('Choose Gaussian or Gauss–Jordan elimination.');
  const result = method === 'gaussian' ? gaussianElimination(matrix) : { ...calculateRREF(matrix,true), backSteps: [] };
  const { system } = result;
  const vectors = system.type === 'none' ? null : solutionVectors(system);
  const contradiction = system.type === 'none' ? result.pivots.find(p => p.col === system.variables).row : null;
  return { ...result, method, vectors, contradiction };
}

function checkVector(matrix, vector, homogeneous) {
  return matrix.map((row, i) => {
    const products = vector.map((v,j) => multiply(row[j], v));
    const actual = products.reduce(add, fraction(0n));
    const expected = homogeneous ? fraction(0n) : row.at(-1);
    return { row: i, vector, products, actual, expected, valid: subtract(actual, expected).numerator === 0n };
  });
}

export function verifySolution(solution) {
  if (solution.system.type === 'none') {
    const row = solution.final[solution.contradiction];
    return { contradiction: row, valid: row.slice(0,-1).every(v => !v.numerator) && row.at(-1).numerator !== 0n };
  }
  const { particular, directions } = solution.vectors;
  const checks = [checkVector(solution.original, particular, false),
    ...directions.map(vector => checkVector(solution.original, vector, true))];
  return { checks, valid: checks.every(group => group.every(check => check.valid)) };
}

// Test containment of one affine family in the other's defining equations.
// Check its base point with the constants and each direction without them.
function containsFamily(system, family) {
  function satisfies(vector, homogeneous) {
    return system.equations.every(eq => {
      const rhs = eq.terms.reduce((v,t) => add(v, multiply(t.coefficient, vector[t.variable])),
        homogeneous ? fraction(0n) : eq.constant);
      return subtract(vector[eq.variable], rhs).numerator === 0n;
    });
  }
  return satisfies(family.particular, false) && family.directions.every(v => satisfies(v, true));
}

export function equivalentSolutions(a, b) {
  if (a.system.variables !== b.system.variables || a.system.type !== b.system.type) return false;
  if (a.system.type === 'none') return true;
  return containsFamily(a.system, b.vectors) && containsFamily(b.system, a.vectors);
}

export function compareMethods(current) {
  const other = solveLinearSystem(current.original, current.method === 'gaussian' ? 'jordan' : 'gaussian');
  return { [current.method]: current, [other.method]: other, equivalent: equivalentSolutions(current, other) };
}
