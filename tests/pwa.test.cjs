const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.start_url,'/');
assert.equal(manifest.scope,'/');
for(const icon of manifest.icons){
  const bytes=fs.readFileSync(path.join(root,icon.src));
  const [w,h]=icon.sizes.split('x').map(Number);
  assert.equal(bytes.readUInt32BE(16),w);
  assert.equal(bytes.readUInt32BE(20),h);
  assert.equal(icon.type,'image/png');
}
const html=read('index.html');
assert.ok(html.includes('rel="manifest" href="/manifest.webmanifest"'));
assert.ok(html.includes('beforeinstallprompt'));
assert.ok(html.includes('serviceWorker.register("/sw.js")'));
assert.ok(html.includes('id="installApp"'));
assert.ok(html.includes('apple-touch-icon'));
const handlers={}, entries=new Map(), deleted=[];
let skipped=false,claimed=false, offline=false, fetched=0;
const response={ok:true,clone:()=>response};
const store={addAll:async reqs=>{for(const req of reqs)entries.set(req.url,response)},put:async(k,v)=>entries.set(k,v),match:async k=>entries.get(k)};
const context=vm.createContext({
 URL, Request:class{constructor(url){this.url=url}},
 Response:{error:()=>({error:true})},
 self:{location:{origin:'https://demo.test'},addEventListener:(name,cb)=>handlers[name]=cb,skipWaiting:async()=>{skipped=true;},clients:{claim:async()=>{claimed=true}}},
 caches:{open:async()=>store,keys:async()=>['raices-y-palabra-shell-v0','raices-y-palabra-shell-v6','another-app-cache'],delete:async k=>deleted.push(k)},
 fetch:async()=>{fetched++;if(offline)throw new Error('offline');return response;}
});
vm.runInContext(read('sw.js'),context);
(async()=>{
 let promise;
 handlers.install({waitUntil:p=>{promise=p}});await promise;
 assert.ok(skipped);assert.ok(entries.has('/'));assert.ok(entries.has('/manifest.webmanifest'));assert.ok(entries.has('/academic-content.js'));for(const [,file] of html.matchAll(/<script src="\/(academic-module-\d+\.js)"><\/script>/g))assert.ok(entries.has("/"+file));assert.ok(entries.has('/bible-reader.js'));assert.ok(entries.has('/bibliography.js'));assert.ok(entries.has('/academic-evidence.js'));assert.ok(entries.has('/academic-history.js'));assert.equal(entries.size,14+[...html.matchAll(/<script src="\/(academic-module-\d+\.js)"><\/script>/g)].length);
 handlers.activate({waitUntil:p=>{promise=p}});await promise;
 assert.ok(claimed);assert.deepEqual(deleted,['raices-y-palabra-shell-v0','raices-y-palabra-shell-v6']);
 const request={url:'https://demo.test/?utm_source=test',method:'GET',mode:'navigate'};
 handlers.fetch({request,respondWith:p=>{promise=p}});assert.equal(await promise,response);assert.equal(fetched,1);
 handlers.fetch({request:{url:'https://demo.test/bible-corpus.json',method:'GET'},respondWith:p=>{promise=p}});assert.equal(await promise,response);assert.ok(entries.has('/bible-corpus.json'));
 offline=true;
 handlers.fetch({request:{url:'https://demo.test/bible-corpus.json',method:'GET'},respondWith:p=>{promise=p}});assert.equal(await promise,response);
 handlers.fetch({request,respondWith:p=>{promise=p}});assert.equal(await promise,response);
 handlers.fetch({request:{url:'https://demo.test/academic-content.js',method:'GET'},respondWith:p=>{promise=p}});assert.equal(await promise,response);
 handlers.fetch({request:{url:'https://external.test/verse',method:'GET'},respondWith:()=>assert.fail('must not cache external sources')});
 console.log('PASS: manifiesto, iconos, instalación, caché sin conexión y límites de alcance');
})().catch(error=>{console.error(error);process.exitCode=1});
