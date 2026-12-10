import {getExpansion,exitIndex,slideCount} from './lesson-expansions.js';
import {root,dialog,state,categories,catStyle,art,esc,bi,badge,labels,visual,paragraphs,api,getWork,reload,modal,close,flash,errorForm,clearSpeech,read,route,header,footer,signIn,studentFeedback} from './shared.js';
import {teacherPage,teacherClick,teacherSubmit,downloadsPage,downloadButtons} from './teacher.js';
function slideNames(id) {
 const extra=getExpansion(id);
 return ['Meet the skill','Read the text',...(extra?.explanations.map(item=>item.topic)??[]),'Worked example','Practice 1','Practice 2','Exit ticket',...(extra?['Quick quiz']:[])];
}
const quizWork=new Map();
const markId=id=>`${state.user?.id||'preview'}:${id}`;
const drafts=new Map();
const catalogue=()=>state.catalog.filter(x=>(state.category==='All skills'||x.category===state.category)&&`${x.title} ${x.hook} ${x.category}`.toLowerCase().includes(state.search.trim().toLowerCase()));
function cards(){
 const list=catalogue();
 return `<div class="card-grid">${list.slice(0,state.limit).map(d=>{
 const w=getWork(d.id);
 return `<button class="deck-card" data-a="deck" data-id="${d.id}"><div class="card-art"><img src="${art(d.id)}" alt="" loading="lazy"><span class="slide-count">${bi('layers',14)}${slideCount(d.id)} slides</span></div><div class="card-body">${badge(d.category)}<h3>${esc(d.title)}</h3><p>${esc(d.hook)}</p><div class="card-base"><span>${bi('book',15)} Lesson deck</span><span>${bi(!w||['pending','revise'].includes(w.status)?'lock':'flag',14)}${w?labels(w.status):'Mission locked'}</span></div></div></button>`}).join('')}</div>
 ${!list.length?'<div class="empty"><h3>No matching lessons</h3><p>Try a different skill or story title.</p><button class="btn line" data-a="reset">Show all lessons</button></div>':''}
 <div class="more-line">${list.length>state.limit?`<button class="btn line" data-a="more">${bi('grid',16)}Show more lessons</button>`:''}<span>${Math.min(list.length,state.limit)} of ${list.length} decks</span></div>`;
}
function home(library=false) {
 root.innerHTML=header('library',true)+`<main class="container"><section class="hero"><img class="hero-img" src="/art/hero.webp" alt="Two young readers study a book by lantern light overlooking the harbor."><div class="hero-shade"></div><div class="hero-copy"><div class="featured"><span class="little-star">✦</span> Featured lesson</div><h1>The Lighthouse<br><em>Lantern</em></h1><p>A storm. A dark lighthouse. A boat near the rocks.<br class="desktop"> Learn story elements with Lina by the sea.</p><div class="hero-actions"><button class="btn glow" data-a="deck" data-id="1">${bi('play',16)}${state.user?'Open lesson':'Preview lesson'}</button><span>${bi('layers',16)}${slideCount(1)} slides</span></div></div></section>
 <section class="library" id="lesson-library"><div class="section-head"><div><div class="eyeline"><i></i> Grade 6 reading</div><h2>Lesson library</h2><p>Choose a skill. Read the story. Try the mission after your teacher’s review.</p></div><div class="search"><label for="deck-query" class="sr">Search lessons</label>${bi('search',17)}<input id="deck-query" type="search" value="${esc(state.search)}" placeholder="Search lessons"></div></div>
 <div class="filter-row" aria-label="Filter lessons">${categories.map((c,i)=>`<button data-a="filter" data-i="${i}" aria-pressed="${c===state.category}" class="filter ${state.category===c?'selected':''}">${i===0?bi('grid',15):''}${esc(c)}</button>`).join('')}</div><div id="cards">${cards()}</div></section></main>`+footer();
 if(library) requestAnimationFrame(()=>document.querySelector('#lesson-library')?.scrollIntoView({block:'start'}));
}
async function openDeck(id,step=0){
 const token=state.view;
 const d=state.catalog.find(x=>x.id===id);if(!d){route('library');return}
 if(!state.user&&id!==1){home();signIn('student',`deck/${id}`);return}
 const detail=!state.user&&id===1?await fetch('/sample.json').then(r=>r.json()):await api({action:'lesson',id});
 if(token!==state.view)return;
 state.lesson=detail;state.slide=Math.max(0,Math.min(slideCount(id)-1,Math.floor(step)||0)); const key=markId(id);
 if(!state.attempts[key])state.attempts[key]=[null,null];
 const w=getWork(id);if(w)state.attempts[key]=[...w.practice];
 renderSlide();
}
function slideTools(d){return `<div class="deck-tools">${state.user?.role==='teacher'?downloadButtons(d.id):''}<button class="btn line small" data-a="read">${bi('volume',16)}Read aloud</button><button class="icon bordered" data-a="expand" aria-label="Full screen">${bi('expand',16)}</button></div>`;}
function renderSlide(){
 clearSpeech();const d=state.lesson,s=state.slide,key=markId(d.id),w=getWork(d.id),picks=state.attempts[key];
 const extra=getExpansion(d.id),sectionNames=slideNames(d.id),exit=exitIndex(d.id);
 const explanation=extra?.explanations[s-2];
 const quiz=quizWork.get(key);
 const readText=`<details class="passage-ref"${s===exit-2||s===exit-1?' open':''}><summary>Read the passage again</summary>${paragraphs(d.passage)}${visual(d.visual)}</details>`;
 const gate=(!w||w.status==='revise');
 const slide=[
 `<div class="slide-intro"><div class="lesson-kicker">${bi('light',16)} Your reading goal</div><h2>${esc(d.goal)}</h2><p>${esc(d.rule)}</p><ol class="steps">${d.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`,
 `<h2>${esc(d.hook)}</h2><div class="passage">${paragraphs(d.passage)}${visual(d.visual)}</div>${d.miniGlossary?`<details class="passage-ref"><summary>Word help</summary>${d.miniGlossary.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:''}`,
 ...(extra?.explanations??[]).map(item=>`<div class="lesson-kicker">${esc(item.topic)}</div><h2>${esc(item.title)}</h2><p>${esc(item.idea)}</p><h3>${esc(item.label)}</h3><div class="passage">${paragraphs(item.example)}</div><div class="frame"><strong>Think it through</strong><p>${esc(item.ask)}</p></div>`),
 `<div class="lesson-kicker">${bi('light',16)} Think like a reader</div><h2>Look at this clue</h2><blockquote>“${esc(d.modelClue)}”</blockquote><p class="model">${esc(d.model)}</p>${readText}`,
 ...d.practice.map((item,i)=>`<div class="lesson-kicker">${bi('list',16)} Guided practice</div><h2>${esc(item.q)}</h2><div class="choices">${item.options.map((o,j)=>`<button class="choice ${picks[i]===j?(item.correct===j?'right':'wrong'):''}" data-a="choice" data-i="${i}" data-j="${j}" ${w&&w.status!=='revise'?'disabled':''}><span>${String.fromCharCode(65+j)}</span>${esc(o)}</button>`).join('')}</div>${picks[i]!==null?`<div class="answer-note ${picks[i]===item.correct?'right':'wrong'}" role="status"><strong>${picks[i]===item.correct?'That’s right.':'Try again.'}</strong> ${esc(picks[i]===item.correct?item.why:item.hint)}</div>`:''}${readText}`),
 `<div class="lesson-kicker">${bi('ticket',16)} Teacher checkpoint</div><h2>Your exit ticket</h2><p>${esc(d.exit)}</p><div class="frame"><strong>Sentence starter</strong><p>${esc(d.frame)}</p></div>
 ${w?studentFeedback(w):''}
 ${state.user?.role==='student'&&gate?`<form data-f="exit"><label>Your answer<textarea name="answer" rows="4" maxlength="3000" required placeholder="Write in your own words.">${esc(drafts.get(key)??w?.answer??'')}</textarea></label>${picks.some(x=>x===null)?'<p class="helper">Answer both practice questions before sending this ticket.</p>':''}<p class="form-error" role="alert" tabindex="-1"></p><button class="btn primary" ${picks.some(x=>x===null)?'disabled':''}>Send to teacher</button></form>`:state.user?.role==='student'?`<div class="note"><strong>${esc(labels(w.status))}</strong><p>Your answer: ${esc(w.answer)}</p><button class="btn line" data-a="one-mission" data-id="${d.id}">View mission status</button></div>`:state.user?.role==='teacher'?`<button class="btn line" data-a="one-mission" data-id="${d.id}">Preview mission</button>`:`<button class="btn primary" data-a="student" data-return="deck/${d.id}/${exit}">Sign in to send your answer</button>`}${readText}`
 ,...(extra?[`<div class="lesson-kicker">${bi('list',16)} Quick quiz</div><h2>${esc(extra.quiz.title)}</h2><p>${esc(extra.quiz.direction)}</p><div class="passage">${paragraphs(extra.quiz.passage)}</div>
 <form data-f="quick-quiz">${extra.quiz.questions.map((item,i)=>`<label>${i+1}. ${esc(item.q)}<textarea rows="2" name="quiz${i}" maxlength="350" required>${esc(quiz?.answers?.[i]||'')}</textarea></label>`).join('')}<button class="btn primary">Check my answers</button></form>
 ${quiz?.checked?`<section class="note" id="quiz-feedback" tabindex="-1"><h3>Compare your answers</h3><p>Your words might be different. Look for the same idea.</p><ol>${extra.quiz.questions.map(item=>`<li>${esc(item.a)}</li>`).join('')}</ol></section>`:''}`]:[])
 ][s];
 root.innerHTML=header()+`<main class="container detail"><a class="backlink" href="#library">${bi('back',15)} Lesson library</a><div class="detail-head"><div>${badge(d.category)}<h1>${esc(d.title)}</h1></div>${slideTools(d)}</div>
 <article class="reader" id="reader"><div class="reader-ribbon"><span>${bi('layers',17)}Slide ${s+1} of ${sectionNames.length}</span><b>${sectionNames[s]}</b></div><div class="slide-layout${extra&&s===sectionNames.length-1?' quiz-layout':''}"><aside class="slide-art"><img src="${explanation?.scene?'/art/lighthouse-'+explanation.scene+'.jpg':art(d.id)}" alt="${esc(explanation?.alt||d.hook+' illustration')}"><div class="slide-caption"><span>Reading selection</span><h3>${esc(d.hook)}</h3></div></aside><div class="slide-content" id="slide-text">${slide}</div></div>
 <div class="reader-nav"><button class="btn line small" data-a="prev" ${s===0?'disabled':''}>Previous</button><div class="dots">${sectionNames.map((x,i)=>`<button data-a="slide" aria-label="Slide ${i+1}: ${x}" aria-current="${s===i?'step':'false'}" class="${s===i?'now':''}" data-i="${i}"></button>`).join('')}</div>${s===sectionNames.length-1?`<button class="btn line small" data-a="library">Back to library</button>`:`<button class="btn primary small" data-a="next">Next slide</button>`}</div></article></main>`+footer();
}
async function missions(){
 if(!state.user){root.innerHTML=header('missions')+`<main class="container inner-page"><div class="eyeline"><i></i> Student workspace</div><h1>My missions</h1><div class="empty"><span class="role-icon">${bi('lock',24)}</span><h2>Sign in to see your missions</h2><p>Your teacher reviews each exit ticket before its reading mission opens.</p><button class="btn primary" data-a="student" data-return="missions">Student sign in</button></div></main>`+footer();return}
 if(state.user.role==='teacher'){route('teacher');return}
 state.work=await api('mine');
 if(!location.hash.startsWith('#missions'))return;
 const ready=state.work.filter(w=>['released','retry'].includes(w.status)).length;
 root.innerHTML=header('missions')+`<main class="container inner-page"><div class="eyeline"><i></i> Student workspace</div><h1>My missions</h1><p class="lead">${ready} ready to work on · ${state.work.filter(w=>w.status==='complete').length} complete</p><div class="section-tools"><p>Finish a deck and send your exit ticket. Your teacher reviews it before the mission opens.</p><button class="btn line" data-a="refresh">${bi('refresh',16)}Refresh</button></div><div class="mission-list">${[...state.catalog].sort((a,b)=>Number(!!getWork(b.id))-Number(!!getWork(a.id))).map(d=>{const w=getWork(d.id);return `<button class="mission-row" data-a="one-mission" data-id="${d.id}"><img src="${art(d.id)}" loading="lazy" alt=""><div><h3>${esc(d.title)}</h3><small>${esc(d.hook)}</small></div><span class="status ${w?.status||''}">${bi(!w||['pending','revise'].includes(w.status)?'lock':'flag',15)}${labels(w?.status)}</span></button>`}).join('')}</div></main>`+footer();
}
async function showMission(id){
 const d=state.catalog.find(x=>x.id===id), w=getWork(id),teacher=state.user?.role==='teacher';
 if(!teacher&&(!w||['pending','revise'].includes(w.status))){
 modal(d.title,`<span class="status">${bi('lock',16)}${labels(w?.status)}</span><p>${w?.status==='pending'?'Your exit ticket is with your teacher. Your mission opens after your teacher completes the checklist and releases it.':w?.status==='revise'?'Read your teacher’s feedback. Revise your exit ticket and send it again.':'Read the lesson, try both practice questions, and send your exit ticket to your teacher.'}</p>${w?studentFeedback(w):''}<button class="btn primary" data-a="from-mission" data-id="${id}" data-s="${w?exitIndex(id):0}">${w?'Open exit ticket':'Open lesson'}</button>`);return}
 const m=await api({action:'mission',id});
 modal(`${d.title} mission`,`<span class="badge story">${teacher?'Teacher preview':labels(w.status)}</span>${w?studentFeedback(w):''}<div class="passage">${paragraphs(m.passage)}${visual(m.visual)}</div><h3>Your task</h3><p>${esc(m.task)}</p>${!teacher&&['released','retry'].includes(w.status)?`<form data-f="mission" data-id="${id}"><label>Your mission answer<textarea name="answer" rows="4" maxlength="3000" required>${esc(drafts.get(markId(id)+':mission')??w.mission_answer)}</textarea></label><p class="form-error" role="alert" tabindex="-1"></p><button class="btn primary">Send mission to teacher</button></form>`:!teacher?`<div class="note"><strong>Your mission answer</strong>${paragraphs(w.mission_answer)}</div>`:''}`,true);
}
async function render(){
 ++state.view;clearSpeech();close();const parts=location.hash.slice(1).split('/');
 if(parts[0]==='deck'){await openDeck(+parts[1],Number(parts[2])||0);return}
 window.scrollTo(0,0);
 if(parts[0]==='teacher'){
 if(state.user?.role==='teacher'){if(parts[1]==='downloads')downloadsPage();else await teacherPage();return}
 home();signIn('teacher',parts[1]==='downloads'?'teacher/downloads':'teacher');return
 }
 if(parts[0]==='missions'){await missions();return}
 home(parts[0]==='library');
}
function goSlide(n){if(n<0||n>=slideCount(state.lesson.id))return;state.slide=n;history.replaceState(null,'',`#deck/${state.lesson.id}/${n}`);renderSlide();document.querySelector('.reader-ribbon')?.scrollIntoView({block:'start'});}
document.addEventListener('input',e=>{
 if(e.target.form?.dataset.f==='quick-quiz'){
  const key=markId(state.lesson.id),answers=getExpansion(state.lesson.id).quiz.questions.map((_,i)=>e.target.form.elements['quiz'+i].value);
  quizWork.set(key,{answers,checked:false});
  document.getElementById('quiz-feedback')?.remove();
 }
 if(e.target.id==='deck-query'){state.search=e.target.value;state.limit=8;document.querySelector('#cards').innerHTML=cards();}
 if(e.target.name==='answer'){const f=e.target.form;if(f?.dataset.f==='exit')drafts.set(markId(state.lesson.id),e.target.value);if(f?.dataset.f==='mission')drafts.set(markId(+f.dataset.id)+':mission',e.target.value);}
});
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]'); if(!el||el.disabled)return;const a=el.dataset.a,id=+el.dataset.id;
 try{
 if(a==='close'){close();return}
 if(a==='student'||a==='teacher'){signIn(a,el.dataset.return||'');return}
 if(a==='account'){modal('Your account',`<p>Signed in as <strong>${esc(state.user.name)}</strong> (${esc(state.user.username)}).</p><button class="btn line" data-a="logout">Sign out</button>`);return}
 if(a==='logout'){await api('signout',{});drafts.clear();quizWork.clear();state.attempts={};await reload();close();route('home');return}
 if(a==='filter'||a==='reset'){state.category=a==='reset'?'All skills':categories[+el.dataset.i];if(a==='reset'){state.search='';document.querySelector('#deck-query').value=''}state.limit=8;document.querySelectorAll('.filter').forEach((b,i)=>{const active=categories[i]===state.category;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active)});document.querySelector('#cards').innerHTML=cards();return}
 if(a==='more'){state.limit+=8;document.querySelector('#cards').innerHTML=cards();return}
 if(a==='deck'){if(!state.user&&id!==1){signIn('student',`deck/${id}`);return}route(`deck/${id}`);return}
 if(a==='library'){route('library');return}
 if(a==='prev'||a==='next'||a==='slide'){goSlide(a==='slide'?+el.dataset.i:state.slide+(a==='next'?1:-1));return}
 if(a==='choice'){state.attempts[markId(state.lesson.id)][+el.dataset.i]=+el.dataset.j;renderSlide();document.querySelector('.answer-note')?.focus({preventScroll:true});return}
 if(a==='read'){read(document.querySelector('#slide-text')?.innerText||'');return}
 if(a==='expand'){if(document.fullscreenElement){await document.exitFullscreen();}else if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen()}else{flash('Use your browser’s full-screen view.')}return}
 if(a==='refresh'){await render();return}
 if(a==='one-mission'){await showMission(id);return}
 if(a==='from-mission'){close();route(`deck/${id}/${el.dataset.s}`);return}
 await teacherClick(a,el);
 }catch(err){errorForm(err)}
});
document.addEventListener('submit',async e=>{
 const form=e.target.closest('form[data-f]');if(!form)return;e.preventDefault();
 const button=e.submitter||form.querySelector('[type=submit],button');if(button?.disabled)return;if(button)button.disabled=true;
 const data=Object.fromEntries(new FormData(form));
 try{
 switch(form.dataset.f){
 case 'quick-quiz':{
  const answers=getExpansion(state.lesson.id).quiz.questions.map((_,i)=>data['quiz'+i].trim());
  if(answers.some(value=>!value)){flash('Write an answer for each question first.');break}
  quizWork.set(markId(state.lesson.id),{answers,checked:true});renderSlide();document.querySelector('#quiz-feedback')?.focus();break;}
 case 'signin':{
 const role=form.dataset.role, next=form.dataset.return;
 await api(form.dataset.setup==='true'?'setup':'login',{...data,role});await reload();close();route(role==='teacher'?(next==='teacher/downloads'?next:'teacher'):next||'library');break;}
 case 'exit':{const d=state.lesson;await api('exit',{lesson:d.id,answer:data.answer,practice:state.attempts[markId(d.id)],version:getWork(d.id)?.version||0});drafts.delete(markId(d.id));await reload();renderSlide();flash('Exit ticket sent to your teacher.');break;}
 case 'mission':{const id=+form.dataset.id;await api('submitMission',{lesson:id,answer:data.answer,version:getWork(id).version});drafts.delete(markId(id)+':mission');await reload();close();route('missions');flash('Mission sent for review.');break;}
 default:await teacherSubmit(form,data);
 }
 }catch(err){errorForm(err,form)}finally{if(button)button.disabled=false}
});
window.addEventListener('hashchange',()=>render().catch(err=>flash(err.message)));
window.addEventListener('pagehide',clearSpeech);
dialog.addEventListener('close',clearSpeech);
async function start(){
 state.catalog=await fetch('/catalog.json').then(r=>r.json());home();
 try{await reload()}catch(err){state.auth={};flash(err.message)}
 await render();
}
start().catch(e=>{root.innerHTML=`<main class="container inner-page"><h1>Reading Studio</h1><p>${esc(e.message)}</p><button class="btn primary" onclick="location.reload()">Try again</button></main>`});
