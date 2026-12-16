import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import katexCss from 'katex/dist/katex.min.css?inline';
import { buildWorksheet } from './worksheet.js';
import { renderUnits,sheetCss } from './worksheetDom.js';
import { categories } from './calculationHistory.js';

export function paginate(heights,available){
  const pages=[];let page=[],used=0;
  heights.forEach((height,index)=>{
    if(page.length && used+height>available){pages.push(page);page=[];used=0;}
    page.push(index);used+=height;
  });
  if(page.length)pages.push(page);return pages;
}

// Canvas font metrics can differ from the DOM used for pagination. Fit the
// actual rendered page inside the printable body; never draw over its footer.
export function fitPageImage(pixelWidth, pixelHeight, bodyWidth, bodyHeight) {
  const scale = Math.min(bodyWidth / pixelWidth, bodyHeight / pixelHeight);
  return { width: pixelWidth * scale, height: pixelHeight * scale };
}

export async function generatePDF(record,settings) {
  const blocks=buildWorksheet(record,settings);
  const wide=blocks.some(b=>b.matrices?.some(m=>m.matrix[0].length>8));
  const landscape=settings.orientation==='A4 Landscape'||(settings.orientation==='Automatic'&&wide);
  const pdf=new jsPDF({orientation:landscape?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
  const title=settings.customTitle?.trim()||record.title;
  pdf.setProperties({title,subject:record.method,creator:'MatrixMind'});
  const w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight(), margin=15,px=96/25.4,width=w-margin*2;
  // Isolate print typography from the app's dark theme, dialogs and responsive CSS.
  const frame=document.createElement('iframe');
  frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
  frame.style.cssText='position:fixed;left:-20000px;top:0;border:0;width:'+Math.ceil(width*px+4)+'px;height:1200px;pointer-events:none';
  document.body.append(frame);
  try {
    const doc=frame.contentDocument,style=doc.createElement('style');
    style.textContent=katexCss+'\n'+sheetCss+'\nbody{margin:0;background:white}';doc.head.append(style);
    const sheet=doc.createElement('div');sheet.className='mm-sheet'+(settings.color?'':' monochrome');sheet.style.width=Math.floor(width*px)+'px';doc.body.append(sheet);
    const identity=[settings.student&&'Student: '+settings.student,settings.section&&'Section: '+settings.section,settings.subject&&'Subject: '+settings.subject].filter(Boolean);
    const intro={title,text:[(categories[record.category]?.[0]??'Practice session')+' · '+record.method,'Generated '+new Date().toLocaleString(),...identity]};
    const groups=renderUnits(sheet,[intro,...blocks],settings);
    await doc.fonts.ready;
    // Scale an exceptionally tall single block so it cannot clip across a footer.
    const capacity=(h-46)*px-4;
    const units=groups.flatMap(group=>group.getBoundingClientRect().height<=capacity?[group]:Array.from(group.children));
    for(const unit of units){const height=unit.getBoundingClientRect().height;if(height>capacity)unit.style.zoom=String(capacity/height);}
    const pages=paginate(units.map(el=>Math.ceil(el.getBoundingClientRect().height)),capacity);
    units.forEach(el=>el.remove());
    const ink=settings.color?[15,23,42]:[20,20,20],accent=settings.color?[100,55,170]:[65,65,65];
    for(let i=0;i<pages.length;i++){
      if(i)pdf.addPage();pdf.setFillColor(...accent);pdf.roundedRect(15,9,7,7,1,1,'F');
      pdf.setFillColor(255);for(const x of [16.2,18.8])for(const y of [10.2,12.8])pdf.rect(x,y,1.8,1.8,'F');
      pdf.setTextColor(...ink);pdf.setFont('helvetica','bold');pdf.setFontSize(13);pdf.text('MatrixMind',25,14.2);
      pdf.setDrawColor(...accent);pdf.line(15,19,w-15,19);
      sheet.replaceChildren(...pages[i].map(j=>units[j]));
      const canvas=await html2canvas(sheet,{scale:2.2,backgroundColor:'#ffffff',logging:false,windowWidth:Math.ceil(width*px+4),scrollX:0,scrollY:0});
      const image=fitPageImage(canvas.width,canvas.height,width,h-46);
      pdf.addImage(canvas,'PNG',margin,23,image.width,image.height,undefined,'FAST');
      canvas.width=canvas.height=1;
      if(settings.pageNumbers){pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.text((i+1)+' / '+pages.length,w-15,h-9,{align:'right'});}
    }
    return pdf.output('blob');
  }finally{frame.remove();}
}
