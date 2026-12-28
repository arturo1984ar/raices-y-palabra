import test from 'node:test';
import assert from 'node:assert/strict';
import { validSnapshot } from '../netlify/functions/progress-schema.mjs';
const base={version:1,last:{unit:1,session:1},sessions:{},evaluations:{},answers:{},journal:[],vocabulary:[],connections:[]};
test('legacy and new session checks are accepted',()=>{assert.equal(validSnapshot(base),true);assert.equal(validSnapshot({...base,checks:{'1-1':{answers:[null,1],checked:false},'2-7':{answers:[0,2],checked:true}}}),true)});
test('invalid or excessive checks are rejected',()=>{for(const checks of [[],{'0-1':{answers:[0],checked:true}},{'48-8':{answers:[1],checked:true}},{'1-1':{answers:[-1],checked:true}},{'1-1':{answers:[50],checked:true}},{'1-1':{answers:[0],checked:'yes'}},{'1-1':{answers:Array(31).fill(0),checked:true}}])assert.equal(validSnapshot({...base,checks}),false)});
test('structured final project is optional for old backups and validates stages and text',()=>{
  assert.equal(validSnapshot({...base,project:{'1':'Pregunta','7':'Reflexión'}}),true);
  for(const project of [[],{'0':'invalid'},{'8':'invalid'},{'3':{}},{'1':'x'.repeat(50001)}])assert.equal(validSnapshot({...base,project}),false);
});
