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
const note='Las lecturas muestran una adaptación editorial de Torres Amat: se actualizan grafías, tildes y algunas construcciones antiguas sin sustituir la traducción. El original se conserva para comparar. Algunas sesiones incluyen traducciones de estudio propias, identificadas expresamente. La numeración de Torres Amat puede diferir de otras Biblias.';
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
 // Cuarta revisión: correspondencias de todos los bloques contextuales del curso.
 "DEU:31:9-11":{"segments":[[31,9,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-31.index.html"},
 "PSA:119:105-105":{"segments":[[118,105,105]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-119.index.html"},
 "PSA:19:2-3":{"segments":[[18,2,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-19.index.html"},
 "EXO:7:14-18":{"segments":[[7,14,18]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-7.index.html"},
 "EXO:10:1-3":{"segments":[[10,1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-10.index.html","note":"La formulación histórica del endurecimiento del corazón destaca el abandono a la dureza; conviene compararla con la formulación de la edición moderna."},
 "EXO:23:1-9":{"segments":[[23,1,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-23.index.html"},
 "LEV:8:1-12":{"segments":[[8,1,12]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/levitico/capitolo-8.index.html","note":"Los términos de las vestiduras y los objetos rituales se traducen de modo distinto; urim y tumim aparecen explicados por la edición histórica."},
 "LEV:1:3-9":{"segments":[[1,3,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/levitico/capitolo-1.index.html"},
 "LEV:7:11-15":{"segments":[[7,11,15]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/levitico/capitolo-7.index.html"},
 "LEV:11:44-47":{"segments":[[11,44,47]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/levitico/capitolo-11.index.html"},
 "NUM:21:4-9":{"segments":[[21,4,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/numeri/capitolo-21.index.html"},
 "1SA:10:1-1":{"segments":[[10,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-1/capitolo-10.index.html","note":"La unción de Saúl corresponde al mismo versículo; las tradiciones difieren en la extensión del anuncio."},
 "1KI:4:7-19":{"segments":[[4,7,19]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-1/capitolo-4.index.html","note":"La lista de funcionarios corresponde a los mismos números, aunque la transliteración de nombres y lugares cambia."},
 "2SA:11:2-17":{"segments":[[11,2,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-2/capitolo-11.index.html"},
 "1SA:15:22-23":{"segments":[[15,22,23]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-1/capitolo-15.index.html"},
 "1SA:24:5-8":{"segments":[[24,5,8]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-1/capitolo-24.index.html"},
 "PSA:113:4-6":{"segments":[[112,4,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-113.index.html"},
 "2KI:22:8-13":{"segments":[[22,8,13]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-22.index.html"},
 "2KI:22:14-20":{"segments":[[22,14,20]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-22.index.html"},
 "2KI:23:1-3":{"segments":[[23,1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-23.index.html","note":"El v. 1 histórico añade la noticia del regreso de los enviados; la convocatoria y la renovación de la alianza corresponden al mismo bloque."},
 "ISA:36:1-20":{"segments":[[36,1,20]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-36.index.html","note":"Los cargos y las lenguas se traducen con terminología histórica diferente (Rabsaces, lengua siríaca, lengua judaica)."},
 "ISA:36:1-10":{"segments":[[36,1,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-36.index.html","note":"Los cargos y las lenguas se traducen con terminología histórica diferente (Rabsaces, lengua siríaca, lengua judaica)."},
 "LAM:1:1-5":{"segments":[[1,1,5]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/lamentazioni/capitolo-1.index.html"},
 "HOS:1:1-1":{"segments":[[1,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-1.index.html"},
 "MIC:1:1-1":{"segments":[[1,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-1.index.html"},
 "MIC:2:1-2":{"segments":[[2,1,2]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-2.index.html"},
 "MIC:2:1-5":{"segments":[[2,1,5]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-2.index.html"},
 "HOS:4:1-2":{"segments":[[4,1,2]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-4.index.html"},
 "HOS:4:1-3":{"segments":[[4,1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-4.index.html"},
 "ISA:1:10-17":{"segments":[[1,10,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-1.index.html"},
 "ISA:1:1-1":{"segments":[[1,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-1.index.html"},
 "MIC:3:9-12":{"segments":[[3,9,12]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-3.index.html"},
 "MIC:3:1-4":{"segments":[[3,1,4]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-3.index.html"},
 "HOS:14:2-5":{"segments":[[14,2,5]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-14.index.html"},
 "2KI:16:5-9":{"segments":[[16,5,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-16.index.html"},
 "ISA:10:20-22":{"segments":[[10,20,22]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-10.index.html"},
 "ISA:10:20-23":{"segments":[[10,20,23]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-10.index.html"},
 "ISA:35:5-6":{"segments":[[35,5,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-35.index.html"},
 "ISA:35:1-6":{"segments":[[35,1,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-35.index.html"},
 "ISA:12:2-6":{"segments":[[12,2,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-12.index.html"},
 "JER:25:8-11":{"segments":[[25,8,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/geremia/capitolo-25.index.html"},
 "EZK:33:21-22":{"segments":[[33,21,22]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-33.index.html"},
 "EZK:18:21-23":{"segments":[[18,21,23]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-18.index.html"},
 "EZK:18:30-32":{"segments":[[18,30,32]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-18.index.html"},
 "ISA:52:13-Infinity":{"segments":[[52,13,15]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-52.index.html","note":"El cuarto canto del Siervo comienza en 52,13. En el v. 15, Torres Amat habla de rociar o purificar, mientras que la edición moderna expresa el asombro de los pueblos."},
 "ISA:41:8-10":{"segments":[[41,8,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-41.index.html"},
 "ISA:44:24-28":{"segments":[[44,24,28]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-44.index.html"},
 "ISA:45:1-4":{"segments":[[45,1,4]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-45.index.html"},
 "ZEC:9:9-10":{"segments":[[9,9,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/zaccaria/capitolo-9.index.html"},
 "JOB:1:20-22":{"segments":[[1,20,22]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-1.index.html"},
 "JOB:1:8-8":{"segments":[[1,8,8]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-1.index.html"},
 "PSA:137:1-4":{"segments":[[136,1,4]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-137.index.html","note":"Torres Amat incluye una atribución en el v. 1 ausente de esta edición moderna; la lamentación corresponde al mismo bloque."},
 "PSA:126:1-3":{"segments":[[125,1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-126.index.html","note":"La primera parte se expresa como futuro en Torres Amat y como recuerdo en la edición moderna."},
 "PSA:126:4-6":{"segments":[[125,4,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-126.index.html","note":"La primera parte se expresa como futuro en Torres Amat y como recuerdo en la edición moderna."},
 "PSA:42:2-3":{"segments":[[41,2,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-42.index.html","note":"Se conserva la secuencia de la súplica; una invocación del estribillo se distribuye entre los vv. 6 y 7 en la edición histórica."},
 "PSA:42:6-12":{"segments":[[41,6,12]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-42.index.html","note":"Se conserva la secuencia de la súplica; una invocación del estribillo se distribuye entre los vv. 6 y 7 en la edición histórica."},
 "JOB:2:7-10":{"segments":[[2,7,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-2.index.html","note":"En 2,9, Torres Amat conserva el eufemismo semítico bendecir, que la edición moderna vierte como maldecir en este contexto."},
 "JOB:2:11-13":{"segments":[[2,11,13]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-2.index.html","note":"En 2,9, Torres Amat conserva el eufemismo semítico bendecir, que la edición moderna vierte como maldecir en este contexto."},
 "PRO:25:1-1":{"segments":[[25,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-25.index.html"},
 "PRO:22:17-21":{"segments":[[22,17,21]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-22.index.html","note":"El v. 20 presenta lecturas diferentes: tres maneras en la edición histórica, treinta sentencias en la moderna; el prólogo sapiencial corresponde al mismo bloque."},
 "ECC:1:12-18":{"segments":[[1,12,18]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-1.index.html","note":"Algunos aforismos presentan traducciones de sentido diferente; el v. 15 es un ejemplo. La concordancia indica ubicación, no identidad literal."},
 "ECC:1:2-2":{"segments":[[1,2,2]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-1.index.html","note":"Algunos aforismos presentan traducciones de sentido diferente; el v. 15 es un ejemplo. La concordancia indica ubicación, no identidad literal."},
 "SIR:1:1-10":{"segments":[[1,1,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/siracide/capitolo-1.index.html","note":"Los vv. 2–3 y 9–10 distribuyen las ideas de forma distinta y contienen variantes; la sección inicial es el pasaje paralelo, no equivalencia palabra por palabra."},
 "ECC:7:23-25":{"segments":[[7,24,26]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-7.index.html","note":"La numeración histórica en estos intervalos está desplazada un versículo: 14 moderno corresponde a 15, y 23–25 a 24–26."},
 "ECC:7:14-14":{"segments":[[7,15,15]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-7.index.html","note":"La numeración histórica en estos intervalos está desplazada un versículo: 14 moderno corresponde a 15, y 23–25 a 24–26."},
 "SIR:15:1-6":{"segments":[[15,1,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/siracide/capitolo-15.index.html","note":"La tradición histórica amplía varias expresiones y usa Iglesia para la asamblea; no presupone una institución cristiana en tiempos de Ben Sirá."},
 "PRO:8:22-31":{"segments":[[8,22,31]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-8.index.html","note":"En 8,22 la tradición histórica habla de poseer o tener consigo, y la traducción moderna de crear. La personificación sapiencial no equivale a una definición cristológica aislada."},
 "PRO:8:1-11":{"segments":[[8,1,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-8.index.html","note":"En 8,22 la tradición histórica habla de poseer o tener consigo, y la traducción moderna de crear. La personificación sapiencial no equivale a una definición cristológica aislada."},
 "ECC:2:18-23":{"segments":[[2,18,23]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-2.index.html","note":"El v. 25 presenta una diferencia relevante de traducción. Compará su formulación sin identificar ambas literalmente."},
 "ECC:2:18-26":{"segments":[[2,18,26]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-2.index.html","note":"El v. 25 presenta una diferencia relevante de traducción. Compará su formulación sin identificar ambas literalmente."},
 "SIR:24:1-12":{"segments":[[24,1,16]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/siracide/capitolo-24.index.html","note":"El Eclesiástico en la tradición de la Vulgata contiene una redacción más extensa. Se muestra el conjunto paralelo sobre la Sabiduría y su morada o su relación con la Ley; hay expansiones y cambios de sentido, especialmente en el segundo bloque."},
 "SIR:24:23-29":{"segments":[[24,32,39]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/siracide/capitolo-24.index.html","note":"El Eclesiástico en la tradición de la Vulgata contiene una redacción más extensa. Se muestra el conjunto paralelo sobre la Sabiduría y su morada o su relación con la Ley; hay expansiones y cambios de sentido, especialmente en el segundo bloque."},
 "PRO:3:5-6":{"segments":[[3,5,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-3.index.html"},
 "PRO:15:22-22":{"segments":[[15,22,22]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-15.index.html"},
 "PRO:15:1-1":{"segments":[[15,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-15.index.html"},
 "PRO:18:13-13":{"segments":[[18,13,13]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-18.index.html"},
 "PRO:4:7-7":{"segments":[[4,7,7]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-4.index.html"},
 "PRO:4:5-9":{"segments":[[4,5,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-4.index.html"},
 "DAG:9:3-10":{"segments":[[9,3,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/daniele/capitolo-9.index.html"},
 "TOB:12:6-10":{"segments":[[12,6,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/tobi/capitolo-12.index.html","note":"Las tradiciones de Tobit presentan variantes; la edición histórica menciona ayuno junto a la oración en el v. 8 y desarrolla el v. 9."},
 "ESG:4:14-16":{"segments":[[4,14,16]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/ester/capitolo-4.index.html","note":"El bloque de la decisión de Ester corresponde a los mismos números; las distintas tradiciones textuales del libro contienen ampliaciones y diferencias."},
 "BAR:4:21-22":{"segments":[[4,21,22]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/baruc/capitolo-4.index.html"},
 "BAR:4:21-29":{"segments":[[4,21,29]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/baruc/capitolo-4.index.html"},
 "DEU:17:8-13":{"segments":[[17,8,13]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-17.index.html"},
 "MIC:5:1-4":{"segments":[[5,2,5]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-5.index.html","note":"El v. 1 moderno comienza con Belén; aparece en el v. 2 histórico. La edición histórica explicita además una lectura de la mujer que dará a luz. No todas las traducciones son idénticas."},
 "PSA:146:5-9":{"segments":[[145,5,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-146.index.html","note":"La afirmación de fidelidad permanente al final del v. 6 moderno aparece al comienzo del v. 7 histórico; el bloque conserva la secuencia."},
 "PSA:37:11-11":{"segments":[[36,11,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-37.index.html"},
 "PSA:37:10-11":{"segments":[[36,10,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-37.index.html"},
 "LEV:13:45-46":{"segments":[[13,45,46]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/levitico/capitolo-13.index.html"},
 "1KI:17:17-24":{"segments":[[17,17,24]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-1/capitolo-17.index.html"},
 "2KI:4:32-37":{"segments":[[4,32,37]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-4.index.html"},
 "PSA:2:6-9":{"segments":[[2,6,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-2.index.html","note":"El v. 6 cambia de voz narrativa entre tradiciones; se mantiene el poema real y su recepción mesiánica."},
 "PSA:31:6-6":{"segments":[[30,6,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-31.index.html"},
 "PSA:16:9-11":{"segments":[[15,9,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-16.index.html"},
 "JOL:3:1-5":{"segments":[[2,28,32]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/gioele/capitolo-3.index.html","note":"El anuncio del derramamiento del Espíritu (3,1–5 moderno) se encuentra al final de Joel 2 (vv. 28–32) en la edición histórica."},
 "EXO:28:1-3":{"segments":[[28,1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-28.index.html"},
 "ISA:65:17-19":{"segments":[[65,17,19]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-65.index.html"},
 "ISA:53:all":{"segments":[[53,1,12]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-53.index.html","note":"El cuarto canto del Siervo presenta variantes significativas, en particular los vv. 9 y 11; Torres Amat incluye una recepción cristológica explícita en su redacción. El capítulo íntegro permite el contraste."},
 "EXO:19:all":{"segments":[[19,1,25]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-19.index.html"},

 "PSA:8:4-7":{segments:[[8,4,8]],url:"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-8.index.html",note:"El final del v. 7 moderno abre el v. 8 histórico, que añade la primera parte de la lista de criaturas."},
 "EZK:1:26-28":{"segments":[[1,26,28],[2,1,1]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-1.index.html","note":"El cierre del v. 28 moderno —gloria, postración y voz— está al comienzo de Ez 2,1 histórico, que contiene también el inicio del llamado."},
 "EXO:14:21-31":{"segments":[[14,21,31]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-14.index.html","note":"Los vv. 30–31 distribuyen de modo distinto la visión de los egipcios en la orilla."},
 "EXO:14:30-31":{"segments":[[14,30,31]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-14.index.html","note":"Los vv. 30–31 distribuyen de modo distinto la visión de los egipcios en la orilla."},
 "JDT:8:11-17":{"segments":[[8,10,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/giuditta/capitolo-8.index.html","note":"Las tradiciones textuales de Judit difieren en extensión y redacción. Se presenta la intervención paralela de Judit sobre no poner condiciones a Dios, no una equivalencia versículo por versículo."},

 "PSA:72:1-4":{"segments":[[71,1,4]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-72.index.html","note":"El v. 1 histórico es el título (incluye una interpretación cristiana de la edición); el v. 2 reúne los dos primeros versículos modernos."},
 "PSA:13:2-3":{"segments":[[12,1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-13.index.html","note":"El v. 1 histórico une el título y el primer lamento; los vv. 2–3 corresponden juntos al v. 3 moderno."},
 "PSA:13:2-6":{"segments":[[12,1,6]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-13.index.html","note":"El v. 1 histórico une título y lamento; se conserva el conjunto de la súplica."},
 "2KI:19:all":{"segments":[[19,1,37]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-19.index.html"},
 "TOB:4:5-11":{"segments":[[4,6,12]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/tobi/capitolo-4.index.html","note":"Las ediciones de Tobit siguen tradiciones textuales distintas. Se presenta el conjunto de los consejos sobre memoria de Dios y limosna; el v. 6 moderno tiene formulación sin equivalente íntegro en la edición histórica."},
 "TOB:4:7-11":{"segments":[[4,7,12]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/tobi/capitolo-4.index.html","note":"Los consejos sobre la limosna se distribuyen de otra manera y presentan variantes de contenido."},
 "TOB:4:15-15":{"segments":[[4,16,16]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/tobi/capitolo-4.index.html","note":"El v. 16 histórico corresponde a la regla de oro del v. 15 moderno, que también incluye un consejo sobre la bebida ausente de este versículo histórico."},
 "TOB:4:15-16":{"segments":[[4,16,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/tobi/capitolo-4.index.html","note":"Se corresponden por la regla de oro y la ayuda al necesitado; las tradiciones de Tobit presentan contenido adicional y variantes."},

 "2KI:18:all":{"segments":[[18,1,37]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-18.index.html"},
 "PSA:22:2-2.25-25":{"segments":[[21,2,2],[21,25,25]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-22.index.html","note":"El Salmo 22 moderno es el 21 de la Vulgata. El v. 25 histórico contiene además una frase que la versión moderna sitúa al final del v. 24."},
 "PSA:22:23-25":{"segments":[[21,23,25]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-22.index.html","note":"La frase sobre el linaje de Israel se distribuye de modo distinto entre los vv. 24–25."},
 "PSA:22:23-32":{"segments":[[21,23,32]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-22.index.html","note":"Al final del salmo hay diferencias de agrupación y traducción (vv. 24–25 y 30–32); el conjunto conserva la secuencia de alabanza."},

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
 "ISA:9":{"ranges":[[1,6]],"offset":1,"note":"La edición histórica comienza el capítulo con el v. 23 del capítulo 8 moderno. Por eso las referencias modernas 1–6 corresponden a 2–7 de Torres Amat.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-9.index.html"},
 "ISA:11":{"ranges":[[1,9]],"note":"En vv. 2–3 existen diferencias tradicionales en la enumeración de los dones del Espíritu.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-11.index.html"},
 "EZK:1":{"ranges":[[1,3]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-1.index.html"},
 "ISA:55":{"ranges":[[1,3],[6,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-55.index.html"},
 "JOB:3":{"ranges":[[1,10]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-3.index.html"},
 "JOB:38":{"ranges":[[1,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-38.index.html"},
 "SNG:8":{"ranges":[[6,7]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/cantico-dei-cantici/capitolo-8.index.html"},
 "JER:36":{"ranges":[[1,4],[27,28]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/geremia/capitolo-36.index.html"},
 "PRO:26":{"ranges":[[4,5]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-26.index.html"},
 "PSA:136":{"ranges":[[1,1]],"historicalChapter":135,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-136.index.html"},
 "EXO:17":{"ranges":[[1,7]],"note":"En el v. 7 la edición moderna conserva los nombres Masá y Meribá, mientras Torres Amat ofrece la interpretación de Tentación.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-17.index.html"},
 "PSA:8":{"ranges":[[4,6]],"historicalChapter":8,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-8.index.html"},
 "EXO:5":{"ranges":[[6,19]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-5.index.html"},
 "EXO:6":{"ranges":[[5,8]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-6.index.html"},
 "EXO:15":{"ranges":[[1,2]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-15.index.html"},
 "DEU:26":{"ranges":[[5,13]],"note":"En el v. 5, la tradición latina interpreta el pasaje como la amenaza de Labán contra Jacob; la moderna traduce el arameo errante. Para estudiar el hebreo, cotejá el texto moderno.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-26.index.html"},
 "EXO:21":{"ranges":[[1,6],[28,36]],"note":"En el v. 6 existe una diferencia de traducción entre ante Dios y la interpretación tradicional como jueces.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-21.index.html"},
 "EXO:22":{"ranges":[[20,26]],"offset":1,"note":"El versículo sobre restitución por robo se numera al final de Ex 21 en la edición moderna, al comienzo de Ex 22 en la histórica. El intervalo moderno 20–26 corresponde a 21–27.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-22.index.html"},
 "EXO:25":{"ranges":[[8,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-25.index.html"},
 "LEV:12":{"ranges":[[1,8]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/levitico/capitolo-12.index.html"},
 "EXO:16":{"ranges":[[13,26]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-16.index.html"},
 "PSA:78":{"ranges":[[4,8]],"historicalChapter":77,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-78.index.html"},
 "PSA:89":{"ranges":[[20,30],[39,46]],"historicalChapter":88,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-89.index.html"},

 "PSA:104":{"ranges":[[24,30]],"historicalChapter":103,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-104.index.html"},
 "PSA:23":{"ranges":[[1,6]],"historicalChapter":22,"note":"El v. 3 moderno habla de recuperar las fuerzas; Torres Amat recoge la expresión tradicional de conversión del alma.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-23.index.html"},
 "PRO:1":{"ranges":[[5,9]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/proverbi/capitolo-1.index.html"},
 "EXO:1":{"ranges":[[1,22]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-1.index.html"},
 "DEU:8":{"ranges":[[2,18]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-8.index.html"},
 "1SA:16":{"ranges":[[1,13]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-1/capitolo-16.index.html"},
 "PSA:72":{"ranges":[[12,14]],"historicalChapter":71,"note":"El v. 14 se expresa con matices distintos: violencia en la edición moderna, usura e iniquidad en Torres Amat.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-72.index.html"},
 "1KI:3":{"ranges":[[5,28]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-1/capitolo-3.index.html"},
 "ISA:6":{"ranges":[[1,13]],"note":"Los vv. 12–13 presentan diferencias de interpretación sobre la devastación y el resto; no identificarlas sin cotejar el texto moderno.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-6.index.html"},
 "SNG:2":{"ranges":[[8,17]],"note":"En el v. 17 cambia el sentido temporal del día entre traducciones.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/cantico-dei-cantici/capitolo-2.index.html"},
 "DAG:11":{"ranges":[[28,35]],"note":"La edición histórica interpreta las naves de Kitín (v. 30) como romanas; distinguir la expresión del texto y la identificación histórica.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/daniele/capitolo-11.index.html"},
 "HOS:11":{"ranges":[[1,1]],"note":"El v. 1 histórico incluye al comienzo una frase correspondiente al final del capítulo 10 moderno.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/osea/capitolo-11.index.html"},
 "PSA:110":{"ranges":[[1,7]],"historicalChapter":109,"note":"El v. 3 presenta diferencias textuales relevantes para su recepción mesiánica; contrastar ediciones.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-110.index.html"},
 "PSA:13":{"ranges":[[4,6]],"historicalChapter":12,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-13.index.html"},
 "1SA:8":{"ranges":[[4,18]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-1/capitolo-8.index.html"},
 "PSA:51":{"ranges":[[3,12]],"historicalChapter":50,"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-51.index.html"},
 "2KI:24":{"ranges":[[8,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-24.index.html"},
 "ISA:37":{"ranges":[[14,20]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-37.index.html"},
 "2KI:19":{"ranges":[[1,37]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-19.index.html"},

 "2KI:25":{"ranges":[[1,12],[27,30]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-25.index.html"},
 "PSA:22":{"ranges":[[2,23]],"historicalChapter":21,"note":"Salmo 22 en la numeración hebrea; 21 en la de la Vulgata.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/salmi/capitolo-22.index.html"},
 "2KI:18":{"ranges":[[1,37]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-18.index.html"},
 "1KI:12":{"ranges":[[1,20]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-1/capitolo-12.index.html"},
 "EZK:37":{"ranges":[[1,14]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-37.index.html"},
 "JER:7":{"ranges":[[1,11]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/geremia/capitolo-7.index.html"},
 "EXO:24":{"ranges":[[3,8]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-24.index.html"},
 "DEU:16":{"ranges":[[1,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-16.index.html"},
 "2SA:12":{"ranges":[[1,13]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/samuele-2/capitolo-12.index.html"},
 "LAM:3":{"ranges":[[17,26]],"note":"El v. 23 de Torres Amat dice felicidad donde la edición moderna traduce fidelidad; comparar el sentido de la restauración.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/lamentazioni/capitolo-3.index.html"},
 "MIC:6":{"ranges":[[6,8]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/michea/capitolo-6.index.html"},
 "JOB:42":{"ranges":[[1,9]],"note":"En los vv. 4 y 6 existen diferencias de interpretación: el texto histórico habla de escuchar y de penitencia; la edición moderna refleja de otra manera el diálogo y la retractación.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/giobbe/capitolo-42.index.html"},
 "EXO:3":{"ranges":[[7,15]],"note":"La correspondencia de versículos no resuelve por sí sola las distintas traducciones del nombre divino; leer el contexto.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/esodo/capitolo-3.index.html"},
 "DEU:5":{"ranges":[[12,15]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/pentateuco/deuteronomio/capitolo-5.index.html"},
 "2KI:17":{"ranges":[[5,23]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-storici/re-2/capitolo-17.index.html"},
 "EZK:36":{"ranges":[[24,28]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/ezechiele/capitolo-36.index.html"},
 "ISA:42":{"ranges":[[1,4]],"note":"El v. 4 presenta diferencias de traducción sobre la perseverancia del Siervo y la esperanza en su enseñanza.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/isaia/capitolo-42.index.html"},
 "ZEC:8":{"ranges":[[3,8],[16,17]],"url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-profetici/zaccaria/capitolo-8.index.html"},
 "ECC:3":{"ranges":[[1,13]],"note":"En los vv. 3, 10–12, la traducción histórica y la moderna presentan matices interpretativos importantes; contrastar especialmente el sentido del tiempo y el bien humano.","url":"https://www.vatican.va/content/bibbia/es/antico-testamento/libri-sapienziali/qoelet-ecclesiaste/capitolo-3.index.html"},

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
 if(checkedSubset&&p.ranges?.every(([a,z])=>checkedSubset.ranges.some(([lo,hi])=>a>=lo&&z<=hi)))return {segments:p.ranges.map(([a,z])=>[checkedSubset.historicalChapter??p.ch,a+(checkedSubset.offset??0),z+(checkedSubset.offset??0)]),url:checkedSubset.url,note:checkedSubset.note};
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
// Adaptación editorial conservadora del castellano histórico. Solo reglas
// declaradas y comprobables; no inferir tildes ambiguas (mas/más, el/él,
// sabia/sabía, seria/sería, hacia/hacía), ni reescribir la teología.
const orthography = new Map();
function mapWords(pairs){
 for(const pair of pairs.trim().split(/\s*;\s*/)){
  if(!pair)continue;
  const [before,after]=pair.split('=');
  if(!after)throw Error('Regla editorial incompleta: '+pair);
  if(before!==after)orthography.set(before,after);
 }
}
mapWords(`á=a; é=e; ó=o; ú=u; tí=ti; fué=fue; fuí=fui; vió=vio; dió=dio; fé=fe; pié=pie; vé=ve; dén=den; sér=ser; és=es; hé=he; há=ha; én=en; fuése=fuese; fuésemos=fuésemos; hácia=hacia; miéntras=mientras; léjos=lejos; perpétuo=perpetuo; perpétua=perpetua; perpétuos=perpetuos; perpétuas=perpetuas; órden=orden; sábio=sabio; sábia=sabia; sábios=sabios; sábias=sabias; díme=dime; díle=dile; díles=diles; estáte=estate; véte=vete; véa=vea; pués=pues; pára=para; ántes=antes; 
 dia=día; dias=días; tambien=también; despues=después; segun=según; corazon=corazón; corazones=corazones; razon=razón; razones=razones; perdon=perdón; varon=varón; varones=varones; comun=común; ningun=ningún; algun=algún; jamas=jamás; ademas=además; detras=detrás; atras=atrás; quizas=quizás; recien=recién; sermon=sermón; cañon=cañón; leon=león; ladron=ladrón; ladrones=ladrones; raton=ratón; monton=montón; rincon=rincón; balcon=balcón; carbon=carbón; baston=bastón; aguijon=aguijón; algodon=algodón; boton=botón; buzon=buzón; torreon=torreón; peon=peón; jabon=jabón; tapon=tapón; reunion=reunión; union=unión; opinion=opinión; religion=religión; region=región; legión=legión; legion=legión; guion=guion; millon=millón; peñasco=peñasco; sazon=sazón; melon=melón; reves=revés; interes=interés; frances=francés; ingles=inglés; japones=japonés; portugues=portugués; cortés=cortés; raiz=raíz; raices=raíces; rios=ríos; oir=oír; oido=oído; oidos=oídos; caido=caído; caidos=caídos; caida=caída; caidas=caídas; atraido=atraído; distraido=distraído; leido=leído; leidos=leídos; creido=creído; creidos=creídos; poseido=poseído; poseidos=poseídos; poseida=poseída; constituido=constituido; destruido=destruido; construido=construido; reir=reír; sonreir=sonreír; freir=freír; oiais=oíais; oisteis=oísteis; oiste=oíste; reiste=reíste; reisteis=reísteis; pais=país; paises=países; maiz=maíz; baul=baúl; ataud=ataúd; laud=laúd; tahur=tahúr; tahures=tahúres; ataudes=ataúdes; buho=búho; buhos=búhos; grua=grúa; gruas=grúas;  
 israel=israel; israél=israel; moysés=moisés; moyses=moisés; moises=moisés; jesus=jesús; christo=cristo; christos=cristos; antechristo=anticristo; jerusalem=jerusalén; jerusalen=jerusalén; nazareth=nazaret; egypto=egipto; egypcio=egipcio; egypcios=egipcios; egypcia=egipcia; egypcias=egipcias; egypciaca=egipciaca; babylonia=babilonia; babylonio=babilonio; babylonios=babilonios; assyria=asiria; assyrio=asirio; assyrios=asirios; syria=siria; syro=sirio; syros=sirios; syra=siria; syrophenicia=sirofenicia; ethiopia=etiopía; ethiope=etíope; ethiopes=etíopes; galiléa=galilea; galiléo=galileo; galiléos=galileos; sion=sión; madian=madián; abraham=abraham; mathéo=mateo; bartholomé=bartolomé; thessalonicenses=tesalonicenses; gólgotha=gólgota; phariséo=fariseo; phariséos=fariseos; phariseo=fariseo; phariseos=fariseos; sadducéo=saduceo; sadducéos=saduceos; philisthéo=filisteo; philisthéos=filisteos; chaldéo=caldeo; chaldéos=caldeos; chananéo=cananeo; chananéos=cananeos; amorrhéo=amorreo; amorrhéos=amorreos; jebuséo=jebuseo; jebuséos=jebuseos; iduméo=idumeo; iduméos=idumeos;
 synagoga=sinagoga; synagogas=sinagogas; synedrio=sinedrio; synonymo=sinónimo; ázymo=ázimo; ázymos=ázimos; hydria=hidria; hydrias=hidrias; myrrha=mirra; myrra=mirra; mysterio=misterio; mysterios=misterios; prophéta=profeta; prophetas=profetas; prophetico=profético; prophetica=profética`);
// Imperfectos, condicionales e hiatos con acento inequívoco. Cada raíz fue
// elegida de entre las grafías atestiguadas; no se tocan los homógrafos.
const hiatusStems=`d hab ten dec pod ven deb quer ve sal parec viv tra sub o ofrec segu volv vend cubr prosegu cab padec reñ resplandec resarc escrib serv pon pose yac sol conoc com habr har conduc persegu asist ca hu sent extend corr beb tem dirig acud descend desped ard merec conven ped correspond consum aborrec her vest mov pertenec respond conten percib tendr dorm reprend nac crec divid manten favorec bendec aflig atrev suced opon resid presid defend ceñ discurr ascend cre prorump le permanec esparc bat sufr exist resplandec deshac instru circu imped entend distribu aparec cog mor refer combat consist repet dispon met tañ añad descubr permit multiplicar proteg repart admit pretend propon establec persuad compadec impon recib resist profer romp complac recog entreten vert resarc exced derret venc acomet compon preced reduc oprim engr disolv abr atend ced carec prend ejerc difund urg exig tej sosten deten emprend encubr infund conced exclu convert herv perd rug envolv amanec desfallec circunscrib revest produc gem par perec revolv constru embellec introduc ac og abat prevalec recorr adquir distingu expel apercib fortalec concurr prohib redargü predec cumpl re fre sonre prove retra corromp remov plañ insist pac ung anunci enqu transf cr gu f porf conf desv env`.split(/\s+/);
// Evitar raíces demasiado genéricas o que producen palabras ambiguas.
const safeHiatusStems=hiatusStems.filter(x=>!['ac','og','transf','enqu','anunci','v','multiplicar','f','par'].includes(x));
for(const stem of safeHiatusStems)for(const [a,b] of [['ia','ía'],['ias','ías'],['ian','ían'],['iais','íais']])if(!orthography.has(stem+a))orthography.set(stem+a,stem+b);
for(const stem of ['sab','hac','ser'])for(const [a,b] of [['ian','ían'],['iais','íais']])orthography.set(stem+a,stem+b);
for(const stem of ['dar','har','dir','podr','habr','tendr','vendr','querr','saldr','cabr','pondr','valdr','oir','deber','estar','entrar','volver','seguir','recibir','subir','morir','comer','beber','conocer','destruir','vivir','amar','hablar','decir','cumplir','llegar','servir','llevar','pasar','hacer','dejar','guardar','tomar','responder','pedir','reinar','esperar','salvar','castigar','ver','ir','sufrir','recobrar','alcanzar','enseñar','repartir','sostener','reconocer','obtener','convertir','conceder','leer','escribir'])for(const [a,b] of [['ia','ía'],['ias','ías'],['ian','ían'],['iais','íais']]){
 if(!orthography.has(stem+a))orthography.set(stem+a,stem+b);
}
// Los presentes siguientes se han comprobado por forma completa, en lugar
// de aplicar una regla a todos los -eis (que afectaría a tiempos verbales).
for(const w of `habeis teneis sabeis haceis quereis debeis creeis conoceis podeis temeis recibireis ofreceis valeis entendeis pretendeis traeis manteneis poneis volveis respondeis comprendeis exigis procedis comeis bebeis permaneceis aborreceis ejerceis prometeis deteneis deshaceis absolveis meteis pareceis naceis rompeis perteneceis poseeis vendeis obedeceis cogeis mordeis roeis complaceis dejeis esteis andeis lleveis toqueis guardeis penseis ameis lloreis quiteis abandoneis halleis separeis observeis aparteis habiteis pareis echeis entregueis mireis escucheis paseis repareis encontreis derrameis entreis rogueis trabajeis murmureis arranqueis tomeis useis alzareis hableis canseis conturbeis ayuneis imiteis provoqueis practiqueis juzgueis turbeis ignoreis trateis irriteis extrañeis hospedeis mancheis necesiteis desconsoleis conserveis alimenteis probeis rasgueis enseñeis formeis desvieis consulteis moreis arranqueis llameis salveis libreis corteis intimideis amedrenteis extermineis alejeis pegareis abuseis descuideis calmeis condeneis publiqueis holleis celebreis maltrateis amilaneis empeñeis espereis trazareis acabeis desespereis sembreis pronuncieis dudeis perdoneis escaseeis mateis reposeis cuideis confieis afecteis acongojeis arregleis eviteis compreis deseareis vedeis senteis confirmeis escandaliceis acordeis asusteis sosegueis vengueis busqueis glorifiqueis ayudeis ganeis comuniqueis reconcilieis inquieteis alcanceis persevereis gusteis acogeis ameis `.split(/\s+/))if(w.endsWith('eis')&&!w.endsWith('reis')&&w.length>3)orthography.set(w,w.slice(0,-3)+'éis');
for(const w of `estais querais seais temais tengais hagais andais comais hayais podais vengais pensais sepais buscais vayais amais creais habitais ofrezcais deseais entrais conozcais veais acabais recibais adorais vivais sigais morais cometais salgais bebais llamais ignorais juzgais caigais escuchais sirvais volvais pongais esperais hallais hablais acordais digais llevais perezcais dejais tentais murais observais poseais entendais edificais aconsejais quedais quitais entregais gozais presentais formais matais perdonais pagais desatais abstengais detengais reconozcais oprimais peleais oigais subais pasais prestais armais endurezcais intentais guardais esforzais alcanzais respondais avergonzais aprendais juntais levantais tomais confiais jurais solazais derramais cazais contaminais echais adornais mostrais fabricais molestais llorais necesitais procedais conservais aguantais marchais quejais amotinais descubrais satisfagais expongais separais ensalzais desalentais añadais cojais cumplais ofendais emprendais cabalgais descifrais perdais prosigais repartais pecais asistais practicais cobrais gimais provocais pretendais disfrutais temblais arrojais defendais reputais empeñais cebais consolais gastais interrumpais ejecutais gobernais gloriais imitais despedazais agregais considerais arrastrais tirais despojais osais dominais encerrais torzais criais sembrais navegais comprendais encanezcais sacais pesais ajustais apellidais empleais apremiais ayunais encontrais hurtais engañais introduzcais aflijais continuais obstinais recelais encubrais saltais retozais sacrificais alimentais apacentais girais portais hollais desollais abominais trastornais adquirais nadais cantais fundais estrujais maquinais hollais despreciais ultrajais saludais orais traspasais cerrais devorais colais tragais limpiais reprobais discurrais exijais prohibais tocais aprobais acusais asustais procurais acariciais apedreais reflexionais sospechais maravillais metais maltratais imaginais rechazais convirtais obedezcais creiais contengais maldigais estimais tolerais agraviais defraudais congregais abandonais tornais destruyais enojais mantengais perseverais mintais leais crezcais entristezcais corrijais obtengais lograis litigais invocais concurrais intercedais`.split(/\s+/))if(w.endsWith('ais')&&w.length>3&&!orthography.has(w))orthography.set(w,w.slice(0,-3)+'áis');
mapWords(`mio=mío; mios=míos; mia=mía; mias=mías; via=vía; vias=vías; jóven=joven; vírgen=virgen; vírgenes=vírgenes; estátua=estatua; estátuas=estatuas; régia=regia; régias=regias; reflexion=reflexión; cuestion=cuestión; centurion=centurión; septentrion=septentrión; gravámen=gravamen; carácter=carácter; héme=heme; estátua=estatua; rédito=rédito; pharaon=faraón; joseph=josé; saul=saúl; aaron=aarón; salomon=salomón; jordan=jordán; ephraim=efraín; jonathás=jonatán; jonathán=jonatán; benjamin=benjamín; simon=simón; manassés=manasés; ezechias=ezequías; judéa=judea; nabuchodonosor=nabucodonosor; chanaan=canaán; josaphat=josafat; eliséo=eliseo; ruben=rubén; antiocho=antíoco; hebron=hebrón; iduméa=idumea; jerichó=jericó; bethel=betel; tyro=tiro; sichem=siquén; zacharias=zacarías; euphrates=éufrates; gedeon=gedeón; adam=adán; zabulon=zabulón; esther=ester; asaph=asaf; nathán=natán; timothéo=timoteo; ephod=efod; phinées=finees; phelipe=felipe; machabéo=macabeo; machabéos=macabeos; judith=judit; bethlehem=belén; laban=labán; samson=sansón; rachel=raquel; urias=urías; sidon=sidón; nephthalí=neftalí; nephthali=neftalí; cyro=ciro; baruch=baruc; thomás=tomás; martha=marta; ruth=rut; capharnaum=cafarnaún; épheso=éfeso; phenicia=fenicia; thabor=tabor; raphael=rafael; gomorrha=gomorra; bethania=betania; genezareth=genesaret; quereis=queréis; lloreis=lloréis; padeceis=padecéis; contamineis=contaminéis; sereis=seréis; hareis=haréis; vereis=veréis; comereis=comeréis; conocereis=conoceréis; ofrecereis=ofreceréis; tendreis=tendréis; direis=diréis; podreis=podréis; recibireis=recibiréis; habreis=habréis; volvereis=volveréis; poseereis=poseeréis; perecereis=pereceréis; morireis=moriréis; bebereis=beberéis; pidiereis=pidiereis; saldreis=saldréis; vivireis=viviréis; sabreis=sabréis; vendreis=vendréis; servireis=serviréis; pondreis=pondréis; caereis=caeréis; repartireis=repartiréis; oireis=oiréis; entendereis=entenderéis; cogereis=cogeréis; huireis=huiréis; recogereis=recogeréis; padecereis=padeceréis; seguireis=seguiréis; escribireis=escribiréis; conocereis=conoceréis; 
 traida=traída; traidas=traídas; traido=traído; traidos=traídos; oíd=oíd; oid=oíd; reune=reúne; reunen=reúnen; prohibe=prohíbe; prohiben=prohíben; preveia=preveía; leian=leían; leia=leía; movian=movían; caia=caía; caian=caían; decíase=se decía; acostóse=se acostó; lavóse=se lavó; partióse=se partió; desvióse=se desvió; súpolo=lo supo; metióselos=se los metió; presentábanle=le presentaban`);
// Formas enclíticas históricas de indicativo: se conserva cada pronombre y
// tiempo verbal, colocándolos delante del verbo como en el español actual.
mapWords(`díjole=le dijo; díjoles=les dijo; díjome=me dijo; díjote=te dijo; dijéronle=le dijeron; dijéronles=les dijeron; dícele=le dice; díceles=les dice; dícenle=le dicen; dícenles=les dicen; respondióle=le respondió; respondióles=les respondió; respondiéronle=le respondieron; respondiéronles=les respondieron; replicóle=le replicó; replicóles=les replicó; replicáronle=le replicaron; preguntóle=le preguntó; preguntóles=les preguntó; hablóme=me habló; hablóle=le habló; hablóles=les habló; dióle=le dio; dióles=les dio; dióme=me dio; diósele=se le dio; diéronle=le dieron; diéronles=les dieron; hízole=le hizo; hízolo=lo hizo; hízome=me hizo; hízose=se hizo; hiciéronlo=lo hicieron; volvióse=se volvió; volviéronse=se volvieron; púsose=se puso; púsole=le puso; púsola=la puso; pusiéronle=le pusieron; pusiéronse=se pusieron; fuése=se fue; fuéronse=se fueron; levantóse=se levantó; sentóse=se sentó; hallábase=se hallaba; llamábase=se llamaba; sucedióle=le sucedió; retiróse=se retiró; echóse=se echó; marchóse=se marchó; postróse=se postró; acercóse=se acercó; vióle=le vio; hirióle=le hirió; quedóse=se quedó; vistióse=se vistió; llevóme=me llevó; llevóle=le llevó; llevóse=se llevó; llamóle=le llamó; encaminóse=se encaminó; apoderóse=se apoderó; apoderáronse=se apoderaron; envióle=le envió; condújolos=los condujo; entrególe=le entregó; entrególos=los entregó; entregósele=se le entregó; hallóse=se halló; hallóle=le halló; contóle=le contó; añadióles=les añadió; mandóle=le mandó; secóse=se secó; irritóse=se irritó; juntáronse=se juntaron; dijéronse=se dijeron; paróse=se paró; encendióse=se encendió; estremeciéronse=se estremecieron; suplicóle=le suplicó; ruégote=te ruego; suplícote=te suplico; decíale=le decía; decíales=les decía; dióse=se dio; abrióse=se abrió; entróse=se entró; entregóse=se entregó; cerróse=se cerró`);
function matchCase(original,replacement){
 if(original===original.toUpperCase()&&original!==original.toLowerCase())return replacement.toUpperCase();
 if(original[0]===original[0].toUpperCase())return replacement[0].toUpperCase()+replacement.slice(1);
 return replacement;
}
function modernize(text){
 return String(text).replace(/\bJesu-Christo\b/gi,w=>matchCase(w,'jesucristo'))
 .replace(/\bmas bien\b/gi,w=>matchCase(w,'más bien'))
 .replace(/\bestaba aun con vosotros\b/gi,w=>matchCase(w,'estaba aún con vosotros'))
 .replace(/\btercero dia\b/gi,w=>matchCase(w,'tercer día'))
 .replace(/\bno sembrareis ni segareis\b/gi,w=>matchCase(w,'no sembraréis ni segaréis'))
 .replace(/\p{L}+/gu,word=>{
  const key=word.toLowerCase();
  let adjusted=orthography.get(key);
  // Sustantivos terminados en -ción/-sión: no se extrapola a otros -ion
  // ni a nombres propios salvo las equivalencias explícitas anteriores.
  if(adjusted===undefined&&/^[a-záéíóúüñ]+[cs]ion$/.test(key)&&key.length>4)adjusted=key.slice(0,-2)+'ón';
  return adjusted===undefined?word:matchCase(word,adjusted);
 });
}
function verseText(verses,adapt=false){return verses.map(([n,t])=>'<p class="bible-verse"><sup>'+n+'</sup> '+html(adapt?modernize(t):t)+'</p>').join('');}
function historicalComparison(verses,extra=''){return '<details class="bible-context"><summary>Ver texto original de Torres Amat (1883–1884)</summary>'+verseText(verses)+extra+'</details>';}
function studyEditionDetails(){return '<details class="bible-context"><summary>Ediciones y referencias bíblicas</summary><p>'+html(attribution)+'</p><p>'+html(note)+'</p><p><a href="'+source+'" target="_blank" rel="noopener noreferrer">Fuente histórica y licencia</a> · <a href="https://www.vatican.va/archive/ESL0506/_INDEX.HTM" target="_blank" rel="noopener noreferrer">El Libro del Pueblo de Dios</a></p></details>';}
// Traducción de estudio propia, cotejada con el texto griego de dominio público
// de Westcott y Hort (1881), no una edición bíblica aprobada ni una cita moderna.
const lukeNazarethStudy=[
  [16,'Jesús llegó a Nazaret, donde había crecido. Como solía hacerlo, entró en la sinagoga un sábado y se puso de pie para leer.'],
  [17,'Le dieron el rollo del profeta Isaías. Al abrirlo, encontró el pasaje que decía:'],
  [18,'«El Espíritu del Señor está sobre mí, porque me ha ungido para llevar una buena noticia a los pobres. Me ha enviado a anunciar la libertad a los cautivos, la recuperación de la vista a los ciegos y a poner en libertad a los oprimidos,'],
  [19,'a proclamar un año de favor del Señor».'],
  [20,'Volvió a enrollar el escrito, se lo devolvió al ayudante y se sentó. En la sinagoga, todos tenían la mirada fija en él.'],
  [21,'Entonces comenzó a decirles: «Hoy se ha cumplido esta Escritura mientras ustedes la escuchaban».']
];
const lukeNazarethNote='<p>La Biblia de Torres Amat, basada en una antigua edición latina, incluye en estos versículos dos expresiones adicionales: una sobre sanar a quienes tienen el corazón contrito y otra sobre el día de la retribución. No aparecen en el texto griego de Westcott y Hort utilizado para esta lectura. Es una diferencia entre las versiones transmitidas a lo largo de los siglos; no es necesario estudiarla para comprender la misión que Jesús anuncia aquí.</p><p><a href="https://www.vatican.va/archive/ESL0506/_PVM.HTM" target="_blank" rel="noopener noreferrer">Consultar El Libro del Pueblo de Dios</a>.</p>';
function isNazarethStudy(p,r){return p.book==='LUK'&&p.ch===4&&r.selected.length===6&&r.selected.every(([n],i)=>n===16+i);}
function nazarethStudyHTML(r){
 return '<div class="bible-passage"><h4>Lectura en español actual</h4><p class="muted">Traducción de estudio propia a partir del texto griego de Westcott y Hort (1881). No es una edición bíblica oficial.</p>'+verseText(lukeNazarethStudy)+
 '<details class="bible-context"><summary>Comparar con la Biblia histórica de Torres Amat (1883–1884)</summary>'+verseText(r.selected)+lukeNazarethNote+'<p><a href="https://ntarchive.org/bible/wh/luke/4/" target="_blank" rel="noopener noreferrer">Consultar el texto griego de referencia</a>.</p></details>'+
 '<details class="bible-context"><summary>Leer capítulo completo (Torres Amat, escritura actualizada)</summary>'+verseText(r.verses,true)+historicalComparison(r.verses)+'</details></div>';
}
function passageHTML(ref,corpus){
 const {passages,other}=parse(ref);let body='';
 for(const p of passages)for(const r of resolve(p,corpus)){
   const title=names[p.book]+' '+r.ch;
   if(r.missing){body+='<p class="edition-note">No se encuentra '+html(title)+' en el canon de la edición. Consultá las referencias complementarias de la clase.</p>';continue;}
   if(isNazarethStudy(p,r)){body+=nazarethStudyHTML(r);continue;}
   const differentNumbering=r.ch!==p.ch||(r.checked&&p.ranges&&!r.selected.every(([n])=>p.ranges.some(([a,z])=>n>=a&&n<=z)));
   const noteForRange=r.context&&p.ranges?'<p class="muted">La numeración de esta edición es diferente; se incluye el capítulo completo para ubicar el pasaje.</p>':differentNumbering?'<p class="muted">Los números de los versículos siguen la edición de Torres Amat.</p>':'';
   const comparison=r.checked?'<p>La lectura corresponde al pasaje indicado. Versículos en numeración de Torres Amat: '+html(r.selected.map(v=>v[0]).join(", "))+'. '+html(r.checked.note||"")+' <a href="'+html(r.checked.url)+'" target="_blank" rel="noopener noreferrer">Consultar una edición de referencia</a>.</p>':'';
   const lukeNote=(p.book==="LUK"&&p.ch===4&&r.selected.some(v=>v[0]===19))?lukeNazarethNote:'';
   const markNote=(p.book==="MRK"&&p.ch===16&&r.selected.some(v=>v[0]>=9))?'<p><strong>Final largo de Marcos:</strong> Mc 16,9–20 pertenece al canon católico, aunque algunos manuscritos antiguos terminan antes. <a href="https://bible.usccb.org/bible/mark/16" target="_blank" rel="noopener noreferrer">Consultar la nota textual</a>.</p>':'';
   body+='<div class="bible-passage"><h4>'+html(title)+'</h4>'+noteForRange+
     '<p class="muted bible-edition">Torres Amat · escritura actualizada</p>'+
     verseText(r.selected,true)+
     historicalComparison(r.selected,comparison+lukeNote+markNote)+
     (r.selected.length!==r.verses.length?'<details class="bible-context"><summary>Leer capítulo completo</summary>'+verseText(r.verses,true)+historicalComparison(r.verses)+'</details>':'')+'</div>';
 }
 if(other.length)body+='<p class="edition-note">Referencias complementarias (no forman parte de esta edición bíblica): '+html(other.join('; '))+'. Consultá la bibliografía de la sesión.</p>';
 return body||'<p class="edition-note">Esta referencia no pertenece al canon de la edición; consultá las fuentes de la clase.</p>';
}
function placeholder(ref){return '<div class="bible-text" data-bible-ref="'+html(ref)+'" aria-live="polite"><p class="muted">Cargando la lectura bíblica…</p></div>';}
function getCorpus(){
 if(!corpusPromise)corpusPromise=fetch('/bible-corpus.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('No se pudo leer la Biblia');return r.json();}).then(c=>{if(c.meta?.id!=='es-torres-amat-1884'||Object.keys(c.text||{}).length!==73)throw Error('Edición incorrecta');return c;}).catch(e=>{corpusPromise=null;throw e;});
 return corpusPromise;
}
function libraryHTML(){return '<section class="card bible-library"><h2>Biblia completa</h2><p>Torres Amat · escritura actualizada. Podés comparar cada capítulo con el original.</p>'+studyEditionDetails()+'<div class="formgrid"><div><label for="bibleBook">Libro</label><select id="bibleBook">'+bookRows.map(([code,name])=>'<option value="'+code+'">'+html(name)+'</option>').join('')+'</select></div><div><label for="bibleChapter">Capítulo (numeración de Torres Amat)</label><select id="bibleChapter" disabled><option>Cargando…</option></select></div></div><div data-bible-library aria-live="polite" class="bible-text">Cargando biblioteca…</div><small><a href="'+source+'" target="_blank" rel="noopener">Ficha de la edición, licencia y facsímiles</a></small></section>';}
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
   const show=()=>{const ch=chapters.value;library.innerHTML='<div class="bible-passage"><h4>'+html(names[books.value]+' '+ch)+'</h4>'+verseText(Object.entries(c.text[books.value][ch]||{}),true)+historicalComparison(Object.entries(c.text[books.value][ch]||{}))+'</div>';};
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
window.RaicesBible={parse,resolve,comparisonSources,passageHTML,placeholder,hydrate,libraryHTML,studyEditionDetails,modernize,attribution,note,source,bookRows};
})();
