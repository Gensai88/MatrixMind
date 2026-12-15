import { useState } from 'react';
import SolutionPlayer from './SolutionPlayer.jsx';
import Button from './Button.jsx';
import MathLine from './MathLine.jsx';
import { BracketMatrix, SystemResult } from './RrefSummary.jsx';
import SystemWalkthrough from './SystemWalkthrough.jsx';
import { compareMethods, verifySolution } from '../math/linearSystemSolver.js';
import { answerText, columnVector, equationTex, parameter, verificationLines } from '../utils/systemNotation.js';
import { tex } from '../utils/fractionTex.js';

function Answer({ solution: s, decimal }) {
  const directions = s.vectors?.directions;
  return <><SystemResult system={s.system} decimal={decimal} contradiction={s.final[s.contradiction]?.at(-1)} />
    {directions?.length > 0 && <div><h4>General solution · {directions.length} free {directions.length === 1 ? 'variable' : 'variables'}</h4>
      <MathLine>{'\\mathbf{x}=' + columnVector(s.vectors.particular) + directions.map((v,i) =>
        '+' + parameter(i,directions.length) + columnVector(v)).join('')}</MathLine></div>}</>;
}
function Verification({ solution, report }) {
  if (report.contradiction) return <div><h3>Contradictory row {solution.contradiction+1}</h3>
    <BracketMatrix matrix={[report.contradiction]} augmented />
    <MathLine>{'0=' + tex(report.contradiction.at(-1))}</MathLine>
    <p>All variable coefficients are zero, but the constant is nonzero. No assignment satisfies this row.</p></div>;
  return <div><h3>Substitution in the original equations</h3>
    {report.checks.length > 1 && <p>The particular point must satisfy Ax = b. Each direction must satisfy Av = 0, so adding any real multiple of it preserves b.</p>}
    {report.checks.map((group,i) => <div key={i}><h4>{i ? 'Direction '+i+' · homogeneous check' : 'Particular solution · original RHS'}</h4>
      {group.map(check => <details key={check.row}><summary className={check.valid ? 'system-pass' : 'input-error'}>
        {check.valid ? '✓ Verified' : '✗ Failed'} · Equation {check.row+1}</summary>
        {verificationLines(solution.original[check.row],check).map((line,j) => <MathLine key={j}>{line}</MathLine>)}
      </details>)}</div>)}</div>;
}
const methodNames = { gaussian:'Gaussian elimination', jordan:'Gauss–Jordan elimination' };
function Comparison({ comparison, decimal }) {
  return <section className="panel"><h2>Method comparison</h2><p role="status">{comparison.equivalent ?
    'Equivalent solution sets (checked with exact arithmetic).' : 'The computed solution sets differ.'}</p>
    <div className="step-matrices">{['gaussian','jordan'].map(method => {
      const s = comparison[method], forward = method === 'gaussian';
      return <div className="system-method" key={method}><h3>{methodNames[method]}</h3>
        <p>{forward ? 'REF · Eliminate below; solve upward.' : 'RREF · Clear above and below; read the solution directly.'}</p>
        <BracketMatrix matrix={s.final} augmented decimal={decimal} />
        <p>{s.steps.length} row operations: {s.counts.swap} swaps, {s.counts.scale} scales, {s.counts.replace} replacements.
          {' '}{s.backSteps.length} back substitution steps.</p><Answer solution={s} decimal={decimal} />
      </div>;
    })}</div><p>These are counts of displayed operations on this input, not a timing benchmark.</p></section>;
}
export default function SystemSolution({ solution: s }) {
  const [decimal,setDecimal] = useState(false), [notation,setNotation] = useState('standard');
  const [report,setReport] = useState(null), [comparison,setComparison] = useState(null), [copy,setCopy] = useState('');
  async function copyAnswer() {
    try { await navigator.clipboard.writeText(answerText(s)); setCopy('Copied exact answer.'); }
    catch { setCopy('Select the exact answer below to copy it.'); }
  }
  return <div className="rref-solution system-output"><section className="panel">
    <h2>{methodNames[s.method]} · Solution</h2>
    <div className="rref-fields"><label className="field">Display<select value={decimal?'decimal':'fraction'} onChange={e=>setDecimal(e.target.value==='decimal')}>
      <option value="fraction">Fraction</option><option value="decimal">Decimal</option></select></label>
      <label className="field">Notation<select value={notation} onChange={e=>setNotation(e.target.value)}>
        <option value="standard">Standard</option><option value="elementary">Elementary</option></select></label></div>
    <div className="step-matrices"><div><h3>Original equations</h3>{s.original.map((row,i)=><MathLine key={i}>{equationTex(row)}</MathLine>)}</div>
      <div><h3>{s.method==='gaussian' ? 'Row echelon form (REF)' : 'Reduced row echelon form (RREF)'}</h3>
        <BracketMatrix matrix={s.final} augmented decimal={decimal} /></div></div>
    <Answer solution={s} decimal={decimal} />
    <div className="actions"><Button onClick={copyAnswer}>Copy answer</Button><Button onClick={()=>setReport(verifySolution(s))}>Verify solution</Button>
      <Button onClick={()=>setComparison(compareMethods(s))}>Compare methods</Button></div>
    {copy && <p role="status">{copy}</p>}{copy.startsWith('Select') && <textarea aria-label="Exact answer" readOnly value={answerText(s)} />}
    {report && <Verification solution={s} report={report} />}</section>
    {comparison && <Comparison comparison={comparison} decimal={decimal} />}
    <SolutionPlayer kind="reduction" solution={s}/>
    <SystemWalkthrough solution={s} decimal={decimal} notation={notation} />
  </div>;
}
