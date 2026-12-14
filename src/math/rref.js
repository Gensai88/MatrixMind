import { divide, fraction } from './fractions.js';
import { matrixForms } from './matrixForms.js';
import { addMultipleOfRow, findEliminationMultiplier, rowWorkspaceShape, scaleRow, swapRows } from './rowOperations.js';

// Only consider rows not already used as pivots. Ties keep the first row.
export function findPivotRow(matrix, row, col) {
  let first = -1, negativeOne = -1;
  for (let i = row; i < matrix.length; i++) {
    const { numerator, denominator } = matrix[i][col];
    if (numerator === denominator) return i;
    if (numerator === -denominator && negativeOne === -1) negativeOne = i;
    if (numerator !== 0n && first === -1) first = i;
  }
  return negativeOne === -1 ? first : negativeOne;
}

function normalizePivot(matrix, row, col, augmented) {
  const pivot = matrix[row][col];
  if (pivot.numerator === pivot.denominator) return null;
  return scaleRow(matrix, row, divide(fraction(1n), pivot), augmented);
}

export function eliminatePivotColumn(matrix, row, col, augmented, record, firstTarget) {
  for (let target = firstTarget; target < matrix.length; target++) {
    if (target === row || matrix[target][col].numerator === 0n) continue;
    const { scalar, derivation } = findEliminationMultiplier(matrix, target, row, col, augmented);
    const step = addMultipleOfRow(matrix, target, row, scalar, augmented);
    step.derivation = derivation;
    record(step);
    matrix = step.updated;
  }
}

// Input is already reduced. Only coefficient columns represent variables.
export function classifyPivots(variables, pivots) {
  const basic = pivots.filter(p => p.col < variables);
  const basicVariables = basic.map(p => p.col);
  const freeVariables = Array.from({ length: variables }, (_, col) => col).filter(col => !basicVariables.includes(col));
  const info = { variables, basicVariables, coefficientRank: basic.length, augmentedRank: pivots.length };
  if (basic.length < pivots.length) return { ...info, type: 'none' };
  return { ...info, type: freeVariables.length ? 'infinite' : 'unique', freeVariables };
}

export function classifyReducedSystem(reduced, pivots) {
  const info = classifyPivots(reduced[0].length - 1, pivots);
  if (info.type === 'none') return info;
  const { variables, freeVariables } = info;
  // x_p = RHS - sum(a_pf * x_f); store coefficients, not display strings.
  const equations = pivots.map(({ row, col }) => ({
    variable: col, constant: reduced[row][variables],
    terms: freeVariables.filter(f => reduced[row][f].numerator !== 0n).map(f => ({
      variable: f, coefficient: fraction(-reduced[row][f].numerator, reduced[row][f].denominator),
    })),
  }));
  return { ...info, equations };
}

export function validateReductionEntries(input) {
  for (const row of input) for (const value of row) {
    if ([value.numerator, value.denominator].some(n => String(n).replace('-', '').length > 64))
      throw new RangeError('Matrix inputs may have up to 64 digits in each numerator or denominator.');
  }
}

// Column events include skips and already-finished pivots without inventing operations.
export function reduceToEchelon(input, augmented, reduced) {
  const { rows, cols } = rowWorkspaceShape(input, augmented);
  validateReductionEntries(input);
  const original = structuredClone(input);
  let matrix = original;
  const steps = [], columns = [], pivots = [];
  const counts = { swap: 0, scale: 0, replace: 0 };

  const pivotLimit = augmented?.leftCols ?? cols;
  for (let col = 0; col < pivotLimit && pivots.length < rows; col++) {
    const row = pivots.length;
    const selected = findPivotRow(matrix, row, col);
    const stage = { col, row, selected, start: steps.length, end: steps.length };
    columns.push(stage);
    if (selected === -1) continue;
    stage.value = matrix[selected][col];
    function record(step) {
      steps.push({ ...step, number: steps.length + 1, pivot: { row, col } });
      counts[step.type]++;
      matrix = step.updated;
    }
    if (selected !== row) record(swapRows(matrix, row, selected, augmented));
    const scaling = reduced && normalizePivot(matrix, row, col, augmented);
    if (scaling) record(scaling);
    eliminatePivotColumn(matrix, row, col, augmented, record, reduced ? 0 : row + 1);
    stage.end = steps.length;
    pivots.push({ row, col });
  }

  const form = reduced ? 'rref' : 'ref';
  const blockMode = pivotLimit < cols;
  const checked = blockMode ? matrix.map(row => row.slice(0,pivotLimit)) : matrix;
  if (!matrixForms(checked, blockMode ? false : augmented).full[form]) throw new Error('Reduction did not reach ' + form.toUpperCase() + '.');
  const pivotColumns = pivots.map(p => p.col);
  const nonPivotColumns = Array.from({ length: pivotLimit }, (_, col) => col).filter(col => !pivotColumns.includes(col));
  return { original, final: structuredClone(matrix), augmented, rows, cols, steps, columns, counts,
    pivots, rank: pivots.length, pivotColumns, nonPivotColumns };
}

export function calculateRREF(input, augmented = false) {
  const reduction = reduceToEchelon(input, augmented, true);
  return { ...reduction, system: augmented ? classifyReducedSystem(reduction.final, reduction.pivots) : null };
}
