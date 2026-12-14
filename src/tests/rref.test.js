import { describe, expect, it } from 'vitest';
import { rrefExamples } from '../data/rrefExamples.js';
import { add, formatFraction, fraction, multiply, parseFraction } from '../math/fractions.js';
import { calculateRREF, findPivotRow } from '../math/rref.js';
import { applyRowOperation } from '../math/rowOperations.js';
import { readMatrix, spreadsheetPatch } from '../utils/matrixInput.js';

const exact = rows => rows.map(row => row.map(v => parseFraction(String(v))));
const text = rows => rows.map(row => row.map(formatFraction));
const answers = [['13/5','-2/5'], ['2','3','-1'], ['40','-29/3','-58/3','76/3','-74/3'], ['1/4','-7/2','3/2','3/2','3/4']];
const ten = Array.from({ length: 10 }, (_,i) => Array.from({ length: 10 }, (_,j) => i === j ? 2 : 1));
const cases = [
  ...rrefExamples,
  { name: '1×1 decimal', rows: [['-0.125']] },
  { name: 'rectangular already reduced', rows: [[0,1,3,0],[0,0,0,1]] },
  { name: 'identity', rows: [[1,0],[0,1]] },
  { name: 'multiple parameters', augmented: true, rows: [[0,2,-4,6,10],[0,0,0,0,0]] },
  { name: 'overdetermined unique', augmented: true, rows: [[0,1,2],[1,0,3],[1,1,5]] },
  { name: 'all variables free', augmented: true, rows: [[0,0,0]] },
  { name: '10×10 dense', rows: ten },
  { name: '10×10 plus RHS', augmented: true, rows: ten.map(row => [...row,11]) },
  { name: 'negative and fractional pivots', rows: [['-3/4','1/7'],['-1','5/9']] },
];

describe.each(cases)('$name', ({ rows, augmented = false }) => {
  it('produces canonical RREF, counts its pivots and does not change the input', () => {
    const input = exact(rows), copy = structuredClone(input);
    const s = calculateRREF(input, augmented);
    expect(input).toEqual(copy);
    const leads = s.final.map(row => row.findIndex(v => v.numerator !== 0n));
    let previous = -1, seenZero = false;
    for (const [i,col] of leads.entries()) {
      if (col < 0) { seenZero = true; continue; }
      expect(seenZero).toBe(false);
      expect(col).toBeGreaterThan(previous);
      expect(s.final.map(row => formatFraction(row[col]))).toEqual(rows.map((_,j) => j === i ? '1' : '0'));
      previous = col;
    }
    expect(s.rank).toBe(leads.filter(c => c >= 0).length);
    expect(s.pivots).toEqual(leads.flatMap((col,row) => col < 0 ? [] : [{row,col}]));
    const again = calculateRREF(s.final, augmented);
    expect(again.final).toEqual(s.final);
    expect(again.steps).toHaveLength(0);
    if (s.system?.type === 'unique') {
      const values = s.system.equations.map(eq => eq.constant);
      for (const row of input) {
        const lhs = values.reduce((sum,x,col) => add(sum,multiply(x,row[col])),fraction(0n));
        expect(lhs).toEqual(row.at(-1));
      }
    }
  });
  it('replays each independent operation and finishes its pivot before advancing', () => {
    const input = exact(rows), s = calculateRREF(input,augmented);
    let current = input, index = 0;
    for (const stage of s.columns) {
      expect(stage.start).toBe(index);
      let lastTarget = -1;
      while (index < stage.end) {
        const step = s.steps[index++];
        expect(step.previous).toEqual(current);
        expect(step.previous[0][0]).not.toBe(current[0][0]);
        expect(step.pivot).toEqual({row:stage.row,col:stage.col});
        expect(step.number).toBe(index);
        current = applyRowOperation(current,step,augmented).updated;
        expect(current).toEqual(step.updated);
        if (step.type === 'replace') {
          expect(step.target).toBeGreaterThan(lastTarget);
          expect(step.scalar.numerator).not.toBe(0n);
          lastTarget = step.target;
        }
      }
      if (stage.selected >= 0) expect(current.map(row => formatFraction(row[stage.col])))
        .toEqual(rows.map((_,i) => i === stage.row ? '1' : '0'));
    }
    expect(index).toBe(s.steps.length);
    expect(current).toEqual(s.final);
  });
});

it.each(answers.map((values,i) => ({values,i})))('matches supplied unique solution $i', ({values,i}) => {
  const s = calculateRREF(exact(rrefExamples[i].rows),true);
  expect(s.system.type).toBe('unique');
  expect(s.system.equations.map(eq => formatFraction(eq.constant))).toEqual(values);
});
it('matches all four beginner snapshots and operation counts', () => {
  const s = calculateRREF(exact(rrefExamples[0].rows),true);
  expect(s.steps.map(step => text(step.updated))).toEqual([
    [['1','3/2','2'],['3','2','7']], [['1','3/2','2'],['0','-5/2','1']],
    [['1','3/2','2'],['0','1','-2/5']], [['1','0','13/5'],['0','1','-2/5']],
  ]);
  expect(s.counts).toEqual({ swap: 0, scale: 2, replace: 2 });
  s.steps[0].updated[0][0].numerator = 99n;
  expect(formatFraction(s.steps[1].previous[0][0])).toBe('1');
  expect(formatFraction(s.original[0][0])).toBe('2');
});
it('uses the correct parameter signs for one and multiple free variables', () => {
  const one = calculateRREF(exact(rrefExamples[4].rows),true).system;
  expect(one.type).toBe('infinite');
  expect(one.freeVariables).toEqual([1]);
  expect(one.equations[0]).toEqual({variable:0, constant:fraction(4n), terms:[{variable:1,coefficient:fraction(-2n)}]});
  const many = calculateRREF(exact([[0,2,-4,6,10]]),true).system;
  expect(many.freeVariables).toEqual([0,2,3]);
  expect(many.equations[0]).toEqual({variable:1, constant:fraction(5n),
    terms:[{variable:2,coefficient:fraction(2n)}, {variable:3,coefficient:fraction(-3n)}]});
});
it('reduces through the RHS pivot without creating a variable for it', () => {
  const s = calculateRREF(exact(rrefExamples[5].rows),true);
  expect(text(s.final)).toEqual([['1','2','0'],['0','0','1']]);
  expect(s.system).toEqual({type:'none',variables:2,basicVariables:[0],coefficientRank:1,augmentedRank:2});
});
it('matches rectangular and zero examples', () => {
  const rect = calculateRREF(exact(rrefExamples[6].rows));
  expect(text(rect.final)).toEqual([['1','0','-1','-2'],['0','1','2','3'],['0','0','0','0']]);
  expect(rect.nonPivotColumns).toEqual([2,3]);
  const zero = calculateRREF(exact(rrefExamples[7].rows));
  expect(zero.steps).toHaveLength(0);
  expect(zero.rank).toBe(0);
});
it('prefers the first +1 then −1 then first nonzero, searching only eligible rows', () => {
  const matrix = exact([[-1,3],[1,0],[1,-1],[2,0]]);
  expect(findPivotRow(matrix,0,0)).toBe(1);
  expect(findPivotRow(matrix,0,1)).toBe(2);
  expect(findPivotRow(matrix,3,0)).toBe(3);
  expect(findPivotRow(matrix,3,1)).toBe(-1);
  expect(calculateRREF(matrix).steps[0].type).toBe('swap');
});
it('rejects invalid shapes, invalid fractions and oversized input before reduction', () => {
  for (const input of [[],[[]],exact([[1,2],[3]]),exact([Array(11).fill(1)]),[[{numerator:1n,denominator:0n}]],exact([['9'.repeat(65)]])])
    expect(() => calculateRREF(input)).toThrow();
  expect(() => calculateRREF(exact([[1]]),true)).toThrow();
  for (const value of ['1/0','bad','9'.repeat(133)]) {
    expect(readMatrix({'0:0':value},1,1,false,132).matrix).toBeNull();
    expect(() => spreadsheetPatch(value,0,0,1,1,false,132)).toThrow();
  }
  expect(readMatrix({},1,1).matrix).toEqual(exact([[0]]));
});
