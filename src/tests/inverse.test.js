import { describe, expect, it } from 'vitest';
import { inverseExamples } from '../data/inverseExamples.js';
import { calculateInverse, compareInverses, createIdentityMatrix, verifyInverse } from '../math/inverse.js';
import { calculateDeterminant } from '../math/determinant.js';
import { divide, fraction, parseFraction, formatFraction } from '../math/fractions.js';
import { transposeMatrix, multiplyMatrices } from '../math/matrixOperations.js';
import { applyRowOperation } from '../math/rowOperations.js';

const exact = rows => rows.map(row=>row.map(v=>parseFraction(String(v))));
const strings = rows => rows.map(row=>row.map(formatFraction));
const expected = [
  [[3,-1],[-5,2]], [['3/5','-7/10'],['-1/5','2/5']], [[-24,18,5],[20,-15,-4],[-5,4,1]],
  null, [['-2/3','1/3'],['1/2',0]], inverseExamples[5].rows,
];
const determinants = ['1','10','1','0','-6','1','256'];
const cases = [
  ...inverseExamples.map((e,i)=>({...e, det:determinants[i], answer:expected[i]})),
  {name:'one fractional entry',rows:[['-0.125']],det:'-1/8',answer:[[-8]]},
  {name:'single zero',rows:[[0]],det:'0',answer:null},
  {name:'zero matrix',rows:[[0,0],[0,0]],det:'0',answer:null},
  {name:'diagonal',rows:[['-1/2',0],[0,3]],det:'-3/2',answer:[[-2,0],[0,'1/3']]},
  {name:'triangular 4×4',rows:[[2,1,0,3],[0,1,2,0],[0,0,-2,1],[0,0,0,4]],det:'-16'},
  {name:'two row interchanges',rows:[[0,0,2],[3,0,0],[0,4,0]],det:'24'},
  {name:'leading zero columns',rows:[[0,0,1],[0,0,2],[0,0,3]],det:'0',answer:null},
];
describe.each(cases)('$name',({rows,answer,det})=>{
  it.each(['jordan','adjugate'])('%s calculates, classifies and verifies exactly',method=>{
    const input=exact(rows), original=structuredClone(input);
    const s=calculateInverse(input,method);
    expect(input).toEqual(original);
    expect(s.original[0][0]).not.toBe(input[0][0]);
    expect(formatFraction(s.determinant.value)).toBe(det);
    if (answer===null) {
      expect(s.inverse).toBeNull();
      expect(s.rank).toBeLessThan(rows.length);
      expect(s.determinantVerified).toBeNull();
      if (method==='adjugate') expect(s.entries).toBeUndefined();
    } else {
      if(answer) expect(s.inverse).toEqual(exact(answer));
      expect(s.rank).toBe(rows.length);
      const check=verifyInverse(input,s.inverse);
      expect(check.left.result).toEqual(createIdentityMatrix(rows.length));
      expect(check.right.result).toEqual(createIdentityMatrix(rows.length));
      expect(check.verified).toBe(true);
      expect(calculateInverse(s.inverse,method).inverse).toEqual(original);
      expect(s.inverseDeterminant).toEqual(divide(fraction(1n),calculateDeterminant(input).value));
      expect(s.determinantVerified).toBe(true);
    }
  });
  it('agrees across methods and replays independent full-width snapshots with only left pivots',()=>{
    const s=calculateInverse(exact(rows));
    expect(compareInverses(s).agree).toBe(true);
    let current=s.reduction.original;
    for(const step of s.reduction.steps) {
      expect(step.pivot.col).toBeLessThan(rows.length);
      expect(step.previous).toEqual(current);
      expect(step.previous[0][0]).not.toBe(current[0][0]);
      expect(step.updated[0][0]).not.toBe(step.previous[0][0]);
      expect(step.updated.every(row=>row.length===2*rows.length)).toBe(true);
      current=applyRowOperation(current,step,step.augmented).updated;
      expect(step.updated).toEqual(current);
    }
    expect(current).toEqual(s.reduction.final);
    expect(s.reduction.columns.every(c=>c.col<rows.length)).toBe(true);
  });
});
it('matches each supplied basic 2×4 intermediate matrix',()=>{
  const {reduction}=calculateInverse(exact(inverseExamples[0].rows));
  expect(reduction.steps.map(step=>strings(step.updated))).toEqual([
    [['1','1/2','1/2','0'],['5','3','0','1']],
    [['1','1/2','1/2','0'],['0','1/2','-5/2','1']],
    [['1','1/2','1/2','0'],['0','1','-5','2']],
    [['1','0','3','-1'],['0','1','-5','2']],
  ]);
});
it('handles a full 10×20 workspace and rejects oversized adjugates',()=>{
  const a=createIdentityMatrix(10);
  a[0][0]=fraction(0n);a[1][1]=fraction(0n);a[1][0]=fraction(2n);a[0][1]=fraction(-3n);
  const s=calculateInverse(a);
  expect(s.reduction.final.map(row=>row.slice(0,10))).toEqual(createIdentityMatrix(10));
  expect(s.reduction.steps.every(t=>t.updated.length===10 && t.updated[9].length===20)).toBe(true);
  expect(verifyInverse(a,s.inverse).verified).toBe(true);
  expect(()=>calculateInverse(a,'adjugate')).toThrow(/5 × 5/);
});
it.each(['jordan','adjugate'])('%s reverses product order and commutes with transpose',method=>{
  const a=exact(inverseExamples[0].rows), b=exact(inverseExamples[1].rows);
  const inv=m=>calculateInverse(m,method).inverse;
  expect(inv(multiplyMatrices(a,b).result)).toEqual(multiplyMatrices(inv(b),inv(a)).result);
  expect(inv(transposeMatrix(a).result)).toEqual(transposeMatrix(inv(a)).result);
});
it('records minors, cofactor signs and their transpose',()=>{
  const s=calculateInverse(exact(inverseExamples[0].rows),'adjugate');
  expect(strings(s.minors)).toEqual([['3','5'],['1','2']]);
  expect(strings(s.cofactors)).toEqual([['3','-5'],['-1','2']]);
  expect(strings(s.adjugate)).toEqual([['3','-1'],['-5','2']]);
  expect(s.entries[0][1].minor).toEqual(exact([[5]]));
  expect(s.entries[0][1].sign).toBe(-1);
});
it('does not report a false positive for an incorrect inverse',()=>{
  expect(verifyInverse(exact(inverseExamples[0].rows),createIdentityMatrix(2)).verified).toBe(false);
});
it.each(['jordan','adjugate'])('%s rejects invalid shapes, oversized inputs and malformed rationals',method=>{
  for(const input of [[],[[]],exact([[1,2]]),exact([[1,2],[3]]),exact([['9'.repeat(65)]]),[[{numerator:1n,denominator:0n}]]])
    expect(()=>calculateInverse(input,method)).toThrow();
});
