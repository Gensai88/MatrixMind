import katex from 'katex';
import { numberTex, mathFormat } from './worksheet.js';
import { formatFraction } from '../math/fractions.js';
import { numeric } from '../applications/geometry.js';

export const sheetCss = '.mm-sheet{box-sizing:border-box;font:14px/1.45 Arial,sans-serif;color:#111;background:white;text-align:left}.mm-sheet *{box-sizing:border-box}.mm-sheet h3{font:bold 16px/1.35 Arial;color:#172743;margin:0}.mm-unit{padding:5px 3px;overflow-wrap:anywhere}.mm-unit p{margin:3px 0;white-space:pre-wrap}.mm-final{border-inline:1px solid #7252a8;border-left-width:3px;background:#f6f4fa;padding-left:9px}.mm-final:first-child{border-top:1px solid #7252a8}.mm-final:last-child{border-bottom:1px solid #7252a8}.mm-sheet .mm-math{padding:3px 0;color:#111}.mm-sheet .katex{font-size:1.05em}.mm-sheet table{border-collapse:collapse;width:100%;font-size:13px}.mm-sheet th,.mm-sheet td{border:1px solid #c7ced8;padding:4px;text-align:left;overflow-wrap:anywhere}.mm-sheet th{background:#eef1f5}.mm-sheet table.mm-array{width:max-content;border-collapse:collapse;margin:3px 0}.mm-sheet .mm-array td{border:0;padding:2px 5px;text-align:right}.mm-sheet .mm-array .mm-math{padding:0}.mm-sheet .mm-array td.mm-rhs{border-left:1px solid currentColor}.mm-sheet .mm-array :is(td.mm-left,td.mm-right){width:4px;padding:0}.mm-sheet .mm-array td.mm-left{border-left:1.5px solid currentColor}.mm-sheet .mm-array td.mm-right{border-right:1.5px solid currentColor}.mm-sheet .mm-array tr:first-child :is(.mm-left,.mm-right){border-top:1.5px solid currentColor}.mm-sheet .mm-array tr:last-child :is(.mm-left,.mm-right){border-bottom:1.5px solid currentColor}.mm-sheet .mm-label{font-size:12px;color:#384353}.mm-sheet canvas{max-width:100%}.mm-sheet.monochrome *{color:#111!important;border-color:#555!important}.mm-sheet.monochrome .mm-final{background:#f4f4f4}.mm-sheet .mm-bar{height:7px;background:#7957aa}.mm-sheet.monochrome .mm-bar{background:#444}';
const element=(doc,tag,text,cls)=>{const node=doc.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;};
function typeset(doc,source){
  const el=element(doc,'div',null,'mm-math');
  katex.render(source,el,{output:'html',throwOnError:false,trust:false});return el;
}
function graph(doc,d,gray){
  const canvas=doc.createElement('canvas');canvas.width=960;canvas.height=440;canvas.style.width='480px';
  const ctx=canvas.getContext('2d'), points=[...d.original,...d.final].map(p=>p.map(numeric));
  const lowX=Math.min(0,...points.map(p=>p[0])),highX=Math.max(0,...points.map(p=>p[0]));
  const lowY=Math.min(0,...points.map(p=>p[1])),highY=Math.max(0,...points.map(p=>p[1]));
  const scale=Math.min(820/Math.max(1,highX-lowX),330/Math.max(1,highY-lowY));
  const X=x=>480+(x-(lowX+highX)/2)*scale,Y=y=>220-(y-(lowY+highY)/2)*scale;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,960,440);ctx.strokeStyle='#667';ctx.beginPath();ctx.moveTo(X(0),0);ctx.lineTo(X(0),440);ctx.moveTo(0,Y(0));ctx.lineTo(960,Y(0));ctx.stroke();
  const tick=2**Math.ceil(Math.log2(65/scale));
  ctx.strokeStyle='#ddd';ctx.lineWidth=1;
  for(let x=Math.ceil(lowX/tick)*tick;x<=highX;x+=tick){ctx.beginPath();ctx.moveTo(X(x),0);ctx.lineTo(X(x),440);ctx.stroke();}
  for(let y=Math.ceil(lowY/tick)*tick;y<=highY;y+=tick){ctx.beginPath();ctx.moveTo(0,Y(y));ctx.lineTo(960,Y(y));ctx.stroke();}
  ctx.fillStyle='#172743';ctx.font='18px Arial';ctx.fillText('x',938,Y(0)-5);ctx.fillText('y',X(0)+5,20);ctx.fillText('0',X(0)+4,Y(0)+18);
  for(const [index,poly] of [d.original,d.final].entries()){
    ctx.strokeStyle=index?(gray?'#111':'#6645a3'):'#889';ctx.lineWidth=3;ctx.setLineDash(index?[]:[8,5]);ctx.beginPath();
    poly.forEach(([x,y],i)=>{const p=[X(numeric(x)),Y(numeric(y))];if(i)ctx.lineTo(...p);else ctx.moveTo(...p);});
    ctx.closePath();ctx.stroke();
    if(index)poly.forEach(([x,y],i)=>ctx.fillText(String.fromCharCode(65+i),X(numeric(x))+5,Y(numeric(y))-5));
  }
  canvas.setAttribute('aria-label','Original polygon dashed; transformed polygon solid');return canvas;
}
function linearNotation(doc,formula){
  const tmp=doc.createElement('div');katex.render(formula,tmp,{output:'mathml',throwOnError:false});
  function read(node){
    if(node.nodeType===3)return node.textContent;
    if(node.localName==='annotation')return '';
    const values=Array.from(node.childNodes,read);
    if(node.localName==='mfrac')return '('+values[0]+')/('+values[1]+')';
    if(node.localName==='msup')return values[0]+'^('+values[1]+')';
    if(node.localName==='msub')return values[0]+'_('+values[1]+')';
    return values.join('');
  }
  return read(tmp);
}
// Stretched KaTeX delimiters can lose pieces in a raster canvas. Draw continuous
// bracket edges with table cells, and use KaTeX for each mathematical entry.
function matrixTable(doc,m,split,start,end,mode,cache){
  const wrap=element(doc,'div'),table=element(doc,'table',null,'mm-array');
  m.forEach(row=>{
    const tr=table.insertRow();tr.insertCell().className='mm-left';
    for(let j=start;j<end;j++){
      const td=tr.insertCell();if(j===split)td.className='mm-rhs';
      const key=numberTex(row[j],mode);
      if(!cache.has(key))cache.set(key,typeset(doc,key));
      td.append(cache.get(key).cloneNode(true));
    }
    tr.insertCell().className='mm-right';
  });
  wrap.append(table);return wrap;
}

// Each yielded unit is measured in the target document. Pair a section heading
// with its first content, keep a whole matrix together and split wide matrices by column.
export function renderUnits(root,blocks,o) {
  const doc=root.ownerDocument, units=[],mathCache=new Map();
  for(const b of blocks){
    const group=element(doc,'div');root.append(group);
    let heading=true;
    const unit=(node)=>{
      const el=element(doc,'div',null,'mm-unit'+(b.boxed?' mm-final':''));
      if(heading){el.append(element(doc,'h3',b.title));heading=false;}
      if(node)el.append(node);group.append(el);return el;
    };
    const mathLine=formula=>{
      const el=unit(typeset(doc,formula));
      const math=el.querySelector('.katex-html');
      if(math && math.getBoundingClientRect().width>root.clientWidth-24){
        const ratio=(root.clientWidth-24)/math.getBoundingClientRect().width;
        if(ratio>.74)el.lastChild.style.fontSize=(14*ratio)+'px';
        else {const wrap=el.querySelector('.mm-math');wrap.style.whiteSpace='normal';for(const part of wrap.querySelectorAll('.base'))part.style.whiteSpace='normal';}
      }
      if(el.scrollWidth>root.clientWidth+1){
        const fallback=element(doc,'p',linearNotation(doc,formula));fallback.style.wordBreak='break-all';el.lastChild.replaceWith(fallback);
      }
    };
    const addMath=formula=>{
      if(!formula)return;
      const formatted=mathFormat(formula,o.number);
      if(o.number==='Both' && formatted!==formula)mathLine(formula);
      mathLine(formatted);
    };
    addMath(b.lead);
    for(const board of b.matrices??[]){
      const m=board.matrix,n=m[0].length,split=board.augmented?(board.augmented.leftCols??n-1):-1;
      for(let start=0;start<n;){
        let end=n;
        const panel=element(doc,'div'), caption=element(doc,'div',null,'mm-label');
        panel.append(caption);const el=unit(panel);
        let math;
        do{
          math?.remove();math=matrixTable(doc,m,split,start,end,o.number,mathCache);panel.append(math);
          if(math.scrollWidth<=panel.clientWidth+1 || end===start+1)break;
          end=start+Math.ceil((end-start)/2);
        }while(true);
        caption.textContent=board.label+(start||end<n?' · columns '+(start+1)+'–'+end:'');
        if(math.scrollWidth>panel.clientWidth+1){
          math.remove();m.forEach((row,i)=>panel.append(element(doc,'p','Row '+(i+1)+': '+row.slice(start,end).map(formatFraction).join(', '))));
        }
        if(el.scrollWidth>root.clientWidth+1)el.style.wordBreak='break-all';
        start=end;
      }
    }
    for(const t of b.text??[])if(t)unit(element(doc,'p',t));
    for(const formula of b.math??[])addMath(formula);
    if(b.table){
      const {headers,rows}=b.table;
      // Small table segments can move intact to the next page; headings repeat.
      for(let i=0;i<rows.length;i+=6){
        const table=element(doc,'table'),head=table.createTHead().insertRow();
        headers.forEach(h=>head.append(element(doc,'th',h)));
        const body=table.createTBody();
        rows.slice(i,i+6).forEach(row=>{const tr=body.insertRow();row.forEach(v=>tr.append(element(doc,'td',v)));});
        unit(table);
      }
    }
    if(b.bars){const max=Math.max(1,...b.bars.map(([,v])=>Math.abs(numeric(v))));
      for(const [label,v,text] of b.bars){const div=element(doc,'div',label+': '+text), bar=element(doc,'div',null,'mm-bar');bar.style.width=(100*Math.abs(numeric(v))/max)+'%';div.append(bar);unit(div);}
    }
    if(b.diagram)unit(graph(doc,b.diagram,!o.color));
    if(heading)unit();units.push(group);
  }
  return units;
}
