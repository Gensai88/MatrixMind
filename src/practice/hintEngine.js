import { calculateRREF } from '../math/rref.js';
import { gaussianElimination } from '../math/gaussianElimination.js';
import { currentMatrix } from '../utils/rowSession.js';
import { restorePath } from './answerValidator.js';
import { tex,operand } from '../utils/fractionTex.js';
import { substitutionLines } from '../utils/systemNotation.js';

export function hintFor(p,q,level) {
  const index=level-1, topic=p.topic;
  if(topic==='rref'||topic==='gaussian'||topic==='systems') {
    const matrix=currentMatrix(restorePath(p,q.path));
    const reduced=topic==='gaussian'?gaussianElimination(matrix):calculateRREF(matrix,p.augmented);
    const step=reduced.steps[0];
    if(step) {
      const {row,col}=step.pivot;
      const texts=['Look for the next nonzero pivot and decide which entries must be cleared.',
        'Work on column '+(col+1)+', pivot row '+(row+1)+'. The next useful operation affects row '+(step.target+1)+'.',
        step.type==='replace'?'Cancel the target entry by adding its negative ratio to the pivot, times the pivot row.':step.type==='swap'?'Move the selected nonzero pivot into position.':'Multiply the entire row by the reciprocal of the pivot.'];
      return {level,text:texts[index],math:level===3?[step.derivation,step.notation.standard].filter(Boolean):[]};
    }
    const back=reduced.backSteps?.[0];
    return {level,text:back?'Use the lowest pivot equation first and substitute upward.':'Check pivot columns, free variables and any contradictory row.',math:level===3 && back?substitutionLines(back):[]};
  }
  if(topic==='rows') return {level,text:['Perform operations in order; change only the indicated rows.','Start with the target row in the first instruction.','Use the first recorded entry calculation as a model.'][index],
    math:level===3?[p.solution.steps[0].computations[0].expression]:[]};
  if(topic==='det'||topic==='inverse') {
    const reduction=topic==='det'?p.solution:p.solution.reduction;
    const op=reduction.steps[0];
    const direction=op?'Work in column '+(op.pivot.col+1)+'. The next operation affects row '+(op.target+1)+'.':'The starting matrix needs no row operations for this method.';
    return {level,text:(topic==='det'?['Triangularize without scaling the pivot rows.',direction,'Track each swap sign, then multiply the diagonal of U.']:
      ['Start with the blocks [A | I].',direction,'Apply the same operation to both blocks. A missing left pivot prevents an inverse.'])[index],
      math:level===3?[op?.derivation,op?.notation.standard??(topic==='det'?p.solution.diagonal.map(operand).join('\\cdot '):'AA^{-1}=I')].filter(Boolean):[]};
  }
  const [i,j]=(q.feedback?.wrong?.[0]??'0:0').split(':').map(Number);
  const a=p.a, b=p.b;
  const hints={
    add:['Match entries with the same indices.',()=>operand(a[i][j])+'+'+operand(b[i][j])],
    subtract:['Keep the order A minus B.',()=>operand(a[i][j])+'-'+operand(b[i][j])],
    scalar:['Multiply each entry by the same scalar.',()=>operand(p.scalar)+'\\times '+operand(a[i][j])],
    transpose:['Swap the two indices without changing the value.',()=> 'A_{'+(j+1)+','+(i+1)+'}='+tex(a[j][i])],
    multiply:['Use a row of A and a column of B.',()=>a[i].map((v,k)=>operand(v)+'\\times '+operand(b[k][j])).join('+')],
  };
  return {level,text:level===1?hints[topic][0]:'For result entry ('+(i+1)+', '+(j+1)+'), '+hints[topic][0].toLowerCase(),
    math:level===3?[hints[topic][1]()]:[]};
}
export function rowProgress(p,before,after) {
  if(p.topic==='rref') {
    const remaining=calculateRREF(after).steps.length;
    if(!remaining) return 'Reduced form reached. Checking against the original matrix.';
    return remaining<calculateRREF(before).steps.length?'Valid operation: fewer suggested reduction steps remain.':'Valid operation. It does not shorten the suggested path; a different path is allowed.';
  }
  const work=gaussianElimination(after);
  if(!work.steps.length) return 'Forward elimination is complete. Use these equations for back substitution.';
  return work.steps.length<gaussianElimination(before).steps.length?'Valid operation: forward elimination advanced.':'Valid operation; this move does not shorten the suggested elimination path.';
}
