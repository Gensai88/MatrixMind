import { fraction, divide, multiply, subtract } from './fractions.js';
import { dimensions, multiplyMatrices, scalarMultiply, transposeMatrix } from './matrixOperations.js';
import { reduceToEchelon, validateReductionEntries } from './rref.js';
import { matrixForms } from './matrixForms.js';
import { calculateDeterminant, expansionLimit } from './determinant.js';
import { getMinor, cofactorSign, expandCofactors } from './cofactorExpansion.js';

export function createIdentityMatrix(n) {
  return Array.from({ length: n }, (_,i) => Array.from({ length: n }, (_,j) => fraction(i === j ? 1n : 0n)));
}

function byGaussJordan(a, identity) {
  const leftCols = a.length;
  const augmented = a.map((row,i) => [...row, ...identity[i]]);
  const reduction = reduceToEchelon(augmented, { leftCols }, true);
  const left = reduction.final.map(row => row.slice(0,leftCols));
  const inverse = matrixForms(left).full.identity ? reduction.final.map(row => structuredClone(row.slice(leftCols))) : null;
  return { reduction, inverse, rank: reduction.rank };
}

function byAdjugate(a, determinant) {
  if (!determinant.invertible) {
    return { inverse: null, rank: reduceToEchelon(a,false,false).rank };
  }
  const entries = a.map((row,i) => row.map((_,j) => {
    const minor = getMinor(a,i,j);
    // Deleting the only row and column leaves the empty determinant, conventionally 1.
    const work = minor.length ? expandCofactors(minor) : null;
    const value = work?.value ?? fraction(1n);
    const sign = cofactorSign(i,j);
    return { minor, work, value, sign, cofactor: multiply(fraction(BigInt(sign)),value) };
  }));
  const minors = entries.map(row => row.map(e => e.value));
  const cofactors = entries.map(row => row.map(e => e.cofactor));
  const adjugate = transposeMatrix(cofactors).result;
  const reciprocal = divide(fraction(1n),determinant.value);
  return { entries, minors, cofactors, adjugate, reciprocal, rank: a.length, inverse: scalarMultiply(adjugate,reciprocal).result };
}

export function calculateInverse(input, method = 'jordan') {
  const { rows,cols } = dimensions(input,'Matrix A');
  if (rows !== cols) throw new Error('An inverse requires a square matrix.');
  if (!['jordan','adjugate'].includes(method)) throw new Error('Choose an inverse method.');
  if (method === 'adjugate' && rows > expansionLimit) throw new Error('The adjugate walkthrough supports up to 5 × 5.');
  validateReductionEntries(input);
  const original = structuredClone(input), identity = createIdentityMatrix(rows);
  const determinant = calculateDeterminant(original,method === 'adjugate' ? 'cofactor' : 'elimination');
  const work = method === 'jordan' ? byGaussJordan(original,identity) : byAdjugate(original,determinant);
  const inverseDeterminant = work.inverse ? calculateDeterminant(work.inverse).value : null;
  const expectedDeterminant = work.inverse ? divide(fraction(1n),determinant.value) : null;
  return { ...work, original, identity, size: rows, method, determinant, inverseDeterminant, expectedDeterminant,
    determinantVerified: work.inverse ? subtract(inverseDeterminant,expectedDeterminant).numerator === 0n : null };
}

export function verifyInverse(original,inverse) {
  const left = multiplyMatrices(original,inverse), right = multiplyMatrices(inverse,original);
  return { left, right, verified: matrixForms(left.result).full.identity && matrixForms(right.result).full.identity };
}

export function compareInverses(current) {
  const other = calculateInverse(current.original,current.method === 'jordan' ? 'adjugate' : 'jordan');
  const a = current.inverse, b = other.inverse;
  const agree = a && b ? a.every((row,i) => row.every((v,j) => subtract(v,b[i][j]).numerator === 0n)) : a === b;
  return { [current.method]: current, [other.method]: other, agree };
}
