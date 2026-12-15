import { parseFraction, formatFraction, subtract } from '../math/fractions.js';
import { matrixForms } from '../math/matrixForms.js';
import { calculateRREF } from '../math/rref.js';
import { verifySolution } from '../math/linearSystemSolver.js';
import { appendOperation, currentMatrix, startSession } from '../utils/rowSession.js';

const same=(a,b)=>subtract(a,b).numerator===0n;
export const equalMatrices=(a,b)=>a.length===b.length && a.every((row,i)=>row.length===b[i].length && row.every((v,j)=>same(v,b[i][j])));
export function packPath(session) {
  return {cursor:session.cursor,operations:session.steps.map(({type,target,source,scalar})=>({type,target,source,scalar:scalar?formatFraction(scalar):null}))};
}
export function restorePath(p,path) {
  let session=startSession(p.a,p.augmented);
  for (const op of path?.operations??[]) session=appendOperation(session,{...op,scalar:op.scalar===null?null:parseFraction(op.scalar)});
  return {...session,cursor:path?.cursor??0};
}
function entry(text,description) {
  if(!text?.trim()) throw Error('Enter '+description+' (including any zeros).');
  if(text.length>132) throw Error('Use at most 132 characters per entry.');
  try {return parseFraction(text);} catch(error) {throw Error(description+': '+error.message);}
}
function entries(cells,rows,cols) {
  return Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>entry(cells?.[i+':'+j],'row '+(i+1)+', column '+(j+1))));
}
export function checkAnswer(p,q) {
  const {answer,solution,topic}=p,d=q.draft;
  const result=(correct,message,wrong=[])=>({correct,message,wrong});
  try {
    if(topic==='det') {
      const correct=same(entry(d.number,'the determinant'),answer);
      return result(correct,correct?'Your value equals the exact determinant, '+formatFraction(answer)+'.':'Track the sign of each swap before multiplying the diagonal.');
    }
    if(topic==='inverse' && d.singular) return result(!answer,!answer?'The determinant is zero, so there is no inverse.':'Try reducing the left block before concluding it is singular.');
    if(topic==='systems'||topic==='gaussian') {
      if(topic==='gaussian' && !matrixForms(currentMatrix(restorePath(p,q.path)),true).full.ref)
        throw Error('Finish forward elimination first: each pivot must be farther right than the one above it.');
      if(!d.classification) throw Error('Choose a solution classification.');
      if(d.classification!==solution.system.type) return result(false,'Check for a contradictory row first. Otherwise compare the coefficient rank with the number of variables.');
      if(d.classification==='none') return result(true,'A zero coefficient row has a nonzero right-hand side.');
      if(d.classification==='infinite'&&!d.family) return result(true,'There is no contradiction and at least one variable is free.');
      const n=solution.system.variables,k=solution.vectors.directions.length;
      if(k && (d.directions??1)!==k) return result(false,'The number of independent directions must equal the number of free variables.');
      const matrix=entries(d.cells,n,1+k), particular=matrix.map(row=>row[0]);
      const directions=Array.from({length:k},(_,j)=>matrix.map(row=>row[j+1]));
      const report=verifySolution({...solution,vectors:{particular,directions}});
      if(!report.valid) return result(false,'Substitute into the original equations: the point must give b and every direction must give zero.');
      if(k && calculateRREF(directions).rank!==k) return result(false,'Your directions satisfy the homogeneous system but must be linearly independent to span all solutions.');
      return result(true,k?'Your point and independent directions describe the complete solution family.':'Substitution satisfies every original equation.');
    }
    if(topic==='rref' && !d.direct) {
      const current=currentMatrix(restorePath(p,q.path));
      const correct=equalMatrices(current,answer);
      return result(correct,correct?'The matrix is the exact RREF of the original.':'Compare pivot positions: each leading 1 must be the only nonzero in its column.');
    }
    const shape=answer??p.a,input=entries(d.cells,shape.length,shape[0].length);
    if(!answer) return result(false,'Check whether the left block can reduce to the identity before extracting an inverse.');
    const wrong=[];
    input.forEach((row,i)=>row.forEach((v,j)=>{if(!same(v,answer[i][j]))wrong.push(i+':'+j);}));
    if(!wrong.length) return result(true,'Every entry matches the exact mathematical result.');
    const [i,j]=wrong[0].split(':').map(Number);
    return result(false,'Check row '+(i+1)+', column '+(j+1)+'. '+(topic==='multiply'?'Pair that row of A with that column of B.':'Review the highlighted entries.'),wrong);
  } catch(error) {return {invalid:true,correct:false,message:error.message};}
}
export function scoreFor(q) {
  const base={Easy:100,Medium:200,Hard:300}[q.spec.level];
  const hints=q.hints.reduce((sum,h)=>sum+[0,.10,.15,.25][h.level]*base,0);
  const mistakes=q.mistakes*base*.10;
  return {base,hints,mistakes,earned:q.status==='correct'?Math.max(0,Math.round(base-hints-mistakes)):0};
}
