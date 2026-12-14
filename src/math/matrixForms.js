import { rowWorkspaceShape } from './rowOperations.js';

// Test the supplied entries; never perform elimination to manufacture a form.
function classify(matrix) {
  const zero = value => value.numerator === 0n;
  const one = value => value.numerator === value.denominator;
  const leads = matrix.map(row => row.findIndex(value => !zero(value)));
  let previous = -1;
  let seenZeroRow = false;
  let ref = true;
  for (const lead of leads) {
    if (lead === -1) seenZeroRow = true;
    else {
      if (seenZeroRow || lead <= previous) ref = false;
      previous = lead;
    }
  }
  const rref = ref && leads.every((col, i) => col === -1 ||
    (one(matrix[i][col]) && matrix.every((row, j) => i === j || zero(row[col]))));
  const square = matrix.length === matrix[0].length;
  const upper = square && matrix.every((row, i) => row.every((v, j) => j >= i || zero(v)));
  const lower = square && matrix.every((row, i) => row.every((v, j) => j <= i || zero(v)));
  return { ref, rref, upper, lower, identity: upper && lower && matrix.every((row, i) => one(row[i])),
    zero: leads.every(col => col === -1) };
}

export function matrixForms(matrix, augmented = false) {
  rowWorkspaceShape(matrix, augmented);
  return { full: classify(matrix), coefficients: augmented ? classify(matrix.map(row => row.slice(0, -1))) : null };
}
