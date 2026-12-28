import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs/promises';
import {unpackBible} from '../bible-corpus.mjs';
import vm from 'node:vm';
const ctx=vm.createContext({window:{}});
const read=async name=>fs.readFile(new URL('../'+name,import.meta.url),'utf8');
for(const file of ['bible-reader.js','academic-content.js',...Array.from({length:11},(_,i)=>'academic-module-'+String(i+2).padStart(2,'0')+'.js')])vm.runInContext(await read(file),ctx);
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
    for(const p of parsed)for(const r of reader.resolve(p,corpus))assert.ok(!r.missing,key+': '+p.book+' '+p.ch);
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
  assert.match(reader.passageHTML('Lc 4,16–21',corpus),/Variante de tradición textual/);
  assert.match(reader.passageHTML('Mc 16,9–11',corpus),/Final largo de Marcos/);
  for(const [key,l] of Object.entries(course.lessons))for(const [ref] of l.readings)for(const p of reader.parse(ref).passages)for(const row of reader.resolve(p,corpus)){
    if(p.ranges&&!row.checked&&p.book!=='PSA'&&p.book!=='JOL'){
      assert.ok(p.ranges.every(([a,z])=>row.verses.some(v=>v[0]===a)&&(!Number.isFinite(z)||row.verses.some(v=>v[0]===z))),key+': rango fuera de la edición '+ref);
    }
  }
});
