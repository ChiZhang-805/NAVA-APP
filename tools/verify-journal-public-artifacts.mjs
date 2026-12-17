import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readdir,readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';

const root='Q:/NAVA-Workspace/App/Build/TestRuns/workspace-runs/journal-integration';
const artifact=process.env.NAVA_RELEASE_DIST || path.resolve(import.meta.dirname,'../dist');
const pages='https://chizhang-805.github.io/nava-app/';
const expectedCommit=process.env.NAVA_RELEASE_COMMIT || (await import('node:child_process')).execFileSync('git',['rev-parse','HEAD'],{cwd:import.meta.dirname, encoding:'utf8'}).trim();
const sha=data=>createHash('sha256').update(data).digest('hex');
async function get(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{'Cache-Control':'no-cache'}});
 assert.equal(response.status,200,`Failed resource: ${url}`);
 return Buffer.from(await response.arrayBuffer());
}
const source=JSON.parse((await get(`${pages}source.json`)).toString());
assert.equal(source.sourceCommit,expectedCommit);
const files=[];
async function visit(directory){
 for(const item of await readdir(path.join(artifact,directory),{withFileTypes:true})){
  const relative=`${directory}/${item.name}`;
  if(item.isDirectory())await visit(relative);else files.push(relative);
 }
}
await visit('assets');await visit('journal');
const results=[];
// Two resources at a time bound memory without starting any browser processes.
async function check(relative){
 const local=await readFile(path.join(artifact,relative));
 const publishedPages=await get(pages+relative);
 assert.equal(sha(local),sha(publishedPages),'Pages mismatch: '+relative);
 results.push({relative,sha256:sha(publishedPages)});
}
for(let index=0;index<files.length;index+=2)await Promise.all(files.slice(index,index+2).map(check));
await mkdir(root,{recursive:true});
await writeFile(path.join(root,'public-artifacts.json'),JSON.stringify({source,files:results.length,results},null,2));
console.log('Published assets verified:',results.length);
