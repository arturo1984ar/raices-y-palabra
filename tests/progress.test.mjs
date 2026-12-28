import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler, validSnapshot } from '../netlify/functions/progress.mjs';

function snapshot(note=''){return {version:1,last:{unit:1,session:1},sessions:note?{'1-1':{minutes:60,done:true,notes:note}}:{},evaluations:{},answers:{},journal:[],vocabulary:[],connections:[],timer:null};}
const db=new Map();
function database(){return {sql:async(parts,...args)=>{
  const q=parts.join('?');
  if(q.includes('SELECT')){const row=db.get(args[0]);return row?[row]:[]}
  if(q.includes('INSERT')){const [id,payload]=args;if(db.has(id))return [];const row={revision:1,payload:JSON.parse(payload),updated_at:'2026-12-25T15:00:00Z'};db.set(id,row);return [row];}
  if(q.includes('UPDATE')){const [payload,id,revision]=args;const last=db.get(id);if(!last||last.revision!==revision)return [];const row={revision:revision+1,payload:JSON.parse(payload),updated_at:'2026-12-25T15:01:00Z'};db.set(id,row);return [row];}
  throw Error('Unexpected SQL');
}}}
const handler=user=>createHandler({authenticate:async()=>user?{id:user}:null,database});
const req=(method='GET',body,origin='https://school.example')=>new Request('https://school.example/api/progress',{method,headers:body?{'Content-Type':'application/json',Origin:origin}:{},body:body?JSON.stringify(body):undefined});
test('anonymous cannot access progress; state changing requests require same origin',async()=>{
  assert.equal((await handler(null)(req())).status,401);
  assert.equal((await handler('a')(req('PUT',{userId:'a',revision:0,snapshot:snapshot()},'https://evil.example'))).status,403);
});
test('per-user data separation and optimistic revision checks',async()=>{
  let first=await handler('a')(req('PUT',{userId:'a',revision:0,snapshot:snapshot('private A')}));
  assert.equal(first.status,200);assert.equal((await first.json()).revision,1);
  let b=await handler('b')(req());assert.equal((await b.json()).snapshot,null);
  let forged=await handler('b')(req('PUT',{userId:'a',revision:1,snapshot:snapshot('forged')}));
  assert.equal(forged.status,400);
  let second=await handler('a')(req('PUT',{userId:'a',revision:1,snapshot:snapshot('updated A')}));
  assert.equal((await second.json()).revision,2);
  let stale=await handler('a')(req('PUT',{userId:'a',revision:1,snapshot:snapshot('stale')}));
  assert.equal(stale.status,409);assert.equal((await stale.json()).snapshot.sessions['1-1'].notes,'updated A');
  let duplicate=await handler('a')(req('PUT',{userId:'a',revision:0,snapshot:snapshot('duplicate')}));
  assert.equal(duplicate.status,409);
  let read=await handler('a')(req());assert.equal(read.headers.get('cache-control'),'private, no-store');assert.equal((await read.json()).snapshot.sessions['1-1'].notes,'updated A');
});
test('reject invalid backups',()=>{assert.equal(validSnapshot({version:1}),false);assert.equal(validSnapshot(snapshot()),true);assert.equal(validSnapshot({...snapshot(),last:{unit:49,session:1}}),false)});

test("supports separate checks for every session and rejects invalid check keys",()=>{const checks={"1-1":{answers:[0,1],checked:true},"1-2":{answers:[null,2],checked:false},"48-7":{answers:[1],checked:true}};assert.equal(validSnapshot({...snapshot(),checks}),true);assert.equal(validSnapshot({...snapshot(),checks:{"49-1":{answers:[0],checked:true}}}),false);assert.equal(validSnapshot({...snapshot(),checks:{"2-3":{answers:[99],checked:true}}}),false);});

test('fallo temporal de identidad devuelve servicio no disponible sin exponer datos ni acceder a la base',async()=>{
  const handler=createHandler({authenticate:async()=>{throw Error('internal auth failure')},database:()=>assert.fail('no debe consultar datos sin identidad')});
  const result=await handler(req());
  assert.equal(result.status,503);assert.equal(result.headers.get('Cache-Control'),'private, no-store');
  assert.match((await result.json()).error,/servicio de cuentas no está disponible/);
});
