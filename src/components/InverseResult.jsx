import { useMemo, useState } from 'react';
import SolutionPlayer from './SolutionPlayer.jsx';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import { CellWork } from './MatrixSolution.jsx';
import { AdjugateWalkthrough, JordanWalkthrough, NamedMatrix } from './InverseWalkthrough.jsx';
import { compareInverses, verifyInverse } from '../math/inverse.js';
import { tex } from '../utils/fractionTex.js';
import { matrixTSV, decimalText } from '../utils/matrixDisplay.js';
import { formatFraction } from '../math/fractions.js';
import { expansionLimit } from '../math/determinant.js';

function Product({ solution, title, decimal }) {
  const [cell,setCell] = useState([0,0]);
  return <div><h3>{title}</h3><div className="row-matrix-scroll"><table className="row-matrix" aria-label={title}><tbody>
    {solution.result.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>
      <button aria-label={title+', row '+(i+1)+', column '+(j+1)} aria-pressed={cell[0]===i && cell[1]===j} onClick={()=>setCell([i,j])}>
        {decimal ? decimalText(v) : formatFraction(v)}</button></td>)}</tr>)}</tbody></table></div>
    <CellWork solution={solution} i={cell[0]} j={cell[1]}/></div>;
}

function Comparison({ comparison, decimal }) {
  const { jordan,adjugate,agree } = comparison;
  return <section className="panel"><h2>Method comparison</h2><p role="status">{agree ?
    (jordan.inverse ? 'Both inverses agree exactly, entry by entry.' : 'Both methods agree: no inverse exists.') : 'The methods disagree.'}</p>
    <div className="step-matrices"><div><h3>Gauss–Jordan</h3><p>Reduce two blocks together; no collection of minors is needed. Row operations: {jordan.reduction.steps.length}.</p>
      <NamedMatrix name="Starting blocks" matrix={jordan.reduction.original} augmented={jordan.reduction.augmented} decimal={decimal}/>
      <NamedMatrix name="Final blocks" matrix={jordan.reduction.final} augmented={jordan.reduction.augmented} decimal={decimal}/>
      {jordan.inverse && <NamedMatrix name="Gauss–Jordan inverse" matrix={jordan.inverse} decimal={decimal}/>}</div>
      <div><h3>Adjugate</h3><p>Cofactors explain the formula, but computing a minor for every entry becomes costly as the matrix grows.</p>
        <MathLine>{'\\det(A)='+tex(adjugate.determinant.value)}</MathLine>
        {adjugate.inverse ? [['Minors',adjugate.minors],['Cofactors',adjugate.cofactors],['Adjugate',adjugate.adjugate],['Adjugate inverse',adjugate.inverse]]
          .map(([name,matrix])=><NamedMatrix key={name} {...{name,matrix,decimal}}/>) : <p>Stop before dividing by zero.</p>}
      </div></div></section>;
}

export default function InverseResult({ solution: s }) {
  const [decimal,setDecimal] = useState(false), [showVerification,setShowVerification] = useState(false);
  const report = useMemo(()=>s.inverse ? verifyInverse(s.original,s.inverse) : null,[s]);
  const [comparison,setComparison] = useState(null), [copy,setCopy] = useState('');
  const jordan = s.method === 'jordan';
  async function copyInverse() {
    try { await navigator.clipboard.writeText(matrixTSV(s.inverse));setCopy('Copied exact inverse.'); }
    catch { setCopy('Select the exact inverse below to copy.'); }
  }
  return <div className="rref-solution"><section className="panel"><h2>Inverse result</h2>
    <dl className="rref-stats">{[['Dimensions',s.size+' × '+s.size],['Determinant',formatFraction(s.determinant.value)],['Rank',s.rank],
      ['Classification',s.inverse?'Nonsingular':'Singular'],['Inverse exists',s.inverse?'Yes':'No'],['Method',jordan?'Gauss–Jordan':'Adjugate'],
      jordan ? ['Row operations',s.reduction.steps.length] : ['Cofactors calculated',s.inverse?s.size*s.size:0],
      ['Identity products',report?(report.verified?'Both verified':'Verification failed'):s.inverse?'Not checked':'Not applicable']]
      .map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <div className="step-matrices"><NamedMatrix name="Original matrix A" matrix={s.original} decimal={decimal}/>
      {s.inverse && <NamedMatrix name="Inverse A⁻¹" matrix={s.inverse} decimal={decimal}/>}</div>
    {s.inverse ? <><MathLine>{'\\det(A^{-1})='+tex(s.inverseDeterminant)+',\\qquad 1/\\det(A)='+tex(s.expectedDeterminant)}</MathLine>
      <p>{s.determinantVerified?'Reciprocal determinant verified exactly.':'Reciprocal determinant check failed.'}</p></> :
      <p>The rows and columns are linearly dependent: rank is less than {s.size}. The left block cannot reduce to identity, and dividing by the determinant would divide by zero.</p>}
    <div className="rref-fields"><label className="field">Display<select value={decimal?'decimal':'fraction'} onChange={e=>setDecimal(e.target.value==='decimal')}>
      <option value="fraction">Fraction</option><option value="decimal">Decimal</option></select></label>
      {s.inverse && <><Button onClick={copyInverse}>Copy inverse</Button><Button aria-expanded={showVerification} onClick={()=>setShowVerification(!showVerification)}>{showVerification?'Hide verification':'Verify inverse'}</Button></>}
      {s.size<=expansionLimit && <Button onClick={()=>setComparison(compareInverses(s))}>Compare methods</Button>}</div>
    {copy && <p role="status">{copy}</p>}{copy.startsWith('Select') && <textarea readOnly aria-label="Exact inverse to copy" value={matrixTSV(s.inverse)}/>}
    </section>
    {report && showVerification && <section className="panel"><h2>Inverse verification</h2><p role="status">{report.verified?'✓ Both products equal the identity matrix.':'The products do not both equal identity.'}</p>
      <p>Select an entry in either product to inspect its exact dot product.</p>
      <div className="step-matrices"><Product title="A × A⁻¹" solution={report.left} decimal={decimal}/><Product title="A⁻¹ × A" solution={report.right} decimal={decimal}/></div></section>}
    <SolutionPlayer kind="inverse" solution={s} verification={report}/>
    {comparison && <Comparison comparison={comparison} decimal={decimal}/>}
    {jordan ? <JordanWalkthrough solution={s} decimal={decimal}/> : <AdjugateWalkthrough solution={s} decimal={decimal}/>}
  </div>;
}
