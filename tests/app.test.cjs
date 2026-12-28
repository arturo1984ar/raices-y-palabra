const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const dataset=html.match(/<script id="course" type="application\/json">([\s\S]*?)<\/script>/)[1];
const source=html.match(/<script>\s*("use strict";[\s\S]*?)<\/script>/)[1];
const store=new Map, elements=new Map, listeners={};
const element=(id)=>({id,innerHTML:"",textContent:id==="course"?dataset:"",value:"",checked:false,style:{},classList:{toggle(){}},addEventListener(){},focus(){},select(){},showModal(){},close(){}});
const doc={
 getElementById(id){if(!elements.has(id))elements.set(id,element(id));return elements.get(id)},
 querySelectorAll(){return[]},
 addEventListener(type,handler){listeners[type]=handler},
};
const context=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},console,setInterval(){},setTimeout(){return 1},clearTimeout(){},Date,confirm:()=>true});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../bible-reader.js"),"utf8"),context,{filename:"bible-reader.js"});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../academic-content.js"),"utf8"),context,{filename:"academic-content.js"});
for(const [,file] of html.matchAll(/<script src="\/(academic-module-\d+\.js)"><\/script>/g))vm.runInContext(fs.readFileSync(path.join(__dirname,"../",file),"utf8"),context,{filename:file});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../bibliography.js"),"utf8"),context,{filename:"bibliography.js"});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../academic-evidence.js"),"utf8"),context,{filename:"academic-evidence.js"});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../academic-history.js"),"utf8"),context,{filename:"academic-history.js"});
vm.runInContext(source,context,{filename:"app-script.js"});
const run=x=>vm.runInContext(x,context);
context.URL=URL;
const urlCalls=[];
context.window.location={protocol:"https:",href:"https://raices-y-palabra.netlify.app/?utm_source=chatgpt.com&tema=torah&utm_medium=referral#estudio"};
context.window.history={state:null,replaceState:(state,title,url)=>urlCalls.push(url)};
run("cleanTrackingUrl()");
assert.deepEqual(urlCalls,["/?tema=torah#estudio"]);
context.window.location={protocol:"https:",href:"https://raices-y-palabra.netlify.app/"};
run("cleanTrackingUrl()");
assert.equal(urlCalls.length,1);

assert.equal(run('course.length'),48);
assert.equal(run('contexts.length'),48);
assert.equal(run('lessonPhases.length'),7);
assert.equal(run('course.length*lessonPhases.length'),336);
assert.equal(run('new Set(course.map(u=>u.id)).size'),48);
assert.equal(run('course.every((u,i)=>u.id===i+1 && u.module===Math.ceil((i+1)/4))'),true);
assert.equal(run('sessionCount()'),0);
assert.equal((doc.getElementById("view").innerHTML.match(/class="module-card"/g)||[]).length,12);
run('setPage("programa")');
assert.equal((doc.getElementById("view").innerHTML.match(/class="unit-row"/g)||[]).length,48);
run('search="Emaús";render()');
assert.ok(doc.getElementById("view").innerHTML.includes("Resurrección y Emaús"));
run('search="";study(1,1)');
assert.ok(doc.getElementById("view").innerHTML.includes("Clase magistral completa"));
run('ensure(1,1).notes="Apuntes de prueba";state.answers[1]=["Respuesta de prueba"];save()');
run('ensure(1,1).minutes=90;save()'); // Preserve old backups without exposing time entry.
assert.equal(run('get(1,1).minutes'),90);
run('shift(1,true)');
assert.equal(run('get(1,1).done'),true);
assert.equal(run('current.session'),2);
assert.ok(!doc.getElementById("view").innerHTML.includes('addMinutes'));
assert.ok(!doc.getElementById("view").innerHTML.includes('Organización sugerida'));
assert.ok(!doc.getElementById("view").innerHTML.includes("timerClock"));
assert.ok(!doc.getElementById("view").innerHTML.includes("Nota del tutor"));
run('study(1,1)');
assert.ok(doc.getElementById("view").innerHTML.includes("Qué vas a aprender"));
assert.ok(doc.getElementById("view").innerHTML.includes("Lucas 4,16–21"));
assert.ok(doc.getElementById("view").innerHTML.includes("Comprobá lo que aprendiste"));
assert.ok(doc.getElementById("view").innerHTML.includes("Plan de la unidad"));
run('state.checks["1-1"]={answers:classOneQuiz.map(q=>q.right),checked:false}');
listeners.submit({target:{id:"lessonQuiz"},preventDefault(){}});
assert.equal(run('quizScore()'),8);
assert.ok(doc.getElementById("view").innerHTML.includes("8 de 8 respuestas correctas"));
assert.equal(run('norm(JSON.parse(localStorage.getItem(STORAGE))).checks["1-1"].checked'),true);
run('state.checks["1-1"].answers[0]=0;state.checks["1-1"].checked=true;save();render()');
assert.equal(run('quizScore()'),7);
assert.ok(doc.getElementById("view").innerHTML.includes("Para repasar"));
listeners.click({target:{closest:()=>({dataset:{action:"retryQuiz"}})},preventDefault(){}});
assert.equal(run('quizScore()'),null);
assert.equal(run('state.checks["1-1"].answers.filter(x=>x!==null).length'),0);
run('study(1,2)');
assert.equal(run('publishedLessons()'),336);
assert.equal(run('foundationLessons()'),0);
assert.equal(run('Object.values(window.RaicesAcademic.lessons).length+1'),336);
assert.equal(run('Object.values(window.RaicesAcademic.lessons).reduce((n,l)=>n+l.quiz.length, classOneQuiz.length)'),1013);
assert.equal(run('Object.values(window.RaicesAcademic.lessons).every(l=>l.theory.map(t=>t[1]).join(" ").trim().split(/\\s+/).length>=140 && l.quiz.every(q=>q.why && new Set(q.choices).size===q.choices.length))'),true);
assert.equal(run('new Set(Object.values(window.RaicesAcademic.lessons).flatMap(l=>l.theory.map(t=>t[1]))).size'),run('Object.values(window.RaicesAcademic.lessons).reduce((n,l)=>n+l.theory.length,0)'));
assert.equal(run('Object.keys(window.RaicesAcademic.routes).length'),44);
assert.equal(run('Object.values(window.RaicesAcademic.routes).flat().length'),308);
assert.equal(run('course.every(u=>Array.from({length:7},(_,i)=>lessonTitle(u.id,i+1)).every(t=>t && t.length>5))'),true);
for(const ref of Object.keys(context.window.RaicesAcademic.lessons)){
 const [u,s]=ref.split('-').map(Number);
 run('study('+u+','+s+')');
 const view=doc.getElementById("view").innerHTML;
 for(const title of [context.window.RaicesAcademic.lessons[ref].level==="base"?"Material de estudio":"Clase desarrollada","Qué vas a aprender","La Escritura que vamos a estudiar","Marco bíblico, histórico y teológico","Fuentes y referencias","Comprobá lo que aprendiste"])assert.ok(view.includes(title),ref+" "+title);
 assert.ok(!view.includes("addMinutes"));
 assert.ok(!view.includes("Organización sugerida"));
 run('state.checks["'+ref+'"]={answers:quizFor('+u+','+s+').map(q=>q.right),checked:false}');
 listeners.submit({target:{id:"lessonQuiz"},preventDefault(){}});
 const count=context.window.RaicesAcademic.lessons[ref].quiz.length;
 assert.equal(run('quizScore()'),count);
 assert.ok(doc.getElementById("view").innerHTML.includes(`${count} de ${count} respuestas correctas`));
}
assert.equal(run('Object.keys(norm(JSON.parse(localStorage.getItem(STORAGE))).checks).length'),336);
run('study(1,2)');
listeners.click({target:{closest:()=>({dataset:{action:"retryQuiz"}})},preventDefault(){}});
assert.equal(run('quizScore()'),null);
assert.equal(run('quizScore(1,3)'),3);
run('study(5,1)');
assert.ok(doc.getElementById("view").innerHTML.includes("Clase desarrollada"));
assert.ok(doc.getElementById("view").innerHTML.includes("Creación en Génesis 1 y 2"));
assert.ok(doc.getElementById("view").innerHTML.includes("Comprobá lo que aprendiste"));
assert.ok(doc.getElementById("view").innerHTML.includes("Marco de la unidad: historia y teología"));
run('study(37,1)');
assert.ok(doc.getElementById("view").innerHTML.includes("Clase desarrollada"));
assert.ok(doc.getElementById("view").innerHTML.includes("Catecismo: la Eucaristía"));
run('study(45,1)');
assert.ok(doc.getElementById("view").innerHTML.includes("Clase desarrollada"));
assert.equal(run('course.every(u=>Array.from({length:7},(_,i)=>hasLesson(u.id,i+1)).every(Boolean))'),true);
assert.equal(run('Object.keys(window.RaicesAcademic.frameworks).length'),44);
assert.equal(run('Object.values(window.RaicesAcademic.lessons).every(l=>l.readings.length>=1&&l.theory.length>=1&&l.quiz.length>=1&&l.work.length>20&&l.sources.length>=1&&l.quiz.every(q=>q.right>=0&&q.right<q.choices.length))'),true);
assert.equal(run('new Set(Object.values(window.RaicesAcademic.lessons).filter(l=>l.level==="base").map(l=>l.theory[0][1])).size'),0);
run('study(48,7)');
assert.ok(doc.getElementById("view").innerHTML.includes("Presentación, reflexión y continuidad del estudio"));
assert.ok(!doc.getElementById("view").innerHTML.includes("5 a 10 minutos"));
run('study(1,2)');
assert.equal(run('sessionCount()'),1);
run('state=norm(JSON.parse(localStorage.getItem(STORAGE)))');
assert.equal(run('state.last.session'),2);
assert.equal(run('state.sessions["1-1"].notes'),"Apuntes de prueba");
assert.equal(run('state.answers[1][0]'),"Respuesta de prueba");
run('setPage("cuaderno")');
assert.ok(doc.getElementById("view").innerHTML.includes("Apuntes de prueba"));
run('notebookTab="glosario";render()');
assert.ok(doc.getElementById("view").innerHTML.includes("Torá"));
run('state.vocabulary[0].status="Dominado";save()');
assert.equal(run('norm(JSON.parse(localStorage.getItem(STORAGE))).vocabulary[0].status'),"Dominado");
run('notebookTab="conexiones";render()');
assert.ok(doc.getElementById("view").innerHTML.includes("Is 61,1-2"));
run('setPage("progreso")');
assert.ok(doc.getElementById("view").innerHTML.includes("Trabajo entregado")===false);
assert.ok(doc.getElementById("view").innerHTML.includes("Pésaj, Última Cena y Eucaristía"));
assert.equal(run('escape("<img src=x>")'),"&lt;img src=x&gt;");
run('for(const u of course)for(let s=1;s<=7;s++)ensure(u.id,s).done=true;setPage("inicio")');
assert.equal(run('sessionCount()'),336);
assert.ok(doc.getElementById("view").innerHTML.includes("Recorrido completado"));
assert.throws(()=>run('norm({version:99})'));
console.log("PASS: programa completo, sesiones, avance flexible, persistencia, notas, quiz automático, glosario, conexiones, seguridad de texto, restauración y recorrido completo.");
run('window.RaicesApp.loadAccount("student-one");ensure(1,1).notes="Private account A";save()');
assert.equal(run('window.RaicesApp.snapshot().sessions["1-1"].notes'),'Private account A');
run('state.checks["1-1"]={answers:classOneQuiz.map(q=>q.right),checked:true};save();window.RaicesApp.loadAccount("student-two")');
assert.equal(run('quizScore()'),null);
assert.equal(run('window.RaicesApp.snapshot().sessions["1-1"]'),undefined);
run('ensure(1,1).notes="Private account B";save();window.RaicesApp.loadAccount("student-one")');
assert.equal(run('window.RaicesApp.snapshot().sessions["1-1"].notes'),'Private account A');
assert.equal(run('quizScore()'),8);
run('window.RaicesApp.loadAccount(null)');
assert.equal(run('window.RaicesApp.snapshot().sessions["1-1"]'),undefined);
assert.equal(run('window.RaicesApp.legacy().sessions["1-1"].notes'),'Apuntes de prueba');
console.log("PASS: separación local de cuentas y preservación de copia anterior.");
run('window.RaicesApp.loadAccount("project-a");study(48,1)');
assert.ok(doc.getElementById("view").innerHTML.includes("Mi trabajo integrador"));
assert.equal((doc.getElementById("view").innerHTML.match(/data-project="/g)||[]).length,7);
listeners.input({target:{id:"project-1",value:"¿Cómo recibe Lucas a Isaías? <script>",dataset:{project:"1"}}});
run('study(48,7)');
assert.ok(doc.getElementById("view").innerHTML.includes("¿Cómo recibe Lucas a Isaías? &lt;script&gt;"));
listeners.input({target:{id:"project-7",value:"Continuar estudiando",dataset:{project:"7"}}});
run('prepareProject()');
assert.match(doc.getElementById("copyText").value,/¿Cómo recibe Lucas a Isaías/);
assert.match(doc.getElementById("copyText").value,/Continuar estudiando/);
assert.equal(run('norm(window.RaicesApp.snapshot()).project["7"]'),"Continuar estudiando");
run('window.RaicesApp.loadAccount("project-b")');
assert.equal(run('Object.keys(window.RaicesApp.snapshot().project).length'),0);
run('window.RaicesApp.loadAccount("project-a")');
assert.equal(run('window.RaicesApp.snapshot().project["7"]'),"Continuar estudiando");
const originalWrite=context.localStorage.setItem;
context.localStorage.setItem=()=>{throw Error("Storage unavailable")};
run('study(48,7)');
listeners.input({target:{id:"lessonNotes",dataset:{},value:"Apunte no persistido"}});
assert.equal(run('window.RaicesApp.isLocalSaved()'),false);
assert.match(doc.getElementById("noteState").textContent,/No se pudo guardar/);
context.localStorage.setItem=originalWrite;
run('save()');assert.equal(run('window.RaicesApp.isLocalSaved()'),true);
console.log("PASS: trabajo integrador de siete etapas, copia completa, separación por cuenta y alerta de almacenamiento.");
const words=text=>new Set(text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().match(/[a-z0-9]+/g)||[]);
for(const [key,lesson] of Object.entries(context.window.RaicesAcademic.lessons)){
 for(let i=0;i<lesson.quiz.length;i++)for(let j=i+1;j<lesson.quiz.length;j++){
  const a=words(lesson.quiz[i].q),b=words(lesson.quiz[j].q);
  const similarity=[...a].filter(t=>b.has(t)).length/new Set([...a,...b]).size;
  assert.ok(similarity<.65,key+": preguntas demasiado parecidas");
 }
 for(const [label,url] of lesson.sources){assert.ok(label.length>0,key+": fuente sin identificación");if(url)assert.equal(new URL(url).protocol,'https:');}
}
console.log("PASS: control de redundancia de preguntas y formato de referencias de las clases.");

// Revisión editorial: cobertura íntegra, guías, fuentes y notas complementarias.
const bib=context.window.RaicesBibliography;
const sources=Object.values(bib.sources);
assert.equal(Object.keys(bib.guides).length,48);
assert.equal(sources.length,309);
assert.equal(new Set(sources.map(s=>s.url)).size,sources.length);
for(const s of sources){
 assert.equal(new URL(s.url).protocol,'https:');
 assert.ok(s.title&&s.note&&s.category&&s.language);
 assert.ok(['directa','índice'].includes(s.verification));
}
for(const [u,guide] of Object.entries(bib.guides)){
 assert.ok(guide[0].length>100,u);
 assert.ok(guide[1].length>=2,u);
 for(const [id,note] of guide[1])assert.ok(bib.sources[id]&&note,u+': '+id);
}
for(const list of Object.values(bib.supplements))for(const [id,note] of list)assert.ok(bib.sources[id]&&note);
for(const [label,[note,...ids]] of Object.entries(bib.supplementNotes))assert.ok(note&&ids.length&&ids.every(id=>bib.sources[id]),label);
const urls=new Set(sources.map(s=>s.url));
for(const [key,l] of Object.entries(context.window.RaicesAcademic.lessons)){
 const [u,s]=key.split('-').map(Number);
 for(const [,url] of [...l.sources,...(context.window.RaicesAcademic.referenceSources?.[u]||[])])if(url)assert.ok(urls.has(url),key+': '+url);
 const readKeys=l.readings.map(([ref])=>ref.split(' · ')[0]);
 assert.equal(new Set(readKeys).size,readKeys.length,key+' lecturas repetidas');
 for(const [ref] of l.readings)for(const other of context.window.RaicesBible.parse(ref).other)assert.ok(bib.supplementNotes[other],other);
 run('study('+u+','+s+')');
 const view=doc.getElementById('view').innerHTML;
 assert.match(view,/Orientación bibliográfica de la unidad/,key);
 for(const [ref] of l.readings)for(const other of context.window.RaicesBible.parse(ref).other)assert.ok(view.includes('lectura complementaria'),other);
}
run('study(1,1)');assert.match(doc.getElementById('view').innerHTML,/Orientación bibliográfica de la unidad/);
assert.match(doc.getElementById('view').innerHTML,/retribución/);
run('study(2,6)');assert.match(doc.getElementById('view').innerHTML,/Mc 16,9–20/);
run('bibUnit="27";bibCategory="all";bibSearch="";setPage("biblioteca")');
assert.match(doc.getElementById('view').innerHTML,/Bibliografía académica/);
assert.match(run('catalogResults()'),/Septuagint/);
assert.match(run('catalogResults()'),/Félix Torres Amat/);
run('bibSearch="noexisteseguro"');assert.match(run('catalogResults()'),/No hay fuentes/);
console.log('PASS: catálogo de 309 fuentes, 48 orientaciones, 336 bibliografías y referencias complementarias completas.');

// Profundizaciones documentadas: datos, cobertura y acceso desde la sesión.
const notes=context.window.RaicesAcademic.evidence;
assert.equal(Object.keys(notes).length,85);
assert.equal(new Set(Object.keys(notes).map(k=>k.split('-')[0])).size,48);
assert.equal(sources.filter(s=>s.verification==='directa').length,309);
assert.equal(sources.filter(s=>s.verification==='índice').length,0);
for(const source of sources.filter(s=>s.verification==='índice')){
 assert.ok(source.alternativeIds?.length,source.id);
 assert.ok(source.alternativeIds.every(id=>bib.sources[id]?.verification==='directa'),source.id);
 assert.match(run('catalogEntry(bibliography.sources['+source.id+'])'),/Lectura alternativa consultada/);
}
for(const [key,note] of Object.entries(notes)){
 const [u,s]=key.split('-').map(Number);
 assert.ok(context.window.RaicesAcademic.lessons[key],key);
 assert.ok(note.body.length>300&&note.task.length>50&&note.sources.length>=1&&note.passages.length>0,key);
 for(const [id,locator] of note.sources){
  assert.ok(locator&&bib.sources[id]?.verification==='directa',key+': '+id);
  assert.ok(run('bibliographyForUnit('+u+').has('+id+')'),key+': fuente ausente de biblioteca');
 }
 run('study('+u+','+s+')');
 const view=doc.getElementById('view').innerHTML;
 assert.ok(view.includes(run('escape(window.RaicesAcademic.evidence["'+key+'"].title)')),key);
 assert.match(view,/Profundización documentada/,key);
 assert.match(view,/Lecturas bíblicas para comprobar el argumento/,key);
 assert.match(view,/Ejercicio de contraste/,key);
 for(const ref of note.passages)assert.ok(view.includes(run('escape('+JSON.stringify(ref)+')')),key+': '+ref);
}
assert.ok(run('bibliographyForUnit(6).has(183)')||run('course.some(u=>bibliographyForUnit(u.id).has(183))'));
console.log('PASS: 85 profundizaciones en 48 unidades, fuentes consultadas, bibliografía automática y alternativas verificadas.');

// Control estructural de la adaptación de la clase (no equivale a una prueba visual).
assert.match(html,/<meta name="viewport" content="width=device-width,initial-scale=1">/);
assert.match(html,/\.study-layout\{display:flex;flex-direction:column\}/);
assert.match(html,/\.study-layout > \*, \.scripture-head > \*[^}]+min-width:0/);
assert.match(html,/\.scripture, \.biblio-entry, \.editorial-evidence[^}]+overflow-wrap:anywhere/);
assert.match(html,/\.mobile-unit-route\{display:block/);
console.log('PASS: controles estructurales de adaptación móvil y agrupación de lecturas extensas.');

// Expedientes históricos: 48 unidades, fuentes directas y navegación.
const history=context.window.RaicesAcademic.history;
assert.equal(history.length,18);
assert.equal(new Set(history.map(d=>d.id)).size,18);
assert.equal(new Set(history.flatMap(d=>d.units)).size,48);
assert.equal(context.window.RaicesAcademic.historyPeriods.length,5);
for(const dossier of history){
 assert.ok(dossier.body.length>450&&dossier.limit.length>50&&dossier.task.length>40);
 for(const [id,locator] of dossier.sources){
  assert.ok(locator&&bib.sources[id]?.verification==='directa',dossier.id+': '+id);
  for(const u of dossier.units)assert.ok(run('bibliographyForUnit('+u+').has('+id+')'),dossier.id+': '+u+': '+id);
 }
}
run('setPage("biblioteca")');
const historyHtml=doc.getElementById('view').innerHTML;
assert.match(historyHtml,/Historia bíblica · cronología documentada/);
assert.equal((historyHtml.match(/data-history-id=/g)||[]).length,18);
for(let u=1;u<=48;u++){
 run('study('+u+',1)');
 const detail=doc.getElementById('view').innerHTML;
 assert.match(detail,/Historia bíblica documentada: contexto de esta unidad/,'unidad '+u);
 for(const d of history.filter(d=>d.units.includes(u)))assert.ok(detail.includes('data-history-id="'+d.id+'"'),d.id);
}
console.log('PASS: 18 expedientes históricos, 5 períodos, 48 unidades enlazadas y bibliografía comprobada.');
// Collapsed history passages are loaded only on first expansion.
const dossier=history[0];
const lazyMarkup=run('historyCard(window.RaicesAcademic.history[0])');
assert.ok(lazyMarkup.includes('data-history-readings="'+dossier.id+'"'));
assert.ok(!lazyMarkup.includes('data-bible-ref='));
const lazyBody={dataset:{},innerHTML:''};
const lazyDetails={open:false,matches:()=>false,dataset:{historyReadings:dossier.id},querySelector(sel){return sel==='[data-history-body]'?lazyBody:null;}};
listeners.toggle({target:lazyDetails});assert.equal(lazyBody.innerHTML,'');
lazyDetails.open=true;listeners.toggle({target:lazyDetails});
assert.equal(lazyBody.dataset.loaded,'1');
for(const ref of dossier.readings)assert.ok(lazyBody.innerHTML.includes('data-bible-ref="'+ref+'"'));
lazyBody.innerHTML='already hydrated';listeners.toggle({target:lazyDetails});assert.equal(lazyBody.innerHTML,'already hydrated');
console.log('PASS: carga de lecturas históricas bajo demanda.');
