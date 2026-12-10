const point=72;
const pageWidth=960, pageHeight=540;
const leading=1.12;

function drawText(pdf,value,options) {
  const {x,y,w,h,bold,align='left',valign='mid',color}=options;
  const width=w*point, height=h*point;
  pdf.setFont('helvetica',bold?'bold':'normal');
  pdf.setTextColor('#'+color);

  let size=options.fontSize,lines,lineHeight,blockHeight;
  for (;;) {
    pdf.setFontSize(size);
    lines=pdf.splitTextToSize(String(value),width);
    lineHeight=size*leading;
    blockHeight=size+(lines.length-1)*lineHeight;
    if(blockHeight<=height||size<=8) break;
    size-=0.5;
  }
  const top=y*point+(valign==='top'?0:Math.max(0,(height-blockHeight)/2));
  const left=x*point+(align==='center'?width/2:align==='right'?width:0);
  pdf.text(lines,left,top+size*0.8,{align,lineHeightFactor:leading});
}

function drawTable(pdf,table) {
  const cellWidth=table.w/table.rows[0].length;
  const cellHeight=table.h/table.rows.length;
  table.rows.forEach((row,r)=>row.forEach((value,c)=>{
    const cell=typeof value==='object'?value:{text:value};
    const style={...table,...cell.options};
    const x=table.x+c*cellWidth,y=table.y+r*cellHeight;
    pdf.setFillColor('#'+style.fill.color);
    pdf.setDrawColor('#'+table.border.color);
    pdf.setLineWidth(table.border.pt);
    pdf.rect(x*point,y*point,cellWidth*point,cellHeight*point,'FD');
    const margin=table.margin;
    drawText(pdf,cell.text,{...style,x:x+margin,y:y+margin,w:cellWidth-2*margin,h:cellHeight-2*margin});
  }));
}

function buildPdf(PDF,lesson,slides) {
  const pdf=new PDF({orientation:'landscape',unit:'pt',format:[pageWidth,pageHeight],compress:true,putOnlyUsedFonts:true});
  pdf.setProperties({title:lesson.title+' | Plotlight',author:'Rawafid School',subject:'Grade 6 Reading Studio'});
  slides.forEach((slide,index)=>{
    if(index)pdf.addPage([pageWidth,pageHeight],'landscape');
    pdf.setFillColor('#'+slide.background);
    pdf.rect(0,0,pageWidth,pageHeight,'F');
    for(const element of slide.elements) {
      const {kind,x,y,w,h}=element;
      switch(kind) {
        case 'text':
          drawText(pdf,element.value,element);
          break;
        case 'box':
          pdf.setFillColor('#'+element.fill);
          pdf.rect(x*point,y*point,w*point,h*point,'F');
          break;
        case 'image':
          pdf.addImage(element.data,x*point,y*point,w*point,h*point);
          break;
        case 'table':
          drawTable(pdf,element);
          break;
        default:
          throw new Error('This slide contains an unsupported PDF element.');
      }
    }
  });
  return pdf;
}

export {buildPdf};
