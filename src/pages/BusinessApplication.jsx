import { LiveCapture,useRestored } from '../components/CalculationCapture.jsx';
import { useMemo, useState } from 'react';
import { printing, sales, inventory, pesos } from '../applications/business.js';
import { examples, resizeBusiness } from '../data/applicationExamples.js';
import { formatFraction as fmt } from '../math/fractions.js';
import { tex } from '../utils/fractionTex.js';
import { BracketMatrix, SystemResult } from '../components/RrefSummary.jsx';
import RowMatrix from '../components/RowMatrix.jsx';
import '../styles/rowOperations.css';
import MathLine from '../components/MathLine.jsx';
import SolutionPlayer from '../components/SolutionPlayer.jsx';
import { Bars, Entry, ExampleButtons, Explanation, SelectField, Table } from '../components/ApplicationTools.jsx';

const models={printing,gaming:sales,inventory};
const sequence=(min,max)=>Array.from({length:max-min+1},(_,i)=>i+min);
const replace=(list,index,value)=>list.map((old,i)=>i===index?value:old);
const names=(values,base)=>values.map((v,j)=>v.trim() || base+' '+(j+1));
const productTerms=(a,b)=>a.map((v,j)=>tex(v)+'\\cdot '+tex(b[j])).join('+');

function PrintingResult({result:r,products,row}) {
  const {solution:s,verification}=r, type=s.system.type;
  const eq=(line)=>line.slice(0,-1).map((v,j)=>tex(v)+'x_{'+(j+1)+'}').join('+')+'='+tex(line.at(-1));
  return <><section className="panel"><h2>From orders to equations</h2>
    <p>{products.map((v,j)=>'x'+(j+1)+' = '+v).join(' · ')}</p>
    <div className="app-pair"><div><h3>Coefficient matrix A</h3><BracketMatrix matrix={r.a}/></div>
    <div><h3>Augmented matrix [A | b]</h3><RowMatrix label="Customer orders as augmented rows" matrix={r.augmented} augmented source={row}/></div></div>
    {r.augmented.map((line,i)=><div key={i} className={'app-equation '+(i===row?'app-selected':'')}>Order {i+1} → row {i+1}<MathLine>{eq(line)}</MathLine></div>)}</section>
    <section className="panel"><h2>Product prices</h2>
    <SystemResult system={s.system} contradiction={s.final[s.contradiction]?.at(-1)}/>
    {type==='unique'?<><Table title="Verified selling prices" headers={['Product','Exact pesos','Currency display']} rows={products.map((p,i)=>[p,fmt(s.vectors.particular[i]),pesos(s.vectors.particular[i])])}/>
      {s.vectors.particular.some(f=>f.numerator<0n)&&<p role="status">A negative selling price satisfies the equations but is economically unrealistic. Check the entered totals and quantities.</p>}</>:
      <p>{type==='none'?'The orders contradict each other. Check the recorded totals.':'There is insufficient independent information to determine every price. Add a different combination of products.'}</p>}
    {verification.checks&&<details><summary>Verify by substitution</summary>{verification.checks.map((group,k)=><div key={k}><h3>{k?'Free direction '+k+' (zero change in totals)':'Prices substituted in each order'}</h3>
      {group.map(c=><MathLine key={c.row}>{productTerms(r.a[c.row],c.vector)+'='+tex(c.actual)+'='+tex(c.expected)}</MathLine>)}</div>)}</details>}</section>
    <SolutionPlayer kind="reduction" solution={s}/>
    <Explanation formula={'A\\mathbf{x}=\\mathbf{b},\\quad '+eq(r.augmented[row])}><p>One row records one customer order; one column counts one product. Multiplying each quantity by its unknown unit price and adding gives the receipt total. Elimination removes unknowns while preserving the receipts. Changing a total can change the prices or make the receipts inconsistent.</p></Explanation></>;
}

function SalesResult({result:r,products,branches,row,setRow}) {
  const dot=productTerms(r.a[row],r.b.map(v=>v[0]))+'='+r.solution.products[row][0].map(tex).join('+')+'='+tex(r.branch[row]);
  const winners=(labels,indices)=>indices.map(i=>labels[i]).join(', ');
  return <><section className="panel"><h2>Revenue summary</h2><dl className="app-stats">
    {[['Overall revenue',pesos(r.total)],['Highest branch revenue',winners(branches,r.topBranches)],['Most units sold',winners(products,r.bestSellers)],['Highest product revenue',winners(products,r.topProducts)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
    <div className="app-pair"><Bars title="Revenue by branch" labels={branches} values={r.branch} format={pesos} onSelect={setRow} selected={row}/>
    <Bars title="Revenue by product" labels={products} values={r.product} format={pesos}/></div>
    <section className="panel"><h2>Inside a branch total</h2><p>Select a branch in the chart. Its quantity row pairs with the price column.</p>
    <div className="app-pair"><Table title="Quantity matrix Q" selected={row} headers={['Branch',...products]} rows={r.a.map((line,i)=>[branches[i],...line.map(fmt)])}/>
    <div className="app-selected"><h3>Price column p</h3><BracketMatrix matrix={r.b}/></div></div>
    <h3>{branches[row]} · {pesos(r.branch[row])}</h3><MathLine>{dot}</MathLine>
    <Table title="Product totals" headers={['Product','Units sold','Revenue']} rows={products.map((v,j)=>[v,fmt(r.counts[j]),pesos(r.product[j])])}/></section>
    <SolutionPlayer kind="matrix" solution={r.solution}/>
    <Explanation formula={'\\mathbf{r}=Q\\mathbf{p},\\quad r_{'+(row+1)+'}='+dot}><p>Rows are branches; columns are products in the same order as the price vector. Each dot product converts units to pesos. Selling one additional unit increases that branch’s revenue by the product’s price. Revenue is not profit: costs are not deducted.</p></Explanation></>;
}

function InventoryResult({result:r,products,branches,row,col,select}) {
  const a=r.addition.a[row][col], d=r.addition.b[row][col], s=r.subtraction.b[row][col];
  const equation=tex(a)+'+'+tex(d)+'-'+tex(s)+'='+tex(r.final[row][col]);
  const warnings=r.status.flatMap((line,i)=>line.flatMap((status,j)=>status==='In stock'?[]:[branches[i]+' · '+products[j]+': '+status]));
  return <><section className="panel"><h2>Final inventory</h2><Table title="Select a stock level to inspect its calculation" headers={['Branch',...products]}
    rows={r.final.map((line,i)=>[branches[i],...line.map((v,j)=><button className="button stock-cell" aria-pressed={row===i && col===j} onClick={()=>select(i,j)}>
    <strong>{fmt(v)}</strong><small>{r.status[i][j]}</small></button>)])}/>
    <h3>{branches[row]} · {products[col]}</h3><MathLine>{equation}</MathLine><h3>Stock alerts</h3>
    {warnings.length?<ul>{warnings.map((w,i)=><li key={i}>{w}</li>)}</ul>:<p>All stock levels are above the threshold.</p>}</section>
    <div className="app-pair"><Bars title="Net units by branch" labels={branches} values={r.branch}/>
    <Bars title="Net units by product" labels={products} values={r.product}/></div>
    <details className="panel"><summary>Step 1 · Add deliveries</summary><SolutionPlayer kind="matrix" solution={r.addition}/></details>
    <details className="panel"><summary>Step 2 · Subtract sales</summary><SolutionPlayer kind="matrix" solution={r.subtraction}/></details>
    <Explanation formula={'F=I+D-S,\\quad F_{'+(row+1)+','+(col+1)+'}='+equation}><p>Each row is a branch and each column a product. Add deliveries and subtract sales at matching positions. A negative net balance is a shortage, not physical stock. An extra delivery raises just that cell and its branch and product totals. The threshold changes alerts but not the arithmetic.</p></Explanation></>;
}

export default function BusinessApplication({id}) {
  const restored=useRestored(id);
  const [data,setData]=useState(restored?.data??examples[id][0]), [method,setMethod]=useState(restored?.method??'gaussian');
  const inputs=useMemo(()=>({data,method}),[data,method]);
  const [[row,col],setCell]=useState([0,0]);
  const print=id==='printing', stock=id==='inventory';
  const products=names(data.products,'Product'), branches=data.branches?names(data.branches,'Branch'):data.amounts.map((_,i)=>'Order '+(i+1));
  const rows=branches.length, cols=products.length;
  const calculation=useMemo(()=>{
    try { return {result:models[id](data,method)}; } catch(e) { return {error:e.message}; }
  },[id,data,method]);
  function resize(n,m) { setData(resizeBusiness(data,n,m)); setCell([Math.min(row,n-1),Math.min(col,m-1)]); }
  function example(i) { setData(examples[id][i]);setCell([0,0]);setMethod('gaussian'); }
  function edit(key,index,value) {setData({...data,[key]:replace(data[key],index,value)});}
  function input(key,i,label,numeric=false) {return <Entry {...{label,numeric}} value={data[key][i]} onChange={v=>edit(key,i,v)}/>;}
  function grid(key,title) {
    return <Table key={key} title={title} selected={print?row:-1} onSelect={print?i=>setCell([i,0]):undefined}
      headers={[print?'Order':'Branch',...products,...(print?['Receipt total (₱)']:[])]}
      rows={data[key].map((line,i)=>[print?<button className="button" onClick={()=>setCell([i,0])}>{branches[i]}</button>:branches[i],
        ...line.map((v,j)=><Entry numeric label={title+' · '+branches[i]+' · '+products[j]} value={v} onChange={w=>edit(key,i,replace(line,j,w))}/>),
        ...(print?[input('amounts',i,branches[i]+' total',true)]:[])])}/>;
  }
  const {result,error}=calculation;
  return <div className="application"><ExampleButtons reset={()=>example(0)} sample={()=>example(1)}/>
    <section className="panel"><h2>{print?'Customer orders':stock?'Stock ledger':'Sales ledger'}</h2><div className="actions">
    <SelectField label={print?'Number of orders':'Number of branches'} value={rows} options={sequence(print?2:1,10)} onChange={v=>resize(+v,cols)}/>
    <SelectField label="Number of products" value={cols} options={sequence(print?2:1,print?5:10)} onChange={v=>resize(rows,+v)}/>
    {print&&<label className="field">Solution method<select value={method} onChange={e=>setMethod(e.target.value)}><option value="gaussian">Gaussian elimination</option><option value="jordan">Gauss–Jordan elimination</option></select></label>}
    {stock&&<label className="field">Low-stock threshold<Entry numeric label="Low-stock threshold" value={data.threshold} onChange={v=>setData({...data,threshold:v})}/></label>}</div>
    <div className="app-pair"><Table title="Products" headers={['Column','Product name',...(data.prices?['Unit price (₱)']:[])]}
      rows={products.map((_,j)=>[j+1,input('products',j,'Product '+(j+1)+' name'),...(data.prices?[input('prices',j,'Product '+(j+1)+' price',true)]:[])])}/>
    {data.branches&&<Table title="Branches" headers={['Row','Branch name']} rows={branches.map((_,i)=>[i+1,input('branches',i,'Branch '+(i+1)+' name')])}/>}</div>
    {stock?[['initial','Initial inventory'],['deliveries','New deliveries'],['sold','Products sold']].map(([k,t])=>grid(k,t)):grid('units',print?'Customer order quantities':'Units sold')}</section>
    {error?<p className="panel" role="alert">{error} Results will appear when the input is valid.</p>:<>
      {print?<PrintingResult {...{result,products,row}}/>:stock?<InventoryResult {...{result,products,branches,row,col}} select={(i,j)=>setCell([i,j])}/>:
      <SalesResult {...{result,products,branches,row}} setRow={i=>setCell([i,0])}/>}</>}
    <LiveCapture category={id} solution={result} inputs={inputs} restored={restored?.data===data && restored.method===method}/>
    </div>;
}
