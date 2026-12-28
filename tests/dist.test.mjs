import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {join,extname} from 'node:path';
const dist=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
test('built distribution serves every shell resource, Bible and compiled account client',async()=>{
  const server=createServer(async(req,res)=>{
    try{const path=new URL(req.url,'http://localhost').pathname;const file=join(dist,path==='/'?'index.html':path.slice(1));
      const body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(body);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const base='http://127.0.0.1:'+server.address().port;
    const get=async p=>{const r=await fetch(base+p);assert.equal(r.status,200,p);return r;};
    const html=await(await get('/')).text();
    assert.match(html,/Mi trabajo integrador/);
    const links=[...html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)].map(m=>m[1]).filter(p=>/\.(?:js|css|png|webmanifest)$/.test(p));
    const sw=await(await get('/sw.js')).text();
    const shell=JSON.parse(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
    for(const asset of new Set([...links,...shell]))await get(asset);
    const bible=await(await get('/bible-corpus.json')).json();
    assert.equal(Object.keys(bible.text).length,73);
    const manifest=await(await get('/manifest.webmanifest')).json();
    for(const icon of manifest.icons)await get(icon.src);
    const auth=await(await get('/auth-client.js')).text();
    assert.match(auth,/\/api\/progress/);
    assert.match(auth,/Falta el respaldo en la nube/);
    assert.ok(!auth.includes("from '@netlify/identity'"));
    assert.equal((await fetch(base+'/api/progress')).status,404,'static test must not impersonate the real API');
    const files=await readdir(dist,{recursive:true});let count=0,bytes=0;
    for(const file of files){const info=await stat(join(dist,file));if(info.isFile()){count++;bytes+=info.size}}
    console.log('Distribución:',count,'archivos;',bytes,'bytes');
  }finally{await new Promise(resolve=>server.close(resolve))}
});
