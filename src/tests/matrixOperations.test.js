import { describe, it, expect } from 'vitest';
import { fraction, parseFraction, formatFraction } from '../math/fractions.js';
import { addMatrices, subtractMatrices, multiplyMatrices, scalarMultiply, transposeMatrix, calculateMatrix } from '../math/matrixOperations.js';
import { decimalText, matrixDraftCells, matrixTSV } from '../utils/matrixDisplay.js';
import { readMatrix } from '../utils/matrixInput.js';

const matrix = rows => rows.map(row => row.map(x => parseFraction(String(x))));
const text = rows => rows.map(row => row.map(formatFraction));
const a = matrix([[1, 2], [3, 4]]), b = matrix([[5, 6], [7, 8]]);
const f = matrix([['1/2', '1/3'], ['1/4', '1/5']]);
const g = matrix([['1/2', '2/3'], ['3/4', '4/5']]);

describe('worked examples', () => {
  it('adds corresponding entries', () => expect(addMatrices(a,b).result).toEqual(matrix([[6,8],[10,12]])));
  it('subtracts in operand order', () => expect(subtractMatrices(a,b).result).toEqual(matrix([[-4,-4],[-4,-4]])));
  it('multiplies and records each exact dot product term', () => {
    const work = multiplyMatrices(a,b);
    expect(work.result).toEqual(matrix([[19,22],[43,50]]));
    expect(work.products[0][0]).toEqual(matrix([[5,14]])[0]);
    expect(multiplyMatrices(b,a).result).not.toEqual(work.result);
  });
  it('scales every entry', () => expect(scalarMultiply(a,fraction(3n)).result).toEqual(matrix([[3,6],[9,12]])));
  it('transposes rectangular inputs', () => {
    const work = transposeMatrix(matrix([[1,2,3],[4,5,6]]));
    expect([work.rows,work.cols]).toEqual([3,2]);
    expect(work.result).toEqual(matrix([[1,4],[2,5],[3,6]]));
  });
  it('adds fractional complements exactly', () => expect(addMatrices(f,g).result).toEqual(matrix([[1,1],[1,1]])));
  it('multiplies rectangular signed decimal and fractional inputs exactly', () => {
    const work = multiplyMatrices(matrix([['.1','-1/3',2]]),matrix([[3,0],[3,'1/2'],[0,1]]));
    expect(text(work.result)).toEqual([['-7/10','11/6']]);
  });
});

describe('algebraic properties and size boundaries', () => {
  for (const size of [1, 2, 10]) {
    const square = fn => Array.from({length:size}, (_,i) => Array.from({length:size}, (_,j) => fn(i,j)));
    const x = matrix(square((i,j) => i-j + '/3'));
    const y = matrix(square((i,j) => i+j+1));
    const zero = matrix(square(() => 0));
    const identity = matrix(square((i,j) => Number(i === j)));
    const k = parseFraction('-0.25');
    it('preserves addition, subtraction and scaling laws at size ' + size, () => {
      expect(addMatrices(x,y).result).toEqual(addMatrices(y,x).result);
      expect(subtractMatrices(x,x).result).toEqual(zero);
      expect(addMatrices(x,zero).result).toEqual(x);
      expect(scalarMultiply(zero,k).result).toEqual(zero);
      expect(scalarMultiply(addMatrices(x,y).result,k).result).toEqual(
        addMatrices(scalarMultiply(x,k).result,scalarMultiply(y,k).result).result);
    });
    it('preserves identity and transpose laws at size ' + size, () => {
      expect(multiplyMatrices(x,identity).result).toEqual(x);
      expect(multiplyMatrices(identity,x).result).toEqual(x);
      expect(multiplyMatrices(x,zero).result).toEqual(zero);
      expect(transposeMatrix(transposeMatrix(x).result).result).toEqual(x);
      expect(transposeMatrix(addMatrices(x,y).result).result).toEqual(
        addMatrices(transposeMatrix(x).result,transposeMatrix(y).result).result);
      expect(transposeMatrix(multiplyMatrices(x,y).result).result).toEqual(
        multiplyMatrices(transposeMatrix(y).result,transposeMatrix(x).result).result);
    });
  }
  it('does not round very large values', () => {
    const x = matrix([['9007199254740993.5']]);
    expect(text(multiplyMatrices(x,matrix([[2]])).result)).toEqual([['18014398509481987']]);
  });
  it.each(['Addition','Subtraction','Multiplication','Scalar multiplication','Transpose'])(
    '%s neither mutates nor aliases input values', operation => {
      const left = structuredClone(a), right = structuredClone(b), scalar = fraction(-1n,3n);
      const solution = calculateMatrix(operation,left,right,scalar);
      expect(left).toEqual(a);
      expect(right).toEqual(b);
      const snapshot = structuredClone(solution);
      left[0][0].numerator = 999n;
      right[0][0].numerator = 998n;
      scalar.numerator = 997n;
      expect(solution).toEqual(snapshot);
      solution.result[0][0].numerator = 996n;
      expect(solution.a).toEqual(a);
    });
});

describe('validation', () => {
  it.each([null, [], [[]], matrix([[1],[1,2]]), matrix([Array(11).fill(0)]),
    matrix(Array.from({length:11},()=>[0])), [[null]], [[{numerator:1n,denominator:0n}]]].map(value => ({ value })))(
    'rejects an invalid matrix %#', ({ value }) => expect(() => transposeMatrix(value)).toThrow());
  it.each(['Addition','Subtraction'])('rejects mismatched shapes for %s', operation => {
    expect(() => calculateMatrix(operation,a,matrix([[1,2]]))).toThrow(/equal dimensions/);
  });
  it('requires matching inner dimensions', () => {
    expect(() => multiplyMatrices(matrix([[1,2,3]]),a)).toThrow(/3 columns; B has 2 rows/);
  });
  it('rejects missing scalar and unsupported operation', () => {
    expect(() => scalarMultiply(a,null)).toThrow(/scalar/);
    expect(() => calculateMatrix('Inverse',a)).toThrow(/Unknown/);
  });
});

describe('output presentation does not change values', () => {
  it.each([['-1/8','-0.125'],['2/3','≈ 0.666667'],['-2/3','≈ -0.666667'],['0', '0'],
    ['0.9999999','≈ 1'],['9007199254740993.5','9007199254740993.5']])('displays %s as %s', (input,expected) => {
    expect(decimalText(parseFraction(input))).toBe(expected);
  });
  it('keeps exact fractions when copying and reusing results', () => {
    expect(matrixTSV(f)).toBe('1/2\t1/3\n1/4\t1/5');
    expect(readMatrix(matrixDraftCells(f),2,2).matrix).toEqual(f);
  });
});
