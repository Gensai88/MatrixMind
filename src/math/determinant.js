import { dimensions } from './matrixOperations.js';
import { fraction, multiply, subtract } from './fractions.js';
import { eliminatePivotColumn } from './rref.js';
import { swapRows } from './rowOperations.js';
import { expandCofactors } from './cofactorExpansion.js';
import { permutationDeterminant } from './permutations.js';

export const expansionLimit = 5;

function triangularize(original) {
  let matrix = original, swaps = 0;
  const steps = [], columns = [], missing = [];
  for (let col = 0; col < matrix.length; col++) {
    const selected = matrix.findIndex((row,i) => i >= col && row[col].numerator !== 0n);
    const stage = { col, selected, start: steps.length, end: steps.length };
    columns.push(stage);
    // The column is already zero below the diagonal. Continue to finish U.
    if (selected < 0) { missing.push(col); continue; }
    stage.value = matrix[selected][col];
    function record(step) {
      if (step.type === 'swap') swaps++;
      steps.push({ ...step, number: steps.length+1, pivot: { row: col, col }, swaps, sign: swaps % 2 ? -1 : 1 });
      matrix = step.updated;
    }
    if (selected !== col) record(swapRows(matrix,col,selected));
    eliminatePivotColumn(matrix,col,col,false,record,col+1);
    stage.end = steps.length;
  }
  const diagonal = matrix.map((row,i) => row[i]);
  const product = diagonal.reduce(multiply,fraction(1n));
  const sign = swaps % 2 ? -1 : 1;
  return { upper: structuredClone(matrix), steps, columns, missing, swaps, sign, diagonal, product,
    value: multiply(fraction(BigInt(sign)),product) };
}

export function calculateDeterminant(input, method = 'elimination', options = {}) {
  const { rows,cols } = dimensions(input,'Matrix A');
  if (rows !== cols) throw new Error('A determinant requires a square matrix.');
  if (!['elimination','cofactor','permutation'].includes(method)) throw new Error('Choose a determinant method.');
  if (method !== 'elimination' && rows > expansionLimit) throw new RangeError('Expansion and permutation methods support up to 5 × 5.');
  const original = structuredClone(input);
  let work;
  if (method === 'elimination') work = triangularize(original);
  if (method === 'cofactor') work = expandCofactors(original,options.axis,options.index);
  if (method === 'permutation') work = permutationDeterminant(original);
  return { ...work, original, method, size: rows, invertible: work.value.numerator !== 0n };
}

export function compareDeterminants(current) {
  const methods = current.size > expansionLimit ? ['elimination'] : ['elimination','cofactor','permutation'];
  const results = methods.map(m => m === current.method ? current : calculateDeterminant(current.original,m));
  return { results, agree: results.every(r => subtract(r.value,current.value).numerator === 0n) };
}
