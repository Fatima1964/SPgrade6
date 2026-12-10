import {getExpansion,slideCount} from './lesson-expansions.js';
import {explanationLayout,quizLayout} from './explainer-layout.js';

const ink = '252137', purple = '57428C', muted = '595569', paper = 'FEFCF8';
const width = 13.333333, height = 7.5;
const letters = ['A', 'B', 'C'];

function composeSlides(lesson, images) {
  const slides=[];
  function addSlide() {
    const slide={elements:[],notes:[]};
    slides.push(slide);
    return slide;
  }
  const expansion = getExpansion(lesson.id);
  const total = slideCount(lesson.id);
  const id = String(lesson.id).padStart(2, '0');

  function box(s, x, y, w, h, fill) {
    s.elements.push({kind:'box', x,y,w,h,fill});
  }
  function text(s, value, x, y, w, h, size, opt = {}) {
    s.elements.push({kind:'text',value,x,y,w,h,fontSize:size,color:ink,valign:'mid',...opt});
  }
  function label(s, value, x, y, w) {
    text(s, value, x,y,w,0.32,15,{bold:true,color:purple});
  }
  let pageNumber=1;
  function page(stage) {
    const s = addSlide();
    s.background = paper;
    label(s, stage, 0.7,0.44,11.9);
    box(s,0.7,6.92,11.93,0.015,'DCD6E2');
    text(s,`Rawafid School  /  Grade 6  /  ${lesson.title}`,0.7,7.01,10.5,0.22,10,{color:muted});
    text(s,`${++pageNumber} / ${total}`,11.68,7.01,0.95,0.22,10,{align:'right',color:muted});
    return s;
  }
  function image(s, data, x, y, w, h, altText) {
    s.elements.push({kind:'image',data,x,y,w,h,altText});
  }

  const cover = addSlide();
  cover.background = ink;
  image(cover,images.poster,8,0,width-8,height,lesson.hook);
  image(cover,images.logo,0.65,0.38,0.64,0.64,'Rawafid School');
  text(cover,`Plotlight   /   Grade 6   /   Lesson ${id}`,1.47,0.47,6.08,0.4,15,{bold:true,color:'F4D99B'});
  text(cover,lesson.title,0.7,1.16,6.98,0.92,35,{bold:true,color:'FFFFFF'});
  text(cover,lesson.goal,0.7,2.15,6.93,1.04,23,{bold:true,color:'FFFFFF'});
  text(cover,lesson.rule,0.7,3.28,6.90,1.29,19,{color:'E8E3F4'});
  lesson.steps.forEach((step,i)=>{
    const y=4.73+i*0.74;
    text(cover,String(i+1).padStart(2,'0'),0.7,y,0.5,0.57,16,{bold:true,color:'F4D99B'});
    text(cover,step,1.29,y,6.19,0.57,17,{color:'FFFFFF'});
  });
  cover.notes=[lesson.goal,lesson.rule,...lesson.steps];

  const reading = page('Reading passage');
  text(reading,lesson.hook,0.7,0.97,11.95,0.78,34,{bold:true});
  if (lesson.miniGlossary && lesson.passage.includes('\n\nPart 2:')) {
    const parts = lesson.passage.split(/\n\n(?=Part 2:)/);
    parts.forEach((part,i)=>{
      const [heading,...lines]=part.split('\n');
      const x=0.7+i*6.15;
      label(reading,heading,x,1.94,5.75);
      text(reading,lines.join('\n'),x,2.38,5.76,4.24,16,{valign:'top'});
    });
  } else if (lesson.visual) {
    text(reading,lesson.passage,0.7,1.96,11.75,2.15,24,{valign:'top'});
    const v=lesson.visual;
    const header=v.headers.map(value=>({text:value,options:{bold:true,color:'FFFFFF',fill:{color:purple}}}));
    reading.elements.push({kind:'table',rows:[header,...v.rows],x:0.7,y:4.21,w:11.89,h:2.16,autoPage:false,
      fontFace:'Arial',fontSize:20,color:ink,fill:{color:'F0EDF5'},border:{type:'solid',pt:1,color:'FFFFFF'},
      margin:0.1,valign:'middle',align:'center'});
  } else {
    text(reading,lesson.passage,0.7,2.03,11.79,4.65,lesson.passage.split('\n').length>4?23:27,{valign:'top'});
  }
  reading.notes=[lesson.passage,...(lesson.miniGlossary||[])];

  function drawParts(slide,parts) {
    for(const part of parts) {
      const {kind,x,y,w,h}=part;
      if(kind==='box') box(slide,x,y,w,h,part.fill);
      else if(kind==='image') image(slide,images.scenes[part.scene],x,y,w,h,part.alt);
      else text(slide,part.value,x,y,w,h,part.size,{bold:!!part.bold,color:part.color,objectName:part.role||undefined});
    }
  }
  for(const item of expansion?.explanations??[]) {
    const slide=page(item.topic);
    drawParts(slide,explanationLayout(item));
    slide.notes=[item.ask,'Suggested answer: '+item.answer];
  }

  const model=page('Worked example');
  text(model,'Look at this clue',0.7,0.96,12,0.75,34,{bold:true});
  box(model,0.7,1.95,11.92,1.19,'ECE6F4');
  box(model,0.7,1.95,0.075,1.19,purple);
  text(model,`“${lesson.modelClue}”`,1.02,2.00,11.20,1.07,25,{bold:true,color:purple});
  label(model,'Think like a reader',0.7,3.45,11.5);
  text(model,lesson.model,0.7,3.97,11.75,lesson.miniGlossary?1.56:2.4,24,{valign:'top'});
  if (lesson.miniGlossary) {
    label(model,'Word help',0.7,5.70,11.8);
    text(model,lesson.miniGlossary.join('   •   '),0.7,6.06,11.8,0.64,15);
  }
  model.notes=[lesson.modelClue,lesson.model,...(lesson.miniGlossary||[])];

  lesson.practice.forEach((item,i)=>{
    const s=page(`Guided practice  /  ${i+1} of ${lesson.practice.length}`);
    text(s,item.q,0.7,1.06,11.8,1.38,30,{bold:true});
    item.options.forEach((option,j)=>{
      const y=2.69+j*1.16;
      box(s,0.7,y,11.91,0.98,'F1EDF6');
      text(s,letters[j],0.94,y+0.04,0.58,0.90,22,{color:purple,bold:true,align:'center'});
      text(s,option,1.76,y+0.06,10.42,0.86,22);
    });
    text(s,'Use the passage on slide 2 to explain your choice.',0.72,6.32,11.7,0.35,16,{color:muted});
    s.notes=[`Answer: ${letters[item.correct]}. ${item.options[item.correct]}`,`Why: ${item.why}`,`Hint: ${item.hint}`];
  });
  const exit=page('Exit ticket');
  text(exit,'Your turn to write',0.7,1.04,12,0.87,34,{bold:true});
  text(exit,lesson.exit,0.7,2.15,11.74,1.51,27,{valign:'top'});
  box(exit,0.7,4,11.92,2.01,'F4EAD6');
  text(exit,'Sentence starter',1.04,4.25,11.1,0.4,17,{bold:true,color:'805619'});
  text(exit,lesson.frame,1.04,4.82,11.12,0.95,23);
  exit.notes=['Assessment checklist',...lesson.exitCriteria.map((value,i)=>`${i+1}. ${value}`)];
  if(expansion) {
    const quiz=expansion.quiz;
    const slide=page('Quick quiz');
    drawParts(slide,quizLayout(quiz));
    slide.notes=['Answer key. Accept equivalent wording.',...quiz.questions.map(({q,a},i)=>(i+1)+'. '+q+' '+a)];
  }
  return slides;
}

function buildDeck(PowerPoint, lesson, images) {
  const ppt = new PowerPoint();
  ppt.layout = 'LAYOUT_WIDE';
  ppt.author = 'Rawafid School';
  ppt.subject = 'Grade 6 Reading Studio';
  ppt.title = `${lesson.title} | Plotlight`;
  ppt.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial', lang: 'en-US' };
  for(const page of composeSlides(lesson,images)) {
    const slide=ppt.addSlide();
    slide.background={color:page.background};
    for(const {kind,value,rows,...options} of page.elements) {
      if(kind==='text') slide.addText(value,{fontFace:'Arial',margin:0,breakLine:false,paraSpaceAfter:0,paraSpaceBefore:0,...options});
      if(kind==='box') slide.addShape(ppt.ShapeType.rect,{...options,line:{transparency:100},fill:{color:options.fill}});
      if(kind==='image') slide.addImage(options);
      if(kind==='table') slide.addTable(rows,options);
    }
    slide.addNotes(page.notes);
  }
  return ppt;
}

function deckFilename(lesson,extension='pptx') {
  const slug=lesson.title.normalize('NFKD').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'');
  return `Plotlight-Grade-6-${String(lesson.id).padStart(2,'0')}-${slug}.${extension}`;
}

const libraries=new Map();

function loadLibrary(url, name, getConstructor) {
  if(!libraries.has(url)) {
    const loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const fail=()=>{script.remove();reject(new Error(name+' tools did not load. Check your connection and try again.'));};
      script.src=url;
      script.onload=()=>{
        const library=getConstructor();
        if(typeof library==='function') resolve(library);
        else fail();
      };
      script.onerror=fail;
      document.head.append(script);
    }).catch(error=>{libraries.delete(url);throw error;});
    libraries.set(url,loading);
  }
  return libraries.get(url);
}
async function embeddedImage(path, poster=false) {
  const img=new Image();
  img.src=path;
  try { await img.decode(); } catch { throw new Error('The lesson artwork did not load. Check your connection and try again.'); }
  const canvas=document.createElement('canvas');
  canvas.width=poster?640:img.naturalWidth;
  canvas.height=poster?900:img.naturalHeight;
  const scale=Math.max(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight);
  const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  canvas.getContext('2d').drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
  return canvas.toDataURL(poster||path.endsWith('.jpg')?'image/jpeg':'image/png',0.92);
}
async function writePowerPoint(deck,Zip,outputType='blob') {
  const bytes=await deck.write({outputType:'arraybuffer',compression:true});
  const zip=await Zip.loadAsync(bytes);
  const manifest='[Content_Types].xml';
  const types=await zip.file(manifest).async('string');
  // PptxGenJS declares one slide master per slide even when several slides share a master.
  const validTypes=types.replace(/<Override\b[^>]*PartName="\/(ppt\/slideMasters\/slideMaster\d+\.xml)"[^>]*\/>/g,
    (entry,path)=>zip.file(path)?entry:'');
  zip.file(manifest,validTypes);
  return zip.generateAsync({type:outputType,compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation'});
}
async function lessonImages(lesson,artPath) {
  const required=getExpansion(lesson.id)?.explanations.filter(s=>s.scene)??[];
  const sceneImages=Promise.all(required.map(async item=>[item.scene,await embeddedImage('/art/lighthouse-'+item.scene+'.jpg')]));
  const [poster,logo,scenes]=await Promise.all([embeddedImage(artPath,true),embeddedImage('/art/rawafid-school-logo.png'),sceneImages]);
  return {poster,logo,scenes:Object.fromEntries(scenes)};
}

async function preparePowerPoint(lesson,artPath) {
  const [PowerPoint,images]=await Promise.all([
    loadLibrary('/vendor/pptxgen.bundle.js','PowerPoint',()=>typeof PptxGenJS==='function'?PptxGenJS:undefined),
    lessonImages(lesson,artPath)
  ]);
  const blob=await writePowerPoint(buildDeck(PowerPoint,lesson,images),window.JSZip);
  return {url:URL.createObjectURL(blob),name:deckFilename(lesson)};
}

async function preparePdf(lesson,artPath) {
  const [PDF,images,{buildPdf}]=await Promise.all([
    loadLibrary('/vendor/jspdf.umd.min.js','PDF',()=>window.jspdf?.jsPDF),
    lessonImages(lesson,artPath),
    import('./pdf-export.js')
  ]);
  const blob=buildPdf(PDF,lesson,composeSlides(lesson,images)).output('blob');
  return {url:URL.createObjectURL(blob),name:deckFilename(lesson,'pdf')};
}

export {buildDeck,composeSlides,deckFilename,preparePowerPoint,preparePdf,writePowerPoint};
