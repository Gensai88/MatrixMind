import { add, fraction, formatFraction, multiply } from '../math/fractions.js';
import { calculateMatrix, multiplyMatrices } from '../math/matrixOperations.js';
import { calculateInverse } from '../math/inverse.js';
import { calculateDeterminant } from '../math/determinant.js';
import { calculateRREF } from '../math/rref.js';
import { matrixForms } from '../math/matrixForms.js';
import { solveLinearSystem } from '../math/linearSystemSolver.js';
import { rowNotation } from '../math/rowOperations.js';
import { appendOperation, currentMatrix, startSession } from '../utils/rowSession.js';

export const topics = {
  add:['Matrix Addition','Combine corresponding entries.','A+B'],
  subtract:['Matrix Subtraction','Find entrywise differences.','A-B'],
  multiply:['Matrix Multiplication','Build each entry from a row and a column.','AB'],
  scalar:['Scalar Multiplication','Scale every entry by the same factor.','kA'],
  transpose:['Matrix Transpose','Exchange row and column indices.','A^T'],
  rows:['Elementary Row Operations','Apply the indicated reversible operations.','R_i\\leftarrow R_i+kR_j'],
  rref:['Reduced Row Echelon Form','Find the unique reduced echelon form.','\\operatorname{rref}(A)'],
  gaussian:['Gaussian Elimination','Eliminate below pivots, then solve upward.','Ax=b'],
  systems:['Systems of Linear Equations','Classify and solve an augmented system.','Ax=b'],
  det:['Determinants','Track swaps and multiply diagonal entries.','\\det(A)'],
  inverse:['Matrix Inverse','Find the matrix that undoes A.','AA^{-1}=I'],
};
export const levels = ['Easy','Medium','Hard'];
const operations={add:'Addition',subtract:'Subtraction',multiply:'Multiplication',scalar:'Scalar multiplication',transpose:'Transpose'};
const dimensions={Easy:[1,2],Medium:[2,3],Hard:[3,5]};
const integer=n=>fraction(BigInt(n));
const grid=(rows,cols,entry)=>Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>entry(i,j)));
export function randomSource(seed) {
  let state=seed>>>0;
  return (low,high)=>{
    state=(state+0x6D2B79F5)>>>0;
    let x=Math.imul(state^(state>>>15),state|1);
    x^=x+Math.imul(x^(x>>>7),x|61);
    return low+Math.floor(((x^(x>>>14))>>>0)/4294967296*(high-low+1));
  };
}
const cache=new WeakMap();
export function materialize(spec) {
  if (cache.has(spec)) return cache.get(spec);
  const {topic,level,seed}=spec;
  if (!Object.hasOwn(topics,topic)||!levels.includes(level)||!Number.isSafeInteger(seed)) throw Error('Unknown practice problem.');
  const rand=randomSource(seed),easy=level==='Easy',hard=level==='Hard';
  const size=()=>rand(...dimensions[level]);
  const value=()=>fraction(BigInt(easy?rand(0,5):rand(-5,5)),BigInt(easy||rand(0,hard?1:3)?1:rand(2,3)));
  const n=size(), notes=[];
  let a,b,scalar,solution,answer,kind,prompt,augmented=false;
  if (operations[topic]) {
    const m=size();
    a=grid(n,m,value);
    if (['add','subtract','multiply'].includes(topic)) b=topic==='multiply'?grid(m,size(),value):grid(n,m,value);
    if (topic==='scalar') scalar=value();
    solution=calculateMatrix(operations[topic],a,b,scalar);kind='matrix';answer=solution.result;
    prompt={add:'Compute A + B.',subtract:'Compute A − B.',multiply:'Compute AB in that order.',transpose:'Enter the transpose of A.',scalar:'Compute kA.'}[topic];
  } else if (topic==='rows') {
    const rows=Math.max(2,n);
    a=grid(rows,size(),value);solution=startSession(a);
    for (let i=0;i<(hard?3:easy?1:2);i++) {
      const target=rand(0,rows-1),source=(target+rand(1,rows-1))%rows;
      const type=['swap','scale','replace'][rand(0,2)],k=value();
      const op={type,target,source,scalar:k.numerator?k:integer(2)};
      notes.push(rowNotation(op).standard);solution=appendOperation(solution,op);
    }
    answer=currentMatrix(solution);kind='rows';prompt='Apply the listed operations in order. Enter the final matrix.';
  } else if (topic==='rref') {
    a=grid(n,size(),value);
    // Even a one-cell RREF exercise should require a genuine operation.
    if(matrixForms(a).full.rref) {
      const col=a[0].findIndex(v=>v.numerator!==0n);
      a[0][Math.max(0,col)]=integer(rand(2,5));
    }
    solution=calculateRREF(a);answer=solution.final;kind='reduction';
    prompt='Reduce A to RREF. Any sequence of valid elementary operations is allowed.';
  } else {
    // Nonzero triangular diagonal guarantees full rank. Reversible mixing keeps it.
    a=grid(n,n,(i,j)=>i===j?integer(rand(1,easy?3:4)):i>j?integer(0):value());
    for(let r=1;r<n;r++) {
      const k=integer(easy?1:rand(0,1)?1:-1);
      a[r]=a[r].map((v,j)=>add(v,multiply(k,a[r-1][j])));
    }
    if (!easy && rand(0,1)) [a[0],a[n-1]]=[a[n-1],a[0]];
    const dependent=hard && rand(0,2)!==0;
    if(dependent) a[n-1]=a[0].map(v=>multiply(integer(2),v));
    if(topic==='gaussian'||topic==='systems') {
      const x=grid(n,1,value), rhs=multiplyMatrices(a,x).result;
      if(dependent && rand(0,1)) rhs[n-1][0]=add(rhs[n-1][0],integer(1));
      a=a.map((row,i)=>[...row,rhs[i][0]]);augmented=true;
      solution=solveLinearSystem(a,topic==='gaussian'?'gaussian':'jordan');kind='reduction';
      prompt=topic==='gaussian'?'Reach row echelon form, then solve the system by back substitution.':'Classify this system. For a unique solution, enter each variable.';
    } else if(topic==='det') {
      solution=calculateDeterminant(a);answer=solution.value;kind='determinant';prompt='Find the exact determinant of A.';
    } else {
      solution=calculateInverse(a);answer=solution.inverse;kind='inverse';prompt='Find the inverse of A or indicate that it does not exist.';
    }
  }
  const problem={topic,level,a,b,scalar,augmented,notes,solution,answer,kind,prompt};
  cache.set(spec,problem);return problem;
}
export function fingerprint(p) {
  const matrix=m=>m?.map(row=>row.map(formatFraction).join(',')).join(';')??'';
  return [p.topic,matrix(p.a),matrix(p.b),p.scalar&&formatFraction(p.scalar),...p.notes].join('|');
}
export function nextSpec(config,existing,seed) {
  const rand=randomSource(seed);
  const used=new Set(existing.map(s=>fingerprint(materialize(s))));
  let spec;
  for (let i=0;i<24;i++) {
    spec={topic:config.topics[rand(0,config.topics.length-1)],level:config.level,seed:rand(0,0x7fffffff)};
    if(!used.has(fingerprint(materialize(spec)))) break;
  }
  return spec;
}
