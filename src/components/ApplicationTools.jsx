import MathLine from './MathLine.jsx';
import { formatFraction } from '../math/fractions.js';

export function SelectField({label,value,options,onChange}) {
  return <label className="field">{label}<select value={value} onChange={e=>onChange(e.target.value)}>
    {options.map(o=><option key={o} value={o}>{o}</option>)}</select></label>;
}
export function Entry({label,value,onChange,numeric=false}) {
  return <input aria-label={label} value={value} maxLength={numeric?18:40} onChange={e=>onChange(e.target.value)} />;
}
export function ExampleButtons({reset,sample}) {
  return <div className="actions"><button className="button" onClick={reset}>Reset Example</button>
    <button className="button" onClick={sample}>Load Sample Data</button></div>;
}
export function Explanation({formula,children}) {
  return <details className="panel app-explanation"><summary>How Linear Algebra Is Used</summary>
    <div><MathLine>{formula}</MathLine>{children}</div></details>;
}
export function Table({title,headers,rows,selected=-1,onSelect}) {
  return <div className="app-scroll"><table className="app-table"><caption>{title}</caption>
    <thead><tr>{headers.map((h,j)=><th scope="col" key={j}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row,i)=><tr key={i} className={selected===i?'app-selected':''} onFocus={()=>onSelect?.(i)}>
      {row.map((c,j)=>j===0?<th scope="row" key={j}>{c}</th>:<td key={j}>{c}</td>)}</tr>)}</tbody>
  </table></div>;
}
export function Bars({title,labels,values,format=formatFraction,onSelect,selected}) {
  const numbers=values.map(v=>Number(v.numerator)/Number(v.denominator));
  const peak=Math.max(1,...numbers.map(Math.abs));
  return <section className="panel"><h2>{title}</h2><ul className="app-bars">{labels.map((label,i)=>{
    const content=<><span>{label}</span><strong>{format(values[i])}</strong><span aria-hidden="true" className="app-track">
      <i style={{width:Math.abs(numbers[i])/peak*100+'%',background:numbers[i]<0?'var(--error)':undefined}}/></span></>;
    return <li key={i}>{onSelect?<button className="bar-item" aria-pressed={selected===i} onClick={()=>onSelect(i)}>{content}</button>:
      <div className="bar-item">{content}</div>}</li>;
  })}</ul></section>;
}
