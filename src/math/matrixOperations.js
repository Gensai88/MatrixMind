import { add, subtract, multiply, fraction } from './fractions.js';

export function isFraction(value) {
  return typeof value?.numerator === 'bigint' && typeof value.denominator === 'bigint' && value.denominator > 0n;
}

export function dimensions(matrix, label, maxCols = 10) {
  if (!Array.isArray(matrix) || matrix.length < 1 || matrix.length > 10) {
    throw new Error(label + ' must have 1–10 rows.');
  }
  const cols = matrix[0]?.length;
  if (!Number.isInteger(cols) || cols < 1 || cols > maxCols) throw new Error(label + ' must have 1–' + maxCols + ' columns.');
  for (const row of matrix) {
    if (!Array.isArray(row) || row.length !== cols) throw new Error(label + ' must be rectangular.');
    for (const cell of row) {
      if (!isFraction(cell)) throw new Error(label + ' contains an invalid fraction.');
    }
  }
  return { rows: matrix.length, cols };
}

// Return the output shape, or explain why this operation is undefined.
export function validateDimensions(operation, a, b) {
  const left = dimensions(a, 'Matrix A');
  if (operation === 'Transpose') return { rows: left.cols, cols: left.rows };
  if (operation === 'Scalar multiplication') return left;
  if (!['Addition', 'Subtraction', 'Multiplication'].includes(operation)) throw new Error('Unknown matrix operation.');
  const right = dimensions(b, 'Matrix B');
  if (operation === 'Multiplication') {
    if (left.cols !== right.rows) {
      throw new Error('Multiplication requires columns of A to equal rows of B. A has ' + left.cols + ' columns; B has ' + right.rows + ' rows.');
    }
    return { rows: left.rows, cols: right.cols };
  }
  if (left.rows !== right.rows || left.cols !== right.cols) {
    throw new Error(operation + ' requires equal dimensions. A is ' + left.rows + ' × ' + left.cols + '; B is ' + right.rows + ' × ' + right.cols + '.');
  }
  return left;
}

function makeGrid(rows, cols, entry) {
  return Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => entry(i, j)));
}

// The input snapshot and final result are independent of the caller's matrices.
function solution(operation, a, b, scalar, shape, result, products = null) {
  return { operation, a: structuredClone(a), b: structuredClone(b), scalar: structuredClone(scalar),
    ...shape, result, products };
}

function corresponding(operation, a, b, combine) {
  const shape = validateDimensions(operation, a, b);
  const result = makeGrid(shape.rows, shape.cols, (i, j) => combine(a[i][j], b[i][j]));
  return solution(operation, a, b, null, shape, result);
}

export function addMatrices(a, b) { return corresponding('Addition', a, b, add); }
export function subtractMatrices(a, b) { return corresponding('Subtraction', a, b, subtract); }

export function multiplyMatrices(a, b) {
  const shape = validateDimensions('Multiplication', a, b);
  const result = [], products = [];
  for (let i = 0; i < shape.rows; i++) {
    const row = [], rowProducts = [];
    for (let j = 0; j < shape.cols; j++) {
      let sum = fraction(0n);
      const terms = [];
      for (let k = 0; k < a[i].length; k++) {
        const term = multiply(a[i][k], b[k][j]);
        terms.push(term);
        sum = add(sum, term);
      }
      row.push(sum);
      rowProducts.push(terms);
    }
    result.push(row);
    products.push(rowProducts);
  }
  return solution('Multiplication', a, b, null, shape, result, products);
}

export function scalarMultiply(a, scalar) {
  const shape = validateDimensions('Scalar multiplication', a);
  if (!isFraction(scalar)) throw new Error('Enter a valid scalar, for example -3/4.');
  const result = makeGrid(shape.rows, shape.cols, (i, j) => multiply(scalar, a[i][j]));
  return solution('Scalar multiplication', a, null, scalar, shape, result);
}

export function transposeMatrix(a) {
  const shape = validateDimensions('Transpose', a);
  const result = makeGrid(shape.rows, shape.cols, (i, j) => ({ ...a[j][i] }));
  return solution('Transpose', a, null, null, shape, result);
}

export function calculateMatrix(operation, a, b, scalar) {
  switch (operation) {
    case 'Addition': return addMatrices(a, b);
    case 'Subtraction': return subtractMatrices(a, b);
    case 'Multiplication': return multiplyMatrices(a, b);
    case 'Scalar multiplication': return scalarMultiply(a, scalar);
    case 'Transpose': return transposeMatrix(a);
    default: throw new Error('Unknown matrix operation.');
  }
}
