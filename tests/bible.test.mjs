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
    const parsed=l.readings.flatMap(([r])=>reader.parse(r).passages);
    assert.ok(parsed.length,key+' no tiene referencia bíblica');
    for(const p of parsed)for(const r of reader.resolve(p,corpus))assert.ok(!r.missing,key+': '+p.book+' '+p.ch);
  }
  const html=awaitSourcePlaceholder();
  assert.ok(html.includes('data-bible-ref="Lucas 4,16–21"'));
  assert.ok(reader.passageHTML('Lc 4,16-21',corpus).includes(corpus.text.LUK[4][16]));
  function awaitSourcePlaceholder(){return reader.placeholder('Lucas 4,16–21');}
});
test('selección de rangos, numeración de Salmos y Joel, y referencias no bíblicas',()=>{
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
