import {slideCount} from './lesson-expansions.js';
import {root,state,esc,art,bi,api,modal,close,flash,header,footer,paragraphs,visual,labels,checklist,reload} from './shared.js';
let users=[],work=[],tab='reviews',scope='waiting';
const lesson=id=>state.catalog.find(d=>d.id===Number(id));
const username=id=>users.find(u=>u.id===id)?.name||'Student';
const pending=w=>w.status==='pending'||w.status==='submitted';
const desc={pending:'Exit ticket',submitted:'Mission response'};
async function teacherPage(){
 const view=state.view,data=await api('roster');if(view!==state.view)return;
 users=data.users;work=data.work;draw();
}
function draw(){
 const n=work.filter(pending).length;
 root.innerHTML=header('teacher')+`<main class="container inner-page"><div class="eyeline"><i></i> Teacher workspace</div><div class="section-head"><div><h1>Teacher space</h1><p>Review reading work, give feedback, and manage your class.</p></div><button class="btn line" data-a="t-refresh">${bi('refresh',16)}Refresh</button></div>
 <div class="teacher-tabs"><button class="filter ${tab==='reviews'?'selected':''}" data-a="t-tab" data-tab="reviews">${bi('list',16)}Assessments (${n})</button><button class="filter ${tab==='roster'?'selected':''}" data-a="t-tab" data-tab="roster">${bi('people',16)}Class roster (${users.length})</button><a class="filter" href="#teacher/downloads">${bi('download',16)}Lesson downloads</a></div>
 ${tab==='roster'?`<div class="section-tools"><h2>Class roster</h2><button class="btn primary" data-a="t-account">${bi('plus',16)}Add student</button></div><div class="panel"><div class="roster-item"><div><strong>${esc(state.user.name)}</strong><small>Teacher · ${esc(state.user.username)}</small></div><button class="btn line small" data-a="t-account" data-id="${esc(state.user.id)}">Edit teacher account</button></div>${users.map(u=>`<div class="roster-item"><div><strong>${esc(u.name)}</strong><small>${esc(u.username)} · ${work.filter(w=>w.student===u.id&&w.status==='complete').length} missions complete</small></div><button class="btn line small" data-a="t-account" data-id="${esc(u.id)}">${bi('edit',15)}Edit</button></div>`).join('')}</div>`:
 `<div class="section-tools"><h2>Student work</h2><div class="seg"><button data-a="t-scope" data-scope="waiting" aria-pressed="${scope==='waiting'}" class="${scope==='waiting'?'on':''}">Awaiting review</button><button data-a="t-scope" data-scope="all" aria-pressed="${scope==='all'}" class="${scope==='all'?'on':''}">All work</button></div></div>${work.filter(w=>scope==='all'||pending(w)).length?`<div class="panel">${work.filter(w=>scope==='all'||pending(w)).map(w=>`<div class="roster-item"><div><strong>${esc(username(w.student))} · ${esc(lesson(w.lesson).title)}</strong><small>${esc(desc[w.status]||labels(w.status))}</small></div><button class="btn ${pending(w)?'primary':'line'} small" data-a="t-review" data-id="${w.student}" data-lesson="${w.lesson}">${pending(w)?'Assess work':'View work'}</button></div>`).join('')}</div>`:`<div class="empty"><span class="role-icon">${bi('list',25)}</span><h3>${scope==='all'?'No work submitted yet':'Your review queue is clear'}</h3><p>${users.length?'Submitted exit tickets and mission responses appear here.':'Add your first student to the class roster to get started.'}</p>${users.length?'':'<button class="btn primary" data-a="t-account">Add student</button>'}</div>`}`}</main>`+footer();
}

function downloadButtons(id='') {
  return ['PowerPoint','PDF'].map(format=>`<button type="button" class="btn line small" data-a="t-download" data-id="${id}" data-format="${format}">${bi('download',16)}Download ${format}</button>`).join('');
}
function downloadsPage() {
  const options=state.catalog.map(d=>`<option value="${d.id}">${String(d.id).padStart(2,'0')}. ${esc(d.title)}</option>`).join('');
  root.innerHTML=header('teacher')+`<main class="container inner-page"><a class="backlink" href="#teacher">${bi('back',15)} Teacher space</a><div class="eyeline"><i></i> Teacher workspace</div><h1>Lesson downloads</h1><div class="panel download-panel"><label for="download-lesson">Choose a reading lesson</label><select id="download-lesson">${options}</select><p>Save the slides as a PowerPoint or a PDF. The PDF shows one slide per page. The PowerPoint includes answer keys and the assessment checklist in its speaker notes.</p><div class="btnset download-actions">${downloadButtons()}</div></div></main>`+footer();
}
async function downloadLesson(el) {
  const id=Number(el.dataset.id||document.getElementById('download-lesson')?.value);
  const isPdf=el.dataset.format==='PDF', format=isPdf?'PDF':'PowerPoint';
  const group=el.parentElement.querySelectorAll('[data-a="t-download"]');
  const original=el.innerHTML, view=state.view;
  for(const button of group) button.disabled=true;
  el.textContent=`Preparing ${format}…`;
  try {
    const [d,exporter]=await Promise.all([api({action:'exportLesson',id}),import('./deck-export.js')]);
    if(view!==state.view)return;
    const prepare=isPdf?exporter.preparePdf:exporter.preparePowerPoint;
    const file=await prepare(d,art(id));
    if(view!==state.view){URL.revokeObjectURL(file.url);return;}
    modal(`${format} ready`,`<p>${esc(d.title)} · ${slideCount(d.id)} slides</p><a class="btn primary" id="save-deck-file" href="${esc(file.url)}" download="${esc(file.name)}">${bi('download',16)}Save ${format}</a>`);
    const link=document.getElementById('save-deck-file');
    link.closest('dialog').addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(file.url),60000),{once:true});
    link.click();
  } finally {
    for(const button of group) button.disabled=false;
    el.innerHTML=original;
  }
}


function accountEditor(id){
 const u=id===state.user.id?state.user:users.find(x=>x.id===id);
 modal(u?'Edit account':'Add student',`<form data-f="save-account" data-id="${esc(u?.id||'')}"><label>Display name<input name="name" value="${esc(u?.name||'')}" maxlength="60" required autocomplete="off"></label><label>Username<input name="username" value="${esc(u?.username||'')}" minlength="3" maxlength="32" pattern="[a-zA-Z0-9._\\-]+" required autocomplete="off" spellcheck="false"></label><label>${u?'New passcode':'Passcode'}<input type="password" name="passcode" minlength="${u?.role==='teacher'?10:6}" maxlength="100" ${u?'':'required'} autocomplete="new-password"></label><small>${u?'Leave the passcode blank to keep the current one.': 'Choose at least six characters. Give this username and passcode to your student.'}</small><p class="form-error" role="alert" tabindex="-1"></p><button class="btn primary">${u?'Save account':'Add student'}</button></form>`);
}
async function review(el){
 const id=el.dataset.id, l=+el.dataset.lesson, w=work.find(x=>x.student===id&&x.lesson===l);if(!w)return;
 const [d,criteria,mission]=await Promise.all([api({action:'lesson',id:l}),api({action:'criteria',id:l}),api({action:'mission',id:l})]);
 const phase=w.status==='submitted'?'mission':'exit';
 const task=phase==='mission'?mission.task:d.exit;
 const inputs=(phase==='mission'?criteria.mission:criteria.exit).map((c,i)=>`<label class="rubric"><span>${i+1}. ${esc(c)}</span><select required name="check${i}"><option value="">Choose a rating</option><option>Met</option><option>Developing</option><option>Needs support</option></select></label>`).join('');
 const history=`<details class="passage-ref"${pending(w)?'':' open'}><summary>Work and feedback history</summary><h4>Exit ticket</h4>${paragraphs(w.answer)}${w.feedback?`<h4>Exit ticket assessment</h4>${checklist(criteria.exit,w.checks)}${paragraphs(w.feedback)}`:''}${w.mission_answer?`<h4>Mission answer</h4>${paragraphs(w.mission_answer)}`:''}${w.mission_feedback?`<h4>Mission assessment</h4>${checklist(criteria.mission,w.mission_checks)}${paragraphs(w.mission_feedback)}`:''}</details>`;
 modal(pending(w)?'Assess student work':'Student work',`<div class="note"><strong>${esc(username(id))} · ${esc(d.title)}</strong><p>${labels(w.status)}</p></div>${pending(w)?`<h3>${phase==='exit'?'Exit ticket':'Mission response'}</h3><p>${esc(task)}</p><blockquote>${esc(phase==='exit'?w.answer:w.mission_answer)}</blockquote><details class="passage-ref"><summary>View reading passage</summary>${paragraphs(phase==='exit'?d.passage:mission.passage)}${visual(phase==='exit'?d.visual:mission.visual)}</details>
 ${phase==='exit'?`<details class="passage-ref"><summary>Guided practice responses</summary>${d.practice.map((p,i)=>`<p><strong>${esc(p.q)}</strong><br>${esc(p.options[w.practice[i]])} · ${w.practice[i]===p.correct?'Correct':'Needs practice'}</p>`).join('')}</details>`:''}
 <form data-f="assessment" data-id="${id}" data-lesson="${l}" data-phase="${phase}" data-version="${w.version}"><fieldset><legend>Assessment checklist</legend>${inputs}</fieldset><label>Written feedback<textarea name="feedback" maxlength="2000" rows="3" placeholder="Name one strength and one next step." required></textarea></label><label>Decision<select name="decision" required><option value="">Choose a decision</option><option value="accept">${phase==='exit'?'Release this mission':'Mark mission complete'}</option><option value="revise">Return for revision</option></select></label><p class="form-error" role="alert" tabindex="-1"></p><button class="btn primary">Save assessment and feedback</button></form>`:''}${history}`,true);
}
async function teacherClick(a,el){
 if(a==='t-download'){await downloadLesson(el);return}
 if(a==='t-tab'){tab=el.dataset.tab;draw()}
 if(a==='t-scope'){scope=el.dataset.scope;draw()}
 if(a==='t-refresh'){await teacherPage()}
 if(a==='t-account')accountEditor(el.dataset.id||'');
 if(a==='t-review')await review(el);
}
async function teacherSubmit(form,data){
 if(form.dataset.f==='save-account'){
 await api('saveAccount',{...data,id:form.dataset.id||undefined});close();await reload();tab='roster';await teacherPage();flash('Account saved.');return}
 if(form.dataset.f==='assessment'){
 const f=form.dataset;
 await api('review',{student:f.id,lesson:+f.lesson,version:+f.version,phase:f.phase,decision:data.decision,feedback:data.feedback,checks:[data.check0,data.check1,data.check2]});
 close();await teacherPage();flash('Assessment saved. The student will see your feedback.');
 }
}
export {teacherPage,teacherClick,teacherSubmit,downloadsPage,downloadButtons};
