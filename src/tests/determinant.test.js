import { describe, expect, it } from 'vitest';
import { determinantExamples } from '../data/determinantExamples.js';
import { calculateDeterminant, compareDeterminants } from '../math/determinant.js';
import { fraction, multiply, parseFraction, formatFraction } from '../math/fractions.js';
import { multiplyMatrices, transposeMatrix, scalarMultiply } from '../math/matrixOperations.js';
import { swapRows, scaleRow, addMultipleOfRow, applyRowOperation } from '../math/rowOperations.js';

const exact = rows => rows.map(row => row.map(v => parseFraction(String(v))));
const strings = matrix => matrix.map(row=>row.map(formatFraction));
const methods = ['elimination','cofactor','permutation'];
const expected = ['5','1','0','-6','1/60','256','-192'];
const cases = [
  ...determinantExamples.map((e,i)=>({...e, answer: expected[i]})),
  {name:'one rational', rows:[['-0.125']],answer:'-1/8'},
  {name:'single zero', rows:[[0]],answer:'0'},
  {name:'identity 4',rows:[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]],answer:'1'},
  {name:'zero 3',rows:[[0,0,0],[0,0,0],[0,0,0]],answer:'0'},
  {name:'upper triangular',rows:[[-2,3,4],[0,'0.5',4],[0,0,7]],answer:'-7'},
  {name:'lower triangular',rows:[[-2,0,0],[3,'0.5',0],[4,4,7]],answer:'-7'},
  {name:'two swaps',rows:[[0,0,2],[3,0,0],[0,4,0]],answer:'24'},
  {name:'identical rows',rows:[[2,0,1],[5,2,9],[2,0,1]],answer:'0'},
  {name:'identical columns',rows:[[0,4,0],[2,1,2],[1,4,1]],answer:'0'},
  {name:'missing diagonal with nontriangular tail',rows:[[0,3,1],[0,0,2],[0,4,1]],answer:'0'},
];
describe.each(cases)('$name',({rows,answer})=>{
  it.each(methods)('%s computes the exact value without mutating the input',method=>{
    const input=exact(rows), s=calculateDeterminant(input,method);
    expect(formatFraction(s.value)).toBe(answer);
    expect(s.invertible).toBe(answer!=='0');
    expect(input).toEqual(exact(rows));
    expect(s.original[0][0]).not.toBe(input[0][0]);
    if (method==='elimination') expect(s.upper.every((r,i)=>r.every((v,j)=>j>=i||v.numerator===0n))).toBe(true);
    if (method==='permutation') {
      expect(s.terms).toHaveLength([1,1,2,6,24,120][rows.length]);
      expect(new Set(s.terms.map(t=>t.columns.join(','))).size).toBe(s.terms.length);
      for(const t of s.terms) expect(new Set(t.columns).size).toBe(rows.length);
    }
  });
});
it('reproduces every exam replacement, the exact upper matrix, and all ten independent snapshots',()=>{
  const input=exact(determinantExamples[5].rows), s=calculateDeterminant(input);
  expect(s.swaps).toBe(0);
  expect(s.steps.map(t=>[t.target+1,t.source+1,formatFraction(t.scalar)])).toEqual([
    [2,1,'-3'],[3,1,'-1'],[4,1,'-1'],[5,1,'-2'],[3,2,'-4/5'],[4,2,'-1/5'],[5,2,'-8/5'],
    [4,3,'16/31'],[5,3,'-77/31'],[5,4,'-127/3'],
  ]);
  let current=input;
  for(const step of s.steps) {
    expect(step.previous).toEqual(current);
    expect(step.previous[0][0]).not.toBe(current[0][0]);
    expect(applyRowOperation(current,step).updated).toEqual(step.updated);
    current=step.updated;
  }
  expect(strings(s.upper)).toEqual([['1','2','4','1','2'],['0','-5','-14','1','-4'],['0','0','31/5','1/5','11/5'],
    ['0','0','0','-3/31','-64/31'],['0','0','0','0','256/3']]);
  expect(formatFraction(s.product)).toBe('256');
});
it('finds the sole nonzero signed exam term',()=>{
  const s=calculateDeterminant(exact(determinantExamples[6].rows),'permutation');
  const nonzero=s.terms.filter(t=>t.product.numerator!==0n);
  expect(nonzero).toHaveLength(1);
  expect(nonzero[0].columns).toEqual([4,0,1,3,2]);
  expect(nonzero[0].inversions).toHaveLength(5);
  expect(nonzero[0].sign).toBe(-1);
});
it('keeps a nonzero diagonal even when +1 is available; tracks every required swap',()=>{
  expect(calculateDeterminant(exact([[3,1],[1,2]])).swaps).toBe(0);
  const s=calculateDeterminant(exact([[0,0,2],[3,0,0],[0,4,0]]));
  expect(s.steps.map(t=>t.sign)).toEqual([-1,1]);
});
it('selects a sparse line, skips zero terms and supports every explicit row and column',()=>{
  const input=exact([[1,0,2],[2,0,3],[1,4,5]]);
  const auto=calculateDeterminant(input,'cofactor');
  expect(auto.line).toEqual({axis:'column',index:1});
  expect(auto.terms[0].child).toBeNull();
  expect(strings(auto.terms[2].minor)).toEqual([['1','2'],['2','3']]);
  for(const axis of ['row','column']) for(let index=0;index<3;index++) {
    const s=calculateDeterminant(input,'cofactor',{axis,index});
    expect(s.line).toEqual({axis,index});
    expect(s.value).toEqual(auto.value);
  }
});
it.each(methods)('%s obeys transpose, product, scaling and elementary row laws',method=>{
  const a=exact([[1,2,3],[0,1,4],[5,6,0]]), b=exact([[2,0,2],[0,1,2],[1,2,3]]), k=parseFraction('-2/3');
  const det=m=>calculateDeterminant(m,method).value, d=det(a);
  expect(det(transposeMatrix(a).result)).toEqual(d);
  expect(det(multiplyMatrices(a,b).result)).toEqual(multiply(d,det(b)));
  const kCubed=multiply(k,multiply(k,k));
  expect(det(scalarMultiply(a,k).result)).toEqual(multiply(kCubed,d));
  expect(det(swapRows(a,0,1).updated)).toEqual(multiply(d,fraction(-1n)));
  expect(det(scaleRow(a,1,k).updated)).toEqual(multiply(d,k));
  expect(det(addMultipleOfRow(a,1,0,k).updated)).toEqual(d);
});
it('supports elimination through 10×10 and rejects oversized factorial work',()=>{
  const m=exact(Array.from({length:10},(_,i)=>Array.from({length:10},(_,j)=>j===i?2:j>i?1:0)));
  expect(formatFraction(calculateDeterminant(m).value)).toBe('1024');
  expect(compareDeterminants(calculateDeterminant(m)).results).toHaveLength(1);
  for(const method of methods.slice(1)) expect(()=>calculateDeterminant(m,method)).toThrow(/5 × 5/);
});
it.each(methods)('%s rejects empty, malformed and nonsquare matrices',method=>{
  for(const m of [[],[[]],exact([[1,2]]),exact([[1,2],[1]]),[[{numerator:1n,denominator:0n}]]])
    expect(()=>calculateDeterminant(m,method)).toThrow();
});
it('compares the three computed rationals exactly',()=>{
  const s=compareDeterminants(calculateDeterminant(exact(determinantExamples[4].rows),'cofactor'));
  expect(s.agree).toBe(true);
  expect(s.results.map(r=>formatFraction(r.value))).toEqual(['1/60','1/60','1/60']);
});
