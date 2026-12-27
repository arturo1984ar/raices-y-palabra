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
const note='Esta edición histórica sigue la numeración de la Vulgata; puede variar respecto de las Biblias actuales. Conservamos su ortografía y presentamos el capítulo completo cuando la correspondencia de versículos no es segura.';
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
function resolve(p,corpus){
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
     (r.context&&p.ranges?'<p class="edition-note">Capítulo íntegro para contrastar la numeración; localizá el pasaje mediante el contexto.</p>':'')+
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
window.RaicesBible={parse,resolve,passageHTML,placeholder,hydrate,libraryHTML,attribution,note,source,bookRows};
})();
