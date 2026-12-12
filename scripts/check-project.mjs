// Lightweight, dependency-free checks; not a substitute for docusaurus build.
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {join,relative,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(join(root,p),'utf8');
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);
const docs=walk(join(root,'docs')).filter(p=>/\.mdx?$/.test(p));
const ids=new Set();
for(const file of docs){const id=relative(join(root,'docs'),file).replaceAll('\\','/').replace(/\.mdx?$/,'');assert(!ids.has(id),`Duplicate doc ID: ${id}`);ids.add(id);assert(/^---\r?\n[\s\S]+?\r?\n---/.test(readFileSync(file,'utf8')),`Missing front matter: ${id}`);}
for(const id of ['intro','master-roadmap','01-application-engineering/overview','02-backend-and-data-engineering/overview',...Array.from({length:8},(_,i)=>`01-application-engineering/day-${String(i).padStart(2,'0')}`)])assert(ids.has(id),`Missing documentation: ${id}`);
for(const file of walk(join(root,'docs')).filter(p=>p.endsWith('_category_.json'))){const data=JSON.parse(readFileSync(file,'utf8'));if(data.link?.type==='doc'){const id=relative(join(root,'docs'),join(dirname(file),data.link.id)).replaceAll('\\','/');assert(ids.has(id)||ids.has(data.link.id),`Unknown category target ${data.link.id}`);}}
const config=read('docusaurus.config.ts');assert(config.includes('remarkPlugins: [remarkBilingual]'),'Remark plugin must be a function, not a string');assert(!config.includes('require.resolve'),'Unexpected require.resolve in config');assert(config.includes('numberPrefixParser: false'),'Numeric route prefixes must be preserved');assert(config.includes('disableSwitch: true'),'Dark-only mode missing');assert(config.includes("baseUrl: '/the-systems-engineer/'"),'Unexpected baseUrl');
const pkg=JSON.parse(read('package.json')),lock=JSON.parse(read('package-lock.json'));for(const group of ['dependencies','devDependencies'])assert.deepEqual(pkg[group],lock.packages[''][group],`Lockfile root mismatch: ${group}`);
for(const file of [...walk(join(root,'src')).filter(p=>/\.tsx?$/.test(p)),...docs,join(root,'docusaurus.config.ts')]){const content=readFileSync(file,'utf8');for(const m of content.matchAll(/["']\/docs\/([^"'\s]+)\/?["']/g)){const id=m[1].replace(/\/$/,'');assert(ids.has(id),`Broken internal route ${id} in ${relative(root,file)}`);}for(const m of content.matchAll(/from\s+['"](@site\/[^'"]+|\.[^'"]+)['"]/g)){const base=m[1].startsWith('@site/')?join(root,m[1].slice(6)):resolve(dirname(file),m[1]);assert(['','.ts','.tsx','.js','.jsx','.md','.mdx','/index.ts','/index.tsx'].some(ext=>existsSync(base+ext)),`Missing import ${m[1]} in ${relative(root,file)}`);}}
assert(!existsSync(join(root,'docs/application-engineering-01')),'Legacy sprint directory still present');
console.log(`PASS: ${ids.size} unique documents, category targets, internal routes, source imports, configuration guards and lockfile consistency.`);
