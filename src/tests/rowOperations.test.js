import { describe, expect, it } from 'vitest';
import { parseFraction, formatFraction } from '../math/fractions.js';
import { applyRowOperation, swapRows, scaleRow, addMultipleOfRow, findEliminationMultiplier } from '../math/rowOperations.js';
import { matrixForms } from '../math/matrixForms.js';
import { startSession, appendOperation, currentMatrix, undo, redo, clearHistory, resetSession } from '../utils/rowSession.js';

const q = x => parseFraction(String(x));
const m = rows => rows.map(row => row.map(q));
const swap = {type:'swap',target:0,source:1};
const a = m([[1,2],[3,4]]);

describe('manual row engine', () => {
  it('interchanges rows, records both affected rows and reverses the determinant sign', () => {
    const step = swapRows(a,0,1);
    expect(step.updated).toEqual(m([[3,4],[1,2]]));
    expect(step.computations).toHaveLength(4);
    expect(step.affectedRows).toEqual([0,1]);
    expect(step.determinantMultiplier).toEqual(q(-1));
    expect(step.notation.elementary).toBe('E_{12}');
    expect(step.computations[0].expression).toBe('a\\prime_{1,1}=a_{2,1}=3');
  });
  it('scales each entry by 1/2 and records the same determinant factor', () => {
    const step = scaleRow(m([[2,4],[3,6]]),0,q('.5'));
    expect(step.updated).toEqual(m([[1,2],[3,6]]));
    expect(step.determinantMultiplier).toEqual(q('1/2'));
    expect(step.computations).toHaveLength(2);
    expect(step.source).toBeNull();
    expect(step.notation.elementary).toBe('E_{1}(\\frac{1}{2})');
    expect(step.computations[1].expression).toBe('\\frac{1}{2}\\times4=2');
  });
  it('replaces R2 by R2 - 3R1 without changing the determinant', () => {
    const step = addMultipleOfRow(m([[1,2,3],[3,7,10]]),1,0,q(-3));
    expect(step.updated).toEqual(m([[1,2,3],[0,1,1]]));
    expect(step.determinantMultiplier).toEqual(q(1));
    expect(step.notation.elementary).toBe('E_{21}(-3)');
    expect(step.notation.standard).toBe('R_{2}\\leftarrow R_{2}-3R_{1}');
    expect(step.computations.map(cell=>cell.expression)).toEqual([
      '3+(-3)\\times1=0','7+(-3)\\times2=1','10+(-3)\\times3=1',
    ]);
    expect(step.computations).toHaveLength(3);
  });
  it('finds the exact signed multiplier and computes all five columns', () => {
    const input = m([[1,2,4,1,2],[0,-5,-14,1,-4],[0,-4,-5,1,-1]]);
    const hint = findEliminationMultiplier(input,2,1,1);
    expect(hint.scalar).toEqual(q('-4/5'));
    const step = addMultipleOfRow(input,2,1,hint.scalar);
    expect(step.updated).toEqual(m([[1,2,4,1,2],[0,-5,-14,1,-4],[0,0,'31/5','1/5','11/5']]));
    expect(step.notation.standard).toContain('R_{3}-');
  });
  it('applies every operation to the augmented column as well', () => {
    let session = startSession(m([[2,3,4],[3,2,7]]),true);
    for (const [type,target,source,k] of [['scale',0,null,'1/2'],['replace',1,0,-3],
      ['scale',1,null,'-2/5'],['replace',0,1,'-3/2']]) {
      session=appendOperation(session,{type,target,source,scalar:q(k)});
    }
    expect(currentMatrix(session)).toEqual(m([[1,0,'13/5'],[0,1,'-2/5']]));
    expect(session.steps).toHaveLength(4);
    expect(session.original).toEqual(m([[2,3,4],[3,2,7]]));
  });
  it('does not alias caller, before/after, or sibling step snapshots', () => {
    const input = m([[2,4],[3,6]]);
    const step=scaleRow(input,0,q('.5'));
    const next=swapRows(step.updated,0,1);
    expect(input).toEqual(m([[2,4],[3,6]]));
    input[0][0].numerator=999n;
    next.previous[0][0].numerator=888n;
    step.updated[1][0].numerator=777n;
    expect(step.previous).toEqual(m([[2,4],[3,6]]));
    expect(next.updated).toEqual(m([[3,6],[1,2]]));
    expect(step.updated[0][0]).toEqual(q(1));
  });
  it('handles a 10 × 10 coefficient block plus its RHS', () => {
    const input=m(Array.from({length:10},()=>Array(11).fill(2)));
    expect(scaleRow(input,9,q('-0.25'),true).updated[9]).toEqual(Array(11).fill(q('-1/2')));
    expect(()=>scaleRow(input,9,q(1))).toThrow(/columns/);
    expect(swapRows(input,0,9,true).notation.elementary).toBe('E_{1,10}');
  });
  it.each([['swap',0,0,null],['swap',-1,0,null],['swap',0,2,null],['swap',0,.5,null],
    ['scale',0,null,q(0)],['scale',0,null,''],['scale',0,null,{numerator:1n,denominator:0n}],
    ['replace',0,0,q(1)],['other',0,1,null]])('rejects invalid operation %#', (type,target,source,scalar) => {
    expect(()=>applyRowOperation(a,{type,target,source,scalar})).toThrow();
  });
  it.each([[], [[null]], m([[1],[2,3]]),m(Array.from({length:11},()=>[1]))].map(input=>({input})))(
    'rejects invalid matrix %#', ({input})=>expect(()=>startSession(input)).toThrow());
  it('rejects zero pivots, invalid columns and identical rows', () => {
    expect(()=>findEliminationMultiplier(m([[0],[3]]),1,0,0)).toThrow(/pivot is zero/);
    expect(()=>findEliminationMultiplier(a,1,0,-1)).toThrow(/column/);
    expect(()=>findEliminationMultiplier(a,0,0,0)).toThrow(/different/);
  });
  it('recognizes that an already-zero entry needs no operation', () => {
    const hint=findEliminationMultiplier(m([[2],[0]]),1,0,0);
    expect(hint.alreadyZero).toBe(true);
    expect(formatFraction(hint.scalar)).toBe('0');
  });
});

describe('detect forms without solving', () => {
  it.each([
    [[[0,1],[1,0]],false,false], [[[0,0],[0,1]],false,false], [[[0,0],[0,0]],true,true],
    [[[2,3],[0,1]],true,false], [[[1,2],[0,1]],true,false], [[[0,1,3],[0,0,0]],true,true],
    [[[1,0,4],[0,1,7]],true,true], [[[1,2],[1,0]],false,false],
  ])('checks REF and RREF on case %#', (input,ref,rref)=>expect(matrixForms(m(input)).full).toMatchObject({ref,rref}));
  it('distinguishes full augmented, coefficient, square and rectangular forms', () => {
    const forms=matrixForms(m([[1,0,3],[0,1,4]]),true);
    expect(forms.full).toMatchObject({rref:true,identity:false,upper:false,lower:false});
    expect(forms.coefficients).toMatchObject({identity:true,upper:true,lower:true,zero:false});
    expect(matrixForms(m([[0,0,2]]),true).coefficients.zero).toBe(true);
    expect(matrixForms(m([[0,0,2]]),true).full.zero).toBe(false);
    expect(matrixForms(m([[1,2],[0,3]])).full).toMatchObject({upper:true,lower:false});
    expect(matrixForms(m([[1,0],[2,3]])).full).toMatchObject({upper:false,lower:true});
  });
});

describe('operation history', () => {
  it('undoes, redoes, and discards only the redo branch after a new step', () => {
    const first=appendOperation(startSession(a),swap);
    const second=appendOperation(first,{type:'scale',target:1,scalar:q(2)});
    const back=undo(second);
    expect(back.cursor).toBe(1);
    expect(currentMatrix(back)).toEqual(first.steps[0].updated);
    expect(currentMatrix(redo(back))).toEqual(second.steps[1].updated);
    const branch=appendOperation(back,{type:'replace',target:0,source:1,scalar:q(1)});
    expect(redo(branch).cursor).toBe(2);
    expect(currentMatrix(branch)).toEqual(m([[4,6],[1,2]]));
    expect(currentMatrix(second)).toEqual(m([[3,4],[2,4]]));
  });
  it('clears history without changing the current matrix; reset still restores the original', () => {
    const session=appendOperation(startSession(a),swap);
    const cleared=clearHistory(session);
    expect(cleared.steps).toEqual([]);
    expect(currentMatrix(undo(cleared))).toEqual(currentMatrix(session));
    expect(currentMatrix(cleared)).not.toBe(currentMatrix(session));
    expect(currentMatrix(resetSession(cleared))).toEqual(a);
    expect(()=>appendOperation(cleared,{type:'scale',target:0,scalar:q(0)})).toThrow();
    expect(cleared.cursor).toBe(0);
  });
});
