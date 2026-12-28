(function(){
"use strict";
const bookRows=[
["GEN","Génesis","Gn"],["EXO","Éxodo","Ex"],["LEV","Levítico","Lv"],["NUM","Números","Nm"],["DEU","Deuteronomio","Dt"],["JOS","Josué","Jos"],["JDG","Jueces","Jue"],["RUT","Rut","Rut"],["1SA","1 Samuel","1 Sam"],["2SA","2 Samuel","2 Sam"],["1KI","1 Reyes","1 Re"],["2KI","2 Reyes","2 Re"],["1CH","1 Crónicas","1 Cr"],["2CH","2 Crónicas","2 Cr"],["EZR","Esdras","Esd"],["NEH","Nehemías","Neh"],["TOB","Tobías","Tob"],["JDT","Judit","Jdt"],["ESG","Ester","Est"],["1MA","1 Macabeos","1 Mac"],["2MA","2 Macabeos","2 Mac"],["JOB","Job","Job"],["PSA","Salmos","Sal"],["PRO","Proverbios","Prov"],["ECC","Eclesiastés","Ecl"],["SNG","Cantar de los Cantares","Cant"],["WIS","Sabiduría","Sab"],["SIR","Eclesiástico","Eclo"],["ISA","Isaías","Is"],["JER","Jeremías","Jr"],["LAM","Lamentaciones","Lam"],["BAR","Baruc","Bar"],["EZK","Ezequiel","Ez"],["DAG","Daniel","Dn"],["HOS","Oseas","Os"],["JOL","Joel","Jl"],["AMO","Amós","Am"],["OBA","Abdías","Abd"],["JON","Jonás","Jon"],["MIC","Miqueas","Miq"],["NAM","Nahúm","Nah"],["HAB","Habacuc","Hab"],["ZEP","Sofonías","Sof"],["HAG","Ageo","Ag"],["ZEC","Zacarías","Zac"],["MAL","Malaquías","Mal"],["MAT","Mateo","Mt"],["MRK","Marcos","Mc"],["LUK","Lucas","Lc"],["JHN","Juan","Jn"],["ACT","Hechos","Hch"],["ROM","Romanos","Rom"],["1CO","1 Corintios","1 Cor"],["2CO","2 Corintios","2 Cor"],["GAL","Gálatas","Gal"],["EPH","Efesios","Ef"],["PHP","Filipenses","Flp"],["COL","Colosenses","Col"],["1TH","1 Tesalonicenses","1 Tes"],["2TH","2 Tesalonicenses","2 Tes"],["1TI","1 Timoteo","1 Tim"],["2TI","2 Timoteo","2 Tim"],["TIT","Tito","Tit"],["PHM","Filemón","Flm"],["HEB","Hebreos","Heb"],["JAS","Santiago","Sant"],["1PE","1 Pedro","1 Pe"],["2PE","2 Pedro","2 Pe"],["1JN","1 Juan","1 Jn"],["2JN","2 Juan","2 Jn"],["3JN","3 Juan","3 Jn"],["JUD","Judas","Jud"],["REV","Apocalipsis","Ap"]];
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const aliases=new Map(bookRows.flatMap(([code,name,abbr])=>[[normalize(name),code],[normalize(abbr),code]]));
aliases.set("lev","LEV"); // Variante habitual de Lv en materiales de estudio.
const names=Object.fromEntries(bookRows.map(([code,name])=>[code,name]));
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attribution='Félix Torres Amat, La Sagrada Biblia, Barcelona, Montaner y Simón (1883–1884). Transcripción digital Emendatio, CC0 1.0.';
const source='https://emendatio.reverdin.eu/es/bibles/es-torres-amat-1884/';
const note='Esta edición histórica se basa en la Vulgata y conserva su propia numeración, agrupación y variantes textuales. Indicamos las concordancias cotejadas con ediciones modernas; si la correspondencia exacta no es segura presentamos el capítulo íntegro. Conservamos la ortografía original.';
let corpusPromise;
function parse(ref){
 const result=[],other=[];let book=null;
 for(const raw of String(ref).split(' · ')[0].split(';')){
  let part=raw.trim().replace(/[–—]/g,'-');
  const match=part.match(/^(.+?)\s+(\d.*)$/);
  if(match){const code=aliases.get(normalize(match[1]));if(!code){book=null;other.push(raw.trim());continue;}book=code;part=match[2];}
  if(!book||!/^\d/.test(part)){other.push(raw.trim());book=null;continue;}
  const cross=part.match(/^(\d+),(\d+)-(\d+),(\d+)$/);
  if(cross){const [a,v,b,w]=cross.slice(1).map(Number);for(let ch=a;ch<=b;ch++)result.push({book,ch,ranges:ch===a?[[v,Infinity]]:ch===b?[[1,w]]:null});continue;}
  const range=part.match(/^(\d+)-(\d+)$/);
  if(range){for(let ch=+range[1];ch<=+range[2];ch++)result.push({book,ch,ranges:null});continue;}
  const m=part.match(/^(\d+)(?:,([\d.\-]+))?$/);
  if(!m){other.push(raw.trim());continue;}
  result.push({book,ch:+m[1],ranges:m[2]?m[2].split('.').map(s=>{const [a,b]=s.split('-').map(Number);return [a,b??a];}):null});
 }
 return {passages:result,other};
}
function psalmChapters(n){
 if(n<=8||n>=148)return [n];if(n===9||n===10)return [9];if(n<=113)return [n-1];if(n===114||n===115)return [113];if(n===116)return [114,115];if(n<=146)return [n-1];if(n===147)return [146,147];return [n];
}
// Books/chapters with recurrent numbering differences: show contextual chapters rather than potentially inaccurate selected ranges.
const uncertain=new Set(['PSA','ESG','DAG','JOL','TOB','JDT','SIR','BAR','1KI','2KI','1SA','2SA','EXO','LEV','NUM','DEU','HOS','MIC','MAL','ISA','JER','EZK','JOB','PRO','ECC','SNG','LAM','ZEC']);
function chapterNumbers(p){if(p.book==='PSA')return psalmChapters(p.ch);if(p.book==='JOL'&&p.ch===3)return [2];if(p.book==='JOL'&&p.ch===4)return [3];return [p.ch];}
// Correspondencias cotejadas por contenido (no extrapolar a versículos no revisados).
const verifiedPassages={
 "GEN:32:23-33":{segments:[[32,22,32]],url:"https://www.vatican.va/archive/ESL0506/_PX.HTM"},
 "GEN:32:6-12":{segments:[[32,5,11]],url:"https://www.vatican.va/archive/ESL0506/_PX.HTM"},
 "GEN:50:24-26":{segments:[[50,23,25]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/genesi/capitolo-50.index.html"},
 "GEN:50:24-25":{segments:[[50,23,24]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/genesi/capitolo-50.index.html"},
 "GEN:50:22-26":{segments:[[50,22,25]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/genesi/capitolo-50.index.html"},
 "EXO:40:34-38":{segments:[[40,32,36]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-40.index.html"},
 "JDG:21:25-25":{segments:[[21,24,24]],url:"https://www.vatican.va/archive/ESL0506/_P6N.HTM",note:"El último versículo de la edición histórica reúne el retorno de las tribus y la conclusión que las ediciones modernas numeran como 24–25."},
 "1KI:5:15-32":{segments:[[5,1,18]],url:"https://bible.usccb.org/bible/1kings/5"},
 "1KI:5:all":{segments:[[4,21,34],[5,1,18]],url:"https://bible.usccb.org/bible/1kings/5",note:"El capítulo 5 en la numeración moderna utilizada en esta clase corresponde al final de 1 Reyes 4 y al capítulo 5 de la edición histórica."},
 "ISA:7:1-9":{segments:[[7,1,9]],url:"https://www.vatican.va/archive/ESL0506/_P9R.HTM",note:"El orden de algunas frases de los vv. 8–9 difiere entre estas ediciones; el conjunto conserva los mismos motivos."},
 "LEV:25:8-17":{segments:[[25,8,17]],url:"https://www.vatican.va/archive/ESL0506/_P3A.HTM",note:"Los vv. 14–15 distribuyen de modo diferente las instrucciones sobre la compraventa; el intervalo completo contiene la enseñanza."},
 "HOS:6:1-6":{segments:[[6,1,6]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-6.index.html",note:"Los tres primeros versículos se distribuyen de modo diferente: Torres Amat incorpora una frase del contexto anterior en el v. 1 y reúne los vv. 2–3 modernos en el v. 3 histórico."},
 "1TH:4:13-18":{segments:[[4,12,17]],url:"https://www.vatican.va/content/bibbia/es/nuovo-testamento/lettere-paoline/tessalonicesi-1/capitolo-4.index.html"}
};
const checkedIntervals={
 "ISA:61":{ranges:[[1,4]],url:"https://www.vatican.va/archive/ESL0506/_PBB.HTM"},
 "ISA:58":{ranges:[[5,8]],url:"https://www.vatican.va/archive/ESL0506/_PB8.HTM"},
 "DEU:6":{ranges:[[4,9],[13,16],[20,25]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-6.index.html",note:"Al cotejar el v. 13, la edición histórica conserva también una frase que la moderna sitúa al final del v. 12."},
 "LEV:19":{ranges:[[2,34]],url:"https://www.vatican.va/archive/ESL0506/_P34.HTM"},
 "DAG:7":{ranges:[[2,27]],url:"https://press.vatican.va/archive/ESL0506/_PNN.HTM"},
 "EXO:12":{ranges:[[1,32]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-12.index.html"},
 "ISA:53":{ranges:[[1,12]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-53.index.html",note:"La numeración coincide; la edición histórica sigue la tradición latina y presenta diferencias interpretativas en vv. 7–9. Para el sentido del texto hebreo, cotejá la traducción moderna."},
 "ISA:7":{ranges:[[1,7],[10,17]],url:"https://www.vatican.va/archive/ESL0506/_P9R.HTM",note:"En el v. 14, la traducción histórica dice virgen, mientras que la moderna citada traduce el término hebreo como joven. Distinguir el contexto de Isaías de la recepción cristiana."},
 "1KI:8":{ranges:[[22,53]],url:"https://www.vatican.va/archive/ESL0506/_P8G.HTM"},
 "LEV:23":{ranges:[[1,44]],url:"https://www.vatican.va/archive/ESL0506/_P38.HTM"},
 "JER:31":{ranges:[[31,34]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/geremia/capitolo-31.index.html"},
 "2SA:7":{ranges:[[8,22]],url:"https://press.vatican.va/archive/ESL0506/_P7Q.HTM"},
 "ISA:40":{ranges:[[1,11]],url:"https://www.vatican.va/archive/ESL0506/_PAO.HTM",note:"En el v. 3, la puntuación y el lugar al que se vincula la expresión en el desierto difieren entre traducciones."},
 "LEV:25":{ranges:[[1,13],[16,28]],url:"https://www.vatican.va/archive/ESL0506/_P3A.HTM"},
 "EXO:19":{ranges:[[3,19]],url:"https://press.vatican.va/archive/ESL0506/_P1Z.HTM"},
 "LEV:16":{ranges:[[2,34]],url:"https://press.vatican.va/archive/ESL0506/_P31.HTM"},
 "ISA:49":{ranges:[[1,16]],url:"https://press.vatican.va/archive/ESL0506/_PAZ.HTM"},
 "DAG:12":{ranges:[[1,3]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/daniele/capitolo-12.index.html"},
 "HOS:6":{ranges:[[4,6]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-6.index.html"},
 "EXO:20":{ranges:[[1,17]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-20.index.html",note:"La fórmula histórica del v. 14 no fornicarás corresponde al mandamiento sobre el adulterio en la traducción moderna citada."}
};
function checkedPassage(p){
 const rangeKey=p.ranges?p.ranges.map(([a,z])=>a+"-"+z).join("."):"all";
 const exact=verifiedPassages[p.book+":"+p.ch+":"+rangeKey];
 if(exact)return exact;
 const checkedSubset=checkedIntervals[p.book+":"+p.ch];
 if(checkedSubset&&p.ranges?.every(([a,z])=>checkedSubset.ranges.some(([lo,hi])=>a>=lo&&z<=hi)))return {segments:p.ranges.map(([a,z])=>[p.ch,a,z]),url:checkedSubset.url,note:checkedSubset.note};
 return null;
}
function checkedPassageRows(p,corpus,check){
 const rows=new Map();
 for(const [ch,a,z] of check.segments){
  const data=corpus.text[p.book]?.[ch];
  if(!data)return null;
  const verses=Object.entries(data).map(([n,t])=>[+n,t]);
  const selected=verses.filter(([n])=>n>=a&&n<=z);
  if(selected.length!==z-a+1)return null;
  if(!rows.has(ch))rows.set(ch,{ch,p,verses,selected:[],context:false,checked:check});
  const row=rows.get(ch);
  for(const verse of selected)if(!row.selected.some(v=>v[0]===verse[0]))row.selected.push(verse);
 }
 return [...rows.values()];
}
function resolve(p,corpus){
 const checked=checkedPassage(p);if(checked){const rows=checkedPassageRows(p,corpus,checked);if(rows)return rows;}
 const book=corpus.text[p.book]||{};const chapters=chapterNumbers(p);
 return chapters.map(ch=>{
  const data=book[ch];
  if(!data)return {ch,p,missing:true};
  const verses=Object.entries(data).map(([n,t])=>[+n,t]);
  const selected=p.ranges?verses.filter(([n])=>p.ranges.some(([a,b])=>n>=a&&n<=b)):verses;
  const complete=uncertain.has(p.book)||!selected.length||p.ranges?.some(([a,b])=>!verses.some(([n])=>n===a)||(Number.isFinite(b)&&!verses.some(([n])=>n===b)));
  return {ch,p,verses,selected:complete?verses:selected,context:complete};
 });
}
function verseText(verses){return verses.map(([n,t])=>'<p class="bible-verse"><sup>'+n+'</sup> '+html(t)+'</p>').join('');}
function passageHTML(ref,corpus){
 const {passages,other}=parse(ref);let body='';
 for(const p of passages)for(const r of resolve(p,corpus)){
   const title=names[p.book]+' '+r.ch;
   if(r.missing){body+='<p class="edition-note">No se encuentra '+html(title)+' en el canon de la edición. Consultá las referencias complementarias de la clase.</p>';continue;}
   body+='<div class="bible-passage"><h4>'+html(title)+(p.book==='PSA'?' (Vulgata; Sal '+p.ch+' en la referencia moderna)':p.book==='JOL'&&r.ch!==p.ch?' (Vulgata; Jl '+p.ch+' en la referencia moderna)':'')+'</h4>'+
     (r.checked?'<p class="edition-note">Concordancia cotejada con una edición moderna: versículos '+html(r.selected.map(v=>v[0]).join(", "))+' de Torres Amat. '+html(r.checked.note||"")+' <a href="'+html(r.checked.url)+'" target="_blank" rel="noopener noreferrer">Comparar referencia moderna</a>.</p>':r.context&&p.ranges?'<p class="edition-note">Capítulo íntegro para contrastar la numeración; localizá el pasaje mediante el contexto.</p>':'')+
     (p.book==="LUK"&&p.ch===4&&r.selected.some(v=>v[0]===19)?'<p class="edition-note"><strong>Variante de tradición textual:</strong> Torres Amat, siguiendo la Vulgata histórica, incluye al final del v. 19 una mención a la retribución. El texto griego crítico y las traducciones modernas de referencia no la incluyen en Lucas 4,19. <a href="https://www.vatican.va/archive/ESL0506/_PVM.HTM" target="_blank" rel="noopener noreferrer">Comparar una traducción moderna</a>.</p>':'')+
     (p.book==="MRK"&&p.ch===16&&r.selected.some(v=>v[0]>=9)?'<p class="edition-note"><strong>Final largo de Marcos:</strong> los testimonios manuscritos no presentan una única conclusión; Mc 16,9–20 pertenece al canon católico, aunque su historia textual es distinta. <a href="https://bible.usccb.org/bible/mark/16" target="_blank" rel="noopener noreferrer">Consultar la nota textual</a>.</p>':'')+
     verseText(r.selected)+
     (r.selected.length!==r.verses.length?'<details class="bible-context"><summary>Leer capítulo completo</summary>'+verseText(r.verses)+'</details>':'')+'</div>';
 }
 if(other.length)body+='<p class="edition-note">Referencias complementarias (no forman parte de esta edición bíblica): '+html(other.join('; '))+'. Consultá la bibliografía de la sesión.</p>';
 return body||'<p class="edition-note">Esta referencia no pertenece al canon de la edición; consultá las fuentes de la clase.</p>';
}
function placeholder(ref){return '<div class="bible-text" data-bible-ref="'+html(ref)+'" aria-live="polite"><p class="muted">Cargando el texto bíblico de la edición histórica…</p></div>';}
function getCorpus(){
 if(!corpusPromise)corpusPromise=fetch('/bible-corpus.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('No se pudo leer la Biblia');return r.json();}).then(c=>{if(c.meta?.id!=='es-torres-amat-1884'||Object.keys(c.text||{}).length!==73)throw Error('Edición incorrecta');return c;}).catch(e=>{corpusPromise=null;throw e;});
 return corpusPromise;
}
function libraryHTML(){return '<section class="card bible-library"><h2>Biblia completa</h2><p>'+html(attribution)+'</p><p class="edition-note">'+html(note)+'</p><div class="formgrid"><div><label for="bibleBook">Libro</label><select id="bibleBook">'+bookRows.map(([code,name])=>'<option value="'+code+'">'+html(name)+'</option>').join('')+'</select></div><div><label for="bibleChapter">Capítulo (numeración de Torres Amat)</label><select id="bibleChapter" disabled><option>Cargando…</option></select></div></div><div data-bible-library aria-live="polite" class="bible-text">Cargando biblioteca…</div><small><a href="'+source+'" target="_blank" rel="noopener">Ficha de la edición, licencia y facsímiles</a></small></section>';}
function hydrate(root){
 if(!root?.querySelectorAll)return;
 const targets=[...root.querySelectorAll('[data-bible-ref]')];
 const library=root.querySelector('[data-bible-library]');
 if(!targets.length&&!library)return;
 getCorpus().then(c=>{
  for(const target of targets)if(target.isConnected)target.innerHTML=passageHTML(target.dataset.bibleRef,c);
  if(library?.isConnected){
   const books=root.querySelector('#bibleBook'),chapters=root.querySelector('#bibleChapter');
   if(!books||!chapters)return;
   const show=()=>{const ch=chapters.value;library.innerHTML='<div class="bible-passage"><h4>'+html(names[books.value]+' '+ch)+'</h4>'+verseText(Object.entries(c.text[books.value][ch]||{}))+'</div>';};
   const setChapters=()=>{chapters.innerHTML=Object.keys(c.text[books.value]).map(n=>'<option value="'+n+'">'+n+'</option>').join('');chapters.disabled=false;show();};
   books.addEventListener('change',setChapters);chapters.addEventListener('change',show);setChapters();
  }
 }).catch(()=>{
  for(const el of [...targets,...(library?[library]:[])])if(el.isConnected){
   el.innerHTML='<p>No se pudo cargar el texto bíblico. Verificá la conexión para descargarlo por primera vez.</p><button type="button" class="btn secondary sm">Reintentar</button>';
   el.querySelector('button').addEventListener('click',()=>hydrate(root),{once:true});
  }
 });
}
function comparisonSources(ref){return [...new Set(parse(ref).passages.map(p=>checkedPassage(p)?.url).filter(Boolean))];}
window.RaicesBible={parse,resolve,comparisonSources,passageHTML,placeholder,hydrate,libraryHTML,attribution,note,source,bookRows};
})();
