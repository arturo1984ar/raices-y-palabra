import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs/promises';
import {unpackBible} from '../bible-corpus.mjs';
import vm from 'node:vm';
const ctx=vm.createContext({window:{}});
const read=async name=>fs.readFile(new URL('../'+name,import.meta.url),'utf8');
for(const file of ['bible-reader.js','academic-content.js',...Array.from({length:11},(_,i)=>'academic-module-'+String(i+2).padStart(2,'0')+'.js'),'academic-evidence.js','academic-history.js','bibliography.js'])vm.runInContext(await read(file),ctx);
const reader=ctx.window.RaicesBible,course=ctx.window.RaicesAcademic;
const corpus=await unpackBible();
test('edición católica íntegra, origen y licencia',()=>{
  assert.equal(corpus.meta.id,'es-torres-amat-1884');
  assert.equal(corpus.meta.licence,'CC0-1.0');
  assert.equal(Object.keys(corpus.text).length,73);
  assert.equal(reader.bookRows.length,73);
  const books=Object.values(corpus.text);
  assert.equal(books.reduce((n,b)=>n+Object.keys(b).length,0),1334);
  assert.equal(books.flatMap(Object.values).reduce((n,c)=>n+Object.keys(c).length,0),35807);
  for(const [code] of reader.bookRows)assert.ok(corpus.text[code]);
});
test('lecturas de 336 clases tienen capítulos accesibles y referencias complementarias separadas',()=>{
  for(const [key,l] of Object.entries(course.lessons)){
    const all=l.readings.map(([r])=>reader.parse(r));
    for(const row of all) {
      // Las fuentes no bíblicas se presentan separadamente. No permitir que
      // una abreviatura bíblica no reconocida se pierda silenciosamente.
      for(const other of row.other) assert.match(other,/^(Catecismo|Dei Verbum|Nostra aetate|Josefo|Regla de la Comunidad|Sal 151 \(tradición griega\)|1QIsa|Pirkei Avot|Mishná Yadayim|PCB,)/,key+': referencia sin reconocer '+other);
    }
    const parsed=all.flatMap(r=>r.passages);
    assert.ok(parsed.length,key+' no tiene referencia bíblica');
    for(const p of parsed)for(const r of reader.resolve(p,corpus))assert.ok(!r.missing&&!r.context&&r.selected.length,key+': '+p.book+' '+p.ch);
  }
  const html=awaitSourcePlaceholder();
  assert.ok(html.includes('data-bible-ref="Lucas 4,16–21"'));
  assert.ok(reader.passageHTML('Lc 4,16-21',corpus).includes(corpus.text.LUK[4][16]));
  function awaitSourcePlaceholder(){return reader.placeholder('Lucas 4,16–21');}
});
test('selección de rangos, numeración de Salmos y Joel, y referencias no bíblicas',()=>{
  assert.equal(reader.parse('Lev 19,18').passages[0].book,'LEV');
  const p=reader.parse('Lc 24,25–27.44–49; Is 52,13–53,12; Dei Verbum 12');
  assert.equal(p.passages.length,3);
  assert.equal(p.other.length,1);
  const l=reader.resolve(p.passages[0],corpus)[0];
  assert.equal(l.selected.length,9);
  assert.equal(reader.resolve(reader.parse('Sal 23,1–3').passages[0],corpus)[0].ch,22);
  assert.equal(reader.resolve(reader.parse('Jl 3,1–5').passages[0],corpus)[0].ch,2);
  assert.equal(reader.parse('Sal 151 (tradición griega)').passages.length,0);
  assert.match(reader.passageHTML('Lc 4,16',corpus),/Leer capítulo completo/);
  assert.match(reader.passageHTML('Dei Verbum 12',corpus),/Referencias complementarias/);
});

test('concordancias verificadas de versificación y variantes textuales',()=>{
  const cases=[
    ['Gn 32,23–33',32,22,32],['Gn 32,6–12',32,5,11],
    ['Gn 50,24–26',50,23,25],['Gn 50,24–25',50,23,24],['Gn 50,22–26',50,22,25],
    ['Ex 40,34–38',40,32,36],['Jue 21,25',21,24,24],
    ['1 Re 5,15–32',5,1,18],['1 Tes 4,13–18',4,12,17],
    ['Is 61,1–2',61,1,2],['Is 58,5–8',58,5,8],['Lev 25,8–12',25,8,12]
  ];
  for(const [ref,ch,a,z] of cases){
    const [p]=reader.parse(ref).passages;
    assert.ok(p,ref);
    const [row]=reader.resolve(p,corpus);
    assert.equal(row.ch,ch,ref);
    assert.ok(row.checked,ref);
    assert.equal(row.selected[0][0],a,ref);
    assert.equal(row.selected.at(-1)[0],z,ref);
    assert.equal(row.selected.length,z-a+1,ref);
  }
  const rows=reader.resolve(reader.parse('1 Re 5').passages[0],corpus);
  assert.equal(rows.length,2);
  assert.deepEqual(Array.from(rows.map(r=>[r.ch,r.selected[0][0],r.selected.at(-1)[0]]),r=>Array.from(r)),[[4,21,34],[5,1,18]]);
  const nazareth=reader.passageHTML('Lc 4,16–21',corpus);
  assert.match(nazareth,/Lectura en español actual/);
  assert.match(nazareth,/Traducción de estudio propia/);
  assert.match(nazareth,/No es una edición bíblica oficial/);
  assert.doesNotMatch(nazareth,/Variante de tradición textual/);
  assert.ok(nazareth.indexOf('Jesús llegó a Nazaret')<nazareth.indexOf('<details'));
  assert.ok(nazareth.indexOf('Habiendo ido á Nazareth')>nazareth.indexOf('<details'));
  assert.ok(nazareth.indexOf('el dia de la retribucion')>nazareth.indexOf('<details'));
  assert.equal((nazareth.split('<details')[0].match(/class="bible-verse"/g)||[]).length,6);
  assert.match(reader.passageHTML('Lc 4,19',corpus),/<details[^>]*><summary>Ver texto original de Torres Amat/);
  assert.match(reader.passageHTML('Mc 16,9–11',corpus),/Final largo de Marcos/);
  for(const [key,l] of Object.entries(course.lessons))for(const [ref] of l.readings)for(const p of reader.parse(ref).passages)for(const row of reader.resolve(p,corpus)){
    if(p.ranges&&!row.checked&&p.book!=='PSA'&&p.book!=='JOL'){
      assert.ok(p.ranges.every(([a,z])=>row.verses.some(v=>v[0]===a)&&(!Number.isFinite(z)||row.verses.some(v=>v[0]===z))),key+': rango fuera de la edición '+ref);
    }
  }
});

test('concordancias adicionales por contenido y límites de la comprobación',()=>{
 const cases=[
  ['Dt 6,4–9',4,9],['Dt 6,13–16',13,16],['Dt 6,20–25',20,25],
  ['Lv 19,2–34',2,34],['Dn 7,2–27',2,27],['Ex 12,1–32',1,32],
  ['Is 53,1–12',1,12],['Is 7,1–9',1,9],['Is 7,10–17',10,17],
  ['1 Re 8,22–53',22,53],['Lv 23,1–44',1,44],['Jr 31,31–34',31,34],
  ['2 Sam 7,8–22',8,22],['Is 40,1–11',1,11],['Lv 25,8–17',8,17],
  ['Ex 19,3–19',3,19],['Lv 16,2–34',2,34],['Is 49,1–16',1,16],
  ['Dn 12,1–3',1,3],['Os 6,1–6',1,6],['Os 6,4–6',4,6],['Ex 20,1–17',1,17]
 ];
 const sources=Object.values(ctx.window.RaicesBibliography.sources);
 for(const [ref,a,z] of cases){
  const [p]=reader.parse(ref).passages;
  const [r]=reader.resolve(p,corpus);
  assert.ok(r.checked&&!r.context,ref);
  assert.equal(r.selected[0][0],a,ref);
  assert.equal(r.selected.at(-1)[0],z,ref);
  assert.equal(r.selected.length,z-a+1,ref);
  assert.ok(sources.some(s=>s.url===r.checked.url&&s.verification==='directa'),ref);
  assert.ok(reader.comparisonSources(ref).includes(r.checked.url),ref);
 }
 for(const ref of ['Dt 6,10','Lv 25,14–15','Is 7,8–9','Os 6,2–3','Is 40,12–15']){
  const [r]=reader.resolve(reader.parse(ref).passages[0],corpus);
  assert.ok(!r.checked&&r.context,ref);
 }
 assert.match(reader.passageHTML('Is 7,14',corpus),/traduc.*joven/);
 assert.match(reader.passageHTML('Os 6,1–6',corpus),/distribuyen de modo diferente/);
 assert.match(reader.passageHTML('Lv 25,8–17',corpus),/compraventa/);
});
test('lecturas de profundización, cobertura y fuentes de concordancia',()=>{
 const sources=Object.values(ctx.window.RaicesBibliography.sources);
 let groups=0,blocks=0;
 for(const [key,n] of Object.entries(course.evidence)){
  for(const ref of n.passages){
   groups++;
   const p=reader.parse(ref);assert.equal(p.other.length,0,key+': '+ref);
   assert.ok(p.passages.length,key+': '+ref);
   for(const passage of p.passages)for(const row of reader.resolve(passage,corpus)){
    blocks++;assert.ok(!row.missing&&!row.context&&row.selected.length,key+': '+ref);
    if(row.checked)assert.ok(sources.some(s=>s.url===row.checked.url&&s.verification==='directa'),ref);
    if(passage.ranges&&!row.checked&&!['PSA','JOL'].includes(passage.book))assert.ok(passage.ranges.every(([a,z])=>row.verses.some(v=>v[0]===a)&&(!Number.isFinite(z)||row.verses.some(v=>v[0]===z))),key+': '+ref);
   }
  }
 }
 assert.equal(groups,180);assert.equal(blocks,181);
});

test('concordancias adicionales de capítulos, numeración y tradiciones',()=>{
 const cases=[
  ['Is 9,5–6',[[9,6,7]]],['Ex 22,20–26',[[22,21,27]]],
  ['Sal 22,23–32',[[21,23,32]]],['Sal 13,2–6',[[12,1,6]]],
  ['Tob 4,15',[[4,16,16]]],['Jdt 8,11–17',[[8,10,17]]],
  ['Ez 1,26–28',[[1,26,28],[2,1,1]]]
 ];
 const sources=Object.values(ctx.window.RaicesBibliography.sources);
 for(const [ref,expected] of cases){
  const rows=reader.resolve(reader.parse(ref).passages[0],corpus);
  assert.deepEqual(Array.from(rows,r=>[r.ch,r.selected[0][0],r.selected.at(-1)[0]]),expected,ref);
  for(const r of rows){
   assert.ok(r.checked&&!r.context,ref);
   assert.ok(sources.some(s=>s.url===r.checked.url&&s.verification==='directa'),ref);
  }
 }
 assert.match(reader.passageHTML('Tob 4,15',corpus),/regla de oro/);
 assert.match(reader.passageHTML('Jdt 8,11–17',corpus),/tradiciones textuales/);
 assert.match(reader.passageHTML('Ez 1,26–28',corpus),/comienzo de Ez 2,1/);
 const [uncertain]=reader.resolve(reader.parse('Is 9,7').passages[0],corpus);
 assert.ok(uncertain.context&&!uncertain.checked);
});

test('cierre del cotejo de las lecturas asignadas',()=>{
 const cases=[
  ['Jl 3,1–5',[[2,28,32]]],['Miq 5,1–4',[[5,2,5]]],
  ['Ecl 7,14',[[7,15,15]]],['Ecl 7,23–25',[[7,24,26]]],
  ['Eclo 24,1–12',[[24,1,16]]],['Eclo 24,23–29',[[24,32,39]]],
  ['Is 52,13–53,12',[[52,13,15],[53,1,12]]],['Ex 19',[[19,1,25]]]
 ];
 const sources=Object.values(ctx.window.RaicesBibliography.sources);
 for(const [ref,expected] of cases){
  const rows=reader.parse(ref).passages.flatMap(p=>reader.resolve(p,corpus));
  assert.deepEqual(Array.from(rows,r=>[r.ch,r.selected[0][0],r.selected.at(-1)[0]]),expected,ref);
  for(const r of rows){
   assert.ok(r.checked&&!r.context,ref);
   assert.ok(sources.some(s=>s.url===r.checked.url&&s.verification==='directa'),ref);
  }
 }
 let groups=0,blocks=0,checked=0;
 for(const l of Object.values(course.lessons))for(const [ref] of l.readings){
  groups++;
  for(const p of reader.parse(ref).passages)for(const row of reader.resolve(p,corpus)){
   blocks++;
   assert.ok(!row.missing&&!row.context&&row.selected.length,ref);
   if(row.checked){checked++;assert.ok(sources.some(s=>s.url===row.checked.url&&s.verification==='directa'),ref);}
  }
 }
 assert.equal(groups,653);assert.equal(blocks,1589);assert.equal(checked,556);
});

test('lecturas de los expedientes históricos: referencias y concordancias intactas',()=>{
 const sources=Object.values(ctx.window.RaicesBibliography.sources);
 let groups=0,blocks=0;
 for(const d of course.history)for(const ref of d.readings){
  groups++;
  const parsed=reader.parse(ref);assert.ok(parsed.passages.length&&!parsed.other.length,d.id+': '+ref);
  for(const p of parsed.passages)for(const r of reader.resolve(p,corpus)){
   blocks++;
   assert.ok(!r.context&&!r.missing&&r.selected.length,d.id+': '+ref);
   if(r.checked)assert.ok(sources.some(s=>s.url===r.checked.url&&s.verification==='directa'),ref);
  }
 }
 assert.equal(groups,47);assert.equal(blocks,83);
});


test('adaptación editorial: distingue texto principal, original y traducción propia',()=>{
 const text=reader.passageHTML('Lucas 24,25-27.44-49',corpus);
 const primary=text.split('<details')[0];
 assert.match(primary,/Moisés/);
 assert.match(primary,/Jerusalén/);
 assert.match(primary,/Cristo/);
 assert.match(primary,/Les dijo en seguida/);
 assert.match(primary,/aún con vosotros/);
 assert.equal((primary.match(/Moisés/g)||[]).length,2);
 assert.doesNotMatch(primary,/Moysés|Jerusalem|Christo|Díjoles/);
 assert.match(text.split('<details')[1],/Moysés/);
 assert.match(text.split('<details')[1],/Jerusalem/);
 assert.equal((primary.match(/class="bible-verse"/g)||[]).length,9);
 for(const ref of ['Is 61,1–2','Is 58,6','Lv 25,8–12','Mt 5,1–12','Jdt 8','Sab 2,12–20','1 Mac 2,42–48','Ap 21,1–4']){
  const html=reader.passageHTML(ref,corpus);
  assert.match(html,/Torres Amat · escritura actualizada/,ref);
  assert.match(html,/<details class="bible-context"><summary>Ver texto original de Torres Amat/,ref);
  assert.doesNotMatch(html.split('<details')[0],/Moysés|Jerusalem|Israél|Christo|synagoga/,ref);
 }
 assert.equal(reader.modernize('Mas él dijo que el hombre es sabio y que hacia el este hay paz.'),'Mas él dijo que el hombre es sabio y que hacia el este hay paz.');
 assert.equal(reader.modernize('La tierra empero estaba informe y vacía, y las tinieblas cubrian la superficie.'),'La tierra empero estaba informe y vacía, y las tinieblas cubrían la superficie.');
 assert.equal(reader.modernize('Díjoles: fué Moysés á Jerusalem, y vió á Jesus.'),'Les dijo: fue Moisés a Jerusalén, y vio a Jesús.');
 assert.equal(reader.modernize('No sembrareis ni segareis.'),'No sembraréis ni segaréis.');
 assert.match(reader.studyEditionDetails(),/<summary>Ediciones y referencias bíblicas<\/summary>/);
});
test('aplicación del criterio al corpus íntegro sin modificar los datos de origen',()=>{
 let books=0,total=0,changed=0;
 for(const chapters of Object.values(corpus.text)){
  let edited=0;
  for(const verses of Object.values(chapters))for(const original of Object.values(verses)){
   total++;
   const revised=reader.modernize(original);
   assert.ok(revised.trim());
   assert.doesNotMatch(revised,/\b(?:Moysés|Jerusalem|Israél|Christo|synagoga)\b/i);
   assert.equal(reader.modernize(revised),revised);
   if(revised!==original){changed++;edited++}
  }
  if(edited)books++;
 }
 assert.equal(total,35807);
 assert.equal(books,73);
 assert.ok(changed>28000);
 assert.match(corpus.text.LUK[24][27],/Moysés/);
});
test('todas las lecturas asignadas muestran la escritura actualizada y la comparación cerrada',()=>{
 const refs=[...Object.values(course.lessons).flatMap(l=>l.readings.map(r=>r[0])), 'Lucas 4,16–21','Isaías 61,1–2','Isaías 58,6','Levítico 25,8–12','Lucas 24,25–27.44–49'];
 assert.equal(refs.length,658);
 let assessed=0;
 for(const ref of refs){
  const parsed=reader.parse(ref);
  for(const p of parsed.passages)for(const row of reader.resolve(p,corpus)){
   assert.ok(!row.missing&&!row.context&&row.selected.length,ref);
   for(const [n,original] of row.selected){
    assert.ok(reader.modernize(original).length,ref+' v.'+n);
   }
  }
  if(parsed.passages.length){
   const html=reader.passageHTML(ref,corpus);
   assert.ok(html.includes('escritura actualizada')||html.includes('Lectura en español actual'),ref);
   assert.match(html,/<details class="bible-context"><summary>(?:Ver texto original|Comparar con la Biblia histórica)/,ref);
   assert.doesNotMatch(html,/<details[^>]*\sopen(?:\s|=|>)/,ref);
   assessed++;
  }
 }
 assert.ok(assessed>=640);
});
