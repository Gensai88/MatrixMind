import { add, fraction, multiply, subtract } from './fractions.js';

export function getMinor(matrix, row, col) {
  return matrix.filter((_,i) => i !== row).map(line => line.filter((_,j) => j !== col).map(value => ({ ...value })));
}
export function cofactorSign(row, col) {
  return (row + col) % 2 === 0 ? 1 : -1;
}

function selectLine(matrix, axis, index) {
  if (axis !== 'auto') {
    if (!['row','column'].includes(axis) || !Number.isInteger(index) || index < 0 || index >= matrix.length)
      throw new RangeError('Select a row or column inside the matrix.');
    return { axis, index };
  }
  let best = -1, selected;
  for (const axis of ['row','column']) {
    for (let index = 0; index < matrix.length; index++) {
      const line = axis === 'row' ? matrix[index] : matrix.map(row => row[index]);
      const zeros = line.filter(value => value.numerator === 0n).length;
      if (zeros > best) { best = zeros; selected = { axis, index }; }
    }
  }
  return selected;
}

// Each child is an independent smaller problem. A zero factor needs no recursion.
export function expandCofactors(matrix, axis = 'auto', index = 0) {
  const n = matrix.length;
  if (n === 1) return { matrix, value: matrix[0][0], expansions: 0, terms: [] };
  if (n === 2) {
    const [[a,b],[c,d]] = matrix;
    return { matrix, value: subtract(multiply(a,d),multiply(b,c)), expansions: 0, terms: [] };
  }
  const line = selectLine(matrix,axis,index);
  const terms = [];
  let value = fraction(0n), expansions = 1;
  for (let i = 0; i < n; i++) {
    const row = line.axis === 'row' ? line.index : i;
    const col = line.axis === 'column' ? line.index : i;
    const entry = matrix[row][col], sign = cofactorSign(row,col);
    const minor = getMinor(matrix,row,col);
    const child = entry.numerator === 0n ? null : expandCofactors(minor);
    const contribution = child ? multiply(fraction(BigInt(sign)), multiply(entry,child.value)) : fraction(0n);
    value = add(value,contribution);
    expansions += child?.expansions ?? 0;
    terms.push({ row, col, entry, sign, minor, child, contribution });
  }
  return { matrix, line, terms, expansions, value };
}
