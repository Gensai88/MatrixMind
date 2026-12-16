import { describe,it,expect } from 'vitest';
import { buildWorksheet,numberTex,mathFormat } from '../services/worksheet.js';
import { paginate, fitPageImage } from '../services/pdfExport.js';
import { createRecord } from '../services/calculationHistory.js';
import { parseFraction,formatFraction } from '../math/fractions.js';
import { calculateRREF } from '../math/rref.js';
import { solveLinearSystem } from '../math/linearSystemSolver.js';
import { calculateDeterminant } from '../math/determinant.js';
import { calculateInverse,createIdentityMatrix } from '../math/inverse.js';
import { startSession,appendOperation } from '../utils/rowSession.js';
import { examples } from '../data/applicationExamples.js';
import { printing,sales,inventory } from '../applications/business.js';
import { shapes,transformShape } from '../applications/geometry.js';
import { rrefExamples } from '../data/rrefExamples.js';
import { determinantExamples } from '../data/determinantExamples.js';
import { createSession,advanceSession,defaultConfig } from '../practice/session.js';
const matrix=m=>m.map(row=>row.map(v=>parseFraction(String(v))));
const doc=(c,s,i={},o={})=>buildWorksheet(createRecord(c,s,i),o);
describe('Structured worksheets',()=>{
  it.each([0,2])('uses every stored row operation and all unchanged rows, example %i',idx=>{
    const s=calculateRREF(matrix(rrefExamples[idx].rows),true),blocks=doc('rref',s);
    const steps=blocks.filter(b=>b.title.startsWith('Step '));
    expect(steps.map(b=>b.lead)).toEqual(s.steps.map(t=>t.notation.standard));
    expect(steps.map(b=>b.matrices[0].matrix)).toEqual(s.steps.map(t=>t.updated));
    expect(s.system.equations.map(e=>formatFraction(e.constant))).toEqual(idx===0?['13/5','-2/5']:['40','-29/3','-58/3','76/3','-74/3']);
    if(idx===2)expect(steps.length).toBeGreaterThanOrEqual(20);
  });
  it('switches operation notation without changing the matrices',()=>{
    const s=calculateRREF(matrix(rrefExamples[0].rows),true);
    expect(doc('rref',s,{}, {notation:'Elementary Operation Notation'}).find(b=>b.lead).lead).toBe(s.steps[0].notation.elementary);
  });
  it.each(['gaussian','jordan'])('supports parametric and inconsistent solutions: %s',method=>{
    const inconsistent=doc('system',solveLinearSystem(matrix([[1,1,2],[2,2,5]]),method));
    expect(inconsistent.some(b=>b.title==='Contradiction verified')).toBe(true);
    const family=doc('system',solveLinearSystem(matrix([[1,1,2],[2,2,4]]),method),{}, {compare:true});
    expect(family.filter(b=>b.boxed).length).toBe(2);expect(family.some(b=>b.math?.some(line=>line.includes('t')))).toBe(true);
  });
  it.each(['elimination','permutation','cofactor'])('reports determinant 256 using %s',method=>{
    const blocks=doc('determinant',calculateDeterminant(matrix(determinantExamples[5].rows),method));
    expect(blocks.at(-1).math).toContain('\\det(A)=256');
  });
  it('omits zero-contribution permutation rows on request',()=>{
    const blocks=doc('determinant',calculateDeterminant(createIdentityMatrix(3),'permutation'),{},{zero:false});
    expect(blocks.find(b=>b.table).table.rows).toHaveLength(1);
  });
  it.each(['jordan','adjugate'])('exports exact and singular inverse results, %s',method=>{
    const s=calculateInverse(matrix([[4,7],[2,6]]),method),blocks=doc('inverse',s);
    expect(blocks.find(b=>b.boxed).matrices[0].matrix.map(row=>row.map(formatFraction))).toEqual([['3/5','-7/10'],['-1/5','2/5']]);
    expect(blocks.at(-1).matrices).toHaveLength(2);
    expect(doc('inverse',calculateInverse(matrix([[1,2],[2,4]]),method)).find(b=>b.boxed).text[0]).toMatch(/Singular/);
  });
  it('retains the full 10 × 20 augmented matrix and paginate does not emit empty pages',()=>{
    const s=calculateInverse(createIdentityMatrix(10));
    expect(doc('inverse',s).find(b=>b.title==='Starting augmented matrix').matrices[0].matrix[0]).toHaveLength(20);
    expect(paginate([99,1,5,97,300],100)).toEqual([[0,1],[2],[3],[4]]);
    expect(paginate([],100)).toEqual([]);
  });
  it('formats exact, approximate, both and negative values',()=>{
    const f=parseFraction('-2/3');expect(numberTex(f,'Exact Fractions')).toBe('-\\frac{2}{3}');
    expect(numberTex(f,'Decimal Approximation')).toContain('-0.666667');expect(numberTex(f,'Both')).toContain('\\approx');
    expect(mathFormat('x=-\\frac{2}{3}','Decimal Approximation')).toBe('x\\approx -0.666667');
  });
  it('omits excluded work and empty notes; preserves a manual session cursor',()=>{
    const s=appendOperation(startSession(matrix([[1,2],[3,4]])),{type:'swap',target:0,source:1});
    const blocks=doc('rows',s,{}, {format:'Final Answer Only'});expect(blocks).toHaveLength(1);expect(blocks[0].matrices[0].matrix).toEqual(s.steps[0].updated);
  });
  it.each([['printing',printing],['gaming',sales],['inventory',inventory]])('includes original %s data and interpreted results',(category,compute)=>{
    const data=examples[category][0],blocks=doc(category,compute(data),{data,method:'gaussian'});
    expect(blocks[0].text.join(' ')).toContain(data.products[0]);expect(blocks.some(b=>b.boxed&&b.table)).toBe(true);
  });
  it('includes transformed coordinates, original outline and combined matrix',()=>{
    const points=shapes.Triangle,s=transformShape(points,[{type:'Rotation',angle:90}]);
    const final=doc('geometry',s,{points}).at(-1);expect(final.diagram.original).toEqual(s.original);expect(final.diagram.final).toEqual(s.final);
  });
  it('rejects ongoing exams but renders questions and scores after submission',()=>{
    const session=createSession({...defaultConfig,mode:'Exam'},42,100);
    expect(()=>buildWorksheet({category:'practice',solution:session})).toThrow(/Submit/);
    const ended=advanceSession(session,{type:'finish'},200);const blocks=buildWorksheet({category:'practice',solution:ended});
    expect(blocks[0].title).toBe('Session summary');expect(blocks.filter(b=>b.title.startsWith('Question '))).toHaveLength(ended.questions.length);
  });
});

it('keeps oversized raster tables out of the footer without distorting other pages',()=>{
  expect(fitPageImage(900,1500,180,250)).toEqual({width:150,height:250});
  expect(fitPageImage(900,500,180,250)).toEqual({width:180,height:100});
});
