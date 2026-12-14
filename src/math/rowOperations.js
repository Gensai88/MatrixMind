import { add, divide, fraction, multiply } from './fractions.js';
import { dimensions, isFraction } from './matrixOperations.js';
import { tex, operand } from '../utils/fractionTex.js';

// Indices in the engine start at zero; labels in the UI start at one.
export function rowWorkspaceShape(matrix, augmented = false) {
  if (augmented?.leftCols !== undefined) {
    const shape = dimensions(matrix, 'Augmented block matrix', 20);
    if (shape.rows !== augmented.leftCols || shape.cols !== 2 * shape.rows)
      throw new Error('The inverse workspace requires two equally sized square blocks.');
    return shape;
  }
  const shape = dimensions(matrix, 'Matrix', augmented ? 11 : 10);
  if (augmented && shape.cols < 2) throw new Error('An augmented matrix needs at least one coefficient and a right-hand side.');
  return shape;
}

function checkRow(index, count, label) {
  if (!Number.isInteger(index) || index < 0 || index >= count) throw new Error('Select a valid ' + label + ' row.');
}

function distinctRows(target, source, count) {
  checkRow(target, count, 'target');
  checkRow(source, count, 'source');
  if (source === target) throw new Error('The source and target rows must be different.');
}

export function validateRowOperation(matrix, operation, augmented = false) {
  const { rows } = rowWorkspaceShape(matrix, augmented);
  const { type, target, source, scalar } = operation;
  if (!['swap', 'scale', 'replace'].includes(type)) throw new Error('Choose a supported row operation.');
  if (type === 'scale') checkRow(target, rows, 'target');
  else distinctRows(target, source, rows);
  if (type !== 'swap' && !isFraction(scalar)) throw new Error('Enter a valid multiplier, such as -3/4.');
  if (type === 'scale' && scalar.numerator === 0n) throw new Error('Scaling by zero destroys the row; choose a nonzero multiplier.');
}

export function rowNotation({ type, target, source, scalar }) {
  const t = target + 1, s = source + 1;
  const rt = 'R_{' + t + '}', rs = 'R_{' + s + '}';
  // Separate double-digit subscripts so e.g. rows 1,10 remain unambiguous.
  const pair = t > 9 || s > 9 ? t + ',' + s : String(t) + s;
  if (type === 'swap') return { standard: rt + '\\leftrightarrow ' + rs, elementary: 'E_{' + pair + '}' };
  const k = tex(scalar);
  if (type === 'scale') return { standard: rt + '\\leftarrow (' + k + ')' + rt, elementary: 'E_{' + t + '}(' + k + ')' };
  const negative = scalar.numerator < 0n;
  const magnitude = negative ? k.slice(1) : k;
  return { standard: rt + '\\leftarrow ' + rt + (negative ? '-' : '+') + (magnitude === '1' ? '' : magnitude) + rs,
    elementary: 'E_{' + pair + '}(' + k + ')' };
}

export function applyRowOperation(matrix, operation, augmented = false) {
  validateRowOperation(matrix, operation, augmented);
  const { type, target } = operation;
  const source = type === 'scale' ? null : operation.source;
  const scalar = type === 'swap' ? null : fraction(operation.scalar.numerator, operation.scalar.denominator);
  const previous = structuredClone(matrix);
  const updated = structuredClone(matrix);
  const computations = [];
  const affectedRows = type === 'swap' ? [target, source] : [target];
  let determinantMultiplier = fraction(1n);
  let explanation;
  if (type === 'swap') {
    [updated[target], updated[source]] = [updated[source], updated[target]];
    determinantMultiplier = fraction(-1n);
    explanation = 'Interchanging two equations changes their order, not their solutions. For a square coefficient matrix it reverses the determinant sign.';
    for (const row of affectedRows) {
      const from = row === target ? source : target;
      updated[row].forEach((value, col) => computations.push({ row, col,
        expression: 'a\\prime_{' + (row+1) + ',' + (col+1) + '}=a_{' + (from+1) + ',' + (col+1) + '}=' + tex(value) }));
    }
  } else {
    if (type === 'scale') {
      determinantMultiplier = { ...scalar };
      explanation = 'Multiplying the entire equation by a nonzero number is reversible. For a square coefficient matrix its determinant is multiplied by the same number.';
    } else {
      explanation = 'Adding a multiple of another equation is undone by subtracting that same multiple. For a square coefficient matrix the determinant is unchanged.';
    }
    previous[target].forEach((before, col) => {
      const factor = type === 'scale' ? before : previous[source][col];
      const product = multiply(scalar, factor);
      const after = type === 'scale' ? product : add(before, product);
      updated[target][col] = after;
      const term = operand(scalar) + '\\times' + operand(factor);
      const expression = (type === 'replace' ? tex(before) + '+' : '') + term + '=' + tex(after);
      computations.push({ row: target, col, expression });
    });
  }
  return { type, source, target, scalar, augmented, previous, updated, affectedRows, computations, explanation,
    determinantMultiplier, notation: rowNotation({ type, target, source, scalar }) };
}

export const swapRows = (matrix, target, source, augmented) =>
  applyRowOperation(matrix, { type: 'swap', target, source }, augmented);
export const scaleRow = (matrix, target, scalar, augmented) =>
  applyRowOperation(matrix, { type: 'scale', target, scalar }, augmented);
export const addMultipleOfRow = (matrix, target, source, scalar, augmented) =>
  applyRowOperation(matrix, { type: 'replace', target, source, scalar }, augmented);

export function findEliminationMultiplier(matrix, target, source, col, augmented = false) {
  const shape = rowWorkspaceShape(matrix, augmented);
  distinctRows(target, source, shape.rows);
  if (!Number.isInteger(col) || col < 0 || col >= shape.cols) throw new Error('Choose a column inside the matrix.');
  const pivot = matrix[source][col], entry = matrix[target][col];
  if (pivot.numerator === 0n) throw new Error('The pivot is zero. Choose a nonzero pivot in the same column.');
  const scalar = divide(fraction(-entry.numerator, entry.denominator), pivot);
  return { scalar, alreadyZero: entry.numerator === 0n,
    derivation: 'k=-\\frac{' + tex(entry) + '}{' + tex(pivot) + '}=' + tex(scalar),
    check: tex(entry) + '+' + operand(scalar) + '\\times' + operand(pivot) + '=0' };
}
