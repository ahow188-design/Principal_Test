import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import pwa from './pwa.cjs';
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const path=dir+'/'+e.name;if(e.isDirectory())files.push(...await walk(path));else if(!['sw.js','_headers'].includes(e.name))files.push(path);}return files;}
await writeFile('dist/.nojekyll','');
const base=pwa.normalizeBase(process.env.BASE_PATH);
const paths=await walk('dist');const hash=createHash('sha256');hash.update(base);
for(const path of paths)hash.update(await readFile(path));
const digest=hash.digest('hex').slice(0,12);
await writeFile('dist/sw.js',pwa.createWorker(base,paths.map(p=>p.slice(5)),digest));
console.log('Precached',paths.length,'resources under',base);
