import { mkdir, copyFile, readdir } from 'node:fs/promises';
import { build } from 'esbuild';
import {buildBible} from './bible-corpus.mjs';
await mkdir('dist/icons', {recursive:true});
for(const file of ['index.html','manifest.webmanifest','sw.js','auth.css','academic-content.js','bible-reader.js','bibliography.js','academic-evidence.js','academic-history.js']) await copyFile(file,'dist/'+file);
for(const file of await readdir('.')) if(/^academic-module-\d+\.js$/.test(file)) await copyFile(file,'dist/'+file);
for(const file of await readdir('icons')) if(file.endsWith('.png')) await copyFile('icons/'+file,'dist/icons/'+file);
await buildBible('dist');
await build({entryPoints:['auth-client.mjs'],bundle:true,minify:true,format:'esm',platform:'browser',outfile:'dist/auth-client.js',target:['es2020'],external:['next/headers']});
