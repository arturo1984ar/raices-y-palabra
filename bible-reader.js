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
