import { useState } from 'react';
import MathLine from './MathLine.jsx';
import StepControls from './StepControls.jsx';
import { BracketMatrix } from './RrefSummary.jsx';
import { operand, tex } from '../utils/fractionTex.js';
import { decimalText } from '../utils/matrixDisplay.js';
import { cofactorSign } from '../math/cofactorExpansion.js';

export function MarkedMatrix({ matrix, decimal, row, col, permutation, onSelect }) {
  return <div className="row-matrix-scroll"><table className="row-matrix det-marked" aria-label="Highlighted matrix"><tbody>
    {matrix.map((line,i)=><tr key={i}>{line.map((v,j)=>{
      const selected = permutation ? permutation[i] === j : i === row && j === col;
      const removed = !permutation && (i === row || j === col);
      const number = <MathLine>{decimal ? decimalText(v).replace('≈ ','\\approx ') : tex(v)}</MathLine>;
      return <td key={j} data-selected={selected} data-removed={removed}
        aria-label={'Row '+(i+1)+', column '+(j+1)+(selected?', selected':removed?', deleted':'')+': '+tex(v)}>
        {onSelect ? <button aria-label={'Select entry '+(i+1)+', '+(j+1)} aria-pressed={selected}
          onClick={()=>onSelect(i,j)}>{number}</button> : number}</td>;
    })}</tr>)}</tbody></table></div>;
}

function BaseCase({ node }) {
  if (node.matrix.length === 1) return <MathLine>{'\\det([a])=a=' + tex(node.value)}</MathLine>;
  const [[a,b],[c,d]] = node.matrix;
  return <MathLine>{'ad-bc=' + operand(a)+'\\cdot '+operand(d)+'-'+operand(b)+'\\cdot '+operand(c)+'='+tex(node.value)}</MathLine>;
}

function CofactorTerm({ node, term, decimal }) {
  const [open,setOpen] = useState(false);
  const { row,col,entry,sign,minor,child,contribution } = term;
  return <article className="rref-step"><h4>Delete row {row+1} and column {col+1}</h4>
    <div className="step-matrices"><div><MarkedMatrix matrix={node.matrix} {...{row,col,decimal}} /></div>
      <div><strong>Remaining minor</strong><BracketMatrix matrix={minor} decimal={decimal}/></div></div>
    <MathLine>{'a_{'+(row+1)+','+(col+1)+'}='+tex(entry)+',\\qquad (-1)^{'+(row+1)+'+'+(col+1)+'}='+sign}</MathLine>
    {child ? <><MathLine>{'\\det(M)='+tex(child.value)+',\\qquad ('+sign+')\\cdot '+operand(entry)+'\\cdot '+operand(child.value)+'='+tex(contribution)}</MathLine>
      <details onToggle={e=>setOpen(e.currentTarget.open)}><summary>Expand this minor</summary>
        {open && <CofactorWork node={child} decimal={decimal}/>}</details></> :
      <p>The selected coefficient is zero. Its contribution is zero regardless of the minor, so no recursive calculation is needed.</p>}
  </article>;
}

export function CofactorWork({ node, decimal }) {
  const [cursor,setCursor] = useState(1), [all,setAll] = useState(false);
  if (!node.terms.length) return <BaseCase node={node}/>;
  const pattern = node.matrix.map((row,i)=>row.map((_,j)=>cofactorSign(i,j)>0?'+':'-').join('&')).join('\\\\');
  return <div><p>Expand along {node.line.axis} {node.line.index+1}. The cofactor signs alternate:</p>
    <MathLine>{'\\begin{bmatrix}'+pattern+'\\end{bmatrix}'}</MathLine>
    <p aria-live="polite">Term {cursor} of {node.terms.length}</p>
    <StepControls cursor={cursor} total={node.terms.length} start={1} all={all} onAll={setAll} onStep={n=>{setCursor(n);setAll(false);}}
      onRestart={()=>{setCursor(1);setAll(false);}} />
    {(all ? node.terms : [node.terms[cursor-1]]).map(term=><CofactorTerm key={term.row+':'+term.col} node={node} term={term} decimal={decimal}/>)}
    <MathLine>{'\\text{Sum}='+node.terms.map(t=>operand(t.contribution)).join('+')+'='+tex(node.value)}</MathLine>
  </div>;
}

const pageSize = 10;
export function PermutationWork({ solution: s, decimal }) {
  const [hideZero,setHideZero] = useState(false), [all,setAll] = useState(false), [cursor,setCursor] = useState(1);
  const terms = hideZero ? s.terms.filter(t=>t.product.numerator !== 0n) : s.terms;
  const selected = terms[cursor-1], offset = Math.floor((cursor-1)/pageSize)*pageSize;
  const visible = all ? terms : terms.slice(offset,offset+pageSize);
  function restart() {setCursor(1);setAll(false);setHideZero(false);}
  return <section className="panel"><h2>Signed permutations</h2>
    <MathLine>{'\\det(A)=\\sum_{\\sigma}\\operatorname{sgn}(\\sigma)\\prod_i a_{i,\\sigma(i)},\\qquad '+s.size+'!='+s.terms.length}</MathLine>
    <label><input type="checkbox" checked={hideZero} onChange={e=>{setHideZero(e.target.checked);setCursor(1);}}/> Hide zero-product permutations</label>
    <p aria-live="polite">{selected ? 'Term '+cursor+' of '+terms.length : 'All permutations have zero product.'}</p>
    <StepControls cursor={cursor} total={terms.length} start={1} all={all} onStep={setCursor} onAll={setAll} onRestart={restart} />
    {visible.length>0 && <div className="row-matrix-scroll"><table className="row-matrix"><caption>Permutation contributions</caption>
      <thead><tr>{['No.','Columns','Selected entries','Inversions','Sign','Product','Signed term'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{visible.map((t,i)=><tr key={t.number}><td><button aria-label={'Select permutation '+t.number} aria-pressed={selected===t}
        onClick={()=>setCursor((all?0:offset)+i+1)}>{t.number}</button></td><td>{t.columns.map(c=>c+1).join(', ')}</td>
        <td><MathLine>{t.entries.map(operand).join('\\cdot ')}</MathLine></td><td>{t.inversions.length}</td><td>{t.sign>0?'+':'−'}</td>
        <td><MathLine>{tex(t.product)}</MathLine></td><td><MathLine>{tex(t.contribution)}</MathLine></td></tr>)}</tbody></table></div>}
    {!all && terms.length>pageSize && <div className="actions"><button className="button" disabled={!offset} onClick={()=>setCursor(offset-pageSize+1)}>Previous page</button>
      <button className="button" disabled={offset+pageSize>=terms.length} onClick={()=>setCursor(offset+pageSize+1)}>Next page</button></div>}
    {selected && <><h3>Permutation {selected.number}</h3><MarkedMatrix matrix={s.original} permutation={selected.columns} decimal={decimal}/>
      <p>Inverted positions (i, j), where the earlier column exceeds the later column: {selected.inversions.map(([i,j])=>'('+(i+1)+', '+(j+1)+')').join(', ') || 'none'}.</p>
      <MathLine>{'(-1)^{'+selected.inversions.length+'}\\cdot '+selected.entries.map(operand).join('\\cdot ')+'='+tex(selected.contribution)}</MathLine></>}
    <MathLine>{'\\sum_{\\sigma}\\text{signed contribution}='+tex(s.value)}</MathLine>
  </section>;
}
