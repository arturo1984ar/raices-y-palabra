import fs from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url));
export async function unpackBible(){
  const dir=path.join(here,'bible-source');
  const manifest=JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8'));
  const chunks=await Promise.all(Array.from({length:manifest.parts},(_,i)=>fs.readFile(path.join(dir,'part-'+String(i).padStart(2,'0')+'.b64'),'utf8')));
  const raw=gunzipSync(Buffer.from(chunks.map(s=>s.trim()).join(''),'base64'));
  if(createHash('sha256').update(raw).digest('hex')!==manifest.sha256)throw Error('Biblia: checksum incorrecto');
  const corpus=JSON.parse(raw);
  if(corpus.meta.id!==manifest.id||corpus.meta.version!==manifest.version||corpus.meta.licence!=='CC0-1.0'||Object.keys(corpus.text).length!==73)throw Error('Biblia: edición incompleta o incorrecta');
  return corpus;
}
export async function buildBible(outdir='dist'){
  const corpus=await unpackBible();
  await fs.mkdir(outdir,{recursive:true});
  // Preserve every verse and metadata; serve a single lazy-loaded static asset.
  await fs.writeFile(path.join(outdir,'bible-corpus.json'),JSON.stringify(corpus));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildBible(process.argv[2]);
