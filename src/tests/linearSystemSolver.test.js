import { describe, it, expect } from 'vitest';
import { systemExamples } from '../data/systemExamples.js';
import { parseFraction, formatFraction, add, multiply, fraction } from '../math/fractions.js';
import { matrixForms } from '../math/matrixForms.js';
import { applyRowOperation } from '../math/rowOperations.js';
import { solveLinearSystem, verifySolution, compareMethods, equivalentSolutions } from '../math/linearSystemSolver.js';

const exact = rows => rows.map(row=>row.map(v=>parseFraction(String(v))));
const strings = vector => vector.map(formatFraction);
const expected = [
  [['13/5','-2/5']], [['2','3','-1']], [['40','-29/3','-58/3','76/3','-74/3']],
  [['4','0'],['-2','1']], null, [['2','4','0'],['0','-1','1']], [['2','3']], [['70','180']],
];
const cases = [
  ...systemExamples.map((sample,i)=>({...sample, vectors:expected[i]})),
  { name:'identity', rows:[[1,0,3],[0,1,-2]], vectors:[['3','-2']] },
  { name:'swap and fractions', rows:[[0,'1/3',1],['-0.5',1,2]], vectors:[['2','3']] },
  { name:'all free', rows:[[0,0,0],[0,0,0]], vectors:[['0','0'],['1','0'],['0','1']] },
  { name:'multiple contradictions mixed with zero rows', rows:[[0,0,0],[0,0,7],[0,0,-3]], vectors:null },
  { name:'nonunit contradiction', rows:[[2,4,0],[1,2,3]], vectors:null },
  { name:'homogeneous with multiple parameters', rows:[[0,2,3,-1,0],[0,0,0,0,0]], vectors:[
    ['0','0','0','0'],['1','0','0','0'],['0','-3/2','1','0'],['0','1/2','0','1']] },
  { name:'single decimal coefficient', rows:[['-0.75',1]], vectors:[['-4/3']] },
  { name:'10 by 10', rows:Array.from({length:10},(_,i)=>[...Array.from({length:10},(_,j)=>i===j?2:1),11]), vectors:[Array(10).fill('1')] },
];

describe.each(cases)('$name', ({rows,vectors}) => {
  it.each(['gaussian','jordan'])('%s gives the expected complete solution, form and exact verification', method => {
    const s=solveLinearSystem(exact(rows),method);
    expect(matrixForms(s.final,true).full[method==='gaussian'?'ref':'rref']).toBe(true);
    expect(s.system.type).toBe(vectors===null?'none':vectors.length===1?'unique':'infinite');
    if (vectors) {
      expect([s.vectors.particular,...s.vectors.directions].map(strings)).toEqual(vectors);
      for (const [i,v] of [s.vectors.particular,...s.vectors.directions].entries()) {
        for (const row of exact(rows)) {
          const lhs = v.reduce((acc,x,j)=>add(acc,multiply(x,row[j])),fraction(0n));
          expect(lhs).toEqual(i ? fraction(0n) : row.at(-1));
        }
      }
      expect(s.system.coefficientRank).toBe(s.system.variables-vectors.length+1);
    } else {
      expect(s.system.augmentedRank).toBe(s.system.coefficientRank+1);
      expect(s.backSteps).toHaveLength(0);
      expect(s.final[s.contradiction].slice(0,-1).every(x=>!x.numerator)).toBe(true);
      expect(s.final[s.contradiction].at(-1).numerator).not.toBe(0n);
    }
    expect(verifySolution(s).valid).toBe(true);
  });
  it('replays forward operations immutably and agrees with the independent RREF extraction', () => {
    const input=exact(rows), s=solveLinearSystem(input);
    let matrix=input;
    for (const step of s.steps) {
      expect(step.previous).toEqual(matrix);
      expect(step.previous[0][0]).not.toBe(matrix[0][0]);
      expect(step.updated[0][0]).not.toBe(step.previous[0][0]);
      if (step.type==='replace') expect(step.target).toBeGreaterThan(step.source);
      matrix=applyRowOperation(matrix,step,true).updated;
      expect(step.updated).toEqual(matrix);
    }
    expect(s.final).toEqual(matrix);
    expect(s.counts.scale).toBe(0);
    expect(input).toEqual(exact(rows));
    expect(compareMethods(s).equivalent).toBe(true);
  });
});
it('records exact backward substitutions for the beginner example', () => {
  const s=solveLinearSystem(exact(systemExamples[0].rows));
  expect(s.final.map(strings)).toEqual([['2','3','4'],['0','-5/2','1']]);
  expect(s.backSteps.map(step=>step.variable)).toEqual([1,0]);
  expect(strings(s.backSteps[1].known[0].product)).toEqual(['-6/5']);
  expect(strings(s.backSteps[1].remainder)).toEqual(['26/5']);
  expect(s.steps).toHaveLength(1);
  s.backSteps[0].value[0].numerator = 99n;
  expect(strings(s.backSteps[1].known[0].value)).toEqual(['-2/5']);
  expect(strings(s.vectors.particular)).toEqual(['13/5','-2/5']);
});
it('compares affine sets rather than basis strings or a single point', () => {
  const a=solveLinearSystem(exact([[1,2,4]]));
  const b=structuredClone(a);
  b.vectors={particular:exact([[2,1]])[0],directions:exact([[4,-2]])};
  expect(equivalentSolutions(a,b)).toBe(true);
  b.vectors.directions=exact([[0,1]]);
  expect(equivalentSolutions(a,b)).toBe(false);
  expect(verifySolution(b).valid).toBe(false);
  expect(equivalentSolutions(a,solveLinearSystem(exact([[1,2,5]])))).toBe(false);
});
it.each(['gaussian','jordan'])('rejects invalid %s systems', method => {
  for (const v of [[],[[]],exact([[1]]),exact([[1,2],[1]]),exact([Array(12).fill(1)]),exact(Array(11).fill([1,2])),
    [[{numerator:1n,denominator:0n},fraction(0n)]],exact([['9'.repeat(65),1]])]) {
    expect(()=>solveLinearSystem(v,method)).toThrow();
  }
});
it('rejects an unknown method',()=>expect(()=>solveLinearSystem(exact([[1,1]]),'other')).toThrow());
