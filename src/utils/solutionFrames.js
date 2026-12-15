import { add, formatFraction, fraction, multiply } from '../math/fractions.js';
import { operand, tex } from './fractionTex.js';
import { affineTex, substitutionLines, variable } from './systemNotation.js';

// Frames reference solver-owned snapshots. Only display-only running totals are
// accumulated here, once when a new solution is received, never by the clock.
const board = (label, matrix, marks = {}) => ({ label, matrix, ...marks });
const index = (i,j) => (i+1)+','+(j+1);
const initial = (matrix, augmented, label='Original matrix') => ({
  group:'Start', title:label, after:[board(label,matrix,{augmented})],
  why:'Read the starting values before following the computation.',
});
const expression = (label, value) => label+'='+tex(value);

function matrixFrames(s) {
  const {a,b,result,operation} = s;
  const frames = [initial(a,false,'Matrix A')];
  if (b) frames[0].after.push(board('Matrix B',b));
  for (let i=0;i<s.rows;i++) for (let j=0;j<s.cols;j++) {
    const dot = operation==='Multiplication', trans = operation==='Transpose';
    const cell=[i,j], at=i*s.cols+j, name='C_{'+index(i,j)+'}';
    let sum=fraction(0n);
    const terms=dot?s.products[i][j]:[result[i][j]];
    terms.forEach((value,k) => {
      const source=trans?[j,i]:dot?[i,k]:cell;
      const inputs=[board('Matrix A',a,{cell:source,row:dot||trans?source[0]:null})];
      if (b) inputs.push(board('Matrix B',b,{cell:dot?[k,j]:cell,col:dot?j:null}));
      const previous=sum;
      let formula, why, detail;
      if (dot) {
        sum=add(sum,value);
        formula=operand(a[i][k])+'\\times '+operand(b[k][j])+'='+tex(value);
        detail='s_{'+(k+1)+'}='+operand(previous)+'+'+operand(value)+'='+tex(sum);
        why='Match row '+(i+1)+' of A with column '+(j+1)+' of B. Add this product to the running sum.';
      } else if (trans) {
        formula=name+'=A_{'+index(j,i)+'}='+tex(value);
        why='Transpose exchanges the row and column indices; the entry itself does not change.';
      } else {
        const scalar=operation==='Scalar multiplication';
        const left=scalar?s.scalar:a[i][j], right=scalar?a[i][j]:b[i][j];
        const symbol=scalar?'\\times ':operation==='Addition'?'+':'-';
        formula=name+'='+operand(left)+symbol+operand(right)+'='+tex(value);
        why=scalar?'Apply the same scalar to each entry.':'Combine entries at the same position in equal-sized matrices.';
      }
      const finished=k===terms.length-1;
      const output=board('Result C',result,{cell,cutoff:at+Number(finished),col:trans?j:null});
      frames.push({group:'Output row '+(i+1),title:'C('+index(i,j)+')'+(dot?' · pair '+(k+1):''),
        before:[...inputs,board('Result before',result,{cutoff:at})],after:[output], animated:[...inputs,output],
        transpose:trans,formula,why,details:detail?[detail]:[formula],result:dot?(finished?name:'s_{'+(k+1)+'}')+'='+tex(sum):formula});
    });
  }
  return frames;
}

function rowFrame(step,group) {
  const {type,target,source,previous,updated,augmented} = step;
  const cleared=type==='replace'?previous[target].findIndex((v,c)=>v.numerator!==0n && !updated[target][c].numerator):-1;
  const pivot=step.pivot??(cleared>=0?{row:source,col:cleared}:null);
  const names={swap:'Swap R'+(target+1)+' and R'+(source+1),scale:'Scale R'+(target+1),replace:'Replace R'+(target+1)+' using R'+(source+1)};
  const marks={target,source,augmented,pivot:pivot&&[pivot.row,pivot.col],eliminate:pivot&&type==='replace'?[target,pivot.col]:null};
  const beforeMarks={...marks,compare:updated};
  if (type==='swap' && pivot) beforeMarks.pivot=[source,pivot.col];
  const work=step.computations.map(c=>c.expression);
  const focused=step.computations.find(c=>c.col===pivot?.col);
  let purpose=names[type]+'. ';
  if (pivot && type==='replace') purpose+='Eliminate '+formatFraction(previous[target][pivot.col])+' '+(target>pivot.row?'below':'above')+' the pivot in column '+(pivot.col+1)+'. ';
  if (step.sign) purpose+='Running determinant sign: '+(step.sign>0?'+1':'−1')+'. ';
  return {group,title:names[type],type,formula:step.notation.standard,elementary:step.notation.elementary,
    before:[board('Before',previous,beforeMarks)],after:[board('After',updated,{...marks,compare:previous,reveal:true})],
    why:purpose+step.explanation,details:step.derivation?[step.derivation,...work]:work,result:focused?.expression??work[0]};
}

function columnFrames(s,form) {
  const frames=[initial(s.original,s.augmented,s.augmented?.leftCols?'Start with [A | I]':'Original matrix')];
  const done=[];
  for (const stage of s.columns) {
    const col=stage.col, group='Column '+(col+1);
    const matrix=s.steps[stage.start-1]?.updated??s.original;
    const chosen=stage.selected>=0;
    const title=chosen?'Select pivot in R'+(stage.selected+1):'Skip column '+(col+1);
    frames.push({group,title,after:[board(title,matrix,{augmented:s.augmented,completed:[...done],pivot:chosen?[stage.selected,col]:null,col})],
      formula:chosen?expression('a_{'+index(stage.selected,col)+'}',stage.value):null,
      why:chosen?'Use this nonzero entry as the pivot for the current column.':'No nonzero pivot candidate remains in this column.'});
    for (const step of s.steps.slice(stage.start,stage.end)) {
      const frame=rowFrame(step,group);
      for (const panel of [...frame.before,...frame.after]) panel.completed=[...done];
      frames.push(frame);
    }
    if (chosen) {
      done.push(col);
      frames.push({group,title:'Complete column '+(col+1),after:[board('Completed column',s.steps[stage.end-1]?.updated??matrix,
        {augmented:s.augmented,completed:[...done],col})],why:form==='RREF'?'This pivot is 1 and all other entries in its column are zero.':'All entries below this pivot are zero.'});
    }
  }
  const free=s.system?.freeVariables??s.nonPivotColumns?.filter(c=>!s.augmented||c<(s.augmented.leftCols??s.cols-1))??[];
  frames.push({group:'Result',title:form,after:[board(form,s.final??s.upper,{augmented:s.augmented,completed:done,free})],
    why:(s.steps.length?'The stored row operations are complete.':'No elementary row operations were needed.')+
    (free.length?' Nonpivot columns'+(s.augmented===true && s.system?.type!=='none'?' (free variable positions)':'')+': '+free.map(c=>c+1).join(', ')+'.':'')});
  return frames;
}

function reductionFrames(s) {
  const frames=columnFrames(s,s.method==='gaussian'?'REF':'RREF');
  for (const step of s.backSteps??[]) {
    const lines=substitutionLines(step);
    frames.push({group:'Back substitution',title:'Solve for x'+(step.variable+1),after:[board('Equation '+(step.row+1),s.final,{augmented:true,row:step.row,cell:[step.row,step.variable]})],
      formula:lines[0],working:step.known.length?[...step.known.map(k=>variable(k.variable)+'='+affineTex(k.value)),lines[1]]:[],
      result:lines.at(-1),details:lines.slice(1),
      why:'Work upward through REF. Substitute known values, then divide by the nonzero pivot.'});
  }
  return frames;
}

function cofactorFrames(node,frames,group='Cofactor expansion') {
  if (!node.terms.length) {
    const m=node.matrix;
    const lhs=m.length===1?tex(m[0][0]):operand(m[0][0])+'\\cdot '+operand(m[1][1])+'-'+operand(m[0][1])+'\\cdot '+operand(m[1][0]);
    frames.push({group,title:'Evaluate '+m.length+' × '+m.length+' determinant',after:[board('Base case',m)],
      formula:lhs+'='+tex(node.value),why:'The recursion ends at a scalar or a 2 × 2 determinant.'});
    return;
  }
  let sum=fraction(0n);
  for (const term of node.terms) {
    const {row,col,entry,child,minor,sign,contribution}=term;
    const title='Minor ('+index(row,col)+')';
    const before=[board('Expansion matrix',node.matrix,{cell:[row,col],deleted:[row,col]})];
    const after=[board('Remaining minor',minor)];
    frames.push({group,title,before,after,animated:[...before,...after],zero:!entry.numerator,
      formula:'(-1)^{'+(row+1)+'+'+(col+1)+'}='+sign,why:'Delete the selected row and column. The checkerboard sign belongs to the selected entry.'});
    if (child) cofactorFrames(child,frames,group+' › '+title);
    const prev=sum;
    sum=add(sum,contribution);
    frames.push({group,title:'Add contribution ('+index(row,col)+')',before,after,animated:[...before,...after],zero:!contribution.numerator,
      formula:child?sign+'\\cdot '+operand(entry)+'\\cdot '+operand(child.value)+'='+tex(contribution):'0\\cdot\\det(M)=0',
      result:operand(prev)+'+'+operand(contribution)+'='+tex(sum),why:'Add the signed contribution to this determinant’s running total.'});
  }
}

function determinantFrames(s) {
  if (s.method==='elimination') {
    const frames=columnFrames(s,'Upper triangular matrix');
    let product=fraction(1n);
    s.diagonal.forEach((v,i)=>{
      const prev=product; product=multiply(product,v);
      frames.push({group:'Diagonal product',title:'Diagonal entry '+(i+1),after:[board('Upper triangular matrix',s.upper,{cell:[i,i],diagonal:i})],
        formula:operand(prev)+'\\times '+operand(v)+'='+tex(product),why:'A triangular determinant is the product of its diagonal entries.'});
    });
    frames.push({group:'Result',title:'Apply swap sign',after:[board('Final diagonal',s.upper,{diagonal:s.size-1})],
      formula:'\\det(A)=(-1)^{'+s.swaps+'}\\cdot '+operand(s.product)+'='+tex(s.value),why:'Each row swap reverses the determinant sign; row replacements leave it unchanged.'});
    return frames;
  }
  const frames=[initial(s.original)];
  if (s.method==='cofactor') cofactorFrames(s,frames);
  else {
    let sum=fraction(0n);
    for (const t of s.terms) {
      const prev=sum;sum=add(sum,t.contribution);
      frames.push({group:'Signed permutations',title:'Permutation '+t.number+' · '+t.columns.map(c=>c+1).join(', '),
        after:[board('Selected entries',s.original,{permutation:t.columns})],zero:!t.contribution.numerator,
        formula:'(-1)^{'+t.inversions.length+'}\\cdot '+t.entries.map(operand).join('\\cdot ')+'='+tex(t.contribution),
        result:operand(prev)+'+'+operand(t.contribution)+'='+tex(sum),
        why:'Inverted position pairs: '+(t.inversions.map(([i,j])=>'('+index(i,j)+')').join(', ')||'none')+'. '+(t.sign===1?'Even parity gives a positive sign.':'Odd parity gives a negative sign.')});
    }
  }
  frames.push({group:'Result',title:'Determinant',after:[board('Original matrix',s.original)],formula:expression('\\det(A)',s.value),why:'Sum the signed contributions.'});
  return frames;
}

function inverseFrames(s) {
  const frames=s.reduction?columnFrames(s.reduction,'RREF'):[initial(s.original)];
  if (!s.inverse) {
    frames.push({group:'Result',title:'No inverse',after:[board('Singular matrix',s.original)],formula:'\\det(A)=0',why:'The matrix is singular. An inverse does not exist.'});
    return frames;
  }
  if (s.entries) {
    for (const [label,previous,matrix,formula,why] of [
      ['Minors',s.original,s.minors,'M_{ij}=\\det(A_{\\hat i,\\hat j})','Delete one row and one column for each minor.'],
      ['Cofactors',s.minors,s.cofactors,'C_{ij}=(-1)^{i+j}M_{ij}','Apply the checkerboard signs to the minors.'],
      ['Adjugate',s.cofactors,s.adjugate,'\\operatorname{adj}(A)=C^T','Transpose the cofactor matrix.'],
      ['Inverse',s.adjugate,s.inverse,'A^{-1}=('+tex(s.reciprocal)+')\\operatorname{adj}(A)','Divide by the nonzero determinant.'],
    ]) frames.push({group:'Adjugate construction',title:label,before:[board('Previous stage',previous)],after:[board(label,matrix)],formula,why,inspect:s.entries,stage:label,reciprocal:s.reciprocal});
  } else frames.push({group:'Result',title:'Extract inverse',before:[board('Reduced blocks',s.reduction.final,{augmented:s.reduction.augmented})],
    after:[board('Inverse',s.inverse)],formula:'[A\\mid I]\\longrightarrow[I\\mid A^{-1}]',why:'The operations that turn A into I turn I into the inverse.'});
  return frames;
}

export function solutionFrames(kind,s) {
  switch (kind) {
    case 'matrix': return matrixFrames(s);
    case 'rows': return [initial(s.baseline??s.original,s.augmented),...s.steps.slice(0,s.cursor).map(step=>rowFrame(step,'Manual operations'))];
    case 'reduction': return reductionFrames(s);
    case 'determinant': return determinantFrames(s);
    case 'inverse': return inverseFrames(s);
    default: throw new Error('Unknown visualization type.');
  }
}
