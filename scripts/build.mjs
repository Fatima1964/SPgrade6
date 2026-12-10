import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
const lessons=JSON.parse(await readFile(new URL('../server/lessons.json',import.meta.url),'utf8'));
if(lessons.length!==28 || new Set(lessons.map(d=>d.id)).size!==28) throw Error('Missing lessons');
const catalogue=lessons.map(({id,title,category,hook,goal})=>({id,title,category,hook,goal}));
const {missionPassage,missionTask,missionVisual,lookFor,exitCriteria,...sample}=lessons[0];
await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
await mkdir('dist/vendor',{recursive:true});
await Promise.all([
  cp('node_modules/jspdf/dist/jspdf.umd.min.js','dist/vendor/jspdf.umd.min.js'),
  cp('node_modules/jspdf/LICENSE','dist/vendor/jsPDF-LICENSE.txt'),
  cp('node_modules/pptxgenjs/dist/pptxgen.bundle.js','dist/vendor/pptxgen.bundle.js'),
  cp('node_modules/pptxgenjs/LICENSE','dist/vendor/PptxGenJS-LICENSE.txt'),
  cp('node_modules/jszip/LICENSE.markdown','dist/vendor/JSZip-LICENSE.txt')
]);
await writeFile('dist/catalog.json',JSON.stringify(catalogue));
await writeFile('dist/sample.json',JSON.stringify(sample));
