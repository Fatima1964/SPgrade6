import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {jsPDF} from 'jspdf';
import PowerPoint from 'pptxgenjs';
import {buildDeck,composeSlides,deckFilename} from '../public/deck-export.js';
import {buildPdf} from '../public/pdf-export.js';
import {getExpansion,slideCount} from '../public/lesson-expansions.js';

test('both exports include the full lesson and PDF uses one widescreen page per slide',async()=>{
  const lessons=JSON.parse(await readFile(new URL('../server/lessons.json',import.meta.url),'utf8'));
  const art=new URL('../public/art/',import.meta.url);
  const logo='data:image/png;base64,'+await readFile(new URL('rawafid-school-logo.png',art),'base64');
  const poster='data:image/jpeg;base64,'+await readFile(new URL('lighthouse-people.jpg',art),'base64');
  const scenes=Object.fromEntries(getExpansion(1).explanations.filter(s=>s.scene).map(s=>[s.scene,poster]));
  for(const id of [1,2,20,28]) {
    const lesson=lessons.find(d=>d.id===id),images={logo,poster,scenes};
    const pages=composeSlides(lesson,images);
    const pdf=buildPdf(jsPDF,lesson,pages);
    assert.equal(pdf.getNumberOfPages(),slideCount(id));
    assert.equal(pdf.internal.pageSize.getWidth(),960);
    assert.equal(pdf.internal.pageSize.getHeight(),540);
    assert.ok(pdf.output().startsWith('%PDF-'));
    assert.equal(buildDeck(PowerPoint,lesson,images).slides.length,pages.length);
    assert.equal(deckFilename(lesson,'pdf'),deckFilename(lesson).replace(/\.pptx$/,'.pdf'));
  }
});
