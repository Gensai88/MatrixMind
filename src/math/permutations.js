import { add, fraction, multiply } from './fractions.js';

export function* generatePermutations(n, prefix = [], used = new Set()) {
  if (prefix.length === n) { yield [...prefix]; return; }
  for (let col = 0; col < n; col++) {
    if (used.has(col)) continue;
    used.add(col);
    prefix.push(col);
    yield* generatePermutations(n,prefix,used);
    prefix.pop();
    used.delete(col);
  }
}

export function permutationDeterminant(matrix) {
  let value = fraction(0n);
  const terms = [];
  for (const columns of generatePermutations(matrix.length)) {
    const inversions = [];
    for (let i = 0; i < columns.length; i++) {
      for (let j = i+1; j < columns.length; j++) {
        if (columns[i] > columns[j]) inversions.push([i,j]);
      }
    }
    const sign = inversions.length % 2 === 0 ? 1 : -1;
    const entries = columns.map((col,row) => matrix[row][col]);
    const product = entries.reduce(multiply,fraction(1n));
    const contribution = multiply(fraction(BigInt(sign)),product);
    value = add(value,contribution);
    terms.push({ number: terms.length+1, columns, inversions, sign, entries, product, contribution });
  }
  return { terms, value };
}
