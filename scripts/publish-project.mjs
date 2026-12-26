import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {publishProject,validateProject} from '../portfolio/publisher.mjs';
const root=resolve(import.meta.dirname,'..'),read=path=>readFile(resolve(root,path),'utf8');
if(!process.argv[2])throw Error('Usage: node scripts/publish-project.mjs portfolio/<slug>.json');
const raw=JSON.parse(await readFile(resolve(process.argv[2]),'utf8'));const p=validateProject(raw);
for(const m of p.media){const bytes=await readFile(resolve(root,'public',m.image));if(bytes.subarray(0,4).toString()!=='RIFF'||bytes.subarray(8,12).toString()!=='WEBP')throw Error('Not a WebP image: '+m.image);}
const source={home:await read('public/index.html'),archive:await read('public/projects.html'),catalog:await read('public/assets/projects-data.js'),sitemap:await read('public/sitemap.xml')};
const files=publishProject(p,source,await read('portfolio/project-template.html'));
for(const [path,data] of Object.entries(files))await writeFile(resolve(root,path),data);
console.log('Generated '+p.title+' project, archive, homepage, catalog and sitemap.');
