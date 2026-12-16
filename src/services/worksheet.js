import { solutionFrames } from '../utils/solutionFrames.js';
import { fraction, formatFraction } from '../math/fractions.js';
import { tex } from '../utils/fractionTex.js';
import { decimalText } from '../utils/matrixDisplay.js';
import { variable, affineTex, equationTex, verificationLines } from '../utils/systemNotation.js';
import { solutionVectors, verifySolution, solveLinearSystem } from '../math/linearSystemSolver.js';
import { verifyInverse } from '../math/inverse.js';
import { currentMatrix } from '../utils/rowSession.js';
import { matrixForms } from '../math/matrixForms.js';
const scenarioDescriptions={
  printing:'Find unit selling prices that satisfy every customer receipt.',
  gaming:'Compute branch revenue by multiplying quantities sold by unit prices.',
  inventory:'Reconcile opening stock plus deliveries minus sales; negative balances are shortages.'
};
import { pesos } from '../applications/business.js';
import { statistics } from '../practice/session.js';
import { scoreFor,restorePath } from '../practice/answerValidator.js';
import { materialize } from '../practice/problemGenerator.js';

export const defaults={format:'Complete Solution',number:'Exact Fractions',notation:'Standard Row Notation',orientation:'A4 Portrait',
  problem:true,formulas:true,steps:true,elements:true,explanations:true,answer:true,verification:true,notes:true,
  pageNumbers:true,color:true,zero:true,compare:false};
export function numberTex(v,mode){
  const exact=tex(v), decimal=decimalText(v).replace('≈ ','\\approx ');
  if(mode==='Exact Fractions'||v.denominator===1n)return exact;
  if(mode==='Decimal Approximation')return decimal;
  return exact+(decimal.startsWith('\\approx')?'':'=')+decimal;
}
export function mathFormat(line,mode){
  if(mode==='Exact Fractions')return line;
  let approximate=false;
  const decimal=line.replace(/(-?)\\frac\{(\d+)\}\{(\d+)\}/g,(_,sign,n,d)=>{
    const value=decimalText(fraction(BigInt(sign+n),BigInt(d)));
    approximate ||= value.startsWith('≈ ');
    return value.replace('≈ ','');
  });
  return approximate?decimal.replaceAll('=','\\approx '):decimal;
}
const bm=(label,matrix,augmented=false)=>({label,matrix,augmented});
const indices=cols=>cols.map(i=>i+1).join(', ')||'none';
function summarySystem(s){
  if(!s.system)return [];
  const system=s.system;
  if(system.type==='none'){
    const row=s.final.find(r=>r.slice(0,-1).every(v=>!v.numerator)&&r.at(-1).numerator);
    return ['0='+tex(row.at(-1))+'\\quad\\text{(no solution)}'];
  }
  const {particular,directions}=s.vectors??solutionVectors(system);
  return particular.map((v,i)=>variable(i)+'='+affineTex([v,...directions.map(d=>d[i])]));
}

export function buildWorksheet(record,options={}) {
  const o={...defaults,...options}, blocks=[];
  const finalOnly=o.format==='Final Answer Only', full=o.format==='Complete Solution';
  const add=(title,content={})=>blocks.push({title,...content});
  const problem=(...args)=>{if(!finalOnly&&o.problem)add(...args);};
  const step=(...args)=>{if(!finalOnly&&o.steps)add(...args);};
  const final=(title,content)=>{if(o.answer)add(title,{...content,boxed:true});};
  const check=(...args)=>{if(!finalOnly&&o.verification)add(...args);};
  function frames(kind,s){
    if(finalOnly||!o.steps)return;
    const all=solutionFrames(kind,s);
    let operationNumber=0;
    for(const f of all){
      if(f.group==='Start'||(f.zero&&!o.zero&&s.method==='permutation'))continue;
      if(kind==='reduction' && !f.type && f.group!=='Back substitution')continue;
      if(kind==='determinant' && s.method==='elimination' && !f.type && !['Diagonal product','Result'].includes(f.group))continue;
      if(!full && !f.type && kind==='matrix' && f.title.includes(' · pair ') && !f.result?.startsWith('C_'))continue;
      const formula=o.notation==='Elementary Operation Notation'&&f.elementary?f.elementary:f.formula;
      if(kind==='inverse'&&s.reduction&&!f.type&&f.group!=='Result')continue;
      const math=[...(full&&o.elements?f.details??[]:[]),...(f.result?[f.result]:[])].filter(line=>line!==formula);
      if(kind==='inverse'&&s.entries&&f.stage==='Minors'&&full&&o.elements){
        s.entries.forEach((row,i)=>row.forEach((entry,j)=>step('Minor '+(i+1)+', '+(j+1),{
          matrices:entry.minor?.length?[bm('Delete row '+(i+1)+' and column '+(j+1),entry.minor)]:[],
          math:['M_{'+(i+1)+','+(j+1)+'}='+tex(entry.value),'C_{'+(i+1)+','+(j+1)+'}='+tex(entry.cofactor)]})));
      }
      const title=f.type?'Step '+(++operationNumber)+' · '+f.group+' · '+f.title:f.group+' · '+f.title;
      step(title,{lead:formula, math:[...new Set(math)],text:o.explanations&&full?[f.why]:[],
        matrices:kind==='matrix'?[]:f.after?.map(m=>bm(m.label,m.matrix,m.augmented))??[]});
    }
  }
  function basic(kind,s){
    const original=s.original??s.a;
    const model={matrix:{Addition:'C=A+B',Subtraction:'C=A-B',Multiplication:'C=AB',Transpose:'C=A^T','Scalar multiplication':'C=kA'}[s.operation],
      rows:'A\\longrightarrow E A',reduction:'A\\mathbf{x}=\\mathbf b',inverse:'AA^{-1}=I',determinant:'\\det(A)'}[kind];
    problem('Original problem',{matrices:[bm(s.augmented?'Original augmented matrix':'Matrix A',original,s.augmented),...(s.b?[bm('Matrix B',s.b)]:[]),
      ...(kind==='inverse'&&s.identity?[bm('Identity matrix',s.identity)]:[])],
      math:[...(s.system?s.original.map(equationTex):[]),...(s.scalar&&s.operation==='Scalar multiplication'?['k='+tex(s.scalar)]:[])]});
    if(o.formulas&&!finalOnly)add('Mathematical model',{math:[kind==='reduction'&&!s.system?'A\\longrightarrow\\operatorname{RREF}(A)':model]});
    if(kind==='inverse'&&s.reduction)problem('Starting augmented matrix',{matrices:[bm('[A | I]',s.reduction.original,s.reduction.augmented)]});
    if(kind==='rows'&&s.baseline)problem('Working baseline after clearing earlier steps',{matrices:[bm('Session baseline',s.baseline,s.augmented)]});
    if(kind==='determinant'&&s.line)problem('Expansion line',{text:[s.line.axis+' '+(s.line.index+1)],math:['C_{ij}=(-1)^{i+j}M_{ij}']});
    if(kind==='determinant'&&s.method==='permutation'){
      const terms=s.terms.filter(t=>o.zero||t.contribution.numerator);
      step('Signed permutations',{table:{headers:['Permutation','Inversions','Sign','Selected entries','Signed term'],rows:terms.map(t=>[
        t.columns.map(c=>c+1).join(', '),String(t.inversions.length),String(t.sign),t.entries.map(formatFraction).join(' × '),formatFraction(t.contribution)])}});
      step('Sum of signed contributions',{math:['\\sum_{\\sigma}\\operatorname{sgn}(\\sigma)\\prod_i a_{i,\\sigma(i)}='+tex(s.value)]});
    }else frames(kind,s);
    if(kind==='matrix')final('Final answer',{matrices:[bm('Result C',s.result)]});
    if(kind==='rows'){
      const m=currentMatrix(s), form=matrixForms(m,s.augmented).full;
      final('Final matrix',{matrices:[bm('After '+s.cursor+' operations',m,s.augmented)],text:[form.rref?'Reduced row echelon form':form.ref?'Row echelon form':'Not in row echelon form']});
    }
    if(kind==='reduction'){
      const form=s.method==='gaussian'?'REF':'RREF';
      final('Final '+form,{matrices:[bm(form,s.final,s.augmented)],text:['Rank: '+s.rank+' · Pivot columns: '+indices(s.pivotColumns),
        ...(s.system?['Solution: '+({unique:'unique',none:'inconsistent',infinite:'infinitely many solutions'}[s.system.type]),
          ...(s.system.freeVariables?['Free variables (columns): '+indices(s.system.freeVariables)]:[])]:[])],math:summarySystem(s)});
      if(s.system&&o.verification&&!finalOnly){
        const verified=verifySolution({...s,vectors:s.system.type==='none'?null:s.vectors??solutionVectors(s.system),
          contradiction:s.system.type==='none'?s.pivots.find(p=>p.col===s.system.variables).row:null});
        if(verified.checks)verified.checks.forEach((group,k)=>check(k?'Verification · homogeneous direction '+k:'Verification · substitution',
          {math:group.map(c=>verificationLines(s.original[c.row],c)[0])}));
        else check('Contradiction verified',{matrices:[bm('Impossible equation',[verified.contradiction],true)]});
      }
    }
    if(kind==='determinant')final('Final determinant',{math:['\\det(A)='+tex(s.value)],text:s.method==='elimination'?['Row interchanges: '+s.swaps+' · Sign: '+s.sign]:[]});
    if(kind==='inverse'){

      final('Final inverse',{matrices:s.inverse?[bm('Inverse matrix',s.inverse)]:[],math:['\\det(A)='+tex(s.determinant.value)],
        text:[s.inverse?'The determinant is nonzero.':'Singular: the determinant is zero, so no inverse exists.']});
      if(s.inverse&&o.verification&&!finalOnly){const v=verifyInverse(s.original,s.inverse);
        check('Verification · both products',{matrices:[bm('A × inverse',v.left.result),bm('Inverse × A',v.right.result)],text:['Both products are identity: '+(v.verified?'yes':'no')]});}
    }
  }
  const {category,solution:s,inputs={}}=record;
  const data=inputs.data;
  if(category==='practice'){
    if(!Number.isFinite(s.ended)||s.questions.some(q=>q.status==='open'))throw Error('Submit the session before exporting answers.');
    const stats=statistics([s]);
    add('Session summary',{text:[s.config.mode+' · '+s.config.level,stats.points+' / '+stats.max+' points · '+stats.correct+' correct · '+stats.unanswered+' unanswered',
      'Submission accuracy: '+(stats.accuracy??0)+'% · Hints: '+stats.hints+' · Best streak: '+stats.best,
      'Incorrect at finish: '+stats.incorrect+' · Incorrect submissions: '+stats.wrongSubmissions+' · Revealed: '+stats.revealed,
      'Elapsed time: '+Math.round((s.ended-s.started)/1000)+' seconds']});
    s.questions.forEach((q,i)=>{
      const p=materialize(q.spec),score=scoreFor(q),d=q.submitted?.draft??q.draft;
      add('Question '+(i+1)+' · '+p.topic,{text:[p.prompt,'Status: '+q.status+' · Base '+score.base+' − hints '+score.hints+' − mistakes '+score.mistakes+' = '+score.earned+' points',
        'Submitted answer: '+(!q.submitted?'Not submitted':[d.classification,d.singular?'No inverse':null,d.number,...Object.entries(d.cells??{}).map(([k,v])=>k+' = '+v)].filter(Boolean).join('; ')||'See operation path')],
        math:p.notes,matrices:q.submitted&&q.path?.operations?.length?[bm('Student operation path result',currentMatrix(restorePath(p,q.submitted.path??q.path)))]:[]});
      basic(p.kind,p.solution);
    });
  }else if(category==='geometry'){
    problem('Polygon in a graphics editor',{text:['Move each vertex in the entered order using column vectors.'],matrices:[bm('Original vertices (x, y)',s.original)]});
    if(o.formulas&&!finalOnly)add('Composition',{math:['P\\prime=T_n\\cdots T_1 P']});
    s.steps.forEach((t,i)=>step((i+1)+'. '+t.type,{matrices:[bm('Transformation',t.matrix),bm('Intermediate coordinates',t.points)]}));
    final('Transformed polygon',{matrices:[bm('Combined matrix',s.combined),bm('Final coordinates',s.final)],diagram:{original:s.original,final:s.final},
      text:[s.steps.some(t=>t.approximate)?'Trigonometric coefficients were rounded to 12 decimal places.':'The listed coordinates are exact.']});
  }else if(data){
    const names=data.products.map((v,i)=>v||'Product '+(i+1)),branches=data.branches?.map((v,i)=>v||'Branch '+(i+1));
    problem('Business scenario',{text:[scenarioDescriptions[category],'Columns: '+names.join(' · '),branches?'Rows: '+branches.join(' · '):'Rows correspond to customer receipts.']});
    if(category==='printing'){
      basic('reduction',s.solution);
      if(s.solution.system.type==='unique')final('Selling prices',{table:{headers:['Product','Exact pesos','Selling price'],rows:names.map((p,i)=>[p,formatFraction(s.solution.vectors.particular[i]),pesos(s.solution.vectors.particular[i])])}});
    }else if(category==='gaming'){
      basic('matrix',s.solution);
      final('Sales summary',{text:['Overall revenue: '+pesos(s.total),'Highest branch revenue: '+s.topBranches.map(i=>branches[i]).join(', '),
        'Best sellers by units: '+s.bestSellers.map(i=>names[i]).join(', '),'Top product revenue: '+s.topProducts.map(i=>names[i]).join(', ')],
        bars:branches.map((label,i)=>[label,s.branch[i],pesos(s.branch[i])]),table:{headers:['Product','Quantity sold','Revenue'],rows:names.map((v,i)=>[v,formatFraction(s.counts[i]),pesos(s.product[i])])}});
    }else{
      basic('matrix',s.addition);basic('matrix',s.subtraction);
      final('Stock balances',{matrices:[bm('Final stock',s.final)],bars:branches.map((v,i)=>[v,s.branch[i],formatFraction(s.branch[i])]),
        text:['Low-stock threshold: '+data.threshold,...s.status.flatMap((row,i)=>row.flatMap((v,j)=>v==='In stock'?[]:[branches[i]+' · '+names[j]+': '+v]))],
        table:{headers:['Product','Net units'],rows:names.map((v,i)=>[v,formatFraction(s.product[i])])}});
    }
  }else{
    const kind=({system:'reduction',rref:'reduction'})[category]??category;
    basic(kind,s);
    if(category==='system'&&o.compare){const method=s.method==='gaussian'?'jordan':'gaussian';add('Alternate method: '+method);basic(kind,solveLinearSystem(s.original,method));}
  }
  if(o.notes&&record.notes)add('Personal notes',{text:[record.notes]});
  if(!blocks.length)throw Error('Select at least one export section.');
  return blocks;
}
